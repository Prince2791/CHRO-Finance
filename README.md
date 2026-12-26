# CHRO Finance: The CHRO's Call

An online simulation for HR leaders (IIM Visakhapatnam). Each participant is the CHRO of
Kaveri Foods Ltd (fictional) and makes six calls with sliders. The financial statement
updates as they move; people consequences appear only after they commit, with a
Business and a People score out of 10 per call.

| Call | Topic | Participant sets |
| --- | --- | --- |
| 1 | Income statement | Pay rise and training budget against a ₹55 cr PAT target |
| 2 | Balance sheet | Gratuity salary-growth assumption and cash put into the gratuity trust |
| 3 | Cash flow | Union bonus now, bonus in Q1, hiring freeze |
| 4 | Ratios | Split of a ₹4 cr incentive pool, weight on revenue per employee |
| 5 | Break-even (CVP) | Programme format and fee per seat |
| 6 | Activity-based costing | HR charging method and retention spend in Sales |

A feedback form follows the six calls. Responses go to a Google Sheet.

## Files

- `index.html` – the game and the instructor view (`index.html#instructor`)
- `rounds.js` – the six cases, their numbers and scoring
- `config.js` – your Google Apps Script URL and session name
- `apps-script/Code.gs` – paste into the Google Sheet's Apps Script
- `iimv-logo.png`

## Set up the Google Sheet (once)

1. In Google Drive, create a new Google Sheet, for example "CHRO Finance responses".
2. Open **Extensions > Apps Script**, delete the sample code and paste all of `apps-script/Code.gs`.
3. Change `INSTRUCTOR_KEY` at the top to a word only you know. Save.
4. **Deploy > New deployment**, type **Web app**, Execute as **Me**, Who has access **Anyone**. Authorise it.
5. Copy the web app URL (ends in `/exec`) into `API_URL` in `config.js`, and commit.
6. Optional: change `SESSION` in `config.js` for each new class, so cohorts stay separate.

Each participant gets one row in the `players` tab, updated after every call and after feedback.

If you later edit `Code.gs`, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

## Put it online

Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
The site is then at `https://prince2791.github.io/CHRO-Finance/`.

- Students: `https://prince2791.github.io/CHRO-Finance/`
- Instructor: `https://prince2791.github.io/CHRO-Finance/#instructor` (asks for the instructor key)

GitHub Pages on a **private** repository needs a paid GitHub plan. On a free plan,
make the repository public first (Settings > General > Change visibility).

## Before class

- Play one round yourself with the live URL and check that a row appears in the sheet.
- Without `API_URL` the game runs in demo mode: it works, but nothing is saved.
