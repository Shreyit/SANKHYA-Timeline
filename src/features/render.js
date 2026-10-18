// Renders data-driven blocks (stats, event photographs, core team…) from data.js.
import { gsap, ScrollTrigger, SplitText } from '../core/gsap.js';
import { $, $$, reduce, finePointer, esc, pad2 } from '../core/env.js';
import { fest, recap, core, culture, lineup } from '../data.js';
import { COMMITTEES } from './volunteer-options.js';

/* ── Render content from data.js ───────────────────────
   Every block is guarded: index.html and recap.html share this bundle but
   each page only includes the sections it needs. */
export function render() {
  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  const theme = $('[data-fest-theme]');
  if (theme) theme.textContent = `${fest.theme} / ${fest.edition}`;

  const mq = $('[data-marquee]');
  if (mq) {
    // every event in the tentative line-up ("A or B" becomes two), with a
    // mehendi ornament between each
    const events = lineup.days.flatMap((d) => d.items.flatMap((i) => i.split(/\s+or\s+/)));
    const orns = ['jhumka-sm', 'mandala', 'pendant'];
    const group = events.map((m, i) => `<span class="marquee__item">${esc(m)}</span><span class="orn orn--${orns[i % orns.length]} marquee__sep" aria-hidden="true"></span>`).join('');
    mq.innerHTML = `<div class="marquee__group">${group}</div><div class="marquee__group">${group}</div>`;
  }

  const cultureEl = $('[data-culture]');
  if (cultureEl) cultureEl.innerHTML = culture.map((item, i) => `
    <article class="culture-card" data-fade>
      <div class="culture-card__top"><span class="label">${pad2(i + 1)} / ${esc(item.label)}</span><span class="sticker culture-card__art" data-sticker="${item.artifact}" data-sticker-host=".culture-card"></span></div>
      <h3>${esc(item.title).replace('\n', '<br>')}</h3>
      <p>${esc(item.text)}</p>
    </article>`).join('');

  const daysEl = $('[data-days]');
  if (daysEl) daysEl.innerHTML = lineup.days.map((d, i) => `
    <section class="day" data-fade aria-labelledby="day-${i + 1}">
      <header class="day__head">
        <h3 id="day-${i + 1}" class="day__title">${esc(d.label)}</h3>
        <span class="day__count">${d.items.length} events</span>
      </header>
      <ol class="day__list">
        ${d.items.map((it, k) => `<li><span class="day__no">${pad2(k + 1)}</span><span class="day__name">${esc(it).replace(/ or /g, ' <span class="day__or">or</span> ')}</span></li>`).join('')}
      </ol>
    </section>`).join('');

  const quote = $('.recap__quote');
  if (quote) quote.textContent = `“${recap.quote}”`;
  const rdates = $('[data-recap-dates]');
  if (rdates) rdates.textContent = `${recap.dates} · TISS Mumbai`;

  const statsEl = $('[data-stats]');
  if (statsEl) statsEl.innerHTML = recap.stats.map((s) => `
    <div class="stat" data-fade>
      <span class="stat__n" data-odometer="${s.n}" aria-label="${s.n}">${odometerDigits(s.n)}</span>
      <span class="label">${esc(s.label)}</span>
    </div>`).join('');

  const film = $('[data-film-gallery]');
  if (film) {
    const photos = recap.photos || [];
    film.hidden = photos.length === 0;
    $('[data-film-track]', film).innerHTML = photos.map((photo) => `
      <li class="filmstrip__frame" data-film-frame>
        <figure>
          <div class="filmstrip__photo">
            <img src="${esc(photo.src)}" ${photo.srcset ? `srcset="${esc(photo.srcset)}"` : ''}
              sizes="(max-width: 767px) 86vw, (max-width: 1200px) 76vw, 960px"
              width="${Number(photo.width) || 1600}" height="${Number(photo.height) || 900}"
              alt="${esc(photo.alt)}" loading="lazy" decoding="async" />
          </div>
        </figure>
      </li>`).join('');
    $('[data-film-position]', film).textContent = `01 / ${pad2(photos.length)}`;
    $('[data-film-controls]', film).hidden = photos.length < 2;
  }

  const committeeEl = $('[data-committee]');
  const mail = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="m2.5 4.5 5.5 4 5.5-4"/></svg>';
  const phone = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5h-2a1 1 0 0 0-1 1C2.5 9 7 13.5 12.5 13.5a1 1 0 0 0 1-1v-2l-2.5-1-1.2 1.2A7 7 0 0 1 5.3 6.2L6.5 5z"/></svg>';
  const code = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>';
  const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const showPhone = (p) => p.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');
  const face = (m) => `<span class="lead__photo">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy" />` : `<span aria-hidden="true">${esc(initials(m.name))}</span>`}</span>`;
  const reach = (m) => `
    ${m.email ? `<a class="reach" href="mailto:${esc(m.email)}" data-cursor="Email ${esc(m.name.split(' ')[0])}">${mail}<span>${esc(m.email)}</span></a>` : ''}
    ${m.phone ? `<a class="reach" href="tel:${esc(m.phone)}" data-cursor="Call ${esc(m.name.split(' ')[0])}">${phone}<span>${esc(showPhone(m.phone))}</span></a>` : ''}`;
  const lead = (m) => `
    <li class="lead">
      <span class="orn orn--mandala lead__orn" aria-hidden="true"></span>
      ${face(m)}
      <span class="lead__who"><b>${esc(m.name)}</b><span>${esc(m.role)}</span></span>
      <span class="lead__reach">${reach(m)}</span>
    </li>`;
  const head = (m) => `
    <li class="chead">
      <b>${esc(m.name)}</b>
      ${m.email ? `<a href="mailto:${esc(m.email)}" aria-label="Email ${esc(m.name)}" data-cursor="Email">${mail}</a>` : ''}
      ${m.phone ? `<a href="tel:${esc(m.phone)}" aria-label="Call ${esc(m.name)}" data-cursor="Call">${phone}</a>` : ''}
    </li>`;
  const com = (c) => {
    const heads = core.heads[c.id] || [];
    return `
    <li class="ccom">
      <span class="ccom__art"><span class="sticker" data-sticker="${esc(c.artifact)}" data-sticker-host=".ccom" data-no-intro></span></span>
      <span class="ccom__body">
        <span class="ccom__hindi" lang="hi">${esc(c.hindi)}</span>
        <b class="ccom__name">${esc(c.label)}</b>
        ${heads.length
          ? `<ul class="ccom__heads">${heads.map(head).join('')}</ul>`
          : '<span class="ccom__tba">Heads to be announced</span>'}
      </span>
    </li>`;
  };
  const w = core.website;
  if (committeeEl) committeeEl.innerHTML = `
    <section class="core__block" aria-labelledby="core-convenors">
      <header class="core__head"><h3 id="core-convenors">Convenors</h3><span>Overall heads · start here</span></header>
      <ul class="leads">${core.convenors.map(lead).join('')}</ul>
    </section>
    <section class="core__block" aria-labelledby="core-committees">
      <header class="core__head"><h3 id="core-committees">Committees</h3><span>${COMMITTEES.length} teams · heads added once elected</span></header>
      <ul class="ccoms">${COMMITTEES.map(com).join('')}</ul>
    </section>
    <aside class="maint" aria-label="Website maintainer">
      <span class="maint__icon">${code}</span>
      <span class="maint__who"><span>${esc(w.role)}</span><b>${esc(w.name)}</b></span>
      <span class="maint__note">Something broken on the site?</span>
      ${w.email ? `<a class="reach reach--solid" href="mailto:${esc(w.email)}?subject=${encodeURIComponent("Sankhya '27 website")}" data-cursor="Report an issue">${mail}<span>Write to ${esc(w.name.split(' ')[0])}</span></a>` : ''}
    </aside>`;

  // Registration: the buttons link to the volunteer drive in the HTML itself, so
  // they work before (or without) this script. With registration closed they
  // become a "soon" badge that scrolls to #register and shows the toast.
  $$('[data-register]').forEach((a) => {
    if (fest.registrationOpen) { a.href = fest.registerUrl; a.dataset.cursor = 'Register'; return; }
    a.href = '#register';
    a.dataset.cursor = 'Opens soon';
    a.classList.add('is-soon');
    a.insertAdjacentHTML('beforeend', '<span class="sr-only"> (opens soon)</span>');
  });
}

function odometerDigits(n) {
  return String(n).padStart(2, '0').split('').map(() =>
    `<span class="digit" aria-hidden="true">${Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join('')}</span>`).join('');
}
