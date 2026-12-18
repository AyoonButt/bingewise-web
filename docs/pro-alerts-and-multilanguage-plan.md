# Pro Plan: Alert Controls + Multi-Language Feed

**Status:** proposed, not implemented · **Date:** December 18, 2026

**Inputs:** `docs/premium-tier-plan.md`, `docs/competitor-analysis.md`,
`AdvancedRecommedationApp/COMPETITOR_PAIN_POINTS_PLAN.md`, and a read of the current
notification and recommendation code.

**Evidence labels:** **VERIFIED** = seen in the code today · **ESTIMATE** = engineering
estimate, not measured · **DECISION** = needs your call.

## Status (Dec 18, 2026)

Shipped in code (compile/typecheck verified; not runtime-verified without a database):

- **Multi-language:** `user_content_languages` storage, `ContentLanguageService` (Pro gate,
  max 3), `GET/PUT /api/content-languages`, `PostStream` hard filter over the language set,
  web picker in Settings, mobile API/repository.
- **Alerts:** `alertLeadDays`, `streamingAlertProviderIds`, `digestMode`,
  `digestHour` + `digestTimezone` preferences; provider-specific streaming filter; TV
  premiere lead band; per-user movie "releasing soon" window; daily digest queue + hourly
  timezone-aware digest job; web controls for lead time and digest; mobile preference
  model.

Still open:

- Provider multi-select UI.
- Mobile pickers for feed languages and alert controls.
- Vector language subspace: ranking still leans toward the UI language under
  `ANY`/`PREFER_SELECTED`.
- Applying the SQL migrations and testing against a real database.

---

## Part A - Alert controls: what can actually be achieved

### A0. The pipeline as it exists (VERIFIED)

| Piece | Reality |
|---|---|
| Preferences | `NotificationPreferencesService` stores 9 booleans per user (`master`, `replies`, `releases`, `sequels`, `follow_requests`, `messages`, `general`, `subscriptions`, `streaming`). |
| Central send | `SubscriptionNotificationHelper.sendNotification` is used by Show (`dispatch`), Movie Collection, TV Franchise and Streaming. |
| Bypasses | `ScheduledNotificationProcessor` (every 15 min) and direct social notifications in `NotificationsController`. |
| Streaming | `StreamingAvailabilityService` = user's providers ∩ region flatrate providers, deduped per user/media. |
| TV lead time | `ShowSubscriptionService` hardcodes a 5-8 day premiere band, deduped by `targetDate`. |
| Movie lead time | `MovieCollectionService` has fixed windows: release day and exactly +7 days. |

This matters because most alerts already flow through one helper: digest is an
architectural change, not a rewrite of every sender.

### A1. Verdict per control

| Control | What it would really do | Verdict | Effort (ESTIMATE) | Risk |
|---|---|---|---|---|
| **Provider-specific** | Only alert when a saved title lands on providers the user chose; ignore the rest | ✅ Ship | 1-2 days + prefs UI | Low |
| **Lead time (TV)** | User picks how many days before a season premiere the "coming soon" push fires | ✅ Ship | 1-2 days + prefs UI | Low |
| **Lead time (movies)** | Replace the fixed +7 day window with the user's lead time | ✅ Ship | 2-3 days + prefs UI | Medium: overlap with release-day push |
| **Digest** | Batch release/streaming alerts into one daily push | ✅ Ship, scoped | 4-6 days + prefs UI | Medium: dedupe/history and time zones |
| **Multi-region** | Check availability in more than the current region | ❌ Dropped (Dec 18, 2026) | - | TMDB 3 req/s global, one call per title per region |

### A2. Preference contract

Add to `NotificationPreferencesDto` (all defaults preserve today's behavior):

```text
alertLeadDays: Int = 7                  // 0..30, TV premiere + movie "soon"
digestMode: "instant" | "daily" = instant
digestHour: Int = 18                    // 0..23
digestTimezone: String? = null          // IANA from the client, fallback UTC
streamingAlertProviderIds: List<Int> = [] // empty = all of the user's providers
```

### A3. Phases and acceptance criteria

**A1 · Preferences plumbing (2-3 days)**
- Backend columns + DTO + validation, web settings UI, mobile settings UI.
- Done when every field round-trips on web and mobile, and old clients keep working.

**A2 · Provider-specific streaming alerts (1-2 days)**
- Filter `matchingProviders` by `streamingAlertProviderIds` when non-empty.
- Done when a title available only on an excluded provider sends nothing, and the
  provider named in the message is always one the user asked about.

**A3 · Lead time (3-4 days)**
- TV: `leadDays..leadDays+3` band instead of `5..8`.
- Movies: the "Releasing Soon" window starts at `releaseDate - leadDays`; keep release-day
  alerts separate and deduped.
- Done when `leadDays=0` matches today's behavior, `leadDays=14` fires ~2 weeks out, and no
  title gets two pushes the same day.

**A4 · Daily digest for release/streaming alerts (4-6 days)**
- When `digestMode=daily`, `SubscriptionNotificationHelper` writes the request to a pending
  table instead of sending. A daily job at `digestHour` groups by user, sends one summary
  push, and marks the rows sent.
- History/dedupe is written at enqueue time (or checks pending), so the same event is never
  queued twice.
- Replies, follows and messages stay instant.
- Done when a user receives exactly one push per day containing every queued event, and
  instant mode is unchanged.

**A5 · Multi-region - dropped**
- Decision (Dec 18, 2026): not shipping multi-region alerts. Availability
  alerts keep using the user's single region.
- Revisit only if provider-specific alerts show region is the actual pain and a
  per-title/per-region cache budget exists.

### A4. What is not worth doing

- Per-notification-type lead times (combinatorial settings for little value).
- Multi-region availability (dropped; cost grows with titles × regions).
- Digest for social notifications (a reply arriving a day late is worse than the noise).

---

## Part B - Multi-language feed (Pro)

### B0. Current state (VERIFIED)

- `users.language` is UI language, metadata language **and** content language at once.
- `contentLanguagePreference` is `ANY` / `PREFER_SELECTED` / `ONLY_SELECTED` and applies to
  that one language.
- `PostStream.getCursorBasedCandidates` computes `selectedLanguageCode` from the single
  language and applies it as a hard filter (original language) or soft boost.
- The metadata join uses `language-region` (e.g. `en-US`) against `post_languages`.
- Web `useFeed(language)` and mobile `HomeViewModel.initialize(userId, language)` reset the
  feed when the language changes.

### B1. The key design decision

**UI language stays single. Content languages become a set.**

```text
language               = "en"        // app chrome + metadata + fallback
contentLanguages       = ["en","ko","es"]  // Pro, 1..5
contentLanguagePreference = ANY | PREFER_SELECTED | ONLY_SELECTED  // applies to the set
```

A free account has exactly `contentLanguages = [language]`, so its behavior does not
change. Pro can add up to 5.

### B2. Why this is feasible without ML work

The recommendation model is not per-language: retrieval is vector-based over posts and
language is a filter/boost inside the SQL. So this is a query change:

- hard filter: `original_language IN (?, ?, ...)` instead of `= ?`
- soft boost: score any match in the set instead of one language
- cache key: include the sorted language set

No retraining, no extra recommendation calls, no second feed.

### B3. Backend plan

- **Storage:** `user_content_languages(user_id, language_code, priority)`; max 5,
  deduped, validated against the supported language list. Primary UI language is the
  fallback, not necessarily a member.
- **DTO:** add `contentLanguages: List<String>` to the user preferences payload; expose it
  in the user response so clients can render the current set.
- **Policy:** a pure `ContentLanguageSet` object (normalize `en-US` → `en`, dedupe, cap,
  fallback) with unit tests, mirroring `ContentLanguagePreferencePolicy`.
- **Retrieval:** `PostStream` uses `selectedLanguageCodes` for the hard filter and the soft
  boost. Empty set = no constraint.
- **Fallback:** if the multi-language query returns zero candidates, retry with the primary
  language and set `X-Language-Fallback: true`.
- **Pro gate:** setting more than one language requires an active entitlement. If Pro
  lapses, keep the stored set but behave as `[language]` until renewal (never delete data).
- **Cache:** `RecommendationCacheService` keys include the joined language set.

### B4. Web plan

- Pro language picker in preferences (chips, add/remove, max 5, drag or arrows for priority).
- Feed query key includes `contentLanguages`, so changing the set resets the feed.
- Free users see one language plus a Pro lock; no existing behavior is taken away.
- Copy makes the distinction explicit: "Titles are shown in your app language. This
  changes which languages we recommend."

### B5. Mobile plan

- Add `contentLanguages` to the preferences models and `UserPreferencesViewModel`.
- Settings screen: same chips with a Pro lock.
- `HomeViewModel` resets on set change, exactly like a language change today.
- UI language remains untouched.

### B6. Edge cases

- Same title in several languages → posts are already unique by `tmdb_id`/`type`.
- Missing metadata row in the UI language → existing fallback to the original language.
- Unknown/blank original language → not matched by a hard filter.
- `ONLY_SELECTED` with an empty set → treat as no constraint (or reject at validation).
- Cap at 5 to bound SQL size and avoid diluting recommendations.
- Region is still about availability; languages are about content. Do not mix them.
- Content rating and kids filters are unchanged.

### B7. Phases and effort (ESTIMATE)

| Milestone | Scope | Effort |
|---|---|---|
| M1 | `user_content_languages` + policy + DTO + Pro gate | 2-3 days |
| M2 | `PostStream` hard/soft filter, cache key, primary-language fallback | 2-3 days |
| M3 | Web picker + feed reset | 1-2 days |
| M4 | Mobile picker + home reset | 2-3 days |
| M5 | Tests (policy, cache key, fallback) + dark-launch rollout | 2 days |

About two weeks end to end.

### B8. Success metrics

- % of Pro users with more than one language.
- Watch/save rate for multi-language users vs their own baseline.
- Share of recommended titles by original language (avoid one language dominating).
- Fallback rate (how often a set returns nothing).
- Pro retention among users who adopt it.

### B9. Decisions (resolved Dec 18, 2026)

- Max languages: **3 at launch**; raise to 5 only with data.
- UI language is **not** required to be in the set; it stays the metadata/fallback language.
- Picker lives in **Settings** (web `/settings/preferences`, mobile Settings).
- **Coexists** with `contentLanguagePreference`; the preference now applies to the set.
- Multi-region alerts: **dropped**.

---

## Part C - Combined sequence

| Week | Work |
|---|---|
| 1 | Alert prefs plumbing + provider-specific + TV lead time |
| 2 | Movie lead time + digest design |
| 3 | Digest implementation |
| 4 | Multi-language backend (M1-M2) |
| 5 | Multi-language web + mobile (M3-M4) |
| 6 | Rollout, metrics, and picker polish |

All estimates are engineering estimates. The database is not available in this
environment, so any SQL or scheduler change is compile-verified only until it runs against a
real Postgres.
