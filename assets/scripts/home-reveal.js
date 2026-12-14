/* Author-page progressive enhancement. The content is visible without JS
   or IntersectionObserver; only initially off-screen blocks are animated. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) return;
  const targets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!targets.length) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, {rootMargin: '0px 0px -28px 0px', threshold: 0});
  function reveal(target) {
    target.classList.remove('reveal-pending');
    observer.unobserve(target);
  }
  for (const target of targets) {
    if (target.getBoundingClientRect().top < window.innerHeight - 28) continue;
    target.classList.add('reveal-ready', 'reveal-pending');
    observer.observe(target);
  }
  // Never leave a keyboard-focused control visually hidden.
  document.addEventListener('focusin', event => {
    const target = event.target.closest('[data-reveal]');
    if (target) reveal(target);
  });
  // Respond immediately if the operating system preference changes.
  const reduce = event => {
    if (event.matches) {
      targets.forEach(reveal);
      observer.disconnect();
    }
  };
  if (typeof preference.addEventListener === 'function') preference.addEventListener('change', reduce);
  else if (typeof preference.addListener === 'function') preference.addListener(reduce);
})();
