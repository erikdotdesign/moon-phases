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

const ENV_TEXTURES = [envPx, envNx, envPy, envNy, envPz, envNz];
const CAMERA_CONFIG = { fov: 45, near: 0.1, far: 1000 };
const PLANET_RADIUS = 1;
const LIBRATION = { long: THREE.MathUtils.degToRad(7), lat: THREE.MathUtils.degToRad(6) };

export type MoonOptions = {
  phase?: number;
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

export class MoonViewer {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(CAMERA_CONFIG.fov, 1, CAMERA_CONFIG.near, CAMERA_CONFIG.far);
  private renderer: THREE.WebGLRenderer;

  private composer?: EffectComposer;
  private bloomEffect?: SelectiveBloomEffect;
  private controls?: OrbitControls;
  private sphere?: THREE.Mesh;

  private lightGroup = new THREE.Group();
  private frameId?: number;
  private start = performance.now();

  private phaseListeners: ((phase: number) => void)[] = [];
  private currentPhase = 0;
  private phaseSpeed = 0;
  private baseTilt = 0;

  private showLibration = true;
  private showEnvironment = true;
  private showElevation = true;
  private showBloom = true;

  constructor(private host: HTMLCanvasElement, opts: ViewerOptions = {}) {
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
    this.initLights();

    if (!headless) this.initResizeObserver();
  }

  // === Initialization Helpers ===
  private initCamera(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(5, 1, 0.5);
    this.camera.lookAt(0, 0, 0);
  }

  private initControls(onZoomChange?: (zoom: number) => void) {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, { 
      enableDamping: true, 
      dampingFactor: 0.1, 
      enablePan: false, 
      enableRotate: false,
      enableZoom: true, 
      minDistance: 1.5, 
      maxDistance: 10 
    });
    if (onZoomChange) {
      this.controls.addEventListener("change", () => 
        onZoomChange(this.camera.position.distanceTo(this.controls!.target))
      );
    }
  }

  private initResizeObserver() {
    new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = this.host;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      this.composer?.setSize(w, h);
    }).observe(this.host);
  }

  private initComposer(width: number, height: number) {
    this.composer = new EffectComposer(this.renderer, { multisampling: 4 });
    const renderPass = new RenderPass(this.scene, this.camera);

    this.bloomEffect = new SelectiveBloomEffect(this.scene, this.camera, { 
      mipmapBlur: true, 
      luminanceThreshold: 0.05,
      intensity: 1, 
      radius: 0.6
    });
    const effectPass = new EffectPass(this.camera, this.bloomEffect);

    this.composer.addPass(renderPass);
    this.composer.addPass(effectPass);
    this.composer.setSize(width, height);
  }

  private initLights() {
    this.scene.remove(this.lightGroup);
    this.lightGroup.clear();

    const ambient = new THREE.AmbientLight(0xffffff, 0.05);
    const sun = new THREE.DirectionalLight(0xffffff, 6);
    sun.position.set(5, 3, 5);

    this.lightGroup.add(ambient, sun);
    this.scene.add(this.lightGroup);
  }

  private createEnvironment() {
    this.scene.background = this.showEnvironment 
    ? new THREE.CubeTextureLoader().load(ENV_TEXTURES) 
    : null;
  }

  setZoomLevel(distance: number) {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    this.camera.position.copy(dir.multiplyScalar(-distance));
    this.camera.updateProjectionMatrix();
  }

  // === Public Toggles ===
  toggleEnvironment(enabled: boolean) {
    this.showEnvironment = enabled;
    this.createEnvironment();
  }

  toggleElevation(enabled: boolean) {
    this.showElevation = enabled;
    if (this.sphere) {
      const mat = this.sphere.material as THREE.MeshStandardMaterial;
      mat.bumpScale = enabled ? 0.5 : 0;
      mat.needsUpdate = true;
    }
  }

  toggleBloom(enabled: boolean) {
    this.showBloom = enabled;
    this.applyBloom();
  }

  toggleLibration(enabled: boolean) {
    this.showLibration = enabled;
    this.applyLibration();
  }

  // === Moon & Phase ===
  async setMoon({ phase = 0, textures, tilt = 0, radius = 1 }: MoonOptions) {
    const [map, bumpMap] = await Promise.all([this.loadTexture(textures.map), this.loadTexture(textures.bump)]);
    this.disposeMesh(this.sphere);

    const geom = new THREE.SphereGeometry(PLANET_RADIUS, 128, 128);
    const mat = new THREE.MeshStandardMaterial({ 
      map, 
      roughness: 1, 
      metalness: 0, 
      bumpMap, 
      bumpScale: this.showElevation ? 0.5 : 0 
    });

    this.sphere = new THREE.Mesh(geom, mat);
    this.sphere.userData.radius = radius;
    this.baseTilt = this.degreesToRadians(tilt);
    this.sphere.rotation.x = -this.baseTilt;

    this.scene.add(this.sphere);
    this.setPhase(phase);
    this.applyBloom();
  }

  setPhase(normalized: number) {
    this.currentPhase = THREE.MathUtils.clamp(normalized, 0, 1);
    this.applyLibration();
    this.updatePhaseLights();
  }

  onPhaseUpdate(callback: (phase: number) => void) {
    this.phaseListeners.push(callback);
    return () => (this.phaseListeners = this.phaseListeners.filter(fn => fn !== callback));
  }

  setPhaseSpeed(cyclePerSec: number) {
    this.phaseSpeed = cyclePerSec;
  }

  // === Animation ===
  startLoop() {
    const tick = (time: number) => {
      const dt = (time - this.start) / 1000;
      this.start = time;

      if (this.sphere && this.phaseSpeed) {
        this.currentPhase = (this.currentPhase + this.phaseSpeed * dt) % 1;
        this.updatePhaseLights();
        this.applyLibration();
        this.phaseListeners.forEach(fn => fn(this.currentPhase));
      }

      this.controls?.update();
      this.composer?.render();
      this.frameId = requestAnimationFrame(tick);
    };

    if (!this.frameId) this.frameId = requestAnimationFrame(tick);
  }

  stopLoop(fullStop = false) {
    if (fullStop && this.frameId) cancelAnimationFrame(this.frameId);
    this.frameId = undefined;
    this.phaseSpeed = 0;
  }

  async renderOnce(headless = false): Promise<string> {
    return new Promise((resolve) => {
      if (headless) {
        this.composer?.render();
      }
      requestAnimationFrame(() => {
        resolve(this.renderer.domElement.toDataURL("image/png"));
      });
    });
  }

  // === Helpers ===
  private applyBloom() {
    if (!this.sphere || !this.bloomEffect) return;
    this.showBloom 
    ? this.bloomEffect.selection.add(this.sphere) 
    : this.bloomEffect.selection.delete(this.sphere);
  }

  private applyLibration() {
    if (!this.sphere) return;

    if (this.showLibration) {
      this.sphere.rotation.y = LIBRATION.long * Math.sin(this.currentPhase * Math.PI * 2);
      this.sphere.rotation.x = -this.baseTilt + LIBRATION.lat * Math.sin(this.currentPhase * Math.PI);
    } else {
      this.sphere.rotation.set(-this.baseTilt, 0, 0);
    }
  }

  private updatePhaseLights() {
    const radians = this.currentPhase * Math.PI * 2 - Math.PI;
    this.lightGroup.children.forEach(light => {
      if (light instanceof THREE.DirectionalLight) {
        light.position.set(Math.cos(radians) * 5, 0, Math.sin(radians) * 5);
        light.lookAt(0, 0, 0);
      }
    });
  }

  private degreesToRadians(deg: number) { return deg * Math.PI / 180; }

  private loadTexture(url?: string) {
    if (!url) return Promise.resolve<THREE.Texture | undefined>(undefined);
    return new Promise<THREE.Texture>((resolve, reject) => {
      new THREE.TextureLoader().load(url, tex => { tex.colorSpace = THREE.SRGBColorSpace; resolve(tex); }, undefined, reject);
    });
  }

  private disposeMesh(mesh?: THREE.Mesh) {
    if (!mesh) return;
    (mesh.material as THREE.Material).dispose();
    mesh.geometry.dispose();
    this.scene.remove(mesh);
  }
}