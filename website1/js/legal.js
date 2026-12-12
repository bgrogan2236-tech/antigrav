/**
 * Legal Page Controller
 * Highlights the active Table of Contents section on scroll
 * and ensures smooth anchor transitions between Terms & Privacy.
 */

(function () {
  function initLegal() {
    const legalRoot = document.getElementById('legal-page');
    if (!legalRoot) return;

    const tocLinks = Array.from(legalRoot.querySelectorAll('.legal-toc-link'));
    const sections = tocLinks
      .map((link) => {
        const id = link.getAttribute('href')?.replace('#', '');
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initLegal = initLegal;
})();
