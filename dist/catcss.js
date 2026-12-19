/*! CatCSS | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */
(() => {
  // src/js/components/ids.js
  var next = 0;
  function ensureId(node) {
    if (!node.id) {
      let id;
      do {
        id = "cat-panel-" + ++next;
      } while (document.getElementById(id));
      node.id = id;
    }
    return node.id;
  }

  // src/js/components/accordion.js
  document.addEventListener("DOMContentLoaded", () => {
    for (const group of document.querySelectorAll(".accordion")) {
      let update = function(button, expanded) {
        const panel = button.nextElementSibling;
        button.setAttribute("aria-controls", ensureId(panel));
        button.setAttribute("aria-expanded", String(expanded));
        button.classList.toggle("active", expanded);
        panel.classList.toggle("active", expanded);
      };
      const headers = [...group.querySelectorAll(".accordion-header")].filter(
        (el) => el.closest(".accordion") === group && el.nextElementSibling?.matches(".accordion-content")
      );
      for (const button of headers) {
        update(button, button.nextElementSibling.classList.contains("active"));
        button.addEventListener("click", () => {
          const open = button.getAttribute("aria-expanded") !== "true";
          for (const item of headers) update(item, item === button && open);
        });
      }
    }
  });

  // src/js/components/tabs.js
  document.addEventListener("DOMContentLoaded", () => {
    for (const group of document.querySelectorAll(".tabs")) {
      let select = function(index) {
        tabs.forEach((tab, i) => {
          const active = i === index;
          tab.setAttribute("aria-selected", String(active));
          tab.tabIndex = active ? 0 : -1;
          tab.classList.toggle("active", active);
          panels[i].classList.toggle("active", active);
        });
      };
      const tabs = [...group.querySelectorAll(".tab")].filter((el) => el.closest(".tabs") === group);
      const panels = [];
      for (let node = group.nextElementSibling; node?.matches(".tab-content"); node = node.nextElementSibling)
        panels.push(node);
      if (!tabs.length || panels.length !== tabs.length) continue;
      group.setAttribute("role", "tablist");
      tabs.forEach((tab, i) => {
        const panel = panels[i];
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", ensureId(panel));
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", ensureId(tab));
        panel.tabIndex = 0;
        tab.addEventListener("click", () => select(i));
        tab.addEventListener("keydown", (event) => {
          const enabled = tabs.filter((item) => !item.disabled);
          if (!enabled.length) return;
          const current = enabled.indexOf(tab);
          const indexes = {
            Home: 0,
            End: enabled.length - 1,
            ArrowRight: (current + 1) % enabled.length,
            ArrowLeft: (current + enabled.length - 1) % enabled.length
          };
          if (!Object.hasOwn(indexes, event.key)) return;
          event.preventDefault();
          const target = enabled[indexes[event.key]];
          select(tabs.indexOf(target));
          target.focus();
        });
      });
      const first = tabs.findIndex((tab) => tab.classList.contains("active") && !tab.disabled);
      select(first < 0 ? tabs.findIndex((tab) => !tab.disabled) : first);
    }
  });

  // src/js/components/alert.js
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const trigger = event.target.closest('button[data-cat-dismiss="alert"]');
    const alert = trigger?.closest(".alert");
    if (!alert || alert.hidden || trigger.disabled) return;
    event.preventDefault();
    const focusId = trigger.dataset.catFocus;
    alert.hidden = true;
    if (focusId) document.getElementById(focusId)?.focus();
  });

  // src/js/components/navigation.js
  document.addEventListener("DOMContentLoaded", () => {
    for (const button of document.querySelectorAll("button.navbar-toggle[data-cat-menu]")) {
      let setOpen2 = function(open) {
        menu.classList.toggle("show", open);
        button.setAttribute("aria-expanded", String(open));
      };
      var setOpen = setOpen2;
      const menu = document.getElementById(button.getAttribute("aria-controls"));
      const bar = button.closest(".navbar");
      if (!bar || !menu?.matches(".navbar-menu") || !bar.contains(menu)) continue;
      setOpen2(false);
      button.addEventListener("click", () => setOpen2(!menu.classList.contains("show")));
      menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) setOpen2(false);
      });
      bar.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("show")) {
          setOpen2(false);
          button.focus();
        }
      });
    }
  });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest("button[data-cat-dialog]");
    const dialog = trigger && document.getElementById(trigger.dataset.catDialog);
    if (dialog?.matches("dialog") && !dialog.open) dialog.showModal();
    event.target.closest("button[data-cat-close]")?.closest("dialog")?.close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const el of document.querySelectorAll(".tooltip:is(:focus-within,:hover)"))
      el.classList.add("cat-tooltip-dismissed");
  });
  for (const type of ["focusin", "pointerover"]) {
    document.addEventListener(type, (event) => {
      const el = event.target.closest?.(".tooltip");
      if (el && !el.contains(event.relatedTarget)) el.classList.remove("cat-tooltip-dismissed");
    });
  }
})();
