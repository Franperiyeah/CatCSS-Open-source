const catalog = [
  [
    'Inicio',
    'resumen',
    'Vista general',
    'Prueba los estilos de la distribución local. Cambia el tema y copia el HTML de cada ejemplo. Las clases de los componentes aún conservan los nombres originales.',
    `<article class="card">
  <header class="card-header">CatCSS · Guía rápida</header>
  <div class="card-body">
    <p>Combina una tarjeta con utilidades de espaciado y alineación.</p>
    <div class="cat-flex cat-gap-sm cat-flex-wrap">
      <a class="btn btn-primary" href="#botones">Ver botones</a>
      <a class="btn btn-secondary" href="#grid">Explorar grid</a>
    </div>
  </div>
</article>`,
  ],
  [
    'Fundamentos',
    'colores',
    'Colores',
    'Valores calculados en este navegador. Cambia el tema para comparar.',
    '',
  ],
  [
    'Fundamentos',
    'tipografia',
    'Tipografía',
    'Compara la escala del navegador y los estilos de texto.',
    `<h2>Lee a tu ritmo</h2>
<p class="cat-text-lg cat-leading-relaxed">Un párrafo más grande con espacio entre líneas.</p>
<p class="cat-text-sm cat-text-semibold">Tiempo de lectura · 3 min</p>
<code class="cat-text-mono">--cat-font-size-lg</code>`,
  ],
  [
    'Fundamentos',
    'espaciado',
    'Espaciado',
    'Los cinco tamaños comparten los tokens del framework.',
    ['xs', 'sm', 'md', 'lg', 'xl']
      .map(
        (s) =>
          '<div class="cat-p-' +
          s +
          '" style="border:1px dashed currentColor">cat-p-' +
          s +
          '</div>',
      )
      .join('\n') +
      `
<div class="cat-flex cat-flex-wrap cat-gap-sm cat-p-md">
  <button class="btn btn-primary">Guardar</button>
  <button class="btn btn-secondary">Cancelar</button>
</div>`,
  ],
  [
    'Fundamentos',
    'bordes',
    'Bordes y radios',
    'Compara los cinco radios. Usa cat-border para añadir un borde y cat-border-0 para quitarlo.',
    `<div class="cat-flex cat-flex-wrap cat-gap-md">
  <span class="cat-border cat-rounded-none cat-p-md">cat-rounded-none</span>
  <span class="cat-border cat-rounded-sm cat-p-md">cat-rounded-sm</span>
  <span class="cat-border cat-rounded-md cat-p-md">cat-rounded-md</span>
  <span class="cat-border cat-rounded-lg cat-p-md">cat-rounded-lg</span>
  <span class="cat-border cat-rounded-full cat-p-md">cat-rounded-full</span>
</div>`,
  ],
  [
    'Fundamentos',
    'temas',
    'Temas',
    'El selector superior cambia data-cat-theme en el documento. Sistema elimina el atributo.',
    `<div class="cat-p-lg" style="background:var(--cat-color-surface)">
  Texto sobre una superficie del tema.
  <a href="#colores">Ver colores</a>
</div>`,
  ],
  [
    'Estructura',
    'grid',
    'Grid',
    'Dos columnas de 4 y 8 unidades. El borde discontinuo solo marca sus límites.',
    `<div class="grid">
  <div class="grid-col-4" style="outline:1px dashed">4 / 12</div>
  <div class="grid-col-8" style="outline:1px dashed">8 / 12</div>
</div>`,
  ],
  [
    'Estructura',
    'utilidades',
    'Utilidades',
    'Flexbox, separación y alineación con clases semánticas.',
    `<div class="cat-flex cat-justify-between cat-items-center cat-gap-md">
  <strong>Estado del proyecto</strong>
  <span class="badge success">Activo</span>
</div>`,
  ],
  [
    'Componentes',
    'botones',
    'Botones',
    'Compara los estados normal, hover y foco. Los botones de muestra no ejecutan acciones.',
    `<div class="cat-flex cat-gap-sm cat-flex-wrap">
  <button class="btn btn-primary">Principal</button>
  <button class="btn btn-secondary">Secundario</button>
  <button class="btn" disabled>Desactivado</button>
</div>`,
  ],
  [
    'Componentes',
    'tarjetas',
    'Tarjetas',
    'Cabecera, cuerpo y pie de una tarjeta.',
    `<article class="card">
  <header class="card-header">Notas de versión</header>
  <div class="card-body">Nuevas utilidades de espaciado.</div>
  <footer class="card-footer">CatCSS 2.0</footer>
</article>`,
  ],
  [
    'Componentes',
    'formularios',
    'Formularios',
    'Prueba el foco con Tab. Este ejemplo no envía datos.',
    `<form onsubmit="return false">
  <label for="mail">Correo electrónico</label>
  <input id="mail" type="email" placeholder="nombre@ejemplo.com">
  <label for="message">Mensaje</label>
  <textarea id="message" rows="3"></textarea>
</form>`,
  ],
  [
    'Componentes',
    'avisos',
    'Alertas e insignias',
    'Comprueba el contraste en ambos temas.',
    `<div class="alert alert-success">Cambios guardados</div>
<div class="alert alert-danger">No se pudo guardar</div>
<span class="badge warning">Pendiente</span>
<span class="badge info">Información</span>`,
  ],
  [
    'Componentes',
    'listas',
    'Listas',
    'Lista compacta de tres elementos.',
    `<ul class="list list-compact">
  <li class="list-item">Core</li>
  <li class="list-item">Utilities</li>
  <li class="list-item">Components</li>
</ul>`,
  ],
  [
    'Componentes',
    'navegacion',
    'Navegación',
    'El menú móvil usa un controlador del ejemplo incluido en el HTML.',
    `<nav class="navbar" aria-label="Demo">
  <strong class="navbar-logo">CatCSS</strong>
  <button class="navbar-toggle" aria-expanded="false" onclick="this.setAttribute('aria-expanded',this.nextElementSibling.classList.toggle('show'))">Menú</button>
  <ul class="navbar-menu">
    <li><a class="navbar-item" href="#grid">Grid</a></li>
    <li><a class="navbar-item" href="#listas">Listas</a></li>
  </ul>
</nav>
<nav class="breadcrumb" aria-label="Ruta">
  <a class="breadcrumb-item" href="#resumen">Inicio</a>
  <span aria-current="page">Navegación</span>
</nav>`,
  ],
  [
    'Interacción',
    'acordeon',
    'Acordeón',
    'Requiere catcss.js. La actualización de aria-expanded sigue pendiente.',
    `<div class="accordion">
  <div class="accordion-item">
    <button class="accordion-header">¿Qué incluye Core?</button>
    <div class="accordion-content">Variables, estilos base y temas.</div>
  </div>
  <div class="accordion-item">
    <button class="accordion-header">¿Necesito JavaScript?</button>
    <div class="accordion-content">Solo para componentes interactivos.</div>
  </div>
</div>`,
  ],
  [
    'Interacción',
    'tabs',
    'Pestañas',
    'Requiere catcss.js. Falta la navegación con flechas.',
    `<div class="tabs">
  <button class="tab active">HTML</button>
  <button class="tab">CSS</button>
</div>
<div class="tab-content active">Estructura del documento</div>
<div class="tab-content">Presentación visual</div>`,
  ],
  [
    'Interacción',
    'modal',
    'Modal',
    'El ejemplo usa un diálogo nativo y los estilos de CatCSS. Pulsa Escape para cerrar.',
    `<button onclick="document.getElementById('demo-dialog').showModal()">Abrir diálogo</button>
<dialog id="demo-dialog" aria-labelledby="modal-heading" style="padding:0;border:0">
  <div class="modal-header" id="modal-heading">Vista previa</div>
  <div class="modal-body">Este diálogo usa el navegador.</div>
  <div class="modal-footer">
    <button onclick="this.closest('dialog').close()">Cerrar</button>
  </div>
</dialog>`,
  ],
  [
    'Interacción',
    'tooltip',
    'Tooltip',
    'El componente actual solo responde al puntero. Comprueba la diferencia al navegar con Tab.',
    `<button class="tooltip" aria-describedby="hint">Más información
  <span class="tooltip-text" id="hint" role="tooltip">Ayuda contextual</span>
</button>`,
  ],
  [
    'Interacción',
    'accesibilidad',
    'Accesibilidad',
    'Usa Tab para revelar el enlace. Activa movimiento reducido en tu sistema para comprobar el indicador.',
    `<a class="cat-sr-only" href="#resumen">Volver al inicio</a>
<div role="status">
  <span class="spinner" aria-hidden="true"></span>
  Cargando…
</div>`,
  ],
];
