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
      max_completion_tokens: 240,
      messages: [
        {
          role: 'system',
          content: [
            `You are the RuTour assistant. Answer in ${language}. Help with general questions as well as Moscow and trips.`,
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
  const completion = (await response.json()).choices?.[0]?.message?.content;
  const answer = typeof completion === 'string' ? completion.trim().slice(0, 2200) : '';
  if (!answer) throw new Error('Empty Workers AI reply');
  return { answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'model' };
}
