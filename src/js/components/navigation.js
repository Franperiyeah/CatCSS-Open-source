document.addEventListener('DOMContentLoaded', () => {
  for (const button of document.querySelectorAll('button.navbar-toggle[data-cat-menu]')) {
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    const bar = button.closest('.navbar');
    if (!bar || !menu?.matches('.navbar-menu') || !bar.contains(menu)) continue;
    function setOpen(open) {
      menu.classList.toggle('show', open);
      button.setAttribute('aria-expanded', String(open));
    }
    setOpen(false);
    button.addEventListener('click', () => setOpen(!menu.classList.contains('show')));
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    bar.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('show')) {
        setOpen(false);
        button.focus();
      }
    });
  }
});
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const trigger = event.target.closest('button[data-cat-dialog]');
  const dialog = trigger && document.getElementById(trigger.dataset.catDialog);
  if (dialog?.matches('dialog') && !dialog.open) dialog.showModal();
  event.target.closest('button[data-cat-close]')?.closest('dialog')?.close();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const el of document.querySelectorAll('.tooltip:is(:focus-within,:hover)'))
    el.classList.add('cat-tooltip-dismissed');
});
for (const type of ['focusin', 'pointerover']) {
  document.addEventListener(type, (event) => {
    const el = event.target.closest?.('.tooltip');
    if (el && !el.contains(event.relatedTarget)) el.classList.remove('cat-tooltip-dismissed');
  });
}
