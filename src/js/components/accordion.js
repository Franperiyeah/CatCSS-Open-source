import { within, bind, disabled } from './bind.js';
import { ensureId } from './ids.js';
export function initAccordions(root) {
  for (const group of within(root, ':is(.accordion, .cat-accordion)')) {
    const on = bind(group);
    const headers = [
      ...group.querySelectorAll(':is(.accordion-header, .cat-accordion-header)'),
    ].filter(
      (el) =>
        el.closest(':is(.accordion, .cat-accordion)') === group &&
        el.nextElementSibling?.matches(':is(.accordion-content, .cat-accordion-content)'),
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
      on(button, 'click', () => {
        if (disabled(button)) return;
        const open = button.getAttribute('aria-expanded') !== 'true';
        for (const item of headers) update(item, item === button && open);
      });
    }
  }
}
