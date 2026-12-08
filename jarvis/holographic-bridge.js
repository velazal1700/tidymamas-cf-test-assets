// Authenticated launcher for the six existing JARVIS desktops. No network or data duplication.
import * as ownerData from './orbit-owner-bridge.js';
import { definitions, getFeed } from './orbit-sectors.js';

const sites = [
  { id: 'capital', name: 'Business', subtitle: 'Capital & Business Matrix', icon: 'chart',
    rows: [['Revenue','revenue'],['Finance','finance'],['Growth','growth'],['Businesses','businesses']],
    metrics: ['revenue','growth','accounts'] },
  { id: 'human', name: 'Workforce', subtitle: 'Human Command Deck', icon: 'users',
    rows: [['People','workforce'],['Teams','assignments'],['Approvals','approvals'],['Scheduling','availability']],
    metrics: ['workforce','approvals','automations'] },
  { id: 'nexus', name: 'Intelligence', subtitle: 'NEXUS', icon: 'activity',
    rows: [['AI Agents','agents'],['Neural Core','neural'],['Muse','muse'],['Sentinel','sentinel']],
    metrics: ['agents','missions','connectors'] },
  { id: 'operations', name: 'Operations', subtitle: 'Operations Spine', icon: 'route',
    rows: [['Command Center','command'],['Mission Control','missions'],['Task Grid','tasks'],['Factory','factory']],
    metrics: ['missions','factory','tasks'] },
  { id: 'life', name: 'Life Support', subtitle: 'Life Support Wing', icon: 'heart',
    rows: [['Family','family'],['Vehicles','vehicles'],['Pets','pets'],['Home','home-tasks']],
    metrics: ['family','vehicles','pets'] },
  { id: 'front', name: 'Command', subtitle: 'City / Core', icon: 'command',
    rows: [['Core Activity','core-activity'],['Agent Tools','agent-tools'],['Attention','high-tasks'],['Client Records','active-clients']],
    metrics: ['core-activity','high-tasks','today-upcoming'] },
];

// Decorative wireframe projections; their geometry is not a chart of measured data.
const projections = {
  capital: '<g class="hb-model-fill"><path d="M18 84V57l12-7 12 7v27l-12 7z M48 84V37l12-7 12 7v47l-12 7z M78 84V19l12-7 12 7v65l-12 7z"/><path d="M30 50v41m30-61v61m30-79v79 M18 57l12 7 12-7 M48 37l12 7 12-7 M78 19l12 7 12-7"/></g><path class="hb-model-accent" d="M15 44l29-16 20 1 39-19"/><circle cx="103" cy="10" r="3"/>',
  human: '<g class="hb-model-fill"><circle cx="60" cy="35" r="13"/><path d="M37 83v-9q0-20 23-20t23 20v9z"/><circle cx="27" cy="46" r="10"/><path d="M9 83v-7q0-16 18-16t18 16"/><circle cx="93" cy="46" r="10"/><path d="M75 76q0-16 18-16t18 16v7"/></g><path d="M60 14V8M9 45H3m108 0h6M15 91L60 99l45-8"/>',
  nexus: '<g class="hb-model-fill"><path d="M60 83C42 93 26 76 30 66 16 52 24 37 35 34 39 20 52 18 60 26 69 18 82 20 86 34 99 37 104 52 90 66 94 76 78 93 60 83Z"/><path d="M60 26v57M35 34l14 12-12 17 16 13M86 34L72 46l12 17-16 13M49 46l23 0-12 17-23 0m23 0h24"/></g><g class="hb-model-accent"><circle cx="49" cy="46" r="3"/><circle cx="72" cy="46" r="3"/><circle cx="60" cy="63" r="4"/><circle cx="37" cy="63" r="2"/><circle cx="84" cy="63" r="2"/></g>',
  operations: '<g class="hb-model-fill"><path d="M10 67l49-25 51 25-51 26z M10 67v12l49 26 51-26V67M59 93v12"/><path d="M22 62V42l25-13 25 13v20L47 75z M22 42l25 13 25-13M47 55v20 M63 67V47l20-10 20 10v20L83 78z M63 47l20 10 20-10M83 57v21"/><path d="M38 34V12l8-4 8 4v22M46 8v26M78 39V18l7-4 7 4v21M85 14v25"/></g><path class="hb-model-accent" d="M13 80l46 25 48-25M26 46l12 6m13 5 16-8"/>',
  life: '<g class="hb-model-fill"><path d="M15 54l45-35 45 35-45 16z M25 59v29l35 16 35-16V59M60 70v34 M48 98V75l13 6v23 M72 77l14-6v13l-14 6z M33 70l13 6v13l-13-6z"/><path d="M60 19l20 16 8-6 17 25"/></g><path class="hb-model-accent" d="M7 92h14l6-10 8 19 7-9h12M74 13h15m-7-7v14"/>',
  front: '<circle cx="60" cy="53" r="43" stroke-dasharray="3 4"/><ellipse cx="60" cy="53" rx="23" ry="43"/><ellipse cx="60" cy="53" rx="43" ry="17"/><path class="hb-model-fill" d="M60 16l32 12v28c0 20-16 34-32 42-16-8-32-22-32-42V28z"/><path class="hb-model-accent" d="M45 54l10 11 23-25"/><circle cx="60" cy="53" r="37" stroke-dasharray="1 7"/>',
};
function projection(id) {
  return '<svg class="hb-model" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g class="hb-model-grid"><ellipse cx="60" cy="103" rx="52" ry="13"/><ellipse cx="60" cy="103" rx="39" ry="9"/><ellipse cx="60" cy="103" rx="25" ry="5"/><path d="M8 103h104M60 90v26M15 98l90 10M15 108l90-10"/></g><g class="hb-model-object">'+projections[id]+'</g></svg>';
}
function metricMarkup(id, escape, online) {
  const f = online ? getFeed(id, ownerData) : { state: 'unavailable', value: null };
  const hasValue = f.state === 'connected' && Number.isFinite(f.value);
  const value = hasValue ? f.unit === 'USD'
    ? f.value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
    : f.value.toLocaleString('en-US') + (f.unit === 'percent' ? '%' : '') : '—';
  const state = !online ? 'Offline' : f.state === 'connected'
    ? (hasValue ? 'Recorded' : 'No reading') : f.state === 'reauthenticate'
      ? 'Locked' : f.state === 'setup_required' ? 'Awaiting link' : 'Unavailable';
  const label = definitions[id][0];
  return '<span class="hb-tele-cell" title="'+escape([label, f.label, f.source, f.observedAt].filter(Boolean).join(' · '))+'"><small>'+escape(label)+'</small><strong>'+escape(value)+'</strong><em data-hb-feed="'+(hasValue?'recorded':'missing')+'">'+escape(state)+'</em></span>';
}
function widgetMarkup(site, i, ui, online) {
  const { click, icon, escape } = ui;
  const rows = site.rows.map(([label, id]) => click('orbit-related:'+site.id+'/'+id,
    '<span class="hb-row-dot" aria-hidden="true"></span><span>'+escape(label)+'</span><span aria-hidden="true">›</span>',
    'hb-menu-row', 'aria-label="Open '+escape(site.name+' — '+label)+'"')).join('');
  return '<article class="hb-card" tabindex="-1" data-hb-index="'+i+'" aria-label="'+escape(site.name)+'">'+shape+
    click('orbit-sector:'+site.id, '', 'hb-card-open', 'aria-label="Open '+escape(site.name)+' mini-desktop"')+
    '<div class="hb-content"><div class="hb-card-title"><small>'+String(i+1).padStart(2,'0')+'</small>'+icon(site.icon,20)+'<strong>'+escape(site.name)+'</strong><span class="hb-open-label">OPEN ↗</span></div>'+
    '<div class="hb-subtitle">'+escape(site.subtitle)+'</div><div class="hb-main"><div class="hb-model-box">'+projection(site.id)+'</div><div class="hb-menu">'+rows+'</div></div>'+
    '<div class="hb-telemetry">'+site.metrics.map(id=>metricMarkup(id,escape,online)).join('')+'</div></div></article>';
}

let active = 3;
export function focusBridge(id) {
  const index = sites.findIndex((site) => site.id === id);
  if (index >= 0) active = index;
}
const shape = '<svg class="hb-hex" viewBox="0 0 440 310" preserveAspectRatio="none" aria-hidden="true"><path d="M35 2H405L438 155L405 308H35L2 155Z"/><path d="M42 10H398L429 155L398 300H42L11 155Z"/><path class="hb-corner-brackets" d="M12 118L35 2H91 M349 2H405L428 118 M428 192L405 308H349 M91 308H35L12 192"/><path class="hb-frame-detail" d="M105 5H335 M105 305H335 M18 130L12 155l6 25 M422 130l6 25-6 25"/></svg>';
function globe() {
  const meridians = [18, 36, 57, 78, 98].map((rx) => '<ellipse cx="150" cy="150" rx="'+rx+'" ry="107"/>').join("");
  const parallels = [-75,-50,-25,0,25,50,75].map((y) => '<ellipse cx="150" cy="'+(150+y)+'" rx="'+Math.sqrt(107**2-y**2).toFixed(1)+'" ry="'+(12*Math.sqrt(1-(y/107)**2)).toFixed(1)+'"/>').join("");
  const dots = Array.from({length: 130}, (_, i) => {
    const t = i * 2.399963, y = 1 - 2*(i+.5)/130, r = Math.sqrt(1-y*y);
    return '<circle cx="'+(150+106*r*Math.cos(t)).toFixed(1)+'" cy="'+(150+106*y).toFixed(1)+'" r="'+(i%9===0?1.7:.75)+'"/>';
  }).join("");
  return '<svg viewBox="0 0 300 300" class="hb-globe" aria-hidden="true"><g class="hb-grid"><circle cx="150" cy="150" r="107"/>'+meridians+parallels+'</g><g class="hb-dots">'+dots+'</g><g class="hb-orbits"><ellipse cx="150" cy="150" rx="146" ry="44" transform="rotate(-21 150 150)"/><ellipse cx="150" cy="150" rx="143" ry="51" transform="rotate(36 150 150)"/><circle cx="150" cy="150" r="126" stroke-dasharray="2 12"/></g></svg>';
}
export function bridgeMarkup({click, icon, escape}, online, connected) {
  const status = !online ? "Offline" : connected ? "Owner data linked" : "Data link unavailable";
  return '<section class="hb-bridge" aria-label="JARVIS holographic intelligence bridge"><header class="hb-header"><span>PRIVATE COMMAND NETWORK</span><div><h2>J.A.R.V.I.S.</h2><small>INTELLIGENCE COMMAND CENTER</small></div><span>CLEVELAND NODE · '+escape(status)+'</span></header><div class="hb-stage" tabindex="0" aria-label="Six desktops. Swipe left or right, or use arrow keys. Select any display to open."><div class="hb-ceiling" aria-hidden="true"></div><div class="hb-beam" aria-hidden="true"></div><div class="hb-table" aria-hidden="true"><div></div></div><div class="hb-rail" aria-hidden="true"></div><div class="hb-core">'+globe()+'<div class="hb-core-label">'+icon("command",30)+'<strong>J.A.R.V.I.S.</strong><small>INTELLIGENCE CORE</small></div></div><div class="hb-cards">'+sites.map((site,i)=>widgetMarkup(site,i,{click,icon,escape},online)).join("")+'</div></div><nav class="hb-controls" aria-label="Rotate bridge"><button type="button" data-hb-step="-1" aria-label="Rotate left">‹</button><span class="hb-dots-nav">'+sites.map((site,i)=>'<button type="button" data-hb-dot="'+i+'" aria-label="Focus '+escape(site.name)+'"></button>').join("")+'</span><button type="button" data-hb-step="1" aria-label="Rotate right">›</button><output class="hb-bearing" aria-live="polite"></output></nav><p class="hb-hint">SWIPE TO ROTATE · TAP ANY DISPLAY TO OPEN ITS EXISTING DESKTOP</p></section>';
}
export function bridgeReturnMarkup(click) {
  return click("bridge-return",'<span aria-hidden="true">⌃</span> RETURN TO HOLOGRAPHIC BRIDGE <small>Swipe up here or tap</small>',"hb-return");
}
export function bindBridge(root) {
  const bridge = root.querySelector(".hb-bridge");
  const handle = root.querySelector(".hb-return");
  if (handle) {
    let start;
    handle.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = {id:event.pointerId,x:event.clientX,y:event.clientY};
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener("pointerup", (event) => {
      if (start?.id === event.pointerId && start.y-event.clientY > 55 && Math.abs(event.clientX-start.x)<65) {
        event.preventDefault();
        handle.click();
      }
      start = undefined;
    });
    handle.addEventListener("pointercancel", () => { start = undefined; });
  }
  if (!bridge) return;
  const stage = bridge.querySelector(".hb-stage");
  const paint = () => {
    bridge.querySelectorAll("[data-hb-index]").forEach((card) => {
      const slot = (Number(card.dataset.hbIndex)-active+sites.length)%sites.length;
      card.dataset.hbSlot = String(slot);
      card.toggleAttribute("data-hb-front",slot===0);
    });
    bridge.querySelectorAll("[data-hb-dot]").forEach((dot) => dot.setAttribute("aria-pressed",String(Number(dot.dataset.hbDot)===active)));
    bridge.querySelector(".hb-bearing").textContent = String(active*60).padStart(3,"0")+"° · "+sites[active].name;
  };
  const rotate = (step) => { active=(active+step+sites.length)%sites.length; paint(); };
  bridge.addEventListener("click", (event) => {
    const step=event.target.closest("[data-hb-step]");
    const dot=event.target.closest("[data-hb-dot]");
    if (step) rotate(Number(step.dataset.hbStep));
    if (dot) {active=Number(dot.dataset.hbDot);paint();}
  });
  stage.addEventListener("keydown", (event) => {
    if (event.key==="ArrowLeft" || event.key==="ArrowRight") {
      event.preventDefault(); rotate(event.key==="ArrowLeft"?-1:1);
    }
  });
  let start, suppressUntil=0;
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button!==0) return;
    start={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  stage.addEventListener("pointerup", (event) => {
    if (start?.id!==event.pointerId) return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    start=undefined;
    if(Math.abs(dx)>45 && Math.abs(dx)>1.4*Math.abs(dy)) {
      suppressUntil=performance.now()+450; rotate(dx<0?1:-1);
    }
  });
  stage.addEventListener("pointercancel", () => {start=undefined;});
  stage.addEventListener("click", (event) => {
    if(performance.now()<suppressUntil && event.detail!==0) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  paint();
}
