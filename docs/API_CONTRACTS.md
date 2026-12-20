# API & Streaming Contracts — `/api/v1` (Phase 2 Approved Baseline)

**Status:** Approved (`2.3` / `ADR-004`) | **Base Path:** `/api/v1`  
**Transport:** REST JSON (`application/json`) for resource operations; `POST` Server-Sent Events (`text/event-stream`) for streaming generation and regeneration; `multipart/form-data` for multimodal message uploads.

---

## 1. Endpoint Catalogue (9 `/api/v1` Endpoints)

| # | Method & Path | Request Payload | Success Response | Purpose |
|---|---|---|---|---|
| **1** | `GET /api/v1/health` | None | `200 OK` `{ status, database, uptimeSec, defaultModel }` | Liveness & SQLite readiness probe (never exposes `<GEMINI_API_KEY>`). |
| **2** | `GET /api/v1/models` | None | `200 OK` `{ defaultModelId, models: ModelDescriptor[], restrictedCapabilities }` | Returns curated verified Free-Tier allow-list (`gemini-3.5-flash-lite`, `gemini-3-flash-preview`, `gemini-3.1-flash-lite`) + token limits + Pro/Search tier notices. |
| **3** | `GET /api/v1/conversations` | Optional query `?limit=50` | `200 OK` `{ conversations: ConversationSummary[] }` | Lists saved conversations ordered by `updated_at DESC`. |
| **4** | `POST /api/v1/conversations` | `{ title?: string, modelId?: VerifiedModelId }` | `201 Created` `{ conversation: ConversationSummary }` | Creates a new conversation (defaults: `'New chat'`, `'gemini-3.5-flash-lite'`). |
| **5** | `GET /api/v1/conversations/:id` | Path param `:id` (UUID) | `200 OK` `{ conversation, messages: MessageWithAttachments[] }` | Loads conversation metadata, ordered turns, and safe attachment metadata (no disk paths). |
| **6** | `PATCH /api/v1/conversations/:id` | `{ title?: string, modelId?: VerifiedModelId }` | `200 OK` `{ conversation: ConversationSummary }` | Updates conversation title (trimmed `1..120` chars) and/or verified active model. |
| **7** | `DELETE /api/v1/conversations/:id` | Path param `:id` (UUID) | `204 No Content` | Cascade-deletes conversation, messages, attachment records, and associated files in `server/uploads/`. |
| **8** | `POST /api/v1/conversations/:id/messages/stream` | `multipart/form-data`: `prompt` (string), `modelId?`, `files[]` (`≤3`, `≤10 MB` each, PNG/JPEG/WEBP/PDF) — or JSON `{ prompt, modelId? }` | `200 OK` (`text/event-stream`) | Validates payload/magic bytes, saves user turn & uploads, streams assistant deltas via SSE, auto-titles on Turn 1, and persists final status. |
| **9** | `POST /api/v1/conversations/:id/regenerate` | `{ modelId?: VerifiedModelId }` | `200 OK` (`text/event-stream`) | Replaces/supersedes trailing assistant reply for the latest user turn, reloads latest `20` non-error turns, and streams a fresh response over SSE. |

### Key Payload Invariants
- All `:id` parameters MUST validate as UUID v4 (`400` otherwise).
- `POST /messages/stream` requires either non-empty trimmed `prompt` OR at least one valid attachment (max prompt length `32,000` chars).
- Duplicate concurrent stream requests for the same `conversationId` are rejected cleanly (`409` or client-locked + server-guarded) to prevent interleaved turn indexes.

---

## 2. Formal SSE Event Contract (`ADR-004`)

### Response Headers
```http
HTTP/1.1 200 OK
Content-Type: text/event-stream; charset=utf-8
Cache-Control: no-cache, no-transform
Connection: keep-alive
X-Accel-Buffering: no
```

### Wire Framing & Event Types
Each frame uses standard SSE formatting (`event: <name>\ndata: <JSON>\n\n`):

| Event | Direction & Timing | JSON `data` Schema | Semantics |
|---|---|---|---|
| **`meta`** | First event after DB write | `{ "conversationId": "uuid", "userMessageId": "uuid", "assistantMessageId": "uuid", "modelId": "gemini-3.5-flash-lite", "turnIndex": 1 }` | Confirms persisted user turn and placeholder assistant message (`status='streaming'`). |
| **`delta`** | `0..N` incremental events | `{ "messageId": "uuid", "text": "incremental chunk" }` | Emits non-empty answer text only (`part.thought === true` excluded). |
| **`title`** | Optional (Turn 1 only) | `{ "conversationId": "uuid", "title": "Concise Chat Title" }` | Emitted after Turn-1 schema-constrained JSON auto-titling updates `conversations.title`. |
| **`done`** | Terminal success/stop event | `{ "messageId": "uuid", "status": "complete", "usage": { "promptTokens": 42, "outputTokens": 128 } }` | Signals clean stream completion (`status` is `'complete'` or `'stopped'`) and final token usage. |
| **`error`** | Terminal post-header failure | `{ "error": { "code": "RATE_LIMITED", "message": "...", "retryable": true } }` | Emitted if an error occurs after SSE headers are flushed; assistant row is persisted with `status='error'` and `error_code`. |

### Stop / Abort Semantics (`AbortController` → `req.on('close')`)
1. Client invokes `AbortController.abort()` on the active `fetch(..., { method: 'POST', signal })` stream.
2. Express detects premature client disconnect via `req.on('close')` (when `!res.writableEnded`) and triggers a server-side `AbortController.abort()` passed into `IAiProvider.streamGenerate(...)`.
3. `GeminiProvider` aborts the upstream `@google/genai` request immediately.
4. `ChatOrchestrator` persists the accumulated partial `content` to `messages` with **`status = 'stopped'`** (never leaving dangling `'streaming'` rows) and updates `conversations.updated_at`.
5. If the client aborted cleanly before socket teardown and the response is still writable, the server closes the SSE stream cleanly; no error row is created for user-initiated stops.

---

## 3. Standardized Non-Leaking Error Contract

All non-2xx JSON responses and SSE `error` events conform strictly to a single non-leaking envelope:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Gemini API quota limit reached. Please wait briefly and try again.",
    "retryable": true
  }
}
```

> **Non-Leakage Guarantee:** `ErrorClassifier` strips stack traces, SQL queries/schema text, local filesystem paths (`server/uploads/...`), raw provider RPC payloads, and `<GEMINI_API_KEY>` values from all client responses.

### Full HTTP Status Mapping Table

| HTTP Status | Standard `error.code` | `retryable` | Trigger Condition & Handling |
|---:|---|:---:|---|
| **`400`** | `VALIDATION_ERROR` / `BAD_REQUEST` | `false` | Invalid UUID, malformed JSON, empty prompt without attachments, or Zod schema validation failure. |
| **`401` / `403`** | `PROVIDER_AUTH_ERROR` | `false` | Server `<GEMINI_API_KEY>` missing, invalid, or rejected by upstream provider (generic user message; sanitized server log). |
| **`404`** | `NOT_FOUND` / `MODEL_UNAVAILABLE` | `false` | Unknown `conversationId`/`messageId`, or upstream deprecated model (`404 NOT_FOUND` such as `gemini-2.5-flash`). |
| **`413`** | `PAYLOAD_TOO_LARGE` | `false` | Uploaded file exceeds `10 MB` (`10,485,760` bytes) or request contains more than `3` files. |
| **`422`** | `UNSUPPORTED_MEDIA_TYPE` / `INVALID_MODEL` | `false` | Declared MIME or magic-byte signature fails PNG/JPEG/WEBP/PDF check, or `modelId` is outside curated verified allow-list. |
| **`429`** | `RATE_LIMITED` | `true` | Local `express-rate-limit` triggered or Gemini Developer API Free-Tier `RESOURCE_EXHAUSTED` quota exceeded. |
| **`504`** | `UPSTREAM_TIMEOUT` | `true` | Gemini API call exceeded mandatory `30s` (`AbortSignal.timeout(30000)`) deadline. |
| **`502` / `500`** | `UPSTREAM_ERROR` / `INTERNAL_ERROR` | `true` (`502`) / `false` (`500`) | Upstream Gemini service/network failure (`502`) or unexpected internal server fault (`500`), normalized via `ErrorClassifier`. |
