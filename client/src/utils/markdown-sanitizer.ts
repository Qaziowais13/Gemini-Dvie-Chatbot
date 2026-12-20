import { defaultSchema } from 'rehype-sanitize';

const BLOCKED_TAGS = new Set(['script', 'iframe', 'style', 'object', 'embed', 'form', 'input']);

const SAFE_TAG_NAMES = (defaultSchema.tagNames ?? []).filter((tag) => !BLOCKED_TAGS.has(tag));

export const SAFE_MARKDOWN_SCHEMA = {
  ...defaultSchema,
  tagNames: SAFE_TAG_NAMES,
  protocols: {
    ...defaultSchema.protocols,
    href: ['http', 'https', 'mailto'],
    src: ['http', 'https'],
  },
  attributes: {
    ...defaultSchema.attributes,
    code: [['className', /^language-[a-zA-Z0-9_-]+$/]],
    a: ['href', 'title'],
  },
};

const FENCE_RE = /^\s*(`{3,}|~{3,})/;

export function balanceStreamingFences(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  let activeFenceChar: '`' | '~' | null = null;
  let activeFenceLen = 0;

  for (const line of lines) {
    const match = FENCE_RE.exec(line);
    if (!match) continue;
    const marker = match[1] ?? '';
    const char = marker[0] as '`' | '~';
    if (activeFenceChar === null) {
      activeFenceChar = char;
      activeFenceLen = marker.length;
    } else if (char === activeFenceChar && marker.length >= activeFenceLen) {
      const rest = line.slice(match[0].length).trim();
      if (rest.length === 0) {
        activeFenceChar = null;
        activeFenceLen = 0;
      }
    }
  }

  if (activeFenceChar === null) {
    return markdown;
  }
  const closing = activeFenceChar.repeat(activeFenceLen);
  return `${markdown}\n${closing}`;
}
