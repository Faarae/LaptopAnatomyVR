import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Compass,
  ExternalLink,
  Eye,
  HelpCircle,
  Layers,
  RotateCcw,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import Component3DViewer from '../3d/Component3DViewer';
import {
  buildVRShowroom,
  ROOM_BOUNDS,
  VR_TABLES,
} from '../3d/environment/VRShowroomEnvironment';
import { getGamingPinByNumber, GAMING_MOTHERBOARD_PINS } from '../../data/gamingMotherboardData';
import { getCreatorPinByNumber, CREATOR_MOTHERBOARD_PINS } from '../../data/creatorMotherboardData';
import { getEntryPinByNumber, ENTRY_MOTHERBOARD_PINS } from '../../data/entryMotherboardData';
import {
  getComponentLearning,
  getLaptopLearning,
  getYoutubeUrl,
} from '../../data/learningResources';
import { playSuccessChime } from '../../utils/soundEffects';

const MIN_CAM_Y = 2.7;
const MAX_CAM_Y = 6.8;
const INITIAL_POS = { x: 0, y: 4.35, z: 13.0 };
const INITIAL_YAW = 0;
const INITIAL_PITCH = -0.18;

function getPinsForLaptop(laptopId) {
  if (laptopId === 'laptop-b') return GAMING_MOTHERBOARD_PINS;
  if (laptopId === 'laptop-c') return CREATOR_MOTHERBOARD_PINS;
  return ENTRY_MOTHERBOARD_PINS;
}

function getPinForLaptop(laptopId, pinNumber) {
  if (laptopId === 'laptop-b') return getGamingPinByNumber(pinNumber);
  if (laptopId === 'laptop-c') return getCreatorPinByNumber(pinNumber);
  return getEntryPinByNumber(pinNumber);
}

/**
 * VRRoomPage — Ruang Virtual 3D Interaktif dengan 3 Meja Kayu & Navigasi WASD
 * - Langsung menampilkan ruangan virtual modern minimalis dengan 3 meja kategori laptop
 * - Berjalan bebas menggunakan W/A/S/D atau Arrow Keys + Drag Mouse untuk melihat sekitar
 * - Collision detection terhadap dinding & meja kayu agar kamera tidak menembus objek
 * - Proximity UI saat mendekati meja + klik komponen 3D untuk membuka panel info minimalis & YouTube
 */
export default function VRRoomPage({ onSelectLaptop, onNavigate }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  // UI React states
  const [nearbyTableId, setNearbyTableId] = useState(null);
  const [inspectTableId, setInspectTableId] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null); // { laptopId, pin }
  const [hoveredInfo, setHoveredInfo] = useState(null); // { laptopId, pin }
  const [showControlsGuide, setShowControlsGuide] = useState(true);
  const [panelVisualMode, setPanelVisualMode] = useState('3d'); // '3d' | 'photo'
  const [showComponentStrip, setShowComponentStrip] = useState(false);
  const [camHeight, setCamHeight] = useState(INITIAL_POS.y);

  // Refs for synchronization inside Three.js animation loop (avoids scene rebuilds)
  const selectedRef = useRef(selectedComponent);
  const nearbyRef = useRef(nearbyTableId);
  const hoveredRef = useRef(null);
  const lastReportedYRef = useRef(INITIAL_POS.y);
  const keysPressedRef = useRef(new Set());
  const glideTargetRef = useRef(null);
  const highlightControllersRef = useRef({});
  const cameraStateRef = useRef({
    pos: new THREE.Vector3(INITIAL_POS.x, INITIAL_POS.y, INITIAL_POS.z),
    vel: new THREE.Vector3(0, 0, 0),
    yaw: INITIAL_YAW,
    pitch: INITIAL_PITCH,
  });

  useEffect(() => {
    selectedRef.current = selectedComponent;
    setPanelVisualMode('3d');
  }, [selectedComponent]);

  useEffect(() => {
    nearbyRef.current = nearbyTableId;
  }, [nearbyTableId]);

  const activeTable =
    VR_TABLES.find((t) => t.laptopId === (inspectTableId || nearbyTableId)) || null;

  // Adjust camera height & optional angle preset smoothly
  const setCameraHeightSmooth = (targetY, targetPitch = null) => {
    const clampedY = THREE.MathUtils.clamp(targetY, MIN_CAM_Y, MAX_CAM_Y);
    setCamHeight(Number(clampedY.toFixed(1)));
    lastReportedYRef.current = clampedY;
    const cur = cameraStateRef.current;
    glideTargetRef.current = {
      pos: new THREE.Vector3(cur.pos.x, clampedY, cur.pos.z),
      yaw: cur.yaw,
      pitch: targetPitch !== null ? targetPitch : cur.pitch,
    };
  };

  // Glide smoothly to the front of a specific table
  const glideToTable = (laptopId, openStrip = false) => {
    const table = VR_TABLES.find((t) => t.laptopId === laptopId);
    if (!table) return;
    setInspectTableId(laptopId);
    if (openStrip) setShowComponentStrip(true);
    setShowControlsGuide(false);
    const targetY = THREE.MathUtils.clamp(
      Math.max(cameraStateRef.current.pos.y, 4.35),
      MIN_CAM_Y,
      MAX_CAM_Y
    );
    glideTargetRef.current = {
      pos: new THREE.Vector3(table.position.x, targetY, table.position.z + 3.45),
      yaw: 0,
      pitch: -0.56,
    };
  };

  // Reset back to room overview spawn point
  const resetToSpawn = () => {
    setSelectedComponent(null);
    setInspectTableId(null);
    setShowComponentStrip(false);
    Object.values(highlightControllersRef.current).forEach((fn) => fn?.(null));
    glideTargetRef.current = {
      pos: new THREE.Vector3(INITIAL_POS.x, INITIAL_POS.y, INITIAL_POS.z),
      yaw: INITIAL_YAW,
      pitch: INITIAL_PITCH,
    };
  };

  // Select a component (from 3D click or quick pill bar)
  const selectComponent = (laptopId, pin, shouldGlide = false) => {
    if (!pin) return;
    playSuccessChime();
    setSelectedComponent({ laptopId, pin });
    setInspectTableId(laptopId);
    setShowControlsGuide(false);

    // Highlight active component & clear others
    Object.entries(highlightControllersRef.current).forEach(([id, fn]) => {
      fn?.(id === laptopId ? pin.pinNumber : null);
    });

    if (shouldGlide) {
      const table = VR_TABLES.find((t) => t.laptopId === laptopId);
      if (table) {
        const dist = cameraStateRef.current.pos.distanceTo(
          new THREE.Vector3(table.position.x, cameraStateRef.current.pos.y, table.position.z)
        );
        if (dist > 5.0) {
          const targetY = THREE.MathUtils.clamp(
            Math.max(cameraStateRef.current.pos.y, 4.35),
            MIN_CAM_Y,
            MAX_CAM_Y
          );
          glideTargetRef.current = {
            pos: new THREE.Vector3(table.position.x, targetY, table.position.z + 3.45),
            yaw: 0,
            pitch: -0.56,
          };
        }
      }
    }
  };

  const closeComponentPanel = () => {
    setSelectedComponent(null);
    Object.values(highlightControllersRef.current).forEach((fn) => fn?.(null));
  };

  // Initialize Three.js VR Showroom Scene (runs once on mount)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.rotation.order = 'YXZ';
    camera.position.copy(cameraStateRef.current.pos);
    camera.rotation.set(cameraStateRef.current.pitch, cameraStateRef.current.yaw, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const showroom = buildVRShowroom(scene);
    highlightControllersRef.current = showroom.highlightControllers;

    // Helper: AABB Collision test against walls & 3 wooden tables
    const isBlocked = (x, z) => {
      if (
        x < ROOM_BOUNDS.minX ||
        x > ROOM_BOUNDS.maxX ||
        z < ROOM_BOUNDS.minZ ||
        z > ROOM_BOUNDS.maxZ
      ) {
        return true;
      }
      for (let i = 0; i < showroom.colliders.length; i++) {
        const c = showroom.colliders[i];
        if (x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ) {
          return true;
        }
      }
      return false;
    };

    // Keyboard listeners (WASD + Arrows + Q/E for height)
    const onKeyDown = (e) => {
      const code = e.code;
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'KeyQ',
          'KeyE',
          'PageUp',
          'PageDown',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(code)
      ) {
        keysPressedRef.current.add(code);
        glideTargetRef.current = null; // Cancel auto-glide when player walks manually
        setShowControlsGuide(false);
      }
    };

    const onKeyUp = (e) => {
      keysPressedRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysPressedRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // Mouse Look & 3D Pin Raycasting
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let totalDrag = 0;

    const findPinHit = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(showroom.allPinMeshes, true);
      for (let i = 0; i < intersects.length; i++) {
        let curr = intersects[i].object;
        while (curr && curr !== scene) {
          if (curr.userData?.pinData && curr.userData?.laptopId) {
            return {
              pin: curr.userData.pinData,
              laptopId: curr.userData.laptopId,
            };
          }
          curr = curr.parent;
        }
      }
      return null;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      totalDrag = 0;
      glideTargetRef.current = null;
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        totalDrag += Math.hypot(dx, dy);
        lastX = e.clientX;
        lastY = e.clientY;

        cameraStateRef.current.yaw -= dx * 0.0042;
        cameraStateRef.current.pitch = THREE.MathUtils.clamp(
          cameraStateRef.current.pitch - dy * 0.0038,
          -0.95,
          0.52
        );
        canvas.style.cursor = 'grabbing';
        return;
      }

      // Hover feedback on 3D Pins
      const hit = findPinHit(e.clientX, e.clientY);
      if (hit) {
        canvas.style.cursor = 'pointer';
        if (
          hoveredRef.current?.laptopId !== hit.laptopId ||
          hoveredRef.current?.pin?.pinNumber !== hit.pin.pinNumber
        ) {
          hoveredRef.current = hit;
          setHoveredInfo(hit);
        }
      } else {
        canvas.style.cursor = 'grab';
        if (hoveredRef.current !== null) {
          hoveredRef.current = null;
          setHoveredInfo(null);
        }
      }
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 6 && totalDrag < 8) {
        const hit = findPinHit(e.clientX, e.clientY);
        if (hit) {
          selectComponent(hit.laptopId, hit.pin, true);
        }
      }
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Animation Loop
    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const camState = cameraStateRef.current;

      // 1. Handle Auto-Glide or Keyboard WASD Movement
      if (glideTargetRef.current) {
        const g = glideTargetRef.current;
        camState.pos.lerp(g.pos, 0.08);
        camState.yaw = THREE.MathUtils.lerp(camState.yaw, g.yaw, 0.09);
        camState.pitch = THREE.MathUtils.lerp(camState.pitch, g.pitch, 0.09);
        if (
          camState.pos.distanceTo(g.pos) < 0.05 &&
          Math.abs(camState.yaw - g.yaw) < 0.01
        ) {
          glideTargetRef.current = null;
        }
      } else {
        const keys = keysPressedRef.current;
        let moveForward = 0;
        let moveRight = 0;
        let moveUp = 0;

        if (keys.has('KeyW') || keys.has('ArrowUp')) moveForward += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveForward -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveRight += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveRight -= 1;
        if (keys.has('KeyE') || keys.has('PageUp')) moveUp += 1;
        if (keys.has('KeyQ') || keys.has('PageDown')) moveUp -= 1;

        const maxSpeed = 5.2;
        const verticalSpeed = 2.8;
        const accel = 11.0;
        const damping = 9.0;

        if (moveForward !== 0 || moveRight !== 0) {
          const len = Math.hypot(moveForward, moveRight);
          const nf = moveForward / len;
          const nr = moveRight / len;

          const sinY = Math.sin(camState.yaw);
          const cosY = Math.cos(camState.yaw);

          const dirX = -sinY * nf + cosY * nr;
          const dirZ = -cosY * nf - sinY * nr;

          camState.vel.x = THREE.MathUtils.lerp(
            camState.vel.x,
            dirX * maxSpeed,
            1 - Math.exp(-accel * delta)
          );
          camState.vel.z = THREE.MathUtils.lerp(
            camState.vel.z,
            dirZ * maxSpeed,
            1 - Math.exp(-accel * delta)
          );
        } else {
          const dampFactor = Math.exp(-damping * delta);
          camState.vel.x *= dampFactor;
          camState.vel.z *= dampFactor;
        }

        if (moveUp !== 0) {
          camState.vel.y = THREE.MathUtils.lerp(
            camState.vel.y,
            moveUp * verticalSpeed,
            1 - Math.exp(-accel * delta)
          );
        } else {
          camState.vel.y *= Math.exp(-damping * delta);
        }

        // Sliding collision check per axis
        const nextX = camState.pos.x + camState.vel.x * delta;
        if (!isBlocked(nextX, camState.pos.z)) {
          camState.pos.x = nextX;
        } else {
          camState.vel.x = 0;
        }

        const nextZ = camState.pos.z + camState.vel.z * delta;
        if (!isBlocked(camState.pos.x, nextZ)) {
          camState.pos.z = nextZ;
        } else {
          camState.vel.z = 0;
        }

        const nextY = THREE.MathUtils.clamp(
          camState.pos.y + camState.vel.y * delta,
          MIN_CAM_Y,
          MAX_CAM_Y
        );
        camState.pos.y = nextY;
      }

      // Sync UI height indicator smoothly without excessive re-renders
      if (Math.abs(camState.pos.y - lastReportedYRef.current) > 0.08) {
        lastReportedYRef.current = camState.pos.y;
        setCamHeight(Number(camState.pos.y.toFixed(1)));
      }

      // Apply transform to Three.js camera
      camera.position.copy(camState.pos);
      camera.rotation.set(camState.pitch, camState.yaw, 0);

      // 2. Proximity check to 3 tables
      let closestId = null;
      let closestDist = Infinity;
      VR_TABLES.forEach((t) => {
        const d = Math.hypot(camState.pos.x - t.position.x, camState.pos.z - t.position.z);
        const ring = showroom.proximityRings[t.laptopId];
        if (ring && ring.material) {
          ring.material.opacity = d < 5.8 ? 0.55 + Math.sin(elapsed * 4) * 0.15 : 0.18;
        }
        if (d < 5.8 && d < closestDist) {
          closestDist = d;
          closestId = t.laptopId;
        }
      });

      if (closestId !== nearbyRef.current) {
        nearbyRef.current = closestId;
        setNearbyTableId(closestId);
        if (!closestId) {
          setShowComponentStrip(false);
        }
      }

      // 3. Rotate motherboard cooling fans
      showroom.allFanRotators.forEach((fan) => {
        fan.rotation.y += delta * 11.0;
      });

      // 4. Animate 3D V-Arrow markers
      const activeSel = selectedRef.current;
      showroom.allPinMeshes.forEach((group) => {
        const pinData = group.userData?.pinData;
        const lid = group.userData?.laptopId;
        if (!pinData) return;

        const isSel =
          activeSel &&
          activeSel.laptopId === lid &&
          activeSel.pin.pinNumber === pinData.pinNumber;

        const arrowGroup = group.getObjectByName('arrowGroup');
        const vMesh = group.getObjectByName('vArrowMesh');
        if (arrowGroup) {
          const bob = Math.sin(elapsed * 3.2 + pinData.pinNumber * 0.7) * 0.05;
          arrowGroup.position.y = (isSel ? 0.34 : 0) + bob;
        }
        if (vMesh && vMesh.material) {
          if (isSel) {
            vMesh.scale.set(1.42, 1.42, 1.42);
            vMesh.material.emissiveIntensity = 2.5 + Math.sin(elapsed * 6) * 0.5;
            vMesh.material.emissive.setHex(0x34d399);
          } else {
            vMesh.scale.set(1.0, 1.0, 1.0);
            vMesh.material.emissiveIntensity = 0.75;
            vMesh.material.emissive.setHex(0x059669);
          }
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => handleResize()) : null;
    resizeObserver?.observe(container);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      cancelAnimationFrame(animId);
      showroom.dispose();
      renderer.dispose();
    };
  }, []);

  // Touch / Virtual D-Pad hold helpers for mobile/tablet users
  const holdKey = (code, pressed) => {
    if (pressed) {
      keysPressedRef.current.add(code);
      glideTargetRef.current = null;
      setShowControlsGuide(false);
    } else {
      keysPressedRef.current.delete(code);
    }
  };

  // Active component learning data for right-side VR info card
  const selectedLearning = selectedComponent
    ? getComponentLearning(
        selectedComponent.pin.componentKey || selectedComponent.pin.threeType
      )
    : null;
  const selectedTableMeta = selectedComponent
    ? VR_TABLES.find((t) => t.laptopId === selectedComponent.laptopId)
    : null;

  const activeTableLearning = activeTable
    ? getLaptopLearning(activeTable.laptopId)
    : null;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[calc(100dvh-3.75rem)] max-h-[calc(100dvh-3.75rem)] overflow-hidden bg-[#f1f5f9] select-none"
    >
      {/* 1. FULLSCREEN 3D VIRTUAL ROOM CANVAS */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
      />

      {/* 2. TOP FLOATING NAVIGATION & TABLE QUICK-JUMP BAR */}
      <div className="absolute top-3 inset-x-3 sm:inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('landing')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 text-xs font-sans font-semibold shadow-sm backdrop-blur-md transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>

          <button
            type="button"
            onClick={resetToSpawn}
            title="Kembali ke posisi awal ruangan"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-sans font-semibold shadow-sm backdrop-blur-md transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Reset Posisi</span>
          </button>
        </div>

        {/* Quick Jump to 3 Wooden Tables */}
        <div className="pointer-events-auto flex items-center gap-1 p-1 rounded-xl bg-white/95 border border-slate-200 shadow-sm backdrop-blur-md overflow-x-auto max-w-full">
          {VR_TABLES.map((t) => {
            const isNear = nearbyTableId === t.laptopId || inspectTableId === t.laptopId;
            return (
              <button
                key={t.laptopId}
                type="button"
                onClick={() => glideToTable(t.laptopId, true)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isNear
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.index}. {t.label.replace(' LAPTOP', '')}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('component-library')}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-700 hover:text-violet-700 text-xs font-sans font-semibold shadow-sm backdrop-blur-md transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Katalog 3D</span>
          </button>

          <button
            type="button"
            onClick={() => setShowControlsGuide((prev) => !prev)}
            title="Panduan Kontrol"
            className={`p-2 rounded-xl border shadow-sm backdrop-blur-md transition-all cursor-pointer ${
              showControlsGuide
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. HOVER TOOLTIP ON 3D PIN */}
      {hoveredInfo && (
        <div className="hidden lg:flex absolute top-16 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-xl bg-white/95 border border-emerald-400 shadow-lg pointer-events-none items-center gap-2 text-xs">
          <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-mono font-bold text-[10px] flex items-center justify-center">
            {hoveredInfo.pin.pinNumber}
          </span>
          <span className="font-display font-bold text-slate-900">
            {getComponentLearning(hoveredInfo.pin.componentKey || hoveredInfo.pin.threeType).title}
          </span>
          <span className="text-[11px] font-mono text-emerald-700">Klik untuk info</span>
        </div>
      )}

      {/* 4. SIMPLE INITIAL CONTROLS GUIDE (Non-blocking card) */}
      {showControlsGuide && !selectedComponent && (
        <div className="absolute top-16 left-4 z-20 max-w-xs rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 p-4 shadow-xl animate-fade-slide-up">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Panduan Ruang VR</span>
            </span>
            <button
              type="button"
              onClick={() => setShowControlsGuide(false)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs text-slate-700 font-sans">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex gap-1 shrink-0 font-mono text-[10px] font-bold">
                {['W', 'A', 'S', 'D'].map((k) => (
                  <span
                    key={k}
                    className="w-5 h-5 rounded bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <span>Berjalan mendekati meja kayu</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="inline-flex gap-1 shrink-0 font-mono text-[10px] font-bold">
                {['Q', 'E'].map((k) => (
                  <span
                    key={k}
                    className="w-5 h-5 rounded bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <span>Turun / naik ketinggian kamera</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px] font-bold text-slate-800 shrink-0">
                Drag Mouse
              </span>
              <span>Arahkan pandangan sekitar</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-700 shrink-0">
                Klik Pin V
              </span>
              <span>Lihat fungsi &amp; video komponen</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowControlsGuide(false)}
            className="mt-3 w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-all"
          >
            Mulai Jelajahi
          </button>
        </div>
      )}

      {/* 5. PROXIMITY INTERACTION DOCK (Appears when near or inspecting one of the 3 tables) */}
      {activeTable && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-2xl flex flex-col items-center gap-2 pointer-events-none">
          {/* Quick Component Pill Strip (toggled via View Components) */}
          {showComponentStrip && (
            <div className="pointer-events-auto w-full rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 p-2 shadow-lg flex items-center gap-1.5 overflow-x-auto animate-fade-slide-up">
              {getPinsForLaptop(activeTable.laptopId).map((pin) => {
                const isSel =
                  selectedComponent?.laptopId === activeTable.laptopId &&
                  selectedComponent?.pin.pinNumber === pin.pinNumber;
                const compInfo = getComponentLearning(pin.componentKey || pin.threeType);
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => selectComponent(activeTable.laptopId, pin, false)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      isSel
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">#{pin.pinNumber}</span>
                    <span>{compInfo.title.split(' (')[0]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Table Interaction Bar */}
          <div className="pointer-events-auto w-full rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 px-3.5 py-2.5 shadow-xl flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-xs sm:text-sm font-display font-bold text-slate-900 truncate">
                  {activeTable.label}
                </span>
              </div>
              <span className="text-[11px] font-sans text-slate-500 block truncate">
                {activeTable.alias} • {activeTable.shortDesc}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => glideToTable(activeTable.laptopId, false)}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Explore Laptop</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowComponentStrip((prev) => !prev);
                  glideToTable(activeTable.laptopId, false);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                  showComponentStrip
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-white hover:bg-violet-50 border-slate-300 text-slate-700 hover:text-violet-700'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>View Components</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectLaptop?.(activeTable.laptopId)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                title="Buka tampilan bedah motherboard 360° penuh"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Bedah 360°</span>
              </button>

              {activeTableLearning && (
                <a
                  href={getYoutubeUrl(activeTableLearning)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-sans font-semibold inline-flex items-center gap-1 transition-all active:scale-95"
                  title="Tonton video kategori laptop di YouTube"
                >
                  <Youtube className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Video</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. CAMERA HEIGHT & ANGLE CONTROL WIDGET (Desktop & Mobile) */}
      <div className="absolute left-3 sm:left-4 bottom-24 lg:bottom-5 z-20 flex flex-col gap-1.5 p-2 rounded-2xl bg-white/92 backdrop-blur-md border border-slate-200 shadow-lg w-36 sm:w-40">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
            Tinggi Kamera
          </span>
          <span className="text-[10px] font-mono font-bold text-emerald-700">
            {camHeight.toFixed(1)}m
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCameraHeightSmooth(camHeight - 0.5)}
            title="Turunkan kamera (Q)"
            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer active:scale-90 transition-all shrink-0"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={MIN_CAM_Y}
            max={MAX_CAM_Y}
            step={0.1}
            value={camHeight}
            onChange={(e) => setCameraHeightSmooth(parseFloat(e.target.value))}
            aria-label="Ketinggian Kamera VR"
            className="w-full accent-emerald-600 cursor-pointer h-1.5"
          />

          <button
            type="button"
            onClick={() => setCameraHeightSmooth(camHeight + 0.5)}
            title="Naikkan kamera (E)"
            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer active:scale-90 transition-all shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 pt-0.5">
          {[
            { label: 'Rendah', y: 3.1, pitch: -0.14 },
            { label: 'Normal', y: 4.35, pitch: -0.2 },
            { label: 'Atas', y: 6.1, pitch: -0.58 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setCameraHeightSmooth(preset.y, preset.pitch)}
              className={`py-1 rounded-md text-[10px] font-sans font-semibold transition-all cursor-pointer ${
                Math.abs(camHeight - preset.y) < 0.35
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7. TOUCH / MOBILE WALKING D-PAD (Hanya muncul pada layar < lg) */}
      <div className="lg:hidden absolute bottom-24 right-3 z-20 grid grid-cols-3 gap-1 w-28 p-1 rounded-xl bg-white/85 backdrop-blur-md border border-slate-200 shadow-lg">
        <div />
        <button
          type="button"
          onPointerDown={() => holdKey('KeyW', true)}
          onPointerUp={() => holdKey('KeyW', false)}
          onPointerLeave={() => holdKey('KeyW', false)}
          className="h-8 rounded-lg bg-slate-100 active:bg-emerald-600 active:text-white flex items-center justify-center text-slate-700"
          aria-label="Maju"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={() => holdKey('KeyA', true)}
          onPointerUp={() => holdKey('KeyA', false)}
          onPointerLeave={() => holdKey('KeyA', false)}
          className="h-8 rounded-lg bg-slate-100 active:bg-emerald-600 active:text-white flex items-center justify-center text-slate-700"
          aria-label="Kiri"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onPointerDown={() => holdKey('KeyS', true)}
          onPointerUp={() => holdKey('KeyS', false)}
          onPointerLeave={() => holdKey('KeyS', false)}
          className="h-8 rounded-lg bg-slate-100 active:bg-emerald-600 active:text-white flex items-center justify-center text-slate-700"
          aria-label="Mundur"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onPointerDown={() => holdKey('KeyD', true)}
          onPointerUp={() => holdKey('KeyD', false)}
          onPointerLeave={() => holdKey('KeyD', false)}
          className="h-8 rounded-lg bg-slate-100 active:bg-emerald-600 active:text-white flex items-center justify-center text-slate-700"
          aria-label="Kanan"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 7. MINIMALIST VR COMPONENT INFO PANEL (Right side card, tidak menutupi VR) */}
      {selectedComponent && selectedLearning && (
        <div className="absolute top-14 right-3 sm:right-4 bottom-24 sm:bottom-20 w-[calc(100%-1.5rem)] sm:w-84 max-w-[340px] z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 p-4 shadow-2xl flex flex-col justify-between overflow-y-auto animate-fade-slide-up">
          <div className="space-y-3">
            {/* Header Nama Komponen + Tombol Close */}
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white font-mono text-[10px] font-bold">
                    PIN #{selectedComponent.pin.pinNumber}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase truncate">
                    {selectedTableMeta?.label || 'LAPTOP'}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold font-display text-slate-900 leading-tight">
                  {selectedLearning.title}
                </h3>
                <p className="text-[11px] font-mono text-emerald-700 truncate mt-0.5">
                  {selectedComponent.pin.shortName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeComponentPanel}
                title="Tutup Informasi"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Visualisasi Model 3D / Foto Asli */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-100 border-b border-slate-200">
                <span className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                  Visual Komponen
                </span>
                <div className="inline-flex rounded-md bg-white border border-slate-200 p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setPanelVisualMode('3d')}
                    className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                      panelVisualMode === '3d' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelVisualMode('photo')}
                    className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                      panelVisualMode === 'photo' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Foto
                  </button>
                </div>
              </div>
              <div className="h-32 w-full bg-white flex items-center justify-center overflow-hidden">
                {panelVisualMode === '3d' ? (
                  <Component3DViewer
                    type={
                      selectedComponent.pin.threeType ||
                      selectedComponent.pin.componentKey ||
                      'cpu'
                    }
                    laptopId={selectedComponent.laptopId}
                    autoRotate={true}
                    heightClass="h-32"
                    hideControls={true}
                    hideHint={true}
                  />
                ) : (
                  <img
                    src={`/images/components/${
                      selectedComponent.pin.imageName ||
                      `pin-${selectedComponent.pin.pinNumber}.jpg`
                    }`}
                    alt={selectedLearning.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>

            {/* Fungsi Utama (Ringkas & Ramah Pelajar) */}
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 block mb-1">
                Fungsi Utama
              </span>
              <p className="text-xs text-slate-800 font-sans leading-relaxed">
                {selectedLearning.shortFunction}
              </p>
            </div>

            {/* Contoh Penggunaan */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Contoh Penggunaan di Laptop
              </span>
              <p className="text-xs text-slate-700 font-sans leading-relaxed">
                {selectedLearning.usageExample}
              </p>
            </div>

            {/* 2 Spesifikasi Inti */}
            {selectedComponent.pin.specs && (
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {Object.entries(selectedComponent.pin.specs)
                  .slice(0, 2)
                  .map(([k, v]) => (
                    <div key={k} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-[9px] font-mono text-slate-400 block truncate">
                        {k}
                      </span>
                      <span className="font-mono font-semibold text-slate-800 block truncate">
                        {v}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Aksi Bawah: Tonton Video YouTube & Tutup */}
          <div className="pt-3 mt-3 border-t border-slate-200 space-y-2">
            <a
              href={getYoutubeUrl(selectedLearning)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-display font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
            >
              <Youtube className="w-4 h-4" />
              <span>Watch Video (YouTube)</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <button
              type="button"
              onClick={closeComponentPanel}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-sans font-semibold cursor-pointer transition-all"
            >
              Tutup &amp; Lanjut Eksplorasi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
