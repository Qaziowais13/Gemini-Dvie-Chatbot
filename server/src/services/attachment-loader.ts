import type { Message } from '@gemini-clone/shared';
import type { AiInlineDataPart } from '../ai/ai-provider.js';
import type { ILogger } from '../config/logger.js';
import type { IAttachmentRepo } from '../repositories/interfaces.js';
import type { ValidatedUploadFile } from '../storage/file-validator.js';
import type { IUploadStore } from '../storage/upload-store.js';

export async function loadInlineAttachments(
  messages: readonly Message[],
  attachmentRepo?: IAttachmentRepo,
  uploadStore?: IUploadStore,
  logger?: ILogger,
): Promise<Map<string, AiInlineDataPart[]>> {
  const result = new Map<string, AiInlineDataPart[]>();
  if (!attachmentRepo || !uploadStore || messages.length === 0) {
    return result;
  }

  const storedByMsg = attachmentRepo.listStoredByMessageIds(messages.map((m) => m.id));
  for (const [messageId, records] of storedByMsg.entries()) {
    const parts: AiInlineDataPart[] = [];
    for (const rec of records) {
      try {
        const data = await uploadStore.readFileBase64(rec.storedName);
        parts.push({ type: 'inlineData', mimeType: rec.mimeType, data });
      } catch (err) {
        logger?.warn('Skipped unreadable attachment during context assembly', {
          messageId,
          storedName: rec.storedName,
          cause: err,
        });
      }
    }
    if (parts.length > 0) {
      result.set(messageId, parts);
    }
  }
  return result;
}

export async function persistValidatedUploads(
  messageId: string,
  files: readonly ValidatedUploadFile[],
  uploadStore: IUploadStore,
  attachmentRepo: IAttachmentRepo,
): Promise<string[]> {
  const savedNames: string[] = [];
  try {
    for (const file of files) {
      const { storedName } = await uploadStore.saveFile(file.buffer, file.extension);
      savedNames.push(storedName);
      attachmentRepo.create({
        messageId,
        originalName: file.originalName,
        storedName,
        mimeType: file.mimeType,
        byteSize: file.byteSize,
      });
    }
    return savedNames;
  } catch (err) {
    if (savedNames.length > 0) {
      await uploadStore.deleteFiles(savedNames);
    }
    throw err;
  }
}
