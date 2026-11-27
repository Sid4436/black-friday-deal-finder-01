// Small text helpers shared by every view.

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function money(n) {
  const cents = Math.round(n * 100) % 100 !== 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 });
}

const monthDay = { month: 'short', day: 'numeric', timeZone: 'UTC' };

export function checkedAt(iso) {
  const d = new Date(iso);
  const time = d.toISOString().slice(11, 16);
  return `${d.toLocaleDateString('en-US', monthDay)}, ${time} UTC`;
}

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
