// Small bits of browser behaviour shared by every page. No tracking, no cookies.

const SLOTS = [9, 13, 19]; // posting times, Bahrain (UTC+3)
const pad = (n: number) => String(n).padStart(2, '0');

function countdown() {
  const set = (sel: string, v: string) => document.querySelectorAll<HTMLElement>(sel).forEach((e) => (e.textContent = v));
  const tick = () => {
    const b = new Date(Date.now() + 3 * 3600e3); // Bahrain clock in the UTC fields
    const h = b.getUTCHours() + b.getUTCMinutes() / 60 + b.getUTCSeconds() / 3600;
    let next = SLOTS.find((s) => s > h);
    const add = next === undefined ? 24 + SLOTS[0] - h : next - h;
    if (next === undefined) next = SLOTS[0];
    const secs = Math.round(add * 3600), H = Math.floor(secs / 3600), M = Math.floor((secs % 3600) / 60), S = secs % 60;
    set('[data-count]', `${pad(H)}:${pad(M)}:${pad(S)}`);
    set('[data-count-short]', `${pad(H)}:${pad(M)}`);
    set('[data-h]', pad(H)); set('[data-m]', pad(M)); set('[data-s]', pad(S));
    document.querySelectorAll<HTMLElement>('[data-slot]').forEach((el) => el.classList.toggle('next', +el.dataset.slot! === next));
    const hr = b.getUTCHours();
    set('[data-edition]', hr < 12 ? 'Morning edition' : hr < 17 ? 'Afternoon edition' : 'Evening edition');
  };
  tick();
  setInterval(tick, 1000);
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  document.querySelectorAll('[data-today]').forEach((e) => (e.textContent = today));
}

function marquees() {
  document.querySelectorAll<HTMLElement>('[data-loop]').forEach((r) => {
    const copy = r.innerHTML;
    r.insertAdjacentHTML('beforeend', copy);
    // the copy is decorative: hide it from screen readers and keyboard
    Array.from(r.children).slice(r.children.length / 2).forEach((c) => {
      c.setAttribute('aria-hidden', 'true');
      if (c instanceof HTMLAnchorElement) c.tabIndex = -1;
    });
  });
}

function reveal() {
  const els = document.querySelectorAll('.reveal, .mk');
  if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

function relativeTimes() {
  document.querySelectorAll<HTMLTimeElement>('time[data-rel]').forEach((t) => {
    const mins = (Date.now() - new Date(t.dateTime).valueOf()) / 60000;
    if (mins < 0 || mins > 36 * 60) return;
    t.textContent = mins < 60 ? `${Math.max(1, Math.round(mins))} min ago` : `${Math.round(mins / 60)} hr ago`;
  });
}

function agoLabels() {
  document.querySelectorAll<HTMLTimeElement>('time[data-ago]').forEach((t) => {
    const h = (Date.now() - new Date(t.dateTime).valueOf()) / 3600e3;
    if (h < 0) return;
    t.textContent = h < 1 ? 'Just now' : h < 24 ? `${Math.round(h)}h ago` : h < 48 ? 'Yesterday' : h < 24 * 7 ? `${Math.floor(h / 24)} days ago` : t.textContent;
  });
}

// "Today's cups": ticks a slot when a story from today (Bahrain time) is on the site
function todayCups() {
  const box = document.querySelector<HTMLElement>('[data-todaycups]');
  if (!box) return;
  const items: { t: string; u: string; h: string }[] = JSON.parse(box.dataset.todaycups!);
  const bh = (d: Date) => new Date(d.valueOf() + 3 * 3600e3); // Bahrain clock in UTC fields
  const now = bh(new Date());
  const day = now.toISOString().slice(0, 10);
  const hourNow = now.getUTCHours() + now.getUTCMinutes() / 60;
  const windows: Record<string, [number, number]> = { '9': [0, 13], '13': [13, 19], '19': [19, 24] };
  box.querySelectorAll<HTMLElement>('[data-slot-row]').forEach((li) => {
    const slot = +li.dataset.slotRow!;
    const [a, b] = windows[String(slot)];
    const hit = items.find((s) => { const d = bh(new Date(s.t)); const h = d.getUTCHours(); return d.toISOString().slice(0, 10) === day && h >= a && h < b; });
    const small = li.querySelector('small')!, st = li.querySelector('.tc-st')!;
    if (hit) {
      li.classList.add('done'); st.textContent = '✅';
      small.innerHTML = `<a href="${hit.u}">${hit.h.replace(/</g, '&lt;')}</a>`;
    } else if (hourNow < slot) {
      li.classList.add('soon'); small.textContent = `Pouring at ${slot > 12 ? slot - 12 : slot} ${slot >= 12 ? 'PM' : 'AM'}`;
    } else {
      small.textContent = 'Served on Instagram'; st.textContent = '☕';
    }
  });
}

function votes() {
  document.querySelectorAll<HTMLElement>('[data-vote]').forEach((group) => {
    const out = group.parentElement!.querySelector<HTMLElement>('[data-voted]');
    group.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      if (out) out.innerHTML = `Nice! Now tell us why: <a href="${group.dataset.vote}" target="_blank" rel="noopener">comment on Instagram →</a>`;
    }));
  });
}

function copyText(text: string) {
  const fallback = () => {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    t.remove();
  };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(fallback);
  fallback();
  return Promise.resolve();
}

function contactForm() {
  const f = document.querySelector<HTMLFormElement>('[data-contact]');
  if (!f) return;
  const err = f.querySelector<HTMLElement>('[data-err]')!, done = f.querySelector<HTMLElement>('[data-done]')!;
  const links: Record<string, string> = { ig: f.dataset.ig!, fb: f.dataset.fb! };
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const via = ((e as SubmitEvent).submitter as HTMLElement | null)?.dataset.via || 'ig';
    const el = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
    const v = (n: string) => el(n).value.trim();
    const reason = (f.querySelector('input[name=reason]:checked') as HTMLInputElement).value;
    if (!v('name')) { err.textContent = 'Please add your name.'; el('name').focus(); return; }
    if (!v('message')) { err.textContent = 'Please write a message.'; el('message').focus(); return; }
    if (v('email') && !el('email').checkValidity()) { err.textContent = "That email doesn't look right."; el('email').focus(); return; }
    err.textContent = '';
    const lines = [`Hi Chai & Charcha! (${reason})`, '', v('message'), '', `Name: ${v('name')}`];
    if (v('place')) lines.push(`From: ${v('place')}`);
    if (v('email')) lines.push(`Email: ${v('email')}`);
    if (v('phone')) lines.push(`Phone: ${v('phone')}`);
    if (v('social')) lines.push(`Instagram/Facebook: ${v('social')}`);
    lines.push('(Sent from the website)');
    const win = window.open('about:blank', '_blank');
    copyText(lines.join('\n')).finally(() => {
      done.hidden = false;
      if (win) win.location.href = links[via]; else location.href = links[via];
    });
  });
}

function share() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy-link]').forEach((b) => b.addEventListener('click', () => {
    copyText(location.href).then(() => { b.textContent = '✅ Link copied'; setTimeout(() => (b.textContent = '🔗 Copy link'), 2000); });
  }));
}

function activeChip() {
  const a = document.querySelector<HTMLElement>(".chips-nav [aria-current]");
  if (a && a.parentElement) a.parentElement.scrollLeft = a.offsetLeft - 16;
}

export function initSite() {
  activeChip();
  countdown(); marquees(); reveal(); relativeTimes(); agoLabels(); todayCups(); votes(); contactForm(); share();
}
