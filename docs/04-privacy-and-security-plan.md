# 04 · Privacy & Security Plan

*Privacy-by-design for a vulnerable user group.*

## 1. Privacy-by-design choices

| Principle | How Clarify applies it |
|---|---|
| Data minimisation | one piece of evidence; note optional; no accounts; no analytics |
| Purpose limitation | data used only to produce and return one clarification card |
| Storage limitation | 30-day default retention, automatic purge, visible countdown |
| Default privacy | contact identity hidden from reviewers unless follow-up is consented and logged |
| Transparency | the user is told, in plain language, what is kept and for how long |
| User control | one-tap deletion and JSON export at any time |

## 2. Why no full-video upload by default
A full upload would mean storing more sensitive data, risk capturing bystanders or private context,
and raise the operational/accessibility burden on older users. A link or a single screenshot is
sufficient evidence and far lower risk. Full upload, if ever offered, would be an explicit,
exceptional, consented path — never the default.

## 3. Threat model (carried from Weeks 4–5, STRIDE-aligned)

| Threat | Example | Mitigation |
|---|---|---|
| **Spoofing** | someone impersonates a reviewer | reviewer login only; pseudonymous IDs; small trained pool |
| **Tampering** | request evidence altered | writes only through the governed module; server-side integrity checks in deployment |
| **Repudiation** | "I never accessed that identity" | identity reveals logged with reason + timestamp |
| **Information disclosure** | reviewer over-sees identity | role-based redaction by default |
| **Denial of service** | queue flooded | rate limiting + abuse controls in deployment |
| **Elevation of privilege** | user reaches reviewer data | server-enforced role scoping in deployment |

### Social / design risks (beyond technical security)
- **False authority:** the card could itself look more official than it is → the no-verdict banner,
  "human-reviewed" labelling and plain language counter this.
- **Cognitive offloading onto vulnerable users:** the point is to *reduce* burden; cards end with a
  concrete, low-effort next step, not a research task.
- **Ageist framing:** tone rules forbid shaming language (see `docs/03`, `docs/07`).

## 4. Removed assumption (Week 5 correction)
An earlier threat model mentioned a **Douyin API key**. Because that element never appeared in the
data-flow or system model, and real API integration is out of the unit's scope, it was **removed.**
Clarify relies only on user-submitted evidence and reviewer reference notes — no direct Douyin
connection.

## 5. What we never do
No selling or sharing of data; no advertising; no tracking; no profiling; no automated medical
decisions; no scraping of Douyin.
