# Build instructions

Build a browser game that plays `story.json`, and host it on GitHub Pages. The story is finished. Your job is the player.

Follow the no-spoiler rules in `CLAUDE.md`.

## Keep it simple

- One `index.html` with its CSS and JavaScript inside, next to `story.json`. No framework, no build step, no dependencies.
- As little code as possible. It should come to a few hundred lines at most.
- Load the story with a relative `fetch("story.json")` so it works under a GitHub Pages subfolder.
- Don't change `story.json` unless a test fails.

## Screens

1. **Title.** The game's name, a New game button, and a Continue button if there's a save.
2. **Scene.** Chapter name, title, text, then any "ask" buttons, then the choices.
3. **Result.** After a choice: what happened, any change in the visible scores (for example "People +1"), and a Continue button.
4. **History.** Scenes with `kind: "history"` get a slightly different look, and list their `sources` as links under the text.
5. **The end.** When `next` is `END`: Play again, and Restart this chapter.

## Look

- A calm reading page: one column about 65 characters wide, a serif font at 18px or larger, generous line spacing.
- On wide screens (900px and up) the questions and choices sit in a second column on the right and stay in view. On phones they go under the text.
- Warm paper background with dark ink. Add a dark mode that follows the system setting.
- The visible scores sit in a thin row at the top, as small labelled bars.
- Works well on a phone. Buttons are full width and easy to tap.
- No pictures of people. A simple geometric pattern on the title screen is enough.
- Buttons work with the keyboard, and text meets normal contrast rules.

## Story format

Top level: `title`, `start` (first scene id), `vars` (starting scores), `visible` (scores the player sees), `labels`, `hiddenWhenOut`, `chapters` (names by number) and `nodes` (scenes by id).

All text is an array of paragraphs. `**bold**` is the only formatting.

A scene can have:

| Field | Meaning |
| --- | --- |
| `chapter`, `title`, `text` | What to show |
| `kind` | `history` or `ending`. Missing means a normal scene |
| `enter` | Effects applied once, on arriving, before anything is shown |
| `extra` | More paragraphs, in order after `text`. Show each one whose `if` passes |
| `ask` | Optional questions: `who` is the button, `say` is the reply. Each can be used once. Asking applies its effects and can unlock choices, so refresh the choices afterwards |
| `choices` | `label` is the button, `out` is the result text, `next` overrides the scene's `next` |
| `outIf` | Extra results inside a choice. Every one whose `if` passes is applied, and its text goes after `out` |
| `next` | The next scene id, or `END` |
| `route` | No screen. Go to the `to` of the first entry whose `if` passes. An entry with no `if` always passes |

A scene with no `choices` just gets a Continue button. If a choice has no `out`, go straight to the next scene.

**Effects** can appear on `enter`, `ask`, `choices` and `outIf`:

- `fx`: amounts to add to scores. Keep every score between 0 and 10.
- `set` and `clear`: flags to turn on and off.

**Order when a choice is picked:** check every `outIf` condition against the state before the choice, then apply the choice's own effects, then the effects of the `outIf` entries that passed.

**Conditions** (`if`) are strings:

- A comma means and. `|` means or, inside one part.
- `flag` is true if the flag is on. `!flag` is true if it's off.
- `spots<3`, `steady>=2` and so on compare a score. The operators are `>=`, `<=`, `<`, `>` and `=`.
- Example: `a | b, !c` means (a or b) and not c.

## Rules that matter

- **Never show hidden scores.** Only scores listed in `visible` appear anywhere. Don't hint that others exist.
- **Never show that a choice is missing.** If its `if` fails, leave it out completely. No greyed-out buttons, no "locked" text.
- **Hide the scores in `hiddenWhenOut` while the flag `out` is on**, in the top row and in the results.
- Keep the choices in the order they're written.
- No undo button. Living with a choice is the point of the game.

## Saving

Save to `localStorage` after every step: scene id, scores, flags, used questions, and a snapshot from the start of each chapter for Restart this chapter. Wrap it in try/catch so the game still runs without storage. Make sure reloading a page doesn't apply `enter` or a choice twice.

## Test before you publish

1. Write a throwaway script that plays 5,000 random games using the same condition and effect code as the page. Print only: how many finished, how many got stuck, and how many reached each ending id. None should get stuck, and at least three different endings should be reached. Delete the script afterwards.
2. Run `python3 -m http.server` and check that the title screen, first scene, one result, reload and Continue all work at phone width and desktop width.
3. Check the browser console has no errors.

## Publish

1. Make a git repo and commit with plain messages, like "Add game page".
2. Ask the owner what to call the GitHub repo. It has to be public for free GitHub Pages. Tell them that anyone who opens the repo can read `story.json`.
3. Push with `gh`, turn on Pages for the main branch at the root folder, and wait until the page loads.
4. Reply with the link, and nothing about the story.
