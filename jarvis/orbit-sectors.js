// JARVIS authenticated orbit extension. No network calls, demo records or credentials.
export const sectors = [
  {
    "id": "front",
    "name": "City / Core",
    "x": 0,
    "icon": "command"
  },
  {
    "id": "operations",
    "section": "SECTION 01",
    "name": "SECTION 01 — OPERATIONS SPINE",
    "shortName": "Operations Spine",
    "subtitle": "COMMAND / FACTORY / TASKS / MISSIONS",
    "x": 1300,
    "icon": "route",
    "core": "MISSION ROUTE · OPERATIONS RAIL",
    "tabs": [
      "Overview",
      "Missions",
      "Tasks",
      "Factory"
    ],
    "cta": "+ Create New Mission Record »",
    "actionMode": "mission",
    "footerTitle": "OPERATIONS PERFORMANCE",
    "footerSub": "REAL-TIME · CROSS-DOMAIN · SECTION 01",
    "modules": [
      "command",
      "missions",
      "tasks",
      "factory",
      "production",
      "resources",
      "logistics",
      "routes",
      "assignments",
      "performance",
      "playbook",
      "operations-settings"
    ],
    "featured": [
      "command",
      "tasks",
      "factory",
      "missions"
    ],
    "metrics": [
      "missions",
      "factory",
      "tasks",
      "routes"
    ],
    "bottomStats": [
      "command",
      "factory",
      "tasks",
      "missions",
      "routes"
    ]
  },
  {
    "id": "human",
    "section": "SECTION 02",
    "name": "SECTION 02 — HUMAN COMMAND DECK",
    "shortName": "Human Command Deck",
    "subtitle": "WORKFORCE / APPROVALS / AUTOMATIONS / SOCIAL",
    "x": 2600,
    "icon": "users",
    "core": "HUMAN COMMAND CORE",
    "tabs": [
      "Queue",
      "Approvals",
      "Agents",
      "Automations"
    ],
    "cta": "+ Create Workforce Task »",
    "actionMode": "task",
    "footerTitle": "HUMAN OPERATIONS OVERVIEW",
    "footerSub": "WORKFORCE · APPROVALS · AUTOMATIONS · SOCIAL",
    "modules": [
      "workforce",
      "approvals",
      "automations",
      "social",
      "assignments",
      "hiring",
      "policy",
      "escalations",
      "collaboration",
      "reviews",
      "availability",
      "publishing"
    ],
    "featured": [
      "workforce",
      "hiring",
      "collaboration",
      "approvals",
      "automations",
      "social"
    ],
    "metrics": [
      "workforce",
      "automations",
      "approvals",
      "social"
    ],
    "bottomStats": [
      "agents",
      "workforce",
      "automations",
      "approvals",
      "social",
      "collaboration"
    ]
  },
  {
    "id": "capital",
    "section": "SECTION 03",
    "name": "SECTION 03 — CAPITAL & BUSINESS MATRIX",
    "shortName": "Capital & Business Matrix",
    "subtitle": "BUSINESSES / FINANCE / GROWTH",
    "x": 3900,
    "icon": "chart",
    "core": "CAPITAL MATRIX · BUSINESS REVENUE CORE",
    "tabs": [
      "Revenue",
      "Payroll",
      "Businesses",
      "Forecast"
    ],
    "cta": "+ Create Financial Task »",
    "actionMode": "task",
    "footerTitle": "CAPITAL & BUSINESS PERFORMANCE",
    "footerSub": "REAL-TIME · MULTI-BUSINESS · FINANCIAL INTEL",
    "modules": [
      "businesses",
      "revenue",
      "capital-flow",
      "payroll",
      "expansion",
      "margin",
      "forecast",
      "accounts",
      "subscriptions",
      "payouts",
      "growth",
      "tax"
    ],
    "featured": [
      "revenue",
      "finance",
      "businesses",
      "payroll",
      "expansion",
      "forecast"
    ],
    "metrics": [
      "businesses",
      "revenue",
      "payroll",
      "capital-flow"
    ],
    "bottomStats": [
      "businesses",
      "revenue",
      "payroll",
      "accounts",
      "growth",
      "forecast"
    ]
  },
  {
    "id": "life",
    "section": "SECTION 04",
    "name": "SECTION 04 — LIFE SUPPORT WING",
    "shortName": "Life Support Wing",
    "subtitle": "FAMILY / VEHICLES / PETS / WORK / CALCULATOR",
    "x": 5200,
    "icon": "heart",
    "core": "LIFE SUPPORT CORE · 24H RING",
    "tabs": [
      "Schedule",
      "Vehicles",
      "Pets",
      "Tasks"
    ],
    "cta": "+ Add Household Task »",
    "actionMode": "task",
    "footerTitle": "LIFE SUPPORT OPERATIONS",
    "footerSub": "REAL-TIME · FAMILY · FLEET · PETS · WORK · HOME",
    "modules": [
      "family",
      "vehicles",
      "pets",
      "work",
      "calculator",
      "home-tasks",
      "maintenance",
      "notes",
      "supplies",
      "routines",
      "agenda",
      "utilities"
    ],
    "featured": [
      "family",
      "vehicles",
      "home-tasks",
      "work",
      "pets",
      "calculator"
    ],
    "metrics": [
      "family",
      "vehicles",
      "pets",
      "work"
    ],
    "bottomStats": [
      "family",
      "vehicles",
      "pets",
      "work",
      "utilities",
      "calculator"
    ]
  },
  {
    "id": "nexus",
    "section": "REVERSE SIDE",
    "name": "AUTONOMOUS INTELLIGENCE COMMAND CENTER",
    "shortName": "NEXUS",
    "subtitle": "NEXUS / ORBIT ROOM REVERSE SIDE",
    "x": 6500,
    "icon": "activity",
    "core": "NEURAL INTELLIGENCE CORE",
    "tabs": [
      "Mission Queue",
      "Approvals",
      "Agents",
      "Instruments"
    ],
    "cta": "+ Message Muse · Mission Request »",
    "actionMode": "muse",
    "footerTitle": "INTELLIGENCE OPERATIONS",
    "footerSub": "INTELLIGENCE · MISSIONS · OWNER-GATED CONTROL",
    "modules": [
      "neural",
      "agents",
      "muse",
      "simulator",
      "memory",
      "twins",
      "missions",
      "sentinel",
      "evolution",
      "council",
      "connectors",
      "radar"
    ],
    "featured": [
      "evolution",
      "council",
      "connectors",
      "radar",
      "agents",
      "muse",
      "simulator",
      "memory",
      "twins",
      "sentinel"
    ],
    "metrics": [
      "agents",
      "missions",
      "approvals",
      "sentinel"
    ],
    "bottomStats": [
      "agents",
      "automations",
      "approvals",
      "connectors",
      "sentinel"
    ]
  }
];
export const definitions = {
  'today-completed':['Completed cleans','calendar','detail:business/bookings'], 'today-upcoming':['Upcoming cleans','calendar','detail:routes'], 'active-clients':['Active clients','users','detail:business/clients'], 'quoted-leads':['Quoted leads','target','detail:business/leads'], 'booked-today':['Booked revenue today','chart','detail:business/money'], 'forecast14':['Booked next 14 days','chart','detail:forecast'], 'open-invoices':['Outstanding clean count','inbox','detail:business/money'], 'personal-finance':['Recorded personal balance','chart'], 'bills':['Upcoming recorded bills','calendar'], 'high-tasks':['High-priority open tasks','inbox'], 'work-log':['Work log records','briefcase'], 'pet-readings':['Pet habitat readings','activity'], 'core-activity':['Core activity','activity'], 'agent-tools':['Agent tool roster','layers'],
  command:['Command Center','terminal','detail:command'], missions:['Autonomous Mission Control','target'], tasks:['Task Grid','inbox'], factory:['Factory Operations','layers'], production:['Production Pipeline','layers'], resources:['Resource Management','sliders'], logistics:['Operations Logistics','route'], routes:['Route & Deployment','route','detail:routes'], assignments:['Team Assignments','users'], performance:['Performance Analytics','chart'], playbook:['Automation Playbook','layers'], 'operations-settings':['Operations Settings','settings','ws:settings'],
  workforce:['Workforce Command','users'], approvals:['Approval Center','inbox'], automations:['Automation Lattice','settings'], social:['Social Broadcast','share'], hiring:['Hiring Pipeline','users'], policy:['Policy Queue','inbox'], escalations:['Escalations','eye','detail:business/open'], collaboration:['Collaboration Flow','link'], reviews:['Performance Reviews','chart'], availability:['Crew Availability','calendar','detail:business/week'], publishing:['Social Scheduling','calendar','detail:business/social'],
  neural:['Neural Intelligence Core','activity'], agents:['AI Agent Universe','users'], muse:['Muse Intelligence Bridge','link'], simulator:['Future Simulator','chart','detail:forecast'], memory:['Infinite Memory Vault','layers'], twins:['Business Digital Twins','briefcase','biz:overview'], sentinel:['Sentinel Defense System','eye'], evolution:['Evolution Reactor','settings'], council:['AI Council Chamber','users'], connectors:['Universal Connector Gateway','link'], radar:['Opportunity Radar','target'],
  finance:['Personal Finance','chart','ws:capital'],
  businesses:['Business Matrix','briefcase','biz:overview'], revenue:['Revenue Towers','chart','detail:business/money'], 'capital-flow':['Capital Flow','chart','detail:business/money'], payroll:['Payroll Core','users'], expansion:['Expansion Index','target'], margin:['Margin Analyzer','chart'], forecast:['Cash Forecast','chart','detail:forecast'], accounts:['Outstanding Accounts','inbox','detail:business/money'], subscriptions:['Subscription Health','clock'], payouts:['Payout Routing','chart'], growth:['Growth Signals','activity','detail:business/leads'], tax:['Tax Readiness','inbox'],
  family:['Family Calendar','calendar'], vehicles:['Vehicle Bay','route'], pets:['Pet Habitat','heart'], work:['Work Planner','briefcase'], calculator:['Calculator Core','sliders'], 'home-tasks':['Home Tasks','inbox'], maintenance:['Maintenance Alerts','settings'], notes:['Shared Notes','terminal'], supplies:['Supply Levels','layers'], routines:['Routine Engine','clock'], agenda:['Daily Agenda','calendar'], utilities:['Support Utilities','settings']
};
const num=(v)=>typeof v==='number'&&Number.isFinite(v)?v:null;
const usd=v=>v===null?'—':v.toLocaleString('en-US',{style:'currency',currency:'USD'});
const count=v=>v===null?'—':v.toLocaleString('en-US');
const clean=(v)=>typeof v==='string'?v.slice(0,500):'';
const real=(value,label,unit='count',rows=[])=>({state:'connected',value:num(value),label,unit,rows,source:'Owner dashboard · TidyMamas'});
const row=(title,detail,status='')=>({title,detail,status});
const known=(live,records)=>({
  'today-completed':real(live.todayCompleted,'Completed cleans today'),
  'today-upcoming':real(live.upcomingCount,'Upcoming cleans'),
  'active-clients':real(live.clientsActive,'Active client records'),
  'quoted-leads':real(live.leadsQuoted,'Quoted lead records'),
  'booked-today':real(live.todayBooked,'Booked revenue today','USD'),
  forecast14:real(live.next14Booked,'Booked next 14 days','USD'),
  'open-invoices':real(live.owedCount,'Outstanding completed clean count'),
  routes:real(live.todayCount,'Scheduled cleans today','count',(records.bookings||[]).map(r=>row(r[1],r[0]+' · '+r[2],r[3]))),
  logistics:real(null,'Recorded schedule rows · not optimized routes','count',(records.week||[]).map(r=>row(r[1],r[0]+' · '+r[2],r[3]))),
  performance:real(live.todayCompleted,'Completed TidyMamas cleans today'),
  availability:real(null,'Recorded schedule rows','count',(records.week||[]).map(r=>row(r[1],r[0]+' · '+r[2],r[3]))),
  escalations:real(live.openCount,'Owner attention items','count',(records.open||[]).map(r=>row(r[1],r[2],r[3]))),
  revenue:real(live.monthCollected,'Collected this month','USD'),
  'capital-flow':real(live.todayCollected,'Collected today','USD'),
  forecast:real(live.next7Booked,'Booked next seven days','USD'),
  simulator:real(live.next7Booked,'Recorded booked outlook · not an AI prediction','USD'),
  accounts:real(live.owed,'Outstanding completed cleans','USD'),
  growth:real(live.leadsTotal,'Recorded leads','count'),
  twins:real(live.todayCount,'TidyMamas cleans today','count'),
  businesses:real(null,'TidyMamas owner workspace','count',[row('TidyMamas','Owner dashboard','Connected')])
});
const states=new Set(['connected','setup_required','unavailable','reauthenticate','rejected']);
export function getFeed(id,owner){
  if(owner?.ownerLocked?.())return {state:'reauthenticate',value:null,rows:[],label:'Awaiting link',source:'Owner session'};
  if(id==='finance')return getFeed('personal-finance',owner);
  if(id==='calculator')return {state:'connected',value:null,rows:[],label:'Local calculator · no connector required',source:'On-device arithmetic tool',unit:'count'};
  const baseFeeds=known(owner?.live||{},owner?.records||{});
  const base=Object.hasOwn(baseFeeds,id)?baseFeeds[id]:null;
  const hasRows=({routes:'bookings',availability:'week',logistics:'week',escalations:'open'})[id];
  if(base&&owner?.sourceHealth!=='unavailable'&&(base.value!==null||(hasRows&&Array.isArray(owner?.records?.[hasRows]))||(id==='businesses'&&Number.isFinite(owner?.live?.todayCount))))return {...base,observedAt:owner.dashboardObservedAt};
  const feed=owner?.orbitFeeds&&Object.hasOwn(owner.orbitFeeds,id)?owner.orbitFeeds[id]:null;
  if(!feed||!states.has(feed.state))return {state:'setup_required',value:null,rows:[],label:'Awaiting link',source:'Muse connection required'};
  if(feed.state!=='connected')return {state:feed.state,value:null,rows:[],label:'Awaiting link',source:clean(feed.source)||'Owner-gated connector'};
  return {state:'connected',value:num(feed.value),unit:feed.unit==='USD'?'USD':feed.unit==='percent'?'percent':'count',label:clean(feed.label)||'Recorded value',source:clean(feed.source)||'Owner-gated connector',rows:Array.isArray(feed.rows)?feed.rows.slice(0,50).filter(r=>r&&typeof r.title==='string').map(r=>row(clean(r.title),clean(r.detail),clean(r.status))):[],observedAt:clean(feed.observedAt)};
}
function reading(feed){
  if(feed.state!=='connected'||feed.value===null)return '—';
  return feed.unit==='USD'?usd(feed.value):feed.unit==='percent'?count(feed.value)+'%':count(feed.value);
}
export function sectorAt(world,size=7800){
  return sectors.reduce((best,s)=>{
    const distance=x=>Math.abs(((world-x+size/2)%size+size)%size-size/2);
    return distance(s.x)<distance(best.x)?s:best;
  },sectors[0]);
}
export function orbitMenu(click,icon){
  return '<nav class="orbit-sector-menu" aria-label="360 degree sections">'+sectors.map(s=>click('orbit-sector:'+s.id,icon(s.icon,16)+'<span>'+(s.shortName||s.name)+'</span>','orbit-sector-tab','data-sector-tab="'+s.id+'"')).join('')+'</nav>';
}
const desktopDesign = {
  operations: {directory:'Operations System Directory', control:'Mission Control', diagnostics:'Command Diagnostics', caption:'Mission route · task flow · factory sync'},
  human: {directory:'Workforce System Directory', control:'Human Command Control', diagnostics:'Workforce Operations Feed', caption:'People network · approval pathways'},
  capital: {directory:'Capital & Business Directory', control:'Business & Capital Control', diagnostics:'Capital Matrix Diagnostics', caption:'Capital in · operating flow · growth'},
  life: {directory:'Life Support Directory', control:'Household Operations Control', diagnostics:'Life Support Diagnostics', caption:'Family schedule · fleet · home'},
  nexus: {directory:'Nexus System Directory', control:'Autonomous Mission Control', diagnostics:'System Intelligence Feed', caption:'Intelligence operations · Cleveland node'}
};
const nodeNames = {command:'Command',factory:'Factory',missions:'Missions',workforce:'Workforce',approvals:'Approvals',automations:'Automations',social:'Social',businesses:'Businesses',revenue:'Revenue',finance:'Finance',payroll:'Payroll',expansion:'Expansion',forecast:'Forecast',family:'Family',vehicles:'Vehicles',pets:'Pets',work:'Work',calculator:'Calculator', 'home-tasks':'Home'};
const dockModules = {
  front:['routes','today-upcoming','active-clients','booked-today'],
  operations:['command','factory','tasks','missions'],
  human:['workforce','approvals','automations','social'],
  capital:['businesses','finance','payroll','forecast'],
  life:['family','vehicles','pets','work','home-tasks','calculator'],
  nexus:['neural','agents','muse','connectors']
};
export function orbitDial(click,icon,escape){
  const ring=sectors.map((s,i)=>click('orbit-sector:'+s.id,icon(s.icon,16),'orbit-dial-stop',
    'data-dial-sector="'+s.id+'" style="--stop:'+i*60+'deg" aria-label="'+escape(s.shortName||s.name)+'" title="'+escape(s.shortName||s.name)+'"')).join('');
  const shortcuts=sectors.map(s=>'<div class="orbit-dial-shortcuts" data-dial-shortcuts="'+s.id+'" hidden>'+
    dockModules[s.id].map(id=>click('detail:orbit-module/'+id,icon(definitions[id][1],14)+'<span>'+escape(nodeNames[id]||definitions[id][0])+'</span>','mini')).join('')+'</div>').join('');
  return '<nav class="orbit-dial" aria-label="Orbit desktop menu"><div class="orbit-dial-wheel"><div class="orbit-dial-ring">'+ring+
    '</div></div><div class="orbit-dial-panel"><strong class="orbit-dial-name"></strong>'+shortcuts+'</div></nav>';
}
// Tabs are presentation only. Never infer task progress, agent activity, or health.
const tabSets={
  operations:[['Overview',['missions','tasks','factory','routes']],['Missions',['missions']],['Tasks',['tasks','high-tasks']],['Factory',['factory','production']]],
  human:[['Queue',['escalations','approvals','availability']],['Approvals',['approvals']],['Agents',['agents','workforce','assignments']],['Automations',['automations','playbook']]],
  nexus:[['Mission Queue',['missions']],['Approvals',['approvals']],['Agents',['agents','agent-tools']],['Instruments',['neural','muse','memory','sentinel','connectors','core-activity']]],
  capital:[['Revenue',['revenue','capital-flow','accounts']],['Payroll',['payroll']],['Businesses',['businesses','expansion']],['Forecast',['forecast','forecast14','simulator']]],
  life:[['Schedule',['family','agenda','work']],['Vehicles',['vehicles','maintenance']],['Pets',['pets','pet-readings']],['Tasks',['home-tasks','routines']]]
};
const selectedTabs=new Map();
const titleFor=id=>definitions[id]?.[0]||id;
function observedTrend(id,owner,escape){
  // Only graph the actual owner dashboard series, never a fixed decorative bar array.
  if(!['forecast','forecast14','simulator'].includes(id))return '';
  const n=id==='forecast14'?14:7;
  const values=owner?.live?.chartSeries;
  if(!Array.isArray(values)||values.length<n)return '';
  const series=values.slice(0,n);
  if(!series.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0))return '';
  const max=Math.max(1,...series);
  return '<span class="orbit-spark md-spark" role="img" aria-label="'+escape('Recorded booked revenue by day in USD: '+series.map(usd).join(', '))+'">'+series.map(v=>'<i style="--h:'+Math.round(v/max*100)+'%" title="'+escape(usd(v))+'"></i>').join('')+'</span>';
}
function metricCard(id,owner,click,icon,escape){
  const f=getFeed(id,owner),d=definitions[id];
  return click('detail:orbit-module/'+id,'<span class="md-kpi-ico">'+icon(d[1],18)+'</span><span class="md-kpi-body"><small>'+escape(d[0])+'</small><span class="md-kpi-reading"><strong>'+escape(reading(f))+'</strong><em>'+escape(f.label)+'</em></span></span>'+observedTrend(id,owner,escape),'md-kpi-card');
}
function sourceRow(id,owner,ui){
  const {click,escape}=ui,f=getFeed(id,owner);
  return click('detail:orbit-module/'+id,'<span>'+escape(titleFor(id))+'</span><strong data-ok="'+(f.state==='connected')+'">'+escape(f.state.replaceAll('_',' '))+'</strong>','orbit-diag-row md-diag-row');
}
function queuePanel(ids,owner,ui){
  const {click,escape}=ui;
  return ids.map(id=>{
    const f=getFeed(id,owner);
    return '<section class="orbit-queue-group">'+click('detail:orbit-module/'+id,'<span>'+escape(titleFor(id))+'</span><strong>'+escape(reading(f))+'</strong>','orbit-queue-heading')+
      '<small class="orbit-feed-label">'+escape(f.label)+'</small>'+
      (f.state!=='connected'?'<p class="orbit-empty">Source '+escape(f.state.replaceAll('_',' '))+'.</p>':f.rows.length?f.rows.slice(0,5).map(r=>click('detail:orbit-module/'+id,'<span><strong>'+escape(r.title)+'</strong><small>'+escape(r.detail)+'</small></span>'+(r.status?'<em>'+escape(r.status)+'</em>':''),'orbit-queue-row md-queue-item')).join(''):'<p class="orbit-empty">No additional records supplied.</p>')+'</section>';
  }).join('');
}
function controlQueue(s,owner,ui){
  const {click,escape}=ui,tabs=[...(tabSets[s.id]||[]),['Diagnostics',s.modules]],selected=Math.min(selectedTabs.get(s.id)||0,tabs.length-1);
  const buttons=tabs.map(([label],i)=>'<button type="button" class="orbit-subtab md-tab" data-orbit-tab="'+i+'" aria-pressed="'+(selected===i)+'">'+escape(label)+'</button>').join('');
  const panels=tabs.map(([label,ids],i)=>'<div class="orbit-tab-panel md-queue-list" data-orbit-panel="'+i+'" aria-label="'+escape(label)+'"'+(selected===i?'':' hidden')+'>'+(label==='Diagnostics'?'<div class="orbit-diagnostics">'+ids.map(id=>sourceRow(id,owner,ui)).join('')+'</div>':queuePanel(ids,owner,ui))+'</div>').join('');
  const action=s.actionMode;
  const actionLabel=s.cta;
  return '<div class="md-panel md-control-panel"><div class="md-panel-head"><strong>'+escape(desktopDesign[s.id].control)+'</strong><span>OWNER RECORDS</span></div><div class="orbit-subtabs md-tab-strip" role="group" aria-label="Queue filters">'+buttons+'</div>'+panels+click('detail:orbit-system/'+s.id+'/'+action,actionLabel,'md-cta-btn')+'</div>';
}
// One delegated handler, survives the existing full shell re-render and preserves tab choice.
if(typeof document!=='undefined'){
  document.addEventListener('click',event=>{
    const tab=event.target.closest?.('[data-orbit-tab]');
    const sector=tab?.closest('[data-orbit-sector]');
    if(!sector)return;
    const id=sector.dataset.orbitSector,index=Number(tab.dataset.orbitTab);
    if(!Object.hasOwn(tabSets,id)||!Number.isInteger(index)||index<0||index>tabSets[id].length)return;
    selectedTabs.set(id,index);
    for(const button of sector.querySelectorAll('[data-orbit-tab]'))button.setAttribute('aria-pressed',String(Number(button.dataset.orbitTab)===index));
    for(const panel of sector.querySelectorAll('[data-orbit-panel]'))panel.hidden=Number(panel.dataset.orbitPanel)!==index;
    const view=sector.closest('.orbit-view');
    if(view)requestAnimationFrame(()=>view.dispatchEvent(new Event('scroll')));
  });
}
export function desktopHeader(sector,status,{click,icon,escape}){
  const title=sector.shortName||sector.name;
  return '<header class="md-top-bar"><div class="md-brand-badge">'+icon(sector.icon,20)+'<div><strong>J.A.R.V.I.S.</strong><small>Cleveland orbit room</small></div></div>'+
    '<div class="md-chamfer-title"><h2>'+escape(title)+'</h2>'+(sector.subtitle?'<small>'+escape(sector.subtitle)+'</small>':'')+'</div>'+
    '<div class="md-node-status"><span class="md-pill-view">'+escape(status)+'</span>'+
    click('detail:attention/'+sector.id,icon('eye',14)+'<span>Attention</span>','md-mini-btn md-attention')+'</div></header>';
}
export function desktopMetrics(ids,owner,{click,icon,escape}){
  return '<div class="md-kpi-strip">'+ids.map(id=>metricCard(id,owner,click,icon,escape)).join('')+'</div>';
}

export function renderSector(s,owner,ui,extra=''){
  const {click,icon,escape}=ui;
  const design=desktopDesign[s.id];
  const connected=s.modules.filter(id=>getFeed(id,owner).state==='connected').length;
  const dirItem=id=>{
    const f=getFeed(id,owner);
    return click('detail:orbit-module/'+id,icon(definitions[id][1],15)+'<span>'+escape(titleFor(id))+'</span><i class="md-dot" data-state="'+f.state+'" aria-hidden="true"></i><small class="orbit-sr-only">'+escape(f.state.replaceAll('_',' '))+'</small><b aria-hidden="true">›</b>','md-dir-btn');
  };
  const orbNode=id=>click('detail:orbit-module/'+id,icon(definitions[id][1],17)+'<strong>'+escape(nodeNames[id]||titleFor(id))+'</strong>','md-orb-node');
  return '<section class="orbit-sector md-desktop-sector" data-orbit-sector="'+s.id+'" data-orbit-x="'+s.x+'" aria-label="'+escape(s.name)+'"><div class="md-bridge-frame">'+
    desktopHeader(s,s.section+' · '+connected+'/'+s.modules.length+' sources connected',ui)+
    desktopMetrics(s.metrics,owner,ui)+
    '<div class="md-main-deck"><aside class="md-panel md-dir-panel"><div class="md-panel-head"><strong>'+escape(design.directory)+'</strong><span>'+escape(s.section)+'</span></div><div class="md-dir-list">'+s.modules.map(dirItem).join('')+'</div>'+
    '<div class="md-dir-footer">'+click('orbit-center','Reset 0°','md-mini-btn')+click('detail:orbit-system/'+s.id+'/sources','Sources','md-mini-btn')+click('detail:orbit-system/'+s.id+'/inbox','Inbox','md-mini-btn')+'</div></aside>'+
    '<section class="md-center-stage" aria-label="'+escape(s.core)+'"><p class="md-stage-top">'+escape(design.caption)+'</p>'+
    '<img class="md-hologram-art" src="hud/orbit-'+s.id+'.webp" width="512" height="512" alt="">'+
    '<div class="md-orb-grid">'+s.featured.map(orbNode).join('')+'</div><div class="md-core-plate">'+escape(s.core)+'</div></section>'+
    '<aside class="md-right-col">'+controlQueue(s,owner,ui)+'<div class="md-panel"><div class="md-panel-head"><strong>'+escape(design.diagnostics)+'</strong></div><div class="md-diag-list">'+s.metrics.map(id=>sourceRow(id,owner,ui)).join('')+'</div></div></aside></div>'+
    '<footer class="md-bottom-strip"><div class="md-bottom-title">'+icon(s.icon,23)+'<div><strong>'+escape(s.footerTitle)+'</strong><small>'+escape(s.footerSub)+'</small></div></div><div class="md-bottom-stats">'+s.bottomStats.map(id=>{const f=getFeed(id,owner);return click('detail:orbit-module/'+id,'<small>'+escape(titleFor(id))+'</small><strong>'+escape(reading(f))+'</strong>','md-bstat');}).join('')+'</div><img class="md-terrain" src="hud/orbit-terrain.webp" width="112" height="42" alt=""></footer>'+
    '</div>'+extra+'</section>';
}

export function moduleDetail(id,owner,ui){
  const d=definitions[id];if(!d)return null;
  const {click,escape}=ui,f=getFeed(id,owner);
  return {title:d[0],content:'<div class="glass upgrade-panel"><p>'+escape(f.source)+'</p><h3>'+escape(reading(f))+'</h3><p>'+escape(f.label)+'</p>'+(f.observedAt?'<small>Observed '+escape(f.observedAt)+'</small>':'')+(f.state==='connected'?(f.rows.length?f.rows.map(r=>'<article class="expanded-row"><div><strong>'+escape(r.title)+'</strong><p>'+escape(r.detail)+'</p><small>'+escape(r.status)+'</small></div></article>').join(''):'<p>No additional records supplied.</p>'):'<p>Data is not available from the secure connector. No operation has been performed.</p>')+(d[2]?click(d[2],'Open existing workspace','primary'):'')+(id==='calculator'?'<form class="orbit-calculator"><label>First number<input name="a" type="number" step="any" required></label><label>Operation<select name="op"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label><label>Second number<input name="b" type="number" step="any" required></label><button type="submit">Calculate</button><output aria-live="polite"></output></form>':'')+'</div>'};
}
export function bindCalculator(root){
  const f=root.querySelector('.orbit-calculator');if(!f)return;
  f.addEventListener('submit',event=>{event.preventDefault();const d=new FormData(f),a=Number(d.get('a')),b=Number(d.get('b')),op=d.get('op');const v=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:b===0?NaN:a/b;f.querySelector('output').textContent=Number.isFinite(v)?String(v):'Invalid calculation';});
}
