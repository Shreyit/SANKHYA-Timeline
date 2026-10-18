// Pauses the always-on ornament animations (swaying jhumkas) while they're scrolled out of view, so they don't keep the
// compositor busy behind the rest of the page.
export function initOffscreenPause() {
  if (!('IntersectionObserver' in window)) return;
  const targets = new Set();
  // hangings are a zero-height strip, so watch the section they hang in
  document.querySelectorAll('.hangings').forEach((h) => targets.add(h.parentElement));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting));
  }, { rootMargin: '100px' });
  targets.forEach((t) => io.observe(t));
}
