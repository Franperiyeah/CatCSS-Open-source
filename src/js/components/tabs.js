import { within, bind, disabled } from './bind.js';
import { ensureId } from './ids.js';
export function initTabs(root) {
  for (const group of within(root, ':is(.tabs, .cat-tabs)')) {
    const on = bind(group);
    if (group.dataset.catTabs === 'manual') continue;
    const tabs = [...group.querySelectorAll(':is(.tab, .cat-tab)')].filter(
      (el) => el.closest(':is(.tabs, .cat-tabs)') === group,
    );
    const panels = [];
    for (
      let node = group.nextElementSibling;
      node?.matches(':is(.tab-content, .cat-tab-content)');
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
        panels[i].hidden = !active;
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
      on(tab, 'click', () => {
        if (!disabled(tab)) select(i);
      });
      on(tab, 'keydown', (event) => {
        const enabled = tabs.filter((item) => !disabled(item));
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
    const first = tabs.findIndex(
      (tab) =>
        (tab.classList.contains('active') || tab.getAttribute('aria-selected') === 'true') &&
        !disabled(tab),
    );
    select(first < 0 ? tabs.findIndex((tab) => !disabled(tab)) : first);
  }
}
