// The finder's state lives in the address (#/?q=…&cat=…), so every filtered view can be bookmarked,
// shared, and restored with the back button. This module reads it, writes it, and applies it.

import { dealScore, percentOff, saved, verdictOrder } from './verdict.js';

export const defaults = { q: '', cat: '', store: '', min: 0, verdict: '', sort: 'score' };

export const sorts = {
  score: { label: 'Best deal first', by: (a, b) => dealScore(b) - dealScore(a) },
  percent: { label: 'Biggest % off', by: (a, b) => percentOff(b) - percentOff(a) },
  saved: { label: 'Most $ saved', by: (a, b) => saved(b) - saved(a) },
  price: { label: 'Lowest price', by: (a, b) => a.price - b.price },
};

export const discountSteps = [0, 20, 30, 40, 50];

export function readState(query) {
  const p = new URLSearchParams(query);
  const s = { ...defaults };
  for (const k of Object.keys(defaults)) if (p.has(k)) s[k] = p.get(k);
  s.min = Number(s.min) || 0;
  if (!sorts[s.sort]) s.sort = 'score';
  if (s.verdict && !verdictOrder.includes(s.verdict)) s.verdict = '';
  return s;
}

export function writeState(s) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(s)) if (v !== defaults[k] && v !== '') p.set(k, String(v));
  const q = p.toString();
  return q ? `#/?${q}` : '#/';
}

const words = (s) => s.toLowerCase().split(/\s+/).filter(Boolean);

export function matches(deal, s) {
  if (s.cat && deal.cat !== s.cat) return false;
  if (s.store && deal.store !== s.store) return false;
  if (s.verdict && deal.verdict !== s.verdict) return false;
  if (percentOff(deal) < s.min) return false;
  const hay = `${deal.title} ${deal.store} ${deal.cat}`.toLowerCase();
  return words(s.q).every((w) => hay.includes(w));
}

export function applyState(deals, s) {
  return deals.filter((d) => matches(d, s)).sort(sorts[s.sort].by);
}

// How many deals each option would leave, given every other active filter: shown beside each choice.
export function countBy(deals, s, key) {
  const counts = new Map();
  for (const d of deals) {
    if (!matches(d, { ...s, [key]: '' })) continue;
    counts.set(d[key], (counts.get(d[key]) ?? 0) + 1);
  }
  return counts;
}

export const uniqueSorted = (deals, key) => [...new Set(deals.map((d) => d[key]))].sort();
