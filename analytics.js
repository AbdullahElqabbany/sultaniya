// Counts how often stories are started and finished, by age group. Nothing is sent until CODE is set.
// CODE is the name of a GoatCounter site (https://www.goatcounter.com). No names, no exact ages, no cookies, no ids.
const CODE = "";
function countPlay(action, story) {
  if (!CODE) return;
  let age = "";
  try { age = localStorage.getItem("age-group") || ""; } catch { /* no storage */ }
  new Image().src = `https://${CODE}.goatcounter.com/count?e=true&p=${encodeURIComponent(`${action}/${story}/${age || "not-set"}`)}&rnd=${Math.random().toString(36).slice(2)}`;
}
