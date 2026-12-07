# JARVIS 360 — Muse integration and release gate (2026-12-07)

## Authority and location
Owner-approved assets design is the actual static /jarvis/ bundle in this repository, base d6a74be29dd97990f7b1e4bdc3ecafb9fde9471d. The earlier React NEXUS branch is not the live site and must not be substituted for this bundle. This branch adds actual static implementation, not a separate mock page. The front design, ten layouts, Cleveland artwork and all existing controls are preserved; new sectors are vector/CSS recreations of the approved images, not pixel-exact screenshots.

## Files
- jarvis/app.js: same cockpit track/scroller and midpoint pinch; five additional sectors, active bearing and rotating menu, direct jumps, native detail dialog, voice routes.
- jarvis/orbit-sectors.js: real dashboard values and safe owner-gated feed projection, all twelve NEXUS modules, four themed sectors, native links and a working local arithmetic calculator.
- jarvis/orbit-sectors.css: responsive scoped panels and animated vector instruments; follows Motion and reduced-motion.
- jarvis/orbit-bridge-feeds.js: read-only mapper for the existing app command contract; no RPC endpoint, credentials or new backend.
- jarvis/index.html: stylesheet registration.
- jarvis/sw.js: same /jarvis/ worker scope, version bump and explicit new static assets.
- jarvis/demo-data.js: untouched, Muse-owned gate/decoder/data layer. All original artwork and scenes untouched.

## Bearing and menu
0° original City/Core; 72° Operations; 126° Human; 180° NEXUS; 234° Capital; 288° Life; 360° returns to front. Unequal arc spacing intentionally leaves room for the existing wide cockpit. The menu orders the active sector first and highlights it as the single scroller moves. Direct menu jump and voice routes work through the same scroller. Resize/orientation should retain heading; verify iPhone portrait/landscape.

## Muse wiring — required before live
In the existing demo-data.js AFTER its successful gate/dashboard boot, import refreshOrbitFeeds from './orbit-bridge-feeds.js'. Export an orbitFeeds object and fill it from await refreshOrbitFeeds(invokeOwnerCommand). The invoke function must call the existing owner-gated invokeJarvisCommand server function using the current deployed RPC discovery/decoder, NOT a direct browser-to-worker call. It returns the existing CommandResult; if framed, the mapper unwraps result and rejects a nonempty error. No browser bridge secrets. No new endpoint or schema needed. Use your existing session lifecycle; clear feeds and close the shell on owner lock or reauthentication; never persist private feeds to localStorage or SW. On refresh, mutate the exported object in place (delete old keys before assignment); dispatch the 'jarvis:orbit-feeds' event only after owner authority and feed validity are checked. A disconnected feed must not keep old data. A successful empty array is distinct from unavailable.

Existing contract in tidy-mamas-booking-bloom/main src/lib/jarvis-command-contract.ts, route src/routes/jarvis.tsx, authenticated functions src/lib/jarvis-command-api.functions.ts. Operations used: core.state, state.read, social.read, entries.list, muse.status, ai.status, core.workflow.list. No writes. Mapper uses roster not active-agent claims; approval status PENDING; enabled automation count not runtime jobs; incident count not system health percent. Personal records come from entry kind family/vehicle/pet/work-log/knowledge; no invented details. Social platform connection count is not publishing queue count. Actual scheduling feed needs Muse source. Muse status uses explicit enabled/connected flags and the workflow library counts saved definitions, not running jobs. Payroll and other unavailable domain metrics require additional verified projection, not inferred. The bridge adapter also projects reported tools, policy version, dependency-handoff support, recorded intel, product entries and personal due-date tasks; these are not proof of autonomous execution.

Feed contract per module id: {state:'connected'|'setup_required'|'unavailable'|'reauthenticate'|'rejected', value?: number|null, unit?: 'count'|'USD'|'percent', label?: string, source?: string, observedAt?: ISO timestamp, rows?: [{title:string,detail?:string,status?:string}]}. Money unit USD is dollars, not cents. Missing/invalid data renders dash; confirmed zero renders zero. IDs are the definitions keys in orbit-sectors.js. Real TidyMamas values from existing live export take priority. A source-less field is never populated with a placeholder. Other domain IDs can be supplied through the same map when an authenticated source exists; do not claim they are wired yet. All modules open a detail view; existing native workspaces have direct links. Write operations (launch missions, approve, execute, run workflow, publish, payroll etc.) remain in existing owner-authorized handlers: do not expose demo mutation buttons as real actions. Muse should add specific authorized action routes if required; no payment or schema changes authorized.

## QA gate
1. Review branch diff and reconcile with any newer asset version, never overwrite Muse's demo-data.js. Inspect static SW cache: only static allowlisted assets; no new data in cache. Retain gate + server response unwrap.
2. Open /jarvis/ signed in on staging; verify original 10 layouts, native widget placement, map edge pinch, voice console, existing City of Work, original data and no fabricated metrics.
3. Swipe one full ring in both directions, test wrap and pinch across map edge, direct jumps and voice NEXUS from both home and TidyMamas; menu tracks active sector and physically rotates order; verify phone orientation and keyboard.
4. Verify all new module details, legitimate zero vs unavailable, calculator divide by zero, rows escaped, current and rejected/re-auth feeds, refresh, owner lock, offline behavior. No cached private connector records or credentials.
5. Compare each section to reference image; new panels are authored HTML/SVG/CSS, not full-screen image buttons. Verify live sources and actions through owner gate; no fake values, no unsupported operations labeled active.
6. Muse owns runtime tests, staging, Cloudflare pointer and publish. No build/install/CI or deployment by Blueprint. DO NOT PUBLISH until Muse's signed-in QA and owner authorization.

## Map addendum
Static 360 candidate: branch jarvis/orbit-360-six-sectors-20261207 in velazal1700/tidymamas-cf-test-assets. NEXUS now exists in the actual static asset branch, not just React rollback. Source commit before handoff fe6a6d99da9a20788317d3253b48062be572efef. App/companion stay untouched; Muse connects the optional feeds via existing owner-gated command function. Asset main and production pointer remain unchanged.

Desktop background mouse drag and keyboard tab order are synchronized with the rotating section menu; mobile retains the original touch controller. Source-only review: browser runtime, actual device orientation and owner-authenticated RPC not executed here.

## 360 upgrade matrix — additions after the six-sector build
The command fabric is shared across every sector; the following five mechanisms in each category are implemented once and configured per sector, not 120 unrelated backend services.
| Category | Five implemented mechanisms |
|---|---|
| Functionality | Actual sector-specific source readings; module detail drilldowns; five directed cross-sector links; owner-gated task/mission/Muse/approval forms; per-module source diagnostics |
| User friendliness | Search; filter connected/missing/pinned/hidden; directory/name/pinned ordering; persistent favorites; compact layout |
| Features | Session handoff with acknowledgment; durable owner-task handoff; shared inbox; session activity and feed revision; Muse receipt lookup / owner record result |
| Effects | Per-sector accent; hologram sweep; observed-source coverage light; menu arrival transition; focus/hover glow |
Additional: individual widget visibility/restore, size S/M/L, motion switch and reorder; full details via native dialog. Original drag/placement remains. Widget preferences are IDs only and never contain private records.
| Sector | Five contextual readings / drilldowns |
|---|---|
| City / Core | Completed cleans, upcoming cleans, active clients, quoted leads, booked revenue today |
| Operations | Completed cleans, upcoming cleans, high-priority tasks, tool roster, recorded core activity |
| Human | Crew availability, owner attention, high-priority tasks, agent policy, dependency-handoff support |
| NEXUS | Recorded core activity, agent tool roster, policy version, handoff support, high-priority tasks |
| Capital | Booked today, 14-day booked outlook, outstanding completed clean count, recorded bridge balance, upcoming bills |
| Life | Personal agenda tasks, home/personal tasks, work logs, pet habitat readings, upcoming bills |

## Shared system communication and actual writes
All six sections use one in-page event bus, current heading, source projection, and explicit directed links. Session handoffs are ephemeral; durable handoffs use existing tasks.create with category orbit:<destination> and authorized personal/TidyMamas scope, then appear in the destination inbox through state.read. Completion uses tasks.update only on an actual returned destination record. Pending approvals can be decided with core.approval.decide only on a returned pending record; requires an explicit selection and confirmation. No automatic mission execution or approval, no private records in preferences, no payment/schema changes. Existing mock dispatch/review/payment status mutations are replaced with HQ routes; Signal Lab now samples real observed browser/owner records and not fabricated telemetry.

Muse must export **orbitInvoke(command)** (the authorized invokeJarvisCommand wrapper) and **refreshOrbitData()** in the existing demo-data.js. The latter refreshes in-memory orbitFeeds and dispatches jarvis:orbit-feeds only after authority verification. Preserve the frame unwrapping/Seroval decoder, session lock and fail-closed behavior. Do not invoke any action until owner authority is established. On lock, dispose shell and private memory. Do not automatically retry writes; unknown outcomes must be reconciled. Test actual command responses, persisted handoff and approval decisions in isolated staging with safe test records. No provider-side agent collaboration, autonomous scheduling or council orchestration is claimed; those require verified companion runtime support.
