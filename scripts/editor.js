// Compiled with the local CatCSS distribution by docs-build.mjs.
const es = document.documentElement.lang === 'es';
const t = (en, sp) => (es ? sp : en);
const dialog = document.createElement('dialog');
dialog.className = 'cat-studio';
dialog.setAttribute('aria-labelledby', 'studio-title');
const button = (id, label) => '<button type="button" id="studio-' + id + '">' + label + '</button>';
dialog.innerHTML = `
<div class="studio-head">
 <span class="studio-logo" aria-hidden="true">&lt;/&gt;</span>
 <h2 id="studio-title">CatCSS <span>Studio</span></h2>
 ${button('download', t('Download HTML', 'Descargar HTML'))}
 <button type="button" id="studio-close" aria-label="${t('Close editor', 'Cerrar editor')}">×</button>
</div>
<div class="studio-pane">
 <div class="studio-source">
  <div class="studio-bar"><label for="studio-code">index.html</label>
   <button id="studio-insert" type="button" aria-haspopup="dialog">+ ${t('Insert component', 'Insertar componente')}</button>
   ${button('reset', t('Reset', 'Restaurar'))}
   ${button('copy', t('Copy', 'Copiar'))}
  </div>
  <div class="studio-input"><div class="studio-paint" aria-hidden="true"></div><textarea id="studio-code" wrap="soft" spellcheck="false" autocorrect="off" autocapitalize="off" aria-describedby="studio-note"></textarea></div>
 </div>
 <div class="studio-result">
  <div class="studio-bar">
   <strong>${t('Preview', 'Vista previa')}</strong>
   <div role="group" aria-label="${t('Screen width', 'Ancho de pantalla')}">
    ${[t('Fit', 'Ajustar'), 375, 768, 1280].map((v, i) => '<button type="button" data-size="' + (i ? v : 0) + '" aria-label="' + [t('Fit', 'Ajustar'), t('Mobile', 'Móvil') + ' 375 px', t('Tablet', 'Tableta') + ' 768 px', t('Desktop', 'Escritorio') + ' 1280 px'][i] + '">' + v + '</button>').join('')}
   </div>
  </div>
  <div class="studio-stage">
   <div class="studio-screen"><iframe title="${t('Your CatCSS example', 'Tu ejemplo de CatCSS')}" sandbox="allow-scripts"></iframe></div>
  </div>
  <div class="studio-foot"><span id="studio-size"></span>
  <label>${t('Theme', 'Tema')} <select id="studio-theme"><option value="light">${t('Light', 'Claro')}</option><option value="dark">${t('Dark', 'Oscuro')}</option></select></label></div>
 </div>
</div>
<div class="studio-status"><span id="studio-note">${t('Type cat- inside class="..." or press Ctrl + Space. Only CatCSS scripts run. External requests and form submissions are disabled.', 'Escribe cat- dentro de class="..." o pulsa Ctrl + Espacio. Solo se ejecuta CatCSS. Sin recursos externos ni envío de formularios.')}</span>
<span role="status"></span></div>`;
document.body.append(dialog);
const $ = (s) => dialog.querySelector(s);
const editor = $('textarea'),
  screenBox = $('.studio-screen'),
  frame = $('iframe'),
  theme = $('select'),
  status = $('[role=status]');
const drafts = new WeakMap();
let current,
  original = '',
  size = 0,
  timer;
const allowed = new Set(
  'a abbr address article aside b blockquote br button caption code col colgroup data dd details dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr i input kbd label legend li main mark menu meter nav ol optgroup option output p pre progress q s section select small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul'.split(
    ' ',
  ),
);
function renderable(raw) {
  const tpl = document.createElement('template');
  tpl.innerHTML = raw;
  let filtered = false;
  for (const el of tpl.content.querySelectorAll('*')) {
    if (
      el.namespaceURI !== 'http://www.w3.org/1999/xhtml' ||
      !allowed.has(el.localName) ||
      el.matches('input[type=file]')
    ) {
      el.remove();
      filtered = true;
      continue;
    }
    for (const attr of [...el.attributes]) {
      if (attr.name === 'href' && /^#[\w-]*$/.test(attr.value)) continue;
      if (
        !/^(?:id|class|type|title|role|lang|dir|tabindex|for|style|hidden|open|disabled|checked|selected|required|readonly|multiple|placeholder|min|max|step|value|name|rows|cols|colspan|rowspan|scope|pattern|maxlength|minlength|autocomplete|datetime|aria-[\w-]+|data-[\w-]+)$/.test(
          attr.name,
        )
      ) {
        el.removeAttribute(attr.name);
        filtered = true;
      }
    }
  }
  return { html: tpl.innerHTML, filtered };
}
function example() {
  const { html, filtered } = renderable(editor.value);
  const policy =
    "default-src 'none'; script-src 'sha256-" +
    assets.hash +
    "'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";
  return {
    filtered,
    html: `<!doctype html>
<html lang="${es ? 'es' : 'en'}" data-cat-theme="${theme.value}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CatCSS Studio</title>
<style>${assets.css}</style>
<script>${assets.js}</script>
</head>
<body class="cat-p-md">
${html}
</body></html>`,
  };
}
const painted = $('.studio-paint');
function syncScroll() {
  painted.scrollTop = editor.scrollTop;
  painted.scrollLeft = editor.scrollLeft;
}
function paint() {
  const raw = editor.value;
  const text = document.createDocumentFragment();
  let offset = 0;
  for (const match of raw.matchAll(
    /<!--[\s\S]*?-->|<\/?[\w!-]+|[\w:-]+(?=\s*=)|"[^"]*"|'[^']*'|\/?>/g,
  )) {
    const value = match[0];
    text.append(raw.slice(offset, match.index));
    const span = document.createElement('span');
    span.className = value.startsWith('<!--')
      ? 'note'
      : value.startsWith('<')
        ? 'tag'
        : /^['"]/.test(value)
          ? 'value'
          : 'key';
    span.textContent = value;
    text.append(span);
    offset = match.index + value.length;
  }
  text.append(raw.slice(offset) + '\u200b');
  painted.replaceChildren(text);
  syncScroll();
}
editor.onscroll = syncScroll;
function draw() {
  paint();
  clearTimeout(timer);
  const doc = example();
  frame.srcdoc = doc.html;
  status.textContent = doc.filtered
    ? t('Some tags or attributes were omitted.', 'Se han omitido etiquetas o atributos.')
    : '';
}
function resize() {
  if (!dialog.open) return;
  const w = screenBox.clientWidth,
    h = screenBox.clientHeight;
  if (!w || !h) return;
  const width = size || w,
    zoom = Math.min(1, w / width);
  frame.style.width = width + 'px';
  frame.style.height = Math.floor(h / zoom) + 'px';
  frame.style.transform = 'scale(' + zoom + ')';
  $('#studio-size').textContent = width + ' px · ' + Math.round(zoom * 100) + '%';
}
new ResizeObserver(resize).observe(screenBox);
function choose(width) {
  size = width;
  for (const b of dialog.querySelectorAll('[data-size]'))
    b.setAttribute('aria-pressed', String(Number(b.dataset.size) === width));
  resize();
}
for (const b of dialog.querySelectorAll('[data-size]'))
  b.onclick = () => choose(Number(b.dataset.size));
editor.oninput = () => {
  paint();
  clearTimeout(timer);
  timer = setTimeout(draw, 140);
};
theme.onchange = draw;
$('#studio-reset').onclick = () => {
  editor.value = original;
  draw();
  editor.focus();
};
$('#studio-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    status.textContent = t('HTML copied', 'HTML copiado');
  } catch {
    editor.focus();
    editor.select();
    status.textContent = t('Selected. Use Copy.', 'Seleccionado. Usa Copiar.');
  }
};
$('#studio-download').onclick = () => {
  const doc = example();
  const url = URL.createObjectURL(new Blob([doc.html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'catcss-demo.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  status.textContent = doc.filtered
    ? t('Downloaded with omissions', 'Descargado con omisiones')
    : t('HTML exported', 'HTML exportado');
};
$('#studio-close').onclick = () => dialog.close();
dialog.onclose = () => {
  clearTimeout(timer);
  drafts.set(current, { original, value: editor.value });
  frame.removeAttribute('srcdoc');
};
window.catOpenEditor = (code) => {
  if (dialog.open) return;
  current = code;
  const raw = code.textContent;
  original = (raw.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? raw).trim();
  const draft = drafts.get(current);
  editor.value = draft?.original === original ? draft.value : original;
  theme.value =
    document.documentElement.dataset.catTheme ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  dialog.showModal();
  choose(0);
  draw();
  editor.focus({ preventScroll: true });
  editor.setSelectionRange(0, 0);
  editor.scrollTop = 0;
  syncScroll();
};

const insertLabel = t('Insert component', 'Insertar componente');
const picker = document.createElement('dialog');
picker.id = 'studio-picker';
picker.setAttribute('aria-labelledby', 'picker-title');
picker.innerHTML = `<header><h2 id="picker-title">${insertLabel}</h2><button type="button">${t('Cancel', 'Cancelar')}</button></header><p>${t('Choose a preview to insert editable HTML at the cursor. Selected text will be replaced.', 'Elige una vista previa para insertar HTML editable en el cursor. Si hay texto seleccionado, se sustituirá.')}</p><div class="picker-grid"></div>`;
dialog.append(picker);
picker.querySelector('button').onclick = () => picker.close();
const action =
  '<button type="button" class="btn btn-primary">' +
  t('Save changes', 'Guardar cambios') +
  '</button>';
const blocks = [
  [
    t('Card', 'Tarjeta'),
    `<article class="card">
  <div class="card-body">
    <h3>${t('Design review', 'Revisión de diseño')}</h3>
    <p>${t('Friday at 10:00', 'Viernes a las 10:00')}</p>
  </div>
</article>`,
  ],
  [
    t('Form', 'Formulario'),
    `<form>
  <label>${t('Email', 'Correo electrónico')}
    <input type="email" name="email" autocomplete="email" placeholder="ana@example.com" required>
  </label>
  <button type="submit" class="btn btn-primary">${t('Subscribe', 'Suscribirme')}</button>
</form>`,
  ],
  [
    t('Navigation', 'Navegación'),
    `<nav class="navbar" aria-label="${t('Main', 'Principal')}">
  <strong class="navbar-logo">Nido</strong>
  <a class="navbar-item" href="#projects">${t('Projects', 'Proyectos')}</a>
  <a class="navbar-item" href="#team">${t('Team', 'Equipo')}</a>
</nav>`,
  ],
  [
    t('Buttons', 'Botones'),
    action +
      '\n<button type="button" class="btn btn-secondary">' +
      t('Cancel', 'Cancelar') +
      '</button>',
  ],
  [
    t('Alert', 'Alerta'),
    '<div class="alert alert-success" role="status">' +
      t('Project saved.', 'Proyecto guardado.') +
      '</div>',
  ],
  [
    t('Badge', 'Insignia'),
    '<span class="badge badge-info">' + t('In review', 'En revisión') + '</span>',
  ],
];
$('#studio-insert').onclick = () => {
  const start = editor.selectionStart,
    end = editor.selectionEnd;
  const grid = picker.querySelector('.picker-grid');
  grid.replaceChildren();
  for (const [name, html] of blocks) {
    const tile = document.createElement('button');
    tile.type = 'button';
    const preview = document.createElement('iframe');
    preview.setAttribute('sandbox', '');
    preview.setAttribute('aria-hidden', 'true');
    preview.tabIndex = -1;
    preview.title = name;
    preview.srcdoc = `<!doctype html><html lang="${es ? 'es' : 'en'}" data-cat-theme="${theme.value}"><style>${assets.css}body{display:grid;align-content:center;min-height:100vh;padding:1rem;overflow:hidden}</style><body><div>${html}</div></body></html>`;
    const box = document.createElement('span');
    box.append(preview);
    tile.append(box, name + ' ＋');
    tile.onclick = () => {
      picker.close();
      const before = editor.value.slice(0, start),
        after = editor.value.slice(end);
      const indent = before.match(/(?:^|\n)([ \t]*)$/)?.[1] || '';
      const snippet = html.replaceAll('\n', '\n' + indent);
      editor.focus();
      editor.setRangeText(
        (before.trimEnd() === before && before ? '\n' : '') +
          snippet +
          (after && !after.startsWith('\n') ? '\n' : ''),
        start,
        end,
        'end',
      );
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    };
    grid.append(tile);
  }
  picker.showModal();
};
picker.onclose = () => picker.querySelector('.picker-grid').replaceChildren();
