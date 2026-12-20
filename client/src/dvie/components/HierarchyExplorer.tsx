import type { VisualNode, VisualPlan } from '@gemini-clone/shared';
import { useMemo, useState } from 'react';
import { buildNodeBreadcrumbs } from '../utils/graph-selection';
import { HierarchyControls } from './HierarchyControls';
import { HierarchyLevelGroup } from './HierarchyLevelGroup';

export interface HierarchyExplorerProps {
  readonly plan: VisualPlan;
  readonly selectedNodeId?: string | null;
  readonly onSelectNode: (nodeId: string) => void;
}

export function HierarchyExplorer({
  plan,
  selectedNodeId = null,
  onSelectNode,
}: HierarchyExplorerProps) {
  const [detailMode, setDetailMode] = useState(false);
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(() => new Set());
  const nodeMap = useMemo(
    () => new Map<string, VisualNode>(plan.nodes.map((n) => [n.id, n])),
    [plan.nodes],
  );
  const breadcrumbs = useMemo(
    () => buildNodeBreadcrumbs(plan, selectedNodeId),
    [plan, selectedNodeId],
  );
  const sortedLevels = useMemo(
    () => [...plan.levels].sort((a, b) => a.level - b.level),
    [plan.levels],
  );

  const toggleLevel = (lvl: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(lvl)) next.delete(lvl);
      else next.add(lvl);
      return next;
    });
  };

  return (
    <section className="dvie-hierarchy" aria-label="Architecture hierarchy explorer">
      <HierarchyControls
        detailMode={detailMode}
        breadcrumbs={breadcrumbs}
        onSetDetailMode={setDetailMode}
        onExpandAll={() => setCollapsed(new Set())}
        onCollapseAll={() => setCollapsed(new Set(sortedLevels.map((l) => l.level)))}
        onSelectNode={onSelectNode}
      />
      <div className="dvie-level-list">
        {sortedLevels.map((lvl) => (
          <HierarchyLevelGroup
            key={lvl.level}
            level={lvl}
            isOpen={!collapsed.has(lvl.level)}
            detailMode={detailMode}
            selectedNodeId={selectedNodeId}
            nodeMap={nodeMap}
            onToggle={toggleLevel}
            onSelectNode={onSelectNode}
          />
        ))}
      </div>
    </section>
  );
}
