import { within, bind, disabled } from './bind.js';
export function initNavigation(root) {
  for (const button of within(
    root,
    'button:is(.navbar-toggle, .cat-navbar-toggle)[data-cat-menu]',
  )) {
    const on = bind(button);
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    const bar = button.closest(':is(.navbar, .cat-navbar)');
    if (!bar || !menu?.matches(':is(.navbar-menu, .cat-navbar-menu)') || !bar.contains(menu))
      continue;
    function setOpen(open) {
      menu.classList.toggle('show', open);
      button.setAttribute('aria-expanded', String(open));
    }
    setOpen(button.getAttribute('aria-expanded') === 'true');
    on(button, 'click', () => {
      if (!disabled(button)) setOpen(!menu.classList.contains('show'));
    });
    on(menu, 'click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    on(bar, 'keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('show')) {
        setOpen(false);
        button.focus();
      }
    });
  }
}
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
