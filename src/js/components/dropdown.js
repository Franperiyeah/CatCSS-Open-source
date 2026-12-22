const selector = 'details.cat-dropdown';
function closeOthers(target) {
  for (const el of document.querySelectorAll(selector + '[open]')) {
    if (!el.contains(target)) el.open = false;
  }
}
document.addEventListener('focusin', (event) => closeOthers(event.target));
document.addEventListener('click', (event) => {
  closeOthers(event.target);
  const action = event.target.closest?.('.cat-dropdown-panel > :is(a[href],button:enabled)');
  const root = action?.closest(selector);
  if (!root) return;
  root.open = false;
  if (root.contains(document.activeElement)) root.querySelector('summary').focus();
});
// Handle Escape before a containing mobile navbar or native dialog.
document.addEventListener(
  'keydown',
  (event) => {
    const root = event.target.closest?.(selector);
    if (!root || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    const trigger = root.querySelector(':scope > summary');
    if (!trigger) return;
    if (event.key === 'Escape' && root.open) {
      event.preventDefault();
      event.stopPropagation();
      root.open = false;
      trigger.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    if (!root.open && !event.key.startsWith('Arrow')) return;
    const items = [
      ...root.querySelectorAll(':scope > .cat-dropdown-panel > :is(a[href],button:enabled)'),
    ].filter((el) => !el.hidden && el.getAttribute('aria-disabled') !== 'true');
    if (!items.length) return;
    event.preventDefault();
    root.open = true;
    const index = items.indexOf(event.target);
    const last = items.length - 1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowDown'
            ? (index + 1) % items.length
            : index <= 0
              ? last
              : index - 1;
    items[next].focus();
  },
  true,
);

function placeDropdown(root) {
  const panel = root.querySelector(':scope > .cat-dropdown-panel');
  if (!panel) return;
  root.removeAttribute('data-cat-flip');
  panel.style.removeProperty('--cat-dropdown-shift');
  panel.style.removeProperty('--cat-dropdown-room');
  if (!root.open) return;
  const box = root.getBoundingClientRect();
  const below = window.innerHeight - box.bottom - 12;
  const above = box.top - 12;
  const flip =
    !root.classList.contains('cat-dropdown-up') && panel.offsetHeight > below && above > below;
  root.toggleAttribute('data-cat-flip', flip);
  const room = flip || root.classList.contains('cat-dropdown-up') ? above : below;
  panel.style.setProperty('--cat-dropdown-room', Math.max(80, room) + 'px');
  const rect = panel.getBoundingClientRect();
  const shift = Math.max(
    8 - rect.left,
    Math.min(0, document.documentElement.clientWidth - 8 - rect.right),
  );
  if (shift) panel.style.setProperty('--cat-dropdown-shift', shift + 'px');
}
document.addEventListener(
  'toggle',
  (event) => {
    if (event.target.matches?.(selector)) placeDropdown(event.target);
  },
  true,
);
window.addEventListener('resize', () =>
  document.querySelectorAll(selector + '[open]').forEach(placeDropdown),
);
