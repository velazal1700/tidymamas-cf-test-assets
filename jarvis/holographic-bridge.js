// Authenticated launcher for the six existing JARVIS desktops. No data or network duplication.
const sites = [
  { id: "capital", name: "Business", subtitle: "Capital & Business Matrix", modules: ["Revenue", "Finance", "Businesses", "Growth"], icon: "chart" },
  { id: "human", name: "Workforce", subtitle: "Human Command Deck", modules: ["People", "Approvals", "Automations", "Social"], icon: "users" },
  { id: "nexus", name: "Intelligence", subtitle: "NEXUS", modules: ["Neural Core", "AI Agents", "Muse", "Connectors"], icon: "activity" },
  { id: "operations", name: "Operations", subtitle: "Operations Spine", modules: ["Command", "Missions", "Tasks", "Factory"], icon: "route" },
  { id: "life", name: "Life Support", subtitle: "Life Support Wing", modules: ["Family", "Vehicles", "Pets", "Work"], icon: "heart" },
  { id: "front", name: "Command", subtitle: "City / Core", modules: ["City of Work", "Live Instruments", "Owner Records", "Core Controls"], icon: "command" },
];
let active = 3;
export function focusBridge(id) {
  const index = sites.findIndex((site) => site.id === id);
  if (index >= 0) active = index;
}
const shape = '<svg class="hb-hex" viewBox="0 0 320 210" preserveAspectRatio="none" aria-hidden="true"><path d="M32 2H288L318 105L288 208H32L2 105Z"/><path d="M39 9H281L310 105L281 201H39L10 105Z"/></svg>';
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
  return '<section class="hb-bridge" aria-label="JARVIS holographic intelligence bridge"><header class="hb-header"><span>PRIVATE COMMAND NETWORK</span><div><h2>J.A.R.V.I.S.</h2><small>INTELLIGENCE COMMAND CENTER</small></div><span>CLEVELAND NODE · '+escape(status)+'</span></header><div class="hb-stage" tabindex="0" aria-label="Six desktops. Swipe left or right, or use arrow keys. Select any display to open."><div class="hb-ceiling" aria-hidden="true"></div><div class="hb-beam" aria-hidden="true"></div><div class="hb-table" aria-hidden="true"><div></div></div><div class="hb-rail" aria-hidden="true"></div><div class="hb-core">'+globe()+'<div class="hb-core-label">'+icon("command",30)+'<strong>J.A.R.V.I.S.</strong><small>INTELLIGENCE CORE</small></div></div><div class="hb-cards">'+sites.map((site,i)=>click("orbit-sector:"+site.id,shape+'<span class="hb-content"><span class="hb-card-title"><small>'+String(i+1).padStart(2,"0")+'</small>'+icon(site.icon,22)+'<strong>'+escape(site.name)+'</strong></span><span class="hb-subtitle">'+escape(site.subtitle)+'</span><span class="hb-card-modules">'+site.modules.map(m=>'<span>'+escape(m)+'</span>').join("")+'</span><span class="hb-open-label">OPEN DESKTOP ↗</span></span>',"hb-card",'data-hb-index="'+i+'" aria-label="Open '+escape(site.name)+' — '+escape(site.subtitle)+'"')).join("")+'</div></div><nav class="hb-controls" aria-label="Rotate bridge"><button type="button" data-hb-step="-1" aria-label="Rotate left">‹</button><span class="hb-dots-nav">'+sites.map((site,i)=>'<button type="button" data-hb-dot="'+i+'" aria-label="Focus '+escape(site.name)+'"></button>').join("")+'</span><button type="button" data-hb-step="1" aria-label="Rotate right">›</button><output class="hb-bearing" aria-live="polite"></output></nav><p class="hb-hint">SWIPE TO ROTATE · TAP ANY DISPLAY TO OPEN ITS EXISTING DESKTOP</p></section>';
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
