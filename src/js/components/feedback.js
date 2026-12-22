document.addEventListener('click', (event) => {
  if (event.defaultPrevented) return;
  const trigger = event.target.closest?.('button[data-cat-toast]:enabled');
  const message = trigger?.dataset.catToast?.trim();
  if (!message || trigger.getAttribute('aria-disabled') === 'true') return;
  const host = document.querySelector('.cat-toasts');
  if (!host) return;
  const toast = document.createElement('div');
  toast.className = 'cat-toast';
  const text = document.createElement('span');
  text.textContent = message;
  const close = document.createElement('button');
  close.type = 'button';
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '×';
  close.append(icon);
  close.setAttribute(
    'aria-label',
    trigger.dataset.catDismissLabel?.trim() ||
      (trigger.closest('[lang]')?.lang.toLowerCase().split('-')[0] === 'es'
        ? 'Cerrar aviso'
        : 'Dismiss notification'),
  );
  close.addEventListener('click', () => {
    const next = toast.nextElementSibling || toast.previousElementSibling;
    const restore = toast.contains(document.activeElement);
    toast.remove();
    if (restore) (next?.querySelector('button') || trigger).focus();
  });
  toast.append(text, close);
  host.append(toast);
  host.scrollTop = host.scrollHeight;
});
