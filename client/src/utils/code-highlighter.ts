import { createElement, type ReactNode } from 'react';
import { getHighlighter } from './hljs-languages';

interface HljsEmitterNode {
  readonly scope?: string;
  readonly children?: readonly (string | HljsEmitterNode)[];
}

interface HljsResultWithEmitter {
  readonly _emitter?: {
    readonly rootNode?: HljsEmitterNode;
  };
}

function toClassName(scope: string | undefined): string | undefined {
  if (!scope) return undefined;
  return scope
    .split('.')
    .map((part) => `hljs-${part.replace(/_$/, '')}`)
    .join(' ');
}

function renderNode(node: string | HljsEmitterNode, key: string): ReactNode {
  if (typeof node === 'string') return node;
  const children = (node.children ?? []).map((child, idx) => renderNode(child, `${key}-${idx}`));
  const className = toClassName(node.scope);
  return className ? createElement('span', { key, className }, children) : children;
}

export function highlightCodeToReact(code: string, language?: string): ReactNode {
  try {
    const hljs = getHighlighter();
    const normalized = language?.trim().toLowerCase();
    const result =
      normalized && hljs.getLanguage(normalized)
        ? hljs.highlight(code, { language: normalized, ignoreIllegals: true })
        : hljs.highlightAuto(code);

    const root = (result as unknown as HljsResultWithEmitter)._emitter?.rootNode;
    if (!root) return code;
    return renderNode(root, 'root');
  } catch {
    return code;
  }
}
