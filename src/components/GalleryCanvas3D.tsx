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
  wall: number;
  pillar: number;
  slab: number;
  edge: number;
  edgeActive: number;
  skylight: number;
  particle: number;
  beamColor: number;
  beamOpacity: number;
}

const DARK_PALETTE: Palette3D = {
  bg: 0x070707,
  invBg: 0xf4f4f0,
  floor: 0x111111,
  wall: 0x0c0c0c,
  pillar: 0x171717,
  slab: 0x1a1a1a,
  edge: 0x6a6a66,
  edgeActive: 0xf5f5f2,
  skylight: 0xf5f5f2,
  particle: 0xdcdcd6,
  beamColor: 0xf5f5f2,
  beamOpacity: 0.085,
};

const LIGHT_PALETTE: Palette3D = {
  bg: 0xf4f4f0,
  invBg: 0x080808,
  floor: 0xe6e6df,
  wall: 0xededdf,
  pillar: 0xd8d8d0,
  slab: 0xffffff,
  edge: 0x6b6b66,
  edgeActive: 0x080808,
  skylight: 0x080808,
  particle: 0x3a3a36,
  beamColor: 0x080808,
  beamOpacity: 0.045,
};

// Procedural concrete/stone slab roughness & subtle tonal texture (no grid slop)
function createArchitecturalFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(0, 0, size, size);

    // Subtle stone grain
    for (let i = 0; i < 4200; i++) {
      const x = (i * 197) % size;
      const y = (i * 353) % size;
      const shade = 124 + ((i * 29) % 30);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Large architectural terrazzo joint seams (only 2 wide slabs per tile)
    ctx.strokeStyle = "#626262";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, 0);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, size);
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(26, 16);
  return tex;
}

// Custom GLSL: Liquid-Monochrome Topographic Sculpture (Atrium Core)
const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uImpulse;
  uniform vec2 uPointer;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  // Compact 3D trigonometric sculptural displacement (zero external deps, 60fps)
  float sculptNoise(vec3 p, float t) {
    float n1 = sin(p.x * 2.4 + t * 0.9) * cos(p.y * 2.1 - t * 0.7) * sin(p.z * 2.3 + t * 0.6);
    float n2 = sin(p.x * 5.2 - t * 1.1 + p.z * 3.1) * cos(p.y * 4.8 + t * 0.8) * 0.35;
    float ridge = abs(sin((p.x + p.y - p.z) * 3.2 + t * 0.5)) * 0.22;
    return n1 * 0.55 + n2 + ridge;
  }

  void main() {
    vec3 dir = normalize(position);
    float pointerPull = dot(dir.xy, uPointer) * 0.14;
    float amp = 0.24 + uImpulse * 0.18;
    float n = sculptNoise(dir * 1.35, uTime);
    float baseDisp = n * amp;
    float disp = baseDisp + pointerPull;
    vec3 displaced = position + normal * disp;

    // Approximate perturbed normal via finite offsets for crisp Fresnel + specular
    float eps = 0.04;
    vec3 tangent = normalize(abs(dir.y) < 0.9 ? cross(dir, vec3(0.0, 1.0, 0.0)) : cross(dir, vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(dir, tangent));
    float dT = sculptNoise((dir + tangent * eps) * 1.35, uTime) * amp;
    float dB = sculptNoise((dir + bitangent * eps) * 1.35, uTime) * amp;
    vec3 pNormal = normalize(normal - tangent * ((dT - baseDisp) / eps) * 0.45 - bitangent * ((dB - baseDisp) / eps) * 0.45);

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * pNormal);
    vDisp = disp;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L1 = normalize(vec3(0.4, 0.85, 0.55));
    vec3 L2 = normalize(vec3(-0.7, 0.25, -0.6));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);

    // Architectural topographic contour bands across the liquid-obsidian monochrome relief
    float contourWave = abs(fract((vDisp * 8.5 + vWorldPos.y * 2.2) - uTime * 0.08) - 0.5);
    float contourLine = smoothstep(0.048, 0.011, contourWave) * 0.92;

    float shade = clamp(diff1 * 0.22 + diff2 * 0.14 + spec * 0.92 + fresnel * 0.94 + contourLine, 0.0, 1.0);
    vec3 col = mix(uBaseColor, uRimColor, shade);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Custom GLSL: Volumetric Architectural Light Shaft
const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float verticalFade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.45);
    float alpha = verticalFade * edgeSoft * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

// Custom GLSL: Exhibition Project Screen (silver-gelatin monochrome -> sharp focus on active/hover)
const SCREEN_VERTEX_SHADER = /* glsl */ `
  uniform float uHover;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle physical tension bow when focused or hovered
    float bow = sin(uv.x * 3.14159) * sin(uv.y * 3.14159) * 0.06 * uHover;
    float ripple = sin(uv.x * 8.0 + uTime * 2.2) * 0.008 * uHover;
    pos.z += bow + ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SCREEN_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFocus;
  varying vec2 vUv;
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float luma = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
    // Inactive monoliths show architectural silver-gelatin monochrome; active reveals crisp full depth
    vec3 mono = vec3(pow(clamp(luma, 0.0, 1.0), 1.1) * 0.76);
    vec3 focused = mix(vec3(luma), tex.rgb, 0.65) * 1.05;
    vec3 finalColor = mix(mono, focused, uFocus);
    // Subtle dark vignette at frame edges
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float vig = 1.0 - smoothstep(0.84, 1.08, max(edge.x, edge.y)) * 0.16;
    gl_FragColor = vec4(finalColor * vig, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Custom GLSL: Studio Interactive Signal / Topology Field (morphs per active stack: Web / Backend / IoT)
const SIGNAL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMode;
  varying float vElev;
  void main() {
    vec3 pos = position;
    // Mode 0 (Web): crisp orthogonal grid waves
    float mWeb = (sin(pos.x * 2.2 + uTime) + cos(pos.y * 2.2 - uTime * 0.8)) * 0.16;
    // Mode 1 (Backend): stepped terrace layers
    float mBack = floor(sin(pos.x * 1.6 + uTime * 0.7) * 3.0) * 0.08 + cos(pos.y * 2.8) * 0.08;
    // Mode 2 (IoT): radial concentric signal pulse
    float dist = length(pos.xy);
    float mIot = sin(dist * 4.2 - uTime * 2.6) * exp(-dist * 0.24) * 0.34;

    float w0 = clamp(1.0 - abs(uMode - 0.0), 0.0, 1.0);
    float w1 = clamp(1.0 - abs(uMode - 1.0), 0.0, 1.0);
    float w2 = clamp(1.0 - abs(uMode - 2.0), 0.0, 1.0);
    float elev = mWeb * w0 + mBack * w1 + mIot * w2;
    pos.z += elev;
    vElev = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SIGNAL_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vElev;
  void main() {
    float alpha = clamp(0.38 + abs(vElev) * 2.0, 0.28, 0.94);
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

function createVolumetricBeam(
  topRadius: number,
  bottomRadius: number,
  height: number,
  mat: THREE.ShaderMaterial
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 28, 1, true);
  return new THREE.Mesh(geo, mat);
}

function createArchitecturalArch(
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
    part.add(new THREE.LineSegments(new THREE.EdgesGeometry(part.geometry), edgeMat));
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

    const computeFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      return aspect < 0.85 ? Math.min(68, Math.round(46 + (0.85 - aspect) * 48)) : 46;
    };

    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(container.clientHeight || window.innerHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialPal = liveRef.current.theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
    const bgColor = new THREE.Color(initialPal.bg);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(initialPal.bg, 0.0175);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(computeFov(initW, initH), initW / initH, 0.1, 180);
    const startPose = sampleGalleryCamera(liveRef.current.progress);
    camera.position.set(...startPose.position);
    const currentLookAt = new THREE.Vector3(...startPose.lookAt);
    camera.lookAt(currentLookAt);

    // Dramatic Museum Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(0xf5f5f2, 0x1d1d1d, 0.82);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(16, 26, 18);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.0);
    rimLight.position.set(-22, 14, -30);
    scene.add(rimLight);

    const coreSpot = new THREE.PointLight(0xffffff, 34, 28, 1.35);
    coreSpot.position.set(0, 5.2, -34);
    scene.add(coreSpot);

    const gallerySpot = new THREE.PointLight(0xffffff, 34, 46, 1.25);
    gallerySpot.position.set(-18, 5.2, 2.8);
    scene.add(gallerySpot);

    const studioSpot = new THREE.PointLight(0xffffff, 28, 30, 1.25);
    studioSpot.position.set(STUDIO_CENTER_X, 5.4, 3.2);
    scene.add(studioSpot);

    const pavilionSpot = new THREE.PointLight(0xffffff, 30, 38, 1.2);
    pavilionSpot.position.set(PAVILION_CENTER_X, 6.8, 6);
    scene.add(pavilionSpot);

    // Shared procedural textures & architectural materials
    const floorRoughTex = createArchitecturalFloorTexture();
    const loadedTextures: THREE.Texture[] = [floorRoughTex];

    const floorMat = new THREE.MeshStandardMaterial({
      color: initialPal.floor,
      roughness: 0.42,
      roughnessMap: floorRoughTex,
      bumpMap: floorRoughTex,
      bumpScale: 0.015,
      metalness: 0.24,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      color: initialPal.wall,
      roughness: 0.84,
      metalness: 0.08,
    });
    const pillarMat = new THREE.MeshStandardMaterial({
      color: initialPal.pillar,
      roughness: 0.72,
      metalness: 0.16,
    });
    const slabMat = new THREE.MeshStandardMaterial({
      color: initialPal.slab,
      roughness: 0.52,
      metalness: 0.24,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.68 });
    const activeEdgeMat = new THREE.LineBasicMaterial({ color: initialPal.edgeActive, transparent: true, opacity: 1 });
    const skylightMat = new THREE.MeshBasicMaterial({ color: initialPal.skylight });
    const invPillarMat = new THREE.MeshStandardMaterial({
      color: initialPal.invBg,
      roughness: 0.68,
      metalness: 0.1,
    });
    const invEdgeMat = new THREE.LineBasicMaterial({ color: initialPal.bg, transparent: true, opacity: 0.85 });
    const invRingMat = new THREE.MeshBasicMaterial({ color: initialPal.bg });

    const beamMat = new THREE.ShaderMaterial({
      vertexShader: BEAM_VERTEX_SHADER,
      fragmentShader: BEAM_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(initialPal.beamColor) },
        uOpacity: { value: initialPal.beamOpacity },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });

    // Continuous museum stone floor + architectural recessed back wall
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(185, 110), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(22, 0, -16);
    scene.add(floor);

    // Brutalist back wall behind Karya & Studio (ends cleanly at x=+44 so Pavilion opens into pure sky)
    const galleryBackWall = new THREE.Mesh(new THREE.BoxGeometry(74, 11, 0.8), wallMat);
    galleryBackWall.position.set(7, 5.5, MONOLITH_Z - 3.6);
    scene.add(galleryBackWall);

    // Instanced fluted vertical architectural ribs along the back wall (rhythmic shadow play)
    const wallRibCount = 36;
    const wallRibGeo = new THREE.BoxGeometry(0.18, 9.8, 0.42);
    const wallRibs = new THREE.InstancedMesh(wallRibGeo, pillarMat, wallRibCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < wallRibCount; i++) {
      dummy.position.set(-28 + i * 2.05, 4.9, MONOLITH_Z - 3.1);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wallRibs.setMatrixAt(i, dummy.matrix);
    }
    wallRibs.instanceMatrix.needsUpdate = true;
    scene.add(wallRibs);

    // Flush inlaid floor guiding path (Inside -> Out along X=0, then turning Left -> Right along Z=0.8)
    const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.014, 38), skylightMat);
    railZ.position.set(0, 0.008, -18);
    scene.add(railZ);
    const railX = new THREE.Mesh(new THREE.BoxGeometry(84, 0.014, 0.1), skylightMat);
    railX.position.set(18, 0.008, 0.8);
    scene.add(railX);

    // =========================================================================
    // CHAMBER 01: LIQUID-MONOCHROME SCULPTURAL CORE + BRUTALIST EMERGENCE TUNNEL
    // =========================================================================
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0.55, 1.85, -36);
    scene.add(coreGroup);

    const coreShaderMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uImpulse: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uBaseColor: { value: new THREE.Color(initialPal.bg) },
        uRimColor: { value: new THREE.Color(initialPal.edgeActive) },
      },
    });
    const liquidCoreGeo = new THREE.IcosahedronGeometry(1.18, 24);
    const liquidCore = new THREE.Mesh(liquidCoreGeo, coreShaderMat);
    liquidCore.userData = { kind: "core" };
    coreGroup.add(liquidCore);

    // Precision architectural outer cage + orbital gyro rings + radial degree ticks
    const cageGeo = new THREE.IcosahedronGeometry(1.62, 0);
    const coreCage = new THREE.LineSegments(new THREE.EdgesGeometry(cageGeo), edgeMat);
    coreGroup.add(coreCage);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.015, 12, 110), skylightMat);
    ring1.rotation.x = Math.PI * 0.34;
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.44, 0.011, 12, 110), skylightMat);
    ring2.rotation.y = Math.PI * 0.28;
    ring2.rotation.x = -Math.PI * 0.22;
    coreGroup.add(ring2);

    // Instanced radial architectural ticks orbiting the Core
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.022, 0.14, 0.022);
    const tickRing = new THREE.InstancedMesh(tickGeo, skylightMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const r = 2.22;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.scale.set(1, i % 3 === 0 ? 1.7 : 0.85, 1);
      dummy.updateMatrix();
      tickRing.setMatrixAt(i, dummy.matrix);
    }
    tickRing.instanceMatrix.needsUpdate = true;
    tickRing.rotation.x = Math.PI * 0.18;
    coreGroup.add(tickRing);

    // Circular architectural plinth beneath Core + Dramatic Volumetric Oculus Light Shaft
    const corePlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.85, 0.24, 48), pillarMat);
    corePlinth.position.set(0.55, 0.12, -36);
    corePlinth.add(new THREE.LineSegments(new THREE.EdgesGeometry(corePlinth.geometry), edgeMat));
    scene.add(corePlinth);

    const atriumBeam = createVolumetricBeam(1.1, 3.4, 8.2, beamMat);
    atriumBeam.position.set(0.55, 4.1, -36);
    scene.add(atriumBeam);

    // Receding brutalist sanctuary apse & fluted light-slit backdrop behind the Atrium Core
    const apseWall = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 0.8), wallMat);
    apseWall.position.set(0, 5, -47.2);
    scene.add(apseWall);

    const apseRibCount = 13;
    const apseRibGeo = new THREE.BoxGeometry(0.24, 9.4, 0.55);
    const apseRibs = new THREE.InstancedMesh(apseRibGeo, pillarMat, apseRibCount);
    for (let r = 0; r < apseRibCount; r++) {
      dummy.position.set(-6 + r * 1.0, 4.7, -46.6);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      apseRibs.setMatrixAt(r, dummy.matrix);
    }
    apseRibs.instanceMatrix.needsUpdate = true;
    scene.add(apseRibs);

    // 3 razor-thin vertical architectural light slits carved into the cathedral apse
    for (const sx of [-2.5, 0, 2.5]) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 7.6, 0.08), skylightMat);
      slit.position.set(sx, 3.8, -46.3);
      scene.add(slit);
    }

    // 3 receding sanctuary arches behind the core + flanking stepped monolithic columns
    for (let b = 0; b < 3; b++) {
      const bz = -39.2 - b * 3.1;
      const bw = 6.2 - b * 0.65;
      const bh = 4.9 - b * 0.28;
      const backArch = createArchitecturalArch(bw, bh, 0.28, 0.45, pillarMat, edgeMat);
      backArch.position.set(0, 0, bz);
      scene.add(backArch);
    }
    for (const side of [-1, 1]) {
      const flankCol = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 0.9), pillarMat);
      flankCol.position.set(side * 3.75, 2.7, -36.8);
      flankCol.add(new THREE.LineSegments(new THREE.EdgesGeometry(flankCol.geometry), edgeMat));
      scene.add(flankCol);
    }

    // 9 Monumental Brutalist Emergence Portals forming a deep cathedral tunnel (-Z -> +Z)
    for (let p = 0; p < 9; p++) {
      const t = p / 8;
      const zPos = -33 + p * 3.55;
      const w = 6.0 + t * 7.8;
      const h = 4.6 + t * 2.8;
      const thick = 0.26 + t * 0.24;
      const depth = 0.42 + t * 0.3;
      const arch = createArchitecturalArch(w, h, thick, depth, pillarMat, edgeMat);
      arch.position.set(0, 0, zPos);
      scene.add(arch);
    }

    // Continuous overhead atrium skylight blade
    const atriumSkylight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 42), skylightMat);
    atriumSkylight.position.set(0, 6.4, -24);
    scene.add(atriumSkylight);

    // =========================================================================
    // KINETIC CEILING LOUVERS (Wave gently along Galeri Karya & Studio, ending before open Pavilion)
    // =========================================================================
    const finCount = 28;
    const finGeo = new THREE.BoxGeometry(0.14, 0.56, 8.8);
    const ceilingFins = new THREE.InstancedMesh(finGeo, pillarMat, finCount);
    const finPositionsX: number[] = [];
    for (let i = 0; i < finCount; i++) {
      const fx = -24 + i * 2.45;
      finPositionsX.push(fx);
      dummy.position.set(fx, 5.15, -1.2);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ceilingFins.setMatrixAt(i, dummy.matrix);
    }
    ceilingFins.instanceMatrix.needsUpdate = true;
    scene.add(ceilingFins);

    // =========================================================================
    // CHAMBER 02: SCULPTURAL EXHIBITION MONOLITHS (GLSL Monochrome-to-Focus + Beams)
    // =========================================================================
    const gallerySkylight = new THREE.Mesh(new THREE.BoxGeometry(50, 0.06, 0.18), skylightMat);
    gallerySkylight.position.set(0, 5.4, MONOLITH_Z + 1.1);
    scene.add(gallerySkylight);

    const textureLoader = new THREE.TextureLoader();
    const pickableMeshes: THREE.Object3D[] = [liquidCore];
    const monolithGroups: {
      group: THREE.Group;
      borderMat: THREE.LineBasicMaterial;
      screenMat: THREE.ShaderMaterial;
      baseX: number;
      index: number;
      focusVal: number;
      hoverVal: number;
    }[] = [];

    SELECTED_PROJECTS.forEach((project, idx) => {
      const mx = MONOLITH_X_POSITIONS[idx] ?? idx * 12 - 18;
      const group = new THREE.Group();
      group.position.set(mx, 2.08, MONOLITH_Z);

      // Stepped architectural monolith plinth
      const plinthGeo = new THREE.BoxGeometry(5.1, 3.35, 0.34);
      const plinth = new THREE.Mesh(plinthGeo, slabMat);
      plinth.userData = { kind: "project", index: idx };

      const borderMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.78 });
      plinth.add(new THREE.LineSegments(new THREE.EdgesGeometry(plinthGeo), borderMat));
      group.add(plinth);
      pickableMeshes.push(plinth);

      // Rear architectural fin & stepped stone base pedestal
      const backFin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.9, 1.3), pillarMat);
      backFin.position.set(0, -0.1, -0.78);
      backFin.add(new THREE.LineSegments(new THREE.EdgesGeometry(backFin.geometry), edgeMat));
      group.add(backFin);

      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.44, 0.88), pillarMat);
      pedestal.position.set(0, -1.86, 0.05);
      pedestal.add(new THREE.LineSegments(new THREE.EdgesGeometry(pedestal.geometry), edgeMat));
      group.add(pedestal);

      // GLSL Screen plane textured with real project screenshot
      const tex = textureLoader.load(project.imageSrc);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      loadedTextures.push(tex);

      const screenGeo = new THREE.PlaneGeometry(4.56, 2.85, 16, 10);
      const screenMat = new THREE.ShaderMaterial({
        vertexShader: SCREEN_VERTEX_SHADER,
        fragmentShader: SCREEN_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: tex },
          uFocus: { value: idx === 0 ? 1 : 0 },
          uHover: { value: 0 },
          uTime: { value: 0 },
        },
      });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 0, 0.19);
      screen.userData = { kind: "project", index: idx };
      group.add(screen);
      pickableMeshes.push(screen);

      // Overhead crisp lamp bar + volumetric museum spotlight cone
      const lampBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.08), skylightMat);
      lampBar.position.set(0, 2.02, 0.2);
      group.add(lampBar);

      const spotCone = createVolumetricBeam(0.7, 2.6, 5.2, beamMat);
      spotCone.position.set(mx, 2.7, MONOLITH_Z + 0.55);
      scene.add(spotCone);

      scene.add(group);
      monolithGroups.push({
        group,
        borderMat,
        screenMat,
        baseX: mx,
        index: idx,
        focusVal: idx === 0 ? 1 : 0,
        hoverVal: 0,
      });

      // Architectural bay divider pillar between projects
      if (idx < SELECTED_PROJECTS.length - 1) {
        const divX = mx + 6;
        const bayPillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 1.5), pillarMat);
        bayPillar.position.set(divX, 3.1, MONOLITH_Z - 1.1);
        bayPillar.add(new THREE.LineSegments(new THREE.EdgesGeometry(bayPillar.geometry), edgeMat));
        scene.add(bayPillar);
      }
    });

    // =========================================================================
    // CHAMBER 03: STUDIO PORTRAIT MONOLITH + MORPHING GLSL SIGNAL FIELD + STACK SLABS
    // =========================================================================
    const portraitTex = textureLoader.load(PORTFOLIO_PROFILE.portraitSrc);
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    loadedTextures.push(portraitTex);

    const portraitGroup = new THREE.Group();
    portraitGroup.position.set(STUDIO_CENTER_X - 4.85, 2.08, MONOLITH_Z + 0.25);
    const portraitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.18, 0.28), slabMat);
    portraitFrame.add(new THREE.LineSegments(new THREE.EdgesGeometry(portraitFrame.geometry), activeEdgeMat));
    const portraitImg = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 2.82),
      new THREE.MeshBasicMaterial({ map: portraitTex })
    );
    portraitImg.position.set(0, 0, 0.16);
    const portraitPedestal = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.42, 0.8), pillarMat);
    portraitPedestal.position.set(0, -1.8, 0);
    portraitGroup.add(portraitFrame, portraitImg, portraitPedestal);
    scene.add(portraitGroup);

    const studioBeam = createVolumetricBeam(0.85, 2.4, 5.4, beamMat);
    studioBeam.position.set(STUDIO_CENTER_X - 4.85, 2.8, MONOLITH_Z + 0.55);
    scene.add(studioBeam);

    // Interactive GLSL Signal / Topology Wave Surface spanning the open left Studio stage
    const signalMat = new THREE.ShaderMaterial({
      vertexShader: SIGNAL_VERTEX_SHADER,
      fragmentShader: SIGNAL_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uMode: { value: liveRef.current.activeStackIndex },
        uColor: { value: new THREE.Color(initialPal.edgeActive) },
      },
      wireframe: true,
      transparent: true,
    });
    const signalPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.4, 36, 22), signalMat);
    signalPlane.position.set(STUDIO_CENTER_X - 2.35, 2.18, MONOLITH_Z - 1.6);
    scene.add(signalPlane);

    const stackSlabs: {
      mesh: THREE.Mesh;
      borderMat: THREE.LineBasicMaterial;
      baseZ: number;
      index: number;
    }[] = [];
    for (let s = 0; s < 3; s++) {
      const w = 2.5 + s * 0.32;
      const h = 0.68;
      const slabGeo = new THREE.BoxGeometry(w, h, 0.22);
      const sBorderMat = new THREE.LineBasicMaterial({ color: initialPal.edge, transparent: true, opacity: 0.85 });
      const sMesh = new THREE.Mesh(slabGeo, slabMat);
      const baseZ = MONOLITH_Z - 0.35 + s * 0.45;
      sMesh.position.set(STUDIO_CENTER_X - 0.85, 2.85 - s * 0.92, baseZ);
      sMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), sBorderMat));
      sMesh.userData = { kind: "stack", index: s };
      scene.add(sMesh);
      pickableMeshes.push(sMesh);
      stackSlabs.push({ mesh: sMesh, borderMat: sBorderMat, baseZ, index: s });
    }

    // =========================================================================
    // CHAMBER 04: MONUMENTAL INVERTED COLONNADE PAVILION + KINETIC PRISMS
    // =========================================================================
    const pavilionPortal = createArchitecturalArch(16.2, 6.8, 0.58, 0.9, invPillarMat, invEdgeMat);
    pavilionPortal.position.set(PAVILION_CENTER_X, 0, -2.6);
    scene.add(pavilionPortal);

    // 8 Rhythmic Colonnade Pillars framing the open exterior pavilion
    for (let c = 0; c < 4; c++) {
      for (const side of [-1, 1]) {
        const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 0.42), invPillarMat);
        pCol.position.set(PAVILION_CENTER_X + side * (8.1 + c * 0.22), 3.4, -1.2 + c * 3.1);
        pCol.add(new THREE.LineSegments(new THREE.EdgesGeometry(pCol.geometry), invEdgeMat));
        scene.add(pCol);
      }
    }

    const pavilionSculpture = new THREE.Group();
    pavilionSculpture.position.set(PAVILION_CENTER_X - 6.1, 2.55, 0.6);
    const beaconGeo = new THREE.OctahedronGeometry(0.76, 0);
    const beaconMesh = new THREE.Mesh(beaconGeo, invPillarMat);
    beaconMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(beaconGeo), invEdgeMat));
    const pavRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.018, 12, 80), invRingMat);
    pavRing1.rotation.x = Math.PI * 0.35;
    const pavRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.014, 12, 80), invRingMat);
    pavRing2.rotation.y = Math.PI * 0.4;
    pavilionSculpture.add(beaconMesh, pavRing1, pavRing2);
    scene.add(pavilionSculpture);

    // Right flank companion kinetic sculpture balancing the centered Pavilion ContactDesk
    const pavilionSculptureRight = new THREE.Group();
    pavilionSculptureRight.position.set(PAVILION_CENTER_X + 6.1, 2.55, 0.6);
    const beaconRight = new THREE.Mesh(beaconGeo, invPillarMat);
    beaconRight.add(new THREE.LineSegments(new THREE.EdgesGeometry(beaconGeo), invEdgeMat));
    const pavRing3 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.018, 12, 80), invRingMat);
    pavRing3.rotation.x = -Math.PI * 0.35;
    pavilionSculptureRight.add(beaconRight, pavRing3);
    scene.add(pavilionSculptureRight);

    // =========================================================================
    // ATMOSPHERIC MONOCHROME SPATIAL PARTICLES (900 drifting depth motes)
    // =========================================================================
    const particleCount = 900;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = -32 + Math.random() * 106;
      pPositions[i * 3 + 1] = 0.25 + Math.random() * 6.4;
      pPositions[i * 3 + 2] = -42 + Math.random() * 60;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: initialPal.particle,
      size: 0.065,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const dustField = new THREE.Points(pGeo, pMat);
    scene.add(dustField);

    // =========================================================================
    // INTERACTION: POINTER PARALLAX, DRAG-TO-ORBIT, CLICK IMPULSE, RAYCASTING
    // =========================================================================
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
      spinImpulse = 1.1;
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
        userYaw += dx * 0.0085;
        userPitch = Math.max(-0.9, Math.min(0.9, userPitch + dy * 0.0065));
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
        spinImpulse = 1.8;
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
        spinImpulse = 1.9;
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

    // =========================================================================
    // ANIMATION LOOP
    // =========================================================================
    let rafId = 0;
    let disposed = false;
    let isHidden = document.hidden;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothedProgress = liveRef.current.progress;
    let smoothedStackMode = liveRef.current.activeStackIndex;
    const targetCamPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();
    const tmpBaseColor = new THREE.Color();
    const tmpInvColor = new THREE.Color();
    let appliedTheme: ResolvedTheme | null = null;

    const applyThemeMaterials = (t: ResolvedTheme) => {
      const pal = t === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
      floorMat.color.setHex(pal.floor);
      wallMat.color.setHex(pal.wall);
      pillarMat.color.setHex(pal.pillar);
      slabMat.color.setHex(pal.slab);
      edgeMat.color.setHex(pal.edge);
      activeEdgeMat.color.setHex(pal.edgeActive);
      skylightMat.color.setHex(pal.skylight);
      invPillarMat.color.setHex(pal.invBg);
      invEdgeMat.color.setHex(pal.bg);
      invRingMat.color.setHex(pal.bg);
      pMat.color.setHex(pal.particle);
      coreShaderMat.uniforms.uBaseColor.value.setHex(pal.bg);
      coreShaderMat.uniforms.uRimColor.value.setHex(pal.edgeActive);
      beamMat.uniforms.uColor.value.setHex(pal.beamColor);
      beamMat.uniforms.uOpacity.value = pal.beamOpacity;
      signalMat.uniforms.uColor.value.setHex(pal.edgeActive);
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

      const idleSpeed = state.paused || state.reducedMotion ? 0 : 1;
      elapsed += dt * idleSpeed;

      const damp = state.reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
      smoothedProgress += (state.progress - smoothedProgress) * damp;

      // Invert scene ground/fog smoothly on exit into Pavilion Kontak
      const pal = state.theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
      const invMix = Math.max(0, Math.min(1, (smoothedProgress - 0.86) / 0.11));
      tmpBaseColor.setHex(pal.bg);
      tmpInvColor.setHex(pal.invBg);
      bgColor.copy(tmpBaseColor).lerp(tmpInvColor, invMix);
      fog.color.copy(bgColor);

      // Camera target pose + portrait pullback
      const pose =
        state.focusedProjectIndex !== null
          ? getMonolithFocusPose(state.focusedProjectIndex)
          : sampleGalleryCamera(smoothedProgress);

      const parallaxScale = state.paused || state.reducedMotion ? 0 : 1;
      const portraitPullback = camera.aspect < 0.85 ? (0.85 - camera.aspect) * 6.5 : 0;
      targetCamPos.set(
        pose.position[0] + pointerX * 0.45 * parallaxScale,
        pose.position[1] + pointerY * 0.25 * parallaxScale,
        pose.position[2] + portraitPullback
      );
      targetLookAt.set(
        pose.lookAt[0] + pointerX * 0.26 * parallaxScale,
        pose.lookAt[1] + pointerY * 0.15 * parallaxScale,
        pose.lookAt[2]
      );

      camera.position.lerp(targetCamPos, damp);
      currentLookAt.lerp(targetLookAt, damp);
      camera.lookAt(currentLookAt);

      gallerySpot.position.x = Math.max(-22, Math.min(24, camera.position.x));

      // Update Liquid-Monochrome Core Shader & Orbital Rings
      spinImpulse *= Math.exp(-dt * 3.0);
      coreShaderMat.uniforms.uTime.value = elapsed;
      coreShaderMat.uniforms.uImpulse.value = spinImpulse;
      coreShaderMat.uniforms.uPointer.value.set(pointerX * parallaxScale, pointerY * parallaxScale);

      liquidCore.rotation.y += dt * (0.24 * idleSpeed + spinImpulse * 1.4);
      liquidCore.rotation.x = userPitch + Math.sin(elapsed * 0.6) * 0.12;
      coreGroup.rotation.y += (userYaw - coreGroup.rotation.y) * Math.min(1, dt * 8);
      coreCage.rotation.y -= dt * 0.16 * idleSpeed;
      coreCage.rotation.z += dt * 0.09 * idleSpeed;
      ring1.rotation.z += dt * 0.22 * idleSpeed;
      ring2.rotation.z -= dt * 0.17 * idleSpeed;
      tickRing.rotation.z += dt * 0.1 * idleSpeed;

      // Kinetic Ceiling Louvers wave smoothly as camera moves Left -> Right
      for (let i = 0; i < finCount; i++) {
        const fx = finPositionsX[i];
        const distFromCam = Math.abs(fx - camera.position.x);
        const proximity = Math.exp(-distFromCam * 0.08);
        const wave = Math.sin(fx * 0.22 - elapsed * 0.9) * 0.16 * idleSpeed;
        dummy.position.set(fx, 5.15 + proximity * 0.24, -1.2);
        dummy.rotation.set(0, 0, wave + proximity * 0.22 * (fx < camera.position.x ? -1 : 1));
        dummy.scale.set(1, 1 + proximity * 0.22, 1);
        dummy.updateMatrix();
        ceilingFins.setMatrixAt(i, dummy.matrix);
      }
      ceilingFins.instanceMatrix.needsUpdate = true;

      // Chamber 02 Monoliths: GLSL monochrome-to-focus reveal + physical forward glide
      const activeIdx =
        state.focusedProjectIndex !== null
          ? state.focusedProjectIndex
          : resolveNearestProjectIndex(smoothedProgress);

      for (const m of monolithGroups) {
        const isActive = m.index === activeIdx || m.index === hoveredProjectIdx;
        const isHovered = m.index === hoveredProjectIdx || m.index === state.focusedProjectIndex;
        m.focusVal += ((isActive ? 1 : 0) - m.focusVal) * damp;
        m.hoverVal += ((isHovered ? 1 : 0) - m.hoverVal) * damp;
        m.screenMat.uniforms.uFocus.value = m.focusVal;
        m.screenMat.uniforms.uHover.value = m.hoverVal;
        m.screenMat.uniforms.uTime.value = elapsed;

        const targetZ = MONOLITH_Z + (isActive ? 0.78 : 0);
        const targetRotY = m.index === activeIdx ? 0 : m.index < activeIdx ? 0.16 : -0.16;
        m.group.position.z += (targetZ - m.group.position.z) * damp;
        m.group.rotation.y += (targetRotY - m.group.rotation.y) * damp;
        m.borderMat.color.setHex(isActive ? pal.edgeActive : pal.edge);
        m.borderMat.opacity = isActive ? 1 : 0.65;
      }

      // Chamber 03: Stack Slabs expand Inside -> Out + Signal Wave morphs smoothly
      const highlightStack = hoveredStackIdx !== null ? hoveredStackIdx : state.activeStackIndex;
      smoothedStackMode += (highlightStack - smoothedStackMode) * damp;
      signalMat.uniforms.uMode.value = smoothedStackMode;
      signalMat.uniforms.uTime.value = elapsed;

      for (const s of stackSlabs) {
        const isExpanded = s.index === highlightStack;
        const targetZ = s.baseZ + (isExpanded ? 1.65 : 0);
        const targetScale = isExpanded ? 1.07 : 1.0;
        s.mesh.position.z += (targetZ - s.mesh.position.z) * damp;
        s.mesh.scale.x += (targetScale - s.mesh.scale.x) * damp;
        s.borderMat.color.setHex(isExpanded ? pal.edgeActive : pal.edge);
        s.borderMat.opacity = isExpanded ? 1 : 0.62;
      }

      // Chamber 04 Pavilion sculpture breathing rotation
      beaconMesh.rotation.y += dt * 0.32 * idleSpeed;
      beaconMesh.rotation.x += dt * 0.14 * idleSpeed;
      pavRing1.rotation.z += dt * 0.2 * idleSpeed;
      pavRing2.rotation.z -= dt * 0.15 * idleSpeed;
      beaconRight.rotation.y -= dt * 0.28 * idleSpeed;
      beaconRight.rotation.x += dt * 0.12 * idleSpeed;
      pavRing3.rotation.z -= dt * 0.18 * idleSpeed;

      // Subtle atmospheric dust drift
      dustField.rotation.y = Math.sin(elapsed * 0.06) * 0.02;
      dustField.position.y = Math.sin(elapsed * 0.25) * 0.12;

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
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Points
        ) {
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
