/*! CatCSS | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */
(() => {
  // src/js/components/bind.js
  var listeners = /* @__PURE__ */ new WeakMap();
  function within(root, selector2) {
    const children = [...root.querySelectorAll(selector2)];
    if (root.matches?.(selector2)) children.unshift(root);
    return children;
  }
  function bind(owner) {
    listeners.get(owner)?.abort();
    const controller = new AbortController();
    listeners.set(owner, controller);
    return (node, type, listener) => node.addEventListener(type, listener, { signal: controller.signal });
  }
  function disabled(element) {
    return element.matches(':disabled, [aria-disabled="true"]');
  }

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
  function initAccordions(root) {
    for (const group of within(root, ":is(.accordion, .cat-accordion)")) {
      let update = function(button, expanded) {
        const panel = button.nextElementSibling;
        button.setAttribute("aria-controls", ensureId(panel));
        button.setAttribute("aria-expanded", String(expanded));
        button.classList.toggle("active", expanded);
        panel.classList.toggle("active", expanded);
      };
      const on = bind(group);
      const headers = [
        ...group.querySelectorAll(":is(.accordion-header, .cat-accordion-header)")
      ].filter(
        (el) => el.closest(":is(.accordion, .cat-accordion)") === group && el.nextElementSibling?.matches(":is(.accordion-content, .cat-accordion-content)")
      );
      for (const button of headers) {
        update(button, button.nextElementSibling.classList.contains("active"));
        on(button, "click", () => {
          if (disabled(button)) return;
          const open = button.getAttribute("aria-expanded") !== "true";
          for (const item of headers) update(item, item === button && open);
        });
      }
    }
  }

  // src/js/components/tabs.js
  function initTabs(root) {
    for (const group of within(root, ":is(.tabs, .cat-tabs)")) {
      let select = function(index) {
        tabs.forEach((tab, i) => {
          const active = i === index;
          tab.setAttribute("aria-selected", String(active));
          tab.tabIndex = active ? 0 : -1;
          tab.classList.toggle("active", active);
          panels[i].hidden = !active;
          panels[i].classList.toggle("active", active);
        });
      };
      const on = bind(group);
      if (group.dataset.catTabs === "manual") continue;
      const tabs = [...group.querySelectorAll(":is(.tab, .cat-tab)")].filter(
        (el) => el.closest(":is(.tabs, .cat-tabs)") === group
      );
      const panels = [];
      for (let node = group.nextElementSibling; node?.matches(":is(.tab-content, .cat-tab-content)"); node = node.nextElementSibling)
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
        on(tab, "click", () => {
          if (!disabled(tab)) select(i);
        });
        on(tab, "keydown", (event) => {
          const enabled = tabs.filter((item) => !disabled(item));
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
      const first = tabs.findIndex(
        (tab) => (tab.classList.contains("active") || tab.getAttribute("aria-selected") === "true") && !disabled(tab)
      );
      select(first < 0 ? tabs.findIndex((tab) => !disabled(tab)) : first);
    }
  }

  // src/js/components/alert.js
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const trigger = event.target.closest('button[data-cat-dismiss="alert"]');
    const alert = trigger?.closest(".alert, .cat-alert");
    if (!alert || alert.hidden || trigger.disabled) return;
    event.preventDefault();
    const focusId = trigger.dataset.catFocus;
    alert.hidden = true;
    if (focusId) document.getElementById(focusId)?.focus();
  });

  // src/js/components/navigation.js
  function initNavigation(root) {
    for (const button of within(
      root,
      "button:is(.navbar-toggle, .cat-navbar-toggle)[data-cat-menu]"
    )) {
      let setOpen = function(open) {
        menu.classList.toggle("show", open);
        button.setAttribute("aria-expanded", String(open));
      };
      const on = bind(button);
      const menu = document.getElementById(button.getAttribute("aria-controls"));
      const bar = button.closest(":is(.navbar, .cat-navbar)");
      if (!bar || !menu?.matches(":is(.navbar-menu, .cat-navbar-menu)") || !bar.contains(menu))
        continue;
      setOpen(button.getAttribute("aria-expanded") === "true");
      on(button, "click", () => {
        if (!disabled(button)) setOpen(!menu.classList.contains("show"));
      });
      on(menu, "click", (event) => {
        if (event.target.closest("a")) setOpen(false);
      });
      on(bar, "keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("show")) {
          setOpen(false);
          button.focus();
        }
      });
    }
  }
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

  // src/js/components/dropdown.js
  var selector = "details.cat-dropdown";
  function closeOthers(target) {
    for (const el of document.querySelectorAll(selector + "[open]")) {
      if (!el.contains(target)) el.open = false;
    }
  }
  document.addEventListener("focusin", (event) => closeOthers(event.target));
  document.addEventListener("click", (event) => {
    closeOthers(event.target);
    const action = event.target.closest?.(".cat-dropdown-panel > :is(a[href],button:enabled)");
    const root = action?.closest(selector);
    if (!root) return;
    root.open = false;
    if (root.contains(document.activeElement)) root.querySelector("summary").focus();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      const root = event.target.closest?.(selector);
      if (!root || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
      const trigger = root.querySelector(":scope > summary");
      if (!trigger) return;
      if (event.key === "Escape" && root.open) {
        event.preventDefault();
        event.stopPropagation();
        root.open = false;
        trigger.focus();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      if (!root.open && !event.key.startsWith("Arrow")) return;
      const items = [
        ...root.querySelectorAll(":scope > .cat-dropdown-panel > :is(a[href],button:enabled)")
      ].filter((el) => !el.hidden && el.getAttribute("aria-disabled") !== "true");
      if (!items.length) return;
      event.preventDefault();
      root.open = true;
      const index = items.indexOf(event.target);
      const last = items.length - 1;
      const next2 = event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowDown" ? (index + 1) % items.length : index <= 0 ? last : index - 1;
      items[next2].focus();
    },
    true
  );
  function placeDropdown(root) {
    const panel = root.querySelector(":scope > .cat-dropdown-panel");
    if (!panel) return;
    root.removeAttribute("data-cat-flip");
    panel.style.removeProperty("--cat-dropdown-shift");
    panel.style.removeProperty("--cat-dropdown-room");
    if (!root.open) return;
    const box = root.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - 12;
    const above = box.top - 12;
    const flip = !root.classList.contains("cat-dropdown-up") && panel.offsetHeight > below && above > below;
    root.toggleAttribute("data-cat-flip", flip);
    const room = flip || root.classList.contains("cat-dropdown-up") ? above : below;
    panel.style.setProperty("--cat-dropdown-room", Math.max(80, room) + "px");
    const rect = panel.getBoundingClientRect();
    const shift = Math.max(
      8 - rect.left,
      Math.min(0, document.documentElement.clientWidth - 8 - rect.right)
    );
    if (shift) panel.style.setProperty("--cat-dropdown-shift", shift + "px");
  }
  document.addEventListener(
    "toggle",
    (event) => {
      if (event.target.matches?.(selector)) placeDropdown(event.target);
    },
    true
  );
  window.addEventListener(
    "resize",
    () => document.querySelectorAll(selector + "[open]").forEach(placeDropdown)
  );

  // src/js/components/feedback.js
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const trigger = event.target.closest?.("button[data-cat-toast]:enabled");
    const message = trigger?.dataset.catToast?.trim();
    if (!message || trigger.getAttribute("aria-disabled") === "true") return;
    const host = document.querySelector(".cat-toasts");
    if (!host) return;
    const toast = document.createElement("div");
    toast.className = "cat-toast";
    const text = document.createElement("span");
    text.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "×";
    close.append(icon);
    close.setAttribute(
      "aria-label",
      trigger.dataset.catDismissLabel?.trim() || (trigger.closest("[lang]")?.lang.toLowerCase().split("-")[0] === "es" ? "Cerrar aviso" : "Dismiss notification")
    );
    close.addEventListener("click", () => {
      const next2 = toast.nextElementSibling || toast.previousElementSibling;
      const restore = toast.contains(document.activeElement);
      toast.remove();
      if (restore) (next2?.querySelector("button") || trigger).focus();
    });
    toast.append(text, close);
    host.append(toast);
    host.scrollTop = host.scrollHeight;
  });

  // src/js/catcss.js
  function init(root = document) {
    if (!root?.querySelectorAll) throw new TypeError("CatCSS.init expects a DOM root");
    initAccordions(root);
    initTabs(root);
    initNavigation(root);
  }
  window.CatCSS = Object.assign(window.CatCSS || {}, { init });
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init(), { once: true });
  else init();
  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest?.(':is(.btn,.cat-btn)[aria-disabled="true"]')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );
})();
