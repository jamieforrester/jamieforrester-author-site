/* Homepage contact dialog, using the same Web3Forms integration as Practice.
   Native dialog handles keyboard focus trapping and Escape dismissal. */
(() => {
  const dialog = document.getElementById('jfContactOverlay');
  const form = document.getElementById('jfContactForm');
  if (!dialog || !form || typeof dialog.showModal !== 'function') return;
  const wrap = document.getElementById('jfContactFormWrap');
  const success = document.getElementById('jfContactSuccess');
  const status = document.getElementById('jfContactStatus');
  const subject = document.getElementById('jfContactSubject');
  const source = document.getElementById('jfContactSource');
  const button = form.querySelector('[type="submit"]');
  const preview = location.protocol !== 'https:' || !['jamieforrester.com','www.jamieforrester.com'].includes(location.hostname);
  let trigger = null;
  let sending = false;
  let previousDefault = '';
  if (preview) {
    const notice = document.createElement('p');
    notice.className = 'jf-contact-local-notice';
    notice.textContent = 'Local preview: online submission is disabled. Use the email link above to send a real enquiry.';
    form.before(notice);
    button.disabled = true;
  }
  function openContact(link) {
    if (dialog.open) return;
    trigger = link || document.activeElement;
    if (!sending) {
      wrap.hidden = false;
      success.hidden = true;
      status.textContent = '';
      status.classList.remove('is-error');
    }
    if (!subject.value.trim() || subject.value === previousDefault) {
      previousDefault = link?.dataset.jfSubject || 'Website enquiry';
      subject.value = previousDefault;
    }
    source.value = location.pathname || '/';
    dialog.showModal();
    document.body.classList.add('author-contact-open');
    document.getElementById('jfContactName').focus();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-jf-contact]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openContact(link);
  });
  dialog.querySelector('[data-jf-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('author-contact-open');
    if (trigger && typeof trigger.focus === 'function') trigger.focus();
    trigger = null;
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (preview || sending) return;
    sending = true;
    button.disabled = true;
    status.classList.remove('is-error');
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('Submission failed');
      form.reset();
      wrap.hidden = true;
      status.textContent = '';
      success.hidden = false;
      if (dialog.open) success.focus();
    } catch {
      status.classList.add('is-error');
      status.textContent = 'Could not send. Your message is still here. Try again or use the email link above.';
    } finally {
      sending = false;
      button.disabled = false;
    }
  });
  // Compatibility for existing links from the old professional/author pages.
  if (location.hash === '#contact') openContact(null);
})();
