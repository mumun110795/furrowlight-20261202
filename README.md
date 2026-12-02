# furrowlight-20261202

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mumun110795/furrowlight-20261202/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mumun110795/furrowlight-20261202/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**FURROWLIGHT** — one painted farm through four seasons: plant 18 beds, carry water in the soil, and fill the market board before the frost. 8 crops · 18 beds · 6 apple trees · 4 cows · 6 hens · 9 market orders · 6 upgrades · 28 days.

The farm is a set of four photographic paintings (spring blossom, summer green, autumn gold, winter snow — one composition) whose beds already carry their crops in the paint itself — and the paintings are the board: each season's eighteen beds are clickable zones registered onto that painting's own painted plots, the orchard trees and the pen likewise. The game's code draws no plants at all, only the UI a painting cannot know: a soil-moisture tint clipped to each bed (the soil darkens as it drinks), a soft hover wash, tags over every planted bed with its crop and days to go — flipping to READY with the kilograms they promise — milk and egg tags at the pen, and a full HUD with the 28-day calendar. Soil moisture carries between days, compost lifts yield and holds water, five named buyers pin premium orders to the board, and three announced trials (a crow raid, a drought, a blight) each have a priced counter in the upgrade shop. Winter rests the beds; the run is graded on coins earned, kilograms harvested, orders filled and the pen's totals.

Plain static files, no build step, no dependencies: `game/` is vanilla JavaScript ES modules and four JPEG paintings, and plays offline in a desktop browser.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Play with the mouse (tools on the bottom bar, click beds, trees and the pen) or the keyboard: 1–8 take a seed in hand, P/W/C/H switch tools, M opens the ledger, S the seed shelf, Space ends the day.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vdsf53gd&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
