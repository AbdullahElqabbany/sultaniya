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

The result of a choice opens in a window over the scene, and short link lines join the scenes. After one crisis, a normal scene or a budget comes before the next. In simulated games this moved the win rates by about a point on easy and up to three on hard.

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
- The look started from ayatulquran.com and was then made much simpler. See "Screens" in `BUILD.md`.
- The Arabic page must be fully in Arabic, short and direct, the way a native speaker would say it.
- Every named person is introduced the first time the player meets them, and has a title or relation at the first mention on each screen. A title never gives something away early.
- Sharing out money and men, and asking for advice, are explained for people who do not play games.
- The owner checks every changed religious line personally, so send the scene ids. Nothing in the games may say that they are early versions or need a check.
- No scrolling, and no text all around: the page holds the story, and decisions, advice, the chest and results open in windows.

One thing was never cleared up: the owner mentioned "a vision board" and "New Year's goals". The game now shows "Goals for this year" at the start of each chapter, which may be what they meant.

## Checking the page without spoilers

Copy `index.html`, `ui.json` and `fonts/` to a folder outside this repo. Run `node demo.js <that folder>/story.en.json` to make a story with placeholder text, and serve that folder. Every screen can then be looked at safely. For right to left, also make `story.ar.json` with `node demo.js <file> ar` and add `ar` to the list in that copy of `ui.json`.
