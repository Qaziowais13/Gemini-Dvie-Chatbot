import { Sparkles } from 'lucide-react';

export interface EmptyWelcomeProps {
  readonly onSelectPrompt: (prompt: string) => void;
}

const STARTER_PROMPTS: readonly { readonly title: string; readonly prompt: string }[] = [
  {
    title: 'Explain a concept clearly',
    prompt:
      'Explain how Server-Sent Events differ from WebSockets with a concise comparison table.',
  },
  {
    title: 'Write clean TypeScript',
    prompt: 'Write a strictly typed TypeScript debounce function with unit test examples.',
  },
  {
    title: 'Plan a study roadmap',
    prompt: 'Create a 4-week study plan to master SQLite indexing and query optimization.',
  },
  {
    title: 'Review architecture trade-offs',
    prompt:
      'Compare a layered modular monolith vs. microservices for a small student engineering team.',
  },
];

export function EmptyWelcome({ onSelectPrompt }: EmptyWelcomeProps) {
  return (
    <section className="empty-welcome" aria-label="Welcome">
      <div className="empty-welcome__badge">
        <Sparkles size={24} className="brand-spark" aria-hidden="true" />
      </div>
      <h2 className="empty-welcome__title">Hello, how can I help today?</h2>
      <p className="empty-welcome__subtitle">
        Ask a question, draft code, or explore ideas with real-time streaming responses.
      </p>
      <div className="starter-grid">
        {STARTER_PROMPTS.map((item) => (
          <button
            key={item.title}
            type="button"
            className="starter-chip"
            onClick={() => onSelectPrompt(item.prompt)}
          >
            <span className="starter-chip__title">{item.title}</span>
            <span className="starter-chip__prompt">{item.prompt}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
