(function(){
  const mount = document.getElementById('site-header');
  if (!mount) return;

  const CSS_PATH = '/shared/header.css';
  const HTML_PATH = '/shared/header.html';

  if (!document.querySelector('link[data-shared-header]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = CSS_PATH;
    link.setAttribute('data-shared-header', '');
    document.head.appendChild(link);
  }

  fetch(HTML_PATH, { cache: 'no-cache' })
    .then((res) => (res.ok ? res.text() : Promise.reject(res.status)))
    .then((html) => {
      mount.outerHTML = html;
      const header = document.querySelector('.site-header[data-version="v2"]');
      if (!header) return;

      initNavActiveState(header);
      initContestPlaceholder(header);
      initDesktopUserMenu(header);
      initMobileDrawers(header);
    })
    .catch(() => {
      mount.outerHTML = '<header class="site-header"><div class="header-mobile"><a href="/">ぴにょぐらむ撮影会</a></div></header>';
    });

  function initNavActiveState(root) {
    const path = window.location.pathname;
    const navLinks = Array.from(root.querySelectorAll('a[data-match]'));

    if (!navLinks.length) return;

    let bestMatch = null;
    let bestScore = -1;

    navLinks.forEach((link) => {
      const match = link.getAttribute('data-match');
      if (!match) return;

      if (path === match || path.startsWith(match)) {
        const score = match.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = match;
        }
      }
    });

    if (!bestMatch) return;

    navLinks
      .filter((link) => link.getAttribute('data-match') === bestMatch)
      .forEach((link) => {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      });
  }

  function initContestPlaceholder(root) {
    root.querySelectorAll('a[href="/contest/contest.html"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      link.setAttribute('aria-disabled', 'true');
      link.classList.add('is-disabled');
      link.title = 'Coming soon';
    });
  }

  function initDesktopUserMenu(root) {
    const userMenu = root.querySelector('.user-menu');
    if (!userMenu) return;

    const toggle = userMenu.querySelector('.user-toggle');
    const dropdown = userMenu.querySelector('.dropdown-menu');
    if (!toggle || !dropdown) return;

    const closeMenu = () => {
      userMenu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    const openMenu = () => {
      userMenu.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    };

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = userMenu.classList.contains('is-open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('click', (event) => {
      if (!userMenu.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }

  function initMobileDrawers(root) {
    const backdrop = root.querySelector('.mobile-backdrop');
    const drawers = Array.from(root.querySelectorAll('.mobile-drawer'));
    if (!backdrop || !drawers.length) return;

    let activeDrawer = null;

    const openDrawer = (drawer) => {
      if (activeDrawer === drawer) return;
      closeDrawer();

      drawer.hidden = false;
      drawer.classList.add('is-open');
      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      activeDrawer = drawer;
    };

    const closeDrawer = () => {
      if (!activeDrawer) return;
      activeDrawer.classList.remove('is-open');
      activeDrawer.hidden = true;
      activeDrawer = null;
      backdrop.hidden = true;
      document.body.style.overflow = '';

      const toggles = root.querySelectorAll('[aria-expanded="true"]');
      toggles.forEach((toggle) => toggle.setAttribute('aria-expanded', 'false'));
    };

    const hamburger = root.querySelector('.header-mobile .hamburger-menu');
    if (hamburger) {
      const menuDrawer = root.querySelector('.mobile-drawer[data-drawer="menu"]');
      hamburger.addEventListener('click', () => {
        const expanded = hamburger.getAttribute('aria-expanded') === 'true';
        if (expanded) {
          closeDrawer();
        } else if (menuDrawer) {
          openDrawer(menuDrawer);
          hamburger.setAttribute('aria-expanded', 'true');
        }
      });
    }

    const searchToggle = root.querySelector('.header-mobile .search-toggle');
    const searchDrawer = root.querySelector('.mobile-drawer[data-drawer="search"]');
    if (searchToggle && searchDrawer) {
      searchToggle.addEventListener('click', () => {
        openDrawer(searchDrawer);
        searchToggle.setAttribute('aria-expanded', 'true');
        const input = searchDrawer.querySelector('input');
        requestAnimationFrame(() => input && input.focus());
      });
    }

    const userToggle = root.querySelector('.header-mobile .user-toggle-mobile');
    const userDrawer = root.querySelector('.mobile-drawer[data-drawer="user"]');
    if (userToggle && userDrawer) {
      userToggle.addEventListener('click', () => {
        openDrawer(userDrawer);
        userToggle.setAttribute('aria-expanded', 'true');
      });
    }

    backdrop.addEventListener('click', closeDrawer);

    drawers.forEach((drawer) => {
      drawer.querySelectorAll('.drawer-close').forEach((btn) => {
        btn.addEventListener('click', closeDrawer);
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          closeDrawer();
        });
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) {
        closeDrawer();
      }
    });
  }
})();
