# Project-Wide Physical LOC Compliance Ledger

**Policy (`ADR-006` / `3.1`):** Every tracked repository file is recorded with its exact verified physical line count (`[System.IO.File]::ReadAllLines()`). All `handwritten source`, `test source`, and `config` files MUST stay strictly `≤ 100` physical lines (ESLint `max-lines: 100` with `skipBlankLines: false, skipComments: false` enforced across `.ts`/`.tsx`). `package-lock.json` is tracked under prior Gate `3.4` / Gate `5.2` / `3D-02` approval as a generated lockfile exception.

**Last Verified:** 2026-12-27 (PROMPT-033 Verification — Scene3D Toggle Sync, Bounds, SDK 503 Fix & Live 3D Smoke Suite)  
**Handwritten Source / Test / Config Violations (`> 100` LOC):** `0`

## Tracked File Audit (`327` Tracked Files)

| File Path | Category | Physical LOC | Applicable Policy | Compliance Status |
|---|---|---:|---|---|
| `.env.example` | `config` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.gitattributes` | `config` | 1 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.gitignore` | `config` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.prettierignore` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.prettierrc` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `README.md` | `documentation` | 107 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `client/index.html` | `handwritten source` | 12 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/package.json` | `config` | 34 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/App.tsx` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/CodeBlock.tsx` | `handwritten source` | 54 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/EmptyWelcome.tsx` | `handwritten source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/MarkdownRenderer.tsx` | `handwritten source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/MessageBubble.tsx` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/MessageList.tsx` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/ThinkingAccordion.tsx` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/chat/UserBubble.tsx` | `handwritten source` | 32 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/common/ConfirmDialog.tsx` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/common/ErrorBanner.tsx` | `handwritten source` | 36 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/composer/AttachmentChips.tsx` | `handwritten source` | 50 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/composer/ComposerActionButton.tsx` | `handwritten source` | 54 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/composer/FileDropzone.tsx` | `handwritten source` | 83 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/composer/PromptComposer.tsx` | `handwritten source` | 98 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/layout/AppShell.tsx` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/layout/ModelSelector.tsx` | `handwritten source` | 46 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/layout/ThemeToggle.tsx` | `handwritten source` | 18 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/layout/TopBar.tsx` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/sidebar/ConversationItem.tsx` | `handwritten source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/components/sidebar/Sidebar.tsx` | `handwritten source` | 83 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dCanvas.tsx` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dFallback.tsx` | `handwritten source` | 32 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dNodeCard.tsx` | `handwritten source` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dRuntimeActions.tsx` | `handwritten source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dStatusView.tsx` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dToggleBar.tsx` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/components/Scene3dWorkspace.tsx` | `handwritten source` | 80 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/hooks/scene3d-state-types.ts` | `handwritten source` | 43 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/hooks/use-scene3d-controls.ts` | `handwritten source` | 31 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/hooks/use-scene3d-loader.ts` | `handwritten source` | 56 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/hooks/use-scene3d-state.ts` | `handwritten source` | 92 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/services/scene3d-api.ts` | `handwritten source` | 28 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/styles/dvie-3d-controls.css` | `handwritten source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/styles/dvie-3d.css` | `handwritten source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-flows.ts` | `handwritten source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-geometry.ts` | `handwritten source` | 71 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-labels.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-raycast.ts` | `handwritten source` | 27 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-scene-builder.ts` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-setup.ts` | `handwritten source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie-3d/utils/scene3d-visibility.ts` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/AmbientBackground.tsx` | `handwritten source` | 41 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/AssetCardsStrip.tsx` | `handwritten source` | 47 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/AssistantStatusPill.tsx` | `handwritten source` | 48 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/CustomizeAppearanceControls.tsx` | `handwritten source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/CustomizeControls.tsx` | `handwritten source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/CustomizeInterfaceModal.tsx` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/DvieAppWorkspace.tsx` | `handwritten source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/DvieTopBarActions.tsx` | `handwritten source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/DvieWorkspaceHost.tsx` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/GraphEdgeLayer.tsx` | `handwritten source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/GraphNodeCard.tsx` | `handwritten source` | 79 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/GraphSvgStage.tsx` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/GraphToolbar.tsx` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/HierarchyControls.tsx` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/HierarchyExplorer.tsx` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/HierarchyLevelGroup.tsx` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/InteractiveGraphCanvas.tsx` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/NodeInspectorCard.tsx` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/VisualPanelBanners.tsx` | `handwritten source` | 56 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/VisualPanelBody.tsx` | `handwritten source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/VisualPanelHeader.tsx` | `handwritten source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/VisualPanelTabs.tsx` | `handwritten source` | 34 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/components/VisualWorkspacePanel.tsx` | `handwritten source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/hooks/dvie-state-helpers.ts` | `handwritten source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/hooks/use-dvie-loader.ts` | `handwritten source` | 86 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/hooks/use-dvie-state.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/hooks/use-graph-viewport.ts` | `handwritten source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/hooks/use-interface-prefs.ts` | `handwritten source` | 72 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/services/dvie-api.ts` | `handwritten source` | 14 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-ambient-fx.css` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-ambient.css` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-customize.css` | `handwritten source` | 90 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-layout.css` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-panel.css` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-status.css` | `handwritten source` | 94 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/styles/dvie-theme.css` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/asset-icon-map.ts` | `handwritten source` | 51 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/dag-depths.ts` | `handwritten source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/dag-layout.ts` | `handwritten source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/dag-types.ts` | `handwritten source` | 30 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/graph-selection.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/interface-prefs-store.ts` | `handwritten source` | 43 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/interface-prefs.ts` | `handwritten source` | 83 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/dvie/utils/visual-graph-validator.ts` | `handwritten source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/app-state-helpers.ts` | `handwritten source` | 36 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/chat-stream-handlers.ts` | `handwritten source` | 84 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/chat-stream-helpers.ts` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/conversation-helpers.ts` | `handwritten source` | 27 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/stream-actions.ts` | `handwritten source` | 94 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/stream-runner.ts` | `handwritten source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-app-state.ts` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-chat-stream.ts` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-conversations.ts` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-models.ts` | `handwritten source` | 66 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-pending-files.ts` | `handwritten source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-theme.ts` | `handwritten source` | 36 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/hooks/use-thread-loader.ts` | `handwritten source` | 34 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/main.tsx` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/conversation-api.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/http-client.ts` | `handwritten source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/models-api.ts` | `handwritten source` | 6 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/sse-client.ts` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/sse-dispatcher.ts` | `handwritten source` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/services/sse-frame-parser.ts` | `handwritten source` | 54 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/attachments.css` | `handwritten source` | 98 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/buttons.css` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/chat.css` | `handwritten source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/code-block.css` | `handwritten source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/composer.css` | `handwritten source` | 79 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/conv-item.css` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/dvie-assets.css` | `handwritten source` | 76 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/dvie-cards.css` | `handwritten source` | 81 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/dvie-graph.css` | `handwritten source` | 79 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/dvie-hierarchy.css` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/dvie-inspector.css` | `handwritten source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/global.css` | `handwritten source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/layout.css` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/markdown.css` | `handwritten source` | 51 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/messages.css` | `handwritten source` | 96 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/model-selector.css` | `handwritten source` | 46 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/msg-attachments.css` | `handwritten source` | 25 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/overlays.css` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/sidebar.css` | `handwritten source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/thinking.css` | `handwritten source` | 46 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/tokens.css` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/topbar.css` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/utils/code-highlighter.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/utils/file-guards.ts` | `handwritten source` | 81 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/utils/hljs-languages.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/utils/markdown-sanitizer.ts` | `handwritten source` | 51 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/ambient-background.test.tsx` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/attachments-ui.test.tsx` | `test source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/code-block.test.tsx` | `test source` | 34 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/composer-and-theme.test.tsx` | `test source` | 66 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/customize-interface.test.tsx` | `test source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/dag-layout.unit.test.ts` | `test source` | 71 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/dvie-integration.test.tsx` | `test source` | 96 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/dvie-stale-state.test.tsx` | `test source` | 57 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/dvie-workspace.test.tsx` | `test source` | 71 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/error-banner.test.tsx` | `test source` | 34 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/error-recovery.test.tsx` | `test source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/file-guards.test.ts` | `test source` | 44 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/helpers/dvie-test-fixtures.ts` | `test source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/helpers/scene3d-test-fixtures.ts` | `test source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/hierarchy-explorer.test.tsx` | `test source` | 80 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/interactive-graph.test.tsx` | `test source` | 90 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/interface-prefs.unit.test.ts` | `test source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/live-title-sync.test.tsx` | `test source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/markdown-sanitizer.test.tsx` | `test source` | 49 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/model-selector.test.tsx` | `test source` | 40 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/scaffold.test.tsx` | `test source` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/scene3d-visibility.unit.test.ts` | `test source` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/scene3d-workspace.test.tsx` | `test source` | 54 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/sidebar-crud.test.tsx` | `test source` | 86 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/sse-client.unit.test.ts` | `test source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/thinking-accordion.test.tsx` | `test source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/visual-graph-validator.unit.test.ts` | `test source` | 54 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/visual-panel-3d-button.test.tsx` | `test source` | 46 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tsconfig.json` | `config` | 11 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/vite.config.ts` | `config` | 47 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/vitest.config.ts` | `config` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `docs/ADRS.md` | `documentation` | 144 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/API_CONTRACTS.md` | `documentation` | 92 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ARCHITECTURE.md` | `documentation` | 169 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/FEATURE_CATALOGUE.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ISO_25010_EVALUATION.md` | `documentation` | 27 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/LOC_LEDGER.md` | `documentation` | 347 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/MODULAR_BLUEPRINT.md` | `documentation` | 105 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/PROMPT_LOG.md` | `documentation` | 232 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/QA_REPORT.md` | `documentation` | 149 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/RTM.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AND_CONVENTIONS.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AUDIT.md` | `documentation` | 95 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SRS.md` | `documentation` | 62 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TASK_CHECKLIST.md` | `documentation` | 52 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TEST_PLAN.md` | `documentation` | 52 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/UML_DIAGRAMS.md` | `documentation` | 270 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/UNIVERSITY_PROMPT_REPORT.md` | `documentation` | 84 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/USER_MANUAL.md` | `documentation` | 73 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/VERTICAL_SLICE_PLAN.md` | `documentation` | 48 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `eslint.config.mjs` | `config` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `package-lock.json` | `generated lockfile` | 8332 | USER-APPROVED GENERATED EXCEPTION (Gate 3.4 / Gate 5.2) | `APPROVED EXCEPTION` |
| `package.json` | `config` | 31 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/package.json` | `config` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/ai-provider.ts` | `handwritten source` | 49 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/chunk-filter.ts` | `handwritten source` | 73 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/gemini-json-runner.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/gemini-provider.ts` | `handwritten source` | 94 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/gemini-request-builder.ts` | `handwritten source` | 65 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/model-registry.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/app.ts` | `handwritten source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/bootstrap.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/env.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/logger.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/redact.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/chat-controller.ts` | `handwritten source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/conversation-controller.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/health-controller.ts` | `handwritten source` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/models-controller.ts` | `handwritten source` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/sse-writer.ts` | `handwritten source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/db/database.ts` | `handwritten source` | 32 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/db/schema.ts` | `handwritten source` | 72 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/dvie-3d-schema.ts` | `handwritten source` | 19 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-controller.ts` | `handwritten source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-normalizer.ts` | `handwritten source` | 96 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-planner-service.ts` | `handwritten source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-primitives.ts` | `handwritten source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-schema.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-service.ts` | `handwritten source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/scene3d-validator.ts` | `handwritten source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/visual-3d-interfaces.ts` | `handwritten source` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie-3d/visual-3d-repo.ts` | `handwritten source` | 80 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/asset-resolver.ts` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/dvie-controller.ts` | `handwritten source` | 48 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/dvie-schema.ts` | `handwritten source` | 21 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/dvie-service.ts` | `handwritten source` | 92 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/repo-scanner.ts` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/self-arch-builder.ts` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/self-arch-metadata.ts` | `handwritten source` | 65 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-decision-engine.ts` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-interfaces.ts` | `handwritten source` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-plan-integrity.ts` | `handwritten source` | 44 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-plan-normalizer.ts` | `handwritten source` | 96 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-plan-validator.ts` | `handwritten source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-planner-schema.ts` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-planner-service.ts` | `handwritten source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/dvie/visual-repo.ts` | `handwritten source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/app-error.ts` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/error-classifier.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/upstream-error-matcher.ts` | `handwritten source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/index.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/middleware/error-middleware.ts` | `handwritten source` | 33 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/middleware/rate-limiter.ts` | `handwritten source` | 57 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/middleware/upload-middleware.ts` | `handwritten source` | 51 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/attachment-repo.ts` | `handwritten source` | 95 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/conversation-repo.ts` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/interfaces.ts` | `handwritten source` | 87 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/message-repo.ts` | `handwritten source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/row-mappers.ts` | `handwritten source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/routes/api-routes.ts` | `handwritten source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/attachment-loader.ts` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/chat-orchestrator.ts` | `handwritten source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/context-assembler.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/conversation-service.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/regenerate-service.ts` | `handwritten source` | 47 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/stream-turn-helpers.ts` | `handwritten source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/stream-turn-runner.ts` | `handwritten source` | 92 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/stream-turn-types.ts` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/title-service.ts` | `handwritten source` | 64 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/storage/file-validator.ts` | `handwritten source` | 100 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/storage/magic-bytes.ts` | `handwritten source` | 41 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/storage/upload-store.ts` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/auto-title.api.test.ts` | `test source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-live.smoke.test.ts` | `test source` | 57 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-stream-validation.api.test.ts` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-stream.api.test.ts` | `test source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chunk-filter.unit.test.ts` | `test source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/context-assembler.unit.test.ts` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/conversation-repo.unit.test.ts` | `test source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/conversations.api.test.ts` | `test source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/dvie-endpoints.api.test.ts` | `test source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/dvie-live.smoke.test.ts` | `test source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/dvie-service.unit.test.ts` | `test source` | 87 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/dvie-stream.api.test.ts` | `test source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/edge-resilience.api.test.ts` | `test source` | 83 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/env.unit.test.ts` | `test source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/error-classifier.unit.test.ts` | `test source` | 86 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/file-validator.unit.test.ts` | `test source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/gemini-live.smoke.test.ts` | `test source` | 41 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/gemini-request-builder.unit.test.ts` | `test source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/health.api.test.ts` | `test source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/dvie-fixtures.ts` | `test source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/fake-ai-provider.ts` | `test source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/media-fixtures.ts` | `test source` | 92 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/sse-parser.ts` | `test source` | 21 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/test-app.ts` | `test source` | 90 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/logger.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/message-repo.unit.test.ts` | `test source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/model-registry.unit.test.ts` | `test source` | 49 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/models.api.test.ts` | `test source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/multi-model-live.smoke.test.ts` | `test source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/multimodal-live.smoke.test.ts` | `test source` | 84 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/multimodal-upload.api.test.ts` | `test source` | 87 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/rate-limiter.api.test.ts` | `test source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/regenerate.api.test.ts` | `test source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scaffold.test.ts` | `test source` | 11 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scene3d-endpoints.api.test.ts` | `test source` | 93 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scene3d-live.smoke.test.ts` | `test source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scene3d-validator.unit.test.ts` | `test source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/self-arch-builder.unit.test.ts` | `test source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/sse-writer.unit.test.ts` | `test source` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/stream-abort.unit.test.ts` | `test source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/thinking-live.smoke.test.ts` | `test source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/thinking-stream.api.test.ts` | `test source` | 79 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/title-service.unit.test.ts` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/upload-store.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/visual-3d-repo.unit.test.ts` | `test source` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/visual-decision-engine.unit.test.ts` | `test source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/visual-plan-validator.unit.test.ts` | `test source` | 97 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/visual-repo.unit.test.ts` | `test source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.build.json` | `config` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/package.json` | `config` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/api.ts` | `handwritten source` | 81 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/dvie-3d.ts` | `handwritten source` | 85 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/dvie-events.ts` | `handwritten source` | 48 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/dvie.ts` | `handwritten source` | 81 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/index.ts` | `handwritten source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/models.ts` | `handwritten source` | 90 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/sse.ts` | `handwritten source` | 66 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tests/contracts.test.ts` | `test source` | 65 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tests/dvie-3d-contracts.test.ts` | `test source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tests/dvie-contracts.test.ts` | `test source` | 79 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.build.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `tsconfig.base.json` | `config` | 14 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |

## Summary Totals

- **Total Tracked Files:** `327` (`207` handwritten source, `79` test source, `20` config, `1` generated lockfile, `20` documentation)
- **Handwritten Source / Test / Config Physical LOC:** `19141` (`13457` source + `5295` test + `389` config; `306` files checked; max `100` LOC in `App.tsx`, `NodeInspectorCard.tsx`, `Scene3dCanvas.tsx`, `file-validator.ts`, `self-arch-builder.ts`, `visual-decision-engine.ts`; `0` violations)
- **Documentation Physical LOC:** `2301` (`README.md` + `19` files in `docs/`)
- **Generated Lockfile Physical LOC:** `8332` (`package-lock.json` — `USER-APPROVED GENERATED EXCEPTION`)
- **Grand Total Physical LOC (All `327` Tracked Files):** `29774`
- **Secret-Scan Status:** `PASS` (`0` real keys/tokens in source, docs, or `client/dist/`; `.env` absent; `.env.example` placeholder `<GEMINI_API_KEY>` only)
