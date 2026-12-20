import '@testing-library/jest-dom/vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ModelSelector } from '../src/components/layout/ModelSelector';

afterEach(cleanup);

describe('ModelSelector', () => {
  it('renders verified models and calls onSelect with the chosen modelId', () => {
    const onSelect = vi.fn();
    render(
      <ModelSelector
        models={VERIFIED_MODELS}
        selectedModelId={DEFAULT_MODEL_ID}
        onSelect={onSelect}
      />,
    );

    const select = screen.getByLabelText('Select model') as HTMLSelectElement;
    expect(select.options).toHaveLength(3);
    expect(select.value).toBe('models/gemini-3.5-flash-lite');

    fireEvent.change(select, { target: { value: 'models/gemini-3-flash-preview' } });
    expect(onSelect).toHaveBeenCalledWith('models/gemini-3-flash-preview');
  });

  it('disables model switching while streaming is in progress', () => {
    render(
      <ModelSelector
        models={VERIFIED_MODELS}
        selectedModelId={DEFAULT_MODEL_ID}
        disabled
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Select model')).toBeDisabled();
  });
});
