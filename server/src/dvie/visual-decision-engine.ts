import type { DvieMode, VisualKind } from '@gemini-clone/shared';

export type VisualComplexity = 'simple' | 'medium' | 'complex';

export interface VisualDecision {
  readonly shouldVisualize: boolean;
  readonly isSelfArchitecture: boolean;
  readonly preferredKind: VisualKind;
  readonly complexity: VisualComplexity;
  readonly reason: string;
}

const GREETING_RE =
  /^(hi+|hello+|hey+|yo+|sup|thanks|thank you|thx|ok|okay|cool|great|bye|goodbye|good (morning|afternoon|evening|night)|how are you|who are you|what's up)[!?. ]*$/i;
const TRIVIAL_MATH_RE = /^[\d\s+\-*/^()=.?]+$/;
const SELF_SUBJ_RE =
  /\b(this app|our app|your app|this project|our project|this codebase|this repo|gemini clone|dvie|your architecture)\b/i;
const SELF_TOPIC_RE =
  /\b(architecture|design|structure|codebase|internals|modules|workspaces|folders|components|stack|how (does|do) (this|it|you) work)\b/i;
const EXPLICIT_VISUAL_RE =
  /\b(diagram|visual(?:ize|s|ization)?|flowchart|chart|uml|concept map|mind map|blueprint|dig)\b/i;
const COMPLEX_RE =
  /\b(architecture|distributed|pipeline|database|security|microservice|layer|api|system|pathway|circulation|hierarch)/gi;

const KIND_RULES: readonly [VisualKind, RegExp][] = [
  [
    'decision_tree',
    /\b(decision|trade-?off|choose between|criteria|branching|if\/else|compare)\b/i,
  ],
  ['lifecycle', /\b(lifecycle|life cycle|state machine|states|transitions|phases|stages|cycle)\b/i],
  ['pipeline', /\b(pipeline|etl|ci\/cd|ingest|streaming|sse|data flow|event stream)\b/i],
  ['dependency_graph', /\b(dependencies|dependency|module graph|coupling|imports)\b/i],
  [
    'interaction',
    /\b(sequence|handshake|oauth|protocol|request\/response|client-server|api call|interaction)\b/i,
  ],
  [
    'architecture',
    /\b(architecture|system design|microservice|monolith|database|schema|backend|frontend|distributed|kubernetes|layers|stack|uml)\b/i,
  ],
  [
    'workflow',
    /\b(workflow|step[- ]by[- ]step|steps?|process|algorithm|how does|how do|explain how|flow|pathway|circulation|mechanism)\b/i,
  ],
  [
    'knowledge_graph',
    /\b(knowledge graph|concept map|mind map|taxonomy|hierarch(?:y|ical|ies)|hirearch|ecosystem|overview of|structure of|anatomy|organ)\b/i,
  ],
];

function computeComplexity(text: string): VisualComplexity {
  const words = text.split(/\s+/).filter(Boolean).length;
  const hits = (text.match(COMPLEX_RE) ?? []).length;
  if (hits >= 2 || words >= 24) return 'complex';
  return hits >= 1 || words >= 10 ? 'medium' : 'simple';
}

function matchKind(text: string): VisualKind | null {
  for (const [kind, re] of KIND_RULES) if (re.test(text)) return kind;
  return null;
}

function make(
  shouldVisualize: boolean,
  isSelfArchitecture: boolean,
  preferredKind: VisualKind,
  complexity: VisualComplexity,
  reason: string,
): VisualDecision {
  return { shouldVisualize, isSelfArchitecture, preferredKind, complexity, reason };
}

export function decideVisualization(
  prompt: string,
  mode: DvieMode = 'auto',
  assistantReply = '',
): VisualDecision {
  if (mode === 'off') return make(false, false, 'conceptual', 'simple', 'Visual mode is off.');
  const trimmed = prompt.trim();
  if (!trimmed || GREETING_RE.test(trimmed) || TRIVIAL_MATH_RE.test(trimmed)) {
    return make(false, false, 'conceptual', 'simple', 'Greeting or trivial prompt skipped.');
  }
  if (SELF_SUBJ_RE.test(trimmed) && SELF_TOPIC_RE.test(trimmed)) {
    return make(true, true, 'architecture', 'complex', 'Verified self-architecture query.');
  }

  const combined = `${trimmed}\n${assistantReply.slice(0, 600)}`;
  if (EXPLICIT_VISUAL_RE.test(trimmed)) {
    const kind = matchKind(trimmed) ?? matchKind(combined) ?? 'workflow';
    return make(true, false, kind, computeComplexity(combined), 'Explicit visual request.');
  }
  const matched = matchKind(trimmed);
  if (matched) {
    return make(true, false, matched, computeComplexity(combined), `Matched ${matched}.`);
  }
  if (mode === 'explore' && trimmed.split(/\s+/).filter(Boolean).length >= 4) {
    return make(true, false, 'conceptual', computeComplexity(combined), 'Explore mode active.');
  }
  return make(false, false, 'conceptual', 'simple', 'Text response is sufficient.');
}
