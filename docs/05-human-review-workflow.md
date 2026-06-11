# 05 · Human Review Workflow & Clarification Card

*How a request becomes a card, and what the card must contain.*

## 1. Reviewer workflow
```
claim → read evidence → (optional) read AI draft → write 5 cues (tone-linted) → handle anomalies → publish
```
1. **Claim** a request (status → `in_review`). Identity stays redacted.
2. **Read the evidence** (link or screenshot) and the optional user note.
3. **AI draft (optional aid):** a neutral restatement appears, clearly marked *"AI draft · unverified
   · not a verdict."* The reviewer may ignore it.
4. **Write the five cues** in the reviewer's own words. A live tone-lint flags and blocks verdict
   language (true/false/fake/debunked…).
5. **Anomalies:** if the link is broken, the screenshot is partial, or the case needs a clinician,
   flag it — the card carries a clear instruction to the user.
6. **Publish:** card attaches (status → `ready`) and returns to the user. A card cannot publish with
   any cue blank or any verdict word present.

## 2. The clarification card — required structure
Five cues, **no verdict**:

| Cue | Question it answers | Reviewer guidance |
|---|---|---|
| **Source cues** | Who posted this? Any real credential? Verifiable? | state what *can* and *cannot* be verified; missing credentials ≠ proof of falsehood |
| **Commercial cues** | Is something being sold or promoted? | flag purchase prompts, product links, affiliate framing |
| **Authority packaging** | Is it *dressed up* as official? | name the techniques (white coats, "expert" captions, institutional backdrops) |
| **Uncertainty** | What is unknown or lacks reliable evidence? | be honest about limits; note real safety risk (e.g. stopping medication) |
| **Safer next step** | What can the user do now, low-effort and low-risk? | concrete, doable, e.g. "show it to your community doctor; bring a family member" |

### Hard rules for every card
- A banner states plainly: **"This card does not decide true or false."**
- Language suits an older reader: short sentences, no jargon, respectful, never shaming.
- The card shows it was **human-reviewed** and whether **AI assisted** the summary.

## 3. Anomalous-case handling (prototype iteration)

| Case | Reviewer response (implemented) |
|---|---|
| Link broken / expired | flag `broken_link`; card asks for a fresh screenshot; reviewer does not guess |
| Screenshot incomplete | flag `partial_evidence`; clarify only what is visible |
| Description too short / empty | proceed from evidence; never invent context |
| Needs a real clinician | flag `needs_clinician`; "safer next step" points to a professional; never diagnoses |
| Trusted-helper submission | card written to be readable by both helper and older user |
