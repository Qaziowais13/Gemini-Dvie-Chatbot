import type { ModelInfo, VerifiedModelId } from '@gemini-clone/shared';
import { ChevronDown } from 'lucide-react';

export interface ModelSelectorProps {
  readonly models: readonly ModelInfo[];
  readonly selectedModelId: VerifiedModelId;
  readonly disabled?: boolean;
  readonly onSelect: (modelId: VerifiedModelId) => void;
}

function formatOptionLabel(model: ModelInfo): string {
  const note = model.isDefault
    ? 'Default'
    : model.id.includes('3-flash')
      ? 'Thinking'
      : 'Lightweight';
  return `${model.displayName} · ${note}`;
}

export function ModelSelector({
  models,
  selectedModelId,
  disabled = false,
  onSelect,
}: ModelSelectorProps) {
  const current = models.find((m) => m.id === selectedModelId);

  return (
    <div className="model-selector" title={current?.tierNote ?? 'Select verified Gemini model'}>
      <select
        className="model-selector__select"
        aria-label="Select model"
        value={selectedModelId}
        disabled={disabled}
        onChange={(event) => onSelect(event.target.value as VerifiedModelId)}
      >
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {formatOptionLabel(model)}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="model-selector__chevron" aria-hidden="true" />
    </div>
  );
}
