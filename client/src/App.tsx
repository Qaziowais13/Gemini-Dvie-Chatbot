import { DEFAULT_MODEL_ID } from '@gemini-clone/shared';

export function App() {
  return (
    <main style={{ padding: 'var(--space-md)' }}>
      <h1>Gemini Clone</h1>
      <p>Workspace scaffold ready. Default model: {DEFAULT_MODEL_ID}</p>
    </main>
  );
}
