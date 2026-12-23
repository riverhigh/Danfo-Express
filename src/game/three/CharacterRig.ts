import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type CharacterGender = 'male' | 'female';
export type CharacterSocketKey = 'head' | 'chest' | 'rightHand' | 'leftHand';

export interface GLBTemplateEntry {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

export interface CharacterRigOptions {
  gender?: CharacterGender;
  isNPC?: boolean;
  castShadow?: boolean;
}

export interface SocketOffset {
  x: number;
  y: number;
  z: number;
}

/**
 * Local character GLBs bundled in `/public/models/`.
 * Note: `human.glb` (132 joints) and `african_female_model.glb` (32 joints) are rigged
 * static-pose bases with no embedded animation clips or textures; CharacterRig handles
 * missing clips gracefully until animated base GLBs are dropped in.
 */
export const CHARACTER_GLB_PRESETS = {
  maleBase: '/models/human.glb',
  maleWalking: '/models/free_download_athletic_african_man_walking_223.glb',
  femaleBase: '/models/african_female_model.glb',
  femaleAlt: '/models/african_girl.glb',
  femaleWalking: '/models/free_download_attractive_african_woman_236.glb',
} as const;

const gltfLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

const modelCache = new Map<string, GLBTemplateEntry>();
const pendingModelLoads = new Map<string, Promise<GLBTemplateEntry>>();

const textureCache = new Map<string, THREE.Texture>();
const pendingTextureLoads = new Map<string, Promise<THREE.Texture>>();

function isStandardMaterial(mat: THREE.Material): mat is THREE.MeshStandardMaterial {
  return (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial === true;
}

function disposeObjectSubtreeResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((mat) => {
      if (!mat) return;
      if (isStandardMaterial(mat)) {
        mat.map?.dispose();
        mat.normalMap?.dispose();
        mat.roughnessMap?.dispose();
        mat.metalnessMap?.dispose();
        mat.emissiveMap?.dispose();
      }
      mat.dispose();
    });
  });
}

/**
 * Load & cache a GLB template once (with in-flight deduplication) so players and NPCs
 * share geometry and textures in memory.
 */
export async function loadGLBTemplate(url: string): Promise<GLBTemplateEntry> {
  const cached = modelCache.get(url);
  if (cached) return cached;

  const inflight = pendingModelLoads.get(url);
  if (inflight) return inflight;

  const promise = gltfLoader
    .loadAsync(url)
    .then((gltf) => {
      // Normalize materials for warm Lagos daylight/indoor lighting
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          if (isStandardMaterial(mat)) {
            if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
            // Keep clothing/skin matte instead of plastic-shiny
            mat.roughness = Math.max(mat.roughness ?? 0.8, 0.72);
            mat.metalness = Math.min(mat.metalness ?? 0.0, 0.1);
          }
        });
      });

      const entry: GLBTemplateEntry = {
        scene: gltf.scene,
        animations: gltf.animations || [],
      };
      modelCache.set(url, entry);
      pendingModelLoads.delete(url);
      return entry;
    })
    .catch((err) => {
      pendingModelLoads.delete(url);
      throw err;
    });

  pendingModelLoads.set(url, promise);
  return promise;
}

/**
 * Load & cache an outfit/skin texture atlas (with in-flight deduplication).
 */
export async function loadCharacterTexture(url: string): Promise<THREE.Texture> {
  const cached = textureCache.get(url);
  if (cached) return cached;

  const inflight = pendingTextureLoads.get(url);
  if (inflight) return inflight;

  const promise = textureLoader
    .loadAsync(url)
    .then((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false; // Standard for glTF UVs
      textureCache.set(url, tex);
      pendingTextureLoads.delete(url);
      return tex;
    })
    .catch((err) => {
      pendingTextureLoads.delete(url);
      throw err;
    });

  pendingTextureLoads.set(url, promise);
  return promise;
}

/**
 * Clear shared GLB and texture caches to reclaim GPU/CPU memory during full teardown
 * or WebGL context reset.
 */
export function disposeCharacterRigCaches(): void {
  modelCache.forEach((entry) => {
    disposeObjectSubtreeResources(entry.scene);
  });
  modelCache.clear();
  pendingModelLoads.clear();

  textureCache.forEach((tex) => {
    tex.dispose();
  });
  textureCache.clear();
  pendingTextureLoads.clear();
}

/**
 * Stylized semi-realistic rigged character (Player or NPC).
 * Supports Male/Female base GLBs, bone-attached accessories, and smooth animation blending.
 */
export class CharacterRig {
  public readonly gender: CharacterGender;
  public readonly isNPC: boolean;
  public readonly root: THREE.Group;

  public model: THREE.Object3D | null = null;
  public mixer: THREE.AnimationMixer | null = null;
  public actions = new Map<string, THREE.AnimationAction>();
  public activeAction: THREE.AnimationAction | null = null;
  public activeState = 'idle';

  // Bone sockets for modular hair, fila/cap, eyewear, jewelry, etc.
  public sockets = new Map<CharacterSocketKey, THREE.Bone>();
  public attachedItems = new Map<string, THREE.Object3D>();
  public contactShadow: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial> | null = null;

  private readonly allowCastShadow: boolean;
  private ownedMaterials: THREE.Material[] = [];
  private disposed = false;

  constructor({ gender = 'male', isNPC = false, castShadow }: CharacterRigOptions = {}) {
    this.gender = gender;
    this.isNPC = isNPC;
    this.allowCastShadow = castShadow ?? !isNPC;
    this.root = new THREE.Group();
    this.root.name = `Character_${gender}`;
  }

  /**
   * Initialize from a base GLB rig.
   * Expected animation clip names (case-insensitive partial match): idle, walk, run, sit, drive.
   */
  async init(baseGlbUrl?: string): Promise<this> {
    const url =
      baseGlbUrl ||
      (this.gender === 'female' ? CHARACTER_GLB_PRESETS.femaleBase : CHARACTER_GLB_PRESETS.maleBase);
    const template = await loadGLBTemplate(url);

    // Guard against dispose() having been called while the GLB was still loading
    if (this.disposed) return this;

    // Detach any prior model cleanly if re-initialized
    if (this.model) {
      this.mixer?.stopAllAction();
      this.actions.clear();
      this.sockets.clear();
      this.attachedItems.forEach((item) => item.parent?.remove(item));
      this.attachedItems.clear();
      this.ownedMaterials.forEach((mat) => mat.dispose());
      this.ownedMaterials = [];
      this.root.remove(this.model);
      this.model = null;
      this.activeAction = null;
      this.activeState = 'idle';
    }

    this.model = cloneSkinned(template.scene);
    this.root.add(this.model);

    // Subtle silhouette differentiation if sharing a rig
    if (this.gender === 'female') {
      this.model.scale.set(0.95, 0.96, 0.95);
    } else {
      this.model.scale.set(1.0, 1.0, 1.0);
    }

    // Index common Mixamo / glTF bone sockets & configure shadow casting
    this.model.traverse((node) => {
      if ((node as THREE.Bone).isBone) {
        const bone = node as THREE.Bone;
        const n = bone.name.toLowerCase();
        if (n.includes('head') && !n.includes('top') && !this.sockets.has('head')) {
          this.sockets.set('head', bone);
        } else if (
          (n.includes('spine2') || n.includes('chest')) &&
          !this.sockets.has('chest')
        ) {
          this.sockets.set('chest', bone);
        } else if (n.includes('righthand') && !this.sockets.has('rightHand')) {
          this.sockets.set('rightHand', bone);
        } else if (n.includes('lefthand') && !this.sockets.has('leftHand')) {
          this.sockets.set('leftHand', bone);
        }
      }
      if ((node as THREE.Mesh).isMesh) {
        node.castShadow = this.allowCastShadow;
      }
    });

    // Setup animation mixer & actions
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of template.animations) {
      const key = clip.name.toLowerCase();
      const action = this.mixer.clipAction(clip);
      this.actions.set(key, action);
    }

    if (!this.contactShadow) {
      this.addContactShadow();
    }
    this.play('idle', 0);
    return this;
  }

  /**
   * Soft ground shadow so characters look planted on rugs, roads, and floors.
   */
  addContactShadow(): void {
    if (this.contactShadow) {
      this.contactShadow.geometry.dispose();
      this.contactShadow.material.dispose();
      this.root.remove(this.contactShadow);
      this.contactShadow = null;
    }

    const geo = new THREE.CircleGeometry(0.42, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(geo, mat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    this.root.add(shadow);
    this.contactShadow = shadow;
  }

  /**
   * Swap baked outfit texture on a target mesh (e.g., "Body", "Top", "Agbada").
   */
  async setOutfitTexture(meshNameIncludes: string, textureUrl: string): Promise<void> {
    if (!this.model || this.disposed) return;
    const tex = await loadCharacterTexture(textureUrl);
    if (!this.model || this.disposed) return;

    const targetKey = meshNameIncludes.toLowerCase();

    this.model.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (!mesh.name.toLowerCase().includes(targetKey)) return;

      // Clone material once so changing one player's clothes doesn't repaint all NPCs
      const cloneAndApply = (mat: THREE.Material): THREE.Material => {
        const clonedMat = mat.clone();
        if (isStandardMaterial(clonedMat)) {
          clonedMat.map = tex;
          clonedMat.roughness = 0.82;
          clonedMat.metalness = 0.0;
          clonedMat.needsUpdate = true;
        }
        this.ownedMaterials.push(clonedMat);
        return clonedMat;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(cloneAndApply);
      } else if (mesh.material) {
        mesh.material = cloneAndApply(mesh.material);
      }
    });
  }

  /**
   * Attach hair, fila/cap, or accessory GLB to a bone socket.
   */
  async attachToSocket(
    slotName: string,
    socketKey: CharacterSocketKey,
    glbUrl: string,
    offset: SocketOffset = { x: 0, y: 0, z: 0 },
    scale: number = 1
  ): Promise<void> {
    this.detachSlot(slotName);

    const bone = this.sockets.get(socketKey);
    if (!bone) {
      console.warn(`[CharacterRig] Socket "${socketKey}" not found.`);
      return;
    }

    const template = await loadGLBTemplate(glbUrl);
    if (this.disposed) return;

    // Re-check in case another call attached to the same slot while loading
    this.detachSlot(slotName);

    const item = template.scene.clone(true);
    item.position.set(offset.x, offset.y, offset.z);
    item.scale.setScalar(scale);

    item.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        node.castShadow = this.allowCastShadow;
      }
    });

    bone.add(item);
    this.attachedItems.set(slotName, item);
  }

  detachSlot(slotName: string): void {
    const existing = this.attachedItems.get(slotName);
    if (!existing) return;
    existing.parent?.remove(existing);
    this.attachedItems.delete(slotName);
  }

  /**
   * Attach a layered garment mesh/group (e.g., outer agbada drape, fitted gown, ipele shawl)
   * directly to the character rig root or a named bone socket.
   */
  setGarmentLayer(slotName: string, garment: THREE.Object3D, socketKey?: CharacterSocketKey): void {
    this.detachSlot(slotName);
    garment.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        node.castShadow = this.allowCastShadow;
      }
    });
    const parent: THREE.Object3D =
      (socketKey ? this.sockets.get(socketKey) : undefined) || this.model || this.root;
    parent.add(garment);
    this.attachedItems.set(slotName, garment);
  }

  /**
   * Smoothly blend between idle / walk / run / sit / drive.
   */
  play(stateName: string, fadeDuration: number = 0.22): void {
    if (!this.mixer) return;
    const targetKey = stateName.toLowerCase();
    if (this.activeState === targetKey && this.activeAction) return;

    // Match exact or partial clip name (e.g., "mixamo_walk" matches "walk")
    let nextAction = this.actions.get(targetKey);
    if (!nextAction) {
      for (const [k, act] of this.actions.entries()) {
        if (k.includes(targetKey)) {
          nextAction = act;
          break;
        }
      }
    }
    if (!nextAction) return;

    nextAction.reset();
    nextAction.fadeIn(fadeDuration);
    nextAction.play();

    if (this.activeAction && this.activeAction !== nextAction) {
      this.activeAction.fadeOut(fadeDuration);
    }

    this.activeAction = nextAction;
    this.activeState = targetKey;
  }

  /**
   * Call every frame with delta time (seconds) and current ground speed (m/s).
   * Matches stride playback rate so feet do not ice-skate.
   */
  update(delta: number, moveSpeed: number = 0, isSeated: boolean = false): void {
    if (!this.mixer || this.disposed) return;

    const safeDelta = Number.isFinite(delta) ? THREE.MathUtils.clamp(delta, 0, 0.1) : 0;
    const safeSpeed = Number.isFinite(moveSpeed) ? Math.max(0, moveSpeed) : 0;

    if (isSeated) {
      this.play('sit', 0.2);
      this.mixer.timeScale = 1.0;
    } else if (safeSpeed > 3.8) {
      this.play('run', 0.18);
      this.mixer.timeScale = THREE.MathUtils.clamp(safeSpeed / 5.2, 0.75, 1.35);
    } else if (safeSpeed > 0.15) {
      this.play('walk', 0.18);
      this.mixer.timeScale = THREE.MathUtils.clamp(safeSpeed / 1.8, 0.65, 1.35);
    } else {
      this.play('idle', 0.25);
      this.mixer.timeScale = 1.0;
    }

    this.mixer.update(safeDelta);
  }

  /**
   * Safe cleanup on sector unload / disconnect to prevent mobile OOM crashes.
   */
  dispose(): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    this.activeAction = null;

    this.attachedItems.forEach((item) => item.parent?.remove(item));
    this.attachedItems.clear();
    this.sockets.clear();

    this.ownedMaterials.forEach((mat) => mat.dispose());
    this.ownedMaterials = [];

    if (this.contactShadow) {
      this.contactShadow.geometry.dispose();
      this.contactShadow.material.dispose();
      this.root.remove(this.contactShadow);
      this.contactShadow = null;
    }

    if (this.model) {
      this.root.remove(this.model);
      this.model = null;
    }

    this.root.parent?.remove(this.root);
  }
}

export default CharacterRig;
