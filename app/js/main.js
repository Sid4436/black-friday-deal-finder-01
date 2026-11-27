// Boots the finder: reads the address, draws the page, and keeps the address in step with the controls.

import { deals } from '../data/deals.js';
import { sources } from '../data/sources.js';
import { readState, writeState, applyState } from './filters.js';
import { listPage, dealPage, notFound } from './render.js';
import { verdicts } from './verdict.js';

const app = document.getElementById('app');
let typingTimer = 0;

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const deal = hash.match(/^\/deal\/([\w-]+)/);
  if (deal) {
    const d = deals.find((x) => x.id === deal[1]);
    app.innerHTML = d ? dealPage(d, deals, sources) : notFound();
    document.title = d ? `${d.title} · ${d.store} · Tagwise` : 'Tagwise';
    window.scrollTo(0, 0);
    return;
  }
  const s = readState(hash.split('?')[1] ?? '');
  const hadFocus = document.activeElement?.id === 'q';
  const caret = hadFocus ? document.activeElement.selectionStart : 0;
  app.innerHTML = listPage(deals, applyState(deals, s), s, sources);
  document.title = 'Tagwise · Black Friday deals, checked';
  if (hadFocus) {
    const q = document.getElementById('q');
    q.focus();
    q.setSelectionRange(caret, caret);
  }
}

function currentState() {
  return readState((location.hash.split('?')[1]) ?? '');
}

function go(next) {
  const target = writeState(next);
  if (location.hash !== target) location.hash = target;
  else route();
}

app.addEventListener('input', (ev) => {
  if (ev.target.id !== 'q') return;
  clearTimeout(typingTimer);
  const value = ev.target.value;
  typingTimer = setTimeout(() => go({ ...currentState(), q: value }), 160);
});

app.addEventListener('change', (ev) => {
  const id = ev.target.id;
  if (!['store', 'min', 'sort'].includes(id)) return;
  go({ ...currentState(), [id]: id === 'min' ? Number(ev.target.value) : ev.target.value });
});

function fillHeader() {
  const lows = deals.filter((d) => d.verdict === 'low').length;
  const stores = new Set(deals.map((d) => d.store)).size;
  const reads = deals.map((d) => sources[d.src].read).sort();
  const t = (iso) => iso.slice(11, 16);
  document.getElementById('stats').innerHTML =
    `<li><b>${deals.length}</b> deals</li><li><b>${stores}</b> stores</li><li><b>${lows}</b> ${verdicts.low.label.toLowerCase()}s</li>` +
    `<li>Checked Nov 27, ${t(reads[0])}–${t(reads[reads.length - 1])} UTC</li>`;
}

fillHeader();
window.addEventListener('hashchange', route);
route();
