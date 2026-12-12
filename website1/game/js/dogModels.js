/**
 * Custom Procedural 3D Articulated Dog Models for Babylon.js
 * Features 3 distinct breeds (Scottish Bulldog, Scotbox, Scotbeagle),
 * 4 coat color variants, 2-segment articulated legs with sculpted toe-bean paws,
 * expressive brow ridges, panting tongue, 2-segment wagging tail, and 3D accessories.
 */
(function () {
  const COAT_VARIANTS = {
    default: { label: 'Classic Heritage', swatch: '#b87644', baseHex: null, stripeHex: null, chestHex: null },
    cream: { label: 'Highland Cream', swatch: '#ead7b7', baseHex: '#e7d2af', stripeHex: '#b8976b', chestHex: '#fffaf0' },
    midnight: { label: 'Midnight Brindle', swatch: '#353136', baseHex: '#3c373d', stripeHex: '#1d1a1f', chestHex: '#e9e4dc' },
    ginger: { label: 'Red Heather', swatch: '#c95c2d', baseHex: '#ca5e2e', stripeHex: '#7d3013', chestHex: '#fdf5e9' }
  };

  const BREED_SPECS = {
    bulldog: {
      label: 'Scottish Bulldog',
      bodyScale: { x: 1.15, y: 0.96, z: 1.05 },
      legScale: { r: 0.142, len: 0.54 },
      headScale: { x: 1.12, y: 1.04, z: 1.02 },
      muzzleScale: { x: 0.95, y: 0.68, z: 0.56 },
      earType: 'rose',
      tailLen: 0.28,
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
      legScale: { r: 0.114, len: 0.74 },
      headScale: { x: 0.94, y: 0.98, z: 1.04 },
      muzzleScale: { x: 0.78, y: 0.66, z: 0.68 },
      earType: 'folded',
      tailLen: 0.58,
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
      legScale: { r: 0.104, len: 0.6 },
      headScale: { x: 0.88, y: 0.92, z: 1.05 },
      muzzleScale: { x: 0.66, y: 0.58, z: 0.88 },
      earType: 'floppy',
      tailLen: 0.64,
      coatType: 'tricolor',
      baseHex: '#c47b3b',
      stripeHex: '#231d19',
      chestHex: '#fbf7ef',
      maskHex: '#b86d31',
      eyeHex: '#472814'
    }
  };

  function resolveCoatColors(spec, coatKey) {
    const variant = COAT_VARIANTS[coatKey] || COAT_VARIANTS.default;
    return {
      baseHex: variant.baseHex || spec.baseHex,
      stripeHex: variant.stripeHex || spec.stripeHex,
      chestHex: variant.chestHex || spec.chestHex,
      maskHex: coatKey === 'cream' ? '#634c38' : coatKey === 'midnight' ? '#171518' : spec.maskHex
    };
  }

  function makeFurTexture(scene, spec, colors, name) {
    const tex = new BABYLON.DynamicTexture(name, { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();

    ctx.fillStyle = colors.baseHex;
    ctx.fillRect(0, 0, 256, 256);

    if (spec.coatType === 'brindle') {
      ctx.strokeStyle = colors.stripeHex;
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
      ctx.fillStyle = colors.stripeHex;
      ctx.beginPath();
      ctx.ellipse(128, 128, 92, 74, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = colors.chestHex;
      ctx.fillRect(0, 200, 256, 56);
      ctx.fillRect(0, 0, 256, 36);
    }

    for (let i = 0; i < 1800; i++) {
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

  function createDog(scene, breedKey = 'bulldog', accessoryKey = 'collar', shadowGenerator = null, coatKey = 'default') {
    const spec = BREED_SPECS[breedKey] || BREED_SPECS.bulldog;
    const colors = resolveCoatColors(spec, coatKey);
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
    const furTex = track(makeFurTexture(scene, spec, colors, `furTex_${uid}`));
    const furMat = track(new BABYLON.StandardMaterial(`furMat_${uid}`, scene));
    furMat.diffuseTexture = furTex;
    furMat.specularColor = new BABYLON.Color3(0.08, 0.07, 0.06);

    const chestMat = track(makeMat(scene, `chestMat_${uid}`, colors.chestHex, 0.08));
    const maskMat = track(makeMat(scene, `maskMat_${uid}`, colors.maskHex, 0.1));
    const noseMat = track(makeMat(scene, `noseMat_${uid}`, '#1b1614', 0.6));
    const nostrilMat = track(makeMat(scene, `nostrilMat_${uid}`, '#080606', 0.2));
    const eyeMat = track(makeMat(scene, `eyeMat_${uid}`, spec.eyeHex, 0.8));
    const pupilMat = track(makeMat(scene, `pupilMat_${uid}`, '#0d0b0a', 0.9));
    const whiteMat = track(makeMat(scene, `whiteMat_${uid}`, '#ffffff', 0.6));
    const tongueMat = track(makeMat(scene, `tongueMat_${uid}`, '#e87686', 0.28));
    const padMat = track(makeMat(scene, `padMat_${uid}`, '#3b2c26', 0.1));
    const tartanTex = track(makeTartanTexture(scene, `tartanTex_${uid}`));
    const tartanMat = track(new BABYLON.StandardMaterial(`tartanMat_${uid}`, scene));
    tartanMat.diffuseTexture = tartanTex;
    const goldMat = track(makeMat(scene, `goldMat_${uid}`, '#e3b23c', 0.75));
    const shadesMat = track(makeMat(scene, `shadesMat_${uid}`, '#191a1f', 0.85));

    const legLen = spec.legScale.len;
    const hipHeight = legLen + 0.24;

    const root = track(new BABYLON.TransformNode(`dogRoot_${uid}`, scene));
    const bodyPivot = track(new BABYLON.TransformNode(`bodyPivot_${uid}`, scene));
    bodyPivot.parent = root;
    bodyPivot.position.y = hipHeight;

    // Torso & Haunches
    const torso = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`torso_${uid}`, {
      diameterX: 0.78 * spec.bodyScale.x,
      diameterY: 0.68 * spec.bodyScale.y,
      diameterZ: 1.24 * spec.bodyScale.z,
      segments: 20
    }, scene)), 'body'));
    torso.parent = bodyPivot;
    torso.material = furMat;

    const chest = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`chest_${uid}`, {
      diameterX: 0.67 * spec.bodyScale.x,
      diameterY: 0.63 * spec.bodyScale.y,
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
      segments: 20
    }, scene)), 'head'));
    cranium.parent = headPivot;
    cranium.material = furMat;

    const blaze = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`blaze_${uid}`, {
      diameterX: 0.16,
      diameterY: 0.34,
      diameterZ: 0.24,
      segments: 12
    }, scene)), 'head');
    blaze.parent = headPivot;
    blaze.position = new BABYLON.Vector3(0, 0.12, 0.24 * spec.headScale.z);
    blaze.material = chestMat;

    const muzzle = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`muzzle_${uid}`, {
      diameterX: 0.44 * spec.muzzleScale.x,
      diameterY: 0.32 * spec.muzzleScale.y,
      diameterZ: 0.42 * spec.muzzleScale.z,
      segments: 14
    }, scene)), 'head'));
    muzzle.parent = headPivot;
    muzzle.position = new BABYLON.Vector3(0, -0.07, 0.28 * spec.headScale.z);
    muzzle.material = spec.coatType === 'tricolor' ? chestMat : maskMat;

    [-1, 1].forEach((side) => {
      const cheek = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`cheek_${side}_${uid}`, {
        diameter: breedKey === 'bulldog' ? 0.26 : 0.2,
        segments: 12
      }, scene)), 'head');
      cheek.parent = headPivot;
      cheek.position = new BABYLON.Vector3(side * 0.16 * spec.headScale.x, -0.1, 0.22 * spec.headScale.z);
      cheek.material = breedKey === 'scotbeagle' ? chestMat : furMat;
    });

    // Nose & Nostrils
    const nosePosZ = 0.44 * spec.headScale.z + 0.08 * spec.muzzleScale.z;
    const nose = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`nose_${uid}`, {
      diameterX: 0.155,
      diameterY: 0.115,
      diameterZ: 0.125,
      segments: 12
    }, scene)), 'head');
    nose.parent = headPivot;
    nose.position = new BABYLON.Vector3(0, -0.02, nosePosZ);
    nose.material = noseMat;

    [-1, 1].forEach((side) => {
      const nostril = track(BABYLON.MeshBuilder.CreateSphere(`nostril_${side}_${uid}`, {
        diameter: 0.032,
        segments: 8
      }, scene));
      nostril.parent = headPivot;
      nostril.position = new BABYLON.Vector3(side * 0.035, -0.025, nosePosZ + 0.055);
      nostril.material = nostrilMat;
    });

    // Lower Jaw & Animated Tongue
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

    const tonguePivot = track(new BABYLON.TransformNode(`tonguePivot_${uid}`, scene));
    tonguePivot.parent = jawPivot;
    tonguePivot.position = new BABYLON.Vector3(0, 0.02, 0.16);

    const tongue = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`tongue_${uid}`, {
      diameterX: 0.12,
      diameterY: 0.04,
      diameterZ: 0.19,
      segments: 10
    }, scene)), 'head');
    tongue.parent = tonguePivot;
    tongue.position = new BABYLON.Vector3(0, -0.01, 0.06);
    tongue.rotation.x = 0.28;
    tongue.material = tongueMat;
    tongue.scaling.y = 0.7;

    // Mouth Anchor (holds fetched toys)
    const mouthAnchor = track(new BABYLON.TransformNode(`mouthAnchor_${uid}`, scene));
    mouthAnchor.parent = headPivot;
    mouthAnchor.position = new BABYLON.Vector3(0, -0.1, 0.44 * spec.headScale.z);

    // Eyes, Eyelids & Expressive Brow Ridges
    const eyelids = [];
    const browPivots = [];
    [-1, 1].forEach((side) => {
      const eyeGroup = track(new BABYLON.TransformNode(`eyeGroup_${side}_${uid}`, scene));
      eyeGroup.parent = headPivot;
      eyeGroup.position = new BABYLON.Vector3(side * 0.15 * spec.headScale.x, 0.08 * spec.headScale.y, 0.26 * spec.headScale.z);

      const sclera = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`sclera_${side}_${uid}`, { diameter: 0.118, segments: 12 }, scene)), 'head');
      sclera.parent = eyeGroup;
      sclera.material = whiteMat;

      const iris = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`iris_${side}_${uid}`, { diameter: 0.092, segments: 12 }, scene)), 'head');
      iris.parent = eyeGroup;
      iris.position = new BABYLON.Vector3(0, 0, 0.028);
      iris.material = eyeMat;

      const pupil = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`pupil_${side}_${uid}`, { diameter: 0.056, segments: 10 }, scene)), 'head');
      pupil.parent = eyeGroup;
      pupil.position = new BABYLON.Vector3(0, 0, 0.05);
      pupil.material = pupilMat;

      const glint = track(BABYLON.MeshBuilder.CreateSphere(`glint_${side}_${uid}`, { diameter: 0.024, segments: 8 }, scene));
      glint.parent = eyeGroup;
      glint.position = new BABYLON.Vector3(side * 0.015, 0.02, 0.068);
      glint.material = whiteMat;

      const lid = track(new BABYLON.MeshBuilder.CreateSphere(`eyelid_${side}_${uid}`, { diameter: 0.128, segments: 10 }, scene));
      lid.parent = eyeGroup;
      lid.scaling.y = 0.05;
      lid.position.y = 0.05;
      lid.material = furMat;
      lid.isVisible = false;
      eyelids.push(lid);

      const browPivot = track(new BABYLON.TransformNode(`browPivot_${side}_${uid}`, scene));
      browPivot.parent = headPivot;
      browPivot.position = new BABYLON.Vector3(side * 0.15 * spec.headScale.x, 0.165 * spec.headScale.y, 0.265 * spec.headScale.z);
      const brow = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`brow_${side}_${uid}`, {
        diameterX: 0.13,
        diameterY: 0.05,
        diameterZ: 0.07,
        segments: 10
      }, scene)), 'head');
      brow.parent = browPivot;
      brow.material = spec.coatType === 'tricolor' ? chestMat : maskMat;
      browPivots.push(browPivot);
    });

    // Ears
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
      earMesh.material = maskMat;
      earPivots.push(earPivot);
    });

    // 2-Segment Articulated Tail
    const tailPivot = track(new BABYLON.TransformNode(`tailPivot_${uid}`, scene));
    tailPivot.parent = bodyPivot;
    tailPivot.position = new BABYLON.Vector3(0, 0.12, -0.54 * spec.bodyScale.z);

    const seg1Len = spec.tailLen * 0.55;
    const seg2Len = spec.tailLen * 0.5;
    const tailBase = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`tailBase_${uid}`, {
      height: seg1Len,
      diameterTop: 0.085,
      diameterBottom: 0.12,
      tessellation: 10
    }, scene)), 'body'));
    tailBase.parent = tailPivot;
    tailBase.position = new BABYLON.Vector3(0, seg1Len * 0.45, -0.04);
    tailBase.rotation.x = -0.58;
    tailBase.material = furMat;

    const tailTipPivot = track(new BABYLON.TransformNode(`tailTipPivot_${uid}`, scene));
    tailTipPivot.parent = tailPivot;
    tailTipPivot.position = new BABYLON.Vector3(0, seg1Len * 0.8, -seg1Len * 0.48);

    const tailTip = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`tailTip_${uid}`, {
      height: seg2Len,
      diameterTop: 0.05,
      diameterBottom: 0.085,
      tessellation: 10
    }, scene)), 'body'));
    tailTip.parent = tailTipPivot;
    tailTip.position = new BABYLON.Vector3(0, seg2Len * 0.45, -0.02);
    tailTip.rotation.x = -0.35;
    tailTip.material = spec.coatType === 'tricolor' ? chestMat : furMat;

    // 2-Segment Articulated Legs + Toe-Bean Paws
    const upperLen = legLen * 0.52;
    const lowerLen = legLen * 0.48;

    function buildLeg(name, x, z, isFront) {
      const upperPivot = track(new BABYLON.TransformNode(`legUpperPivot_${name}_${uid}`, scene));
      upperPivot.parent = bodyPivot;
      upperPivot.position = new BABYLON.Vector3(x, -0.16, z);

      const upper = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`legUpper_${name}_${uid}`, {
        height: upperLen,
        diameterTop: spec.legScale.r * 2.15,
        diameterBottom: spec.legScale.r * 1.75,
        tessellation: 12
      }, scene)), 'body'));
      upper.parent = upperPivot;
      upper.position.y = -upperLen * 0.48;
      upper.material = isFront && spec.coatType === 'tricolor' ? chestMat : furMat;

      const lowerPivot = track(new BABYLON.TransformNode(`legLowerPivot_${name}_${uid}`, scene));
      lowerPivot.parent = upperPivot;
      lowerPivot.position = new BABYLON.Vector3(0, -upperLen, 0);

      const knee = tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`knee_${name}_${uid}`, {
        diameter: spec.legScale.r * 1.75,
        segments: 10
      }, scene)), 'body');
      knee.parent = lowerPivot;
      knee.material = isFront && spec.coatType === 'tricolor' ? chestMat : furMat;

      const lower = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateCylinder(`legLower_${name}_${uid}`, {
        height: lowerLen,
        diameterTop: spec.legScale.r * 1.7,
        diameterBottom: spec.legScale.r * 1.45,
        tessellation: 12
      }, scene)), 'body'));
      lower.parent = lowerPivot;
      lower.position.y = -lowerLen * 0.48;
      lower.material = chestMat;

      const paw = registerShadow(tagMesh(track(BABYLON.MeshBuilder.CreateSphere(`paw_${name}_${uid}`, {
        diameterX: spec.legScale.r * 2.2,
        diameterY: spec.legScale.r * 1.25,
        diameterZ: spec.legScale.r * 2.5,
        segments: 12
      }, scene)), 'body'));
      paw.parent = lowerPivot;
      paw.position = new BABYLON.Vector3(0, -lowerLen + 0.03, 0.05);
      paw.material = chestMat;

      // 3 sculpted toe beans on front edge of paw
      [-1, 0, 1].forEach((toeIdx) => {
        const toe = track(BABYLON.MeshBuilder.CreateSphere(`toe_${name}_${toeIdx}_${uid}`, {
          diameter: spec.legScale.r * 0.68,
          segments: 8
        }, scene));
        toe.parent = lowerPivot;
        toe.position = new BABYLON.Vector3(toeIdx * spec.legScale.r * 0.55, -lowerLen + 0.015, 0.14);
        toe.material = padMat;
      });

      return { upper: upperPivot, lower: lowerPivot };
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
    const bowKnot = track(BABYLON.MeshBuilder.CreateSphere(`bowKnot_${uid}`, { diameter: 0.075, segments: 10 }, scene));
    bowKnot.parent = bowtieGroup;
    bowKnot.material = goldMat;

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
      const blend = Math.min(1, dt * 11);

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

      let bodyY = hipHeight + Math.sin(animTime * 2.6) * 0.014;
      let bodyRx = 0;
      let bodyRy = 0;
      let bodyRz = 0;
      let headRx = Math.sin(animTime * 1.4) * 0.04;
      let headRy = Math.sin(animTime * 0.7) * 0.08;
      let headRz = 0;
      let jawRx = 0.06 + Math.sin(animTime * 6) * 0.03;
      let tongueBob = 0;
      let browLift = 0;

      // Upper & lower leg angles
      let flU = 0, frU = 0, blU = 0, brU = 0;
      let flL = 0, frL = 0, blL = 0, brL = 0;
      let wagSpeed = 5 + (happiness / 100) * 8;
      let wagAmp = 0.25 + (happiness / 100) * 0.35;

      if (action === 'walk' || action === 'run') {
        const speed = action === 'run' ? 14.5 : 8.5;
        const stride = action === 'run' ? 0.68 : 0.44;
        const s1 = Math.sin(animTime * speed);
        const s2 = Math.sin(animTime * speed + Math.PI);
        flU = s1 * stride;
        brU = s1 * stride;
        frU = s2 * stride;
        blU = s2 * stride;
        // Knee/hock bend on swing phase
        flL = Math.max(0, -s1) * 0.55;
        brL = Math.max(0, s1) * 0.55;
        frL = Math.max(0, -s2) * 0.55;
        blL = Math.max(0, s2) * 0.55;
        bodyY = hipHeight + Math.abs(Math.sin(animTime * speed)) * (action === 'run' ? 0.1 : 0.035);
        bodyRx = action === 'run' ? Math.cos(animTime * speed) * 0.09 : 0.02;
        headRx = -0.08;
        jawRx = action === 'run' ? 0.3 : 0.16;
        tongueBob = action === 'run' ? 0.16 : 0.05;
        browLift = 0.018;
        wagSpeed = 13;
      } else if (action === 'sit') {
        bodyY = hipHeight - 0.17;
        bodyRx = -0.46;
        blU = -1.25; blL = 1.65;
        brU = -1.25; brL = 1.65;
        flU = 0.34; flL = -0.05;
        frU = 0.34; frL = -0.05;
        headRx = 0.32;
        jawRx = 0.14;
        browLift = 0.022;
      } else if (action === 'lieDown') {
        bodyY = legLen * 0.42 + 0.12;
        flU = -1.35; flL = 0.25;
        frU = -1.35; frL = 0.25;
        blU = 1.15; blL = 0.45;
        brU = 1.15; brL = 0.45;
        headRx = 0.12;
      } else if (action === 'paw') {
        bodyY = hipHeight - 0.15;
        bodyRx = -0.44;
        blU = -1.25; blL = 1.65;
        brU = -1.25; brL = 1.65;
        flU = 0.32; flL = -0.05;
        frU = -1.15 + Math.sin(animTime * 8) * 0.16;
        frL = -0.45;
        headRx = 0.26;
        headRz = -0.14;
        browLift = 0.028;
        wagSpeed = 14;
      } else if (action === 'spin') {
        bodyRy = actionElapsed * Math.PI * 3.2;
        const s = Math.sin(animTime * 14);
        flU = s * 0.4; frU = -s * 0.4;
        blU = -s * 0.4; brU = s * 0.4;
        bodyY = hipHeight + Math.abs(s) * 0.06;
        wagSpeed = 16;
      } else if (action === 'rollOver') {
        bodyY = legLen * 0.55;
        bodyRz = Math.min(Math.PI * 2, actionElapsed * Math.PI * 2.2);
        flU = -0.8; frU = -0.8; flL = 0.7; frL = 0.7;
        blU = 0.8; brU = 0.8; blL = 0.7; brL = 0.7;
      } else if (action === 'jump') {
        const arc = Math.sin(Math.min(1, actionElapsed / 0.85) * Math.PI);
        bodyY = hipHeight + arc * 0.82;
        bodyRx = -arc * 0.35;
        flU = -arc * 0.85; flL = arc * 0.65;
        frU = -arc * 0.85; frL = arc * 0.65;
        blU = arc * 0.65; blL = arc * 0.45;
        brU = arc * 0.65; brL = arc * 0.45;
        browLift = 0.03;
        wagSpeed = 16;
      } else if (action === 'eat' || action === 'drink') {
        bodyRx = 0.32;
        bodyY = hipHeight - 0.08;
        headRx = 0.62 + Math.sin(animTime * 12) * 0.16;
        jawRx = 0.18 + Math.abs(Math.sin(animTime * 12)) * 0.28;
        wagSpeed = 12;
      } else if (action === 'sleep') {
        bodyY = legLen * 0.38 + 0.1 + Math.sin(animTime * 1.4) * 0.015;
        flU = -1.4; flL = 0.3;
        frU = -1.4; frL = 0.3;
        blU = 1.2; blL = 0.5;
        brU = 1.2; brL = 0.5;
        headRx = 0.36;
        headRy = 0.22;
        jawRx = 0.02;
        browLift = -0.015;
        wagAmp = 0.03;
      } else if (action === 'petHappy') {
        bodyY = hipHeight + Math.sin(animTime * 8) * 0.03;
        headRx = -0.15;
        headRz = Math.sin(animTime * 7) * 0.18;
        jawRx = 0.34;
        tongueBob = 0.2;
        browLift = 0.03;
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
      tonguePivot.rotation.x = Math.sin(animTime * 11) * tongueBob;

      browPivots.forEach((bp, idx) => {
        const targetY = 0.165 * spec.headScale.y + browLift;
        bp.position.y = lerp(bp.position.y, targetY, blend);
        bp.rotation.z = lerp(bp.rotation.z, (idx === 0 ? 1 : -1) * browLift * 3.5, blend);
      });

      legFL.upper.rotation.x = lerp(legFL.upper.rotation.x, flU, blend);
      legFR.upper.rotation.x = lerp(legFR.upper.rotation.x, frU, blend);
      legBL.upper.rotation.x = lerp(legBL.upper.rotation.x, blU, blend);
      legBR.upper.rotation.x = lerp(legBR.upper.rotation.x, brU, blend);

      legFL.lower.rotation.x = lerp(legFL.lower.rotation.x, flL, blend);
      legFR.lower.rotation.x = lerp(legFR.lower.rotation.x, frL, blend);
      legBL.lower.rotation.x = lerp(legBL.lower.rotation.x, blL, blend);
      legBR.lower.rotation.x = lerp(legBR.lower.rotation.x, brL, blend);

      const wagAngle = Math.sin(animTime * wagSpeed) * wagAmp;
      tailPivot.rotation.y = wagAngle;
      tailPivot.rotation.x = 0.15 + Math.sin(animTime * wagSpeed * 0.5) * 0.08;
      tailTipPivot.rotation.y = Math.sin(animTime * wagSpeed - 0.85) * (wagAmp * 0.9);
    }

    return {
      root,
      bodyPivot,
      headPivot,
      mouthAnchor,
      breedKey,
      coatKey,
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
    COAT_VARIANTS,
    createDog
  };
})();
