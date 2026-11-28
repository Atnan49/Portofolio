import { useEffect, useRef } from "react";
import * as THREE from "three";
import { PORTFOLIO_PROFILE, SELECTED_PROJECTS } from "../data/portfolio";
import {
  MONOLITH_X_POSITIONS,
  MONOLITH_Z,
  PAVILION_CENTER_X,
  STUDIO_CENTER_X,
  getMonolithFocusPose,
  resolveChamberFromProgress,
  resolveNearestProjectIndex,
  sampleGalleryCamera,
} from "../utils/galleryState";
import type { ResolvedTheme } from "../utils/theme";

export interface GalleryCanvas3DProps {
  progress: number;
  theme: ResolvedTheme;
  paused: boolean;
  reducedMotion: boolean;
  focusedProjectIndex: number | null;
  activeStackIndex: number;
  resetSignal: number;
  onSelectProject: (index: number) => void;
  onSelectStack: (index: number) => void;
  onReady: () => void;
  onWebGLError: (reason: string) => void;
}

interface Palette3D {
  bg: number;
  invBg: number;
  floor: number;
  pillar: number;
  slab: number;
  edge: number;
  edgeActive: number;
  skylight: number;
}

const DARK_PALETTE: Palette3D = {
  bg: 0x080808,
  invBg: 0xf4f4f0,
  floor: 0x101010,
  pillar: 0x141414,
  slab: 0x161616,
  edge: 0x62625e,
  edgeActive: 0xf5f5f2,
  skylight: 0xf5f5f2,
};

const LIGHT_PALETTE: Palette3D = {
  bg: 0xf4f4f0,
  invBg: 0x080808,
  floor: 0xe7e7e0,
  pillar: 0xdcdcd4,
  slab: 0xffffff,
  edge: 0x767670,
  edgeActive: 0x080808,
  skylight: 0x080808,
};

function createPortalFrame(
  width: number,
  height: number,
  thickness: number,
  depth: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial
): THREE.Group {
  const group = new THREE.Group();
  const sideGeo = new THREE.BoxGeometry(thickness, height, depth);
  const topGeo = new THREE.BoxGeometry(width + thickness * 2, thickness, depth);

  const left = new THREE.Mesh(sideGeo, mat);
  left.position.set(-width / 2 - thickness / 2, height / 2, 0);

  const right = new THREE.Mesh(sideGeo, mat);
  right.position.set(width / 2 + thickness / 2, height / 2, 0);

  const top = new THREE.Mesh(topGeo, mat);
  top.position.set(0, height + thickness / 2, 0);

  for (const part of [left, right, top]) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(part.geometry), edgeMat);
    part.add(edges);
    group.add(part);
  }
  return group;
}

export function GalleryCanvas3D({
  progress,
  theme,
  paused,
  reducedMotion,
  focusedProjectIndex,
  activeStackIndex,
  resetSignal,
  onSelectProject,
  onSelectStack,
  onReady,
  onWebGLError,
}: GalleryCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const liveRef = useRef({
    progress,
    theme,
    paused,
    reducedMotion,
    focusedProjectIndex,
    activeStackIndex,
    onSelectProject,
    onSelectStack,
  });

  liveRef.current = {
    progress,
    theme,
    paused,
    reducedMotion,
    focusedProjectIndex,
    activeStackIndex,
    onSelectProject,
    onSelectStack,
  };

  const resetOrbitRef = useRef<() => void>(() => {});

  useEffect(() => {
    resetOrbitRef.current();
  }, [resetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      onWebGLError("WebGL tidak dapat diinisialisasi pada browser ini.");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialPal = liveRef.current.theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
    const bgColor = new THREE.Color(initialPal.bg);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(initialPal.bg, 0.022);
    scene.fog = fog;

    const computeFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      // Widen FOV slightly on narrow portrait screens so 4.8-unit monoliths stay fully framed.
      return aspect < 0.85 ? Math.min(68, Math.round(46 + (0.85 - aspect) * 48)) : 46;
    };

    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(container.clientHeight || window.innerHeight, 1);
    const camera = new THREE.PerspectiveCamera(computeFov(initW, initH), initW / initH, 0.1, 160);
    const startPose = sampleGalleryCamera(liveRef.current.progress);
    camera.position.set(...startPose.position);
    const currentLookAt = new THREE.Vector3(...startPose.lookAt);
    camera.lookAt(currentLookAt);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(0xf5f5f2, 0x222222, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(14, 22, 18);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.05);
    rimLight.position.set(-18, 12, -26);
    scene.add(rimLight);

    const coreSpot = new THREE.PointLight(0xffffff, 26, 26, 1.4);
    coreSpot.position.set(0, 4.4, -33);
    scene.add(coreSpot);

    const galleryLight = new THREE.PointLight(0xffffff, 28, 48, 1.25);
    galleryLight.position.set(0, 4.8, 3.2);
    scene.add(galleryLight);

    const studioLight = new THREE.PointLight(0xffffff, 24, 28, 1.3);
    studioLight.position.set(STUDIO_CENTER_X, 5.0, 3.0);
    scene.add(studioLight);

    const pavilionLight = new THREE.PointLight(0xffffff, 26, 36, 1.25);
    pavilionLight.position.set(PAVILION_CENTER_X, 6.0, 6);
    scene.add(pavilionLight);

    // Shared materials (updated dynamically on Dark/Light theme change)
    const floorMat = new THREE.MeshStandardMaterial({
      color: initialPal.floor,
      roughness: 0.86,
      metalness: 0.14,
    });
    const pillarMat = new THREE.MeshStandardMaterial({
      color: initialPal.pillar,
      roughness: 0.78,
      metalness: 0.12,
    });
    const slabMat = new THREE.MeshStandardMaterial({
      color: initialPal.slab,
      roughness: 0.65,
      metalness: 0.18,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: initialPal.slab,
      roughness: 0.34,
      metalness: 0.45,
      flatShading: true,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.72 });
    const activeEdgeMat = new THREE.LineBasicMaterial({ color: initialPal.edgeActive, transparent: true, opacity: 1 });
    const skylightMat = new THREE.MeshBasicMaterial({ color: initialPal.skylight });

    const invPillarMat = new THREE.MeshStandardMaterial({
      color: initialPal.invBg,
      roughness: 0.75,
      metalness: 0.08,
    });
    const invEdgeMat = new THREE.LineBasicMaterial({ color: initialPal.bg, transparent: true, opacity: 0.85 });

    // Continuous museum floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(165, 92), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(22, 0, -14);
    scene.add(floor);

    // Chamber 01: Core Atrium (deep inside z = -36 -> emergence portals at -25, -15, -5)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.78, -36);
    scene.add(coreGroup);

    const outerCoreGeo = new THREE.IcosahedronGeometry(1.18, 0);
    const outerCore = new THREE.Mesh(outerCoreGeo, coreMat);
    const outerCoreEdges = new THREE.LineSegments(new THREE.EdgesGeometry(outerCoreGeo), activeEdgeMat);
    outerCore.add(outerCoreEdges);
    outerCore.userData = { kind: "core" };
    coreGroup.add(outerCore);

    const innerCoreGeo = new THREE.OctahedronGeometry(0.62, 0);
    const innerCore = new THREE.Mesh(innerCoreGeo, slabMat);
    innerCore.add(new THREE.LineSegments(new THREE.EdgesGeometry(innerCoreGeo), edgeMat));
    coreGroup.add(innerCore);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.014, 12, 96), skylightMat);
    ring1.rotation.x = Math.PI * 0.36;
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.011, 12, 96), skylightMat);
    ring2.rotation.y = Math.PI * 0.28;
    ring2.rotation.x = -Math.PI * 0.22;
    coreGroup.add(ring2);

    // Architectural skylight bar inside Atrium corridor
    const atriumSkylight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 32), skylightMat);
    atriumSkylight.position.set(0, 5.1, -22);
    scene.add(atriumSkylight);

    // 3 concentric Inside -> Out emergence portals along -Z -> +Z
    const portalConfigs = [
      { z: -26, w: 6.2, h: 4.5, thick: 0.32, depth: 0.55 },
      { z: -16, w: 8.6, h: 5.4, thick: 0.42, depth: 0.65 },
      { z: -6.2, w: 11.4, h: 6.2, thick: 0.5, depth: 0.75 },
    ];
    for (const pc of portalConfigs) {
      const portal = createPortalFrame(pc.w, pc.h, pc.thick, pc.depth, pillarMat, edgeMat);
      portal.position.set(0, 0, pc.z);
      scene.add(portal);
    }

    // Chamber 02: Galeri Karya (4 backlit project monoliths left -> right along X)
    const gallerySkylight = new THREE.Mesh(new THREE.BoxGeometry(46, 0.05, 0.16), skylightMat);
    gallerySkylight.position.set(0, 4.9, MONOLITH_Z + 1.2);
    scene.add(gallerySkylight);

    const textureLoader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const pickableMeshes: THREE.Object3D[] = [outerCore];
    const monolithGroups: {
      group: THREE.Group;
      border: THREE.LineSegments;
      borderMat: THREE.LineBasicMaterial;
      baseX: number;
      index: number;
    }[] = [];

    SELECTED_PROJECTS.forEach((project, idx) => {
      const mx = MONOLITH_X_POSITIONS[idx] ?? idx * 12 - 18;
      const group = new THREE.Group();
      group.position.set(mx, 1.95, MONOLITH_Z);

      const plinthGeo = new THREE.BoxGeometry(4.8, 3.15, 0.24);
      const plinth = new THREE.Mesh(plinthGeo, slabMat);
      plinth.userData = { kind: "project", index: idx };

      const borderMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.78 });
      const border = new THREE.LineSegments(new THREE.EdgesGeometry(plinthGeo), borderMat);
      plinth.add(border);
      group.add(plinth);
      pickableMeshes.push(plinth);

      // Floor pedestal riser beneath monolith
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.36, 0.42), pillarMat);
      pedestal.position.set(0, -1.77, 0);
      group.add(pedestal);

      // Project image texture plane (16:10)
      const tex = textureLoader.load(project.imageSrc);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      loadedTextures.push(tex);

      const screenGeo = new THREE.PlaneGeometry(4.36, 2.72);
      const screenMat = new THREE.MeshBasicMaterial({ map: tex });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 0, 0.13);
      screen.userData = { kind: "project", index: idx };
      group.add(screen);
      pickableMeshes.push(screen);

      // Overhead individual accent bar above each monolith
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.035, 0.06), skylightMat);
      topBar.position.set(0, 1.78, 0.12);
      group.add(topBar);

      scene.add(group);
      monolithGroups.push({ group, border, borderMat, baseX: mx, index: idx });
    });

    // Architectural dividing columns between Karya -> Studio -> Pavilion
    for (const cx of [-25, 26.5, 46.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), pillarMat);
      col.position.set(cx, 3.1, MONOLITH_Z + 0.6);
      col.add(new THREE.LineSegments(new THREE.EdgesGeometry(col.geometry), edgeMat));
      scene.add(col);
    }

    // Chamber 03: Studio Portrait Plate + 3 Outward-Expanding Stack Slabs (x = +36)
    const portraitTex = textureLoader.load(PORTFOLIO_PROFILE.portraitSrc);
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    loadedTextures.push(portraitTex);

    const portraitGroup = new THREE.Group();
    portraitGroup.position.set(STUDIO_CENTER_X - 3.3, 2.05, MONOLITH_Z);
    const portraitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.18, 0.22), slabMat);
    portraitFrame.add(new THREE.LineSegments(new THREE.EdgesGeometry(portraitFrame.geometry), activeEdgeMat));
    const portraitImg = new THREE.Mesh(
      new THREE.PlaneGeometry(2.38, 2.86),
      new THREE.MeshBasicMaterial({ map: portraitTex })
    );
    portraitImg.position.set(0, 0, 0.12);
    portraitGroup.add(portraitFrame, portraitImg);
    scene.add(portraitGroup);

    const stackSlabs: {
      mesh: THREE.Mesh;
      borderMat: THREE.LineBasicMaterial;
      baseZ: number;
      index: number;
    }[] = [];
    for (let s = 0; s < 3; s++) {
      const w = 3.2 + s * 0.45;
      const h = 0.72;
      const slabGeo = new THREE.BoxGeometry(w, h, 0.18);
      const sBorderMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.85 });
      const sMesh = new THREE.Mesh(slabGeo, slabMat);
      const baseZ = MONOLITH_Z - 0.6 + s * 0.45;
      sMesh.position.set(STUDIO_CENTER_X + 2.7, 2.75 - s * 0.92, baseZ);
      sMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), sBorderMat));
      sMesh.userData = { kind: "stack", index: s };
      scene.add(sMesh);
      pickableMeshes.push(sMesh);
      stackSlabs.push({ mesh: sMesh, borderMat: sBorderMat, baseZ, index: s });
    }

    // Chamber 04: Inverted Pavilion Kontak (x = +58, pulls outward to z = +11.5)
    const pavilionPortal = createPortalFrame(14.5, 6.4, 0.55, 0.85, invPillarMat, invEdgeMat);
    pavilionPortal.position.set(PAVILION_CENTER_X, 0, -2.5);
    scene.add(pavilionPortal);

    const beaconGeo = new THREE.OctahedronGeometry(0.92, 0);
    const beaconMesh = new THREE.Mesh(beaconGeo, invPillarMat);
    beaconMesh.position.set(PAVILION_CENTER_X - 4.8, 2.05, 0.8);
    beaconMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(beaconGeo), invEdgeMat));
    scene.add(beaconMesh);

    // Interactive state (pointer parallax, core drag-orbit, click impulse, raycasting)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    let pointerX = 0;
    let pointerY = 0;
    let userYaw = 0;
    let userPitch = 0;
    let spinImpulse = 0;
    let isDraggingCore = false;
    let dragMoved = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let hoveredProjectIdx: number | null = null;
    let hoveredStackIdx: number | null = null;

    resetOrbitRef.current = () => {
      userYaw = 0;
      userPitch = 0;
      spinImpulse = 0.65;
    };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      pointerX = nx;
      pointerY = ny;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      updateNdc(e.clientX, e.clientY);
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      dragMoved = false;
      if (resolveChamberFromProgress(liveRef.current.progress) === "atrium") {
        isDraggingCore = true;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateNdc(e.clientX, e.clientY);
      if (isDraggingCore) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
        userYaw += dx * 0.008;
        userPitch = Math.max(-0.9, Math.min(0.9, userPitch + dy * 0.006));
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, false);
      hoveredProjectIdx = null;
      hoveredStackIdx = null;
      if (hits.length > 0) {
        const meta = hits[0].object.userData;
        if (meta.kind === "project") {
          hoveredProjectIdx = meta.index as number;
          renderer.domElement.style.cursor = "pointer";
          return;
        }
        if (meta.kind === "stack") {
          hoveredStackIdx = meta.index as number;
          renderer.domElement.style.cursor = "pointer";
          return;
        }
        if (meta.kind === "core") {
          renderer.domElement.style.cursor = "grab";
          return;
        }
      }
      renderer.domElement.style.cursor = "default";
    };

    const handlePointerUp = () => {
      if (isDraggingCore && !dragMoved) {
        spinImpulse = 1.4;
      }
      isDraggingCore = false;
    };

    const handleClick = (e: MouseEvent) => {
      if (dragMoved) return;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length === 0) return;
      const meta = hits[0].object.userData;
      if (meta.kind === "project") {
        liveRef.current.onSelectProject(meta.index as number);
      } else if (meta.kind === "stack") {
        liveRef.current.onSelectStack(meta.index as number);
      } else if (meta.kind === "core") {
        spinImpulse = 1.6;
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLError("Konteks WebGL terputus; beralih otomatis ke Mode Baca 2D.");
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("click", handleClick);
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(container.clientHeight || window.innerHeight, 1);
      camera.fov = computeFov(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let rafId = 0;
    let disposed = false;
    let isHidden = document.hidden;
    let lastTime = performance.now();
    let smoothedProgress = liveRef.current.progress;
    const targetCamPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();
    const tmpBaseColor = new THREE.Color();
    const tmpInvColor = new THREE.Color();
    let appliedTheme: ResolvedTheme | null = null;

    const applyThemeMaterials = (t: ResolvedTheme) => {
      const pal = t === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
      floorMat.color.setHex(pal.floor);
      pillarMat.color.setHex(pal.pillar);
      slabMat.color.setHex(pal.slab);
      coreMat.color.setHex(pal.slab);
      edgeMat.color.setHex(pal.edge);
      activeEdgeMat.color.setHex(pal.edgeActive);
      skylightMat.color.setHex(pal.skylight);
      invPillarMat.color.setHex(pal.invBg);
      invEdgeMat.color.setHex(pal.bg);
      appliedTheme = t;
    };

    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (isHidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const state = liveRef.current;

      if (appliedTheme !== state.theme) {
        applyThemeMaterials(state.theme);
      }

      const damp = state.reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
      smoothedProgress += (state.progress - smoothedProgress) * damp;

      // Invert background + fog smoothly as camera glides out into Pavilion Kontak (0.85 -> 1.00)
      const pal = state.theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
      const invMix = Math.max(0, Math.min(1, (smoothedProgress - 0.86) / 0.11));
      tmpBaseColor.setHex(pal.bg);
      tmpInvColor.setHex(pal.invBg);
      bgColor.copy(tmpBaseColor).lerp(tmpInvColor, invMix);
      fog.color.copy(bgColor);

      // Compute camera target pose (either focused monolith or Inside-Out -> Left-to-Right rail)
      const pose =
        state.focusedProjectIndex !== null
          ? getMonolithFocusPose(state.focusedProjectIndex)
          : sampleGalleryCamera(smoothedProgress);

      const parallaxScale = state.paused || state.reducedMotion ? 0 : 1;
      const portraitPullback = camera.aspect < 0.85 ? (0.85 - camera.aspect) * 6.5 : 0;
      targetCamPos.set(
        pose.position[0] + pointerX * 0.42 * parallaxScale,
        pose.position[1] + pointerY * 0.24 * parallaxScale,
        pose.position[2] + portraitPullback
      );
      targetLookAt.set(
        pose.lookAt[0] + pointerX * 0.25 * parallaxScale,
        pose.lookAt[1] + pointerY * 0.14 * parallaxScale,
        pose.lookAt[2]
      );

      camera.position.lerp(targetCamPos, damp);
      currentLookAt.lerp(targetLookAt, damp);
      camera.lookAt(currentLookAt);

      // Keep gallery moving spotlight aligned horizontally with the camera
      galleryLight.position.x = Math.max(-22, Math.min(22, camera.position.x));

      // Animate Core Atrium monolith sculpture (respects Jeda 3D & reducedMotion)
      const idleSpeed = state.paused || state.reducedMotion ? 0 : 1;
      spinImpulse *= Math.exp(-dt * 3.5);
      const rotDelta = dt * (0.28 * idleSpeed + spinImpulse * 1.8);

      outerCore.rotation.y += rotDelta;
      outerCore.rotation.x = userPitch + Math.sin(now * 0.0005) * 0.12 * idleSpeed;
      coreGroup.rotation.y += (userYaw - coreGroup.rotation.y) * Math.min(1, dt * 8);

      innerCore.rotation.y -= rotDelta * 1.4;
      innerCore.rotation.z += dt * 0.18 * idleSpeed;
      ring1.rotation.z += dt * 0.22 * idleSpeed;
      ring2.rotation.z -= dt * 0.16 * idleSpeed;

      beaconMesh.rotation.y += dt * 0.35 * idleSpeed;
      beaconMesh.rotation.x += dt * 0.14 * idleSpeed;

      // Animate Chamber 02 Monoliths (active/nearest steps outward along +Z; neighbors angle slightly)
      const activeIdx =
        state.focusedProjectIndex !== null
          ? state.focusedProjectIndex
          : resolveNearestProjectIndex(smoothedProgress);

      for (const m of monolithGroups) {
        const isActive = m.index === activeIdx || m.index === hoveredProjectIdx;
        const targetZ = MONOLITH_Z + (isActive ? 0.62 : 0);
        const targetRotY = m.index === activeIdx ? 0 : m.index < activeIdx ? 0.16 : -0.16;
        m.group.position.z += (targetZ - m.group.position.z) * damp;
        m.group.rotation.y += (targetRotY - m.group.rotation.y) * damp;
        m.borderMat.color.setHex(isActive ? pal.edgeActive : pal.edge);
        m.borderMat.opacity = isActive ? 1 : 0.65;
      }

      // Animate Chamber 03 Stack Slabs (expanding Inside -> Out along +Z when active/hovered)
      const highlightStack = hoveredStackIdx !== null ? hoveredStackIdx : state.activeStackIndex;
      for (const s of stackSlabs) {
        const isExpanded = s.index === highlightStack;
        const targetZ = s.baseZ + (isExpanded ? 1.55 : 0);
        const targetScale = isExpanded ? 1.06 : 1.0;
        s.mesh.position.z += (targetZ - s.mesh.position.z) * damp;
        s.mesh.scale.x += (targetScale - s.mesh.scale.x) * damp;
        s.borderMat.color.setHex(isExpanded ? pal.edgeActive : pal.edge);
        s.borderMat.opacity = isExpanded ? 1 : 0.62;
      }

      renderer.render(scene, camera);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    onReady();
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      for (const tex of loadedTextures) {
        tex.dispose();
      }
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onReady, onWebGLError]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-full w-full select-none"
      aria-label="Panggung Galeri 3D Monokrom Atnan Septian Wijanarko"
      role="region"
    />
  );
}
