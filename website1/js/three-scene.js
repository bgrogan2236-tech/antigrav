/**
 * Atmospheric Highland Mist & Warm Ember Backdrop (Three.js)
 * Tasteful, low-noise WebGL field that adapts subtly to Light / Fireside themes
 * and respects prefers-reduced-motion.
 */

(function () {
  function createEmberTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 236, 195, 0.95)');
    grad.addColorStop(0.35, 'rgba(217, 138, 43, 0.55)');
    grad.addColorStop(1, 'rgba(217, 138, 43, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new window.THREE.CanvasTexture(c);
  }

  function buildAtmosphericField(canvas, options) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    camera.position.set(0, 0.8, 10);

    const emberMap = createEmberTexture();

    // Subtle rolling Highland mist contour
    let mistMesh = null;
    let mistPos = null;
    let baseY = null;
    if (options.withMist) {
      const geo = new THREE.PlaneGeometry(34, 18, 36, 20);
      geo.rotateX(-Math.PI / 2.3);
      mistPos = geo.attributes.position;
      baseY = new Float32Array(mistPos.count);
      for (let i = 0; i < mistPos.count; i++) {
        baseY[i] = mistPos.getY(i);
      }
      const mat = new THREE.MeshBasicMaterial({
        color: 0x3a6f51,
        wireframe: true,
        transparent: true,
        opacity: 0.14
      });
      mistMesh = new THREE.Mesh(geo, mat);
      mistMesh.position.set(0, -3.2, -2);
      scene.add(mistMesh);
    }

    // Soft drifting golden embers
    const count = options.particleCount;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      speeds[i] = 0.004 + Math.random() * 0.009;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      size: options.particleSize,
      map: emberMap,
      transparent: true,
      opacity: options.baseOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const embers = new THREE.Points(pGeo, pMat);
    scene.add(embers);

    function syncTheme() {
      const isDark = document.documentElement.dataset.theme === 'dark';
      pMat.opacity = isDark ? Math.min(0.9, options.baseOpacity + 0.15) : options.baseOpacity;
      if (mistMesh) {
        mistMesh.material.opacity = isDark ? 0.18 : 0.12;
      }
    }
    syncTheme();
    window.addEventListener('hhs:themechange', syncTheme);

    let mouseX = 0;
    let mouseY = 0;
    if (options.parallax) {
      window.addEventListener(
        'mousemove',
        (e) => {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 1.0;
        },
        { passive: true }
      );
    }

    function resize() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || options.fallbackHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    const clock = new THREE.Clock();
    function animate() {
      const t = clock.getElapsedTime();

      if (mistMesh && mistPos && baseY) {
        for (let i = 0; i < mistPos.count; i++) {
          const x = mistPos.getX(i);
          const z = mistPos.getZ(i);
          const wave = Math.sin(x * 0.28 + t * 0.55) * 0.45 + Math.cos(z * 0.35 + t * 0.4) * 0.35;
          mistPos.setY(i, baseY[i] + wave);
        }
        mistPos.needsUpdate = true;
      }

      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speeds[i];
        arr[i * 3] += Math.sin(t * 0.45 + i) * 0.0022;
        if (arr[i * 3 + 1] > 5.5) {
          arr[i * 3 + 1] = -5.5;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      if (options.parallax) {
        camera.position.x += (mouseX * 0.65 - camera.position.x) * 0.035;
        camera.position.y += (0.8 - mouseY * 0.35 - camera.position.y) * 0.035;
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();
  }

  function initThreeScene() {
    if (typeof window.THREE === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroCanvas = document.getElementById('hero-three-canvas');
    if (heroCanvas) {
      try {
        buildAtmosphericField(heroCanvas, {
          withMist: true,
          particleCount: 95,
          particleSize: 0.38,
          baseOpacity: 0.72,
          parallax: true,
          fallbackHeight: window.innerHeight
        });
      } catch (_err) {
        // Gracefully skip if WebGL context is unavailable
      }
    }

    document.querySelectorAll('.banner-three-canvas').forEach((canvas) => {
      try {
        buildAtmosphericField(canvas, {
          withMist: false,
          particleCount: 45,
          particleSize: 0.32,
          baseOpacity: 0.55,
          parallax: false,
          fallbackHeight: 260
        });
      } catch (_err) {
        // Gracefully skip if WebGL context is unavailable
      }
    });
  }

  window.HighlandApp = window.HighlandApp || {};
  window.HighlandApp.initThreeScene = initThreeScene;
})();
