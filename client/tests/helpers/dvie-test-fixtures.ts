import type { VisualPlan } from '@gemini-clone/shared';

export function makeSamplePlan(
  title: string,
  sourceType: VisualPlan['sourceType'] = 'ai_generated',
): VisualPlan {
  return {
    kind: 'architecture',
    title,
    summary: `Summary for ${title}`,
    sourceType,
    nodes: [
      {
        id: 'n1',
        label: 'Client UI',
        level: 1,
        category: 'client',
        summary: 'React frontend',
        assetKey: 'monitor',
      },
      {
        id: 'n2',
        label: 'API Server',
        level: 2,
        category: 'server',
        summary: 'Express backend',
        parentId: 'n1',
        assetKey: 'server',
      },
    ],
    edges: [{ id: 'e1', from: 'n1', to: 'n2', label: 'SSE' }],
    levels: [
      { level: 1, title: 'Presentation', description: 'L1', nodeIds: ['n1'] },
      { level: 2, title: 'Backend', description: 'L2', nodeIds: ['n2'] },
    ],
    assets: [
      { id: 'a1', label: 'Web UI', iconKey: 'monitor', caption: 'React SPA', relatedNodeId: 'n1' },
    ],
  };
}

export function makeJsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function makeSseRes(frames: readonly string[]): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(ctrl) {
      for (const frame of frames) ctrl.enqueue(enc.encode(frame));
      ctrl.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}
