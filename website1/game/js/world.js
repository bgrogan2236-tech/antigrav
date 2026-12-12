/**
 * 3D Environments (Cozy Cottage Living Room & Highland Park)
 * Includes fireplace with flickering firelight, framed Highland painting,
 * toy basket, rolling hills, drifting clouds, wildflowers, agility jump hoop,
 * gift boxes, and Day / Sunset / Night lighting presets.
 */
(function () {
  function makeWoodTexture(scene) {
    const tex = new BABYLON.DynamicTexture('woodFloorTex', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#c89b6b';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? '#bd8e5c' : '#cfa373';
      ctx.fillRect(0, y, 512, 62);
      ctx.fillStyle = 'rgba(72, 42, 18, 0.35)';
      ctx.fillRect(0, y + 62, 512, 2);
      const offset = (y / 64) % 2 === 0 ? 120 : 280;
      ctx.fillRect(offset, y, 2, 64);
    }
    tex.uScale = 4;
    tex.vScale = 4;
    tex.update();
    return tex;
  }

  function makeRugTexture(scene) {
    const tex = new BABYLON.DynamicTexture('rugTartanTex', { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#7e2024';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(30, 74, 52, 0.72)';
    for (let i = 0; i < 256; i += 48) {
      ctx.fillRect(i, 0, 22, 256);
      ctx.fillRect(0, i, 256, 22);
    }
    ctx.fillStyle = 'rgba(235, 195, 92, 0.75)';
    for (let i = 10; i < 256; i += 48) {
      ctx.fillRect(i, 0, 3, 256);
      ctx.fillRect(0, i, 256, 3);
    }
    tex.update();
    return tex;
  }

  function makePaintingTexture(scene) {
    const tex = new BABYLON.DynamicTexture('paintingTex', { width: 256, height: 192 }, scene, true);
    const ctx = tex.getContext();
    const sky = ctx.createLinearGradient(0, 0, 0, 120);
    sky.addColorStop(0, '#78b2d9');
    sky.addColorStop(1, '#f4d5a6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 192);

    ctx.fillStyle = '#5f7d6e';
    ctx.beginPath();
    ctx.moveTo(0, 130);
    ctx.lineTo(75, 70);
    ctx.lineTo(155, 118);
    ctx.lineTo(220, 62);
    ctx.lineTo(256, 115);
    ctx.lineTo(256, 192);
    ctx.lineTo(0, 192);
    ctx.fill();

    ctx.fillStyle = '#3b6646';
    ctx.fillRect(0, 130, 256, 62);
    ctx.fillStyle = '#4c82a8';
    ctx.fillRect(40, 145, 160, 18);
    tex.update();
    return tex;
  }

  function makeGrassTexture(scene) {
    const tex = new BABYLON.DynamicTexture('grassTex', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#629c52';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? '#558b47' : '#74b262';
      ctx.fillRect(x, y, 3, 5);
    }
    tex.uScale = 8;
    tex.vScale = 8;
    tex.update();
    return tex;
  }

  function makeMat(scene, name, hex, spec = 0.08) {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(hex);
    mat.specularColor = new BABYLON.Color3(spec, spec, spec);
    return mat;
  }

  function createWorld(scene) {
    const hemi = new BABYLON.HemisphericLight('hemiLight', new BABYLON.Vector3(0.15, 1, 0.2), scene);
    hemi.intensity = 0.72;
    hemi.groundColor = new BABYLON.Color3(0.42, 0.36, 0.3);

    const sun = new BABYLON.DirectionalLight('sunLight', new BABYLON.Vector3(-0.55, -1, 0.45), scene);
    sun.position = new BABYLON.Vector3(6, 11, -5);
    sun.intensity = 0.95;

    const shadowGenerator = new BABYLON.ShadowGenerator(1024, sun);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.blurKernel = 16;

    const roomGroup = new BABYLON.TransformNode('roomGroup', scene);
    const parkGroup = new BABYLON.TransformNode('parkGroup', scene);

    // ==================== LIVING ROOM ====================
    const woodMat = new BABYLON.StandardMaterial('woodMat', scene);
    woodMat.diffuseTexture = makeWoodTexture(scene);
    woodMat.specularColor = new BABYLON.Color3(0.14, 0.12, 0.1);

    const floor = BABYLON.MeshBuilder.CreateGround('roomFloor', { width: 16, height: 16 }, scene);
    floor.parent = roomGroup;
    floor.material = woodMat;
    floor.receiveShadows = true;
    floor.metadata = { isGround: true };

    const rugMat = new BABYLON.StandardMaterial('rugMat', scene);
    rugMat.diffuseTexture = makeRugTexture(scene);
    rugMat.specularColor = new BABYLON.Color3(0.03, 0.03, 0.03);
    const rug = BABYLON.MeshBuilder.CreateBox('tartanRug', { width: 4.8, height: 0.03, depth: 3.4 }, scene);
    rug.parent = roomGroup;
    rug.position = new BABYLON.Vector3(0, 0.015, 0);
    rug.material = rugMat;
    rug.receiveShadows = true;
    rug.metadata = { isGround: true };

    // Cottage Walls
    const wallMat = makeMat(scene, 'wallMat', '#f1e5d4', 0.04);
    const trimMat = makeMat(scene, 'trimMat', '#7d5333', 0.1);

    const backWall = BABYLON.MeshBuilder.CreateBox('backWall', { width: 16, height: 6.5, depth: 0.25 }, scene);
    backWall.parent = roomGroup;
    backWall.position = new BABYLON.Vector3(0, 3.25, -6.2);
    backWall.material = wallMat;
    backWall.receiveShadows = true;

    const leftWall = BABYLON.MeshBuilder.CreateBox('leftWall', { width: 0.25, height: 6.5, depth: 16 }, scene);
    leftWall.parent = roomGroup;
    leftWall.position = new BABYLON.Vector3(-7.8, 3.25, 0);
    leftWall.material = wallMat;

    const rightWall = BABYLON.MeshBuilder.CreateBox('rightWall', { width: 0.25, height: 6.5, depth: 16 }, scene);
    rightWall.parent = roomGroup;
    rightWall.position = new BABYLON.Vector3(7.8, 3.25, 0);
    rightWall.material = wallMat;

    const baseboard = BABYLON.MeshBuilder.CreateBox('baseboard', { width: 16, height: 0.26, depth: 0.3 }, scene);
    baseboard.parent = roomGroup;
    baseboard.position = new BABYLON.Vector3(0, 0.13, -6.18);
    baseboard.material = trimMat;

    // Sunlit Window
    const windowFrame = BABYLON.MeshBuilder.CreateBox('windowFrame', { width: 2.8, height: 2.2, depth: 0.12 }, scene);
    windowFrame.parent = roomGroup;
    windowFrame.position = new BABYLON.Vector3(0, 3.1, -6.04);
    windowFrame.material = trimMat;

    const windowPaneMat = makeMat(scene, 'windowPaneMat', '#bfe6ff', 0.4);
    windowPaneMat.emissiveColor = new BABYLON.Color3(0.42, 0.56, 0.68);
    const windowPane = BABYLON.MeshBuilder.CreateBox('windowPane', { width: 2.45, height: 1.85, depth: 0.14 }, scene);
    windowPane.parent = roomGroup;
    windowPane.position = new BABYLON.Vector3(0, 3.1, -6.03);
    windowPane.material = windowPaneMat;

    // Framed Highland Painting on back wall
    const artFrame = BABYLON.MeshBuilder.CreateBox('artFrame', { width: 1.9, height: 1.4, depth: 0.08 }, scene);
    artFrame.parent = roomGroup;
    artFrame.position = new BABYLON.Vector3(-3.3, 3.2, -6.05);
    artFrame.material = trimMat;

    const artMat = new BABYLON.StandardMaterial('artMat', scene);
    artMat.diffuseTexture = makePaintingTexture(scene);
    const artCanvas = BABYLON.MeshBuilder.CreateBox('artCanvas', { width: 1.65, height: 1.15, depth: 0.1 }, scene);
    artCanvas.parent = roomGroup;
    artCanvas.position = new BABYLON.Vector3(-3.3, 3.2, -6.04);
    artCanvas.material = artMat;

    // Stone Fireplace on left wall
    const stoneMat = makeMat(scene, 'stoneMat', '#7d7873', 0.06);
    const hearth = BABYLON.MeshBuilder.CreateBox('hearth', { width: 1.1, height: 0.22, depth: 2.6 }, scene);
    hearth.parent = roomGroup;
    hearth.position = new BABYLON.Vector3(-7.2, 0.11, -0.4);
    hearth.material = stoneMat;
    hearth.receiveShadows = true;

    const chimney = BABYLON.MeshBuilder.CreateBox('chimney', { width: 0.85, height: 4.8, depth: 2.2 }, scene);
    chimney.parent = roomGroup;
    chimney.position = new BABYLON.Vector3(-7.35, 2.4, -0.4);
    chimney.material = stoneMat;

    const firebox = BABYLON.MeshBuilder.CreateBox('firebox', { width: 0.35, height: 1.15, depth: 1.25 }, scene);
    firebox.parent = roomGroup;
    firebox.position = new BABYLON.Vector3(-6.98, 0.72, -0.4);
    firebox.material = makeMat(scene, 'fireboxMat', '#1d1816', 0.02);

    const mantel = BABYLON.MeshBuilder.CreateBox('mantel', { width: 1.05, height: 0.18, depth: 2.45 }, scene);
    mantel.parent = roomGroup;
    mantel.position = new BABYLON.Vector3(-7.22, 1.55, -0.4);
    mantel.material = trimMat;

    const flameMat = makeMat(scene, 'flameMat', '#ff7b1c', 0.1);
    flameMat.emissiveColor = new BABYLON.Color3(1.0, 0.46, 0.08);
    const flames = [];
    [-0.25, 0, 0.25].forEach((offset, idx) => {
      const f = BABYLON.MeshBuilder.CreateCylinder(`flame_${idx}`, { height: 0.55, diameterTop: 0.02, diameterBottom: 0.24, tessellation: 8 }, scene);
      f.parent = roomGroup;
      f.position = new BABYLON.Vector3(-6.86, 0.52, -0.4 + offset);
      f.material = flameMat;
      flames.push(f);
    });

    const fireLight = new BABYLON.PointLight('fireLight', new BABYLON.Vector3(-6.1, 1.0, -0.4), scene);
    fireLight.diffuse = new BABYLON.Color3(1.0, 0.58, 0.25);
    fireLight.intensity = 0.85;
    fireLight.range = 10;

    // Woven Toy Basket
    const basket = BABYLON.MeshBuilder.CreateCylinder('toyBasket', { height: 0.42, diameterTop: 0.88, diameterBottom: 0.68, tessellation: 18 }, scene);
    basket.parent = roomGroup;
    basket.position = new BABYLON.Vector3(-2.6, 0.21, 1.5);
    basket.material = makeMat(scene, 'basketMat', '#b5844c', 0.05);
    shadowGenerator.addShadowCaster(basket);

    const basketBall = BABYLON.MeshBuilder.CreateSphere('basketBall', { diameter: 0.22, segments: 10 }, scene);
    basketBall.parent = roomGroup;
    basketBall.position = new BABYLON.Vector3(-2.5, 0.44, 1.45);
    basketBall.material = makeMat(scene, 'basketBallMat', '#d9483b', 0.2);

    // Dog Bed
    const bedPos = new BABYLON.Vector3(-2.6, 0, -1.6);
    const bedGroup = new BABYLON.TransformNode('dogBed', scene);
    bedGroup.parent = roomGroup;
    bedGroup.position = bedPos.clone();

    const bedOuter = BABYLON.MeshBuilder.CreateTorus('bedOuter', { diameter: 1.75, thickness: 0.34, tessellation: 28 }, scene);
    bedOuter.parent = bedGroup;
    bedOuter.position.y = 0.17;
    bedOuter.material = makeMat(scene, 'bedOuterMat', '#496a56', 0.05);
    bedOuter.receiveShadows = true;
    shadowGenerator.addShadowCaster(bedOuter);

    const bedCushion = BABYLON.MeshBuilder.CreateCylinder('bedCushion', { height: 0.16, diameter: 1.55, tessellation: 24 }, scene);
    bedCushion.parent = bedGroup;
    bedCushion.position.y = 0.09;
    bedCushion.material = makeMat(scene, 'bedCushionMat', '#f6e7cf', 0.04);
    bedCushion.receiveShadows = true;

    // Food & Water Bowls
    const foodBowlPos = new BABYLON.Vector3(2.3, 0, -1.35);
    const waterBowlPos = new BABYLON.Vector3(2.3, 0, -0.35);

    function createBowl(name, pos, rimHex) {
      const grp = new BABYLON.TransformNode(name, scene);
      grp.parent = roomGroup;
      grp.position = pos.clone();

      const rim = BABYLON.MeshBuilder.CreateTorus(`${name}_rim`, { diameter: 0.62, thickness: 0.13, tessellation: 24 }, scene);
      rim.parent = grp;
      rim.position.y = 0.12;
      rim.material = makeMat(scene, `${name}_mat`, rimHex, 0.35);
      shadowGenerator.addShadowCaster(rim);

      const base = BABYLON.MeshBuilder.CreateCylinder(`${name}_base`, { height: 0.14, diameterTop: 0.66, diameterBottom: 0.72, tessellation: 24 }, scene);
      base.parent = grp;
      base.position.y = 0.07;
      base.material = rim.material;
      return grp;
    }

    const foodBowl = createBowl('foodBowl', foodBowlPos, '#c45b3b');
    const kibbleMesh = BABYLON.MeshBuilder.CreateSphere('kibbleMound', { diameterX: 0.5, diameterY: 0.18, diameterZ: 0.5, segments: 12 }, scene);
    kibbleMesh.parent = foodBowl;
    kibbleMesh.position.y = 0.11;
    kibbleMesh.material = makeMat(scene, 'kibbleMat', '#6d4123', 0.08);

    const waterBowl = createBowl('waterBowl', waterBowlPos, '#3a7bb8');
    const waterMesh = BABYLON.MeshBuilder.CreateCylinder('waterSurface', { height: 0.04, diameter: 0.54, tessellation: 20 }, scene);
    waterMesh.parent = waterBowl;
    waterMesh.position.y = 0.12;
    const waterMat = makeMat(scene, 'waterMat', '#5fc3ff', 0.8);
    waterMat.alpha = 0.85;
    waterMesh.material = waterMat;

    // ==================== HIGHLAND PARK ====================
    const grassMat = new BABYLON.StandardMaterial('grassMat', scene);
    grassMat.diffuseTexture = makeGrassTexture(scene);
    grassMat.specularColor = new BABYLON.Color3(0.04, 0.04, 0.04);

    const parkGround = BABYLON.MeshBuilder.CreateGround('parkGround', { width: 42, height: 42 }, scene);
    parkGround.parent = parkGroup;
    parkGround.material = grassMat;
    parkGround.receiveShadows = true;
    parkGround.metadata = { isGround: true };

    const pathMat = makeMat(scene, 'pathMat', '#d4c3a3', 0.05);
    const stonePath = BABYLON.MeshBuilder.CreateCylinder('stonePath', { height: 0.03, diameter: 5.5, tessellation: 28 }, scene);
    stonePath.parent = parkGroup;
    stonePath.position.y = 0.015;
    stonePath.material = pathMat;
    stonePath.receiveShadows = true;
    stonePath.metadata = { isGround: true };

    // Rolling Highland Hills
    const hillMat = makeMat(scene, 'hillMat', '#4c7e47', 0.03);
    [
      [-12, -13, 12, 5.2], [11, -14, 14, 6.2], [0, -16, 16, 4.8], [-15, 6, 11, 4.4], [15, 8, 12, 4.8]
    ].forEach(([hx, hz, w, h], idx) => {
      const hill = BABYLON.MeshBuilder.CreateSphere(`hill_${idx}`, { diameterX: w, diameterY: h, diameterZ: w * 0.8, segments: 12 }, scene);
      hill.parent = parkGroup;
      hill.position = new BABYLON.Vector3(hx, h * 0.2, hz);
      hill.material = hillMat;
    });

    // Stylized Trees
    const trunkMat = makeMat(scene, 'trunkMat', '#6f482a', 0.04);
    const leavesMat = makeMat(scene, 'leavesMat', '#356c44', 0.05);
    [
      [-6.5, -5.5], [-4.2, -7.2], [5.8, -6.0], [7.2, -2.5],
      [-7.4, 2.2], [6.8, 4.4], [-5.2, 6.8], [2.4, -7.8]
    ].forEach(([tx, tz], idx) => {
      const trunk = BABYLON.MeshBuilder.CreateCylinder(`treeTrunk_${idx}`, { height: 1.8, diameterTop: 0.34, diameterBottom: 0.48, tessellation: 10 }, scene);
      trunk.parent = parkGroup;
      trunk.position = new BABYLON.Vector3(tx, 0.9, tz);
      trunk.material = trunkMat;
      shadowGenerator.addShadowCaster(trunk);

      const canopy = BABYLON.MeshBuilder.CreateSphere(`treeCanopy_${idx}`, { diameter: 2.3 + (idx % 3) * 0.35, segments: 12 }, scene);
      canopy.parent = parkGroup;
      canopy.position = new BABYLON.Vector3(tx, 2.5, tz);
      canopy.material = leavesMat;
      shadowGenerator.addShadowCaster(canopy);
    });

    // Wildflowers
    const flowerPalette = ['#f7d046', '#f28599', '#9c7ce6', '#ffffff'];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.2;
      const dist = 3.2 + Math.random() * 5.2;
      const fx = Math.cos(ang) * dist;
      const fz = Math.sin(ang) * dist;
      const fl = BABYLON.MeshBuilder.CreateSphere(`flower_${i}`, { diameter: 0.16, segments: 6 }, scene);
      fl.parent = parkGroup;
      fl.position = new BABYLON.Vector3(fx, 0.09, fz);
      fl.material = makeMat(scene, `flMat_${i}`, flowerPalette[i % flowerPalette.length], 0.1);
    }

    // Park Bench
    const benchMat = makeMat(scene, 'benchMat', '#875735', 0.08);
    const benchSeat = BABYLON.MeshBuilder.CreateBox('benchSeat', { width: 2.1, height: 0.12, depth: 0.65 }, scene);
    benchSeat.parent = parkGroup;
    benchSeat.position = new BABYLON.Vector3(-3.6, 0.52, -3.2);
    benchSeat.rotation.y = 0.5;
    benchSeat.material = benchMat;
    shadowGenerator.addShadowCaster(benchSeat);

    const benchBack = BABYLON.MeshBuilder.CreateBox('benchBack', { width: 2.1, height: 0.55, depth: 0.1 }, scene);
    benchBack.parent = benchSeat;
    benchBack.position = new BABYLON.Vector3(0, 0.32, -0.28);
    benchBack.material = benchMat;

    // Interactive Agility Jump Hoop
    const hoopPos = new BABYLON.Vector3(2.9, 0, -2.5);
    const hoopGroup = new BABYLON.TransformNode('agilityHoop', scene);
    hoopGroup.parent = parkGroup;
    hoopGroup.position = hoopPos.clone();

    const hoopRing = BABYLON.MeshBuilder.CreateTorus('hoopRing', { diameter: 1.5, thickness: 0.12, tessellation: 28 }, scene);
    hoopRing.parent = hoopGroup;
    hoopRing.position.y = 0.95;
    hoopRing.rotation.x = Math.PI / 2;
    hoopRing.rotation.y = Math.PI / 4;
    hoopRing.material = makeMat(scene, 'hoopMat', '#e64937', 0.35);
    hoopRing.metadata = { isHoop: true };
    shadowGenerator.addShadowCaster(hoopRing);

    const hoopBase = BABYLON.MeshBuilder.CreateBox('hoopBase', { width: 1.4, height: 0.12, depth: 0.32 }, scene);
    hoopBase.parent = hoopGroup;
    hoopBase.position.y = 0.06;
    hoopBase.rotation.y = Math.PI / 4;
    hoopBase.material = makeMat(scene, 'hoopBaseMat', '#f0f0f0', 0.2);
    hoopBase.metadata = { isHoop: true };

    // Drifting 3D Clouds
    const clouds = [];
    const cloudMat = makeMat(scene, 'cloudMat', '#ffffff', 0.02);
    cloudMat.emissiveColor = new BABYLON.Color3(0.45, 0.45, 0.48);
    for (let i = 0; i < 6; i++) {
      const cGroup = new BABYLON.TransformNode(`cloud_${i}`, scene);
      cGroup.parent = parkGroup;
      cGroup.position = new BABYLON.Vector3(-12 + i * 5, 7.5 + (i % 2) * 1.4, -10 - (i % 3) * 3);
      [-0.7, 0, 0.75].forEach((cx, j) => {
        const puff = BABYLON.MeshBuilder.CreateSphere(`puff_${i}_${j}`, { diameter: j === 1 ? 2.1 : 1.5, segments: 8 }, scene);
        puff.parent = cGroup;
        puff.position.x = cx;
        puff.scaling.y = 0.65;
        puff.material = cloudMat;
      });
      clouds.push(cGroup);
    }

    // Park Gift Boxes
    const giftBoxes = [];
    const giftMat = makeMat(scene, 'giftMat', '#e6b83c', 0.45);
    const ribbonMat = makeMat(scene, 'ribbonMat', '#b82936', 0.3);

    function spawnGiftBox() {
      if (giftBoxes.length >= 3) return;
      const angle = Math.random() * Math.PI * 2;
      const dist = 2.4 + Math.random() * 3.4;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angAdjust(angle)) * dist;
      const id = Math.random().toString(36).slice(2, 7);

      const box = BABYLON.MeshBuilder.CreateBox(`gift_${id}`, { size: 0.48 }, scene);
      box.parent = parkGroup;
      box.position = new BABYLON.Vector3(x, 0.25, z);
      box.material = giftMat;
      box.metadata = { isGift: true, giftId: id };
      shadowGenerator.addShadowCaster(box);

      const ribbon = BABYLON.MeshBuilder.CreateBox(`giftRibbon_${id}`, { width: 0.52, height: 0.14, depth: 0.52 }, scene);
      ribbon.parent = box;
      ribbon.material = ribbonMat;
      ribbon.metadata = { isGift: true, giftId: id };

      giftBoxes.push({ id, mesh: box, position: box.position });
    }

    function angAdjust(a) {
      return a;
    }

    function collectGift(giftId) {
      const idx = giftBoxes.findIndex((g) => g.id === giftId);
      if (idx === -1) return false;
      const [gift] = giftBoxes.splice(idx, 1);
      gift.mesh.dispose();
      return true;
    }

    let currentLocation = 'room';
    let currentTimeOfDay = 'day';

    function applyLighting() {
      const isRoom = currentLocation === 'room';
      if (currentTimeOfDay === 'day') {
        scene.clearColor = isRoom
          ? new BABYLON.Color4(0.92, 0.85, 0.76, 1)
          : new BABYLON.Color4(0.58, 0.82, 0.96, 1);
        sun.diffuse = new BABYLON.Color3(1, 0.98, 0.92);
        sun.intensity = isRoom ? 0.92 : 1.15;
        hemi.intensity = 0.75;
        windowPaneMat.emissiveColor = new BABYLON.Color3(0.45, 0.62, 0.76);
      } else if (currentTimeOfDay === 'sunset') {
        scene.clearColor = isRoom
          ? new BABYLON.Color4(0.84, 0.68, 0.56, 1)
          : new BABYLON.Color4(0.92, 0.56, 0.42, 1);
        sun.diffuse = new BABYLON.Color3(1.0, 0.68, 0.44);
        sun.intensity = 0.85;
        hemi.intensity = 0.58;
        windowPaneMat.emissiveColor = new BABYLON.Color3(0.75, 0.44, 0.28);
      } else {
        scene.clearColor = isRoom
          ? new BABYLON.Color4(0.18, 0.16, 0.24, 1)
          : new BABYLON.Color4(0.08, 0.12, 0.24, 1);
        sun.diffuse = new BABYLON.Color3(0.52, 0.62, 0.88);
        sun.intensity = 0.42;
        hemi.intensity = 0.36;
        windowPaneMat.emissiveColor = new BABYLON.Color3(0.1, 0.14, 0.26);
      }
      fireLight.setEnabled(isRoom);
    }

    function setLocation(loc) {
      currentLocation = loc === 'park' ? 'park' : 'room';
      const isRoom = currentLocation === 'room';
      roomGroup.setEnabled(isRoom);
      parkGroup.setEnabled(!isRoom);
      applyLighting();

      if (!isRoom && giftBoxes.length === 0) {
        spawnGiftBox();
        spawnGiftBox();
      }
    }

    function setTimeOfDay(tod) {
      currentTimeOfDay = ['day', 'sunset', 'night'].includes(tod) ? tod : 'day';
      applyLighting();
    }

    setLocation('room');

    function setFoodLevel(ratio) {
      const clamped = Math.max(0, Math.min(1, ratio));
      kibbleMesh.isVisible = clamped > 0.04;
      kibbleMesh.scaling.y = 0.35 + clamped * 0.75;
      kibbleMesh.position.y = 0.08 + clamped * 0.05;
    }

    function setWaterLevel(ratio) {
      const clamped = Math.max(0, Math.min(1, ratio));
      waterMesh.isVisible = clamped > 0.04;
      waterMesh.position.y = 0.07 + clamped * 0.08;
    }

    let worldTime = 0;
    function updateWorld(dt) {
      worldTime += dt;
      if (currentLocation === 'room') {
        const flicker = 0.85 + Math.sin(worldTime * 11) * 0.12 + Math.cos(worldTime * 17) * 0.08;
        fireLight.intensity = (currentTimeOfDay === 'night' ? 1.35 : 0.85) * flicker;
        flames.forEach((f, idx) => {
          f.scaling.y = 0.85 + Math.sin(worldTime * 12 + idx * 1.9) * 0.25;
        });
      } else {
        clouds.forEach((c, idx) => {
          c.position.x += dt * (0.28 + (idx % 2) * 0.12);
          if (c.position.x > 16) c.position.x = -16;
        });
        giftBoxes.forEach((g, idx) => {
          g.mesh.position.y = 0.26 + Math.sin(worldTime * 3 + idx) * 0.06;
        });
      }
    }

    return {
      shadowGenerator,
      bedPos,
      foodBowlPos,
      waterBowlPos,
      hoopPos,
      getLocation: () => currentLocation,
      setLocation,
      getTimeOfDay: () => currentTimeOfDay,
      setTimeOfDay,
      setFoodLevel,
      setWaterLevel,
      spawnGiftBox,
      collectGift,
      getGiftBoxes: () => giftBoxes,
      updateWorld
    };
  }

  window.GameWorld = {
    createWorld
  };
})();
