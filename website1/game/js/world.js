/**
 * 3D Environments (Cozy Cottage Living Room & Highland Park)
 * Manages floors, bowls, dog bed, lighting, shadows, and park gift boxes.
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
    // Lighting
    const hemi = new BABYLON.HemisphericLight('hemiLight', new BABYLON.Vector3(0.15, 1, 0.2), scene);
    hemi.intensity = 0.72;
    hemi.groundColor = new BABYLON.Color3(0.42, 0.36, 0.3);

    const sun = new BABYLON.DirectionalLight('sunLight', new BABYLON.Vector3(-0.55, -1, 0.45), scene);
    sun.position = new BABYLON.Vector3(6, 11, -5);
    sun.intensity = 0.95;

    const shadowGenerator = new BABYLON.ShadowGenerator(1024, sun);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.blurKernel = 16;

    // Groups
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

    // Sunlit Window on Back Wall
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

    // Dog Bed (left side)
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

    // Food & Water Bowls (right side)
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

    const parkGround = BABYLON.MeshBuilder.CreateGround('parkGround', { width: 32, height: 32 }, scene);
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

    // Stylized Trees around park perimeter
    const trunkMat = makeMat(scene, 'trunkMat', '#6f482a', 0.04);
    const leavesMat = makeMat(scene, 'leavesMat', '#356c44', 0.05);
    const treeCoords = [
      [-6.5, -5.5], [-4.2, -7.2], [5.8, -6.0], [7.2, -2.5],
      [-7.4, 2.2], [6.8, 4.4], [-5.2, 6.8], [2.4, -7.8]
    ];
    treeCoords.forEach(([tx, tz], idx) => {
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

    // Park Gift Boxes (spawned dynamically)
    const giftBoxes = [];
    const giftMat = makeMat(scene, 'giftMat', '#e6b83c', 0.45);
    const ribbonMat = makeMat(scene, 'ribbonMat', '#b82936', 0.3);

    function spawnGiftBox() {
      if (giftBoxes.length >= 3) return;
      const angle = Math.random() * Math.PI * 2;
      const dist = 2.4 + Math.random() * 3.4;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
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

    function collectGift(giftId) {
      const idx = giftBoxes.findIndex((g) => g.id === giftId);
      if (idx === -1) return false;
      const [gift] = giftBoxes.splice(idx, 1);
      gift.mesh.dispose();
      return true;
    }

    let currentLocation = 'room';
    function setLocation(loc) {
      currentLocation = loc === 'park' ? 'park' : 'room';
      const isRoom = currentLocation === 'room';
      roomGroup.setEnabled(isRoom);
      parkGroup.setEnabled(!isRoom);

      if (isRoom) {
        scene.clearColor = new BABYLON.Color4(0.92, 0.85, 0.76, 1);
        sun.intensity = 0.92;
      } else {
        scene.clearColor = new BABYLON.Color4(0.62, 0.83, 0.96, 1);
        sun.intensity = 1.15;
        if (giftBoxes.length === 0) {
          spawnGiftBox();
          spawnGiftBox();
        }
      }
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

    return {
      shadowGenerator,
      bedPos,
      foodBowlPos,
      waterBowlPos,
      getLocation: () => currentLocation,
      setLocation,
      setFoodLevel,
      setWaterLevel,
      spawnGiftBox,
      collectGift,
      getGiftBoxes: () => giftBoxes
    };
  }

  window.GameWorld = {
    createWorld
  };
})();
