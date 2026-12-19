const menu = document.querySelector('.guide-nav');
const toggle = menu.querySelector('button');
const links = document.getElementById('guide-links');
const narrow = matchMedia('(max-width: 959px)');
function setMenu(open) {
  toggle.hidden = !narrow.matches;
  toggle.setAttribute('aria-expanded', String(open));
  links.hidden = narrow.matches && !open;
}
setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
toggle.addEventListener('click', () => setMenu(links.hidden));
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && narrow.matches) {
    setMenu(false);
    toggle.focus();
  }
});
links.addEventListener('click', (event) => {
  if (event.target.matches('a[href^="#"]')) setMenu(false);
});
const alternate = document.querySelector('header a[lang]');
const translation = alternate.getAttribute('href');
function syncSection() {
  alternate.setAttribute('href', translation + location.hash);
  for (const anchor of links.querySelectorAll('a[href^="#"]')) {
    if (anchor.hash === location.hash) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  }
}
addEventListener('hashchange', syncSection);
syncSection();
