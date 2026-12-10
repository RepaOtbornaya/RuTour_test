import { readFile } from 'node:fs/promises';

const network = JSON.parse(await readFile(new URL('./metro-network.json', import.meta.url), 'utf8'));
const stations = new Map(network.stations.map(station => [station.id, station]));
const links = new Map(network.stations.map(station => [station.id, []]));

function railDistance(a, b) {
  return 111 * Math.hypot((a.lon - b.lon) * 0.56, a.lat - b.lat);
}

function estimatedWait(lineId) {
  return lineId === '14' || lineId === '4' || lineId === '4А' ? 3 : 2;
}

function connect(from, to, mode) {
  const station = stations.get(from);
  const distance = railDistance(station, stations.get(to));
  const isMcc = station.line === '14';
  // Straight-line distance plus an allowance for starting and stopping.
  const seconds = mode === 'ride' ? Math.max(60, Math.round(60 *
    (distance * (isMcc ? 1.22 : 1.05) + (isMcc ? 0.75 : 0.65)))) :
    60 * (mode === 'branch' ? 1 : Math.round(mode === 'mcc' ? 2.5 + distance * 14 : 2 + distance * 8));
  links.get(from).push({ to, mode, seconds });
  links.get(to).push({ to: from, mode, seconds });
}
network.ride.forEach(([a, b]) => connect(a, b, 'ride'));
network.transfers.forEach(([a, b, mode]) => connect(a, b, mode));

const key = value => String(value).normalize('NFC').toLowerCase().replace(/ё/g, 'е')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const ending = /(?:ого|его|ому|ему|ыми|ими|ами|ями|ая|яя|ое|ее|ые|ие|ой|ей|ый|ий|ую|юю|ых|их|ов|ев|ам|ям|ом|ем|а|я|ы|и|у|ю|е|о|ь)$/u;
const stem = value => key(value).split(' ').map(word =>
  word.length >= 4 ? word.replace(ending, '') : word).join(' ');

const unique = values => [...new Set(values)];
const exactNames = new Map();
const stemmedNames = new Map();
const alternateNames = new Map();
function index(map, name, station) {
  if (!name) return;
  if (!map.has(name)) map.set(name, []);
  map.get(name).push(station);
}
for (const station of stations.values()) {
  index(exactNames, key(station.name), station);
  index(stemmedNames, stem(station.name), station);
  for (const name of station.aliases ?? []) {
    index(alternateNames, key(name), station);
    index(alternateNames, stem(name), station);
  }
}

export const metroStationChoices = [...stations.values()]
  .sort((a, b) => a.name.localeCompare(b.name, 'ru') || a.line.localeCompare(b.line, 'ru', { numeric: true }))
  .map(station => `${station.name} (${station.line})`);

const metroPage = 'https://transport.mos.ru/metro/map';
const signals = /метро|мцк|subway|\bmetro\b|\bmcc\b/iu;
const routeWords = /маршрут|проезд|ехат|добра|еду|пересад|сколько (?:займ|времени|минут)|время в пути|route|how (?:to|do i) get|how long|travel/iu;
const fewerChanges = /(?:меньше|минимум(?:ом)?|минимальн\p{L}*(?: числ\p{L}*| количеств\p{L}*)?) пересад|fewest transfers|fewer transfers/iu;
const fastest = /быстр\p{L}*|fastest/iu;
const noChanges = /без пересад|direct (?:train|route)|no transfers/iu;

function parseEndpoints(question) {
  const sanitized = question
    .replace(/(?:[,;]\s*|\s+и\s+)(?:(?:покажи|сравни|найди|дай)\s+)?(?:сам\p{L}* быстр\p{L}*|вариант\p{L}* с минимумом пересад|с минимумом пересад|the fastest|the fewest transfers).*$/iu,
      clause => /\s(?:от|из|from)\s|\sс\s.+\sдо\s/iu.test(clause) ? clause : '')
    .replace(/(?:[,;]\s*|\s+и\s+)(?:(?:покажи|подскажи|напиши|скажи)\s+)?(?:где пересесть|где пересад|на карте|где делать пересадки|сколько (?:займ[её]т|длится) пересадка)\S*\s*[?!.]*$/iu, '')
    .replace(/(?:,?\s+(?:(?:на|по)\s+(?:метро|мцк)|по времени|без пересадок|с минимумом пересадок|минимум пересадок|меньше пересадок|by metro|on the metro|no transfers|fewest transfers))+\s*[?!.]*$/iu, '');
  return sanitized.match(/(?:^|\s)(?:от|из|from)\s+(.+?)\s+(?:до|в|на|to)\s+(.+)$/iu)?.slice(1) ??
    sanitized.match(/(?:^|\s)с\s+(?!(?:минимумом|минимальн\p{L}*)\s)(.+?)\s+(?:до|в|на)\s+(.+)$/iu)?.slice(1) ??
    sanitized.match(/(?:между|between)\s+(.+?)\s+(?:и|and)\s+(.+)$/iu)?.slice(1) ??
    sanitized.replace(/^(?:(?:постройте?\s+|построй\s+)?(?:маршрут(?: на метро| метро)?|metro route)\s*[:\s]*)/iu, '')
      .match(/^(.+?)\s*(?:→|->|\s[—–-]\s)\s*(.+)$/u)?.slice(1);
}

function resolveStation(input) {
  const clean = input.trim().replace(/[?!.,]+$/u, '').trim().replace(/^[«"“„]+|[»"”]+$/gu, '').trim();
  const line = clean.match(/\(\s*(?:линия\s+)?(\d{1,2}[AА]?)\s*\)\s*$/iu)?.[1]?.toUpperCase().replace('A', 'А');
  const name = key(clean.replace(/\s*\([^()]*\)\s*$/u, '').replace(/^(?:(?:станци[яию]|ст\.?|station|метро|мцк)\s+)+/iu, ''));
  if (!name) return [];
  const matches = exactNames.get(name) ?? alternateNames.get(name) ??
    stemmedNames.get(stem(name)) ?? alternateNames.get(stem(name)) ?? [];
  return unique(matches.filter(station => !line || station.line === line));
}

function sameInterchange(matches) {
  return matches.every(a => matches.every(b => a === b ||
    links.get(a.id).some(edge => edge.to === b.id && edge.mode !== 'ride' &&
      (edge.mode !== 'mcc' || railDistance(a, b) < 0.3))));
}

export function shortestMetroPath(startIds, endIds, { direct = false, fewest = false } = {}) {
  const targets = new Set(endIds);
  const stateKey = (id, onTrain) => `${id}:${onTrain ? 'ride' : 'platform'}`;
  const rank = (a, b) => fewest
    ? a.transfers - b.transfers || a.seconds - b.seconds
    : a.seconds - b.seconds || a.transfers - b.transfers;
  const frontier = new Map(startIds.map(id => [stateKey(id, false), { id, onTrain: false, seconds: 0, transfers: 0 }]));
  const settled = new Set();
  const previous = new Map();
  while (frontier.size) {
    let bestKey;
    let best;
    for (const [key, state] of frontier) {
      if (!best || rank(state, best) < 0) { best = state; bestKey = key; }
    }
    frontier.delete(bestKey);
    if (targets.has(best.id)) {
      const path = [];
      while (previous.has(bestKey)) {
        const { stateKey: prior, edge } = previous.get(bestKey);
        path.push(edge);
        bestKey = prior;
      }
      return path.reverse();
    }
    settled.add(bestKey);
    for (const edge of links.get(best.id)) {
      const onTrain = edge.mode === 'ride';
      const nextKey = stateKey(edge.to, onTrain);
      if (settled.has(nextKey) || (direct && !onTrain)) continue;
      const boardingWait = onTrain && !best.onTrain ? estimatedWait(stations.get(best.id).line) * 60 : 0;
      const next = { id: edge.to, onTrain, seconds: best.seconds + edge.seconds + boardingWait,
        transfers: best.transfers + Number(!onTrain) };
      if (frontier.has(nextKey) && rank(next, frontier.get(nextKey)) >= 0) continue;
      frontier.set(nextKey, next);
      previous.set(nextKey, { stateKey: bestKey, edge: { from: best.id, ...edge } });
    }
  }
  return null;
}

function routeSteps(path) {
  const steps = [];
  for (const edge of path) {
    const from = stations.get(edge.from);
    const to = stations.get(edge.to);
    const line = { id: to.line, ...network.lines[to.line] };
    if (edge.mode !== 'ride') {
      steps.push({ kind: 'transfer', mode: edge.mode, from: from.name, to: to.name,
        fromLine: from.line, line, stationIds: [from.id, to.id], seconds: edge.seconds });
      continue;
    }
    const last = steps.at(-1);
    if (last?.kind === 'ride' && last.line.id === line.id) {
      last.to = to.name;
      last.names.push(to.name);
      last.stationIds.push(to.id);
      last.seconds += edge.seconds;
    } else {
      steps.push({ kind: 'ride', from: from.name, to: to.name, line,
        names: [from.name, to.name], stationIds: [from.id, to.id], seconds: edge.seconds });
    }
  }
  return steps;
}

function addMetroTimes(steps) {
  let trainSeconds = 0;
  let trainMinutes = 0;
  let transferMinutes = 0;
  const firstWaitMinutes = steps[0].kind === 'ride' ? estimatedWait(steps[0].line.id) : 0;
  steps.forEach((step, index) => {
    if (step.kind === 'ride') {
      trainSeconds += step.seconds;
      // Round the accumulated train time so the displayed steps add up
      // without changing the order of the estimated totals.
      const rounded = Math.round(trainSeconds / 60);
      step.minutes = rounded - trainMinutes;
      trainMinutes = rounded;
      return;
    }

    step.walkMinutes = step.seconds / 60;
    const next = steps[index + 1];
    step.waitMinutes = next?.kind === 'ride' ? estimatedWait(next.line.id) : 0;
    step.minutes = step.walkMinutes + step.waitMinutes;
    transferMinutes += step.minutes;
  });
  return { trainMinutes, transferMinutes, firstWaitMinutes, totalMinutes: trainMinutes + transferMinutes + firstWaitMinutes };
}

function routeMap(path, steps) {
  const ids = unique(path.flatMap(edge => [edge.from, edge.to]));
  const width = 560;
  const height = 330;
  const points = ids.map(id => stations.get(id));
  const xs = points.map(s => s.lon * 0.56);
  const ys = points.map(s => -s.lat);
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(484 / Math.max(0.006, Math.max(...xs) - Math.min(...xs)),
    254 / Math.max(0.006, Math.max(...ys) - Math.min(...ys)));
  function point(id) {
    const station = stations.get(id);
    return [Math.round(width / 2 + (station.lon * 0.56 - centerX) * scale),
      Math.round(height / 2 + (-station.lat - centerY) * scale)];
  }
  const inView = ([x, y]) => x >= -20 && x <= width + 20 && y >= -20 && y <= height + 20;
  const command = points => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const background = network.ride.flatMap(([a, b]) => {
    const ends = [point(a), point(b)];
    return ends.some(inView) ? [command(ends)] : [];
  }).join('');
  const route = steps.map(step => ({ path: command(step.stationIds.map(point)),
    color: step.kind === 'transfer' ? '#49586a' : step.line.color, transfer: step.kind === 'transfer' }));
  const transfers = steps.filter(step => step.kind === 'transfer').map((step, index) => {
    const [[a,b],[c,d]] = step.stationIds.map(point);
    return { point: [Math.round((a+c)/2),Math.round((b+d)/2)], label: String(index + 1) };
  });
  const markers = [{ point: point(path[0].from), label: 'A' }, ...transfers, { point: point(path.at(-1).to), label: 'B' }];
  const used = [];
  const offsets = [[0,-18],[0,20],[24,-18],[-24,-18],[24,18],[-24,18],[0,-43],[0,43],[46,0],[-46,0]];
  for (const marker of markers) {
    const [x,y] = marker.point;
    marker.labelPoint = offsets.map(([dx,dy]) => [x+dx,y+dy]).find(([a,b]) =>
      a > 12 && a < width - 12 && b > 12 && b < height - 12 &&
      used.every(([c,d]) => Math.hypot(a-c,b-d) >= 26)) ?? [x,y-18];
    used.push(marker.labelPoint);
  }
  return { width, height, background, route, stops: ids.map(point), markers };
}

function describeMetroPath(path, goal) {
  const steps = routeSteps(path);
  const time = addMetroTimes(steps);
  return {
    goal,
    steps: steps.map(({stationIds, seconds, ...step}) => step),
    map: routeMap(path, steps),
    from: stations.get(path[0].from).name,
    to: stations.get(path.at(-1).to).name,
    time,
    stops: path.filter(edge => edge.mode === 'ride').length,
    transfers: steps.filter(step => step.kind === 'transfer').length,
  };
}

export function answerMetroRoute(input, question) {
  const ru = input.language === 'ru';
  const explicit = signals.test(question);
  const pair = parseEndpoints(question);
  const isRouteQuestion = routeWords.test(question) || (pair && /→|->|\s[—–-]\s/u.test(question));
  if (!pair && !(explicit && isRouteQuestion)) return null;
  if (pair?.some(name => /^(?:метро|metro|the nearest metro)[?!.\s]*$/iu.test(name))) return null;
  const start = pair ? resolveStation(pair[0]) : [];
  const end = pair ? resolveStation(pair[1]) : [];
  if (!explicit && (!start.length || !end.length || !isRouteQuestion && !/^(?:от|из|с|from|между|between)\s/iu.test(question))) return null;

  const response = (answer, fields = {}) => ({ answer, pageIds: [], eventIds: [], placeIds: [],
    itinerary: false, source: 'guide', links: [{url: metroPage, label: ru ? 'Официальная схема метро' : 'Official metro map'}], ...fields });
  const planner = { metroPlanner: { from: pair?.[0]?.slice(0, 100) ?? '', to: pair?.[1]?.slice(0, 100) ?? '' } };
  if (!pair) return response(ru ? 'Укажите две станции метро или МЦК.' : 'Enter two Moscow Metro or Central Circle stations.', planner);
  if (!start.length || !end.length) {
    const missing = [!start.length && pair[0], !end.length && pair[1]].filter(Boolean).map(name=>`«${name.slice(0,100).trim()}»`).join(', ');
    return response(ru ? `Не нашёл в схеме метро и МЦК ${missing}. Проверьте название или выберите станцию из списка.`
      : `I could not find ${missing} in the Metro or Central Circle. Check the name or select a station.`, planner);
  }
  const ambiguous = [start, end].find(matches => !sameInterchange(matches));
  if (ambiguous) {
    const options = ambiguous.map(station => `${station.name} (${station.line})`).join(', ');
    return response(ru ? `Уточните линию станции. Варианты — ${options}.` : `Choose the station’s line. Options are ${options}.`, planner);
  }
  const startIds = start.map(s => s.id);
  const endIds = end.map(s => s.id);
  const direct = noChanges.test(question);
  const quickest = shortestMetroPath(startIds, endIds, { direct });
  if (!quickest) return response(ru ? 'Между этими станциями нет маршрута с заданными условиями. Попробуйте разрешить пересадки.'
    : 'No route matches those conditions. Try allowing transfers.', planner);
  if (!quickest.length) return response(ru ? 'Это одна и та же станция.' : 'Both endpoints are the same station.', planner);

  const simplest = direct ? quickest : shortestMetroPath(startIds, endIds, { fewest: true });
  const same = quickest.length === simplest.length && quickest.every((edge, i) =>
    edge.from === simplest[i].from && edge.to === simplest[i].to && edge.mode === simplest[i].mode);
  const quickestRoute = describeMetroPath(quickest, direct ? 'direct' : same ? 'both' : 'fastest');
  const routes = same ? [quickestRoute] : [quickestRoute, describeMetroPath(simplest, 'fewest-transfers')];
  if (fewerChanges.test(question) && !fastest.test(question)) routes.reverse();
  const [primary, ...alternatives] = routes;
  return response(`${primary.from} → ${primary.to}`, {
    metroRoute: { ...primary, alternatives },
  });
}
