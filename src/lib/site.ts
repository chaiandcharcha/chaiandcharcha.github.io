import { getCollection, type CollectionEntry } from 'astro:content';

export type Story = CollectionEntry<'stories'>;
export type DeskKey = Story['data']['desk'];

export const SITE = {
  name: 'Chai & Charcha',
  tagline: 'Your daily cup of news.',
  description: 'India and the world, served hot with a side of charcha. Short, sourced news on India, the world, money, the Gulf and sport.',
  instagram: 'https://www.instagram.com/chaiandcharcha.news/',
  instagramHandle: '@chaiandcharcha.news',
  instagramDM: 'https://ig.me/m/chaiandcharcha.news',
  facebook: 'https://www.facebook.com/1379323078605933',
  messenger: 'https://m.me/1379323078605933',
  timeZone: 'Asia/Bahrain',
  // posting slots, Bahrain time (UTC+3)
  slots: [
    { h: 9, label: '☀️ 9 AM · News' },
    { h: 13, label: '🍵 1 PM · Explainer' },
    { h: 19, label: '⚽ 7 PM · Sport' },
  ],
};

export const DESKS: Record<DeskKey, { name: string; desk: string; emoji: string; blurb: string; slot: string; initials: string }> = {
  india:  { name: 'India',      desk: 'India Desk',      emoji: '🏛️', blurb: 'Policy, prices and the economy at home.',      slot: 'Morning cup',     initials: 'IN' },
  world:  { name: 'World',      desk: 'World Desk',      emoji: '🌍', blurb: 'Trade deals, diplomacy and big global moves.', slot: 'Morning cup',     initials: 'WD' },
  money:  { name: 'Money',      desk: 'Money Desk',      emoji: '💰', blurb: 'Rates, markets and what they mean for you.',    slot: 'Morning cup',     initials: 'MN' },
  gulf:   { name: 'Gulf & NRI', desk: 'Gulf & NRI Desk', emoji: '🌴', blurb: 'Flights, rules and money for pravasis.',        slot: 'Lunch explainer', initials: 'GN' },
  sports: { name: 'Sports',     desk: 'Sports Desk',     emoji: '⚽', blurb: 'Football first, plus chess, cricket and more.', slot: 'Evening cup',     initials: 'SP' },
};
export const DESK_ORDER: DeskKey[] = ['india', 'world', 'money', 'gulf', 'sports'];

/** Link inside the site, respecting the GitHub Pages base path. */
export function url(path = '/') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + (path.startsWith('/') ? path : '/' + path);
}

export const storyUrl = (s: Story) => url(`/stories/${s.id}/`);
export const deskUrl = (d: DeskKey) => url(`/desk/${d}/`);

/** Published stories, newest first. */
export async function getStories() {
  const all = await getCollection('stories', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Title as HTML with the highlight word wrapped in the marker style. */
export function markTitle(title: string, highlight?: string) {
  const t = esc(title);
  if (!highlight) return t;
  const h = esc(highlight);
  const i = t.indexOf(h);
  return i < 0 ? t : t.slice(0, i) + `<span class="mk">${h}</span>` + t.slice(i + h.length);
}

export function fmtDate(d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, ...opts }).format(d);
}
export const fmtLong = (d: Date) =>
  fmtDate(d, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).replace(' am', ' AM').replace(' pm', ' PM');

/** "1 cup read" style reading time (one cup ≈ 200 words). */
export function cups(body = '') {
  const n = Math.max(1, Math.round(body.split(/\s+/).length / 200));
  return n === 1 ? '1 cup read' : `${n} cups read`;
}

/** Source count shown in the fact-check line. */
export function sourceCount(sources: string) {
  const n = sources.split(/,|;| and /).map((s) => s.trim()).filter((s) => s && !/^\(?\d/.test(s)).length;
  return Math.max(2, Math.min(n, 9));
}
