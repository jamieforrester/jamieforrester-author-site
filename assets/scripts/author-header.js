/* Author masthead follows the original professional scroll threshold:
   the main header is in normal flow, and a separate compact bar only
   appears once the main header has left the viewport. */
(() => {
  const main = document.querySelector('.site-header');
  const compact = document.querySelector('.author-compact-header');
  if (!main || !compact) return;
  let visible = null;
  let scheduled = false;
  function update() {
    scheduled = false;
    const shouldShow = main.getBoundingClientRect().bottom <= 0;
    if (shouldShow !== visible) {
      visible = shouldShow;
      compact.classList.toggle('is-visible', visible);
      compact.toggleAttribute('inert', !visible);
      compact.setAttribute('aria-hidden', String(!visible));
      if (!visible) {
        for (const details of compact.querySelectorAll('details[open]')) details.open = false;
        if (compact.contains(document.activeElement)) main.querySelector('.brand')?.focus({preventScroll:true});
      }
    }
    document.documentElement.style.setProperty('--author-scroll-offset', (compact.offsetHeight + 12) + 'px');
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  update();
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  if (typeof ResizeObserver === 'function') new ResizeObserver(schedule).observe(main);
})();
