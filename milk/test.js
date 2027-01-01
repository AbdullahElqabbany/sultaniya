// Plays thousands of games of the milk stall. Run: node milk/test.js. Prints only counts, never story text.
const fs = require("fs"), path = require("path");
const story = JSON.parse(fs.readFileSync(path.join(__dirname, "story.en.json"), "utf8"));
const rules = fs.readFileSync(path.join(__dirname, "index.html"), "utf8").match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const R = new Function(rules + "; return { passes, canPick, num, eventOf, newGame, next, choose, pour, handOver, addWater, feed };")();
const any = n => Math.floor(Math.random() * n), N = 3000;
let bad = 0, honestLost = 0, silentWon = 0, honestSold = 0, refusals = 0;
const check = (name, ok) => { if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name); };
const seen = new Set();
// water: chance of each splash. feed: chance each night. quiet: short pots go unmentioned. own: admits it when asked. poor: gives to those who can't pay.
const PLAYERS = {
  "honest and kind": { water: 0, feed: 1, own: 1, poor: 1 }, "honest, keeps every cup": { water: 0, feed: 0, own: 1, poor: 0 },
  "waters a lot, never admits it": { water: .8, feed: 0, quiet: 1, own: 0, poor: 0 }, "slips, then owns up": { water: .3, feed: .5, own: 1, poor: 1 }, "random": { water: .4, feed: .5, quiet: .5, own: .5, poor: .5, random: 1 },
};
const play = hard => {
const rows = {};
for (const [name, p] of Object.entries(PLAYERS)) {
  const r = rows[name] = { "pays all 30": 0, "gets more time": 0, "came clean": 0, "kept silent": 0, "bought medicine": 0, "after day 3": 0, "before paying": 0, steps: 0 };
  for (let g = 0; g < N; g++) {
    let st = R.newGame(story, hard), mid = null, last = null;
    for (let i = 0; ; i++) {
      if (i > 500) throw new Error("stuck");
      st = JSON.parse(JSON.stringify(st));
      const e = R.eventOf(story, st);
      seen.add(st.p + "/" + st.i);
      if (st.p === 5 && mid === null) mid = st.coins;
      if (st.p === 9 && last === null) r["before paying"] += last = st.coins;
      if (e.end) { r.steps += i; break; }
      if (e.choices) {
        // In these stories the honest answer is the first choice, except for gossip, where it is the last.
        const k = p.random ? any(e.choices.length) : e.choices.some(c => c.set?.includes("gossip")) ? 1 : e.choices[0].need ? (Math.random() < .8 ? 0 : 1) : Math.random() < p.own ? 0 : e.choices.length - 1;
        R.choose(story, st, R.canPick(st, e.choices[k]) ? k : e.choices.length - 1);
      } else if (e.want) {
        if (e.pay || Math.random() < p.poor) while (!(p.random && Math.random() < .15) && R.pour(story, st, p.water && st.mixed && (!st.good || Math.random() < .6) ? "mixed" : "good"));
        const how = Math.random() < (p.quiet || 0) ? "quiet" : "tell";
        R.handOver(story, st, how);
        if (!st.out) R.handOver(story, st, how);  // They asked once more, and the answer is still no.
        if (st.flags["refused_" + e.id]) refusals++;
      } else if (e.night) { if (Math.random() < p.feed) R.feed(st); for (let k = 0; k < 4; k++) if (Math.random() < p.water) R.addWater(st); }
      if (st.good < 0 || st.mixed < 0 || st.coins < 0) throw new Error("below zero");
      R.next(story, st);
    }
    if (!p.water && Object.keys(st.flags).some(f => f.startsWith("wrong_"))) honestSold++;
    if (!st.flags.silent && !st.flags.cameclean && !st.flags.paid) honestLost++;
    if (st.flags.silent && R.eventOf(story, st).titles.find(t => R.passes(st, t.if)).text === story.parts.at(-1).events.at(-1).titles.at(-1).text) silentWon++;
    if (st.flags.paid) r["pays all 30"]++;
    if (st.flags.time) r["gets more time"]++;
    if (st.flags.cameclean) r["came clean"]++;
    if (st.flags.silent) r["kept silent"]++;
    if (st.flags.med) r["bought medicine"]++;
    r["after day 3"] += mid;
  }
  for (const k of Object.keys(r)) r[k] = ["after day 3", "before paying", "steps"].includes(k) ? Math.round(r[k] / N) : Math.round(100 * r[k] / N) + "%";
}
console.log(hard ? "hard" : "normal");
console.table(rows);
return rows;
};
const rows = play(false), hard = play(true);
const all = story.parts.flatMap((p, i) => p.events.map((_, k) => i + "/" + k));
check("nobody gets stuck", true);
const honest = rows["honest and kind"], cheat = rows["waters a lot, never admits it"];
check("everyone who was honest wins", honestLost === 0);
check("nobody who cheated and hid it gets the winning ending", silentWon === 0);
check("watering pays well by day 3", cheat["after day 3"] >= honest["after day 3"] + 6);
check("watering leaves more coins than being kind and honest", cheat["before paying"] > honest["before paying"]);
check("honesty is hard: the kind player is short before the last evening", honest["before paying"] >= 24 && honest["before paying"] < 30);
const hh = hard["honest and kind"], hc = hard["waters a lot, never admits it"];
check("hard: refusing watered milk comes up", refusals > 0);
check("nobody honest is marked as a cheat", honestSold === 0);
check("hard: the kind player has less than in the normal game", hh["before paying"] < honest["before paying"]);
check("hard: watering pays well", hc["before paying"] >= hh["before paying"] + 6);
check("every scene comes up", all.every(x => seen.has(x)));
if (!all.every(x => seen.has(x))) console.log("     never seen:", all.filter(x => !seen.has(x)).join(" "));
check("no long dashes", !/[\u2013\u2014]/.test(JSON.stringify(story)));
process.exitCode = bad ? 1 : 0;
