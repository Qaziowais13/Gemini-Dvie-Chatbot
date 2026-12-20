# UML Architecture & Behavioral Diagrams — Phase 2 (Approved Baseline)

All five diagrams below reflect the approved Phase 2 architecture (`ADR-002`–`ADR-006`) and verified Phase 1 API baseline.

---

## 1. Use Case Diagram (`F-01`–`F-08`)

```mermaid
flowchart LR
  User(["Local User"])
  GeminiAPI(["Gemini Developer API (v1beta Free Tier)"])

  subgraph System["Gemini Clone — Layered Modular Monolith"]
    UC1("F-01: Conversational Text Chat & Multi-Turn Context")
    UC2("F-02: Real-Time SSE Streaming & Stop/Abort")
    UC3("F-03: Conversation CRUD & Turn-1 JSON Auto-Titling")
    UC4("F-04: Multimodal PNG/JPEG/WEBP & PDF Attachments")
    UC5("F-05: Verified Model Selector & Tier Awareness")
    UC6("F-06: Sanitized Markdown, Code Highlight & Regenerate")
    UC7("F-07: Responsive Gemini-Inspired Shell & Theme Toggle")
    UC8("F-08: Secure Server Proxy, Rate Limits & Error Recovery")
  end

  User --> UC1
  User --> UC2
  User --> UC3
  User --> UC4
  User --> UC5
  User --> UC6
  User --> UC7
  User --> UC8

  UC1 --> GeminiAPI
  UC2 --> GeminiAPI
  UC3 --> GeminiAPI
  UC4 --> GeminiAPI
  UC5 --> GeminiAPI
  UC8 --> GeminiAPI
```

---

## 2. Component / Layered Architecture Diagram (`ADR-002`)

```mermaid
flowchart TB
  subgraph Client["Frontend — React + Vite SPA (TypeScript)"]
    UI["Views & Components (Sidebar, ChatViewport, Composer, ModelSelector)"]
    MD["Markdown Renderer (react-markdown + rehype-sanitize)"]
    API["Typed Fetch & SSE Stream Client (AbortController)"]
    UI --> MD
    UI --> API
  end

  subgraph Edge["Backend Edge — Express / TypeScript"]
    MW["Edge Middleware (helmet, CORS, express-rate-limit, multer/limits, Zod)"]
    CTRL["Thin Controllers (/api/v1/*)"]
    ERR["Centralized Error Middleware"]
    MW --> CTRL
    CTRL --> ERR
  end

  subgraph Core["Domain & Orchestration Layer"]
    ORCH["ChatOrchestrator (20-turn cap, status != error)"]
    CONV["ConversationService & TitleService"]
    ATT["AttachmentService (Magic-Byte, UUID, Cleanup)"]
    REG["Verified ModelRegistry"]
    CLS["ErrorClassifier (Non-Leaking Schema)"]
  end

  subgraph Infra["Infrastructure & Adapter Layer"]
    REPO["SQLite Repositories (node:sqlite DatabaseSync, WAL, FK ON)"]
    DISK["Local Binary Store (server/uploads/)"]
    PORT["IAiProvider Port Interface"]
    PROV["GeminiProvider (@google/genai, part.thought filter, 30s timeout)"]
    PORT -.-> PROV
  end

  EXT["Gemini Developer API v1beta (x-goog-api-key header)"]

  API -->|"REST JSON + POST SSE"| MW
  CTRL --> ORCH
  CTRL --> CONV
  CTRL --> REG
  ORCH --> CONV
  ORCH --> ATT
  ORCH --> PORT
  ORCH --> CLS
  ERR --> CLS
  CONV --> REPO
  ATT --> REPO
  ATT --> DISK
  PROV -->|"HTTPS + x-goog-api-key"| EXT
```

---

## 3. Data Model (ERD) & Core Interface Class Diagram (`ADR-003`, `ADR-005`)

### 3a. SQLite Entity-Relationship Diagram

```mermaid
erDiagram
  CONVERSATIONS ||--o{ MESSAGES : contains
  MESSAGES ||--o{ ATTACHMENTS : includes

  CONVERSATIONS {
    TEXT id PK
    TEXT title
    TEXT model_id
    TEXT created_at
    TEXT updated_at
  }

  MESSAGES {
    TEXT id PK
    TEXT conversation_id FK
    TEXT role
    TEXT content
    TEXT status
    TEXT model_id
    INTEGER prompt_tokens
    INTEGER output_tokens
    TEXT error_code
    INTEGER turn_index
    TEXT created_at
  }

  ATTACHMENTS {
    TEXT id PK
    TEXT message_id FK
    TEXT original_name
    TEXT storage_name UK
    TEXT mime_type
    INTEGER byte_size
    TEXT created_at
  }
```

### 3b. Core Interface & Orchestration Class Diagram

```mermaid
classDiagram
  class IAiProvider {
    <<interface>>
    +streamGenerate(request, signal) AsyncIterable~StreamChunk~
    +generateTitle(prompt, signal) Promise~string~
    +listVerifiedModels() ModelDescriptor[]
  }

  class GeminiProvider {
    -client GoogleGenAI
    -timeoutMs number
    +streamGenerate(request, signal) AsyncIterable~StreamChunk~
    +generateTitle(prompt, signal) Promise~string~
    +listVerifiedModels() ModelDescriptor[]
    -filterThoughtParts(parts) string
  }

  class ChatOrchestrator {
    -provider IAiProvider
    -errorClassifier ErrorClassifier
    -maxContextTurns number
    +streamMessage(input, signal, sink) Promise~void~
    +regenerateLastReply(convId, modelId, signal, sink) Promise~void~
    -assembleContext(convId) ContextTurn[]
  }

  class ErrorClassifier {
    +classify(err) ClassifiedError
    -mapHttpStatus(err) number
    -sanitizeMessage(code) string
  }

  IAiProvider <|.. GeminiProvider : implements
  ChatOrchestrator --> IAiProvider : delegates via port
  ChatOrchestrator --> ErrorClassifier : normalizes failures
```

---

## 4. Sequence Diagram #1: Multimodal Streaming + Stop/Abort + Turn-1 Auto-Titling

```mermaid
sequenceDiagram
  actor User
  participant UI as React SPA
  participant Edge as Express Edge + Zod
  participant Orch as ChatOrchestrator
  participant Store as SQLite + server/uploads
  participant Prov as GeminiProvider
  participant API as Gemini API v1beta

  User->>UI: Submit prompt + PNG/PDF (<=3 files, <=10MB)
  UI->>Edge: POST /api/v1/conversations/:id/messages/stream (AbortController)
  Edge->>Edge: Rate limit, Zod validate, magic-byte & allow-list check
  Edge->>Orch: streamMessage(input, serverAbortSignal, sseSink)
  Orch->>Store: Write UUID files + persist user msg & placeholder model msg
  Orch-->>UI: SSE event: meta (ids, modelId, turnIndex)
  Orch->>Store: Load latest 20 turns (status != 'error') + attachment bytes
  Orch->>Prov: streamGenerate(context + inlineData, abortSignal + 30s timeout)
  Prov->>API: streamGenerateContent?alt=sse (x-goog-api-key header)

  loop Incremental Chunks
    API-->>Prov: SSE chunk (filter part.thought === true)
    Prov-->>Orch: StreamChunk(text, usage?)
    Orch-->>UI: SSE event: delta (text)
  end

  alt User clicks Stop (Client Abort)
    User->>UI: Click Stop
    UI--xEdge: AbortController.abort() closes request
    Edge->>Orch: req.on('close') triggers serverAbort.abort()
    Orch->>Prov: Abort upstream stream
    Orch->>Store: Update model msg (partial content, status='stopped')
  else Stream Completes Normally
    API-->>Prov: Final chunk + usageMetadata
    Orch->>Store: Update model msg (content, status='complete', tokens)
    opt Turn 1 Auto-Titling
      Orch->>Prov: generateTitle (responseMimeType=application/json + responseSchema)
      Prov->>API: generateContent (JSON title schema)
      API-->>Prov: {"title":"..."}
      Orch->>Store: Update conversations.title
      Orch-->>UI: SSE event: title (conversationId, title)
    end
    Orch-->>UI: SSE event: done (status='complete', usage)
  end
```

---

## 5. Sequence Diagram #2: Regenerate & Non-Leaking Error Recovery

```mermaid
sequenceDiagram
  actor User
  participant UI as React SPA
  participant Edge as Express Edge + Zod
  participant Orch as ChatOrchestrator
  participant Store as SQLite + server/uploads
  participant Prov as GeminiProvider
  participant Cls as ErrorClassifier
  participant API as Gemini API v1beta

  User->>UI: Click Regenerate on latest assistant turn
  UI->>Edge: POST /api/v1/conversations/:id/regenerate ({ modelId? })
  Edge->>Edge: Validate UUID & verified modelId allow-list
  Edge->>Orch: regenerateLastReply(convId, modelId, signal, sseSink)
  Orch->>Store: Locate latest user turn, remove prior trailing model msg, insert placeholder
  Orch-->>UI: SSE event: meta (ids, modelId, turnIndex)
  Orch->>Store: Assemble latest 20 turns (status != 'error')
  Orch->>Prov: streamGenerate(context, abortSignal + 30s timeout)
  Prov->>API: streamGenerateContent?alt=sse

  alt Upstream 429 Quota / 504 Timeout / 502 Provider Fault
    API-->>Prov: HTTP 429 RESOURCE_EXHAUSTED or TimeoutError
    Prov-->>Orch: Throw raw provider error
    Orch->>Cls: classify(err)
    Cls-->>Orch: { status: 429/504/502, code, safeMessage, retryable: true }
    Orch->>Store: Update model msg (status='error', error_code=code)
    Orch-->>UI: SSE event: error ({ error: { code, message, retryable } })
    UI-->>User: Show non-leaking retryable banner (no keys/stacks/paths)
  else Recovery Succeeds
    API-->>Prov: Valid SSE chunks
    Prov-->>Orch: Filtered text deltas + usage
    Orch-->>UI: SSE event: delta ... + event: done (status='complete')
    Orch->>Store: Persist replacement assistant message
  end
```
