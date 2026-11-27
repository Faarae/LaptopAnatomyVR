import * as THREE from 'three';

/**
 * TechnicianLabEnvironment (Bright Minimalist Studio Room)
 * Builds a spacious, bright, minimalist studio environment:
 * - Room: Vast, airy, minimalist studio with clean white/soft-light-grey backdrop (#f8fafc)
 * - Lighting: Bright, uniform studio illumination (bright ambient + directional key & soft fill lights)
 * - Clean Workbench: Centered minimalist desk with clean tabletop (white/light Scandinavian birch)
 *   and contact shadows so components physically rest on the desk without any clutter.
 */
export function buildTechnicianLabEnvironment(scene, options = {}) {
  const envGroup = new THREE.Group();
  envGroup.name = 'brightMinimalistStudioEnvironment';

  const accentColor = options.accentColor || 0x10b981;

  // ── 1. SCENE ATMOSPHERE: BRIGHT, AIRY & CLEAN ──
  // Clean studio off-white/very light slate (#f8fafc) matching the app UI
  scene.background = new THREE.Color(0xf8fafc);
  // Extremely gentle studio fog far in the distance to give infinite spacious depth
  scene.fog = new THREE.Fog(0xf8fafc, 36.0, 95.0);

  // ── 2. BRIGHT & UNIFORM STUDIO LIGHTING ──
  // A. High-intensity ambient light: ensures all traces, connectors, heatsinks are bright and legible
  const studioAmbient = new THREE.AmbientLight(0xffffff, 2.5);
  envGroup.add(studioAmbient);

  // B. Main directional key light (above-front-right, casts soft contact shadows)
  const taskLight = new THREE.DirectionalLight(0xffffff, 2.2);
  taskLight.position.set(8.0, 16.0, 10.0);
  taskLight.target.position.set(0, 0.1, 0);
  taskLight.castShadow = true;
  taskLight.shadow.mapSize.width = 2048;
  taskLight.shadow.mapSize.height = 2048;
  taskLight.shadow.camera.near = 1.0;
  taskLight.shadow.camera.far = 32.0;
  taskLight.shadow.camera.left = -12.0;
  taskLight.shadow.camera.right = 12.0;
  taskLight.shadow.camera.top = 10.0;
  taskLight.shadow.camera.bottom = -10.0;
  taskLight.shadow.bias = -0.0003;
  taskLight.shadow.normalBias = 0.02;
  envGroup.add(taskLight);
  envGroup.add(taskLight.target);

  // C. Soft back fill light (removes harsh dark crevices from rear side)
  const backFill = new THREE.DirectionalLight(0xf1f5f9, 1.4);
  backFill.position.set(-8.0, 12.0, -8.0);
  envGroup.add(backFill);

  // D. Front fill light (keeps front battery pack and audio/USB headers crisp)
  const frontFill = new THREE.DirectionalLight(0xffffff, 1.0);
  frontFill.position.set(0.0, 7.0, 12.0);
  envGroup.add(frontFill);

  // E. Subtle category accent rim light
  const subtleAccent = new THREE.PointLight(accentColor, 0.8, 25.0);
  subtleAccent.position.set(-8.0, 5.0, 4.0);
  envGroup.add(subtleAccent);

  // ── 3. VAST MINIMALIST ARCHITECTURAL STUDIO ROOM ──
  const roomGroup = createMinimalistStudioRoom();
  envGroup.add(roomGroup);

  // ── 4. CLEAN MINIMALIST WORKBENCH ──
  const workbenchGroup = createCleanMinimalistWorkbench();
  envGroup.add(workbenchGroup);

  // ── 5. CONTACT SHADOWS (Komponen Menempel Fisik di Atas Meja) ──
  const contactShadowMesh = createContactShadow();
  envGroup.add(contactShadowMesh);

  scene.add(envGroup);

  return {
    envGroup,
    taskLight,
    dispose: () => {
      scene.remove(envGroup);
      envGroup.traverse((child) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m?.dispose());
          } else {
            child.material?.dispose();
          }
        }
      });
    }
  };
}

/**
 * Vast, Bright Minimalist Studio Room
 * Clean architectural floor with subtle studio grid lines and distant smooth backdrop.
 */
function createMinimalistStudioRoom() {
  const group = new THREE.Group();
  group.name = 'studioRoom';

  const floorY = -3.8;
  const floorSize = 90.0;

  // 1. Vast Minimalist Studio Floor
  const floorGeo = new THREE.PlaneGeometry(floorSize, floorSize);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9, // Very clean light studio grey-white
    roughness: 0.85,
    metalness: 0.02,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, floorY, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Subtle, Elegant Studio Floor Grid
  const floorGrid = new THREE.GridHelper(floorSize, 45, 0xe2e8f0, 0xf1f5f9);
  floorGrid.position.set(0, floorY + 0.005, 0);
  group.add(floorGrid);

  // 3. Distant Clean Studio Cyclorama Backdrop (Back Wall at z = -32.0)
  const backWallGeo = new THREE.PlaneGeometry(floorSize, 28.0);
  const backWallMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.95,
    metalness: 0.0,
  });
  const backWall = new THREE.Mesh(backWallGeo, backWallMat);
  backWall.position.set(0, floorY + 14.0, -32.0);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Curved base cyclorama trim between floor and back wall
  const curveGeo = new THREE.CylinderGeometry(2.0, 2.0, floorSize, 16, 1, false, 0, Math.PI / 2);
  const curveMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.9 });
  const curveMesh = new THREE.Mesh(curveGeo, curveMat);
  curveMesh.rotation.z = Math.PI / 2;
  curveMesh.position.set(0, floorY + 2.0, -30.0);
  group.add(curveMesh);

  return group;
}

/**
 * Clean Minimalist Workbench
 * - Tabletop: Clean minimalist light Scandinavian birch / satin white finish
 * - Surface: 100% clean, no clutter, no tools
 * - Frame & Legs: Sleek matte architectural legs (satin light aluminum / white powder-coat)
 */
function createCleanMinimalistWorkbench() {
  const group = new THREE.Group();
  group.name = 'cleanWorkbench';

  // Tabletop dimensions:
  // Width: 20.4, Depth: 13.0, Thickness: 0.4
  // Positioned so top surface is at y = -0.01 (allowing contact shadow and components to sit on y = 0.00)
  const tableWidth = 20.4;
  const tableDepth = 13.0;
  const tableThick = 0.42;
  const tableTopY = -0.015;
  const centerY = tableTopY - tableThick / 2;

  // 1. Clean Minimalist Tabletop (Light Scandinavian Wood / Clean White Satin)
  const topGeo = new THREE.BoxGeometry(tableWidth, tableThick, tableDepth);
  const topMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f5, // Clean, warm light Scandinavian wood / satin off-white
    roughness: 0.45,
    metalness: 0.02,
  });
  const tabletop = new THREE.Mesh(topGeo, topMat);
  tabletop.position.set(0, centerY, 0.4);
  tabletop.receiveShadow = true;
  tabletop.castShadow = true;
  group.add(tabletop);

  // Subtle natural birch edge banding trim
  const trimGeo = new THREE.BoxGeometry(tableWidth + 0.04, 0.08, tableDepth + 0.04);
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe8e2d8, // Light birch wood edge trim
    roughness: 0.5,
  });
  const trimMesh = new THREE.Mesh(trimGeo, trimMat);
  trimMesh.position.set(0, tableTopY - 0.04, 0.4);
  group.add(trimMesh);

  // 2. Subtle Clean Anti-Static Working Pad in Center
  // Provides clean contrast under the motherboard while keeping the desk pristine
  const matWidth = 15.6;
  const matDepth = 10.6;
  const matGeo = new THREE.BoxGeometry(matWidth, 0.016, matDepth);
  const matMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9, // Subtle clean light grey desk pad
    roughness: 0.7,
    metalness: 0.05,
  });
  const matMesh = new THREE.Mesh(matGeo, matMat);
  matMesh.position.set(0, tableTopY + 0.008, 0.2);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  // Elegant subtle boundary outline on the pad
  const padBorderGeo = new THREE.BoxGeometry(matWidth + 0.06, 0.008, matDepth + 0.06);
  const padBorderMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.5,
  });
  const padBorder = new THREE.Mesh(padBorderGeo, padBorderMat);
  padBorder.position.set(0, tableTopY + 0.004, 0.2);
  group.add(padBorder);

  // 3. Slim Minimalist Architectural Legs
  // Floor is at y = -3.8. Leg height = 3.8 - tableThick ≈ 3.4
  const legHeight = 3.6;
  const legThick = 0.32;
  const legMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0, // Sleek satin white-aluminum powder-coated steel
    roughness: 0.35,
    metalness: 0.75,
  });

  const legPositions = [
    [-tableWidth / 2 + 0.8, -tableDepth / 2 + 0.9], // Back-Left
    [tableWidth / 2 - 0.8, -tableDepth / 2 + 0.9],  // Back-Right
    [-tableWidth / 2 + 0.8, tableDepth / 2 - 0.9],  // Front-Left
    [tableWidth / 2 - 0.8, tableDepth / 2 - 0.9],   // Front-Right
  ];

  legPositions.forEach(([lx, lz]) => {
    const legGeo = new THREE.BoxGeometry(legThick, legHeight, legThick);
    const legMesh = new THREE.Mesh(legGeo, legMat);
    legMesh.position.set(lx, centerY - legHeight / 2 - tableThick / 2, 0.4 + lz);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    group.add(legMesh);

    // Slim rubber floor glide
    const footGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.06, 16);
    const footMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
    const footMesh = new THREE.Mesh(footGeo, footMat);
    footMesh.position.set(lx, -3.77, 0.4 + lz);
    group.add(footMesh);
  });

  // Minimalist under-table cross support bar
  const crossBeamGeo = new THREE.BoxGeometry(tableWidth - 1.6, 0.16, 0.16);
  const crossBeam = new THREE.Mesh(crossBeamGeo, legMat);
  crossBeam.position.set(0, centerY - 0.6, 0.4);
  group.add(crossBeam);

  return group;
}

/**
 * Procedural Contact Shadow Mesh
 * Provides soft, realistic drop shadow / ambient occlusion directly beneath the laptop components
 * so they look firmly resting on the clean desk surface.
 */
function createContactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 1024, 1024);

    // 1. Broad soft ambient shadow
    const grad1 = ctx.createRadialGradient(512, 512, 120, 512, 512, 480);
    grad1.addColorStop(0, 'rgba(15, 23, 42, 0.48)');
    grad1.addColorStop(0.5, 'rgba(15, 23, 42, 0.22)');
    grad1.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. PCB specific contact shadow (top section)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.filter = 'blur(24px)';
    ctx.fillRect(180, 180, 664, 420);

    // 3. Battery specific contact shadow (bottom section)
    ctx.fillRect(200, 640, 624, 180);
    ctx.filter = 'none';

    // 4. Sharp dark contact edge right under components
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.filter = 'blur(8px)';
    ctx.fillRect(220, 220, 584, 340);
    ctx.fillRect(240, 660, 544, 140);
    ctx.filter = 'none';
  }

  const shadowTex = new THREE.CanvasTexture(canvas);
  const shadowGeo = new THREE.PlaneGeometry(13.2, 11.6);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  // Positioned just 2mm above the desk pad (y = 0.002)
  shadowMesh.position.set(0, 0.002, 0.1);
  shadowMesh.renderOrder = 1;

  return shadowMesh;
}
