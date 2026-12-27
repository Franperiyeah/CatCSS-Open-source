document.addEventListener('click', (event) => {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const trigger = event.target.closest('button[data-cat-dismiss="alert"]');
  const alert = trigger?.closest('.alert, .cat-alert');
  if (!alert || alert.hidden || trigger.disabled) return;
  event.preventDefault();
  const focusId = trigger.dataset.catFocus;
  alert.hidden = true;
  if (focusId) document.getElementById(focusId)?.focus();
});
