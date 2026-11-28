<p align="center"><img src="docs/logo.svg" width="96" alt="Dorak logo"></p>
<h1 align="center">Dorak · دورك</h1>
<p align="center"><b>Fair rotation of household chores between housemates.</b><br>توزيع عادل لمهام البيت بين السكان.</p>
<p align="center"><a href="https://yousefkhames.github.io/dorak/"><b>Open the live demo →</b></a></p>

## Screenshots

Captured from the live site (https://yousefkhames.github.io/dorak/).

<p>
  <img src="docs/screenshots/live-desktop.png" alt="dorak desktop view" width="640">
  <img src="docs/screenshots/live-mobile.png" alt="dorak mobile view" width="200">
</p>

## The pitch

Every shared flat has the same fight: who did the dishes last, who always gets the bathroom. Dorak gives every chore an effort score and splits the work so that the total load stays even over time. The heaviest chore always goes to whoever has carried the least. Someone travelling this week? Mark them away and the rest is rebalanced. When they are back, they pick up the slack first.

No sign-up, no server, no tracking. Open it, add your housemates and chores, share the week on WhatsApp.

<p align="center">
<img src="docs/week-en-mobile.png" width="250" alt="Week board, English">
<img src="docs/week-ar-mobile.png" width="250" alt="Week board, Arabic RTL">
<img src="docs/fairness.png" width="250" alt="Fairness view">
</p>
<p align="center"><img src="docs/desktop.png" width="720" alt="Desktop layout"></p>

## Features

- **Fair rotation.** Effort points (1 to 5) times how often a chore repeats (daily, weekly, every 2 weeks, monthly). Each week the heaviest chores go to the person with the lowest running total. Nobody gets the same chore two weeks in a row unless there is no better option.
- **Away mode.** Mark a housemate away for a week. Their chores move to the others and they carry more afterwards.
- **Swap.** Move any chore to another housemate. Later weeks rebalance from that point.
- **New housemate, no catch-up.** A newcomer starts at the house average, not at zero.
- **Check-off and progress.** Tick chores, see a donut of the week's load split and a progress bar.
- **Fairness board.** Fairness score, gap between highest and lowest load, completion rate and streak per person, plus week history.
- **WhatsApp share, copy, print.** The week as clean text.
- **Export and import** your whole house as JSON. Backup, or move to another phone.
- **Arabic and English.** Full RTL layout, Arabic digits in Arabic mode. Light and dark themes. Mobile first, works on a laptop too.
- Installable as a home-screen app and opens offline after the first visit (the web fonts need a connection; a system font is used offline).

## Tech

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies at runtime. The rotation logic is a small pure module (`logic.js`) that runs in the browser and in Node, so it is unit tested directly. State lives in `localStorage`. Names are rendered with `textContent` only.

## Run it

Open `index.html` through any static server, for example `python3 -m http.server`.

## Tests

```sh
npm install      # only needed for the browser test (puppeteer-core)
./run-tests.sh
```

23 unit tests cover dates, rotation, fairness over 40 to 52 weeks with 2 to 5 housemates, away mode, swaps, imports and edge cases. A real Chrome click-through (28 checks) covers adding people and chores, ticking, persistence after reload, away, swap, week navigation, export and import, Arabic RTL, dark mode and overflow at 320 px.

## Honest limits

- **Per browser only.** Data is saved in the browser it was entered in. There is no account and no sync. Housemates see the same plan by sharing the WhatsApp text or an exported file, not live.
- **GitHub Pages is a demo host.** It is fine for trying the app, not a production service. Clearing site data erases the house, so export a backup.
- **A fairness heuristic, not a promise.** It balances effort points that you choose. If housemates disagree on how hard a chore is, the numbers will too. Individual weeks can be uneven, especially with few chores and a heavy daily one; the balance shows over several weeks.
- **No reminders or notifications** yet.
- Weeks are generated when you open them. Past weeks are kept as they were.

## License

MIT, see [LICENSE](LICENSE).


## Demo / portfolio project

Static GitHub Pages site. Data stays in your browser. Sample data is fictional and results are not professional, legal, medical or financial advice.

By Yousef Khames · من تطوير يوسف خميس
