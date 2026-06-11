# 07 · Accessibility Design

*Designed first for older users; usable by their trusted helpers too.*

## 1. Why accessibility is core, not cosmetic
The inequality Clarify addresses is partly an *accessibility* gap: older users face higher cognitive
and interface burden when judging health information. Accessibility is therefore a primary design
driver, not a finishing touch.

## 2. What the prototype does

| Need | Implementation |
|---|---|
| Readable text | large default size; one-tap **Standard / Large / Largest** controls, remembered |
| Low vision | **high-contrast** toggle, remembered |
| Clear focus | visible keyboard focus ring on every control |
| Plain language | short sentences, no jargon; English copy, ready for Chinese localisation |
| Low burden | one piece of evidence; everything else optional; never asks users to "research" |
| Predictable layout | calm, consistent navigation — the opposite of a fast feed |
| Reduced motion | `prefers-reduced-motion` respected; reveal animations disabled when asked |
| Helper support | a trusted helper can submit and view on an older user's behalf |

## 3. Tone and dignity
- No ageist or shaming language anywhere in the interface or cards.
- Errors are written as direction, not blame ("Paste a Douyin link, or switch to a screenshot," not
  "invalid input").
- The card never implies the user was foolish for being unsure — being unsure is treated as
  reasonable, which is the whole premise.

## 4. Calm by design
Where Douyin optimises for stimulation and speed, Clarify optimises for **clarity and slowness:**
generous whitespace, a muted civic palette, serif headings for steadiness, and no autoplay, badges,
streaks or engagement mechanics. The aesthetic itself is part of the intervention.

## 5. Localisation note
Copy is written in plain English for assessment. For deployment, every user-facing string would be
localised to simplified Chinese with the same reading level; the layout already tolerates longer
strings and larger type without breaking.
