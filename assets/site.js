const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('is-open', open);
}

menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
navigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});


document.addEventListener('click', (event) => {
  if (
    menu && navigation &&
    menu.getAttribute('aria-expanded') === 'true' &&
    !menu.contains(event.target) &&
    !navigation.contains(event.target)
  ) {
    setMenu(false);
  }
});
