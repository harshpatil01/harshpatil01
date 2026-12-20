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
