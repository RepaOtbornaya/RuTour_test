// --- features/concierge.js ---
const conciergeWorkersAI = false;
const conciergePageLabels = {
 home:'homeTitle', events:'eventsTitle', prepare:'prepare', arrival:'arrival',
 routes:'routes', tours:'excursions', hotels:'hotels', restaurants:'restaurants',
 cash:'cash', guide:'guide', alerts:'alerts', contacts:'contacts',
};
function conciergeIntro() {
 if(conciergeWorkersAI)return jt('Спросите о Москве, поездках или на общую тему.',
   'Ask about Moscow, trips, or a general topic.', '可以询问莫斯科、旅行或一般话题。',
   'اسأل عن موسكو أو السفر أو أي موضوع عام.', 'मॉस्को, यात्रा या किसी सामान्य विषय पर सवाल पूछें।',
   'Posez une question sur Moscou, les voyages ou un sujet général.', 'Moskova, geziler veya genel bir konu hakkında soru sorun.');
 return jt('Спросите о Москве, Подмосковье, афише или контактах посольства.',
   'Ask about Moscow, the Moscow region, events or embassy contacts.',
   '可以询问莫斯科、莫斯科州、活动或使馆联系方式。',
   'اسأل عن موسكو أو مقاطعة موسكو أو الفعاليات أو جهات الاتصال بالسفارات.',
   'मॉस्को, उसके आसपास के क्षेत्र, कार्यक्रमों या दूतावास के संपर्कों के बारे में पूछें।',
   'Posez une question sur Moscou, sa région, les événements ou les coordonnées d’une ambassade.',
   'Moskova, çevresi, etkinlikler veya büyükelçiliklerin iletişim bilgileri hakkında soru sorun.');
}
function conciergeModelNotice() {
 if(!conciergeWorkersAI)return '';
 return `<p>${jt('Для генерации вопрос и последние реплики могут передаваться Cloudflare. Не вводите личные данные.',
  'To generate a reply, RuTour may send your question and recent messages to Cloudflare. Avoid sharing personal information.',
  '为生成回复，RuTour 可能会将您的问题和最近的消息发送给 Cloudflare。请勿输入个人信息。',
  'لإنشاء الرد، قد يرسل RuTour سؤالك والرسائل الأخيرة إلى Cloudflare. تجنّب إدخال البيانات الشخصية.',
  'उत्तर तैयार करने के लिए RuTour आपका सवाल और हाल के संदेश Cloudflare को भेज सकता है। निजी जानकारी साझा न करें।',
  'Pour générer une réponse, RuTour peut transmettre votre question et les derniers messages à Cloudflare. Évitez les données personnelles.',
  'RuTour yanıt oluşturmak için sorunuzu ve son iletileri Cloudflare’a gönderebilir. Kişisel bilgi girmeyin.')}</p>`;
}
function openConciergeEvents(filter='allEvents') {
 eventFilter=filter==='eventToday'?'eventToday':'allEvents';
 if(page==='home')render();
 else go('home');
 const heading=$('#eventFilters')?.closest('section')?.querySelector('h2');
 if(heading)heading.tabIndex=-1;
 heading?.scrollIntoView({block:'start'});
 heading?.focus({preventScroll:true});
}
let conciergeMessages = [], conciergeRoute = [], conciergeMode = 'center';
function openConcierge(question) { go('assistant'); if(question) answerConcierge(question); $('#assistantQuestion')?.focus(); }
function conciergePrompt() {
 return jt('Чем помочь?', 'How can I help?', '需要什么帮助？', 'كيف أساعدك؟', 'मैं आपकी क्या मदद करूँ?', 'Comment vous aider ?', 'Nasıl yardımcı olabilirim?');
}
const conciergeInterestsKey='rutour-concierge-interests';
const conciergeTopics=['walk','nature','museum','family','history'];
let conciergeInterests={};
try {
 const saved=JSON.parse(localStorage.getItem(conciergeInterestsKey)||'{}');
 conciergeTopics.forEach(topic=>{
  if(Number.isFinite(saved?.[topic]))conciergeInterests[topic]=Math.min(5,Math.max(-5,saved[topic]));
 });
} catch {
 // The assistant remains usable with browser storage disabled.
}
function saveConciergeInterests() {
 try { localStorage.setItem(conciergeInterestsKey,JSON.stringify(conciergeInterests)); } catch {}
}
function learnConciergeInterest(topic,weight) {
 if(!conciergeTopics.includes(topic))return;
 conciergeInterests[topic]=Math.min(5,Math.max(-5,(conciergeInterests[topic]||0)+weight));
 saveConciergeInterests();
}
function conciergePreferredTopics() {
 return Object.keys(conciergeInterests).filter(topic=>conciergeInterests[topic]!==0)
  .sort((a,b)=>conciergeInterests[b]-conciergeInterests[a])
  .map(topic=>conciergeInterests[topic]<0?'-'+topic:topic);
}
function conciergeQuickQuestion(id) {
 if(id==='metro')return jt('Покажи схему метро Москвы','Show the Moscow metro map','显示莫斯科地铁线路图',
  'اعرض خريطة مترو موسكو','मॉस्को मेट्रो का नक्शा दिखाएँ','Afficher le plan du métro de Moscou','Moskova metro haritasını göster');
 if(id==='metro-route')return jt('Построй маршрут на метро','Plan a metro route','规划地铁路线',
  'خطّط لمسار المترو','मेट्रो मार्ग बनाएँ','Calculer un itinéraire en métro','Metro rotası oluştur');
 return jt('Куда съездить в Подмосковье на день?','Where can I go on a day trip in the Moscow region?','莫斯科州有哪些适合一日游的地方？',
  'إلى أين أذهب ليوم واحد في مقاطعة موسكو؟','मॉस्को ओब्लास्ट में एक दिन के लिए कहाँ घूमने जाएँ?',
  'Que visiter en une journée dans l’oblast de Moscou ?', 'Moskova Oblastı’nda günübirlik nereleri gezebilirim?');
}
function conciergePage() {
 return `<div class="wrap journey-workspace"><div class="concierge-layout"><aside class="concierge-intro"><p class="kicker">RUTOUR ASSISTANT</p><h2>${t('concierge')}</h2><p>${conciergeIntro()}</p><div class="question-chips vertical"><button data-concierge-ask="today">${t('eventToday')}</button>${['prepare','centerWalk','boatTrip'].map(k=>`<button data-ask="${k}">${t(k)}</button>`).join('')}<button data-concierge-ask="region">${jt('Поездка в Подмосковье','Moscow region day trip','莫斯科州一日游','رحلة في مقاطعة موسكو','मॉस्को ओब्लास्ट की सैर','Excursion dans l’oblast de Moscou','Moskova Oblastı gezisi')}</button><button data-concierge-ask="metro">${jt('Схема метро','Metro map','地铁图','خريطة المترو','मेट्रो का नक्शा','Plan du métro','Metro haritası')}</button><button data-concierge-ask="metro-route">${jt('Маршрут на метро','Metro route','地铁路线','مسار المترو','मेट्रो मार्ग','Itinéraire en métro','Metro rotası')}</button></div><div class="dialoglinks"><button class="plain" id="resetConcierge">${t('routeReset')}</button><button class="plain" id="resetConciergeInterests" ${Object.keys(conciergeInterests).length?'':'hidden'}>${jt('Сбросить предпочтения','Clear preferences','清除偏好','مسح التفضيلات','पसंद रीसेट करें','Effacer les préférences','Tercihleri temizle')}</button></div></aside><section class="concierge-conversation"><div id="conciergeMessages" class="conversation" role="log" aria-live="polite" aria-relevant="additions">${conciergeConversation()}</div><form id="assistantForm" class="ask-form"><label class="sr-only" for="assistantQuestion">${conciergePrompt()}</label><input id="assistantQuestion" maxlength="600" placeholder="${conciergePrompt()}" required autocomplete="off"><button class="btn" type="submit" ${conciergeRequest?"disabled":""}>${jt('Отправить','Send','发送','إرسال','भेजें','Envoyer','Gönder')}</button></form>${conciergeModelNotice()}<datalist id="conciergeMetroStations"></datalist></section></div><section id="conciergeRoute">${conciergeRouteMarkup()}</section></div>`;
}
function conciergeConversation() {
 return conciergeMessages.length ? conciergeMessages.map(m=>`<div class="chat-message ${m.role}"><span class="tiny">${m.role==='user'?jt('Вы','You','您','أنت','आप','Vous','Siz'):'RUtour'}</span>${m.role==='user'?`<p>${esc(m.text)}</p>`:`${m.fallback?`<p class="note">${jt('ИИ сейчас недоступен. Ответ из каталога RuTour.','AI is currently unavailable. Answer from the RuTour catalogue.','AI 暂不可用。以下是 RuTour 目录中的信息。')}</p>`:''}${conciergeResponseMarkup(m)}`}</div>`).join('') : `<div class="chat-welcome"><span class="assistant-mark" aria-hidden="true">✦</span><h2>${conciergePrompt()}</h2><p>${jt('Составим прогулку, найдём событие или разберёмся с поездкой. Выберите пример или напишите свой запрос.','Plan a walk, find an event or prepare for your trip. Choose an example or type your request.','规划散步、查找活动或准备旅程。请选择示例，或输入您的需求。')}</p></div>`;
}
function conciergeIntent(text) {
 const q=text.toLowerCase();
 const section=['prepare','arrival'].find(key=>q===t(key).toLowerCase());
 if(section)return section;
 const match=(pattern)=>pattern.test(q);
 if(match(/теплоход|кораб|речн|boat|cruise|bateau|croisi|vapur|tekne|游船|船票|قارب|نهرية|नाव|नदी/))return 'boat';
 if(match(/как добраться|как доехать|как дойти|ближайш.{0,12}метро|как пройти|how (?:do i |to )?(?:get to|reach)|nearest (?:metro|subway)|comment (?:aller|se rendre)|nasıl gid|怎么去|如何到达|كيف أصل|कैसे पहुँच/))return 'directions';
 if(match(/событ|сегодня|афиш|мероприят|концерт|выстав|event|today|concert|exhibit|aujourd|etkinlik|bugün|活动|今天|展览|فعاليات|اليوم|आज|कार्यक्रम/))return 'events';
 if(match(/виз|граждан|въезд|документ|visa|citizen|entry|passeport|vize|签证|入境|تأشيرة|دخول|वीज़ा|प्रवेश/))return 'prepare';
 if(match(/аэропорт|сим|интернет|такси|airport|sim\b|wifi|taxi|aéroport|havaliman|机场|上网|مطار|إنترنت|हवाई|सिम/))return 'arrival';
 if(match(/отел|гостиниц|hotel|hôtel|otel|酒店|فندق|होटल/))return 'hotels';
 if(match(/гид|экскурс|guide|tour|rehber|导游|مرشد|جولة|गाइड/))return 'tours';
 if(match(/ресторан|еда|поесть|халяль|веган|food|restaurant|halal|vegan|yemek|餐|مطعم|حلال|खाना/))return 'restaurants';
 if(match(/убери|убрать|без |remove|without|enlève|sans |çıkar|olmadan|去掉|不要|احذف|بدون|हटाओ|बिना/))return 'remove';
 if(match(/добав|add |ajout|ekle|添加|أضف|जोड़/))return 'add';
 if(match(/короч|меньше|short|shorter|court|kısa|缩短|أقصر|छोटी/))return 'short';
 if(match(/поменяй|замени|change|replace|remplac|değiştir|更换|غيّر|बदल/))return 'replace';
 if(match(/зим|winter|hiver|kış|冬|شتاء|सर्द/))return 'winter';
 if(match(/музе|искусств|museum|art\b|musée|müze|博物馆|متحف|संग्रहालय/))return 'museum';
 if(match(/парк|набереж|зелён|зелен|park|river|jardin|bahçe|公园|حديقة|पार्क/))return 'parks';
 if(match(/маршрут|день|вперв|центр|пеш|walk|route|day|first|centre|center|balade|jour|yürüyüş|merkez|路线|一日|步行|初到|مسار|يوم|مشياً|दिन|सैर/))return 'center';
 return 'unknown';
}
function cataloguePlace(id) { return places.concat(stops).find(p=>p.id===id); }
function matchingConciergePlace(text) {
 const q=norm(text.replace(/зарядья/gi, "Зарядье"));
 return [...places,...stops].filter(p=>Array.isArray(p.name)&&p.name.some(n=>typeof n==='string'&&n.length>3&&(q.includes(norm(n))||norm(n).includes(q)&&q.length>=4))).sort((a,b)=>shortPlaceName(a).length-shortPlaceName(b).length)[0];
}
let conciergeRequest = null;
let conciergeSupplement = null;
let conciergeLastContact = Date.now();

function warmConcierge() {
 if(!conciergeWorkersAI||page!=='assistant'||document.hidden||conciergeRequest||
    Date.now()-conciergeLastContact<14*60*1000)return;
 conciergeLastContact=Date.now();
 void fetch('/healthz',{method:'HEAD',cache:'no-store'}).catch(()=>{});
}

document.addEventListener('visibilitychange',warmConcierge);

async function requestConcierge(options, pending) {
 const acceptStream=conciergeWorkersAI&&typeof TextDecoder==='function'&&'body' in Response.prototype;
 const request={...options,headers:{...options.headers,
  Accept:acceptStream?'application/x-ndjson, application/json':'application/json'}};
 const first=await fetch('/api/concierge',request);
 const type=first.headers.get('content-type')||'';
 const starting=!type.includes('application/json')&&
  (type.includes('text/html')||[502,503,504].includes(first.status));
 if(!starting)return first;
 await first.body?.cancel().catch(()=>{});
 pending.waitingForServer=true;
 refreshConcierge();
 const wakeDeadline=Date.now()+80_000;
 while(Date.now()<wakeDeadline&&!options.signal?.aborted){
  const ready=await fetch('/healthz',{method:'HEAD',cache:'no-store',signal:options.signal}).catch(()=>null);
  if(ready?.ok&&ready.headers.get('content-type')?.includes('application/json')){
   pending.waitingForServer=false;
   refreshConcierge();
   return fetch('/api/concierge',request);
  }
  if(!options.signal?.aborted)await new Promise(resolve=>setTimeout(resolve,3000));
 }
 throw new Error('RuTour server unavailable');
}

async function readConciergeReply(response, pending) {
 if(!response.ok)throw new Error('Assistant unavailable');
 if(!response.headers.get('content-type')?.includes('application/x-ndjson'))return response.json();
 const reader=response.body.getReader();
 const decoder=new TextDecoder();
 let buffer='';
 try {
  for(;;){
   const {value,done}=await reader.read();
   buffer+=done?decoder.decode()+'\n':decoder.decode(value,{stream:true});
   if(buffer.length>64000)throw new Error('Assistant reply exceeded frame limit');
   const lines=buffer.split('\n');
   buffer=lines.pop();
   for(const line of lines){
    if(!line.trim())continue;
    const frame=JSON.parse(line);
    if(frame.result)return frame.result;
    if(typeof frame.delta!=='string')continue;
    pending.partial=(pending.partial||'')+frame.delta;
    if(page!=='assistant'||pending.paintScheduled)continue;
    pending.paintScheduled=true;
    requestAnimationFrame(()=>{
     pending.paintScheduled=false;
     if(page!=='assistant'||conciergeMessages.at(-1)!==pending)return;
     const preview=$('#conciergeMessages [data-concierge-preview]');
     if(!preview)refreshConcierge();
     else {
      preview.textContent=pending.partial;
      const log=$('#conciergeMessages');
      log.scrollTop=log.scrollHeight;
     }
    });
   }
   if(done)break;
  }
 } catch(error) {
  if(!pending.partial?.trim())throw error;
 } finally {
  await reader.cancel().catch(()=>{});
 }
 if(!pending.partial?.trim())throw new Error('Assistant reply interrupted');
 return {answer:pending.partial.trim(),pageIds:[],placeIds:[],eventIds:[],incomplete:true};
}

function stopConciergeSupplement() {
 if(!conciergeSupplement)return;
 conciergeSupplement.message.aiPending=false;
 conciergeSupplement.controller.abort();
 conciergeSupplement=null;
}

async function addConciergeSupplement(message, options) {
 const job={controller:new AbortController(), message};
 conciergeSupplement=job;
 const timer=setTimeout(()=>job.controller.abort(),27000);
 try {
  const reply=await fetch('/api/concierge/explain',{...options,signal:job.controller.signal});
  if(reply.ok){
   const extra=await reply.json();
   if(conciergeSupplement===job&&typeof extra.answer==='string'&&extra.answer.trim()!==message.text.trim()){
    message.aiText=extra.answer;
   }
  }
 } catch {
  // The main answer is already visible.
 } finally {
  clearTimeout(timer);
  if(conciergeSupplement===job){
   conciergeSupplement=null;
   message.aiPending=false;
   refreshConcierge();
  }
 }
}

async function answerConcierge(question) {
 question=String(question||'').trim().slice(0,600);
 if(!question || conciergeRequest)return;
 if(!['http:', 'https:'].includes(location.protocol))return answerFromCatalogue(question,{fallback:true});
 stopConciergeSupplement();
 const controller=new AbortController();
 conciergeRequest=controller;
 const history=conciergeMessages.slice(-6).filter(message=>message.text).map(message=>({
  role:message.role,text:(message.aiText||message.text).slice(0,800),
  eventIds:message.eventIds,placeIds:message.placeIds,context:message.context,
 }));
 const pending={role:'assistant',kind:'pending'};
 conciergeMessages.push({role:'user',text:question},pending);
 conciergeLastContact=Date.now();
 refreshConcierge();
 const timer=setTimeout(()=>controller.abort(),100000);
 const slowTimer=setTimeout(()=>{
  if(conciergeRequest!==controller||pending.partial)return;
  pending.slow=true;
  refreshConcierge();
 },6000);
 const options={
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({question,language:lang,history,routeIds:conciergeRoute,interests:conciergePreferredTopics(),
   region:{mode:regionMode,city:regionCity}}),signal:controller.signal,
 };
 try {
   const result=await requestConcierge(options,pending);
   const data=await readConciergeReply(result,pending);
   if(conciergeRequest!==controller)return;
   conciergeLastContact=Date.now();
   if(typeof data.answer!=='string'||!Array.isArray(data.placeIds))throw new Error('Invalid answer');
   if(data.modelUnavailable)data.answer=jt('Сейчас ИИ недоступен. Попробуйте ещё раз позже. Афиша и справочник RuTour доступны.',
    'AI is temporarily unavailable. Try again later. RuTour listings and the directory are available.',
    'AI 暂时不可用，请稍后再试。RuTour 的活动和指南仍可使用。',
    'المساعد الذكي غير متاح مؤقتًا. حاول لاحقًا. لا يزال دليل RuTour وقائمة الفعاليات متاحين.',
    'एआई अभी उपलब्ध नहीं है। बाद में दोबारा कोशिश करें। RuTour की कार्यक्रम सूची और निर्देशिका उपलब्ध हैं।',
    'L’IA est temporairement indisponible. Réessayez plus tard. L’agenda et le guide RuTour restent accessibles.',
    'Yapay zekâ geçici olarak kullanılamıyor. Daha sonra tekrar deneyin. RuTour etkinlik takvimi ve rehberi kullanılabilir.');
   const places=data.placeIds.map(cataloguePlace).filter(Boolean);
   const intent=data.fallback?conciergeIntent(question):'';
   if(data.fallback&&(['directions','add','remove','short','replace'].includes(intent)||
      (!data.mayExplain&&['boat','winter','center','museum','parks'].includes(intent)))){
    conciergeMessages.splice(-2);
    return answerFromCatalogue(question);
   }
   const placeIds=places.map(place=>place.id);
   const pageIds=(Array.isArray(data.pageIds)?data.pageIds:[]).filter(id=>Object.prototype.hasOwnProperty.call(conciergePageLabels,id));
   const eventIds=(Array.isArray(data.eventIds)?data.eventIds:[]).filter(id=>NEWS.some(event=>event.id===id&&event.verified));
   if(data.itinerary&&placeIds.length>=2)conciergeRoute=placeIds;
   const message={role:'assistant',kind:'generated',text:data.answer,placeIds,pageIds,eventIds,
    links:Array.isArray(data.links)?data.links:[],groups:Array.isArray(data.groups)?data.groups:[],
    attachment:data.attachment,context:data.context,interest:data.interest,
    metroPlanner:data.metroPlanner,metroRoute:data.metroRoute,incomplete:data.incomplete,eventFilter:data.eventFilter,
   };
   learnConciergeInterest(message.interest,1);
   const clear=$('#resetConciergeInterests');
   if(clear)clear.hidden=!Object.keys(conciergeInterests).length;
   conciergeMessages[conciergeMessages.length-1]=message;
   conciergeMessages=conciergeMessages.slice(-20);
   if(data.mayExplain)message.aiPending=true;
   refreshConcierge();
   if(data.mayExplain)void addConciergeSupplement(message,options);
 } catch {
   if(conciergeRequest!==controller)return;
   conciergeMessages.splice(-2);
   answerFromCatalogue(question,{fallback:true});
 } finally {
   clearTimeout(timer);
   clearTimeout(slowTimer);
   if(conciergeRequest===controller){
     conciergeRequest=null;
     updateConciergeForm();
   }
 }
}

function answerFromCatalogue(question, {fallback=false} = {}) {
 question=String(question||'').trim().slice(0,600);if(!question)return;
 const intent=conciergeIntent(question), target=matchingConciergePlace(question);
 conciergeMessages.push({role:'user',text:question});
 let response={role:'assistant',kind:intent,fallback};
 if(intent==='directions'&&target) response.placeId=target.id;
 if(intent==='events') {response.filter=/выстав|exhibit|展览|exposition|معرض|प्रदर्श/.test(question.toLowerCase())?'exhibition':/концерт|concert|音乐会|حفلة|संगीत/.test(question.toLowerCase())?'concert':/скоро|upcoming|soon|bientôt|yakında|即将/.test(question.toLowerCase())?'eventUpcoming':'eventToday';}

 if(['center','winter','museum','parks'].includes(intent)){
  conciergeMode=intent;
  const named=stops.filter(p=>Array.isArray(p.name)&&p.name.some(n=>typeof n==='string'&&n.length>4&&norm(question).includes(norm(n)))).filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).sort((a,b)=>question.indexOf(loc(a.name))-question.indexOf(loc(b.name)));
  conciergeRoute=({center:['alex','red','zaryadye'],winter:['gate','vdnh','cosmos'],museum:['cosmos','gate','vdnh'],parks:['muzeon','gorky','neskuchny']})[intent].filter(id=>inRegion(cataloguePlace(id)));
  if(named.length>=2)conciergeRoute=named.filter(inRegion).slice(0,10).map(p=>p.id);
  response.kind=conciergeRoute.length?'route':'region';
 }else if(intent==='short'){
  if(conciergeRoute.length>2){conciergeRoute=conciergeRoute.slice(0,2);response.kind='updated';}else response.kind='minimum';
 }else if(intent==='add'){
  if(target&&!conciergeRoute.includes(target.id)&&inRegion(target)&&conciergeRoute.length<10){conciergeRoute.push(target.id);response.kind='updated';}else response.kind='choose';
 }else if(intent==='remove'){
  if(target&&conciergeRoute.includes(target.id)){conciergeRoute=conciergeRoute.filter(id=>id!==target.id);response.kind='updated';}else response.kind='choose';
 }else if(intent==='replace'){
  const ids=(conciergeMode==='center'?['muzeon','gorky','neskuchny']:['alex','red','zaryadye']).filter(id=>inRegion(cataloguePlace(id)));conciergeMode=conciergeMode==='center'?'parks':'center';conciergeRoute=ids;response.kind=ids.length?'updated':'region';
 }else if(intent==='unknown'&&target){response.kind='place';response.placeId=target.id;}
 conciergeMessages.push(response);conciergeMessages=conciergeMessages.slice(-20);
 refreshConcierge();
}
function conciergeEventLinks(events) {
 return `<div class="assistant-event-links">${events.map(event=>`<button data-event-page="${event.id}">${esc(loc(event.title))}<small>${esc(eventPeriod(event))}</small></button>`).join('')}</div><p class="note">${t('eventScheduleNote')}</p>`;
}
function conciergeContactsMarkup(groups) {
 return groups.map(group=>`<section class="embassy-card"><h4>${esc(group.title)}</h4><dl>
  ${group.rows.map(row=>{
   const links=Array.isArray(row.links)?row.links.filter(link=>/^(tel:|mailto:)/u.test(link.url)):[];
   const value=links.length?links.map(link=>`<a href="${esc(safeHref(link.url))}">${esc(link.text)}</a>`).join('<br>'):esc(row.value);
   return `<div class="contactrow"><dt>${esc(translateLabel(row.label))}</dt><dd style="margin:0;overflow-wrap:anywhere">${value}</dd></div>`;
  }).join('')}
 </dl></section>`).join('');
}
function conciergeMetroMarkup() {
 const src='/metro-moscow.svg?v=20260905';
 return `<figure style="margin:0 0 1rem">
  <a href="${src}" target="_blank" rel="noopener noreferrer"><img src="${src}" width="1320" height="1900" loading="lazy"
    alt="${jt('Схема линий метро Москвы, МЦК и МЦД','Moscow Metro, Central Circle and Central Diameters map','莫斯科地铁线路图',
     'خريطة مترو موسكو','मॉस्को मेट्रो का नक्शा','Plan du métro de Moscou','Moskova metro haritası')}"
    style="display:block;width:min(100%,36rem);height:auto;background:white;border-radius:.5rem"></a>
  <figcaption class="note">${ext('https://commons.wikimedia.org/wiki/File:Moscow_metro_map_sb.svg','Sameboat, IKhitron')} ·
    ${ext('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}</figcaption></figure>`;
}
function conciergeMetroPlanner(planner) {
 return `<form class="metro-journey-form" aria-label="${jt('Маршрут между станциями','Route between stations','站间路线',
  'مسار بين محطتين','स्टेशनों के बीच मार्ग','Itinéraire entre deux stations','İstasyonlar arası rota')}"
  style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:.75rem;align-items:end;margin-bottom:1rem">
  <label>${jt('Откуда','From','出发站','محطة الانطلاق','प्रस्थान स्टेशन','Départ','Başlangıç')}<input name="metroFrom" list="conciergeMetroStations" value="${esc(planner.from||'')}"
   placeholder="${jt('Например, Сокол','For example, Sokol','例如隼鸟','مثل سوكول','उदाहरण: सोकोल','Par exemple, Sokol','Örneğin Sokol')}" maxlength="100" required style="width:100%"></label>
  <label>${jt('Куда','To','到达站','محطة الوصول','गंतव्य स्टेशन','Arrivée','Varış')}<input name="metroTo" list="conciergeMetroStations" value="${esc(planner.to||'')}"
   placeholder="${jt('Например, Курская','For example, Kurskaya','例如库尔斯克','مثل كورسكايا','उदाहरण: कुर्स्काया','Par exemple, Kourskaïa','Örneğin Kurskaya')}" maxlength="100" required style="width:100%"></label>
  <button type="submit" class="btn">${jt('Построить маршрут','Plan route','规划路线','احسب المسار','मार्ग बनाएँ','Calculer l’itinéraire','Rota oluştur')}</button>
 </form>`;
}

function metroPlural(count, singular, few, many) {
 const last=count%10, lastTwo=count%100;
 return last===1&&lastTwo!==11?singular:last>=2&&last<=4&&!(lastTwo>=12&&lastTwo<=14)?few:many;
}
function metroNumber(count, kind) {
 const number=new Intl.NumberFormat(lang).format(count);
 return kind==='stops'?jt(
  `${number} ${metroPlural(count,'остановка','остановки','остановок')}`,`${number} ${count===1?'stop':'stops'}`,`${number} 站`,
  `المحطات: ${number}`,`${number} स्टेशन`,`${number} ${count===1?'arrêt':'arrêts'}`,`${number} durak`):
  jt(`${number} ${metroPlural(count,'пересадка','пересадки','пересадок')}`,`${number} ${count===1?'transfer':'transfers'}`,`换乘 ${number} 次`,
  `التبديلات: ${number}`,`${number} बार लाइन बदलें`,`${number} ${count===1?'correspondance':'correspondances'}`,`${number} aktarma`);
}
function metroMinutes(minutes) {
 const number=new Intl.NumberFormat(lang).format(minutes);
 return jt(`${number} мин`,`${number} min`,`${number} 分钟`,`${number} د`,`${number} मिनट`,`${number} min`,`${number} dk`);
}
function metroRouteMap(route) {
 const {map}=route;
 const label=`${jt('Карта маршрута','Route map','路线图','خريطة المسار','मार्ग का नक्शा','Carte de l’itinéraire','Rota haritası')} ${route.from} → ${route.to}`;
 const center=([x,y])=>`cx="${esc(x)}" cy="${esc(y)}"`;
 return `<figure style="margin:0 0 1rem">
  <svg viewBox="0 0 ${Number(map.width)} ${Number(map.height)}" role="img" aria-label="${esc(label)}"
    style="display:block;width:100%;height:auto;background:#f6fafc;border:1px solid #c5d5e0;border-radius:.75rem"
    fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${esc(map.background)}" stroke="#c7d4dd" stroke-width="2"></path>
    ${map.route.map(segment=>`<path d="${esc(segment.path)}" stroke="white" stroke-width="10"></path>`).join('')}
    ${map.route.map(segment=>`<path d="${esc(segment.path)}" stroke="${esc(segment.color)}" stroke-width="${segment.transfer?4:6}"
      ${segment.transfer?'stroke-dasharray="4 5"':''}></path>`).join('')}
    ${map.stops.map(point=>`<circle ${center(point)} r="3" fill="white" stroke="#343e4c" stroke-width="1.25"></circle>`).join('')}
    ${map.markers.map(marker=>`<path d="M${marker.point.map(esc).join(' ')}L${marker.labelPoint.map(esc).join(' ')}"
      stroke="#243754" stroke-width="1.5"></path><circle ${center(marker.labelPoint)} r="11" fill="#152e48" stroke="white" stroke-width="2"></circle>
      <text x="${esc(marker.labelPoint[0])}" y="${esc(marker.labelPoint[1])}" dy=".35em" fill="white"
        style="font:700 12px system-ui" text-anchor="middle">${esc(marker.label)}</text>`).join('')}
  </svg>
  <figcaption class="note">A — ${esc(route.from)} · B — ${esc(route.to)} · ${jt('Цифры отмечают пересадки.','Numbers mark transfers.','数字标记换乘。',
   'الأرقام تشير إلى نقاط التبديل.','अंक लाइन बदलने के स्थान बताते हैं।','Les chiffres signalent les correspondances.','Sayılar aktarmaları gösterir.')}</figcaption>
 </figure>`;
}
function metroRouteHeadline(route) {
 const counts=metroNumber(route.stops,'stops');
 const transfers=metroNumber(route.transfers,'transfers');
 return `${route.time?`<strong>${jt('Примерно','About','约','نحو','लगभग','Environ','Yaklaşık')} ${metroMinutes(route.time.totalMinutes)}</strong> · `:''}${counts} · ${transfers}`;
}
function conciergeMetroRouteMarkup(route) {
 const time=route.time;
 const breakdown=time?[
  time.trainMinutes?`${jt('В поездах','On trains','乘车','في القطار','ट्रेन में','En train','Trende')} ${metroMinutes(time.trainMinutes)}`:'',
  time.transferMinutes?`${jt('Пересадки','Transfers','换乘','التبديل','लाइन बदलने में','Correspondances','Aktarmalar')} ${metroMinutes(time.transferMinutes)}`:'',
  time.firstWaitMinutes?`${jt('Ожидание первого поезда','Initial wait','首班车等待','انتظار أول قطار','पहली ट्रेन का इंतज़ार','Attente du premier train','İlk treni bekleme')} ${metroMinutes(time.firstWaitMinutes)}`:'',
 ].filter(Boolean).join(' · '):'';
 let transfer=0;
 const lineBadge=line=>`<strong style="display:inline-block;background:${esc(line.color)};color:white;border-radius:.3rem;
   padding:.05rem .4rem;min-width:1.55em;text-align:center">${esc(line.id)}</strong> ${esc(jt(line.name,'Line','线路','الخط','लाइन','Ligne','Hat'))}`;
 return `${breakdown?`<p class="note">${breakdown}</p>`:''}${metroRouteMap(route)}
  <ol style="padding-left:1.45rem">${route.steps.map(step=>{
   if(step.kind==='transfer'){
    transfer++;
    const change=step.mode==='branch'
     ? jt(`На станции «${step.from}» пересядьте на поезд другого направления.`,`At ${step.from}, change to the other branch service.`,
       `在 ${step.from} 站换乘另一支线。`,`في محطة ${step.from} بدّل إلى قطار الفرع الآخر.`,
       `${step.from} पर दूसरी शाखा की ट्रेन लें।`,`À ${step.from}, prenez un train de l’autre branche.`,`${step.from} istasyonunda diğer kolun trenine geçin.`)
     : jt(`Со станции «${step.from}» (линия ${step.fromLine}) перейдите на «${step.to}».`,
       `Walk from ${step.from} (line ${step.fromLine}) to ${step.to}.`,
       `从 ${step.from}（${step.fromLine} 号线）步行至 ${step.to}。`,`امشِ من ${step.from} (الخط ${step.fromLine}) إلى ${step.to}.`,
       `${step.from} (लाइन ${step.fromLine}) से ${step.to} तक पैदल जाएँ।`,
       `Allez à pied de ${step.from} (ligne ${step.fromLine}) à ${step.to}.`,`${step.from} (hat ${step.fromLine}) istasyonundan ${step.to} istasyonuna yürüyün.`);
    const timing=Number.isFinite(step.minutes)?` · ≈ ${metroMinutes(step.minutes)}`:'';
    const wait=step.waitMinutes?`<p class="note">${jt('Переход','Walk','步行','المشي','पैदल','À pied','Yürüyüş')} ${metroMinutes(step.walkMinutes)} ·
     ${jt('Ожидание поезда','Train wait','候车','انتظار القطار','ट्रेन का इंतज़ार','Attente du train','Tren bekleme')} ${metroMinutes(step.waitMinutes)}</p>`:'';
    return `<li style="margin-bottom:.75rem"><strong>${jt('Пересадка','Transfer','换乘','تبديل','लाइन बदलें','Correspondance','Aktarma')} ${transfer}${timing}</strong><br>
      ${esc(change)}<br>${lineBadge(step.line)}${wait}</li>`;
   }
   const stations=step.names.length-1;
   const details=stations>1?`<details><summary>${jt('Станции по пути','Stations along the way','沿途车站','المحطات على المسار','रास्ते के स्टेशन','Stations traversées','Güzergâhtaki istasyonlar')}</summary>
    <p>${esc(step.names.join(' → '))}</p></details>`:'';
   return `<li style="margin-bottom:.75rem">${lineBadge(step.line)}<br>
     ${esc(step.from)} → ${esc(step.to)} · ${metroNumber(stations,'stops')}${Number.isFinite(step.minutes)?` · ≈ ${metroMinutes(step.minutes)}`:''}.
     ${stations>1?esc(jt(`Следующая станция после посадки — «${step.names[1]}».`,`The next stop is ${step.names[1]}.`,`下一站：${step.names[1]}。`,
      `المحطة التالية: ${step.names[1]}.`,`अगला स्टेशन: ${step.names[1]}।`,`Prochain arrêt : ${step.names[1]}.`,`Sonraki durak: ${step.names[1]}.`)):''}
     ${details}</li>`;
  }).join('')}</ol>`;
}
function conciergeMetroVariantsMarkup(route) {
 const titles={
  fastest:jt('Самый быстрый','Fastest','用时最短','الأسرع','सबसे तेज़','Le plus rapide','En hızlı'),
  'fewest-transfers':jt('Минимум пересадок','Fewest transfers','换乘最少','أقل تبديل','सबसे कम बार लाइन बदलें','Le moins de correspondances','En az aktarma'),
  both:jt('Самый быстрый с минимумом пересадок','Fastest with the fewest transfers','用时和换乘均最少',
   'الأسرع بأقل عدد من التبديلات','सबसे तेज़ और कम से कम बार लाइन बदलें','Le plus rapide avec le moins de correspondances','En hızlı ve en az aktarmalı'),
  direct:jt('Без пересадок','Direct route','无需换乘','مسار مباشر','सीधा मार्ग','Itinéraire direct','Aktarmasız rota'),
 };
 const alternatives=Array.isArray(route.alternatives)?route.alternatives:[];
 const options=alternatives.length?[route,...alternatives].map(option=>
  `<details style="border:1px solid #c5d5e0;border-radius:.65rem;margin-bottom:.75rem">
   <summary style="cursor:pointer;padding:.75rem"><strong>${titles[option.goal]}</strong> · ${metroRouteHeadline(option)}</summary>
   <div style="padding:0 .75rem .75rem">${conciergeMetroRouteMarkup(option)}</div>
  </details>`).join(''):
  `${titles[route.goal]?`<p><strong>${titles[route.goal]}</strong></p>`:''}
   <p>${metroRouteHeadline(route)}</p>${conciergeMetroRouteMarkup(route)}`;
 return `${options}
  ${route.time?`<p class="note">${jt('Время от платформы до платформы. Оценка зависит от интервалов поездов и темпа ходьбы.',
   'Platform-to-platform estimate. Train frequency and walking pace affect the time.','时间按站台到站台估算，取决于发车间隔和步行速度。',
   'تقدير للوقت من الرصيف إلى الرصيف. يتغيّر بحسب فواصل القطارات وسرعة المشي.',
   'समय प्लेटफ़ॉर्म से प्लेटफ़ॉर्म तक का अनुमान है। यह ट्रेनों के अंतराल और चलने की रफ़्तार पर निर्भर करता है।',
   'Estimation de quai à quai. Elle dépend de la fréquence des trains et de la vitesse de marche.',
   'Perondan perona tahmini süre. Sefer aralığına ve yürüyüş hızına bağlıdır.')}</p>`:''}
  <p class="note">${jt('Актуальные изменения движения проверяйте на портале «Московский транспорт».',
   'Check Moscow Transport for temporary service changes.','临时运行调整请查询莫斯科交通门户。',
   'راجع بوابة النقل في موسكو للتحقّق من التغييرات المؤقتة.',
   'सेवा में अस्थायी बदलाव के लिए मॉस्को ट्रांसपोर्ट पोर्टल देखें।',
   'Consultez le portail des transports de Moscou pour les changements temporaires.',
   'Geçici değişiklikler için Moskova Ulaşım portalını kontrol edin.')}
   ${ext('https://ru.wikipedia.org/wiki/Список_станций_Московского_метрополитена?oldid=156057508',jt('Данные о станциях','Station data','车站数据','بيانات المحطات','स्टेशन डेटा','Données des stations','İstasyon verileri'))} ·
   ${ext('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}</p>`;
}

const metroStationsByLanguage=new Map();
function bindConciergeMetroPlanner() {
 const forms=document.querySelectorAll('.metro-journey-form');
 if(!forms.length)return;
 const language=lang;
 if(!metroStationsByLanguage.has(language)){
  const stations=fetch('/api/metro/stations?language='+encodeURIComponent(language)).then(response=>{
   if(!response.ok)throw new Error('Station list unavailable');
   return response.json();
  }).catch(()=>{metroStationsByLanguage.delete(language);return [];});
  metroStationsByLanguage.set(language,stations);
 }
 metroStationsByLanguage.get(language).then(names=>{
  const list=$('#conciergeMetroStations');
  if(lang===language&&list&&Array.isArray(names))list.innerHTML=names.map(name=>`<option value="${esc(name)}"></option>`).join('');
 });
 forms.forEach(form=>form.onsubmit=event=>{
  event.preventDefault();
  const from=form.elements.metroFrom.value.trim();
  const to=form.elements.metroTo.value.trim();
  if(from&&to)answerConcierge(jt('Маршрут на метро','Metro route','地铁路线','مسار المترو','मेट्रो मार्ग','Itinéraire en métro','Metro rotası')+
   `: «${from}» → «${to}»`);
 });
}
function conciergeFeedbackMarkup(message) {
 if(!conciergeTopics.includes(message.interest))return '';
 const index=conciergeMessages.indexOf(message);
 return `<div class="dialoglinks">
  <button class="plain" type="button" data-concierge-feedback="${index}" data-choice="1" aria-pressed="${message.vote===1}">
    ${jt('Полезно','Helpful','有帮助','مفيد','उपयोगी','Utile','Yararlı')}</button>
  <button class="plain" type="button" data-concierge-feedback="${index}" data-choice="-1" aria-pressed="${message.vote===-1}">
    ${jt('Не помогло','Not helpful','没有帮助','غير مفيد','मदद नहीं मिली','Pas utile','Yararlı değil')}</button></div>`;
}
function conciergeResponseMarkup(m) {
 const pageAction=k=>`<button class="btn secondary" data-page="${k}" ${k==='events'&&m.eventFilter==='eventToday'?'data-concierge-filter="eventToday"':''}>${t(conciergePageLabels[k]??k)}</button>`;
 if(m.kind==='pending'){
  if(m.partial)return `<p data-concierge-preview aria-live="off" style="white-space:pre-line">${esc(m.partial)}</p>`;
  const status=m.waitingForServer?
   jt('Сервер запускается. Вопрос отправится автоматически.','The server is starting. Your question will be sent automatically.','服务器正在启动，你的问题将自动发送。',
    'يبدأ الخادم العمل. سيُرسَل سؤالك تلقائيًا.','सर्वर शुरू हो रहा है। आपका सवाल अपने आप भेज दिया जाएगा।',
    'Le serveur démarre. Votre question sera envoyée automatiquement.','Sunucu başlatılıyor. Sorunuz otomatik olarak gönderilecek.'):
   m.slow?jt('Ответ занимает больше времени…','This is taking a little longer…','回复需要一点时间…',
    'يستغرق الردّ وقتًا أطول قليلًا…','उत्तर में थोड़ा और समय लग रहा है…','La réponse prend un peu plus de temps…','Yanıt biraz daha uzun sürüyor…'):
    jt('Готовлю ответ…','Preparing an answer…','正在准备回复…','جارٍ إعداد الردّ…','उत्तर तैयार हो रहा है…','Préparation de la réponse…','Yanıt hazırlanıyor…');
  return `<p role="status">${status}</p>`;
 }
 if(m.kind==='generated'){
  const events=m.eventIds.map(id=>NEWS.find(event=>event.id===id)).filter(Boolean);
  return `<p style="white-space:pre-line">${esc(m.text)}</p>
    ${m.incomplete?`<p class="note">${jt('Ответ прервался. Можно отправить вопрос ещё раз.',
     'The reply was interrupted. You can send the question again.','回复已中断，可以重新发送问题。',
     'انقطع الردّ. يمكنك إعادة إرسال السؤال.','उत्तर बीच में रुक गया। आप सवाल फिर से भेज सकते हैं।',
     'La réponse a été interrompue. Vous pouvez renvoyer votre question.','Yanıt kesildi. Sorunuzu yeniden gönderebilirsiniz.')}</p>`:''}
    ${m.aiText?`<p><strong>${jt('Совет помощника','Assistant’s suggestion','助手建议','اقتراح المساعد','सहायक का सुझाव','Suggestion de l’assistant','Asistanın önerisi')}</strong><br>${esc(m.aiText)}</p>`:''}
    ${m.aiPending?`<p class="note" role="status">${jt('ИИ дополняет ответ…','AI is adding to the answer…','AI 正在补充回答…','يستكمل الذكاء الاصطناعي الردّ…',
     'एआई उत्तर में और जानकारी जोड़ रहा है…','L’IA complète la réponse…','Yapay zekâ yanıtı tamamlıyor…')}</p>`:''}
    ${conciergeContactsMarkup(m.groups)}
    ${m.attachment==='metro'?conciergeMetroMarkup():''}
    ${m.metroPlanner?conciergeMetroPlanner(m.metroPlanner):''}
    ${m.metroRoute?conciergeMetroVariantsMarkup(m.metroRoute):''}
    ${events.length?conciergeEventLinks(events):''}
    <div class="dialoglinks">${m.pageIds.map(pageAction).join('')}${m.links.filter(link=>safeHref(link.url)!=='#'&&/^https:\/\//u.test(link.url)).map(link=>ext(link.url,link.label,'btn secondary')).join('')}${m.placeIds.map(id=>`<button class="btn secondary" data-place="${esc(id)}">${esc(shortPlaceName(cataloguePlace(id)))}</button>`).join('')}</div>
    ${conciergeFeedbackMarkup(m)}`;
 }
 const messages={route:jt('Предлагаю такую прогулку. Посмотрите места ниже, уберите лишнее или напишите «сделай короче», «добавь Зарядье», «поменяй маршрут».','Here is a suggested walk. Explore the stops below, remove any, or type “make it shorter”, “add Zaryadye”, or “change route”.','建议以下路线。您可以查看景点、删除站点，或输入“缩短路线”“添加扎里亚季耶公园”“更换路线”。'),updated:jt('Обновил вашу прогулку. Порядок мест можно поменять кнопками ниже.','Your walk is updated. Reorder the stops using the controls below.','路线已更新，可使用下方按钮调整顺序。'),minimum:jt('В прогулке уже два места или меньше. Уберите точку кнопкой или добавьте другое место.','There are already two stops or fewer. Remove a stop below or add another place.','路线已经不超过两个站点。可在下方删除或添加其他景点。'),choose:jt('Укажите название места из каталога или выберите его ниже.','Name a catalogue place, or choose one below.','请输入目录中的景点名称，或在下方选择。'),region:jt('Для выбранной территории в этой подборке нет мест. Измените территорию в верхнем меню или откройте каталог маршрутов.','No stops from this selection match your chosen area. Change the area above or open the route catalogue.','此推荐在所选地区没有站点，请更改地区或打开路线目录。'),unknown:jt('Могу подобрать прогулку, события, гостиницы, рестораны или информацию о въезде. Попробуйте один из примеров либо назовите место.','I can help with walks, events, hotels, restaurants and entry information. Try an example or name a place.','可推荐路线、活动、酒店、餐厅及入境信息。请选择示例或输入景点名称。')};
 if(['route','updated','minimum','region','choose','unknown'].includes(m.kind))return `<p>${esc(messages[m.kind])}</p>${['choose','region'].includes(m.kind)?pageAction('routes'):''}`;
 if(m.kind==='events'){
  const events=verifiedEvents(m.filter||'eventToday');
  return `<p>${t('eventsTitle')} · ${esc(moscowDay())}</p>${events.length?conciergeEventLinks(events.slice(0,4)):`<p>${t('noEventsNow')}</p>`}
    <div class="dialoglinks">${pageAction('events')}${ext('https://russpass.ru/events','RUSSPASS','btn secondary')}</div>`;
 }
 if(m.kind==='directions'){
  const place=m.placeId ? cataloguePlace(m.placeId) : null;
  if(!place)return `<p>${jt('Напишите название места в Москве, например «Как добраться до Зарядья?». Для поездки из аэропорта откройте памятку.','Tell me the name of a place in Moscow, for example “How do I get to Zaryadye?”. For an airport transfer, open the arrival guide.','请告诉我莫斯科的地点名称，例如“怎么去扎里亚季耶公园？”。从机场出发可查看抵达指南。')}</p>${pageAction('arrival')}`;
  const name=shortPlaceName(place);
  const mapUrl='https://yandex.com/maps/?mode=routes&rtext='+encodeURIComponent('~'+place.lat+','+(place.lon ?? place.lng));
  return `<p>${esc(name)}</p><p>${jt('Укажите свою точку отправления в Яндекс Картах.','Enter your starting point in Yandex Maps.','请在 Yandex 地图中输入出发地点。')}</p><div class="dialoglinks">${ext(mapUrl,t('directions'),'btn')}<button class="btn secondary" data-place="${place.id}">${t('guideMore')}</button></div>`;
 }
 if(m.kind==='boat')return `<p>${jt('Выберите прогулку у оператора. Проверьте причал, дату, язык сопровождения, питание и условия возврата. Зимняя навигация доступна не для всех судов.','Choose a cruise with the operator. Check the pier, date, commentary language, meals and refund terms. Not all boats operate in winter.','请在运营方选择航班，核实码头、日期、解说语言、餐饮及退票规则，并非所有游船冬季运营。')}</p><div class="dialoglinks">${ext('https://flotilla-radisson.ru/',jt('Флотилия «Рэдиссон Ройал»','Radisson Royal Flotilla','Radisson Royal 游船'),'btn')}${pageAction('tours')}</div>`;
 if(m.kind==='place'){const p=cataloguePlace(m.placeId);return `<p>${esc(shortPlaceName(p))}</p><button class="btn secondary" data-place="${p.id}">${t('guideMore')}</button>`;}
 return `<p>${t(({prepare:'prepare',arrival:'arrival',hotels:'hotels',restaurants:'restaurants',tours:'excursions'})[m.kind])}</p>${pageAction(m.kind)}`;
}
function conciergeRouteMarkup() {
 const selected=conciergeRoute.map(cataloguePlace).filter(Boolean);
 return `<div class="personal-route"><div class="section-top"><div><p class="kicker">YOUR MOSCOW</p><h2>${t('routeReady')}</h2></div><button class="btn secondary" id="editConciergeWalk">${t('routeEdit')}</button></div>${selected.length?`<ol class="personal-stops">${selected.map((p,i)=>`<li>${placePicture(p)}<div><button class="title-link" data-place="${p.id}">${esc(shortPlaceName(p))}</button>${transitMarkup(p)}<div class="stop-controls"><button data-stop-shift="${i}" data-offset="-1" ${i===0?'disabled':''} aria-label="${jt('Выше','Move earlier','上移')}: ${esc(shortPlaceName(p))}">↑</button><button data-stop-shift="${i}" data-offset="1" ${i===selected.length-1?'disabled':''} aria-label="${jt('Ниже','Move later','下移')}: ${esc(shortPlaceName(p))}">↓</button><button data-stop-remove="${p.id}">${t('routeRemove')}</button></div></div></li>`).join('')}</ol><div class="dialoglinks">${ext('https://yandex.ru/maps/?mode=routes&rtt=pd&rtext='+selected.map(p=>p.lat+','+p.lng).join('~'),t('getDirections'),'btn')}</div><p class="note">${jt('Это порядок посещения, не расчёт времени в пути. Расстояния, доступность и погоду проверьте на карте.','This is a visiting order, not a travel-time calculation. Check distances, access and weather before setting off.','这是游览顺序，不代表交通时间；出发前请在地图核实距离、开放及天气。')}</p>`:`<p>${t('askPrompt')}</p>`}</div>`;
}
function updateConciergeForm() {
 const submit=$('#assistantForm button[type="submit"]');
 if(submit)submit.disabled=Boolean(conciergeRequest);
}
function refreshConcierge() {if(page!=='assistant')return;updateConciergeForm();$('#conciergeMessages').innerHTML=conciergeConversation();$('#conciergeRoute').innerHTML=conciergeRouteMarkup();bindConciergeActions();bindJourneyLinks();const log=$('#conciergeMessages');log.scrollTop=log.scrollHeight;}
function bindConciergeActions() {
 bindConciergeMetroPlanner();
 document.querySelectorAll('[data-concierge-feedback]').forEach(button=>button.onclick=()=>{
  const message=conciergeMessages[Number(button.dataset.conciergeFeedback)];
  if(!message||!conciergeTopics.includes(message.interest))return;
  const vote=Number(button.dataset.choice);
  const old=message.vote||0;
  message.vote=old===vote?0:vote;
  learnConciergeInterest(message.interest,2*(message.vote-old));
  button.parentElement.querySelectorAll('[data-concierge-feedback]').forEach(option=>{
   option.setAttribute('aria-pressed',String(Number(option.dataset.choice)===message.vote));
  });
 });
 document.querySelectorAll('.concierge-conversation [data-page]').forEach(b=>b.onclick=()=>b.dataset.page==='events'?openConciergeEvents(b.dataset.conciergeFilter):go(b.dataset.page));
 document.querySelectorAll('[data-stop-remove]').forEach(b=>b.onclick=()=>{conciergeRoute=conciergeRoute.filter(id=>id!==b.dataset.stopRemove);refreshConcierge();});
 document.querySelectorAll('[data-stop-shift]').forEach(b=>b.onclick=()=>{const i=+b.dataset.stopShift,j=i+(+b.dataset.offset);if(j<0||j>=conciergeRoute.length)return;[conciergeRoute[i],conciergeRoute[j]]=[conciergeRoute[j],conciergeRoute[i]];refreshConcierge();});
 $('#editConciergeWalk').onclick=()=>{walkSelection=conciergeRoute.filter(id=>stops.some(p=>p.id===id));walkBuilderOpen=true;go('routes');};
}
function bindConcierge() {
 const questionField=$('#assistantQuestion');
 questionField.onfocus=warmConcierge;
 questionField.oninput=warmConcierge;
 warmConcierge();
 document.querySelectorAll('[data-concierge-ask]').forEach(button=>{
  button.onclick=()=>button.dataset.conciergeAsk==='today'?openConciergeEvents('eventToday'):
   answerConcierge(conciergeQuickQuestion(button.dataset.conciergeAsk));
 });
 $('#resetConciergeInterests').onclick=event=>{
  conciergeInterests={};
  conciergeMessages.forEach(message=>delete message.vote);
  saveConciergeInterests();
  event.currentTarget.hidden=true;
  refreshConcierge();
 };
 $('#assistantForm').onsubmit=e=>{e.preventDefault();if(conciergeRequest)return;const q=$('#assistantQuestion').value;$('#assistantQuestion').value='';answerConcierge(q);};
 $('#resetConcierge').onclick=()=>{
  conciergeRequest?.abort();conciergeRequest=null;stopConciergeSupplement();
  conciergeMessages=[];conciergeRoute=[];refreshConcierge();
 };
 bindConciergeActions();
}
