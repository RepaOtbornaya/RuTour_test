import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { renderModel, startRenderModel, useRenderModel } from './render-model.mjs';
import { createConciergeKnowledge, ecuador, metroAsset } from './concierge-knowledge.mjs';
import { answerMetroRoute, metroStationChoices } from './metro-routing.mjs';
import { answerGeneralQuestion, workersAIConfig, workersAIOptions } from './concierge-cloud.mjs';

const html = await readFile(new URL('./RUtour.html', import.meta.url), 'utf8');
const conciergeSource = await readFile(new URL('./site-concierge.js', import.meta.url), 'utf8');
const bootSource = await readFile(new URL('./site-boot.js', import.meta.url), 'utf8');
const readCatalogue = name => JSON.parse(html.match(new RegExp(`^const ${name} = (\\[.*\\]);$`, 'm'))[1]);
const embassies = readCatalogue('EMBASSIES').map(item => item.code === ecuador.code ? ecuador : item);
const diplomacy = JSON.parse(html.match(/^const DIPLOMACY = ({.*});$/m)[1]);
const siteHtml = html.replace(/^const EMBASSIES = \[.*\];$/m,
  () => `const EMBASSIES = ${JSON.stringify(embassies).replaceAll('<', '\\u003c')};`)
  .replace(/\/\/ --- features\/concierge\.js ---[\s\S]*?(?=\/\/ --- boot\.js ---)/, () => conciergeSource + '\n\n')
  .replace(/\/\/ --- boot\.js ---[\s\S]*?(?=\n\}\)\(\);\n<\/script>)/, () => bootSource + '\n');
const metroSvg = await readFile(new URL('./metro-moscow.svg', import.meta.url));
const metroStationsJson = JSON.stringify(metroStationChoices);
const allPlaces = [...new Map([...readCatalogue('stops'), ...readCatalogue('places')]
  .map(place => [place.id, place])).values()];
const catalogue = allPlaces.filter(place => place.region === 'moscow');
const answerKnowledge = createConciergeKnowledge(embassies, diplomacy, allPlaces, readCatalogue('REGION_CITIES'));
const events = readCatalogue('NEWS').filter(event => event.verified && event.eventStart && event.eventEnd);
const catalogueEventIds = new Set(events.map(event => event.id));
const catalogueById = new Map(catalogue.map(place => [place.id, place]));
const practicalQuestion = /билет|стоим|цена|адрес|расписан|виза|въезд|ticket|price|venue|schedule|visa/iu;
const replyFollowup = /^(?:а |and |what about)/iu;
const sections = {
  home: 'Homepage',
  events: 'Moscow events, exhibitions, concerts, festivals',
  prepare: 'Trip preparation, citizenship, visas, documents, entry',
  arrival: 'Arrival, airport, transfers, mobile internet',
  routes: 'Walking routes and itinerary builder',
  tours: 'Excursions, guide languages',
  hotels: 'Hotels map',
  restaurants: 'Restaurants',
  cash: 'Currency exchange',
  guide: 'Places directory',
  alerts: 'Safety',
  contacts: 'Contacts and embassies',
};
const eventTerms = /афиш|мероприят|событ|выстав|концерт|фестивал|event|exhibit|concert|festival|活动|展览|فعاليات|कार्यक्रम|exposition|etkinlik/iu;
const navigationTerms = /где на сайте|где найти.{0,30}раздел|какой раздел|документ|гражданств|виз[аыуе]|аэропорт|сим-карт|which section|where on (?:the|your) site|visa|citizenship|airport|签证|机场|تأشيرة|مطار|वीज़ा|aéroport|vize/iu;
const entryTerms = /документ.{0,32}(?:поездк|въезд|росси)|подготов.{0,20}поездк|гражданств|виз[аыуе]|правила въезда|entry requirements|travel documents|\bvisa\b|citizenship|签证|入境|تأشيرة|دخول|वीज़ा|प्रवेश|vize|citoyenneté/iu;
const eventKinds = [
  ['exhibition', /выстав|exhibit|展览|معرض|प्रदर्श|exposition|sergi/iu],
  ['concert', /концерт|concert|音乐会|حفلة|संगीत|konser/iu],
  ['festival', /фестивал|festival|节庆|مهرجان|उत्सव/iu],
];
const entryGuidance = [
  'Откройте «Подготовка к поездке» и выберите страну гражданства. Там есть справка по въезду и ссылки на официальные источники.',
  'Open Trip Preparation and select your country of citizenship for entry guidance and links to official sources.',
  '打开“行前准备”并选择国籍，查看入境指南和官方信息链接。',
  'افتح قسم التحضير للسفر واختر بلد جنسيتك للاطلاع على إرشادات الدخول وروابط المصادر الرسمية.',
  'यात्रा की तैयारी अनुभाग खोलें और प्रवेश की जानकारी और आधिकारिक स्रोतों के लिए अपनी नागरिकता का देश चुनें।',
  'Ouvrez « Préparer le voyage » et sélectionnez votre pays de nationalité pour consulter les informations et les sources officielles.',
  'Giriş bilgileri ve resmi kaynaklar için seyahat hazırlığı bölümünü açıp vatandaşlık ülkenizi seçin.',
];
const defaults = new Set(['alex', 'red', 'zaryadye', 'gate', 'vdnh', 'cosmos', 'muzeon', 'gorky', 'neskuchny']);
const words = text => text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
const languages = ['ru', 'en', 'zh', 'ar', 'hi', 'fr', 'tr'];
const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });
const moscowDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' });

function isLocalModel(url) {
  const parsed = URL.parse(url ?? '');
  return parsed?.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname) &&
    !parsed.username && !parsed.password;
}

function selectIds(ids, allowed, limit) {
  return [...new Set((Array.isArray(ids) ? ids : []).filter(id => allowed.has(id)))].slice(0, limit);
}

function boundedIdList(values, limit) {
  return values.length ? { type: 'array', items: { enum: values }, maxItems: limit } : { type: 'array', maxItems: 0 };
}

function dateHints(today) {
  const date = new Date(`${today}T00:00:00Z`);
  const shift = days => new Date(date.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  const weekday = date.getUTCDay();
  const toSaturday = (6 - weekday + 7) % 7;
  return {
    tomorrow: shift(1),
    weekend: weekday === 0 ? [today] : [shift(toSaturday), shift(toSaturday + 1)],
  };
}

function findEventDays(question, dates) {
  const days = question.match(/\b20\d{2}-\d{2}-\d{2}\b/g) ?? [];
  if (/сегодня|\btoday\b|今天|اليوم|आज|aujourd’hui|aujourd'hui|bugün/iu.test(question)) days.push(dates.today);
  if (/завтра|\btomorrow\b|明天|غدًا|demain|yarın/iu.test(question)) days.push(dates.tomorrow);
  if (/на выходн|this weekend|本周末|ce week-end|bu hafta sonu/iu.test(question)) days.push(...dates.weekend);
  return days;
}

function matchingEvents(question, dates, candidates = events) {
  const days = findEventDays(question, dates);
  const kinds = eventKinds.filter(([, pattern]) => pattern.test(question)).map(([kind]) => kind);
  return candidates.filter(event => event.region === 'moscow' && event.eventEnd >= dates.today &&
    (!kinds.length || kinds.includes(event.kind)) &&
    (!days.length || days.some(day => event.eventStart <= day && event.eventEnd >= day)))
    .sort((a, b) => a.eventStart.localeCompare(b.eventStart));
}

function namedEvent(question, languageIndex) {
  const stem = word => word.replace(/[аеёиоуыэюяьй]+$/u, '');
  const query = new Set(words(question).map(stem));
  const matches = events.filter(event => {
    const first = words(event.title[languageIndex] || event.title[1])[0];
    return first?.length >= 5 && query.has(stem(first));
  });
  return matches.length === 1 ? matches[0] : null;
}

const navigationAnswers = [
  [/аэропорт|сим-карт|первые часы|airport|mobile internet/iu, 'arrival',
    'Откройте «Первые часы в Москве». Там собраны варианты трансфера и связи.',
    'Open the arrival guide for transfers and mobile internet.'],
  [/афиш|\bevents?\b/iu, 'events', 'Откройте афишу Москвы.', 'Open the Moscow events listings.'],
  [/ресторан|restaurant/iu, 'restaurants', 'Откройте раздел «Рестораны».', 'Open the restaurants section.'],
  [/отел|гостиниц|hotel/iu, 'hotels', 'Откройте карту отелей.', 'Open the hotel map.'],
  [/экскурс|гид|guided tour/iu, 'tours', 'Откройте раздел «Экскурсии».', 'Open the tours section.'],
  [/обмен.{0,12}валют|currency exchange/iu, 'cash', 'Откройте раздел «Обмен валюты».', 'Open the currency exchange section.'],
  [/посольств|контакт|embass|contacts/iu, 'contacts', 'Откройте контакты и посольства.', 'Open contacts and embassies.'],
  [/маршрут|достопримечательн|routes?|places/iu, 'routes', 'Откройте маршруты и конструктор прогулки.', 'Open the routes and walk builder.'],
];

function catalogueAnswer(input, question, fallback = false) {
  const languageIndex = languages.indexOf(input.language);
  const result = (answer, pageIds, eventIds = [], placeIds = []) =>
    ({ answer, pageIds, eventIds, placeIds, itinerary: false, source: 'catalogue', ...(fallback ? { fallback: true } : {}) });
  if (entryTerms.test(question)) return result(entryGuidance[languageIndex], ['prepare']);
  // Direct catalogue answers use the interface's Russian and English copy.
  if (!['ru', 'en'].includes(input.language)) return null;
  const isRussian = input.language === 'ru';
  const itinerary = (text, placeIds, eventIds = []) =>
    ({ ...result(text, ['routes'], eventIds, placeIds), itinerary: true });
  if (/теплоход|речн.{0,14}прогул|круиз|boat|river cruise/iu.test(question)) {
    return {
      ...result(isRussian
        ? 'Выбери дату прогулки у оператора. На его сайте можно проверить рейс, причал и купить билеты.'
        : 'Choose a date with the cruise operator and check the departure pier and tickets.', ['tours']),
      links: [{url: 'https://flotilla-radisson.ru/', label: isRussian ? 'Расписание и билеты у оператора' : 'Cruise schedule and tickets'}],
    };
  }
  if (/зим(?:а|у|ой|н)|\bwinter\b/iu.test(question) &&
      (/москв|moscow|погуля|прогул|куда сход|walk/iu.test(question) || /^(?:зима|winter)[?!. ]*$/iu.test(question)) &&
      !eventTerms.test(question)) {
    const festival = events.find(item => item.id === 4001 && item.eventEnd >= moscowDate.format(new Date()));
    const text = isRussian
      ? 'Зимой в Москве можно прогуляться по ВДНХ и зайти в музей космонавтики, чтобы согреться. Начни у главного входа ВДНХ.'
      : 'For a winter walk, start at the VDNKh entrance and warm up at the Museum of Cosmonautics.';
    return itinerary(text, ['gate', 'vdnh', 'cosmos'], festival ? [festival.id] : []);
  }
  if (/впервые (?:еду |поеду |приехал[аи]? )?в москв|пешеходн.{0,16}маршрут.{0,14}центр|first (?:time |trip )?(?:in |to )moscow|walk.{0,20}city cent/iu.test(question)) {
    return itinerary(isRussian
      ? 'Начни в Александровском саду, пройди через Красную площадь и закончи прогулку в Зарядье.'
      : 'Start at Alexander Garden, walk through Red Square, and finish at Zaryadye.', ['alex', 'red', 'zaryadye']);
  }
  if (/^(?:сегодня|today)[?! .]*$/iu.test(question)) {
    const today = moscowDate.format(new Date());
    const hits = matchingEvents(question, { today, ...dateHints(today) }).slice(0, 5);
    return result(hits.length
      ? (isRussian ? 'Вот что есть сегодня в афише RuTour.' : 'Here is what RuTour lists for today.')
      : (isRussian ? 'На сегодня в афише RuTour пока нет событий.' : 'RuTour has no listings for today.'),
    ['events'], hits.map(item => item.id));
  }
  const previous = Array.isArray(input.history) ? input.history.slice(-6) : [];
  const previousCards = previous.findLast(turn => turn?.role === 'assistant');
  const previousEvents = selectIds(previousCards?.eventIds, catalogueEventIds, 5);
  const previousQuestion = previous.findLast(turn => turn?.role === 'user' && typeof turn.text === 'string')?.text ?? '';
  if (/^(?:привет|здравствуйте|добрый день|hello|hi|hey)[!. ]*$/iu.test(question)) {
    return result(isRussian ? 'Привет! Спроси, какие события есть в афише или где найти раздел сайта.' :
      'Hello! Ask about Moscow events or where to find a section of RuTour.', []);
  }
  const navigation = /^(?:где|как (?:найти|открыть|перейти)|where|how (?:to|do i) (?:find|open))/iu.test(question);
  if (navigation || fallback) {
    const section = navigationAnswers.find(([pattern]) => pattern.test(question));
    if (section && section[1] !== 'events') return result(section[isRussian ? 2 : 3], [section[1]]);
  }
  const today = moscowDate.format(new Date());
  const dates = {today, ...dateHints(today)};
  const asksForList = /^(?:какие|что (?:есть|ид[её]т|проходит|будет|в афише|сегодня|завтра)|куда сходить|покажи(?:те)?|есть ли|what(?:'s| is| are)|show|any|are there)(?:[\s?!.,]|$)/iu.test(question);
  const namesEventType = eventTerms.test(question);
  const refersToEvents = /^(?:а |and |what about)|из (?:них|этих)|of (?:these|them)/iu.test(question);
  const ticketQuestion = /билет|стоим|цена|адрес|где проходит|где пройд|расписан|время сеанса|ticket|price|venue|where is it|schedule/iu.test(question);
  const event = namedEvent(question, languageIndex) ??
    (ticketQuestion && previousEvents.length === 1 ? events.find(item => item.id === previousEvents[0]) : null);
  if (event && ticketQuestion) {
    return result(isRussian ? 'Расписание, площадку и билеты уточни у организатора по ссылке в карточке.' :
      'Check the venue, schedule and tickets with the organiser linked in the event card.', ['events'], [event.id]);
  }
  if (event && !findEventDays(question, dates).length) {
    return result(event.summary[languageIndex] || event.summary[1], ['events'], [event.id]);
  }
  const dateQuery = findEventDays(question, dates).length > 0;
  if (dateQuery && refersToEvents && !namesEventType && previousEvents.length) {
    const categories = eventKinds.filter(([, pattern]) => pattern.test(previousQuestion)).map(([kind]) => kind);
    const candidates = events.filter(item => categories.length ? categories.includes(item.kind) :
      previousEvents.length !== 1 || previousEvents.includes(item.id));
    const hits = matchingEvents(question, dates, candidates);
    return result(hits.length
      ? (isRussian ? 'Вот что есть в афише на эту дату.' : 'Here are the listings for that date.')
      : (isRussian ? 'В афише RuTour ничего не нашлось на эту дату.' : 'RuTour has no matching listings for that date.'),
    ['events'], hits.slice(0, 5).map(item => item.id));
  }
  if (refersToEvents && previousEvents.length && !dateQuery && fallback) {
    return {
      ...result(isRussian ? 'Вот карточки, которые мы обсуждали. Открой нужное событие для подробностей.' :
        'Here are the events we discussed. Open a card for details.', ['events'], previousEvents),
      matchEvent: true,
    };
  }
  const mentionsPreference = /бесплат|платн|реб[её]н|дет[ье]|рядом|метро|стоим|билет|популяр|лучше|вечер|утром|free|child|near|price|ticket|best|evening/iu.test(question);
  const dateBrowsing = dateQuery && /куда сходить|что (?:есть|ид[её]т|проходит|будет)|things to do|where to go|what(?:'s| is) on/iu.test(question);
  const wantsFree = /бесплат|\bfree\b/iu.test(question);
  const wantsFamily = /для дете|с детьм|для реб[её]н|с реб[её]н|семейн|for children|with kids|family-friendly/iu.test(question);
  if ((namesEventType || dateBrowsing || refersToEvents && previousEvents.length) && (wantsFree || wantsFamily)) {
    const candidates = namesEventType || !previousEvents.length ? events : events.filter(event => previousEvents.includes(event.id));
    const hits = matchingEvents(question, dates, candidates);
    const confirmed = hits.filter(event => event.summary.some(summary =>
      (!wantsFree || /вход свободный|бесплатный вход|free admission|free entry/iu.test(summary)) &&
      (!wantsFamily || /для детей|семейная программа|for children|family-friendly/iu.test(summary))));
    const preference = wantsFree && wantsFamily ? ['бесплатный вход и программа для детей','free admission and a children’s programme'] :
      wantsFree ? ['бесплатный вход','free admission'] : ['программа для детей','a children’s programme'];
    const answer = confirmed.length
      ? (isRussian ? 'Вот подходящие события из афиши RuTour.' : 'Here are the matching RuTour listings.')
      : (isRussian
        ? `В афише нет подходящих событий с подтверждённым условием «${preference[0]}».${hits.length ? ' Ниже похожие варианты. Условия можно уточнить у организаторов.' : ''}`
        : `RuTour has no matching event with confirmed ${preference[1]}.${hits.length ? ' These related listings link to the organisers.' : ''}`);
    return { ...result(answer, ['events'], (confirmed.length ? confirmed : hits).slice(0, 5).map(event => event.id)), canExplain: false };
  }
  if ((namesEventType || dateBrowsing) && (fallback || ((asksForList || (namesEventType && dateQuery && question.split(/\s+/).length <= 4)) && !mentionsPreference))) {
    const hits = matchingEvents(question, dates).slice(0, 5);
    const answer = hits.length
      ? (isRussian ? 'Вот что есть в афише RuTour по твоему запросу.' : 'Here are the matching RuTour listings.')
      : (isRussian ? 'В афише RuTour нет событий по этой дате или категории.' : 'RuTour has no listings for that date or category.');
    const response = result(answer, ['events'], hits.map(event => event.id));
    if (fallback && mentionsPreference && hits.length) {
      response.matchEvent = true;
      response.answer = isRussian ? 'В каталоге есть эти события. Указанное условие можно уточнить в карточке.' :
        'RuTour lists these events. Check the event cards for details about your preference.';
    }
    return response;
  }
  if (!fallback) return null;
  return { ...result(isRussian
    ? 'Спроси про событие, дату или раздел RuTour. Например: «Какие выставки завтра?»'
    : 'Ask about an event, date, or section of RuTour. For example: “What exhibitions are on tomorrow?”', ['events', 'routes']),
    generalFallback: true };
}

async function explainCatalogue(input, question, answer, config, signal) {
  const index = languages.indexOf(input.language);
  const facts = answer?.eventIds.slice(0, 2).flatMap(id => {
    const event = events.find(item => item.id === id);
    if (!event) return [];
    const summary = (event.summary[index] || event.summary[1]).slice(0, 150);
    return [answer.eventIds.length === 1 ? summary : `${event.title[index] || event.title[1]}. ${summary}`];
  }) ?? [];
  for (const id of answer?.placeIds.slice(0, 3) ?? []) {
    const place = catalogueById.get(id);
    if (place) facts.push(place.name[index] || place.name[1]);
  }
  const previous = replyFollowup.test(question) && Array.isArray(input.history)
    ? input.history.slice(-6).findLast(turn => turn?.role === 'user' && typeof turn.text === 'string')?.text.slice(0, 90)
    : '';
  const note = answer && !answer.fallback && !answer.eventIds.length ? answer.answer.slice(0, 570) : '';
  const reference = (answer?.source === 'guide' ? [note] : [...facts, note]).filter(Boolean).join('\n');
  const isGuide = answer?.source === 'guide';
  const instruction = input.language === 'ru'
    ? (reference
      ? 'Ты помощник туриста. Ответь по-русски одной или двумя короткими фразами на вопрос. Используй только справку. Поясни, что выбрать и почему, если в вопросе просят совет. Без вступления, дат и цен, которых нет в справке.'
      : 'Ты помощник туриста в Москве. Уточни, интересуют ли туриста события на определённую дату или прогулка. Задай только один короткий вопрос.')
    : (reference
      ? `Reply in ${languageNames.of(input.language)} using only the reference. Give one or two short sentences. For recommendations, explain what to choose and why. Do not invent dates, prices or places.`
      : `In ${languageNames.of(input.language)}, ask the tourist one short clarifying question about exploring Moscow or its events.`);
  const questionLine = `${input.language === 'ru' ? 'Вопрос' : 'Question'}: ${question.slice(0, 260)}`;
  const referenceLine = reference && `${input.language === 'ru' ? 'Справка' : 'Reference'}: ${reference}`;
  const prompt = [instruction, previous && `${input.language === 'ru' ? 'До этого' : 'Previous question'}: ${previous}`,
    ...(isGuide ? [questionLine, referenceLine, input.language === 'ru' ? 'Совет туристу:' : 'Travel advice:'] : [referenceLine, questionLine])]
    .filter(Boolean).join('\n\n');
  const options = config.bundled && answer?.guideOptions;
  const draftPlace = answer?.draftPlace;
  const completion = draftPlace ? {
    max_tokens: 64,
    messages: [{ role: 'user', content: input.language === 'ru'
      ? `Напиши только короткое сообщение другу с приглашением на прогулку. Место — «${draftPlace}». Не указывай дату, время и другие места. Пример стиля: «Привет! Хочешь вместе прогуляться? Когда тебе удобно?»`
      : `Write only a short friendly invitation for a walk at ${draftPlace}. Give no date, time or other place.` }],
  } : options ? {
    max_tokens: 26,
    response_format: {
      type: 'json_object',
      schema: {
        type: 'object', additionalProperties: false, required: ['id'],
        properties: { id: { enum: options.map(option => option.id) } },
      },
    },
    messages: [{ role: 'user', content: [
      'Choose the best listed destination for the visitor. Return JSON with the chosen id.',
      question.slice(0, 260), previous,
      ...options.map(option => `${option.id}: ${option.name}. ${option.fact}`),
    ].filter(Boolean).join('\n') }],
  } : {
    max_tokens: reference ? 66 : 38,
    messages: [{ role: 'user', content: prompt }],
  };
  const result = await fetch(config.url, {
    method: 'POST',
    headers: { ...(config.key ? { Authorization: `Bearer ${config.key}` } : {}), 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(config.bundled ? 26_000 : 14_000)]),
    body: JSON.stringify({ model: config.model, temperature: 0.1, stream: false,
      ...(config.workersAI ? workersAIOptions : {}), ...completion }),
  });
  if (!result.ok) throw new Error(`Model request returned HTTP ${result.status}`);
  const content = (await result.json()).choices?.[0]?.message?.content;
  if (options) {
    const choice = JSON.parse(content);
    return options.find(option => option.id === choice?.id)?.advice ?? '';
  }
  if (draftPlace) {
    const draft = typeof content === 'string' ? content.trim().replace(/^[«"“]|[»"”]$/gu, '').trim() : '';
    const placeTerms = words(draftPlace).filter(term => term.length >= 4).map(term=>term.slice(0,4));
    const reflectsPlace = !placeTerms.length || words(draft).some(term=>placeTerms.includes(term.slice(0,4)));
    if (draft.length < 24 || draft.length > 230 || !/[?!。.!]$/u.test(draft) || !reflectsPlace ||
        /https?:|[<>\[\]#*]|\d|\n/u.test(draft) || !/привет|прогуля|погуля|сходим|walk|join/iu.test(draft)) return '';
    return draft;
  }
  const text = typeof content === 'string'
    ? content.trim().replace(/^(?:справка|ответ|совет(?: туристу)?|reference|answer|travel advice):\s*/iu, '')
      .match(/[^\n.!?]+[.!?](?=\s|$)/gu)?.slice(0, 2).join(' ').trim() : '';
  if (!text || (!reference && !text.endsWith('?')) || /https?:|[<>]|(?:пожалуйста,? )?предоставьте|please provide/iu.test(text) ||
      (input.language === 'ru' && !/[А-Яа-яЁё]{3}/u.test(text))) return '';
  const contentWords = words(text).join(' ');
  if (!contentWords || words(question).join(' ').includes(contentWords)) return '';
  if (reference) {
    if (text.includes('?') || words(reference).join(' ').includes(contentWords)) return '';
    const anchors = value => words(value).filter(word => word.length >= 5).map(word => word.slice(0, 4));
    const promptTerms = new Set(anchors(question));
    const factTerms = new Set(anchors(reference).filter(term => !promptTerms.has(term)));
    if (!anchors(text).some(term => factTerms.has(term))) return '';
  }
  return text;
}

export async function generateAnswer(input, config, request = fetch, signal, onDelta) {
  const question = typeof input?.question === 'string' ? input.question.trim() : '';
  const languageIndex = languages.indexOf(input?.language);
  if (!question || question.length > 600 || languageIndex < 0) {
    throw new TypeError('Invalid question or language');
  }
  const localModel = isLocalModel(config.url);
  const history = (Array.isArray(input.history) ? input.history : []).slice(localModel || config.workersAI ? -4 : -6)
    .filter(turn => turn && ['user', 'assistant'].includes(turn.role) && typeof turn.text === 'string')
    .map(turn => ({
      role: turn.role,
      text: turn.text.slice(0, localModel ? 240 : config.workersAI ? 360 : 1200),
      ...(turn.role === 'assistant' && Array.isArray(turn.eventIds)
        ? { eventIds: selectIds(turn.eventIds, catalogueEventIds, 5) } : {}),
    }));
  const conversation = [question, ...history.filter(turn => turn.role === 'user').map(turn => turn.text)].join(' ');
  const query = new Set(words(conversation));
  const followup = replyFollowup.test(question) || /^(?:а|и)\s|^(?:what if|instead)\b/iu.test(question);
  const previousQuestion = history.findLast(turn => turn.role === 'user')?.text ?? '';
  const asksEvents = config.workersAI
    ? eventTerms.test(question) || followup && eventTerms.test(previousQuestion)
    : eventTerms.test(conversation);
  if (entryTerms.test(question) || (!asksEvents && /^(а |а для|and |what about)/iu.test(question) && entryTerms.test(conversation))) {
    return { answer: entryGuidance[languageIndex], pageIds: ['prepare'], eventIds: [], placeIds: [], itinerary: false };
  }
  const asksNavigation = navigationTerms.test(question);
  const streamGeneralAnswer = config.workersAI && !asksEvents && !asksNavigation && onDelta;
  const timeout = AbortSignal.timeout(localModel ? 22_000 : streamGeneralAnswer ? 20_000 : 14_000);
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  if (config.workersAI && !asksEvents && !asksNavigation) {
    return answerGeneralQuestion(question, history, languageNames.of(input.language), config, request, requestSignal, streamGeneralAnswer);
  }
  const route = selectIds(input.routeIds, new Set(catalogue.map(place => place.id)), 10);
  const today = moscowDate.format(new Date());
  const dates = { today, ...dateHints(today) };
  const chooseOneEvent = asksEvents && /(?:какой|какая|какое) из (?:этих|них)|which (?:one )?of (?:these|them)/iu.test(question);
  const previousEventIds = chooseOneEvent ? history.findLast(turn => turn.eventIds?.length)?.eventIds : undefined;
  const eventLimit = chooseOneEvent ? 1 : 5;
  const eventCandidates = localModel && asksNavigation && !asksEvents ? [] :
    events.filter(event => !previousEventIds || previousEventIds.includes(event.id));
  const upcoming = matchingEvents(question, dates, eventCandidates)
    .slice(0, localModel || config.workersAI ? 4 : 30)
    .map(event => ({
      id: event.id, title: event.title[languageIndex] || event.title[1],
      type: event.kind, start: event.eventStart, end: event.eventEnd,
      summary: (event.summary[languageIndex] || event.summary[1]).slice(0, localModel || config.workersAI ? 130 : 600),
    }));
  const relevant = ((localModel || config.workersAI) && (asksEvents || asksNavigation) ? [] : catalogue).map(place => {
    const names = [...place.name, ...place.metroStations?.slice(0, 2).map(station => station.name) ?? []];
    const terms = new Set(words(names.join(' ')));
    const score = [...query].filter(word => terms.has(word)).length;
    return { place, score: score * 2 + Number(defaults.has(place.id)) + (route.includes(place.id) ? 2 : 0) };
  }).sort((a, b) => b.score - a.score).slice(0, localModel ? 6 : 24).map(({ place }) => localModel
    ? { id: place.id, name: place.name[input.language === 'ru' ? 0 : 1] }
    : {
      id: place.id, names: place.name.slice(0, 3), description: place.desc?.slice(0, 2),
      address: place.address, metro: place.metroStations?.slice(0, 2).map(station => station.name),
      latitude: place.lat, longitude: place.lng,
    });
  const allowedPlaces = relevant.map(place => place.id);
  const allowedEvents = upcoming.map(event => event.id);
  const availableSections = localModel && asksEvents && !asksNavigation ? { events: sections.events } : sections;
  const allowedPages = Object.keys(availableSections);
  const properties = {
    pageIds: boundedIdList(allowedPages, 3),
    eventIds: boundedIdList(allowedEvents, eventLimit),
    placeIds: boundedIdList(allowedPlaces, 8),
    itinerary: { type: 'boolean' },
    answer: { type: 'string', minLength: 1, maxLength: 200 },
  };
  const detail = localModel && asksEvents ? namedEvent(question, languageIndex) : null;
  const result = await request(config.url, {
    method: 'POST',
    headers: { ...(config.key ? { Authorization: `Bearer ${config.key}` } : {}), 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: requestSignal,
    body: JSON.stringify({
      model: config.model,
      ...(detail ? { temperature: 0.1, max_tokens: 60 } : localModel ? {
        response_format: {
          type: 'json_object',
          schema: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false },
        },
        temperature: 0.15, max_tokens: 130,
      } : config.workersAI ? {
        ...workersAIOptions, response_format: { type: 'json_object' }, temperature: 0.15, max_completion_tokens: 170,
      } : {}),
      messages: detail ? [
        { role: 'system', content: `Answer in one short sentence in ${languageNames.of(input.language)}. Use only the catalogue note. If insufficient, say so. No links.` },
        { role: 'user', content: JSON.stringify({
          question,
          title: detail.title[languageIndex] || detail.title[1],
          note: detail.summary[languageIndex] || detail.summary[1],
        }) },
      ] : [
        { role: 'system', content: [
          `You are RuTour, Moscow website guide. Answer only in ${languageNames.of(input.language)} in under 25 words. Use history for follow-ups. Refuse unrelated topics.`,
          'Return JSON: pageIds (relevant section keys), eventIds (matching listing IDs), placeIds (catalogue IDs), itinerary (true only for an ordered walk update), answer (no links or markup). Use [] when irrelevant.',
          'Use only supplied events. Include events in pageIds for event questions. Cards already show dates and titles. Say if listings are missing. Never guess event details, tickets or opening hours. For entry questions link to prepare without giving entry requirements.',
          ...(chooseOneEvent ? ['The visitor asks to choose one of the previous events. Select the best one, and explain briefly why it matches the question. Do not list the other events.'] : []),
        ].join(' ') },
        { role: 'user', content: JSON.stringify({ question, ...dates, history, sections: availableSections, events: upcoming, route, catalogue: relevant }) },
      ],
    }),
  });
  if (!result.ok) throw new Error('Model request failed');
  const content = (await result.json()).choices?.[0]?.message?.content;
  if (detail && typeof content === 'string' && content.trim()) {
    return { answer: content.trim().slice(0, 360), pageIds: ['events'], eventIds: [detail.id], placeIds: [], itinerary: false };
  }
  const answer = JSON.parse(content?.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi, ''));
  if (typeof answer?.answer !== 'string' || !answer.answer.trim()) throw new Error('Invalid model answer');
  const placeIds = selectIds(answer.placeIds, new Set(allowedPlaces), 8);
  const eventIds = selectIds(answer.eventIds, new Set(allowedEvents), eventLimit);
  const pageIds = selectIds(answer.pageIds, new Set(allowedPages), 3);
  if (asksEvents && !asksNavigation && !pageIds.includes('events')) pageIds.unshift('events');
  const text = pageIds[0] === 'prepare' && !eventIds.length
    ? entryGuidance[languageIndex] : answer.answer.trim().slice(0, 2400);
  return { answer: text, pageIds: pageIds.slice(0, 3), eventIds, placeIds, itinerary: answer.itinerary === true && placeIds.length >= 2 };
}

export function createRUtourServer(config) {
  const publicOrigin = config.publicOrigin ? new URL(config.publicOrigin) : null;
  if (publicOrigin && (publicOrigin.protocol !== 'https:' || publicOrigin.origin !== config.publicOrigin)) {
    throw new Error('RUTOUR_PUBLIC_ORIGIN must be an HTTPS origin without a trailing slash');
  }
  const modelConfigured = Boolean(config.model &&
    (isLocalModel(config.url) || (config.key && URL.parse(config.url ?? '')?.protocol === 'https:')));
  const workersAI = modelConfigured && config.workersAI;
  const revision = /^[0-9a-f]{40}$/i.test(config.revision ?? '') ? config.revision : undefined;
  const pageHtml = workersAI ? siteHtml.replace('const conciergeWorkersAI = false;', 'const conciergeWorkersAI = true;') : siteHtml;
  let active = 0;
  let requests = 0;
  let windowStart = Date.now();
  const cachedReplies = new Map();
  return createServer(async (req, res) => {
    const json = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
    if (!publicOrigin && !/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(req.headers.host ?? '')) {
      return json(403, { error: 'Local access only' });
    }
    if (req.method === 'GET' && req.url === '/assistant') {
      return res.writeHead(302, { Location: '/#assistant', 'Cache-Control': 'no-store' }).end();
    }
    if (['GET', 'HEAD'].includes(req.method) && req.url === '/healthz') return json(200, { ok: true, revision });
    if (req.method === 'GET' && req.url === '/api/metro/stations') {
      return res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
        .end(metroStationsJson);
    }
    if (['GET', 'HEAD'].includes(req.method) && req.url?.split('?')[0] === metroAsset.split('?')[0]) {
      return res.writeHead(200, {
        'Content-Type': 'image/svg+xml',
        'Content-Length': metroSvg.length,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'",
        'Cache-Control': 'public, max-age=604800',
      }).end(req.method === 'GET' ? metroSvg : undefined);
    }
    if (req.method === 'GET' && ['/', '/RUtour.html'].includes(req.url)) {
      return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(pageHtml);
    }
    const explanation = req.url === '/api/concierge/explain';
    if (req.method !== 'POST' || (!explanation && req.url !== '/api/concierge')) return json(404, { error: 'Not found' });
    const expectedOrigin = publicOrigin?.origin ?? `http://${req.headers.host}`;
    if ((publicOrigin || req.headers.origin) && req.headers.origin !== expectedOrigin) {
      return json(403, { error: 'Origin not allowed' });
    }
    if (Date.now() - windowStart >= 60000) {
      windowStart = Date.now();
      requests = 0;
    }
    try {
      let body = '';
      for await (const chunk of req.setEncoding('utf8')) {
        body += chunk;
        if (Buffer.byteLength(body) > 16000) return json(413, { error: 'Request too large' });
      }
      let input;
      try { input = JSON.parse(body); } catch { return json(400, { error: 'Invalid JSON' }); }
      const question = typeof input?.question === 'string' ? input.question.trim() : '';
      if (!question || question.length > 600 || !languages.includes(input.language)) return json(400, { error: 'Invalid question or language' });
      const metro = answerMetroRoute(input, question);
      if (metro) return json(200, explanation ? { answer: '' } : metro);
      const base = catalogueAnswer(input, question);
      const knowledge = answerKnowledge(input, question);
      const keepsCatalogue = base?.itinerary || base?.links?.length || base?.pageIds.some(id => ['events', 'prepare'].includes(id));
      const prefersKnowledge = knowledge?.context?.kind === 'embassy' ||
        (base?.itinerary && knowledge?.context?.kind === 'trip');
      const direct = keepsCatalogue && !prefersKnowledge ? base : knowledge ?? base;
      const mayExplain = modelConfigured && direct?.canExplain !== false && !practicalQuestion.test(question) &&
        !direct?.pageIds.includes('prepare') && !direct?.attachment &&
        (direct?.source === 'guide' ? Boolean(direct.canExplain) : !direct?.links?.length);
      if (!explanation && direct) {
        const { guideOptions, canExplain, draftPlace, ...reply } = direct;
        return json(200, { ...reply, mayExplain });
      }
      const fallback = () => {
        const answer = catalogueAnswer(input, question, true);
        if (workersAI && (!answer || answer.generalFallback)) {
          return json(200, { answer: '', pageIds: [], eventIds: [], placeIds: [], modelUnavailable: true });
        }
        if (!answer) return json(503, { error: 'Model unavailable' });
        const { generalFallback, ...reply } = answer;
        return json(200, { ...reply, mayExplain: workersAI ? false : mayExplain });
      };
      const source = explanation && (direct ?? catalogueAnswer(input, question, true));
      const cacheKey = explanation && mayExplain && source && !source.fallback && !replyFollowup.test(question)
        ? createHash('sha256').update(JSON.stringify([input.language, question.toLowerCase(), source.answer, source.eventIds, source.placeIds])).digest('hex') : '';
      const cached = cacheKey && cachedReplies.get(cacheKey);
      if (cached?.expires > Date.now()) return json(200, { answer: cached.answer });
      const atCapacity = active >= (isLocalModel(config.url) ? 1 : 2) || requests >= 20;
      if (explanation && (!mayExplain || atCapacity)) return json(200, { answer: '' });
      if (!explanation && (!modelConfigured || config.bundled || atCapacity)) return fallback();
      active++;
      requests++;
      const controller = new AbortController();
      const cancelGeneration = () => controller.abort();
      res.once('close', cancelGeneration);
      let streaming = false;
      const onDelta = !explanation && workersAI && req.headers.accept?.includes('application/x-ndjson') ? delta => {
        if (controller.signal.aborted) return;
        if (!streaming) {
          res.writeHead(200, {
            'Content-Type': 'application/x-ndjson; charset=utf-8',
            'Cache-Control': 'no-store, no-transform',
            'X-Accel-Buffering': 'no',
          });
          streaming = true;
        }
        res.write(JSON.stringify({ delta }) + '\n');
      } : undefined;
      try {
        if (explanation) {
          const text = await explainCatalogue(input, question, source, config, controller.signal);
          if (controller.signal.aborted) return;
          if (cacheKey) {
            cachedReplies.delete(cacheKey);
            if (cachedReplies.size >= 100) cachedReplies.delete(cachedReplies.keys().next().value);
            cachedReplies.set(cacheKey, { answer: text, expires: Date.now() + (text ? 15 : 2) * 60_000 });
          }
          return json(200, { answer: text });
        }
        const answer = await generateAnswer(input, config, fetch, controller.signal, onDelta);
        if (controller.signal.aborted) return;
        return streaming ? res.end(JSON.stringify({ result: answer }) + '\n') : json(200, answer);
      } catch {
        if (controller.signal.aborted || res.destroyed) return;
        if (streaming) return res.end();
        return explanation ? json(200, { answer: '' }) : fallback();
      } finally {
        res.off('close', cancelGeneration);
        active--;
      }
    } catch (error) {
      return json(error instanceof TypeError && error.message === 'Invalid question or language' ? 400 : 502, { error: 'Could not generate an answer' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const publicOrigin = process.env.RUTOUR_PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL;
  const port = Number(process.env.PORT || process.env.RUTOUR_PORT || 8787);
  const bundled = useRenderModel();
  const config = bundled ? renderModel : workersAIConfig() ?? {
    url: process.env.RUTOUR_MODEL_URL,
    key: process.env.RUTOUR_MODEL_KEY,
    model: process.env.RUTOUR_MODEL,
  };
  createRUtourServer({ ...config, publicOrigin, revision: process.env.RENDER_GIT_COMMIT })
    .listen(port, publicOrigin ? '0.0.0.0' : '127.0.0.1').on('listening', function () {
    console.log(`RUtour: ${publicOrigin ?? `http://127.0.0.1:${this.address().port}`}/`);
    if (bundled) void startRenderModel();
  });
}
