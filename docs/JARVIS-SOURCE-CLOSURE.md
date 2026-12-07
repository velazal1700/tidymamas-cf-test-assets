# JARVIS source closure — release gate (latest mini-desktop branch)

## Audit result
59 unique module IDs across the five mini-desktop sectors (directory, featured, KPI and bottom strip). 45 have source-level implementation or a local tool; 14 require a verified additional provider. Source-level support is NOT signed-in live verification. Front and Command fabric also use the preexisting extra bridge and native feeds.

## Muse integration
Keep demo-data.js under Muse's authority. It currently exports only alerts, records and live, so the optional command feed and action wrapper are not wired in this branch. Use the actual owner-gated deployed invokeJarvisCommand server function with the existing decoder and authorization (do not invent RPC IDs, expose secrets or bypass the owner session). Call refreshOrbitFeeds(orbitInvoke,{dashboard}) with the validated, already authenticated getDashboard response. Export in-memory orbitFeeds, orbitInvoke and refreshOrbitData; refresh atomically, clear on owner lock/reauthentication, dispatch jarvis:orbit-feeds. projectOrbitDashboard can also supply workforce/assignments independently from the same verified dashboard. Never store private data in service worker or local storage.

The source adapter now includes command state and operations configuration, real stored team-member and assignment projections, real schedule/completed-clean readings, and local calculator identification. Actual provider failures remain nonconnected. For AI, only the explicit connected provider status is accepted; Muse must validate the deployed provider's exact status contract. This intentionally fails closed rather than presenting a responding status endpoint as a connected provider.

## Per-module source inventory
| Module | Implementation / dependency |
|---|---|
| command | Authenticated command bridge projection |
| missions | Authenticated command bridge projection |
| tasks | Authenticated command bridge projection |
| factory | Authenticated command bridge projection |
| production | Authenticated command bridge projection |
| resources | Authenticated command bridge projection |
| logistics | Native Owner HQ projection |
| routes | Native Owner HQ projection |
| assignments | Authenticated dashboard projection (Muse must pass dashboard) |
| performance | Native Owner HQ projection |
| playbook | Authenticated command bridge projection |
| operations-settings | Authenticated command bridge projection |
| workforce | Authenticated dashboard projection (Muse must pass dashboard) |
| approvals | Authenticated command bridge projection |
| automations | Authenticated command bridge projection |
| social | Authenticated command bridge projection |
| hiring | BLOCKED — Actual recruitment/applicant records |
| policy | Authenticated command bridge projection |
| escalations | Native Owner HQ projection |
| collaboration | Authenticated command bridge projection |
| reviews | BLOCKED — Actual employee performance review records |
| availability | Native Owner HQ projection |
| publishing | BLOCKED — Authorized publishing/scheduled-post feed; analytics is not scheduling |
| agents | Authenticated command bridge projection |
| businesses | Native Owner HQ projection |
| revenue | Native Owner HQ projection |
| capital-flow | Native Owner HQ projection |
| payroll | BLOCKED — Authorized payroll/paycheck read source; no estimates or payment changes |
| expansion | Authenticated command bridge projection |
| margin | BLOCKED — Verified business revenue AND cost/expense basis |
| forecast | Native Owner HQ projection |
| accounts | Native Owner HQ projection |
| subscriptions | BLOCKED — Actual recurring subscription records |
| payouts | BLOCKED — Read-only verified payout records |
| growth | Native Owner HQ projection |
| tax | BLOCKED — Verified tax documents/filing obligations |
| finance | Existing personal-finance bridge alias |
| family | Authenticated command bridge projection |
| vehicles | Authenticated command bridge projection |
| pets | Authenticated command bridge projection |
| work | Authenticated command bridge projection |
| calculator | Local tool · no external connector |
| home-tasks | Authenticated command bridge projection |
| maintenance | BLOCKED — Actual maintenance/vehicle service records |
| notes | Authenticated command bridge projection |
| supplies | BLOCKED — Inventory/stock records |
| routines | BLOCKED — Actual household routine schedule |
| agenda | Authenticated command bridge projection |
| utilities | BLOCKED — Utility accounts or real device integrations |
| neural | Authenticated command bridge projection |
| muse | Authenticated command bridge projection |
| simulator | Native Owner HQ projection |
| memory | Authenticated command bridge projection |
| twins | Native Owner HQ projection |
| sentinel | Authenticated command bridge projection |
| evolution | BLOCKED — Actual evolution/improvement execution and evaluation records |
| council | BLOCKED — Actual AI council orchestration/session records |
| connectors | Authenticated command bridge projection |
| radar | Authenticated command bridge projection |

## Mandatory zero-unconnected release gate
- Use a signed-in staging session. Verify each ID against its actual source; check actual current state, genuine zero versus missing value, source and timestamp where available. Record the underlying provider and safe test evidence. Check all front/Command fabric IDs as well.
- Resolve every blocked module by connecting its real provider with owner authorization. Missing permission, missing records caused by unavailable source, stale or failed connection are not green. Local calculator is a local tool, not an external account.
- Validate Muse, neural provider and social platform states individually. A connected status/catalog endpoint does not establish each underlying integration is connected.
- Do not remove modules, hide failed states, substitute unrelated figures or report all connected based on adapter count. Preserve the approved design, owner gate, database schema and payment processing.
- DO NOT PUBLISH as fully connected until every required module/provider has passed actual authenticated runtime verification and Alex approves. No deploy, install, lint, build, or runtime tests executed by Blueprint.
