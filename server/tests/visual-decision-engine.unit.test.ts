import { describe, expect, it } from 'vitest';
import { decideVisualization } from '../src/dvie/visual-decision-engine.js';

const CIRCULATORY_PROMPT =
  'Explain the human circulatory system, including the structure of the heart, its four chambers, pulmonary circulation, systemic circulation, and the complete pathway of blood flow. Generate a hierarchical interactive diagram showing the blood flow step by step, with labeled components, directional arrows, and explanations for each component.';

const FOLLOWUP_PROMPT =
  'i want visual dig of this flow system in visuals tab or screen, can you do it';

describe('visual-decision-engine', () => {
  it('skips trivial greetings, math, and disabled mode with zero visual triggers', () => {
    expect(decideVisualization('hi').shouldVisualize).toBe(false);
    expect(decideVisualization('Hello!').shouldVisualize).toBe(false);
    expect(decideVisualization('Thanks!').shouldVisualize).toBe(false);
    expect(decideVisualization('2+2').shouldVisualize).toBe(false);
    expect(decideVisualization('Explain microservices architecture', 'off').shouldVisualize).toBe(
      false,
    );
  });

  it('detects verified self-architecture queries about this repository only', () => {
    const d1 = decideVisualization('Explain this app architecture and workspaces');
    expect(d1.shouldVisualize).toBe(true);
    expect(d1.isSelfArchitecture).toBe(true);
    expect(d1.preferredKind).toBe('architecture');

    const d2 = decideVisualization("Show this app's architecture");
    expect(d2.shouldVisualize).toBe(true);
    expect(d2.isSelfArchitecture).toBe(true);

    const d3 = decideVisualization('How does our Gemini Clone DVIE codebase structure work?');
    expect(d3.shouldVisualize).toBe(true);
    expect(d3.isSelfArchitecture).toBe(true);
  });

  it('triggers visualization in auto mode for circulatory system and explicit visual follow-ups', () => {
    const bio = decideVisualization(CIRCULATORY_PROMPT, 'auto');
    expect(bio.shouldVisualize).toBe(true);
    expect(bio.isSelfArchitecture).toBe(false);
    expect(bio.complexity).toBe('complex');

    const followup = decideVisualization(FOLLOWUP_PROMPT, 'auto', 'Pulmonary blood flow pathway');
    expect(followup.shouldVisualize).toBe(true);
    expect(followup.isSelfArchitecture).toBe(false);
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
