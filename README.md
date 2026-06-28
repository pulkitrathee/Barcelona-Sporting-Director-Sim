# The Blaugrana Simulator

A fan-made FC Barcelona sporting director simulator inspired by [The Clearlake Simulator](https://clearlakesimulator.netlify.app/).

## How to play

1. Open `index.html` in a browser (or serve the folder locally).
2. Enter your name and set a transfer budget (€0M–€300M).
3. Complete five tasks in order:
   - **Shirt sponsor** — pitch deals with a success probability
   - **Sell players** — full 2025–26 squad listed
   - **Loan players** — optional
   - **Sign players** — browse targets with **% likelihood to join**
   - **Set formation** — pick a system and assign your XI
4. Simulate the 2026–27 La Liga season and share your results.

## Data

The Barcelona squad remains curated for gameplay. The transfer market is generated from TheSportsDB roster data and stored in `js/generated/football-data.js`, keeping `js/data.js` small.

Refresh the generated market with:

```powershell
.\tools\fetch-football-data.ps1
```

The API does not provide current market values, so transfer values are gameplay estimates derived from available signing/wage/player metadata. Join likelihood is generous (45-95%) except Real Madrid players, who cannot be signed.

## Local server (optional)

```bash
npx serve .
```

Then open the URL shown in the terminal.

## Disclaimer

Unofficial fan project. Not affiliated with FC Barcelona. Player values and probabilities are approximate for gameplay only.
