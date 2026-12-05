# The Blaugrana Simulator

A fan-made FC Barcelona sporting director simulator built with Next.js App Router and React.

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Visit [the simulator](http://localhost:3000). The landing page is at `/home` and director sign-in is at `/login`. Existing links to `/index.html`, `/home.html`, and `/login.html` redirect to their corresponding routes.

For production, run `npm run build` followed by `npm start`. Run the tests with `npm test`. The committed transfer snapshot supports normal gameplay without an API key.

Profiles and career stats are stored in the browser. Serving the app from the same origin preserves existing profiles and sessions. Passwords for new profiles are hashed locally, and existing profiles upgrade on their next successful sign-in. Use HTTPS or localhost for profile sign-in and creation.

## How to play

1. Open the simulator at `/` and play as a guest or sign in with a director profile.
2. Enter your name and set a transfer budget (€0M–€300M).
3. Complete five tasks in order:
   - **Shirt sponsor** — pitch deals with a success probability
   - **Sell players** — full 2025–26 squad listed
   - **Loan players** — optional
   - **Sign players** — browse targets with **% likelihood to join**
   - **Set formation** — pick a system and assign your XI
4. Simulate the 2026–27 La Liga season and share your results.

## Data

The transfer market uses API-Football / API-Sports current squad rosters for 67 configured clubs. The playable Barcelona squad remains curated for gameplay. The generated snapshot lives in `public/data/football-data.json`. The transfer market loads it on demand. The curated squad, formations, and fallback players live in `lib/data.js`.

Use Node.js 22 or newer to refresh from any platform:

```bash
node tools/fetch-football-data.mjs
```

Enter your API-Football key at the hidden terminal prompt. It is used in memory for the `x-apisports-key` header and is never saved in source files, caches, or the generated browser data. Automated jobs can supply `API_FOOTBALL_KEY` through their secret environment configuration.

```bash
node tools/fetch-football-data.mjs --check  # Check key access and quota only
node tools/fetch-football-data.mjs --force  # Refresh even if rosters are cached
```

The PowerShell wrapper `tools/fetch-football-data.ps1` runs the same importer. Roster responses are cached for 24 hours under `tools/.cache/` (ignored by Git). A normal uncached refresh makes one status call, 67 squad calls, and two featured-player profile calls, spaced at least 6.5 seconds apart. The importer checks API errors, quota, team IDs, and roster completeness. It writes the new snapshot atomically only after every team succeeds; failed runs preserve the previous database and can reuse completed cache entries.

API-Football's squad endpoint supplies player IDs, names, ages, shirt numbers, and broad position groups. Featured player profiles supply full names, aliases, and nationalities for Anthony Gordon and Karim Adeyemi. Detailed positions, other nationalities, and gameplay values are retained from matching local player metadata when available. Other positions and values are estimates, and missing nationality is shown as `—`. These estimates are marked in each record; source and refresh metadata are included in the snapshot’s `metadata` object. The snapshot uses API-Football player IDs to deduplicate players and does not mix current rosters with stale fallback entries. Players already in the curated starting squad are excluded; other players returned in Barcelona’s API roster remain available as transfer targets, with the source club label preserved. This includes Gordon and Adeyemi in the current snapshot.

The market searches the entire database by name, alias, or club, ignoring accents and punctuation. Results display 80 at a time with a **Load more players** button. Changing search or position resets the visible batch without limiting which players can be found.

API reference: [API-Football v3 documentation](https://www.api-football.com/documentation-v3).

## Disclaimer

Unofficial fan project. Not affiliated with FC Barcelona. Player values and probabilities are approximate for gameplay only.
