// A text that is too long for the screen turns like a book: the rest of it waits behind a Next button.
// body: the paragraphs. actions: the buttons, which come with the last part. turned(from) runs after each turn.
function turn(box, body, actions, fits, label, turned, from = 0) {
  box.querySelector(".turn")?.remove();
  const parts = body.flatMap(e => e.tagName === "UL" ? [...e.children] : [e]);
  const see = (end, last) => { parts.forEach((p, i) => { p.hidden = i < from || i >= end; }); actions.forEach(a => { a.hidden = !last; }); };
  see(parts.length, true);
  if (fits() || from >= parts.length) return;
  let end = Math.max(parts.length - 1, from + 1);
  const next = Object.assign(document.createElement("button"), { type: "button", className: "go", textContent: label });
  next.onclick = () => {
    turn(box, body, actions, fits, label, turned, end);
    box.querySelector("h1, h2")?.focus({ preventScroll: true });
    turned(end);
  };
  const last = Object.assign(document.createElement("div"), { className: "group turn" });
  last.append(next);
  box.append(last);
  while (see(end, false), !fits() && end > from + 1) end--;
}
