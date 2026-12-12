/**
 * Shared Header, Theme Engine ("Highland Morning" / "Fireside") & Footer Renderer
 * Injects the header and footer across all 5 pages, highlights the active route,
 * manages the mobile drawer, scroll progress, and persisted theme toggle.
 */

(function () {
  const THEME_KEY = 'hhs_theme';
  const NAV_ITEMS = [
    { href: 'index.html', label: 'Home' },
    { href: 'breeds.html', label: 'Breeds & Mixes' },
    { href: 'care.html', label: 'Care & Training' },
    { href: 'gallery.html', label: 'Gallery' },
    { href: 'game/index.html', label: 'Dog Care Game' },
    { href: 'legal.html', label: 'Terms & Privacy' }
  ];

  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop();
    return path && path.length > 0 ? path : 'index.html';
  }

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_e) {
      // ignore storage restrictions
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = true) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = normalized;
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, normalized);
      } catch (_e) {
        // ignore storage restrictions
      }
    }

    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      const isDark = normalized === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to Highland Morning light theme' : 'Switch to Fireside dark theme');
      const icon = btn.querySelector('.theme-toggle-icon');
      const text = btn.querySelector('.theme-toggle-text');
      if (icon) icon.textContent = isDark ? '☀️' : '🔥';
      if (text) text.textContent = isDark ? 'Morning' : 'Fireside';
    });

    window.dispatchEvent(new CustomEvent('hhs:themechange', { detail: { theme: normalized } }));
  }

  function renderThemeButton(extraClass = '') {
    return `
      <button class="theme-toggle ${extraClass}" type="button" aria-pressed="false" aria-label="Toggle Fireside dark theme">
        <span class="theme-toggle-icon" aria-hidden="true">🔥</span>
        <span class="theme-toggle-text">Fireside</span>
      </button>
    `;
  }

  function renderHeader(currentPage) {
    const linksHtml = NAV_ITEMS.map((item) => {
      const isActive = item.href === currentPage ? 'is-active' : '';
      const aria = item.href === currentPage ? 'aria-current="page"' : '';
      return `<a class="nav-link ${isActive}" href="${item.href}" ${aria}>${item.label}</a>`;
    }).join('');

    return `
      <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
      <div class="tartan-ribbon" aria-hidden="true"></div>
      <header class="site-header" id="top">
        <div class="container header-inner">
          <a class="brand-logo" href="index.html">
            <span class="brand-crest" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="4" r="2"/>
                <circle cx="18" cy="8" r="2"/>
                <circle cx="4" cy="8" r="2"/>
                <path d="M12 10c-3.5 0-6 2.5-6 5.5 0 2 1.5 3.5 3.5 3.5 1 0 1.8-.4 2.5-.4s1.5.4 2.5.4c2 0 3.5-1.5 3.5-3.5 0-3-2.5-5.5-6-5.5z"/>
              </svg>
            </span>
            <span>
              Highland Hound
              <span class="brand-subtitle">Scottish Bulldogs &amp; Mixes</span>
            </span>
          </a>

          <nav class="nav-desktop" aria-label="Primary Navigation">
            ${linksHtml}
          </nav>

          <div class="header-actions">
            ${renderThemeButton()}
            <a class="nav-cta" href="gallery.html">Gallery</a>
            <button class="mobile-toggle" type="button" aria-label="Toggle Menu" aria-expanded="false" aria-controls="mobile-drawer">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
      <nav class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
        ${linksHtml}
      </nav>
    `;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return `
      <div class="tartan-ribbon" aria-hidden="true"></div>
      <footer class="site-footer">
        <div class="container">
          <div class="footer-main">
            <div>
              <a class="footer-brand" href="index.html">
                <span>Highland Hound Society</span>
              </a>
              <p class="footer-desc">
                Celebrating the heritage, balanced temperament, and modern hybrid vitality of Scottish Bulldogs,
                Boxer mixes (Scotbox), and Beagle mixes (Scotbeagle).
              </p>
              <span class="footer-badge">
                <span>&#9650;</span> Hosted on Vercel Edge Network
              </span>
            </div>

            <div>
              <h3 class="footer-heading">Explore</h3>
              <ul class="footer-links">
                <li><a href="index.html">Home Overview</a></li>
                <li><a href="breeds.html">Breeds &amp; Comparator</a></li>
                <li><a href="care.html">Care, Calculator &amp; Checklist</a></li>
                <li><a href="gallery.html">Editorial Photo Gallery</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-heading">Featured Lines</h3>
              <ul class="footer-links">
                <li><a href="breeds.html#pure-scottish">Pure Scottish Bulldog</a></li>
                <li><a href="breeds.html#boxer-mix">Scottish Bulldog &times; Boxer</a></li>
                <li><a href="breeds.html#beagle-mix">Scottish Bulldog &times; Beagle</a></li>
                <li><a href="breeds.html#breed-comparator">Side-by-Side Radar</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-heading">Legal (New Hampshire, USA)</h3>
              <ul class="footer-links">
                <li><a href="legal.html#terms">Terms of Service</a></li>
                <li><a href="legal.html#privacy">Privacy Policy (NHPA)</a></li>
                <li><a href="legal.html#vercel-hosting">Vercel Hosting Disclosure</a></li>
                <li><a href="legal.html#your-rights">NH Consumer Rights</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <p>&copy; ${year} Highland Hound Society. Educational canine resource governed by New Hampshire, USA law.</p>
            <button type="button" class="back-to-top" id="back-to-top" aria-label="Back to top">
              <span>&uarr;</span> Back to Top
            </button>
          </div>
        </div>
      </footer>
    `;
  }

  function initLayout() {
    const currentPage = getCurrentPage();
    const headerMount = document.getElementById('site-header');
    const footerMount = document.getElementById('site-footer');

    if (headerMount) {
      headerMount.innerHTML = renderHeader(currentPage);
    }
    if (footerMount) {
      footerMount.innerHTML = renderFooter();
    }

    // Apply initial theme and wire toggles
    applyTheme(getPreferredTheme(), false);
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    });

    const header = document.querySelector('.site-header');
    const toggleBtn = document.querySelector('.mobile-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const backToTop = document.getElementById('back-to-top');

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', String(!expanded));
        drawer.classList.toggle('is-open', !expanded);
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          toggleBtn.setAttribute('aria-expanded', 'false');
          drawer.classList.remove('is-open');
        });
      });
    }

    const scrollProgress = document.getElementById('scroll-progress');
    window.addEventListener(
      'scroll',
      () => {
        if (header) {
          header.classList.toggle('is-scrolled', window.scrollY > 24);
        }
        if (scrollProgress) {
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
          scrollProgress.style.width = `${pct.toFixed(1)}%`;
        }
      },
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initLayout = initLayout;
})();
