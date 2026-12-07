// Device-only presentation preferences; no owner records or private values.
const KEY='jarvis-instruments-v2',device=()=>matchMedia('(max-width:700px)').matches?'phone':'desktop';
const groups=['.md-kpi-strip','.md-dir-list','.md-orb-grid','.md-bottom-stats','.core-column','.workspace-grid','.instrument-readings','.scene-workspaces','.scene-sections'];
const panelSelector='.md-dir-panel,.md-center-stage,.md-right-col,.md-control-panel,.md-diag-list,.core-panel,.instrument,.record-widget,.upgrade-panel,.forecast,.tile,.orbit-widget';
const allowed=/^(?:detail|ws|biz|orbit-sector):/;
const stableAction=a=>typeof a==='string'&&/^(?:ws|biz|orbit-sector):[a-z-]+$|^detail:(?:orbit-module\/[a-z0-9-]+|[a-z-]+)$/.test(a);
const validSize=['S','M','L'];
const load=()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}};
let pref=load(),current=[],observer=null,context='';
function store(){try{localStorage.setItem(KEY,JSON.stringify(pref));}catch{}}
function state(){const p=pref[context];if(!p||typeof p!=='object'||Array.isArray(p))pref[context]={items:{},presets:{}};const s=pref[context];if(!s.items||typeof s.items!=='object'||Array.isArray(s.items))s.items={};if(!s.presets||typeof s.presets!=='object'||Array.isArray(s.presets))s.presets={};return s;}
const settings=id=>{const v=state().items[id]||{};return {hidden:v.hidden===true,motion:v.motion!==false,size:validSize.includes(v.size)?v.size:'M',order:Number.isFinite(v.order)?v.order:null};};
const title=n=>n.querySelector('h2,h3,.md-panel-head strong,.md-kpi-body small,strong,span')?.textContent?.trim()||n.getAttribute('aria-label')||'Instrument';
function collect(root,ws,scene){
  context=device()+'|'+ws+'|'+scene;const out=[],used=new Set();
  const keys=new Set();
  const add=(node,key,group)=>{if(used.has(node)||keys.has(key))return;keys.add(key);used.add(node);out.push({node,key,group,label:title(node),action:node.matches('[data-action]')?node.dataset.action:node.querySelector('[data-action]')?.dataset.action});};
  for(const sector of root.querySelectorAll('.orbit-cockpit,[data-orbit-sector],.scene:not(.orbit-cockpit .scene)')){
    if(sector.matches('.scene')&&sector.closest('.orbit-cockpit,[data-orbit-sector]'))continue;
    const sid=sector.dataset.orbitSector||'front';
    groups.forEach((selector,gi)=>{[...sector.querySelectorAll(selector)].forEach((g,j)=>{const group=sid+'/'+selector.slice(1)+'/'+(g.getAttribute('aria-label')||j);[...g.children].forEach((n,k)=>{if(n.matches('button,section,article,aside,div')&&!n.matches('.workspace-intro')){const a=n.dataset.action;const key=stableAction(a)?group+'/'+a:group+'/slot-'+k;add(n,key,group);}});});});
    [...sector.querySelectorAll(panelSelector)].forEach((n,j)=>{if(n.closest('.orbit-system')||n.matches('.record-row')||n.closest('.orbit-cockpit')&&sid!=='front')return;const cls=panelSelector.split(',').find(c=>n.matches(c))||'panel';const action=n.querySelector('[data-action]')?.dataset.action;const key=sid+'/panel/'+cls+(stableAction(action)?'/'+action:'/'+j);add(n,key,null);});
  }
  return out;
}
export function bindInstruments(root,ws,scene){observer?.disconnect();current=collect(root,ws,scene);
  for(const item of current){const v=settings(item.key),n=item.node;n.dataset.jiKey=item.key;n.toggleAttribute('data-ji-hidden',v.hidden);n.toggleAttribute('data-ji-paused',!v.motion);if(v.size!=='M')n.dataset.jiSize=v.size;else delete n.dataset.jiSize;if(v.order!==null&&item.group)n.style.order=String(v.order);else n.style.removeProperty('order');}
  if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{for(const e of entries)e.target.toggleAttribute('data-ji-offscreen',!e.isIntersecting);},{root:null,rootMargin:'80px'});for(const item of current)observer.observe(item.node);for(const n of root.querySelectorAll('[data-orbit-sector],.orbit-cockpit'))observer.observe(n);}
}
export function instrumentPanel(ui){const {click,escape}=ui(),s=state();return '<div class="wb-page"><p>Device-specific instrument preferences. Defaults preserve the approved design. Reorder applies within the original instrument group.</p><div class="chips">'+click('ji-preset:save/1','Save layout 1','mini')+click('ji-preset:load/1','Restore layout 1','mini')+click('ji-preset:save/2','Save layout 2','mini')+click('ji-preset:load/2','Restore layout 2','mini')+click('ji-reset','Reset instruments','mini')+'</div><label>Search instruments<input type="search" data-ji-search></label><div class="ji-list">'+current.map((item,i)=>{const v=settings(item.key);return '<article class="glass expanded-row ji-item"><div><strong>'+escape(item.label)+'</strong><small>'+escape(item.key.split('/')[0])+' · '+(v.hidden?'Hidden':'Visible')+'</small></div><div class="chips">'+click('ji-change:'+i+'/hidden',v.hidden?'Restore':'Hide','mini')+click('ji-change:'+i+'/motion',v.motion?'Pause motion':'Enable motion','mini')+validSize.map(k=>click('ji-change:'+i+'/'+k,k,'mini','aria-pressed="'+(v.size===k)+'"')).join('')+(item.group?click('ji-change:'+i+'/up','↑','mini','aria-label="Move earlier"')+click('ji-change:'+i+'/down','↓','mini','aria-label="Move later"'):'')+(item.action&&allowed.test(item.action)?click(item.action,'Open','mini'):'')+'</div></article>';}).join('')+'</div></div>';}
export function instrumentAction(kind,arg){const s=state();if(kind==='ji-reset'){s.items={};store();return true;}if(kind==='ji-preset'){const [op,n]=arg.split('/');if(!['1','2'].includes(n))return false;if(op==='save')s.presets[n]=JSON.parse(JSON.stringify(s.items));else if(op==='load'&&s.presets[n])s.items=JSON.parse(JSON.stringify(s.presets[n]));else return false;store();return true;}
  const [i,op]=arg.split('/'),item=current[Number(i)];if(!item)return false;const v=settings(item.key);
  if(op==='hidden')v.hidden=!v.hidden;else if(op==='motion')v.motion=!v.motion;else if(validSize.includes(op))v.size=op;else if(['up','down'].includes(op)&&item.group){const members=current.filter(x=>x.group===item.group).sort((a,b)=>(settings(a.key).order??current.indexOf(a))-(settings(b.key).order??current.indexOf(b)));const at=members.indexOf(item),to=at+(op==='up'?-1:1);if(to<0||to>=members.length)return false;[members[at],members[to]]=[members[to],members[at]];members.forEach((m,j)=>{s.items[m.key]={...settings(m.key),order:j};});store();return true;}else return false;
  s.items[item.key]=v;store();return true;
}
export function bindInstrumentPanel(root){root.querySelector('[data-ji-search]')?.addEventListener('input',e=>{const q=e.target.value.toLowerCase();for(const n of root.querySelectorAll('.ji-item'))n.hidden=!n.textContent.toLowerCase().includes(q);});}
