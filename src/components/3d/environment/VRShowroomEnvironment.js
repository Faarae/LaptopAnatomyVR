import * as THREE from 'three';
import { buildGamingMotherboard } from '../motherboards/gaming/GamingMotherboard';
import { buildCreatorMotherboard } from '../motherboards/creator/CreatorMotherboard';
import { buildEntryMotherboard } from '../motherboards/entry/EntryMotherboard';

/**
 * Konfigurasi 3 Meja Kayu pada Ruang Virtual 3D (VR Showroom)
 * Disesuaikan 100% dengan kategori & data laptop yang tersedia di laptopData.js
 */
export const VR_TABLES = [
  {
    index: 1,
    laptopId: 'laptop-b',
    label: 'GAMING LAPTOP',
    shortDesc: 'Performa tinggi untuk gaming & 3D',
    alias: 'AeroBook Strix G16',
    position: { x: -8.6, z: -1.5 },
    accentHex: 0x10b981,
    accentCss: '#10b981',
    accentDarkCss: '#047857',
    theme: 'emerald',
  },
  {
    index: 2,
    laptopId: 'laptop-c',
    label: 'CREATOR LAPTOP',
    shortDesc: 'Desain, editing & kreativitas',
    alias: 'AeroBook Studio Pro 16',
    position: { x: 0.0, z: -2.2 },
    accentHex: 0x8b5cf6,
    accentCss: '#7c3aed',
    accentDarkCss: '#5b21b6',
    theme: 'violet',
  },
  {
    index: 3,
    laptopId: 'laptop-a',
    label: 'PRODUCTIVITY LAPTOP',
    shortDesc: 'Belajar & pekerjaan sehari-hari',
    alias: 'AeroBook Slim 14',
    position: { x: 8.6, z: -1.5 },
    accentHex: 0x0d9488,
    accentCss: '#0d9488',
    accentDarkCss: '#0f766e',
    theme: 'teal',
  },
];

export const ROOM_BOUNDS = {
  minX: -15.2,
  maxX: 15.2,
  minZ: -11.2,
  maxZ: 14.2,
};

export const TABLE_DIMS = {
  width: 5.8,
  depth: 4.0,
  topY: 1.92,
};

/**
 * Tekstur serat kayu oak hangat prosedural untuk meja kerja
 */
function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 0, 512, 512);

    // Serat kayu halus horizontal
    for (let y = 0; y < 512; y += 4) {
      const shade = Math.sin(y * 0.09) * 10 + (Math.random() - 0.5) * 8;
      ctx.fillStyle = `rgba(92, 58, 28, ${0.06 + Math.abs(shade) * 0.004})`;
      ctx.fillRect(0, y, 512, 2);
    }

    // Garis sambungan papan kayu ringan
    ctx.strokeStyle = 'rgba(80, 48, 20, 0.14)';
    ctx.lineWidth = 2;
    [128, 256, 384].forEach((py) => {
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(512, py);
      ctx.stroke();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tekstur label kategori di depan / atas meja
 */
function createTableSignTexture(table, isHeader = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = isHeader ? 280 : 220;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background bersih putih dengan border aksen
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Strip warna kategori di sisi kiri / atas
  ctx.fillStyle = table.accentCss;
  if (isHeader) {
    ctx.fillRect(0, 0, canvas.width, 22);
  } else {
    ctx.fillRect(0, 0, 26, canvas.height);
  }

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

  if (isHeader) {
    // Badge Meja
    ctx.fillStyle = table.accentCss;
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`MEJA 0${table.index} • ${table.alias.toUpperCase()}`, canvas.width / 2, 86);

    // Judul Kategori Utama
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 66px sans-serif';
    ctx.fillText(table.label, canvas.width / 2, 168);

    // Subjudul singkat
    ctx.fillStyle = '#475569';
    ctx.font = '600 30px sans-serif';
    ctx.fillText(table.shortDesc, canvas.width / 2, 228);
  } else {
    // Plakat depan meja
    ctx.textAlign = 'left';
    ctx.fillStyle = table.accentDarkCss;
    ctx.font = 'bold 34px monospace';
    ctx.fillText(`MEJA 0${table.index}`, 64, 70);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(table.label, 64, 138);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(table.alias, 64, 184);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Contact shadow lembut agar motherboard menempel secara fisik di atas meja
 */
function createTableContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 230);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Header dinding belakang ruangan VR
 */
function createRoomWallBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 0, canvas.width, 12);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('VIRTUAL HARDWARE LAB • EDUKASI ARSITEKTUR LAPTOP', canvas.width / 2, 74);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('Pilih Meja & Eksplorasi Komponen 3D', canvas.width / 2, 148);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Gunakan W A S D untuk berjalan mendekati meja • Klik pin komponen untuk belajar', canvas.width / 2, 198);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Membuat satu unit Meja Kayu Minimalis + Label Kategori + ESD Pad + Contact Shadow
 */
function createWoodenTable(table, woodTex, shadowTex) {
  const tableGroup = new THREE.Group();
  tableGroup.name = `vrTable_${table.laptopId}`;
  tableGroup.position.set(table.position.x, 0, table.position.z);

  const { width, depth, topY } = TABLE_DIMS;
  const thick = 0.18;

  // 1. Papan Atas Kayu Minimalis
  const topMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.58,
    metalness: 0.04,
  });
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(width, thick, depth), topMat);
  tabletop.position.set(0, topY - thick / 2, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  tableGroup.add(tabletop);

  // Lis tepi meja aksen kayu gelap
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.65 });
  const frontEdge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.05, 0.05), edgeMat);
  frontEdge.position.set(0, topY - 0.025, depth / 2 + 0.01);
  tableGroup.add(frontEdge);

  // 2. Kaki & Rangka Baja Minimalis
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.72,
  });
  const legHeight = topY - thick;
  const legGeo = new THREE.BoxGeometry(0.14, legHeight, 0.14);
  const legCoords = [
    [-width / 2 + 0.3, -depth / 2 + 0.3],
    [width / 2 - 0.3, -depth / 2 + 0.3],
    [-width / 2 + 0.3, depth / 2 - 0.3],
    [width / 2 - 0.3, depth / 2 - 0.3],
  ];
  legCoords.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, legHeight / 2, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    tableGroup.add(leg);
  });

  // Palang penyangga bawah
  const sideRailGeo = new THREE.BoxGeometry(0.08, 0.08, depth - 0.6);
  [-width / 2 + 0.3, width / 2 - 0.3].forEach((rx) => {
    const rail = new THREE.Mesh(sideRailGeo, legMat);
    rail.position.set(rx, 0.45, 0);
    tableGroup.add(rail);
  });
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.08, 0.08), legMat);
  backRail.position.set(0, 0.45, -depth / 2 + 0.3);
  tableGroup.add(backRail);

  // 3. Alas Kerja ESD Tipis & Contact Shadow di atas meja
  const padMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.75,
    metalness: 0.05,
  });
  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.016, 3.2), padMat);
  padMesh.position.set(0, topY + 0.008, 0.05);
  padMesh.receiveShadow = true;
  tableGroup.add(padMesh);

  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 3.0),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, topY + 0.018, 0.05);
  tableGroup.add(shadowMesh);

  // 4. Plakat Kategori di Bagian Depan Meja
  const frontTex = createTableSignTexture(table, false);
  if (frontTex) {
    const frontSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.56),
      new THREE.MeshBasicMaterial({ map: frontTex })
    );
    frontSign.position.set(0, topY - 0.06, depth / 2 + 0.055);
    tableGroup.add(frontSign);
  }

  // 5. Papan Kategori Melayang Minimalis di Belakang Meja (Mudah terlihat dari jauh)
  const headerTex = createTableSignTexture(table, true);
  if (headerTex) {
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, topY + 1.55, -depth / 2 + 0.15);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 1.1, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
    );
    boardGroup.add(backing);

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.02),
      new THREE.MeshBasicMaterial({ map: headerTex })
    );
    face.position.z = 0.045;
    boardGroup.add(face);

    // Tiang penyangga tipis ke meja
    const postGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.05, 10);
    [-1.4, 1.4].forEach((px) => {
      const post = new THREE.Mesh(postGeo, legMat);
      post.position.set(px, -1.02, 0);
      boardGroup.add(post);
    });

    tableGroup.add(boardGroup);
  }

  // 6. Indikator Lantai Kedekatan (Proximity Floor Accent)
  const ringMat = new THREE.MeshBasicMaterial({
    color: table.accentHex,
    transparent: true,
    opacity: 0.22,
  });
  const proximityRing = new THREE.Mesh(
    new THREE.RingGeometry(2.85, 3.05, 48),
    ringMat
  );
  proximityRing.rotation.x = -Math.PI / 2;
  proximityRing.position.set(0, 0.015, 0.4);
  tableGroup.add(proximityRing);

  return { tableGroup, proximityRing };
}

/**
 * Membangun Keseluruhan Ruang Virtual 3D:
 * - Ruangan minimalis modern terang & lapang
 * - 3 Meja Kayu berlabel kategori
 * - Perakitan Motherboard 3D lengkap dengan Pin interaktif di atas tiap meja
 * - Collider AABB agar user tidak menembus meja / dinding
 */
export function buildVRShowroom(scene) {
  const rootEnv = new THREE.Group();
  rootEnv.name = 'vrShowroomRoot';

  // 1. Atmosfer Terang & Minimalis
  scene.background = new THREE.Color(0xf1f5f9);
  scene.fog = new THREE.Fog(0xf1f5f9, 28.0, 64.0);

  // 2. Pencahayaan Merata & Terang
  const ambientLight = new THREE.AmbientLight(0xffffff, 2.05);
  rootEnv.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.9);
  hemiLight.position.set(0, 12, 0);
  rootEnv.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(7, 16, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -17;
  keyLight.shadow.camera.right = 17;
  keyLight.shadow.camera.top = 15;
  keyLight.shadow.camera.bottom = -15;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  rootEnv.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xf8fafc, 1.0);
  fillLight.position.set(-10, 10, -8);
  rootEnv.add(fillLight);

  // 3. Arsitektur Ruangan Modern Minimalis
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.85,
    metalness: 0.03,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  rootEnv.add(floor);

  const floorGrid = new THREE.GridHelper(38, 38, 0xcbd5e1, 0xe2e8f0);
  floorGrid.position.y = 0.006;
  rootEnv.add(floorGrid);

  // Jalur lantai halus dari titik spawn (z=12) ke masing-masing meja
  const pathMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.16,
  });
  VR_TABLES.forEach((t) => {
    const startZ = 10.5;
    const endZ = t.position.z + 2.8;
    const dx = t.position.x;
    const dz = endZ - startZ;
    const len = Math.sqrt(dx * dx + dz * dz);
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, len),
      new THREE.MeshBasicMaterial({
        color: t.accentHex,
        transparent: true,
        opacity: 0.22,
      })
    );
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = Math.atan2(dx, -dz);
    strip.position.set(dx / 2, 0.01, (startZ + endZ) / 2);
    rootEnv.add(strip);
  });
  // Keep pathMat clean
  pathMat.dispose();

  // Dinding Sekeliling Terang & Bersih
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.9,
    metalness: 0.02,
  });
  const wallTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.7,
  });

  // Dinding Belakang (z = -13.5)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallMat);
  backWall.position.set(0, 5, -13.5);
  backWall.receiveShadow = true;
  rootEnv.add(backWall);

  // Banner Ruangan Belakang
  const wallBannerTex = createRoomWallBannerTexture();
  const wallBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 2.0),
    new THREE.MeshBasicMaterial({ map: wallBannerTex })
  );
  wallBanner.position.set(0, 5.5, -13.42);
  rootEnv.add(wallBanner);

  // Dinding Kiri & Kanan
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(34, 10), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-17.2, 5, 2.0);
  rootEnv.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(34, 10), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(17.2, 5, 2.0);
  rootEnv.add(rightWall);

  // Dinding Depan (Belakang posisi awal kamera z = 16.5)
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallMat);
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, 5, 16.5);
  rootEnv.add(frontWall);

  // Lis dasar dinding (baseboard)
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(36, 0.25, 0.1), wallTrimMat);
  backBase.position.set(0, 0.125, -13.45);
  rootEnv.add(backBase);

  // Langit-langit & Lampu Panel Minimalis
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(40, 34), wallMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 9.2, 1.5);
  rootEnv.add(ceiling);

  const ledPanelMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-8.6, 0, 8.6].forEach((lx) => {
    const fixture = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.1), ledPanelMat);
    fixture.position.set(lx, 9.15, -1.6);
    rootEnv.add(fixture);
  });

  // 4. Bangun 3 Meja Kayu + Motherboard Masing-Masing Kategori
  const woodTex = createWoodTexture();
  const shadowTex = createTableContactShadowTexture();

  const allPinMeshes = [];
  const allFanRotators = [];
  const highlightControllers = {};
  const proximityRings = {};
  const colliders = [];

  VR_TABLES.forEach((table) => {
    const { tableGroup, proximityRing } = createWoodenTable(table, woodTex, shadowTex);
    rootEnv.add(tableGroup);
    proximityRings[table.laptopId] = proximityRing;

    // AABB Collider meja dengan padding pemain
    const pad = 0.8;
    colliders.push({
      laptopId: table.laptopId,
      minX: table.position.x - TABLE_DIMS.width / 2 - pad,
      maxX: table.position.x + TABLE_DIMS.width / 2 + pad,
      minZ: table.position.z - TABLE_DIMS.depth / 2 - pad,
      maxZ: table.position.z + TABLE_DIMS.depth / 2 + pad,
    });

    // Mount Motherboard 3D sesuai kategori meja
    const mountGroup = new THREE.Group();
    mountGroup.name = `mount_${table.laptopId}`;
    mountGroup.position.set(table.position.x, TABLE_DIMS.topY + 0.02, table.position.z + 0.05);
    mountGroup.scale.set(0.45, 0.45, 0.45);

    let buildResult;
    if (table.laptopId === 'laptop-b') {
      buildResult = buildGamingMotherboard(mountGroup);
    } else if (table.laptopId === 'laptop-c') {
      buildResult = buildCreatorMotherboard(mountGroup);
    } else {
      buildResult = buildEntryMotherboard(mountGroup);
    }

    rootEnv.add(mountGroup);

    const { pinMeshes = [], fanRotators = [], updateHighlight } = buildResult || {};
    highlightControllers[table.laptopId] = updateHighlight;
    allFanRotators.push(...fanRotators);

    pinMeshes.forEach((pinGroup) => {
      pinGroup.userData.laptopId = table.laptopId;
      pinGroup.traverse((child) => {
        if (child.userData) {
          child.userData.laptopId = table.laptopId;
        }
      });
      allPinMeshes.push(pinGroup);
    });
  });

  scene.add(rootEnv);

  return {
    rootEnv,
    tablesMeta: VR_TABLES,
    allPinMeshes,
    allFanRotators,
    highlightControllers,
    proximityRings,
    colliders,
    dispose: () => {
      scene.remove(rootEnv);
      woodTex.dispose();
      shadowTex.dispose();
      wallBannerTex.dispose();
      rootEnv.traverse((child) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => {
              m?.map?.dispose();
              m?.dispose();
            });
          } else if (child.material) {
            child.material.map?.dispose();
            child.material.dispose();
          }
        }
      });
    },
  };
}
