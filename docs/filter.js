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
  const visible = cards.filter(card => !card.hidden);
  visible.forEach((card, index) => card.classList.toggle("reverse", index % 2 === 1));
  const total = visible.length;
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
    shot.closest("article").querySelector(".links").append(zoom);
    zoom.onclick = () => {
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

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("entered");
      reveals.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  shots.forEach(shot => reveals.observe(shot));
}

