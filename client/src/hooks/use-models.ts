import {
  DEFAULT_MODEL_ID,
  VERIFIED_MODELS,
  type Conversation,
  type ModelInfo,
  type VerifiedModelId,
} from '@gemini-clone/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchModels } from '../services/models-api';

export interface UseModelsOptions {
  readonly activeConversation: Conversation | null;
  readonly onPersistModel: (conversationId: string, modelId: VerifiedModelId) => Promise<void>;
}

export function useModels({ activeConversation, onPersistModel }: UseModelsOptions) {
  const [models, setModels] = useState<readonly ModelInfo[]>(VERIFIED_MODELS);
  const [selectedModelId, setSelectedModelId] = useState<VerifiedModelId>(DEFAULT_MODEL_ID);
  const [isLoading, setIsLoading] = useState(true);
  const userPickedRef = useRef(false);
  const hasActiveConvRef = useRef(activeConversation !== null);
  hasActiveConvRef.current = activeConversation !== null;

  useEffect(() => {
    let active = true;
    fetchModels()
      .then((res) => {
        if (!active) return;
        if (res.models.length > 0) setModels(res.models);
        if (!userPickedRef.current && !hasActiveConvRef.current) {
          setSelectedModelId(res.defaultModelId);
        }
      })
      .catch(() => {
        // Degrade gracefully to verified fallback list from @gemini-clone/shared.
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeConvId = activeConversation?.id ?? null;
  const activeConvModel = activeConversation?.modelId ?? null;

  useEffect(() => {
    if (activeConvModel) {
      setSelectedModelId(activeConvModel);
    }
  }, [activeConvId, activeConvModel]);

  const selectModel = useCallback(
    (modelId: VerifiedModelId) => {
      userPickedRef.current = true;
      setSelectedModelId(modelId);
      if (activeConvId && modelId !== activeConvModel) {
        void onPersistModel(activeConvId, modelId);
      }
    },
    [activeConvId, activeConvModel, onPersistModel],
  );

  return { models, selectedModelId, isLoading, selectModel };
}
