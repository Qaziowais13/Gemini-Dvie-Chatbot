import type { VisualEdge, VisualNode } from '@gemini-clone/shared';

export interface GraphViewBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface LayoutNode {
  readonly node: VisualNode;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface LayoutEdge {
  readonly edge: VisualEdge;
  readonly path: string;
  readonly labelX: number;
  readonly labelY: number;
}

export interface DagLayoutResult {
  readonly nodes: readonly LayoutNode[];
  readonly edges: readonly LayoutEdge[];
  readonly nodeMap: ReadonlyMap<string, LayoutNode>;
  readonly viewBox: GraphViewBox;
}
