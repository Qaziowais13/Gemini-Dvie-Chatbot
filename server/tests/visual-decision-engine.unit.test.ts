import { describe, expect, it } from 'vitest';
import { decideVisualization } from '../src/dvie/visual-decision-engine.js';

describe('visual-decision-engine', () => {
  it('skips trivial greetings and disabled mode with zero visual triggers', () => {
    expect(decideVisualization('hi').shouldVisualize).toBe(false);
    expect(decideVisualization('Hello!').shouldVisualize).toBe(false);
    expect(decideVisualization('Thanks!').shouldVisualize).toBe(false);
    expect(decideVisualization('Explain microservices architecture', 'off').shouldVisualize).toBe(
      false,
    );
  });

  it('detects verified self-architecture queries about this repository', () => {
    const d1 = decideVisualization('Explain this app architecture and workspaces');
    expect(d1.shouldVisualize).toBe(true);
    expect(d1.isSelfArchitecture).toBe(true);
    expect(d1.preferredKind).toBe('architecture');

    const d2 = decideVisualization('How does our Gemini Clone DVIE codebase structure work?');
    expect(d2.shouldVisualize).toBe(true);
    expect(d2.isSelfArchitecture).toBe(true);
  });

  it('classifies workflow, architecture, pipeline, decision, and explore prompts', () => {
    const arch = decideVisualization('Design a scalable distributed microservices architecture');
    expect(arch.shouldVisualize).toBe(true);
    expect(arch.isSelfArchitecture).toBe(false);
    expect(arch.preferredKind).toBe('architecture');

    const pipe = decideVisualization('Explain an ETL streaming data pipeline');
    expect(pipe.shouldVisualize).toBe(true);
    expect(pipe.preferredKind).toBe('pipeline');

    const dec = decideVisualization('Compare SQL vs NoSQL decision criteria and tradeoffs');
    expect(dec.shouldVisualize).toBe(true);
    expect(dec.preferredKind).toBe('decision_tree');

    const wf = decideVisualization('Walk through the steps of the OAuth login workflow');
    expect(wf.shouldVisualize).toBe(true);

    const explore = decideVisualization('Explain photosynthesis in clear detail', 'explore');
    expect(explore.shouldVisualize).toBe(true);
    expect(explore.preferredKind).toBe('conceptual');
  });
});
