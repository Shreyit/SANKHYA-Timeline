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
  const whatsapp = '<svg viewBox="0 0 24 24" aria-hidden="true" class="wa"><path fill="currentColor" stroke="none" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03C2.56 6.83 6.8 2.6 12.05 2.6c2.54 0 4.93.99 6.72 2.79a9.44 9.44 0 0 1 2.78 6.72c0 5.24-4.27 9.4-9.51 9.4zm8.08-17.48A11.3 11.3 0 0 0 12.04.7C5.77.7.66 5.8.66 12.08c0 2 .52 3.97 1.52 5.7L.56 23.7l6.06-1.59a11.36 11.36 0 0 0 5.42 1.38h.01c6.27 0 11.38-5.11 11.38-11.39 0-3.04-1.18-5.9-3.33-8.05z"/></svg>';
  const wa = (p) => `https://wa.me/${p.replace(/\D/g, '')}`;
  const code = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>';
  const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const showPhone = (p) => p.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');
  const head = (m) => `
    <li class="chead">
      <b>${esc(m.name)}</b>
      ${m.email ? `<a href="mailto:${esc(m.email)}" aria-label="Email ${esc(m.name)}" data-cursor="Email ${esc(m.name.split(' ')[0])}">${mail}</a>` : ''}
      ${m.phone ? `<a class="chead__wa" href="${wa(m.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(m.name)}" data-cursor="WhatsApp ${esc(m.name.split(' ')[0])}">${whatsapp}</a>` : ''}
    </li>`;
  const insta = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="3.2"/><circle cx="8" cy="8" r="2.6"/><circle cx="11.6" cy="4.4" r=".9" fill="currentColor" stroke="none"/></svg>';
  const linkedin = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M5.5 7v4M5.5 5v.01M8 11V7.2M8 8.8c0-1 .8-1.8 1.7-1.8s1.3.7 1.3 1.7V11"/></svg>';
  // contact-grid order (the volunteer form keeps its own)
  const CONTACT_ORDER = ['pr-sponsorship', 'digital-media', 'fashion', 'design', 'logistics', 'decor', 'stage', 'prakriti']
    .map((id) => COMMITTEES.find((c) => c.id === id)).filter(Boolean);
  const com = (c) => {
    const heads = core.heads[c.id] || [];
    const partner = core.partners?.[c.id];
    // a partner takes one pill-height row: label, wordmark, then its socials
    const partnerEl = partner ? `<ul class="ccom__heads ccom__partner">
      <li class="chead chead--partner"><span class="chead__tag">In partnership with</span>${partner.logo
        ? `<span class="ccom__partner-logo" role="img" aria-label="${esc(partner.name)}" style="--logo:url('${esc(partner.logo)}')"></span>`
        : `<b>${esc(partner.name)}</b>`}
        ${partner.instagram ? `<a href="${esc(partner.instagram)}" target="_blank" rel="noopener" aria-label="${esc(partner.name)} on Instagram" data-cursor="Instagram">${insta}</a>` : ''}
        ${partner.linkedin ? `<a href="${esc(partner.linkedin)}" target="_blank" rel="noopener" aria-label="${esc(partner.name)} on LinkedIn" data-cursor="LinkedIn">${linkedin}</a>` : ''}
      </li></ul>` : '';
    return `
    <li class="ccom">
      <span class="ccom__art"><span class="sticker" data-sticker="${esc(c.artifact)}" data-sticker-host=".ccom" data-no-intro></span></span>
      <span class="ccom__body">
        <span class="ccom__hindi" lang="hi">${esc(c.hindi)}</span>
        <b class="ccom__name">${esc(c.label)}</b>
        <span class="ccom__rule" aria-hidden="true"></span>
        ${heads.length ? `<ul class="ccom__heads${heads.length === 2 ? ' ccom__heads--pair' : ''}">${heads.map(head).join('')}</ul>` : ''}
        ${partnerEl}
        ${heads.length || partner ? '' : '<span class="ccom__tba">Heads to be announced</span>'}
      </span>
    </li>`;
  };
  const w = core.website;
  // convenor foil cards (src/fx/foil-card.js tilts them and moves the light)
  const conv = (m) => `
    <li class="conv" data-foil>
      <span class="conv__inner">
        <span class="conv__pattern" aria-hidden="true"></span>
        <span class="conv__glare" aria-hidden="true"></span>
        <span class="conv__medal" aria-hidden="true">
            <span class="conv__arch conv__arch--gold"></span><span class="conv__arch conv__arch--ink"></span><span class="conv__arch conv__arch--line"></span>
            <span class="conv__arch conv__arch--paper">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy" />` : `<b>${esc(initials(m.name))}</b>`}</span>
            <span class="conv__bell"></span><span class="conv__finial"></span><span class="conv__plinth"></span>
          </span>
        <span class="conv__who">
          <span class="conv__role">${esc(m.role)}</span>
          <b class="conv__name">${esc(m.name)}</b>
          <span class="conv__rule" aria-hidden="true"></span>
          <span class="conv__acts">
            ${m.phone ? `<a class="conv__wa" href="${wa(m.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(m.name)} on ${esc(showPhone(m.phone))}" title="${esc(showPhone(m.phone))}" data-cursor="WhatsApp ${esc(m.name.split(' ')[0])}">${whatsapp}</a>` : ''}
            ${m.email ? `<a class="conv__wa conv__mail" href="mailto:${esc(m.email)}" aria-label="Mail ${esc(m.name)} at ${esc(m.email)}" title="${esc(m.email)}" data-cursor="Mail ${esc(m.name.split(' ')[0])}">${mail}</a>` : ''}
          </span>
        </span>
      </span>
    </li>`;
  if (committeeEl) committeeEl.innerHTML = core.convenors.map(conv).join('');
  const coreEl = $('[data-core-committee]');
  if (coreEl) coreEl.innerHTML = `
    <section class="core__block" aria-labelledby="core-committees">
      <header class="core-com__head">
        <p class="label">${COMMITTEES.length} teams · tap to WhatsApp</p>
        <h3 id="core-committees" class="h2">Core <em class="em">committee.</em></h3>
      </header>
      <ul class="ccoms">${CONTACT_ORDER.map(com).join('')}</ul>
    </section>
    <aside class="maint" aria-label="Website maintainer">
      <span class="maint__icon">${code}</span>
      <span class="maint__who"><span>${esc(w.role)}</span><b>${esc(w.name)}</b></span>
      ${w.github ? `<a class="maint__gh" href="${esc(w.github)}" target="_blank" rel="noopener" aria-label="${esc(w.name)} on GitHub" data-cursor="GitHub"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 .2a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 .2z"/></svg></a>` : ''}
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
