const listeners = new WeakMap();

// Include the root when the caller passes the component itself.
export function within(root, selector) {
  const children = [...root.querySelectorAll(selector)];
  if (root.matches?.(selector)) children.unshift(root);
  return children;
}

// Rebinding permits partial updates inside an existing component.
export function bind(owner) {
  listeners.get(owner)?.abort();
  const controller = new AbortController();
  listeners.set(owner, controller);
  return (node, type, listener) =>
    node.addEventListener(type, listener, { signal: controller.signal });
}
export function disabled(element) {
  return element.matches(':disabled, [aria-disabled="true"]');
}
