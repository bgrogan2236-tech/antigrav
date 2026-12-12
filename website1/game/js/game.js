/**
 * Highland Paws 3D — Main Babylon.js Game Loop & Nintendogs Care Controller
 */
(function () {
  const STORAGE_KEY = 'hhs_dog_game_v1';

  const ACCESSORIES = [
    { key: 'none', name: 'No Accessory', emoji: '🐾', price: 0 },
    { key: 'collar', name: 'Tartan Collar', emoji: '🧣', price: 0 },
    { key: 'bowtie', name: 'Highland Bowtie', emoji: '🎀', price: 35 },
    { key: 'shades', name: 'Cool Shades', emoji: '🕶️', price: 60 },
    { key: 'crown', name: 'Royal Crown', emoji: '👑', price: 110 }
  ];

  const DEFAULT_TRICK_STARS = {
    sit: 0,
    lieDown: 0,
    paw: 0,
    spin: 0,
    rollOver: 0,
    jump: 0
  };

  const DEFAULT_STATE = {
    name: 'Barnaby',
    breed: 'bulldog',
    coat: 'default',
    coins: 120,
    xp: 0,
    level: 1,
    accessory: 'collar',
    ownedAccessories: ['none', 'collar'],
    trickStars: { ...DEFAULT_TRICK_STARS },
    stats: {
      happiness: 85,
      hunger: 80,
      thirst: 80,
      cleanliness: 90,
      energy: 90
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        stats: {
          ...DEFAULT_STATE.stats,
          ...(parsed.stats || {})
        },
        trickStars: {
          ...DEFAULT_TRICK_STARS,
          ...(parsed.trickStars || {})
        },
        ownedAccessories: Array.isArray(parsed.ownedAccessories)
          ? Array.from(new Set(['none', 'collar', ...parsed.ownedAccessories]))
          : ['none', 'collar']
      };
    } catch (_e) {
      return structuredClone(DEFAULT_STATE);
    }
  }

  const state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {
      // ignore storage quota errors
    }
  }

  // DOM References
  const canvas = document.getElementById('renderCanvas');
  const fxLayer = document.getElementById('fx-layer');
  const flashOverlay = document.getElementById('flash-overlay');
  const toastEl = document.getElementById('toast-banner');
  const hintEl = document.getElementById('mode-hint');
  const subTrayEl = document.getElementById('sub-tray');

  const hudNameEl = document.getElementById('hud-dog-name');
  const hudLevelEl = document.getElementById('hud-dog-level');
  const xpBarFillEl = document.getElementById('xp-bar-fill');
  const hudBreedEl = document.getElementById('hud-dog-breed');
  const hudCoinsEl = document.getElementById('hud-coins');
  const modalCoinsEl = document.getElementById('modal-coins');

  const btnLocation = document.getElementById('btn-location');
  const locIconEl = document.getElementById('location-icon');
  const locLabelEl = document.getElementById('location-label');
  const btnTime = document.getElementById('btn-time');
  const timeIconEl = document.getElementById('time-icon');
  const timeLabelEl = document.getElementById('time-label');
  const btnCloseup = document.getElementById('btn-closeup');
  const btnSnap = document.getElementById('btn-snap');
  const btnKennel = document.getElementById('btn-kennel');
  const btnCameraReset = document.getElementById('btn-camera-reset');
  const btnMute = document.getElementById('btn-mute');

  const kennelModal = document.getElementById('kennel-modal');
  const btnCloseKennel = document.getElementById('btn-close-kennel');
  const renameForm = document.getElementById('rename-form');
  const inputDogName = document.getElementById('input-dog-name');
  const breedGrid = document.getElementById('breed-grid');
  const coatGrid = document.getElementById('coat-grid');
  const accessoryGrid = document.getElementById('accessory-grid');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2500);
  }

  function spawnFx(x, y, emoji) {
    const el = document.createElement('div');
    el.className = 'fx-particle';
    el.textContent = emoji;
    el.style.left = `${x + (Math.random() * 26 - 13)}px`;
    el.style.top = `${y + (Math.random() * 18 - 9)}px`;
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }

  function burstCenterFx(emoji, count = 8) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        spawnFx(cx + (Math.random() - 0.5) * 160, cy + (Math.random() - 0.5) * 120, emoji);
      }, i * 55);
    }
  }

  function clampStat(val) {
    return Math.max(0, Math.min(100, val));
  }

  function xpNeededForLevel(lvl) {
    return 100 + (lvl - 1) * 50;
  }

  function addCoins(amount) {
    state.coins = Math.max(0, state.coins + amount);
    hudCoinsEl.textContent = String(state.coins);
    modalCoinsEl.textContent = String(state.coins);
    saveState();
  }

  function gainXp(amount) {
    state.xp += amount;
    let leveledUp = false;
    while (state.xp >= xpNeededForLevel(state.level)) {
      state.xp -= xpNeededForLevel(state.level);
      state.level += 1;
      leveledUp = true;
    }
    if (leveledUp) {
      addCoins(25);
      window.DogAudio.levelUp();
      burstCenterFx('🌟', 10);
      showToast(`🎉 Bond Level ${state.level}! +25 bonus coins!`);
    }
    updateHud();
    saveState();
  }

  function updateHud() {
    const spec = window.DogModels.BREED_SPECS[state.breed] || window.DogModels.BREED_SPECS.bulldog;
    hudNameEl.textContent = state.name;
    hudBreedEl.textContent = spec.label;
    hudLevelEl.textContent = `Lv. ${state.level}`;
    const pct = Math.min(100, Math.round((state.xp / xpNeededForLevel(state.level)) * 100));
    xpBarFillEl.style.width = `${pct}%`;

    hudCoinsEl.textContent = String(state.coins);
    modalCoinsEl.textContent = String(state.coins);

    ['happiness', 'hunger', 'thirst', 'cleanliness', 'energy'].forEach((key) => {
      const val = Math.round(clampStat(state.stats[key]));
      const valEl = document.getElementById(`val-${key}`);
      const barEl = document.getElementById(`bar-${key}`);
      if (valEl) valEl.textContent = `${val}%`;
      if (barEl) barEl.style.width = `${val}%`;
    });
  }

  // ==================== BABYLON SCENE SETUP ====================
  const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  const scene = new BABYLON.Scene(engine);

  const camera = new BABYLON.ArcRotateCamera(
    'mainCam',
    Math.PI * 0.45,
    Math.PI * 0.37,
    4.6,
    new BABYLON.Vector3(0, 0.72, 0),
    scene
  );
  camera.attachControl(canvas, true);
  camera.lowerBetaLimit = 0.28;
  camera.upperBetaLimit = Math.PI * 0.47;
  camera.lowerRadiusLimit = 2.0;
  camera.upperRadiusLimit = 9.5;
  camera.wheelPrecision = 35;
  camera.panningSensibility = 0;

  let closeUpMode = false;
  let desiredRadius = null;

  function resetCamera() {
    closeUpMode = false;
    btnCloseup.classList.remove('is-active');
    btnCloseup.setAttribute('aria-pressed', 'false');
    camera.alpha = Math.PI * 0.45;
    camera.beta = Math.PI * 0.37;
    desiredRadius = 4.6;
  }

  const world = window.GameWorld.createWorld(scene);
  let dog = window.DogModels.createDog(scene, state.breed, state.accessory, world.shadowGenerator, state.coat);

  function rebuildDog(newBreed, newCoat = state.coat) {
    const oldPos = dog.root.position.clone();
    const oldRotY = dog.root.rotation.y;
    clearBubbles();
    dropHeldToy();
    dog.dispose();
    state.breed = newBreed;
    state.coat = newCoat;
    dog = window.DogModels.createDog(scene, state.breed, state.accessory, world.shadowGenerator, state.coat);
    dog.root.position.copyFrom(oldPos);
    dog.root.rotation.y = oldRotY;
    saveState();
    updateHud();
  }

  // ==================== DOG AI & ACTION STATE ====================
  let currentTool = 'pet';
  let subMode = 'pet';
  let dogAction = 'idle';
  let actionTimer = 0;
  let actionDuration = 0;
  let navTarget = null;
  let navSpeed = 1.6;
  let navOnArrive = null;
  let wanderCooldown = 4.5;

  // Soap bubbles attached to dog during bath
  const soapBubbles = [];
  const bubbleMat = new BABYLON.StandardMaterial('soapBubbleMat', scene);
  bubbleMat.diffuseColor = new BABYLON.Color3(0.88, 0.96, 1.0);
  bubbleMat.emissiveColor = new BABYLON.Color3(0.2, 0.32, 0.38);
  bubbleMat.alpha = 0.72;

  function spawnSoapBubble() {
    if (soapBubbles.length >= 26) return;
    const b = BABYLON.MeshBuilder.CreateSphere(`soap_${Date.now()}_${Math.random()}`, {
      diameter: 0.14 + Math.random() * 0.14,
      segments: 10
    }, scene);
    b.parent = dog.bodyPivot;
    b.position = new BABYLON.Vector3(
      (Math.random() - 0.5) * 0.58,
      0.08 + Math.random() * 0.34,
      (Math.random() - 0.5) * 0.85
    );
    b.material = bubbleMat;
    soapBubbles.push(b);
  }

  function clearBubbles() {
    while (soapBubbles.length > 0) {
      const b = soapBubbles.pop();
      b.dispose();
    }
  }

  // ==================== FETCH TOY & TREAT TOSS ====================
  let activeToy = null;
  let activeTreat = null;

  function dropHeldToy() {
    if (activeToy && activeToy.mesh) {
      activeToy.mesh.dispose();
    }
    activeToy = null;
  }

  function createToyMesh(type) {
    let mesh;
    const mat = new BABYLON.StandardMaterial(`toyMat_${Date.now()}`, scene);
    if (type === 'ball') {
      mesh = BABYLON.MeshBuilder.CreateSphere('tennisBall', { diameter: 0.24, segments: 14 }, scene);
      mat.diffuseColor = new BABYLON.Color3(0.78, 0.94, 0.22);
    } else if (type === 'bone') {
      mesh = BABYLON.MeshBuilder.CreateCylinder('squeakyBone', { height: 0.38, diameter: 0.12, tessellation: 12 }, scene);
      mesh.rotation.z = Math.PI / 2;
      mat.diffuseColor = new BABYLON.Color3(0.95, 0.36, 0.34);
    } else {
      mesh = BABYLON.MeshBuilder.CreateCylinder('frisbee', { height: 0.05, diameter: 0.48, tessellation: 20 }, scene);
      mat.diffuseColor = new BABYLON.Color3(0.24, 0.65, 0.95);
    }
    mesh.material = mat;
    world.shadowGenerator.addShadowCaster(mesh);
    return mesh;
  }

  function throwToy(type, targetGroundPos = null) {
    if (state.stats.energy < 8) {
      showToast(`${state.name} is too sleepy to fetch! Let them rest.`);
      return;
    }
    dropHeldToy();
    const mesh = createToyMesh(type);
    const startPos = new BABYLON.Vector3(camera.position.x * 0.25, 1.15, camera.position.z * 0.25);
    const dest = targetGroundPos
      ? targetGroundPos.clone()
      : new BABYLON.Vector3((Math.random() - 0.5) * 4.2, 0.14, (Math.random() - 0.5) * 3.8);
    dest.x = Math.max(-4.5, Math.min(4.5, dest.x));
    dest.z = Math.max(-4.2, Math.min(4.2, dest.z));
    dest.y = 0.14;

    const vel = dest.subtract(startPos).scale(1.15);
    vel.y = 3.6;

    mesh.position.copyFrom(startPos);
    activeToy = { mesh, type, phase: 'flying', vel };

    window.DogAudio.squeak();
    showToast(`Thrown ${type === 'ball' ? 'Tennis Ball' : type === 'bone' ? 'Squeaky Bone' : 'Frisbee'}! Go fetch, ${state.name}!`);
  }

  function tossTreatBiscuit() {
    if (activeTreat && activeTreat.mesh) activeTreat.mesh.dispose();
    const treatMat = new BABYLON.StandardMaterial(`treatMat_${Date.now()}`, scene);
    treatMat.diffuseColor = BABYLON.Color3.FromHexString('#d69a55');
    const mesh = BABYLON.MeshBuilder.CreateBox('biscuitTreat', { width: 0.22, height: 0.08, depth: 0.14 }, scene);
    mesh.material = treatMat;
    world.shadowGenerator.addShadowCaster(mesh);

    const startPos = dog.root.position.add(new BABYLON.Vector3(0, 1.5, 2.2));
    const targetPos = dog.root.position.add(new BABYLON.Vector3(0, 1.15, 0.35));
    const vel = targetPos.subtract(startPos).scale(1.55);
    vel.y = 2.6;
    mesh.position.copyFrom(startPos);

    dog.root.lookAt(startPos);
    activeTreat = { mesh, vel, timer: 0 };
    showToast(`🦴 Tossed a biscuit treat to ${state.name}!`);
  }

  // ==================== COMMAND HELPERS ====================
  function moveTo(targetVec, speed, onArrive) {
    navTarget = targetVec.clone();
    navTarget.y = 0;
    navSpeed = speed;
    navOnArrive = onArrive || null;
    dogAction = speed > 2.2 ? 'run' : 'walk';
    actionTimer = 0;
  }

  function performTrick(trickName) {
    if (dogAction === 'sleep') {
      showToast(`${state.name} woke up!`);
    }
    navTarget = null;
    navOnArrive = null;
    dogAction = trickName;
    actionTimer = 0;

    const durations = {
      sit: 2.6,
      lieDown: 2.8,
      paw: 2.4,
      spin: 1.5,
      rollOver: 1.8,
      jump: 0.9
    };
    actionDuration = durations[trickName] || 2.0;

    if (trickName === 'jump') {
      window.DogAudio.bark();
    } else {
      window.DogAudio.yip();
    }

    const prevStars = state.trickStars[trickName] || 0;
    state.trickStars[trickName] = Math.min(3, prevStars + 1);
    const bonusCoins = 5 + state.trickStars[trickName] * 2;

    state.stats.happiness = clampStat(state.stats.happiness + 6);
    state.stats.energy = clampStat(state.stats.energy - 3);
    addCoins(bonusCoins);
    gainXp(12);
    window.DogAudio.coin();

    if (currentTool === 'tricks') renderSubTray('tricks');

    const labels = {
      sit: 'Sit!',
      lieDown: 'Lie Down!',
      paw: 'Shake Paw!',
      spin: 'Spin!',
      rollOver: 'Roll Over!',
      jump: 'Speak & Jump!'
    };
    showToast(`🏆 ${labels[trickName] || trickName} (+${bonusCoins} coins, +12 XP)`);
  }

  function runHoopAgility() {
    if (state.stats.energy < 10) {
      showToast(`${state.name} needs rest before agility training!`);
      return;
    }
    const approachPos = world.hoopPos.add(new BABYLON.Vector3(-1.3, 0, 1.3));
    showToast(`⭕ Go ${state.name}! Sprint for the agility hoop!`);
    moveTo(approachPos, 2.85, () => {
      dog.root.lookAt(world.hoopPos);
      moveTo(world.hoopPos.add(new BABYLON.Vector3(0.9, 0, -0.9)), 2.9, () => {
        dogAction = 'jump';
        actionTimer = 0;
        actionDuration = 0.9;
        window.DogAudio.hoopJump();
        state.stats.happiness = clampStat(state.stats.happiness + 12);
        state.stats.energy = clampStat(state.stats.energy - 6);
        addCoins(12);
        gainXp(18);
        burstCenterFx('✨', 7);
        showToast(`🏆 Clean Hoop Jump! (+12 coins, +18 XP)`);
      });
    });
  }

  function feedDog(foodType) {
    const meals = {
      kibble: { label: 'Dry Kibble', hunger: 26, happy: 6, xp: 6, cost: 0 },
      gourmet: { label: 'Highland Salmon Feast', hunger: 45, happy: 15, xp: 14, cost: 12 },
      treat: { label: 'Oatmeal Biscuit', hunger: 12, happy: 14, xp: 10, cost: 4 }
    };
    const meal = meals[foodType] || meals.kibble;
    if (meal.cost > state.coins) {
      showToast('Not enough coins! Pet or do tricks to earn more.');
      return;
    }
    if (meal.cost > 0) addCoins(-meal.cost);

    if (foodType === 'treat') {
      tossTreatBiscuit();
      return;
    }

    if (world.getLocation() !== 'room') {
      world.setLocation('room');
      syncLocationButton();
    }

    world.setFoodLevel(1);
    showToast(`Serving ${meal.label}...`);

    moveTo(new BABYLON.Vector3(world.foodBowlPos.x - 0.65, 0, world.foodBowlPos.z), 1.8, () => {
      dog.root.lookAt(new BABYLON.Vector3(world.foodBowlPos.x, 0, world.foodBowlPos.z));
      dogAction = 'eat';
      actionTimer = 0;
      actionDuration = 2.6;
      window.DogAudio.eat();

      setTimeout(() => {
        world.setFoodLevel(0.15);
        state.stats.hunger = clampStat(state.stats.hunger + meal.hunger);
        state.stats.happiness = clampStat(state.stats.happiness + meal.happy);
        gainXp(meal.xp);
        showToast(`${state.name} loved the ${meal.label}!`);
      }, 2100);
    });
  }

  function waterDog() {
    if (world.getLocation() !== 'room') {
      world.setLocation('room');
      syncLocationButton();
    }
    world.setWaterLevel(1);
    showToast(`Refilled fresh water for ${state.name}!`);

    moveTo(new BABYLON.Vector3(world.waterBowlPos.x - 0.65, 0, world.waterBowlPos.z), 1.8, () => {
      dog.root.lookAt(new BABYLON.Vector3(world.waterBowlPos.x, 0, world.waterBowlPos.z));
      dogAction = 'drink';
      actionTimer = 0;
      actionDuration = 2.4;
      window.DogAudio.drink();

      setTimeout(() => {
        world.setWaterLevel(0.35);
        state.stats.thirst = clampStat(state.stats.thirst + 38);
        state.stats.happiness = clampStat(state.stats.happiness + 6);
        gainXp(6);
      }, 2000);
    });
  }

  function restDog() {
    const dest = world.getLocation() === 'room'
      ? world.bedPos.clone()
      : new BABYLON.Vector3(0, 0, 0);

    showToast(`${state.name} is heading for a nap...`);
    moveTo(dest, 1.4, () => {
      dogAction = 'sleep';
      actionTimer = 0;
      actionDuration = 999;
      showToast(`💤 ${state.name} is sleeping peacefully.`);
    });
  }

  // ==================== POINTER / PETTING / GROOMING ====================
  let isInteractingWithDog = false;
  let lastFxTime = 0;
  let strokeAccumulator = 0;

  function handleDogStroke(pointerX, pointerY) {
    const now = performance.now();
    if (dogAction === 'sleep') {
      dogAction = 'idle';
    }

    if (subMode === 'pet') {
      if (dogAction !== 'petHappy') {
        dogAction = 'petHappy';
        actionTimer = 0;
        actionDuration = 0.85;
      } else {
        actionTimer = 0;
      }
      state.stats.happiness = clampStat(state.stats.happiness + 0.35);
      strokeAccumulator += 1;
      if (strokeAccumulator >= 22) {
        strokeAccumulator = 0;
        addCoins(3);
        gainXp(6);
        window.DogAudio.yip();
        showToast(`❤️ ${state.name} loves the rubs! (+3 coins, +6 XP)`);
      }
      if (now - lastFxTime > 120) {
        lastFxTime = now;
        spawnFx(pointerX, pointerY, Math.random() > 0.3 ? '❤️' : '💖');
        updateHud();
      }
    } else if (subMode === 'brush') {
      dogAction = 'petHappy';
      actionTimer = 0;
      actionDuration = 0.6;
      state.stats.cleanliness = clampStat(state.stats.cleanliness + 0.55);
      state.stats.happiness = clampStat(state.stats.happiness + 0.25);
      if (now - lastFxTime > 130) {
        lastFxTime = now;
        window.DogAudio.brush();
        spawnFx(pointerX, pointerY, '✨');
        updateHud();
      }
    } else if (subMode === 'shampoo') {
      if (now - lastFxTime > 110) {
        lastFxTime = now;
        spawnSoapBubble();
        window.DogAudio.bubble();
        spawnFx(pointerX, pointerY, '🫧');
      }
    } else if (subMode === 'rinse') {
      if (now - lastFxTime > 110) {
        lastFxTime = now;
        spawnFx(pointerX, pointerY, '💦');
        if (soapBubbles.length > 0) {
          const popped = Math.min(4, soapBubbles.length);
          for (let i = 0; i < popped; i++) {
            const b = soapBubbles.pop();
            if (b) b.dispose();
          }
          window.DogAudio.splash();
          if (soapBubbles.length === 0) {
            state.stats.cleanliness = 100;
            state.stats.happiness = clampStat(state.stats.happiness + 14);
            addCoins(10);
            gainXp(15);
            dogAction = 'bathShake';
            actionTimer = 0;
            actionDuration = 1.25;
            window.DogAudio.chime();
            showToast(`✨ Squeaky clean! (+10 coins, +15 XP)`);
          }
        } else {
          state.stats.cleanliness = clampStat(state.stats.cleanliness + 1.5);
          window.DogAudio.splash();
          updateHud();
        }
      }
    }
  }

  scene.onPointerObservable.add((pointerInfo) => {
    const evt = pointerInfo.event;
    if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERDOWN) {
      const pick = scene.pick(scene.pointerX, scene.pointerY);
      if (pick && pick.hit && pick.pickedMesh) {
        const meta = pick.pickedMesh.metadata || {};
        if (meta.isDog && ['pet', 'brush', 'shampoo', 'rinse'].includes(subMode)) {
          isInteractingWithDog = true;
          camera.detachControl(canvas);
          handleDogStroke(evt.clientX, evt.clientY);
          return;
        }
        if (meta.isHoop && world.getLocation() === 'park') {
          runHoopAgility();
          return;
        }
        if (meta.isGift && world.getLocation() === 'park') {
          moveTo(pick.pickedMesh.position.clone(), 2.4, null);
          return;
        }
        if (meta.isGround) {
          if (currentTool === 'toys') {
            throwToy(subMode, pick.pickedPoint);
          } else if (world.getLocation() === 'park' && currentTool === 'pet') {
            moveTo(pick.pickedPoint, 1.9, null);
          }
        }
      }
    } else if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERMOVE) {
      if (isInteractingWithDog) {
        const pick = scene.pick(scene.pointerX, scene.pointerY, (m) => Boolean(m.metadata && m.metadata.isDog));
        if (pick && pick.hit) {
          handleDogStroke(evt.clientX, evt.clientY);
        }
      }
    } else if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERUP) {
      if (isInteractingWithDog) {
        isInteractingWithDog = false;
        camera.attachControl(canvas, true);
        saveState();
      }
    }
  });

  // ==================== VOICE COMMAND SUPPORT ====================
  let recognition = null;
  function toggleVoiceRecognition(btnEl) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice commands are not supported in this browser — use trick buttons!');
      return;
    }
    if (recognition) {
      recognition.stop();
      recognition = null;
      btnEl.classList.remove('is-listening');
      return;
    }
    recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    btnEl.classList.add('is-listening');
    showToast('🎙️ Listening... Say "Sit", "Down", "Paw", "Spin", "Roll", or "Jump"');

    recognition.onresult = (event) => {
      const spoken = (event.results[0][0].transcript || '').toLowerCase();
      if (spoken.includes('sit')) performTrick('sit');
      else if (spoken.includes('down') || spoken.includes('lie')) performTrick('lieDown');
      else if (spoken.includes('paw') || spoken.includes('shake')) performTrick('paw');
      else if (spoken.includes('spin') || spoken.includes('turn')) performTrick('spin');
      else if (spoken.includes('roll')) performTrick('rollOver');
      else if (spoken.includes('jump') || spoken.includes('speak') || spoken.includes('bark')) performTrick('jump');
      else showToast(`Heard "${spoken}" — try "Sit", "Paw", "Spin", or "Roll"!`);
    };

    recognition.onerror = () => {
      btnEl.classList.remove('is-listening');
      recognition = null;
    };
    recognition.onend = () => {
      btnEl.classList.remove('is-listening');
      recognition = null;
    };
    recognition.start();
  }

  // ==================== UI & DOCK WIRING ====================
  function setHint(text) {
    hintEl.textContent = text;
  }

  function updateCursorClass() {
    canvas.classList.remove('cursor-pet', 'cursor-brush', 'cursor-throw');
    if (subMode === 'pet') canvas.classList.add('cursor-pet');
    else if (['brush', 'shampoo', 'rinse'].includes(subMode)) canvas.classList.add('cursor-brush');
    else if (currentTool === 'toys') canvas.classList.add('cursor-throw');
  }

  function renderSubTray(tool) {
    subTrayEl.innerHTML = '';
    if (tool === 'pet') {
      subTrayEl.hidden = true;
      subMode = 'pet';
      setHint(world.getLocation() === 'park'
        ? 'Drag on your dog to pet! Click the red hoop to jump, or click grass to walk.'
        : 'Drag directly on your dog to pet them! Drag elsewhere to orbit camera.');
    } else if (tool === 'feed') {
      subTrayEl.hidden = false;
      setHint('Pick a meal or toss a Biscuit Treat to your pup!');
      [
        { id: 'kibble', label: '🥣 Dry Kibble (Free)' },
        { id: 'treat', label: '🦴 Toss Biscuit (4🪙)' },
        { id: 'gourmet', label: '🐟 Salmon Feast (12🪙)' }
      ].forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'sub-btn';
        btn.type = 'button';
        btn.textContent = item.label;
        btn.onclick = () => feedDog(item.id);
        subTrayEl.appendChild(btn);
      });
    } else if (tool === 'bath') {
      subTrayEl.hidden = false;
      if (!['brush', 'shampoo', 'rinse'].includes(subMode)) subMode = 'brush';
      setHint('Drag across your dog with Brush, Shampoo (lather), then Rinse!');
      [
        { id: 'brush', label: '🪮 Brush Coat' },
        { id: 'shampoo', label: '🧴 Apply Shampoo' },
        { id: 'rinse', label: '🚿 Rinse Shower' }
      ].forEach((item) => {
        const btn = document.createElement('button');
        btn.className = `sub-btn ${subMode === item.id ? 'is-active' : ''}`;
        btn.type = 'button';
        btn.textContent = item.label;
        btn.onclick = () => {
          subMode = item.id;
          renderSubTray('bath');
          updateCursorClass();
        };
        subTrayEl.appendChild(btn);
      });
    } else if (tool === 'toys') {
      subTrayEl.hidden = false;
      if (!['ball', 'bone', 'frisbee'].includes(subMode)) subMode = 'ball';
      setHint('Click a toy or click anywhere on the floor to play fetch!');
      [
        { id: 'ball', label: '🎾 Tennis Ball' },
        { id: 'bone', label: '🦴 Squeaky Bone' },
        { id: 'frisbee', label: '🥏 Frisbee' }
      ].forEach((item) => {
        const btn = document.createElement('button');
        btn.className = `sub-btn ${subMode === item.id ? 'is-active' : ''}`;
        btn.type = 'button';
        btn.textContent = item.label;
        btn.onclick = () => {
          subMode = item.id;
          renderSubTray('toys');
          throwToy(item.id);
        };
        subTrayEl.appendChild(btn);
      });
    } else if (tool === 'tricks') {
      subTrayEl.hidden = false;
      setHint('Practice tricks to earn Mastery Stars (⭐), coins, and Bond XP!');
      [
        { id: 'sit', label: '🐾 Sit' },
        { id: 'lieDown', label: '🛌 Lie Down' },
        { id: 'paw', label: '🤝 Shake Paw' },
        { id: 'spin', label: '🌀 Spin' },
        { id: 'rollOver', label: '🔄 Roll Over' },
        { id: 'jump', label: '🔊 Speak & Jump' }
      ].forEach((item) => {
        const stars = state.trickStars[item.id] || 0;
        const starStr = stars > 0 ? ` ${'⭐'.repeat(stars)}` : '';
        const btn = document.createElement('button');
        btn.className = 'sub-btn';
        btn.type = 'button';
        btn.textContent = `${item.label}${starStr}`;
        btn.onclick = () => performTrick(item.id);
        subTrayEl.appendChild(btn);
      });
      const micBtn = document.createElement('button');
      micBtn.className = 'sub-btn';
      micBtn.type = 'button';
      micBtn.textContent = '🎙️ Voice';
      micBtn.onclick = () => toggleVoiceRecognition(micBtn);
      subTrayEl.appendChild(micBtn);
    } else {
      subTrayEl.hidden = true;
    }
    updateCursorClass();
  }

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      if (tool === 'water') {
        waterDog();
        return;
      }
      if (tool === 'sleep') {
        restDog();
        return;
      }
      currentTool = tool;
      document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderSubTray(tool);
    });
  });

  function syncLocationButton() {
    const isPark = world.getLocation() === 'park';
    locIconEl.textContent = isPark ? '🏡' : '🌳';
    locLabelEl.textContent = isPark ? 'Living Room' : 'Highland Park';
    renderSubTray(currentTool);
  }

  btnLocation.addEventListener('click', () => {
    const next = world.getLocation() === 'room' ? 'park' : 'room';
    world.setLocation(next);
    dog.root.position.set(0, 0, 0);
    navTarget = null;
    dogAction = 'idle';
    syncLocationButton();
    showToast(next === 'park' ? '🌳 Welcome to Highland Park! Try the Agility Hoop & Gift Boxes.' : '🏡 Back home by the cozy cottage fireplace!');
  });

  btnTime.addEventListener('click', () => {
    const order = ['day', 'sunset', 'night'];
    const current = world.getTimeOfDay();
    const next = order[(order.indexOf(current) + 1) % order.length];
    world.setTimeOfDay(next);
    const meta = {
      day: { icon: '☀️', label: 'Day' },
      sunset: { icon: '🌅', label: 'Sunset' },
      night: { icon: '🌙', label: 'Night' }
    }[next];
    timeIconEl.textContent = meta.icon;
    timeLabelEl.textContent = meta.label;
    showToast(`Switched lighting to ${meta.label}`);
  });

  btnCloseup.addEventListener('click', () => {
    closeUpMode = !closeUpMode;
    btnCloseup.classList.toggle('is-active', closeUpMode);
    btnCloseup.setAttribute('aria-pressed', String(closeUpMode));
    desiredRadius = closeUpMode ? 2.45 : 4.6;
  });

  btnSnap.addEventListener('click', () => {
    window.DogAudio.cameraShutter();
    flashOverlay.classList.add('is-flashing');
    setTimeout(() => flashOverlay.classList.remove('is-flashing'), 70);

    scene.render();
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${state.name.toLowerCase().replace(/\s+/g, '-')}-highland-paws.png`;
      link.href = dataUrl;
      link.click();
      gainXp(5);
      showToast(`📸 Snapshot saved! (+5 XP)`);
    } catch (_e) {
      showToast('📸 Snap!');
    }
  });

  btnCameraReset.addEventListener('click', () => {
    resetCamera();
    showToast('Camera view reset');
  });

  btnMute.addEventListener('click', () => {
    const muted = !window.DogAudio.isMuted();
    window.DogAudio.setMuted(muted);
    btnMute.textContent = muted ? '🔇' : '🔊';
    btnMute.setAttribute('aria-pressed', String(muted));
  });

  // Kennel & Shop Modal
  function renderCoatGrid() {
    coatGrid.innerHTML = '';
    Object.entries(window.DogModels.COAT_VARIANTS).forEach(([key, variant]) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `choice-card ${state.coat === key ? 'is-selected' : ''}`;
      card.innerHTML = `
        <span class="coat-swatch" style="background:${variant.swatch}"></span>
        <div class="choice-title">${variant.label}</div>
      `;
      card.onclick = () => {
        if (state.coat !== key) {
          rebuildDog(state.breed, key);
          renderCoatGrid();
          window.DogAudio.yip();
          showToast(`Coat changed to ${variant.label}!`);
        }
      };
      coatGrid.appendChild(card);
    });
  }

  function renderAccessoryGrid() {
    accessoryGrid.innerHTML = '';
    ACCESSORIES.forEach((acc) => {
      const owned = state.ownedAccessories.includes(acc.key);
      const equipped = state.accessory === acc.key;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `choice-card ${equipped ? 'is-selected' : ''}`;
      card.innerHTML = `
        <div class="choice-emoji">${acc.emoji}</div>
        <div class="choice-title">${acc.name}</div>
        <div class="choice-price">${equipped ? 'Equipped' : owned ? 'Owned — Tap to Equip' : `🪙 ${acc.price} Coins`}</div>
      `;
      card.onclick = () => {
        if (!owned) {
          if (state.coins < acc.price) {
            showToast(`Need ${acc.price} coins for ${acc.name}!`);
            return;
          }
          addCoins(-acc.price);
          state.ownedAccessories.push(acc.key);
          window.DogAudio.chime();
        }
        state.accessory = acc.key;
        dog.setAccessory(acc.key);
        saveState();
        renderAccessoryGrid();
        showToast(`${state.name} is now wearing: ${acc.name}!`);
      };
      accessoryGrid.appendChild(card);
    });
  }

  function openKennelModal() {
    inputDogName.value = state.name;
    breedGrid.querySelectorAll('.choice-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.breed === state.breed);
    });
    renderCoatGrid();
    renderAccessoryGrid();
    kennelModal.hidden = false;
  }

  btnKennel.addEventListener('click', openKennelModal);
  btnCloseKennel.addEventListener('click', () => { kennelModal.hidden = true; });
  kennelModal.addEventListener('click', (e) => {
    if (e.target === kennelModal) kennelModal.hidden = true;
  });

  renameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trimmed = inputDogName.value.trim();
    if (!trimmed) return;
    state.name = trimmed;
    saveState();
    updateHud();
    showToast(`Renamed companion to ${state.name}!`);
  });

  breedGrid.querySelectorAll('.choice-card').forEach((card) => {
    card.addEventListener('click', () => {
      const nextBreed = card.dataset.breed;
      if (nextBreed && nextBreed !== state.breed) {
        rebuildDog(nextBreed, state.coat);
        breedGrid.querySelectorAll('.choice-card').forEach((c) => {
          c.classList.toggle('is-selected', c.dataset.breed === state.breed);
        });
        window.DogAudio.bark();
        showToast(`Switched to ${dog.label}!`);
      }
    });
  });

  // ==================== MAIN GAME LOOP ====================
  let lastTime = performance.now();
  let statSaveAcc = 0;

  engine.runRenderLoop(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    world.updateWorld(dt);

    // Smooth camera target follow & close-up zoom
    const desiredTarget = new BABYLON.Vector3(
      dog.root.position.x,
      closeUpMode ? 0.94 : 0.72,
      dog.root.position.z
    );
    camera.target = BABYLON.Vector3.Lerp(camera.target, desiredTarget, Math.min(1, dt * 4.5));
    if (desiredRadius !== null) {
      camera.radius += (desiredRadius - camera.radius) * Math.min(1, dt * 6);
      if (Math.abs(desiredRadius - camera.radius) < 0.04) desiredRadius = null;
    }

    // Gentle stat decay & sleep recovery
    if (dogAction === 'sleep') {
      state.stats.energy = clampStat(state.stats.energy + dt * 6.5);
      if (state.stats.energy >= 99.5) {
        dogAction = 'idle';
        showToast(`⚡ ${state.name} is fully rested and ready to play!`);
      }
    } else {
      state.stats.hunger = clampStat(state.stats.hunger - dt * 0.22);
      state.stats.thirst = clampStat(state.stats.thirst - dt * 0.26);
      state.stats.cleanliness = clampStat(state.stats.cleanliness - dt * 0.14);
      state.stats.energy = clampStat(state.stats.energy - dt * 0.12);
      const needsPenalty = (state.stats.hunger < 20 || state.stats.thirst < 20) ? 0.28 : 0.08;
      state.stats.happiness = clampStat(state.stats.happiness - dt * needsPenalty);
    }

    statSaveAcc += dt;
    if (statSaveAcc >= 1.5) {
      statSaveAcc = 0;
      updateHud();
      saveState();
    }

    // Active Biscuit Treat Toss
    if (activeTreat) {
      activeTreat.timer += dt;
      activeTreat.vel.y -= 8.8 * dt;
      activeTreat.mesh.position.addInPlace(activeTreat.vel.scale(dt));
      activeTreat.mesh.rotation.y += dt * 7;
      if (activeTreat.timer > 0.35 && dogAction !== 'jump') {
        dogAction = 'jump';
        actionTimer = 0;
        actionDuration = 0.85;
      }
      const mouthWorld = dog.root.position.add(new BABYLON.Vector3(0, 1.05, 0));
      if (BABYLON.Vector3.Distance(activeTreat.mesh.position, mouthWorld) < 0.72 || activeTreat.mesh.position.y <= 0.1) {
        activeTreat.mesh.dispose();
        activeTreat = null;
        window.DogAudio.catchTreat();
        state.stats.hunger = clampStat(state.stats.hunger + 12);
        state.stats.happiness = clampStat(state.stats.happiness + 14);
        gainXp(10);
        burstCenterFx('❤️', 5);
        showToast(`🦴 Nice catch, ${state.name}! (+10 XP)`);
      }
    }

    // Active Toy Physics & Fetch AI
    if (activeToy) {
      if (activeToy.phase === 'flying') {
        activeToy.vel.y -= 9.8 * dt;
        activeToy.mesh.position.addInPlace(activeToy.vel.scale(dt));
        activeToy.mesh.rotation.x += dt * 4;
        if (activeToy.mesh.position.y <= 0.14) {
          activeToy.mesh.position.y = 0.14;
          if (Math.abs(activeToy.vel.y) > 1.2) {
            activeToy.vel.y = -activeToy.vel.y * 0.45;
            activeToy.vel.x *= 0.6;
            activeToy.vel.z *= 0.6;
          } else {
            activeToy.phase = 'waiting';
            moveTo(activeToy.mesh.position, 2.9, () => {
              if (!activeToy) return;
              activeToy.phase = 'carried';
              activeToy.mesh.parent = dog.mouthAnchor;
              activeToy.mesh.position.set(0, 0, 0);
              window.DogAudio.squeak();
              moveTo(new BABYLON.Vector3(0, 0, 0.8), 2.2, () => {
                dropHeldToy();
                dogAction = 'sit';
                actionTimer = 0;
                actionDuration = 1.6;
                state.stats.happiness = clampStat(state.stats.happiness + 12);
                state.stats.energy = clampStat(state.stats.energy - 5);
                addCoins(8);
                gainXp(12);
                window.DogAudio.coin();
                showToast(`🎾 Great fetch, ${state.name}! (+8 coins, +12 XP)`);
              });
            });
          }
        }
      }
    }

    // Navigation Movement
    if (navTarget) {
      const toTarget = navTarget.subtract(dog.root.position);
      toTarget.y = 0;
      const dist = toTarget.length();
      if (dist < 0.18) {
        navTarget = null;
        dogAction = 'idle';
        if (navOnArrive) {
          const cb = navOnArrive;
          navOnArrive = null;
          cb();
        }
      } else {
        const dir = toTarget.normalize();
        const step = Math.min(dist, navSpeed * dt);
        dog.root.position.addInPlace(dir.scale(step));
        dog.root.rotation.y = Math.atan2(dir.x, dir.z);
      }
    } else if (dogAction !== 'idle' && dogAction !== 'sleep') {
      actionTimer += dt;
      if (actionDuration > 0 && actionTimer >= actionDuration) {
        dogAction = 'idle';
        actionTimer = 0;
      }
    } else if (dogAction === 'idle' && !activeToy && !activeTreat) {
      wanderCooldown -= dt;
      if (wanderCooldown <= 0) {
        wanderCooldown = 5 + Math.random() * 6;
        const range = world.getLocation() === 'park' ? 3.8 : 2.1;
        const nextSpot = new BABYLON.Vector3(
          (Math.random() - 0.5) * range * 2,
          0,
          (Math.random() - 0.5) * range * 2
        );
        moveTo(nextSpot, 1.15, null);
      }
    }

    // Park Gift Box collection
    if (world.getLocation() === 'park') {
      const gifts = world.getGiftBoxes();
      for (let i = 0; i < gifts.length; i++) {
        const g = gifts[i];
        g.mesh.rotation.y += dt * 1.4;
        if (BABYLON.Vector3.Distance(dog.root.position, g.position) < 0.85) {
          world.collectGift(g.id);
          addCoins(15);
          gainXp(15);
          state.stats.happiness = clampStat(state.stats.happiness + 8);
          window.DogAudio.coin();
          showToast(`🎁 Found a Highland Gift Box! (+15 coins, +15 XP)`);
          setTimeout(() => {
            if (world.getLocation() === 'park') world.spawnGiftBox();
          }, 6000);
          break;
        }
      }
    }

    dog.updateAnimation(dt, dogAction, actionTimer, state.stats.happiness);
    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });

  updateHud();
  syncLocationButton();
  world.setFoodLevel(state.stats.hunger / 100);
  world.setWaterLevel(state.stats.thirst / 100);
  showToast(`Welcome back! ${state.name} is excited to see you! 🐾`);
})();
