import { ensureId } from './ids.js';
document.addEventListener('DOMContentLoaded', () => {
  for (const group of document.querySelectorAll('.tabs')) {
    const tabs = [...group.querySelectorAll('.tab')].filter((el) => el.closest('.tabs') === group);
    const panels = [];
    for (
      let node = group.nextElementSibling;
      node?.matches('.tab-content');
      node = node.nextElementSibling
    )
      panels.push(node);
    if (!tabs.length || panels.length !== tabs.length) continue;
    group.setAttribute('role', 'tablist');
    function select(index) {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle('active', active);
        panels[i].classList.toggle('active', active);
      });
    }
    tabs.forEach((tab, i) => {
      const panel = panels[i];
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', ensureId(panel));
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', ensureId(tab));
      panel.tabIndex = 0;
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        const enabled = tabs.filter((item) => !item.disabled);
        if (!enabled.length) return;
        const current = enabled.indexOf(tab);
        const indexes = {
          Home: 0,
          End: enabled.length - 1,
          ArrowRight: (current + 1) % enabled.length,
          ArrowLeft: (current + enabled.length - 1) % enabled.length,
        };
        if (!Object.hasOwn(indexes, event.key)) return;
        event.preventDefault();
        const target = enabled[indexes[event.key]];
        select(tabs.indexOf(target));
        target.focus();
      });
    });
    const first = tabs.findIndex((tab) => tab.classList.contains('active') && !tab.disabled);
    select(first < 0 ? tabs.findIndex((tab) => !tab.disabled) : first);
  }
});
