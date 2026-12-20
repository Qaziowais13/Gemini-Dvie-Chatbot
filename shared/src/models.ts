export type MessageRole = 'user' | 'model';

export type MessageStatus = 'streaming' | 'complete' | 'completed' | 'stopped' | 'error';

export type VerifiedModelId =
  'models/gemini-3.5-flash-lite' | 'models/gemini-3-flash-preview' | 'models/gemini-3.1-flash-lite';

export type AllowedMimeType = 'image/png' | 'image/jpeg' | 'image/webp' | 'application/pdf';

export interface ModelInfo {
  readonly id: VerifiedModelId;
  readonly displayName: string;
  readonly inputTokenLimit: number;
  readonly outputTokenLimit: number;
  readonly thinking: boolean;
  readonly isDefault: boolean;
  readonly tierNote: string;
}

export interface Attachment {
  readonly id: string;
  readonly messageId: string;
  readonly originalName: string;
  readonly mimeType: AllowedMimeType;
  readonly byteSize: number;
  readonly createdAt: string;
}

export interface Message {
  readonly id: string;
  readonly conversationId: string;
  readonly role: MessageRole;
  readonly content: string;
  readonly thinking?: string | null;
  readonly status: MessageStatus;
  readonly modelId: VerifiedModelId | null;
  readonly promptTokens: number | null;
  readonly outputTokens: number | null;
  readonly errorCode: string | null;
  readonly turnIndex: number;
  readonly createdAt: string;
  readonly attachments: readonly Attachment[];
}

export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly modelId: VerifiedModelId;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export const DEFAULT_MODEL_ID: VerifiedModelId = 'models/gemini-3.5-flash-lite';

export const ALLOWED_MIME_TYPES: readonly AllowedMimeType[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
];

export const VERIFIED_MODELS: readonly ModelInfo[] = [
  {
    id: 'models/gemini-3.5-flash-lite',
    displayName: 'Gemini 3.5 Flash Lite',
    inputTokenLimit: 1048576,
    outputTokenLimit: 65536,
    thinking: true,
    isDefault: true,
    tierNote: 'Verified Free-Tier default (text, SSE, PNG/PDF, JSON)',
  },
  {
    id: 'models/gemini-3-flash-preview',
    displayName: 'Gemini 3 Flash Preview',
    inputTokenLimit: 1048576,
    outputTokenLimit: 65536,
    thinking: true,
    isDefault: false,
    tierNote: 'Verified Free-Tier thinking-capable Flash model',
  },
  {
    id: 'models/gemini-3.1-flash-lite',
    displayName: 'Gemini 3.1 Flash Lite',
    inputTokenLimit: 1048576,
    outputTokenLimit: 65536,
    thinking: true,
    isDefault: false,
    tierNote: 'Verified Free-Tier lightweight Flash model',
  },
];
