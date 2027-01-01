# Tarsus

A small text game. The owner of this repo is going to play it and doesn't want to know the story.

## No spoilers

These rules always apply, including in later sessions. They cover every story file: `story.en.json`, `story.ar.json`, any other `*.en.json` or `*.ar.json` story, and every older version in the git history.

- Never quote, summarise or hint at anything in a story file. That covers chat, commit messages, code comments, the README, file names, test output and PR text.
- Don't print a story file or parts of it to the terminal. That includes `git diff`, `git show` and `git log -p`. If you need to check something, use `test.js`, or write a script that prints only counts, scene ids or pass/fail.
- If the story itself has to be read or rewritten, have a helper do it, so the text stays out of the owner's chat.
- Don't take or show screenshots of any scene except the title screen and the first scene.
- If something in the story looks broken, fix it without describing it. Say "fixed a text problem in one scene" and give the scene id only.
- If the owner asks a question that can't be answered without a spoiler, say so and ask before answering.

## Religious lines

Don't invent hadith, verses or rulings. If you change a religious line, give the owner the scene id so someone can check it.

Read `BUILD.md` before writing any code.

If you are picking up earlier work, `HANDOFF.md` says what is done and what comes next.
