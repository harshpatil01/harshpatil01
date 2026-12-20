const el = (id) => document.getElementById(id);
const show = (id, value) => {
  el(id).textContent = value;
};
const scenarios = {
  campaign: {
    question: "Will the campaign hit one million impressions?",
    description:
      "600,000 delivered so far. Set a constant daily pace for the last 10 days.",
    variable: "Impressions per day",
    unit: "",
    min: 10000,
    max: 70000,
    step: 1000,
    start: 32000,
    metric: "Projected delivery",
    threshold: "Goal",
    link: "Pacing",
    url: "https://campaign-pacing-monitor.lovable.app/",
  },
  inventory: {
    question: "Will stock last until the next shipment?",
    description:
      "420 units on hand. Demand is 60 units a day. The next shipment is due in 5 days.",
    variable: "Supplier delay",
    unit: " days",
    min: 0,
    max: 7,
    step: 1,
    start: 3,
    metric: "Stock at arrival, before restocking",
    threshold: "Zero stock",
    link: "Stockroom",
    url: "https://optimal-inventory-control.lovable.app/",
  },
};
let mode = "campaign";
const dial = el("adjust");
const format = (value) => value.toLocaleString("en-US");
function draw() {
  const value = Number(dial.value);
  const ad = mode === "campaign";
  const days = ad ? 10 : 5 + value;
  const start = ad ? 600000 : 420;
  const end = ad ? start + days * value : start - days * 60;
  const gap = ad ? end - 1000000 : end;
  const qty = format(Math.abs(gap));
  const label = format(value) + (ad ? "" : value === 1 ? " day" : " days");
  show("amount", label);
  dial.setAttribute("aria-valuetext", label);
  show(
    "reading",
    ad
      ? format(end)
      : qty +
          (Math.abs(gap) === 1 ? " unit" : " units") +
          (gap < 0 ? " short" : " left"),
  );
  show(
    "action",
    ad
      ? gap < 0
        ? qty +
          " short. Add " +
          format(40000 - value) +
          " per day to reach the goal."
        : gap > 0
          ? qty +
            " above goal. Cap delivery at 40,000 per day to finish on target."
          : "On target. Maintain this pace for 10 days."
      : gap < 0
        ? "Bring delivery forward by " +
          (value - 2) +
          (value === 3 ? " day" : " days") +
          " to avoid a shortage."
        : gap === 0
          ? "Stock runs out just as the shipment arrives. There is no buffer."
          : "You have " +
            gap / 60 +
            (gap === 60 ? " day" : " days") +
            " of demand in reserve.",
  );
  const y = (n) => (ad ? 86 - (n - 600000) / 9000 : 9 + (420 - n) / 9);
  const a = y(start),
    b = y(end),
    g = y(ad ? 1000000 : 0);
  const route = "M8 " + a + " L350 " + b;
  el("goal").setAttribute("d", "M8 " + g + "H350");
  el("line").setAttribute("d", route);
  el("area").setAttribute("d", route + " V" + g + "H8Z");
  el("point").setAttribute("cx", 350);
  el("point").setAttribute("cy", b);
  el("plot").setAttribute(
    "aria-label",
    (ad ? "Impressions" : "Net inventory") +
      " over " +
      days +
      " days, from " +
      format(start) +
      " to " +
      format(end) +
      ". " +
      scenarios[mode].threshold +
      " at " +
      (ad ? "1,000,000" : "0") +
      ".",
  );
}
function choose(next) {
  mode = next;
  for (const key of Object.keys(scenarios))
    el(key).setAttribute("aria-pressed", String(key === mode));
  const s = scenarios[mode];
  for (const key of ["question", "variable", "metric", "threshold"])
    show(key, s[key]);
  show("assumption", s.description);
  for (const key of ["min", "max", "step"]) dial[key] = s[key];
  for (const key of ["min", "max"]) show(key, format(s[key]) + s.unit);
  dial.value = s.start;
  el("open").href = s.url;
  show("open", s.link + " ↗");
  draw();
}
for (const key of Object.keys(scenarios)) el(key).onclick = () => choose(key);
el("reset").onclick = () => choose(mode);
dial.oninput = draw;
choose(mode);
el("simulate").hidden = false;
