# Clarify — Health Clarification Support
### A web-based clarification support intervention for older Chinese Douyin users

**Unit:** Platform Potentials — MA Internet Equalities, Creative Computing Institute, UAL
**Artefact:** Minimum Viable System (MVS) — high-fidelity prototype + system documentation
**Stance:** public-interest / community-supported · not commercial · no real data collected

---

## 1. The intervention in one paragraph

Older Chinese users carry a disproportionate burden when judging health information on Douyin's
fast, recommendation-driven feed, where claims arrive wrapped in authority cues and commercial
framing. **Clarify** is a lightweight intervention that sits *beside* the Douyin ecosystem. A user
(or a trusted helper) manually submits a Douyin **link or screenshot**; a **trained human reviewer**
returns a **structured clarification card** that explains five cues — *source, commercial, authority
packaging, uncertainty,* and a *safer next step* — **without ever issuing a true/false verdict**. AI
assists only by drafting a neutral summary; a human confirms, rewrites and approves every word.

## 2. What it is — and deliberately is not

| It is | It is not |
|---|---|
| A web-based clarification *support* tool | A new short-video platform |
| A five-cue clarification card (no verdict) | An automatic true/false medical fact-checker |
| Human-reviewed; AI only drafts summaries | An AI judgement engine |
| Manual submission (link **or** screenshot) | A Douyin API integration or scraper |
| Privacy-first, minimised, auto-deleting | A full account / cloud / database product |

## 3. Run it (no build step, no dependencies)

**Option A — open directly:** double-click `index.html`.

**Option B — local hosting (the point of the Week 6 task):**
```bash
cd clarify
python3 -m http.server 8000
```
Open `http://localhost:8000` on this computer **and** on a phone / second computer on the same
Wi-Fi at `http://<this-computer-ip>:8000`. Submitting on the phone and reviewing on the laptop sends
the same request across a real network boundary — which a single local HTML file could not do.

## 4. Pages

| File | Role | Purpose |
|---|---|---|
| `index.html` | all | Landing, the inequality, role chooser, what the card does / does not do |
| `submit.html` | user / helper | Multi-step submission: evidence, category, optional note, granular consent |
| `my-requests.html` | user | Dashboard: stats, status timeline, the rendered card, **export & delete** |
| `reviewer.html` | restricted reviewer | Queue + **search/sort/pagination**, **priority + SLA**, claim/release, redaction + **logged reveal**, AI assist, **tone-lint**, anomaly handling, publish |
| `operations.html` | steward | **Load dashboard:** backlog, capacity, SLA, throughput, median time-to-clarify + **load simulation** |
| `system.html` | steward / marker | **Data-flow diagram, lifecycle, role matrix, live governance console + audit log** |

## 5. How the system demonstrates infrastructure logic

`assets/app.js` is the governed data layer. It is not page glue — it enforces the schema, the request
lifecycle (`submitted → in_review → ready → deleted`), role-based redaction, a 30-day **retention
engine**, user **erasure/export**, **tone-linting** that blocks verdict language, anomaly states, and
an **append-only audit log**. A request submitted by a user appears in a *separate* reviewer
workspace under redaction, and the published card flows *back* to the user's dashboard before
auto-expiring. Three roles, one governed flow — visible end-to-end on `system.html`.

## 6. Responding to tutor feedback (Weeks 6–8)

- **Week 6 — "it's not quite a network; it only runs on your computer."** Answered three ways:
  *conceptually*, the artefact is a three-role system over one governed flow with retention and audit;
  *operationally*, the new **operations dashboard** models the service under **load** — priority/SLA
  triage, reviewer capacity, throughput and time-to-clarification, with a load simulator; *practically*,
  host it with `python3 -m http.server` and drive it from a **second device** over the LAN. See §3,
  `docs/01`, `docs/10`.
- **Week 7 — explain "AI literacy requiring guidance, accessible explanation and reflection," with
  examples.** See `docs/06-ai-use-policy.md` §3 — one concrete example for each.
- **Week 8 — cite sources; answer local-specific challenges, why a governing body restricts data
  flow, and where this prototype sits in the global ecosystem.** See `docs/08-global-positioning.md`.

## 7. Scope discipline

By design this uses **only HTML/CSS/JS + a local store**. No Douyin API, no scraping, no model
training, no automated medical judge, no accounts/cloud. The code exists to make the *system logic*
tangible — not to look "more like a product."

## 8. File map
```
index.html  submit.html  my-requests.html  reviewer.html  operations.html  system.html
assets/  styles.css  app.js  chrome.js
docs/    01-system-architecture        06-ai-use-policy
         02-data-schema-and-flow       07-accessibility-design
         03-governance-rules           08-global-positioning
         04-privacy-and-security-plan  09-mvs-summary-200-words
         05-human-review-workflow      10-operations-and-load
```
