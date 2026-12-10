import { createTravelAdvisor } from './concierge-travel.mjs';

const ecuadorSource = 'https://www.cancilleria.gob.ec/map_maps/rusia/';
const row = (label, value, url) => ({ label, value, links: url ? [{ url, text: value }] : [] });

export const ecuador = {
  code: 'EC', name: 'Республика Эквадор', aliases: ['Эквадор', 'Ecuador'],
  verified: true, checked: '10.12.2026', source: ecuadorSource,
  sections: [
    { title: 'Посольство', rows: [
      row('Адрес', '105064, Москва, Гороховский переулок, 12'),
      row('Телефон', '+7 499 261-55-30', 'tel:+74992615530'),
      row('Эл. почта', 'eecurusia@cancilleria.gob.ec', 'mailto:eecurusia@cancilleria.gob.ec'),
    ] },
    { title: 'Консульский отдел', rows: [
      row('Адрес', '105064, Москва, Гороховский переулок, 12'),
      row('Телефон', '+7 901 350-18-44', 'tel:+79013501844'),
      row('Эл. почта', 'cecumoscu@cancilleria.gob.ec', 'mailto:cecumoscu@cancilleria.gob.ec'),
    ] },
  ],
};

export const metroPage = 'https://transport.mos.ru/metro/map';
export const metroAsset = '/metro-moscow.svg?v=20260905';
const regionGuide = 'https://welcome.mosreg.ru/';
const moscowGuide = 'https://russpass.ru/';
const mcd = 'https://transport.mos.ru/mcd/about';
const historySource = 'https://www.mos.ru/upload/documents/files/7255/pamyatniki-moskvy.pdf#page=8';

const guides = [
  {
    id: 'walk', topic: 'walk', region: 'moscow', match: /красн\p{L}* площад|кремл|зарядь|один день.{0,16}москв|central moscow|red square|kremlin|zaryadye/iu,
    name: ['Исторический центр', 'Historic centre'],
    summary: ['Александровский сад, Красная площадь и Зарядье.', 'Alexander Garden, Red Square and Zaryadye.'],
    advice: ['Если вы в Москве впервые, выберите исторический центр. Эти места удобно объединить в одну прогулку.', 'Choose the historic centre for your first visit. You can combine these sights in a single walk.'],
    text: ['Для первой прогулки начните у Александровского сада, выйдите к Красной площади и закончите в Зарядье у Москвы-реки.',
      'Start at Alexander Garden, walk to Red Square, then finish at Zaryadye by the Moscow River.'],
    placeIds: ['alex', 'red', 'zaryadye'], url: 'https://www.zaryadyepark.ru/',
  },
  {
    id: 'parks', topic: 'nature', region: 'moscow', match: /парк горьк|нескучн|музеон|парк\p{L}* (?:в москв|москв)|на природе.{0,20}москв|gorky park|moscow parks/iu,
    name: ['Парки и набережная', 'Parks and river walks'],
    summary: ['«Музеон», Парк Горького и Нескучный сад вдоль Москвы-реки.', 'Muzeon, Gorky Park and Neskuchny Garden along the Moscow River.'],
    advice: ['Если хочется больше времени на воздухе, выберите парки вдоль реки. Маршрут можно закончить в Парке Горького или продлить до Нескучного сада.', 'Choose the riverside parks for time outdoors. Finish at Gorky Park or continue to Neskuchny Garden.'],
    text: ['Начните в «Музеоне», пройдите вдоль реки до Парка Горького. Если хочется продолжить прогулку, идите дальше в Нескучный сад.',
      'Start at Muzeon, follow the river to Gorky Park, and continue to Neskuchny Garden for a longer walk.'],
    placeIds: ['muzeon', 'gorky', 'neskuchny'], url: 'https://www.park-gorkogo.com/',
  },
  {
    id: 'art', topic: 'museum', region: 'moscow', match: /третьяков|картинн\p{L}* галер|художественн\p{L}* музе|музе\p{L}* (?:в москв|москв)|tretyakov|art museums/iu,
    name: ['Третьяковская галерея', 'Tretyakov Gallery'],
    summary: ['Русское искусство в историческом корпусе в Лаврушинском переулке.', 'Russian art in the historic Lavrushinsky Lane building.'],
    advice: ['Если интересует русская живопись, начните с исторического корпуса Третьяковской галереи.', 'Choose the historic Tretyakov Gallery building if you are interested in Russian painting.'],
    text: ['Для знакомства с русским искусством начните с Третьяковской галереи. Исторический корпус находится в Лаврушинском переулке. У галереи несколько площадок, поэтому адрес конкретной выставки уточняйте в её карточке.',
      'Start with the Tretyakov Gallery for Russian art. Its historic building is on Lavrushinsky Lane. The gallery has several venues, so check the location for your exhibition.'],
    url: 'https://www.tretyakovgallery.ru/',
  },
  {
    id: 'family', topic: 'family', region: 'moscow', match: /(?:с детьм|с ребенк|для дете|семейн\p{L}* прогул)|(?:with kids|with children|family outing)/iu,
    name: ['ВДНХ с детьми', 'VDNKh with children'],
    summary: ['Игровые площадки и центр «Космонавтика и авиация».', 'Playgrounds and the Cosmonautics and Aviation Centre.'],
    advice: ['Если едете с детьми, выберите ВДНХ. Там можно совместить прогулку, игровые площадки и выставку о космосе.', 'Choose VDNKh with children for outdoor play and an exhibition about space.'],
    text: ['На ВДНХ можно совместить прогулку с игровыми площадками и центром «Космонавтика и авиация». Перед визитом проверьте программу и условия посещения на сайте ВДНХ.',
      'At VDNKh, combine an outdoor walk and playgrounds with the Cosmonautics and Aviation Centre. Check the programme and visiting details before you go.'],
    placeIds: ['gate', 'vdnh'], url: 'https://vdnh.ru/visitors/services/',
  },
  {
    id: 'history', topic: 'history', region: 'moscow', match: /(?:когда|год\p{L}*|сколько лет|истори\p{L}*|основа\p{L}*|упомян\p{L}*|упомина\p{L}*).{0,30}москв|москв.{0,25}(?:основа\p{L}*|упомина\p{L}*)|moscow.{0,40}(?:found|history)|(?:history|founded).{0,30}moscow/iu,
    name: ['История Москвы', 'History of Moscow'],
    text: ['Первое известное летописное упоминание Москвы относится к 1147 году. Этот год традиционно считают началом её истории. В летописи с ним связана встреча князя Юрия Долгорукого со Святославом Ольговичем.',
      'The first known written mention of Moscow dates to 1147, traditionally treated as the beginning of its recorded history. The chronicle links it to a meeting between princes Yuri Dolgoruky and Sviatoslav Olgovich.'],
    url: historySource,
  },
  {
    id: 'kolomna', topic: 'family', region: 'mo', match: /коломн\p{L}*|коломенск\p{L}* (?:кремл|пастил)|kolomna/iu,
    name: ['Коломна', 'Kolomna'],
    summary: ['Кремль, Старый город и музеи пастилы.', 'The Kremlin, the old town and pastila museums.'],
    advice: ['Коломна подойдёт, если хочется совместить прогулку по Старому городу с музеем пастилы.', 'Choose Kolomna for an old-town walk and a visit to a pastila museum.'],
    text: ['В Коломне начните с кремля и Старой Коломны. Затем загляните в музей «Коломенская пастила» или на Музейную фабрику пастилы. Программу экскурсии и наличие мест проверьте заранее.',
      'Start at the Kolomna Kremlin and Old Kolomna. Then visit the Kolomna Pastila Museum or the Pastila Factory Museum. Check tour availability ahead of time.'],
    placeIds: ['regional-stop-47914625602'],
    url: 'https://welcome.mosreg.ru/route/kolomna---za-odin-den-progulka-po-istoriceskomu-centru-goroda',
  },
  {
    id: 'sergiev', topic: 'history', region: 'mo', match: /серги\p{L}* посад|троице[- ]серги\p{L}* лавр|sergiev posad/iu,
    name: ['Сергиев Посад', 'Sergiev Posad'],
    summary: ['Троице-Сергиева лавра и Гефсиманский Черниговский скит.', 'The Trinity Lavra and the Gethsemane Chernigov Skete.'],
    advice: ['Выберите Сергиев Посад, если вас больше интересуют старинные монастыри и храмовая архитектура.', 'Choose Sergiev Posad if historic monasteries and religious architecture are your priority.'],
    text: ['В Сергиевом Посаде начните с Троице-Сергиевой лавры. Если есть время, съездите к Гефсиманскому Черниговскому скиту на окраине города.',
      'Start at the Trinity Lavra of St Sergius. If you have time, visit the Gethsemane Chernigov Skete on the edge of town.'],
    url: 'https://welcome.mosreg.ru/directions/sergiev-posad',
  },
  {
    id: 'zvenigorod', topic: 'nature', region: 'mo', match: /звенигород|саввино[- ]сторожевск|zvenigorod/iu,
    name: ['Звенигород', 'Zvenigorod'],
    summary: ['Исторический центр и Саввино-Сторожевский монастырь.', 'The historic centre and Savvino-Storozhevsky Monastery.'],
    advice: ['Выберите Звенигород, если хочется неспешной прогулки с остановкой у монастыря.', 'Choose Zvenigorod for a relaxed walk with a monastery visit.'],
    text: ['В Звенигороде попробуйте прогулку по историческому центру, а затем съездите к Саввино-Сторожевскому монастырю. На территории монастыря работает музей.',
      'Walk through historic Zvenigorod, then head to the Savvino-Storozhevsky Monastery. There is a museum on the monastery grounds.'],
    url: 'https://welcome.mosreg.ru/stories/zvenigorod-putevoditel-po-malen-komu-uezdnomu-gorodu',
  },
  {
    id: 'abramtsevo', topic: 'museum', region: 'mo', match: /абрамцев|abramtsevo/iu,
    name: ['Абрамцево', 'Abramtsevo'],
    summary: ['Музей-усадьба и искусство Абрамцевского кружка.', 'A museum estate and art from the Abramtsevo Circle.'],
    advice: ['Абрамцево подойдёт, если хотите совместить прогулку по усадьбе и знакомство с работами художников.', 'Choose Abramtsevo for an estate walk and works by the artists of the Abramtsevo Circle.'],
    text: ['Абрамцево — музей-заповедник в усадьбе, связанной с Сергеем Аксаковым и Саввой Мамонтовым. Здесь можно погулять по усадьбе и посмотреть произведения художников Абрамцевского кружка.',
      'Abramtsevo is a museum estate associated with Sergei Aksakov and Savva Mamontov. Walk through the estate and see work by artists of the Abramtsevo Circle.'],
    url: 'https://welcome.mosreg.ru/stories/usad-ba-abramcevo-mesto-pritazenia-izvestnyh-hudoznikov-skul-ptorov-i-pisatelej',
  },
];

const localized = (values, input) => values[input.language === 'ru' ? 0 : 1];
const guideOptions = (items, input) => items.map(item => ({
  id: item.id, name: localized(item.name, input), fact: localized(item.summary, input),
  advice: localized(item.advice, input),
}));
const link = (url, label) => ({ url, label });
const result = (answer, fields = {}) => ({
  answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'guide', ...fields,
});
const normalize = text => String(text).normalize('NFC').toLowerCase().replace(/ё/g, 'е')
  .match(/[\p{L}\p{N}]+/gu) ?? [];
const russianStem = (word, lang) => lang === 'ru' && /[а-я]{4}/u.test(word)
  ? word.replace(/(?:иями|ами|ями|ии|ия|ию|ие|ого|ой|ая|ою|а|у|е|ы|и|ю|я|ом|ям|ь)$/u, '')
  : word;
const exactOrStem = (parts, names, lang) => names.some(name =>
  parts.some((_, i) => name.every((word, j) => {
    const actual = parts[i + j];
    return actual && (word === actual || russianStem(word, lang) === russianStem(actual, lang));
  })));
const lastContext = input => {
  const turn = Array.isArray(input.history) ? input.history.slice(-6).findLast(item => item?.role === 'assistant') : null;
  return typeof turn?.context?.id === 'string' ? turn.context : {};
};

export const cityTopics = new Set(guides.map(item => item.topic));
const topicRequests = [
  ['family', /с детьм|с ребенк|для дете|семейн|with kids|with children/iu],
  ['nature', /природ|парк|лес|набереж|nature|outdoor|park/iu],
  ['museum', /музе|искусств|галер|museum|art/iu],
  ['history', /истори|архитектур|кремл|монастыр|history|heritage/iu],
  ['walk', /прогулк|пешком|walk/iu],
];

export function createConciergeKnowledge(embassies, diplomacy, places, cities = []) {
  const answerTravel = createTravelAdvisor(cities, places);
  const contacts = new Map(embassies.map(item => [item.code, item]));
  const displayNames = new Map(['ru','en','zh','ar','hi','fr','tr'].map(language => [language,
    new Intl.DisplayNames([language], { type: 'region' }),
  ]));
  const namesByLanguage = new Map([...displayNames].map(([language, names]) => [
    language,
    [...contacts.values(), ...diplomacy.exceptions.filter(x => !contacts.has(x.code))]
      .filter(item => item.code)
      .flatMap(item => [names.of(item.code), item.name, ...(item.aliases ?? [])].filter(Boolean).map(name => ({
        code: item.code, tokens: normalize(name),
      })))
      .filter(item => item.tokens.join('').length > 2)
      .sort((a, b) => b.tokens.join(' ').length - a.tokens.join(' ').length),
  ]));
  const placeById = new Map(places.map(item => [item.id, item]));
  const namedPlaces = places.filter(place => place.desc?.[0] || place.address).flatMap(place =>
    place.name.slice(0, 5).filter(Boolean).map(name => ({ place, tokens: normalize(name) })))
    .filter(item => item.tokens.join('').length >= 5)
    .sort((a,b) => b.tokens.join(' ').length - a.tokens.join(' ').length);

  function embassyAnswer(input, question) {
    const last = lastContext(input);
    const previous = last.kind === 'embassy' ? last.id : '';
    const words = normalize(question);
    const explicit = /посольств|консульств|консульск|embass|consulat|大使馆|领事馆|سفارة|दूतावास/iu.test(question);
    const contactQuery = /контакт|адрес|телефон|позвон|почт|email|e-mail|phone|address|contacts|где наход|тел\.?\s|номер/iu.test(question);
    const followup = previous && /^(?:а\s+|и\s+|а что насчет\s+|and\s+|what about\s+)?(?:телефон|номер|адрес|почта|e-?mail|phone|address|где это)[?!.\s]*$/iu.test(question);
    const country = namesByLanguage.get(input.language)?.find(item => exactOrStem(words, [item.tokens], input.language));
    const shortCountryFollowup = previous && country && words.length <= country.tokens.length + 2 && /^(?:а\s+|and\s+|what about\s+)/iu.test(question);
    if (!explicit && !followup && !(shortCountryFollowup && country) && !(contactQuery && country)) return null;
    if (/виз|visa|въезд|entry requirements/iu.test(question) && !contactQuery &&
        !/консульский отдел|consular section/iu.test(question)) return null;
    const code = country?.code || ((followup || explicit && words.length <= 5) ? previous : '');
    if (!code) {
      return result(localized(['Посольство какой страны вам нужно? Напишите название страны.', 'Which country’s embassy do you need?'], input), { pageIds: ['contacts'] });
    }
    const name = displayNames.get(input.language)?.of(code) ?? code;
    const consulate = /консульств|консульск|consulat|consular/iu.test(question) ||
      (followup && last.section === 'consular');
    const context = { kind: 'embassy', id: code, ...(consulate ? { section: 'consular' } : {}) };
    const relation = diplomacy.exceptions.find(item => item.code === code);
    const embassy = contacts.get(code);
    if (!embassy?.verified || relation) {
      const url = relation?.helpUrl || relation?.sources?.[0] ||
        'https://www.kdmid.ru/info-for-traveling-abroad/reference-information-for-traveling-abroad/foreign-consular-offices-in-russia/moscow/';
      return result(localized([`У RuTour нет подтверждённых контактов посольства этой страны в Москве (${name}). Сверьте сведения с официальным источником.`,
        `RuTour has no verified embassy contact details for ${name} in Moscow. Check the official source.`], input),
      { context, links: [link(url, localized(['Официальный источник', 'Official source'], input))], pageIds: ['contacts'] });
    }
    const field = /телефон|позвон|номер|phone/iu.test(question) ? /тел|phone/i :
      /почт|e-?mail/iu.test(question) ? /почт|mail/i :
      /адрес|address|где наход/iu.test(question) ? /адрес|address/i : null;
    const main = embassy.sections.filter(section => !/почет|почёт|торгов|воен|культур|honorary|commercial/iu.test(section.title));
    const selected = consulate ? main.filter(section => /консул|consular/iu.test(section.title)) : main.slice(0, 2);
    const groups = selected.map(section => ({
      title: section.title, rows: section.rows.filter(item => item.value &&
        (field ? field.test(item.label) : /адрес|тел|почт|mail|при[её]м|час|address|phone|hours/i.test(item.label))),
    })).filter(group => group.rows.length);
    return result(groups.length
      ? localized([`${name}. Контакты в Москве`, `${name} · Contact details in Moscow`], input)
      : localized(['Отдельных подтверждённых данных по этому запросу в справочнике нет. Проверьте сайт ведомства.',
          'The directory has no verified details for this request. Check the official website.'], input),
      { context, groups, links: [link(embassy.source, localized(['Официальный источник', 'Official source'], input))] });
  }

  return function answerKnowledge(input, question) {
    const embassy = embassyAnswer(input, question);
    if (embassy) return embassy;
    const transportTerms = /метро|мцк|мцд|metro|subway|mcc|mcd/iu;
    if (transportTerms.test(question) && /схем|карт|покаж|план линий|map|diagram|show/iu.test(question)) {
      return result(localized(['Схема метро Москвы, МЦК и МЦД. Нажмите на схему, чтобы открыть её крупнее.',
        'Moscow Metro, Central Circle and Central Diameters map. Select the image to enlarge it.'], input),
        { attachment: 'metro', links: [link(metroPage, localized(['Официальная схема и маршруты', 'Official map and routes'], input))] });
    }
    if (/мцк|мцд|moscow central (?:circle|diameters)/iu.test(question) && /что|разниц|отлич|поясн|what|difference/iu.test(question)) {
      return result(localized(['МЦК — железнодорожное кольцо внутри Москвы. МЦД — маршруты пригородных поездов, которые проходят через город и связывают его с Подмосковьем. На обеих системах есть пересадки на метро.',
        'The Moscow Central Circle is an urban railway loop. The Central Diameters are suburban rail routes that cross Moscow and connect it with the surrounding region. Both systems connect with the metro.'], input),
        { attachment: 'metro', links: [link(mcd, localized(['О МЦД на портале «Московский транспорт»', 'About the Central Diameters'], input))] });
    }
    if (/выставк|афиш|мероприят|концерт|фестивал|exhibit|events|concert|festival|теплоход|boat|cruise/iu.test(question)) return null;
    const context = lastContext(input);
    const travel = answerTravel(input, question, context);
    if (travel) return travel;
    if (/билет|стоим|цена|расписан|когда открыт|часы работы|ticket|price|schedule|opening hours/iu.test(question)) return null;

    const previous = context.kind === 'guide' && guides.find(item => item.id === context.id);
    const regionMention = /подмосков|московск\p{L}* област|за город|не в москв|moscow region|outside moscow|day trip from moscow/iu.test(question);
    const travelRequest = /куда (?:сход|идти|пойти|съезд|ехать|погуля)|что (?:посмотреть|делать|увидеть)(?:[?!.]*$|.{0,30}(?:москв|город|выходн|поездк))|погуля|поехать|съездить|провести.{0,12}(?:день|выходн)|пешеходн.{0,12}маршрут|what to see|where to go|things to do|day trip/iu.test(question);
    const requestedTopic = topicRequests.find(([, pattern]) => pattern.test(question))?.[0];
    const destinations = guides.filter(item => item.region === 'mo' && item.match.test(question));
    if (destinations.length > 1 && /сравн| или |compare| or /iu.test(question)) {
      const bestMatch = requestedTopic && destinations.find(item => item.topic === requestedTopic);
      const comparison = destinations.map(item => `• ${localized(item.name, input)}. ${localized(item.summary, input)}`).join('\n');
      const recommendation = bestMatch && localized(bestMatch.advice, input);
      return result([recommendation, comparison].filter(Boolean).join('\n\n'), {
        context: { kind: 'region', id: 'mo' },
        links: destinations.map(item => link(item.url, localized(item.name, input))),
        canExplain: !bestMatch,
        ...(bestMatch ? {} : { guideOptions: guideOptions(destinations, input) }),
      });
    }
    const matched = destinations[0] ??
      guides.find(item => item.id === 'history' && item.match.test(question)) ??
      guides.find(item => item.region === 'moscow' && !regionMention && item.id !== 'family' && item.match.test(question));
    const contextual = (previous || context.kind === 'region') && /^(?:а |and |what about )/iu.test(question);
    const previousRegion = previous?.region || (context.kind === 'region' ? context.id : '');
    const region = regionMention || (!/в москве|in moscow/iu.test(question) && contextual && previousRegion === 'mo') ? 'mo' : 'moscow';
    let selected = matched;
    const interests = Array.isArray(input.interests) ? input.interests.slice(0, 5).filter(id =>
      typeof id === 'string' && cityTopics.has(id.replace(/^-/u, ''))) : [];
    if (!selected && (travelRequest || regionMention || contextual && requestedTopic || /^(?:расскажи о москве|расскажи про москву|tell me about moscow)[?! .]*$/iu.test(question))) {
      const sensible = guides.filter(item => item.region === region && item.id !== 'history');
      if (requestedTopic) selected = sensible.find(item => item.topic === requestedTopic);
      const ordered = [...sensible].sort((a,b) => {
        const rank = item => interests.includes(item.topic) ? interests.indexOf(item.topic) :
          interests.length + Number(interests.includes('-' + item.topic));
        return rank(a) - rank(b);
      });
      if (!selected) {
        const picks = ordered.slice(0, 3);
        const summary = picks.map(item => `• ${localized(item.name, input)}. ${localized(item.summary ?? item.text, input)}`).join('\n');
        return result(summary, {
          context: { kind: 'region', id: region },
          placeIds: picks.flatMap(item => item.placeIds ?? []).slice(0, 3),
          links: [link(region === 'mo' ? regionGuide : moscowGuide, localized(['Путеводитель', 'Travel guide'], input))],
          canExplain: true,
          guideOptions: guideOptions(picks, input),
        });
      }
    }
    if (!selected && contextual && /что там|а рядом|что е[щш][её]|еще раз|again|nearby|what else/iu.test(question)) selected = previous;
    if (selected) {
      return result(localized(selected.text, input), {
        context: { kind: 'guide', id: selected.id },
        interest: selected.topic, placeIds: selected.placeIds ?? [],
        links: [link(selected.url, localized(['Подробнее', 'Read more'], input))],
        canExplain: /сравн|почему|объясни|составь|план|compare|why|plan|explain/iu.test(question),
      });
    }
    if (/где|что такое|расскажи|музей|where|what is|tell me|museum/iu.test(question)) {
      const words = normalize(question);
      const entry = namedPlaces.find(item => exactOrStem(words, [item.tokens], input.language));
      const place = entry && placeById.get(entry.place.id);
      if (place) {
        const name = place.name[input.language === 'ru' ? 0 : 1] || place.name[0];
        const description = place.desc?.[input.language === 'ru' ? 0 : 1];
        const text = [name, description, place.address].filter(Boolean).join('\n');
        return result(text, { placeIds: [place.id] });
      }
    }
    return null;
  };
}

