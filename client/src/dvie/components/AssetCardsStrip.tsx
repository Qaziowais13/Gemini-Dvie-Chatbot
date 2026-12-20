import type { VisualAssetRef } from '@gemini-clone/shared';
import { resolveAssetIcon } from '../utils/asset-icon-map';

export interface AssetCardsStripProps {
  readonly assets: readonly VisualAssetRef[];
  readonly selectedNodeId?: string | null;
  readonly onSelectNode?: (nodeId: string) => void;
}

export function AssetCardsStrip({
  assets,
  selectedNodeId = null,
  onSelectNode,
}: AssetCardsStripProps) {
  if (assets.length === 0) return null;

  return (
    <section className="dvie-assets" aria-label="Contextual visual assets">
      <div className="dvie-assets__grid">
        {assets.map((asset) => {
          const Icon = resolveAssetIcon(asset.iconKey);
          const isLinked = Boolean(asset.relatedNodeId);
          const isActive = Boolean(selectedNodeId && asset.relatedNodeId === selectedNodeId);
          return (
            <button
              key={asset.id}
              type="button"
              className={`dvie-asset-card${isActive ? ' dvie-asset-card--active' : ''}`}
              disabled={!isLinked || !onSelectNode}
              onClick={() => {
                if (asset.relatedNodeId && onSelectNode) onSelectNode(asset.relatedNodeId);
              }}
            >
              <span className="dvie-asset-card__icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span className="dvie-asset-card__body">
                <span className="dvie-asset-card__label">{asset.label}</span>
                <span className="dvie-asset-card__caption">{asset.caption}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
