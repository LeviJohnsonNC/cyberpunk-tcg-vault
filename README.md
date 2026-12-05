# Cyberpunk TCG Vault

Repo: `cyberpunk-tcg-vault`. A Night City-styled collection tracker, price book (USD or CAD) and deck builder for the **Cyberpunk Trading Card Game** (WeirdCo × CD PROJEKT RED, set *Welcome to Night City*).

- **Collection:** the full card database (152 cards, every printing) with search, sort and filters (colour, type, rarity, cost, sell tag) and one-click quantity edits.
- **Price book:** TCGplayer market prices in USD or CAD (toggle in the header), with value by rarity and colour, a price-confidence flag on every card, trade-binder extras and CSV export.
- **Deck builder:** pick a three-Legend crew and see per-colour RAM limits enforced live. It checks 40-50 card decks, the 3-copy cap and the 7-card sideboard, and shows the cost curve, sellable count, which cards you own versus need, and the CAD cost to finish the deck.
- **Build from my cards:** in Deck Builder, generate legal decks from your collection, steer by colour, playstyle, or key cards, and see priced upgrades. Signed-in users can refine a build with AI. The server validates the proposed list against deck rules and owned copies.
- **Meta:** read the weekly Constructed briefing, browse Night City Showdown results, compare those results with trends from public deck builds, and search 19 deck guides. Guides show how much of the list you own and the estimated cost to finish it.
- **Music:** an optional soundtrack player (never autoplays). Tracks live in `public/music/`, listed in `src/lib/playlist.ts`.
- **Demo mode:** try everything with a sample collection, no sign-in, nothing saved.
- **Feedback:** an in-app form (stored in Supabase) plus a How it works page.
- **Upgrade planner:** from the Deck Builder, a collection auto-build or a freshly logged starter, see up to three legal upgrade options (Strongest, Fewest changes, Best value) for a $0, $10, $25 or custom budget in USD or CAD: cuts, adds, owned vs to-buy copies, the price basis and the cost to finish the deck. Lock cards to keep them. Read-only, no sign-in or AI needed.
- **Starter decks:** "I own The Heist / Embracing Power" logs the whole box (3 Legends + 40 cards, Retail or Beta printing) in one step, from the official WeirdCo decklists.
- **Add cards:** search, scan with the live camera, or upload photos. Photo scans use the printed collector number and set code to suggest an exact printing. Review the suggestions before saving and choose a printing for any ambiguous matches.
- **Accounts:** email magic-link login through Supabase, with per-user collections and decks protected by row-level security. Without Supabase configured, the app runs in local mode (browser storage).

> Unofficial fan project. Not affiliated with WeirdCo or CD PROJEKT RED. Card data and images come from the official Cyberpunk TCG card database (netdeck.gg). Prices come from TCGplayer via the [tcgcsv.com](https://tcgcsv.com) daily mirror.

## Stack

| Piece | Tech |
| --- | --- |
| Front end | React 19 + Vite + TypeScript, hand-rolled CSS on shared tokens (`src/theme.css`, see `docs/design-system.md`) |
| Auth + data | Supabase (Postgres + RLS) |
| Photo scan | Vercel serverless function (`api/scan.ts`) → OpenRouter vision model |
| Card, price and community deck data | Daily GitHub Actions refresh committed to `src/data/`. The refresh logs the five most popular community crews without a curated list. |

## Run locally

```bash
npm install
npm run dev            # http://localhost:5173 (uses .env.production values for Supabase if no .env.local)
node scripts/sync-data.mjs   # refresh cards + prices + FX + community deck statistics
node scripts/sync-community-meta.mjs   # refresh community deck statistics in Meta
```

To test photo scanning locally, use `vercel dev` with the server env vars below.

## Validation and browser support

```bash
npm run check            # lint, unit tests, typecheck and production build
npm run check:budget     # static entry imports: <=285 kB gzip JS, <=35 kB gzip CSS
npx playwright install chromium
npm run test:browser     # isolated local-mode build, desktop and phone checks
```

Browser tests cover keyboard navigation, forced-colors focus, axe accessibility across eight screens, missing artwork, dialog focus restoration, and worker calculation/retry flows. They do not connect to a cloud account. To use a preinstalled Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its absolute path. GitHub Actions runs these checks on pull requests; Vercel also runs unit tests and the bundle budget before deployment.

Support targets maintained Chrome, Edge, and Firefox releases and Safari 18+. Newer optional rendering features must degrade gracefully. Secondary screens load on demand, and deck suggestions run in cancellable workers so they cannot block typing or navigation. See `CLAUDE.md` for implementation constraints.

## Deploy (one-time setup)

### 1. Supabase
1. Create a project at supabase.com.
2. **SQL Editor → New query**: paste [`supabase/schema.sql`](supabase/schema.sql) and run it. Existing projects upgrade by running the files in [`supabase/migrations/`](supabase/migrations) in order (`002_ai_usage.sql` adds the AI refinement counter; `003_global_caps_feedback.sql` adds site-wide AI caps and the feedback table; `004_move_copies.sql` adds the atomic `move_copies` function used to assign a printing to copies. Until 004 runs, moving copies in cloud mode shows a "needs migration 004" message and changes nothing; `005_deck_shares.sql` adds unlisted deck share links and removes the unused public-deck read policy).
3. **Authentication → URL Configuration**: set **Site URL** to `https://www.cyberpunkvault.com/` and add the same URL under **Redirect URLs**. The bare domain redirects to `www`. Keep any existing Vercel or localhost entries you still use for testing.
4. *(Optional) Google sign-in:* create an OAuth client in Google Cloud (see "Google sign-in" below), then **Authentication → Sign In / Providers → Google**: enable it and paste the Client ID and Secret. The "Continue with Google" button appears automatically once the provider is on.
5. Copy the **publishable/anon key** into `.env.production` (`VITE_SUPABASE_ANON_KEY`). It's public by design. Keep the secret/service-role key out of git.

### 2. Vercel
1. **Add New → Project → Import** this GitHub repo. The framework preset (Vite) is detected from `vercel.json`.
2. **Settings → Environment Variables** (Production + Preview):

| Name | Value | Notes |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | `sk-or-…` | Server-only key for photo scan, deck refinement, and Ask Coach lessons. |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key | Verifies logins and counts scans. Server-only. |
| `SUPABASE_ANON_KEY` | Supabase publishable key | Optional. Used by the `/d/<token>` link preview, which only calls `get_shared_deck`. Falls back to the service key. |
| `OPENROUTER_MODEL` | `google/gemini-2.5-flash` | Optional. Any OpenRouter vision model. |
| `SCAN_DAILY_LIMIT` | `25` | Optional. Scans per user per day. |
| `COACH_MODEL` | `google/gemini-3.8-flash` | Optional. Explains the engine’s turn plan for signed-in players. The local plan also works offline. |
| `COACH_DAILY_LIMIT` / `COACH_GLOBAL_DAILY_LIMIT` | `30` / `150` | Optional. Per-user and shared daily lesson allowances. Uses the existing AI usage counters. |
| `DECK_MODEL` | `anthropic/claude-sonnet-5.5` | Optional. OpenRouter model for AI deck refinement. |
| `DECK_DAILY_LIMIT` | `3` | Optional. AI refinements per user per day (about $0.02 each on the default model). |
| `UNLIMITED_EMAILS` | `you@example.com` | Optional. Comma-separated accounts that skip all AI limits. Keep it out of git. |
| `REFINE_GLOBAL_DAILY_LIMIT` | `40` | Optional. Site-wide AI refinements per day, so traffic spikes can't drain your OpenRouter credit. |
| `SCAN_GLOBAL_DAILY_LIMIT` | `300` | Optional. Site-wide photo scans per day. |

3. Deploy. Pushes to `main` redeploy automatically, including the daily data-sync commits.
4. *(Optional)* Enable **Web Analytics** in Vercel to count visits and screen views. Redeploy if the tracking script is unavailable after enabling it.

### 3. GitHub Actions
`.github/workflows/sync-data.yml` refreshes cards, prices, the USD→CAD rate and community deck statistics daily. The Meta Overview counts one entry per public Constructed deck updated in the latest 30 calendar days (UTC), using the three Legends and crew colours in the official Community Decks feed. The Deck Guides popularity sort counts how often each exact three-Legend crew appears in that same sample. A failed community refresh leaves the last successful snapshot available. Make sure **Settings → Actions → General → Workflow permissions** is set to **Read and write** so the bot can commit.

### Weekly Showdown results

Use a clean checkout of the [Night City Meta source](https://github.com/nikiva-dev/night-city-meta) and the date range from its published weekly report. Import each completed week with its report ID, start date and end date.

```bash
node scripts/import-showdown-meta.mjs /path/to/night-city-meta w3:2026-11-28:2026-12-04
```

The import records the source revision, preserves other weeks, and matches each exported crew to three distinct Vault Legends. Check the reported list coverage and the verified crew counts in Tournament Results before writing the next briefing in `MetaOverview.tsx`.

The same sync retains daily USD quotes by exact printing for the Price Book trend and card drawer. To backfill, extract the dated [TCGCSV archives](https://tcgcsv.com/faq) and pass their date directories to `node scripts/backfill-daily-prices.mjs <YYYY-MM-DD directory> ...`. The backfill matches Cyberpunk quotes by TCGplayer product ID and finish.

## Google sign-in

1. Google Cloud Console → **APIs & Services → OAuth consent screen**: set up an External app (name, support email). Scopes: `openid`, `email`, `profile` only. Then **Publish app**: these basic scopes need no Google review, and while the app is left in Testing, only listed test users can sign in.
2. **Credentials → Create credentials → OAuth client ID → Web application**
   - Authorized JavaScript origins: `https://www.cyberpunkvault.com`
   - Authorized redirect URIs: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Paste the Client ID and Client Secret into Supabase → Authentication → Providers → Google, and enable it.

## How pricing works

Two separate questions, two functions in `src/lib/data.ts`:

**What is a copy I own worth?** (`valueHolding`, used by Collection, the card drawer and the Price Book)
- **Market**: TCGplayer's market price for that exact printing.
- **Beta proxy**: a Retail printing with only a higher listing (or none) is valued at its verified Beta twin's market price. Twins are the same card, rarity and collector number in the paired set (e.g. The Heist Retail #011 and Beta #β011), derived by the generator. The UI names the source printing.
- **Low listing**: no market price for that printing, so its own cheapest listing.
- **Unpriced**: none of the above. Promos, event and Nova Rare printings never borrow another printing's price. Totals show the priced subtotal plus the number of unpriced copies.

The Price Book trend uses exact-printing market quotes with today’s quantities. Each day shows its own coverage. The change compares the copies with quotes on both the earliest comparable day in the window and the latest snapshot.

**What would one playable copy cost to buy?** (`acquireQuote`, used by the Deck Builder, Deck Guides, auto-build suggestions, Refine and the Upgrade Planner)
- The cheapest direct quote on a named printing: any market price beats any listing. The estimate names the printing, its basis and the TCGplayer link. Valuation proxies never count.
- Partial estimates read like "$12.40 USD + 2 unpriced copies". "Nothing to buy" only means zero missing copies, and incomplete estimates never rank as cheapest to finish.

Feed rules (`scripts/price-build.mjs`): a printing is matched to a TCGplayer row by set and collector number. If two different rows (e.g. Normal and Foil) share that key, the catalog has no finish data to choose with, so the printing stays unpriced and the sync logs it. Mid price is not used. USD is converted to CAD with the daily rate from open.er-api.com.

## Data model

- `collection_items`: one row per user × printing (`card_slug`, `printing_id`, `qty`, `note`)
- `decks`: legends (`text[]`), cards and sideboard (`jsonb` slug → qty). Owner-only; `is_public` is unused.
- `deck_shares`: one frozen snapshot per saved deck behind a random token. Written only by `publish_deck_share`; read publicly only through `get_shared_deck(token)` (name, Legends, main deck, sideboard, date). Owners can read and revoke their own; deleting the deck deletes the share.
- `scan_usage`: per-user daily scan counter, written only by the server function
- `ai_usage`: per-user, per-feature daily AI counter (`bump_ai_usage`), written only by the server function
- `ai_global_usage`: site-wide daily AI counter per feature (`bump_ai_global`), server only
- `feedback`: in-app feedback; anyone can insert, nobody can read through the API (use the Table Editor)

## Project layout

```
docs/design-system.md    Afterlife design language (read before UI changes)
CLAUDE.md                agent instructions
api/scan.ts              photo-scan function (auth, rate limit, OpenRouter, fuzzy match)
api/refine-deck.ts       AI deck refinement (auth, limit, OpenRouter, repair + validate)
api/_deckrules.ts        server copy of the deck rules and the repair step
api/_aiguard.ts          site-wide daily AI caps and the unlimited-accounts check
api/_cards.ts            generated card-name list for the scanner
api/_carddata.ts         generated card stats and text for the server (scripts/gen-api-data.mjs)
scripts/sync-data.mjs    card DB + TCGplayer + FX sync
scripts/decks_src.py     recommended deck lists + legality checks (writes src/data/decks.json)
scripts/deck_notes.json  recommended deck write-ups and sources
src/curated/             hand-curated card ratings for the auto-builder
src/data/*.json          generated card, price and deck data
src/lib/                 data helpers, Supabase client, store (local and cloud)
src/views/               Collection, PriceBook, DeckBuilder, MetaIntel, AddCards
supabase/schema.sql      tables, RLS policies, AI counters, feedback
supabase/migrations/     upgrades for existing projects
public/imports/          sample collection (one-click import)
```
