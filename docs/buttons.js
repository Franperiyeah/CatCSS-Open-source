const spanishButtons = document.documentElement.lang === 'es';
const controls = document.getElementById('controls');
const preview = document.querySelector('.button-preview button');
const snippet = document.getElementById('snippet');
const copyButton = document.getElementById('copy');
const feedback = document.getElementById('feedback');
let presses = 0;
function refresh() {
  preview.className = 'btn ' + document.getElementById('variant').value;
  preview.classList.toggle('cat-rounded-full', document.getElementById('round').checked);
  preview.disabled = document.getElementById('disable').checked;
  snippet.textContent = preview.outerHTML;
  feedback.textContent = '';
}
controls.hidden = false;
copyButton.hidden = false;
controls.addEventListener('change', refresh);
refresh();
preview.addEventListener('click', () => {
  document.getElementById('presses').textContent =
    (spanishButtons ? 'Pulsaciones: ' : 'Activations: ') + ++presses;
});
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(snippet.textContent);
    feedback.textContent = spanishButtons ? 'HTML copiado' : 'HTML copied';
  } catch {
    const selection = getSelection();
    selection.removeAllRanges();
    selection.selectAllChildren(snippet);
    feedback.textContent = spanishButtons
      ? 'Código seleccionado. Usa el comando Copiar.'
      : 'Code selected. Use the Copy command.';
  }
});
