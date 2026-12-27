# Gemini Clone — End-User Manual

**Target Audience:** Evaluators and local end users running the Gemini Clone web application (`http://localhost:5173`).

---

## 1. Launching the Application

1. Ensure Node.js `v24.x` is installed and dependencies are installed via `npm ci`.
2. Set `GEMINI_API_KEY` in your Windows PowerShell terminal (`$env:GEMINI_API_KEY = "<GEMINI_API_KEY>"`) or local git-ignored `.env` file.
3. Start both processes in separate PowerShell terminals:
   - Backend API: `npm run dev:server` (listens on `http://localhost:8000`)
   - Frontend SPA: `npm run dev:client` (opens on `http://localhost:5173`, proxying `/api` automatically)

---

## 2. Managing Conversations (Sidebar CRUD)

- **New Chat:** Click **New chat** in the left sidebar (or submit a prompt directly from the blank welcome screen — a new conversation is created automatically).
- **Starter Prompt Chips:** On an empty thread, click any of the 4 starter chips to prefill and send an instant prompt.
- **Turn-1 Auto-Titling:** After your first prompt completes, the backend generates a concise title (with an automatic deterministic fallback if rate-limited) and updates both the sidebar item and top bar live without reloading.
- **Inline Rename:** Click the pencil icon beside any conversation, type a new title (`1–60` characters), and press **`Enter`** to save or **`Esc`** to cancel.
- **Delete Conversation:** Click the trash icon and confirm in the accessible confirmation modal. Deleting a conversation removes all linked SQLite messages, attachment metadata, and uploaded files from `server/uploads/`.
- **Mobile Navigation (`375px`):** Use the top-left menu button to slide the sidebar drawer open or closed.

---

## 3. Switching Verified Gemini Models

- Open the **Model Selector** dropdown in the Top Bar to switch between the 3 verified Free-Tier Flash models:
  1. **Gemini 3.5 Flash Lite** *(default — fastest responses, multimodal PNG/PDF & SSE)*
  2. **Gemini 3 Flash Preview** *(reasoning-focused model; supports optional Thinking Summary accordion)*
  3. **Gemini 3.1 Flash Lite** *(lightweight fallback)*
- Selecting a model persists it to the active conversation (`PATCH /api/v1/conversations/:id`) and routes subsequent prompts and regenerations to that model. The selector disables automatically while a response is streaming.

---

## 4. Sending Prompts & Multimodal Attachments (Images & PDFs)

- **Keyboard Shortcuts:** Press **`Enter`** to send; press **`Shift + Enter`** to insert a newline.
- **Attach Files (3 Ways):**
  1. Click the **paperclip** button in the composer to browse files.
  2. **Drag and drop** files directly onto the composer window.
  3. **Paste** an image directly from your clipboard (`Ctrl + V`) into the prompt input.
- **Limits & Validation:** Up to **`3` files per message**, maximum **`10 MB` each**, strictly **`PNG`**, **`JPEG`**, **`WebP`**, or **`PDF`** (verified by both file extension and binary magic bytes).
- **Previews & Removal:** Images display live thumbnails; PDFs display a document badge with filename and size. Click **`×`** on any chip to remove it before sending. Submitting attachments with an empty text box automatically sends `"Analyze the attached file(s)."`

---

## 5. Live Streaming, Stop, Regenerate & Thinking Accordion

- **Real-Time Streaming:** Assistant responses stream incrementally with formatted Markdown (headings, lists, GFM tables, and syntax-highlighted code blocks).
- **Stop Generation:** While streaming, the Send button switches to **Stop**. Clicking **Stop** cancels the upstream Gemini call immediately, keeps partial generated text visible with a **`stopped`** indicator, and persists it in SQLite.
- **Regenerate:** Click **Regenerate** beneath the latest assistant message to replace it with a fresh streamed answer using the latest bounded context (`20` non-error turns) and currently selected model.
- **Thinking Summary Accordion (`F-09`):** When using **Gemini 3 Flash Preview** on reasoning prompts, if the model emits a thought summary, a collapsed-by-default **"Thought process"** toggle appears above the final answer. Click it to expand or collapse the summary without cluttering the Markdown answer.
- **1-Click Code Copy:** Every fenced code block displays its detected language badge and a **Copy** button that copies the exact snippet and shows **"Copied!"** feedback.

---

## 6. Light / Dark Theme & Error Recovery

- **Theme Toggle:** Click the sun/moon icon in the Top Bar to switch between Light and Dark themes. Your preference is stored in `localStorage` (`gemini-clone-theme`) and persists across reloads.
- **Non-Destructive Error Recovery:** If an upstream `429` rate limit, `504` timeout, `422` safety block, or validation error occurs, a dismissible **Error Banner** explains the issue cleanly (with zero stack traces or secret leaks), preserves your typed draft in the composer, and offers a **Retry** button for retryable errors.

---

## 7. Dynamic Visual Intelligence Engine (DVIE) & Customize Interface (`v1.1.0`)

- **Dual-Panel Visual Workspace:** Click **Visuals** in the Top Bar (or ask an architecture/workflow/pipeline question) to open the visual workspace beside the chat (`≥1024px` split view; compact **Chat / Visual** tabs below `1024px`; click the expand icon for Fullscreen and press **`Esc`** to exit).
- **Live Assistant Status Pill:** The Top Bar status pill reflects real stream and visual synthesis states (`Idle`, `Processing...`, `Responding...`, `Building visual...`, `Ready`, `Error`).
- **Visualization Modes & Views:** Switch between **`Auto`** (visualizes architectural/technical prompts and skips casual greetings), **`Explore`** (richer structural diagrams), or **`Off`** (text-only). Inside the panel, switch across **Graph** (drag to pan, scroll/buttons to zoom, Fit/Reset, click or press `Enter` on nodes for highlighted edges & details, `Esc` to clear), **Hierarchy** (collapsible L1–L5 levels, Overview/Detail density toggle, breadcrumbs), and **Assets** (curated component cards).
- **App Architecture & Per-Message Revisit:** Click **App Architecture** in the visual panel header at any time to inspect the live verified repository architecture (`GET /api/v1/dvie/self-architecture`). Every assistant message with a saved visual displays a **View Visual** button so you can switch back to earlier diagrams seamlessly—even after reloading the conversation.
- **Customize Interface (Presentation-Only):** Click **Customize** in the Top Bar to choose accent color presets (`Gemini Blue`, `Aurora Violet`, `Cyber Cyan`, `Emerald`), pure-CSS ambient backgrounds (`None`, `Gradient`, `Aurora`, `Particles`, `Grid`), intensity (`20%–100%`), animation speed, optional floating geometric shapes/particles, and **Reduced Motion** (`Full`, `Subtle`, `Reduced`). Changes preview live immediately; click **Apply** to save (`gemini-clone-ui-prefs`), **Cancel** (or `Esc`) to revert unsaved edits, or **Reset to Default** to restore baseline styling.

---

## 8. Interactive 3D Runtime View (`3D View` — `v1.2.0`)

- **Opening 3D View:** After receiving an assistant reply on any topic (e.g., human circulatory system, tiled GPU GEMM matrix multiplication, or REST/SQLite request lifecycle), click **`3D View`** right beside **`App Architecture`** in the Visual Workspace header (or switch to the **`3D`** tab beside `Graph`, `Hierarchy`, and `Assets`). The Three.js engine loads lazily on demand and generates (or loads from cache) a domain-agnostic 3D simulation for that reply.
- **Camera & Component Inspection:**
  - **Left-drag** to orbit 360°, **scroll** to zoom in/out, and **right-drag** to pan.
  - **Click any 3D component** to open the bottom inspector card displaying its name, category badge, color swatch, summary, and technical details.
  - Click **Reset View** to restore the scene's default camera vantage point.
- **Dynamic Flow & Layer Toggles:** Colored toggle pills are auto-generated for every scene's runtime flows and structural layers (for example, toggle **Oxygenated Flow** off while keeping **Deoxygenated Flow** animated, or toggle specific hardware/architecture layers on and off live).
- **Runtime Simulation Controls:** Use **Play / Pause**, flow speed (**`0.5x`**, **`1x`**, **`2x`**), **Labels**, **Wireframe**, **Auto-Rotate**, and **Regenerate 3D** (forces a fresh 3D scene synthesis). If **Reduced Motion** is enabled, flow motion and auto-rotation start paused automatically; if WebGL is disabled in your browser, a clean fallback card keeps all component details accessible.
