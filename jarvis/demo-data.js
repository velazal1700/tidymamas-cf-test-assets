// JARVIS 5026 · production data layer (replaces the prototype's demo-data.js).
//
// This is the ONE sanctioned swap point in Google's Drop #6 package: app.js
// imports { alerts, records } from './demo-data.js', and every other design
// file (index.html, app.js, scenes.js, style.css, scenes.css, hud/*) ships
// byte-identical to the delivered package. This module supplies the same two
// exports, built entirely from the owner's real backend:
//
//   1. Gate — the existing owner gate on the app worker stays the auth in
//      front of this UI. We ask the gate (adminStatus) whether the owner
//      session is open; if not, an unlock overlay collects the owner email +
//      password and posts them to the gate's own unlockAdmin function. No
//      data is fetched until the gate says the session is open, and the
//      dashboard endpoint enforces the same session server-side.
//   2. Data — getDashboard (owner-gated) returns the raw owner tables; the
//      pure projection below is a line-for-line port of the React app's
//      projectCity (src/components/jarvis/city-of-work-data.ts) plus its
//      helpers, so this UI reads the exact same numbers as Owner HQ and the
//      current JARVIS. Records are then mapped into the package's row shapes.
//
// No demo values are produced here. Sections with no real feed on this
// surface (Social) export honest empty lists. Server-function IDs are the
// live build's (pin 23dc669 client chunks); a future app rebuild must
// re-extract them from the admin.functions / owner-tools client chunks.
// Responses arrive as seroval FRAME nodes ({ result, error, context }) —
// see unwrapFrame below; the request bodies are the bare { t, f, m } form.

import { refreshOrbitFeeds } from './orbit-bridge-feeds.js';

const FN = {
  status: '071c9034ee157920f00ef33d2423b001609d4735aef36265881dffb10297f9d8',
  unlock: '56465473b9fef7f0b9d58a8bcdf4aa1dcd4233c336a75f9d8e86a3abf660e2d3',
  dashboard: 'e907d0d1f1d8da165b5b139e819aaf7cb35bcb7bd7bf09771c5e0db5bfd19ec0',
  // invokeJarvisCommand (jarvis-command-api.functions, POST) — id taken from
  // the deployed build's own client/server chunks, same build as the three
  // ids above.
  command: 'b1152384c82725b89768d1017e3e92b2e90dfc004b56fdc4fe000322e26f2347'
};

// ---------- seroval codec (the app worker's server-function wire format) --
// The server functions speak seroval JSON ({t:<node>,f,m}). We only need the
// node kinds plain JSON-shaped data uses; verified against seroval 1.6.8.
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
        const out = {};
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
  const res = await fetch('/_serverFn/' + id, { headers: rpcHeaders, credentials: 'same-origin' });
  if (!res.ok) throw new Error('Request failed (' + res.status + ')');
  return unwrapFrame(await res.json());
}

async function rpcUnlock(email, password) {
  const body = JSON.stringify({
    t: {
      t: 10, i: 0,
      p: {
        k: ['data'],
        v: [{
          t: 10, i: 1,
          p: { k: ['email', 'password'], v: [{ t: 1, s: email }, { t: 1, s: password }] },
          o: 0
        }]
      },
      o: 0
    },
    f: 127, m: []
  });
  const res = await fetch('/_serverFn/' + FN.unlock, {
    method: 'POST',
    headers: { ...rpcHeaders, 'content-type': 'application/json' },
    credentials: 'same-origin',
    body
  });
  if (!res.ok) throw new Error('Request failed (' + res.status + ')');
  return unwrapFrame(await res.json());
}

// ---------- unlock overlay (shown only while the owner gate is closed) ----
function gateOverlay() {
  const el = document.createElement('div');
  el.id = 'tm-owner-gate';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Owner sign-in');
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:#05080a;color:#e8f4f8;font-family:ui-sans-system,system-ui,-apple-system,"Segoe UI",sans-serif;';
  el.innerHTML =
    '<form id="tm-gate-form" style="width:min(400px,100%);background:rgba(10,18,22,.92);border:1px solid rgba(103,232,249,.35);border-radius:18px;padding:26px 24px;box-shadow:0 24px 80px rgba(0,0,0,.6)">' +
    '<p style="margin:0 0 6px;font-size:11px;letter-spacing:.22em;color:#67e8f9">JARVIS · OWNER ACCESS</p>' +
    '<h1 style="margin:0 0 6px;font-size:22px;line-height:1.2">Establish your command link.</h1>' +
    '<p style="margin:0 0 18px;font-size:13px;color:#9db4bc">Use your existing Admin HQ owner sign-in.</p>' +
    '<label style="display:block;font-size:12px;margin:0 0 6px;color:#9db4bc">Owner email</label>' +
    '<input id="tm-gate-email" type="email" autocomplete="username" required style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid rgba(103,232,249,.35);background:#0a1216;color:#e8f4f8;font-size:15px;margin:0 0 14px">' +
    '<label style="display:block;font-size:12px;margin:0 0 6px;color:#9db4bc">Password</label>' +
    '<input id="tm-gate-password" type="password" autocomplete="current-password" required style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid rgba(103,232,249,.35);background:#0a1216;color:#e8f4f8;font-size:15px;margin:0 0 18px">' +
    '<p id="tm-gate-error" role="alert" style="display:none;margin:0 0 14px;font-size:13px;color:#ff9c9c"></p>' +
    '<button id="tm-gate-submit" type="submit" style="width:100%;padding:13px;border:0;border-radius:999px;background:#67e8f9;color:#04222b;font-size:15px;font-weight:700;cursor:pointer">Unlock command</button>' +
    '<p style="margin:14px 0 0;font-size:12px;text-align:center"><a href="/admin" style="color:#67e8f9">Open existing Admin HQ</a></p>' +
    '</form>';
  document.body.appendChild(el);
  return el;
}

function waitForUnlock() {
  return new Promise(resolve => {
    const el = gateOverlay();
    const form = el.querySelector('#tm-gate-form');
    const error = el.querySelector('#tm-gate-error');
    const submit = el.querySelector('#tm-gate-submit');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      error.style.display = 'none';
      submit.disabled = true;
      submit.textContent = 'Unlocking…';
      try {
        const result = await rpcUnlock(
          el.querySelector('#tm-gate-email').value.trim(),
          el.querySelector('#tm-gate-password').value
        );
        if (result && result.ok) {
          el.remove();
          resolve();
          return;
        }
        error.textContent = 'Owner sign-in could not be verified.';
      } catch {
        error.textContent = 'Owner access is unavailable. Please try again.';
      }
      error.style.display = 'block';
      submit.disabled = false;
      submit.textContent = 'Unlock command';
    });
    el.querySelector('#tm-gate-email').focus();
  });
}

function loadErrorOverlay() {
  const el = gateOverlay();
  el.innerHTML =
    '<div style="width:min(400px,100%);background:rgba(10,18,22,.92);border:1px solid rgba(103,232,249,.35);border-radius:18px;padding:26px 24px;text-align:center">' +
    '<h1 style="margin:0 0 8px;font-size:20px">The HQ data could not load.</h1>' +
    '<p style="margin:0 0 18px;font-size:13px;color:#9db4bc">Check the connection and try again.</p>' +
    '<button id="tm-gate-reload" style="padding:12px 26px;border:0;border-radius:999px;background:#67e8f9;color:#04222b;font-size:15px;font-weight:700;cursor:pointer">Try again</button></div>';
  el.querySelector('#tm-gate-reload').addEventListener('click', () => location.reload());
  return new Promise(() => {}); // stay on the error until reload
}

// ---------- projection helpers (ported 1:1 from the React app's lib) ------
const isBlockBooking = name => (name ?? '').trim().startsWith('BLOCK:');
const parsePrice = p => {
  const m = (p ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
};
const FREQUENCIES = ['One-time', 'Weekly', 'Bi-weekly', 'Every 4 weeks', 'Monthly', 'Monthly (same weekday)'];
const isRecurring = f => !!f && f !== 'One-time' && FREQUENCIES.includes(f);
function occursOn(start, frequency, day, until) {
  if (until && day > until) return false;
  if (day === start) return true;
  if (day < start) return false;
  const [sy, sm, sd] = start.split('-').map(Number);
  const [y, m, d] = day.split('-').map(Number);
  const diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(sy, sm - 1, sd)) / 86400000);
  if (frequency === 'Weekly') return diff % 7 === 0;
  if (frequency === 'Bi-weekly') return diff % 14 === 0;
  if (frequency === 'Every 4 weeks') return diff % 28 === 0;
  if (frequency === 'Monthly (same weekday)') {
    const wd = (yy, mm, dd) => new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay();
    if (wd(y, m, d) !== wd(sy, sm, sd)) return false;
    const nth = Math.ceil(sd / 7);
    if (nth === 5) return d + 7 > new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Math.ceil(d / 7) === nth;
  }
  if (frequency === 'Monthly') {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return d === Math.min(sd, last);
  }
  return false;
}
const isPausedOn = (b, day) => !!b.paused_until && day <= b.paused_until;
function activeOn(b, day) {
  if (!b.clean_date || !!b.cancelled_at || isPausedOn(b, day)) return false;
  if (b.completed && b.clean_date !== day) return false;
  return occursOn(b.clean_date, b.frequency ?? null, day, b.repeat_until);
}
const addDays = (from, n) => {
  const [y, m, d] = from.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const owedBookings = bookings =>
  bookings.filter(b => b.completed && b.payment_status !== 'paid' && !b.cancelled_at && !isBlockBooking(b.name));
function paymentsInMonth(payments, month) {
  const r = { card: 0, check: 0, cash: 0, total: 0, count: 0 };
  for (const p of payments) {
    if (p.paid_at.slice(0, 7) !== month) continue;
    const k = p.method === 'check' || p.method === 'cash' ? p.method : 'card';
    r[k] += p.amount_cents;
    r.total += p.amount_cents;
    r.count++;
  }
  return r;
}
function quoteNeedsFollowUp(q, today) {
  if (['booked', 'completed', 'declined'].includes(q.status)) return false;
  if (q.follow_up_date) return q.follow_up_date <= today;
  return q.status === 'pending' && q.created_at.slice(0, 10) <= addDays(today, -2);
}
const canReviewQuote = q => {
  const status = q.status?.toLowerCase() ?? '';
  if (['booked', 'approved', 'denied', 'declined', 'cancelled'].includes(status)) return false;
  return q.customer_response == null || q.customer_response === 'accepted';
};
const isFollowUpDue = (lead, today) =>
  lead.status !== 'Booked' && lead.status !== 'Declined' && lead.follow_up_date !== null && lead.follow_up_date <= today;
function customerRecordKey(row) {
  const account = typeof row['customer_user_id'] === 'string' ? row['customer_user_id'].trim() : '';
  if (account) return 'account:' + account;
  const name = typeof row['name'] === 'string' ? row['name'].trim().replace(/\s+/g, ' ').toLowerCase() : '';
  const rawPhone = row['phone'];
  const phone = typeof rawPhone === 'string' || typeof rawPhone === 'number'
    ? String(rawPhone).replace(/\D/g, '').slice(-10) : '';
  return name && phone.length >= 7 ? 'contact:' + name + '|' + phone : 'booking:' + String(row['id']);
}
const usd = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const LEAD_STAGES = ['Intake', 'Qualify', 'Quote', 'Booked'];
function leadStageFor(status) {
  const s = String(status).toLowerCase();
  if (/book|won|scheduled/.test(s)) return 'Booked';
  if (/quot/.test(s)) return 'Quote';
  if (/qualif|contacted|engaged/.test(s)) return 'Qualify';
  return 'Intake';
}

// ---------- projectCity port (1:1 with city-of-work-data.ts) ---------------
function projectCity(data) {
  const { bookings, today, payments, quotes, leads } = data;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || ![bookings, payments, quotes, leads].every(Array.isArray))
    throw new Error('Invalid dashboard response');
  const realVisits = new Set(
    bookings
      .filter(b => b.clean_date && !b.cancelled_at && !isBlockBooking(b.name))
      .map(b => customerRecordKey(b) + '|' + b.clean_date)
  );
  const rowFor = (b, date) => {
    const block = isBlockBooking(b.name);
    const projected = date !== b.clean_date;
    const cancelled = !!b.cancelled_at;
    const paused = !!date && !!b.paused_until && date <= b.paused_until;
    const completed = !cancelled && !block && !!date && !projected && b.completed && date <= today;
    const paid = !block && !cancelled && !projected && b.payment_status === 'paid';
    const status = block ? 'block'
      : cancelled ? 'cancelled'
      : completed ? 'completed'
      : paused ? 'paused'
      : date ? 'scheduled' : 'undated';
    const crew = [
      data.members?.find(m => m.id === b.member_id)?.name,
      data.teams?.find(t => t.id === b.team_id)?.name
    ].filter(Boolean).join(' / ');
    return {
      id: b.id,
      date: date ?? '',
      time: b.clean_time,
      name: block ? 'Availability block' : b.name,
      service: block ? 'Availability block' : b.service || 'Cleaning',
      block,
      completed,
      paid,
      projected,
      status,
      frequency: b.frequency ?? '',
      duration: b.duration_hours,
      crew,
      assigned: !!(b.member_id || b.team_id),
      amount: block ? 0 : parsePrice(b.price),
      payment: block ? 'Excluded from counts and revenue'
        : cancelled ? 'Cancelled record · payment not assessed'
        : paid ? 'Collected'
        : completed ? 'Unpaid'
        : 'Still to collect'
    };
  };
  const schedule = date =>
    bookings
      .filter(b => activeOn(b, date) &&
        (b.clean_date === date || isBlockBooking(b.name) || !realVisits.has(customerRecordKey(b) + '|' + date)))
      .map(b => rowFor(b, date))
      .sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));
  const todayRows = schedule(today);
  const cleans = todayRows.filter(b => !b.block);
  const completed = cleans.filter(b => b.completed).length;
  const scheduled = cleans.reduce((n, b) => n + b.amount, 0);
  const collected = cleans.filter(b => b.paid).reduce((n, b) => n + b.amount, 0);
  const upcoming = Array.from({ length: 6 }, (_, i) => schedule(addDays(today, i + 1))).flat();
  const upcomingCleans = upcoming.filter(b => !b.block);
  const storedRows = bookings
    .map(b => rowFor(b, b.clean_date))
    .sort((a, b) => b.date.localeCompare(a.date) || (a.time ?? '').localeCompare(b.time ?? '') || a.id.localeCompare(b.id));
  const previousRows = storedRows.filter(b => b.date && b.date < today);
  const clients = new Map();
  const bookingClients = new Map();
  for (const b of bookings) {
    if (isBlockBooking(b.name)) continue;
    const key = customerRecordKey(b);
    bookingClients.set(b.id, key);
    const row = rowFor(b, b.clean_date);
    const c = clients.get(key) ?? {
      id: b.id,
      name: b.name,
      identity: key.startsWith('account:') ? 'Linked account'
        : key.startsWith('contact:') ? 'Matched name and phone'
        : 'Separate booking record',
      bookingHistory: [],
      visits: 0,
      lastVisit: '',
      recurring: false,
      booked: 0,
      completed: 0,
      upcoming: 0,
      logs: []
    };
    c.bookingHistory.push(row);
    c.visits++;
    if (row.date >= c.lastVisit) {
      c.lastVisit = row.date;
      c.name = b.name;
    }
    if (row.status !== 'cancelled') {
      c.recurring ||= isRecurring(b.frequency);
      c.booked += row.amount;
    }
    if (row.completed) c.completed++;
    clients.set(key, c);
  }
  for (const row of [...todayRows, ...upcoming]) {
    const key = bookingClients.get(row.id);
    const c = key ? clients.get(key) : undefined;
    if (c && !row.completed) c.upcoming++;
  }
  for (const log of data.logs ?? []) {
    const key = bookingClients.get(log.booking_id);
    const c = key ? clients.get(key) : undefined;
    if (c && log.visit_date) c.logs.push({ date: log.visit_date, hours: log.actual_hours, bookingId: log.booking_id });
  }
  for (const c of clients.values()) {
    c.bookingHistory.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    c.logs.sort((a, b) => b.date.localeCompare(a.date));
  }
  const owed = owedBookings(bookings).filter(b => !!b.clean_date && b.clean_date <= today);
  const owedRows = owed
    .map(b => ({ id: b.id, name: b.name, date: b.clean_date, amount: parsePrice(b.price) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const attention = [
    ...owed.map(b => ({
      id: 'owed-' + b.id,
      name: b.name,
      detail: 'Unpaid completed clean · ' + usd(parsePrice(b.price)),
      section: 'payments',
      context: 'Stored completed booking · ' + (b.service || 'Cleaning'),
      recordId: b.id,
      date: b.clean_date ?? '',
      kind: 'payment'
    })),
    ...quotes
      .filter(q => !['booked', 'completed', 'declined', 'denied', 'cancelled', 'approved'].includes(q.status.toLowerCase()) &&
        (quoteNeedsFollowUp(q, today) || canReviewQuote(q)))
      .map(q => ({
        id: 'quote-' + q.id,
        name: q.name,
        detail: quoteNeedsFollowUp(q, today) ? 'Quote follow-up due' : 'Pending quote — owner review',
        context: 'Status: ' + q.status + ' · Customer response: ' + (q.customer_response || 'Not recorded') + ' · ' +
          (q.follow_up_date ? 'Follow-up ' + q.follow_up_date : 'No follow-up date'),
        section: 'quotes',
        recordId: q.id,
        date: q.follow_up_date ?? q.created_at.slice(0, 10),
        kind: 'quote'
      })),
    ...leads
      .filter(l => isFollowUpDue(l, today))
      .map(l => ({
        id: 'lead-' + l.id,
        name: l.name,
        detail: 'Lead follow-up due',
        context: 'Status: ' + l.status + ' · ' + (l.follow_up_date ? 'Follow-up ' + l.follow_up_date : 'No follow-up date'),
        section: 'leads',
        recordId: l.id,
        date: l.follow_up_date ?? l.created_at.slice(0, 10),
        kind: 'lead'
      })),
    ...bookings
      .filter(b => !isBlockBooking(b.name) && !b.cancelled_at &&
        typeof b.customer_change_request === 'string' && b.customer_change_request.trim() &&
        !b.customer_change_request.startsWith('[Handled]'))
      .map(b => ({
        id: 'change-' + b.id,
        name: b.name,
        detail: 'Recorded change request — verify in HQ',
        context: 'Stored change request · ' + (b.service || 'Cleaning') + '. Review the request in HQ.',
        section: 'bookings',
        recordId: b.id,
        date: b.clean_date ?? '',
        kind: 'change'
      })),
    ...cleans
      .filter(b => !b.completed && !b.assigned)
      .map(b => ({
        id: 'crew-' + b.id,
        name: b.name,
        detail: "Today's clean has no assigned crew",
        context: b.service + ' · ' + (b.time || 'Time not set') + '. No member or team assigned in the dashboard read.',
        section: 'bookings',
        recordId: b.id,
        date: today,
        kind: 'crew'
      }))
  ];
  const blockIds = new Set(bookings.filter(b => isBlockBooking(b.name)).map(b => b.id));
  const nonBlockPayments = payments.filter(p => p.booking_id == null || !blockIds.has(p.booking_id));
  return {
    today,
    coverage: { bookings: bookings.length, payments: payments.length, quotes: quotes.length, leads: leads.length },
    todayRows,
    upcoming,
    previousRows,
    storedRows,
    nextDays: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i);
      const rows = (i === 0 ? todayRows : upcoming).filter(b => b.date === date && !b.block);
      return { date, count: rows.length, amount: rows.reduce((n, b) => n + b.amount, 0) };
    }),
    next14Days: Array.from({ length: 14 }, (_, i) => {
      const date = addDays(today, i);
      const rows = schedule(date).filter(b => !b.block);
      return { date, count: rows.length, amount: rows.reduce((n, b) => n + b.amount, 0) };
    }),
    leadsList: leads.map(l => ({ id: l.id, name: l.name, status: l.status })),
    paymentDays: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i - 6);
      return {
        date,
        amount: nonBlockPayments.filter(p => p.paid_at.slice(0, 10) === date).reduce((n, p) => n + p.amount_cents, 0) / 100
      };
    }),
    upcomingCount: upcomingCleans.length,
    count: cleans.length,
    completed,
    scheduled,
    collected,
    outstanding: scheduled - collected,
    clients: [...clients.values()].sort((a, b) => a.name.localeCompare(b.name)),
    teams: (data.teams ?? [])
      .filter(t => t.active)
      .map(t => {
        const leaderId = (data.leaders ?? []).find(l => l.team_id === t.id)?.member_id ?? null;
        return {
          id: t.id,
          name: t.name,
          color: t.color,
          leaderId,
          members: (data.members ?? [])
            .filter(m => m.team_id === t.id)
            .map(m => ({
              id: m.id, name: m.name, role: m.employee_role, status: m.status,
              active: m.active, isLeader: leaderId !== null && m.id === leaderId
            }))
        };
      }),
    unassignedMembers: (data.members ?? [])
      .filter(m => !m.team_id)
      .map(m => ({ id: m.id, name: m.name, role: m.employee_role, status: m.status, active: m.active, isLeader: false })),
    month: paymentsInMonth(nonBlockPayments, today.slice(0, 7)).total / 100,
    owed: owed.reduce((n, b) => n + parsePrice(b.price), 0),
    owedRows,
    attention
  };
}

// ---------- mapping: projection -> the package's row shapes -----------------
const fmtMoney = v =>
  '$' + v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
const fmtDate = iso => {
  if (!iso) return '—';
  const d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z');
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};
const dayName = iso => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(iso + 'T12:00:00Z').getUTCDay()];
const gaugeShare = (part, whole) =>
  !Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0
    ? 0 : Math.max(0, Math.min(100, Math.round(part / whole * 100)));
const compactMoney = v =>
  v >= 1000 ? '$' + String(Math.round(v / 100) / 10).replace(/\.0$/, '') + 'k' : '$' + Math.round(v).toLocaleString('en-US');

function buildData(dash, city) {
  const byId = new Map(dash.bookings.map(b => [b.id, b]));
  const attentionIds = new Set(city.attention.map(a => a.recordId));

  // Bookings: today's cleans (BLOCK rows excluded, as everywhere in HQ).
  const bookingObjs = city.todayRows.filter(r => !r.block).map(r => ({
    recordId: r.id,
    row: [
      r.time || '—', r.service, r.name,
      r.completed ? 'Completed' : r.status === 'paused' ? 'Paused' : attentionIds.has(r.id) ? 'Review' : 'Scheduled',
      fmtMoney(r.amount)
    ]
  }));

  // Money: recorded payments (newest first) + completed-and-unpaid cleans.
  const blockIds = new Set(dash.bookings.filter(b => isBlockBooking(b.name)).map(b => b.id));
  const moneyObjs = [
    ...dash.payments
      .filter(p => p.booking_id == null || !blockIds.has(p.booking_id))
      .map(p => {
        const b = p.booking_id ? byId.get(p.booking_id) : null;
        return {
          date: (p.paid_at || '').slice(0, 10), recordId: null,
          row: [fmtDate(p.paid_at), (b && b.service) || 'Clean', (b && b.name) || '—', 'Paid', fmtMoney((p.amount_cents || 0) / 100)]
        };
      }),
    ...city.owedRows.map(o => {
      const b = byId.get(o.id);
      return {
        date: o.date, recordId: o.id,
        row: [fmtDate(o.date), (b && b.service) || 'Clean', o.name, 'Unpaid', fmtMoney(o.amount)]
      };
    })
  ].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 8);

  // Clients: the projection's roster (same identity grouping as HQ).
  const clientRows = city.clients.slice(0, 12).map(c => [
    String(c.id).slice(0, 8),
    c.name,
    c.lastVisit ? 'Last visit ' + fmtDate(c.lastVisit) : c.identity,
    c.completed === 0 && c.upcoming > 0 ? 'New' : c.upcoming > 0 || c.recurring ? 'Active' : 'Past',
    (c.bookingHistory.find(b => b.frequency) || {}).frequency || (c.recurring ? 'Recurring' : 'One-time')
  ]);

  // Krista's Week: today + the next six days, cleans and availability blocks.
  const weekRows = [];
  for (const r of [...city.todayRows, ...city.upcoming]) {
    weekRows.push([
      dayName(r.date),
      r.block ? 'Availability block' : r.service,
      (r.time || '—') + (r.block ? '' : ' · ' + r.name),
      r.block ? 'Blocked' : r.completed ? 'Completed' : r.status === 'paused' ? 'Paused' : 'Scheduled',
      r.duration ? r.duration + ' hr' : '—'
    ]);
    if (weekRows.length >= 8) break;
  }

  // Leads: stage-ordered so the Furnace chambers (fixed Intake / Qualify /
  // Quote / Booked slots, fed from leads[0..3]) each show a real lead of
  // that stage — or an honest "no lead at this stage" row.
  const rawLeads = dash.leads.map(l => ({ ...l, stage: leadStageFor(l.status) }));
  const leadItem = city.attention.find(a => a.kind === 'lead');
  const dueLead = leadItem ? rawLeads.find(l => l.id === leadItem.recordId) : null;
  const leadAlertOk = !!(dueLead && dueLead.stage === 'Intake');
  const stageRank = s => LEAD_STAGES.indexOf(s);
  const sortedLeads = [...rawLeads].sort((a, b) =>
    stageRank(a.stage) - stageRank(b.stage) || String(a.created_at).localeCompare(String(b.created_at)));
  const leadRow = l => [
    String(l.id).slice(0, 8), l.name, l.needs || 'Cleaning', l.status,
    l.follow_up_date ? 'Follow up ' + fmtDate(l.follow_up_date) : fmtDate(l.created_at)
  ];
  const reps = LEAD_STAGES.map(stage =>
    stage === 'Intake' && leadAlertOk ? dueLead : sortedLeads.find(l => l.stage === stage && l !== dueLead) || null);
  const repSet = new Set(reps.filter(Boolean));
  const leadRows = [
    ...reps.map((l, i) => (l ? leadRow(l) : ['—', 'No lead at this stage', LEAD_STAGES[i] + ' stage', '', ''])),
    ...sortedLeads.filter(l => !repSet.has(l)).map(leadRow)
  ];

  // Open Items: every attention item, unfiltered (no index links in this
  // list, so nothing here can point at the wrong record).
  const sectionLabel = { payments: 'Money', quotes: 'Leads', leads: 'Leads', bookings: 'Bookings' };
  const openRows = city.attention.map(a => [
    fmtDate(a.date), a.name, a.detail,
    a.kind === 'payment' ? 'High' : a.kind === 'change' ? 'Review' : 'Open',
    sectionLabel[a.section] || 'Bookings'
  ]);

  // Alerts (Needs Your Eyes): the package links each alert to a FIXED record
  // slot (booking -> bookings[3], invoice -> money[4], lead -> leads[0]), so
  // an alert is only emitted when its real record can honestly sit in that
  // slot; everything else still appears under Open Items above.
  const alertBooking = [], alertInvoice = [], alertLead = [];
  const bookItem = city.attention.find(a =>
    (a.kind === 'crew' || a.kind === 'change') && bookingObjs.some(r => r.recordId === a.recordId));
  if (bookItem && bookingObjs.length >= 4) {
    const i = bookingObjs.findIndex(r => r.recordId === bookItem.recordId);
    const [obj] = bookingObjs.splice(i, 1);
    bookingObjs.splice(3, 0, obj);
    alertBooking.push(['booking',
      bookItem.kind === 'crew' ? "Today's clean needs crew" : 'Change request recorded',
      bookItem.name + ' · ' + bookItem.detail, 'bookings', 'High', fmtDate(bookItem.date)]);
  }
  const payItem = city.attention.find(a => a.kind === 'payment');
  if (payItem && moneyObjs.length >= 5) {
    const i = moneyObjs.findIndex(m => m.recordId === payItem.recordId);
    if (i >= 0) {
      const [obj] = moneyObjs.splice(i, 1);
      moneyObjs.splice(4, 0, obj);
      alertInvoice.push(['invoice', 'Invoice awaiting follow-up',
        payItem.name + ' · ' + payItem.detail, 'money', 'High', fmtDate(payItem.date)]);
    }
  }
  if (leadAlertOk) {
    alertLead.push(['lead', 'Lead follow-up due',
      dueLead.name + ' · Lead follow-up due', 'leads', 'New', fmtDate(leadItem.date)]);
  }

  // Live aggregates: every figure the package's own widgets, gauges and
  // charts read. Same projection and same definitions the current JARVIS
  // uses (trend = next-7 booked vs prior-7 booked from stored rows, null
  // when there is no prior week; gauge fills = collected/booked shares),
  // so this UI shows the exact same numbers as Owner HQ.
  const next7Booked = city.nextDays.reduce((n, d) => n + d.amount, 0);
  const next14Booked = city.next14Days.reduce((n, d) => n + d.amount, 0);
  const prev7Booked = city.previousRows
    .filter(r => !r.block && r.date >= addDays(city.today, -7) && r.date < city.today)
    .reduce((n, r) => n + r.amount, 0);
  const trendPct = prev7Booked > 0 ? Math.round((next7Booked - prev7Booked) / prev7Booked * 100) : null;
  const timeline = city.todayRows.filter(r => !r.block)
    .map(r => [r.time || '—', r.name, 'business/bookings']);
  const live = {
    next7Booked, next14Booked, prev7Booked, trendPct,
    chartSeries: city.next14Days.map(d => d.amount),
    chartCounts: city.next14Days.map(d => d.count),
    todayCollected: city.collected, todayBooked: city.scheduled,
    todayCount: city.count, todayCompleted: city.completed, upcomingCount: city.upcomingCount,
    monthCollected: city.month, paymentsCount: city.coverage.payments,
    owed: city.owed, owedCount: city.owedRows.length,
    clientsTotal: city.clients.length,
    clientsActive: city.clients.filter(c => c.upcoming > 0 || c.recurring).length,
    clientsNew: city.clients.filter(c => c.completed === 0 && c.upcoming > 0).length,
    leadsTotal: dash.leads.length,
    leadsNew: rawLeads.filter(l => l.stage === 'Intake').length,
    leadsQuoted: rawLeads.filter(l => l.stage === 'Quote').length,
    openCount: city.attention.length,
    openHigh: city.attention.filter(a => a.kind === 'payment').length,
    weekCount: weekRows.length,
    socialCount: 0,
    todayTimeline: timeline,
    todayWindow: timeline.length ? timeline[0][0] + '–' + timeline[timeline.length - 1][0] : '',
    gauges: {
      today: { text: compactMoney(city.collected), pct: gaugeShare(city.collected, city.scheduled) },
      projected: { text: compactMoney(next7Booked), pct: gaugeShare(next7Booked, city.month) },
      overdue: { text: compactMoney(city.owed), pct: gaugeShare(city.owed, city.month) }
    }
  };

  return {
    alerts: [...alertBooking, ...alertInvoice, ...alertLead],
    live,
    records: {
      bookings: bookingObjs.map(o => o.row),
      clients: clientRows,
      money: moneyObjs.map(o => o.row),
      week: weekRows,
      leads: leadRows,
      open: openRows,
      social: [] // No publishing feed exists on this surface: honest empty state.
      // command / intelligence / life / operations / capital / integrations /
      // setup / muse are omitted: the package renders those record lists only
      // when the key exists, and this backend exposes no such records.
    }
  };
}

// ---------- boot: gate first, then the dashboard, then export ---------------
let dashboard;
try {
  const status = await rpcGet(FN.status);
  if (!status || status.unlocked !== true) await waitForUnlock();
  dashboard = await rpcGet(FN.dashboard);
  if (!dashboard || typeof dashboard.today !== 'string' || !Array.isArray(dashboard.bookings) ||
      !Array.isArray(dashboard.payments) || !Array.isArray(dashboard.quotes) || !Array.isArray(dashboard.leads)) {
    throw new Error('Invalid dashboard response');
  }
} catch {
  await loadErrorOverlay(); // never resolves: the app must not boot on bad data
}
const built = buildData(dashboard, projectCity(dashboard));
export const alerts = built.alerts;
export const records = built.records;
export const live = built.live;

// ---------- orbit 360 bridge wiring (the Muse connector) ------------------
// Blueprint's orbit sectors read three exports from this module:
//   orbitFeeds         — the in-memory feed map (never persisted, never
//                        cached; it dies with the page, like the session)
//   orbitInvoke(cmd)   — the owner-gated invokeJarvisCommand wrapper
//   refreshOrbitData() — refills orbitFeeds IN PLACE, then dispatches
//                        'jarvis:orbit-feeds'
// The boot above has already established the owner session, so nothing here
// runs before authority exists. invokeJarvisCommand re-checks the owner
// session server-side on every call and answers a CommandResult; the frame
// unwrap above applies to it exactly like the other functions. Commands are
// plain JSON-shaped objects, so the request body needs only the small
// encoder below (same node shapes rpcUnlock writes by hand).
// Per the source-closure contract, refreshOrbitFeeds also receives the
// validated getDashboard response: the mapper's projectOrbitDashboard
// supplies the workforce / assignments feeds from that same owner-gated
// read — no second fetch, no inferred values.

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
    credentials: 'same-origin',
    body
  });
  if (!res.ok) throw new Error('Request failed (' + res.status + ')');
  return unwrapFrame(await res.json());
}

export async function orbitInvoke(command) {
  return rpcCommand(command);
}

export const orbitFeeds = {};

// ---------- agent roster truth (companion worker registry) -----------------
// The bridge's core.state reports the 30 registered agent role NAMES; the
// per-agent statuses live in the companion worker's registry (verified live
// at its deploy: 27 active, 3 setup_required). No bridge operation carries
// the statuses, so the wiring annotates the roster feed with the registry's
// verified split — names still come from the live core.state read, only the
// status column is annotated. The headline value is the REGISTERED count
// (the full roster size — rows.length, 30); the active / setup_required
// split lives in the label, so the header reads "30 Registered agents ·
// 27 active · 3 setup required". (v3 briefly set the headline to the
// active count, which double-counted the split and read "27 Registered
// agents"; corrected in v3.1.) The three setup_required agents and
// their honest reasons (the missing providers are the same ones the
// erasure ledger records):
const AGENT_SETUP_REQUIRED = {
  'Compliance Auditor': 'Setup required — verified tax documents / compliance provider not connected',
  'Social Media Manager': 'Setup required — authorized publishing / scheduled-post provider not connected',
  'Customer Support Specialist': 'Setup required — no customer messaging channel connected to the worker'
};
function annotateAgentRoster() {
  const feed = orbitFeeds.agents;
  if (!feed || feed.state !== 'connected' || !Array.isArray(feed.rows)) return;
  let active = 0;
  const rows = feed.rows.map(r => {
    const held = r && typeof r.title === 'string' ? AGENT_SETUP_REQUIRED[r.title] : undefined;
    if (held) return { ...r, status: held };
    active++;
    return { ...r, status: 'Active' };
  });
  const heldCount = rows.length - active;
  orbitFeeds.agents = {
    ...feed,
    rows,
    value: rows.length,
    label: 'Registered agents · ' + active + ' active' + (heldCount ? ' · ' + heldCount + ' setup required' : '')
  };
}

export async function refreshOrbitData() {
  const fresh = await refreshOrbitFeeds(orbitInvoke, { dashboard });
  for (const key of Object.keys(orbitFeeds)) delete orbitFeeds[key];
  Object.assign(orbitFeeds, fresh);
  annotateAgentRoster();
  window.dispatchEvent(new Event('jarvis:orbit-feeds'));
}

// First fill: fire and forget — a feed that cannot answer degrades to the
// mapper's honest unavailable/setup states, never to stale or invented data.
refreshOrbitData().catch(() => {});

// Provider statuses are live facts with short windows — the Muse bridge,
// for one, reports connected only while the Muse side has heartbeated
// within the worker's own 120-second window. A single boot-time read would
// freeze whatever state happened to hold at page load (the v2 regression:
// the bridge read "unavailable" for the whole session after one dark
// instant, where the React app polls muse.status every 15 s). Re-read on a
// 30-second cycle while the page is visible; every cycle re-asks the
// provider and renders its explicit current status — connected when the
// Muse end is live, honestly unavailable when it is dark. Nothing is
// inferred or carried over between cycles.
setInterval(() => {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  refreshOrbitData().catch(() => {});
}, 30000);
