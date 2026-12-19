import { ensureId } from './ids.js';
document.addEventListener('DOMContentLoaded', () => {
  for (const group of document.querySelectorAll('.accordion')) {
    const headers = [...group.querySelectorAll('.accordion-header')].filter(
      (el) =>
        el.closest('.accordion') === group && el.nextElementSibling?.matches('.accordion-content'),
    );
    function update(button, expanded) {
      const panel = button.nextElementSibling;
      button.setAttribute('aria-controls', ensureId(panel));
      button.setAttribute('aria-expanded', String(expanded));
      button.classList.toggle('active', expanded);
      panel.classList.toggle('active', expanded);
    }
    for (const button of headers) {
      update(button, button.nextElementSibling.classList.contains('active'));
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        for (const item of headers) update(item, item === button && open);
      });
    }
  }
});
