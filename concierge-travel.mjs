import { conciergeText, languages, localize } from './concierge-i18n.mjs';

const guides = {
  park: { url: 'https://www.zaryadyepark.ru/', title: ['Парк «Зарядье»', 'Zaryadye Park', '扎里亚季耶公园', 'حديقة زارياديه', 'ज़ार्याद्ये पार्क', 'Parc Zariadié', 'Zaryadye Parkı'] },
  gallery: { url: 'https://www.tretyakovgallery.ru/', title: ['Третьяковская галерея', 'Tretyakov Gallery', '特列季亚科夫画廊', 'معرض تريتياكوف', 'त्रेत्याकोव गैलरी', 'Galerie Tretiakov', 'Tretyakov Galerisi'] },
  cosmos: { url: 'https://kosmo-museum.ru/static_pages/kontaktnaya-informatsiya', title: ['Музей космонавтики', 'Museum of Cosmonautics', '航天博物馆', 'متحف الفضاء', 'अंतरिक्ष संग्रहालय', 'Musée de la Cosmonautique', 'Kozmonotluk Müzesi'] },
  vdnh: { url: 'https://vdnh.ru/visitors/services/', title: ['ВДНХ', 'VDNKh'] },
  istra: { url: 'https://njerusalem.ru/kontakty/kontaktnaya-informatsaciya/', title: ['Музей «Новый Иерусалим»', 'New Jerusalem Museum', '新耶路撒冷博物馆', 'متحف القدس الجديدة', 'न्यू जेरूसलम संग्रहालय', 'Musée de la Nouvelle Jérusalem', 'Yeni Kudüs Müzesi'] },
  khimki: { url: 'https://parkihimki.ru/pkio_tolstogo', title: ['Парк имени Льва Толстого', 'Leo Tolstoy Park', '列夫·托尔斯泰公园', 'حديقة ليو تولستوي', 'लियो टॉल्स्टॉय पार्क', 'Parc Léon-Tolstoï', 'Lev Tolstoy Parkı'] },
  khimkiArt: { url: 'https://himkigalery.ru/', title: ['Химкинская картинная галерея', 'Khimki art gallery', '希姆基画廊', 'معرض خيمكي للفنون', 'खिमकी कला दीर्घा', 'Galerie d’art de Khimki', 'Himki Sanat Galerisi'] },
  kolomna: { url: 'https://welcome.mosreg.ru/stories/muzej-pod-otkrytym-nebom-cto-posmotret-v-kolomne', title: ['Путеводитель по Коломне', 'Kolomna visitor guide'], label: 'travelGuide' },
  sergiev: { url: 'https://welcome.mosreg.ru/ideas/dostoanie-unesko-troice-sergieva-lavra', title: ['Путеводитель по Сергиеву Посаду', 'Sergiev Posad visitor guide'], label: 'travelGuide' },
  region: { url: 'https://welcome.mosreg.ru/', title: ['Путеводитель Подмосковья', 'Moscow region visitor guide'], label: 'travelGuide' },
  history: { url: 'https://www.mos.ru/upload/documents/files/7255/pamyatniki-moskvy.pdf#page=8', title: ['История Москвы', 'History of Moscow'], label: 'officialSource' },
  regions: { url: 'https://minjust.gov.ru/ru/documents/8011/', title: ['Конституция РФ, статья 65', 'Constitution of Russia, Article 65'], label: 'officialSource' },
};
const placeSources = {
  zaryadye: guides.park, vdnh: guides.vdnh, cosmos: guides.cosmos,
  'regional-stop-1805997023': guides.istra, 'regional-stop-1111695340': guides.khimkiArt,
};
const russianStations = {
  zaryadye: ['Китай-город', 'Площадь Революции'],
  vdnh: ['ВДНХ'],
  cosmos: ['ВДНХ'],
};
const rail = {
  kolomna: { from: ['Казанский вокзал', 'Kazan station'], to: ['Голутвин', 'Golutvin'], guide: guides.kolomna },
  'sergiev-posad': { from: ['Ярославский вокзал', 'Yaroslavsky station'], to: ['Сергиев Посад', 'Sergiev Posad'], guide: guides.sergiev },
  istra: { from: ['Рижское направление', 'Rizhsky rail line'], to: ['Истра', 'Istra'], guide: guides.istra },
};
const attractions = {
  istra: ['regional-stop-1805997023', 'regional-stop-1007173553'],
  khimki: ['regional-stop-1111695340'],
};
const cityLead = { istra: 'istraVisit', khimki: 'khimkiVisit' };
const extraCityNames = {
  istra: ['伊斯特拉', 'إسترا', 'इस्त्रा', 'Istra', 'İstra'],
  khimki: ['希姆基', 'خيمكي', 'खिमकी', 'Khimki', 'Himki'],
  kolomna: ['科洛姆纳', 'كولومنا', 'कोलोम्ना', 'Kolomna', 'Kolomna'],
  'sergiev-posad': ['谢尔吉耶夫镇', 'سيرغييف بوساد', 'सेर्गियेव पोसाद', 'Serguiev Possad', 'Sergiyev Posad'],
  zvenigorod: ['兹韦尼哥罗德', 'زفينيغورود', 'ज़्वेनिगोरोद', 'Zvenigorod', 'Zvenigorod'],
};

const details = /адрес|где (?:наход|располож)|куда (?:идти|ехать)|как (?:добра|прой|доех)|ближайш\p{L}* (?:станци|метро)|какое метро|where (?:is|are)|address|how (?:to|do i) get|nearest (?:station|metro)|地址|在哪|怎么去|عنوان|أين يقع|كيف أصل|पता|कहाँ है|कैसे पहुँच|adresse|où se (?:trouve|situe)|comment aller|adres|n[ée]rede|nasıl [gu]id/iu;
const hoursOrPrice = /сколько стоит|цена|стоимост|билет|час\p{L}* работ|когда откры|до скольки|ticket|price|opening hours|门票|开放时间|ساعات العمل|سعر|टिकट|कीमत|horaire|tarif|prix|bilet|ücret/iu;
const about = /расс?каж|что такое|чем извест|what is|tell me about/iu;
const exploring = /куда|что (?:посмотр|делать|увидеть)|погуля|поехат|съездит|посовет|порекомен|провест|запланир|спланир|маршрут|what to see|where to go|things to do|recommend|plan (?:a|my)|day trip|景点|散步|参观|哪里.{0,12}好玩|أماكن|التنزه|ماذا أزور|घूमने|टहलने|क्या देखें|que (?:voir|faire|visiter)|promenad|où (?:aller|se promener)|gezilecek|neler (?:görülür|yapılır)|yürüyüş|nerede gez/iu;
const familyPattern = /дете[йям]|дет[ьи]|реб[её]н\p{L}*|семейн\p{L}*|children|kids|family|孩子|儿童|الأطفال|बच्च|enfant|famille|çocuk/iu;
const indoorPattern = /дожд\p{L}*|в помещени|под крыш\p{L}*|крыт\p{L}*|rain|indoors|下雨|室内|مطر|بارिश|pluie|intérieur|yağmur|kapalı/iu;
const outdoorsPattern = /на свежем воздухе|на улице|без дождя|без музе\p{L}*|outdoors|without museums/iu;
const freePattern = /бесплат\p{L}*|без затрат|без билетов|\bfree\b|免费|مجان|निःशुल्क|मुफ़्त|gratuit|ücretsiz/iu;
const transportPattern = /электричк|пригородн\p{L}* поезд|\btrain\b|市郊列车|قطار|ट्रेन|banliyö treni/iu;
const followupPattern = /^(?:а\s|и если\s|тогда\s|ещ[её]\s|and\s|what (?:if|about)\s|instead\b)/iu;
const invitePattern = /(?:написа|напиши|состав|придум|write|draft).{0,55}(?:приглас|приглаш|invit)/iu;
const russianScope = /в москв[еу]|по москв[еуы]|город москв|in moscow(?! region)|在莫斯科|في موسكو|मॉस्को में|à moscou|moskova’da|moskova'da/iu;
const countryside = /подмосков|московск\p{L}* област|за город|moscow region|outside moscow|莫斯科州|مقاطعة موسكو|मॉस्को ओब्लास्ट|oblast de moscou|moskova oblast/iu;
const cityAliases = { sergiev: 'sergiev-posad', abramtsevo: 'mo', zvenigorod: 'zvenigorod', kolomna: 'kolomna' };
const ambiguousWords = new Set(['видное','озеры','юбилейный','электроугли','московский']);
const timeWords = { один:1, одна:1, одно:1, два:2, две:2, три:3, четыре:4, пять:5,
  one:1, two:2, three:3, four:4, five:5 };
const hoursPattern = /(?:^|\s)(\d{1,2}|один|два|две|три|четыре|пять|one|two|three|four|five)\s+(?:час\p{L}*|hours?)(?=\s|[,.!?]|$)/iu;
const daysPattern = /(?:^|\s)(\d{1,2}|один|два|две|три|четыре|пять|one|two|three|four|five)\s+(?:день|дня|дней|days?)(?=\s|[,.!?]|$)/iu;
const timeoutWord = (text, pattern) => {
  const match = pattern.exec(text);
  return match && (timeWords[match[1].toLowerCase()] ?? Number(match[1]));
};
const choose = (input, pair) => localize(input.language, pair);
const nameList = place => Array.isArray(place.name) ? place.name : [place.name].filter(Boolean);
const nameFor = (place, input) => {
  const index = languages.indexOf(input.language);
  const names = nameList(place);
  return names[index] || placeSources[place.id]?.title[index] || choose(input, names);
};
const terms = text => String(text).normalize('NFC').toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) ?? [];
const stems = words => words.map(word => word.length >= 4 ? word.replace(
  /(?:ого|его|ому|ему|ами|ями|ыми|ими|ах|ях|ая|яя|ые|ие|ой|ей|ую|юю|ый|ий|ых|их|ам|ям|ом|ем|ы|и|е|а|я|у|ю|ь)$/u, '') : word);
const has = (words, candidate, start) => candidate.every((term, j) => words[start + j] === term);
const sourceLinks = (input, sources) => [...new Map(sources.filter(Boolean).map(source =>
  [source.url, { url: source.url, label: source.label && languages.indexOf(input.language) > 1 ?
    conciergeText(input.language, source.label) : choose(input, source.title) }])).values()];
const response = (answer, fields = {}) => ({ answer, pageIds: [], eventIds: [], placeIds: [], itinerary: false, source: 'guide', ...fields });

function profileFrom(scope, sameTopic, question) {
  const previous = sameTopic?.kind === 'trip' && sameTopic.id === scope ? sameTopic : {};
  const hours = timeoutWord(question, hoursPattern);
  const days = timeoutWord(question, daysPattern);
  const memory = {
    kind: 'trip', id: scope,
    family: !/без дете|без реб[её]н|without children/iu.test(question) &&
      (familyPattern.test(question) || previous.family === true),
    indoors: !outdoorsPattern.test(question) && (indoorPattern.test(question) || previous.indoors === true),
    free: !/платн\p{L}* тоже|можно платн|paid is fine/iu.test(question) &&
      (freePattern.test(question) || previous.free === true),
  };
  if (hours > 0) memory.hours = hours;
  else if (days > 0) memory.days = days;
  else if (Number.isInteger(previous.hours) && previous.hours > 0 && previous.hours <= 99) memory.hours = previous.hours;
  else if (Number.isInteger(previous.days) && previous.days > 0 && previous.days <= 99) memory.days = previous.days;
  return memory;
}

export function createTravelAdvisor(cities, places) {
  const knownCities = new Map(cities.map(([id, ru, en]) => [id, [ru, en, ...(extraCityNames[id] ?? [])]]));
  const cityNames = [...knownCities].flatMap(([id, labels]) => labels.map(label => ({ id, raw: terms(label), words: stems(terms(label)) })))
    .filter(x => x.words.length).sort((a,b) => b.words.length-a.words.length);
  const byId = new Map(places.map(place => [place.id, place]));
  const byCity = Map.groupBy(places.filter(place => place.region === 'mo' && place.address && nameList(place).length),
    place => place.city);
  const named = places.flatMap(place => nameList(place).slice(0, 7).filter(Boolean).map(name => ({
    place, words: stems(terms(name)), raw: terms(name),
  }))).filter(entry => entry.words.join('').length >= 5 || /^\p{Script=Han}{3,}$/u.test(entry.raw.join('')))
    .sort((a,b) => b.words.join('').length - a.words.join('').length);

  const getCity = (words, raw) => cityNames.find(entry => words.some((_, i) => {
    if (!has(words,entry.words,i)) return false;
    return !ambiguousWords.has(entry.raw.join(' ')) || ['в','до','из','по','около','in','to','from','near'].includes(raw[i-1]);
  }))?.id;

  return function answerTravel(input, question, previous = {}) {
    const say = (key, values) => conciergeText(input.language, key, values);
    if (/москв|moscow|moscou|moskova|莫斯科|موسكو|मॉस्को/iu.test(question) &&
        /сколько лет|когда основан|первое упоминан|how old|founded|first mentioned|fond[ée]|première mention|ne zaman kuruldu|最早.{0,8}记载|متى تأسست|कब बसाया/iu.test(question)) {
      return response(say('aboutMoscow'), { links:sourceLinks(input,[guides.history]) });
    }
    if (countryside.test(question) && /москва|москвы|москву|moscow|moscou|moskova|莫斯科|موسكو|मॉस्को/iu.test(question) &&
        /чем отлич|разниц|входит ли|difference|part of|différence|farkı|区别|الفرق|अंतर/iu.test(question)) {
      return response(say('aboutRegions'), { links:sourceLinks(input,[guides.regions,guides.region]) });
    }
    const raw = terms(question);
    const words = stems(raw);
    const city = getCity(words,raw) ?? cityNames.find(entry => entry.raw.length === 1 &&
      /^\p{Script=Han}{3,}$/u.test(entry.raw[0]) && question.includes(entry.raw[0]))?.id;
    const wantsDetails = details.test(question) || /^(?:(?:а|и|and)\s+)?(?:где это|where is it)[?!.\s]*$/iu.test(question);
    const wantsVisitInfo = hoursOrPrice.test(question);
    const followup = followupPattern.test(question) || raw.length <= 5 &&
      (wantsDetails || wantsVisitInfo || indoorPattern.test(question) || freePattern.test(question));
    const previousPlace = previous.kind === 'place' && byId.get(previous.id);
    const wantsInvite = invitePattern.test(question);
    const namedPlace = (wantsDetails || about.test(question) || wantsVisitInfo || wantsInvite)
      && named.find(entry => (words.some((_, i) => has(words,entry.words,i)) ||
        entry.raw.length === 1 && /^\p{Script=Han}{3,}$/u.test(entry.raw[0]) && question.includes(entry.raw[0]))
        && (!city || entry.place.city === city || entry.place.region === 'moscow' && russianScope.test(question)))?.place;
    if (wantsInvite) {
      const location = namedPlace && nameFor(namedPlace,input);
      if (!location) return response(say('invitePlace'));
      return response(say('walkInvite', { place:location }),
        { canExplain:['ru','en'].includes(input.language), draftPlace:location, context:{kind:'place',id:namedPlace.id} });
    }
    let place = namedPlace;
    if (!place && followup && !city && (wantsDetails || wantsVisitInfo)) {
      const last = Array.isArray(input.history) && input.history.slice(-6).findLast(turn => turn?.role === 'assistant');
      const places = Array.isArray(last?.placeIds) ? [...new Set(last.placeIds.slice(0, 5))].map(id => byId.get(id)).filter(Boolean) : [];
      const options = /музе|museum/iu.test(question) ? places.filter(item=>/музе|museum/iu.test(nameFor(item,input))) : places;
      place = previousPlace || (options.length === 1 ? options[0] : null);
      if (!place && options.length > 1) {
        return response(say('whichPlace'),
          { context:previous, placeIds:options.map(item=>item.id) });
      }
    }

    if (place) {
      const title = nameFor(place,input);
      const source = placeSources[place.id];
      const links = source ? sourceLinks(input,[source]) : place.org ? [{ url: place.org, label: say('placeMap') }] : [];
      const context = { kind:'place', id:place.id };
      if (wantsVisitInfo) {
        return response(say('venueTimes', { place:title }), { context, links, placeIds:[place.id] });
      }
      const metro = input.language === 'ru' && russianStations[place.id] ||
        [...new Set((place.metroStations ?? []).map(stop => stop.ru || stop.name).filter(Boolean))].slice(0, 2);
      const location = place.address || (place.id === 'cosmos' ? choose(input,['Москва, проспект Мира, 111','111 Prospekt Mira, Moscow']) : '');
      const address = location && `${say('address')} — ${location}.`;
      const access = /как|m[ée]tro|station|ближайш|проезд|how|地铁|مترو|मेट्रो|istasyon/iu.test(question) && metro.length
        ? say('nearby', { stations:metro.join(', ') }) : '';
      const description = wantsDetails ? '' : place.desc?.[languages.indexOf(input.language)];
      return response([title, address, access, description].filter(Boolean).join('\n'), { context, links, placeIds:[place.id] });
    }

    const priorScope = followup && (previous.kind === 'trip' || previous.kind === 'region'
      ? previous.id : previous.kind === 'guide' ? cityAliases[previous.id] || 'moscow' : previousPlace?.city);
    const activeCity = input.region?.mode === 'city' && knownCities.has(input.region.city) ? input.region.city : '';
    const scope = city || (russianScope.test(question) ? 'moscow' : '') || (countryside.test(question) ? 'mo' : '') ||
      (knownCities.has(priorScope) || ['mo','moscow'].includes(priorScope) ? priorScope : '') ||
      activeCity || (input.region?.mode === 'mo' ? 'mo' : 'moscow');
    const profile = profileFrom(scope, followup ? previous : null, question);

    if (rail[scope] && transportPattern.test(question) &&
        (exploring.test(question) || details.test(question) || /из | от | до | from | to /iu.test(question))) {
      const { from, to, guide } = rail[scope];
      const reversed = city && /из\s+.{1,24}\s+в\s+москв|from\s+.{1,25}\s+to\s+moscow/iu.test(question);
      const endpoints = [choose(input,from),choose(input,to)];
      if (reversed && scope !== 'istra') endpoints.reverse();
      return response(say(scope === 'istra' ? 'istraTrain' : 'suburbanTrain', { route:endpoints.join(' → ') }),
      { context:profile, links:sourceLinks(input,[guide]), pageIds:['arrival'] });
    }

    if (scope === 'moscow') {
      const planning = exploring.test(question) || followup && (profile.indoors || profile.family || profile.free || profile.hours || profile.days);
      if (!planning || !(profile.indoors || profile.family || profile.free || profile.hours || profile.days)) return null;
      const follow = { context:profile };
      if (profile.free && profile.indoors) {
        return response(say('freeIndoorMoscow'),
        { ...follow, pageIds:['events'], links:sourceLinks(input,[guides.vdnh]) });
      }
      if (profile.free) {
        return response(say('freeWalk'),
        { ...follow, placeIds:['red','zaryadye'], links:sourceLinks(input,[guides.park]) });
      }
      if (profile.indoors) {
        return response(say(profile.family ? 'rainyFamily' : 'rainyVisit'), { ...follow, interest:profile.family?'family':'museum',
          placeIds:['cosmos'], links:sourceLinks(input,profile.family?[guides.cosmos]:[guides.gallery,guides.cosmos]) });
      }
      if (profile.days >= 2) {
        const days = ['moscowDayOne','moscowDayTwo','moscowDayThree'].map(key => say(key));
        return response(days.slice(0,profile.days).join('\n\n'), { ...follow, placeIds:['alex','red','zaryadye','vdnh','cosmos'],
          links:sourceLinks(input,[guides.park,guides.vdnh,guides.cosmos,...(profile.days>=3?[guides.gallery]:[])]) });
      }
      if (profile.family) {
        const shortVisit = profile.hours && profile.hours <= 3;
        return response(say(shortVisit ? 'shortFamily' : 'familyVisit'),
        { ...follow, interest:'family', placeIds:['gate','cosmos'], links:sourceLinks(input,[guides.vdnh,guides.cosmos]) });
      }
      return response(say('centreWalk'),
      { ...follow, interest:'walk', itinerary:true, pageIds:['routes'], placeIds:['alex','red','zaryadye'], links:sourceLinks(input,[guides.park]) });
    }

    if (!knownCities.has(scope) || !((city || priorScope || activeCity) &&
        (exploring.test(question) || about.test(question) || followup && (profile.indoors || profile.family)))) return null;
    if (['kolomna','sergiev-posad','zvenigorod'].includes(scope) && !profile.indoors && !profile.free) return null;
    const available = byCity.get(scope) ?? [];
    const indoor = available.filter(item=>/музе[йяеи]|галере|выставочн|museum|gallery/iu.test(nameList(item).slice(0,2).join(' ')));
    const parks = available.filter(item=>/парк|сквер|набереж|бульвар|park|embankment/iu.test(nameList(item).slice(0,2).join(' ')));
    const candidates = profile.indoors ? indoor : profile.free ? parks :
      (attractions[scope] ?? []).map(id=>byId.get(id)).filter(Boolean);
    const selected = (candidates.length || profile.indoors || profile.free ? candidates :
      (parks.length && /погуля|walk|парк/iu.test(question)) ? parks : available).slice(0,3);
    const cityLabel = choose(input,knownCities.get(scope));
    const official = scope === 'istra' ? guides.istra : scope === 'khimki' ? (profile.indoors ? guides.khimkiArt : guides.khimki) : guides.region;
    if (profile.free && profile.indoors) {
      return response(say('freeIndoorPlaces', { city:cityLabel }),
      { context:profile, links:sourceLinks(input,[official]) });
    }
    if (scope === 'khimki' && profile.free && !profile.indoors) {
      return response(say('khimkiFree'),
      { context:profile, interest:'nature', links:sourceLinks(input,[official]) });
    }
    const lead = say(profile.indoors ? 'indoorPlaces' : profile.free ? 'walkingPlaces' : cityLead[scope] ?? 'placesToSee',
      { city:cityLabel });
    if (!selected.length) {
      return response(say('limitedPlaces', { city:cityLabel }),
      { context:profile, links:sourceLinks(input,[official]) });
    }
    const rows = selected.map(place=>`• ${nameFor(place,input)}. ${place.address.replace(/[.!?]$/u,'')}.`);
    const locations = ['istra','khimki'].includes(scope) && !profile.indoors
      ? rows.slice(0,2) : rows;
    return response([lead,...locations].join('\n\n'), {
      context:profile, placeIds:selected.map(place=>place.id),
      links:sourceLinks(input,[official,scope==='khimki'&&!profile.indoors?guides.khimkiArt:null]),
    });
  };
}
