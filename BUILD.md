# Build instructions

Tarsus is a browser game on GitHub Pages. You are a governor, and you try to keep your post to the end of the last chapter.

Follow the no-spoiler rules in `CLAUDE.md`.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page, its CSS and its JavaScript. No framework, no build step, no dependencies |
| `story.en.json` | The story in English, with all scenes and numbers |
| `ui.json` | All button and menu text in English and Arabic, and the list of finished stories and languages |
| `fonts/` | Amiri for the story and Readex for the controls. Both are free fonts under the Open Font License |
| `test.js` | Checks the story files and plays thousands of games. Prints only counts and scene ids |
| `demo.js` | Makes a placeholder story, to look at every screen without spoilers |

Load files with relative paths so the game works under a GitHub Pages subfolder.

## Winning and losing

- **Win:** still be governor at the end of the last chapter.
- **Lose:** any visible score hits zero, in any chapter. Losing the post loses the game, even for a good reason.
- **Lose:** too many sins, or too much harshness without knowledge. These two scores are hidden.
- **One warning each.** The first time a visible score gets low, a crisis scene comes and gives one chance to fix it. The first time a hidden score gets high, a character says something. There is no second warning.
- After a crisis, a normal scene or a budget comes before the next crisis, unless the year is about to end.
- The warning always comes first. If one choice would take a score from safe to lost, the page holds it one point short and plays the warning.
- Every choice that pleases one group costs something with another. Pleasing one group all the time must lose.
- Doing the right thing can be survived, but it takes timing, advice, trust or money saved up first.

## Levels

Easy starts with higher scores and warns earlier. Hitting zero loses on both. After a loss, easy can restart the chapter. Hard starts again from the beginning.

## Length

Five short chapters. Text is short, clear and never says the same thing twice. Each chapter has a goals card, a budget, three or four decisions, a history page and a recap. A full game is about 18 decisions and about 3,200 words of reading. Being clear comes before being short: nothing turns up without the reader knowing what it is and where it came from.

## Screens

1. **Title.** The name, New game on easy or hard, and Continue if there's a save.
2. **Goals card.** At the start of each chapter: its number and name, and the goals for that year. The first one also gives the goal of the whole game.
3. **Budget.** Limited money and men for the season. The player picks which projects get them before trouble comes. A short explanation for people who don't play games is open in the first chapter and folded after that.
4. **Scene.** Title, text, then the people you can ask, then the choices. There is time to ask one person per scene.
5. **Result.** After a choice: what happened, a character's reaction, and the changes in scores, money and men. Never "right" or "wrong". It leads straight into the next scene, above it on the same screen. Before a history page, a recap, a new chapter or an ending it has its own page.
6. **Crisis.** Looks different from a normal scene.
7. **History.** A slightly different look, with its `sources` as links.
8. **Recap.** Kept short: what came of the decisions, which goals were met, and each score's total change. At most five paragraphs show. Folded parts hold the detail: the rest of what happened, the scenes behind each change, and how the city, the scholars and the caliph see you now.
9. **Ending.** Win or lose, why, what kind of man you were, which ending it is and how many you haven't seen.

The top row always shows the chapter number, a progress bar with one part per chapter, the visible scores, and the money and men left.

## Look

The shapes follow ayatulquran.com, with this game's own warm colors.

- The story sits on a page with a printed frame: a strong line outside and a fine one inside. A crisis has a red frame. A history page has one light line.
- Buttons are floating white pills with a soft shadow and no border. The main button, such as Continue, is a dark filled pill.
- What people say sits in a tinted passage with round corners.
- Amiri for the story at 21px, Readex for everything else. Lines are about 65 characters wide.
- On wide screens (900px and up) the questions and choices sit in a second column and stay in view. On phones they go under the page.
- Warm paper background with dark ink, and a dark mode that follows the system setting.
- Full width buttons, easy to tap. They work with the keyboard, and text meets normal contrast rules.
- No pictures of people.
- The layout works left to right and right to left. Use logical CSS (`margin-inline-start`, `text-align: start`), never `left` or `right`. Arabic uses Arabic numerals (١٢٣), set by `numbers` in `ui.json`.

## Story format

`text`, `say`, `out` and `goal` are always lists of paragraphs, even with one paragraph. Names, labels, `about` and the text of a goal are plain strings. `**bold**` is the only formatting.

Top level:

| Field | Meaning |
| --- | --- |
| `title`, `start` | The game's name and the first scene id |
| `goal` | The goal of the whole game, shown on the first goals card |
| `visible`, `labels` | The scores the player sees, in order, and their names |
| `levels` | `easy` and `hard`. Each has `scores` (starting values for every score, hidden ones too), `warnAt` (a visible score at or under this starts its crisis) and `money` (added to each season's income) |
| `season` | `{"money": {"base": 1, "from": "treasury"}, "men": {"base": 1, "from": "garrison"}}`. Each season brings `base` plus half that score, rounded down. Money carries over. Men are counted fresh |
| `watch` | One entry per score that can lose the game: `score`, `warn` (crisis scene id), `lose` (ending id). Hidden scores also have `warnAt` and `loseAt` |
| `chapters` | By number: `name`, and `goals`, a list of `text`, `if`, `met` and `missed` |
| `portraits` | What kind of man you were. A list of `if` and `text`. The first one that passes is shown on the ending |
| `nodes` | Scenes by id |

A goal's `met` and `missed` are effects, such as `{"fx": {"people": 1}}`. They apply on arriving at the chapter's recap.

A scene can have:

| Field | Meaning |
| --- | --- |
| `chapter`, `title`, `text` | What to show. Crisis and ending scenes have no `chapter` |
| `kind` | `plan`, `crisis`, `history`, `recap` or `ending`. Missing means a normal scene |
| `enter` | Effects applied once, on arriving. Visible changes are shown under the text |
| `extra` | More paragraphs after `text`, as a list of `if` and `text`. Show each one whose `if` passes. One with `"first": true` goes before `text`, and links the scene to what came before. Put those at the end of the list, so old saves still work |
| `ask` | People to ask: `who` is the button, `say` is the reply. The player can ask one per scene. Asking can set flags and unlock choices. It never changes a visible score |
| `choices` | `label` is the button, `cost` is the price, `out` is the result text, `react` is a character's reaction (`{"who": "...", "say": ["..."]}`), `next` overrides the scene's `next` |
| `outIf` | Extra results inside a choice. Every one whose `if` passes is applied, and its `text` goes after `out` |
| `projects` | On a `plan` scene: `label`, `about` (one line), `cost`, `out` (the result, one short paragraph) and effects |
| `react` | On a `plan` scene: a list of `if` and `who` and `say`. The first one that passes is the reaction to the whole budget |
| `views` | On a `recap`: a list of `who` and `say`, where `say` is a list of `if` and `text`. The first one that passes is shown |
| `sources` | On `history`: a list of `name` and `url` |
| `result`, `honour` | On an `ending`: `win` or `lose`. `honour` is true for a loss that came from doing the right thing |
| `next` | The next scene id. A crisis uses `BACK`, which returns to where the story was going |
| `route` | No screen. Go to the `to` of the first entry whose `if` passes. An entry with no `if` always passes |

**Effects** can appear on `enter`, `ask`, `choices`, `outIf`, `projects` and goals:

- `fx`: amounts to add to scores, or to `money` and `men`. Scores stay between 0 and 10. Money and men never go under 0.
- `set` and `clear`: flags to turn on and off.

**Cost** is `{"money": 2, "men": 1}`. A choice the player can't afford is shown with its price, but can't be picked.

**Order when a choice is picked:** check every `outIf` condition against the state before the choice, pay the cost, apply the choice's effects, then the effects of the `outIf` entries that passed.

**Conditions** (`if`) are strings:

- A comma means and. `|` means or, inside one part.
- `flag` is true if the flag is on. `!flag` is true if it's off. `easy` and `hard` are flags too.
- `people<3`, `money>=2`, `chapter=4` and so on compare a number. The operators are `>=`, `<=`, `<`, `>` and `=`.
- Example: `a | b, !c` means (a or b) and not c.

## Rules that matter

- **Never show hidden scores.** Only scores in `visible` appear anywhere. Don't hint at the others in the page's own text.
- **Never show that a choice is missing.** If its `if` fails, leave it out completely. Only choices that cost too much are shown greyed out.
- Keep the choices in the order they're written.
- No undo button. Living with a choice is the point of the game.
- Every scene has at least one choice with no `if` and no `cost`, so nobody gets stuck.
- Every choice sets something that comes back in the same chapter, even if only in the recap.

## Saving

Save to `localStorage` after every step. Save ids and positions, not text, so a save works in every language. Wrap it in try/catch so the game still runs without storage. Reloading must not apply anything twice. The endings a player has seen are kept apart from the save.

## Adding Arabic, or another language

1. Copy `story.en.json` to `story.ar.json` and write the text again in that language. For Arabic, use Modern Standard Arabic and write each scene from scratch, the way an Arab writer would tell it. Take what happens from the English, not the sentences. Word for word translation gives English in Arabic words, and the owner does not want that. What worked: one person turns each scene into short notes in Arabic (who is there, what happens, what must be explained), and a writer who never sees the English writes the scene from the notes. Editing a translated draft did not make it sound more native. Then a new reader reads only the Arabic, and after that checks that no explanation from the English was lost. Verses and hadith use the original Arabic, copied from a source. Keep every scene id, number, flag and `if` the same.
2. In `ui.json`, change `"story": ["en"]` to `"story": ["en", "ar"]`. The Arabic menu text is already there. Another language needs its own part under `text`, with the same keys.
3. Run `node test.js`. It checks that the files match each other and the list.

The language button is at the top of every screen. It shows once a story has two languages.

## Adding another version of the story

Make a new file such as `girls.en.json` in the same format, and add `"girls": ["en"]` to `stories` in `ui.json`. It opens at `?story=girls`, with its own save and its own endings.

### The simple look, for the water station

The owner wants this one simple above all: one short text and one thing to do per screen, and no scrolling on a phone. `station.js` draws its pictures. These fields are only for this look:

| Field | Meaning |
| --- | --- |
| `cover` | On the story: the title's picture, such as `["court", "dusk"]`. It also turns the simple look on |
| `words` | On the story: menu lines that replace the ones in `ui.json` |
| `place`, `sky` | On a scene: the light picture behind it. A picture must not give away what happens |
| `thing` | On an `ask` entry: the belonging the player taps to ask that person |
| `pour` | On a `plan` scene: the player fills people's pots jug by jug. Each project has `pot` (its colour) and `want` (jugs) in place of `cost`. Its own effects and `out` are for a full pot, `some` is for part of it, and `none` is for an empty one. Jugs come out of `men`, which this story calls water |

Leave `money` out of `season` and the story has only one supply.

## Test before you publish

1. Run `node test.js`. It plays thousands of games on easy and hard. Nobody gets stuck. Picking the worst choices loses by the end of chapter two. Pleasing only one group loses. Balancing everyone can win.
2. Run a local server and check the title, goals card, budget, first scene, one result, reload and Continue, at phone and desktop width, and with `dir="rtl"`.
3. Check the browser console has no errors.

## Publish

GitHub Pages serves the main branch of this repo, so a push to main is live in a minute or two. The repo is public, and anyone who opens it can read the story files.

## Home page and other stories

- The main link opens `stories.html`. Add a story by adding a line to `STORIES` there, in English and Arabic. The page keeps its own text in both languages, and its language button saves the same choice as the game. Tarsus opens at `index.html?story=story`.
- `places.js` draws the faint pictures of places. `scenes.json` gives each Tarsus scene its place. When you add a scene, add it there too. A picture must not give away what happens. No people or animals, ever.
- `milk/` is its own game, with its own rules and story file. Check it with `node milk/test.js`. The no-spoiler rules cover it too. Hard mode sets the flag `hard`: use `"if": "hard"` or `"!hard"` on events and lines, `hardMilk` on a part, `mix` for milk someone else watered, and `press` for a customer who asks again. Saves keep event positions, so add new events only at the end of a part.
- `analytics.js` counts starts and finishes by age group. It sends nothing until `CODE` is set.
