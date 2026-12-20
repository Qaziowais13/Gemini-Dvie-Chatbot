const SENSITIVE_KEY_PATTERNS = [
  'apikey',
  'api_key',
  'gemini_api_key',
  'x-goog-api-key',
  'authorization',
  'password',
  'passwd',
  'secret',
  'token',
  'cookie',
  'credential',
];

const GOOGLE_KEY_RE = /AIza[0-9A-Za-z_-]{10,}/g;
const BEARER_RE = /Bearer\s+[A-Za-z0-9._~+/-]+=*/gi;
const QUERY_SECRET_RE = /([?&](?:key|api_key|token)=)[^&\s]+/gi;
const OTHER_KEY_RE = /\b(?:sk-[0-9A-Za-z]{10,}|ghp_[0-9A-Za-z]{20,})\b/g;

function isSensitiveKey(key: string): boolean {
  const normalized = key.toLowerCase();
  return SENSITIVE_KEY_PATTERNS.some((pattern) => normalized.includes(pattern));
}

export function redactString(input: string): string {
  return input
    .replace(GOOGLE_KEY_RE, '[REDACTED]')
    .replace(BEARER_RE, 'Bearer [REDACTED]')
    .replace(QUERY_SECRET_RE, '$1[REDACTED]')
    .replace(OTHER_KEY_RE, '[REDACTED]');
}

function redactRecursive(value: unknown, seen: WeakSet<object>): unknown {
  if (typeof value === 'string') return redactString(value);
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);

  if (value instanceof Error) {
    return { name: value.name, message: redactString(value.message) };
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactRecursive(item, seen));
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = isSensitiveKey(k) ? '[REDACTED]' : redactRecursive(v, seen);
  }
  return out;
}

export function redactSecrets(value: unknown): unknown {
  return redactRecursive(value, new WeakSet<object>());
}
