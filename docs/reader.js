(() => {
  const es = document.documentElement.lang === 'es';
  const controls = document.querySelector('.reading');
  const guided = document.querySelector('.guided');
  const technical = document.querySelector('.technical');
  const key = 'catcss.docs.reading';
  function choose(level) {
    const basic = level === 'guided';
    guided.hidden = !basic;
    if (technical) technical.hidden = basic;
    for (const button of controls.querySelectorAll('button'))
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.level === (basic ? 'guided' : 'technical')),
      );
  }
  if (controls) {
    controls.hidden = false;
    try {
      choose(localStorage.getItem(key));
    } catch {
      choose('technical');
    }
    controls.addEventListener('click', (event) => {
      const level = event.target.dataset.level;
      if (!level) return;
      choose(level);
      try {
        localStorage.setItem(key, level);
      } catch {}
    });
  }
  let loading;
  async function launch(button, code) {
    if (!loading)
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/editor.min.js';
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          reject(new Error('editor'));
        };
        document.head.append(script);
      });
    button.disabled = true;
    try {
      await loading;
      button.disabled = false;
      button.focus();
      window.catOpenEditor(code);
    } catch {
      loading = undefined;
      button.disabled = false;
      button.textContent = es ? 'Reintentar' : 'Retry';
    }
  }
  const token =
    /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|<\/?[\w!-]+|[\w:-]+(?=\s*=)|"[^"]*"|'[^']*'|--[\w-]+|\.[\w-]+(?=\s*[{,])|[\w-]+(?=\s*:)|#[\da-f]+|\b\d+(?:\.\d+)?(?:px|rem|%)?|\bnpm\b|\/?>/gi;
  for (const pre of document.querySelectorAll('main pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const shell = document.createElement('div');
    shell.className = 'cat-code';
    const bar = document.createElement('div');
    bar.className = 'cat-code-bar';
    const name = document.createElement('span');
    const existing = code.id === 'snippet' ? document.getElementById('copy') : null;
    const copy = existing || document.createElement('button');
    copy.type = 'button';
    copy.className = 'cat-code-copy';
    const label = es ? 'Copiar' : 'Copy';
    copy.textContent = label;
    copy.setAttribute('aria-live', 'polite');
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'open-studio';
    edit.textContent = es ? 'Editar' : 'Edit';
    edit.setAttribute('aria-haspopup', 'dialog');
    edit.addEventListener('click', () => launch(edit, code));
    bar.append(name, edit, copy);
    pre.before(shell);
    shell.append(bar, pre);
    function highlight() {
      const raw = code.textContent;
      const file =
        pre.dataset.file ||
        (/^\s*npm\b/.test(raw)
          ? 'Terminal'
          : raw.includes('<')
            ? 'index.html'
            : raw.includes('{') || raw.includes('--cat-') || raw.trim().startsWith('@import')
              ? 'styles.css'
              : /^(const |let |document\.)/.test(raw)
                ? 'app.js'
                : es
                  ? 'Clase'
                  : 'Class');
      name.textContent = file;
      edit.hidden =
        !/\.html$/.test(file) || !/<(?!link\b|meta\b|script\b|style\b)[a-z][\w-]*[\s>]/i.test(raw);
      shell.hidden = !raw.trim();
      const frag = document.createDocumentFragment();
      let offset = 0;
      for (const m of raw.matchAll(token)) {
        const value = m[0];
        frag.append(raw.slice(offset, m.index));
        const span = document.createElement('span');
        span.className =
          'syntax-' +
          (/^(<!--|\/\*)/.test(value)
            ? 'note'
            : /^['"#\d]/.test(value)
              ? 'value'
              : /^(<|\.|npm)/.test(value)
                ? 'tag'
                : /^\/?>/.test(value)
                  ? 'mark'
                  : 'key');
        span.textContent = value;
        frag.append(span);
        offset = m.index + value.length;
      }
      frag.append(raw.slice(offset));
      observer.disconnect();
      code.replaceChildren(frag);
      observer.observe(code, { childList: true, subtree: true, characterData: true });
      if (pre.scrollWidth > pre.clientWidth) pre.tabIndex = 0;
    }
    const observer = new MutationObserver(highlight);
    highlight();
    if (!existing)
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = es ? 'Copiado' : 'Copied';
        } catch {
          const selection = getSelection();
          selection.removeAllRanges();
          selection.selectAllChildren(code);
          copy.textContent = es ? 'Seleccionado' : 'Selected';
        }
        setTimeout(() => (copy.textContent = label), 1800);
      });
  }
})();
