// Pull back from the dam to the upstream gauges and confluences on entry.
(() => {
  const frame = document.querySelector('.dam-landscape');
  if (!frame) return;
  const view = frame.querySelector('.dam-visual');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  function redraw() {
    queued = false;
    const top = frame.getBoundingClientRect().top;
    const h = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (h - top) / (.77 * h)));
    const amount = reduce.matches || frame.clientWidth < 710 ? 0 : .22;
    const scale = 1 + amount * (1 - progress) ** 2;
    view.style.setProperty('--dam-scale', scale.toFixed(4));
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(redraw); }
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  window.addEventListener('pageshow', queue);
  reduce.addEventListener?.('change', queue);
  redraw();
})();
