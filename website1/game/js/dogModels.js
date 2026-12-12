/**
 * Custom Procedural 3D Articulated Dog Models for Babylon.js
 * Builds 3 distinct breeds (Scottish Bulldog, Scotbox, Scotbeagle) with
 * procedural DynamicTexture fur coats, expressive faces, articulated joints,
 * 3D accessories, and Nintendogs-style animation states.
 */
(function () {
  const BREED_SPECS = {
    bulldog: {
      label: 'Scottish Bulldog',
      bodyScale: { x: 1.15, y: 0.96, z: 1.05 },
      legScale: { r: 0.145, len: 0.52 },
      headScale: { x: 1.12, y: 1.04, z: 1.02 },
      muzzleScale: { x: 0.95, y: 0.68, z: 0.56 },
      earType: 'rose',
      tailLen: 0.24,
      coatType: 'brindle',
      baseHex: '#b87644',
      stripeHex: '#4f2f1c',
      chestHex: '#f6efe4',
      maskHex: '#3c2519',
      eyeHex: '#3b2416'
    },
    scotbox: {
      label: 'Scotbox (Boxer Mix)',
      bodyScale: { x: 0.96, y: 1.05, z: 1.24 },
      legScale: { r: 0.115, len: 0.72 },
      headScale: { x: 0.94, y: 0.98, z: 1.04 },
      muzzleScale: { x: 0.78, y: 0.66, z: 0.68 },
      earType: 'folded',
      tailLen: 0.56,
      coatType: 'fawn',
      baseHex: '#c88346',
      stripeHex: '#a5622a',
      chestHex: '#faf4ea',
      maskHex: '#251c17',
      eyeHex: '#2c1b10'
    },
    scotbeagle: {
      label: 'Scotbeagle (Beagle Mix)',
      bodyScale: { x: 0.88, y: 0.9, z: 1.14 },
      legScale: { r: 0.105, len: 0.58 },
      headScale: { x: 0.88, y: 0.92, z: 1.05 },
      muzzleScale: { x: 0.66, y: 0.58, z: 0.88 },
      earType: 'floppy',
      tailLen: 0.62,
      coatType: 'tricolor',
      baseHex: '#c47b3b',
      stripeHex: '#231d19',
      chestHex: '#fbf7ef',
      maskHex: '#b86d31',
      eyeHex: '#472814'
    }
  };

  function makeFurTexture(scene, spec, name) {
    const tex = new BABYLON.DynamicTexture(name, { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();

    ctx.fillStyle = spec.baseHex;
    ctx.fillRect(0, 0, 256, 256);

    if (spec.coatType === 'brindle') {
      ctx.strokeStyle = spec.stripeHex;
      ctx.lineWidth = 8;
      ctx.globalAlpha = 0.48;
      for (let i = -256; i < 512; i += 22) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.bezierCurveTo(i + 24, 90, i - 18, 170, i + 30, 256);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (spec.coatType === 'tricolor') {
      // Saddle patch & cream underbelly tones
      ctx.fillStyle = spec.stripeHex;
      ctx.beginPath();
      ctx.ellipse(128, 128, 92, 74, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = spec.chestHex;
      ctx.fillRect(0, 200, 256, 56);
      ctx.fillRect(0, 0, 256, 36);
    }

    // Subtle fur grain
    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(x, y, 2, 4);
    }

    tex.update();
    return tex;
  }

  function makeTartanTexture(scene, name) {
    const tex = new BABYLON.DynamicTexture(name, { width: 128, height: 128 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#8b1e24';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = 'rgba(22, 68, 45, 0.72)';
    for (let i = 0; i < 128; i += 32) {
      ctx.fillRect(i, 0, 16, 128);
      ctx.fillRect(0, i, 128, 16);
    }
    ctx.fillStyle = 'rgba(242, 202, 82, 0.85)';
    for (let i = 8; i < 128; i += 32) {
      ctx.fillRect(i, 0, 2, 128);
      ctx.fillRect(0, i, 128, 2);
    }
    tex.update();
    return tex;
  }

  function makeMat(scene, name, colorHex, specular = 0.12) {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(colorHex);
    mat.specularColor = new BABYLON.Color3(specular, specular, specular);
    mat.specularPower = 24;
    return mat;
  }

  function tagMesh(mesh, part) {
    mesh.metadata = { isDog: true, part };
    mesh.isPickable = true;
    return mesh;
  }

  function createDog(scene, breedKey = 'bulldog', accessoryKey = 'collar', shadowGenerator = null) {
    const spec = BREED_SPECS[breedKey] || BREED_SPECS.bulldog;
    const uid = Math.random().toString(36).slice(2, 7);
    const disposables = [];
    const dogMeshes = [];

    function track(item) {
      disposables.push(item);
      return item;
    }

    function registerShadow(mesh) {
      dogMeshes.push(mesh);
      if (shadowGenerator) {
        shadowGenerator.addShadowCaster(mesh, true);
      }
      return mesh;
    }

    // Materials
    const furTex = track(makeFurTexture(scene, spec, `furTex_${uid}`));
    const furMat = track(new BABYLON.StandardMaterial(`furMat_${uid}`, scene));
    furMat.diffuseTexture = furTex;
    furMat.specularColor = new BABYLON.Color3(0.08, 0.07, 0.06);

    const chestMat = track(makeMat(scene, `chestMat_${uid}`, spec.chestHex, 0.08));
    const maskMat = track(makeMat(scene, `maskMat_${uid}`, spec.maskHex, 0.1));
    const noseMat = track(makeMat(scene, `noseMat_${uid}`, '#1b1614', 0.55));
    const eyeMat = track(makeMat(scene, `eyeMat_${uid}`, spec.eyeHex, 0.8));
    const pupilMat = track(makeMat(scene, `pupilMat_${uid}`, '#0d0b0a', 0.9));
    const whiteMat = track(makeMat(scene, `whiteMat_${uid}`, '#ffffff', 0.6));
    const tongueMat = track(makeMat(scene, `tongueMat_${uid}`, '#e87686', 0.28));
    const tartanTex = track(makeTartanTexture(scene, `tartanTex_${uid}`));
    const tartanMat = track(new BABYLON.StandardMaterial(`tartanMat_${uid}`, scene));
    tartanMat.diffuseTexture = tartanTex;
    const goldMat = track(makeMat(scene, `goldMat_${uid}`, '#e3b23c', 0.75));
    const shadesMat = track(makeMat(scene, `shadesMat_${uid}`, '#191a1f', 0.85));

    // Root & Hip height calculation
    const legLen = spec.legScale.len;
    const hipHeight = legLen + 0.24;

    const root = track(new BABYLON.TransformNode(`dogRoot_${uid}`, scene));
    const bodyPivot = track(new BABYLON.TransformNode(`bodyPivot_${uid}`, scene));
    bodyPivot.parent = root;
    bodyPivot.position.y = hipHeight;

    // Torso
    const torso = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`torso_${uid}`, {
      diameterX: 0.78 * spec.bodyScale.x,
      diameterY: 0.68 * spec.bodyScale.y,
      diameterZ: 1.24 * spec.bodyScale.z,
      segments: 18
    }, scene)), 'body'));
    torso.parent = bodyPivot;
    torso.material = furMat;

    // Broad Chest / White Bib
    const chest = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`chest_${uid}`, {
      diameterX: 0.66 * spec.bodyScale.x,
      diameterY: 0.62 * spec.bodyScale.y,
      diameterZ: 0.62 * spec.bodyScale.z,
      segments: 16
    }, scene)), 'belly'));
    chest.parent = bodyPivot;
    chest.position = new BABYLON.Vector3(0, -0.04, 0.38 * spec.bodyScale.z);
    chest.material = chestMat;

    // Neck & Head
    const neckPivot = track(new BABYLON.TransformNode(`neckPivot_${uid}`, scene));
    neckPivot.parent = bodyPivot;
    neckPivot.position = new BABYLON.Vector3(0, 0.16, 0.44 * spec.bodyScale.z);

    const neck = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`neck_${uid}`, {
      height: 0.34,
      diameterTop: 0.46 * spec.headScale.x,
      diameterBottom: 0.54 * spec.bodyScale.x,
      tessellation: 16
    }, scene)), 'body'));
    neck.parent = neckPivot;
    neck.position = new BABYLON.Vector3(0, 0.12, 0.06);
    neck.rotation.x = 0.28;
    neck.material = furMat;

    const headPivot = track(new BABYLON.TransformNode(`headPivot_${uid}`, scene));
    headPivot.parent = neckPivot;
    headPivot.position = new BABYLON.Vector3(0, 0.3, 0.16);

    const cranium = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`cranium_${uid}`, {
      diameterX: 0.64 * spec.headScale.x,
      diameterY: 0.58 * spec.headScale.y,
      diameterZ: 0.64 * spec.headScale.z,
      segments: 18
    }, scene)), 'head'));
    cranium.parent = headPivot;
    cranium.material = furMat;

    // White forehead blaze
    const blaze = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`blaze_${uid}`, {
      diameterX: 0.16,
      diameterY: 0.34,
      diameterZ: 0.24,
      segments: 12
    }, scene)), 'head');
    blaze.parent = headPivot;
    blaze.position = new BABYLON.Vector3(0, 0.12, 0.24 * spec.headScale.z);
    blaze.material = chestMat;

    // Muzzle & Jowls
    const muzzle = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`muzzle_${uid}`, {
      diameterX: 0.44 * spec.muzzleScale.x,
      diameterY: 0.32 * spec.muzzleScale.y,
      diameterZ: 0.42 * spec.muzzleScale.z,
      segments: 14
    }, scene)), 'head'));
    muzzle.parent = headPivot;
    muzzle.position = new BABYLON.Vector3(0, -0.07, 0.28 * spec.headScale.z);
    muzzle.material = spec.coatType === 'tricolor' ? chestMat : maskMat;

    // Jowl cheeks (especially charming on Scottish Bulldog & Scotbox)
    [-1, 1].forEach((side) => {
      const cheek = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`cheek_${side}_${uid}`, {
        diameter: breedKey === 'bulldog' ? 0.26 : 0.2,
        segments: 12
      }, scene)), 'head');
      cheek.parent = headPivot;
      cheek.position = new BABYLON.Vector3(side * 0.16 * spec.headScale.x, -0.1, 0.22 * spec.headScale.z);
      cheek.material = breedKey === 'scotbeagle' ? chestMat : furMat;
    });

    // Nose
    const nose = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`nose_${uid}`, {
      diameterX: 0.15,
      diameterY: 0.11,
      diameterZ: 0.12,
      segments: 12
    }, scene)), 'head');
    nose.parent = headPivot;
    nose.position = new BABYLON.Vector3(0, -0.02, 0.44 * spec.headScale.z + 0.08 * spec.muzzleScale.z);
    nose.material = noseMat;

    // Lower Jaw & Tongue
    const jawPivot = track(new BABYLON.TransformNode(`jawPivot_${uid}`, scene));
    jawPivot.parent = headPivot;
    jawPivot.position = new BABYLON.Vector3(0, -0.14, 0.16 * spec.headScale.z);

    const lowerJaw = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`lowerJaw_${uid}`, {
      diameterX: 0.3 * spec.muzzleScale.x,
      diameterY: 0.12,
      diameterZ: 0.28 * spec.muzzleScale.z,
      segments: 12
    }, scene)), 'head');
    lowerJaw.parent = jawPivot;
    lowerJaw.position = new BABYLON.Vector3(0, -0.02, 0.12);
    lowerJaw.material = spec.coatType === 'tricolor' ? chestMat : maskMat;

    const tongue = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`tongue_${uid}`, {
      diameterX: 0.12,
      diameterY: 0.04,
      diameterZ: 0.18,
      segments: 10
    }, scene)), 'head');
    tongue.parent = jawPivot;
    tongue.position = new BABYLON.Vector3(0, 0.02, 0.18);
    tongue.rotation.x = 0.28;
    tongue.material = tongueMat;
    tongue.scaling.y = 0.7;

    // Mouth Anchor (holds fetched toys)
    const mouthAnchor = track(new BABYLON.TransformNode(`mouthAnchor_${uid}`, scene));
    mouthAnchor.parent = headPivot;
    mouthAnchor.position = new BABYLON.Vector3(0, -0.1, 0.44 * spec.headScale.z);

    // Eyes & Eyelids
    const eyelids = [];
    [-1, 1].forEach((side) => {
      const eyeGroup = track(new BABYLON.TransformNode(`eyeGroup_${side}_${uid}`, scene));
      eyeGroup.parent = headPivot;
      eyeGroup.position = new BABYLON.Vector3(side * 0.15 * spec.headScale.x, 0.08 * spec.headScale.y, 0.26 * spec.headScale.z);

      const sclera = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`sclera_${side}_${uid}`, {
        diameter: 0.115,
        segments: 12
      }, scene)), 'head');
      sclera.parent = eyeGroup;
      sclera.material = whiteMat;

      const iris = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`iris_${side}_${uid}`, {
        diameter: 0.09,
        segments: 12
      }, scene)), 'head');
      iris.parent = eyeGroup;
      iris.position = new BABYLON.Vector3(0, 0, 0.028);
      iris.material = eyeMat;

      const pupil = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`pupil_${side}_${uid}`, {
        diameter: 0.056,
        segments: 10
      }, scene)), 'head');
      pupil.parent = eyeGroup;
      pupil.position = new BABYLON.Vector3(0, 0, 0.05);
      pupil.material = pupilMat;

      const glint = track(BABYLON.MeshBuilder.CreateSphere(`glint_${side}_${uid}`, {
        diameter: 0.022,
        segments: 8
      }, scene));
      glint.parent = eyeGroup;
      glint.position = new BABYLON.Vector3(side * 0.015, 0.02, 0.068);
      glint.material = whiteMat;

      const lid = track(BABYLON.MeshBuilder.CreateSphere(`eyelid_${side}_${uid}`, {
        diameter: 0.125,
        segments: 10
      }, scene));
      lid.parent = eyeGroup;
      lid.scaling.y = 0.05;
      lid.position.y = 0.05;
      lid.material = furMat;
      lid.isVisible = false;
      eyelids.push(lid);
    });

    // Ears (breed-specific shape)
    const earPivots = [];
    [-1, 1].forEach((side) => {
      const earPivot = track(new BABYLON.TransformNode(`earPivot_${side}_${uid}`, scene));
      earPivot.parent = headPivot;
      earPivot.position = new BABYLON.Vector3(side * 0.26 * spec.headScale.x, 0.19 * spec.headScale.y, 0.02);

      let earMesh;
      if (spec.earType === 'floppy') {
        earMesh = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`ear_${side}_${uid}`, {
          diameterX: 0.11,
          diameterY: 0.38,
          diameterZ: 0.24,
          segments: 12
        }, scene)), 'ears'));
        earMesh.parent = earPivot;
        earMesh.position = new BABYLON.Vector3(side * 0.04, -0.15, 0.02);
        earMesh.rotation.z = side * -0.18;
      } else if (spec.earType === 'folded') {
        earMesh = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`ear_${side}_${uid}`, {
          diameterX: 0.1,
          diameterY: 0.26,
          diameterZ: 0.2,
          segments: 12
        }, scene)), 'ears'));
        earMesh.parent = earPivot;
        earMesh.position = new BABYLON.Vector3(side * 0.04, -0.07, 0.04);
        earMesh.rotation.z = side * -0.35;
        earMesh.rotation.x = 0.25;
      } else {
        // Rose ear (Scottish Bulldog)
        earMesh = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`ear_${side}_${uid}`, {
          diameterX: 0.12,
          diameterY: 0.18,
          diameterZ: 0.18,
          segments: 12
        }, scene)), 'ears'));
        earMesh.parent = earPivot;
        earMesh.position = new BABYLON.Vector3(side * 0.03, -0.02, -0.02);
        earMesh.rotation.z = side * -0.55;
      }
      earMesh.material = spec.coatType === 'tricolor' ? maskMat : maskMat;
      earPivots.push(earPivot);
    });

    // Tail
    const tailPivot = track(new BABYLON.TransformNode(`tailPivot_${uid}`, scene));
    tailPivot.parent = bodyPivot;
    tailPivot.position = new BABYLON.Vector3(0, 0.12, -0.54 * spec.bodyScale.z);

    const tail = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`tail_${uid}`, {
      height: spec.tailLen,
      diameterTop: 0.07,
      diameterBottom: 0.12,
      tessellation: 10
    }, scene)), 'body'));
    tail.parent = tailPivot;
    tail.position = new BABYLON.Vector3(0, spec.tailLen * 0.45, -0.06);
    tail.rotation.x = -0.65;
    tail.material = spec.coatType === 'tricolor' ? chestMat : furMat;

    // Legs (FL, FR, BL, BR)
    function buildLeg(name, x, z, isFront) {
      const pivot = track(new BABYLON.TransformNode(`legPivot_${name}_${uid}`, scene));
      pivot.parent = bodyPivot;
      pivot.position = new BABYLON.Vector3(x, -0.18, z);

      const upper = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`leg_${name}_${uid}`, {
        height: legLen,
        diameterTop: spec.legScale.r * 2.1,
        diameterBottom: spec.legScale.r * 1.65,
        tessellation: 12
      }, scene)), 'body'));
      upper.parent = pivot;
      upper.position.y = -legLen * 0.48;
      upper.material = isFront && spec.coatType === 'tricolor' ? chestMat : furMat;

      const paw = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`paw_${name}_${uid}`, {
        diameterX: spec.legScale.r * 2.3,
        diameterY: spec.legScale.r * 1.4,
        diameterZ: spec.legScale.r * 2.7,
        segments: 12
      }, scene)), 'body'));
      paw.parent = pivot;
      paw.position = new BABYLON.Vector3(0, -legLen + 0.04, 0.05);
      paw.material = chestMat;

      return pivot;
    }

    const legX = 0.25 * spec.bodyScale.x;
    const legZFront = 0.36 * spec.bodyScale.z;
    const legZBack = -0.36 * spec.bodyScale.z;

    const legFL = buildLeg('FL', -legX, legZFront, true);
    const legFR = buildLeg('FR', legX, legZFront, true);
    const legBL = buildLeg('BL', -legX, legZBack, false);
    const legBR = buildLeg('BR', legX, legZBack, false);

    // 3D Accessories
    const collarAnchor = track(new BABYLON.TransformNode(`collarAnchor_${uid}`, scene));
    collarAnchor.parent = neckPivot;
    collarAnchor.position = new BABYLON.Vector3(0, 0.04, 0.04);

    const collarTorus = tagMesh(track(BABYLON.MeshBuilder.CreateTorus(`collar_${uid}`, {
      diameter: 0.5 * spec.headScale.x,
      thickness: 0.075,
      tessellation: 24
    }, scene)), 'body');
    collarTorus.parent = collarAnchor;
    collarTorus.rotation.x = 0.28;
    collarTorus.material = tartanMat;

    const collarTag = track(BABYLON.MeshBuilder.CreateCylinder(`collarTag_${uid}`, {
      height: 0.02,
      diameter: 0.1,
      tessellation: 14
    }, scene));
    collarTag.parent = collarAnchor;
    collarTag.position = new BABYLON.Vector3(0, -0.06, 0.25 * spec.headScale.x);
    collarTag.rotation.x = Math.PI / 2;
    collarTag.material = goldMat;

    // Bowtie
    const bowtieGroup = track(new BABYLON.TransformNode(`bowtie_${uid}`, scene));
    bowtieGroup.parent = collarAnchor;
    bowtieGroup.position = new BABYLON.Vector3(0, -0.02, 0.24 * spec.headScale.x);
    [-1, 1].forEach((side) => {
      const wing = track(BABYLON.MeshBuilder.CreateCylinder(`bowWing_${side}_${uid}`, {
        height: 0.14,
        diameterTop: 0.11,
        diameterBottom: 0.03,
        tessellation: 4
      }, scene));
      wing.parent = bowtieGroup;
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.x = side * 0.075;
      wing.material = tartanMat;
    });
    const bowKnot = track(BABYLON.MeshBuilder.CreateSphere(`bowKnot_${uid}`, {
      diameter: 0.075,
      segments: 10
    }, scene));
    bowKnot.parent = bowtieGroup;
    bowKnot.material = goldMat;

    // Royal Crown
    const crownGroup = track(new BABYLON.TransformNode(`crown_${uid}`, scene));
    crownGroup.parent = headPivot;
    crownGroup.position = new BABYLON.Vector3(0, 0.3 * spec.headScale.y, 0);
    const crownBand = track(BABYLON.MeshBuilder.CreateCylinder(`crownBand_${uid}`, {
      height: 0.12,
      diameterTop: 0.28,
      diameterBottom: 0.24,
      tessellation: 16
    }, scene));
    crownBand.parent = crownGroup;
    crownBand.material = goldMat;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spike = track(BABYLON.MeshBuilder.CreateCylinder(`crownSpike_${i}_${uid}`, {
        height: 0.11,
        diameterTop: 0.01,
        diameterBottom: 0.07,
        tessellation: 8
      }, scene));
      spike.parent = crownGroup;
      spike.position = new BABYLON.Vector3(Math.cos(angle) * 0.11, 0.1, Math.sin(angle) * 0.11);
      spike.material = goldMat;
    }

    // Cool Shades
    const shadesGroup = track(new BABYLON.TransformNode(`shades_${uid}`, scene));
    shadesGroup.parent = headPivot;
    shadesGroup.position = new BABYLON.Vector3(0, 0.08 * spec.headScale.y, 0.31 * spec.headScale.z);
    [-1, 1].forEach((side) => {
      const lens = track(BABYLON.MeshBuilder.CreateBox(`lens_${side}_${uid}`, {
        width: 0.17,
        height: 0.1,
        depth: 0.03
      }, scene));
      lens.parent = shadesGroup;
      lens.position.x = side * 0.14 * spec.headScale.x;
      lens.material = shadesMat;
    });
    const bridge = track(BABYLON.MeshBuilder.CreateBox(`shadesBridge_${uid}`, {
      width: 0.16,
      height: 0.025,
      depth: 0.03
    }, scene));
    bridge.parent = shadesGroup;
    bridge.position.y = 0.02;
    bridge.material = goldMat;

    function setAccessory(key) {
      collarTorus.isVisible = key === 'collar';
      collarTag.isVisible = key === 'collar';
      bowtieGroup.getChildMeshes().forEach((m) => { m.isVisible = key === 'bowtie'; });
      crownGroup.getChildMeshes().forEach((m) => { m.isVisible = key === 'crown'; });
      shadesGroup.getChildMeshes().forEach((m) => { m.isVisible = key === 'shades'; });
    }
    setAccessory(accessoryKey);

    // Animation state
    let animTime = 0;
    let blinkTimer = 2.4;

    function lerp(a, b, t) {
      return a + (b - a) * Math.min(1, t);
    }

    function updateAnimation(dt, action = 'idle', actionElapsed = 0, happiness = 80) {
      animTime += dt;
      const blend = Math.min(1, dt * 10);

      // Blinking
      blinkTimer -= dt;
      const isBlinking = blinkTimer < 0.14 || action === 'sleep';
      eyelids.forEach((lid) => {
        lid.isVisible = isBlinking;
        lid.scaling.y = isBlinking ? 1.0 : 0.05;
        lid.position.y = isBlinking ? 0 : 0.05;
      });
      if (blinkTimer <= 0) {
        blinkTimer = 2.2 + Math.random() * 2.8;
      }

      // Default target pose
      let bodyY = hipHeight + Math.sin(animTime * 2.6) * 0.014;
      let bodyRx = 0;
      let bodyRy = 0;
      let bodyRz = 0;
      let headRx = Math.sin(animTime * 1.4) * 0.04;
      let headRy = Math.sin(animTime * 0.7) * 0.08;
      let headRz = 0;
      let jawRx = 0.06 + Math.sin(animTime * 6) * 0.03;
      let flRx = 0, frRx = 0, blRx = 0, brRx = 0;
      let flRz = 0, frRz = 0;
      let wagSpeed = 5 + (happiness / 100) * 8;
      let wagAmp = 0.25 + (happiness / 100) * 0.35;

      if (action === 'walk' || action === 'run') {
        const speed = action === 'run' ? 14 : 8.5;
        const stride = action === 'run' ? 0.65 : 0.42;
        const s = Math.sin(animTime * speed);
        flRx = s * stride;
        brRx = s * stride;
        frRx = -s * stride;
        blRx = -s * stride;
        bodyY = hipHeight + Math.abs(Math.sin(animTime * speed)) * (action === 'run' ? 0.09 : 0.035);
        bodyRx = action === 'run' ? Math.cos(animTime * speed) * 0.08 : 0.02;
        headRx = -0.08;
        jawRx = 0.22;
        wagSpeed = 12;
      } else if (action === 'sit') {
        bodyY = hipHeight - 0.16;
        bodyRx = -0.45;
        blRx = -0.95;
        brRx = -0.95;
        flRx = 0.32;
        frRx = 0.32;
        headRx = 0.32;
        jawRx = 0.14;
      } else if (action === 'lieDown') {
        bodyY = legLen * 0.45 + 0.12;
        flRx = -1.25;
        frRx = -1.25;
        blRx = 1.15;
        brRx = 1.15;
        headRx = 0.12;
      } else if (action === 'paw') {
        bodyY = hipHeight - 0.14;
        bodyRx = -0.42;
        blRx = -0.95;
        brRx = -0.95;
        flRx = 0.32;
        frRx = -1.25 + Math.sin(animTime * 8) * 0.15;
        headRx = 0.26;
        headRz = -0.14;
        wagSpeed = 14;
      } else if (action === 'spin') {
        bodyRy = actionElapsed * Math.PI * 3.2;
        const s = Math.sin(animTime * 14);
        flRx = s * 0.4;
        frRx = -s * 0.4;
        blRx = -s * 0.4;
        brRx = s * 0.4;
        bodyY = hipHeight + Math.abs(s) * 0.06;
        wagSpeed = 16;
      } else if (action === 'rollOver') {
        bodyY = legLen * 0.55;
        bodyRz = Math.min(Math.PI * 2, actionElapsed * Math.PI * 2.2);
        flRx = -0.7;
        frRx = -0.7;
        blRx = 0.7;
        brRx = 0.7;
      } else if (action === 'jump') {
        const arc = Math.sin(Math.min(1, actionElapsed / 0.85) * Math.PI);
        bodyY = hipHeight + arc * 0.75;
        bodyRx = -arc * 0.35;
        flRx = -arc * 0.7;
        frRx = -arc * 0.7;
        blRx = arc * 0.5;
        brRx = arc * 0.5;
        wagSpeed = 16;
      } else if (action === 'eat' || action === 'drink') {
        bodyRx = 0.32;
        bodyY = hipHeight - 0.08;
        headRx = 0.62 + Math.sin(animTime * 12) * 0.16;
        jawRx = 0.18 + Math.abs(Math.sin(animTime * 12)) * 0.28;
        wagSpeed = 12;
      } else if (action === 'sleep') {
        bodyY = legLen * 0.4 + 0.1 + Math.sin(animTime * 1.4) * 0.015;
        flRx = -1.35;
        frRx = -1.35;
        blRx = 1.2;
        brRx = 1.2;
        headRx = 0.36;
        headRy = 0.22;
        jawRx = 0.02;
        wagAmp = 0.03;
      } else if (action === 'petHappy') {
        bodyY = hipHeight + Math.sin(animTime * 8) * 0.03;
        headRx = -0.15;
        headRz = Math.sin(animTime * 7) * 0.18;
        jawRx = 0.32;
        wagSpeed = 18;
        wagAmp = 0.65;
      } else if (action === 'bathShake') {
        bodyRz = Math.sin(animTime * 34) * 0.38;
        headRz = Math.sin(animTime * 36 + 0.5) * 0.45;
        earPivots.forEach((ep, idx) => {
          ep.rotation.z = (idx === 0 ? -1 : 1) * (0.25 + Math.sin(animTime * 36) * 0.4);
        });
      }

      if (action !== 'bathShake') {
        earPivots.forEach((ep) => {
          ep.rotation.z = lerp(ep.rotation.z, 0, blend);
        });
      }

      bodyPivot.position.y = lerp(bodyPivot.position.y, bodyY, blend);
      bodyPivot.rotation.x = lerp(bodyPivot.rotation.x, bodyRx, blend);
      bodyPivot.rotation.y = action === 'spin' ? bodyRy : lerp(bodyPivot.rotation.y, bodyRy, blend);
      bodyPivot.rotation.z = action === 'rollOver' ? bodyRz : lerp(bodyPivot.rotation.z, bodyRz, blend);

      headPivot.rotation.x = lerp(headPivot.rotation.x, headRx, blend);
      headPivot.rotation.y = lerp(headPivot.rotation.y, headRy, blend);
      headPivot.rotation.z = lerp(headPivot.rotation.z, headRz, blend);
      jawPivot.rotation.x = lerp(jawPivot.rotation.x, jawRx, blend);

      legFL.rotation.x = lerp(legFL.rotation.x, flRx, blend);
      legFR.rotation.x = lerp(legFR.rotation.x, frRx, blend);
      legBL.rotation.x = lerp(legBL.rotation.x, blRx, blend);
      legBR.rotation.x = lerp(legBR.rotation.x, brRx, blend);
      legFL.rotation.z = lerp(legFL.rotation.z, flRz, blend);
      legFR.rotation.z = lerp(legFR.rotation.z, frRz, blend);

      tailPivot.rotation.y = Math.sin(animTime * wagSpeed) * wagAmp;
      tailPivot.rotation.x = 0.15 + Math.sin(animTime * wagSpeed * 0.5) * 0.08;
    }

    return {
      root,
      bodyPivot,
      headPivot,
      mouthAnchor,
      breedKey,
      label: spec.label,
      meshes: dogMeshes,
      setAccessory,
      updateAnimation,
      dispose() {
        disposables.forEach((item) => {
          if (item && typeof item.dispose === 'function') {
            item.dispose();
          }
        });
      }
    };
  }

  window.DogModels = {
    BREED_SPECS,
    createDog
  };
})();
