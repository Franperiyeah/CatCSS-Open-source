/*!
 * CatCSS - JavaScript components
 * Licensed under MIT.
 */

import { initAccordions } from './components/accordion.js';
import { initTabs } from './components/tabs.js';
import './components/alert.js';
import { initNavigation } from './components/navigation.js';
import './components/dropdown.js';
import './components/feedback.js';

export function init(root = document) {
  if (!root?.querySelectorAll) throw new TypeError('CatCSS.init expects a DOM root');
  initAccordions(root);
  initTabs(root);
  initNavigation(root);
}

window.CatCSS = Object.assign(window.CatCSS || {}, { init });
if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
else init();

// ARIA alone does not suppress activation. Keep native disabled for form controls.
document.addEventListener(
  'click',
  (event) => {
    if (event.target.closest?.(':is(.btn,.cat-btn)[aria-disabled="true"]')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);
