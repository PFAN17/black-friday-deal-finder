// HTML for DealSleuth's pages, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's text can never break the markup.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

const VERDICTS = {
  "new-low": { label: "NEW LOW", cls: "v-new", title: "Lowest price the sources have ever seen" },
  strong: { label: "STRONG DEAL", cls: "v-strong", title: "A big genuine cut, near the lowest seen" },
  routine: { label: "ROUTINE", cls: "v-routine", title: "A real cut, but a small one" },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict ${v.cls}" title="${escape(v.title)}">${v.label}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">${verdictBadge(d)}<span class="off">${percentOff(d)}% off</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">Checked ${day(d.checked)} &middot; ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function rows(list) {
  if (list.length === 0) return '<p class="empty">No deal matches. Clear a filter or try another search.</p>';
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

export function listPage(deals, stats) {
  return `<section class="hero">
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">No inflated was-prices, no guesswork. Every price below was read at the store or in a
  deals source that names the store on 28 November 2026, and every deal carries an honest verdict:
  a new low, a strong deal, or a routine cut.</p>
  <p class="stats"><strong>${stats.total} deals</strong> &middot; <strong>${stats.newLows} new lows</strong> &middot;
  biggest saving <strong>${usd(stats.biggestSave)}</strong> &middot; deepest cut <strong>${stats.deepestCut}% off</strong></p>
</section>
<section class="controls" aria-label="Find deals">
  <label>Search <input id="q" type="search" placeholder="Try AirPods, TV, Dyson&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${stats.categories.map((c) => `<option>${escape(c)}</option>`).join("")}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${stats.stores.map((s) => `<option>${escape(s)}</option>`).join("")}</select></label>
  <label>Discount <select id="disc">
    <option value="">Any discount</option>
    <option value="30">30% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="discount">Biggest discount</option>
    <option value="saving">Biggest saving ($)</option>
    <option value="price">Lowest price</option>
    <option value="new">New lows first</option>
  </select></label>
  <label class="check"><input id="lows" type="checkbox"> New lows only</label>
</section>
<p class="count" id="count"></p>
<div id="results">${rows(deals)}</div>
<section class="method">
  <h2>How we check</h2>
  <p>Each deal lists the store, the sale price, the usual (list) price, the discount, the time
  its price was checked and the source that showed it. A deal is a <strong>new low</strong> when
  the sources have never seen it cheaper, <strong>strong</strong> when the cut is big and near the
  lowest seen, and <strong>routine</strong> when the cut is real but small. If we could not verify
  a price, the deal is not listed. Prices move fast on Black Friday — the store's page is the
  final word, so check it before you buy.</p>
</section>`;
}

export function dealPage(d, others) {
  const v = VERDICTS[d.verdict];
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${verdictBadge(d)}<span class="off">${percentOff(d)}% off</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))} (${percentOff(d)}% off)</p>
  <h2>Is it really a deal?</h2>
  <p><strong>${v.label}.</strong> ${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
</article>
${others.length ? `<section class="more"><h2>More ${escape(d.category)} deals</h2><div class="grid">${others.map(dealCard).join("")}</div></section>` : ""}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
