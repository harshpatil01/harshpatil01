const get = id => document.getElementById(id);
const theme = get("theme");
function setTheme(light) {
  document.documentElement.classList.toggle("light", light);
  theme.textContent = light ? "☾" : "☼";
  theme.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
}
try { setTheme(localStorage.getItem("portfolio-theme") === "light"); } catch {}
theme.hidden = false;
theme.onclick = () => {
  const light = !document.documentElement.classList.contains("light");
  setTheme(light);
  try { localStorage.setItem("portfolio-theme", light ? "light" : "dark"); } catch {}
};

const filters = document.querySelector("#filters");
const cards = [...document.querySelectorAll("article")];
function selectCategory(key) {
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.key === key));
  }
  for (const card of cards) {
    card.hidden =
      key === "-1"
        ? card.dataset.featured !== "1"
        : key !== "-2" && card.dataset.category !== key;
  }
  get("more").hidden = key !== "-1";
  document.querySelector(".title h2").textContent = key === "-1" ? "Selected work" : "Project library";
  const total = cards.filter((card) => !card.hidden).length;
  document.querySelector("#count").textContent =
    total + " of " + cards.length + " projects";
}
function syncFilter() {
  const key = new URLSearchParams(location.search).get("view");
  selectCategory(
    [...filters.children].some((b) => b.dataset.key === key) ? key : "-1",
  );
}
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.getAttribute("aria-pressed") === "true") return;
  const url = new URL(location.href);
  url.searchParams.set("view", button.dataset.key);
  history.pushState(null, "", url);
  syncFilter();
});
window.addEventListener("popstate", syncFilter);
filters.hidden = false;
syncFilter();

get("more").onclick = () => {
  filters.querySelector('[data-key="-2"]').click();
  cards[6].querySelector("a").focus({preventScroll:true});
  cards[6].scrollIntoView({block:"start"});
};

const shots = [...document.querySelectorAll(".shot")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const viewer = document.querySelector(".viewer");
const play = get("play");
let current = 1;
let running = !motion.matches;
let timer;
function show(step) {
  current = (current + step + shots.length) % shots.length;
  const shot = shots[current];
  const image = shot.querySelector("img").cloneNode();
  image.loading = "eager";
  get("preview").replaceChildren(image);
  get("preview").href = get("caption").href = shot.href;
  get("caption").textContent = shot.parentElement.querySelector("h3").textContent.trim() + " ↗";
  get("position").textContent = "0" + (current + 1) + " / 06";
}
function schedule() {
  clearInterval(timer);
  play.textContent = running ? "Ⅱ" : "▶";
  play.setAttribute("aria-label", running ? "Pause slideshow" : "Play slideshow");
  if (running && !document.hidden) timer = setInterval(() => show(1), 8000);
}
function pause() { running = false; schedule(); }
get("buttons").hidden = false;
get("prev").onclick = () => { pause(); show(-1); };
get("next").onclick = () => { pause(); show(1); };
play.onclick = () => { running = !running; schedule(); };
viewer.addEventListener("focusin", e => { if (e.target.matches("a")) pause(); });
viewer.addEventListener("mouseover", e => { if (e.target.closest("a")) clearInterval(timer); });
viewer.addEventListener("mouseleave", schedule);
motion.addEventListener("change", pause);
document.addEventListener("visibilitychange", schedule);
schedule();

// Keep screenshot links usable without JavaScript. Add a larger view on demand.
const detail = get("detail");
if (typeof detail.showModal === "function") {
  for (const shot of shots) {
    const title = shot.closest("article").querySelector("h3").textContent.trim();
    const zoom = document.createElement("button");
    zoom.className = "zoom";
    zoom.textContent = "Enlarge";
    zoom.setAttribute("aria-label", "Enlarge " + title + " screenshot");
    zoom.setAttribute("aria-haspopup", "dialog");
    shot.parentElement.querySelector(".links").append(zoom);
    zoom.onclick = () => {
      pause();
      get("detail-title").textContent = title;
      get("open-demo").href = shot.href;
      const image = shot.querySelector("img").cloneNode();
      image.loading = "eager";
      get("image-frame").replaceChildren(image);
      detail.showModal();
      get("image-frame").scrollLeft = 0;
    };
  }
  detail.onclick = e => { if (e.target === detail) detail.close(); };
}
