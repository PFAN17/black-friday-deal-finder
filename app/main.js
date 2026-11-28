// DealSleuth's behaviour: hash routes, live search and filters, sorting.
//   #/                 the deal list, with search and filters
//   #/deal/<id>        one deal, with its verdict and check
//   #/new-lows         the list showing new lows only
//   #/category/<name>  the list showing one category
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { CHECKED_AT, deals } from "./data.js";
import { dealPage, listPage, missing, rows } from "./views.js";

const app = document.getElementById("app");

const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const verdictRank = (d) => (d.verdict === "new-low" ? 0 : d.verdict === "strong" ? 1 : 2);

const SORTS = {
  discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
  saving: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
  price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
  new: (a, b) => verdictRank(a) - verdictRank(b) || percentOff(b) - percentOff(a),
};

function stats() {
  return {
    total: deals.length,
    newLows: deals.filter((d) => d.verdict === "new-low").length,
    biggestSave: Math.max(...deals.map(saved)),
    deepestCut: Math.max(...deals.map(percentOff)),
    categories: [...new Set(deals.map((d) => d.category))].sort(),
    stores: [...new Set(deals.map((d) => d.store))].sort(),
    checked: CHECKED_AT,
  };
}

function applyFilters() {
  const q = document.getElementById("q").value.trim().toLowerCase();
  const cat = document.getElementById("cat").value;
  const store = document.getElementById("store").value;
  const disc = Number(document.getElementById("disc").value || 0);
  const sort = document.getElementById("sort").value;
  const lows = document.getElementById("lows").checked;
  let shown = deals.filter(
    (d) =>
      (q === "" || `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) &&
      (cat === "" || d.category === cat) &&
      (store === "" || d.store === store) &&
      percentOff(d) >= disc &&
      (!lows || d.verdict === "new-low"),
  );
  shown = [...shown].sort(SORTS[sort] || SORTS.discount);
  document.getElementById("results").innerHTML = rows(shown);
  document.getElementById("count").textContent =
    shown.length === deals.length
      ? `Showing all ${shown.length} deals.`
      : `Showing ${shown.length} of ${deals.length} deals.`;
}

function renderList(preset) {
  const s = stats();
  const first = [...deals].sort(SORTS.discount);
  app.innerHTML = listPage(first, s);
  if (preset === "new-lows") document.getElementById("lows").checked = true;
  if (preset && preset.startsWith("category/")) {
    document.getElementById("cat").value = decodeURIComponent(preset.slice("category/".length));
  }
  for (const id of ["q", "cat", "store", "disc", "sort", "lows"]) {
    document.getElementById(id).addEventListener("input", applyFilters);
    document.getElementById(id).addEventListener("change", applyFilters);
  }
  applyFilters();
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const newLows = hash === "#/new-lows";
  const catMatch = hash.match(/^#\/category\/(.+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | DealSleuth`;
    if (!found) {
      app.innerHTML = missing();
    } else {
      // Best discounts first, so the deals a shopper sees next are the strongest
      // in this category, not just the ones listed first in the data.
      const others = [...deals]
        .filter((d) => d.category === found.category && d.id !== found.id)
        .sort(SORTS.discount)
        .slice(0, 3);
      app.innerHTML = dealPage(found, others);
    }
  } else if (newLows) {
    document.title = "New lows | DealSleuth";
    renderList("new-lows");
  } else if (catMatch) {
    document.title = `${decodeURIComponent(catMatch[1])} deals | DealSleuth`;
    renderList(`category/${catMatch[1]}`);
  } else {
    document.title = "DealSleuth — Real Black Friday deals, checked today";
    renderList(null);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
