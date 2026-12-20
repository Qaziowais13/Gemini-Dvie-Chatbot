import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { balanceStreamingFences, SAFE_MARKDOWN_SCHEMA } from '../../utils/markdown-sanitizer';
import { CodeBlock } from './CodeBlock';

export interface MarkdownRendererProps {
  readonly content: string;
  readonly isStreaming?: boolean;
}

function extractCodeProps(children: ReactNode): { code: string; language?: string } | null {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return null;
  const className = children.props.className ?? '';
  const match = /language-([a-zA-Z0-9_-]+)/.exec(className);
  const raw = Array.isArray(children.props.children)
    ? children.props.children.join('')
    : String(children.props.children ?? '');
  return { code: raw.replace(/\n$/, ''), language: match?.[1] };
}

const SAFE_HREF_RE = /^(https?:|mailto:)/i;

const MARKDOWN_COMPONENTS: Components = {
  pre({ children }) {
    const block = extractCodeProps(children);
    if (block) {
      return <CodeBlock code={block.code} language={block.language} />;
    }
    return <pre>{children}</pre>;
  },
  code({ children }) {
    return <code className="md-inline-code">{children}</code>;
  },
  a({ href, children }) {
    if (!href || !SAFE_HREF_RE.test(href)) {
      return <span>{children}</span>;
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
};

export function MarkdownRenderer({ content, isStreaming = false }: MarkdownRendererProps) {
  const safeContent = isStreaming ? balanceStreamingFences(content) : content;

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, SAFE_MARKDOWN_SCHEMA]]}
        components={MARKDOWN_COMPONENTS}
      >
        {safeContent}
      </ReactMarkdown>
    </div>
  );
}
