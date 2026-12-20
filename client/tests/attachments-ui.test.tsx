import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PromptComposer } from '../src/components/composer/PromptComposer';
import { usePendingFiles } from '../src/hooks/use-pending-files';

function ComposerAttachmentHarness({
  onSubmit,
}: {
  readonly onSubmit: (t: string, f?: readonly File[]) => void;
}) {
  const { attachments, fileError, addFiles, removeFile } = usePendingFiles();
  return (
    <div>
      {fileError ? <div role="alert">{fileError}</div> : null}
      <PromptComposer
        value=""
        isStreaming={false}
        attachments={attachments}
        onChange={vi.fn()}
        onAddFiles={addFiles}
        onRemoveFile={removeFile}
        onSubmit={onSubmit}
        onStop={vi.fn()}
      />
    </div>
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Composer multimodal attachment UI', () => {
  it('renders image and PDF chips, removes chip, and reports invalid files', () => {
    const createUrl = vi.fn().mockReturnValue('blob:mock-preview');
    const revokeUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: createUrl, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeUrl, configurable: true });

    const onSubmit = vi.fn();
    render(<ComposerAttachmentHarness onSubmit={onSubmit} />);

    const input = screen.getByLabelText('Upload image or PDF files') as HTMLInputElement;
    const png = new File([new Uint8Array(64)], 'diagram.png', { type: 'image/png' });
    const pdf = new File([new Uint8Array(128)], 'paper.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [png, pdf] } });

    expect(screen.getByAltText('diagram.png')).toHaveAttribute('src', 'blob:mock-preview');
    expect(screen.getByText('paper.pdf')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send message' })).not.toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Remove diagram.png' }));
    expect(screen.queryByAltText('diagram.png')).not.toBeInTheDocument();
    expect(revokeUrl).toHaveBeenCalledWith('blob:mock-preview');

    const invalid = new File([new Uint8Array(32)], 'script.exe', {
      type: 'application/x-msdownload',
    });
    fireEvent.change(input, { target: { files: [invalid] } });
    expect(screen.getByRole('alert')).toHaveTextContent('unsupported');
  });
});
