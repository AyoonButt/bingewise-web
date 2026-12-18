# BingeWise Onboarding v2 — Mood Pickers on Welcome

Status: draft plan for review. No code changed while producing this plan.
Builds on `docs/onboarding-and-session-plan.md` (8-step wizard, approved) and
`docs/social-signin-and-onboarding-gate.md` (account gate, implemented).

## 1. Goal

Make the welcome screen a working part of onboarding instead of a feature
pitch, and give users a visible reason to keep going:

1. Replace the benefits list with a fun, universal picker (**mood tiles**).
2. Turn picks into immediate, honest feedback (tiles + backdrop highlight)
   and a real preference write, not a promise.
3. Keep the vibe-check engine the source of truth for adaptive taste.
4. Keep the journey short, skippable, and measurable.

The account gate is unchanged: guests can browse, saving prompts signup
(`NEXT_PUBLIC_ONBOARDING_ACCOUNT_GATE`, `src/lib/session.ts:66`).

## 2. Non-goals

- No image-loading work: `WelcomeBackdrop` stays as-is (`src/components/onboarding/WelcomeBackdrop.tsx`).
- No new backend endpoints or preference fields.
- No engine constant changes (`src/lib/vibe-deck-engine.ts`).
- No problem→solution copy ("Tired of scrolling?"), no "How it works" slides.
- No change to the required/soft gate behavior.
- No picker on later steps; this is a welcome-screen change.
- No starter preview on the welcome screen in v1. The final Recommended For
  You preview is the only preview.

## 3. Locked decisions

| # | Decision | Rationale |
|---|---|---|
| D1 | Mood tiles, not poster picking, for v1 | Universal: localizable text + emoji, kid-safe, no TMDB dependency, no maturity issue. The backdrop is the only poster layer on welcome. |
| D2 | Six tiles, up to three selections | One screen, one idea per tile; three picks is enough signal without a grid of decisions. |
| D3 | Mood picks write to the existing `preferredGenres` channel | Explicit genre intent already flows through `buildVibePreferences()` and the final payload. No new schema. Discarding intent from users who skip would be worse. |
| D4 | Mood picks do **not** hard-seed the engine or write `vibe*` fields | The engine owns adaptive signals. Mood picks are the prior; the deck updates the posterior. |
| D5 | No starter strip on welcome in v1 | The highlight already communicates the pick. A strip adds a fetch, a rating cap, failure states, and another poster layer. Evidence belongs on the final preview. |
| D6 | Welcome stays picker-first; content rating stays after it | The final preview and slate always apply the real rating; nothing on welcome depends on it. |
| D7 | Keep `WelcomeBackdrop` | It is the screen's cinematic identity. |
| D8 | One primary CTA, no benefits card, no setup-details expander | Five-second test: what I get, what I do, how long. |
| D9 | Backdrop highlights posters matching selected moods | Reinforces the pick with no extra UI. Decorative only; no new images or network requests. |

## 4. Flow

Canonical wizard order is unchanged (`src/lib/onboarding-progress.ts`):

```
Welcome (mood tiles + backdrop highlight)
  → Region & Language
  → Content Rating
  → Streaming Services
  → Vibe Check
  → Taste Calibration
  → Recommended For You (final preview + save/signup)
  → Stay Connected (last, after value)
```

What changes is the content of Welcome, not the step list. The welcome step is
marked complete when the user continues (as today), so the progress bar starts
with endowed progress on step 2.

## 5. Welcome screen specification

Route: `/onboarding` (`src/app/onboarding/page.tsx`).

### 5.1 Layout (web)

```
┌────────────────────────────────────────────────┐
│                                         Sign in│  ← keep for guests
│                                                │
│   Find something great to watch,               │
│   tuned to your taste.                         │
│                                                │
│   What sounds good tonight?                    │
│   ┌───────────┐ ┌───────────┐ ┌───────────┐    │
│   │ 😄        │ │ 😱        │ │ 🕯️        │    │
│   │ Make me   │ │ Edge of   │ │ Something │    │
│   │ laugh     │ │ my seat   │ │ cozy      │    │
│   └───────────┘ └───────────┘ └───────────┘    │
│   ┌───────────┐ ┌───────────┐ ┌───────────┐    │
│   │ 🤯        │ │ 🍿        │ │ 🌸        │    │
│   │ Mind-     │ │ Family    │ │ Anime &   │    │
│   │ bending   │ │ night     │ │ Asian drama│   │
│   └───────────┘ └───────────┘ └───────────┘    │
│                                                │
│   [        Continue (2 selected) →        ]    │
│   Skip for now · 2 minutes · no account needed  │
└────────────────────────────────────────────────┘
```

Mobile: 2-column grid, sticky CTA at the bottom, backdrop dimmed under the
content column.

### 5.2 Copy

- H1: `Find something great to watch, tuned to your taste.`
- Picker label: `What sounds good tonight?`
- CTA states: `Continue` (0 selected) / `Continue (N selected)` (1–3).
  Zero selections is allowed; Continue behaves like today's Get Started.
- Secondary: `Skip for now` (guest → soft-gate behavior unchanged).
- Meta line: `About 2 minutes · skip anytime`.
- Trust line: `No account needed`.

### 5.3 Tile catalog

Mood → genre IDs from `GENRES` (`src/stores/onboarding-store.ts:16`). Virtual
genre IDs (9001+) are already accepted by the preference payload.

| Mood id | Label | Emoji | Genre IDs |
|---|---|---|---|
| `laugh` | Make me laugh | 😄 | 35 Comedy |
| `thrill` | Edge of my seat | 😱 | 53 Thriller, 9648 Mystery |
| `cozy` | Something cozy | 🕯️ | 10749 Romance, 18 Drama |
| `mind` | Mind-bending | 🤯 | 878 Science Fiction, 9648 Mystery |
| `family` | Family night | 🍿 | 10751 Family, 16 Animation |
| `asia` | Anime & Asian drama | 🌸 | 9001 Anime, 9002 K-Drama, 9003 C-Drama, 9004 J-Drama |

Deduplicate genre IDs across selected moods when writing `preferredGenres`.

### 5.4 Tile visual spec

- Rounded card (~4:3) with a per-mood gradient background, one large emoji or
  line icon, and the label bottom-left. No poster imagery inside tiles: the
  backdrop owns the posters.
- Unselected: slightly desaturated. Selected: full saturation, ring, check
  badge, 1.02 scale lift.
- Spring scale on tap; staggered entrance ~60 ms; haptics on mobile.
- `aria-pressed`, visible focus ring, text label always present (emoji is
  decorative), `prefers-reduced-motion` respected.

### 5.5 Feedback model

The pick is confirmed by two cheap layers, neither of which needs a network
call:

1. Tile selection state (saturation, ring, check) and the CTA count.
2. The backdrop highlight (§5.8).

No summary sentence: it would either repeat the tile labels or require a
maintained, translated mapping for every mood combination. No intermediate
preview either: the first real title evidence is the final Recommended For You
screen, which already exists.

### 5.6 Mood → store action

On Continue (not on every tap, so deferred users keep their old state):

```ts
const moodGenreIds = selectedMoods.flatMap(m => MOOD_GENRES[m]);
const next = uniqueNumbers([...state.preferredGenres, ...moodGenreIds]);
state.setPreferredGenres(next);
state.markStepCompleted("welcome");
router.push("/onboarding/region-language");
```

Do not call `recordVibeDecision` from Welcome: it advances
`vibeDeckProgress.cursor` and is overwritten by the vibe-check load path.

### 5.7 Resume state

Keep the existing Resume / Start Fresh block (`page.tsx:202-228`) and its
progress bar. The mood grid replaces the benefits card in both fresh and
resume states. Mood ids are not persisted in v1, so a resumed welcome shows no
preselected moods (the genres are already saved in `preferredGenres`).

### 5.8 Backdrop highlight

Selecting a mood lights the polaroids in `WelcomeBackdrop` that match it.

- **Metadata:** the 36 curated poster URLs carry no genre data, so v1 changes
  the list to `{ url, moods: MoodId[] }` records, tagged by hand and reviewable
  in one file. No network calls. (Later option: source the wall from trending
  results, which already carry `genre_ids`.)
- **Effect:** matching polaroids go to full saturation/opacity and a small
  scale lift; non-matching ones dim and desaturate. The gradient overlay tints
  toward the selected mood colors. Animate only `filter`, `opacity`, and
  `transform`, 200–300 ms.
- **Multi-select:** union of matches; a poster stays lit if it matches any
  selected mood. Zero selections restores today's appearance.
- **Accessibility:** the wall is `aria-hidden`; it is never the only feedback.
  The tile state and CTA count carry the meaning for screen readers.
- **Reduced motion:** highlight switches instantly, no transition.
- **Performance:** same DOM nodes, class toggles only; no new images and no
  layout shift.

## 6. Vibe check interaction

No changes in v1. Mood genres reach the deck through the slate request because
`fetchVibeSlate()` runs after Welcome and reads `preferredGenres` through
`buildVibePreferences()` (`onboarding-preview.ts:84`). The slate prefetch
(`stay-connected`) happens after the picks, so no cache invalidation is needed;
if the picker ever moves later, reset `vibeSlatePromise`.

## 7. Content rating reconciliation

- No change to the rating pipeline: mood genres merge into `genreIds` and the
  backend applies `contentRatingAge` to the slate and final preview.
- Picks are never erased by a later rating choice; incompatible titles simply
  drop out of the post-rating slate.
- If trending is ever used on welcome, filter `adult === true`.

## 8. Trending usage

Not used on welcome in v1. The backdrop stays curated. Later option: source the
wall from `getTrending()` (`src/lib/tmdb.ts:85`) so posters carry `genre_ids`
and the mood tagging becomes automatic.

## 9. Edge cases and failure states

| Case | Behavior |
|---|---|
| No moods selected | CTA `Continue`; no highlight |
| More than 3 moods | Extra tiles disabled with a short hint |
| Kids/restricted rating | Final preview filtered by backend; no welcome dependency |
| Guest skips | Unchanged soft/required gate behavior |
| Resume after picks | Genres already saved; no mood preselection in v1 |
| Reduced motion | No scale/stagger animation; backdrop highlight switches instantly |
| No backdrop poster matches a mood | No highlight; tiles still carry the feedback |
| Backdrop images fail | Picker and CTA unaffected (wall is decorative) |

## 10. Analytics and success metrics

Existing events stay (`bw_onboarding_started`, `_step_viewed`, `_step_completed`,
`_exited`, `bw_setup_completed`). Add:

- `bw_onboarding_mood_toggled` `{ mood_id, selected, count }`
- `bw_onboarding_mood_continued` `{ mood_ids, count }`

Primary metric: activation (reaches `recommended-for-you` and interacts with
≥1 title), validated later against D7 retention.
Guardrails: welcome skip rate, median time-to-preview, vibe deck completion,
D7 return.

## 11. Experiment plan

1. **Baseline**: ship instrumentation only; measure per-step drop-off.
2. **Test 1**: current welcome (control) vs mood-tile welcome. One change: the
   welcome content. Decide on activation + D7, not on tile engagement.
3. **Test 2** (only if Test 1 wins): backdrop highlight on vs off, to check it
   is delight and not noise. Guardrail: time on welcome must not rise.
4. **Test 3** (independent): Stay Connected before vs after the final preview.
5. Stop rules agreed up front: a lift in flow completion without activation or
   D7 lift is a loss; a skip-rate increase above the agreed threshold pauses.

## 12. Implementation phases

### Phase 1 — Web welcome rebuild (flag: `NEXT_PUBLIC_NEW_ONBOARDING`, existing) — done
- New `MoodTiles` component in `src/components/onboarding/`.
- Rewrite `src/app/onboarding/page.tsx`: remove benefits card and details
  expander; add tiles, CTA states; keep resume block.
- `preferredGenres` write on Continue.
- Tag `POSTER_URLS` with mood ids and add the highlight to `WelcomeBackdrop`
  (§5.8).

### Phase 2 — Instrumentation and experiment — events done
- Add the two events; wire the flag/arm; define the dashboard.
- `bw_onboarding_mood_toggled` and `bw_onboarding_mood_continued` are wired.
  Arm assignment still belongs to whatever experimentation tool is chosen;
  no in-repo experimentation framework exists.

### Phase 3 — Mobile parity — blocked here
- Setup welcome equivalent in `mobile/composeApp/src/.../setup/` gets the same
  tiles, mood→genre map, and backdrop highlight rules. Keep the mapping in one
  shared spec to avoid drift.
- The mobile repository is not present on this machine.

### Phase 4 — Optional polish (separate tests)
- Backdrop tint blending per mood (beyond the match highlight): stacked mood
  tints are in place.
- Live preview deltas on essentials steps: still open; needs a real count
  source, not a self-reported one.
- Move Stay Connected after the final preview: done. The order is now
  streaming → vibe check → taste calibration → recommended-for-you →
  stay-connected, and signed-in progress clears on the final step.

## 13. Acceptance criteria

- Welcome renders and is fully usable with the TMDB API down (the wall is
  decorative; tiles and CTA never wait on it).
- Mood selection writes only `preferredGenres`; `vibe*` fields untouched.
- Final payload equals today's for the same user decisions (no new keys).
- No new poster layer on welcome beyond the backdrop.
- Highlight adds no network requests, no layout shift, and is off under
  reduced motion.
- Keyboard, screen reader, focus, and reduced-motion checks pass.
- Resume, Skip, Start Fresh, and guest paths show no regression.
- `npm run lint`, `npm run typecheck`, `npm run build`, and the onboarding
  Playwright spec pass.

## 14. Open questions

1. Baseline activation and per-step drop-off (needed for sample size).
2. Does the backend treat virtual genres in `genreIds` the same as in
   `softAvoidGenreIds`? Verify with one probe before shipping the Asia tile.
3. Mobile timing for Phase 3.
4. Whether a starter preview is worth testing *after* the highlight-only
   version ships and loses.
