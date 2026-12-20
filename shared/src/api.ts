import type { Conversation, Message, ModelInfo, VerifiedModelId } from './models.js';

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'PROVIDER_AUTH_ERROR'
  | 'NOT_FOUND'
  | 'MODEL_UNAVAILABLE'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'INVALID_MODEL'
  | 'RATE_LIMITED'
  | 'UPSTREAM_TIMEOUT'
  | 'UPSTREAM_ERROR'
  | 'INTERNAL_ERROR';

export interface ApiErrorBody {
  readonly code: ApiErrorCode;
  readonly message: string;
  readonly retryable: boolean;
}

export interface ApiErrorPayload {
  readonly error: ApiErrorBody;
}

export interface HealthResponse {
  readonly status: 'ok';
  readonly database: 'ready';
  readonly uptimeSec: number;
  readonly defaultModel: VerifiedModelId;
}

export interface RestrictedCapability {
  readonly feature: string;
  readonly status: 'restricted';
  readonly reason: string;
}

export interface ModelsResponse {
  readonly defaultModelId: VerifiedModelId;
  readonly models: readonly ModelInfo[];
  readonly restrictedCapabilities: readonly RestrictedCapability[];
}

export interface ConversationListResponse {
  readonly conversations: readonly Conversation[];
}

export interface CreateConversationRequest {
  readonly title?: string;
  readonly modelId?: VerifiedModelId;
}

export interface UpdateConversationRequest {
  readonly title?: string;
  readonly modelId?: VerifiedModelId;
}

export interface ConversationResponse {
  readonly conversation: Conversation;
}

export interface ConversationDetailResponse {
  readonly conversation: Conversation;
  readonly messages: readonly Message[];
}

export interface StreamMessageRequest {
  readonly prompt: string;
  readonly modelId?: VerifiedModelId;
}

export interface RegenerateRequest {
  readonly modelId?: VerifiedModelId;
}
