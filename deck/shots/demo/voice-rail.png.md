# voice-rail.png

![Voice, the tool-call rail: each tool call the avatar made in the conversation, newest first, with its connector (the study domain pack or Flux), whether it was simulated or in-process, how long it took, its call id and an Audited badge, and the key that says dashed means simulated and solid means in-process or live.](voice-rail.png)

- **Shows:** The rail: each call, its connector, its call id, Audited.
- **Route:** `#/catalyst/voice`
- **Highlight boxes (fractions of the picture):** key (0.0526, 0.2136, 0.8618 x 0.0777); rows (0.051, 0.4598, 0.8586 x 0.5)
- **Capture:** 608x700, headless Chrome, development server of the Catalyst build 8f252e8, 2026-11-24T14:59:22Z. Seeded with one deterministic Flux shift for BE-01, then live shifts with real specialist workers (synthetic data in real Azure services); nothing was decided.
- **Alt text:** Voice, the tool-call rail: each tool call the avatar made in the conversation, newest first, with its connector (the study domain pack or Flux), whether it was simulated or in-process, how long it took, its call id and an Audited badge, and the key that says dashed means simulated and solid means in-process or live.
- **Text visible in the picture:** Tool calls Every tool Catalyst calls while you talk appears here, newest first. Spoken calls come through the same event stream and audit ledger the Mind panel reads. From voice All sources Dashed = simulated from the synthetic domain pack. Solid = in-process or live. Where each connector's data comes from getSiteShiftReceipt In-process Flux: shift receipt · 4.0 ms 42 seconds ago call_0ZRb0EKxIxcAYabZRLaOnpdH Audited getSiteStatus In-process Study domain pack · 5.0 ms 2 minutes ago call_BPGjOA8kZSo54Wy7NQi6ElCN Audited runSiteShift In-process Flux: site shift · 6.0 ms 2 minutes ago call_PaGG0zZPPJ4NP3JgKlLYrenX Audited listHitlApprovalRequests In-process HITL approvals · 3.0 ms 2 minutes ago call_UZJqDqoONXKKeyQeLvVJMjdq Audited

Synthetic demonstration data. People and portraits are fictional and illustrative.
