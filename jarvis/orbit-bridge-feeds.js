// Read-only projection of the existing authenticated app CommandResult contract.
// Muse supplies invoke(command), using the owner gate and existing signed bridge.
// Never put an RPC hash, credential, private data cache or direct worker URL here.
const accepted=new Set(['connected','setup_required','reauthenticate','unavailable','rejected']);
export function unwrapOrbitResult(raw){
  if(raw&&typeof raw==='object'&&Object.hasOwn(raw,'result')){
    if(raw.error!==null&&raw.error!==undefined&&raw.error!==false&&raw.error!=='')return {state:'unavailable'};
    raw=raw.result;
  }
  return raw&&accepted.has(raw.state)?raw:{state:'unavailable'};
}
const list=v=>Array.isArray(v)?v:null;
const str=v=>typeof v==='string'?v:'';
const line=(title,detail='',status='')=>({title:str(title),detail:str(detail),status:str(status)});
const flag=v=>v===true||v===1;
const active=v=>typeof v==='string'&&v.toUpperCase()==='PENDING';
const source='Owner command bridge';
const result=(response,rows,label,value=null,unit='count')=>({state:'connected',source,observedAt:str(response.observedAt),rows,label,value,unit});
const unavailable=(state='unavailable')=>({state,source});
const project=(target,response,ids,fn)=>{
  if(response.state!=='connected'){for(const id of ids)target[id]=unavailable(response.state);return;}
  try{const feeds=fn(response.data,response);for(const id of ids)target[id]=feeds[id]||unavailable();}catch{for(const id of ids)target[id]=unavailable();}
};
const fromRows=(r,items,label,map)=>Array.isArray(items)?result(r,items.map(map),label,items.length):unavailable();
const entryLine=e=>line(e.title,e.kind,e.status);
export const bridgeFeedIds=['neural','agents','missions','approvals','memory','sentinel','connectors','tasks','automations','social','family','vehicles','pets','work','factory','expansion','notes','muse','playbook','radar','production','resources','policy','collaboration','home-tasks','agenda','orbit-handoffs','personal-finance','bills','high-tasks','work-log','pet-readings','core-activity','agent-tools','command','operations-settings'];
export async function refreshOrbitFeeds(invoke,{dashboard}={}){
  const out=projectOrbitDashboard(dashboard);
  const fetchCommand=async command=>{try{return unwrapOrbitResult(await invoke(command));}catch{return unavailable();}};
  if(typeof invoke!=='function'){for(const id of bridgeFeedIds)out[id]=unavailable('setup_required');return out;}
  const [core,state,social,entries,muse,ai,workflow]=await Promise.all([
    {operation:'core.state'},{operation:'state.read'},{operation:'social.read'},{operation:'entries.list'},{operation:'muse.status'},{operation:'ai.status'},{operation:'core.workflow.list'}
  ].map(fetchCommand));
  project(out,core,['agents','missions','approvals','memory','sentinel','resources','policy','collaboration','core-activity','agent-tools','command','operations-settings'],(d,r)=>{
    const s=d?.state??{};
    const approvals=list(s.approvals)?.filter(a=>active(a.status));
    const memory=list(s.memory)?.filter(m=>!m.archivedAt);
    return {
      command:typeof s.paused==='boolean'&&Array.isArray(s.missions)&&typeof s.mode==='number'?result(r,[line('Core operating mode',String(s.mode),s.paused?'Paused':'Not paused')],'Recorded core missions',s.missions.length):unavailable(),
      'operations-settings':typeof d?.config?.configVersion==='number'&&typeof d?.config?.automation?.enabled==='boolean'?result(r,[line('Automation policy',d.config.automation.timezone,d.config.automation.enabled?'Enabled':'Disabled')],'Reported configuration version',d.config.configVersion):unavailable(),
      'core-activity':fromRows(r,s.activity,'Recorded core activity',a=>line(a.type,a.timestamp)),
      'agent-tools':fromRows(r,d?.tools,'Reported tools',t=>line(t.name,t.type)),
      agents:fromRows(r,list(d?.agents)?[...new Set(d.agents)]:null,'Reported agent roles · not active agents',a=>line(a)),
      missions:fromRows(r,s.missions,'Recorded missions',m=>line(m.title,m.business,m.status)),
      approvals:fromRows(r,approvals,'Pending owner approvals',a=>({...line(a.title,'Owner decision required',a.status),recordId:a.id})),
      memory:fromRows(r,memory,'Unarchived memory records',m=>line(m.category,m.source,m.verified?'Verified':'Unverified')),
      sentinel:fromRows(r,s.incidents,'Recorded incidents · not a health score',i=>line('Incident '+i.id,str(i.timestamp),i.status)),
      resources:fromRows(r,d?.tools,'Reported registered tools · not capacity',t=>line(t.name,t.type)),
      policy:typeof d?.agentPolicyVersion==='number'?result(r,[],'Reported agent policy version',d.agentPolicyVersion):unavailable(),
      collaboration:typeof d?.verifiedDependencyHandoffs==='boolean'?result(r,[],'Verified dependency handoff support: '+(d.verifiedDependencyHandoffs?'reported enabled':'reported disabled')):unavailable()
    };
  });
  project(out,state,['tasks','automations','connectors','home-tasks','agenda','orbit-handoffs','personal-finance','bills','high-tasks'],(d,r)=>({
    'personal-finance':typeof d?.finance?.balanceCents==='number'&&Number.isFinite(d.finance.balanceCents)?result(r,[],'Recorded bridge balance · not bank live balance',d.finance.balanceCents/100,'USD'):unavailable(),
    bills:fromRows(r,d?.finance?.upcomingBills,'Recorded upcoming bills',b=>line(b.name,b.due_date,b.status)),
    'high-tasks':fromRows(r,list(d?.tasks)?.filter(t=>!flag(t.completed)&&t.priority==='high'),'High-priority open tasks',t=>line(t.title,t.due_date,t.priority)),
    'orbit-handoffs':fromRows(r,list(d?.tasks)?.filter(t=>typeof t.category==='string'&&/^orbit:(front|operations|human|nexus|capital|life)$/.test(t.category)&&!flag(t.completed)),'Open persisted orbit handoffs',t=>({...line(t.title,t.notes,t.priority),destination:t.category.slice(6),recordId:t.id})),
    tasks:fromRows(r,list(d?.tasks)?.filter(t=>!flag(t.completed)),'Open recorded tasks',t=>line(t.title,t.due_date,t.priority)),
    automations:fromRows(r,list(d?.automations)?.filter(a=>flag(a.enabled)),'Enabled automations · not running jobs',a=>line(a.name,'','Enabled')),
    connectors:fromRows(r,d?.integrations,'Reported integrations',i=>line(i.name,i.lastSuccessAt,i.status)),
    'home-tasks':fromRows(r,list(d?.tasks)?.filter(t=>!flag(t.completed)&&(!t.business||t.business==='personal')),'Open personal tasks · not classified as chores',t=>line(t.title,t.due_date,t.priority)),
    agenda:fromRows(r,list(d?.tasks)?.filter(t=>!flag(t.completed)&&(!t.business||t.business==='personal')&&typeof t.due_date==='string'&&t.due_date.length>0),'Personal open tasks with due dates · not calendar events',t=>line(t.title,t.due_date,t.priority))
  }));
  project(out,social,['social'],(d,r)=>({social:fromRows(r,list(d?.platforms)?.filter(p=>p.state==='connected'),'Connected platform records',p=>line(p.name,p.brandName,p.state))}));
  project(out,entries,['family','vehicles','pets','work','factory','expansion','notes','radar','production','work-log','pet-readings'],(d,r)=>{
    const e=list(d?.entries);
    const kinds={family:'family',vehicles:'vehicle',pets:'pet',work:'work-log',factory:'biz-factory',expansion:'biz-goal',notes:'knowledge',radar:'intel',production:'product','work-log':'work-log','pet-readings':'pet-reading'};
    return Object.fromEntries(Object.entries(kinds).map(([id,kind])=>[id,fromRows(r,e?.filter(x=>x.kind===kind),'Recorded '+kind+' entries',entryLine)]));
  });
  // Use the provider's explicit status, never infer it from the bridge response.
  project(out,muse,['muse'],(d,r)=>({muse:d?.connected===true&&d?.enabled===true&&Array.isArray(d.capabilities)?result(r,d.capabilities.map(c=>line(c)),'Muse reports connected'):unavailable(d?.enabled===false?'setup_required':'unavailable')}));
  project(out,ai,['neural'],(d,r)=>({neural:d?.configured===true&&typeof d?.connectionStatus==='string'&&d.connectionStatus.toLowerCase()==='connected'?result(r,[line(d.provider?.name,'AI provider',d.connectionStatus)],'Reported AI connection · '+d.connectionStatus):unavailable(d?.configured===false?'setup_required':'unavailable')}));
  project(out,workflow,['playbook'],(d,r)=>({playbook:fromRows(r,d?.workflows,'Saved workflow definitions · not running jobs',w=>line(w.name,'Revision '+w.revision))}));
  return out;
}

// Only call with the successful owner-gated getDashboard response.
// No credential handling, network calls, payroll calculations, or private cache.
export function projectOrbitDashboard(dashboard){
  const out=Object.create(null);
  const source='Owner dashboard · TidyMamas';
  const pack=(rows,label,value)=>({state:'connected',source,rows,label,value,unit:'count'});
  const members=list(dashboard?.members),teams=list(dashboard?.teams);
  if(members&&members.every(m=>m&&typeof m.name==='string'&&typeof m.id==='string')){
    const activeMembers=members.filter(m=>flag(m.active));
    out.workforce=pack(activeMembers.map(m=>line(m.name,m.employee_role,m.status)),'Active team-member records',activeMembers.length);
  }
  if(members&&teams&&Array.isArray(dashboard?.bookings)&&typeof dashboard.today==='string'){
    const memberById=new Map(members.filter(m=>m&&typeof m.id==='string').map(m=>[m.id,m.name]));
    const teamById=new Map(teams.filter(t=>t&&typeof t.id==='string').map(t=>[t.id,t.name]));
    const assigned=dashboard.bookings.filter(b=>b&&typeof b.name==='string'&&b.clean_date===dashboard.today&&!b.cancelled_at&&!b.name.trim().startsWith('BLOCK:')&&(b.member_id||b.team_id));
    out.assignments=pack(assigned.map(b=>line(b.service||'Cleaning',[
      memberById.get(b.member_id),teamById.get(b.team_id)
    ].filter(v=>typeof v==='string'&&v).join(' / ')||'Assigned record · roster name unavailable',b.clean_time||'')),
    'Stored booking assignments today · excludes recurrence projections',assigned.length);
  }
  return out;
}
