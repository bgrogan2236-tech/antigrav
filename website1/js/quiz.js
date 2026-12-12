/**
 * Interactive 4-Step Highland Hound Matcher Quiz (Home Page)
 * Computes the best match among Pure Scottish Bulldog, Boxer Mix, and Beagle Mix,
 * renders tailored care tips, and generates a downloadable PNG Match Card + Copy Summary.
 */

(function () {
  const PROFILES = {
    pure: {
      name: 'Pure Scottish Bulldog',
      shortName: 'Scottish Bulldog',
      badge: '98% Match • Steady Highland Guardian',
      img: 'assets/images/scottish-bulldog-fireside.jpg',
      alt: 'Adult brindle Scottish Bulldog resting beside a glowing Highland fireplace',
      summary:
        'Calm indoors, deeply devoted to family, and content with two brisk daily walks. Ideal for relaxed homes seeking a loyal, steady-tempered companion.',
      tips: [
        'Keep vigorous walks to cool morning or evening hours.',
        'Wipe facial skin folds dry after meals and rainy strolls.',
        'Use short 10-minute positive reinforcement training sessions.'
      ],
      stats: '45–65 lbs  |  10–12 yrs  |  Moderate Exercise',
      link: 'breeds.html#pure-scottish'
    },
    boxer: {
      name: 'Scotbox (Scottish Bulldog × Boxer)',
      shortName: 'Scotbox (Boxer Mix)',
      badge: '97% Match • Athletic Trail Partner',
      img: 'assets/images/scotbox-trail-run.jpg',
      alt: 'Athletic fawn and white Scottish Bulldog Boxer mix bounding along a Highland trail',
      summary:
        'Built for active households! Expect enthusiastic fetch sessions, lean endurance, goofy charm, and high responsiveness to upbeat agility training.',
      tips: [
        'Aim for 60–75 minutes of daily active play or trail trotting.',
        'Teach a reliable "place" mat cue early for calm greeting manners.',
        'Include glucosamine or omega-3 support for lean athletic joints.'
      ],
      stats: '50–70 lbs  |  11–13 yrs  |  High Energy',
      link: 'breeds.html#boxer-mix'
    },
    beagle: {
      name: 'Scotbeagle (Scottish Bulldog × Beagle)',
      shortName: 'Scotbeagle (Beagle Mix)',
      badge: '96% Match • Merry Scent Explorer',
      img: 'assets/images/scotbeagle-meadow-scent.jpg',
      alt: 'Tricolor Scottish Bulldog Beagle mix exploring purple Highland heather',
      summary:
        'Compact, sociable, and food-motivated. Ideal for families wanting a friendly mid-sized hound who loves decompression sniff-walks and puzzle games.',
      tips: [
        'Practice outdoor recall on a 30-foot long line before off-leash play.',
        'Measure two structured meals daily to protect joints from extra weight.',
        'Inspect floppy ears weekly and keep snuffle mats in rotation.'
      ],
      stats: '30–45 lbs  |  12–15 yrs  |  Scent-Driven',
      link: 'breeds.html#beagle-mix'
    }
  };

  function launchConfetti(canvas) {
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const colors = ['#d98a2b', '#f0ab52', '#9e2a2b', '#fbf8f3', '#3b7a57'];
    const pieces = Array.from({ length: 65 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 8.5,
      vy: -3 - Math.random() * 6.5,
      size: 5 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vRot;
        p.life -= 0.015;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (alive) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, currentY);
    return currentY;
  }

  function downloadMatchCard(profile) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 620;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Highland Heritage Card Background
    const grad = ctx.createLinearGradient(0, 0, 1080, 620);
    grad.addColorStop(0, '#0e2117');
    grad.addColorStop(1, '#1b3b2b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 620);

    // Tartan accent bar
    ctx.fillStyle = '#d98a2b';
    ctx.fillRect(0, 0, 1080, 10);
    ctx.fillStyle = '#9e2a2b';
    ctx.fillRect(0, 10, 1080, 6);

    // Outer frame border
    ctx.strokeStyle = 'rgba(240, 171, 82, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 1024, 564);

    // Load breed photo and draw card
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Photo frame on left
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(60, 76, 400, 468, 20);
      ctx.clip();
      const scale = Math.max(400 / img.width, 468 / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, 60 + (400 - dw) / 2, 76 + (468 - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = 'rgba(217, 138, 43, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(60, 76, 400, 468, 20);
      ctx.stroke();

      // Right editorial column
      ctx.fillStyle = '#f0ab52';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('HIGHLAND HOUND SOCIETY  •  BREED MATCH CARD', 500, 105);

      ctx.fillStyle = '#fbf8f3';
      ctx.font = '700 40px Georgia, serif';
      wrapCanvasText(ctx, profile.shortName, 500, 162, 520, 48);

      ctx.fillStyle = '#d98a2b';
      ctx.font = '700 18px sans-serif';
      ctx.fillText(profile.badge, 500, 224);

      ctx.fillStyle = 'rgba(251, 248, 243, 0.88)';
      ctx.font = '400 20px sans-serif';
      const endY = wrapCanvasText(ctx, profile.summary, 500, 276, 510, 30);

      // Stats pill
      ctx.fillStyle = 'rgba(217, 138, 43, 0.16)';
      ctx.beginPath();
      ctx.roundRect(500, endY + 26, 510, 46, 12);
      ctx.fill();
      ctx.fillStyle = '#f0ab52';
      ctx.font = '700 17px sans-serif';
      ctx.fillText(profile.stats, 520, endY + 55);

      // Tips
      ctx.fillStyle = '#fbf8f3';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('TOP CARE TIPS:', 500, endY + 110);
      ctx.fillStyle = 'rgba(251, 248, 243, 0.82)';
      ctx.font = '400 16px sans-serif';
      profile.tips.forEach((tip, idx) => {
        ctx.fillText(`✓  ${tip}`, 500, endY + 140 + idx * 28);
      });

      const a = document.createElement('a');
      a.download = `highland-hound-match-${profile.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = profile.img;
  }

  function initQuiz() {
    const root = document.getElementById('breed-quiz');
    if (!root) return;

    const steps = Array.from(root.querySelectorAll('.quiz-step'));
    const pills = Array.from(root.querySelectorAll('.quiz-pill'));
    const stepLabel = document.getElementById('quiz-step-label');
    const navFooter = document.getElementById('quiz-nav-footer');
    const backBtn = document.getElementById('quiz-back');
    const resultBox = document.getElementById('quiz-result');
    const resultImg = document.getElementById('quiz-result-img');
    const resultBadge = document.getElementById('quiz-result-badge');
    const resultTitle = document.getElementById('quiz-result-title');
    const resultDesc = document.getElementById('quiz-result-desc');
    const resultTips = document.getElementById('quiz-result-tips');
    const resultLink = document.getElementById('quiz-result-link');
    const downloadBtn = document.getElementById('quiz-download-card');
    const copyBtn = document.getElementById('quiz-copy-summary');
    const restartBtn = document.getElementById('quiz-restart');
    const confettiCanvas = document.getElementById('quiz-confetti');

    const history = [];
    let currentStep = 0;
    let activeProfile = PROFILES.pure;

    function computeScores() {
      const scores = { pure: 0, boxer: 0, beagle: 0 };
      history.forEach((pick) => {
        if (scores[pick] !== undefined) scores[pick] += 2;
      });
      return scores;
    }

    function updateView() {
      steps.forEach((step, idx) => step.classList.toggle('is-active', idx === currentStep));
      pills.forEach((pill, idx) => {
        pill.classList.toggle('is-active', idx === currentStep);
        pill.classList.toggle('is-done', idx < currentStep);
      });
      if (stepLabel) stepLabel.textContent = `Step ${currentStep + 1} of ${steps.length}`;
      if (navFooter) navFooter.style.display = currentStep > 0 ? 'flex' : 'none';
      resultBox.classList.remove('is-active');
    }

    function showResult() {
      steps.forEach((step) => step.classList.remove('is-active'));
      pills.forEach((pill) => {
        pill.classList.remove('is-active');
        pill.classList.add('is-done');
      });
      if (stepLabel) stepLabel.textContent = 'Match Complete';
      if (navFooter) navFooter.style.display = 'none';

      const scores = computeScores();
      const bestKey = Object.keys(scores).reduce((a, b) => (scores[a] >= scores[b] ? a : b));
      activeProfile = PROFILES[bestKey];

      resultImg.src = activeProfile.img;
      resultImg.alt = activeProfile.alt;
      resultBadge.textContent = activeProfile.badge;
      resultTitle.textContent = activeProfile.name;
      resultDesc.textContent = activeProfile.summary;
      resultLink.href = activeProfile.link;

      if (resultTips) {
        resultTips.innerHTML = activeProfile.tips.map((t) => `<li>${t}</li>`).join('');
      }

      resultBox.classList.add('is-active');
      launchConfetti(confettiCanvas);
    }

    root.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pick = btn.dataset.pick;
        history[currentStep] = pick;
        if (currentStep < steps.length - 1) {
          currentStep += 1;
          updateView();
        } else {
          showResult();
        }
      });
    });

    backBtn?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep -= 1;
        updateView();
      }
    });

    downloadBtn?.addEventListener('click', () => {
      downloadMatchCard(activeProfile);
    });

    copyBtn?.addEventListener('click', async () => {
      const text = `My Highland Hound Society Match: ${activeProfile.name} (${activeProfile.badge})\n${activeProfile.summary}\nStats: ${activeProfile.stats}`;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Summary';
        }, 2000);
      } catch (_e) {
        copyBtn.textContent = 'Ready to Share';
      }
    });

    restartBtn?.addEventListener('click', () => {
      history.length = 0;
      currentStep = 0;
      updateView();
    });

    updateView();
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initQuiz = initQuiz;
})();
