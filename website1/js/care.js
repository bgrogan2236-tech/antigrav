/**
 * Care & Training Page Controller
 * Powers Care category tabs, accordions, Daily Nutrition/Exercise Calculator (with lbs/kg toggle),
 * Puppy-to-Senior Milestone Timeline, and localStorage-persisted Readiness Checklist.
 */

(function () {
  const CHECKLIST_KEY = 'hhs_readiness_v1';

  const MILESTONES = {
    puppy8: [
      {
        title: 'Nutrition & Growth',
        body: 'Feed 3–4 measured small meals per day of puppy-formulated protein (26–29%) to support steady bone plates without overloading developing joints.'
      },
      {
        title: 'Socialization & Manners',
        body: 'Introduce calm household sounds, gentle paw handling, ear checks, and short positive crate naps. Keep play sessions brief (10–15 min).'
      },
      {
        title: 'Preventive Health',
        body: 'Complete core vaccination series on schedule, begin heartworm/flea/tick preventives, and practice dry facial fold wiping after meals.'
      }
    ],
    adolescent: [
      {
        title: 'Energy & Conditioning',
        body: 'Gradually extend sniff-walks and low-impact trail exploration. Avoid repetitive hard-pavement jumping until growth plates close around 12–14 months.'
      },
      {
        title: 'Recall & Impulse Control',
        body: 'Use a 30-ft biothane long line to proof recall around squirrels and scents—especially vital for Scotbeagles and high-drive Scotboxes.'
      },
      {
        title: 'Meal Transition',
        body: 'Transition smoothly to two structured adult meals per day around 10–12 months and monitor waist tuck using the monthly rib-check rule.'
      }
    ],
    prime: [
      {
        title: 'Balanced Maintenance',
        body: 'Sustain 45–75 minutes of daily breed-matched activity plus mental enrichment (puzzle feeders, scent games, tug-with-rules).'
      },
      {
        title: 'Joint & Coat Care',
        body: 'Weekly rubber curry brushing, nail trims every 2–3 weeks, and omega-3 fatty acids keep coats glossy and athletic joints resilient.'
      },
      {
        title: 'Annual Wellness',
        body: 'Schedule annual dental cleanings/checks, bloodwork baselines, and seasonal heat-safety adjustments during humid summer months.'
      }
    ],
    senior: [
      {
        title: 'Gentle Mobility',
        body: 'Favor two or three shorter, flat-terrain morning/evening strolls over intense sprints. Add non-slip rugs and orthopedic hearthside bedding.'
      },
      {
        title: 'Targeted Nutrition',
        body: 'Shift slightly lower in calories (~10–15%) if activity dips while keeping high-digestibility lean protein and glucosamine/chondroitin support.'
      },
      {
        title: 'Biannual Checkups',
        body: 'Move to twice-yearly veterinary exams to catch arthritis, heart murmurs, or thyroid shifts early for comfortable golden years.'
      }
    ]
  };

  function initCare() {
    const careRoot = document.getElementById('care-guide');
    if (careRoot) {
      const tabButtons = careRoot.querySelectorAll('.tab-btn');
      const tabPanels = careRoot.querySelectorAll('.tab-panel');

      tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('aria-controls');
          tabButtons.forEach((b) => b.setAttribute('aria-selected', 'false'));
          btn.setAttribute('aria-selected', 'true');
          tabPanels.forEach((panel) => {
            panel.classList.toggle('is-active', panel.id === targetId);
          });
        });
      });
    }

    document.querySelectorAll('.accordion-item').forEach((item) => {
      const trigger = item.querySelector('.accordion-trigger');
      const content = item.querySelector('.accordion-content');
      if (!trigger || !content) return;

      if (item.classList.contains('is-open')) {
        content.style.maxHeight = `${content.scrollHeight}px`;
      }

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
        content.style.maxHeight = !isOpen ? `${content.scrollHeight}px` : '0px';
      });
    });

    initCalculator();
    initTimeline();
    initChecklist();
  }

  function initCalculator() {
    const breedSelect = document.getElementById('care-breed-select');
    const stageSelect = document.getElementById('care-stage-select');
    const activitySelect = document.getElementById('care-activity-select');
    const weightSlider = document.getElementById('care-weight-slider');
    const weightReadout = document.getElementById('care-weight-readout');
    const unitButtons = document.querySelectorAll('.unit-btn');

    const calOut = document.getElementById('calc-calories');
    const mealsOut = document.getElementById('calc-meals');
    const portionsOut = document.getElementById('calc-portions');
    const gramsOut = document.getElementById('calc-grams');
    const walkOut = document.getElementById('calc-walk');
    const groomOut = document.getElementById('calc-groom');
    const waterOut = document.getElementById('calc-water');
    const waterSubOut = document.getElementById('calc-water-sub');
    const macroSummary = document.getElementById('macro-summary');
    const pBar = document.getElementById('macro-protein-bar');
    const fBar = document.getElementById('macro-fat-bar');
    const cBar = document.getElementById('macro-carb-bar');

    if (!breedSelect || !weightSlider || !calOut) return;

    let unit = 'lbs';

    const BREED_SPECS = {
      pure: { walk: 45, kcalMult: 1.0, groom: 'Fold wipe daily', protein: 25, fat: 14 },
      boxer: { walk: 70, kcalMult: 1.14, groom: 'Weekly curry brush', protein: 28, fat: 16 },
      beagle: { walk: 55, kcalMult: 1.05, groom: 'Weekly ear check', protein: 26, fat: 14 }
    };

    const STAGE_SPECS = {
      puppy: { kcalMult: 1.45, walkMult: 0.6, meals: 'Split into 3 meals/day', proteinDelta: 3 },
      adult: { kcalMult: 1.0, walkMult: 1.0, meals: 'Split into 2 meals/day', proteinDelta: 0 },
      senior: { kcalMult: 0.86, walkMult: 0.72, meals: 'Split into 2 gentle meals/day', proteinDelta: 1 }
    };

    const ACTIVITY_SPECS = {
      relaxed: { kcalMult: 0.88, walkMult: 0.8 },
      moderate: { kcalMult: 1.0, walkMult: 1.0 },
      active: { kcalMult: 1.22, walkMult: 1.25 }
    };

    function update() {
      const weightLbs = Number(weightSlider.value || 48);
      const weightKg = weightLbs * 0.453592;
      const breed = BREED_SPECS[breedSelect.value] || BREED_SPECS.pure;
      const stage = STAGE_SPECS[stageSelect?.value || 'adult'] || STAGE_SPECS.adult;
      const activity = ACTIVITY_SPECS[activitySelect?.value || 'moderate'] || ACTIVITY_SPECS.moderate;

      // RER = 70 * (kg ^ 0.75), MER scaled by breed, stage, and activity
      const rer = 70 * Math.pow(weightKg, 0.75);
      const merFactor = 1.45 * breed.kcalMult * stage.kcalMult * activity.kcalMult;
      const calories = Math.round(rer * merFactor);

      const cups = (calories / 375).toFixed(1);
      const grams = Math.round((calories / 375) * 105);
      const walkMins = Math.round(breed.walk * stage.walkMult * activity.walkMult);
      const waterOz = Math.round(weightLbs * 0.9 * (activitySelect?.value === 'active' ? 1.15 : 1));
      const waterL = (waterOz * 0.02957).toFixed(2);

      const prot = breed.protein + stage.proteinDelta;
      const fat = breed.fat;
      const carb = 100 - prot - fat;

      if (weightReadout) {
        weightReadout.textContent = unit === 'lbs' ? `${weightLbs} lbs` : `${weightKg.toFixed(1)} kg`;
      }

      calOut.textContent = `${calories.toLocaleString()} kcal`;
      if (mealsOut) mealsOut.textContent = stage.meals;
      if (portionsOut) portionsOut.textContent = `${cups} cups`;
      if (gramsOut) gramsOut.textContent = `~${grams} g/day (375 kcal/cup)`;
      if (walkOut) walkOut.textContent = `${walkMins} min/day`;
      if (groomOut) groomOut.textContent = `Focus: ${breed.groom}`;

      if (waterOut) {
        waterOut.textContent = unit === 'lbs' ? `${waterOz} oz/day` : `${waterL} L/day`;
      }
      if (waterSubOut) {
        waterSubOut.textContent = unit === 'lbs' ? `~${waterL} L/day` : `~${waterOz} oz/day`;
      }

      if (macroSummary) macroSummary.textContent = `${prot}% Protein • ${fat}% Fat`;
      if (pBar) pBar.style.width = `${prot}%`;
      if (fBar) fBar.style.width = `${fat}%`;
      if (cBar) cBar.style.width = `${carb}%`;
    }

    unitButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        unit = btn.dataset.unit === 'kg' ? 'kg' : 'lbs';
        unitButtons.forEach((b) => {
          const active = b.dataset.unit === unit;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        update();
      });
    });

    [breedSelect, stageSelect, activitySelect].forEach((el) => el?.addEventListener('change', update));
    weightSlider.addEventListener('input', update);
    update();
  }

  function initTimeline() {
    const root = document.getElementById('care-timeline');
    const detail = document.getElementById('timeline-detail-card');
    if (!root || !detail) return;

    const tabs = root.querySelectorAll('.timeline-tab');

    function renderStage(stageKey) {
      const items = MILESTONES[stageKey] || MILESTONES.puppy8;
      detail.innerHTML = items
        .map(
          (item) => `
          <div class="timeline-pillar">
            <h4>${item.title}</h4>
            <p>${item.body}</p>
          </div>
        `
        )
        .join('');
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const stage = tab.dataset.stage || 'puppy8';
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderStage(stage);
      });
    });

    renderStage('puppy8');
  }

  function initChecklist() {
    const root = document.getElementById('readiness-checklist');
    if (!root) return;

    const checkboxes = Array.from(root.querySelectorAll('input[type="checkbox"][data-check-id]'));
    const countEl = document.getElementById('checklist-count');
    const fillEl = document.getElementById('checklist-progress-fill');
    const resetBtn = document.getElementById('checklist-reset');
    const printBtn = document.getElementById('checklist-print');

    if (!checkboxes.length) return;

    function loadSaved() {
      try {
        const raw = localStorage.getItem(CHECKLIST_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_e) {
        return {};
      }
    }

    function saveState(state) {
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
      } catch (_e) {
        // ignore storage restrictions
      }
    }

    const state = loadSaved();

    function syncUI() {
      let done = 0;
      checkboxes.forEach((cb) => {
        const id = cb.dataset.checkId;
        const checked = Boolean(state[id]);
        cb.checked = checked;
        cb.closest('.checklist-item')?.classList.toggle('is-checked', checked);
        if (checked) done += 1;
      });
      const total = checkboxes.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      if (countEl) countEl.textContent = `${done} / ${total} Completed`;
      if (fillEl) fillEl.style.width = `${pct}%`;
    }

    checkboxes.forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.checkId;
        if (!id) return;
        state[id] = cb.checked;
        saveState(state);
        syncUI();
      });
    });

    resetBtn?.addEventListener('click', () => {
      Object.keys(state).forEach((k) => delete state[k]);
      saveState(state);
      syncUI();
    });

    printBtn?.addEventListener('click', () => {
      window.print();
    });

    syncUI();
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initCare = initCare;
})();
