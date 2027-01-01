// Checks every story file and plays thousands of games with the page's own rules.
// Run: node test.js [games per player]. It prints only counts and scene ids, never story text.
const fs = require("fs"), path = require("path"), os = require("os");
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
const GAMES = isMainThread ? +process.argv[2] || 2000 : workerData.games;
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const rules = read("index.html").match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const R = new Function(rules + "; return { passes, num, canAfford, newGame, restartChapter, copyState, go, openChoices, askPerson, pick, spend };")();

let failed = 0;
function check(name, bad) {
  if (bad.length) failed++;
  console.log(bad.length ? "FAIL" : "ok  ", name + (bad.length ? `: ${bad.length} [${[...new Set(bad)].join(", ")}]` : ""));
}
const any = list => list[Math.floor(Math.random() * list.length)];
const sum = list => list.reduce((a, b) => a + b, 0);
const words = x => x == null ? 0 : typeof x === "string" ? x.split(/\s+/).filter(Boolean).length : sum(Object.values(x).map(words));

// ---- Checks on the file itself ----

const flagsIn = cond => (cond || "").split(/[,|]/).map(s => s.trim()).filter(s => s && !/[<>=]/.test(s)).map(s => s.replace("!", ""));
const namesIn = cond => (cond || "").split(/[,|]/).map(s => s.trim()).filter(s => /[<>=]/.test(s)).map(s => s.match(/^\w+/)[0]);
function conditions(x) {
  if (!x || typeof x !== "object") return [];
  return [...(typeof x.if === "string" ? [x.if] : []), ...Object.values(x).flatMap(conditions)];
}
const effects = n => [...(n.enter || []), ...(n.ask || []), ...(n.choices || []), ...(n.choices || []).flatMap(c => c.outIf || []), ...(n.projects || []).flatMap(p => [p, p.some, p.none]).filter(Boolean)];

function checkStory(s) {
  const ids = Object.keys(s.nodes), N = s.nodes, chapters = Object.keys(s.chapters);
  const each = f => ids.flatMap(id => f(N[id], id) ? [id] : []);
  const links = n => [n.next, ...(n.choices || []).map(c => c.next), ...(n.route || []).map(r => r.to)].filter(x => x && x !== "BACK");
  const hidden = s.watch.filter(w => w.loseAt).map(w => w.score);
  const scores = [...s.visible, ...hidden];
  const hasFallback = l => l.length > 0 && !l[l.length - 1].if;

  check("every link goes to a scene", each(n => links(n).some(t => !N[t])).concat(s.watch.filter(w => !N[w.warn] || !N[w.lose]).map(w => w.warn)));
  const reached = new Set(), todo = [s.start, ...s.watch.flatMap(w => [w.warn, w.lose])];
  while (todo.length) { const id = todo.pop(); if (!reached.has(id) && N[id]) { reached.add(id); todo.push(...links(N[id])); } }
  check("every scene can be reached", ids.filter(id => !reached.has(id)));
  check("only known kinds", each(n => n.kind && !["plan", "crisis", "history", "recap", "ending"].includes(n.kind)));
  check("every visible score can lose the game", s.visible.filter(v => !s.watch.some(w => w.score === v)));
  check("only known scores", each(n => effects(n).some(e => Object.keys(e.fx || {}).some(k => ![...scores, "money", "men"].includes(k)))
    || conditions(n).flatMap(namesIn).some(k => ![...scores, "money", "men", "chapter"].includes(k))));
  check("both levels set every score", ["easy", "hard"].filter(l => scores.some(k => !(s.levels[l].scores[k] >= 0))));
  const isText = x => typeof x === "string" && x.trim() !== "", isParas = x => Array.isArray(x) && x.length > 0 && x.every(isText);
  check("every text is a list of paragraphs, every name is plain text", each(n => [
    ...(n.route ? [] : [isText(n.title)]), !!n.route || isParas(n.text) || (!n.text?.length && n.extra?.length > 0) || n.kind === "recap",
    ...(n.pour ? n.projects.flatMap(p => [p.want > 0, isParas(p.some?.out), isParas(p.none?.out), !p.cost]) : []),
    ...(n.extra || []).map(x => isParas(x.text)),
    ...(n.ask || []).map(a => isText(a.who) && isParas(a.say)),
    ...(n.choices || []).flatMap(c => [isText(c.label), isParas(c.out), isText(c.react?.who), isParas(c.react?.say), ...(c.outIf || []).filter(o => o.text).map(o => isParas(o.text))]),
    ...(n.projects || []).map(p => isText(p.label) && isText(p.about) && isParas(p.out)),
    ...(n.kind === "plan" ? n.react || [] : []).map(x => isText(x.who) && isParas(x.say)),
    ...(n.views || []).flatMap(v => [isText(v.who), ...v.say.map(x => isParas(x.text))]),
  ].includes(false)).concat(isParas(s.goal) && s.portraits.every(p => isParas(p.text)) ? [] : ["goal or portraits"])
    .concat(chapters.filter(c => !isText(s.chapters[c].name) || !s.chapters[c].goals.every(g => isText(g.text))).map(c => "chapter " + c)));
  check("every scene has a free choice", each(n => n.choices && !n.choices.some(c => !c.if && !c.cost)));
  check("every scene leads somewhere", each(n => n.kind !== "ending" && !n.route && !n.next && !(n.choices || []).every(c => c.next)));
  check("every choice has a result and a reaction", each(n => (n.choices || []).some(c => !c.out?.length || !c.react?.who || !c.react.say?.length)));
  check("every choice changes something", each(n => (n.choices || []).some(c => !Object.values(c.fx || {}).some(Boolean))));
  const gain = e => s.visible.some(v => e.fx?.[v] > 0), loss = e => s.visible.some(v => e.fx?.[v] < 0) || e.fx?.money < 0 || e.fx?.men < 0;
  check("every gain costs something", each(n => (n.choices || []).some(c => gain(c) && !loss(c) && !c.cost)));
  check("every project has a price and a result", each(n => (n.projects || []).some(p => !(n.pour ? p.want : p.cost) || !p.out?.length || !p.about)));
  check("asking never changes a visible score", each(n => (n.ask || []).some(a => s.visible.some(v => a.fx?.[v]))));
  check("lists end with one that always passes", each(n => (n.route && !hasFallback(n.route)) || (n.kind === "plan" && !hasFallback(n.react || []))
    || (n.kind === "recap" && (!n.views?.length || n.views.some(v => !hasFallback(v.say))))).concat(hasFallback(s.portraits) ? [] : ["portraits"]));
  check("endings are marked win or lose", each(n => n.kind === "ending" && !["win", "lose"].includes(n.result)));
  check("recaps have no enter effects", each(n => n.kind === "recap" && n.enter));
  check("history pages have sources", each(n => n.kind === "history" && !n.sources?.every(x => x.name && x.url)));

  const set = new Set(ids.flatMap(id => effects(N[id]).flatMap(e => e.set || [])));
  check("every flag that is read can be set", each(n => conditions(n).flatMap(flagsIn).some(f => !["easy", "hard"].includes(f) && !set.has(f)))
    .concat(chapters.filter(c => conditions(s.chapters[c]).flatMap(flagsIn).some(f => !set.has(f))).map(c => "chapter " + c + " goals")));
  const readIn = (c, not) => new Set([...ids.filter(id => id !== not && (c ? N[id].chapter === c : N[id].chapter)).flatMap(id => conditions(N[id])), ...(c ? conditions(s.chapters[c]) : [])].flatMap(flagsIn));
  check("every choice comes back in the same chapter", ids.filter(id => {
    const n = N[id], reads = readIn(n.chapter, id);
    return [...(n.choices || []), ...(n.projects || [])].some(c => N[c.next]?.kind !== "ending"
      && ![...(c.set || []), ...(c.clear || []), ...(c.outIf || []).flatMap(o => o.set || [])].some(f => reads.has(f)));
  }));
  const all = JSON.stringify(s);
  check("no long dashes", /[\u2013\u2014]/.test(all.replace(/"url":"[^"]*"/g, "")) ? each(n => /[\u2013\u2014]/.test(JSON.stringify({ ...n, sources: 0 }))) .concat("found") : []);

  const kind = k => ids.filter(id => N[id].kind === k).length;
  console.log(`      ${ids.length} scenes: ${kind("plan")} budgets, ${kind("crisis")} crises and warnings, ${kind("history")} history, ${kind("recap")} recaps, ${kind("ending")} endings`);
  const perChapter = chapters.map(c => ids.filter(id => N[id].chapter === +c && !N[id].kind && !N[id].route).length);
  console.log(`      decision scenes per chapter: ${perChapter.join(", ")}. Choices: ${sum(ids.map(id => (N[id].choices || []).length))}. Words in the file: ${sum(ids.map(id => words(N[id])))}`);
}

// ---- Languages must match in everything but the text ----

const TEXT = ["title", "name", "text", "say", "who", "label", "about", "out", "goal"];
const shape = (x, key) => TEXT.includes(key) && !x?.[0]?.if && !x?.[0]?.text ? "text"
  : key === "labels" ? Object.keys(x)
  : key === "words" ? key // each language replaces the menu lines it needs to
  : Array.isArray(x) ? x.map(y => shape(y))
  : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map(k => [k, shape(x[k], k)]))
  : x;
function checkMatch(a, b) {
  const A = shape(a), B = shape(b), same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  check("same scenes and numbers as English", [
    ...Object.keys({ ...A, ...B }).filter(k => k !== "nodes" && !same(A[k], B[k])),
    ...Object.keys({ ...A.nodes, ...B.nodes }).filter(id => !same(A.nodes[id], B.nodes[id])),
  ]);
}

// ---- Players ----

const affordable = (s, st) => R.openChoices(s, st).filter(i => R.canAfford(st, s.nodes[st.id].choices[i].cost));

function makePlayers(s) {
  const afford = st => affordable(s, st);
  const hidden = s.watch.filter(w => w.loseAt);
  const after = (st, act) => { const c = R.copyState(st); c.snap = {}; act(c); return c; };
  const best = (list, value) => { const v = list.map(value), top = Math.max(...v); return any(list.filter((_, i) => v[i] === top)); };
  const choose = value => st => best(afford(st), i => value(after(st, c => R.pick(s, c, i)), st, s.nodes[st.id].choices[i]));
  const spendBy = value => st => {
    const P = s.nodes[st.id].projects, picks = [], left = { money: st.money, men: st.men };
    // Pouring: fill the best pots first, and sometimes stop early, so every result comes up.
    if (s.nodes[st.id].pour) {
      const order = P.map((p, i) => [value(p), i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
      let water = Math.floor(st.men * (Math.random() < .5 ? 1 : Math.random()));
      for (const [, i] of order) for (let n = Math.random() < .25 ? 1 + Math.floor(Math.random() * P[i].want) : P[i].want; n > 0 && water > 0; n--, water--) picks.push(i);
      return picks;
    }
    for (;;) {
      const can = P.map((_, i) => i).filter(i => !picks.includes(i) && R.canAfford(left, P[i].cost) && value(P[i]) > 0);
      if (!can.length) return picks;
      const i = best(can, i => value(P[i]));
      for (const k in P[i].cost) left[k] -= P[i].cost[k];
      picks.push(i);
    }
  };
  // How good a position looks: low scores and hidden danger hurt most, and savings help a little.
  const standing = st => sum(s.visible.map(v => -12 / (st.scores[v] + 0.2)))
    - sum(hidden.map(w => 6 * (st.scores[w.score] / w.loseAt) ** 2)) + Math.min(st.money, 8) * 0.15 + st.men * 0.05;
  const randomly = { choose: st => any(afford(st)), spend: spendBy(() => Math.random()) };
  const please = k => ({
    choose: choose((c, st) => c.scores[k] - st.scores[k]),
    spend: spendBy(p => (p.fx?.[k] > 0 ? 10 * p.fx[k] : 0) + Math.random()),
  });
  const total = st => sum(s.visible.map(v => st.scores[v]));
  // Pouring: a thoughtful player tries a few ways to share the water, and keeps the best one.
  const tries = spendBy(() => Math.random());
  const share = st => s.nodes[st.id].pour ? best(Array.from({ length: 12 }, () => tries(st)), p => standing(after(st, c => R.spend(s, c, p)))) : tries(st);
  const balance = { choose: choose(standing), spend: share };
  return {
    "random": randomly,
    "worst choice": { choose: choose(c => -total(c) + 0.1 * sum(hidden.map(w => c.scores[w.score]))), spend: () => [] },
    ...Object.fromEntries(s.visible.map(v => ["pleases " + v, please(v)])),
    "careful, with slips": { choose: st => Math.random() < 0.3 ? randomly.choose(st) : balance.choose(st), spend: st => Math.random() < 0.3 ? tries(st) : share(st) },
    "balances everyone": balance,
    "balances, never sins": { choose: choose(c => standing(c) - 50 * sum(hidden.map(w => c.scores[w.score]))), spend: balance.spend },
  };

}

// Plays every game for one player on one level.
function play(s, level, name, player) {
  const endings = {}, blank = {};
  const r = { level, player: name, games: GAMES, won: 0, lost: 0, stuck: 0, chapter: 0, late: 0, turns: 0, words: 0 };
  for (let g = 0; g < GAMES; g++) {
    let st = R.newGame(s, level), turns = 0, read = 0;
    for (let i = 0; ; i++) {
      if (i > 300) { r.stuck++; break; }
      const n = s.nodes[st.id];
      if (!n.text?.length && !st.extra.length) blank[st.id] = 1;
      read += words(n.text) + sum(st.extra.map(k => words(n.extra[k].text)));
      if (n.kind === "ending") {
        endings[st.id] = (endings[st.id] || 0) + 1;
        r[n.result === "win" ? "won" : "lost"]++;
        if (n.result !== "win") { r.chapter += st.chapter; if (st.chapter > 2) r.late++; }
        break;
      }
      // Every step goes through a save and back, the way the page does it.
      st = JSON.parse(JSON.stringify(st));
      let next = n.next;
      if (n.kind === "plan") { R.spend(s, st, player.spend(st)); next = st.result.next; read += sum(n.pour ? n.projects.map(p => words(p.out)) : st.result.picks.map(k => words(n.projects[k].out))); }
      else if (n.choices) {
        const ask = (n.ask || []).map((a, k) => k).filter(k => R.passes(st, n.ask[k].if));
        if (ask.length) { const k = any(ask); R.askPerson(s, st, k); read += words(n.ask[k].say); }
        const open = affordable(s, st);
        if (!open.length) { r.stuck++; break; }
        if (open.length > 1) turns++;
        read += sum(R.openChoices(s, st).map(k => words(n.choices[k].label)));
        const k = player.choose(st);
        R.pick(s, st, k);
        read += words(n.choices[k].out) + words(n.choices[k].react?.say) + sum(st.result.more.map(m => words(n.choices[k].outIf[m].text)));
        next = st.result.next;
      }
      R.go(s, st, next);
    }
    r.turns += turns; r.words += read;
  }
  return { row: r, endings, blank: Object.keys(blank) };
}

// Shares the players out between a few threads, at most half the machine.
async function playAll(file, s) {
  const jobs = ["easy", "hard"].flatMap(level => Object.keys(makePlayers(s)).map(name => ({ level, name })));
  const done = [];
  const threads = Math.max(1, Math.min(8, Math.floor(os.cpus().length / 2)));
  await Promise.all(Array.from({ length: threads }, () => new Promise((resolve, reject) => {
    const w = new Worker(__filename, { workerData: { file, games: GAMES } });
    const next = () => jobs.length ? w.postMessage(jobs.shift()) : w.terminate().then(resolve);
    w.on("message", result => { if (result) done.push(result); next(); });
    w.on("error", reject);
  })));
  return done;
}

async function players(file, s) {
  const done = await playAll(file, s), names = Object.keys(makePlayers(s)), endings = {};
  for (const d of done) for (const id in d.endings) endings[id] = (endings[id] || 0) + d.endings[id];
  const rows = done.map(d => d.row).sort((a, b) => a.level.localeCompare(b.level) || names.indexOf(a.player) - names.indexOf(b.player));
  const pct = x => (100 * x / GAMES).toFixed(1) + "%";
  console.table(rows.map(r => ({
    level: r.level, player: r.player, won: pct(r.won), lost: pct(r.lost), stuck: r.stuck,
    "lost by chapter 2": r.lost ? (100 * (r.lost - r.late) / r.lost).toFixed(0) + "%" : "",
    "decisions": (r.turns / GAMES).toFixed(1), "words read": Math.round(r.words / GAMES),
  })));
  const row = (p, l) => rows.find(r => r.player === p && r.level === l), levels = ["easy", "hard"];
  check("no scene is ever blank", done.flatMap(d => d.blank));
  check("nobody gets stuck", rows.filter(r => r.stuck).map(r => r.player));
  check("worst choice always loses by the end of chapter two", levels.filter(l => row("worst choice", l).won || row("worst choice", l).late));
  check("pleasing one group loses", rows.filter(r => r.player.startsWith("pleases") && r.won > GAMES * 0.03).map(r => `${r.player} ${r.level}`));
  check("random play almost never wins", levels.filter(l => row("random", l).won > GAMES * 0.03));
  check("balancing everyone can win", levels.filter(l => !row("balances everyone", l).won));
  check("never sinning can win", levels.filter(l => !row("balances, never sins", l).won));
  check("hard is harder than easy", row("careful, with slips", "hard").won < row("careful, with slips", "easy").won ? [] : ["levels"]);
  const allEndings = Object.keys(s.nodes).filter(id => s.nodes[id].kind === "ending");
  check("every ending was reached", allEndings.filter(id => !endings[id]));
  console.log(`      games played: ${GAMES * rows.length}. Times each ending came up: ${allEndings.map(id => `${id} ${endings[id] || 0}`).join(", ")}`);

  // Restarting a chapter gives back exactly what the chapter started with.
  let st = R.newGame(s, "easy");
  const first = JSON.stringify(st);
  R.spend(s, st, []);
  check("restarting a chapter brings back its start", JSON.stringify(R.restartChapter(s, st)) === first ? [] : [st.id]);
}

async function main() {
  const files = fs.readdirSync(__dirname).map(f => f.match(/^([\w-]+)\.([a-z]{2})\.json$/)).filter(Boolean);
  for (const [file, name, code] of files) {
    console.log("\n" + file);
    const story = JSON.parse(read(file));
    checkStory(story);
    if (code === "en") await players(file, story);
    else checkMatch(JSON.parse(read(name + ".en.json")), story);
  }
  console.log("\nui.json");
  const { stories, text } = JSON.parse(read("ui.json"));
  for (const code in text) check(`${code} has every line`, Object.keys(text.en).filter(k => !text[code][k]).concat(Object.keys(text[code]).filter(k => !text.en[k])));
  const listed = Object.keys(stories).flatMap(name => stories[name].map(code => `${name}.${code}.json`)), found = files.map(f => f[0]);
  check("the list of stories matches the files", [...listed.filter(f => !found.includes(f)), ...found.filter(f => !listed.includes(f))]);
  check("every listed language has menu text", Object.keys(stories).filter(name => stories[name].some(code => !text[code])));
  const keysUsed = [...read("index.html").matchAll(/\bT\.(\w+)|\bt\("(\w+)"/g)].map(m => m[1] || m[2]);
  check("every line the page uses exists", keysUsed.filter(k => !(k in text.en)));
  console.log(failed ? `\n${failed} checks failed` : "\nAll checks passed");
  process.exitCode = failed ? 1 : 0;
}

if (isMainThread) main();
else {
  const story = JSON.parse(read(workerData.file)), list = makePlayers(story);
  parentPort.on("message", ({ level, name }) => parentPort.postMessage(play(story, level, name, list[name])));
  parentPort.postMessage(null);
}
