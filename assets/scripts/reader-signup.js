/* Native Kit HTML submission: no embedded third-party script, analytics
   or subscriber-identification cookies on the author's website.
   A valid, affirmative registration navigates to Kit's own service. */
(() => {
  const form = document.getElementById('reader-signup');
  if (!form) return;
  const status = document.getElementById('reader-status');
  const button = form.querySelector('button[type="submit"]');
  const allowed = location.protocol === 'https:' &&
    ['jamieforrester.com','www.jamieforrester.com'].includes(location.hostname);
  if (!allowed) {
    button.disabled = true;
    status.textContent = 'Local preview: registration is available on the live website.';
    form.addEventListener('submit', event => event.preventDefault(), true);
    return;
  }
  button.disabled = false;
  form.addEventListener('submit', event => {
    if (!form.checkValidity()) {
      event.preventDefault();
      form.reportValidity();
      return;
    }
    form.action = 'https://app.kit.com/forms/10328458/subscriptions';
  }, true);
})();
