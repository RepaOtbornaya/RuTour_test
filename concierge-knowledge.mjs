import { createTravelAdvisor } from './concierge-travel.mjs';
import { conciergeText, languages, localize } from './concierge-i18n.mjs';
import { guideCopy } from './concierge-guide-copy.mjs';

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

const guideOptions = (items, input) => items.map(item => ({
  id: item.id, name: guideCopy(input.language, item, 'name'), fact: guideCopy(input.language, item, 'summary'),
  advice: guideCopy(input.language, item, 'advice'),
}));
const link = (url, label) => ({ url, label });
const result = (answer, fields = {}) => ({
  answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'guide', ...fields,
});
const normalize = text => String(text).normalize('NFC').toLowerCase().replace(/ё/g, 'е')
  .match(/[\p{L}\p{N}]+/gu) ?? [];
const russianStem = word => /^[а-я]{4,}$/u.test(word)
  ? word.replace(/(?:иями|ами|ями|ии|ия|ию|ие|ого|ой|ая|ою|а|у|е|ы|и|ю|я|ом|ям|ь)$/u, '')
  : word;
const exactOrStem = (parts, names) => names.some(name =>
  parts.some((_, i) => name.every((word, j) => {
    const actual = parts[i + j];
    return actual && (word === actual || russianStem(word) === russianStem(actual));
  })));
const lastContext = input => {
  const turn = Array.isArray(input.history) ? input.history.slice(-6).findLast(item => item?.role === 'assistant') : null;
  return typeof turn?.context?.id === 'string' ? turn.context : {};
};

export const cityTopics = new Set(guides.map(item => item.topic));
const topicRequests = [
  ['family', /с детьм|с ребенк|для дете|семейн|with kids|with children|儿童|الأطفال|बच्च|enfant|famille|çocuk/iu],
  ['nature', /природ|парк|лес|набереж|nature|outdoor|\bpark|公园|حديقة|पार्क|parc|parklar/iu],
  ['museum', /музе|искусств|галер|museum|\bart\b|博物馆|متحف|संग्रहालय|musée|müze/iu],
  ['history', /истори|архитектур|кремл|монастыр|history|heritage|历史|تاريخ|इतिहास|histoire|tarih/iu],
  ['walk', /прогулк|пешком|walk|散步|التنزه|टहल|promenade|yürüyüş/iu],
];

const embassyTerms = /посольств|embass|ambassade|大使馆|سفارة|दूतावास|büyükelçili/iu;
const consularTerms = /консульств|консульск|consulat|consular|领事|قنصلي|कांसुलर|वाणिज्य दूतावास|konsoloslu/iu;
const phoneTerms = /телефон|позвон|номер|phone|téléphone|电话|هاتف|फ़ोन|telefon/iu;
const mailTerms = /почт|e-?mail|courriel|电子邮件|البريد الإلكتروني|ईमेल|e-posta/iu;
const addressTerms = /адрес|address|adresse|где наход|地址|عنوان|पता|adres/iu;
const officeHoursTerms = /час[ыа].{0,6}работ|opening hours|horaires|办公时间|ساعات العمل|कार्यालय का समय|çalışma saat/iu;
const embassyFields = [
  ['phoneFax', /^тел.{0,6}факс|phone.{0,6}fax/iu],
  ['address', /адрес|address/iu],
  ['phone', /^тел|phone|коммутатор/iu],
  ['email', /почт|mail/iu],
  ['receptionHours', /при[её]м|reception/iu],
  ['officeHours', /час|время работы|hours/iu],
];

export function createConciergeKnowledge(embassies, diplomacy, places, cities = []) {
  const answerTravel = createTravelAdvisor(cities, places);
  const contacts = new Map(embassies.map(item => [item.code, item]));
  const displayNames = new Map(languages.map(language => [language,
    new Intl.DisplayNames([language], { type: 'region' }),
  ]));
  const namesByLanguage = new Map([...displayNames].map(([language, names]) => [
    language,
    [...contacts.values(), ...diplomacy.exceptions.filter(x => !contacts.has(x.code))]
      .filter(item => item.code)
      .flatMap(item => [names.of(item.code), item.name, ...(item.aliases ?? [])].filter(Boolean).map(name => ({
        code: item.code, tokens: normalize(name),
      })))
      .filter(item => item.tokens.join('').length > 2 || /^\p{Script=Han}{2}$/u.test(item.tokens.join('')))
      .sort((a, b) => b.tokens.join(' ').length - a.tokens.join(' ').length),
  ]));
  const placeById = new Map(places.map(item => [item.id, item]));
  const namedPlaces = places.filter(place => place.desc?.[0] || place.address).flatMap(place =>
    (Array.isArray(place.name) ? place.name : [place.name]).slice(0, 7).filter(Boolean)
      .map(name => ({ place, tokens: normalize(name) })))
    .filter(item => item.tokens.join('').length >= 5)
    .sort((a,b) => b.tokens.join(' ').length - a.tokens.join(' ').length);

  function embassyAnswer(input, question) {
    const say = (key, values) => conciergeText(input.language, key, values);
    const last = lastContext(input);
    const previous = last.kind === 'embassy' ? last.id : '';
    const words = normalize(question);
    const explicit = embassyTerms.test(question) || consularTerms.test(question);
    const field = phoneTerms.test(question) ? 'phone' : mailTerms.test(question) ? 'email' :
      addressTerms.test(question) ? 'address' : officeHoursTerms.test(question) ? 'officeHours' : '';
    const contactQuery = field || /контакт|contacts|联系方式|بيانات الاتصال|संपर्क|coordonnées|iletişim/iu.test(question);
    const followup = previous && /^(?:(?:а|и|and|et|peki)\s+)?(?:(?:какой|какая|какие|what is|quel est|ما هو)\s+)?(?:телефон|номер|адрес|почта|часы работы|phone|address|e-?mail|courriel|téléphone|adresse|电话|地址|电子邮件|الهاتف|العنوان|البريد|फ़ोन|पता|ईमेल|telefon|adres|e-posta|где это)[?!.。？！؟\s]*$/iu.test(question);
    const matchesCountry = item => exactOrStem(words, [item.tokens]) ||
      item.tokens.length === 1 && /^\p{Script=Han}{2,}$/u.test(item.tokens[0]) && question.includes(item.tokens[0]);
    const country = (namesByLanguage.get(input.language) ?? []).find(matchesCountry) ??
      namesByLanguage.get('ru').find(matchesCountry) ?? namesByLanguage.get('en').find(matchesCountry);
    const shortCountryFollowup = previous && country && words.length <= country.tokens.length + 2 && /^(?:а\s+|and\s+|what about\s+)/iu.test(question);
    if (!explicit && !followup && !(shortCountryFollowup && country) && !(contactQuery && country)) return null;
    if (/виз|visa|въезд|entry requirements/iu.test(question) && !contactQuery &&
        !/консульский отдел|consular section/iu.test(question)) return null;
    const code = country?.code || ((followup || explicit && words.length <= 5) ? previous : '');
    if (!code) {
      return result(say('embassyWhich'), { pageIds: ['contacts'] });
    }
    const name = displayNames.get(input.language)?.of(code) ?? code;
    const consulate = consularTerms.test(question) ||
      (followup && last.section === 'consular');
    const context = { kind: 'embassy', id: code, ...(consulate ? { section: 'consular' } : {}) };
    const relation = diplomacy.exceptions.find(item => item.code === code);
    const embassy = contacts.get(code);
    if (!embassy?.verified || relation) {
      const url = relation?.helpUrl || relation?.sources?.[0] ||
        'https://www.kdmid.ru/info-for-traveling-abroad/reference-information-for-traveling-abroad/foreign-consular-offices-in-russia/moscow/';
      return result(say('embassyUnverified', { country: name }),
        { context, links: [link(url, say('officialSource'))], pageIds: ['contacts'] });
    }
    const main = embassy.sections.filter(section => !/почет|почёт|торгов|воен|культур|honorary|commercial/iu.test(section.title));
    const selected = consulate ? main.filter(section => /консул|consular/iu.test(section.title)) : main.slice(0, 2);
    const groups = selected.map(section => ({
      title: say(/консул|consul/iu.test(section.title) ?
        (/отдел|section/iu.test(section.title) ? 'consular' : 'consulate') : 'embassy'),
      rows: section.rows.flatMap(item => {
        const key = embassyFields.find(([, pattern]) => pattern.test(item.label))?.[0];
        const matches = !field || key === field || field === 'phone' && key === 'phoneFax' ||
          field === 'officeHours' && key === 'receptionHours';
        return item.value && key && matches ? [{ ...item, label: say(key) }] : [];
      }),
    })).filter(group => group.rows.length);
    return result(say(groups.length ? 'embassyDetails' : 'embassyMissing', { country: name }),
      { context, groups, links: [link(embassy.source, say('officialSource'))] });
  }

  return function answerKnowledge(input, question) {
    const say = (key, values) => conciergeText(input.language, key, values);
    const guide = (item, field) => guideCopy(input.language, item, field);
    const embassy = embassyAnswer(input, question);
    if (embassy) return embassy;
    const transportTerms = /метро|мцк|мцд|m[ée]tro|subway|mcc|mcd|地铁|مترو|मेट्रो/iu;
    if (transportTerms.test(question) && /схем|карт|покаж|план линий|map|diagram|show|线路图|地图|خريطة|नक्श|plan|carte|harita/iu.test(question)) {
      return result(say('metroMap'), { attachment: 'metro', links: [link(metroPage, say('officialMetro'))] });
    }
    if (/мцк|мцд|moscow central (?:circle|diameters)/iu.test(question) && /что|разниц|отлич|поясн|what|difference/iu.test(question)) {
      return result(say('mccAndMcd'), { attachment: 'metro', links: [link(mcd, say('mcdInfo'))] });
    }
    if (/выставк|афиш|мероприят|концерт|фестивал|exhibit|events|concert|festival|теплоход|boat|cruise|活动|展览|فعاليات|معرض|कार्यक्रम|événement|exposition|etkinlik|sergi/iu.test(question)) return null;
    const context = lastContext(input);
    const travel = answerTravel(input, question, context);
    if (travel) return travel;
    if (/билет|стоим|цена|расписан|когда открыт|часы работы|ticket|price|schedule|opening hours/iu.test(question)) return null;

    const previous = context.kind === 'guide' && guides.find(item => item.id === context.id);
    const regionMention = /подмосков|московск\p{L}* област|за город|не в москв|moscow region|outside moscow|day trip from moscow|莫斯科州|مقاطعة موسكو|मॉस्को ओब्लास्ट|oblast de moscou|moskova oblast/iu.test(question);
    const travelRequest = /куда (?:сход|идти|пойти|съезд|ехать|погуля)|что (?:посмотреть|делать|увидеть)(?:[?!.]*$|.{0,30}(?:москв|город|выходн|поездк))|погуля|поехать|съездить|провести.{0,12}(?:день|выходн)|пешеходн.{0,12}маршрут|what to see|where to go|things to do|day trip|有哪些.{0,12}(?:景点|地方)|أين أذهب|घूमने|où (?:aller|se promener)|que (?:visiter|voir)|nereleri gez|gezilecek yerler/iu.test(question);
    const requestedTopic = topicRequests.find(([, pattern]) => pattern.test(question))?.[0];
    const queryWords = normalize(question);
    const matchesGuide = item => {
      if (item.match.test(question)) return true;
      const name = guide(item, 'name');
      return exactOrStem(queryWords, [normalize(name)]) ||
        /^\p{Script=Han}{3,}$/u.test(name) && question.includes(name);
    };
    const destinations = guides.filter(item => item.region === 'mo' && matchesGuide(item));
    if (destinations.length > 1 && /сравн| или |compare| or |比较|还是|قارن| أو |या|compar| ou |karşılaştır| veya /iu.test(question)) {
      const bestMatch = requestedTopic && destinations.find(item => item.topic === requestedTopic);
      const comparison = destinations.map(item => `• ${guide(item, 'name')}. ${guide(item, 'summary')}`).join('\n');
      const recommendation = bestMatch && guide(bestMatch, 'advice');
      return result([recommendation, comparison].filter(Boolean).join('\n\n'), {
        context: { kind: 'region', id: 'mo' },
        links: destinations.map(item => link(item.url, guide(item, 'name'))),
        canExplain: !bestMatch,
        ...(bestMatch ? {} : { guideOptions: guideOptions(destinations, input) }),
      });
    }
    const matched = destinations[0] ??
      guides.find(item => item.id === 'history' && matchesGuide(item)) ??
      guides.find(item => item.region === 'moscow' && !regionMention && item.id !== 'family' && matchesGuide(item));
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
        const summary = picks.map(item => `• ${guide(item, 'name')}. ${guide(item, 'summary')}`).join('\n');
        return result(summary, {
          context: { kind: 'region', id: region },
          placeIds: picks.flatMap(item => item.placeIds ?? []).slice(0, 3),
          links: [link(region === 'mo' ? regionGuide : moscowGuide, say('travelGuide'))],
          canExplain: true,
          guideOptions: guideOptions(picks, input),
        });
      }
    }
    if (!selected && contextual && /что там|а рядом|что е[щш][её]|еще раз|again|nearby|what else/iu.test(question)) selected = previous;
    if (selected) {
      return result(guide(selected, 'text'), {
        context: { kind: 'guide', id: selected.id },
        interest: selected.topic, placeIds: selected.placeIds ?? [],
        links: [link(selected.url, say('more'))],
        canExplain: /сравн|почему|объясни|составь|план|compare|why|plan|explain/iu.test(question),
      });
    }
    if (/где|что такое|расскажи|музей|where|what is|tell me|museum/iu.test(question)) {
      const words = normalize(question);
      const entry = namedPlaces.find(item => exactOrStem(words, [item.tokens]));
      const place = entry && placeById.get(entry.place.id);
      if (place) {
        const name = localize(input.language, place.name);
        const description = place.desc?.[languages.indexOf(input.language)];
        const text = [name, description, place.address && `${say('address')}: ${place.address}`].filter(Boolean).join('\n');
        return result(text, { placeIds: [place.id] });
      }
    }
    return null;
  };
}

