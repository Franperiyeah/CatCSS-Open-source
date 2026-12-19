let next = 0;
export function ensureId(node) {
  if (!node.id) {
    let id;
    do {
      id = 'cat-panel-' + ++next;
    } while (document.getElementById(id));
    node.id = id;
  }
  return node.id;
}
