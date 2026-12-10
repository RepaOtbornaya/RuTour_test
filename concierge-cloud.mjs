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

export async function answerGeneralQuestion(question, history, language, config, request, signal) {
  const response = await request(config.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
    redirect: 'error',
    signal,
    body: JSON.stringify({
      model: config.model,
      ...workersAIOptions,
      temperature: 0.25,
      max_completion_tokens: 300,
      messages: [
        {
          role: 'system',
          content: `You are the RuTour assistant. Answer the user's question directly in ${language}. Help with general questions as well as Moscow and trips. Start with the answer. Use plain language and an example when useful. Keep simple answers to a few sentences. Use short paragraphs or plain-text bullets for more detailed requests. If the user asks for a draft or a translation, start with the requested text. Ask a single clarifying question only when you need more information. You have no live web access. Say when current information is unavailable. Do not invent addresses, contacts, prices, timetables, events, or links. Use the recent conversation for relevant follow-up questions.`,
        },
        ...history.map(turn => ({ role: turn.role, content: turn.text })),
        { role: 'user', content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Workers AI returned HTTP ${response.status}`);
  const completion = (await response.json()).choices?.[0]?.message?.content;
  const answer = typeof completion === 'string' ? completion.trim().slice(0, 2200) : '';
  if (!answer) throw new Error('Empty Workers AI reply');
  return { answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'model' };
}
