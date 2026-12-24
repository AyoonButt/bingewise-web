# BingeWise Pro - Introduction & Consideration Plan

**Status:** proposed, not implemented · **Date:** December 22, 2026

**Inputs:** `docs/premium-tier-plan.md`, `docs/pro-alerts-and-multilanguage-plan.md`, the
existing Pro UI (`ProLock`, `UpgradeSheet`, `/pricing`, `/settings/pro`).

**Goal:** a user who would benefit from Pro understands what it is, sees it on their own
data, and can buy in one tap - without being interrupted while using the free product.

---

## 1. Principles

1. **Outcome-first, never a feature list.** "Never miss a season premiere", not
   "NEW_SEASON_SOON notifications".
2. **Show the output, hide the last step.** Blur the real stat, preview the premium card
   with their posters, show their own upcoming releases in the calendar preview.
3. **Every lock is a door.** Tapping a `ProLock` opens the upgrade sheet scoped to that
   benefit, not a generic pitch.
4. **Never during onboarding, vibe check or a decision flow.** First 7 days: no paywall.
5. **Once per surface, then a cooldown.** Dismissal is remembered for 30 days.
6. **Free stays complete.** Pro adds depth; nothing existing is taken away.
7. **Measure per surface.** A trigger that doesn't convert is removed, not tuned forever.

---

## 2. What exists today

| Surface | State |
|---|---|
| `ProLock` / `ProGate` chips | Built (web) |
| `UpgradeSheet` | Built, generic copy, checkout disabled until billing is live |
| `/pricing` | Built, comparison + FAQ, dark-launched |
| `/settings/pro` | Built: plan status, stats link, calendar card, alert controls, moderation card |
| Stats page | Built with a free upsell state |
| Premium story variant | Built on web; locked in the share sheet |
| Feed-language picker | Built on web, Pro lock when adding more than one |
| Avatar / theme / pinned review | Built on web |
| Mobile Pro hub | Built (benefits + stats + calendar + feed languages) |
| Mobile locks / paywall | Partial: Pro screen exists, no purchase UI |
| Purchase flow | Not wired (RevenueCat SDK configured; no offering UI) |

---

## 3. The introduction system

### Layer A - Ambient locks (always on, quiet)

Use `ProLock` only on actions people already reach for:

| Where | Label | Opens |
|---|---|---|
| Feed language picker, add 2nd language | "Pro" | Sheet scoped to feed languages |
| Story card sheet, premium theme | Lock icon | Sheet scoped to story cards |
| Calendar feed card | "Pro" | Sheet scoped to alerts |
| Avatar change | "Change photo · Pro" | Sheet scoped to profile |
| Profile theme, non-default | Pro chip | Sheet scoped to profile |
| Saved filters / pin / folder / bulk edit | Inline chip | Sheet scoped to list tools |

Rule: max one lock per action row; no lock on the core loop (watchlist, tracking, basic
alerts, sharing).

### Layer B - Contextual teasers (at the moment of intent)

Each teaser renders the user's real data behind the lock:

- **Stats:** real numbers with the chart blurred:
  "Your top genre is Horror · 34 titles · Unlock your full recap".
- **Story cards:** the premium theme rendered with their posters, at preview size, with a
  "Preview" badge. Download/Share stays disabled.
- **Feed languages:** "Adding Korean and Japanese would widen your pool by N titles"
  (N from a cheap count endpoint; omit the number if it isn't fast).
- **Calendar:** their next 3 upcoming premieres shown, with the subscribe button locked.
- **Ads:** a single "Remove ads" row after the 3rd ad-bearing session, max once a week.

### Layer C - Periodic intro (one honest moment)

Trigger: day 7 **or** a milestone (10 saved titles, first watched season, first alert
fired), whichever comes first. One dismissible card or bottom sheet:

> **You've saved 12 titles.**
> Pro keeps your history in sync, shows your taste stats, and lets you follow releases in
> more than one language.
> [See what Pro adds] [Not now]

Cooldown after dismissal: 30 days. Never a full-screen interstitial with a timer.

---

## 4. The Pro catalog (what we say)

Five benefit groups, used consistently on every surface:

| Group | Outcome line | Features inside |
|---|---|---|
| Know your taste | "See what you actually love" | stats, yearly recap |
| Stay ahead | "Never miss a release" | calendar feed, lead time, digest, provider filters |
| Your feed, your languages | "Watch across languages" | up to 3 content languages |
| Make it yours | "Make your profile and cards yours" | avatar, theme, badge, favorites, pinned review, premium story variants |
| No ads | "No ads, anywhere" | ad-free web + mobile |

Copy rules: sentence case, second person, no "unlock", "elevate", "supercharge". One
benefit per line, max three lines on the sheet.

---

## 5. Paywall and pricing page

### Context-aware upgrade sheet
- Header = the benefit that opened it ("Follow releases in more languages").
- Three rows max, each concrete.
- Price with billing period, annual default, and "cancel anytime".
- Primary CTA, "See all plans", "Restore purchases" (mobile), close X and "Not now".
- Signed-out: "Create an account" instead of a purchase CTA.

### Pricing page
- Free vs Pro comparison (already built).
- Annual highlighted with the savings badge.
- FAQ: what stays free, cancel, data, platforms.
- Money-back guarantee line (until a trial is decided).

### Post-purchase Pro onboarding (small, later)
After a successful purchase, one sheet: "You're Pro" with three deep links (stats, feed
languages, alert controls). No confetti, no multi-step tour.

---

## 6. Lifecycle email (optional, after launch)

- Day 7: one benefit, one example from their activity, one link.
- Day 14: a different benefit.
- Win-back after lapse: one message, one offer, then stop.

---

## 7. Analytics and success criteria

Events (same names on web and mobile):

```text
pro_intro_viewed(surface)
pro_lock_tapped(feature)
upgrade_sheet_viewed(source, feature)
plan_selected(interval)
purchase_started(interval)
purchase_completed(interval)
purchase_failed(reason)
pro_feature_used(feature)
```

Targets (HYPOTHESIS, refine with data):

| Metric | Target |
|---|---|
| Lock tap → sheet opened | ≥ 20% |
| Sheet viewed → purchase | ≥ 5% |
| Paywall view → purchase (all surfaces) | ≥ 3% |
| Intro card dismiss rate | < 80% |
| Pro feature usage in week 1 | ≥ 50% of buyers |

Kill a surface below 2% view→purchase after a few hundred views.

---

## 8. Build plan

| Phase | Scope | Effort (ESTIMATE) | Depends on |
|---|---|---|---|
| P1 | Context-aware upgrade sheet: source/feature props, benefit-first copy, signed-out CTA | 2-3 days | - |
| P2 | Wire every existing `ProLock` to open the sheet scoped to its feature | 1-2 days | P1 |
| P3 | Stats teaser with real numbers; story card preview; calendar preview | 3-4 days | P1 |
| P4 | Post-value intro card with dismissal + 30-day cooldown | 2 days | P1 |
| P5 | Mobile parity: sheet, locks, intro card, Pro hub links | 4-6 days | P1-P4 |
| P6 | Analytics events + per-surface dashboard | 2 days | P1 |
| P7 | Post-purchase Pro onboarding sheet | 2 days | Purchase UI |
| P8 | Lifecycle email (day 7 / win-back) | 2 days | Email infra |

P1-P4 are shippable before real billing exists (the sheet can stay informational). The
purchase CTA turns on only when the RevenueCat offering and store products are live.

---

## 9. Anti-patterns

- A paywall that lists every Pro feature at once.
- Any Pro prompt during onboarding, vibe check, or the first 7 days.
- Countdown timers, fake scarcity, pre-checked annual renewal.
- Re-prompting after a dismissal.
- Locking anything in the core loop (watchlists, tracking, basic alerts, sharing).
- Blurring a teaser with no explanation of what unlocks it.
- Sending the digest/renewal emails with no unsubscribe path.

---

## 10. Open decisions

- **DECISION:** trial vs money-back guarantee (plan currently recommends no trial at
  launch).
- **DECISION:** intro trigger - day 7, milestone, or both?
- **DECISION:** which teasers get real numbers (stats is easiest; language pool needs a
  count endpoint).
- **DECISION:** is the post-value intro a card in the feed or a bottom sheet?
- **DECISION:** email lifecycle at launch or defer?
