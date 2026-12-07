// First-run onboarding. Never stores owner records, credentials or fake completion flags.
import {ownerFields,providerNeeds} from './orbit-specialized.js';
const manualTasks=new Set(['tasks','home-tasks','agenda','high-tasks']);
const frontIds=['command','neural','muse','connectors','today-completed','today-upcoming','active-clients','quoted-leads','booked-today','open-invoices'];
const hints={neural:'Muse: verify the authorized AI provider and zero-cost protection.',muse:'Muse: verify the authenticated companion connection and heartbeat.',connectors:'Review provider permissions and actual connection status.',businesses:'Review the TidyMamas owner dashboard and independent business permissions.',finance:'Connect authorized personal-finance records; never enter a bank password here.',routes:'Manage bookings in the existing owner HQ.',approvals:'Owner approval records are created by actual requests.',agents:'Registered roles and runtime counters come from the engine, not this form.'};
export function createActivationCenter({owner,sectors,definitions,getFeed,ui,open,loadRecords,notify}){
 let stage='all',filter='needed',busy=false,message='';
 const manual=id=>ownerFields(id).length>0||manualTasks.has(id);
 const groups=sectors.map(s=>({id:s.id,name:s.shortName||s.name,ids:s.id==='front'?frontIds:[...new Set([...(s.modules||[]),...(s.featured||[]),...(s.metrics||[]),...(s.bottomStats||[])])]}));
 const all=[...new Set([...groups.flatMap(g=>g.ids),...Object.keys(definitions)])].filter(id=>Object.hasOwn(definitions,id));
 const extra=all.filter(id=>!groups.some(g=>g.ids.includes(id)));if(extra.length)groups.push({id:'additional',name:'Additional readings',ids:extra});
 const inspect=id=>{
   const f=getFeed(id,owner),editable=manual(id),blank=f.value===null&&!f.rows.length;
   const state=id==='calculator'?'local':f.state!=='connected'?'source':editable&&!f.rows.length&&f.value===0?'records':blank?'review':'ready';
   return {id,f,editable,state};
 };
 const text={local:'Local tool ready',source:'Source needs verification',records:'No records yet · add if needed',review:'Connected · review missing reading',ready:'Source returned data'};
 function detail(){
  const {escape:e,click}=ui(),items=all.map(inspect),num=k=>items.filter(x=>x.state===k).length,ready=num('ready')+num('local'),visible=stage==='all'?all:groups.find(g=>g.id===stage)?.ids||[];
  const rows=visible.map(inspect).filter(x=>filter==='all'||filter==='needed'&&['source','records','review'].includes(x.state)||filter===x.state);
  const select=(k,label,action,active)=>click(action+':'+k,e(label),'mini','aria-pressed="'+active+'"');
  const progress='<section class="glass upgrade-panel"><h3>Activation readiness</h3><div class="wb-metrics">'+[['Modules checked',all.length],['Returned data / local',ready],['Sources to verify',num('source')],['No records / review',num('records')+num('review')]].map(([k,v])=>'<div><small>'+e(k)+'</small><strong>'+v+'</strong></div>').join('')+'</div><progress max="'+all.length+'" value="'+ready+'"></progress><p>Source readiness is not an end-to-end test. Zero is a valid reading; no records can be a legitimate empty state.</p></section>';
  return {title:'JARVIS Activation Center',content:'<div class="wb-page activation-center"><section class="glass upgrade-panel"><h3>Bring your system to life</h3><p>Review each desktop, fill in real owner records, and resolve missing connections. Existing records stay intact. Your entries update the actual record source; they do not manufacture a connected account.</p><div class="chips">'+click('activation-refresh','Refresh and verify sources','primary')+click('activation-dismiss','Continue to JARVIS','mini')+'</div><p role="status">'+e(message)+'</p></section>'+progress+
  '<section class="glass upgrade-panel"><h3>Choose a desktop</h3><div class="chips">'+select('all','All modules','activation-stage',stage==='all')+groups.map(g=>select(g.id,g.name,'activation-stage',stage===g.id)).join('')+'</div><div class="chips">'+[['needed','Needs attention'],['source','Missing sources'],['records','Add records'],['review','Review'],['all','Everything']].map(([k,l])=>select(k,l,'activation-filter',filter===k)).join('')+'</div><p>'+rows.length+' matching modules</p><div class="activation-list">'+rows.map(({id,f,editable,state})=>{
   const label=definitions[id][0],provider=providerNeeds[id]||hints[id]||(editable?'Owner-gated record bridge.':'Existing authorized module source.');
   return '<article class="glass expanded-row"><div><strong>'+e(label)+'</strong><small>'+e(text[state])+' · '+e(f.label||'')+'</small><p>'+e(provider)+'</p></div><div class="chips">'+(editable?click('activation-fill:'+id,'Fill / edit records','mini'):'')+click('detail:orbit-module/'+id,'Inspect','mini')+'</div></article>';
  }).join('')+(rows.length?'':'<p>No modules match this filter.</p>')+'</div></section><p class="muted">Never paste passwords, API keys, bank credentials, or payment details into record forms. External providers require Muse and your authorization. This checklist can be reopened at any time.</p></div>'};
 }
 async function action(kind,arg){
  if(owner.ownerLocked?.())return;
  if(kind==='activation-stage'&&(arg==='all'||groups.some(g=>g.id===arg)))stage=arg;
  else if(kind==='activation-filter'&&['all','needed','source','records','review'].includes(arg))filter=arg;
  else if(kind==='activation-fill'&&all.includes(arg)&&manual(arg)){open('orbit-module/'+arg);await loadRecords(arg);return;}
  else if(kind==='activation-dismiss'){try{localStorage.setItem('jarvis-activation-intro-v1','seen');}catch{}document.querySelector('#layer')?.close();return;}
  else if(kind==='activation-refresh'){
   if(busy)return;busy=true;message='Checking authorized sources…';open('activation-center',true);
   try{await owner.refreshOrbitData();message='Refresh returned. Review actual provider states below.';}catch{message='Refresh failed. No new connection verified.';}finally{busy=false;}
   if(!document.querySelector('#layer .activation-center'))return;
  }else return;
  open('activation-center',true);
 }
 function firstRun(){
  try{if(localStorage.getItem('jarvis-activation-intro-v1')==='seen')return;}catch{}
  if(owner.ownerLocked?.()||document.querySelector('#layer')?.open||firstRun.shown)return;
  firstRun.shown=true;open('activation-center');
 }
 return {detail,action,firstRun};
}
