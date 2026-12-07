# Alex's mini-desktop orbit geometry — Muse handoff

User-directed changes: 7800 world units, six centers 1300 units apart, five 1180px wide mini-desktops, 120 world-unit gaps between mini-desktops, native horizontal/vertical pan, 96px dock clearance and the supplied section order / titles / footer metrics.

The City/Core is centered and its existing width capped at 1300px solely to prevent overlap with neighboring sectors (60–90px gaps at the front); all its contents are unchanged. Track height includes the clearance explicitly because the positioned cards are out of normal flow and global box-sizing is border-box. Safe-area inset is added. Menu and voice routing retain short sector names. The footer uses existing actual readings; no new sample numbers.

Compatibility corrections: the supplied undefined featured "finance" id is replaced by existing capital-flow. Existing owner action modes are preserved; buttons truthfully say create task/mission record or message Muse rather than claiming automatic execution or event creation. NEXUS moves to 6500/7800 = 300°, as explicitly requested (the "reverse side" label is retained as its design name, not a physical 180° bearing). Service-worker static cache version is bumped so the changed source can be picked up. No new backend capabilities, changes to owner data, payment processing or authentication.

Source verification only. Muse must run signed-in staging QA at actual phone and desktop widths, including swipe over controls, two-finger map-edge pinch, wrap in both directions, slot separation, vertical scroll, safe-area and dock clearance, each footer detail, rotated menu, and real feeds. Do not publish an unverified build. No installation/build/lint/CI or production deployment performed by Blueprint.
