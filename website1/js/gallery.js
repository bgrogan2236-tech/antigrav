/**
 * Gallery Page Controller
 * Filterable 11-image masonry showcase with persisted Favorites collection,
 * EXIF Highland story metadata, keyboard/swipe-accessible Lightbox.
 */

(function () {
  const FAVS_KEY = 'hhs_gallery_favs_v1';

  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAVS_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_e) {
      return new Set();
    }
  }

  function saveFavs(favs) {
    try {
      localStorage.setItem(FAVS_KEY, JSON.stringify(Array.from(favs)));
    } catch (_e) {
      // ignore storage restrictions
    }
  }

  function initGallery() {
    const galleryRoot = document.getElementById('gallery-page');
    if (!galleryRoot) return;

    const filterButtons = galleryRoot.querySelectorAll('.filter-pill');
    const cards = Array.from(galleryRoot.querySelectorAll('.gallery-card'));
    const favCountEl = document.getElementById('gallery-fav-count');
    const emptyState = document.getElementById('gallery-empty-state');

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxLocation = document.getElementById('lightbox-location');
    const lightboxLens = document.getElementById('lightbox-lens');
    const lightboxFavBtn = document.getElementById('lightbox-fav-btn');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    const favs = loadFavs();
    let currentFilter = 'all';
    let activeIndex = 0;

    function visibleCards() {
      return cards.filter((c) => !c.classList.contains('is-hidden'));
    }

    function syncFavUI() {
      if (favCountEl) favCountEl.textContent = String(favs.size);
      cards.forEach((card) => {
        const id = card.dataset.photoId;
        const isFaved = favs.has(id);
        const btn = card.querySelector('.gallery-fav-btn');
        if (btn) {
          btn.classList.toggle('is-faved', isFaved);
          btn.setAttribute('aria-pressed', String(isFaved));
        }
      });

      if (lightbox?.classList.contains('is-open')) {
        const currentCard = visibleCards()[activeIndex];
        if (currentCard && lightboxFavBtn) {
          const isFaved = favs.has(currentCard.dataset.photoId);
          lightboxFavBtn.classList.toggle('is-faved', isFaved);
          lightboxFavBtn.innerHTML = isFaved ? '&hearts; Favorited' : '&hearts; Save Favorite';
        }
      }
    }

    function applyFilter(target) {
      currentFilter = target;
      let shown = 0;
      cards.forEach((card) => {
        const category = card.dataset.category || '';
        const id = card.dataset.photoId || '';
        const match =
          target === 'all' ||
          (target === 'favorites' ? favs.has(id) : category.includes(target));
        card.classList.toggle('is-hidden', !match);
        if (match) shown += 1;
      });
      if (emptyState) {
        emptyState.classList.toggle('is-visible', shown === 0);
      }
    }

    function toggleFav(photoId) {
      if (!photoId) return;
      if (favs.has(photoId)) {
        favs.delete(photoId);
      } else {
        favs.add(photoId);
      }
      saveFavs(favs);
      syncFavUI();
      if (currentFilter === 'favorites') {
        applyFilter('favorites');
      }
    }

    function showSlide(index) {
      const list = visibleCards();
      if (!list.length) return;
      activeIndex = (index + list.length) % list.length;
      const card = list[activeIndex];
      const img = card.querySelector('img');
      if (!img) return;

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxTitle.textContent = card.dataset.title || '';
      lightboxDesc.textContent = card.dataset.caption || '';
      if (lightboxLocation) lightboxLocation.textContent = card.dataset.location || '';
      if (lightboxLens) lightboxLens.textContent = card.dataset.lens || '';
      if (lightboxCounter) {
        lightboxCounter.textContent = `${activeIndex + 1} / ${list.length}`;
      }
      syncFavUI();
    }

    function openLightbox(card) {
      const list = visibleCards();
      const idx = list.indexOf(card);
      showSlide(idx >= 0 ? idx : 0);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      syncFavUI();
      closeBtn?.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyFilter(target);
      });
    });

    cards.forEach((card) => {
      const favBtn = card.querySelector('.gallery-fav-btn');
      favBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(card.dataset.photoId);
      });

      card.addEventListener('click', () => openLightbox(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(card);
        }
      });
    });

    lightboxFavBtn?.addEventListener('click', () => {
      const card = visibleCards()[activeIndex];
      if (card) toggleFav(card.dataset.photoId);
    });

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => showSlide(activeIndex - 1));
    nextBtn?.addEventListener('click', () => showSlide(activeIndex + 1));

    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Touch swipe navigation in Lightbox
    let touchStartX = 0;
    lightbox?.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    lightbox?.addEventListener(
      'touchend',
      (e) => {
        const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
        if (Math.abs(dx) > 48) {
          showSlide(dx > 0 ? activeIndex - 1 : activeIndex + 1);
        }
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      if (!lightbox?.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(activeIndex - 1);
      if (e.key === 'ArrowRight') showSlide(activeIndex + 1);
    });

    syncFavUI();
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initGallery = initGallery;
})();
