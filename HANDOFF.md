# Handoff, 1 January 2027

Read `CLAUDE.md` first, then `BUILD.md`, then this file. The owner is going to play the game, so never print or describe a story file. Have a helper do any story work.

## Where things stand

The second version is on main and live at https://abdullahelqabbany.github.io/sultaniya/. The English story has been read from start to finish, fixed and trimmed. Repeated text was cut after the owner asked for it. A full game is about 3,200 words. `node test.js` passes every check, and 60 full games were clicked through on the page at phone and desktop size with no errors.

The owner agreed to these win rates. They are for simulated players who guess what a choice will do, and are usually off by about one point per score. The players in `test.js` see the exact result before they pick, so they win more often.

| Player | First try | Within five tries |
| --- | --- | --- |
| Easy | about 57 to 62% | about 92% |
| Easy, always honest | 40% | 77% |
| Hard | 22% | 73% |
| Hard, always honest | 7% | 31% |

They were set against similar games. About half of the players who got going in Yes, Your Grace finished it (Steam achievements). In Slay the Spire 2, 16% of runs on the lowest difficulty are wins (the developer's May 2026 newsletter).

## To do next, in this order

The English wording was refined by another LLM and merged, with six lines fixed afterwards.

The Arabic story was written again from scratch, from notes on what happens, after readers said the old one sounded like Google Translate and left out explanations. No real reader has tried the new one yet. Edit `story.ar.json` directly. Never rebuild it from older source files, and never translate new lines: see "Adding Arabic" in `BUILD.md`.

A tester who played in English said the game is fine, so change the English only for real mistakes.

The result of a choice now leads into the next scene on the same screen, and short link lines join the scenes. After one crisis, a normal scene or a budget comes before the next. In simulated games this moved the win rates by about a point on easy and up to three on hard.

1. **Hear what a native reader says about the new Arabic**, and fix those lines first.
2. **Ask the owner about three scenes** where the outcome may teach the wrong lesson. They are in the private notes outside this repo, which give away the story. Ask only after the owner has played.
3. **Ask the owner about causes the English leaves out**, mostly in the crisis scenes: crisis_treasury, crisis_garrison, crisis_people, crisis_ulama, crisis_caliph.
4. **Later, only when the owner asks:** versions for girls and for different age groups.

Known and left alone: in about 4% of games one recap line shows again in the next recap.

After each step, run `node test.js`, look at the page, push to main, and send the owner the link.

## What the owner decided

- One warning for sin and one for harshness. One crisis for each visible score.
- Short chapters, harsher consequences, and a less forgiving game.
- Family is a visible score like the others, in the spirit of Yes, Your Grace. At zero it loses the game.
- After a loss, easy can restart the chapter. Hard starts from the beginning.
- People can be hurt, jailed or killed, but never in graphic detail.
- The look and feel follow ayatulquran.com and the scholars map (asaneed.net/map): the shapes, the frames and the quick response, with the game's own colors.
- On wide screens the story is on the left and the decisions are on the right. Arabic is the other way round.
- The Arabic page must be fully in Arabic, short and direct, the way a native speaker would say it.
- Every named person is introduced the first time the player meets them, and has a title or relation at the first mention on each screen. A title never gives something away early.
- Sharing out money and men, and asking for advice, are explained for people who do not play games.
- Publishing does not wait for the check of the religious lines, but the owner needs the list below.

One thing was never cleared up: the owner mentioned "a vision board" and "New Year's goals". The game now shows "Goals for this year" at the start of each chapter, which may be what they meant.

## Religious lines for someone to check

No hadith, verse or ruling was added. Every line that was kept comes from the first version of the story.

A scholar should look at these first: c1_raid, c3_audience, c3_history, c4_plot, c5_eve, c5_last.

| Kind of change | Scene ids |
| --- | --- |
| Shortened | c1_friday, c1_gift, c1_raid, c1_letter, c2_prisoners, c3_audience (one answer also reworded), c3_death, c3_history, c4_shaykh, c4_plot, c5_count, c5_last, c5_winter, c5_history |
| Moved and shortened | c3_order, c5_eve, lose_zeal |
| Moved | lose_spots, lose_river, win_gate, win_river |
| Choices in a new setting | c4_shaykh |
| New text that touches on a religious matter | crisis_ulama, crisis_treasury, warn_spots, lose_letter, lose_ulama, lose_plot, c3_recap, c4_recap |
| Dropped with their scene | c1_dinner, c1_close, c2_night, c3_night, c4_night, c3_camp, c3_qadi, c3_chains, c4_donor, c5_oldman, c5_seal, c5_books |
| Reworded or trimmed in the read-through | c1_friday, c1_raid, c2_prisoners, c3_audience, c3_order, c4_shaykh, c4_plot, c4_road, c4_history, c5_eve, c5_last, c5_history, crisis_ulama, warn_spots, lose_spots |
| Shortened when repeats were cut | c5_eve (check this one first), c4_shaykh, c5_winter, c3_audience, c1_raid, c1_gift, c1_history, the five recaps (one shared line), lose_treasury, lose_ulama, lose_spots, lose_zeal |
| Names given a title or relation beside religious content (the religious wording itself did not change) | c3_order, c3_history, c4_shaykh, c5_last, c5_history, and c3_death in the Arabic |
| In the new Arabic: every line around religious wording is new. The 16 verses, hadith, rulings and quoted reports themselves are word for word as before | c1_gift, c1_raid, c2_prisoners, c3_audience, c3_order, c3_history, c4_shaykh, c4_plot, c4_history, c5_eve, c5_last |
| In the English: link lines or small changes beside religious content | c1_letter, c3_audience, c3_order, c4_shaykh, c5_eve, c5_last |
| In the Arabic: a verse | c5_eve |
| In the Arabic: a hadith, shortened from the source | c1_gift |
| In the Arabic: reports and sayings | c5_eve, c3_audience, c4_plot (paraphrased, original wording not found) |
| In the Arabic: rulings given by meaning | c1_raid, c3_order, c5_last |

## Checking the page without spoilers

Copy `index.html`, `ui.json` and `fonts/` to a folder outside this repo. Run `node demo.js <that folder>/story.en.json` to make a story with placeholder text, and serve that folder. Every screen can then be looked at safely. For right to left, also make `story.ar.json` with `node demo.js <file> ar` and add `ar` to the list in that copy of `ui.json`.
