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
    zoom.setAttribute("aria-label", "Enlarge " + title + (title === "FreightScope" ? " route illustration" : " screenshot"));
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


// Move the ribbon's control points at different phases. Keep the text and grid fixed.
function startWave() {
  const wave = document.querySelector(".wave");
  const toggle = get("wave-toggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const paths = [...wave.querySelectorAll("path")];
  const originals = paths.map(path => path.getAttribute("d"));
  let visible = true, paused = false, frame, last, phase = 0;

  function draw(now) {
    if (last !== undefined) phase += (now - last) * 2 * Math.PI / 10500;
    last = now;
    const left = 32 * Math.sin(phase);
    const middle = 25 * Math.sin(phase - 1.8);
    const right = 34 * Math.sin(phase - 3.6);
    paths.forEach((path, i) => {
      const spread = (i - 13) / 13;
      const twist = spread * 19 * Math.cos(phase);
      path.setAttribute("d",
        `M0 ${324 - 6*i + left} C170 ${354 - 11*i + middle - twist} ` +
        `215 ${68 + 12*i + left + twist} 340 ${112 + 4*i + middle} ` +
        `S490 ${365 - 11*i + right - twist} 640 ${110 - 3*i + right}`);
    });
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = undefined;
    toggle.hidden = motion.matches;
    if (motion.matches) {
      paths.forEach((path, i) => path.setAttribute("d", originals[i]));
    } else if (visible && !paused && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }
  toggle.onclick = () => {
    paused = !paused;
    toggle.textContent = paused ? "▶" : "Ⅱ";
    toggle.title = paused ? "Resume wave animation" : "Pause wave animation";
    toggle.setAttribute("aria-label", toggle.title);
    sync();
  };
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(wave);
  }
  sync();
}
startWave();
