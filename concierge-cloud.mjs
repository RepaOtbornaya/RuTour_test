import { conciergeTopicInstruction } from './concierge-boundaries.mjs';

export function workersAIConfig(env = process.env) {
  const account = env.RUTOUR_WORKERS_AI_ACCOUNT?.trim();
  const key = env.RUTOUR_WORKERS_AI_TOKEN?.trim();
  if (!account || !/^[a-f0-9]{32}$/i.test(account) || !key) return null;
  return {
    workersAI: true,
    url: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`,
    model: '@cf/google/gemma-4-26b-a4b-it',
    key,
  };
}

export const workersAIOptions = {
  chat_template_kwargs: { enable_thinking: false },
  store: false,
};

const maxAnswerLength = 2200;
const generalReply = (answer, incomplete = false) => ({
  answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'model',
  ...(incomplete ? { incomplete: true } : {}),
});

async function readModelStream(response, onDelta) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';
  let finished = false;
  let truncated = false;
  try {
    while (!finished && answer.length < maxAnswerLength) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() + '\n' : decoder.decode(value, { stream: true });
      if (buffer.length > 128_000) throw new Error('Workers AI stream exceeded frame limit');
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data) continue;
        if (data === '[DONE]') {
          finished = true;
          break;
        }
        const packet = JSON.parse(data);
        if (packet.error) throw new Error('Workers AI stream failed');
        const choice = packet.choices?.[0];
        const delta = choice?.delta?.content;
        if (typeof delta === 'string') {
          const text = (answer ? delta : delta.trimStart()).slice(0, maxAnswerLength - answer.length);
          if (text) {
            answer += text;
            onDelta(text);
          }
        }
        if (choice?.finish_reason === 'length') truncated = true;
        if (choice?.finish_reason === 'stop' || truncated) finished = true;
      }
      if (done) break;
    }
  } catch (error) {
    if (!answer.trim()) throw error;
  } finally {
    await reader.cancel().catch(() => {});
  }
  if (!answer.trim()) throw new Error('Empty Workers AI reply');
  return generalReply(answer.trim(), !finished || truncated || answer.length >= maxAnswerLength);
}

export async function answerGeneralQuestion(question, history, language, config, request, signal, onDelta) {
  const languageName = new Intl.DisplayNames(['en'], { type: 'language' }).of(language);
  const response = await request(config.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
    redirect: 'error',
    signal,
    body: JSON.stringify({
      model: config.model,
      ...workersAIOptions,
      temperature: 0.25,
      max_completion_tokens: 240,
      ...(onDelta ? { stream: true } : {}),
      messages: [
        {
          role: 'system',
          content: [
            `You are the RuTour assistant. Answer in ${languageName}. Help with general questions as well as Moscow and trips.`,
            conciergeTopicInstruction(language),
            'Start with the answer. Use plain language. For ordinary questions, give two or three short sentences unless the user asks for more detail.',
            'Prefer a precise explanation. Include an example only when requested or needed to understand the answer.',
            'Write plain text with short paragraphs or • bullets. For a draft or translation, return the requested text alone unless the user asks for options.',
            'Use recent messages for follow-up questions. Ask a question only if information needed to answer is missing. Do not add a question, offer, or topic suggestion after a complete answer.',
            'You have no live web access. Say when current information is unavailable. Do not invent addresses, contacts, prices, timetables, events, or links.',
          ].join(' '),
        },
        ...history.map(turn => ({ role: turn.role, content: turn.text })),
        { role: 'user', content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Workers AI returned HTTP ${response.status}`);
  if (onDelta && response.body && response.headers.get('content-type')?.includes('text/event-stream')) {
    return readModelStream(response, onDelta);
  }
  const completion = (await response.json()).choices?.[0]?.message?.content;
  const answer = typeof completion === 'string' ? completion.trim().slice(0, maxAnswerLength) : '';
  if (!answer) throw new Error('Empty Workers AI reply');
  return generalReply(answer);
}
