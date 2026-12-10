const guides = {
  park: { url: 'https://www.zaryadyepark.ru/', title: ['Парк «Зарядье»', 'Zaryadye Park'] },
  gallery: { url: 'https://www.tretyakovgallery.ru/', title: ['Третьяковская галерея', 'Tretyakov Gallery'] },
  cosmos: { url: 'https://kosmo-museum.ru/static_pages/kontaktnaya-informatsiya', title: ['Музей космонавтики', 'Museum of Cosmonautics'] },
  vdnh: { url: 'https://vdnh.ru/visitors/services/', title: ['ВДНХ', 'VDNKh'] },
  istra: { url: 'https://njerusalem.ru/kontakty/kontaktnaya-informatsaciya/', title: ['Музей «Новый Иерусалим»', 'New Jerusalem Museum'] },
  khimki: { url: 'https://parkihimki.ru/pkio_tolstogo', title: ['Парк имени Льва Толстого', 'Leo Tolstoy Park'] },
  khimkiArt: { url: 'https://himkigalery.ru/', title: ['Химкинская картинная галерея', 'Khimki art gallery'] },
  kolomna: { url: 'https://welcome.mosreg.ru/stories/muzej-pod-otkrytym-nebom-cto-posmotret-v-kolomne', title: ['Путеводитель по Коломне', 'Kolomna visitor guide'] },
  sergiev: { url: 'https://welcome.mosreg.ru/ideas/dostoanie-unesko-troice-sergieva-lavra', title: ['Путеводитель по Сергиеву Посаду', 'Sergiev Posad visitor guide'] },
  region: { url: 'https://welcome.mosreg.ru/', title: ['Путеводитель Подмосковья', 'Moscow region visitor guide'] },
  history: { url: 'https://www.mos.ru/upload/documents/files/7255/pamyatniki-moskvy.pdf#page=8', title: ['История Москвы', 'History of Moscow'] },
  regions: { url: 'https://minjust.gov.ru/ru/documents/8011/', title: ['Конституция РФ, статья 65', 'Constitution of Russia, Article 65'] },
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
const cityLead = {
  istra: ['В Истре начните с музея «Новый Иерусалим», затем при желании зайдите в Воскресенский собор Ново-Иерусалимского монастыря.',
    'In Istra, start at the New Jerusalem Museum and consider visiting the Resurrection Cathedral at the monastery afterward.'],
  khimki: ['В Химках для прогулки подойдёт парк имени Льва Толстого на Ленинском проспекте. В дождь можно выбрать картинную галерею имени Горшина.',
    'For a walk in Khimki, try Leo Tolstoy Park on Leninsky Prospekt. On a rainy day, consider the Gorshin art gallery.'],
};

const details = /адрес|где (?:наход|располож)|куда (?:идти|ехать)|как (?:добра|прой|доех)|ближайш\p{L}* (?:станци|метро)|какое метро|where (?:is|are)|address|how (?:to|do i) get|nearest (?:station|metro)/iu;
const hoursOrPrice = /сколько стоит|цена|стоимост|билет|час\p{L}* работ|когда откры|до скольки|ticket|price|opening hours/iu;
const about = /расс?каж|что такое|чем извест|what is|tell me about/iu;
const exploring = /куда|что (?:посмотр|делать|увидеть)|погуля|поехат|съездит|посовет|порекомен|провест|запланир|спланир|маршрут|what to see|where to go|things to do|recommend|plan (?:a|my)|day trip/iu;
const familyPattern = /дете[йям]|дет[ьи]|реб[её]н\p{L}*|семейн\p{L}*|children|kids|family/iu;
const indoorPattern = /дожд\p{L}*|в помещени|под крыш\p{L}*|крыт\p{L}*|rain|indoors/iu;
const outdoorsPattern = /на свежем воздухе|на улице|без дождя|без музе\p{L}*|outdoors|without museums/iu;
const freePattern = /бесплат\p{L}*|без затрат|без билетов|\bfree\b/iu;
const transportPattern = /электричк|пригородн\p{L}* поезд|\btrain\b/iu;
const followupPattern = /^(?:а\s|и если\s|тогда\s|ещ[её]\s|and\s|what (?:if|about)\s|instead\b)/iu;
const invitePattern = /(?:написа|напиши|состав|придум|write|draft).{0,55}(?:приглас|приглаш|invit)/iu;
const russianScope = /в москв[еу]|по москв[еуы]|город москв|in moscow(?! region)/iu;
const countryside = /подмосков|московск\p{L}* област|за город|moscow region|outside moscow/iu;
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
const choose = (input, pair) => pair[input.language === 'ru' ? 0 : 1];
const nameList = place => Array.isArray(place.name) ? place.name : [place.name].filter(Boolean);
const nameFor = (place, input) => choose(input, nameList(place).slice(0, 2)) || nameList(place)[0];
const terms = text => String(text).normalize('NFC').toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) ?? [];
const stems = words => words.map(word => word.length >= 4 ? word.replace(
  /(?:ого|его|ому|ему|ами|ями|ыми|ими|ах|ях|ая|яя|ые|ие|ой|ей|ую|юю|ый|ий|ых|их|ам|ям|ом|ем|ы|и|е|а|я|у|ю|ь)$/u, '') : word);
const has = (words, candidate, start) => candidate.every((term, j) => words[start + j] === term);
const sourceLinks = (input, sources) => [...new Map(sources.filter(Boolean).map(source =>
  [source.url, { url: source.url, label: choose(input, source.title) }])).values()];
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
  const knownCities = new Map(cities.map(([id, ru, en]) => [id, [ru, en]]));
  const cityNames = cities.flatMap(([id, ...labels]) => labels.map(label => ({ id, raw: terms(label), words: stems(terms(label)) })))
    .filter(x => x.words.length).sort((a,b) => b.words.length-a.words.length);
  const byId = new Map(places.map(place => [place.id, place]));
  const byCity = Map.groupBy(places.filter(place => place.region === 'mo' && place.address && nameList(place).length),
    place => place.city);
  const named = places.flatMap(place => nameList(place).slice(0, 2).filter(Boolean).map(name => ({
    place, words: stems(terms(name)), raw: terms(name),
  }))).filter(entry => entry.words.join('').length >= 5).sort((a,b) => b.words.join('').length - a.words.join('').length);

  const getCity = (words, raw) => cityNames.find(entry => words.some((_, i) => {
    if (!has(words,entry.words,i)) return false;
    return !ambiguousWords.has(entry.raw.join(' ')) || ['в','до','из','по','около','in','to','from','near'].includes(raw[i-1]);
  }))?.id;

  return function answerTravel(input, question, previous = {}) {
    if (!['ru','en'].includes(input.language)) return null;
    if (/москв|moscow/iu.test(question) && /сколько лет|когда основан|первое упоминан|how old|founded|first mentioned/iu.test(question)) {
      return response(choose(input,['Первое известное летописное упоминание Москвы относится к 1147 году. От него принято отсчитывать историю города.',
        'Moscow was first mentioned in a surviving chronicle in 1147. The city traditionally dates its history from that year.']),
      { links:sourceLinks(input,[guides.history]) });
    }
    if (countryside.test(question) && /москва|москвы|москву|moscow/iu.test(question) &&
        /чем отлич|разниц|входит ли|difference|part of/iu.test(question)) {
      return response(choose(input,['Москва — столица России и город федерального значения. Московская область, или Подмосковье, — отдельный регион. В неё входят, например, Химки, Коломна и Сергиев Посад.',
        'Moscow is Russia’s capital and a federal city. The surrounding Moscow Region is a separate region and includes Khimki, Kolomna and Sergiev Posad.']),
      { links:sourceLinks(input,[guides.regions,guides.region]) });
    }
    const raw = terms(question);
    const words = stems(raw);
    const city = getCity(words,raw);
    const wantsDetails = details.test(question) || /^(?:(?:а|и|and)\s+)?(?:где это|where is it)[?!.\s]*$/iu.test(question);
    const wantsVisitInfo = hoursOrPrice.test(question);
    const followup = followupPattern.test(question) || raw.length <= 5 &&
      (wantsDetails || wantsVisitInfo || indoorPattern.test(question) || freePattern.test(question));
    const previousPlace = previous.kind === 'place' && byId.get(previous.id);
    const wantsInvite = invitePattern.test(question);
    const namedPlace = (wantsDetails || about.test(question) || wantsVisitInfo || wantsInvite)
      && named.find(entry => words.some((_, i) => has(words,entry.words,i))
        && (!city || entry.place.city === city || entry.place.region === 'moscow' && russianScope.test(question)))?.place;
    if (wantsInvite) {
      const location = namedPlace && nameFor(namedPlace,input);
      if (!location) return response(choose(input,['Куда вы хотите пригласить человека? Напишите название места, и я составлю короткое сообщение.',
        'Where would you like to invite them? Give me the place name and I’ll draft a short message.']));
      const draft = choose(input,[`Привет! Есть идея для прогулки — «${location}». Сходим вместе? Напиши, когда тебе удобно.`,
        `Hey! Want to go for a walk at ${location}? Let me know when you’re free.`]);
      return response(draft, { canExplain:true, draftPlace:location, context:{kind:'place',id:namedPlace.id} });
    }
    let place = namedPlace;
    if (!place && followup && !city && (wantsDetails || wantsVisitInfo)) {
      const last = Array.isArray(input.history) && input.history.slice(-6).findLast(turn => turn?.role === 'assistant');
      const places = Array.isArray(last?.placeIds) ? [...new Set(last.placeIds.slice(0, 5))].map(id => byId.get(id)).filter(Boolean) : [];
      const options = /музе|museum/iu.test(question) ? places.filter(item=>/музе|museum/iu.test(nameFor(item,input))) : places;
      place = previousPlace || (options.length === 1 ? options[0] : null);
      if (!place && options.length > 1) {
        return response(choose(input,['Какое место вас интересует? Напишите его название.', 'Which place do you mean? Enter its name.']),
          { context:previous, placeIds:options.map(item=>item.id) });
      }
    }

    if (place) {
      const title = nameFor(place,input);
      const source = placeSources[place.id];
      const links = source ? sourceLinks(input,[source]) : place.org ? [{ url: place.org, label: choose(input,['Место на карте','Place on the map']) }] : [];
      const context = { kind:'place', id:place.id };
      if (wantsVisitInfo) {
        return response(choose(input,[`${title}. Часы работы и цены лучше сверить у площадки перед визитом.`,
          `${title}. Check opening hours and prices with the venue before visiting.`]), { context, links, placeIds:[place.id] });
      }
      const metro = input.language === 'ru' && russianStations[place.id] ||
        [...new Set((place.metroStations ?? []).map(stop => stop.ru || stop.name).filter(Boolean))].slice(0, 2);
      const location = place.address || (place.id === 'cosmos' ? choose(input,['Москва, проспект Мира, 111','111 Prospekt Mira, Moscow']) : '');
      const address = location && choose(input,[`Адрес — ${location}.`, `Address — ${location}.`]);
      const access = /как|metro|station|ближайш|проезд|how/iu.test(question) && metro.length
        ? choose(input,[`Ближайшие станции — ${metro.join(', ')}.`, `Nearby stations — ${metro.join(', ')}.`]) : '';
      const description = wantsDetails ? '' : choose(input, place.desc ?? []);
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
      const route = scope === 'istra' ? choose(input,['Станцию Истра обслуживают электрички Рижского направления.',
        'Istra station is served by trains on the Rizhsky line.']) :
        choose(input,[`На электричке — ${endpoints.join(' → ')}.`, `By suburban train — ${endpoints.join(' → ')}.`]);
      return response(route + choose(input,[' Перед поездкой проверьте время отправления в расписании перевозчика.',
        ' Check the operator’s timetable for your departure.']),
      { context:profile, links:sourceLinks(input,[guide]), pageIds:['arrival'] });
    }

    if (scope === 'moscow') {
      const planning = exploring.test(question) || followup && (profile.indoors || profile.family || profile.free || profile.hours || profile.days);
      if (!planning || !(profile.indoors || profile.family || profile.free || profile.hours || profile.days)) return null;
      const follow = { context:profile };
      if (profile.free && profile.indoors) {
        return response(choose(input,['Если нужна бесплатная программа в помещении, проверьте афишу ВДНХ на выбранную дату. На площадках бывают отдельные бесплатные события, а условия посещения музеев зависят от выставки.',
          'For a free indoor visit, check the VDNKh listings for your date. Admission varies by venue and event.']),
        { ...follow, pageIds:['events'], links:sourceLinks(input,[guides.vdnh]) });
      }
      if (profile.free) {
        return response(choose(input,['Для прогулки без билетов начните у Красной площади и дойдите до парка «Зарядье». Внутренние экспозиции и аттракционы выбирайте отдельно.',
          'For a walk without buying tickets, start at Red Square and continue to Zaryadye Park. Check separate admission rules for indoor exhibitions.']),
        { ...follow, placeIds:['red','zaryadye'], links:sourceLinks(input,[guides.park]) });
      }
      if (profile.indoors) {
        const museum = profile.family
          ? ['С ребёнком в дождь я бы выбрал Музей космонавтики. Он у станции «ВДНХ», проспект Мира, 111.', 'On a rainy family day, try the Museum of Cosmonautics at 111 Prospekt Mira, by VDNKh station.']
          : ['Если пойдёт дождь, выберите музей. В центре подойдёт Третьяковская галерея в Лаврушинском переулке. У ВДНХ есть Музей космонавтики.', 'If it rains, try the Tretyakov Gallery in the centre or the Museum of Cosmonautics by VDNKh.'];
        return response(choose(input,museum), { ...follow, interest:profile.family?'family':'museum',
          placeIds:['cosmos'], links:sourceLinks(input,profile.family?[guides.cosmos]:[guides.gallery,guides.cosmos]) });
      }
      if (profile.days >= 2) {
        const days = [
          choose(input,['День 1 — исторический центр. Александровский сад, Красная площадь, затем Зарядье.',
            'Day 1 — the historic centre. Alexander Garden, Red Square, then Zaryadye.']),
          choose(input,['День 2 — ВДНХ. Выберите несколько павильонов и оставьте время на Музей космонавтики рядом с главным входом.',
            'Day 2 — VDNKh. Pick a few pavilions and leave time for the nearby Museum of Cosmonautics.']),
          choose(input,['День 3 — Замоскворечье. Совместите Третьяковскую галерею с прогулкой по набережной к «Музеону».',
            'Day 3 — Zamoskvorechye. Pair the Tretyakov Gallery with a river walk to Muzeon.']),
        ];
        return response(days.slice(0,profile.days).join('\n\n'), { ...follow, placeIds:['alex','red','zaryadye','vdnh','cosmos'],
          links:sourceLinks(input,[guides.park,guides.vdnh,guides.cosmos,...(profile.days>=3?[guides.gallery]:[])]) });
      }
      if (profile.family) {
        const shortVisit = profile.hours && profile.hours <= 3;
        const suggestion = shortVisit
          ? ['С ребёнком за несколько часов удобно погулять у главного входа ВДНХ или провести это время в Музее космонавтики. Выберите один вариант, чтобы не спешить.',
            'With children and a few hours to spare, pick either a walk near the VDNKh main entrance or a visit to the Museum of Cosmonautics.']
          : ['С ребёнком я бы выбрал ВДНХ. Начните у главного входа, прогуляйтесь по территории и оставьте время на Музей космонавтики.',
            'With children, start at the VDNKh main entrance, take a walk, and leave time for the Museum of Cosmonautics.'];
        return response(choose(input,suggestion),
        { ...follow, interest:'family', placeIds:['gate','cosmos'], links:sourceLinks(input,[guides.vdnh,guides.cosmos]) });
      }
      return response(choose(input,['Для короткого знакомства с Москвой пройдите от Александровского сада через Красную площадь до Зарядья. Можно закончить прогулку на набережной.',
        'For a short first visit, walk from Alexander Garden through Red Square to Zaryadye. Finish by the river.']),
      { ...follow, interest:'walk', itinerary:true, pageIds:['routes'], placeIds:['alex','red','zaryadye'], links:sourceLinks(input,[guides.park]) });
    }

    if (!knownCities.has(scope) || !((city || priorScope || activeCity) &&
        (exploring.test(question) || about.test(question) || followup && (profile.indoors || profile.family)))) return null;
    if (['kolomna','sergiev-posad','zvenigorod'].includes(scope) && !profile.indoors && !profile.free) return null;
    const available = byCity.get(scope) ?? [];
    const indoor = available.filter(item=>/музе[йяеи]|галере|выставочн|museum|gallery/iu.test(nameFor(item,input)));
    const parks = available.filter(item=>/парк|сквер|набереж|бульвар|park|embankment/iu.test(nameFor(item,input)));
    const candidates = profile.indoors ? indoor : profile.free ? parks :
      (attractions[scope] ?? []).map(id=>byId.get(id)).filter(Boolean);
    const selected = (candidates.length || profile.indoors || profile.free ? candidates :
      (parks.length && /погуля|walk|парк/iu.test(question)) ? parks : available).slice(0,3);
    const cityLabel = choose(input,knownCities.get(scope));
    const official = scope === 'istra' ? guides.istra : scope === 'khimki' ? (profile.indoors ? guides.khimkiArt : guides.khimki) : guides.region;
    if (profile.free && profile.indoors) {
      return response(choose(input,[`RuTour пока не подтверждает бесплатные варианты в помещении для города «${cityLabel}». Проверьте условия посещения в региональном путеводителе.`,
        `RuTour has no confirmed free indoor venues for ${cityLabel}. Check admission details in the regional guide.`]),
      { context:profile, links:sourceLinks(input,[official]) });
    }
    if (scope === 'khimki' && profile.free && !profile.indoors) {
      return response(choose(input,['В Химках можно прогуляться в парке имени Льва Толстого или в сквере Марии Рубцовой. Цены на аттракционы и программы уточняйте отдельно.',
        'For a walk in Khimki, try Leo Tolstoy Park or Maria Rubtsova Square. Attractions and activities may have separate fees.']),
      { context:profile, interest:'nature', links:sourceLinks(input,[official]) });
    }
    const lead = profile.indoors ? choose(input,[`Крытые варианты в путеводителе RuTour · ${cityLabel}`, `Indoor ideas in RuTour · ${cityLabel}`]) :
      profile.free ? choose(input,[`Площадки для прогулки · ${cityLabel}`, `Places for a walk · ${cityLabel}`]) :
      (cityLead[scope] ? choose(input,cityLead[scope]) : choose(input,[`Что посмотреть · ${cityLabel}`, `What to see · ${cityLabel}`]));
    if (!selected.length) {
      return response(choose(input,[`По запросу о городе «${cityLabel}» подходящих мест в справочнике пока мало. Посмотрите региональный путеводитель для дополнительных вариантов.`,
        `RuTour has limited matching listings for ${cityLabel}. The regional visitor guide has more ideas.`]),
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
