// Faint pictures of empty places, drawn in one colour (currentColor). Never any people or animals.
// place("mosque") gives an <svg> string. Unknown names give an empty string.
const place = (() => {
  const far = s => `<g opacity=".28">${s}</g>`, mid = s => `<g opacity=".5">${s}</g>`, near = s => `<g opacity=".8">${s}</g>`;
  const shape = d => `<path d="${d}"/>`;
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const hole = (x, y, w, h) => `<path fill="var(--hole)" d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}z"/>`;
  const holes = (x, y, w, h, n, gap) => Array.from({ length: n }, (_, i) => hole(x + i * gap, y, w, h)).join("");
  const ground = (y = 360) => shape(`M0 ${y}Q300 ${y - 14} 600 ${y}T1200 ${y}V420H0z`);
  const dome = (x, y, r) => shape(`M${x - r} ${y}C${x - r * 1.15} ${y - r * .8} ${x - r * .3} ${y - r} ${x} ${y - r * 1.35}C${x + r * .3} ${y - r} ${x + r * 1.15} ${y - r * .8} ${x + r} ${y}z`) + box(x - 1.5, y - r * 1.35 - 16, 3, 18);
  const tower = (x, y, w, h) => box(x, y - h, w, h) + box(x - 5, y - h, w + 10, 8) + box(x + w * .2, y - h - 26, w * .6, 26) + dome(x + w / 2, y - h - 26, w * .32);
  const teeth = (x, y, w) => Array.from({ length: Math.floor(w / 24) }, (_, i) => box(x + i * 24, y - 12, 14, 13)).join("");
  const wall = (x, y, w, h) => box(x, y, w, h) + teeth(x, y, w);
  const palm = (x, y, h) => shape(`M${x - 4} ${y}Q${x + 4} ${y - h / 2} ${x - 2} ${y - h}H${x + 4}Q${x + 12} ${y - h / 2} ${x + 6} ${y}z`)
    + [[-52, 6], [-44, -24], [-16, -42], [20, -42], [46, -22], [54, 8]].map(([a, b]) => shape(`M${x} ${y - h}Q${x + a * .5} ${y - h + b - 16} ${x + a} ${y - h + b + 14}Q${x + a * .45} ${y - h + b + 2} ${x} ${y - h + 5}z`)).join("");
  const house = (x, y, w, h) => box(x, y - h, w, h) + box(x - 3, y - h, w + 6, 6) + hole(x + w * .4, y - 34, 18, 34) + hole(x + w * .15, y - h + 16, 10, 16) + hole(x + w * .72, y - h + 16, 10, 16);
  const peaks = (y, h) => shape(`M0 ${y}L130 ${y - h * .6}L230 ${y - h * .35}L400 ${y - h}L540 ${y - h * .45}L690 ${y - h * .85}L830 ${y - h * .4}L980 ${y - h * .95}L1100 ${y - h * .5}L1200 ${y - h * .7}V420H0z`);
  const tent = (x, y, w, h) => shape(`M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}z`) + `<path fill="var(--hole)" d="M${x + w * .42} ${y}L${x + w / 2} ${y - h * .6}L${x + w * .58} ${y}z"/>`;
  const flag = (x, y, h) => box(x, y - h, 3, h) + shape(`M${x + 3} ${y - h}Q${x + 24} ${y - h + 8} ${x + 46} ${y - h + 2}V${y - h + 24}Q${x + 24} ${y - h + 30} ${x + 3} ${y - h + 22}z`);
  const awning = (x, y, w) => shape(`M${x} ${y}H${x + w}L${x + w + 16} ${y + 34}H${x - 16}z`) + box(x, y + 30, 5, 96) + box(x + w - 5, y + 30, 5, 96) + box(x - 6, y + 88, w + 12, 38);
  const cypress = (x, y, h) => shape(`M${x} ${y - h}Q${x + h * .2} ${y - h * .3} ${x + 4} ${y}H${x - 4}Q${x - h * .2} ${y - h * .3} ${x} ${y - h}z`);
  const town = y => house(40, y, 110, 90) + house(170, y, 90, 130) + house(275, y, 130, 80) + house(820, y, 120, 110) + house(955, y, 90, 80) + house(1060, y, 120, 130);
  const pictures = {
    mosque: () => far(town(350)) + mid(tower(330, 365, 36, 230) + box(390, 225, 420, 140) + dome(600, 225, 88) + dome(450, 225, 36) + dome(750, 225, 36)) + near(box(370, 275, 460, 90) + holes(386, 292, 34, 73, 9, 49) + palm(230, 370, 120) + palm(950, 372, 140) + ground()),
    city: () => far(peaks(300, 130)) + mid(town(345) + tower(600, 345, 28, 170) + box(500, 265, 100, 80) + dome(550, 265, 38)) + near(house(420, 368, 120, 70) + house(690, 368, 110, 85) + palm(390, 370, 110) + palm(840, 370, 90) + ground()),
    walls: () => far(peaks(300, 170)) + mid(wall(0, 220, 1200, 150)) + near(wall(140, 160, 120, 215) + wall(540, 160, 120, 215) + wall(940, 160, 120, 215) + holes(194, 215, 12, 34, 3, 400) + ground()),
    gate: () => far(peaks(300, 130)) + mid(wall(0, 230, 1200, 140)) + near(wall(430, 130, 120, 245) + wall(650, 130, 120, 245) + wall(540, 185, 120, 185) + hole(560, 250, 80, 118) + flag(488, 118, 70) + flag(708, 118, 70) + ground()),
    palace: () => far(palm(150, 360, 170) + palm(1060, 360, 190)) + mid(box(230, 170, 740, 200) + dome(600, 170, 62)) + near(box(210, 222, 780, 12) + holes(240, 250, 62, 120, 9, 82) + box(200, 362, 800, 14) + ground(372)),
    study: () => far(box(0, 40, 1200, 340)) + mid(hole(510, 90, 180, 200) + box(120, 120, 270, 8) + box(120, 200, 270, 8) + box(820, 120, 270, 8) + box(820, 200, 270, 8))
      + near([130, 152, 178, 210, 240, 300, 330].map((x, i) => box(x, 76 + i % 3 * 6, 18, 44 - i % 3 * 6) + box(x + 712, 158 + i % 2 * 8, 18, 42 - i % 2 * 8)).join("") + shape("M480 372L600 318L720 372L704 378L600 334L496 378z") + shape("M500 314Q560 292 600 316Q640 292 700 314V322Q640 302 600 326Q560 302 500 322z") + ground(384)),
    home: () => far(box(0, 30, 1200, 350)) + mid(hole(250, 110, 110, 150) + hole(840, 110, 110, 150)) + near(shape("M560 200H640L628 226H572z") + box(598, 60, 4, 140) + shape("M180 372Q170 318 206 306V292H234V306Q270 318 260 372z") + shape("M276 372Q270 336 292 328V318H312V328Q334 336 328 372z") + box(480, 352, 330, 20) + box(700, 332, 110, 22) + ground(372)),
    market: () => far(town(340)) + near(awning(90, 236, 170) + awning(330, 246, 150) + awning(720, 246, 150) + awning(940, 236, 170) + palm(600, 368, 130) + ground()),
    river: () => far(peaks(270, 130)) + mid(shape("M0 262Q300 244 600 262T1200 258V420H0z") + palm(120, 300, 110) + palm(1040, 296, 120)) + near(box(330, 262, 540, 16) + [350, 480, 610, 740].map(x => `<path d="M${x - 20} 278H${x + 130}V352H${x + 110}A55 55 0 0 0 ${x} 352H${x - 20}z"/>`).join("") + ["M60 340q40-12 80 0t80 0", "M900 330q40-12 80 0t80 0", "M180 392q40-12 80 0t80 0", "M760 394q40-12 80 0t80 0"].map(d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="4"/>`).join("")),
    mountains: () => far(peaks(300, 250)) + mid(peaks(360, 170)) + near([90, 150, 205, 940, 1010, 1080].map((x, i) => cypress(x, 372, 70 + i % 3 * 22)).join("") + ground()),
    road: () => far(peaks(300, 150)) + mid(shape("M0 320Q300 270 600 300T1200 290V420H0z")) + near(`<path fill="var(--hole)" d="M470 420Q560 360 590 330Q606 312 588 298L604 297Q640 316 640 334Q650 366 760 420z"/>` + cypress(330, 356, 90) + cypress(880, 350, 110) + palm(190, 380, 120)),
    camp: () => far(peaks(300, 150)) + mid(tent(80, 345, 130, 84) + tent(230, 345, 120, 76) + tent(850, 345, 130, 84) + tent(1000, 345, 120, 76) + flag(215, 345, 130) + flag(990, 345, 130)) + near(tent(330, 372, 190, 122) + tent(510, 372, 220, 150) + tent(720, 372, 170, 112) + flag(618, 226, 76) + ground()),
    snow: () => far(peaks(300, 250)) + mid(peaks(365, 150)) + near([140, 230, 900, 1000, 1080].map((x, i) => cypress(x, 375, 80 + i % 3 * 20)).join("") + Array.from({ length: 46 }, (_, i) => `<circle cx="${i * 173 % 1200}" cy="${20 + i * 97 % 300}" r="${2 + i % 3}"/>`).join("") + ground(372)),
    farmland: () => far(peaks(290, 120)) + mid(shape("M0 300Q300 280 600 296T1200 286V420H0z") + house(900, 300, 100, 60)) + near(palm(130, 330, 130) + palm(210, 340, 100) + palm(1090, 330, 130) + Array.from({ length: 9 }, (_, i) => `<path d="M${560 + i * 10} 312L${-120 + i * 180} 424" stroke="currentColor" stroke-width="5" fill="none"/>`).join("")),
  };
  return name => pictures[name] ? `<svg aria-hidden="true" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" fill="currentColor">${pictures[name]()}</svg>` : "";
})();
