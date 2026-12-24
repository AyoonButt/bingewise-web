# BingeWise Premium Tier Plan

**Status:** proposed, not implemented · **Date:** December 17, 2026

**Inputs:** `docs/competitor-analysis.md` (business-model research), `docs/ad-revenue-plan.md`
(ad monetization today), `AdvancedRecommedationApp/COMPETITOR_PAIN_POINTS_PLAN.md` (review pain
points), `docs/title-tracking-web-plan.md` (tracking surface).

**Evidence labels used below:**
- **VERIFIED** — checked against a public pricing page or the codebase, Dec 2026.
- **HYPOTHESIS** — our belief, must be tested before it is treated as fact.
- **MISSING** — data we do not have; do not estimate it silently.

---

## 0. Executive summary

**Recommendation: launch one paid tier, `BingeWise Pro`, priced at $3.99/month or
$29.99/year, annual-first, with ads-only as the entry benefit and power features as the
retention benefit.** Keep the entire core product free. Do not introduce a limit that did not
exist before. Add a `Patron` tier and a capped founder lifetime option only after Pro has 90
days of real conversion data.

Why one tier first: we have no willingness-to-pay data (**MISSING**), and a two-paid-tier
structure multiplies the paywall, support, and entitlement surface before we know whether
anyone pays. Letterboxd shipped Pro first and added Patron later; Trakt is the cautionary
tale of squeezing the free tier.

**The strategic split:**
- Subscription = choice (ad-free), power (stats, alerts controls, list tools), and proof of
  willingness to pay.
- Promotion/B2B inventory = the scale path (JustWatch earns ~80% of its revenue B2B; a
  consumer-only ads-and-affiliate business covers "servers and maybe 1–2 developers" in its
  founder's own words).
- Do not expect a consumer subscription at this stage to fund the company. It funds the
  product, validates the audience, and buys independence.

**Billing decisions so far:** RevenueCat for App Store / Play entitlements (Dec 2026);
Stripe for web-originated purchases.

---

## 1. What the research tells us

### 1.1 Competitor price anchors (VERIFIED Dec 2026, public pages)

| Product | Paid offer | Annual | Notes |
|---|---|---|---|
| Letterboxd | Pro / Patron | Pro $18.99/yr · Patron $48.99/yr | Annual-only. Membership is the main income (per its FAQ). 15 years to build the corpus. |
| Trakt | VIP | $60/yr | Doubled from $30 in 2025 while the free tier was cut — immediate backlash and clone exodus. |
| JustWatch | JustWatch TV | $49.99 lifetime (streaming offer) | The real business is B2B audience/data (~80% per the founder); consumer side is not the engine. |
| Reelgood | B2B licensing + ad products | n/a | Consumer app exists to feed the dataset; ~50 business customers by 2019. |
| IMDb / Rotten Tomatoes | Inside Amazon / Fandango-WBD | n/a | Do not need standalone profitability. |

### 1.2 The five lessons that constrain this plan

1. **Never degrade the free tier to force conversion** (Trakt 2025). It buys a revenue bump
   and permanent distrust. Any new limit must apply only to a *new* feature, never to
   behavior users already have.
2. **Monetize identity and power features, not access to the core loop** (Letterboxd).
   The core loop is discovery → save → track → get alerts. It stays free.
3. **Cheap annual tiers work in episodic categories.** "One movie ticket per year" framing
   reduces churn optics and matches how people think about entertainment spending.
4. **The durable asset is the behavioral/taste dataset**, not feature count. Premium should
   deepen the data loop (more tracking, more alerts, better stats), never gate the data
   users contribute.
5. **"Free forever" wins users and loses companies.** The answer is generous free plus a
   real paid offer, stated honestly from day one.

### 1.3 Review pain points relevant to a paywall

From `COMPETITOR_PAIN_POINTS_PLAN.md`:

- Intrusive monetization and bloated UI are a top complaint across competitors.
- **Never put an ad, promo, or social prompt on a decision surface** (vibe deck, watch
  decision, compare).
- Users distrust availability errors more than they dislike paying. Selling accuracy is
  allowed; selling *access to accuracy* is not.
- Forced signup/upgrade moments are remembered. A paywall after value is a nudge; a paywall
  before value is a churn event.

---

## 2. Principles and hard constraints

Adopt these as design rules, not slogans:

1. **The core stays free forever:** discovery feed, recommendations, vibe check, search,
   watchlists (create, collaborate, clone), tracking (want/watching/watched, rating, notes,
   TV progress), release/season/availability alerts for tracked titles, and sharing.
2. **Shareable story cards stay free** (all current variants, watermarked). Pro may sell
   *depth* — HD, watermark removal, premium themes, stats cards, animated/video cards.
3. **No retroactive limits.** If free users can make unlimited lists today, they keep it.
   Pro-only limits may only exist inside Pro-only features.
4. **Ads never enter decision flows**, paid or free. Pro removes ads everywhere; it does not
   make the free experience worse first.
5. **Data portability is free.** Export and account deletion are rights, not perks.
6. **No dark patterns:** no hidden auto-renew, no confirmshaming, no cancel mazes, no
   pre-checked annual upsells, no paywalled restore-purchases.
7. **Price is transparent everywhere**, including in the app and on the web page, in text
   (not an image), so both humans and AI agents can read it.

---

## 3. Packaging: what is free vs Pro

Legend: ✅ included · ➕ Pro only · 🆓 stays free even in Pro's area

| Area | Free | Pro |
|---|---|---|
| Discovery feed, ML recommendations, vibe check, search, topics, blog | ✅ | same (no gating) |
| Feed content languages | one (your app language) | ➕ up to 5 content languages in the feed |
| Watchlists: create, edit, reorder, collaborate, invite, clone public lists | ✅ | same |
| Tracking: want / watching / watched, 1–5 rating, private note, TV season/episode progress | ✅ | same |
| Release, season, and streaming-availability alerts for tracked titles | ✅ | same |
| Story cards: all current variants | ✅ every current variant (no watermark added) | ➕ premium variants, premium themes, stats cards, animated/video cards |
| Ads (mobile native + rewarded, web display) | shown outside decision flows | ➕ ad-free everywhere |
| Stats & insights: taste profile, genre/time breakdown, yearly recap, streaming-value view | ➕ teaser only (blurred/aggregate) | ➕ full dashboard |
| Advanced filters/sort, saved filters | basic | ➕ advanced + saved |
| Alerts controls: calendar feed (ICS), provider-specific, custom lead time, instant vs digest | default alerts | ➕ all controls |
| Lists: custom covers/themes, pinned lists, folders, bulk edit | basic lists | ➕ customization + bulk tools |
| Import from other services | Deferred — not in launch scope | Deferred |
| Export your data (CSV/JSON) | ✅ | same |
| Profile: custom avatar upload (moderated), custom theme, Pro badge, extra favorites, pinned review | generated avatar + basic profile | ➕ customization |
| Early access / beta channel, priority support | standard | ➕ included |

**Deliberate non-gates:** no cap on watchlist count, tracked titles, alerts, or sharing.
Those are the habit loop; capping them would recreate the Trakt mistake.

**The one-sentence promise:** *Everything you use to find, save, and follow what you watch stays
free. Pro removes ads and adds power tools for people who live in the app.*

---

## 4. Tier lineup and price points

### 4.1 Recommended launch lineup

| Tier | Monthly | Annual | Positioning |
|---|---|---|---|
| Free | $0 | $0 | Full core product, ad-supported |
| **Pro** | **$3.99** | **$29.99** (~37% off monthly) | Ad-free + power features |

- Flat per-account pricing. **Value metric = the individual's media life**, not seats or
  usage; usage caps would punish the power users we most want to keep.
- Annual-first in the UI (annual pre-selected, monthly available).
- 7-day money-back guarantee on the first purchase instead of a free trial (avoids
  trial-abuse churn; revisit with data).
- Regional purchasing-power pricing via App Store/Play tiers and Stripe's local currency
  where supported. Student price ($1.99/mo, verified) is a later test, not launch.
- No permanent grandfathering. If the price rises, give existing subscribers a 6–12 month
  transition at the old price, then move them.

### 4.2 Price rationale (why not $9, why not $18.99)

- **$0.99–$1.99/mo** is the "$9 trap" in miniature: false traction, cheapest customers,
  hardest to raise later. Avoid.
- **$3.99/mo / $29.99/yr** sits above Letterboxd Pro's annual ($18.99, VERIFIED) because
  BingeWise covers movies *and* TV, where-to-watch, alerts, and tracking; it sits well below
  Trakt VIP ($60, VERIFIED) and below the "one movie ticket" line annually. It is an impulse
  price on mobile and a plausible annual commitment on web.
- Alternative if early conversion is weak: $2.99/mo · $19.99/yr (founder price). Present as
  a decision, not a default:

| Option | Monthly / Annual | Best when | Risk |
|---|---|---|---|
| A (recommended) | $3.99 / $29.99 | We believe Pro has real power features | Too high for a brand-new app |
| B (founder) | $2.99 / $19.99 | We want adoption + feedback in year 1 | Underprices permanently; hard to raise |
| C (premium anchor) | $4.99 / $39.99 | Strong power-user depth at launch | Too high with thin features |

**MISSING:** willingness-to-pay data. Run the research in §8 before locking a number. The
decision can be made with a fake-door test in a week.

### 4.3 Later tiers (only after Pro data)

- **Patron** ($79/yr): everything in Pro + supporter badge, early access, annual "year in
  review" printed/shareable, higher AI/processing limits (if such features ship), and a
  name in the credits. This is identity, not utility; it only works once Pro has fans.
- **Founder lifetime** ($149 one-time, capped 250): cash and feedback in exchange for a
  permanent liability. Cap it hard and stop. Do not make lifetime a permanent offer.

---

## 5. What it looks like

### 5.1 Web pricing page (`/pricing`)

```
┌───────────────────────────────────────────────────────────────────┐
│  BingeWise                              [ Log in ]  [ Get started ]│
│                                                                   │
│            Find what to watch next. Keep what you love.           │
│            Everything core is free. Pro adds power.               │
│                                                                   │
│                    [ Monthly ]  ●  [ Annual · save 37% ]          │
│                                                                   │
│  ┌──────────────────────┐   ┌────────────────────────────────┐    │
│  │  Free                │   │  Pro            [Recommended]  │    │
│  │  $0                  │   │  $3.99/mo billed annually      │    │
│  │                      │   │  $29.99/year                   │    │
│  │  ✓ Discovery + recs  │   │  ✓ Everything in Free          │    │
│  │  ✓ Watchlists        │   │  ✓ Ad-free everywhere          │    │
│  │  ✓ Tracking + alerts │   │  ✓ Stats & yearly recap        │    │
│  │  ✓ Story cards       │   │  ✓ Advanced filters            │    │
│  │                      │   │  ✓ Alerts calendar + controls  │    │
│  │  [ Continue free ]   │   │  ✓ HD story cards & themes     │    │
│  │                      │   │  [ Start Pro ]                 │    │
│  └──────────────────────┘   └────────────────────────────────┘    │
│                                                                   │
│  Every plan: unlimited watchlists, tracking, alerts, sharing.      │
│  Cancel anytime. 7-day money-back guarantee.                       │
│                                                                   │
│  FAQ: What stays free? · Can I cancel? · What is a "power tool"?  │
│       Do you sell my data? · Which platforms are supported?        │
└───────────────────────────────────────────────────────────────────┘
```

Rules: prices in text (not an image), `Offer`/`Product` JSON-LD (hand to the `schema` skill),
monthly/annual toggle, recommended tier highlighted, one CTA per card, FAQ answering
objections, no fake countdowns.

### 5.2 In-app upgrade surfaces (frequency-capped)

| Surface | Trigger | Copy sketch | Cap |
|---|---|---|---|
| Settings row | Always | "BingeWise Pro · Ad-free + power tools" | persistent, quiet |
| Remove ads | After the 3rd ad-bearing session | "Tired of ads? Go Pro." | max 1/week, dismissible |
| Stats teaser | User opens stats | blurred recap + "Unlock your year in watching" | 1/session |
| Story card export | User picks a premium theme/HD | "HD and no watermark with Pro" | only on action |
| Alerts settings | User opens alert controls | "Calendar feed, provider-specific alerts → Pro" | 1/session |
| List tools | User hits bulk/theme action | inline lock chip, not a modal | per action |
| Profile edit | User taps their avatar | "Custom profile photo with Pro" | per action |

**Never:** during onboarding, vibe check, the first 7 days, after a dismissal, on a decision
surface, or as a full-screen interstitial with a delayed close button.

### 5.3 Paywall sheet anatomy (mobile bottom sheet / web modal)

1. One headline tied to the trigger ("Keep your watching year in one place").
2. 3 benefit rows max, each with a concrete example from the user's own data.
3. Price + billing period + renewal terms in plain text.
4. Primary CTA ("Start Pro · $29.99/year"), secondary "See all plans", text link
   "Restore purchases", and an obvious close (X + "Not now").
5. Small print: auto-renews, cancel anytime, links to Terms/Privacy.

No spinner on the CTA, no pre-checked upsell, no "No thanks, I hate stats" copy.

---

## 6. Entitlements and billing architecture

**Current state (VERIFIED in the code): no billing or entitlement infrastructure exists.**
The `user_subscriptions` table in REST-API is about *streaming providers* a user has, not paid
plans. `docs/ad-revenue-plan.md` §4.4 says "user subscription tables exist already" — that
claim is inaccurate and should be corrected when this plan is implemented. There is also no
premium tier in web or mobile, and `src/app/legal/faq/page.tsx` currently promises "no
premium tiers".

### 6.1 Source of truth: server-side entitlements

Add to REST-API:

```
user_entitlements
  id            bigserial pk
  user_id       bigint not null            -- same identity as everywhere else
  entitlement   varchar not null          -- 'pro' (later 'patron')
  status        varchar not null          -- active | grace | expired | revoked
  source        varchar not null          -- app_store | play_store | stripe | promo | founder
  product_id    varchar                   -- e.g. bingewise_pro_annual
  external_id   varchar                   -- store transaction / Stripe subscription id
  expires_at    timestamptz
  auto_renew    boolean
  created_at / updated_at
  unique (source, external_id)
```

Rules:
- The backend derives `user_id` from the session/JWT exactly like title tracking; clients
  never send it.
- Entitlement is a **derived flag**, not a client claim. `GET /api/entitlements/me` returns
  `{ pro: true, status, expiresAt, source }`.
- Pro-only API endpoints check the entitlement server-side. UI-only locks are not
  security.
- Cache the flag in the client session with a short TTL; mobile allows a 7-day offline grace
  so a paid user on a plane is not downgraded.

### 6.2 Billing providers

| Platform | Mechanism | Notes |
|---|---|---|
| Web | Stripe Checkout + Billing Portal | Fastest to ship. Server creates the session; webhook updates entitlements. Stripe Tax for VAT/sales tax. |
| iOS | StoreKit 2 via App Store | Digital subscriptions in a media app must use IAP; check current App Review rules before adding any external link. |
| Android | Google Play Billing | Same rule via Play policy. |
| Cross-platform glue | **RevenueCat (chosen, Dec 2026)** | Unifies App Store/Play/Stripe entitlements and webhooks; costs a share of revenue above a free threshold (**VERIFY current terms**). Revisit native receipts only if the fee becomes material. |

Webhooks to handle: purchase, renewal, cancellation, grace period, billing retry, refund,
revocation, and family-sharing grants. Idempotency by `external_id`. Signature verification
on every endpoint.

**SDK key placement (public keys, safe to ship):**

- Android: `REVENUECAT_API_KEY` in `local.properties` or the environment → `BuildConfig` →
  `AndroidBuildConfig` → `ApiKeyProvider.getRevenueCatApiKey()`.
- iOS: `REVENUECAT_API_KEY` in the xcconfig/Info.plist → `ApiKeyProvider.getRevenueCatApiKey()`.
- `PurchaseService.configure(key)` runs at app start (`MainContent`); the app user id is the
  backend's opaque `bw_<uuid>` from `/api/entitlements/me`, so store purchases always map to
  the right account. An empty key leaves the SDK unconfigured and the paywall in its
  "coming soon" state.

### 6.3 Client surfaces

- Web: `useEntitlement("pro")` hook reading `/api/entitlements/me`; `/pricing`,
  `/account/billing` (portal link), and gated components.
- Mobile (KMP): one shared `EntitlementRepository` exposing `StateFlow<Entitlements>`; both
  screens and ad managers read it. AdMob/AdSense must be disabled client-side when Pro is
  active, and the ad-serving decision should also be aware server-side where possible.
- Analytics events (same `bw_*` taxonomy on both platforms):
  `bw_paywall_viewed(surface)`, `bw_plan_selected(plan)`, `bw_purchase_started`,
  `bw_purchase_completed`, `bw_purchase_failed(reason)`, `bw_restore_tapped`,
  `bw_subscription_cancelled`, `bw_pro_feature_used(feature)`.

### 6.4 Feature flags

`NEXT_PUBLIC_PREMIUM` on web and a mobile remote flag. Launch Pro to a beta cohort first
(§8), then expand.

---

## 7. Rollout plan (web + mobile)

Effort estimates are for one focused developer and are rough. Store review latency is
external and not included. Phases overlap only where the lanes are independent.

### 7.1 Lanes

| Lane | Owns |
|---|---|
| **Backend** (REST-API) | entitlement tables, RevenueCat/Stripe webhooks, Pro gating, reconciliation, admin tools |
| **Web** (Next.js) | pricing page, Stripe checkout, paywall, AdSense suppression, web Pro features |
| **Mobile shared** (KMP) | `EntitlementRepository`, Compose paywall, ad suppression, shared Pro screens |
| **iOS** | RevenueCat/StoreKit wiring, App Store products, TestFlight, review |
| **Android** | RevenueCat/Play Billing wiring, Play products, internal track, review |
| **Ops** | agreements/tax, legal pages, support macros, analytics dashboards |

### 7.2 Phases

#### Phase 0 · Decide and unblock the stores (week 1)
**Build:** lock price/packaging, paywall copy, and Pro feature order; update FAQ, Terms, and
Privacy; create product IDs; sign Apple/Google merchant agreements and create subscription
products; create the RevenueCat project, apps, `pro` entitlement, and offering; create Stripe
products/prices; freeze the entitlement contract (§6), analytics taxonomy, and feature flags.

**Exit gate:** store agreements and products exist (approval is the longest external
dependency), spec frozen, zero user-visible change.

#### Phase 1 · Entitlement core (weeks 1–2)
**Backend:** migration + entity, `EntitlementService`, `GET /api/entitlements/me`,
`@RequiresPro`, admin grant/revoke, RevenueCat webhook (§12.8), Stripe webhook skeleton,
nightly reconciliation, tests.

**Web + mobile:** entitlement types and `useEntitlement` / `EntitlementRepository` reading the
server flag (no purchase UI yet).

**Exit gate:** an admin-granted Pro account shows Pro on web, iOS, and Android; webhook
mapping tests pass, including duplicates, out-of-order events, and sandbox exclusion.

#### Phase 2 · Web billing, paywall, ad-free (weeks 2–3)
**Web:** `/pricing`, Stripe Checkout + portal, success/cancel routes, paywall triggers (§5.2),
Pro locks, AdSense suppression, analytics events, Playwright with mocked Stripe.

**Exit gate:** test-mode purchase → Pro → no ads → portal cancellation → expiry all work
end-to-end; pricing page passes the text-extraction "paste test".

#### Phase 3 · iOS billing, paywall, ad-free (weeks 3–4)
**iOS/mobile:** RevenueCat SDK, `Purchases.logIn(rcAppUserId)`, offering fetch, purchase,
restore, Customer Center, Compose paywall, AdMob native/rewarded suppression, sandbox
testers, TestFlight build.

**Exit gate:** sandbox purchase and restore both grant Pro; cancellation keeps access until
expiry; no ad loads for Pro; bad-token/offline paths degrade gracefully.

#### Phase 4 · Android billing, paywall, ad-free (weeks 4–5)
**Android/mobile:** RevenueCat Android SDK, Play Billing purchase, acknowledgement, restore,
paywall, AdMob suppression, license testers, internal testing track.

**Exit gate:** the iOS matrix passes on the internal track; purchases are acknowledged;
renewal/cancel/refund events land in `user_entitlements`.

#### Phase 5 · Pro v1 features (weeks 5–10)
Scope: **every Pro feature except import ships before public launch.**

**5a · Identity (weeks 5–6):** avatar upload (R2 bucket, image pipeline, moderation, web +
mobile UI, DTO propagation), Pro badge, profile theme, extra favorites, pinned review.

**5b · Insight (weeks 6–8):** stats dashboard + yearly recap (backend aggregates, web page,
mobile screen), advanced filters, saved filters.

**5c · Control (weeks 8–10):** alert controls (calendar feed, provider filters, lead time,
digest), list tools (themes, pinned, folders, bulk edit), story-card depth (HD, no watermark,
premium themes, stats cards). Early access is the existing flag cohort, not a new build.

**Exit gate:** every Pro feature has been used at least once in beta; the top three are used
weekly by ≥30% of beta users; no feature requires support to explain.

#### Phase 6 · Beta and store review (weeks 10–11)
20–50 user beta, price experiment, support macros, refund/cancel flows, dashboards, and
submission of subscriptions + builds to both stores (the first subscription must ship with a
build).

**Exit gate:** purchase success ≥95%, entitlement mismatch <0.5%, no P0 bugs, both stores
approved.

#### Phase 7 · Launch and iterate (week 12+)
Launch and watch conversion, churn, refunds, and paywall-view→purchase. Post-launch:
Patron tier, founder lifetime, regional/student pricing, and importers only if they become
an acquisition priority. Revisit price quarterly with data.

### 7.3 Timeline sketch

| Week | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Backend | █ | █ | | | | | | | | | | |
| Web | | █ | █ | | | | | | | | | |
| iOS | | | █ | █ | | | | | | | | |
| Android | | | | █ | █ | | | | | | | |
| Pro features | | | | | █ | █ | █ | █ | █ | █ | | |
| Beta / review | | | | | | | | | | █ | █ | |
| Launch | | | | | | | | | | | | █ |

### 7.4 Critical path and dependencies

- Store agreements and products start in Phase 0; they gate iOS/Android testing and review.
- RevenueCat needs real store products to test; StoreKit configuration and Play test track
  fill the gap meanwhile.
- Decide the avatar moderation approach (automated vendor vs. manual review) before 5a; it
  is the only feature with legal/abuse exposure.
- Stats depend on the existing tracking tables, not on billing; they can be developed in
  parallel but should not delay the paid launch.
- Keep paywall copy in one shared JSON constants file so web and mobile do not drift.
- Phase 6 gates on the full Pro scope in Phase 5 (everything except import). If schedule
  pressure hits, the documented fallback is the early-revenue cut in §12.7: ship ad-free +
  avatar first, then release the rest under the same entitlement.

### 7.5 Definition of done per platform

| Platform | Done means |
|---|---|
| **Backend** | Entitlement table, idempotent webhooks, reconciliation cron, admin grant/revoke, alerts on webhook failure |
| **Web** | Pricing page live, Stripe checkout + portal, paywall triggers, ads suppressed for Pro, analytics, Playwright |
| **iOS** | Products approved, purchase + restore, manage-subscription link, ads suppressed, App Review approved |
| **Android** | Products approved, purchase + acknowledge + restore, ads suppressed, internal track then production |
| **Ops** | Legal pages updated, support macro, refund policy, revenue dashboard, webhook alerting |

### 7.6 Rollout controls

`PREMIUM_ENABLED` master flag off by default; `NEXT_PUBLIC_PREMIUM` on web; a remote flag and
RevenueCat offering control on mobile. Beta cohort first, then 10% → 50% → 100%. A billing
kill switch must be able to hide the paywall without breaking existing entitlements.

### 7.7 Phase risks

| Risk | Phase | Mitigation |
|---|---|---|
| Store review rejects the subscription or the paywall | 3–6 | Review notes + sandbox account, restore button, terms links, no external payment mentions |
| RevenueCat identity mismatch (anonymous → logged in) | 1–4 | Opaque `bw_<uuid>`, `logIn` before paywall, alias resolution, unmatched queue |
| Webhook duplication/out-of-order | 1 | `event_id` idempotency + `event_timestamp_ms` monotonic guard (§12.8) |
| Avatar abuse / NSFW upload | 5a | Automated moderation, report/takedown, fallback avatar |
| Web/mobile feature drift | 2–6 | Shared copy constants, same entitlement endpoint, same analytics names |
| Paywall shown before value | 2–4 | Trigger rules: never in onboarding/decision flows, 7-day floor, frequency caps |

---

## 8. Research plan (before locking the price)

1. **Interviews (10–15):** power users with ≥20 tracked titles or a weekly alert habit.
   Ask what they already pay for (streaming, Letterboxd, Trakt), what they tried and dropped,
   and what they would miss most if BingeWise disappeared.
2. **Van Westendorp survey (n ≥ 150):** the four standard questions (too expensive, too
   cheap, expensive but would consider, bargain). Treat the intersection as a candidate
   range, not proof of demand. Segment by platform and region.
3. **MaxDiff on ~12 features:** which Pro features people value most/least. Use it to order
   P2/P3, not to decide whether to charge.
4. **Fake-door pricing test:** three cohorts see $2.99 / $3.99 / $4.99 monthly (or annual
   equivalents) on `/pricing`; measure CTA clicks and, at the next step, honest "coming
   soon" disclosure. Clicks are intent, not purchase.
5. **Founder beta (20–50 people, real payment):** the only real proof. Offer the founder
   price in exchange for a 30-minute call and churn interviews.
6. **Renewal interview at month 2:** why people keep or cancel. This sets the annual renewal
   target.

Open questions the research must answer:
- Is ad-free alone enough to convert, or are stats/alert controls the real draw?
- Does the audience prefer annual-only (Letterboxd-style) or a monthly option?
- Does a Pro badge feel like status or like spam?
- Is $29.99 accepted, or does it read as "another subscription" in a category conditioned to free?

---

## 9. Financial model and success metrics

### 9.1 The only honest model right now

```
Annual subscription revenue ≈ MAU × paid conversion × annual ARPU
```

All three inputs are **MISSING**. The table shows sensitivity, not a forecast:

| MAU | 1% conversion | 2% | 4% |
|---|---|---|---|
| 10,000 | $2,500/yr | $5,000/yr | $10,000/yr |
| 50,000 | $12,500/yr | $25,000/yr | $50,000/yr |
| 250,000 | $62,500/yr | $125,000/yr | $250,000/yr |

(at $25 net annual ARPU after platform fees and discounts)

Ad comparison: ads on a niche, light-ad product plausibly earn cents per MAU per month
(**MISSING** actual eCPM/ARPU). If ad ARPU is $0.10/MAU/month ($1.20/yr), then one Pro
subscriber at ~$25 net is worth ~20 ad-supported users, and the ~2% who convert lose only
their own ad revenue. Even at 1% conversion, subscription revenue exceeds the ad revenue it
cannibalizes. The uncertainty is the *conversion rate*, not the economics of a conversion.

### 9.2 Targets (HYPOTHESIS, revisit with beta data)

| Metric | 90-day target | Healthy long term |
|---|---|---|
| Free → Pro conversion (of MAU) | ≥ 1.5% | 2–4% |
| Monthly plan churn | < 10% | < 6% |
| Annual renewal | n/a | > 55% |
| Refund rate | < 8% | < 4% |
| Paywall view → purchase | ≥ 3% | 5–10% |
| Pro feature usage (≥1/week) | ≥ 50% of Pro | ≥ 70% |

### 9.3 Kill / adjust criteria

- **Pause and re-package** if after 90 days conversion is < 0.5% **and** survey intent
  (definitely/probably would pay) is < 20%.
- **Cut a feature** from Pro if < 10% of Pro users touch it in 60 days; move it to free or
  kill it.
- **Do not respond to low conversion by cutting the free tier.** Respond by making Pro
  better or the price lower (with a grandfathering plan for existing subscribers).

---

## 10. Legal, FAQ, and communication

Required before launch:
- Replace `src/app/legal/faq/page.tsx` line 45 ("no premium tiers or hidden fees") with the
  honest version: "BingeWise's core features are free. An optional Pro plan removes ads and
  adds power tools."
- Terms of Service: subscription terms, auto-renewal, cancellation, refunds, price-change
  notice, store-specific terms.
- Privacy Policy: billing processors (Stripe, Apple, Google, RevenueCat) as subprocessors;
  no card data touches our servers.
- Store requirements: "Restore purchases", "Manage subscription" links, account deletion,
  and no external payment links where the platform forbids them.
- A public "what's free / what's Pro" page so the promise is auditable.

Launch communication (use the `emails` skill for the sequence):
1. "The core stays free" announcement + why Pro exists (a week before).
2. Launch day: founder price, what's included, how to cancel.
3. One-week reminder; then stop. No countdown pressure.

---

## 11. Risks and explicit anti-patterns

| Risk | Why it matters | Mitigation |
|---|---|---|
| Degrading free to force upgrades | Trakt's permanent distrust; users flee to clones | Hard rule in §2; review every new limit against it |
| Ad-free being the *only* benefit | Easy to copy; caps price at "tip jar" level | Pair with stats, alerts controls, list tools |
| Ads get worse to sell ad-free | Hostage pricing; destroys trust | Keep ads light and out of decision flows regardless |
| Low MAU → trivial revenue | JustWatch's founder says consumer ads+affiliates barely cover costs | Keep the B2B/promotion track alive in parallel |
| Store fees (15–30%) | Cuts ARPU materially | Web checkout where allowed; annual plans; account for net ARPU |
| Entitlement bugs across web/iOS/Android | Paying users locked out = refunds + reviews | Single server source of truth, restore purchases, offline grace, beta test |
| Feature bloat in Pro | Users can't tell what they're buying | Max 3 benefit rows on the paywall; prune quarterly |
| Permanent lifetime deals | Liability forever | Cap founder lifetime at 250 and close it |

**Never do:** paywall story-card sharing; paywall export or deletion; put an ad or upgrade prompt
in the vibe deck or any decision flow; sell ranking; resell raw TMDB data; use fake scarcity or
a pre-checked renewal; hide the cancel path.

---

## 12. Build inventory (what exactly to build)

### 12.0 What exists today (VERIFIED in the code)

- **No billing or entitlement code anywhere.** No Stripe/RevenueCat/StoreKit/Play Billing
  references in web, mobile, or REST-API. `user_subscriptions` is streaming providers, not
  paid plans.
- **No avatar column.** `UserEntity` has no avatar field; web (`src/lib/avatar.ts`),
  REST-API (`avatarUrlFor` in `WatchlistService`) and mobile all generate DiceBear URLs from
  `userId`. Profile editing exists (name, username, etc.) but not a photo.
- **No user-media storage.** The post "upload" endpoints ingest TMDB metadata as JSON, not
  files. Avatar upload needs new object storage, image processing, and moderation.
- Ads (AdMob mobile, AdSense web), story-card variants, tracking endpoints, and watchlists
  all exist and stay free.

### 12.1 REST-API

**Entitlements and billing**
- `user_entitlements` migration SQL (`docs/user_entitlements.sql`) + `UserEntitlementEntity`
  + repository.
- `EntitlementService`: resolve active flags (`pro`), grant/revoke, grace period, expiry,
  idempotent upsert by `(source, external_id)`.
- `GET /api/entitlements/me` → `{ pro, status, source, expiresAt, autoRenew }`.
- `POST /api/billing/checkout-session` (Stripe; creates the customer if missing).
- `POST /api/billing/portal-session` (manage/cancel).
- `POST /api/billing/stripe/webhook` (signature verification; checkout completed,
  invoice paid/failed, subscription updated/deleted, refund).
- `POST /api/billing/revenuecat/webhook` (bearer auth; initial purchase, renewal,
  cancellation, expiration, billing issue, product change, transfer).
- `@RequiresPro` interceptor for Pro-only endpoints (stats, saved filters, alert controls,
  avatar upload, HD story-card render, auto-sync import).
- Rate limits: billing ~10/min, avatar upload ~5/day (reuse `RateLimitProperties`).
- Config: Stripe keys + price IDs + webhook secret, RevenueCat webhook token, media storage
  credentials.

**Profile avatar**
- `users.avatar_key` (varchar 512, nullable) + `avatar_updated_at`; migration SQL.
- `avatarUrl` in `UserResponseDto`, public profile, comment-author, watchlist owner and
  collaborator DTOs; fall back to the existing DiceBear URL when null.
- `POST /api/profile/avatar` multipart (≤5 MB; JPEG/PNG/WebP; decode-validated) → resize to
  512×512 and 128×128, strip EXIF, re-encode WebP → object storage → save key → return URL.
- `DELETE /api/profile/avatar` (reset to generated avatar).
- Moderation: automated NSFW check, `avatar_reports` table, admin takedown, fallback on
  takedown.
- Delete the old object on replacement and on account deletion.
- Pro gate + tests.

**Stats, filters, alerts, data**
- `GET /api/stats/me` (aggregates from tracking, interactions, watchlists; cache 5–15 min)
  and `GET /api/stats/me/recap?year=`.
- `user_saved_filters` table + CRUD `/api/saved-filters` (Pro).
- Alert-control persistence: calendar token endpoints and provider/region/digest settings.
- Import: `POST /api/import/preview` (Letterboxd ZIP, IMDb CSV, Trakt, TV Time) and
  `POST /api/import/commit` with match preview + rollback. One-time import free; auto-sync Pro.
- `GET /api/export/data` (CSV/JSON) free.

### 12.2 Object storage and image pipeline (Cloudflare R2)

**Decision: Cloudflare R2, free tier.** R2 is S3-compatible, has zero egress fees, and the
free tier (VERIFIED on Cloudflare's pricing page, Dec 2026) is 10 GB-month Standard storage,
1M Class A operations (writes/lists), and 10M Class B operations (reads) per month. Beyond
that: $0.015/GB-month, $4.50/M Class A, $0.36/M Class B.

- Bucket `bingewise-media`, prefix `avatars/{userId}/{hash}-{size}.webp`.
- Public reads through a custom domain (e.g. `media.bingewise.com`) with Cloudflare cache
  in front. Do not use the `r2.dev` subdomain for production (it is rate-limited and meant
  for development).
- Uploads are server-side only, using the S3 API: endpoint
  `https://{accountId}.r2.cloudflarestorage.com`, region `auto`, AWS SDK v2 or any S3 client.
  Use a scoped R2 API token (Object Read & Write on this bucket only), one per environment.
- `MediaStorageService` abstraction: upload, delete, public URL.
- Image processing happens before upload (Thumbnailator/ImageIO or libvips): resize to
  512×512 and 128×128, strip EXIF, re-encode WebP; dimension guard (max 4096×4096 input).
  Never store the original upload.
- Capacity check: 512 + 128 WebP is roughly 40–80 KB per user, so 10 GB covers ~125k–250k
  avatars. Writes are negligible against 1M Class A; reads are served from cache, which
  keeps Class B well under 10M.
- ENV: `MEDIA_S3_ENDPOINT`, `MEDIA_S3_REGION=auto`, `MEDIA_S3_BUCKET`,
  `MEDIA_S3_ACCESS_KEY`, `MEDIA_S3_SECRET_KEY`, `MEDIA_CDN_BASE_URL`.
- Cloudflare Images/transformations are paid and not needed; the server does the resizing.

### 12.3 Web (Next.js)

**Billing**
- `types/entitlement.ts`, `lib/billing.ts`, `hooks/use-entitlement.ts`.
- `/pricing` page (toggle, comparison, FAQ, `Offer` JSON-LD) and `/account/billing`
  (status + Stripe portal link).
- `UpgradeSheet`, `ProBadge`, `ProLock` components and a paywall-trigger config.
- Ad suppression: the AdSense loader/units check entitlement and render nothing for Pro.
- Billing success/cancel routes + toasts.

**Pro features**
- Stats dashboard + yearly recap (teaser for free).
- Advanced/saved filters on explore and search.
- Alert controls (calendar feed copy, provider filters, digest).
- List customization (themes, pinned, folders, bulk edit).
- Story-card export options (HD, no watermark, themes) with the server render also gated.
- Profile settings: avatar uploader with 1:1 crop (canvas), preview, progress, remove.
- Profile theme, Pro badge, pinned review.
- Import/export UI.

**Cross-cutting**
- Analytics: `bw_paywall_viewed`, `bw_plan_selected`, `bw_purchase_started/completed/failed`,
  `bw_restore_tapped`, `bw_subscription_cancelled`, `bw_pro_feature_used`.
- Playwright: mocked billing, gating, avatar upload, ad suppression.
- FAQ/Terms updates (§10).

### 12.4 Mobile (KMP: Android + iOS)

**Billing/entitlement**
- Shared `EntitlementRepository` exposing `StateFlow<Entitlements>`; expect/actual wrapper
  around the RevenueCat SDK on both platforms (keep the wrapper thin so it can be swapped).
- Product catalog, purchase, restore, manage-subscription deep link, offline 7-day grace.
- Shared Compose paywall sheet + Pro badge/lock; paywall triggers per §5.2.
- Ad managers (native, rewarded) check entitlement before load/show.
- Analytics parity with web.

**Pro features**
- Stats screen + recap, advanced filters, alert settings, list tools, story-card premium
  options.
- Profile edit: photo picker (expect/actual), crop, upload, remove; render `avatarUrl`
  everywhere (header, comments, notifications, watchlist members).
- Profile theme/badge, import/export UI.

**Store setup**
- App Store: paid-apps agreement, banking/tax, subscription group and products, review notes.
- Play Console: payments profile, subscription products/base plans, license testers.
- RevenueCat project/products/entitlements/webhooks if used.

### 12.5 Store and business setup (non-code)

- Stripe: products/prices, tax, portal branding, webhook endpoint.
- Apple/Google: merchant agreements, tax/banking, product metadata, sandbox testers.
- Terms of Service, Privacy Policy (billing subprocessors), refund policy, FAQ rewrite,
  billing support macro, dunning emails.
- Revenue dashboards and webhook-failure alerts.

### 12.6 Avatar upload UX (both platforms)

```
Settings → Edit profile → tap avatar → [photo picker] → 1:1 crop → preview
        → Upload (progress) → new photo everywhere   [Remove → generated avatar]
```

- Free users see the generated avatar; tapping opens the Pro sheet (not a dead disabled
  control).
- Validate client-side (type, ≤5 MB, ≥256×256) and server-side (authoritative).
- Keep the old avatar on failure; show a specific error.
- Automated NSFW rejection with a clear message; published avatars get report/takedown.
- Versioned URL for cache busting: `.../avatars/{userId}/{hash}-512.webp`.
- Accessibility: alt text "Profile photo of {username}".

### 12.7 Effort and order (rough, one developer)

| Chunk | Effort | Depends on |
|---|---|---|
| Entitlement + RevenueCat/Stripe backend | 1–1.5 weeks | schema sign-off |
| Web pricing/paywall/billing + ad-free | 1.5–2 weeks | entitlement backend |
| Mobile billing/paywall (RevenueCat, iOS + Android) | 2–3 weeks | store products approved |
| Avatar upload (backend + web + mobile) | 1.5–2 weeks | R2 bucket + moderation choice |
| Profile customization (theme, badge, favorites, pinned review) | 1 week | avatar DTOs |
| Stats dashboard + recap | 1.5–2 weeks | tracking data |
| Advanced + saved filters | 0.5–1 week | — |
| Alert controls (calendar, provider filters, lead time, digest) | 1–1.5 weeks | notification prefs |
| List tools (themes, pinned, folders, bulk edit) | 1–1.5 weeks | watchlist schema |
| Story-card depth (HD, no watermark, themes, stats card) | 1 week | stats endpoint |
| Store/business setup | 1 week + review latency | legal pages |
| Import | Deferred | importer formats |

**Full Pro scope (everything except import):** roughly 12–16 weeks of focused build for one
developer. The §7 timeline assumes some parallel lanes (web and mobile split across people or
contractor help); a strictly sequential solo build lands near the top of that range.

**Optional early-revenue cut:** entitlement + one store + ad-free + paywall + avatar upload
(≈4–6 weeks) can ship first if cash flow matters, with the remaining Pro features following
under the same entitlement.

### 12.8 RevenueCat webhook → entitlement mapping (decided)

**Webhook contract**
- RevenueCat → *Project settings → Webhooks* → `https://api.bingewise.com/api/billing/revenuecat/webhook`
  with an `Authorization: Bearer ${REVENUECAT_WEBHOOK_TOKEN}` header.
- The REST-API endpoint is `permitAll` (it is server-to-server, no user session), verifies the
  bearer token in constant time, and rejects anything else.
- Return `200` as soon as the raw event is persisted; process asynchronously. RevenueCat
  retries non-2xx responses with backoff, so **idempotency is mandatory**.

**Identity**
- The RevenueCat App User ID is an **opaque per-account UUID** (`bw_<uuid>`), stored in
  `users.rc_app_user_id` (unique). Never use the sequential numeric user id: a guessed ID
  would let someone attach or restore another account's purchase.
- The client calls `Purchases.logIn(rcAppUserId)` before showing a paywall. Anonymous IDs
  (`$RCAnonymousID:...`) are resolved through `event.aliases[]`; if no alias maps to a known
  user, store the event as `unmatched` instead of granting.

**Payload fields used** (RevenueCat event v1)

```
event.id                  event.type                event.app_user_id
event.aliases[]           event.original_app_user_id
event.product_id          event.entitlement_ids[]
event.store               event.environment         event.period_type
event.purchased_at_ms     event.expiration_at_ms    event.event_timestamp_ms
event.transaction_id      event.original_transaction_id
event.cancel_reason       event.expiration_reason
event.is_family_share     event.price               event.currency
```

**Tables**

```
billing_events
  event_id text primary key
  provider text, type text, app_user_id text
  payload jsonb, received_at timestamptz
  processed_at timestamptz, status text   -- processed | unmatched | sandbox | error

user_entitlements (additions to §6.1)
  auto_renew boolean, billing_issue boolean
  environment varchar, last_event_at timestamptz
  rc_app_user_id varchar
```

**Event mapping**

| RevenueCat type | Entitlement status | Other changes |
|---|---|---|
| `INITIAL_PURCHASE` | active | `expires_at = expiration_at_ms`, `auto_renew = true` |
| `RENEWAL` | active | extend expiry, clear `billing_issue` |
| `UNCANCELLATION` | active | `auto_renew = true` |
| `PRODUCT_CHANGE` | active | update `product_id` + expiry |
| `CANCELLATION` | unchanged (active) | `auto_renew = false`; access ends at `expires_at` |
| `BILLING_ISSUE` | grace | `billing_issue = true`; keep access until expiry |
| `EXPIRATION` (unsubscribe/billing error) | expired | `auto_renew = false` |
| `EXPIRATION` (reason refund) | revoked | remove access immediately |
| `SUBSCRIPTION_PAUSED` | grace | access until `expires_at` |
| `SUBSCRIPTION_EXTENDED` | active | extend expiry |
| `TRANSFER` | active on the new user | expire the previous user's row |
| `NON_RENEWING_PURCHASE` | active (lifetime) | `expires_at = null` |
| `TEMPORARY_ENTITLEMENT_GRANT` | active | `source = promo`, set expiry |
| `TEST` | ignore | log only |

**Upsert algorithm**

1. `INSERT INTO billing_events ... ON CONFLICT (event_id) DO NOTHING`. If zero rows were
   inserted, stop (duplicate delivery).
2. If `environment = SANDBOX`, record the event but never grant the production entitlement
   (optionally grant a sandbox-only flag for testers).
3. Resolve the user from `app_user_id` or the first alias that maps to `rc_app_user_id`.
   No match → mark the event `unmatched` and stop.
4. Upsert `(source = 'revenuecat', external_id = original_transaction_id ?? transaction_id)`:
   - Apply only if `event_timestamp_ms >= last_event_at` (monotonic guard).
   - `expires_at = to_timestamp(expiration_at_ms)`; a stale event must never shorten it.
   - Status per the table above. `CANCELLATION` keeps access active but sets
     `auto_renew = false`.
5. Commit and mark the event `processed`.

**Resolution query**

```sql
SELECT EXISTS (
  SELECT 1 FROM user_entitlements
  WHERE user_id = ?
    AND entitlement = 'pro'
    AND status IN ('active', 'grace')
    AND (expires_at IS NULL OR expires_at > now())
);
```

Rows are never deleted on expiry; history stays for audit and support.

**Out-of-order and duplicates**
- `event_timestamp_ms` is the ordering authority; older events never overwrite newer state.
- Expiry is the access authority: a late `CANCELLATION` must not cut access short.
- Nightly reconciliation calls RevenueCat's REST API
  (`GET /v1/subscribers/{app_user_id}`), compares `entitlements.pro.expires_date` with the
  table, and alerts on mismatch.

**Security**
- Constant-time bearer comparison; reject missing tokens.
- `billing_events.payload` is DB-only, access-restricted, and purged after a retention window.
- Rate-limit the endpoint; optionally allow only RevenueCat's published IPs.

**Test matrix**

- [ ] initial purchase → active
- [ ] renewal → expiry extended
- [ ] cancellation → still active, `auto_renew = false`
- [ ] expiration → expired
- [ ] refund → revoked immediately
- [ ] billing issue → grace, then expiration
- [ ] duplicate event → no change
- [ ] out-of-order (expiration then an older renewal) → no downgrade
- [ ] sandbox event → no production grant
- [ ] transfer between accounts → old user loses, new user gains
- [ ] unmatched anonymous purchase → queued, not granted
- [ ] webhook with a bad token → 401

---

## 13. Open decisions for you

1. **Tier count at launch:** one Pro (recommended) or Pro + Patron immediately?
2. **Price:** $3.99/$29.99 (recommended) vs $2.99/$19.99 founder price vs $4.99/$39.99?
3. **Launch surface:** web-first with Stripe, or wait to launch web + mobile together?
4. **Billing glue:** RevenueCat (faster, revenue share) or native receipts (cheaper, more work)?
5. **First power feature:** stats dashboard, alert controls, or list tools? (MaxDiff decides.)
6. **Founder lifetime:** yes (cash now, liability later) or no?
7. **Does the FAQ's "completely free" promise get a date-limited change or an immediate
   rewrite?** (Recommended: immediate rewrite at P0, before any price exists.)

Once these are answered, this plan can be split into implementation plans per repo
(`bingewise-web` pricing page + entitlement hook, REST-API entitlement service, mobile
billing/entitlement repository).
