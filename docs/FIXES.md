# Fixes

## 8. Additions · 29 Nov 2026

### 8.1 Priority and order

| ID | P | Title | Batch |
|---|---|---|---|
| FIX-11 | P1 | Long messages: active sentence + text | B |
| FIX-12 | P1 | Problem statement on the home screen | C |
| FIX-13 | P0 | Case study page built from reviewed content | C |

FIX-11 folds long Hindi drafts so only the active segment shows word pairs. Other segments render as text and keep dotted underlines. Variant A shows a "words to check" chip. Short drafts of 14 words or fewer stay fully expanded.

FIX-12 adds a desktop problem panel above 960px and a thread note at 960px or below. The case-study side link is gone until `CASE_STUDY_READY` is true.

FIX-13 builds `/case-study` from `app/case-study/content.ts`. Unfilled slots stay `TODO [HUMAN]`. `CASE_STUDY_READY` is false, so the page is `noindex` and not linked. The test refuses publication while those markers remain.

The reading picker is an anchored callout on every width. One-reading words show a summary line. Example chips show only while the composer is empty.

### 8.2 Still human

- Fill every `[HUMAN]` slot in `docs/CASE_STUDY.md` after the reality check and the test, then transcribe it into `content.ts`.
- Record `public/case-study/flip.mp4` and `variant-a.png`, `variant-b.png`, `variant-c.png`.
- Review the home-screen problem copy in `lib/copy.ts`.
- Flip `CASE_STUDY_READY` only after that review.

### 8.3 Spec amendments

| Spec | Change |
|---|---|
| Layout | Long drafts show pairs for the active segment only. Variant A adds a words-to-check chip. |
| Word states | Folded text is a settled word inline. Tapping it unfolds its segment. |
| Desktop | The left panel carries the problem statement. |
| Phone | A system note sits at the top of the thread. |
| Picker | Anchored callout on all widths. One-reading words are a summary, not a choice. |
| Chips | Example chips show only while the composer is empty. |
