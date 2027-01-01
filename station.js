// Coloured pictures for the water station. Never any people or animals, and nothing that gives the story away.
// scenery("court", "dusk") gives a picture. things.spindle is something you tap. jar() draws a pot with water in it.
const SKIES = {
  dawn: [["#8fa6bd", "#e9b893", "#f6e1c0"], "#f0a070", .12], day: [["#9ccbd6", "#cfe3da", "#f7e6c4"], "#fff", 0],
  dusk: [["#4f4a78", "#c9727a", "#f5c07c"], "#7a3b4a", .28], night: [["#0f1730", "#1f2b52", "#3d4a78"], "#0c1533", .58],
  dust: [["#b98d58", "#d3ab72", "#e8cf9f"], "#d3a86a", .45],
};
const shape = (d, fill) => `<path fill="${fill}" d="${d}"/>`;
const arch = (x, y, w, h, fill = "#4a3428") => shape(`M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}z`, fill);
const stones = (x, y, w, h) => `<path fill="none" stroke="#00000018" stroke-width="2" d="${Array.from({ length: Math.floor(h / 22) }, (_, r) =>
  `M${x} ${y + r * 22 + 22}H${x + w}` + Array.from({ length: Math.floor(w / 46) }, (_, c) => `M${x + c * 46 + (r % 2 ? 40 : 18)} ${y + r * 22}v22`).join("")).join("")}"/>`;
const wall = (x, y, w, h, fill = "#cda677") => `<path fill="${fill}" d="M${x} ${y}h${w}v${h}h${-w}z"/>` + stones(x, y, w, h) + `<path fill="#00000014" d="M${x} ${y}h${w}v9h${-w}z"/>`;
const palm = (x, y, h) => shape(`M${x - 5} ${y}Q${x + 5} ${y - h / 2} ${x - 2} ${y - h}h7Q${x + 14} ${y - h / 2} ${x + 7} ${y}z`, "#7d5a3c")
  + [[-62, 10], [-50, -26], [-18, -46], [24, -46], [54, -24], [64, 12]].map(([a, b]) => shape(`M${x} ${y - h}Q${x + a * .5} ${y - h + b - 18} ${x + a} ${y - h + b + 16}Q${x + a * .45} ${y - h + b + 4} ${x} ${y - h + 7}z`, "#64804f")).join("");
const hills = (y, h, fill) => shape(`M0 ${y}L120 ${y - h * .5}L240 ${y - h * .3}L390 ${y - h}L520 ${y - h * .45}L660 ${y - h * .8}L800 ${y - h * .35}L900 ${y - h * .7}L1000 ${y - h * .4}V440H0z`, fill);
const land = (y, fill) => shape(`M0 ${y}Q250 ${y - 16} 500 ${y}T1000 ${y}V440H0z`, fill);
const oval = (x, y, a, b, fill) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}"/>`;
// The round stone cistern, with steps going down to the water.
const basin = (x, y, r) => oval(x, y, r, r * .3, "#b58f63") + oval(x, y - 6, r, r * .3, "#dcbb8c") + oval(x, y - 2, r * .86, r * .24, "#8d6d4b") + oval(x, y + r * .05, r * .76, r * .17, "#3f7f8f")
  + `<path fill="none" stroke="#bfe0e2" stroke-width="3" stroke-linecap="round" d="M${x - r * .4} ${y + r * .03}h${r * .3}M${x + r * .05} ${y + r * .1}h${r * .36}"/>` + shape(`M${x + r * .5} ${y - r * .2}l${r * .18} ${r * .07}l${-r * .2} ${r * .16}l${-r * .2} ${-r * .05}z`, "#c9a878");
const hut = (x, y, w, h) => wall(x, y - h, w, h, "#d6b283") + arch(x + w * .4, y - h * .62, w * .2, h * .62) + arch(x + w * .12, y - h * .72, w * .1, h * .26) + arch(x + w * .78, y - h * .72, w * .1, h * .26);
const post = (x, y, h) => wall(x, y - h, h * .34, h, "#b9956a");

const PLACES = {
  court: () => hills(300, 120, "#c9a27a") + land(312, "#dcbd8c") + palm(118, 330, 150) + hut(190, 340, 250, 130) + wall(440, 262, 420, 78) + arch(600, 230, 92, 110, "#8a6344") + palm(905, 336, 170) + land(338, "#d2ae7a") + basin(600, 392, 190),
  cistern: () => hills(250, 110, "#c9a27a") + land(262, "#dcbd8c") + post(150, 290, 70) + post(820, 284, 56) + land(286, "#d2ae7a") + basin(500, 350, 400),
  road: () => hills(270, 150, "#bf9670") + hills(300, 80, "#cfa97d") + land(308, "#dcbd8c") + shape("M330 440Q470 372 500 336Q520 318 496 304L516 303Q556 320 552 340Q552 372 720 440z", "#ecd6aa")
    + post(420, 330, 44) + post(620, 352, 66) + post(250, 400, 100) + hut(770, 322, 130, 56) + palm(930, 330, 80),
  room: () => `<path fill="#a9784f" d="M0 0H1000V440H0z"/>` + `<path fill="#9a6b45" d="M0 0H1000V40H0z"/>` + arch(130, 90, 150, 190, "#5d3f2d") + arch(142, 102, 126, 178, "url(#air)") + `<path fill="#6f4a33" d="M420 150H760V164H420z"/>`
    + shape("M450 150Q444 104 480 104T510 150zM540 150Q534 112 562 112T588 150z", "#c48a58") + shape("M620 150V118H690V150z", "#7d8f69") + shape("M710 150V126H744V150z", "#b5623c") + `<path fill="#5b3c2a" d="M0 340H1000V440H0z"/>`
    + shape("M150 372H850L910 440H90z", "#8f4636") + `<path fill="none" stroke="#dba765" stroke-width="5" d="M180 386H820L866 440M180 386L134 440"/>` + oval(860, 190, 150, 150, "#f6c06a22") + oval(860, 190, 80, 80, "#f6c06a33") + shape("M826 196Q830 226 868 226Q894 224 902 196z", "#8a5a35") + shape("M878 194Q866 176 878 156Q892 178 878 194z", "#ffd27a"),
  roof: () => hills(320, 110, "#b08a6a") + land(330, "#c8a67a") + basin(760, 352, 110) + palm(900, 350, 110) + `<path fill="#a87d55" d="M0 372H1000V440H0z"/>` + wall(0, 340, 1000, 40, "#c39a6c") + shape("M90 378H430L462 426H58z", "#7d3f49") + `<path fill="none" stroke="#dba765" stroke-width="4" d="M108 386H412L436 420H84z"/>`,
};
function scenery(name, sky = "day") {
  if (!PLACES[name]) return "";
  const [air, tint, strength] = SKIES[sky] || SKIES.day, inside = name === "room";
  const stars = sky === "night" ? Array.from({ length: 60 }, (_, i) => `<circle cx="${i * 173 % 1000}" cy="${8 + i * 89 % 230}" r="${1 + i % 3 * .7}" fill="#fff3cf"/>`).join("") + shape("M842 52a42 42 0 1 0 34 62a34 34 0 1 1-34-62z", "#fff3cf") : "";
  return `<svg aria-hidden="true" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="air" x2="0" y2="1">${air.map((c, i) => `<stop offset="${i * .4}" stop-color="${c}"/>`).join("")}</linearGradient><linearGradient id="tint" x2="0" y2="1"><stop offset=".1" stop-color="${tint}" stop-opacity="${inside || sky === "dust" ? 1 : 0}"/><stop offset=".42" stop-color="${tint}"/></linearGradient></defs>
    <path fill="url(#air)" d="M0 0H1000V440H0z"/>${inside ? "" : stars}${PLACES[name]()}<path fill="url(#tint)" opacity="${inside ? strength * .5 : strength}" d="M0 0H1000V440H0z"/></svg>`;
}

// A pot, with water up to `full` (0 to 1).
function jar(color, full) {
  const y = 100 - full * 62;
  return `<svg aria-hidden="true" viewBox="0 0 100 106"><defs><clipPath id="jar"><path d="M36 6H64V20Q92 34 92 64Q92 100 50 100T8 64Q8 34 36 20z"/></clipPath></defs>
    <path fill="${color}" d="M36 6H64V20Q92 34 92 64Q92 100 50 100T8 64Q8 34 36 20z"/>${full ? `<g clip-path="url(#jar)"><path fill="#7fc0cf" d="M0 ${y}H100V106H0z"/><path fill="none" stroke="#e4f6f6" stroke-width="3" d="M0 ${y + 4}Q25 ${y - 2} 50 ${y + 4}T100 ${y + 4}"/></g>` : ""}
    <path fill="#00000022" d="M64 20Q92 34 92 64Q92 100 50 100Q82 92 78 60Q76 36 58 20z"/><ellipse cx="50" cy="7" rx="17" ry="5" fill="#00000055"/></svg>`;
}

const thing = s => `<svg aria-hidden="true" viewBox="0 0 100 100">${s}</svg>`;
const things = {
  spindle: thing(shape("M47 6H53V94H47z", "#8a5a35") + oval(50, 72, 24, 8, "#6b4329") + shape("M50 22Q72 44 50 66Q28 44 50 22z", "#f3e6cd") + `<path fill="none" stroke="#cdb78f" stroke-width="2.5" d="M39 38L61 32M36 46L64 40M38 54L62 48"/>`),
  staff: thing(`<path fill="none" stroke="#9a6a3f" stroke-width="8" stroke-linecap="round" d="M34 94L58 30Q66 8 48 9Q34 12 38 26"/>`),
  saddle: thing(shape("M12 62Q20 34 36 42Q50 52 64 38Q82 22 90 56L80 76Q50 62 20 78z", "#9c4a38") + shape("M26 60Q50 50 78 54L74 66Q50 58 28 68z", "#dba765") + shape("M28 44V24H36V44zM64 40V16H72V36z", "#6b4329")),
  oven: thing(shape("M14 90Q12 30 50 28T86 90z", "#b9774c") + shape("M34 90Q34 58 50 58T66 90z", "#3b2018") + shape("M42 90Q40 76 50 66Q60 78 58 90z", "#f4a23f") + oval(50, 30, 18, 6, "#3b2018")),
  book: thing(shape("M50 28Q30 16 8 26V78Q30 68 50 80Q70 68 92 78V26Q70 16 50 28z", "#f3e6cd") + `<path fill="none" stroke="#a88a5f" stroke-width="3" d="M50 28V80M18 38Q30 34 42 40M18 50Q30 46 42 52M58 40Q70 34 82 38M58 52Q70 46 82 50"/>` + shape("M8 78Q30 68 50 80Q70 68 92 78V84Q70 74 50 86Q30 74 8 84z", "#84501f")),
  lamp: thing(oval(62, 34, 26, 26, "#f6c06a55") + shape("M14 54Q18 84 50 84Q78 82 86 50L68 54z", "#a8693c") + shape("M70 50Q58 34 70 14Q84 36 70 50z", "#ffd27a")),
  rope: thing(`<g fill="none" stroke="#c49a5e" stroke-width="10"><ellipse cx="50" cy="66" rx="34" ry="16"/><ellipse cx="50" cy="52" rx="32" ry="15"/><ellipse cx="50" cy="38" rx="30" ry="14"/></g><path fill="none" stroke="#8d6a3a" stroke-width="2" stroke-dasharray="4 6" d="M16 66a34 16 0 0 0 68 0M18 52a32 15 0 0 0 64 0M20 38a30 14 0 0 0 60 0"/>`),
  basket: thing(`<path fill="none" stroke="#8d6a3a" stroke-width="5" d="M24 46Q50 -6 76 46"/>` + shape("M12 46H88L78 88H22z", "#c49a5e") + `<path fill="none" stroke="#8d6a3a" stroke-width="3" d="M15 58H85M18 72H82M32 46L36 88M50 46V88M68 46L64 88"/>`),
  sandals: thing(shape("M22 88Q10 50 24 20Q40 8 44 30Q46 60 40 88Q30 96 22 88z", "#a8693c") + shape("M60 88Q54 60 56 30Q60 8 76 20Q90 50 78 88Q70 96 60 88z", "#a8693c") + `<path fill="none" stroke="#5b3722" stroke-width="5" d="M20 50Q30 34 44 48M30 24V42M56 48Q70 34 80 50M70 24V42"/>`),
};
