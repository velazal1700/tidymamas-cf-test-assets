// Owner-gated six-sector command fabric. No private records in storage.
import {unwrapOrbitResult} from './orbit-bridge-feeds.js';
const plans={
 front:{modules:['routes','availability','escalations','revenue','forecast','twins','growth','accounts','today-completed','today-upcoming','active-clients','quoted-leads','booked-today'],links:[['operations','routes'],['human','availability'],['capital','revenue'],['nexus','twins'],['life','agenda']],action:'task',signal:'Bookings → staffing → cash → intelligence'},
 operations:{links:[['human','assignments'],['nexus','missions'],['capital','forecast'],['front','routes'],['life','work']],action:'mission',signal:'Command → tasks → missions → delivery'},
 human:{links:[['operations','tasks'],['nexus','approvals'],['capital','payroll'],['front','availability'],['life','agenda']],action:'task',signal:'People → decisions → scheduled work'},
 nexus:{links:[['operations','missions'],['human','approvals'],['capital','forecast'],['front','twins'],['life','agenda']],action:'muse',signal:'Signals → evidence → owner decisions'},
 capital:{links:[['front','revenue'],['operations','factory'],['human','approvals'],['nexus','simulator'],['life','work']],action:'task',signal:'Revenue → obligations → planning'},
 life:{links:[['operations','tasks'],['human','availability'],['capital','accounts'],['nexus','memory'],['front','routes']],action:'task',signal:'Personal plans → tasks → availability'}
};
const valid=new Set(Object.keys(plans)),key='jarvis-orbit-prefs-v2';
const clean=v=>String(v??'').trim().slice(0,1000);
function preferences(){
 try{const p=JSON.parse(localStorage.getItem(key)||'{}');return {pins:Array.isArray(p.pins)?p.pins.filter(x=>typeof x==='string').slice(0,100):[],compact:!!p.compact,fx:p.fx!==false,widgets:p.widgets&&typeof p.widgets==='object'?p.widgets:{},orders:p.orders&&typeof p.orders==='object'?p.orders:{}};}
 catch{return {pins:[],compact:false,fx:true,widgets:{},orders:{}};}
}
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',second:'2-digit'});
export function createOrbitSystem({owner,sectors,definitions,getFeed,ui,open,announce}){
 const prefs=preferences(),filters=new Map(),events=[],handoffs=[],subscribers=new Set();
 let active='front',revision=0,sequence=0,busy=false;
 const name=id=>sectors.find(s=>s.id===id)?.name||id;
 const label=id=>definitions[id]?.[0]||id;
 const extra={operations:['today-completed','today-upcoming','high-tasks','agent-tools','core-activity'],human:['availability','escalations','high-tasks','policy','collaboration'],nexus:['core-activity','agent-tools','policy','collaboration','high-tasks'],capital:['booked-today','forecast14','open-invoices','personal-finance','bills'],life:['agenda','home-tasks','work-log','pet-readings','bills']};
 const mods=s=>[...new Set([...(s.modules||plans[s.id].modules||[]),...(extra[s.id]||[])])].filter(id=>Object.hasOwn(definitions,id));
 const widget=(sector,id)=>{const k=sector+'/'+id,v=prefs.widgets[k]||{};return {hidden:v.hidden===true,size:['S','M','L'].includes(v.size)?v.size:'M',animate:v.animate!==false};};
 const orderFor=s=>{const ids=mods(s),old=Array.isArray(prefs.orders[s.id])?prefs.orders[s.id]:[];return [...new Set([...old.filter(k=>ids.includes(k)),...ids])];};
 const format=f=>f.state!=='connected'||f.value===null?'—':f.unit==='USD'?f.value.toLocaleString('en-US',{style:'currency',currency:'USD'}):f.value.toLocaleString('en-US')+(f.unit==='percent'?'%':'');
 const status=f=>f.state.replaceAll('_',' ');
 function emit(type,from,to,message){
  const event=Object.freeze({id:++sequence,type,from,to,message:clean(message),at:new Date().toISOString()});
  events.unshift(event);events.splice(30);
  for(const fn of subscribers)try{fn(event);}catch{}
  return event;
 }
 function subscribe(fn){subscribers.add(fn);return()=>subscribers.delete(fn);}
 function navigate(id){if(valid.has(id)&&active!==id){const old=active;active=id;emit('navigation',old,id,'Sector opened');}}
 function feedsChanged(){revision++;emit('data','nexus','all','Owner feed revision received');}
 function sync(root=document){
  for(const n of root.querySelectorAll('[data-orbit-event-count]'))n.textContent=String(events.length);
  for(const n of root.querySelectorAll('[data-orbit-revision]'))n.textContent=String(revision);
  for(const n of root.querySelectorAll('[data-orbit-heading]'))n.textContent=name(active);
  for(const n of root.querySelectorAll('[data-orbit-incoming]'))n.textContent=String(handoffs.filter(d=>d.to===n.dataset.orbitIncoming&&d.state==='pending').length);
  document.body.classList.toggle('orbit-system-compact',prefs.compact);
  document.body.classList.toggle('orbit-system-no-fx',!prefs.fx);
 }
 subscribe(()=>sync());
 function filter(id){if(!filters.has(id))filters.set(id,{query:'',state:'all',sort:'directory'});return filters.get(id);}
 function row(id,sector){
  const {click,escape}=ui(),f=getFeed(id,owner),p=prefs.pins.includes(sector+'/'+id),w=widget(sector,id);
  const control=(kind,text,aria)=>'<button type="button" data-orbit-pref="'+kind+'" data-module="'+id+'" data-sector="'+sector+'" aria-label="'+escape(aria)+'">'+text+'</button>';
  return '<div class="orbit-system-row" data-module="'+id+'" data-state="'+f.state+'" data-pin="'+p+'" data-hidden="'+w.hidden+'" data-size="'+w.size+'" data-animate="'+w.animate+'">'+click('detail:orbit-module/'+id,'<span>'+escape(label(id))+'</span><strong>'+escape(format(f))+'</strong><small>'+escape(status(f))+'</small>','orbit-system-module')+'<div class="orbit-widget-tools"><button type="button" data-orbit-pref="pin" data-module="'+id+'" data-sector="'+sector+'" aria-label="'+(p?'Unpin ':'Pin ')+escape(label(id))+'" aria-pressed="'+p+'">'+(p?'★':'☆')+'</button><details><summary aria-label="Widget controls">⋯</summary><div>'+control('hide',w.hidden?'Restore':'Hide',(w.hidden?'Restore ':'Hide ')+label(id))+control('size',w.size,'Change widget size')+control('animate',w.animate?'Motion on':'Motion off','Toggle widget motion')+control('up','↑','Move earlier')+control('down','↓','Move later')+'</div></details></div></div>';
 }
 function panel(s){
  const {click,escape}=ui(),p=plans[s.id],ids=mods(s),f=filter(s.id),ready=ids.filter(id=>getFeed(id,owner).state==='connected').length;
  const links=p.links.map(([to,id])=>{const v=getFeed(id,owner);return click('orbit-related:'+to+'/'+id,'<small>'+escape(name(to))+'</small><strong>'+escape(label(id))+'</strong><span>'+escape(format(v))+' · '+escape(status(v))+'</span>','orbit-link-card');}).join('');
  return '<section class="orbit-system" data-orbit-system="'+s.id+'"><details><summary>Command fabric <small>'+ready+'/'+ids.length+' sources connected</small></summary><div class="orbit-system-body"><div class="orbit-system-strip"><span class="orbit-coverage-light" data-ready="'+(ready>0)+'">Sources '+ready+'/'+ids.length+'</span><span>Heading <b data-orbit-heading>'+escape(name(active))+'</b></span><span>Revision <b data-orbit-revision>'+revision+'</b></span><span>Incoming <b data-orbit-incoming="'+s.id+'">'+handoffs.filter(d=>d.to===s.id&&d.state==='pending').length+'</b></span></div><div class="orbit-coverage" aria-label="Connected source coverage">'+ids.map(id=>'<i title="'+escape(label(id))+'" data-connected="'+(getFeed(id,owner).state==='connected')+'"></i>').join('')+'</div><p class="orbit-signal-flow">'+escape(p.signal)+'</p><div class="orbit-system-tools">'+click('detail:orbit-system/'+s.id+'/'+p.action,p.action==='mission'?'Create mission':p.action==='muse'?'Message Muse':'Create task','mini')+click('detail:orbit-system/'+s.id+'/handoff','Session handoff','mini')+click('detail:orbit-system/'+s.id+'/persist','Save handoff','mini')+click('detail:orbit-system/'+s.id+'/inbox','Inbox','mini')+click('detail:orbit-system/'+s.id+'/activity','Activity <b data-orbit-event-count>'+events.length+'</b>','mini')+click('detail:orbit-system/'+s.id+'/sources','Sources','mini')+((s.id==='human'||s.id==='nexus')?click('detail:orbit-system/'+s.id+'/approve','Owner approvals','mini'):'')+'</div><div class="orbit-cross-links">'+links+'</div><div class="orbit-system-controls"><label>Search<input type="search" data-orbit-filter="query" value="'+escape(f.query)+'" placeholder="Find module"></label><label>Source<select data-orbit-filter="state"><option value="all">All</option><option value="connected">Connected</option><option value="missing">Needs connection</option><option value="pinned">Pinned</option><option value="hidden">Hidden / restore</option></select></label><label>Order<select data-orbit-filter="sort"><option value="directory">Directory</option><option value="name">Name</option><option value="pinned">Pinned first</option></select></label><button type="button" data-orbit-pref="compact" aria-pressed="'+prefs.compact+'">Compact</button><button type="button" data-orbit-pref="fx" aria-pressed="'+prefs.fx+'">Effects</button></div><div class="orbit-system-results">'+ids.map(id=>row(id,s.id)).join('')+'</div><p data-orbit-empty hidden>No matching modules.</p></div></details></section>';
 }
 function applyFilters(root){
  const f=filter(root.dataset.orbitSystem),list=root.querySelector('.orbit-system-results');if(!list)return;
  for(const sel of root.querySelectorAll('select[data-orbit-filter]'))sel.value=f[sel.dataset.orbitFilter];
  const rows=[...list.children],order=orderFor(sectors.find(s=>s.id===root.dataset.orbitSystem));let shown=0;
  const position=r=>order.indexOf(r.dataset.module);
  rows.sort((a,b)=>f.sort==='name'?label(a.dataset.module).localeCompare(label(b.dataset.module)):f.sort==='pinned'?Number(b.dataset.pin==='true')-Number(a.dataset.pin==='true')||position(a)-position(b):position(a)-position(b));
  for(const r of rows){const matches=label(r.dataset.module).toLowerCase().includes(f.query.toLowerCase());const ok=f.state==='all'||f.state==='connected'&&r.dataset.state==='connected'||f.state==='missing'&&r.dataset.state!=='connected'||f.state==='pinned'&&r.dataset.pin==='true';r.hidden=!(matches&&(f.state==='hidden'?r.dataset.hidden==='true':r.dataset.hidden!=='true'&&ok));if(!r.hidden)shown++;list.append(r);}
  root.querySelector('[data-orbit-empty]').hidden=shown!==0;
 }
 function bind(root=document){for(const p of root.querySelectorAll('[data-orbit-system]'))applyFilters(p);sync(root);}
 function resize(root){const v=root?.closest('.orbit-view');if(v)requestAnimationFrame(()=>v.dispatchEvent(new Event('scroll')));}
 function change(e){const el=e.target.closest?.('[data-orbit-filter]'),root=el?.closest('[data-orbit-system]');if(!root)return;filter(root.dataset.orbitSystem)[el.dataset.orbitFilter]=el.value;applyFilters(root);resize(root);}
 document.addEventListener('input',e=>{if(e.target.matches?.('input[data-orbit-filter]'))change(e);});
 document.addEventListener('change',e=>{if(e.target.matches?.('select[data-orbit-filter]'))change(e);});
 document.addEventListener('toggle',e=>{if(e.target.matches?.('.orbit-system details'))resize(e.target);},true);
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-orbit-pref]');if(!b)return;
  const kind=b.dataset.orbitPref,root=b.closest('[data-orbit-system]');
  if(kind==='pin'){
   const id=b.dataset.sector+'/'+b.dataset.module,i=prefs.pins.indexOf(id);if(i<0)prefs.pins.push(id);else prefs.pins.splice(i,1);
   const pin=i<0;b.setAttribute('aria-pressed',String(pin));b.setAttribute('aria-label',(pin?'Unpin ':'Pin ')+label(b.dataset.module));b.textContent=pin?'★':'☆';b.closest('.orbit-system-row').dataset.pin=String(pin);applyFilters(root);
  }else if(['hide','size','animate','up','down'].includes(kind)&&root){
   const sector=b.dataset.sector,id=b.dataset.module,k=sector+'/'+id,w=widget(sector,id),node=b.closest('.orbit-system-row');
   if(kind==='hide'){w.hidden=!w.hidden;b.textContent=w.hidden?'Restore':'Hide';node.dataset.hidden=String(w.hidden);b.setAttribute('aria-label',(w.hidden?'Restore ':'Hide ')+label(id));}
   if(kind==='size'){w.size=({S:'M',M:'L',L:'S'})[w.size];b.textContent=w.size;node.dataset.size=w.size;}
   if(kind==='animate'){w.animate=!w.animate;b.textContent=w.animate?'Motion on':'Motion off';node.dataset.animate=String(w.animate);}
   if(kind==='up'||kind==='down'){const ids=orderFor(sectors.find(s=>s.id===sector)),i=ids.indexOf(id),j=i+(kind==='up'?-1:1);if(i>=0&&j>=0&&j<ids.length){[ids[i],ids[j]]=[ids[j],ids[i]];prefs.orders[sector]=ids;filter(sector).sort='directory';}}
   prefs.widgets[k]=w;applyFilters(root);
  }else if(kind==='compact'||kind==='fx'){prefs[kind]=!prefs[kind];for(const n of document.querySelectorAll('[data-orbit-pref="'+kind+'"]'))n.setAttribute('aria-pressed',String(prefs[kind]));}
  try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}sync();resize(root);
 });
 const actions={task:'Create task',mission:'Create mission record',muse:'Send message to Muse',handoff:'Send session handoff',receipt:'Check Muse receipt',persist:'Save owner handoff',approve:'Decide owner approval',complete:'Complete owner handoff'};
 function form(id,mode,context){
  const {escape}=ui();
  const scope='<label>Scope<select name="scope"><option value="tidymamas">TidyMamas</option><option value="personal" '+(id==='life'?'selected':'')+'>Personal</option></select></label>';
  const approvals=owner.orbitFeeds?.approvals;
  const handoffFeed=owner.orbitFeeds?.['orbit-handoffs'];
  const candidates=mode==='approve'?(approvals?.state==='connected'&&Array.isArray(approvals.rows)?approvals.rows:[]):mode==='complete'?(handoffFeed?.state==='connected'&&Array.isArray(handoffFeed.rows)?handoffFeed.rows.filter(r=>r.destination===id):[]):[];
  const selection='<label>Record<select name="record" required><option value="">Choose an actual owner record</option>'+candidates.filter(r=>typeof r.recordId==='string').map(r=>'<option value="'+escape(r.recordId)+'">'+escape(r.title)+'</option>').join('')+'</select></label>';
  const fields=(mode==='approve'||mode==='complete')?selection+(mode==='approve'?'<label>Decision<select name="decision" required><option value="">Choose decision</option><option value="approve">Approve</option><option value="reject">Reject</option></select></label>':''):(mode==='handoff'||mode==='persist')?'<label>Destination<select name="to">'+sectors.filter(s=>s.id!==id).map(s=>'<option value="'+s.id+'">'+escape(s.name)+'</option>').join('')+'</select></label>'+(mode==='persist'?scope:'')+'<label>Handoff<textarea name="text" maxlength="900" required></textarea></label>':mode==='muse'?'<label>Message<textarea name="text" maxlength="1000" required></textarea></label>':mode==='receipt'?'<label>Receipt ID<input name="receipt" maxlength="80" required></label>':'<label>Title<input name="title" maxlength="200" required></label>'+scope+'<label>Notes<textarea name="text" maxlength="1000"></textarea></label>';
  const connected=typeof owner.orbitInvoke==='function';
  const record=mode==='handoff'&&context?owner.orbitRecords?.get(decodeURIComponent(context)):null;
  const linked=record?'<input type="hidden" name="context" value="'+escape(record.id)+'"><p>Linked record · '+escape(record.title)+'</p>':'';
  return '<form class="orbit-action-form" data-sector="'+id+'" data-mode="'+mode+'">'+linked+fields+'<p>'+(mode==='approve'?'Approving may allow the associated action to proceed under the existing owner policy. Review the actual record first.':mode==='handoff'?'Session-only handoff. No agent execution or server persistence.':connected?'Owner-authorized bridge. No automatic execution or retry.':'Owner connector is not attached. Muse must connect it.')+'</p><label class="orbit-confirm"><input type="checkbox" required> I confirm this action</label><button type="submit" '+(mode!=='handoff'&&!connected?'disabled':'')+'>'+actions[mode]+'</button><output role="status"></output></form>';
 }
 function detail(id,mode,context){
  const {click,escape}=ui();if(!valid.has(id))return null;
  if(Object.hasOwn(actions,mode))return {title:name(id)+' · '+actions[mode],content:form(id,mode,context)};
  if(mode==='inbox'){
   const rows=handoffs.filter(d=>d.to===id||d.from===id);
   const remote=owner.orbitFeeds?.['orbit-handoffs'];
   const persisted=remote?.state==='connected'&&Array.isArray(remote.rows)?remote.rows.filter(r=>r.destination===id):null;
   const local=rows.map(d=>'<article class="glass expanded-row"><div><strong>'+escape(name(d.from))+' → '+escape(name(d.to))+'</strong><p>'+escape(d.text)+'</p><small>'+escape(d.state)+' · '+clock.format(new Date(d.at))+' ET</small></div>'+
     (d.context?click('detail:orbit-record/'+encodeURIComponent(d.context)+'/'+id,'Open linked record','mini'):'')+(d.to===id&&d.state==='pending'?click('orbit-ack:'+d.id,'Acknowledge','mini'):'')+'</article>').join('');
   return {title:name(id)+' · handoffs',content:'<h3>Session handoffs</h3>'+(local||'<p>No session handoffs.</p>')+'<h3>Owner task handoffs</h3>'+(persisted===null?'<p>Owner task feed unavailable.</p>':persisted.length?persisted.map(r=>'<article class="glass expanded-row"><div><strong>'+escape(r.title)+'</strong><p>'+escape(r.detail)+'</p><small>Open owner task · '+escape(r.status)+'</small></div></article>').join(''):'<p>No open owner handoffs.</p>')+click('detail:orbit-module/tasks','Open task feed','mini')+click('detail:orbit-system/'+id+'/complete','Complete owner handoff','mini')};
  }
  if(mode==='activity')return {title:'Shared orbit activity',content:events.length?events.map(e=>'<article class="glass expanded-row"><div><strong>'+escape(name(e.from))+' → '+escape(name(e.to))+'</strong><p>'+escape(e.message)+'</p><small>'+clock.format(new Date(e.at))+' ET · '+escape(e.type)+'</small></div></article>').join(''):'<p>No session activity recorded.</p>'};
  if(mode==='sources')return {title:name(id)+' · source diagnostics',content:mods(sectors.find(s=>s.id===id)).map(k=>{const f=getFeed(k,owner);return '<article class="glass expanded-row"><div><strong>'+escape(label(k))+'</strong><p>'+escape(f.source)+' · '+escape(status(f))+'</p><small>'+escape(f.observedAt||'No source timestamp supplied')+'</small></div>'+click('detail:orbit-module/'+k,'Inspect','mini')+'</article>';}).join('')+click('detail:orbit-system/'+id+'/receipt','Check Muse receipt','mini')};
  return null;
 }
 function ack(id){const d=handoffs.find(d=>String(d.id)===id);if(d&&d.state==='pending'){d.state='acknowledged';emit('handoff-ack',d.to,d.from,'Handoff acknowledged in this session');open('orbit-system/'+d.to+'/inbox',true);}}
 document.addEventListener('submit',async e=>{
  const f=e.target;if(!f.matches?.('.orbit-action-form'))return;e.preventDefault();
  if(busy||!f.reportValidity())return;
  const id=f.dataset.sector,mode=f.dataset.mode,d=new FormData(f),out=f.querySelector('output'),button=f.querySelector('button[type=submit]');
  if(!valid.has(id)||!Object.hasOwn(actions,mode))return;
  const text=clean(d.get('text')),title=clean(d.get('title')).slice(0,200),scope=d.get('scope');
  if(mode==='handoff'){const to=d.get('to');if(!valid.has(to)||to===id||!text)return;const context=owner.orbitRecords?.get(d.get('context'))?.id;
   const event=emit('handoff',id,to,'New session handoff');handoffs.unshift({id:event.id,from:id,to,text,context,at:event.at,state:'pending'});handoffs.splice(50);sync();out.textContent='Handoff delivered to '+name(to)+' inbox for this session.';f.reset();return;}
  if(typeof owner.orbitInvoke!=='function'||!navigator.onLine){out.textContent='Owner connector unavailable or offline.';return;}
  const uuid=crypto.randomUUID?.()||('orbit-'+Date.now()+'-'+(++sequence));let command;
  if(mode==='persist'&&text&&valid.has(d.get('to'))&&d.get('to')!==id&&['personal','tidymamas'].includes(scope))command={operation:'tasks.create',input:{title:('Orbit handoff: '+name(id)+' → '+name(d.get('to'))).slice(0,200),notes:text,business:scope,category:'orbit:'+d.get('to')}};
  const recordId=String(d.get('record')||'');
  if(mode==='approve'&&['approve','reject'].includes(d.get('decision'))&&owner.orbitFeeds?.approvals?.state==='connected'&&owner.orbitFeeds.approvals.rows?.some(r=>r.recordId===recordId))command={operation:'core.approval.decide',input:{approvalId:recordId,approved:d.get('decision')==='approve'}};
  if(mode==='complete'&&owner.orbitFeeds?.['orbit-handoffs']?.state==='connected'&&owner.orbitFeeds['orbit-handoffs'].rows?.some(r=>r.recordId===recordId&&r.destination===id))command={operation:'tasks.update',id:recordId,input:{completed:true}};
  if(mode==='task'&&title&&['personal','tidymamas'].includes(scope))command={operation:'tasks.create',input:{title,notes:text,business:scope}};
  if(mode==='mission'&&title&&['personal','tidymamas'].includes(scope))command={operation:'core.mission.create',input:{title,description:text,business:scope,idempotencyKey:uuid}};
  if(mode==='muse'&&text)command={operation:'muse.send',input:{id:uuid,kind:'message',text}};
  if(mode==='receipt'&&/^[\w-]{1,80}$/.test(String(d.get('receipt'))))command={operation:'muse.receipt',id:String(d.get('receipt'))};
  if(!command){out.textContent='Check required fields.';return;}
  busy=true;button.disabled=true;out.textContent='Awaiting owner bridge…';
  try{
   const r=unwrapOrbitResult(await owner.orbitInvoke(command));
   if(r.state!=='connected'){out.textContent='Bridge: '+r.state+'. No success confirmed.';emit('command',id,'nexus','Command not confirmed: '+r.state);return;}
   const data=r.data;if(!data||typeof data.id!=='string'){out.textContent='No verified record ID returned. Refresh before retrying.';return;}
   if(mode==='muse'||mode==='receipt'){if(!['queued','delivered','acknowledged','failed','cancelled'].includes(data.state)){out.textContent='Unexpected receipt; no delivery confirmed.';return;}out.textContent='Muse receipt '+data.id+' · '+data.state+(typeof data.reply==='string'?' · '+data.reply:'');}
   else if(mode==='approve'||mode==='complete'){if(data.id!==recordId){out.textContent='Unexpected record response; no change confirmed.';return;}out.textContent='Owner bridge returned record '+data.id+' · '+(mode==='complete'?(data.completed===true||data.completed===1?'Completed':'Completion not confirmed'):String(data.status||'Decision status unavailable'));}
   else out.textContent='Server returned '+(mode==='task'||mode==='persist'?'task':'mission')+' ID '+data.id+'. No execution implied.';
   emit('command',id,'nexus',actions[mode]+' · server response recorded');
   if(mode!=='receipt'&&typeof owner.refreshOrbitData==='function')try{await owner.refreshOrbitData();}catch{announce('Record response received; feed refresh unavailable.');}
   if(mode!=='receipt')f.reset();
  }catch{out.textContent='Connection failed. Result unknown; refresh before retrying.';}
  finally{busy=false;button.disabled=false;}
 });
 return {panel,detail,bind,navigate,feedsChanged,ack,subscribe};
}
