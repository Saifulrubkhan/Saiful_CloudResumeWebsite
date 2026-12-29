/** Site chrome: projects menu, mobile menu and back-to-top button. */

function initMenus() {
  const nav = document.getElementById('nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const group = nav?.querySelector('.has-menu');
  const trigger = group?.querySelector('.site-nav__trigger');
  if (!nav || !menuToggle || !group || !trigger) return;

  const setProjects = (open) => {
    group.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  };

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) setProjects(false);
  };

  trigger.addEventListener('click', () => setProjects(!group.classList.contains('is-open')));
  menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('#header')) setMenu(false);
    else if (!group.contains(event.target)) setProjects(false);
  });

  group.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) setProjects(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (group.classList.contains('is-open')) {
      const hadFocus = group.contains(document.activeElement);
      setProjects(false);
      if (hadFocus) trigger.focus();
    } else if (nav.classList.contains('is-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

function initBackToTop() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-button back-to-top';
  button.setAttribute('aria-label', 'Back to top');
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  document.body.appendChild(button);

  const update = () => button.classList.toggle('is-visible', window.scrollY > 900);
  button.addEventListener('click', () => window.scrollTo({ top: 0 }));
  window.addEventListener('scroll', update, { passive: true });
  update();
}

export function initChrome() {
  initMenus();
  initBackToTop();
}
