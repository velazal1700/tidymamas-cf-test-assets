export const screenNames = [
  ['Cleveland Atlas','Downtown operations cockpit'],
  ['Chronos Array','Temporal operations deck'],
  ['Ghost Protocol','Phosphor intelligence terminal'],
  ['Prism Constellation','Spatial workspace network'],
  ['Abyssal Observatory','Deep-field observation station']
];
export const businessNames = [
  ['Cleveland Business Atlas','Interactive Cleveland blueprint'],
  ['Auric Exchange','Transparent financial vault'],
  ['Habitat','Living client library'],
  ['Afterimage','Holographic broadcast console'],
  ['Furnace','Lead conversion facility']
];

const businessKeys=['bookings','clients','money','week','leads','open','social'];
const workspaceKeys=['command','intelligence','tidymamas','life','operations','capital','integrations','setup','settings','muse'];
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plot=values=>{const valid=Array.isArray(values)&&values.length>0&&values.every(v=>typeof v==='number'&&Number.isFinite(v));const max=valid?Math.max(1,...values):1;return '<svg class="scope-plot" viewBox="0 0 240 56" preserveAspectRatio="none" aria-hidden="true"><path class="scope-grid" d="M0 14h240M0 28h240M0 42h240M30 0v56M60 0v56M90 0v56M120 0v56M150 0v56M180 0v56M210 0v56"/>'+(valid?'<path class="scope-trace" d="'+values.map((v,i)=>(i?'L':'M')+(i*240/Math.max(1,values.length-1))+' '+(54-52*Math.max(0,v)/max)).join(' ')+'"/>':'')+'</svg>';};

export function renderScene(d) {
  const {id,biz,workspace,panel,workspaceLinks,sectionLinks,detail,route,section,triage,routes,forecast,records,wave,widget,body,gauges,chronosTimes}=d;
  const [name,description]=(biz?businessNames:screenNames)[id-1];
  const overview=panel==='overview';
  const series=Array.isArray(d.observedSeries)&&d.observedSeries.every(v=>typeof v==='number'&&Number.isFinite(v))?d.observedSeries:[];
  const scopePlot=plot(series);
  const active=key=>records(overview?key:panel);
  const art='<div class="scene-art" aria-hidden="true"></div>';
  const title=(label=name,sub=description)=>'<div class="instrument-title"><span class="eyebrow"><i class="signal"></i> '+(biz?'TIDYMAMAS / CLEVELAND':'JARVIS / 5026')+'</span><h1>'+label+'</h1><p>'+sub+'</p></div>';
  const glass=(html,cls)=>'<section class="glass instrument '+cls+'">'+html+'</section>';
  const head=(text,key)=>'<header class="instrument-head">'+(key?detail(key,text+'<span aria-hidden="true">↗</span>','instrument-open'):text)+'</header>';
  const module=(text,key,html,cls='')=>glass(head(text,key)+html,cls);
  const gauge=(key,value,label,pct)=>detail(key,'<span class="gauge-dial" style="--fill:'+pct+'%"><strong>'+value+'</strong></span><span>'+label+'</span>','data-gauge');
  const barfield=(key,text)=>detail(key,'<span class="telemetry-bars" aria-hidden="true">'+series.map((n,i)=>'<i style="--h:'+Math.max(0,n/Math.max(1,...series)*100)+'%;--i:'+i+'"></i>').join('')+'</span><span>'+text+'</span>','bar-instrument');
  const sequence=(items,cls='')=>'<div class="sequence '+cls+'">'+items.map(([time,label,key])=>detail(key,'<time>'+escape(time)+'</time><i></i><strong>'+escape(label)+'</strong>','sequence-event')).join('')+'</div>';
  const console=module('AUDIO TRANSDUCER','command',detail('command',wave(36)+'<span>Open voice command</span>','audio-instrument'),'audio-module');
  const access='<nav class="scene-workspaces" aria-label="Workspaces">'+workspaceLinks+'</nav>';
  const sections='<nav class="scene-sections" aria-label="Business sections">'+sectionLinks+'</nav>';
  const selected=biz&&!overview?d.label(panel):name;
  const readings=glass(widget('bookings')+widget('money')+widget('routes')+widget('triage'),'instrument-readings');
  const sensor=module('CORE SIGNAL','telemetry',detail('telemetry',scopePlot+'<span>Recorded booked outlook</span>','scope-instrument'),'signal-module');
  const dataStrip=module('CURRENT WORKSPACES','workspaces',access,'workspace-strip');
  const times=chronosTimes&&chronosTimes.length?chronosTimes:[['Today','No cleans booked today','business/bookings']];
  let layout;

  if(!biz&&workspace!=='home'){
    layout='<div class="workspace-hud">'+glass(art+title(workspace,description)+scopePlot,'workspace-head')+body+dataStrip+'</div>';
  } else if(!biz&&id===1){
    layout='<div class="atlas-room"><div class="atlas-room-floor" aria-hidden="true"></div><div class="cle-command reactor-hud atlas-bento">'+
      '<div class="reactor-main">'+glass(title('Cleveland Atlas','Downtown holographic blueprint')+d.atlas,'atlas-center')+console+'</div>'+
      '<div class="reactor-left">'+module('SYSTEM HEALTH','telemetry','<div class="gauge-bank">'+gauge('telemetry',d.online?'ON':'OFF','Core link',d.online?100:0)+gauge('queue',d.queueCount,'Queued',Math.min(d.queueCount*10,100))+'</div>'+barfield('telemetry','Recorded booked outlook'),'diagnostic-module')+records('integrations')+records('week')+'</div>'+
      '<div class="reactor-right">'+d.dispatch+triage+forecast+'</div>'+
      '<div class="cle-right">'+module('QUICK ACTIONS','command','<div class="cle-quick">'+detail('command','Voice command','mini')+detail('business/social','Posting calendar','mini')+detail('routes','Route forecast','mini')+detail('queue','Offline queue','mini')+'</div>','cle-shortcuts')+records('open')+records('bookings')+'</div>'+dataStrip+'</div></div>';
  } else if(!biz&&id===2){
    layout='<div class="chrono-hud">'+glass(art+title()+sequence(times,'horizontal-trace'),'chrono-trace')+
      module('TODAY’S ROUTE','routes',sequence(times.slice(0,3),'vertical-trace'),'chrono-deck')+forecast+
      '<div class="chrono-focus">'+triage+sensor+'</div>'+console+dataStrip+'</div>';
  } else if(!biz&&id===3){
    layout='<div class="diagnostic-hud terminal-frame">'+art+
      '<aside>'+title()+dataStrip+sensor+'</aside><div class="terminal-deck">'+
      module('INTENT ROUTING','command','<div class="terminal-prompt"><span>omega@jarvis:~</span> ROUTE AN INTENT <i></i></div>','prompt-deck')+
      readings+d.signalLab+triage+forecast+'</div>'+console+'</div>';
  } else if(!biz&&id===4){
    const network=workspaceKeys.map((key,i)=>route(key,'<span class="crystal" aria-hidden="true"></span><span data-node="'+i+'">'+d.label(key)+'</span>','prism-node n'+i)).join('');
    layout='<div class="constellation-hud">'+glass(art+title()+'<div class="prism-net"><div class="prism-lines"></div>'+network+'</div>','constellation-map')+
      '<div class="constellation-instruments">'+sensor+triage+'</div>'+readings+forecast+console+'</div>';
  } else if(!biz&&id===5){
    layout='<div class="depth-hud">'+glass(art+title()+'<div class="depth-ruler">'+sequence([['000','Crew activity','business/bookings'],['200','Route projection','routes'],['600','Anomalies','triage'],['1000','Revenue','forecast']],'vertical-trace')+'</div>','depth-scan')+
      '<div class="depth-channel">'+sensor+routes+triage+'</div><div class="depth-analysis">'+forecast+console+'</div>'+dataStrip+'</div>';
  } else if(id===1){
    layout='<div class="business-atlas-workspace">'+
      module('TIDYMAMAS SECTIONS','business/overview',sections,'business-atlas-nav')+
      '<div class="business-atlas-center">'+d.businessMap+console+'</div>'+
      '<div class="business-atlas-records">'+active('bookings')+'</div>'+
      '<div class="business-atlas-analysis">'+routes+triage+'</div></div>';
  } else if(id===2){
    layout='<div class="ledger-hud">'+glass(art+title(selected,'Payments · Cleveland')+'<div class="gauge-bank">'+gauge('business/money',gauges.today.text,'Today',gauges.today.pct)+gauge('forecast',gauges.projected.text,'Projected',gauges.projected.pct)+gauge('business/money',gauges.overdue.text,'Overdue',gauges.overdue.pct)+'</div>','ledger-header')+
      module('BUSINESS SECTIONS','business/overview',sections,'ledger-nav')+
      '<div class="ledger-records">'+active('money')+'</div><div class="ledger-analysis">'+forecast+barfield('forecast','Revenue projection')+'</div>'+console+'</div>';
  } else if(id===3){
    layout='<div class="habitat-hud">'+glass(art+title(selected,'Client records · Cleveland')+
      '<div class="habitat-tray">'+d.clients.map((client,i)=>detail('record/clients/'+i,'<div class="specimen-portrait"><span>'+escape(String(client[1]||'').split(' ').map(n=>n[0]).join(''))+'</span></div><strong>'+escape(client[1])+'</strong><small>'+escape(client[2])+'</small>','glass specimen')).join('')+'</div>','habitat-field')+
      module('BUSINESS SECTIONS','business/overview',sections,'habitat-nav')+
      '<div class="habitat-records">'+active('clients')+'</div><div class="habitat-agenda">'+records('week')+sensor+'</div>'+console+'</div>';
  } else if(id===4){
    layout='<div class="broadcast-hud">'+glass(art+title(selected,'Publishing · Cleveland')+
      detail('business/social','<span class="viewfinder-mark"></span><span class="viewfinder-label">OPEN POSTING CALENDAR</span>','broadcast-scope'),'broadcast-screen')+
      '<div class="broadcast-calendar">'+active('social')+'</div>'+
      '<div class="broadcast-rack">'+module('BUSINESS SECTIONS','business/overview',sections,'broadcast-nav')+records('open')+'</div>'+d.publishingQueue+console+'</div>';
  } else {
    layout='<div class="pipeline-hud">'+glass(art+title(selected,'Lead conversion · Cleveland')+
      '<div class="furnace-line">'+['Intake','Qualify','Quote','Booked'].map((label,i)=>module(label,'record/leads/'+i,detail('record/leads/'+i,'<small>'+escape(d.leads[i]?.[0]??'—')+'</small><strong>'+escape(d.leads[i]?.[1]??'—')+'</strong><span>'+escape(d.leads[i]?.[2]??'—')+'</span><b>'+escape(d.leads[i]?.[4]??'—')+'</b>','lead-cell'),'furnace-chamber')).join('')+'</div>','pipeline-drive')+
      module('BUSINESS SECTIONS','business/overview',sections,'pipeline-nav')+
      '<div class="pipeline-records">'+active('leads')+'</div><div class="pipeline-review">'+triage+forecast+'</div>'+console+'</div>';
  }
  if(biz&&id!==1) layout+=glass(head('CLEVELAND ATLAS','business/overview')+d.atlas,'business-atlas');
  return '<main class="rebuild scene hud-console '+(biz?'b':'j')+id+'" id="main">'+layout+'</main>';
}
