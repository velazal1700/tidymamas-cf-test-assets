import {renderCoreDesktop} from './core-desktop.js';
import {createWorkbenches} from './orbit-workbench.js';
import {bindInstruments,instrumentPanel,instrumentAction,bindInstrumentPanel} from './orbit-instruments.js';
import {workspaces,business,icons} from './data.js';
import {renderScene,screenNames as appThemes,businessNames as bizThemes} from './scenes.js';
import * as ownerData from './orbit-owner-bridge.js';
import {sectors,sectorAt,orbitMenu,renderSector,orbitDial,desktopHeader,desktopMetrics,moduleDetail,bindCalculator,definitions,getFeed} from './orbit-sectors.js';
import {createOrbitSystem} from './orbit-system.js';
import {bridgeMarkup,bridgeReturnMarkup,bindBridge,focusBridge} from './holographic-bridge.js';
const {records,live}=ownerData;
const sectorUI=()=>({click,icon,escape});
const orbitSystem=createOrbitSystem({owner:ownerData,sectors,definitions,getFeed,ui:sectorUI,open:(id,refresh)=>detail(id,refresh),announce:message=>notify(message)});
const workbenches=createWorkbenches({owner:ownerData,definitions,sectors,getFeed,ui:sectorUI,open:(id,refresh)=>detail(id,refresh),notify:message=>notify(message),offline:()=>offline()});

const $ = (selector, root = document) => root.querySelector(selector);
const app = $('#app'), layer = $('#layer'), toast = $('#toast');
const params = new URLSearchParams(location.search);
const theme = key => /^[1-5]$/.test(params.get(key)) ? Number(params.get(key)) : 1;
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('jarvis-' + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, value) => {try{localStorage.setItem('jarvis-' + key, JSON.stringify(value));}catch{}};
const state = {
  design:theme('design'), biz:theme('biz'), ws:'home', panel:'overview',
  offline:read('offline',false), haptic:read('haptic',true), motion:read('motion',true),
  queue:[], changes:{}, resolved:[],
  muse:false, day:0, month:0, horizon:7,
  looks:read('looks',{}), channel:'link', sample:0, frozen:false,
  platform:'All', postStatus:'All', previewFormat:'Portrait', landmark:'overview', dispatch:''
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
const pad2 = n => String(n).padStart(2,'0');
const stopsText = () => live.todayCount===0?'No stops':live.todayCount+(live.todayCount===1?' stop':' stops');
const escape = value => String(value).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name, size = 18) => '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[name] || icons.command)+'"/></svg>';
const label = id => business.find(x=>x[0]===id)?.[1] || workspaces.find(x=>x[0]===id)?.[1] || id;
const offline = () => state.offline || !navigator.onLine;
const pending = () => ownerData.orbitAttention;
const click = (action, text, cls='', extra='') => '<button type="button" class="'+cls+'" data-action="'+escape(action)+'" '+extra+'>'+text+'</button>';
const arrow = icon('arrow',16);
const wave = (count=34) => '<span class="wave" aria-hidden="true">'+Array.from({length:count},(_,i)=>'<i style="--h:'+Math.round(5+Math.abs(Math.sin(i*1.37)*Math.cos(i*.21))*32)+'px;--i:'+i+'"></i>').join('')+'</span>';
const tile = (id,name,value,hint,symbol,tone='') => click('detail:'+id,'<span class="tile-top"><span class="tile-icon">'+icon(symbol)+'</span>'+arrow+'</span><strong>'+value+'</strong><span>'+name+'</span><small>'+hint+'</small>','glass tile '+tone);
const titlebar = (title,sub,action='') => '<header class="widget-head"><div><h2>'+title+'</h2><p>'+sub+'</p></div>'+action+'</header>';
const listRows = (key, limit) => (records[key] || []).slice(0,limit).map(([id,name,desc,status,value],i)=>{const post=key==='social'?currentSocial()[i]:null;return click('detail:record/'+key+'/'+i,'<span class="row-id">'+escape(post?.date??id)+'</span><span class="row-name"><strong>'+escape(name)+'</strong><small>'+escape(desc)+'</small></span><span class="pill '+(/High|Review|Overdue/i.test(status)?'warm':'')+'">'+escape(state.changes[key+i] || status)+'</span><span class="row-value">'+escape(post?.time??value)+'</span>'+icon('chevron',15),'record-row');}).join('');
const status = () => offline() ? 'Offline cache' : pending().length ? 'Priority review' : 'Owner dashboard';
const detent = () => { if(state.haptic) navigator.vibrate?.(9); };
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('visible'),2600);
}
function flush() { /* No local demo queue may be replayed into the owner system. */ }
async function refreshOwner() {
  if(offline()) {notify('Offline · no server refresh performed');return;}
  if(typeof ownerData.refreshOrbitData!=='function'){notify('Owner refresh connector not attached. Reload for the current dashboard.');return;}
  try {await ownerData.refreshOrbitData();notify('Owner dashboard refreshed.');}
  catch {notify('Owner refresh failed; no update confirmed.');}
}
function setRoute(ws,panel='overview',push=true) {
  const nextWorkspace=workspaces.some(w=>w[0]===ws) ? ws : 'home';
  if(nextWorkspace!==state.ws){bridgeOpen=false;bridgeForceWide=false;}
  state.ws = nextWorkspace;
  state.panel = business.some(w=>w[0]===panel) ? panel : 'overview';
  const url = new URL(location.href);
  url.hash = state.ws==='home'?'':state.ws+(state.ws==='tidymamas'?'/'+state.panel:'');
  if(push && url.href!==location.href) history.pushState({},'',url);
  if(layer.open) layer.close();
  render();
  if(push) window.scrollTo(0,0);
}
function fromURL() {
  const [ws,panel] = location.hash.slice(1).split('/');
  setRoute(ws || (params.has('biz') && !params.has('design') ? 'tidymamas' : 'home'),panel,false);
}
function nav() {
  return workspaces.map(([id,name,symbol])=>click('ws:'+id,icon(symbol)+'<span>'+name+'</span>'+(state.ws===id?'<i></i>':''),'nav-button',state.ws===id?'aria-current="page"':'')).join('');
}
function sectionNav() {
  return business.map(([id,name,symbol])=>click('biz:'+id,icon(symbol,16)+'<span>'+name+'</span>','section-button',state.panel===id?'aria-current="page"':'')).join('');
}
function alertWidget() {
  const items=pending();
  const rows=items.slice(0,5).map(item=>{
    const action=ownerData.orbitRecords.has(item.recordKey)?'detail:orbit-record/'+encodeURIComponent(item.recordKey):'detail:attention';
    return click(action,'<span class="alert-icon warm">'+icon('eye',16)+'</span><span class="row-name"><strong>'+escape(item.name)+'</strong><small>'+escape(item.detail)+'</small></span>'+icon('chevron',14),'alert-row');
  }).join('');
  return '<section class="glass triage">'+titlebar('Needs Attention','Owner review queue',click('detail:attention','<span class="count">'+items.length+'</span>'+arrow,'mini open-widget','aria-label="Open full attention queue"'))+
    (rows||'<p class="empty">You’re caught up.</p>')+'</section>';
}
function chart(expanded=false,route=false) {
  const n = expanded && state.horizon===14?14:7;
  const sequence = Array.from({length:n},(_,i)=>live.chartSeries[i]??0);
  const rawIndex = state.day;
  const at = Math.min(rawIndex,n-1);
  const points = sequence.map((x,i)=>[12+i*(456/(n-1)),route?96-x/29:107-x/21]);
  const path = points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
  const [x,y] = points[at];
  const suffix = route?'route':'revenue';
  return '<div class="chart" data-chart="'+suffix+'"><svg class="plot" viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fill-'+suffix+(expanded?'x':'')+'" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".33"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="gridlines" d="M0 20h480M0 49h480M0 78h480M0 107h480"/><path fill="url(#fill-'+suffix+(expanded?'x':'')+')" d="'+path+'L468 118H12Z"/><path class="graph-line" d="'+path+'"/><path class="reticle" d="M'+x+' 0v120"/><circle class="reticle-point" cx="'+x+'" cy="'+y+'" r="4"/></svg><input class="scrub" type="range" min="0" max="'+(n-1)+'" value="'+at+'" aria-label="Scrub '+suffix+' forecast"><div class="chart-labels">'+days.map(d=>'<span>'+d+'</span>').join('')+'</div><output>'+days[at%7]+(at>=7?' · Week 2':'')+' · '+(route?(live.chartCounts[at]??0)+((live.chartCounts[at]??0)===1?' stop':' stops'):money(sequence[at]))+'</output></div>';
}
function forecast() {
  const trend = live.trendPct===null ? '<span>No prior week on the books to compare</span>' : '<span>'+(live.trendPct>=0?'↗ ':'↘ ')+Math.abs(live.trendPct)+'% vs prior 7 days</span>';
  return '<section class="glass forecast">'+titlebar('Revenue forecast','Projected service revenue',click('detail:forecast','<span>7-day outlook</span>'+arrow,'mini open-widget'))+'<div class="forecast-value"><strong>'+money(live.next7Booked)+'</strong>'+trend+'</div>'+chart()+'</section>';
}
const bizMeta = () => ({
  bookings:[pad2(live.todayCount),'Cleans today',live.todayCompleted+' completed · '+live.upcomingCount+' upcoming','calendar'],
  clients:[pad2(live.clientsTotal),'Client profiles',live.clientsActive+' active · '+live.clientsNew+' new','users'],
  money:[money(live.todayCollected),'Today’s revenue',live.paymentsCount+' payments recorded','chart'],
  week:[pad2(live.weekCount),'Krista’s Week','Upcoming appointments','clock'],
  leads:[pad2(live.leadsTotal),'Leads',live.leadsNew+' new · '+live.leadsQuoted+' quoted','target'],
  open:[pad2(live.openCount),'Open Items',live.openHigh===1?'One high-priority item':live.openHigh+' high-priority items','inbox'],
  social:[pad2(live.socialCount),'Social',live.socialCount?'Scheduled posts and drafts':'Nothing scheduled','share']
});
const easternDate=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
const easternPostTime=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
const easternMonth=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'short'});
function easternDay(date) {
  return Object.fromEntries(easternDate.formatToParts(date).map(({type,value})=>[type,value]));
}
function calendarDate(day=1) {
  const first=currentSocial().find(post=>post.year);
  const {year,month}=first??easternDay(new Date());
  return new Date(Date.UTC(Number(year),Number(month)-1+state.month,day));
}
function postsOnCalendarDay(day) {
  const year=String(day.getUTCFullYear());
  const month=String(day.getUTCMonth()+1).padStart(2,'0');
  const date=String(day.getUTCDate()).padStart(2,'0');
  return currentSocial().filter(post=>post.year===year&&post.month===month&&post.date===date);
}
function calendar(expanded=false) {
  const month=calendarDate();
  const maximum=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
  const before=(month.getUTCDay()+6)%7;
  return '<div class="calendar-box"><div class="cal-toolbar">'+click('month:-1','‹','mini','aria-label="Previous month"')+'<strong>'+month.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})+'</strong>'+click('month:1','›','mini','aria-label="Next month"')+'</div><div class="calendar">'+days.map(d=>'<small>'+d+'</small>').join('')+'<span></span>'.repeat(before)+Array.from({length:maximum},(_,i)=>{
    const posts=postsOnCalendarDay(calendarDate(i+1));
    const action=posts.length===1?'detail:record/social/'+posts[0].index:'detail:calendar-day/'+(i+1);
    const caption=posts.length===1?posts[0].name:posts.length>1?posts.length+' posts':'';
    return click(action,'<b>'+(i+1)+'</b>'+(caption?'<em>'+escape(caption)+'</em>':''),posts.length?'has-post':'');
  }).join('')+'</div>'+(expanded?'<div class="table-head">Posting calendar · Cleveland</div>'+listRows('social'):'')+'</div>';
}
function recordWidget(key,limit=4) {
  const scoped = business.some(([id])=>id===key);
  return '<section class="glass record-widget">'+titlebar(label(key),key==='social'?'Posting calendar':scoped?'TidyMamas · Cleveland':'Workspace records',click('detail:'+(scoped?'business/':'workspace/')+key,'<span>Full view</span>'+arrow,'mini open-widget'))+(key==='social'?calendar():listRows(key,limit))+'</section>';
}
const descriptions = {
 command:'Route a request into the right workspace.', intelligence:'Demand, scheduling and customer signals.',
 life:'Personal agenda and planning.',operations:'Crew assignments and Cleveland drive-time projections.',
 capital:'Revenue, expenses and operating outlook.', integrations:'Review the connections behind each workspace.',
 setup:'Configure the business profile and workspace connections.', settings:'Device, motion, haptics and offline preferences.',
 muse:'Hold to speak or type an intent to route it across workspaces.'
};
function workspacePage() {
  const ws = state.ws;
  const extra = ws==='setup'?'':ws==='capital'?forecast():ws==='operations'?routeForecast():ws==='intelligence'?alertWidget():ws==='muse'?'<div class="detail-stack">'+click('detail:orbit-module/muse','Inspect Muse connection','mini')+commandForm()+'</div>':ws==='command'?commandForm():ws==='settings'?preferences():'';
  return '<div class="workspace-grid"><section class="glass workspace-intro"><span class="eyebrow"><i class="signal"></i> '+status()+'</span><h2>'+label(ws)+'</h2><p>'+descriptions[ws]+'</p></section>' +extra+workbenches.directory(ws)+(records[ws]?'<section class="glass record-widget">'+titlebar(label(ws)+' activity','Workspace records',click('detail:workspace/'+ws,'Full view '+arrow,'mini open-widget'))+listRows(ws)+'</section>':'')+'</div>';
}
const appearancePresets={
  mint:['Ion mint','#89ffa7'],cyan:['Arc cyan','#60dcff'],amber:['Amber','#ffbb72'],
  violet:['Ultraviolet','#d1a6ff'],rose:['Signal rose','#ff9cde'],red:['Ember','#ff877b']
};
const sceneId=()=>state.ws==='tidymamas'?'b'+state.biz:'j'+state.design;
const hasAppearance=()=>['j3','b4'].includes(sceneId());
const look=()=>({mode:'dark',color:sceneId()==='b4'?'#ff9cde':'#89ffa7',effects:true,...state.looks[sceneId()]});
const normalHex=color=>/^#[0-9a-f]{6}$/i.test(color)?color:'#60dcff';
function applyLook() {
  const style=document.body.style;
  for(const name of ['--picked','--picked-rgb']) style.removeProperty(name);
  document.body.removeAttribute('data-light');
  document.body.removeAttribute('data-effects');
  if(!hasAppearance()) return;
  const current=look();
  const color=normalHex(current.color);
  style.setProperty('--picked',color);
  style.setProperty('--picked-rgb',color.slice(1).match(/../g).map(x=>parseInt(x,16)).join(','));
  document.body.toggleAttribute('data-light',current.mode==='light');
  document.body.toggleAttribute('data-effects',!current.effects);
}
function setLook(patch) {
  if(!hasAppearance()) return;
  state.looks[sceneId()]={...look(),...patch};
  save('looks',state.looks);
  applyLook();
}
function appearancePanel() {
  const current=look();
  return '<section class="glass upgrade-panel"><h3>Display mode</h3><div class="chips">'+
    ['dark','light'].map(mode=>click('look-mode:'+mode,mode==='light'?'Light':'Dark','mini','aria-pressed="'+(mode===current.mode)+'"')).join('')+
    '</div><h3>Accent color</h3><div class="accent-grid">'+Object.entries(appearancePresets).map(([key,[name,color]])=>{
      return click('look-color:'+key,'<i style="--chip:'+color+'"></i>'+name,'mini accent-chip','aria-pressed="'+(current.color===color)+'"');
    }).join('')+'</div><label class="custom-color">Custom color <input type="color" id="scene-accent" value="'+normalHex(current.color)+'"></label><h3>Motion</h3>'+
    setting('scene-effects','HUD effects','Signal sweeps, glow pulses and animated overlays',current.effects)+'</section>';
}
const channels={link:['Browser network','online flag'],queue:['Open owner tasks','tasks'],priority:['Owner alert records','items']};
const observedSignals={link:[],queue:[],priority:[]};
function sampleSignals(){
  if(state.frozen)return;
  const values={link:navigator.onLine?1:0,queue:getFeed('tasks',ownerData).value,priority:pending().length};
  for(const [id,value] of Object.entries(values))if(typeof value==='number'&&Number.isFinite(value)){observedSignals[id].push({value,at:new Date().toISOString()});observedSignals[id].splice(0,Math.max(0,observedSignals[id].length-60));}
}
function signalSamples(){return observedSignals[state.channel]||[];}
function signalGraphic(){
  const samples=signalSamples();if(!samples.length)return '<p class="muted">No observed samples from this source.</p>';
  const max=Math.max(1,...samples.map(s=>s.value)),i=Math.min(state.sample,samples.length-1),n=Math.max(1,samples.length-1);
  const points=samples.map((s,k)=>[8+k*394/n,80-s.value/max*64]),[cx,cy]=points[i];
  return '<svg viewBox="0 0 410 90" preserveAspectRatio="none" aria-hidden="true"><path class="signal-grid" d="M0 15h410M0 30h410M0 45h410M0 60h410M0 75h410"/><path class="signal-line" d="'+points.map((point,j)=>(j?'L':'M')+point.join(' ')).join(' ')+'"/><path class="signal-reticle" d="M'+cx+' 0v90"/><circle cx="'+cx+'" cy="'+cy+'" r="3.5"/></svg><output>Observed '+escape(samples[i].value)+' '+escape(channels[state.channel][1])+' · '+escape(new Date(samples[i].at).toLocaleTimeString('en-US',{timeZone:'America/New_York'}))+' ET</output>';
}
function signalLab(expanded=false){
  const count=signalSamples().length;
  return '<section class="glass upgrade-panel signal-lab">'+titlebar('Signal Lab','Observed session readings · no synthetic telemetry',expanded?'':click('detail:signal-lab','Full view '+arrow,'mini open-widget'))+'<div class="chips chip-controls">'+Object.entries(channels).map(([key,[name]])=>click('channel:'+key,name,'mini','aria-pressed="'+(key===state.channel)+'"')).join('')+'</div><div class="signal-graph '+(state.frozen?'frozen':'')+'"><div class="signal-display">'+signalGraphic()+'</div><label class="sample-label">Scrub observations<input class="signal-scrub" type="range" min="0" max="'+Math.max(0,count-1)+'" value="'+Math.min(state.sample,Math.max(0,count-1))+'"></label></div><div class="chips">'+click('signal-freeze',state.frozen?'Resume samples':'Freeze samples','mini','aria-pressed="'+state.frozen+'"')+(expanded?click('detail:telemetry','Core telemetry '+arrow,'mini'):'')+'</div></section>';
}
function refreshSignalDisplay(){
  sampleSignals();if(state.frozen)return;
  const count=signalSamples().length;
  for(const node of document.querySelectorAll('.signal-display'))node.innerHTML=signalGraphic();
  for(const node of document.querySelectorAll('.signal-scrub'))node.max=String(Math.max(0,count-1));
}
function currentSocial() {
  return records.social.map(([,name,platform,status,,scheduledAt],index)=>{
    const instant=new Date(scheduledAt);
    const dated=Boolean(scheduledAt)&&Number.isFinite(instant.getTime());
    const date=dated?easternDay(instant):{};
    return {date:date.day||'—',year:date.year,month:date.month,monthLabel:dated?easternMonth.format(instant):'',
      name,platform,status:state.changes['social'+index]||status,time:dated?easternPostTime.format(instant)+' ET':'No publishing time',index};
  });
}
function publishingQueue(expanded=false) {
  const entries=currentSocial();
  const filtered=entries.filter(item=>(state.platform==='All'||item.platform===state.platform)&&(state.postStatus==='All'||item.status===state.postStatus));
  const filter=(action,choices,selected)=>choices.map((name,index)=>click(action+':'+index,name,'mini','aria-pressed="'+(selected===name)+'"')).join('');
  return '<section class="glass upgrade-panel publish-queue">'+titlebar('Publishing Queue',filtered.length+' of '+entries.length+' posts',expanded?'':click('detail:publish-queue','Full view '+arrow,'mini open-widget'))+
    '<div class="chips chip-controls" aria-label="Platform filters">'+filter('platform',platforms,state.platform)+'</div>'+
    '<div class="chips chip-controls" aria-label="Status filters">'+filter('post-status',postStatuses,state.postStatus)+'</div>'+
    '<div class="queue-list">'+(filtered.length?filtered.map(post=>click('detail:post-preview/'+post.index,'<span class="post-date">'+escape(post.date)+'<small>'+escape(post.monthLabel)+'</small></span><span class="row-name"><strong>'+escape(post.name)+'</strong><small>'+escape(post.platform)+' · '+escape(post.time)+'</small></span><span class="pill">'+escape(post.status)+'</span>'+arrow,'record-row')).join(''):'<p class="empty">No posts match these filters.</p>')+'</div></section>';
}
const platforms=['All','Instagram','Facebook'],postStatuses=['All','Draft','In review','Scheduled'];
function postPreview(index) {
  const post=currentSocial()[index];
  if(!post) return '';
  const landscape=state.previewFormat==='Landscape';
  return '<div class="post-preview"><div class="glass mock-post '+(landscape?'wide-post':'')+'"><span>'+escape(post.platform)+'</span><strong>'+escape(post.name)+'</strong><small>TidyMamas · Content preview</small></div>'+
    '<div class="glass upgrade-panel"><div class="chips">'+['Portrait','Landscape'].map(format=>click('preview-format:'+format,format,'mini','aria-pressed="'+(format===state.previewFormat)+'"')).join('')+'</div>'+
    '<dl class="record-detail"><div><dt>Platform</dt><dd>'+escape(post.platform)+'</dd></div><div><dt>Publishing window</dt><dd>'+escape(post.monthLabel)+' '+escape(post.date)+' · '+escape(post.time)+'</dd></div><div><dt>Status</dt><dd>'+escape(post.status)+'</dd></div></dl><div class="chips">'+
    click('detail:record/social/'+index,'Open post record '+arrow,'mini')+
    '<a class="mini" href="/admin">Manage in owner HQ</a>'+'</div></div></div>';
}
const landmarkNodes={
  overview:['Downtown core','Cuyahoga River · Cleveland, OH','routes','Open route forecast'],
  terminal:['Terminal Tower · 708 ft','Public Square · Transit hub','business/bookings','Open bookings'],
  key:['Key Tower · 947 ft','127 Public Square · Client sector','business/clients','Open clients'],
  public:['200 Public Square · 658 ft','East grid · Financial sector','business/money','Open money']
};
const skylineBlocks=[
  [34,170,27,24,23],[67,164,22,18,40],[92,174,24,25,27], [163,153,26,21,47],
  [190,162,17,25,36],[254,157,20,23,44],[324,164,22,19,49],[352,174,26,22,36],
  [379,173,25,18,57]
];
const atlasLandmarks=[
  ['terminal','Terminal Tower',137,45,[[107,162,57,29,31],[119,131,34,24,64],[124,67,24,18,12],[128,55,16,13,12]]],
  ['key','Key Tower',227,21,[[199,160,61,29,18],[206,142,43,24,98],[212,44,31,19,14],[218,30,19,14,11]]],
  ['public','200 Public Square',298,56,[[270,164,56,32,19],[273,145,49,28,70],[280,75,36,23,20]]]
];
const riverPath='M-12 202C52 163 89 224 145 211C190 201 191 179 153 187C115 197 151 231 193 234C274 241 304 188 451 187';
function atlasTower([x,y,w,depth,h]) {
  const dx=depth*.64,dy=depth*.34,top=y-h;
  const windows=Array.from({length:Math.floor(h/7)},(_,i)=>{
    const level=top+5+i*7;
    return '<path class="atlas-window" d="M'+(x+3)+' '+level+'h'+(w-6)+'m3 0 '+dx+' '+(-dy)+'"/>';
  }).join('');
  const mullions=Array.from({length:Math.floor(w/8)},(_,i)=>'<path class="atlas-mullion" d="M'+(x+5+i*8)+' '+(top+1)+'v'+(h-2)+'"/>').join('');
  return '<g class="atlas-tower"><path d="M'+x+' '+top+'h'+w+'l'+dx+' '+(-dy)+'h'+(-w)+'z" class="atlas-roof"/>'+
    '<path d="M'+x+' '+top+'h'+w+'v'+h+'h-'+w+'z" class="atlas-face"/>'+
    '<path d="M'+(x+w)+' '+top+'l'+dx+' '+(-dy)+'v'+h+'l'+(-dx)+' '+dy+'z" class="atlas-side"/>'+windows+mullions+'</g>';
}
function atlasMarkup(useReference=false) {
  const key=state.landmark;
  const [name,caption,action,target]=landmarkNodes[key];
  const buttons=[['overview','Overview'],['terminal','Terminal Tower'],['key','Key Tower'],['public','200 Public Sq.']];
  const controls='<div class="atlas-landmarks" aria-label="Cleveland landmarks">'+buttons.map(([id,label])=>click('landmark:'+id,label,'mini','aria-pressed="'+(key===id)+'"')).join('')+'</div>'+
    '<div class="atlas-readout" aria-live="polite"><div><strong>'+name+'</strong><small>'+caption+'</small></div>'+click('detail:'+action,target+' '+arrow,'mini')+'</div>';
  if(useReference){
    return '<div class="atlas-module"><div class="atlas-viewport atlas-reference">'+
      '<img src="hud/cleveland-atlas-reference.webp" width="1280" height="720" alt="Blue wireframe illustration of downtown Cleveland, Ohio, looking across the riverfront toward the lake">'+
      '</div>'+controls+'</div>';
  }
  const wire='<svg class="atlas-blueprint" viewBox="0 0 440 240" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="blueprint-face" x2="1" y2="1"><stop stop-color="#1a8ddd" stop-opacity=".55"/><stop offset="1" stop-color="#062144" stop-opacity=".94"/></linearGradient></defs>'+
    '<g class="atlas-ground">'+[-180,-120,-60,0,60,120,180,240,300,360,420,480,540].map(x=>'<path d="M220 105L'+x+' 226"/>').join('')+
    [114,123,136,150,169,191,216].map(y=>'<path d="M0 '+y+'h440"/>').join('')+'</g>'+
    '<ellipse class="atlas-ring" cx="220" cy="172" rx="156" ry="43"/><ellipse class="atlas-ring outer" cx="220" cy="172" rx="194" ry="55"/>'+
    '<path class="atlas-river-bank" d="'+riverPath+'"/><path class="atlas-river-bed" d="'+riverPath+'"/><path class="atlas-river-flow" d="'+riverPath+'"/>'+
    '<g class="atlas-bridges"><path d="M55 181l12 28m-5-31 13 28m119 7 25-23m-20 29 25-24m119-13-1 19m7-20-1 19"/></g>'+
    '<g class="atlas-neighborhood">'+skylineBlocks.map(atlasTower).join('')+'</g>'+
    atlasLandmarks.map(([id,,x,y,tiers])=>'<g class="atlas-landmark '+(key===id?'is-selected':'')+'">'+tiers.map(atlasTower).join('')+'<path class="atlas-spire" d="M'+x+' '+(y+4)+'v-11"/><path class="atlas-leader" d="M'+x+' '+(y+8)+'v-8h14"/></g>').join('')+
    '<path class="atlas-frame-line" d="M12 47V29h28m361 0h27v18m0 142v18h-27M40 207H12v-18"/></svg>';
  return '<div class="atlas-module"><div class="atlas-viewport"><div class="atlas-projection">'+wire+'</div><div class="atlas-sweep"></div>'+
    '<span class="atlas-coords">41.4993° N · 81.6944° W</span><span class="atlas-river-label">CUYAHOGA RIVER</span>'+
    atlasLandmarks.map(([id,label,x,y])=>click('landmark:'+id,'<i></i><span>'+label+'</span>','atlas-pin pin-'+id,'style="--x:'+x/4.4+'%;--y:'+y/2.4+'%" aria-label="'+label+'" aria-pressed="'+(key===id)+'"')).join('')+'</div>'+
    controls+'</div>';
}
const clockFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function updateAtlasClock() {
  const clock=$('.atlas-clock'), now=new Date();
  if(clock) {clock.dateTime=now.toISOString();clock.textContent=clockFormat.format(now)+' ET';}
  updateDockStatus(now);
}
const defaultBusinessMap=()=>({mode:'blueprint',scale:1,angle:0,x:0,y:0,layers:{landmarks:true,routes:false,waterways:false,data:false}});
let businessMap=defaultBusinessMap();
const businessLayers={landmarks:'Landmarks',routes:'Crew routes',waterways:'Waterways',data:'Business data'};
const mapModes={perspective:'3-D',blueprint:'Blueprint',photo:'Night photo'};
function businessMapMarkup() {
  const {mode,scale,angle,x,y,layers}=businessMap;
  const modeButtons=Object.entries(mapModes).map(([id,label])=>click('map-view:'+id,label,'mini','aria-pressed="'+(mode===id)+'"')).join('');
  const layerButtons=Object.entries(businessLayers).map(([id,label])=>click('map-layer:'+id,'<i aria-hidden="true"></i>'+label,'map-layer','aria-pressed="'+layers[id]+'"')).join('');
  const zoomButton=(action,label,text,disabled=false)=>click('map-tools:'+action,text,'mini','aria-label="'+label+'" '+(disabled?'disabled':''));
  const pins=[['bookings','Terminal Tower',33,43],['clients','Key Tower',50,30],['money','200 Public Square',69,43]];
  const network=layers.routes||layers.waterways?'<svg class="business-map-lines" viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">'+
    (layers.routes?'<path class="business-route-trace" d="M22 42 34 28 50 31 60 22 69 26 81 33"/><circle cx="34" cy="28" r=".55"/><circle cx="50" cy="31" r=".55"/><circle cx="69" cy="26" r=".55"/>':'')+
    (layers.waterways?'<path class="business-water-trace" d="M0 47C17 41 27 43 40 43S54 46 59 51L64 56"/>':'')+'</svg>':'';
  return '<section class="business-map-shell" aria-label="Cleveland business map"><div class="business-map-stage" data-map-view="'+mode+'">'+
    '<div class="business-map-camera" style="--map-scale:'+scale+';--map-angle:'+angle+'deg;--map-x:'+x+'px;--map-y:'+y+'px"><div class="business-map-art" role="img" aria-label="'+(mode==='photo'?'Night photograph of downtown Cleveland':'Downtown Cleveland wireframe blueprint')+'"></div>'+network+
    (layers.landmarks?'<div class="business-map-pins">'+pins.map(([key,name,x,y])=>click('biz:'+key,'<i aria-hidden="true"></i><span>'+name+'<small>'+label(key)+'</small></span>','business-landmark','style="--x:'+x+'%;--y:'+y+'%" aria-label="'+name+' · '+label(key)+'" '+(state.panel===key?'aria-current="page"':''))).join('')+'</div>':'')+
    '</div>'+(layers.data?'<div class="business-map-overlay">'+click('detail:triage',pending().length+' need review','mini')+click('detail:routes','Route outlook','mini')+'</div>':'')+
    '<div class="business-projection-light" aria-hidden="true"><i></i><i></i><i></i></div><div class="business-map-chrome"><header class="business-map-plate business-map-title"><h1>Cleveland Atlas</h1><span>TIDYMAMAS / BUSINESS</span></header>'+
    '<div class="business-map-plate business-map-modes"><strong>VIEW</strong><div>'+modeButtons+'</div></div>'+
    '<div class="business-map-plate business-map-layers"><strong>LAYERS</strong>'+layerButtons+'</div>'+
    '<div class="business-map-plate business-map-tools">'+zoomButton('in','Zoom in','+',scale>=2.5)+zoomButton('out','Zoom out','−',scale<=1)+zoomButton('left','Rotate left','↶')+zoomButton('right','Rotate right','↷')+zoomButton('reset','Reset map','Reset')+'</div></div>'+
    '<div class="business-map-plate business-map-summary"><strong>BUSINESS DATA</strong><div>'+[['bookings','Bookings',records.bookings.length],['clients','Clients',records.clients.length],['leads','Leads',records.leads.length],['open','Open',records.open.filter((_,i)=>state.changes['open'+i]!=='Complete').length]].map(([key,label,value])=>click('detail:business/'+key,'<b>'+value+'</b><span>'+label+'</span>','map-stat')).join('')+'</div></div>'+
    '<div class="business-map-plate business-map-coords"><strong>COORDINATES</strong><span>41.4993° N</span><span>81.6944° W</span></div>'+
    '</div></section>';
}
function zoomBusinessMap(stage, requested, start=businessMap, focalX=0, focalY=0, movedX=focalX, movedY=focalY) {
  const scale=Math.min(2.5,Math.max(1,requested));
  const ratio=scale/start.scale;
  const limitX=stage.clientWidth*(scale-1)/2;
  const limitY=stage.clientHeight*(scale-1)/2;
  businessMap.x=Math.max(-limitX,Math.min(limitX,movedX+(start.x-focalX)*ratio));
  businessMap.y=Math.max(-limitY,Math.min(limitY,movedY+(start.y-focalY)*ratio));
  businessMap.scale=scale;
}
function paintBusinessZoom(stage) {
  const camera=$('.business-map-camera',stage);
  camera.style.setProperty('--map-scale',businessMap.scale);
  camera.style.setProperty('--map-x',businessMap.x+'px');
  camera.style.setProperty('--map-y',businessMap.y+'px');
  $('[data-action="map-tools:in"]',stage).disabled=businessMap.scale>=2.5;
  $('[data-action="map-tools:out"]',stage).disabled=businessMap.scale<=1;
  updateBusinessMapLabels();
}
function updateBusinessMapLabels() {
  const stage=$('.business-map-stage');
  if(!stage) return;
  const viewport=stage.getBoundingClientRect();
  const occupied=Array.from(stage.querySelectorAll('.business-map-plate,.business-map-overlay'),element=>element.getBoundingClientRect());
  for(const marker of stage.querySelectorAll('.business-landmark')) {
    const box=marker.getBoundingClientRect();
    const clipped=box.left<viewport.left||box.right>viewport.right||box.top<viewport.top||box.bottom>viewport.bottom;
    const overlap=occupied.some(other=>box.left<other.right&&box.right>other.left&&box.top<other.bottom&&box.bottom>other.top);
    const hidden=clipped||overlap;
    marker.classList.toggle('map-label-obscured',hidden);
    if(!hidden) occupied.push(box);
  }
}
window.addEventListener('resize',updateBusinessMapLabels);
const voiceDockVisible=()=>state.ws==='home'||state.ws==='tidymamas';
const dockClockFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
let dockWeather={temperature:null,condition:'',nextUpdate:0};
function updateDockStatus(now=new Date()) {
  const time=$('.dock-local-time');
  if(time) {
    time.dateTime=now.toISOString();
    time.textContent=dockClockFormat.format(now)+' ET';
  }
  const weather=$('.dock-weather');
  if(weather) {
    weather.textContent=dockWeather.temperature===null?'CLE · —':'CLE '+dockWeather.temperature+'°F';
    weather.title=dockWeather.condition||'Cleveland weather unavailable';
    weather.setAttribute('aria-label',weather.title+(dockWeather.temperature===null?'':', '+dockWeather.temperature+' degrees Fahrenheit'));
  }
}
async function refreshDockWeather() {
  if(!voiceDockVisible()||document.hidden||Date.now()<dockWeather.nextUpdate) return;
  dockWeather.nextUpdate=Date.now()+60000;
  try {
    const url='https://api.open-meteo.com/v1/forecast?latitude=41.4993&longitude=-81.6944&current=temperature_2m,weather_code&temperature_unit=fahrenheit';
    const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(8000)});
    if(!response.ok) throw new Error('Weather unavailable');
    const {current}=await response.json();
    if(!Number.isFinite(current?.temperature_2m)) throw new Error('Weather unavailable');
    const code=current.weather_code;
    const condition=code===0?'Clear':code<=2?'Partly cloudy':code===3?'Overcast':code<=48?'Fog':code<=57?'Drizzle':code<=67?'Rain':code<=77?'Snow':code<=82?'Showers':code<=86?'Snow showers':'Thunderstorms';
    dockWeather={temperature:Math.round(current.temperature_2m),condition,nextUpdate:Date.now()+15*60000};
  } catch {
    if(!dockWeather.condition) dockWeather.condition='Cleveland weather unavailable';
    else if(!dockWeather.condition.endsWith(' · last update')) dockWeather.condition+=' · last update';
  }
  updateDockStatus();
}
function dockSwitch(key,label,on) {
  return click('toggle:'+key,'<span>'+label+'</span><i aria-hidden="true"></i>','dock-switch','role="switch" aria-label="'+label+'" aria-checked="'+on+'"');
}
const dockVoice={active:false,error:false,tag:'VOICE //',text:'',timer:0};
function voiceDock() {
  const bars='<span class="dock-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  return '<footer class="jarvis-dock" aria-label="Jarvis dock">'+orbitDial(click,icon,escape)+
    '<div class="transcript-hud" role="status"><span class="transcript-tag"></span><span class="transcript-text"></span></div>'+
    '<div class="dock-main"><div class="dock-telemetry"><time class="dock-local-time"></time><a class="dock-weather" href="https://open-meteo.com/" title="Cleveland weather by Open-Meteo"></a></div>'+
    click('dock-voice',bars+icon('mic',17)+'<span class="talk-label">Talk to Jarvis</span>'+bars,'jarvis-talk-btn','aria-pressed="false"')+
    '<div class="dock-controls"><div class="dock-switches">'+dockSwitch('motion','Motion',state.motion)+dockSwitch('haptic','Haptics',state.haptic)+'</div>'+click('detail:command',icon('command',18),'mini','aria-label="Type a command"')+'</div></div></footer>';
}
function syncVoiceDock() {
  // The bottom dock was removed by the owner redesign (Dec 7); the City /
  // Core voice button carries the same state, so sync whatever is mounted.
  const dock=$('.jarvis-dock');
  if(dock) {
    const button=$('.jarvis-talk-btn',dock);
    button.classList.toggle('listening',dockVoice.active);
    button.setAttribute('aria-pressed',String(dockVoice.active));
    $('.talk-label',dock).textContent=dockVoice.active?'Listening':'Talk to Jarvis';
    const ticker=$('.transcript-hud',dock);
    ticker.classList.toggle('visible',Boolean(dockVoice.text));
    ticker.classList.toggle('error',dockVoice.error);
    $('.transcript-tag',ticker).textContent=dockVoice.tag;
    const transcript=$('.transcript-text',ticker);
    transcript.textContent=dockVoice.text;
    transcript.title=dockVoice.text;
  }
  const coreButton=$('.core-voice-button');
  if(coreButton){
    coreButton.setAttribute('aria-pressed',String(dockVoice.active));
    $('[data-core-voice-label]',coreButton).textContent=dockVoice.active?'Listening':'Talk to Jarvis';
  }
}
function voiceMessage(tag,text,error=false) {
  clearTimeout(dockVoice.timer);
  Object.assign(dockVoice,{tag,text,error});
  syncVoiceDock();
}
function expireVoiceMessage() {
  clearTimeout(dockVoice.timer);
  dockVoice.timer=setTimeout(()=>voiceMessage('VOICE //',''),4500);
}
function voiceCommand(text) {
  const command=text.toLowerCase();
  const key=/terminal/.test(command)?'terminal':/key tower/.test(command)?'key':/public square|two hundred|200/.test(command)?'public':/overview|downtown/.test(command)?'overview':null;
  if(key) {
    state.landmark=key;
    if(state.ws==='tidymamas'&&key!=='overview') {
      const target=landmarkNodes[key][2];
      setRoute('tidymamas',target.split('/')[1]);
      detail(target);
    } else if(key==='overview'&&state.ws==='tidymamas') {
      setRoute('tidymamas','overview');
    } else {
      render();
      notify(landmarkNodes[key][0]);
    }
  } else routeIntent(text);
}
let speechSession;
const speechErrors={
  'not-allowed':'Microphone blocked. Check your browser’s permissions.',
  'service-not-allowed':'Speech recognition is blocked in this browser.',
  'no-speech':'No speech detected. Try again.',
  network:'Speech recognition needs a network connection.'
};
function startSpeech(surface,handlers) {
  if(speechSession) return;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition) {
    handlers.error('Speech recognition unavailable here. Type a command instead.');
    handlers.end();
    return;
  }
  let session;
  const finish=()=>{
    if(session&&speechSession!==session) return;
    speechSession=null;
    handlers.end();
  };
  try {
    const instance=new Recognition();
    session={instance,surface};
    speechSession=session;
    instance.lang='en-US';
    instance.continuous=false;
    instance.interimResults=true;
    instance.onstart=()=>{if(speechSession===session) handlers.start();};
    instance.onaudiostart=()=>{if(speechSession===session) handlers.audio?.(session);};
    instance.onresult=event=>{
      if(speechSession!==session) return;
      const items=Array.from(event.results);
      const text=items.map(item=>item[0].transcript).join(' ').trim();
      const final=items.length>0&&items.every(item=>item.isFinal);
      if(final&&session.finalSent) return;
      if(final) session.finalSent=true;
      handlers.result(text,final);
    };
    instance.onerror=event=>{
      if(speechSession===session) handlers.error(speechErrors[event.error]||'Could not transcribe. Try again.');
    };
    instance.onend=finish;
    instance.start();
  } catch {
    handlers.error('Could not start the microphone. Try again.');
    finish();
  }
}
function stopSpeech(surface) {
  if(speechSession?.surface!==surface) return;
  const instance=speechSession.instance;
  try {instance.stop();} catch {
    try {instance.abort();} catch {instance.onend();}
  }
}
function toggleDockVoice() {
  if(speechSession?.surface==='dock') {stopSpeech('dock');return;}
  if(speechSession) return;
  voiceMessage('VOICE //','Starting microphone…');
  startSpeech('dock',{
    start(){dockVoice.active=true;voiceMessage('VOICE //','Listening for command…');},
    result(text,final){
      voiceMessage(final?'CMD //':'LIVE //',text);
      if(final&&text) voiceCommand(text);
    },
    error(message){dockVoice.active=false;voiceMessage('VOICE //',message,true);},
    end(){dockVoice.active=false;syncVoiceDock();expireVoiceMessage();}
  });
}

const orbitSize=7800;
const orbitItems=read('orbit-items',{home:[],tidymamas:[]});
const orbitViews={};
// Start each page load at the owner-approved panoramic zoom. Manual zoom remains available for the session.
const orbitZooms=Object.create(null);
const DEFAULT_ORBIT_ZOOM=0.48;
const zoomKey=ws=>(phoneOrbit.matches?'phone:':'desktop:')+ws;
const savedZoom=ws=>{const n=orbitZooms[zoomKey(ws)];return typeof n==='number'&&Number.isFinite(n)&&n>=.18&&n<=1.4?n:undefined;};
const phoneOrbit=matchMedia('(max-width: 700px)');
const phoneView=()=>phoneOrbit.matches;
let orbitLayout=read('orbit-layout-v2',null);
let bridgeOpen=false, bridgeForceWide=false;
const bridgeHome=()=>state.ws==='home';
const bridgeDocked=()=>bridgeHome()&&!bridgeOpen;
const stackedOrbit=()=>orbitLayout==='stacked'&&!(bridgeHome()&&bridgeOpen&&bridgeForceWide);
const orbitZoom=()=>phoneView()?1:(stackedOrbit()?1:(savedZoom(state.ws)??DEFAULT_ORBIT_ZOOM));
const orbitMinZoom=view=>Math.max(.18,(view.clientWidth+80)/orbitSize);
const orbitSizes=[116,164,224];
let orbitEdit=false, orbitPlace=null, orbitDrag, orbitFrame=0;
const orbitWrap=value=>((value%orbitSize)+orbitSize)%orbitSize;
const orbitEnabled=()=>voiceDockVisible();
const orbitList=()=>orbitItems[state.ws]??(orbitItems[state.ws]=[]);
const orbitWidgets={
  telemetry:['Core telemetry','telemetry',()=>offline()?'Offline':'Online'],
  routes:['Route forecast','routes',()=>stopsText()],
  forecast:['Revenue outlook','forecast',()=>money(live.next7Booked)],
  triage:['Needs Your Eyes','triage',()=>pending().length],
  bookings:['Bookings','business/bookings',()=>records.bookings.length],
  clients:['Clients','business/clients',()=>records.clients.length],
  money:['Money','business/money',()=>money(live.todayCollected)],
  week:['Krista’s Week','business/week',()=>records.week.length],
  leads:['Leads','business/leads',()=>records.leads.length],
  open:['Open Items','business/open',()=>records.open.filter((_,i)=>state.changes['open'+i]!=='Complete').length],
  social:['Posting Calendar','business/social',()=>currentSocial().filter(post=>post.status==='Scheduled').length],
  queue:['Offline queue','queue',()=>state.queue.length],
  clock:['Cleveland clock','orbit-reading/clock',()=>dockClockFormat.format(new Date())+' ET'],
  network:['Connectivity','orbit-reading/network',()=>navigator.onLine?'Online':'Offline'],
  motion:['Motion','ws-settings',()=>state.motion?'On':'Off'],
  haptics:['Haptics','ws-settings',()=>state.haptic?'On':'Off'],
  muse:['Muse status','ws-muse',()=>getFeed('muse',ownerData).label],
  signals:['Signal Lab','signal-lab',()=>channels[state.channel][0]],
  publishing:['Publishing Queue','publish-queue',()=>currentSocial().filter(post=>post.status!=='Scheduled').length],
  weather:['Cleveland weather','orbit-reading/weather',()=>dockWeather.temperature===null?'Unavailable':dockWeather.temperature+'°F']
};
function orbitSave(){save('orbit-items',orbitItems);}
function orbitLibrary(){
  return '<p class="muted">Choose a widget, then tap anywhere around the cockpit to place it.</p><div class="orbit-library">'+
    Object.entries(orbitWidgets).map(([id,[name]])=>click('orbit-choose:'+id,name+' '+arrow,'mini')).join('')+'</div>';
}
function orbitCard(item) {
  const [name,detailKey,value]=orbitWidgets[item.type];
  const action=detailKey.startsWith('ws-')?'ws:'+detailKey.slice(3):'detail:'+detailKey;
  const label='<span>'+name+'</span><strong data-orbit-reading="'+item.type+'">'+escape(value())+'</strong>';
  return '<article class="glass orbit-widget" data-orbit-id="'+item.id+'" style="--orbit-card-width:'+orbitSizes[item.size]+'px">'+
    (orbitEdit?'<div class="orbit-drag-label">'+label+'</div><div class="orbit-widget-controls">'+
      [0,1,2].map(i=>click('orbit-size:'+item.id+'/'+i,['S','M','L'][i],'mini','aria-label="'+['Small','Medium','Large'][i]+' widget" aria-pressed="'+(item.size===i)+'"')).join('')+
      click('orbit-remove:'+item.id,'×','mini','aria-label="Remove '+name+'"')+'</div>':click(action,label,'orbit-widget-open','aria-label="Open '+name+'"'))+'</article>';
}
function orbitMarkup(scene) {
  const stacked=stackedOrbit();
  // Owner redesign (Dec 7): the orbit toolbar row and the sector tab strip
  // are removed from the room. Their controls live in Settings
  // (preferences()); sector navigation is swipe/drag on the view itself.
  return '<section class="orbit-room '+(orbitEdit?'orbit-edit ':'')+(orbitPlace?'orbit-placing':'')+'" data-layout="'+(stacked?'stacked':'orbit')+'"'+(bridgeHome()?' data-bridge-mode="'+(bridgeOpen?'expanded':'docked')+'"':'')+' aria-label="360 degree workspace">'+
    (bridgeHome()?bridgeMarkup(sectorUI(),!offline(),ownerData.sourceHealth==='observed')+bridgeReturnMarkup(click):'')+
    '<div class="orbit-view" data-orbit-workspace="'+state.ws+'" tabindex="0" aria-label="Swipe or use the arrow keys to pan around the cockpit"><div class="orbit-track">'+
    '<div class="orbit-cockpit" data-orbit-x="0"><div class="md-bridge-frame orbit-core-frame">'+
    desktopHeader(sectors[0],state.ws==='tidymamas'?'TidyMamas Cleveland':'Cleveland command · 000°',sectorUI())+
    desktopMetrics(['today-upcoming','today-completed','active-clients','booked-today'],ownerData,sectorUI())+
    scene+orbitSystem.panel(sectors[0])+'</div></div>'+
    sectors.slice(1).map(s=>renderSector(s,ownerData,sectorUI(),orbitSystem.panel(s))).join('')+
    orbitList().filter(item=>Object.hasOwn(orbitWidgets,item.type)).map(orbitCard).join('')+'</div></div></section>';
}
function orbitUpdateReadings() {
  for(const node of document.querySelectorAll('[data-orbit-reading]')) {
    const value=String(orbitWidgets[node.dataset.orbitReading][2]());
    if(node.textContent!==value)node.textContent=value;
  }
}
function orbitPosition(view) {
  const scale=orbitZoom();
  view.dataset.orbitScale=String(scale);
  const midpoint=(view.scrollLeft+view.clientWidth/2)/scale;
  const cockpit=$('.orbit-cockpit',view);
  const stacked=stackedOrbit();
  const active=sectorAt(midpoint,orbitSize);
  const track=$('.orbit-track',view);
  if(stacked)track.style.setProperty('--orbit-stack-width',Math.min(560,view.clientWidth)+'px');
  else track.style.removeProperty('--orbit-stack-width');
  const center=Math.round(midpoint/orbitSize)*orbitSize;
  cockpit.toggleAttribute('data-facing',active.id==='front');
  cockpit.toggleAttribute('inert',stacked&&active.id!=='front');
  cockpit.classList.toggle('orbit-inactive-stack',stacked&&active.id!=='front');
  cockpit.style.width=phoneView()?view.clientWidth+'px':'';
  cockpit.style.left=(center-cockpit.offsetWidth/2)*scale+'px';
  cockpit.style.transform='scale('+scale+')';
  let sectorHeight=0;
  for(const node of view.querySelectorAll('[data-orbit-sector]')){
    const x=Number(node.dataset.orbitX);
    const width=phoneView()?view.clientWidth:(stacked?Math.min(560,view.clientWidth):1180);
    const facing=node.dataset.orbitSector===active.id;
    const visible=!stacked||facing;
    node.toggleAttribute('data-facing',facing);
    node.toggleAttribute('inert',!visible);
    node.classList.toggle('orbit-inactive-stack',!visible);
    node.style.width=width+'px';
    node.style.left=(x+Math.round((midpoint-x)/orbitSize)*orbitSize-width/2)*scale+'px';
    node.style.transform='scale('+scale+')';
    if(visible)sectorHeight=Math.max(sectorHeight,node.offsetHeight);
  }
  orbitSystem.navigate(active.id);
  const dial=$('.orbit-dial');
  if(dial){
    dial.style.setProperty('--turn',(-midpoint/orbitSize*360)+'deg');
    if(dial.dataset.active!==active.id){
      dial.dataset.active=active.id;
      for(const button of dial.querySelectorAll('[data-dial-sector]')){
        if(button.dataset.dialSector===active.id)button.setAttribute('aria-current','true');
        else button.removeAttribute('aria-current');
      }
      for(const group of dial.querySelectorAll('[data-dial-shortcuts]')){
        const focusWouldHide=group.contains(document.activeElement);
        group.hidden=group.dataset.dialShortcuts!==active.id;
        if(group.hidden&&focusWouldHide)dial.querySelector('[aria-current=true]').focus({preventScroll:true});
      }
      dial.querySelector('.orbit-dial-name').textContent=active.shortName||active.name;
    }
  }
  const menu=$('.orbit-sector-menu');
  if(menu){
    if(menu.dataset.active!==active.id){
      menu.dataset.active=active.id;
      const tabs=[...menu.querySelectorAll('[data-sector-tab]')];
      const index=sectors.indexOf(active);
      for(const tab of tabs){
        const i=sectors.findIndex(s=>s.id===tab.dataset.sectorTab);
        tab.style.order=String((i-index+sectors.length)%sectors.length);
        if(tab.dataset.sectorTab===active.id)tab.setAttribute('aria-current','true');else tab.removeAttribute('aria-current');
      }
      const focused=document.activeElement;
      tabs.sort((a,b)=>Number(a.style.order)-Number(b.style.order));
      for(const tab of tabs)menu.append(tab);
      if(tabs.includes(focused))focused.focus({preventScroll:true});
      menu.scrollLeft=0;
    }
  }
  const items=orbitList();
  for(const node of view.querySelectorAll('.orbit-widget')) {
    const item=items.find(entry=>entry.id===node.dataset.orbitId);
    if(!item) continue;
    const base=item.x+Math.round((midpoint-item.x)/orbitSize)*orbitSize;
    node.style.left=base*scale+'px';
    node.style.top=item.y*scale+'px';
    node.style.transform='scale('+scale+')';
  }
  track.style.height='calc('+Math.max(270,Math.max(stacked&&active.id!=='front'?0:cockpit.offsetHeight,sectorHeight,...((stacked||phoneView())?[]:items.map(item=>item.y+135)))*scale)+'px + env(safe-area-inset-bottom, 0px))';
  track.style.width=orbitSize*3*scale+'px';
  // Two identical panoramas per turn keep the carry-over exact when the scroll view recenters.
  track.style.setProperty('--station-tile-width',(orbitSize*scale/2)+'px');
  const bearing=Math.floor(orbitWrap(midpoint)/orbitSize*360);
  // The bearing/zoom readouts moved to Settings with the toolbar; they only
  // exist in the DOM while that surface is open, so update them if present.
  const readout=$('.orbit-bearing');
  if(readout) {
    const formatted=String(bearing).padStart(3,'0')+'°';
    if(readout.textContent!==formatted) readout.textContent=formatted;
  }
  const zoomReadout=$('.orbit-zoom-value');
  if(zoomReadout) zoomReadout.textContent=Math.round(scale*100)+'%';
  const zoomOut=$('[data-action="orbit-zoom:out"]');
  if(zoomOut) zoomOut.disabled=scale<=orbitMinZoom(view);
  const zoomIn=$('[data-action="orbit-zoom:in"]');
  if(zoomIn) zoomIn.disabled=scale>=1.4;
}
function orbitInit() {
  const view=$('.orbit-view');
  if(!view||bridgeDocked()) return;
  if(!stackedOrbit())orbitZooms[zoomKey(state.ws)]=Math.max(orbitMinZoom(view),orbitZoom());
  $('.orbit-track',view).style.width=orbitSize*3*orbitZoom()+'px';
  view.scrollLeft=(orbitSize+(orbitViews[state.ws]??0))*orbitZoom()-view.clientWidth/2;
  orbitRestId=(sectors.find(s=>s.x===(orbitViews[state.ws]??0))||sectors[0]).id;
  orbitPosition(view);
  orbitUpdateReadings();
}
document.addEventListener('scroll',event=>{
  const view=event.target;
  if(!view.matches?.('.orbit-view')||view.closest('[data-bridge-mode="docked"]')) return;
  if(orbitFrame) cancelAnimationFrame(orbitFrame);
  orbitFrame=requestAnimationFrame(()=>{
    if(!view.isConnected) return;
    const scale=stackedOrbit()?1:(savedZoom(view.dataset.orbitWorkspace)??DEFAULT_ORBIT_ZOOM);
    const span=orbitSize*scale;
    const midpoint=view.scrollLeft+view.clientWidth/2;
    if(midpoint<span*.5) view.scrollLeft+=span;
    if(midpoint>span*2.5) view.scrollLeft-=span;
    orbitPosition(view);
    orbitViews[view.dataset.orbitWorkspace]=orbitWrap((view.scrollLeft+view.clientWidth/2)/scale);
    // Phone view: when scrolling settles, page to a sector so a section
    // always lands fully in frame (one section per screen). A stop near a
    // sector centre lands on that sector; a stop in between pages one
    // sector in the drag direction once past a small threshold, and falls
    // back to the resting sector below it.
    if(phoneView()&&!layer.open&&!orbitDrag&&!orbitPlace&&!orbitEdit&&!activePinch&&!stackedSwipe&&!cockpitMouseDrag){
      clearTimeout(view._phoneSnap);
      view._phoneSnap=setTimeout(()=>{
        if(!view.isConnected||!phoneView()||layer.open) return;
        const mid=(view.scrollLeft+view.clientWidth/2)/orbitZoom();
        const deltaTo=(x)=>((mid-x+orbitSize/2)%orbitSize+orbitSize)%orbitSize-orbitSize/2;
        const nearest=sectorAt(mid,orbitSize);
        if(Math.abs(deltaTo(nearest.x))<=30){orbitGoTo(nearest);return;}
        const rest=sectors.find(s=>s.id===orbitRestId)||sectors[0];
        const rd=deltaTo(rest.x);
        const step=rd>160?1:rd<-160?-1:0;
        orbitGoTo(sectors[(sectors.indexOf(rest)+step+sectors.length)%sectors.length]);
      },180);
    }
  });
},true);
window.addEventListener('resize',orbitInit);
phoneOrbit.addEventListener('change',()=>{if(orbitLayout===null&&orbitEnabled())render();});
// Muse's owner-gated projection can update the existing shell without resetting bearing.
let sectorRefreshPending=false;
const refreshSectors=()=>{
  if(ownerData.ownerLocked()||document.hidden||!sectorRefreshPending||activePinch||orbitDrag||orbitPlace||orbitEdit||layer.open)return;
  sectorRefreshPending=false;
  render();
};
window.addEventListener('jarvis:orbit-feeds',()=>{orbitSystem.feedsChanged();workbenches.observe();sectorRefreshPending=true;refreshSectors();});
layer.addEventListener('close',()=>queueMicrotask(refreshSectors));
function setOrbitZoom(view,requested,focal=view.clientWidth/2,world=(view.scrollLeft+focal)/orbitZoom()) {
  if(stackedOrbit()||phoneView())return;
  orbitZooms[zoomKey(state.ws)]=Math.max(orbitMinZoom(view),Math.min(1.4,requested));
  $('.orbit-track',view).style.width=orbitSize*3*orbitZoom()+'px';
  view.scrollLeft=world*orbitZoom()-focal;
  orbitViews[state.ws]=orbitWrap((view.scrollLeft+view.clientWidth/2)/orbitZoom());
  orbitPosition(view);
}
let activePinch;
function pinchPoint(touches) {
  const [a,b]=Array.from(touches);
  return {
    distance:Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY),
    x:(a.clientX+b.clientX)/2,
    y:(a.clientY+b.clientY)/2
  };
}
function mapLocalPoint(stage,point) {
  const bounds=stage.getBoundingClientRect();
  return {
    x:(point.x-bounds.left)/bounds.width*stage.clientWidth-stage.clientWidth/2,
    y:(point.y-bounds.top)/bounds.height*stage.clientHeight-stage.clientHeight/2
  };
}
function endPinch() {
  if(!activePinch) return;
  cancelAnimationFrame(activePinch.frame);
  if(activePinch.stage) {
    activePinch.stage.classList.remove('map-pinching');
    if(activePinch.stage.isConnected) paintBusinessZoom(activePinch.stage);
  }
  activePinch=undefined;
}
document.addEventListener('touchstart',event=>{
  if(event.touches.length!==2) {endPinch();return;}
  const point=pinchPoint(event.touches);
  if(point.distance<1) return;
  const target=document.elementFromPoint(point.x,point.y);
  const view=target?.closest('.orbit-view');
  if(!view) return;
  stackedSwipe=null;
  endPinch();
  if(event.cancelable) event.preventDefault();
  const stage=target.closest('.business-map-stage');
  if(stage) {
    stage.classList.add('map-pinching');
    activePinch={view,stage,point,origin:mapLocalPoint(stage,point),start:{...businessMap},frame:0};
  } else {
    activePinch={view,point,zoom:orbitZoom(),world:(view.scrollLeft+point.x-view.getBoundingClientRect().left)/orbitZoom(),frame:0};
  }
},{passive:false});
document.addEventListener('touchmove',event=>{
  const pinch=activePinch;
  if(!pinch||event.touches.length!==2||!pinch.view.isConnected) return;
  if(event.cancelable) event.preventDefault();
  const point=pinchPoint(event.touches);
  const ratio=point.distance/pinch.point.distance;
  if(!pinch.stage) {
    if(stackedOrbit())return;
    setOrbitZoom(pinch.view,pinch.zoom*ratio,point.x-pinch.view.getBoundingClientRect().left,pinch.world);
    return;
  }
  const current=mapLocalPoint(pinch.stage,point);
  zoomBusinessMap(pinch.stage,pinch.start.scale*ratio,pinch.start,pinch.origin.x,pinch.origin.y,current.x,current.y);
  if(!pinch.frame) pinch.frame=requestAnimationFrame(()=>{
    pinch.frame=0;
    if(pinch.stage.isConnected) paintBusinessZoom(pinch.stage);
  });
},{passive:false});
document.addEventListener('touchend',event=>{if(event.touches.length<2) endPinch();});
document.addEventListener('touchcancel',endPinch);
document.addEventListener('gesturestart',event=>{
  if(event.target.closest('.orbit-view')&&event.cancelable)event.preventDefault();
},{passive:false});
function orbitAdd(event) {
  if(!orbitPlace) return;
  const view=event.target.closest('.orbit-view');
  if(!view) return;
  const rect=view.getBoundingClientRect();
  const width=orbitSizes[1];
  const x=orbitWrap((view.scrollLeft+event.clientX-rect.left)/orbitZoom()-width/2);
  const y=Math.max(6,(event.clientY-rect.top)/orbitZoom()-35);
  orbitList().push({id:crypto.randomUUID?.()??String(Date.now()),type:orbitPlace,x,y,size:1});
  orbitPlace=null;
  orbitSave();
  detent();
  render();
}
document.addEventListener('click',event=>{
  if(!orbitPlace||!event.target.closest('.orbit-view')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  orbitAdd(event);
},true);
document.addEventListener('pointerdown',event=>{
  const card=event.target.closest('.orbit-widget');
  if(!orbitEdit||orbitPlace||!card||event.target.closest('button')||event.button!==0) return;
  const item=orbitList().find(entry=>entry.id===card.dataset.orbitId);
  card.setPointerCapture(event.pointerId);
  orbitDrag={pointer:event.pointerId,card,item,x:event.clientX,y:event.clientY,ox:item.x,oy:item.y};
  card.classList.add('dragging');
});
document.addEventListener('pointermove',event=>{
  if(orbitDrag?.pointer!==event.pointerId) return;
  const {card,item,x,y,ox,oy}=orbitDrag;
  const view=card.closest('.orbit-view');
  item.x=orbitWrap(ox+(event.clientX-x)/orbitZoom());
  item.y=Math.max(0,oy+(event.clientY-y)/orbitZoom());
  orbitPosition(view);
});
function orbitEnd(event) {
  if(orbitDrag?.pointer!==event.pointerId) return;
  orbitDrag.card.classList.remove('dragging');
  if(event.type==='pointercancel') Object.assign(orbitDrag.item,{x:orbitDrag.ox,y:orbitDrag.oy});
  orbitSave();
  orbitPosition(orbitDrag.card.closest('.orbit-view'));
  orbitDrag=null;
}
// Mouse-only background drag: touch remains on the original native scroll and pinch controller.
let cockpitMouseDrag;
document.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='mouse'||event.button!==0||orbitEdit||orbitPlace)return;
  const view=event.target.closest('.orbit-view');
  if(!view||stackedOrbit()||event.target.closest('button,a,input,select,textarea,[contenteditable],.business-map-stage,.orbit-widget'))return;
  cockpitMouseDrag={view,id:event.pointerId,x:event.clientX,left:view.scrollLeft,moved:false};
});
document.addEventListener('pointermove',event=>{
  const drag=cockpitMouseDrag;
  if(!drag||drag.id!==event.pointerId||!drag.view.isConnected)return;
  if(!drag.moved&&Math.abs(event.clientX-drag.x)<5)return;
  if(!drag.moved){drag.moved=true;drag.view.setPointerCapture(event.pointerId);drag.view.classList.add('orbit-mouse-dragging');}
  drag.view.scrollLeft=drag.left-(event.clientX-drag.x);
});
function stopCockpitMouse(event){
  if(!cockpitMouseDrag||cockpitMouseDrag.id!==event.pointerId)return;
  cockpitMouseDrag.view.classList.remove('orbit-mouse-dragging');cockpitMouseDrag=null;
}
document.addEventListener('pointerup',stopCockpitMouse);
document.addEventListener('pointercancel',stopCockpitMouse);
document.addEventListener('lostpointercapture',stopCockpitMouse);
document.addEventListener('pointerup',orbitEnd);
document.addEventListener('pointercancel',orbitEnd);
document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!event.repeat){
    event.preventDefault();
    detail('search');
    return;
  }
  if(event.key==='Enter'&&event.target.matches('[data-jarvis-search]')){
    event.preventDefault();
    $('.orbit-search-result',layer)?.click();
    return;
  }
  if(!event.target.matches('.orbit-view')) return;
  if(event.key==='Enter'&&orbitPlace) {
    event.preventDefault();
    const rect=event.target.getBoundingClientRect();
    orbitAdd({target:event.target,clientX:rect.left+rect.width/2,clientY:rect.top+125});
    return;
  }
  if(!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  if(stackedOrbit())stepOrbit(event.key==='ArrowLeft'?-1:1);
  else event.target.scrollLeft+=event.key==='ArrowLeft'?-160:160;
});

let stackedSwipe;
document.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'||!event.isPrimary||!(stackedOrbit()||phoneView())||orbitEdit||
    !event.target.closest('.orbit-view')||event.target.closest('.business-map-stage'))return;
  const view=event.target.closest('.orbit-view');
  stackedSwipe={id:event.pointerId,x:event.clientX,y:event.clientY,from:view?sectorAt((view.scrollLeft+view.clientWidth/2)/orbitZoom(),orbitSize):null};
});
document.addEventListener('pointerup',event=>{
  if(stackedSwipe?.id!==event.pointerId)return;
  const dx=event.clientX-stackedSwipe.x,dy=event.clientY-stackedSwipe.y;
  const from=stackedSwipe.from;
  stackedSwipe=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy)){
    // Phone view: one swipe pages exactly one sector from where the swipe
    // started, even if native scrolling already moved the view mid-swipe.
    if(phoneView()&&from)orbitGoTo(sectors[(sectors.indexOf(from)+(dx>0?-1:1)+sectors.length)%sectors.length]);
    else stepOrbit(dx>0?-1:1);
  }
});
document.addEventListener('pointercancel',event=>{if(stackedSwipe?.id===event.pointerId)stackedSwipe=null;});
// Sector navigation without the removed tab strip: scroll the orbit view
// to the sector exactly as the tab buttons did (they dispatched this same
// orbit-sector scroll). Used by the action case, stepOrbit (swipe/arrows),
// voice/text intents and cross-sector links.
let orbitRestId='front';
function orbitGoTo(sector){
  if(!sector)return;
  orbitRestId=sector.id;
  if(!orbitEnabled())setRoute('home');
  const view=$('.orbit-view');
  if(!view)return;
  if(layer.open)layer.close();
  const scale=orbitZoom(),mid=(view.scrollLeft+view.clientWidth/2)/scale;
  const target=sector.x+Math.round((mid-sector.x)/orbitSize)*orbitSize;
  orbitViews[state.ws]=sector.x;
  view.scrollLeft=target*scale-view.clientWidth/2;
  orbitPosition(view);
  if(stackedOrbit()&&view.getBoundingClientRect().top<0)view.scrollIntoView({block:'start'});
}
function stepOrbit(direction){
  const view=$('.orbit-view');
  const active=view?sectorAt((view.scrollLeft+view.clientWidth/2)/orbitZoom(),orbitSize):sectors[0];
  const index=sectors.indexOf(active);
  orbitGoTo(sectors[(index+direction+sectors.length)%sectors.length]);
}

function render() {
  if(ownerData.ownerLocked())return;
  if(!bridgeHome()){bridgeOpen=false;bridgeForceWide=false;}
  const biz = state.ws==='tidymamas';
  const id = biz?state.biz:state.design;
  const mode=(biz?bizThemes:appThemes)[id-1];
  const route=workspaces.find(([key])=>key===state.ws);
  document.body.dataset.scene=(biz?'b':'j')+id;
  const atlasHome=!biz&&id===1&&state.ws==='home';
  const priorView=$('.orbit-view');
  if(priorView&&!priorView.closest('[data-bridge-mode="docked"]')) {
    const workspace=priorView.dataset.orbitWorkspace;
    orbitViews[workspace]=orbitWrap((priorView.scrollLeft+priorView.clientWidth/2)/(Number(priorView.dataset.orbitScale)||1));
  }
  endPinch();
  document.body.toggleAttribute('data-atlas-home',atlasHome);
  document.body.toggleAttribute('data-voice-dock',voiceDockVisible());
  applyLook();
  document.body.dataset.state=offline()?'offline':pending().length?'alert':'ready';
  document.body.classList.toggle('reduce',!state.motion);
  const renderWidget = key => {
    if(key==='routes') return tile('routes','Route forecast',stopsText(),live.todayWindow||'No cleans today','route');
    if(key==='triage') return tile('triage','Needs Your Eyes',String(pending().length).padStart(2,'0'),'Priority items to review','eye','attention');
    const [value,name,hint,symbol]=bizMeta()[key];
    return tile('business/'+key,name,value,hint,symbol);
  };
  const scene=atlasHome?renderCoreDesktop(ownerData,sectorUI(),{
    atlas:atlasMarkup(true),attention:alertWidget(),online:!offline(),wave
  }):renderScene({
    id,biz,workspace:state.ws==='home'?'home':route[1],panel:state.panel,label,
    workspaceLinks:nav(),sectionLinks:sectionNav(),records:recordWidget,
    routes:routeForecast(),forecast:forecast(),triage:alertWidget(),
    signalLab:id===3&&!biz?signalLab():'', publishingQueue:id===4&&biz?publishingQueue():'',
    observedSeries:ownerData.sourceHealth==='unavailable'?[]:live.chartSeries,clients:records.clients,leads:records.leads,gauges:live.gauges,chronosTimes:live.todayTimeline,wave,widget:renderWidget,
    atlas:biz&&id!==1?atlasMarkup():'',
    businessMap:biz&&id===1?businessMapMarkup():'',
    queueCount:state.queue.length,online:!offline(),
    detail:(key,markup,cls)=>click('detail:'+key,markup,cls),
    route:(key,markup,cls)=>click('ws:'+key,markup,cls),
    section:(key,markup,cls)=>click('biz:'+key,markup,cls,state.panel===key?'aria-current="page"':''),
    body:!biz&&state.ws!=='home'?workspacePage():''
  });
  // Owner redesign (Dec 7): the top header bar and the bottom Jarvis dock
  // are removed from the shell. Their controls live in Settings
  // (preferences()); the sector panels keep their own rows and buttons.
  app.innerHTML='<div class="new-shell">'+(orbitEnabled()?orbitMarkup(scene):scene)+
    (biz&&id===1?'<div class="business-aerial-credit"><a href="https://commons.wikimedia.org/wiki/File:Downtown_Cleveland_Aerial_II_(17066692698).jpg">Aerial photo: formulanone</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a> · Blue tint and crop</div>':'')+
    '</div>';
  syncVoiceDock();
  orbitSystem.bind(app);
  bindInstruments(app,state.ws,sceneId()+'-'+state.panel);
  workbenches.observe();
  bindBridge(app);
  orbitInit();
  updateBusinessMapLabels();
  updateAtlasClock();
  refreshDockWeather();
}
function routeForecast(expanded=false) {
  return '<section class="glass forecast">'+titlebar('Route forecast','Today’s Cleveland route',expanded?'':click('detail:routes','Full view '+arrow,'mini open-widget'))+'<div class="forecast-value"><strong>'+stopsText()+'</strong><span>'+(live.todayWindow||'No cleans today')+'</span></div>'+chart(expanded,true)+'</section>';
}
function preferences() {
  // Settings surface. The Motion/Haptics switches already lived here as
  // setting() rows on the same toggle: handlers/state as the removed dock
  // switches. Owner redesign (Dec 7): the removed header/toolbar options —
  // Search, voice, Widgets and the view controls — are relocated into the
  // Room controls group below, reusing the exact same data-actions, so the
  // global dispatcher drives them unchanged from Settings.
  return '<section class="detail-stack">'+setting('motion','Motion and touch parallax','Ambient animation and pointer movement',state.motion)+setting('haptic','Haptic micro-detents','Vibrate on supported devices',state.haptic)+setting('offline','Offline preview','Read-only preview; no queued server changes',state.offline)+click('tilt','Enable device tilt','mini')+click('detail:instrument-layout','Instrument customization','mini')+
  '<h3>Room controls</h3><div class="chips">'+
  click('detail:search',icon('search',15)+' Search Jarvis','mini')+
  click('dock-voice',icon('mic',15)+' Talk to Jarvis','mini')+
  click('detail:orbit-library',icon('layers',15)+' Widgets','mini')+
  click('orbit-edit',orbitEdit?'Done editing widgets':'Edit widgets','mini')+
  '</div><div class="chips">'+
  click('orbit-layout',stackedOrbit()?'Orbit view':'Stacked view','mini','aria-label="'+(stackedOrbit()?'Switch to orbit view':'Switch to stacked view')+'"')+
  click('orbit-zoom:out','−','mini orbit-zoom-btn','aria-label="Zoom 360 workspace out"')+
  '<output class="orbit-zoom-value">'+Math.round(orbitZoom()*100)+'%</output>'+
  click('orbit-zoom:in','+','mini orbit-zoom-btn','aria-label="Zoom 360 workspace in"')+
  click('orbit-fit','Fit / Close','mini','aria-label="Toggle full sector overview and close-up"')+
  click('orbit-center','Center','mini')+
  '</div></section>';
}
function setting(key,name,desc,on) {
  return click('toggle:'+key,'<span><strong>'+name+'</strong><small>'+desc+'</small></span><i class="switch '+(on?'on':'')+'"></i>','setting','role="switch" aria-checked="'+on+'"');
}
function commandForm() {
  return '<section class="glass command-box"><form class="intent"><label for="intent-input">Send an intent</label><div><input id="intent-input" name="intent" placeholder="Try “open the posting calendar”" required autocomplete="off"><button class="primary">Route '+arrow+'</button></div></form><div class="voice-area">'+click('voice',icon('mic')+' Hold to speak','mini hold','aria-label="Hold to speak, or press and hold Space"')+wave(21)+'<small class="voice-status">VOICE STANDBY</small></div><div class="chips">'+['Open bookings','Show revenue forecast','Open posting calendar'].map(t=>click('intent:'+t,t,'mini')).join('')+'</div></section>';
}
function routeIntent(value) {
  const t = value.toLowerCase().trim();
  const sector=sectors.find(s=>s.id!=='front'&&(t==='open '+s.name.toLowerCase()||t==='open '+(s.shortName||s.name).toLowerCase()||t==='open '+s.id||t===s.id));
  if(sector){orbitGoTo(sector);return;}
  const keys = [['social',/social|post|publish/],['week',/krista|week schedule/],['leads',/lead|prospect/],['open',/open items|tasks/],['bookings',/book|cleaning schedule/],['clients',/client|customer/],['money',/money|invoice|payment/]];
  const match = keys.find(([,re])=>re.test(t));
  if(/needs your eyes|triage|alert/.test(t)) { detail('triage'); return; }
  if(/sync|refresh/.test(t)) { void refreshOwner(); return; }
  if(match) { setRoute('tidymamas',match[0]); notify('Routed to '+label(match[0])); return; }
  const targets = [['capital',/revenue|forecast|capital|finance/],['operations',/route|crew|operation/],['home',/omega|mission|home/],['tidymamas',/business|tidymamas/],...workspaces.map(([id,name])=>[id,new RegExp(name.toLowerCase())])];
  const found = targets.find(([,re])=>re.test(t));
  if(found) { setRoute(found[0]); notify('Routed to '+label(found[0])); }
  else notify('Try a workspace name or a business section.');
}
let searchQuery='';
const sectorName=id=>{
  const sector=sectors.find(item=>item.id===id);
  return sector?.shortName||sector?.name||'City / Core';
};
function searchItems(){
  const desktops=sectors.map(s=>({title:sectorName(s.id),type:'Desktop',action:'orbit-sector:'+s.id}));
  const modules=[...Object.entries(definitions).map(([id,[title]])=>({title,type:'Module',action:'detail:orbit-module/'+id}))];
  const shared=[...ownerData.orbitRecords.values()].map(r=>({title:r.title,type:r.summary,action:'detail:orbit-record/'+encodeURIComponent(r.id)}));
  return [...desktops,...modules,...shared];
}
function paintOrbitSearch(){
  const tokens=searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches=searchItems().filter(({title,type})=>tokens.every(token=>(title+' '+type).toLowerCase().includes(token)));
  $('.orbit-search-results',layer).innerHTML=matches.slice(0,18).map(item=>click(item.action,'<strong>'+escape(item.title)+'</strong><small>'+escape(item.type)+'</small>','orbit-search-result')).join('');
  $('[data-search-status]',layer).textContent=matches.length>18?'Showing 18 of '+matches.length+' results':matches.length+' results';
}
function attentionPanel(sector){
  const attention=ownerData.orbitAttention.filter(item=>!sector||sector==='front'||item.sectors.includes(sector));
  return '<div class="chips">'+click('sync','Refresh owner dashboard','mini')+'</div><div class="orbit-attention-list">'+(attention.map(item=>{
    const record=ownerData.orbitRecords.get(item.recordKey);
    const origin=sector||'front';
    return '<article class="glass expanded-row"><div><strong>'+escape(item.name)+'</strong><p>'+escape(item.detail)+'</p><small>'+escape(item.date||'Date unavailable')+'</small></div>'+
      (record?click('detail:orbit-record/'+encodeURIComponent(record.id)+'/'+origin,'Open record','mini'):'<a class="mini" href="/admin">Review in owner HQ</a>')+'</article>';
  }).join('')||'<p>No owner dashboard items need attention in this view.</p>')+'</div>';
}
function sharedRecordPanel(record,origin){
  const attention=ownerData.orbitAttention.filter(item=>item.recordKey===record.id);
  const active=sectors.find(s=>s.id===origin)||sectors.find(s=>s.id===$('.orbit-sector-menu')?.dataset.active)||sectors[0];
  const views=[...new Set([record.sector,...attention.flatMap(item=>item.sectors)])];
  return '<section class="glass upgrade-panel"><p>'+escape(record.summary)+'</p>'+
    attention.map(item=>'<p>'+escape(item.detail)+' · '+escape(item.context)+'</p>').join('')+'</section>'+
    '<div class="chips">'+views.map(id=>click('orbit-sector:'+id,'Open '+escape(sectorName(id)),'mini')).join('')+
    click('detail:orbit-system/'+active.id+'/handoff/'+encodeURIComponent(record.id),'Send to a desktop','mini')+
    '<a class="mini" href="/admin">Manage in owner HQ</a></div>';
}
let currentDetail = '';
function detail(id,refresh=false) {
  if(ownerData.ownerLocked())return;
  const [key,sub,index] = id.split('/');
  let title = '', content = '';
  if(key==='search') {
    title='Search Jarvis';
    content='<div class="orbit-search"><label>Desktops, modules, and owner records<input type="search" data-jarvis-search placeholder="Search Jarvis" value="'+escape(searchQuery)+'"></label><div class="orbit-search-results"></div><p role="status" class="muted" data-search-status></p></div>';
  } else if(key==='attention') {
    const sector=sectors.find(item=>item.id===sub);
    title=(sector&&sector.id!=='front'?escape(sector.shortName||sector.name)+' · ':'')+'Needs Attention';
    content=attentionPanel(sector?.id);
  } else if(key==='orbit-record') {
    const record=ownerData.orbitRecords.get(decodeURIComponent(sub));
    title=record?escape(record.title):'Record unavailable';
    content=record?sharedRecordPanel(record,index):'<p>This record is unavailable in the current owner dashboard.</p>';
  } else if(key==='orbit-system') {
    const module=orbitSystem.detail(sub,index,id.split('/')[3]);if(!module)return;({title,content}=module);
  } else if(key==='orbit-module') {
    const legacy=moduleDetail(sub,ownerData,sectorUI());
    if(!legacy)return;
    ({title,content}=workbenches.detail(sub,legacy));
  } else if(key==='instrument-layout') {
    title='Instrument customization';content=instrumentPanel(sectorUI());
  } else if(key==='orbit-library') {
    title='Widgets';
    content=orbitLibrary();
  } else if(key==='orbit-reading'&&Object.hasOwn(orbitWidgets,sub)) {
    title=orbitWidgets[sub][0];
    content='<section class="glass upgrade-panel"><strong data-orbit-reading="'+sub+'">'+escape(orbitWidgets[sub][2]())+'</strong></section>';
  } else if(key==='appearance'&&hasAppearance()) {
    title='Appearance';
    content=appearancePanel();
  } else if(key==='signal-lab') {
    title='Signal Lab';
    content=signalLab(true);
  } else if(key==='publish-queue') {
    title='Publishing Queue';
    content=publishingQueue(true);
  } else if(key==='post-preview') {
    title=currentSocial()[Number(sub)]?.name;
    content=postPreview(Number(sub));
  } else if(key==='workspaces') {
    title='Workspaces';
    content='<nav class="workspace-picker" aria-label="Choose workspace">'+nav()+'</nav>';
  } else if(key==='design') {
    title='Design library';
    content = '<p class="muted">Switch the JARVIS shell and TidyMamas business layout independently.</p>'+[['design','JARVIS',appThemes],['biz','TidyMamas',bizThemes]].map(([type,name,themes])=>'<h3>'+name+'</h3><div class="theme-list">'+themes.map(([n,d],i)=>click('theme:'+type+'/'+(i+1),'<span class="theme-preview preview-'+(type==='biz'?'b':'j')+(i+1)+'"><i></i><i></i><i></i></span><strong>'+n+'</strong><small>'+d+'</small>','glass theme-choice', 'aria-pressed="'+(state[type]===i+1)+'"')).join('')+'</div>').join('');
  } else if(key==='triage') {
    title='Needs Attention';
    content=attentionPanel();
  } else if(key==='forecast'||key==='routes') {
    const route = key==='routes';
    const outlook = route
      ? [['Stops today',String(live.todayCount)],['Booked today',money(live.todayBooked)],['Travel window',live.todayWindow||'—'],['First stop',live.todayTimeline.length?live.todayTimeline[0][0]+' · '+live.todayTimeline[0][1]:'—']]
      : [['Booked revenue',money(state.horizon===7?live.next7Booked:live.next14Booked)],['Collected this month',money(live.monthCollected)],['Outstanding',money(live.owed)],['Trend',live.trendPct===null?'No prior week to compare':(live.trendPct>=0?'↗ ':'↘ ')+Math.abs(live.trendPct)+'% vs prior 7 days']];
    title = route?'Route forecast':'Revenue forecast';
    content='<div class="chips">'+[7,14].map(n=>click('horizon:'+n,n+' days','mini','aria-pressed="'+(state.horizon===n)+'"')).join('')+'</div>'+
      (route?routeForecast(true):'<section class="glass forecast">'+titlebar(state.horizon+'-day outlook','Projected service revenue')+'<div class="forecast-value"><strong>'+money(state.horizon===7?live.next7Booked:live.next14Booked)+'</strong><span>Projected</span></div>'+chart(true)+'</section>')+
      '<div class="glass record-widget"><dl class="record-detail">'+outlook.map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></div><div class="glass record-widget">'+titlebar(route?'Crew loops':'Forecast breakdown','Recorded activity')+listRows(route?'operations':'capital')+'</div>';
  } else if(key==='business') {
    title=sub==='overview'?'TidyMamas overview':label(sub);
    if(sub==='overview') content='<div class="detail-metrics">'+Object.entries(bizMeta()).map(([k,[v,n,h,s]])=>tile('business/'+k,n,v,h,s)).join('')+'</div>'+alertWidget();
    else {
      const [,name,hint] = bizMeta()[sub];
      content='<p class="muted">'+name+' · '+hint+'</p><div class="chips">'+click('biz:'+sub,'Open section '+arrow,'mini')+(sub==='bookings'?click('detail:routes','Route forecast '+arrow,'mini'):sub==='money'?click('detail:forecast','Revenue forecast '+arrow,'mini'):'')+'</div>'+
      '<section class="glass record-widget">'+(sub==='social'?calendar(true):'<label class="filter">Filter records<input type="search" placeholder="Search '+label(sub).toLowerCase()+'"></label><div class="table-head">Reference / detail / status / value</div>'+listRows(sub))+'</section>';
    }
  } else if(key==='record') {
    const record = records[sub]?.[Number(index)];
    if(!record) return;
    const [ref,name,desc,current,value] = record;
    const post=sub==='social'?currentSocial()[Number(index)]:null;
    const actions = {bookings:'Mark confirmed',clients:'Mark active',money:'Mark paid',week:'Mark confirmed',leads:'Mark contacted',open:'Mark complete',social:'Mark scheduled',integrations:'Toggle connection',setup:'Mark complete'};
    title=escape(name);
    content='<section class="glass record-widget"><dl class="record-detail"><div><dt>Reference</dt><dd>'+escape(post?.date??ref)+'</dd></div><div><dt>Workspace</dt><dd>'+label(sub)+'</dd></div><div><dt>Detail</dt><dd>'+escape(desc)+'</dd></div><div><dt>Status</dt><dd>'+escape(state.changes[sub+index]||current)+'</dd></div><div><dt>Value / time</dt><dd>'+escape(post?.time??value)+'</dd></div></dl></section><div class="chips">'+
      (actions[sub]?'<a class="mini" href="/admin">Manage in owner HQ</a>':'')+
      (sub==='muse'||sub==='command'?click('intent:'+name,'Route intent '+arrow,'primary'):'')+
      (sub==='operations'?click('detail:routes','Open route forecast '+arrow,'mini'):'')+
      (sub==='setup'?click('ws:'+(index==='1'?'integrations':index==='2'?'settings':'tidymamas'),'Open workspace '+arrow,'mini'):'')+'</div>';
  } else if(key==='workspace') {
    title=label(sub)+' activity';
    content='<div class="glass record-widget"><label class="filter">Filter activity<input type="search" placeholder="Search records"></label>'+listRows(sub)+'</div>';
  } else if(key==='calendar-day') {
    const date=calendarDate(Number(sub));
    const posts=postsOnCalendarDay(date);
    title=date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
    content=(posts.length?'<section class="glass record-widget">'+posts.map(post=>click('detail:record/social/'+post.index,escape(post.name)+' · '+post.time,'record-row')).join('')+'</section>':
      '<p class="empty">No posts are scheduled for this date.</p>')+click('detail:business/social','Open full posting calendar '+arrow,'mini');
  } else if(key==='command') {
    title='Command console';
    content=commandForm()+'<section class="glass record-widget">'+titlebar('Suggested intents','Jump directly to a workspace')+listRows('muse')+'</section>';
  } else if(key==='telemetry') {
    title='Core telemetry';
    content='<section class="glass record-widget">'+titlebar('OMEGA signal',status())+wave(54)+'<dl class="record-detail"><div><dt>System</dt><dd>'+status()+'</dd></div><div><dt>Voice</dt><dd>'+escape(getFeed('muse',ownerData).label)+'</dd></div><div><dt>Queue</dt><dd>'+state.queue.length+' pending</dd></div><div><dt>Priority items</dt><dd>'+pending().length+'</dd></div></dl></section><div class="chips">'+click('ws:muse','Muse Connector '+arrow,'mini')+click('detail:queue','Offline queue '+arrow,'mini')+'</div>';
  } else if(key==='queue') {
    title='Offline cache & queue';
    content='<p class="muted">'+(offline()?'Offline mode active':'Connected')+' · '+state.queue.length+' queued actions</p>'+preferences()+state.queue.map(item=>'<article class="glass expanded-row"><strong>'+escape(item.message)+'</strong><small>'+new Date(item.at).toLocaleTimeString()+'</small></article>').join('')+click('sync','Sync now '+arrow,'mini');
  }
  if(!title) return;
  if(!refresh && layer.open && currentDetail!==id){
    const currentModule=layer.querySelector('[data-wb-module]')?.dataset.wbModule;
    if(currentModule)workbenches.rememberScroll(currentModule,layer.scrollTop);
    detailHistory.push(currentDetail);
  }
  currentDetail=id;
  layer.innerHTML='<div class="detail-shell"><header class="detail-header"><div><span class="eyebrow">JARVIS 5026 / FULL VIEW</span><h2 id="detail-title">'+title+'</h2></div><div class="chips">'+(detailHistory.length?click('back','Back','mini'):'')+click('close',icon('close'),'mini close','aria-label="Close full view"')+'</div></header><div class="detail-content">'+content+'</div></div>';
  bindCalculator(layer);
  workbenches.bind(layer);
  bindInstrumentPanel(layer);
  if(!layer.open) layer.showModal();
  const fullViewModule=layer.querySelector('[data-wb-module]')?.dataset.wbModule;
  if(fullViewModule)layer.scrollTop=workbenches.scrollFor(fullViewModule);
  if(key==='search')paintOrbitSearch();
  if(!refresh) ($('[data-jarvis-search]',layer)||$('.close',layer)).focus({preventScroll:true});
}
const detailHistory = [];
layer.addEventListener('close',()=>{
  const module=layer.querySelector('[data-wb-module]')?.dataset.wbModule;
  if(module&&!ownerData.ownerLocked())workbenches.rememberScroll(module,layer.scrollTop);
  detailHistory.length=0;currentDetail='';
});
function backDetail() {
  const next=detailHistory.pop();
  if(next) detail(next,true);
}
function updateRecord() {notify('No server update performed. Use the owner HQ for this record.');}
document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-action]');
  if(!button) return;
  if(ownerData.ownerLocked())return;
  const [kind,...args]=button.dataset.action.split(':');
  const arg=args.join(':');
  if(kind!=='voice') detent();
  if(kind.startsWith('wb-')){await workbenches.action(kind,arg);return;}
  if(kind.startsWith('ji-')){if(instrumentAction(kind,arg)){render();if(layer.open)detail('instrument-layout',true);}return;}
  switch(kind) {
    case 'orbit-ack': orbitSystem.ack(arg); break;
    case 'orbit-related': {
      const [target,module]=arg.split('/');
      orbitGoTo(sectors.find(s=>s.id===target));
      if(Object.hasOwn(definitions,module))detail('orbit-module/'+module);
      break;
    }
    case 'orbit-step': stepOrbit(Number(arg)); break;
    case 'orbit-layout':
      orbitLayout=stackedOrbit()?'orbit':'stacked';
      if(bridgeHome())bridgeForceWide=false;
      save('orbit-layout-v2',orbitLayout);
      refreshHUD(button);
      break;
    case 'bridge-return': {
      if(!bridgeHome()||!bridgeOpen)break;
      const active=$('.orbit-sector-menu')?.dataset.active;
      if(active)focusBridge(active);
      bridgeOpen=false;bridgeForceWide=false;
      orbitEdit=false;orbitPlace=null;
      render();
      window.scrollTo(0,0);
      $('.hb-card[data-hb-front]')?.focus({preventScroll:true});
      break;
    }
    case 'orbit-sector': {
      const sector=sectors.find(s=>s.id===arg);
      if(sector&&bridgeDocked()){
        focusBridge(sector.id);bridgeOpen=true;bridgeForceWide=true;
        if(layer.open)layer.close();
        orbitViews[state.ws]=sector.x;
        render();
        const view=$('.orbit-view');
        if(view){
          if(phoneView()){
            orbitGoTo(sector);
          }else{
            const width=sector.id==='front'?$('.orbit-cockpit',view)?.offsetWidth||1180:1180;
            const fit=Math.min(1,(view.clientWidth-8)/Math.max(1,width));
            const scale=orbitZoom(),mid=(view.scrollLeft+view.clientWidth/2)/scale;
            const target=sector.x+Math.round((mid-sector.x)/orbitSize)*orbitSize;
            setOrbitZoom(view,fit,view.clientWidth/2,target);
          }
          window.scrollTo(0,0);
          $('.hb-return')?.focus({preventScroll:true});
        }
        break;
      }
      orbitGoTo(sector); break;
    }
    case 'orbit-fit': {
      const view=$('.orbit-view');
      if(view){
        const active=sectorAt((view.scrollLeft+view.clientWidth/2)/orbitZoom(),orbitSize);
        const width=active.id==='front'?$('.orbit-cockpit',view).offsetWidth:1180;
        const fit=Math.max(orbitMinZoom(view),Math.min(1,(view.clientWidth-8)/width));
        const mid=(view.scrollLeft+view.clientWidth/2)/orbitZoom();
        const target=active.x+Math.round((mid-active.x)/orbitSize)*orbitSize;
        setOrbitZoom(view,Math.abs(orbitZoom()-fit)<.025?1.15:fit,view.clientWidth/2,target);
      }
      break;
    }
    case 'orbit-zoom': {
      const view=$('.orbit-view');
      if(view) setOrbitZoom(view,Math.round((orbitZoom()+(arg==='out'?-.15:.15))*100)/100);
      break;
    }
    case 'orbit-center': {
      const view=$('.orbit-view');
      if(view) {
        orbitViews[state.ws]=0;
        orbitInit();
      }
      break;
    }
    case 'orbit-edit':
      orbitEdit=!orbitEdit;
      orbitPlace=null;
      refreshHUD(button);
      break;
    case 'orbit-choose':
      if(!Object.hasOwn(orbitWidgets,arg)) break;
      if(bridgeDocked())bridgeOpen=true;
      orbitEdit=true;
      orbitPlace=arg;
      layer.close();
      render();
      $('.orbit-view')?.focus({preventScroll:true});
      break;
    case 'orbit-remove': {
      const list=orbitList(),i=list.findIndex(item=>item.id===arg);
      if(orbitEdit&&i>=0) {list.splice(i,1);orbitSave();render();}
      break;
    }
    case 'orbit-size': {
      const [id,size]=arg.split('/');
      const item=orbitList().find(entry=>entry.id===id);
      if(orbitEdit&&item&&['0','1','2'].includes(size)) {item.size=Number(size);orbitSave();refreshHUD(button);}
      break;
    }
    case 'dock-voice': toggleDockVoice(); break;
    case 'map-view':
      if(Object.hasOwn(mapModes,arg)) businessMap.mode=arg;
      refreshHUD(button);
      break;
    case 'map-layer':
      if(Object.hasOwn(businessLayers,arg)) businessMap.layers[arg]=!businessMap.layers[arg];
      refreshHUD(button);
      break;
    case 'map-tools':
      if(arg==='in'||arg==='out') {
        const stage=$('.business-map-stage');
        if(stage) zoomBusinessMap(stage,businessMap.scale+(arg==='in'?.15:-.15));
      }
      if(arg==='left') businessMap.angle-=7;
      if(arg==='right') businessMap.angle+=7;
      if(arg==='reset') {
        businessMap=defaultBusinessMap();
      }
      refreshHUD(button);
      break;
    case 'landmark':
      if(Object.hasOwn(landmarkNodes,arg)) {
        state.landmark=arg;
        refreshHUD(button);
      }
      break;
    case 'atlas-review': notify('No dispatch action performed. Use owner HQ.'); break;
    case 'ws': setRoute(arg); break;
    case 'biz':
      setRoute('tidymamas',arg);
      if(button.classList.contains('business-landmark')) detail('business/'+arg);
      break;
    case 'detail': detail(arg); break;
    case 'close': layer.close(); break;
    case 'back': backDetail(); break;
    case 'theme': {
      const [type,n]=arg.split('/');
      state[type]=Number(n);
      const url=new URL(location.href);
      url.searchParams.set('design',state.design);
      url.searchParams.set('biz',state.biz);
      if(type==='biz') {state.ws='tidymamas';url.hash='tidymamas/'+state.panel;}
      else if(state.ws==='tidymamas') {state.ws='home';url.hash='';}
      history.replaceState({},'',url);
      layer.close(); render(); window.scrollTo(0,0);
      notify((type==='biz'?bizThemes:appThemes)[Number(n)-1][0]+' layout');
      break;
    }
    case 'look-mode':
      setLook({mode:arg==='light'?'light':'dark'});
      refreshHUD(button);
      break;
    case 'look-color':
      if(appearancePresets[arg]) setLook({color:appearancePresets[arg][1]});
      refreshHUD(button);
      break;
    case 'channel':
      if(Object.hasOwn(channels,arg)) state.channel=arg;
      refreshHUD(button);
      break;
    case 'signal-freeze':
      state.frozen=!state.frozen;
      refreshHUD(button);
      break;
    case 'platform':
      state.platform=platforms[Number(arg)]||'All';
      refreshHUD(button);
      break;
    case 'post-status':
      state.postStatus=postStatuses[Number(arg)]||'All';
      refreshHUD(button);
      break;
    case 'preview-format':
      state.previewFormat=arg==='Landscape'?'Landscape':'Portrait';
      refreshHUD(button);
      break;
    case 'toggle':
      if(arg==='scene-effects') {
        setLook({effects:!look().effects});
        refreshHUD(button);
        break;
      }
      if(!['motion','haptic','offline'].includes(arg))break;
      state[arg]=!state[arg]; save(arg,state[arg]);
      flush(); refreshHUD(button);
      break;
    case 'resolve': notify('Owner record unchanged. Review it in HQ.'); break;
    case 'update': updateRecord(...arg.split('/')); break;
    case 'intent': routeIntent(arg); break;
    case 'sync':
      await refreshOwner();
      if(layer.open&&(currentDetail.startsWith('attention')||currentDetail==='triage'))detail(currentDetail,true);
      break;
    case 'month': state.month+=Number(arg); if(layer.open) detail(currentDetail,true); else render(); break;
    case 'horizon': state.horizon=Number(arg);state.day=0;detail(currentDetail,true);break;
    case 'tilt':
      try {
        if(!window.DeviceOrientationEvent) throw Error();
        if(typeof DeviceOrientationEvent.requestPermission==='function' && await DeviceOrientationEvent.requestPermission()!=='granted') throw Error();
        window.addEventListener('deviceorientation',tilt);
        notify('Device tilt enabled where supported');
      } catch { notify('Device tilt unavailable · touch parallax is active'); }
      break;
  }
});
function refreshHUD(button) {
  const root=layer.open?layer:app;
  const action=button.dataset.action;
  render();
  if(layer.open) detail(currentDetail,true);
  Array.from(root.querySelectorAll('[data-action]')).find(node=>node.dataset.action===action)?.focus({preventScroll:true});
}
document.addEventListener('change',e=>{
  if(e.target.id==='scene-accent'&&layer.open) detail(currentDetail,true);
});
document.addEventListener('submit',e=>{
  if(!e.target.matches('.intent')) return;
  e.preventDefault();
  routeIntent(new FormData(e.target).get('intent'));
});
document.addEventListener('input',e=>{
  if(e.target.matches('[data-jarvis-search]')){searchQuery=e.target.value;paintOrbitSearch();}
  if(e.target.id==='scene-accent') setLook({color:e.target.value});
  if(e.target.matches('.signal-scrub')) {
    const sample=Number(e.target.value);
    if(sample!==state.sample) detent();
    state.sample=sample;
    $('.signal-display',e.target.closest('.signal-graph')).innerHTML=signalGraphic();
  }
  if(e.target.matches('.filter input')) {
    const q=e.target.value.toLowerCase();
    e.target.closest('.record-widget').querySelectorAll('.record-row').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q));
  }
  if(e.target.matches('.scrub')) {
    const n=Number(e.target.value);
    if(state.day!==n) detent();
    state.day=n;
    const parent=e.target.closest('.chart');
    const fresh=document.createElement('div');
    fresh.innerHTML=chart(Boolean(parent.closest('dialog')),parent.dataset.chart==='route');
    parent.querySelector('.plot').replaceWith($('.plot',fresh));
    parent.querySelector('output').replaceWith($('output',fresh));
  }
});
let voiceMeter;
function stopMeter() {
  if(!voiceMeter) return;
  cancelAnimationFrame(voiceMeter.frame);
  voiceMeter.stream.getTracks().forEach(track=>track.stop());
  voiceMeter.context.close().catch(()=>{});
  voiceMeter.box.classList.remove('metering');
  voiceMeter=null;
}
async function startMeter(box,session) {
  if(!navigator.mediaDevices?.getUserMedia || !window.AudioContext || !state.motion || reduced.matches) return;
  try {
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(speechSession!==session) {
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    const context=new AudioContext();
    const analyser=context.createAnalyser();
    analyser.fftSize=128;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples=new Uint8Array(analyser.frequencyBinCount);
    const bars=Array.from(box.querySelectorAll('.wave i'));
    const meter={stream,context,box,frame:0};
    voiceMeter=meter;
    box.classList.add('metering');
    const update=()=>{
      analyser.getByteFrequencyData(samples);
      bars.forEach((bar,i)=>bar.style.setProperty('--level',Math.max(.13,samples[i*2]/200)));
      meter.frame=requestAnimationFrame(update);
    };
    update();
  } catch { /* Browser speech can still work without a separate meter stream. */ }
}
function startVoice(button) {
  if(speechSession) return;
  const box=button.closest('.command-box');
  startSpeech('console',{
    start(){box.classList.add('listening');$('.voice-status',box).textContent='LISTENING';},
    audio(session){startMeter(box,session);},
    result(text,final){if(final&&text) voiceCommand(text);},
    error(message){notify(message);},
    end(){stopMeter();box.classList.remove('listening');$('.voice-status',box).textContent='VOICE STANDBY';}
  });
}
function stopVoice() {stopSpeech('console');stopMeter();}
document.addEventListener('pointerdown',e=>{
  const button=e.target.closest('[data-action="voice"]');
  if(button) {button.setPointerCapture(e.pointerId);startVoice(button);}
});
document.addEventListener('pointerup',stopVoice);
document.addEventListener('pointercancel',stopVoice);
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target.matches('.hold')) {e.preventDefault();startVoice(e.target);}
  if((e.ctrlKey||e.metaKey)&&e.key==='k') {e.preventDefault();detail('command');}
});
document.addEventListener('keyup',e=>{if(e.code==='Space')stopVoice();});
window.addEventListener('blur',stopVoice);
function tilt(event) {
  if(!state.motion||reduced.matches||document.body.hasAttribute('data-effects')) return;
  document.body.style.setProperty('--px',Math.max(-10,Math.min(10,event.gamma||0))+'px');
  document.body.style.setProperty('--py',Math.max(-10,Math.min(10,(event.beta||0)-45))+'px');
}
document.addEventListener('pointermove',e=>{
  if(!state.motion||reduced.matches||document.body.hasAttribute('data-effects')) return;
  const sx=(e.clientX/innerWidth-.5)*19;
  const sy=(e.clientY/innerHeight-.5)*15;
  document.body.style.setProperty('--px',sx+'px');
  document.body.style.setProperty('--py',sy+'px');
  const b=e.target.closest('button.primary,button.nav-button,button.section-button,button.scene-control,button.prism-node,button.map-pin');
  if(b && e.pointerType==='mouse') {
    const rect=b.getBoundingClientRect();
    b.style.setProperty('--mx',((e.clientX-rect.left-rect.width/2)*.065)+'px');
    b.style.setProperty('--my',((e.clientY-rect.top-rect.height/2)*.13)+'px');
  }
});
document.addEventListener('pointerout',e=>{
  const b=e.target.closest('button.primary,button.nav-button,button.section-button,button.scene-control,button.prism-node,button.map-pin');
  if(b && !b.contains(e.relatedTarget)) {b.style.removeProperty('--mx');b.style.removeProperty('--my');}
});
window.addEventListener('online',()=>{flush();render();if(layer.open) detail(currentDetail,true);});
window.addEventListener('offline',render);
window.addEventListener('hashchange',fromURL);
// begin service worker registration
if('serviceWorker' in navigator) {
  const workerUrl=new URL('sw.js',import.meta.url);
  const scopeUrl=new URL('.',workerUrl);
  navigator.serviceWorker.register(workerUrl.href,{scope:scopeUrl.href}).catch(()=>{});
}
// end service worker registration
sampleSignals();
fromURL();
ownerData.startOwnerRefresh();
// Kick off the initial bridge attempt without blocking the dashboard on
// unavailable providers.
ownerData.refreshOrbitData().catch(()=>{});
flush();
const whileVisible=fn=>()=>{if(!document.hidden&&!ownerData.ownerLocked())fn();};
setInterval(whileVisible(()=>{updateAtlasClock();orbitUpdateReadings();refreshSectors();}),1000);
setInterval(whileVisible(refreshSignalDisplay),10000);
setInterval(whileVisible(refreshDockWeather),60000);
document.addEventListener('visibilitychange',whileVisible(()=>{updateAtlasClock();orbitUpdateReadings();refreshSectors();}));
