/*! CatCSS | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */
(() => {
  // src/js/components/accordion.js
  document.addEventListener("DOMContentLoaded", () => {
    const accordionHeaders = document.querySelectorAll(".accordion-header");
    accordionHeaders.forEach((header) => {
      header.addEventListener("click", () => {
        const content = header.nextElementSibling;
        header.classList.toggle("active");
        content.classList.toggle("active");
        accordionHeaders.forEach((item) => {
          if (item !== header) {
            item.classList.remove("active");
            item.nextElementSibling.classList.remove("active");
          }
        });
      });
    });
  });

  // src/js/components/tabs.js
  document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".tab");
    const tabContents = document.querySelectorAll(".tab-content");
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("active"));
        tabContents.forEach((content) => content.classList.remove("active"));
        tab.classList.add("active");
        tabContents[index].classList.add("active");
      });
    });
  });
})();
