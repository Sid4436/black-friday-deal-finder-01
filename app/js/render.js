// HTML for the finder: the filter bar, the deal cards and one deal's page. Pure functions of data and state.

import { escapeHtml as e, money, checkedAt } from './format.js';
import { verdicts, verdictOrder, percentOff, saved, realPercent, dealScore } from './verdict.js';
import { sorts, discountSteps, countBy, uniqueSorted, writeState } from './filters.js';
import { storeLink } from './stores.js';

const outIcon = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

function badge(d) {
  const v = verdicts[d.verdict];
  return `<span class="verdict v-${v.tone}" title="${e(v.hint)}">${e(v.label)}</span>`;
}

function buyButton(d, cls = 'buy') {
  const href = storeLink(d);
  if (!href) return '';
  const verb = href.includes('?') ? 'Find it at' : 'Go to';
  return `<a class="${cls}" href="${e(href)}" target="_blank" rel="noopener">${verb} ${e(d.store)} ${outIcon}</a>`;
}

function otherStores(d, all) {
  if (!d.group) return [];
  return all.filter((o) => o.group === d.group && o.id !== d.id);
}

export function filterBar(all, s) {
  const cats = countBy(all, s, 'cat');
  const stores = countBy(all, s, 'store');
  const verd = countBy(all, s, 'verdict');
  const chip = (key, value, label, n) => {
    const on = s[key] === value;
    const next = writeState({ ...s, [key]: on ? '' : value });
    const zero = !n && !on ? ' zero' : '';
    return `<a class="chip${on ? ' on' : ''}${zero}" href="${next}" data-key="${key}">${e(label)}<span class="n">${n ?? 0}</span></a>`;
  };
  const catChips = uniqueSorted(all, 'cat').map((c) => chip('cat', c, c, cats.get(c))).join('');
  const verdictChips = verdictOrder.map((v) => chip('verdict', v, verdicts[v].short, verd.get(v))).join('');
  const storeOpts = uniqueSorted(all, 'store')
    .map((st) => `<option value="${e(st)}"${s.store === st ? ' selected' : ''}>${e(st)} (${stores.get(st) ?? 0})</option>`).join('');
  const minOpts = discountSteps
    .map((m) => `<option value="${m}"${s.min === m ? ' selected' : ''}>${m ? `${m}% off or more` : 'Any discount'}</option>`).join('');
  const sortOpts = Object.entries(sorts)
    .map(([k, o]) => `<option value="${k}"${s.sort === k ? ' selected' : ''}>${o.label}</option>`).join('');
  return `<section class="filters" aria-label="Search and filters">
  <label class="search"><span class="sr">Search deals</span>
    <svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m10.5 10.5 3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <input id="q" type="search" placeholder="Search 'OLED', 'Dyson', 'LEGO'…" value="${e(s.q)}" autocomplete="off"></label>
  <div class="selects">
    <label><span>Store</span><select id="store"><option value="">All stores</option>${storeOpts}</select></label>
    <label><span>Discount</span><select id="min">${minOpts}</select></label>
    <label><span>Sort</span><select id="sort">${sortOpts}</select></label>
  </div>
  <div class="chips" aria-label="Category">${catChips}</div>
  <div class="chips verdicts" aria-label="Is it really a deal?"><span class="lead">Really a deal?</span>${verdictChips}</div>
</section>`;
}

function activeSummary(s, n, total) {
  const bits = [];
  if (s.q) bits.push(`“${e(s.q)}”`);
  if (s.cat) bits.push(e(s.cat));
  if (s.store) bits.push(`at ${e(s.store)}`);
  if (s.min) bits.push(`${s.min}%+ off`);
  if (s.verdict) bits.push(e(verdicts[s.verdict].label));
  const filt = bits.length ? ` · ${bits.join(' · ')} <a class="reset" href="#/">Clear</a>` : '';
  return `<p class="summary"><strong>${n}</strong> of ${total} deals${filt}</p>`;
}

export function card(d, all, sources) {
  const src = sources[d.src];
  const others = otherStores(d, all);
  const compare = others.length
    ? `<p class="also">Also ${others.map((o) => `<a href="#/deal/${e(o.id)}">${e(o.store)} ${money(o.price)}</a>`).join(', ')}</p>` : '';
  const cond = d.code ? `<p class="cond">${e(d.code)}</p>` : '';
  return `<article class="card" data-id="${e(d.id)}">
  <header>${badge(d)}<span class="score" title="Deal score: real savings weighted by the evidence">${dealScore(d)}</span></header>
  <h3><a href="#/deal/${e(d.id)}">${e(d.title)}</a></h3>
  <p class="where"><span class="store">${e(d.store)}</span> · ${e(d.cat)}</p>
  <p class="price"><span class="now">${money(d.price)}</span> <s>${money(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
  <p class="save">You save ${money(saved(d))}${d.avg ? ` · ${realPercent(d)}% under its tracked average` : ''}</p>
  <p class="why">${e(d.why)}</p>${cond}${compare}
  <footer>
    <p class="checked">Checked ${checkedAt(src.read)} · <a href="${e(src.url)}" target="_blank" rel="noopener">${e(src.name)}</a></p>
    ${buyButton(d)}
  </footer>
</article>`;
}

export function listPage(all, shown, s, sources) {
  const cards = shown.length
    ? shown.map((d) => card(d, all, sources)).join('')
    : `<div class="empty"><p>No deal matches all of these filters.</p><a class="reset" href="#/">Show every deal</a></div>`;
  return `${filterBar(all, s)}${activeSummary(s, shown.length, all.length)}<div class="grid">${cards}</div>`;
}

export function dealPage(d, all, sources) {
  const src = sources[d.src];
  const extra = d.also ? sources[d.also] : null;
  const v = verdicts[d.verdict];
  const others = otherStores(d, all);
  const rows = [d, ...others].sort((a, b) => a.price - b.price)
    .map((o) => `<tr${o.id === d.id ? ' class="this"' : ''}><td>${e(o.store)}</td><td>${money(o.price)}</td><td>−${percentOff(o)}%</td><td>${checkedAt(sources[o.src].read)}</td><td>${buyButton(o, 'mini')}</td></tr>`).join('');
  const avg = d.avg ? `<li><span>Tracked average</span><div><b>${money(d.avg)}</b> → ${realPercent(d)}% real saving</div></li>` : '';
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="d-main">
    <p class="where"><span class="store">${e(d.store)}</span> · ${e(d.cat)}</p>
    <h1>${e(d.title)}</h1>
    <p class="price big"><span class="now">${money(d.price)}</span> <s>${money(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
    <ul class="facts">
      <li><span>Usual price</span><div><b>${money(d.was)}</b> · you save ${money(saved(d))}</div></li>${avg}
      <li><span>Checked</span><b>${checkedAt(src.read)}</b></li>
      <li><span>Price read in</span><div><a href="${e(src.url)}" target="_blank" rel="noopener">${e(src.name)}</a> · prices dated ${e(src.dated)}</div></li>
      ${extra ? `<li><span>Also used</span><a href="${e(extra.url)}" target="_blank" rel="noopener">${e(extra.name)}</a></li>` : ''}
      ${d.code ? `<li><span>Code / condition</span><b>${e(d.code)}</b></li>` : ''}
    </ul>
    ${buyButton(d, 'buy wide')}
  </div>
  <aside class="d-verdict v-${v.tone}">
    <p class="kicker">Is it really a deal?</p>
    <p class="vlabel">${e(v.label)} <span class="score">${dealScore(d)}</span></p>
    <p>${e(d.why)}</p>
    <p class="hint">${e(v.hint)}</p>
  </aside>
  ${others.length ? `<section class="compare"><h2>Same product, other stores</h2><table><thead><tr><th>Store</th><th>Price</th><th>Off</th><th>Checked</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>` : ''}
</article>`;
}

export function notFound() {
  return `<div class="empty"><p>That deal is no longer listed.</p><a class="reset" href="#/">Back to all deals</a></div>`;
}
