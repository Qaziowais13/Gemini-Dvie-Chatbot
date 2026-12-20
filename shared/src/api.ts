import type { DvieMode } from './dvie.js';
import type { Conversation, Message, ModelInfo, VerifiedModelId } from './models.js';

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'PROVIDER_AUTH_ERROR'
  | 'NOT_FOUND'
  | 'MODEL_UNAVAILABLE'
  | 'CONFLICT'
  | 'FILE_TOO_LARGE'
  | 'INVALID_FILE'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'SAFETY_BLOCKED'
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
  readonly timestamp: string;
}

export interface RestrictedCapability {
  readonly feature: string;
  readonly status: 'restricted';
  readonly reason: string;
}

export interface ModelsResponse {
  readonly defaultModelId: VerifiedModelId;
  readonly models: readonly ModelInfo[];
  readonly restrictedCapabilities?: readonly RestrictedCapability[];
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
  readonly content: string;
  readonly modelId?: VerifiedModelId;
  readonly dvieMode?: DvieMode;
}

export interface RegenerateRequest {
  readonly modelId?: VerifiedModelId;
}
