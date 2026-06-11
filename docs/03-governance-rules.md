# 03 · Governance Rules

*How decisions get made, who is accountable, and how policy is enforced in the system itself.*

## 1. Model
Clarify is governed as a **public-interest, community-supported service**, not an
advertising/engagement/data-monetisation platform. There is no incentive to maximise time-on-app or
harvest data, which removes the structural pressures that push commercial platforms toward opacity.
(The equitable-compensation reasoning from Week 5 sits behind this choice.)

## 2. Roles & responsibilities

| Role | Can | Cannot |
|---|---|---|
| **Older user** | submit, view/own card, export & delete own data | see others' data, see reviewer notes |
| **Trusted helper** | submit on behalf, view that card | act without the older user's awareness |
| **Restricted reviewer** | read queued evidence, draft & publish cards, flag anomalies | see identity by default; issue true/false verdicts; act outside their queue |
| **Service steward** | set policy, audit the log, run retention | override the no-verdict rule |

## 3. Rules enforced in the system (not just on paper)
A lesson carried from Week 2/3 feedback: a governance claim counts only if it lives in the interface,
the flow and the access control — not solely in a policy PDF.

1. **No verdict field.** The card schema has no true/false slot; the product cannot output one. The
   reviewer composer additionally tone-lints and blocks verdict words at publish time.
2. **Human-in-the-loop.** A card cannot reach `ready` without a human publishing; AI never publishes.
3. **Identity minimisation.** Reviewer view redacts identity; revealing requires explicit consent
   (`followUpOk`) **and** a logged reason.
4. **Retention by default.** Records expire and are purged automatically.
5. **Erasure & access.** Owners can delete or export at any time.

## 4. Moderation stance
The reviewer's job is **clarification, not removal.** Clarify takes nothing down on Douyin (it has no
power to) and keeps no public blacklist. Effort goes into the *quality and tone* of cards: accurate
cues, respectful language, no ageist shaming, no overstated authority. The over-removal and
loss-of-context risks raised in Week 4 are avoided because the system never removes — it explains.

## 5. Accountability
Identity reveals, anomalies and every transition are logged with a timestamp. Reviewers are trained
volunteers, shown on cards by a pseudonymous reviewer ID plus a role descriptor. Stewards sample
published cards for tone and accuracy. The no-verdict rule is a hard constraint stewards cannot waive.
