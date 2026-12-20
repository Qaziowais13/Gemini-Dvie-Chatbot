import type { VisualKind } from '@gemini-clone/shared';
import { createApp } from '../../src/app.js';
import { loadEnv } from '../../src/config/env.js';
import { createLogger } from '../../src/config/logger.js';
import { openDatabase } from '../../src/db/database.js';
import { DvieService } from '../../src/dvie/dvie-service.js';
import { VisualPlannerService } from '../../src/dvie/visual-planner-service.js';
import { VisualRepo } from '../../src/dvie/visual-repo.js';
import { ConversationRepo } from '../../src/repositories/conversation-repo.js';
import { MessageRepo } from '../../src/repositories/message-repo.js';
import { ChatOrchestrator } from '../../src/services/chat-orchestrator.js';
import type { FakeAiProvider } from './fake-ai-provider.js';

export function buildSampleAiPlanJson(kind: VisualKind, title: string): string {
  return JSON.stringify({
    kind,
    title,
    summary: `Summary for ${title}.`,
    sourceType: 'ai_generated',
    nodes: [
      {
        id: 'n1',
        label: title,
        level: 1,
        category: 'step',
        summary: 'Primary node',
        assetKey: 'workflow',
      },
    ],
    edges: [],
    levels: [{ level: 1, title: 'Overview', description: 'Top level', nodeIds: ['n1'] }],
    assets: [],
  });
}

export function createDvieStreamApp(ai: FakeAiProvider) {
  const db = openDatabase(':memory:');
  const logger = createLogger(() => undefined);
  const conversationRepo = new ConversationRepo(db);
  const messageRepo = new MessageRepo(db);
  const visualRepo = new VisualRepo(db);
  const dvieService = new DvieService({
    visualRepo,
    planner: new VisualPlannerService(ai),
    logger,
  });
  const chatOrchestrator = new ChatOrchestrator({
    aiProvider: ai,
    conversationRepo,
    messageRepo,
    logger,
    dvieService,
  });
  const app = createApp({
    env: loadEnv({}),
    logger,
    aiProvider: ai,
    chatOrchestrator,
    dvie: { visualRepo, conversationRepo },
  });
  return { db, app, conversationRepo, messageRepo, visualRepo, dvieService };
}
