import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { EffectComposer, EffectPass, RenderPass, SelectiveBloomEffect } from "postprocessing";

import { TextureMap } from "./moon";

// Environment textures
import envNx from "./textures/environment/nx.webp";
import envNy from "./textures/environment/ny.webp";
import envNz from "./textures/environment/nz.webp";
import envPx from "./textures/environment/px.webp";
import envPy from "./textures/environment/py.webp";
import envPz from "./textures/environment/pz.webp";
import { MoonPhase } from "./moonStateReducer";

const ENVIRONMENT_TEXTURES = [envPx, envNx, envPy, envNy, envPz, envNz];
const CAMERA_FOV = 45;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 1000;
const PLANET_RADIUS = 1;
const LIBRATION_LONG = THREE.MathUtils.degToRad(7); // ±7° longitude
const LIBRATION_LAT  = THREE.MathUtils.degToRad(6); // ±6° latitude

export type MoonOptions = {
  phase?: number, // MoonPhase;
  textures: TextureMap;
  radius?: number;
  tilt?: number;
  phaseSpeed?: number;
};

export interface ViewerOptions {
  headless?: boolean;
  width?: number;
  height?: number;
  environment?: boolean;
  elevation?: boolean;
  bloom?: boolean;
  controls?: boolean;
  onZoomChange?: (zoom: number) => void;
}

const MoonShader = {
  uniforms: {
    map: { value: null },       // base color
    bumpMap: { value: null },   // bump texture
    bumpScale: { value: 0.05 }, // how strong the bump is
    phase: { value: 0.0 },      // 0–2π
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;

    uniform sampler2D bumpMap;
    uniform float bumpScale;

    void main() {
      vUv = uv;

      // Sample bump map
      float bump = texture2D(bumpMap, uv).r;
      
      // Perturb normal in local space
      vec3 displacedNormal = normalize(normal + normal * bump * bumpScale);
      vNormal = normalize(normalMatrix * displacedNormal);

      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D map;
    uniform float phase;

    varying vec2 vUv;
    varying vec3 vNormal;

    void main() {
      vec3 texColor = texture2D(map, vUv).rgb;

      // Compute light direction based on phase
      vec3 lightDir = normalize(vec3(cos(phase - 1.5708), 0.0, sin(phase - 1.5708)));

      float lighting = dot(normalize(vNormal), lightDir);

      // Smooth edge for crescent/moon phases
      float mask = smoothstep(-0.05, 0.05, lighting);

      gl_FragColor = vec4(texColor * mask, 1.0);
    }
  `
};

export class MoonViewer {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, CAMERA_NEAR, CAMERA_FAR);
  private renderer: THREE.WebGLRenderer;

  private composer?: EffectComposer;
  private bloomEffect?: SelectiveBloomEffect;

  private sphere?: THREE.Mesh;
  private controls?: OrbitControls;

  private frameId?: number;
  private start = performance.now();

  private phaseListeners: ((phase: number) => void)[] = [];

  private currentPhase = 0;
  private phaseSpeed = 0;
  private baseTilt: number = 0;
  private showEnvironment = true;
  private showElevation = true;
  private showBloom = true;

  private lightGroup = new THREE.Group();

  constructor(host: HTMLCanvasElement, opts: ViewerOptions = {}) {
    const {
      headless = false,
      width = host.clientWidth,
      height = host.clientHeight,
      environment = true,
      controls = true,
      onZoomChange
    } = opts;

    this.renderer = new THREE.WebGLRenderer({
      canvas: host,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);

    this.initCamera(width, height);
    if (controls && !headless) this.initControls(onZoomChange);
    if (environment) this.createEnvironment();

    this.initComposer(width, height);
    this.setLightMode();

    if (!headless) this.initResizeObserver(host);
  }

  // === Initialization ===
  private initCamera(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(5, 1, 0.5);
    this.camera.lookAt(0, 0, 0);
  }

  private initControls(onZoomChange?: (zoom: number) => void) {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 10;
    
    if (onZoomChange) {
      this.controls.addEventListener("change", () => {
        const zoom = this.camera.position.distanceTo(this.controls!.target);
        onZoomChange(zoom);
      });
    }
  }

  private initResizeObserver(host: HTMLCanvasElement) {
    const onResize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      this.composer?.setSize(w, h);
    };
    new ResizeObserver(onResize).observe(host);
  }

  setZoomLevel(distance: number) {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    this.camera.position.copy(dir.multiplyScalar(-distance));
    this.camera.updateProjectionMatrix();
  }

  private initComposer(width: number, height: number) {
    this.composer = new EffectComposer(this.renderer, { multisampling: 4 });
    const renderPass = new RenderPass(this.scene, this.camera);

    this.bloomEffect = new SelectiveBloomEffect(this.scene, this.camera, {
      mipmapBlur: true,
      luminanceThreshold: 0.0,
      intensity: 2.0,
      radius: 0.5,
    });

    const effectPass = new EffectPass(this.camera, this.bloomEffect);
    this.composer.addPass(renderPass);
    this.composer.addPass(effectPass);
    this.composer.setSize(width, height);
  }

  setLightMode() {
    this.scene.remove(this.lightGroup);
    this.lightGroup.clear();

    const ambient = new THREE.AmbientLight(0xffffff, 1.5);
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(5, 3, 5);
    this.lightGroup.add(ambient, key);

    this.scene.add(this.lightGroup);
  }

  setPhase(normalized: number) {
    this.currentPhase = THREE.MathUtils.clamp(normalized, 0, 1);
    if (!this.sphere) return;

    const radians = this.currentPhase * Math.PI * 2;
    (this.sphere.material as THREE.ShaderMaterial).uniforms.phase.value = radians;

    this.sphere.rotation.y = LIBRATION_LONG * Math.sin(radians);
    this.sphere.rotation.x = this.baseTilt * -1 + LIBRATION_LAT * Math.sin(radians / 2);
  }

  onPhaseUpdate(callback: (phase: number) => void) {
    this.phaseListeners.push(callback);
    return () => {
      this.phaseListeners = this.phaseListeners.filter(fn => fn !== callback);
    };
  }

  private createEnvironment() {
    const loader = new THREE.CubeTextureLoader();
    this.scene.background = loader.load(ENVIRONMENT_TEXTURES);
  }

  toggleEnvironment(show: boolean) {
    this.showEnvironment = show;
    this.scene.background = show ? new THREE.CubeTextureLoader().load(ENVIRONMENT_TEXTURES) : null;
  }

  toggleElevation(enabled: boolean) {
    this.showElevation = enabled;

    // Update existing sphere if it’s using a bump map
    if (this.sphere) {
      const mat = this.sphere.material as THREE.MeshPhongMaterial;
      if (mat.bumpMap) {
        // Use radius stored in userData or fallback to 1
        const r = (this.sphere.userData.radius as number) ?? 1;
        mat.bumpScale = enabled ? r / 350 : 0;
        mat.needsUpdate = true;
      }
    }
  }

  toggleBloom(enabled: boolean) {
    this.showBloom = enabled;

    if (this.sphere && this.bloomEffect) {
      if (enabled) {
        this.bloomEffect.selection.add(this.sphere);
      } else {
        this.bloomEffect.selection.delete(this.sphere);
      }
    }
  }

  private degreesToRadians(deg: number) {
    return (Math.PI * deg) / 180;
  }

  private async loadTexture(url?: string) {
    if (!url) return undefined;
    return new Promise<THREE.Texture>((resolve, reject) => {
      new THREE.TextureLoader().load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          resolve(tex);
        },
        undefined,
        reject
      );
    });
  }

  private disposeAndRemove(mesh?: THREE.Mesh) {
    if (!mesh) return;
    (mesh.material as THREE.Material).dispose();
    (mesh.geometry as THREE.BufferGeometry).dispose();
    this.scene.remove(mesh);
  }

  async setMoon(opts: MoonOptions) {
    const { phase = 0, textures, tilt = 0, radius = 1 } = opts;

    const [baseTex, bumpTex] =
      await Promise.all([
        this.loadTexture(textures.map),
        this.loadTexture(textures.bump)
      ]);

    this.disposeAndRemove(this.sphere);

    const geom = new THREE.SphereGeometry(PLANET_RADIUS, 96, 96);
    const mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(MoonShader.uniforms),
      vertexShader: MoonShader.vertexShader,
      fragmentShader: MoonShader.fragmentShader,
    });
    mat.uniforms.map.value = baseTex;

    this.sphere = new THREE.Mesh(geom, mat);
    this.sphere.userData.radius = radius;
    this.baseTilt = this.degreesToRadians(tilt);
    this.sphere.rotation.x = this.baseTilt * -1;
    this.scene.add(this.sphere);

    this.setPhase(phase);

    if (this.showBloom && this.bloomEffect) {
      this.bloomEffect.selection.add(this.sphere);
    }
  }

  // === Animation ===
  setPhaseSpeed(radPerSec: number) {
    this.phaseSpeed = radPerSec;
  }

  startLoop() {
    const tick = (t: number) => {
      const dt = (t - this.start) / 1000;
      this.start = t;

      if (this.sphere && this.phaseSpeed !== 0) {
        // Advance normalized phase (0–1)
        this.currentPhase += this.phaseSpeed * dt;
        this.currentPhase %= 1;

        const radians = this.currentPhase * Math.PI * 2;

        // --- Update shader phase for lighting ---
        (this.sphere.material as THREE.ShaderMaterial).uniforms.phase.value = radians;

        // --- Libration for Earth view ---
        const librationY = LIBRATION_LONG * Math.sin(radians);      // longitude wobble
        const librationX = LIBRATION_LAT  * Math.sin(radians / 2);  // latitude wobble

        this.sphere.rotation.y = librationY;
        this.sphere.rotation.x = this.baseTilt * -1 + librationX;

        // Notify listeners
        this.phaseListeners.forEach(fn => fn(this.currentPhase));
      }

      this.controls?.update();
      this.composer?.render();
      this.frameId = requestAnimationFrame(tick);
    };

    if (!this.frameId) this.frameId = requestAnimationFrame(tick);
  }

  stopLoop(fullStop = false) {
    if (fullStop && this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = undefined;
    }
    this.phaseSpeed = 0;
  }

  async renderOnce(): Promise<string> {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        this.composer?.render();
        resolve(this.renderer.domElement.toDataURL("image/png"));
      });
    });
  }
};