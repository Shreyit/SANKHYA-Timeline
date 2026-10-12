// Renders data-driven blocks (stats, event photographs, committee…) from data.js.
import { gsap, ScrollTrigger, SplitText } from '../core/gsap.js';
import { $, $$, reduce, finePointer, esc, pad2 } from '../core/env.js';
import { fest, marquee, recap, committee, culture, lineup } from '../data.js';
import { glyphSvg } from '../brand/artifacts.js';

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
    const group = marquee.map((m) => `<span class="marquee__item">${esc(m)}</span>${glyphSvg('bloom', 'marquee__sep')}`).join('');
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
  const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const person = (m) => `
    <li class="person">
      <span class="person__photo">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy" />` : `<span aria-hidden="true">${esc(initials(m.name))}</span>`}</span>
      <span class="person__who"><b>${esc(m.name)}</b><span>${esc(m.role)}</span></span>
      <span class="person__reach">
        ${m.email ? `<a class="icon-btn" href="mailto:${esc(m.email)}" data-cursor="${esc(m.email)}" aria-label="Email ${esc(m.name)}">${mail}</a>` : ''}
        ${m.phone ? `<a class="icon-btn" href="tel:${esc(m.phone)}" data-cursor="Call ${esc(m.phone)}" aria-label="Call ${esc(m.name)}">${phone}</a>` : ''}
      </span>
    </li>`;
  if (committeeEl) committeeEl.innerHTML = committee.map((t, i) => `
    <section class="team" aria-labelledby="team-${i + 1}">
      <header class="team__head">
        <span class="team__no">${pad2(i + 1)}</span>
        <h3 id="team-${i + 1}" class="team__name">${esc(t.team)}</h3>
        <span class="team__area">${esc(t.area)}</span>
      </header>
      <ul class="people">
        ${t.people.length ? t.people.map(person).join('') : '<li class="person person--tba"><span class="person__photo"><span aria-hidden="true">?</span></span><span class="person__who"><b>To be announced</b><span>Heads are being chosen</span></span></li>'}
      </ul>
    </section>`).join('');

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
