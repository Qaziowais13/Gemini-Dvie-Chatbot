import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/buttons.css';
import './styles/layout.css';
import './styles/topbar.css';
import './styles/model-selector.css';
import './styles/sidebar.css';
import './styles/conv-item.css';
import './styles/chat.css';
import './styles/messages.css';
import './styles/thinking.css';
import './styles/markdown.css';
import './styles/code-block.css';
import './styles/composer.css';
import './styles/attachments.css';
import './styles/msg-attachments.css';
import './styles/overlays.css';
import './styles/dvie-graph.css';
import './styles/dvie-cards.css';
import './styles/dvie-inspector.css';
import './styles/dvie-hierarchy.css';
import './styles/dvie-assets.css';
import './dvie/styles/dvie-layout.css';
import './dvie/styles/dvie-panel.css';
import './dvie/styles/dvie-status.css';
import './dvie/styles/dvie-theme.css';
import './dvie/styles/dvie-ambient.css';
import './dvie/styles/dvie-ambient-fx.css';
import './dvie/styles/dvie-customize.css';
import './dvie-3d/styles/dvie-3d.css';
import './dvie-3d/styles/dvie-3d-controls.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root container #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
