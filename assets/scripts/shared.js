(() => {
  const contact = document.getElementById('jfContactOverlay');
  const brief = document.getElementById('jfBriefOverlay');
  const year = document.getElementById('footer-year');
  if (year) year.textContent = new Date().getFullYear();
  if (!contact || !brief) return;

  const context = document.getElementById('jfScanContext');
  const includeContext = document.getElementById('jfIncludeScan');
  const scanAnswers = document.getElementById('jfScanAnswers');
  const preview = location.protocol !== 'https:' || !['jamieforrester.com','www.jamieforrester.com'].includes(location.hostname);
  let openDialog = null;
  let returnFocus = null;
  let previousOverflow = '';
  let defaultSubject = '';
  let defaultMessage = '';

  function updateContext() {
    if (!context) return;
    scanAnswers.hidden = !includeContext.checked;
    scanAnswers.disabled = !includeContext.checked;
  }

  function offerScanContext() {
    if (!context) return;
    const snapshot = typeof window.JFScanContext === 'function' ? window.JFScanContext() : '';
    if (!snapshot && !includeContext.checked) {
      context.hidden = true;
      return;
    }
    if (!includeContext.checked) scanAnswers.value = snapshot;
    context.hidden = false;
    updateContext();
  }

  function open(overlay, trigger) {
    if (openDialog) return;
    returnFocus = trigger || document.activeElement;
    previousOverflow = document.body.style.overflow;
    openDialog = overlay;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const success = overlay.querySelector('.jf-contact-success.is-visible');
    (success || overlay.querySelector('input[autocomplete="name"]'))?.focus();
  }

  function close() {
    if (!openDialog) return;
    openDialog.classList.remove('is-open');
    openDialog.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = previousOverflow;
    openDialog = null;
    returnFocus?.focus();
  }

  function reopenForm(overlay) {
    const form = overlay.querySelector('form');
    const success = overlay.querySelector('.jf-contact-success');
    if (success.classList.contains('is-visible')) {
      success.classList.remove('is-visible');
      form.parentElement.style.display = '';
    }
    form.querySelector('[name="source_page"]').value = location.protocol === 'file:'
      ? location.pathname.split('/').pop()
      : location.pathname;
  }

  document.addEventListener('click', event => {
    if (event.target.closest('[data-jf-close]') || event.target === openDialog) {
      close();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const trigger = event.target.closest('[data-jf-brief], [data-jf-contact]');
    if (!trigger) return;
    event.preventDefault();
    if (trigger.hasAttribute('data-jf-brief')) {
      reopenForm(brief);
      offerScanContext();
      open(brief, trigger);
    } else {
      reopenForm(contact);
      const subject = document.getElementById('jfContactSubject');
      const message = document.getElementById('jfContactMessage');
      if (!subject.value || subject.value === defaultSubject) {
        defaultSubject = trigger.dataset.jfSubject || 'Website enquiry';
        subject.value = defaultSubject;
      }
      if (!message.value || message.value === defaultMessage) {
        defaultMessage = trigger.dataset.jfMessage || '';
        message.value = defaultMessage;
      }
      open(contact, trigger);
    }
  });

  document.addEventListener('keydown', event => {
    if (!openDialog) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key !== 'Tab') return;
    const stops = [...openDialog.querySelectorAll('a[href], button, input, textarea')]
      .filter(node => !node.disabled && node.getClientRects().length && node.tabIndex >= 0);
    const edge = event.shiftKey ? stops[0] : stops.at(-1);
    if (document.activeElement === edge || !openDialog.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
    }
  });

  if (includeContext) includeContext.addEventListener('change', updateContext);
  if (location.hash === '#brief' || new URLSearchParams(location.search).has('brief')) {
    reopenForm(brief);
    open(brief);
  }

  for (const overlay of [contact, brief]) {
    const form = overlay.querySelector('form');
    const button = form.querySelector('[type="submit"]');
    const status = form.querySelector('[role="status"]');
    const success = overlay.querySelector('.jf-contact-success');
    success.tabIndex = -1;
    if (preview) {
      const note = document.createElement('p');
      note.className = 'jf-local-notice';
      note.textContent = 'Local preview. Use the email link above to send a real enquiry.';
      form.before(note);
      button.disabled = true;
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (preview || button.disabled) return;
      const payload = new FormData(form);
      button.disabled = true;
      status.classList.remove('is-error');
      status.textContent = 'Sending…';
      try {
        const response = await fetch(form.action, {method: 'POST', body: payload, headers: {Accept: 'application/json'}});
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error('Submission failed');
        form.reset();
        if (overlay === brief && context) {
          context.hidden = true;
          updateContext();
        }
        form.parentElement.style.display = 'none';
        status.textContent = '';
        success.classList.add('is-visible');
        if (openDialog === overlay) success.focus();
      } catch {
        status.classList.add('is-error');
        status.textContent = 'Could not send. Your answers are still here. Try again or use the email link above.';
      } finally {
        button.disabled = false;
      }
    });
  }
})();
