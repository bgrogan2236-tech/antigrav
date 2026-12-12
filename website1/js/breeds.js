/**
 * Breeds & Mixes Page Controller
 * Handles breed filtering, animated trait bars, and the interactive
 * multi-breed SVG Radar Chart & side-by-side comparator.
 */

(function () {
  const BREED_DATA = {
    pure: {
      key: 'pure',
      label: 'Pure Scottish Bulldog',
      shortLabel: 'Pure Bulldog',
      color: '#2b5740',
      weight: '45–65 lbs',
      lifespan: '10–12 yrs',
      coat: 'Short brindle, fawn, or pied',
      idealHome: 'Calm home or apartment',
      scores: {
        affection: 96,
        energy: 55,
        trainability: 78,
        groomingEase: 82,
        apartmentFit: 90,
        trailStamina: 62
      }
    },
    boxer: {
      key: 'boxer',
      label: 'Scotbox (Boxer Mix)',
      shortLabel: 'Scotbox',
      color: '#d98a2b',
      weight: '50–70 lbs',
      lifespan: '11–13 yrs',
      coat: 'Sleek fawn, brindle, white flash',
      idealHome: 'Active yard & trail access',
      scores: {
        affection: 94,
        energy: 88,
        trainability: 86,
        groomingEase: 90,
        apartmentFit: 68,
        trailStamina: 92
      }
    },
    beagle: {
      key: 'beagle',
      label: 'Scotbeagle (Beagle Mix)',
      shortLabel: 'Scotbeagle',
      color: '#c23b3d',
      weight: '30–45 lbs',
      lifespan: '12–15 yrs',
      coat: 'Smooth tricolor or brindle-tan',
      idealHome: 'Fenced yard & sniff trails',
      scores: {
        affection: 95,
        energy: 74,
        trainability: 82,
        groomingEase: 80,
        apartmentFit: 78,
        trailStamina: 80
      }
    }
  };

  const AXES = [
    { key: 'affection', label: 'Affection' },
    { key: 'energy', label: 'Energy' },
    { key: 'trainability', label: 'Trainability' },
    { key: 'trailStamina', label: 'Trail Stamina' },
    { key: 'apartmentFit', label: 'Apartment Fit' },
    { key: 'groomingEase', label: 'Grooming Ease' }
  ];

  function initBreeds() {
    const breedRoot = document.getElementById('breeds-catalog');
    if (!breedRoot) return;

    const filterButtons = breedRoot.querySelectorAll('.filter-pill');
    const cards = breedRoot.querySelectorAll('.breed-card');
    const traitFills = breedRoot.querySelectorAll('.trait-fill');

    const barObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const fill = entry.target;
            fill.style.width = `${fill.dataset.level || '75'}%`;
            observer.unobserve(fill);
          }
        });
      },
      { threshold: 0.2 }
    );

    traitFills.forEach((fill) => barObserver.observe(fill));

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        cards.forEach((card) => {
          const category = card.dataset.category || '';
          const match = target === 'all' || category.includes(target);
          card.classList.toggle('is-hidden', !match);

          if (match) {
            card.querySelectorAll('.trait-fill').forEach((fill) => {
              fill.style.width = `${fill.dataset.level || '75'}%`;
            });
          }
        });
      });
    });

    initComparator();
  }

  function renderRadarSvg(svg, selectedKeys) {
    const cx = 180;
    const cy = 160;
    const maxR = 104;
    const rings = [25, 50, 75, 100];
    const n = AXES.length;

    const pointAt = (axisIdx, pct) => {
      const angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / n;
      const r = (pct / 100) * maxR;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    };

    let markup = '';

    // Concentric polygon grid rings
    rings.forEach((pct) => {
      const pts = AXES.map((_, idx) => pointAt(idx, pct).map((v) => v.toFixed(1)).join(',')).join(' ');
      markup += `<polygon class="radar-grid-ring" points="${pts}" />`;
    });

    // Axis spokes and labels
    AXES.forEach((axis, idx) => {
      const [x2, y2] = pointAt(idx, 100);
      const [lx, ly] = pointAt(idx, 122);
      let anchor = 'middle';
      if (lx < cx - 18) anchor = 'end';
      else if (lx > cx + 18) anchor = 'start';

      markup += `<line class="radar-axis-line" x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
      markup += `<text class="radar-axis-label" x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}">${axis.label}</text>`;
    });

    // Breed polygons
    selectedKeys.forEach((key) => {
      const breed = BREED_DATA[key];
      if (!breed) return;
      const pts = AXES.map((axis, idx) => {
        const val = breed.scores[axis.key] || 50;
        return pointAt(idx, val).map((v) => v.toFixed(1)).join(',');
      }).join(' ');
      markup += `<polygon class="radar-polygon" points="${pts}" fill="${breed.color}" stroke="${breed.color}" />`;
    });

    svg.innerHTML = markup;
  }

  function initComparator() {
    const toggleWrap = document.getElementById('comp-toggles');
    const radarSvg = document.getElementById('breed-radar-svg');
    const radarLegend = document.getElementById('radar-legend');
    const grid = document.getElementById('comparator-grid');
    const factsTable = document.getElementById('compare-facts-table');
    if (!toggleWrap || !radarSvg || !grid) return;

    const selected = new Set(['pure', 'boxer', 'beagle']);

    function render() {
      const activeKeys = ['pure', 'boxer', 'beagle'].filter((k) => selected.has(k));

      renderRadarSvg(radarSvg, activeKeys);

      if (radarLegend) {
        radarLegend.innerHTML = activeKeys
          .map((k) => {
            const b = BREED_DATA[k];
            return `<span class="radar-legend-item"><span class="comp-swatch" style="background:${b.color}; width:10px; height:10px; border-radius:50%; display:inline-block;"></span>${b.shortLabel}</span>`;
          })
          .join('');
      }

      grid.innerHTML = AXES.map((axis) => {
        const bars = activeKeys
          .map((k) => {
            const b = BREED_DATA[k];
            const score = b.scores[axis.key];
            return `
              <div class="compare-multi-line">
                <span>${b.shortLabel}</span>
                <div class="compare-bar-track">
                  <div class="compare-bar-fill" style="width:${score}%; background:${b.color};"></div>
                </div>
                <span style="text-align:right; font-weight:700;">${score}%</span>
              </div>
            `;
          })
          .join('');

        return `
          <div class="compare-row">
            <div class="compare-row-head">
              <span>${axis.label}</span>
            </div>
            <div class="compare-multi-bars">${bars}</div>
          </div>
        `;
      }).join('');

      if (factsTable) {
        factsTable.innerHTML = activeKeys
          .map((k) => {
            const b = BREED_DATA[k];
            return `
              <div class="compare-fact-card" style="border-top: 3px solid ${b.color};">
                <h4>${b.label}</h4>
                <ul>
                  <li><strong>Weight:</strong> ${b.weight}</li>
                  <li><strong>Lifespan:</strong> ${b.lifespan}</li>
                  <li><strong>Coat:</strong> ${b.coat}</li>
                  <li><strong>Best Setting:</strong> ${b.idealHome}</li>
                </ul>
              </div>
            `;
          })
          .join('');
      }
    }

    toggleWrap.querySelectorAll('.comp-breed-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.breed;
        if (!key) return;
        if (selected.has(key)) {
          if (selected.size === 1) return; // keep at least one breed selected
          selected.delete(key);
        } else {
          selected.add(key);
        }
        btn.classList.toggle('is-selected', selected.has(key));
        btn.setAttribute('aria-pressed', String(selected.has(key)));
        render();
      });
    });

    render();
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initBreeds = initBreeds;
})();
