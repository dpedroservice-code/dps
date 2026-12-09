/* =========================================================
   D.PEDRO SOLUÇÕES — NAVEGAÇÃO RESPONSIVA ACESSÍVEL
   ========================================================= */
'use strict';

(function () {
  const BREAKPOINT = 768;
  let toggle = null;

  function ensureToggle(nav, menu) {
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.id = 'navToggle';
      toggle.className = 'nav-toggle';
      toggle.setAttribute('aria-label', 'Abrir menu');
      toggle.setAttribute('aria-controls', menu.id || 'mainNavigation');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i><span>Menu</span>';
      toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        toggle.innerHTML = open
          ? '<i class="fas fa-times" aria-hidden="true"></i><span>Fechar</span>'
          : '<i class="fas fa-bars" aria-hidden="true"></i><span>Menu</span>';
      });
    }
    if (!toggle.isConnected) nav.appendChild(toggle);
  }

  function apply() {
    const nav = document.querySelector('.site-nav');
    const menu = document.querySelector('.site-nav .nav-menu');
    if (!nav || !menu) return;

    const mobile = window.innerWidth < BREAKPOINT;
    document.body.dataset.device = mobile ? 'mobile' : (window.innerWidth < 1100 ? 'tablet' : 'desktop');

    if (mobile) {
      ensureToggle(nav, menu);
    } else {
      menu.classList.remove('is-open');
      if (toggle) {
        toggle.remove();
        toggle = null;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('resize', () => {
    window.clearTimeout(window.__dpNavResize);
    window.__dpNavResize = window.setTimeout(apply, 120);
  });

  window.NAV_RESPONSIVE = { apply };
})();
