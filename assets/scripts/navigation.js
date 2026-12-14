(() => {
  const groups = Array.from(document.querySelectorAll('.nav-disclosure'));
  if (!groups.length) return;
  // Opening any disclosure closes the others. Native details are the no-script fallback.
  for (const group of groups) {
    group.addEventListener('toggle', () => {
      if (group.open) for (const other of groups) if (other !== group) other.open = false;
    });
    group.addEventListener('click', event => {
      if (event.target.closest('.nav-dropdown a')) group.open = false;
    });
  }
  document.addEventListener('click', event => {
    for (const group of groups) if (group.open && !group.contains(event.target)) group.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const group = groups.find(item => item.open);
    if (!group) return;
    group.open = false;
    group.querySelector('summary').focus();
  });
})();
