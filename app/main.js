// DealHunt router: list at #/, one deal at #/deal/<id>. The filters live in
// this module's state and re-render the list on every change.
import { renderList, renderDetail } from "./views.js";

const root = document.getElementById("app");

const state = {
  q: "",
  category: "All",
  store: "All",
  minOff: 0,
  sort: "discount",
};

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    renderDetail(root, m[1]);
    window.scrollTo(0, 0);
    return;
  }
  renderList(root, state);
  wireControls();
}

function wireControls() {
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  if (!q) return;
  q.addEventListener("input", () => {
    state.q = q.value;
    renderList(root, state);
    wireControls();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  cat.addEventListener("change", () => {
    state.category = cat.value;
    renderList(root, state);
    wireControls();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    renderList(root, state);
    wireControls();
  });
  minoff.addEventListener("change", () => {
    state.minOff = Number(minoff.value);
    renderList(root, state);
    wireControls();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    renderList(root, state);
    wireControls();
  });
}

window.addEventListener("hashchange", route);
route();
