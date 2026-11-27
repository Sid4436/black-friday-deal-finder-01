// The "is it really a deal?" signal: four honest labels, and a 0–100 score that ranks deals by how much
// a shopper actually saves, weighted by what the evidence says about the usual price.

export const verdicts = {
  low: { label: 'New low', short: 'Lowest seen', tone: 'low', bonus: 22,
    hint: 'The source says this is the lowest price on record.' },
  strong: { label: 'Strong price', short: 'Strong', tone: 'strong', bonus: 8,
    hint: 'A deep cut from the usual price, without a record-low claim.' },
  routine: { label: 'Routine sale', short: 'Routine', tone: 'routine', bonus: -12,
    hint: 'A normal sale price, or it has been this low (or lower) before.' },
  inflated: { label: 'Inflated "was"', short: 'Inflated', tone: 'inflated', bonus: -25,
    hint: 'The crossed-out price is a list price well above what it usually sells for.' },
};

export const verdictOrder = ['low', 'strong', 'routine', 'inflated'];

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

// Real savings: against the tracked average when we have one, else against the stated usual price.
export function realPercent(d) {
  const ref = d.avg ?? d.was;
  return Math.max(0, Math.round((1 - d.price / ref) * 100));
}

export function dealScore(d) {
  const v = verdicts[d.verdict] ?? verdicts.strong;
  const raw = realPercent(d) * 0.9 + v.bonus + Math.min(saved(d), 400) / 40;
  return Math.max(1, Math.min(99, Math.round(raw)));
}
