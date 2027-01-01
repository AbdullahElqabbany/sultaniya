# Handoff, 31 December 2026

Read `CLAUDE.md` first, then `BUILD.md`, then this file. The owner is going to play the game, so never print or describe a story file. Have a helper do any story work.

## Where things stand

The new version is on main and live at https://abdullahelqabbany.github.io/sultaniya/. All the changes the owner asked for after the first play test are in. `node test.js` passes every check (44,000 games, nobody stuck). The page itself played 150 full games in a browser with no errors.

| Player | Wins on easy | Wins on hard | Target |
| --- | --- | --- | --- |
| Always the worst choice | 0%, lost by chapter two | 0%, lost by chapter two | met |
| Pleases one group only | under 1% | 0% | met |
| Random | under 1% | under 1% | met |
| Careful, with some mistakes | 51% | 18% | easy 45 to 55% is met, hard 20 to 30% is not |
| Balances everyone | 95% | 61% | can win, met |
| Balances everyone, never sins | 78% | 9% | can win, met |

## To do next, in this order

1. **Read the English story from start to finish** (helper). Nobody has done that since the last cuts. Look for short choice labels that are no longer clear, and text that refers to something that was cut. Fix without describing it, and give scene ids only.
2. **Make hard a little easier.** Careful players should win 20 to 30%. `caliph` and `family` run out first. In tests, starting `caliph` at 7 on hard gave 24%. Keep every hard start at or under the easy start.
3. **Cut about 100 words from a full game.** It is about 3,100 words by the count in `test.js`. The target is under 3,000.
4. **Write the Arabic story.** The owner has said yes to this. Do it after steps 1 to 3, so nothing is translated twice. The steps are in `BUILD.md` under "Adding Arabic". The Arabic menu text in `ui.json` is done. Verses and hadith must use the original Arabic wording copied from a source, never translated back from English. Give the owner those scene ids for checking. The language button appears once `ar` is added to the list in `ui.json`.
5. **Later, only when the owner asks:** versions for girls and for different age groups.

After each step, run `node test.js`, look at the page, push to main, and send the owner the link.

## What the owner decided

- One warning for sin and one for harshness. One crisis for each visible score.
- Short chapters, harsher consequences, and a less forgiving game.
- Family is a visible score like the others, in the spirit of Yes, Your Grace. At zero it loses the game.
- After a loss, easy can restart the chapter. Hard starts from the beginning.
- People can be hurt, jailed or killed, but never in graphic detail.
- The look and feel follow ayatulquran.com and the scholars map (asaneed.net/map): the shapes, the frames and the quick response, with the game's own colors.
- On wide screens the story is on the left and the decisions are on the right. Arabic is the other way round.
- The Arabic page must be fully in Arabic.
- Publishing does not wait for the check of the religious lines, but the owner needs the list below.

One thing was never cleared up: the owner mentioned "a vision board" and "New Year's goals". The game now shows "Goals for this year" at the start of each chapter, which may be what they meant.

## Religious lines for someone to check

No hadith, verse or ruling was added. Every line that was kept comes from the first version of the story.

| Kind of change | Scene ids |
| --- | --- |
| Shortened | c1_friday, c1_gift, c1_raid, c1_letter, c2_prisoners, c3_audience (one answer also reworded), c3_death, c3_history, c4_shaykh, c4_plot, c5_count, c5_last, c5_winter, c5_history |
| Moved and shortened | c3_order, c5_eve, lose_zeal |
| Moved | lose_spots, lose_river, win_gate, win_river |
| Choices in a new setting | c4_shaykh |
| New text that touches on a religious matter | crisis_ulama, crisis_treasury, warn_spots, lose_letter, lose_ulama, lose_plot, c3_recap, c4_recap |
| Dropped with their scene | c1_dinner, c1_close, c2_night, c3_night, c4_night, c3_camp, c3_qadi, c3_chains, c4_donor, c5_oldman, c5_seal, c5_books |

## Checking the page without spoilers

Copy `index.html`, `ui.json` and `fonts/` to a folder outside this repo. Run `node demo.js <that folder>/story.en.json` to make a story with placeholder text, and serve that folder. Every screen can then be looked at safely. For right to left, also make `story.ar.json` with `node demo.js <file> ar` and add `ar` to the list in that copy of `ui.json`.
