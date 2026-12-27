# API & Streaming Contracts — `/api/v1` (Reconciled Release Specification)

**Status:** Implemented & Verified (`2.3`–`v1.2.0` / `ADR-004`, `ADR-007`, `ADR-008`) | **Base Path:** `/api/v1`  
**Transport:** REST JSON (`application/json`) for resource, DVIE 2D read, and on-demand DVIE 3D operations; `POST` Server-Sent Events (`text/event-stream`) for streaming generation, regeneration, and non-fatal DVIE visual side-channel events; `multipart/form-data` for multimodal message uploads.

---

## 1. Endpoint Catalogue (13 `/api/v1` Endpoints)

| # | Method & Path | Request Payload | Success Response | Purpose |
|---|---|---|---|---|
| **1** | `GET /api/v1/health` | None | `200 OK` `{ status: "ok", timestamp }` | Liveness probe exempt from general rate limiter (never exposes `<GEMINI_API_KEY>`). |
| **2** | `GET /api/v1/models` | None | `200 OK` `{ defaultModelId, models: ModelInfo[] }` | Returns curated verified Free-Tier allow-list (`models/gemini-3.5-flash-lite`, `models/gemini-3-flash-preview`, `models/gemini-3.1-flash-lite`) + token limits + tier notes. |
| **3** | `GET /api/v1/conversations` | Optional query `?limit=50` | `200 OK` `{ conversations: Conversation[] }` | Lists saved conversations ordered by `updated_at DESC`. |
| **4** | `POST /api/v1/conversations` | `{ title?: string, modelId?: VerifiedModelId }` | `201 Created` `{ conversation: Conversation }` | Creates a new conversation (defaults: `'New chat'`, `'models/gemini-3.5-flash-lite'`). |
| **5** | `GET /api/v1/conversations/:id` | Path param `:id` (UUID) | `200 OK` `{ conversation, messages: Message[] }` | Loads conversation metadata, ordered turns (including optional `Message.thinking`), and safe attachment metadata (no `stored_name` or disk paths). |
| **6** | `PATCH /api/v1/conversations/:id` | `{ title?: string, modelId?: VerifiedModelId }` | `200 OK` `{ conversation: Conversation }` | Updates conversation title (trimmed `1..60` chars) and/or verified active model. |
| **7** | `DELETE /api/v1/conversations/:id` | Path param `:id` (UUID) | `204 No Content` | Cascade-deletes conversation, messages, attachment records, and associated files in `server/uploads/`. |
| **8** | `POST /api/v1/conversations/:id/messages/stream` | `multipart/form-data`: `content` (string), `modelId?`, `dvieMode?` (`'auto'\|'explore'\|'off'`), `files[]` (`≤3`, `≤10 MB` each, PNG/JPEG/WEBP/PDF) — or JSON `{ content, modelId?, dvieMode? }` | `200 OK` (`text/event-stream`) | Validates payload/magic bytes before flushing SSE headers, saves user turn & uploads, streams assistant `thinking`/`delta` via SSE, auto-titles on Turn 1, optionally emits non-fatal `visual_status`/`visual_plan`, and persists final status. |
| **9** | `POST /api/v1/conversations/:id/regenerate` | `{ modelId?: VerifiedModelId }` | `200 OK` (`text/event-stream`) | Replaces trailing assistant reply for the latest user turn, reloads latest `20` non-error turns, and streams a fresh response over SSE. |
| **10** | `GET /api/v1/dvie/self-architecture` | None | `200 OK` `{ visual: VisualPlan }` | Scans live repository `shared/src`, `server/src`, and `client/src` directories on disk to return a verified L1–L4 `VisualPlan` (`sourceType: 'verified_self_arch'`). |
| **11** | `GET /api/v1/conversations/:id/visuals` | Path param `:id` (UUID) | `200 OK` `{ visuals: SavedMessageVisual[] }` | Returns persisted per-message DVIE 2D `VisualPlan` records for the conversation (`400` bad UUID, `404` unknown conversation). |
| **12** | `GET /api/v1/conversations/:id/visuals-3d` | Path param `:id` (UUID) | `200 OK` `{ visuals3d: SavedMessageVisual3d[] }` | Returns persisted per-message DVIE 3D `Scene3dPlan` records from `message_visuals_3d` ordered chronologically (`400` bad UUID, `404` unknown conversation). |
| **13** | `POST /api/v1/conversations/:id/messages/:messageId/visual-3d` | Path params `:id`, `:messageId` (UUIDs); optional JSON `{ force?: boolean, modelId?: VerifiedModelId }` | `200 OK` `{ visual3d: SavedMessageVisual3d, cached: boolean }` | Protected by `chatLimiter` (`15 req / 60s`). Returns cached 3D plan unless `force === true`; otherwise synthesizes a domain-agnostic normalized & Zod-validated `Scene3dPlan` from the preceding user prompt + assistant reply and persists it to `message_visuals_3d`. |

### Key Payload Invariants
- All `:id` parameters MUST validate as UUID (`400 VALIDATION_ERROR` otherwise).
- `POST /messages/stream` requires either non-empty trimmed `content` OR at least one valid attachment (max `content` length `32,000` chars; blank text with files defaults to `"Analyze the attached file(s)."`).
- Duplicate concurrent submits are blocked synchronously on the client (`inFlightRef`) and bounded server-side by `express-rate-limit` (`15 req / 60s` on chat/regenerate).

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

| Event | Direction & Timing | JSON `data` Schema (`shared/src/sse.ts`) | Semantics |
|---|---|---|---|
| **`meta`** | First event after DB write | `{ "conversationId": "uuid", "userMessageId": "uuid", "assistantMessageId": "uuid", "modelId": "models/gemini-3.5-flash-lite", "turnIndex": 1 }` | Confirms persisted user turn and active assistant message metadata. |
| **`thinking`** | Optional `0..N` events (`F-09`) | `{ "messageId": "uuid", "text": "thought summary chunk" }` (`SseThinkingEvent`) | Emits separated `part.thought === true` text strictly for the collapsed-by-default Thinking Summary accordion (persisted to `messages.thinking`; never appended to `messages.content`). |
| **`delta`** | `0..N` incremental events | `{ "messageId": "uuid", "text": "incremental chunk" }` | Emits non-empty visible answer text only (`part.thought === true` excluded). |
| **`title`** | Optional (Turn 1 only) | `{ "conversationId": "uuid", "title": "Concise Chat Title" }` | Emitted after Turn-1 auto-titling (`TitleService` + deterministic `429`/timeout fallback) updates `conversations.title`. |
| **`visual_status`** | Optional (`DVIE` side-channel, before `done`) | `{ "messageId": "uuid", "stage": "analyzing" \| "planning" \| "building_graph" \| "resolving_assets" \| "ready" \| "skipped" \| "unavailable", "label": "..." }` (`SseVisualStatusEvent`) | Reports real DVIE synthesis stages or non-blocking `'unavailable'` fallback without ever aborting or corrupting text chat. |
| **`visual_plan`** | Optional (`DVIE` side-channel, before `done`) | `{ "messageId": "uuid", "visual": VisualPlan }` (`SseVisualPlanEvent`) | Delivers validated L1–L5 node/edge/hierarchy/asset `VisualPlan` persisted in `message_visuals` for immediate dual-panel rendering and later revisit. |
| **`done`** | Terminal success/stop event | `{ "messageId": "uuid", "status": "completed", "usage": { "promptTokens": 42, "outputTokens": 128, "tokenCount": 170 } }` | Signals clean stream completion (`'completed'` / `'complete'` / `'stopped'`) and final token usage. |
| **`error`** | Terminal post-header failure | `{ "code": "RATE_LIMITED", "message": "...", "retryable": true }` (`SseErrorEvent`) | Emitted if an error occurs after SSE headers are flushed; non-empty partial text is persisted as `status='stopped'`. |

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
| **`400`** | `VALIDATION_ERROR` / `INVALID_FILE` / `BAD_REQUEST` | `false` | Invalid UUID, malformed JSON, empty prompt without attachments, Zod schema validation failure, unlisted/deprecated `modelId`, or declared MIME / extension / magic-byte file mismatch (`INVALID_FILE`). |
| **`401` / `403`** | `AUTH_ERROR` | `false` | Server `<GEMINI_API_KEY>` missing, invalid, or rejected by upstream provider (generic user message; redacted server log). |
| **`404`** | `NOT_FOUND` / `MODEL_UNAVAILABLE` | `false` | Unknown `conversationId`/`messageId`, unknown route, or upstream deprecated model (`404 NOT_FOUND` such as `models/gemini-2.5-flash`). |
| **`413`** | `FILE_TOO_LARGE` | `false` | Uploaded file exceeds `10 MB` (`10,485,760` bytes) or request contains more than `3` files. |
| **`422`** | `SAFETY_BLOCKED` | `false` | Upstream Gemini response blocked by safety/recitation/prohibited-content policy finish reason. |
| **`429`** | `RATE_LIMITED` | `true` | Local `express-rate-limit` triggered or Gemini Developer API Free-Tier `RESOURCE_EXHAUSTED` quota exceeded. |
| **`504`** | `UPSTREAM_TIMEOUT` | `true` | Gemini API call exceeded mandatory `30s` (`AbortSignal.timeout(30000)`) deadline. |
| **`502` / `503` / `500`** | `UPSTREAM_ERROR` / `INTERNAL_ERROR` | `true` (`502`) / `false` (`503`/`500`) | Upstream Gemini service/network/503 `UNAVAILABLE` demand spikes (`502`, retryable), unconfigured AI provider (`503`), or unexpected internal server fault (`500`), normalized via `ErrorClassifier`. |
