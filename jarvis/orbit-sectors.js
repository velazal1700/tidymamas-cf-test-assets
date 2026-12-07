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
    "subtitle": "BUSINESSES / FINANCE / PAYCHECK / GROWTH",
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
  if(id==='finance')return getFeed('personal-finance',owner);
  if(id==='calculator')return {state:'connected',value:null,rows:[],label:'Local calculator · no connector required',source:'On-device arithmetic tool',unit:'count'};
  const baseFeeds=known(owner?.live||{},owner?.records||{});
  const base=Object.hasOwn(baseFeeds,id)?baseFeeds[id]:null;
  const hasRows=({routes:'bookings',availability:'week',logistics:'week',escalations:'open'})[id];
  if(base&&(base.value!==null||(hasRows&&Array.isArray(owner?.records?.[hasRows]))||(id==='businesses'&&Number.isFinite(owner?.live?.todayCount))))return base;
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
const art = {
  operations: '<g stroke="#38bdf8" fill="rgba(14,165,233,0.16)"><ellipse cx="150" cy="144" rx="125" ry="26" stroke="#38bdf8" stroke-dasharray="6 4"/><polygon points="150,22 228,56 150,90 72,56" stroke-width="1.8" fill="rgba(56,189,248,0.22)"/><polygon points="72,56 150,90 150,142 72,108" fill="rgba(2,132,199,0.28)"/><polygon points="228,56 150,90 150,142 228,108" fill="rgba(56,189,248,0.14)"/><path d="M18 98H72M228 98H282M150 90V142" stroke="#7dd3fc" stroke-width="2"/><circle cx="150" cy="56" r="15" fill="rgba(251,146,60,0.35)" stroke="#fb923c"/><circle cx="72" cy="98" r="6" fill="#2effa8"/><circle cx="228" cy="98" r="6" fill="#2effa8"/></g>',
  human: '<g stroke="#2dd4bf" fill="rgba(45,212,191,0.18)"><ellipse cx="150" cy="144" rx="125" ry="26" stroke="#2dd4bf" stroke-dasharray="6 4"/><circle cx="150" cy="52" r="21" stroke-width="2" fill="rgba(56,189,248,0.25)"/><path d="M102 144V114Q102 82 150 82T198 114V144" stroke-width="2"/><circle cx="72" cy="48" r="14"/><path d="M40 128V104Q40 80 72 80T102 104"/><circle cx="228" cy="48" r="14"/><path d="M198 128V104Q198 80 228 80T260 104"/><path d="M86 52H129M171 52H214" stroke="#fb923c" stroke-width="1.6" stroke-dasharray="4 3"/></g>',
  capital: '<g stroke="#38bdf8" fill="rgba(14,165,233,0.18)"><ellipse cx="150" cy="146" rx="128" ry="24" stroke="#fbbf24" stroke-dasharray="6 4"/><rect x="44" y="72" width="46" height="74" rx="2"/><rect x="106" y="28" width="88" height="118" rx="2" fill="rgba(56,189,248,0.26)" stroke="#fbbf24" stroke-width="2"/><rect x="210" y="88" width="46" height="58" rx="2"/><path d="M150 12V28M122 48H178M122 68H178M122 88H178M122 108H178M56 90H78M56 110H78M222 106H244M222 126H244" stroke="#7dd3fc"/><path d="M22 146H278" stroke="#2effa8" stroke-width="2.2"/></g>',
  life: '<g stroke="#60a5fa" fill="rgba(96,165,250,0.18)"><ellipse cx="150" cy="144" rx="125" ry="25" stroke="#60a5fa" stroke-dasharray="5 4"/><circle cx="150" cy="84" r="62" stroke="#38bdf8" stroke-dasharray="4 4"/><path d="M82 90L150 34L218 90" stroke="#fbbf24" stroke-width="2.2"/><path d="M98 80V142H202V80" stroke-width="2"/><rect x="134" y="104" width="32" height="38" fill="rgba(56,189,248,0.32)"/><rect x="108" y="94" width="20" height="20"/><rect x="172" y="94" width="20" height="20"/><circle cx="150" cy="22" r="5" fill="#2effa8"/></g>',
  nexus: '<g stroke="#38bdf8" fill="rgba(56,189,248,0.18)"><ellipse cx="150" cy="146" rx="128" ry="25" stroke="#fb923c" stroke-dasharray="6 4"/><path d="M150 144V42Q136 12 108 28Q80 14 64 46Q34 54 42 88Q26 116 56 132Q80 152 102 134Q126 162 150 144Q174 162 198 134Q220 152 244 132Q274 116 258 88Q266 54 236 46Q220 14 192 28Q164 12 150 42Z" stroke-width="2"/><path d="M76 64L116 102L150 70L184 102L224 64M102 134L116 102L90 42M198 134L184 102L210 42" stroke="#fb923c" stroke-width="1.8"/><circle cx="150" cy="70" r="8" fill="#fb923c"/><circle cx="116" cy="102" r="5" fill="#6be5ff"/><circle cx="184" cy="102" r="5" fill="#6be5ff"/></g>',
};
const quickDockItems = [
  ['orbit-sector:front','Core','command'],['orbit-sector:operations','Command','terminal'],['biz:overview','Business','briefcase'],
  ['orbit-sector:capital','Businesses','layers'],['detail:orbit-module/factory','Factory','layers'],['detail:orbit-module/tasks','Tasks','inbox'],
  ['detail:orbit-module/missions','Missions','target'],['orbit-sector:human','Workforce','users'],['detail:orbit-module/approvals','Approvals','eye'],
  ['detail:orbit-module/automations','Automations','settings'],['detail:business/social','Social','share'],['detail:business/money','Finance','chart'],
  ['detail:orbit-module/payroll','Paycheck','chart'],['orbit-sector:life','Family','heart'],['detail:orbit-module/vehicles','Vehicles','route'],
  ['detail:orbit-module/pets','Pets','heart'],['detail:orbit-module/work','Work','briefcase'],['detail:orbit-module/calculator','Calculator','sliders'],
];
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
  return '<div class="md-panel md-control-panel"><div class="md-panel-head"><strong>CONTROL &amp; QUEUE</strong><span>OWNER RECORDS</span></div><div class="orbit-subtabs md-tab-strip" role="group" aria-label="Queue filters">'+buttons+'</div>'+panels+click('detail:orbit-system/'+s.id+'/'+action,actionLabel,'md-cta-btn')+'</div>';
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
export function renderSector(s,owner,ui,extra=''){
  const {click,icon,escape}=ui;
  const connected=s.modules.filter(id=>getFeed(id,owner).state==='connected').length;
  const dirItem=id=>{
    const f=getFeed(id,owner);
    return click('detail:orbit-module/'+id,icon(definitions[id][1],15)+'<span>'+escape(titleFor(id))+'</span><i class="md-dot" data-state="'+f.state+'" aria-hidden="true"></i><small class="orbit-sr-only">'+escape(f.state.replaceAll('_',' '))+'</small><b aria-hidden="true">›</b>','md-dir-btn');
  };
  const orbNode=id=>{
    const f=getFeed(id,owner);
    return click('detail:orbit-module/'+id,icon(definitions[id][1],15)+'<span><strong>'+escape(titleFor(id))+'</strong><small>'+escape(reading(f))+'</small></span>','md-orb-node');
  };
  // Unique local filter: the former global jarvis-bloom ID was not defined in the shell.
  const bloom='jarvis-bloom-'+s.id;
  const graphic='<div class="md-holo-stage orbit-hologram"><svg viewBox="0 0 300 175" aria-hidden="true"><defs><filter id="'+bloom+'" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs><g class="orbit-glow-layer" filter="url(#'+bloom+')">'+art[s.id]+'</g><g class="orbit-crisp-layer">'+art[s.id]+'</g></svg></div>';
  return '<section class="orbit-sector md-desktop-sector" data-orbit-sector="'+s.id+'" data-orbit-x="'+s.x+'" aria-label="'+escape(s.name)+'"><div class="md-bridge-frame">'+
    '<header class="md-top-bar"><div class="md-brand-badge">'+icon(s.icon,20)+'<div><strong>J.A.R.V.I.S. ORBIT ROOM</strong><small>TidyMamas · Cleveland, Ohio · '+escape(s.section)+'</small></div></div>'+
    '<div class="md-chamfer-title"><h2>'+escape(s.name)+'</h2><small>'+escape(s.subtitle)+'</small></div>'+
    '<div class="md-node-status"><span class="md-pill-online">CLEVELAND NODE · '+Math.round(s.x/7800*360)+'°</span><span class="md-pill-view">ORBIT ROOM · '+escape(s.section)+'</span></div></header>'+
    '<div class="md-kpi-strip">'+s.metrics.map(id=>metricCard(id,owner,click,icon,escape)).join('')+'</div>'+
    '<div class="md-main-deck"><aside class="md-panel md-dir-panel"><div class="md-panel-head"><strong>SYSTEM DIRECTORY</strong><span>'+connected+'/'+s.modules.length+' CONNECTED</span></div><div class="md-dir-list">'+s.modules.map(dirItem).join('')+'</div>'+
    '<div class="md-dir-footer">'+click('orbit-center','Reset 0°','md-mini-btn')+click('detail:orbit-system/'+s.id+'/sources','Sources','md-mini-btn')+click('detail:orbit-system/'+s.id+'/inbox','Inbox','md-mini-btn')+'</div></aside>'+
    '<section class="md-panel md-center-stage"><div class="md-stage-top"><span>'+escape(s.core)+'</span><em data-ready="'+(connected>0)+'">'+connected+'/'+s.modules.length+' SOURCES CONNECTED</em></div>'+graphic+'<div class="md-orb-grid">'+s.featured.map(orbNode).join('')+'</div></section>'+
    '<aside class="md-right-col">'+controlQueue(s,owner,ui)+'<div class="md-panel"><div class="md-panel-head"><strong>DIAGNOSTICS</strong><span>BRIDGE</span></div><div class="md-diag-list">'+s.metrics.map(id=>sourceRow(id,owner,ui)).join('')+'</div></div></aside></div>'+
    '<footer class="md-bottom-strip"><div class="md-bottom-title"><strong>'+escape(s.footerTitle)+'</strong><small>'+escape(s.footerSub)+'</small></div><div class="md-bottom-stats">'+s.bottomStats.map(id=>{const f=getFeed(id,owner);return click('detail:orbit-module/'+id,'<small>'+escape(titleFor(id))+'</small><strong>'+escape(reading(f))+'</strong>','md-bstat');}).join('')+'</div></footer>'+
    '<nav class="md-quick-dock" aria-label="Quick module navigation">'+quickDockItems.map(([act,label,ico])=>click(act,icon(ico,14)+'<span>'+escape(label)+'</span>','md-dock-item','aria-label="'+escape(label)+'"')).join('')+'</nav>'+
    extra+'</div></section>';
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
