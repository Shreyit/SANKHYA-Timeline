// Volunteer page: the application form and its set pieces — a bead mala that
// fills as steps are done, committee sticker tiles, and a live application
// card on a lanyard that is stamped on success. Stickers are animated by
// fx/artifacts.js.
import { gsap } from '../core/gsap.js';
import { $, $$, reduce, esc } from '../core/env.js';
import { glyphSvg, artifactSvg, ARTIFACT_NAMES } from '../brand/artifacts.js';
import { activateSticker } from '../fx/artifacts.js';
import { COURSES, COMMITTEES, EMAIL_DOMAINS, committeeAllowed, maxCommittees } from './volunteer-options.js';

// The Supabase Edge Function that stores applications and emails a confirmation
// (supabase/functions/volunteer). Set VITE_VOLUNTEER_URL in .env.local and on Vercel.
const ENDPOINT = import.meta.env.VITE_VOLUNTEER_URL || '';

/* ── The form ── */
function initForm(form) {
  // committees: picked ids in order (1st choice first); BSASS 2024-28 may pick two
  const state = { course: null, batch: null, committees: [] };
  const domainSel = $('[data-domains]', form);
  domainSel.innerHTML = EMAIL_DOMAINS.map((d) => `<option value="${d}">@${d}</option>`).join('');

  $('[data-courses]', form).innerHTML = COURSES.map((c) => `
    <label class="choice choice--course">
      <input type="radio" name="course" value="${c.id}" required />
      <span class="choice__body"><span class="choice__title">${esc(c.label)}</span><span class="choice__sub">${c.batches.length} batches</span></span>
    </label>`).join('');

  $('[data-vcoms]', form).innerHTML = COMMITTEES.map((c) => `
    <label class="vcom" data-vcom="${c.id}">
      <input type="checkbox" name="committee" value="${c.id}" />
      <span class="vcom__art"><span class="sticker" data-sticker="${c.artifact}" data-sticker-host=".vcom" data-no-intro></span></span>
      <span class="vcom__body">
        <span class="vcom__hindi" lang="hi">${c.hindi}</span>
        <span class="vcom__title">${esc(c.label)}${c.sub ? ` <span class="vcom__sub">${esc(c.sub)}</span>` : ''}</span>
        <span class="vcom__text">${esc(c.text)}</span>
        ${c.onlyLabel ? `<span class="vcom__lock">${esc(c.onlyLabel)}</span>` : ''}
      </span>
      <span class="vcom__tick" aria-hidden="true"></span>
    </label>`).join('');

  const batchStep = $('[data-batch-step]', form);
  const renderBatches = () => {
    const course = COURSES.find((c) => c.id === state.course);
    batchStep.hidden = !course;
    if (!course) return;
    $('[data-batches]', form).innerHTML = course.batches.map((b) => `
      <label class="choice choice--pill"><input type="radio" name="batch" value="${b}" ${b === state.batch ? 'checked' : ''} required /><span>${b.replace('-', '–')}</span></label>`).join('');
    if (!reduce) gsap.from($$('.choice--pill', batchStep), { y: 10, opacity: 0, stagger: 0.04, duration: 0.4, ease: 'expo.out' });
  };

  // Tiles act like radio buttons, or allow two picks (numbered 1 and 2) for
  // BSASS 2024-28. A restricted committee (via `only` in volunteer-options.js)
  // is only pickable for its course + batch.
  const aside = $('[data-com-aside]', form);
  const pick = (id, on) => {
    state.committees = state.committees.filter((x) => x !== id);
    if (on) state.committees.push(id);
    const max = maxCommittees(state.course, state.batch);
    while (state.committees.length > max) state.committees.shift();
    renderPicks();
  };
  const renderPicks = () => {
    const two = maxCommittees(state.course, state.batch) > 1;
    if (aside) aside.textContent = two ? 'choose one or two' : 'choose one';
    COMMITTEES.forEach((c) => {
      const el = $(`[data-vcom="${c.id}"]`, form);
      const rank = state.committees.indexOf(c.id);
      $('input', el).checked = rank > -1;
      const tick = $('.vcom__tick', el);
      if (two && rank > -1) tick.dataset.rank = rank + 1; else delete tick.dataset.rank;
    });
  };
  const syncCommittees = () => {
    COMMITTEES.forEach((c) => {
      const el = $(`[data-vcom="${c.id}"]`, form);
      const input = $('input', el);
      const ok = committeeAllowed(c, state.course, state.batch);
      input.disabled = !ok;
      el.classList.toggle('is-locked', !ok);
      if (!ok && state.committees.includes(c.id)) {
        state.committees = state.committees.filter((x) => x !== c.id);
        showPicks();
        setErr('committee', `${c.label} is open only to ${c.onlyLabel.replace(' only', '')}. Pick another committee.`);
      }
    });
    pick(null, false); // trims to one pick if the batch no longer allows two
    showPicks();
  };

  const box = $('[data-preview]');
  const card = $('[data-vcard]');
  let shown; // the committee the card's big sticker currently shows
  const preview = (id) => {
    const c = COMMITTEES.find((x) => x.id === id);
    if (!box) return;
    shown = id;
    const art = $('[data-preview-motif]', box);
    art.innerHTML = `<span class="sticker" data-sticker="${c ? c.artifact : 'sun'}"></span>`;
    activateSticker(art.firstElementChild);
    $('[data-preview-kicker]', box).textContent = c ? c.hindi : 'Choose a committee';
    $('[data-preview-title]', box).textContent = c ? c.label + (c.sub ? ` · ${c.sub}` : '') : 'Where will you fit?';
    $('[data-preview-text]', box).textContent = c ? c.text : 'Every committee keeps a part of Sankhya alive. Pick one to see what it does.';
    if (!reduce && id) {
      gsap.fromTo(['[data-preview-kicker]', '[data-preview-title]', '[data-preview-text]'].map((q) => $(q, box)), { y: 10, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: 'expo.out' });
      nudge(7);
    }
  };
  // the card always leads with the 1st choice; a 2nd choice sits below it, smaller
  const showPicks = () => {
    if (!box) return;
    const [first = null, second = null] = state.committees;
    if (first !== shown) preview(first);
    const c1 = COMMITTEES.find((x) => x.id === first);
    const c2 = COMMITTEES.find((x) => x.id === second);
    if (c1) $('[data-preview-kicker]', box).textContent = c2 ? `1st choice · ${c1.hindi}` : c1.hindi;
    const row = $('[data-preview-second]', box);
    const wasHidden = row.hidden;
    row.hidden = !c2;
    if (!c2) return;
    const art = $('[data-preview-second-art]', box);
    if (art.dataset.id !== second) {
      art.dataset.id = second;
      art.innerHTML = `<span class="sticker" data-sticker="${c2.artifact}" data-no-intro></span>`;
      activateSticker(art.firstElementChild);
      $('[data-preview-second-label]', box).textContent = c2.label;
      if (!reduce) { gsap.fromTo(row, { y: wasHidden ? 8 : 0, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'expo.out' }); nudge(4); }
    }
  };

  // the card hangs from its lanyard: idle sway, a kick on every update, a lean toward the pointer
  const nudge = (deg) => {
    if (reduce || !card) return;
    gsap.timeline({ overwrite: 'auto' })
      .to(card, { rotation: deg, duration: .25, ease: 'sine.out' })
      .to(card, { rotation: 0, duration: 2.2, ease: 'elastic.out(1, .2)' });
  };
  if (card && !reduce) {
    gsap.set(card, { transformOrigin: '50% -40px' });
    gsap.to('.lanyard', { rotation: 1.2, transformOrigin: '50% 0', duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const tiltX = gsap.quickTo(card, 'rotationX', { duration: .8, ease: 'power3.out' });
    const tiltY = gsap.quickTo(card, 'rotationY', { duration: .8, ease: 'power3.out' });
    box.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      tiltY(((e.clientX - r.left) / r.width - .5) * 16);
      tiltX(-((e.clientY - r.top) / r.height - .5) * 12);
    });
    box.addEventListener('pointerleave', () => { tiltX(0); tiltY(0); });
  }

  // live card rows + the progress mala
  const beads = $$('[data-mala] li');
  const sync = () => {
    const v = values();
    const course = COURSES.find((c) => c.id === v.course);
    const set = (k, txt) => { const el = $(`[data-card="${k}"]`); if (el && el.textContent !== txt) el.textContent = txt; };
    set('name', v.name || 'Your name');
    set('course', course ? `${course.short}${v.batch ? ` · ${v.batch.replace('-', '–')}` : ''}` : '—');
    set('email', local.value.trim() ? v.email : '—');
    const done = [!RULES.name(v), !RULES.whatsapp(v), !RULES.email(v), !!v.course, !!v.batch, !!v.committee];
    beads.forEach((b, i) => {
      if (b.classList.contains('is-done') === done[i]) return;
      b.classList.toggle('is-done', done[i]);
      if (done[i] && !reduce) gsap.fromTo(b, { scale: .6 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
    });
  };

  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'course') { state.course = t.value; state.batch = null; renderBatches(); setErr('course'); }
    if (t.name === 'batch') { state.batch = t.value; setErr('batch'); }
    if (t.name === 'committee') { pick(t.value, t.checked); showPicks(); setErr('committee'); }
    if (t.name === 'course' || t.name === 'batch') syncCommittees();
    if (t.name === 'consent' && t.checked) setErr('consent');
    sync();
  });
  form.addEventListener('input', sync);
  syncCommittees();

  // WhatsApp: digits only, accept a pasted +91 / 0 prefix
  const wa = form.elements.whatsapp;
  wa.addEventListener('input', () => {
    let d = wa.value.replace(/\D/g, '');
    if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
    if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
    d = d.slice(0, 10);
    wa.value = d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
  });
  // Email: if someone types/pastes a full address, split it into user + domain
  const local = form.elements.email_local;
  local.addEventListener('input', () => {
    const [u, dom] = local.value.toLowerCase().split('@');
    if (dom !== undefined) {
      local.value = u;
      if (EMAIL_DOMAINS.includes(dom)) domainSel.value = dom;
      else if (dom) setErr('email', 'Use your TISS email — @stud.tiss.ac.in or @stud.tiss.edu.');
    }
  });

  const setErr = (name, msg = '') => {
    const el = $(`[data-err="${name}"]`, form);
    if (el) el.textContent = msg;
    const field = { name: form.elements.name, whatsapp: wa, email: local }[name];
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  ['name', 'whatsapp'].forEach((n) => form.elements[n].addEventListener('blur', () => validate(n)));
  local.addEventListener('blur', () => validate('email'));

  const values = () => ({
    name: form.elements.name.value.trim().replace(/\s+/g, ' '),
    whatsapp: wa.value.replace(/\D/g, ''),
    email: `${local.value.trim().toLowerCase()}@${domainSel.value}`,
    course: state.course, batch: state.batch,
    committee: state.committees[0] || null, committee_2: state.committees[1] || null,
    consent: form.elements.consent.checked, website: form.elements.website.value,
  });
  const RULES = {
    name: (v) => (/^[^\d@<>{}]{2,120}$/.test(v.name) && v.name.includes(' ') ? '' : 'Enter your full name (first and last).'),
    whatsapp: (v) => (/^[6-9]\d{9}$/.test(v.whatsapp) ? '' : 'Enter a valid 10-digit WhatsApp number.'),
    email: (v) => (/^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?@/.test(v.email) ? '' : 'Enter your TISS email username.'),
    course: (v) => (v.course ? '' : 'Choose your course.'),
    batch: (v) => (v.batch ? '' : 'Choose your batch.'),
    committee: (v) => (v.committee ? '' : 'Choose one committee.'),
    consent: (v) => (v.consent ? '' : 'Please confirm to continue.'),
  };
  const validate = (only) => {
    const v = values();
    let first = null;
    for (const [k, rule] of Object.entries(RULES)) {
      if (only && k !== only) continue;
      const msg = rule(v);
      setErr(k, msg);
      if (msg && !first) first = k;
    }
    return first;
  };

  preview(null);
  sync();

  const banner = $('[data-form-error]', form);
  const label = $('[data-submit-label]', form);
  const btn = $('.apply-submit', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    banner.hidden = true;
    const bad = validate();
    if (bad) {
      const target = { name: form.elements.name, whatsapp: wa, email: local }[bad] || $(`[data-err="${bad}"]`, form).closest('fieldset, .apply-foot');
      target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      target.focus?.({ preventScroll: true });
      return;
    }
    btn.disabled = true; btn.classList.add('is-loading'); label.textContent = 'Sending…';
    try {
      if (!ENDPOINT) throw new Error('Applications are not connected yet. Please try again later.');
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values()) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(body.detail)
          ? body.detail.map((d) => String(d.msg).replace(/^Value error, /, '')).join(' ')
          : body.detail || 'Something went wrong. Please try again.';
        throw new Error(msg);
      }
      done(body);
    } catch (err) {
      banner.textContent = err instanceof TypeError
        ? "Couldn't reach the Sankhya server. Check your connection and try again in a moment."
        : err.message;
      banner.hidden = false;
      banner.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    } finally {
      btn.disabled = false; btn.classList.remove('is-loading'); label.textContent = 'Send application';
    }
  });

  const done = (v) => {
    const panel = $('[data-done]');
    const label = (id) => COMMITTEES.find((x) => x.id === id)?.label;
    const which = [label(v.committee) || v.committee_label, label(v.committee_2)].filter(Boolean).join(' and ');
    $('[data-done-name]', panel).textContent = v.name.split(' ')[0];
    $('[data-done-text]', panel).textContent = `Your application for ${which} is in. A confirmation is on its way to ${v.email}, and the convenors will reach you on WhatsApp.`;
    form.hidden = true; panel.hidden = false;
    $('.mala')?.classList.add('is-complete');
    activateSticker($('.vol-done__diya', panel));
    panel.focus({ preventScroll: true });
    window.scrollTo({ top: $('#apply').offsetTop - 40, behavior: reduce ? 'auto' : 'smooth' });
    const stamp = $('[data-stamp]');
    if (stamp) stamp.hidden = false;
    if (reduce) return;
    gsap.from(panel.children, { y: 20, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'expo.out', delay: .2 });
    gsap.timeline({ delay: .5 })
      .fromTo(stamp, { scale: 2.4, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -12, duration: .32, ease: 'power4.in' })
      .add(() => { nudge(-10); confetti(card); })
      .fromTo(card, { y: 0 }, { y: 6, duration: .08, yoyo: true, repeat: 1 }, '<');
  };
}

function confetti(from) {
  if (!from) return;
  const r = from.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const bits = Array.from({ length: 22 }, (_, i) => {
    const el = document.createElement('span');
    el.innerHTML = artifactSvg(ARTIFACT_NAMES[i % ARTIFACT_NAMES.length], { paper: false });
    layer.append(el);
    gsap.set(el, { x: r.left + r.width / 2, y: r.top + r.height * .45, xPercent: -50, yPercent: -50, scale: .3 });
    return el;
  });
  const tl = gsap.timeline({ onComplete: () => layer.remove() });
  bits.forEach((el) => {
    const a = gsap.utils.random(-Math.PI * .95, -Math.PI * .05), v = gsap.utils.random(160, 380);
    tl.to(el, { x: `+=${Math.cos(a) * v}`, duration: 1.6, ease: 'power2.out' }, 0)
      .to(el, { y: `+=${Math.sin(a) * v}`, duration: .6, ease: 'power2.out' }, 0)
      .to(el, { y: `+=${gsap.utils.random(260, 420)}`, duration: 1, ease: 'power2.in' }, .6)
      .to(el, { scale: gsap.utils.random(.6, 1), rotation: gsap.utils.random(-260, 260), duration: 1.6, ease: 'power1.out' }, 0)
      .to(el, { opacity: 0, duration: .4 }, 1.2);
  });
}

export function initVolunteer() {
  const form = $('[data-volunteer-form]');
  if (!form) return;
  $$('[data-glyph]').forEach((el) => { el.innerHTML = glyphSvg(el.dataset.glyph); });
  initForm(form);
  // a committee sticker in the hero pre-selects that committee (if allowed yet)
  $$('[data-pick]').forEach((a) => a.addEventListener('click', () => {
    const input = $(`input[name="committee"][value="${a.dataset.pick}"]`, form);
    if (input && !input.disabled && !input.checked) { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })); }
  }));
  // let the server say whether applications are open
  if (ENDPOINT) fetch(ENDPOINT).then((r) => r.json()).then((o) => {
    if (o.open === false) {
      const b = $('[data-form-error]', form);
      b.textContent = 'Volunteer applications are closed right now.'; b.hidden = false;
      $('.apply-submit', form).disabled = true;
    }
  }).catch(() => { /* server unreachable: the submit handler explains it */ });
}
