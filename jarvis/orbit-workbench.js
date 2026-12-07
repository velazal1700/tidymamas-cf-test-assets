// Owner-gated module workbench. No private data is written to browser storage.
import {unwrapOrbitResult} from './orbit-bridge-feeds.js';
import {specializedPanel,bindSpecialized,ownerFieldForm,entryData,describeOwnerFields} from './orbit-specialized.js';
const kinds={family:'family',vehicles:'vehicle',pets:'pet',work:'work-log','work-log':'work-log',factory:'biz-factory',production:'product',expansion:'biz-goal',notes:'knowledge',radar:'intel','pet-readings':'pet-reading'};
const taskIds=new Set(['tasks','home-tasks','high-tasks','agenda']);
const workspaceModules={command:['command','missions','tasks','muse'],intelligence:['neural','agents','memory','sentinel','radar','simulator'],life:['family','vehicles','pets','work','calculator','home-tasks','notes','agenda'],operations:['missions','tasks','factory','production','resources','logistics','routes','assignments','performance','playbook'],capital:['businesses','revenue','capital-flow','finance','forecast','accounts','growth','bills'],integrations:['connectors','neural','muse','social'],setup:['connectors','operations-settings','policy'],settings:['operations-settings','policy'],muse:['muse','collaboration','agents'],tidymamas:['routes','availability','workforce','revenue','accounts','growth'],home:['command','neural','tasks','approvals','connectors']};
const actionLabels={missions:'Create mission',approvals:'Review approvals',muse:'Open Muse actions','orbit-handoffs':'Review handoffs'};
const dueRecords=(id,p,feed)=>{
  if(id!=='tasks'&&id!=='factory')return [];
  const records=p.records??(id==='tasks'?feed.rows:[]);
  return records.map(record=>({title:record.title,date:id==='tasks'?(p.records?record.due_date:record.detail):record.data?.jarvisOwnerDetails?.dueDate,completed:record.completed}))
    .filter(record=>!record.completed&&typeof record.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(record.date))
    .sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
};
const recordTitles={tasks:'Task list',factory:'Production records',agents:'Source roster',playbook:'Workflow definitions',missions:'Source mission records'};
const sourceLabels={connected:'Connected',setup_required:'Setup required',reauthenticate:'Reconnect required',unavailable:'Unavailable',rejected:'Access rejected'};
const observedTime=value=>{
  if(!value)return '';
  const date=new Date(value);
  return Number.isNaN(date.getTime())?'':date.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
};
const actionModes={missions:'mission',approvals:'approve',muse:'muse','orbit-handoffs':'complete'};
export function createWorkbenches({owner,definitions,sectors,getFeed,ui,open,notify,offline}){
  const views=new Map(),history=new Map();
  let busy=false;
  const page=id=>{if(!views.has(id))views.set(id,{query:'',status:'',sort:'source',page:0,records:null,loadedAt:'',error:'',selected:'',fullView:{}});return views.get(id);};
  const read=id=>getFeed(id,owner);
  const sector=id=>sectors.find(s=>s.modules?.includes(id))?.id||sectors.find(s=>s.featured?.includes(id))?.id||'front';
  const name=id=>definitions[id]?.[0]||id;
  const scope=id=>['home-tasks','agenda'].includes(id)?'personal':undefined;
  const supported=id=>Object.hasOwn(kinds,id)||taskIds.has(id);
  const linked=()=>typeof owner.orbitInvoke==='function'&&!offline()&&!owner.ownerLocked?.();
  const field=v=>typeof v==='string'?v:'';
  const safeId=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v);
  function observe(){
    if(owner.ownerLocked?.())return;
    for(const id of Object.keys(definitions)){
      const f=read(id),arr=history.get(id)||[],last=arr[0];
      if(!last||last.state!==f.state||last.value!==f.value||last.observedAt!==f.observedAt){
        arr.unshift({state:f.state,value:f.value,unit:f.unit,observedAt:f.observedAt||'',seenAt:new Date().toISOString()});
        history.set(id,arr.slice(0,20));
      }
    }
  }
  function fmt(f){return f.value===null||f.value===undefined?'—':f.unit==='USD'?f.value.toLocaleString('en-US',{style:'currency',currency:'USD'}):String(f.value)+(f.unit==='percent'?'%':'');}
  function related(id){const s=sectors.find(s=>s.id===sector(id));return [...new Set([...(s?.modules||[]),...(s?.featured||[])])].filter(k=>k!==id&&definitions[k]).slice(0,8);}
  function directory(ws){const {click,escape}=ui();return '<section class="glass upgrade-panel wb-directory"><h3>Module workspaces</h3><div class="wb-links">'+(workspaceModules[ws]||[]).filter(id=>definitions[id]).map(id=>click('detail:orbit-module/'+id,escape(name(id)),'mini')).join('')+'</div></section>';}
  function rows(id,p){
    if(p.records!==null)return p.records.map(r=>({id:r.id,title:r.title,detail:taskIds.has(id)?[r.notes,r.due_date,r.priority].filter(Boolean).join(' · '):[describeOwnerFields(id,r),r.updated_at].filter(Boolean).join(' · '),status:taskIds.has(id)?(r.completed?'Completed':'Open'):field(r.status)}));
    return read(id).rows.map(r=>({title:r.title,detail:r.detail,status:r.status}));
  }
  function filtered(id,p){const q=p.query.trim().toLowerCase();let a=rows(id,p).filter(r=>(!p.status||r.status===p.status)&&(!q||[r.title,r.detail,r.status].join(' ').toLowerCase().includes(q)));if(p.sort!=='source')a.sort((x,y)=>String(x.title).localeCompare(String(y.title))*(p.sort==='za'?-1:1));return a;}
  function editor(id,p){const {escape,click}=ui();if(!supported(id))return '<p class="muted">This source is read-only here. Use its existing workspace or owner HQ for authorized edits. No unsupported mutation is offered.</p>';
    if(!linked())return '<p class="muted">Owner command bridge is not available. Reading and navigation remain available; editing requires Muse’s authenticated connector.</p>';
    if(p.records===null)return '<p>Load actual owner records before editing.</p>'+click('wb-load:'+id,'Load records','mini');
    const selected=p.records.find(r=>r.id===p.selected);
    if(p.selected&&!selected)return '<p>Selected record is no longer available. Reload records.</p>';
    const task=taskIds.has(id);
    return '<form class="wb-editor" data-wb-editor="'+id+'"><h4>'+(selected?'Edit selected record':'Create record')+'</h4><label>Title<input name="title" required maxlength="200" value="'+escape(selected?.title||'')+'"></label>'+
      (task?'<label>Notes<textarea name="notes" maxlength="1000">'+escape(selected?.notes||'')+'</textarea></label><label>Due date<input type="date" name="due" value="'+escape(selected?.due_date||'')+'"></label><label>Priority<select name="priority">'+['low','normal','high'].map(v=>'<option'+(v===(selected?.priority||'normal')?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
        (selected?'<label><input name="completed" type="checkbox"'+(selected.completed?' checked':'')+'> Completed</label>':'<label>Scope<select name="scope">'+(scope(id)?'<option value="personal">Personal</option>':'<option value="">Choose scope</option><option value="personal">Personal</option><option value="tidymamas">TidyMamas</option>')+'</select></label>'):
        '<label>Record status<input name="status" maxlength="40" value="'+escape(selected?.status||'')+'"></label>'+ownerFieldForm(id,selected,escape))+
      '<label><input type="checkbox" required name="confirm"> Confirm this owner-authorized change</label><button type="submit" class="primary"'+(busy?' disabled':'')+'>Save record</button><p role="status" data-wb-result></p></form>'+
      (selected?click('wb-new:'+id,'New record instead','mini'):'');
  }
  function table(id){const {escape,click}=ui(),p=page(id),all=rows(id,p),a=filtered(id,p),pages=Math.max(1,Math.ceil(a.length/12));p.page=Math.min(p.page,pages-1);
    return '<div class="wb-table-tools"><label>Search records<input data-wb-query value="'+escape(p.query)+'" type="search"></label><label>Status<select data-wb-status><option value="">All</option>'+[...new Set(all.map(r=>r.status).filter(Boolean))].sort().map(v=>'<option value="'+escape(v)+'"'+(p.status===v?' selected':'')+'>'+escape(v)+'</option>').join('')+'</select></label><label>Sort<select data-wb-sort>'+[['source','Source order'],['az','Name A–Z'],['za','Name Z–A']].map(([v,t])=>'<option value="'+v+'"'+(p.sort===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'+
    '<div data-wb-list>'+list(id)+'</div>';
  }
  function list(id){const {escape,click}=ui(),p=page(id),a=filtered(id,p),pages=Math.max(1,Math.ceil(a.length/12));p.page=Math.min(p.page,pages-1);return '<p role="status" class="muted">'+a.length+' '+(a.length===1?'record':'records')+(pages>1?' · Page '+(p.page+1)+' of '+pages:'')+'</p>'+a.slice(p.page*12,p.page*12+12).map(r=>'<article class="glass expanded-row"><div><strong>'+escape(r.title)+'</strong><p>'+escape(r.detail)+'</p><small>'+escape(r.status)+'</small></div>'+(safeId(r.id)?click('wb-select:'+id+'/'+r.id,'Edit','mini'):'')+'</article>').join('')+(a.length?'':p.query.trim()||p.status?'<p>No records match these filters.</p>'+click('wb-clear:'+id,'Clear filters','mini'):read(id).state==='connected'||p.records!==null?'<p>No records reported.</p>':'<p>Records are unavailable from this source.</p>')+'<div class="chips">'+(p.page>0?click('wb-page:'+id+'/-1','Previous','mini'):'')+(p.page+1<pages?click('wb-page:'+id+'/1','Next','mini'):'')+'</div>';}
  function detail(id,legacy){
    if(!definitions[id])return null;
    const {escape,click}=ui(),f=read(id),p=page(id),s=sector(id),mode=actionModes[id],h=history.get(id)||[];
    const pendingApproval=(id==='missions'||id==='command')&&read('approvals').state==='connected'&&read('approvals').value>0;
    const observed=observedTime(f.observedAt);
    const sourceState=offline()?'offline':f.state;
    const info='<div class="wb-source-summary"><div><strong>'+escape(fmt(f))+'</strong> '+escape(f.label||'Source data unavailable')+'</div><small><span class="wb-connection" data-state="'+escape(sourceState)+'">'+escape(offline()?'Offline':sourceLabels[f.state]||'Source status unavailable')+'</span>'+(observed?' · Last synced '+escape(observed):'')+'</small></div>';
    const attention=pendingApproval?'<aside class="wb-attention"><span>'+escape(fmt(read('approvals')))+' '+(read('approvals').value===1?'approval needs':'approvals need')+' review</span>'+click('detail:orbit-module/approvals','Review approvals','mini')+'</aside>':'';
    const editable=supported(id)&&linked();
    const primary=pendingApproval?click('detail:orbit-module/approvals','Review approvals','primary'):
      mode?click('detail:orbit-system/'+s+'/'+mode,actionLabels[id],'primary'):
      editable&&p.records===null?click('wb-load:'+id,'Load editable records','primary'):
      editable?'<button type="button" class="primary" data-wb-editor-jump>Open record editor</button>':
      definitions[id][2]?click(definitions[id][2],'Open workspace','primary'):click('wb-refresh:'+id,'Refresh source','primary');
    const upcoming=dueRecords(id,p,f);
    const next=upcoming.length?'<section class="glass upgrade-panel"><h3>'+ (id==='factory'?'Production target dates':'Upcoming and overdue tasks')+'</h3><ul class="wb-upcoming">'+upcoming.map(record=>'<li><strong>'+escape(record.title)+'</strong><time datetime="'+escape(record.date)+'">'+escape(record.date)+'</time></li>').join('')+'</ul></section>':'';
    const specialized=specializedPanel(id,owner,ui(),getFeed,p.fullView);
    const recordBody=table(id);
    const records=['missions','agents','playbook','command','collaboration','automations'].includes(id)
      ?'<details class="glass upgrade-panel"><summary>'+escape(recordTitles[id]||'Source records')+'</summary>'+recordBody+'</details>'
      :'<section class="glass upgrade-panel"><h3>'+escape(recordTitles[id]||'Records')+'</h3>'+recordBody+'</section>';
    const more='<details class="glass upgrade-panel wb-more"><summary>More</summary><div class="chips">'+click('wb-refresh:'+id,'Refresh source','mini')+
      click('detail:orbit-system/'+s+'/persist','Create owner handoff','mini')+click('detail:orbit-system/'+s+'/sources','Connection diagnostics','mini')+
      (pendingApproval&&mode?click('detail:orbit-system/'+s+'/'+mode,actionLabels[id],'mini'):'')+
      (definitions[id][2]?click(definitions[id][2],'Open existing workspace','mini'):'')+'</div><p class="muted">'+escape(f.source||'Source unavailable')+'</p>'+
      '<details><summary>Observed session history</summary>'+h.map(v=>'<p>'+escape(observedTime(v.seenAt))+' · '+escape(v.state)+' · '+escape(fmt(v))+'</p>').join('')+
      '<small>Session observations only.</small></details><h3>Related modules</h3><div class="wb-links">'+related(id).map(k=>click('detail:orbit-module/'+k,escape(name(k)),'mini')).join('')+'</div><a class="mini" href="/admin">Open owner HQ</a></details>';
    return {title:name(id),content:'<div class="wb-page" data-wb-module="'+id+'">'+info+attention+
      '<p role="status" class="muted">'+escape(p.error||(p.loadedAt?'Records loaded '+observedTime(p.loadedAt):''))+'</p>'+next+specialized+records+
      (supported(id)?'<section class="glass upgrade-panel" data-wb-management tabindex="-1"><h3>Record management</h3>'+editor(id,p)+'</section>':'')+
      (id==='calculator'?legacy.content:'')+more+'<div class="wb-primary-action">'+primary+'</div></div>'};
  }
  async function load(id){const p=page(id);if(!supported(id)||!linked()){p.error='Owner connector unavailable.';return;}p.records=null;p.selected='';p.error='';try{
    const input=taskIds.has(id)?{filter:id==='high-tasks'?'high':id==='agenda'||id==='home-tasks'?'open':'all',...(scope(id)?{business:scope(id)}:{})}:{kind:kinds[id]};
    const res=unwrapOrbitResult(await owner.orbitInvoke({operation:taskIds.has(id)?'tasks.list':'entries.list',input}));
    const arr=taskIds.has(id)?res.data?.tasks:res.data?.entries;
    if(res.state!=='connected'||!Array.isArray(arr))throw Error('Owner record source unavailable.');
    if(owner.ownerLocked?.())throw Error('Session closed');
    p.records=arr.filter(r=>r&&safeId(r.id)&&typeof r.title==='string'&&(taskIds.has(id)?(!scope(id)||r.business===scope(id)):r.kind===kinds[id]));
    if(id==='agenda')p.records=p.records.filter(r=>!!r.due_date);
    p.loadedAt=res.observedAt||new Date().toISOString();p.page=0;
    if(!p.records.some(r=>r.status===p.status))p.status='';
  }catch{p.error='Unable to load verified owner records.';}}
  async function action(kind,arg){const [id,val]=arg.split('/');if(!Object.hasOwn(definitions,id)||owner.ownerLocked?.())return;const p=page(id);if(busy)return;
    if(kind==='wb-refresh'){try{if(offline()||typeof owner.refreshOrbitData!=='function')throw Error();await owner.refreshOrbitData();p.records=null;p.selected='';p.error='Refresh returned; inspect source state and timestamp.';observe();}catch{p.error='Refresh unavailable; no new data confirmed.';}}
    if(kind==='wb-load'){busy=true;try{await load(id);}finally{busy=false;}}
    if(kind==='wb-select'&&p.records?.some(r=>r.id===val))p.selected=val;
    if(kind==='wb-new')p.selected='';
    if(kind==='wb-clear'){p.query='';p.status='';p.page=0;}
    if(kind==='wb-page')p.page=Math.max(0,p.page+Number(val));
    if(!owner.ownerLocked?.()&&document.querySelector('#layer [data-wb-module="'+id+'"]')){
      p.scroll=document.querySelector('#layer').scrollTop;
      open('orbit-module/'+id,true);
    }
  }
  function bind(root){const node=root.querySelector('[data-wb-module]');if(!node)return;const id=node.dataset.wbModule,p=page(id);
    bindSpecialized(node,p.fullView,owner,(attribute,index)=>{
      const scroll=root.scrollTop;
      open('orbit-module/'+id,true);
      root.scrollTop=scroll;
      root.querySelector('['+attribute+'="'+index+'"]')?.focus({preventScroll:true});
    });
    node.querySelector('[data-wb-editor-jump]')?.addEventListener('click',()=>{
      const management=node.querySelector('[data-wb-management]');
      management?.focus({preventScroll:true});
      management?.scrollIntoView({block:'start'});
    });
    const update=()=>{p.page=0;node.querySelector('[data-wb-list]').innerHTML=list(id);};
    node.querySelector('[data-wb-query]').addEventListener('input',e=>{p.query=e.target.value;update();});
    node.querySelector('[data-wb-status]').addEventListener('change',e=>{p.status=e.target.value;update();});
    node.querySelector('[data-wb-sort]').addEventListener('change',e=>{p.sort=e.target.value;update();});
    node.querySelector('[data-wb-editor]')?.addEventListener('submit',async e=>{
      e.preventDefault();if(busy||!linked()||!supported(id))return;const form=e.currentTarget,d=new FormData(form),out=form.querySelector('[data-wb-result]'),title=String(d.get('title')||'').trim();
      if(!title||!d.has('confirm'))return;const existing=p.records?.find(r=>r.id===p.selected);
      if(p.selected&&!existing)return;
      const task=taskIds.has(id),input={title};
      if(task){Object.assign(input,{notes:String(d.get('notes')||''),priority:String(d.get('priority')),due_date:String(d.get('due')||'')||null});if(existing)input.completed=d.has('completed');else{const business=d.get('scope');if(!['personal','tidymamas'].includes(business)){out.textContent='Choose scope.';return;}input.business=business;}}
      else {input.status=String(d.get('status')||'')||null;if(!existing)input.kind=kinds[id];try{const data=entryData(id,existing,d);if(data!==undefined)input.data=data;}catch{out.textContent='Check the entered fields and record size.';return;}}
      const command={operation:(task?'tasks.':'entries.')+(existing?'update':'create'),...(existing?{id:existing.id}:{}),input};
      busy=true;const submit=form.querySelector('button[type=submit]');submit.disabled=true;
      try{if(existing){const check=unwrapOrbitResult(await owner.orbitInvoke({operation:task?'tasks.list':'entries.list',input:task?{filter:'all',...(scope(id)?{business:scope(id)}:{})}:{kind:kinds[id]}}));const fresh=(task?check.data?.tasks:check.data?.entries)?.find(x=>x.id===existing.id);if(check.state!=='connected'||!fresh||JSON.stringify(fresh)!==JSON.stringify(existing)){out.textContent='Record changed or unavailable. Reload before editing.';return;}}const r=unwrapOrbitResult(await owner.orbitInvoke(command));if(r.state!=='connected'||!safeId(r.data?.id)||(existing&&r.data.id!==existing.id))throw Error();out.textContent='Owner record returned: '+r.data.id;await load(id);const reloaded=p.records!==null;try{await owner.refreshOrbitData?.();}catch{}p.error=reloaded?'Owner record saved. Reloaded record list.':'Owner save confirmed; reload failed. Refresh before editing again.';if(node.isConnected)open('orbit-module/'+id,true);}
      catch{out.textContent='Save not confirmed. Reload records before trying again.';}
      finally{busy=false;if(submit.isConnected)submit.disabled=false;}
    });
  }
  document.addEventListener('jarvis:owner-locked',()=>{views.clear();history.clear();});
  return {detail,directory,observe,action,bind,rememberScroll:(id,scroll)=>{page(id).scroll=scroll;},scrollFor:id=>page(id).scroll??0};
}
