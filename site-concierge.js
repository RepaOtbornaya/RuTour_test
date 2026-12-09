// --- features/concierge.js ---
const conciergePageLabels = {
 home:'homeTitle', events:'eventsTitle', prepare:'prepare', arrival:'arrival',
 routes:'routes', tours:'excursions', hotels:'hotels', restaurants:'restaurants',
 cash:'cash', guide:'guide', alerts:'alerts', contacts:'contacts',
};
function conciergeIntro() {
 return jt('Спросите об афише, маршрутах или разделах сайта.',
   'Ask about events, walks or where to find something on RuTour.',
   '可以询问活动、步行路线或网站功能。');
}
function openConciergeEvents() {
 eventFilter='allEvents';
 go('home');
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
const conciergeBrowserModel = 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC';
let conciergeEngine = null;
let conciergeModelStatus = '';

function conciergeModelControls() {
 const status = conciergeModelStatus || jt('Подготавливаю ИИ…','Preparing AI…','正在准备 AI…');
 return `<p id="conciergeModelStatus" style="color:#e0edf5" role="status">${esc(status)}</p>`;
}

async function startConciergeGPU(setProgress) {
 if(!navigator.gpu)throw new Error('WebGPU unavailable');
 const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm');
 const model=await CreateMLCEngine(conciergeBrowserModel,{
  initProgressCallback:({progress})=>setProgress(progress*100),
 },{context_window_size:2048});
 return {
  async generate(messages,onText){
   const stream=await model.chat.completions.create({
    model:conciergeBrowserModel,messages,temperature:0.1,max_tokens:32,stream:true,
   });
   for await(const part of stream)onText(part.choices[0]?.delta?.content??'');
  },
  cancel:()=>model.interruptGenerate(),
 };
}

function startConciergeCPU(setProgress) {
 return new Promise((resolve,reject)=>{
  const worker=new Worker('/concierge-cpu-worker.mjs',{type:'module'});
  let current;
  let requestId=0;
  let ready=false;
  worker.onerror=error=>{
   if(ready){
    current?.reject(error);
    current=undefined;
   }else{
    worker.terminate();
    reject(error);
   }
  };
  worker.onmessage=({data})=>{
   if(data.type==='progress')setProgress(data.value);
   if(data.type==='loadError'){
    worker.terminate();
    reject(new Error(data.message));
   }
   if(data.type==='ready'){
    ready=true;
    resolve({
     generate(messages,onText){
      if(current)return Promise.reject(new Error('Model is still working'));
      return new Promise((resolve,reject)=>{
       current={id:++requestId,onText,resolve,reject};
       worker.postMessage({type:'generate',id:current.id,messages});
      });
     },
     cancel:()=>worker.postMessage({type:'cancel'}),
    });
   }
   if(current&&data.id===current.id){
    if(data.type==='text')current.onText(data.text);
    if(data.type==='done'||data.type==='generationError'){
     const job=current;
     current=undefined;
     if(data.type==='done')job.resolve();
     else job.reject(new Error('CPU generation failed'));
    }
   }
  };
  worker.postMessage({type:'load'});
 });
}

async function enableConciergeModel() {
 const setStatus=text=>{
  conciergeModelStatus=text;
  const node=$('#conciergeModelStatus');
  if(node)node.textContent=text;
 };
 const loading=percentage=>setStatus(jt('Загрузка модели','Loading model','正在加载模型')+' '+Math.round(percentage)+'%');
 try {
  if(navigator.gpu){
   try {
    conciergeEngine=await startConciergeGPU(loading);
   }catch{
    // GPUs can be unavailable even when the browser exposes the WebGPU API.
   }
  }
  if(!conciergeEngine){
   setStatus(jt('Подготавливаю ИИ на процессоре…','Preparing AI on the CPU…','正在通过 CPU 准备 AI…'));
   conciergeEngine=await startConciergeCPU(loading);
  }
  setStatus(jt('ИИ готов. Ответы генерируются в этом браузере.','AI is ready. Answers are generated in this browser.','AI 已就绪，回答在浏览器中生成。'));
 } catch {
  setStatus(jt('Модель не загрузилась. Афиша и навигация доступны.','The model did not load. The catalogue is available.','模型未加载，仍可使用目录。'));
 }
}

queueMicrotask(enableConciergeModel);

async function generateConciergeText(question, message, history, controller) {
 const facts=message.eventIds.slice(0,2).map(id=>{
  const event=NEWS.find(item=>item.id===id);
  return loc(event.title)+': '+loc(event.summary);
 }).concat(message.placeIds.slice(0,3).map(id=>shortPlaceName(cataloguePlace(id))));
 const language=new Intl.DisplayNames(['en'],{type:'language'}).of(lang);
 const instruction=facts.length
  ? 'Use only these facts. Give one short, complete sentence.'
  : 'Ask one short clarifying question about RuTour events, walks or site sections.';
 const priorQuestion=/^(?:а |and |what about)/iu.test(question)
  ? history.findLast(turn=>turn.role==='user')?.text.slice(0,100) : '';
 const input=[priorQuestion,question,...facts].filter(Boolean).join('\n');
 let timer;
 let cancel;
 let interrupted=false;
 const generate=async()=>{
  let text='';
  let completed='';
  await conciergeEngine.generate(
   [{role:'system',content:`RuTour guide. Reply in ${language}. ${instruction}`},{role:'user',content:input}],
   chunk=>{
    if(interrupted||controller.signal.aborted||completed)return;
    text+=chunk;
    completed=text.match(/^.{18,}?[.!?](?=\s|$)/u)?.[0].trim()||'';
    const node=$('[data-concierge-ai-pending]');
    if(node&&text.trim())node.textContent=text.trim();
    if(completed)conciergeEngine.cancel();
   },
  );
  return completed||(/[.!?]$/u.test(text.trim())?text.trim():'');
 };

 try {
  return await Promise.race([
   generate(),
   new Promise(resolve=>{
    cancel=()=>{
     interrupted=true;
     conciergeEngine.cancel();
     resolve('');
    };
    timer=setTimeout(cancel,47000);
    controller.signal.addEventListener('abort',cancel,{once:true});
   }),
  ]);
 } finally {
  clearTimeout(timer);
  if(cancel)controller.signal.removeEventListener('abort',cancel);
 }
}

function conciergePage() {
 return `<div class="wrap journey-workspace"><div class="concierge-layout"><aside class="concierge-intro"><p class="kicker">RUTOUR ASSISTANT</p><h2>${t('concierge')}</h2><p>${conciergeIntro()}</p>${conciergeModelControls()}<div class="question-chips vertical">${['eventToday','prepare','arrival','centerWalk','boatTrip'].map(k=>`<button data-ask="${k}">${t(k)}</button>`).join('')}</div><div class="dialoglinks"><button class="plain" id="resetConcierge">${t('routeReset')}</button></div></aside><section class="concierge-conversation"><div id="conciergeMessages" class="conversation" role="log" aria-live="polite" aria-relevant="additions">${conciergeConversation()}</div><form id="assistantForm" class="ask-form"><label class="sr-only" for="assistantQuestion">${conciergePrompt()}</label><input id="assistantQuestion" maxlength="600" placeholder="${conciergePrompt()}" required autocomplete="off"><button class="btn" type="submit" ${conciergeRequest?"disabled":""}>${jt('Отправить','Send','发送','إرسال','भेजें','Envoyer','Gönder')}</button></form></section></div><section id="conciergeRoute">${conciergeRouteMarkup()}</section></div>`;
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

async function answerConcierge(question) {
 question=String(question||'').trim().slice(0,600);
 if(!question || conciergeRequest)return;
 if(!['http:', 'https:'].includes(location.protocol))return answerFromCatalogue(question,{fallback:true});
 const controller=new AbortController();
 conciergeRequest=controller;
 const history=conciergeMessages.slice(-6).filter(message=>message.text).map(message=>({
  role:message.role,text:message.text,eventIds:message.eventIds,
 }));
 conciergeMessages.push({role:'user',text:question},{role:'assistant',kind:'pending'});
 refreshConcierge();
 const timer=setTimeout(()=>controller.abort(),68000);
 try {
   const result=await fetch('/api/concierge',{
     method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({question,language:lang,history,routeIds:conciergeRoute}),signal:controller.signal,
   });
   if(!result.ok)throw new Error('Assistant unavailable');
   const data=await result.json();
   if(conciergeRequest!==controller)return;
   if(typeof data.answer!=='string'||!Array.isArray(data.placeIds))throw new Error('Invalid answer');
   const places=data.placeIds.map(cataloguePlace).filter(place=>place?.region==='moscow');
   if(data.fallback&&!conciergeEngine&&['boat','winter','center','museum','parks','directions','add','remove','short','replace'].includes(conciergeIntent(question))){
    conciergeMessages.splice(-2);
    return answerFromCatalogue(question);
   }
   const placeIds=places.map(place=>place.id);
   const pageIds=(Array.isArray(data.pageIds)?data.pageIds:[]).filter(id=>Object.hasOwn(conciergePageLabels,id));
   const eventIds=(Array.isArray(data.eventIds)?data.eventIds:[]).filter(id=>NEWS.some(event=>event.id===id&&event.verified));
   if(data.itinerary&&placeIds.length>=2)conciergeRoute=placeIds;
   const message={role:'assistant',kind:'generated',text:data.answer,placeIds,pageIds,eventIds,links:Array.isArray(data.links)?data.links:[]};
   const practical=/билет|стоим|цена|адрес|расписан|виза|въезд|ticket|price|venue|schedule|visa/iu.test(question);
   const mayGenerate=conciergeEngine&&data.source==='catalogue'&&!practical&&
    !pageIds.includes('prepare')&&!message.links.length;
   conciergeMessages[conciergeMessages.length-1]=message;
   conciergeMessages=conciergeMessages.slice(-20);
   if(mayGenerate)message.aiPending=true;
   refreshConcierge();
   if(mayGenerate){
    clearTimeout(timer);
    try {
     message.aiText=await generateConciergeText(question,message,history,controller);
    } catch {
     // Keep the catalogue reply if on-device generation fails.
    } finally {
     message.aiPending=false;
     if(conciergeRequest===controller)refreshConcierge();
    }
   }
 } catch {
   if(conciergeRequest!==controller)return;
   conciergeMessages.splice(-2);
   answerFromCatalogue(question,{fallback:true});
 } finally {
   clearTimeout(timer);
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
function conciergeResponseMarkup(m) {
 const pageAction=k=>`<button class="btn secondary" data-page="${k}">${t(conciergePageLabels[k]??k)}</button>`;
 if(m.kind==='pending')return `<p role="status">${jt('Готовлю ответ…','Preparing an answer…','正在准备回复…')}</p>`;
 if(m.kind==='generated'){
  const events=m.eventIds.map(id=>NEWS.find(event=>event.id===id)).filter(Boolean);
  return `<p style="white-space:pre-line">${m.aiText?`<strong>${jt('Ответ ИИ','AI answer','AI 回答')}</strong><br>`:''}${esc(m.aiText||m.text)}</p>
    ${m.aiPending?`<p class="note" role="status" data-concierge-ai-pending>${jt('ИИ готовит ответ в браузере…','AI is preparing an answer in the browser…','AI 正在浏览器中准备回答…')}</p>`:''}
    ${events.length?conciergeEventLinks(events):''}
    <div class="dialoglinks">${m.pageIds.map(pageAction).join('')}${m.links.filter(link=>link.url==='https://flotilla-radisson.ru/').map(link=>ext(link.url,esc(link.label),'btn secondary')).join('')}${m.placeIds.map(id=>`<button class="btn secondary" data-place="${esc(id)}">${esc(shortPlaceName(cataloguePlace(id)))}</button>`).join('')}</div>`;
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
 document.querySelectorAll('.concierge-conversation [data-page]').forEach(b=>b.onclick=()=>b.dataset.page==='events'?openConciergeEvents():go(b.dataset.page));
 document.querySelectorAll('[data-stop-remove]').forEach(b=>b.onclick=()=>{conciergeRoute=conciergeRoute.filter(id=>id!==b.dataset.stopRemove);refreshConcierge();});
 document.querySelectorAll('[data-stop-shift]').forEach(b=>b.onclick=()=>{const i=+b.dataset.stopShift,j=i+(+b.dataset.offset);if(j<0||j>=conciergeRoute.length)return;[conciergeRoute[i],conciergeRoute[j]]=[conciergeRoute[j],conciergeRoute[i]];refreshConcierge();});
 $('#editConciergeWalk').onclick=()=>{walkSelection=conciergeRoute.filter(id=>stops.some(p=>p.id===id));walkBuilderOpen=true;go('routes');};
}
function bindConcierge() {
 $('#assistantForm').onsubmit=e=>{e.preventDefault();if(conciergeRequest)return;const q=$('#assistantQuestion').value;$('#assistantQuestion').value='';answerConcierge(q);};
 $('#resetConcierge').onclick=()=>{conciergeRequest?.abort();conciergeRequest=null;conciergeMessages=[];conciergeRoute=[];refreshConcierge();};
 bindConciergeActions();
}
