// DealHunt views: the deal list and the single-deal page. Pure functions of the
// deal data — no network, no storage, nothing fetched at run time.
import { deals } from "./data.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return d.was - d.price;
}

function verdictClass(v) {
  return v.toLowerCase().replace(/ /g, "-");
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(d) {
  return (
    '<article class="card">' +
    '<div class="chips"><span class="chip">' + esc(d.store) + "</span>" +
    '<span class="chip">' + esc(d.category) + "</span></div>" +
    '<h2><a href="#/deal/' + esc(d.id) + '">' + esc(d.title) + "</a></h2>" +
    '<div class="price-row"><span class="price">' + money(d.price) + "</span>" +
    '<span class="was">' + money(d.was) + "</span>" +
    '<span class="off">-' + discountPct(d) + "%</span></div>" +
    '<span class="verdict ' + verdictClass(d.verdict) + '">' + esc(d.verdict) + "</span>" +
    '<p class="note">' + esc(d.note) + "</p>" +
    '<p class="meta">Checked 28 Nov 2026 · ' + esc(d.source) + "</p>" +
    '<a class="buy" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " →</a>" +
    "</article>"
  );
}

export function renderList(root, state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = state.sort;
  list = list.slice().sort((a, b) => {
    if (by === "discount") return discountPct(b) - discountPct(a);
    if (by === "saved") return saved(b) - saved(a);
    if (by === "price-asc") return a.price - b.price;
    if (by === "price-desc") return b.price - a.price;
    return discountPct(b) - discountPct(a);
  });

  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const stores = [...new Set(deals.map((d) => d.store))].length;
  const categories = [...new Set(deals.map((d) => d.category))];
  const storeList = ["All", ...[...new Set(deals.map((d) => d.store))].sort()];

  const opts = (items, current) =>
    items.map((x) => '<option value="' + esc(x) + '"' + (x === current ? " selected" : "") + ">" + esc(x) + "</option>").join("");

  root.innerHTML =
    '<section class="stats">' +
    "<div><b>" + deals.length + "</b><span>deals checked</span></div>" +
    "<div><b>" + stores + "</b><span>stores</span></div>" +
    "<div><b>" + money(totalSaved) + "</b><span>total savings if you bought one of each</span></div>" +
    "<div><b>28 Nov 2026</b><span>prices checked (UTC)</span></div>" +
    "</section>" +
    '<section class="controls">' +
    '<input type="search" id="q" placeholder="Search deals, stores…" value="' + esc(state.q) + '" aria-label="Search deals">' +
    '<label for="cat">Category</label><select id="cat">' + opts(["All", ...categories], state.category) + "</select>" +
    '<label for="store">Store</label><select id="store">' + opts(storeList, state.store) + "</select>" +
    '<label for="minoff">At least</label><select id="minoff">' +
    [0, 20, 30, 40, 50].map((n) => '<option value="' + n + '"' + (n === state.minOff ? " selected" : "") + ">" + n + "% off</option>").join("") +
    "</select>" +
    '<label for="sort">Sort</label><select id="sort">' +
    '<option value="discount"' + (state.sort === "discount" ? " selected" : "") + ">Biggest % off</option>" +
    '<option value="saved"' + (state.sort === "saved" ? " selected" : "") + ">Biggest $ saving</option>" +
    '<option value="price-asc"' + (state.sort === "price-asc" ? " selected" : "") + ">Lowest price</option>" +
    '<option value="price-desc"' + (state.sort === "price-desc" ? " selected" : "") + ">Highest price</option>" +
    "</select>" +
    '<span class="count">' + list.length + " of " + deals.length + " deals</span>" +
    "</section>" +
    (list.length
      ? '<section class="grid">' + list.map(dealCard).join("") + "</section>"
      : '<p class="empty">No deals match that search. Try clearing a filter.</p>');
}

export function renderDetail(root, id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    root.innerHTML = '<p class="empty">That deal is not on the list. <a href="#/">Back to all deals</a></p>';
    return;
  }
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4);
  root.innerHTML =
    '<a class="back" href="#/">← All deals</a>' +
    '<article class="detail">' +
    '<div class="chips"><span class="chip">' + esc(d.store) + "</span>" +
    '<span class="chip">' + esc(d.category) + "</span></div>" +
    "<h1>" + esc(d.title) + "</h1>" +
    '<div class="price-row"><span class="price">' + money(d.price) + "</span>" +
    '<span class="was">' + money(d.was) + "</span>" +
    '<span class="off">-' + discountPct(d) + "%</span></div>" +
    '<span class="verdict ' + verdictClass(d.verdict) + '">' + esc(d.verdict) + "</span>" +
    "<p>" + esc(d.note) + "</p>" +
    '<table class="facts">' +
    "<tr><th>Store</th><td>" + esc(d.store) + "</td></tr>" +
    "<tr><th>Sale price</th><td>" + money(d.price) + "</td></tr>" +
    "<tr><th>Usual price</th><td>" + money(d.was) + "</td></tr>" +
    "<tr><th>You save</th><td>" + money(saved(d)) + " (" + discountPct(d) + "% off)</td></tr>" +
    "<tr><th>Checked</th><td>28 Nov 2026, 23:00 UTC</td></tr>" +
    "<tr><th>Price read at</th><td>" + esc(d.source) + "</td></tr>" +
    "</table>" +
    (d.alsoAt
      ? '<div class="compare"><h3>Same product elsewhere</h3><ul>' +
        d.alsoAt.map((a) => "<li><strong>" + esc(a.store) + ":</strong> " + money(a.price) + " — " + esc(a.note) + "</li>").join("") +
        "</ul></div>"
      : "") +
    '<a class="buy" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " →</a>" +
    "</article>" +
    (same.length
      ? '<section class="more"><h3>More in ' + esc(d.category) + "</h3>" +
        '<div class="grid">' + same.map(dealCard).join("") + "</div></section>"
      : "");
}
