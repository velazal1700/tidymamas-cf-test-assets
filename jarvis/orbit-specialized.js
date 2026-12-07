// Specialized owner-facing views. All observations are supplied by the authenticated bridge.
const arr=v=>Array.isArray(v)?v:[];
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const fmt=v=>v===null||v===undefined?'—':typeof v==='object'?JSON.stringify(v):String(v);
const usd=v=>finite(v)?v.toLocaleString('en-US',{style:'currency',currency:'USD'}):'—';
export const providerNeeds={
 hiring:'Authorized hiring/applicant records',reviews:'Employee performance reviews',publishing:'Authorized scheduled-post and publication feed',
 payroll:'Authorized read-only payroll reporting',margin:'Revenue and matching expense records',subscriptions:'Recurring expense records',payouts:'Verified payout reporting',tax:'Verified tax records',
 maintenance:'Vehicle/property maintenance records',supplies:'Inventory source',routines:'Household routine records',utilities:'Utility accounts',evolution:'Verified improvement executions and evaluations',council:'Actual council session records'
};
export const entryFields={
 family:[['relationship','Relationship'],['importantDate','Important date','date'],['schedule','Schedule / recurring commitments'],['notes','Family notes']],
 vehicles:[['year','Year','number'],['make','Make'],['model','Model'],['mileage','Odometer miles','number'],['nextService','Next service date','date'],['notes','Service notes']],
 pets:[['species','Species'],['habitat','Habitat'],['careSchedule','Care schedule'],['nextCare','Next care date','date'],['notes','Care notes']],
 'pet-readings':[['pet','Pet / habitat'],['measuredAt','Reading date','date'],['temperature','Temperature (°F)','number'],['humidity','Humidity (%)','number'],['notes','Reading notes']],
 work:[['employer','Employer'],['date','Work date','date'],['hours','Hours worked','number'],['notes','Shift notes']],
 'work-log':[['employer','Employer'],['date','Work date','date'],['hours','Hours worked','number'],['notes','Shift notes']],
 factory:[['business','Business'],['process','Process'],['dueDate','Target date','date'],['notes','Production notes']],
 production:[['business','Business'],['productType','Product type'],['stage','Production stage'],['dueDate','Target date','date'],['notes','Product notes']],
 expansion:[['business','Business'],['goal','Goal'],['targetDate','Target date','date'],['notes','Evidence / next steps']],
 notes:[['category','Category'],['notes','Content']],
 radar:[['source','Evidence source'],['notes','Opportunity / evidence'],['nextStep','Next step']]
};
export function ownerFields(id){return entryFields[id]||[];}
export function ownerFieldForm(id,record,escape){
 const data=record?.data?.jarvisOwnerDetails||{};
 const fields=ownerFields(id);
 return fields.length?'<fieldset class="wb-fieldset"><legend>Owner-entered details</legend><p class="muted">Saved to this record, not an external provider. Leave unknown fields blank.</p>'+fields.map(([key,label,type='text'])=>'<label>'+escape(label)+'<input name="od-'+key+'" type="'+type+'" '+(type==='number'?'step="any" ':'')+'maxlength="500" value="'+escape(data[key]??'')+'"></label>').join('')+'</fieldset>':'';
}
export function entryData(id,record,form){
 const fields=ownerFields(id);
 if(!fields.length)return undefined;
 const base=record?.data&&typeof record.data==='object'&&!Array.isArray(record.data)?record.data:{};
 const details={...(base.jarvisOwnerDetails||{})};
 for(const [key,,type] of fields){const raw=String(form.get('od-'+key)||'').trim();if(!raw){delete details[key];continue;}if(type==='number'){const n=Number(raw);if(!finite(n)||n<0||(key==='humidity'&&n>100))throw Error('Invalid number');details[key]=n;}else details[key]=raw.slice(0,500);}
 const data={...base,jarvisOwnerDetails:details};
 if(JSON.stringify(data).length>8000)throw Error('Record exceeds storage limit');
 return data;
}
export function describeOwnerFields(id,record){
 const d=record?.data?.jarvisOwnerDetails||{};
 return ownerFields(id).filter(([k])=>d[k]!==undefined&&d[k]!=='').map(([k,l])=>l+': '+fmt(d[k])).join(' · ');
}
export function specializedPanel(id,owner,ui,getFeed){
 const {click,escape:e}=ui, snap=owner.intelligenceSnapshot?.()||{},core=snap.core,high=snap.high,ai=snap.ai;
 const state=core?.state,missions=arr(state?.missions),tasks=missions.flatMap(m=>arr(m.tasks).map(t=>({...t,mission:m.title,missionId:m.id})));
 const box=(title,body)=>'<section class="glass upgrade-panel wb-special"><h3>'+e(title)+'</h3>'+body+'</section>';
 const empty=(label)=>'<p class="muted">'+e(label)+'</p>';
 const dl=items=>'<dl class="record-detail">'+items.map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(fmt(v))+'</dd></div>').join('')+'</dl>';
 const article=(title,body)=>'<details class="wb-item"><summary>'+e(fmt(title))+'</summary>'+body+'</details>';
 const searchable=(items)=>'<label>Search this view<input type="search" data-special-search></label><div data-special-list>'+items.map(v=>'<div data-special-item>'+v+'</div>').join('')+'</div>';
 const rows=(items,fn,missing)=>items.length?searchable(items.map(fn)):empty(missing);
 const metric=(label,value)=>'<div><small>'+e(label)+'</small><strong>'+e(fmt(value))+'</strong></div>';
 const metrics=items=>'<div class="wb-metrics">'+items.map(v=>metric(...v)).join('')+'</div>';
 const runtime=arr(high?.agents),roster=arr(core?.agents);
 const allAgents=[...new Set([...roster,...runtime.map(a=>a.agent)].filter(x=>typeof x==='string'))];
 if(id==='agents'||id==='resources'){
  const budget=core?.budget;
  return box(id==='agents'?'Individual AI agent headquarters':'Agent resources and execution limits',
   metrics([['Registered roles',core?roster.length:null],['Runtime reports',high?runtime.length:null],['Running tasks',high?runtime.reduce((n,r)=>n+(finite(r.running)?r.running:0),0):null],['Remaining reported neurons',budget?.remainingNeurons]])+
   empty('Registered roles are not proof of activation. Runtime counters are reported by the engine, not inferred.')+
   rows(allAgents,name=>{const r=runtime.find(x=>x.agent===name),assigned=tasks.filter(t=>t.agent===name);return article(name,dl([['Runtime',r?(r.running>0?'Running tasks reported':'No running tasks reported'):'Not reported'],['Attempt limit',r?.limit],['Attempts',r?.attempts],['Running',r?.running],['Estimated neurons',r?.neuronsEst],['Budget usage',budget?.agentUsage?.[name]],['Allowed tools',arr(core?.rolePermissions?.[name]).join(', ')||null],['Recorded assigned tasks',core?assigned.length:null]])+assigned.map(t=>article(t.title,dl([['Mission',t.mission],['Status',t.status],['Tool',t.tool],['Dependencies',arr(t.dependencies).join(', ')||'None recorded'],['Evidence',t.evidence]]))).join(''));},'No authenticated agent roster received.'));
 }
 if(id==='missions'||id==='command'||id==='collaboration'){
  const grouped=Object.groupBy?Object.groupBy(missions,m=>m.status):missions.reduce((o,m)=>{const k=String(m.status);(o[k]??=[]).push(m);return o;},Object.create(null));
  return box(id==='command'?'Engine control and mission briefing':id==='collaboration'?'Recorded inter-agent dependencies':'Mission execution board',
   metrics([['Engine mode',state?.mode],['Paused',state?.paused],['Missions',state?missions.length:null],['Recorded tasks',state?tasks.length:null]])+
   (id==='collaboration'?rows(tasks.filter(t=>arr(t.dependencies).length),t=>article(t.title,dl([['Mission',t.mission],['Agent',t.agent],['Status',t.status],['Dependencies',arr(t.dependencies).map(k=>tasks.find(x=>x.id===k)?.title||k).join(', ')]])),'No recorded task dependencies supplied.'):Object.entries(grouped).map(([k,group])=>'<h4>'+e(k)+'</h4>'+group.map(m=>article(m.title,dl([['Business',m.business],['Priority',m.priority],['Deadline',m.deadline],['Reported progress',m.progress],['Status',m.status]])+arr(m.tasks).map(t=>article(t.title,dl([['Agent',t.agent],['Tool',t.tool],['Status',t.status],['Dependencies',arr(t.dependencies).join(', ')||'None recorded'],['Evidence',t.evidence]]))).join(''))).join('')).join('')+(!state?empty('Engine state unavailable.'):''))+
   (id==='command'?box('Owner actions',click('detail:orbit-system/front/mission','Create mission record','primary')+click('detail:orbit-module/approvals','Review approvals','mini')):''));
 }
 if(id==='memory')return box('Searchable intelligence library',rows(arr(state?.memory).filter(m=>!m.archivedAt),m=>article(m.category+' · '+m.source,dl([['Content',m.content],['Verified',m.verified],['Created',m.createdAt],['Updated',m.updatedAt]])),'No unarchived memory records supplied.'));
 if(id==='sentinel')return box('Security incident register',rows(arr(state?.incidents),m=>article(m.id,dl([['Status',m.status],['Reason',m.reason],['Mission',m.missionId],['Task',m.taskId],['Time',m.timestamp]])),'No incident records supplied. This is not a system health certification.'));
 if(id==='approvals')return box('Owner approval decisions',rows(arr(state?.approvals),m=>article(m.title,dl([['Status',m.status],['Proposed action',m.proposedAction],['Proposed input',m.proposedInput],['Created',m.createdAt],['Decision time',m.decidedAt]])),'No approval records supplied.')+click('detail:orbit-system/human/approve','Review pending decision','primary'));
 if(id==='neural')return box('AI provider and budget',dl([['Provider',ai?.provider?.name],['Reported connection',ai?.connectionStatus],['Protection state',ai?.zeroCost?.protectionState],['Protection reason',ai?.zeroCost?.protectionReason],['Estimated daily use',ai?.zeroCost?.dayNeuronsUsedEst],['Reported daily allowance',ai?.zeroCost?.dailyAllowanceNeurons],['Engine paused',state?.paused]])+empty('These are provider-reported values, not a guarantee of billing or free quota.'));
 if(id==='automations'||id==='playbook')return box('Scheduler and execution history',dl([['Configured',high?.scheduler?.configured],['Connected',high?.scheduler?.connected],['Last tick (reported)',high?.scheduler?.lastTick?new Date(high.scheduler.lastTick).toISOString():null],['Interval minutes',high?.scheduler?.intervalMinutes]])+rows(arr(high?.jobs),j=>article(j.name,dl([['Action',j.action],['Enabled',j.enabled],['Requires approval',j.requires_approval],['Next execution (reported)',j.next_at?new Date(j.next_at).toISOString():null]])+arr(high?.runs).filter(r=>r.job_id===j.id).map(r=>article(r.status,dl([['Run ID',r.id],['Detail',r.detail],['Created (reported)',r.created_at?new Date(r.created_at).toISOString():null]]))).join('')),'No authenticated scheduled job records supplied.'));
 if(id==='connectors')return box('Provider connection diagnostics',rows(arr(high?.integrations),i=>article(i.name||i.provider,dl([['Provider',i.provider],['Status',i.status],['Configured',i.configured],['Stale',i.stale],['Last update (reported)',i.updatedAt?new Date(i.updatedAt).toISOString():null]])),'No individual provider diagnostics supplied.')+click('detail:activation-center','Open activation center','primary'));
 if(id==='simulator'||id==='forecast'||id==='forecast14'){
   const f=getFeed(id==='forecast14'?'forecast14':'forecast',owner),days=id==='forecast14'?14:7,series=owner.live?.chartSeries;
   const valid=f.state==='connected'&&finite(f.value)&&Array.isArray(series)&&series.length>=days&&series.slice(0,days).every(finite);
   return box('Booked revenue scenario simulator',valid?metrics([['Booked baseline',usd(f.value)],['Horizon',days+' days']])+'<label>Scenario adjustment (%) <input data-scenario type="range" min="-50" max="50" step="5" value="0" data-baseline="'+f.value+'"></label><output data-scenario-out>'+usd(f.value)+' · 0%</output><div class="wb-chart" role="img" aria-label="Recorded booked revenue by day">'+series.slice(0,days).map((v,i)=>'<div><small>Day '+(i+1)+'</small><span style="--bar:'+Math.max(0,Math.min(100,v/Math.max(1,...series.slice(0,days))*100))+'%"></span><small>'+e(usd(v))+'</small></div>').join('')+'</div>'+empty('User-adjusted arithmetic scenarios, not predictions or guaranteed revenue. No AI-generated figures.'):empty('Booked outlook is unavailable.'));
 }
 if(id==='businesses'||id==='twins'||id==='revenue'||id==='capital-flow'||id==='accounts'||id==='performance'||id==='growth')return box('TidyMamas recorded operating measures',metrics([['Month collected',usd(getFeed('revenue',owner).value)],['Today booked',usd(getFeed('booked-today',owner).value)],['Outstanding',usd(getFeed('accounts',owner).value)],['Completed today',getFeed('today-completed',owner).value],['Active clients',getFeed('active-clients',owner).value],['Recorded leads',getFeed('growth',owner).value]])+empty('Scope: TidyMamas only. Other businesses need independently authorized records; no blended financial assumptions.')+click('detail:business/money','Open financial records','mini')+click('detail:orbit-module/expansion','Business goals','mini'));
 if(id==='routes'||id==='logistics'||id==='availability'||id==='assignments'||id==='workforce'||id==='escalations')return box('Owner schedule and team operations',metrics([['Scheduled today',getFeed('routes',owner).value],['Completed today',getFeed('today-completed',owner).value],['Attention items',getFeed('escalations',owner).value]])+click('detail:business/week','Open schedule','mini')+click('detail:attention','Review attention queue','mini')+empty('Recorded assignments and schedules only. No route optimization or employee availability is inferred.'));
 if(Object.hasOwn(providerNeeds,id))return box('Required data source',empty(providerNeeds[id])+empty('A manually entered note cannot replace provider verification. This module stays unavailable until an authorized source is wired and tested.')+click('detail:activation-center','Open activation center','primary'));
 if(ownerFields(id).length)return box('Record workspace',empty('Add or edit '+ownerFields(id).map(([,l])=>l.toLowerCase()).join(', ')+' in the owner record editor below.'));
 return '';
}
export function bindSpecialized(root){
 const q=root.querySelector('[data-special-search]');
 for(const input of root.querySelectorAll('[data-special-search]'))input.addEventListener('input',()=>{for(const item of input.parentElement.parentElement.querySelectorAll('[data-special-item]'))item.hidden=!item.textContent.toLowerCase().includes(input.value.toLowerCase());});
 const range=root.querySelector('[data-scenario]');
 if(range)range.addEventListener('input',()=>{const p=Number(range.value);root.querySelector('[data-scenario-out]').textContent=usd(Number(range.dataset.baseline)*(1+p/100))+' · '+(p>0?'+':'')+p+'%';});
}
