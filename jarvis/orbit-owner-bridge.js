// Main-branch command transport; Muse's dashboard and gate remain unchanged.
// RPC IDs inherited from ea31cb5881193d3b3d0671557e17f0a09a727fef; verify against deployed server before release.
import * as dashboard from './demo-data.js';
import {refreshOrbitFeeds,unwrapOrbitResult} from './orbit-bridge-feeds.js';
export {records,live,alerts,orbitRecords,orbitAttention,dashboardObservedAt} from './demo-data.js';
const FN = {
  status: '071c9034ee157920f00ef33d2423b001609d4735aef36265881dffb10297f9d8',
  unlock: '56465473b9fef7f0b9d58a8bcdf4aa1dcd4233c336a75f9d8e86a3abf660e2d3',
  dashboard: 'e907d0d1f1d8da165b5b139e819aaf7cb35bcb7bd7bf09771c5e0db5bfd19ec0',
  // invokeJarvisCommand (jarvis-command-api.functions, POST) — id taken from
  // the deployed build's own client/server chunks, same build as the three
  // ids above.
  command: 'b1152384c82725b89768d1017e3e92b2e90dfc004b56fdc4fe000322e26f2347'
};


function decodeSeroval(body) {
  const registry = new Map();
  const decode = node => {
    if (!node || typeof node !== 'object') return undefined;
    switch (node.t) {
      case 0: return node.s; // number
      case 1: return node.s; // string
      case 2: return [null, undefined, true, false, -0, Infinity, -Infinity, NaN][node.s];
      case 3: return node.s; // bigint (kept as its decimal string; none in this data)
      case 4: return registry.get(node.i); // reference to an earlier node
      case 5: return node.s; // Date (ISO string; this data carries strings already)
      case 9: {
        const out = [];
        if (node.i !== undefined) registry.set(node.i, out);
        for (const child of node.a || []) out.push(decode(child));
        return out;
      }
      case 10: {
        const out = Object.create(null);
        if (node.i !== undefined) registry.set(node.i, out);
        const keys = (node.p && node.p.k) || [], vals = (node.p && node.p.v) || [];
        for (let i = 0; i < keys.length; i++) out[keys[i]] = decode(vals[i]);
        return out;
      }
      default: return undefined; // plugin/error nodes: callers validate the shape
    }
  };
  return decode(body && typeof body.t === 'object' ? body.t : body);
}

// The live server answers every call with a seroval FRAME node — an object
// { result, error, context } — NOT the bare function result. (The first
// local stub mimicked the bare shape, which hid this: the overlay read
// frame.ok / frame.unlocked — always undefined — so even a SUCCESSFUL
// unlock was reported as "could not be verified.") A server-side throw
// arrives in the frame's error slot (an Error node, t:13, message in .m)
// while result stays undefined; surface it as a throw so callers render
// the gate's catch-all, exactly like the real client does.
function unwrapFrame(raw) {
  if (raw && typeof raw === 'object' && raw.t === 10 && raw.p && Array.isArray(raw.p.k)) {
    const keys = raw.p.k;
    const ri = keys.indexOf('result'), ei = keys.indexOf('error'), ci = keys.indexOf('context');
    if (ri !== -1 && ei !== -1 && ci !== -1) {
      const errNode = raw.p.v[ei];
      const isEmpty = !!errNode && errNode.t === 2 && (errNode.s === 0 || errNode.s === 1);
      if (!isEmpty) {
        throw new Error(errNode && typeof errNode.m === 'string' ? errNode.m : 'Server error');
      }
      return decodeSeroval(raw).result;
    }
  }
  return decodeSeroval(raw);
}

const rpcHeaders = { 'x-tsr-serverFn': 'true', accept: 'application/json' };

async function rpcGet(id) {
  const res = await fetch('/_serverFn/' + id, { headers: rpcHeaders, credentials: 'same-origin', cache: 'no-store' });
  if(res.status===401||res.status===403){lock();throw Error('Owner session closed');}
  if (!res.ok) throw new Error('Request failed (' + res.status + ')');
  return unwrapFrame(await res.json());
}


function encodeSeroval(value) {
  let nextId = 0;
  const enc = v => {
    if (typeof v === 'string') return { t: 1, s: v };
    if (typeof v === 'number') return { t: 0, s: v };
    if (typeof v === 'boolean') return { t: 2, s: v ? 2 : 3 };
    if (v === null) return { t: 2, s: 0 };
    if (v === undefined) return { t: 2, s: 1 };
    if (Array.isArray(v)) return { t: 9, i: nextId++, a: v.map(enc) };
    const keys = Object.keys(v);
    return { t: 10, i: nextId++, p: { k: keys, v: keys.map(k => enc(v[k])) }, o: 0 };
  };
  return enc(value);
}

async function rpcCommand(command) {
  const body = JSON.stringify({ t: encodeSeroval({ data: command }), f: 127, m: [] });
  const res = await fetch('/_serverFn/' + FN.command, {
    method: 'POST',
    headers: { ...rpcHeaders, 'content-type': 'application/json' },
    credentials: 'same-origin', cache: 'no-store',
    body
  });
  if (res.status===401||res.status===403) return {state:'reauthenticate'};
  if (!res.ok) throw new Error('Request failed (' + res.status + ')');
  return unwrapFrame(await res.json());
}




let locked=false,refreshing,core=null,high=null,ai=null;
export let orbitFeeds={...dashboard.orbitFeeds};
export let sourceHealth='initializing';
export function intelligenceSnapshot(){return {core,high,ai};}
function lock(){
  if(locked)return;
  locked=true;sourceHealth='reauthenticate';core=high=ai=null;orbitFeeds=Object.create(null);
  const app=document.querySelector('#app'),layer=document.querySelector('#layer');
  if(layer?.open)layer.close();
  if(layer)layer.replaceChildren();
  if(app){
    app.replaceChildren();
    const notice=document.createElement('section'),text=document.createElement('p'),button=document.createElement('button');
    text.textContent='Owner session needs verification. Reload to unlock JARVIS.';
    button.textContent='Return to owner sign-in';button.addEventListener('click',()=>location.reload());
    notice.append(text,button);app.append(notice);
  }
  document.dispatchEvent(new Event('jarvis:owner-locked'));
}
export function ownerLocked(){return locked;}
async function requireOpen(){
  if(locked)return false;
  const status=await rpcGet(FN.status);
  if(status?.unlocked!==true){lock();return false;}
  return true;
}
export async function orbitInvoke(command){
  if(locked||!navigator.onLine)return {state:locked?'reauthenticate':'unavailable'};
  try{
    if(!await requireOpen())return {state:'reauthenticate'};
    const r=unwrapOrbitResult(await rpcCommand(command));
    if(r.state==='reauthenticate')lock();
    return locked?{state:'reauthenticate'}:r;
  }catch{return {state:'unavailable'};}
}
export function refreshOrbitData(){
  if(locked||!navigator.onLine)return Promise.reject(Error('Owner refresh unavailable'));
  if(refreshing)return refreshing;
  refreshing=(async()=>{
    if(!await requireOpen())throw Error('Owner session closed');
    await dashboard.refreshOrbitData();
    if(locked)throw Error('Owner session closed');
    const responses=new Map();
    const invoke=async command=>{
      const key=command.operation;
      if(!responses.has(key))responses.set(key,rpcCommand(command).then(unwrapOrbitResult).catch(()=>({state:'unavailable'})));
      const r=await responses.get(key);if(r.state==='reauthenticate')lock();return r;
    };
    const [next,h]=await Promise.all([refreshOrbitFeeds(invoke),invoke({operation:'core.high.status'})]);
    if(locked||!await requireOpen())throw Error('Owner session closed');
    const c=await responses.get('core.state'),a=await responses.get('ai.status');
    core=c?.state==='connected'?c.data:null;high=h.state==='connected'?h.data:null;ai=a?.state==='connected'?a.data:null;
    orbitFeeds={...dashboard.orbitFeeds,...next};sourceHealth='observed';
    window.dispatchEvent(new Event('jarvis:orbit-feeds'));
  })().catch(e=>{if(!locked){sourceHealth='unavailable';core=high=ai=null;orbitFeeds={...dashboard.orbitFeeds};window.dispatchEvent(new Event('jarvis:orbit-feeds'));}throw e;}).finally(()=>{refreshing=undefined;});
  return refreshing;
}
export function startOwnerRefresh(){
  if(startOwnerRefresh.started)return;startOwnerRefresh.started=true;
  const refresh=()=>{if(!document.hidden&&!locked&&navigator.onLine)refreshOrbitData().catch(()=>{});};
  refresh();setInterval(refresh,30000);
  document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);
}
