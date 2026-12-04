"""Editable narration, stage budgets, and reviewer-only source map. Times are seconds."""
from typing import NamedTuple


class Beat(NamedTuple):
    part: int               # 1–17 are the retained Live slide parts, NOT new show numbers
    title: str
    budget: int
    say: str
    cue: str
    sources: str


PAPER = "../../thought-leadership/governance-doesnt-copy.md"
SHORT = "../../thought-leadership/governance-doesnt-copy-short.md"
EV = "../../thought-leadership/evidence/"
LINKS = {
    "E7": ("20–21 Nov review, Figure 3 / Table D1", PAPER + "#built-from-the-blueprint-and-what-the-21-november-review-found"),
    "E11": ("Specialist scope, dissent and limits", PAPER + "#five-rules"),
    "E12": ("23 Nov shift, chart source", "../evidence/specialist-plane-smoke-2026-11-23-v3.json"),
    "scale": ("Specialists-only scale assumptions", PAPER + "#3-token-economics-pay-for-the-work-not-for-standing-agents"),
    "dissent": ("Retained dissent receipt", "../evidence/specialist-plane-smoke-2026-11-23-v2-dissent.json"),
    "E13": ("Cost and preparation-time model", PAPER + "#3-token-economics-pay-for-the-work-not-for-standing-agents"),
    "E14": ("Pilot stages and stop/go rule, Table 5", PAPER + "#7-from-the-pilot-to-120-studies-the-copy-test-in-the-exit-criteria"),
    "E15": ("Case measures and baseline, Table 1", PAPER + "#where-the-sponsor-starts-and-where-it-wants-to-be"),
    "E20": ("28 Nov governance harness", EV + "receipt-harness-governance-2026-11-28.txt"),
    "plane": ("28 Nov worker tests", EV + "receipt-worker-plane-pytest-2026-11-28.txt"),
    "E21": ("28 Nov anonymous smoke, Mission Control", EV + "receipt-deployed-host-smoke-2026-11-28.txt"),
    "a365": ("28 Nov anonymous smoke, Agent 365", EV + "receipt-a365-host-smoke-2026-11-28.txt"),
    "E22": ("28 Nov signed-in local decision", EV + "receipt-local-decision-probe-2026-11-28.md"),
    "E25": ("24 Nov five-site deployed workday", "../evidence/catalyst-live-host-a365-managed-identity-2026-11-24.json"),
    "E26": ("Final review: seven open gaps / not-run distinctions", PAPER + "#would-catalyst-pass-today-not-yet"),
    "S4": ("ICH E6(R3), sponsor accountability", "https://www.ema.europa.eu/en/scientific-guidelines/ich-e6-good-clinical-practice"),
    "ACT": ("ACT EU Q3 2026, p. 2", "https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf"),
    "copy": ("Destination test, safety and liveness", SHORT + "#test-the-destination-not-the-source"),
    "limits": ("Residency, validation and evidence limits", PAPER + "#limits"),
    "defence": ("Panel defence, including C3, C5, Q10, Q16 and Q30", "../../thought-leadership/panel-defence.md"),
    "demo": ("Local 15-minute product capture / offline script", "../Catalyst-Capstone-Demo-Backup.md"),
}

SHOW = [
    Beat(1, "Imagine Monday, 06:00.", 75,
         "It is Monday, six in the morning. You reach for the phone, wondering what the weekend left at the Belgian site. Instead of a chain of emails there are four decisions. The site lead can see which document is missing. The clinician has the recruitment briefing. A data manager has the query and its source. The signatory has the amendment checklist. Each can see what needs their judgement, why it is there and when a colleague needs an answer. One reversible remote-review task is already on the internal board. Nothing has been signed or submitted for anyone. That is the morning we are designing for, not a result we have delivered to a sponsor. The question today is whether it earns a carefully bounded test.",
         "Let the phone wake. The film is illustrative CGI; its still frame tells the same story.", "E14 E15"),
    Beat(2, "Today, everything is left to you.", 40,
         "Now take the same phone, the same light and the same four issues. The site lead has a reminder email, not the missing log. The data manager has a chat, not the evidence behind the query. A colleague has to recognise that the enrolment gap in one system and the plan in another refer to the same site. Nothing in that work requires a medical judgement. Finding the right person and preparing the decision still consumes a clinical professional’s morning. That was one site. The brief has nine hundred.",
         "Advance once. The existing Morph changes the phone, not the premise.", "E15"),
    Beat(3, "120 trials. 900 sites.", 45,
         "The fictional sponsor runs 120 trials across 900 sites in five countries. The case says it takes seven months on average to start a site, and that about half the trials miss recruitment targets. Those are this sponsor’s scenario figures, not industry statistics. Every new study introduces different site staff, records and decision owners. What looks like a hand-off problem on Monday becomes an accountability problem at portfolio scale. We do not have a sponsor baseline from any of those sites. Getting one is part of the decision I will ask you to make.",
         "Hold on 120 and 900. Do not equate 900 sites with 900 simultaneous workers.", "E15 E14"),
    Beat(4, "Every month is worth tens of millions.", 50,
         "The brief puts twenty to forty million euros on a month taken out of a Phase III programme. That figure is a reason to investigate the delay, not to book a saving. Opening an individual site earlier only realises programme value if it advances the end of the programme. We have not shown that. Catalyst is a study supervisor that prepares the work around those decisions. Its commercial case starts much smaller: does an associate really get time back when the next person still has to review the draft? If not, it does not matter how cheap the model calls are.",
         "Distinguish a case premise from realised programme value.", "E15 E13 defence"),
    Beat(5, "The most expensive clinical people are chasing paper.", 45,
         "Three symptoms in the case have the same cause. Documents and contracts sit between owners during start-up. A recruitment shortfall comes to attention after time has been lost. Monitoring follows the calendar even where the signal suggests a different priority. A specialist application can record each issue without owning the next hand-off across systems. Catalyst is meant to find the blocker, assemble the source material and put a draft in front of the person who can act. It is not replacing the clinical trial management system, the data manager or the medical monitor.",
         "Ask which hand-off consumes the panel’s time. If discussion runs long, protect slides 14–16.", "E15 E14"),
    Beat(6, "Some clocks cannot be compressed.", 70,
         "Consider the difference between waiting for a document and waiting for the regulator. Initial application validation can take up to ten days; Part I and Part II have assessment clocks, and an information request gives the sponsor twelve days to reply. Do not add those figures as sequential phases. The ACT EU report for July to September 2026 put the actual median from submission to decision at 101 days. That is context, not seven months of site start-up, and neither a model nor a pilot changes those statutory clocks. What we can time is when a missing document is identified, when it is cleared, and when a completed checklist reaches the authorised reviewer. The sponsor must supply comparable dates to separate preparation from regulatory review.",
         "Let the existing gate-and-work Morph land. Cite Q3 2026, not an undated ‘latest’ median.", "ACT E15"),
    Beat(7, "Agents own the follow-through. Humans own the decision.", 50,
         "A sponsor can delegate work, but under good clinical practice it still answers for it. An assistant can answer a question for the person who opened the chat. A worker that follows a process across people cannot borrow that person’s authority. It needs a named route back to the person who may decide. The case’s autonomy levels are ceilings: recommend; prepare or act within scope and escalate; or create a reversible, internal task. None grants a clinical signature, a submission to CTIS or participant contact. Those are boundaries to demonstrate on the sponsor’s own host, not a certification of this demo.",
         "The gate stays shut in the film. Describe a design boundary, not a universal product guarantee.", "E11 E14 S4"),
    Beat(8, "Targets, not results.", 70,
         "Three targets are familiar: forty percent less time to start a site, seventy-five percent of trials meeting recruitment targets, and thirty percent less monitoring cost per patient. The fourth is faster CTIS submission turnaround. Those are four targets, not four results. A ninety-day pilot is shorter than a seven-month start-up. It cannot settle any of them. Record when a blocker was first named and cleared, the timing of shortfall briefings, remote reviews proposed and checklists ready. A proposed review is not an avoided visit. The sponsor supplies comparable activation dates, enrolment at the same cut-off, actual monitoring cost per patient and the date of submission. Count work we missed too, including a site day where Catalyst produced nothing.",
         "The percentages belong to the brief; ask for comparator data rather than promising a return.", "E15 E14 defence"),
    Beat(9, "Five operations, five boundaries.", 70,
         "Take one site. For start-up the system can name a document blocker and draft the chase, but it cannot activate the site. For recruitment it can prepare an aggregate shortfall briefing without accessing health records or contacting a participant. For monitoring it can propose one reversible internal review task; that is not an externally booked visit. On a query it can draft a clarification with its source; only the data manager may change the record. For CTIS it prepares the amendment checklist; the sponsor signatory signs and transmits outside this demonstration. Four workflows leave a named person with a decision. A gate nobody owns or answers must not silently turn into authority.",
         "Point to the CTIS row rather than reading all the level labels.", "E11 E14"),
    Beat(10, "No standing specialists.", 45,
         "Keep accountability with a study supervisor. Use a specialist only when a site has work for it. The model can help orchestrate and explain; rules, not a conversation, select what specialist work to start. A specialist prepares evidence for one task, then ends. That is narrower than a standing team waiting at every site. A quiet site may need none. The engine records no model calls of its own. Do not mistake that for the cost of the shift: the specialists do use models, and the platform behind them is still there.",
         "Use the existing dock Morph. No implementation diagram or private design detail is needed.", "E11 E12 E25"),
    Beat(11, "Agents that exist for one task.", 80,
         "The bars are not an animation of a hypothetical workload. They are the recorded workers for one synthetic Belgian site on 23 November. Five workers came up and finished. This run used 23,754 tokens in ten model calls. Across six pressure-site runs the elapsed time ranged from 48 to 107 seconds; six runs on one tenant are not a service-level guarantee. A specialist sometimes disagreed about readiness because the delegation log was still outstanding. That dissent is useful evidence, not permission to sign. On 24 November a deployed host ran a five-site workday: five workers on the pressure site, two where data were missing, none at the three routine sites. That is 36,675 measured tokens in fifteen calls. The specialist work priced at about 2.4 US cents at list rates. There is no bill behind that figure, and no sponsor system was read.",
         "Show the graph as the 23 Nov single run. The separate five-site workday is the later receipt, not the graph.", "E12 dissent E25"),
    Beat(12, "Pay for the thinking. Shrink the waiting.", 85,
         "On this five-site workday the Flux engine made zero model calls. The specialists made fifteen, using 36,675 tokens. Their work priced at 2.4 US cents, not a bill. Across six pressure-site runs a five-specialist shift averaged 1.7 cents. The platform is different: about 244 dollars a month modelled before usage, 59 percent for hosted chat and voice readiness. Across five sites the model values preparation time at about 765 dollars a month: 218 assumed items at 5 dollars 85 and sixty percent confidence. Review time, validation and implementation are excluded. At portfolio size the specialist-only designs model about 16 dollars a day on demand at 900 sites versus 2,850 for five standing specialists per protocol. Neither design has run at that scale. What decides the pilot is time returned to associates after review and rework, not tokens.",
         "If challenged on scale, open the assumptions after the talk. No portfolio run, savings or ROI is claimed.", "E12 E13 E25 scale"),
    Beat(16, "Reuse the platform. Re-test authority.", 35,
         "The platform can move from finance to clinical operations. That is useful: a new process need not start with a blank screen. The supervisor can reuse a shell, but a clinical gate has different people, evidence and consequences. A familiar button proves only that the button arrived. Before you trust a decision in the sponsor’s name, ask who may use it in the new environment and what, exactly, they are deciding.",
         "Keep the original cassette film. The following two slides move one editable decision card; there is no new movie.", "E7 copy"),
    Beat(18, "42 tests passed. Who could approve?", 55,
         "On 20 November the product passed forty-two tests. It was still possible for anyone signed in to the demonstration tenant to approve. The log could say a human decided when the sponsor had never authorised that person. This was an observed defect on synthetic records, not an incident with a clinical sponsor. The next day a review found and fixed nine defects: six were inherited with the blueprint and three arose in the rebuild. The screen could also refuse the right person. A test that refuses everyone is not a safe, useful workflow. Green tests on one build are not a receipt for authority on the next.",
         "Point to the source-side decision card. Advance once; the same native shapes travel to the destination.", "E7 copy"),
    Beat(19, "Prove the decision on the pilot host.", 70,
         "A control survives a copy only if its absence fails a test. The pilot-host card is a requirement, not a result. An independent reviewer must see the wrong person refused without changing the record, then the named owner decide once on the current draft. Log who tried, what changed and the audit event. Repeat on each new build or host, with scope and owner checks for new studies and sites. On 28 November eight anonymous checks passed on each of two deployed hosts; seven signed-in steps passed locally only. No signed-in decision on a deployed host, single use across two instances or real click end to end is established. The final review found seven open gaps, including who can decide, what was shown and unapproved communications. Green counts alone cannot authorise the first sponsor read.",
         "The amber card is a required test on the pilot host, not a result there. If motion is off, the two static frames still show both tests.", "E20 plane E21 a365 E22 E26"),
    Beat(20, "Approve shadow work, not live decisions.", 95,
         "My ask of the Chief Medical Officer is one conditional decision: a ninety-day read-only shadow pilot in Belgium, two studies, five sites. It is not permission to read sponsor records today. First fix all seven gaps and retest. Have someone outside the deploying team run the copy test both ways on the pilot host with synthetic gates. An unrun check needs a named owner and expiry, and only a path proved disabled can qualify; a known gap cannot be excepted. Store and process sponsor data only in the EU, test separation of blinded data, and have Quality and Privacy approve what may be read. The current deployment does not meet that residency condition. Before day one, name gate owners, agree a baseline and set thresholds for net preparation time per item and drafts accepted without rework. Study teams record their findings first; reviewers check drafts and silent site days blind. Stop for scope leakage or false authority. At day ninety the Head of Clinical Development recommends, and the CMO approves, supervised gates only if both thresholds, independent clinical-quality sign-off and named-owner tests hold. Otherwise stay in shadow or stop.",
         "Make the decision here, before the demonstration. Do not promise patient data, a qualified signature, GxP validation or automatic progression.", "E14 E22 E26 limits defence"),
    Beat(13, "Mission Control: from receipt to gate.", 30,
         "Now look at the synthetic case, not a live sponsor workflow. Start from the saved site receipt, find the pending gate, then compare the evidence, the named person and the clock. Leave the gate pending. If the application, sign-in or audio is unavailable, the local capture deck shows the same path. Neither route is a signed-in decision test for the sponsor.",
         "Start the separate 15:00 product slot. Offline: Demo Backup 2, 4–5, 7–8, 11–14, 18, 23. Keep 9 and 16 as historical previews only. No live workday, model-triggered message, call or decision. Return directly to slide 20; 18–19 are optional questions.", "demo E21 E26"),
    Beat(14, "Every shift leaves an ordered trace.", 40,
         "A reviewer can follow the synthetic site from signal to evidence, then to the pending gate and its recorded state. In the local decision probe, eight decision calls left eight audit events. That is useful evidence about that local path. It does not show a complete chain across all deployed channels or establish compliance. The pilot needs a receipt for the actual host, actor, expected and actual business state and audit identifier.",
         "Optional after the demo. Use only if asked about auditability; otherwise go straight to 20.", "E22 E14 E26"),
    Beat(15, "A new channel needs its own proof.", 35,
         "A Teams card, a voice response and an avatar can all present information. None of those interfaces is itself proof of who acted, or what draft they saw. A final review found that a model-started workday could try to email a summary or ring an approver. That is one reason the path stays off the stage. A screenshot is not an authenticated click or a verified delivery receipt.",
         "Optional after the demo. Never present a call connection, transcript or preview as an end-to-end approval.", "E21 a365 E26"),
    Beat(17, "The follow-through, without the decision.", 35,
         "Return to Monday morning. We want four well-prepared decisions for four accountable people, not four decisions software made for them. The ask is ninety days of read-only shadow work on two studies at five Belgian sites. Would you name the gate owners and baseline leads, and ask Quality and Privacy to return with the entry evidence? Until those conditions are met, keep the work synthetic.",
         "Close after the demo, or jump here from 16 for a business-only session.", "E14 E26"),
]
