import { DEFAULT_MODEL_ID, type SseEventMap, type SseEventName } from '@gemini-clone/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { AppError } from '../src/errors/app-error.js';
import { buildSampleAiPlanJson, createDvieStreamApp } from './helpers/dvie-fixtures.js';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';

describe('DvieService fail-safe orchestration', () => {
  const openDbs: Array<{ close: () => void }> = [];

  afterEach(() => {
    while (openDbs.length > 0) openDbs.pop()?.close();
  });

  function setup(ai: FakeAiProvider) {
    const ctx = createDvieStreamApp(ai);
    openDbs.push(ctx.db);
    const conv = ctx.conversationRepo.create({ modelId: DEFAULT_MODEL_ID });
    const msg = ctx.messageRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'Reply',
      turnIndex: 1,
    });
    const events: Array<{ event: SseEventName; payload: unknown }> = [];
    const emit = <K extends SseEventName>(event: K, payload: SseEventMap[K]) => {
      events.push({ event, payload });
    };
    return { ...ctx, msg, events, emit };
  }

  it('skips trivial greetings and handles verified self-arch with zero AI calls', async () => {
    const ai = new FakeAiProvider();
    const { msg, visualRepo, dvieService, events, emit } = setup(ai);

    await dvieService.processTurn({
      messageId: msg.id,
      prompt: 'Hello!',
      assistantReply: 'Hi!',
      modelId: DEFAULT_MODEL_ID,
      emit,
    });
    expect(ai.jsonCalls).toHaveLength(0);
    expect(events.map((e) => (e.payload as { stage?: string }).stage)).toEqual([
      'analyzing',
      'skipped',
    ]);

    events.length = 0;
    await dvieService.processTurn({
      messageId: msg.id,
      prompt: 'Explain this app architecture',
      assistantReply: 'Layered monolith.',
      modelId: DEFAULT_MODEL_ID,
      emit,
    });
    expect(ai.jsonCalls).toHaveLength(0);
    expect(visualRepo.findByMessageId(msg.id)?.plan.sourceType).toBe('verified_self_arch');
    expect(events.some((e) => e.event === 'visual_plan')).toBe(true);
  });

  it('persists AI plans and degrades to unavailable on 429 or bad JSON without throwing', async () => {
    const ai = new FakeAiProvider();
    ai.setJsonBehavior({ json: buildSampleAiPlanJson('workflow', 'OAuth Flow') });
    const { msg, visualRepo, dvieService, events, emit } = setup(ai);
    const base = {
      messageId: msg.id,
      prompt: 'Explain OAuth workflow steps',
      assistantReply: 'Steps...',
      modelId: DEFAULT_MODEL_ID,
      emit,
    };

    await dvieService.processTurn(base);
    expect(ai.jsonCalls).toHaveLength(1);
    expect(visualRepo.findByMessageId(msg.id)?.plan.title).toBe('OAuth Flow');

    events.length = 0;
    ai.setJsonBehavior({ errorToThrow: new AppError(429, 'RATE_LIMITED', 'Quota hit', true) });
    await expect(dvieService.processTurn(base)).resolves.toBeUndefined();
    expect((events[events.length - 1]?.payload as { stage?: string }).stage).toBe('unavailable');

    events.length = 0;
    ai.setJsonBehavior({ json: '{broken' });
    await expect(dvieService.processTurn(base)).resolves.toBeUndefined();
    expect((events[events.length - 1]?.payload as { stage?: string }).stage).toBe('unavailable');
  });
});
