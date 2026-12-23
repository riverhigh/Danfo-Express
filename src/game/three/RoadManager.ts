import * as THREE from 'three';
import {
  createAsphaltTexture,
  createSignboardTexture,
  createHighwayGantrySignTexture,
  createRoundaboutSignTexture,
  createCurbTexture,
  createStaticDataTexture,
  isSharedCachedTexture,
} from './textures';
import { TrafficLightSystem, TrafficLightTelemetry } from './TrafficLightSystem';
import { WaypointGraph } from './WaypointGraph';
import {
  SMALL_STREET_DISTRICTS,
  findSmallStreetDistrictAt,
  getSmallStreetStatus,
  getRoadTierAt,
  isPointInsideRect,
  RoadTier,
} from './smallStreets';
import { DEFAULT_JUNCTIONS } from '../config';

export type RoadTileType =
  | 'STRAIGHT_EXPRESSWAY'
  | 'T_JUNCTION_RIGHT'
  | 'T_JUNCTION_LEFT'
  | 'FOUR_WAY_INTERSECTION'
  | 'ROUNDABOUT'
  | 'EXPRESSWAY_INTERCHANGE'
  | 'MARKET_SIDE_STREET'
  | 'BUS_STOP_BAY';

export type StreetCorridor = 'MAIN_EXPRESSWAY' | 'RIGHT_MARKET_STREET' | 'LEFT_MARKET_STREET';

export interface RoadTileRecord {
  key: string;
  gridX: number; // 0 = Main Expressway, -1 = Right Side-Street (-18.5m), +1 = Left Side-Street (+18.5m)
  gridZ: number; // 50m tile index along Z
  worldX: number;
  worldZ: number; // Center Z of this 50m tile
  type: RoadTileType;
  streetName: string;
  group: THREE.Group;
  roadSurfaceMesh: THREE.Mesh;
  turnoffBoxes: Array<{
    targetCorridor: StreetCorridor;
    direction: 'LEFT' | 'RIGHT' | 'STRAIGHT' | 'MERGE_MAIN';
    label: string;
    box: THREE.Box3;
  }>;
  inMirrorBuffer: boolean;
  nightPools: THREE.Object3D[];
  lampPositions: Array<{ x: number; y: number; z: number }>;
}

export interface StreetNavigationTelemetry {
  currentTileKey: string;
  currentTileType: RoadTileType;
  currentCorridor: StreetCorridor;
  currentStreetName: string;
  gridX: number;
  gridZ: number;
  activeTilesCount: number;
  mirrorBufferedTilesCount: number;
  despawnedTilesTotal: number;
  upcomingTurnDirection: 'LEFT' | 'RIGHT' | 'BOTH' | 'MERGE_MAIN' | 'STRAIGHT';
  upcomingTurnLabel: string;
  upcomingTurnDistanceM: number;
  raycastGroundHit: boolean;
  roadTier?: RoadTier;
  roadTierLabel?: string;
  trafficLightAhead?: TrafficLightTelemetry | null;
}

/**
 * 4-Part Full Modular Street & Turnoff System (`RoadManager.ts`):
 * [ FRONT SPAWNER (+250m) ] ➔ [ Active Driving Zone ] ➔ [ 150m Mirror Buffer ] ➔ [ Safe Despawn ]
 */
export class RoadManager {
  public static readonly TILE_SIZE = 50; // 50m x 50m modular grid square
  public static readonly FRONT_SPAWN_DISTANCE = 250; // Spawn 250m ahead
  public static readonly MIRROR_BUFFER_DISTANCE = 150; // Keep 150m behind bus alive for Side Mirrors!

  private scene: THREE.Scene;
  private isAndroid: boolean = false;
  private frontSpawnDist: number = RoadManager.FRONT_SPAWN_DISTANCE;
  private mirrorBufferDist: number = RoadManager.MIRROR_BUFFER_DISTANCE;
  private lowQualityMode: boolean = false;
  private updateTick: number = 0;
  private lastRaycastHit: boolean = true;
  private tiles: Map<string, RoadTileRecord> = new Map();
  private raycaster: THREE.Raycaster = new THREE.Raycaster();
  private downVector: THREE.Vector3 = new THREE.Vector3(0, -1, 0);
  private rayOrigin: THREE.Vector3 = new THREE.Vector3();
  private tmpPlayerPoint: THREE.Vector3 = new THREE.Vector3();

  // Shared materials & textures for fast tile instantiation (disposed only when manager disposes)
  private textureCache: Map<string, THREE.Texture> = new Map();
  private sharedAsphaltMat: THREE.MeshStandardMaterial;
  private sharedSideStreetMat: THREE.MeshStandardMaterial;
  private sharedGutterWallMat: THREE.MeshStandardMaterial;
  private sharedGutterWaterMat: THREE.MeshStandardMaterial;
  private sharedRustedZincMat: THREE.MeshStandardMaterial;
  private sharedWeatheredWallMat: THREE.MeshStandardMaterial;
  private sharedWoodTableMat: THREE.MeshStandardMaterial;
  private sharedConcreteDividerMat: THREE.MeshStandardMaterial;
  private sharedTarpMats: THREE.MeshStandardMaterial[];
  private sharedAbegShopMats: THREE.MeshStandardMaterial[];
  private sharedEmberMat: THREE.MeshStandardMaterial;
  private sharedGrillMetalMat: THREE.MeshStandardMaterial;
  private sharedLampPoleMat: THREE.MeshStandardMaterial;
  private sharedLampGlowMat: THREE.MeshStandardMaterial;
  private sharedLampPoolTex: THREE.Texture;
  private sharedLampPoolMat: THREE.MeshBasicMaterial;
  private sharedLampPoolGeo: THREE.PlaneGeometry;
  private sharedSideLampPoolGeo: THREE.PlaneGeometry;
  private sharedLampHaloGeo: THREE.PlaneGeometry;
  private sharedLampPoleGeo: THREE.CylinderGeometry;
  private sharedLampArmGeo: THREE.BoxGeometry;
  private sharedLampBulbGeo: THREE.BoxGeometry;
  private sharedYellowBasicMat: THREE.MeshBasicMaterial;
  private sharedWhiteBasicMat: THREE.MeshBasicMaterial;
  private sharedGreenMMMat: THREE.MeshBasicMaterial;
  private sharedCyanMMMat: THREE.MeshBasicMaterial;
  private sharedClockGlowMat: THREE.MeshBasicMaterial;
  private sharedDarkSteelMat: THREE.MeshStandardMaterial;
  private sharedCanopyGlassMat: THREE.MeshStandardMaterial;
  private sharedWindscreenGlassMat: THREE.MeshStandardMaterial;
  private sharedYellowAccentMat: THREE.MeshStandardMaterial;
  private sharedGrassIslandMat: THREE.MeshStandardMaterial;
  private sharedClockTowerMat: THREE.MeshStandardMaterial;
  private sharedSpireGoldMat: THREE.MeshStandardMaterial;
  private sharedFlagGreenMat: THREE.MeshStandardMaterial;
  private sharedRedTruckMat: THREE.MeshStandardMaterial;
  private sharedTrailerMat: THREE.MeshStandardMaterial;
  private sharedBlueCarMat: THREE.MeshStandardMaterial;
  private sharedSkinBrownMat: THREE.MeshStandardMaterial;
  private sharedExpresswayPlaneGeo: THREE.PlaneGeometry;
  private sharedSideStreetPlaneGeo: THREE.PlaneGeometry;
  private sharedCrossApronGeo: THREE.PlaneGeometry;
  private sharedRampApronGeo: THREE.PlaneGeometry;
  private sharedZebraGeo: THREE.PlaneGeometry;
  private sharedBayHatchGeo: THREE.PlaneGeometry;
  private sharedBaySlabGeo: THREE.PlaneGeometry;
  private sharedBayTaperGeo: THREE.PlaneGeometry;
  private cachedSharedGeos: Set<THREE.BufferGeometry> | null = null;
  private cachedSharedMats: Set<THREE.Material> | null = null;
  private isNightMode: boolean = false;
  private lastTileSyncZ: number = -99999;
  private lastTileSyncX: number = -99999;
  private lastTileBuildPending: boolean = true;
  private lastTurnScanZ: number = -99999;
  private lastTurnScanX: number = -99999;
  private cachedTurnDirection: StreetNavigationTelemetry['upcomingTurnDirection'] = 'STRAIGHT';
  private cachedTurnLabel: string = 'Expressway Clear Ahead';
  private cachedTurnDistanceM: number = 150;
  private keysToDeleteScratch: string[] = [];
  private sharedTileGeos: Map<string, THREE.BufferGeometry> = new Map();
  private sharedTileGeoSet: Set<THREE.BufferGeometry> = new Set();
  private sharedTileMats: Map<string, THREE.Material> = new Map();
  private sharedTileMatSet: Set<THREE.Material> = new Set();

  private currentCorridor: StreetCorridor = 'MAIN_EXPRESSWAY';
  private despawnedTilesTotal: number = 0;
  private isUpdatingTiles: boolean = false;
  private lastDisposedTileKey: string = 'NONE';
  private pendingBuildsCount: number = 0;
  private pendingDisposalsCount: number = 0;
  private activeTexValueSetScratch: Set<THREE.Texture> = new Set();
  private static readonly DISPOSABLE_TEX_SLOTS = [
    'map',
    'emissiveMap',
    'normalMap',
    'roughnessMap',
    'metalnessMap',
    'bumpMap',
    'alphaMap',
  ] as const;
  private trafficLights: TrafficLightSystem;
  private waypointGraph: WaypointGraph;
  private lastTelemetry: StreetNavigationTelemetry = {
    currentTileKey: '0:0',
    currentTileType: 'STRAIGHT_EXPRESSWAY',
    currentCorridor: 'MAIN_EXPRESSWAY',
    currentStreetName: 'Ikeja–Oshodi Expressway',
    gridX: 0,
    gridZ: 0,
    activeTilesCount: 0,
    mirrorBufferedTilesCount: 0,
    despawnedTilesTotal: 0,
    upcomingTurnDirection: 'STRAIGHT',
    upcomingTurnLabel: 'Continue Straight on Expressway',
    upcomingTurnDistanceM: 100,
    raycastGroundHit: true,
    trafficLightAhead: null,
  };

  constructor(scene: THREE.Scene, isAndroid: boolean = false, drawDistanceMeters?: number, lowQuality: boolean = false) {
    this.scene = scene;
    this.isAndroid = Boolean(isAndroid);
    this.setDrawDistance(drawDistanceMeters, lowQuality);
    this.trafficLights = new TrafficLightSystem(this.scene);
    // Persistent signalized junctions for Bridge Ramp, Mainland U-Turns & Street Exits, and VI/Island U-Turns & Street Turns
    this.trafficLights.registerJunction(
      'tmb-oworo-entry',
      '3rd Mainland Bridge Entry (Oworonshoki)',
      1994,
      40,
      3,
      10,
      { roadCenterX: 0, roadWidth: 48, junctionKind: 'T_JUNCTION', turnSide: 'LEFT' }
    );
    this.trafficLights.registerJunction(
      'tmb-adeniji-island-exit',
      '3rd Mainland Bridge Island End (Adeniji / Obalende)',
      5624,
      40,
      3,
      10,
      { roadCenterX: 115, roadWidth: 94, junctionKind: 'INTERSECTION', turnSide: 'BOTH' }
    );

    const persistentMainlandSignals: Array<{
      id: string;
      name: string;
      z: number;
      kind: 'UTURN' | 'STREET_TURN';
      turnSide?: 'RIGHT' | 'LEFT' | 'BOTH';
    }> = [
      { id: 'ml-uturn-ikeja', name: 'Ikeja / Allen U-Turn Signal', z: 420, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-exit-olowu', name: 'Olowu Street Exit Signal', z: 552, kind: 'STREET_TURN', turnSide: 'RIGHT' },
      { id: 'ml-entry-alausa', name: 'Alausa Secretariat Entry Signal', z: 686, kind: 'STREET_TURN', turnSide: 'LEFT' },
      { id: 'ml-exit-agidingbi', name: 'Agidingbi Street Exit Signal', z: 892, kind: 'STREET_TURN', turnSide: 'LEFT' },
      { id: 'ml-uturn-ogba', name: 'Ikeja / Ogba U-Turn Signal', z: 1095, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-shogunle', name: 'Shogunle / Oshodi North U-Turn Signal', z: 1400, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-exit-mushin', name: 'Mushin / Oshodi Ramp Exit Signal', z: 1532, kind: 'STREET_TURN', turnSide: 'RIGHT' },
      { id: 'ml-uturn-nahco', name: 'Airport / NAHCO U-Turn Signal', z: 1660, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-anthony', name: 'Anthony / Ikorodu Rd U-Turn Signal', z: 2560, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-maryland', name: 'Maryland / Anthony U-Turn Signal', z: 3260, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-palmgrove', name: 'Palmgrove / Onipanu South U-Turn Signal', z: 3425, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-costain', name: 'Surulere / Costain U-Turn Signal', z: 4520, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'ml-uturn-ijora', name: 'Ijora / Alaka U-Turn Signal', z: 4720, kind: 'UTURN', turnSide: 'BOTH' },
    ];
    persistentMainlandSignals.forEach((sig, idx) => {
      const gDur = 40;
      const rDur = 10;
      this.trafficLights.registerJunction(sig.id, sig.name, sig.z, gDur, 3, rDur, {
        roadCenterX: 0,
        roadWidth: 48,
        junctionKind: sig.kind,
        turnSide: sig.turnSide,
      });
    });

    const persistentIslandSignals: Array<{
      id: string;
      name: string;
      z: number;
      kind: 'INTERSECTION' | 'UTURN' | 'STREET_TURN';
      turnSide?: 'RIGHT' | 'LEFT' | 'BOTH';
    }> = [
      { id: 'isl-vi-civic', name: 'Victoria Island / Civic Centre Turn & U-Turn', z: 5955, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-vi-ahmadu', name: 'Ahmadu Bello / Onikan Crossroad & U-Turn', z: 6155, kind: 'UTURN', turnSide: 'LEFT' },
      { id: 'isl-sura-ikoyi', name: 'Sura / Ikoyi Link Cross-Boulevard', z: 6360, kind: 'INTERSECTION', turnSide: 'LEFT' },
      { id: 'isl-uturn-6600', name: 'Eko Hotel / Adeola Odeku Junction & U-Turn', z: 6590, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-vi-adeola-out', name: 'Kuramo Waters / Adetokunbo Ademola Signal (VI)', z: 6915, kind: 'INTERSECTION', turnSide: 'BOTH' },
      { id: 'isl-uturn-7050', name: 'Kuramo / Oniru Royal U-Turn Signal', z: 7095, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-7440', name: 'Club Muilox / Admiralty U-Turn Signal', z: 7440, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-7710', name: 'Lekki Phase 1 / ShopMax U-Turn Signal', z: 7710, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-8060', name: 'Elegushi / Ikate U-Turn Signal', z: 8060, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-8300', name: 'Lekki / Ikate North U-Turn Signal', z: 8300, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-8540', name: 'Jakande Circle Mall U-Turn Signal', z: 8540, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-8780', name: 'Chevron / Orchid U-Turn Signal', z: 8780, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-9020', name: 'Chevron Business Hub U-Turn Signal', z: 9020, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-10450', name: 'Lufaso Park / Sangotedo U-Turn Signal', z: 10450, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-10760', name: 'Sangotedo / Abijo U-Turn Signal', z: 10760, kind: 'UTURN', turnSide: 'BOTH' },
      { id: 'isl-uturn-11050', name: 'Epe / Bangote U-Turn Signal', z: 11050, kind: 'UTURN', turnSide: 'BOTH' },
    ];
    persistentIslandSignals.forEach((sig, idx) => {
      const gDur = 40;
      const rDur = 10;
      this.trafficLights.registerJunction(sig.id, sig.name, sig.z, gDur, 3, rDur, {
        roadCenterX: 88,
        roadWidth: sig.z >= 5975 && sig.z <= 6337 ? 44 : 76,
        junctionKind: sig.kind,
        turnSide: sig.turnSide,
      });
    });

    this.waypointGraph = new WaypointGraph();
    const asphaltTex = createAsphaltTexture();

    this.sharedAsphaltMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.82,
      metalness: 0.08,
    });
    this.sharedSideStreetMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      color: 0xd1d5db,
      roughness: 0.84,
      metalness: 0.08,
    });
    this.sharedGutterWallMat = new THREE.MeshStandardMaterial({
      color: 0x57534e,
      roughness: 0.9,
    });
    this.sharedGutterWaterMat = new THREE.MeshStandardMaterial({
      color: 0x1c2826,
      roughness: 0.25,
      metalness: 0.4,
    });
    this.sharedRustedZincMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      roughness: 0.65,
      metalness: 0.45,
    });
    this.sharedWeatheredWallMat = new THREE.MeshStandardMaterial({
      color: 0xa8a29e,
      roughness: 0.92,
    });
    this.sharedWoodTableMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.88,
    });
    this.sharedConcreteDividerMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.78,
    });

    const tarpColors = [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a, 0x9333ea, 0xea580c];
    this.sharedTarpMats = tarpColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, side: THREE.DoubleSide })
    );

    const shopColors = [0x0284c7, 0x15803d, 0xb45309, 0xbe123c, 0x4338ca];
    this.sharedAbegShopMats = shopColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })
    );

    this.sharedEmberMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      emissive: 0xff4500,
      emissiveIntensity: 1.8,
      roughness: 0.85,
    });
    this.sharedGrillMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.65,
      metalness: 0.72,
    });
    this.sharedLampPoleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.75,
    });
    this.sharedLampGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde68a,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });

    this.sharedLampPoolTex = createStaticDataTexture(
      128,
      128,
      (pCtx) => {
        const grad = pCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 244, 206, 0.88)');
        grad.addColorStop(0.42, 'rgba(253, 218, 128, 0.46)');
        grad.addColorStop(0.78, 'rgba(245, 182, 60, 0.14)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        pCtx.fillStyle = grad;
        pCtx.fillRect(0, 0, 128, 128);
      },
      { srgb: true }
    );
    this.sharedLampPoolMat = new THREE.MeshBasicMaterial({
      map: this.sharedLampPoolTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.sharedLampPoolGeo = new THREE.PlaneGeometry(18.0, 20.0);
    this.sharedLampPoolGeo.rotateX(-Math.PI / 2);
    this.sharedSideLampPoolGeo = new THREE.PlaneGeometry(12.5, 14.5);
    this.sharedSideLampPoolGeo.rotateX(-Math.PI / 2);
    this.sharedLampHaloGeo = new THREE.PlaneGeometry(3.2, 3.2);
    this.sharedLampHaloGeo.rotateX(Math.PI / 2);
    this.sharedLampPoleGeo = new THREE.CylinderGeometry(0.065, 0.11, 9.2, 8);
    this.sharedLampArmGeo = new THREE.BoxGeometry(1.85, 0.08, 0.1);
    this.sharedLampBulbGeo = new THREE.BoxGeometry(0.58, 0.14, 0.32);

    this.sharedYellowBasicMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    this.sharedWhiteBasicMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    this.sharedGreenMMMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    this.sharedCyanMMMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.sharedClockGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    this.sharedDarkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
    this.sharedCanopyGlassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.25,
      roughness: 0.1,
      transparent: true,
      opacity: 0.45,
    });
    this.sharedWindscreenGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: 0.28,
    });
    this.sharedYellowAccentMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    this.sharedGrassIslandMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    this.sharedClockTowerMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    this.sharedSpireGoldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.6 });
    this.sharedFlagGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
    this.sharedRedTruckMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
    this.sharedTrailerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
    this.sharedBlueCarMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    this.sharedSkinBrownMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });

    this.sharedExpresswayPlaneGeo = new THREE.PlaneGeometry(48.0, RoadManager.TILE_SIZE);
    this.sharedSideStreetPlaneGeo = new THREE.PlaneGeometry(10.5, RoadManager.TILE_SIZE);
    this.sharedCrossApronGeo = new THREE.PlaneGeometry(11.0, 24);
    this.sharedRampApronGeo = new THREE.PlaneGeometry(11.0, 26.0);
    this.sharedZebraGeo = new THREE.PlaneGeometry(0.85, 3.2);
    this.sharedBayHatchGeo = new THREE.PlaneGeometry(0.35, 4.2);
    this.sharedBaySlabGeo = new THREE.PlaneGeometry(5.2, 34.0);
    this.sharedBayTaperGeo = new THREE.PlaneGeometry(5.2, 10.0);

    // Initial pre-warm of tiles around starting point (including -150m mirror buffer behind z=0)
    this.update(0, 0);
  }

  public setNightMode(isNight: boolean) {
    if (this.isNightMode === isNight) return;
    this.isNightMode = isNight;
    const showPools = isNight && !this.lowQualityMode;
    this.sharedLampGlowMat.emissiveIntensity = isNight ? (this.lowQualityMode ? 1.4 : 6.4) : 0.25;
    this.sharedEmberMat.emissiveIntensity = isNight ? 2.4 : 1.1;
    this.tiles.forEach((tile) => {
      for (let i = 0; i < tile.nightPools.length; i++) {
        tile.nightPools[i].visible = showPools;
      }
    });
  }

  public setRainWetness(intensity: number) {
    const clamped = Math.max(0, Math.min(1, intensity));
    // Wet tarmac gets noticeably smoother & more reflective during Lagos showers
    this.sharedAsphaltMat.roughness = 0.82 - clamped * 0.56;
    this.sharedAsphaltMat.metalness = 0.08 + clamped * 0.22;
    this.sharedSideStreetMat.roughness = 0.92 - clamped * 0.52;
    this.sharedSideStreetMat.metalness = 0.04 + clamped * 0.18;
  }

  public collectNearbyLampPositions(
    px: number,
    pz: number,
    maxDistSq: number,
    out: Array<{ x: number; y: number; z: number; distSq: number }>
  ) {
    this.tiles.forEach((tile) => {
      for (let i = 0; i < tile.lampPositions.length; i++) {
        const lp = tile.lampPositions[i];
        const dx = lp.x - px;
        const dz = lp.z - pz;
        const d2 = dx * dx + dz * dz;
        if (d2 <= maxDistSq) {
          out.push({ x: lp.x, y: lp.y, z: lp.z, distSq: d2 });
        }
      }
    });
  }

  private collectReferencedTextures(target: Set<THREE.Texture>): void {
    target.clear();
    const recordMat = (mat: any) => {
      if (!mat) return;
      const slots = RoadManager.DISPOSABLE_TEX_SLOTS;
      for (let i = 0; i < slots.length; i++) {
        const tex = mat[slots[i]];
        if (tex) target.add(tex);
      }
    };
    this.sharedTileMats.forEach(recordMat);
    this.tiles.forEach((tile) => {
      tile.group?.traverse((obj: any) => {
        if ((obj.isMesh || obj.isSprite || obj.isLine || obj.isPoints) && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (let i = 0; i < mats.length; i++) recordMat(mats[i]);
        }
      });
    });
  }

  private getCachedTexture(key: string, factory: () => THREE.Texture): THREE.Texture {
    const existing = this.textureCache.get(key);
    if (existing) {
      this.textureCache.delete(key);
      this.textureCache.set(key, existing);
      return existing;
    }
    const tex = factory();
    const maxCache = this.lowQualityMode || this.isAndroid ? 48 : 140;
    const evictTarget = this.lowQualityMode || this.isAndroid ? 32 : 96;
    if (this.textureCache.size >= maxCache) {
      const activeTextures = this.activeTexValueSetScratch;
      this.collectReferencedTextures(activeTextures);
      for (const k of this.textureCache.keys()) {
        if (this.textureCache.size <= evictTarget) break;
        const candidate = this.textureCache.get(k);
        if (candidate && !activeTextures.has(candidate) && !isSharedCachedTexture(candidate)) {
          this.textureCache.delete(k);
          try {
            candidate.dispose();
          } catch {}
        }
      }
      activeTextures.clear();
    }
    this.textureCache.set(key, tex);
    return tex;
  }

  private getSharedGeo<T extends THREE.BufferGeometry>(key: string, factory: () => T): T {
    const existing = this.sharedTileGeos.get(key);
    if (existing) return existing as T;
    const geo = factory();
    this.sharedTileGeos.set(key, geo);
    this.sharedTileGeoSet.add(geo);
    return geo;
  }

  private getSharedMat<T extends THREE.Material>(key: string, factory: () => T): T {
    const existing = this.sharedTileMats.get(key);
    if (existing) return existing as T;
    const mat = factory();
    this.sharedTileMats.set(key, mat);
    this.sharedTileMatSet.add(mat);
    return mat;
  }

  private static isSpecialCompoundStatic(z: number, side: 'R' | 'L'): boolean {
    const pad = 28;
    // Never spawn a side-street overlapping any SmallStreetDistrict
    if (
      SMALL_STREET_DISTRICTS.some(
        (d) =>
          (d.roadCenterX ?? 0) === 0 &&
          ((d.side === 'RIGHT' && side === 'R') || (d.side === 'LEFT' && side === 'L')) &&
          z >= d.minZ - pad &&
          z <= d.maxZ + pad
      )
    ) {
      return true;
    }

    if (side === 'R') {
      // Right (-X) Mainland compounds: Motor Parks, BRT, Gas Stations, Houses, Shops, Civil Registry, Agency, Garages, Dealerships, Hotels, Gyms, Airport, Markets, Port
      if (z >= -55 && z <= 155) return true; // Ikeja Motor Park + BRT 0 + Roadblock area
      if (z >= 165 && z <= 310) return true; // KonOil Gas 0 + Bokuaa 1 (270)
      if (z >= 340 && z <= 550) return true; // House 0 (380) + Allen SmallStreet (360..540)
      if (z >= 575 && z <= 685) return true; // Closed bridge ramp (600) + shop-ikeja (640) + WC
      if (z >= 705 && z <= 895) return true; // Yaba Budget Hotel (740) + Civil Registry (800) + Housing Agency (855)
      if (z >= 890 && z <= 1060) return true; // Allen Garage (925) + Yokoya 1 (1020) + WC (1040)
      if (z >= 1120 && z <= 1420) return true; // Mechanic 1 (1160) + Ladipo Dealership (1210) + Ladipo district
      if (z >= 1530 && z <= 2470) return true; // Airport spur + BRT 1 + Oshodi market + shop-oshodi + Yokoya 2 + Mech 2 + Surulere Ogunlana Close (2324..2402) + Apapa Heavy Dealership (2420)
      if (z >= 2620 && z <= 3630) return true; // NPMC Anthony + Purple Maryland + Tunnel + Ketu + Bokuaa 5 + Yaba backstreet + Bokuaa 4
      if (z >= 3785 && z <= 4025) return true; // Bokuaa 6 (3820) + Arnova (3980)
      if (z >= 4170 && z <= 4460) return true; // Yokoya 3 (4205) + Ojuelegba Park (4280) + Surulere Garage (4420)
      if (z >= 4570 && z <= 4645) return true; // Bokuaa 7 (4605)
      if (z >= 4865 && z <= 5360) return true; // MRS Costain (4910) + Costain Garage (5005) + Mile 2 Park (5115) + Apapa Port (5270)
      return false;
    } else {
      // Left (+X) Mainland compounds (only south of Lagos Lagoon 1980m)
      if (z >= 1900) return true; // Bokuaa 3 (1925) + Lagos Lagoon (1975+)
      if (z >= -45 && z <= 135) return true; // Kirikiri Jail + Mechanic 0 (95)
      if (z >= 225 && z <= 670) return true; // Ikeja Garage (260) + Boutique (360) + Lounge (435) + Gas 1 (520) + Police/LASTWA (620)
      if (z >= 700 && z <= 1150) return true; // Alausa district + Crest Bank (950) + Bokuaa 2 (1015) + shop-maryland (1110)
      if (z >= 1200 && z <= 1270) return true; // Computer Village Tech Plaza (Ikeja, 1235m)
      if (z >= 1280 && z <= 1390) return true; // House 2 / Medina Estate Close (1284..1378)
      if (z >= 1420 && z <= 1585) return true; // Alaba custom shop (1460) + shop-anthony (1545)
      if (z >= 1610 && z <= 1890) return true; // NAHCO Cargo (1650) + Gas 2 (1750) + Oshodi Interchange (1790..1885)
      return false;
    }
  }

  private isSpecialCompoundZ(z: number, side: 'R' | 'L'): boolean {
    return RoadManager.isSpecialCompoundStatic(z, side);
  }

  public hasSideStreetAt(wz: number, side: 'R' | 'L'): boolean {
    const gz = Math.round(wz / RoadManager.TILE_SIZE);
    if (side === 'R') {
      return this.tiles.has(`-1:${gz}`);
    }
    return wz < 1980 && this.tiles.has(`1:${gz}`);
  }

  public static isRoadAsphaltAt(x: number, z: number): boolean {
    if (z > 5405 || z < -60) return false;
    const gz = Math.round(z / RoadManager.TILE_SIZE);
    const centerZ = gz * RoadManager.TILE_SIZE;
    const dz = Math.abs(z - centerZ);
    const mainSpec = RoadManager.getTileSpecStatic(0, gz);

    if (Math.abs(x) <= 24.5) return true;

    if (mainSpec.type === 'BUS_STOP_BAY' && dz <= 25 && Math.abs(x) <= 32.0) {
      return true;
    }
    if (
      (mainSpec.type === 'T_JUNCTION_RIGHT' ||
        mainSpec.type === 'FOUR_WAY_INTERSECTION' ||
        mainSpec.type === 'ROUNDABOUT' ||
        mainSpec.type === 'EXPRESSWAY_INTERCHANGE') &&
      dz <= 22 &&
      x < 0 &&
      x >= -42.0
    ) {
      return true;
    }
    if (
      (mainSpec.type === 'T_JUNCTION_LEFT' ||
        mainSpec.type === 'FOUR_WAY_INTERSECTION' ||
        mainSpec.type === 'ROUNDABOUT' ||
        mainSpec.type === 'EXPRESSWAY_INTERCHANGE') &&
      dz <= 22 &&
      x > 0 &&
      x <= 42.0 &&
      z < 1980
    ) {
      return true;
    }

    if (x >= -40.5 && x <= -26.5) {
      const inRightDistrict = SMALL_STREET_DISTRICTS.some(
        (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'RIGHT' && centerZ >= d.minZ - 35 && centerZ <= d.maxZ + 35
      );
      if (!inRightDistrict && !RoadManager.isSpecialCompoundStatic(centerZ, 'R')) {
        return true;
      }
    }
    if (x >= 26.5 && x <= 40.5 && z < 1975) {
      const inLeftDistrict = SMALL_STREET_DISTRICTS.some(
        (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'LEFT' && centerZ >= d.minZ - 35 && centerZ <= d.maxZ + 35
      );
      if (!inLeftDistrict && !RoadManager.isSpecialCompoundStatic(centerZ, 'L')) {
        return true;
      }
    }

    return false;
  }

  /**
   * Determines the deterministic tile type for a given (gridX, gridZ) coordinate
   * so intersections, T-junctions, roundabouts, and market side streets align with our world!
   */
  private getTileSpec(gridX: number, gridZ: number): { type: RoadTileType; streetName: string } {
    return RoadManager.getTileSpecStatic(gridX, gridZ);
  }

  private static getTileSpecStatic(gridX: number, gridZ: number): { type: RoadTileType; streetName: string } {
    const centerZ = gridZ * RoadManager.TILE_SIZE;

    if (gridX < 0) {
      // Right-hand parallel market side street (-X)
      if (centerZ >= 300 && centerZ <= 900) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Allen / Computer Village Market Alley' };
      }
      if (centerZ >= 1200 && centerZ <= 1560) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Ladipo / Mushin Spare-Parts Street' };
      }
      if (centerZ >= 1700 && centerZ <= 2160) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Oshodi Central Market Street' };
      }
      if (centerZ >= 2450 && centerZ <= 2630) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Surulere / Bode Thomas Market Street' };
      }
      if (centerZ >= 3090 && centerZ <= 3520) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Yaba / Tejuosho Market Backstreet' };
      }
      return { type: 'MARKET_SIDE_STREET', streetName: 'Lagos Mainland Inner Service Street' };
    }

    if (gridX > 0) {
      // Left-hand parallel market side street (+X, north of Lagos Lagoon 1980m only)
      if (centerZ >= 650 && centerZ <= 920) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Alausa / Oregun Service Lane' };
      }
      if (centerZ > 920 && centerZ <= 1300) {
        return { type: 'MARKET_SIDE_STREET', streetName: 'Opebi / Toyin Inner Service Lane' };
      }
      return { type: 'MARKET_SIDE_STREET', streetName: 'Lagos Mainland Left Service Lane' };
    }

    // Dedicated Bus Stop Pull-Off Bays aligned strictly with Mainland DEFAULT_JUNCTIONS stops
    if (
      gridZ === 2 ||
      gridZ === 4 ||
      gridZ === 6 ||
      gridZ === 8 ||
      gridZ === 12 ||
      gridZ === 13 ||
      gridZ === 16 ||
      gridZ === 17 ||
      gridZ === 19 ||
      gridZ === 21 ||
      gridZ === 32 ||
      gridZ === 38 ||
      gridZ === 44 ||
      gridZ === 54 ||
      gridZ === 62 ||
      gridZ === 64 ||
      gridZ === 67 ||
      gridZ === 73 ||
      gridZ === 81 ||
      gridZ === 91 ||
      gridZ === 101
    ) {
      const bayNames: Record<number, string> = {
        2: 'Mangoro / Cement Bus Stop Bay',
        4: 'Abule Egba / Ile-Epo Bus Stop Bay',
        6: 'Capitol Road Agege Bus Stop Bay',
        8: 'Dopemu / Oniwaya Bus Stop Bay',
        12: 'Ikeja Along Bus Stop Bay',
        13: 'Pen Cinema Agege Bus Stop Bay',
        16: 'Ikeja Underbridge Bus Stop Bay',
        17: 'Ile-Zik / Dopemu Bus Stop Bay',
        19: 'Allen Avenue Bus Stop Bay',
        21: 'PWD / Shogunle Bus Stop Bay',
        32: 'Opebi Link / MMIA Turnoff Bay',
        38: 'Oshodi Underbridge Terminal Bay',
        44: 'Ilupeju Bypass Bus Stop Bay',
        54: 'Maryland Bus Stop Bay',
        62: 'Ketu Bus Stop Bay',
        64: 'Obanikoro Bus Stop Bay',
        67: 'Palmgrove Bus Stop Bay',
        73: 'Onipanu / Fadeyi Bus Stop Bay',
        81: 'Yaba Tech / Sabo Bus Stop Bay',
        91: 'National Stadium Surulere Bay',
        101: 'Mile 2 Expressway Bus Stop Bay',
      };
      return {
        type: 'BUS_STOP_BAY',
        streetName: bayNames[gridZ] || 'Lagos BRT & Danfo Bus Stop Bay',
      };
    }

    // Main Corridor (gridX === 0): Mix of Straight Expressway, T-Junctions, 4-Way Intersections & Roundabouts
    if (gridZ === 7 || gridZ === 25 || gridZ === 50 || gridZ === 68) {
      return {
        type: 'T_JUNCTION_RIGHT',
        streetName:
          gridZ === 7
            ? 'Allen / Computer Village T-Junction (Right Turnoff)'
            : gridZ === 25
            ? 'Ladipo Market T-Junction (Right Turnoff)'
            : gridZ === 50
            ? 'Surulere / Bode Thomas T-Junction (Right Turnoff)'
            : 'Yaba–Tejuosho Market T-Junction (Right Turnoff)',
      };
    }
    if (gridZ === 15 || gridZ === 23) {
      return {
        type: 'T_JUNCTION_LEFT',
        streetName:
          gridZ === 15
            ? 'Alausa Secretariat T-Junction (Left Turnoff)'
            : 'Opebi–Toyin Link T-Junction (Left Turnoff)',
      };
    }
    if (gridZ === 24 || gridZ === 66 || gridZ === 76) {
      return {
        type: 'FOUR_WAY_INTERSECTION',
        streetName:
          gridZ === 24
            ? 'Ladipo / Papa Ajao 4-Way Crossroad'
            : gridZ === 66
            ? 'Palmgrove / Shomolu 4-Way Crossroad'
            : 'Onipanu / Fadeyi 4-Way Crossroad',
      };
    }
    if (gridZ === 27 || gridZ === 97) {
      return {
        type: 'ROUNDABOUT',
        streetName:
          gridZ === 27
            ? 'Allen Avenue Commercial Roundabout'
            : 'Costain Commercial Roundabout',
      };
    }
    if (gridZ === 48 || gridZ === 87) {
      return {
        type: 'EXPRESSWAY_INTERCHANGE',
        streetName:
          gridZ === 48
            ? 'Anthony Oke Expressway Flyover Interchange'
            : 'Ojuelegba Underbridge Flyover Interchange',
      };
    }

    // District naming along straight expressway tiles
    const districtName =
      centerZ < 1750
        ? 'Agege Motor Road • Ikeja Corridor'
        : centerZ < 2050
        ? 'Oshodi Expressway Interchange'
        : centerZ < 3850
        ? 'Ikorodu Road (Anthony–Maryland–Palmgrove–Onipanu)'
        : centerZ < 4250
        ? 'Ikorodu Road • Jibowu–Yaba Corridor'
        : 'Funsho Williams (Western) Ave • Surulere–Costain';

    return { type: 'STRAIGHT_EXPRESSWAY', streetName: districtName };
  }

  /**
   * 1. FRONT SPAWNER & 3. 150-METER REAR MIRROR BUFFER LOOP
   */
  public update(
    playerX: number,
    playerZ: number,
    dt: number = 0.016,
    playerHeadingFwd: boolean = true
  ): StreetNavigationTelemetry {
    if (!Number.isFinite(playerX) || !Number.isFinite(playerZ)) {
      return this.lastTelemetry;
    }
    // Single sector-transition lock: prevent re-entrant double-load / double-dispose across boundaries
    if (this.isUpdatingTiles) {
      return this.lastTelemetry;
    }
    this.isUpdatingTiles = true;
    try {
    const safeDt = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0.016;
    // 0. Update 3D Traffic Light system & retrieve light telemetry ahead of player (scoped by corridor X)
    const signalRange = this.lowQualityMode
      ? Math.max(150, this.frontSpawnDist + 40)
      : Math.max(260, this.frontSpawnDist + 90);
    this.trafficLights.update(safeDt, playerZ, signalRange);
    const trafficLightAhead = this.trafficLights.getPlayerTelemetry(playerZ, playerHeadingFwd, playerX);

    const currentGridZ = Math.round(playerZ / RoadManager.TILE_SIZE);
    this.updateTick++;

    // Calculate grid Z range: keep mirror buffer behind .. front spawner ahead (tighter on Low / Android)
    const minGridZ = Math.floor((playerZ - this.mirrorBufferDist) / RoadManager.TILE_SIZE);
    const maxGridZ = Math.ceil((playerZ + this.frontSpawnDist) / RoadManager.TILE_SIZE);
    const onIslandOrBridge = playerX >= 55 && playerZ >= 2080;

    // 1. Spawn tiles ahead & within the mirror buffer only when player moved or builds are pending
    const maxBuildsThisFrame = this.updateTick <= 2 ? 999 : 1;
    let builtThisFrame = 0;
    let pendingBuilds = 0;
    const needsTilePass =
      this.lastTileBuildPending ||
      this.tiles.size === 0 ||
      Math.abs(playerZ - this.lastTileSyncZ) >= 10 ||
      Math.abs(playerX - this.lastTileSyncX) >= 6;

    if (needsTilePass) {
      this.lastTileSyncZ = playerZ;
      this.lastTileSyncX = playerX;
      let anyPending = false;
      const nearMainland = Math.abs(playerX) <= 44;

      if (!onIslandOrBridge) {
      for (let gz = minGridZ; gz <= maxGridZ; gz++) {
        const centerZ = gz * RoadManager.TILE_SIZE;
        if (centerZ > 5380) continue;

        // Always maintain Main Corridor tile (gridX = 0)
        if (!this.tiles.has(`0:${gz}`)) {
          if (builtThisFrame >= maxBuildsThisFrame) {
            anyPending = true;
            pendingBuilds++;
            continue;
          }
          this.ensureTile(0, gz);
          builtThisFrame++;
        }

        // Spawn Right Market Side-Street tiles (-1) and Left Market Side-Street tiles (+1)
        const mainSpec = this.getTileSpec(0, gz);
        const inRightDistrict = SMALL_STREET_DISTRICTS.some(
          (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'RIGHT' && centerZ >= d.minZ - 35 && centerZ <= d.maxZ + 35
        );
        const inLeftDistrict = SMALL_STREET_DISTRICTS.some(
          (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'LEFT' && centerZ >= d.minZ - 35 && centerZ <= d.maxZ + 35
        );
        const blockedRightCompound = this.isSpecialCompoundZ(centerZ, 'R');
        const blockedLeftCompound = this.isSpecialCompoundZ(centerZ, 'L');

        const allowSideStreets = !this.lowQualityMode || Math.abs(playerX) > 20;
        const onRightCorridor =
          allowSideStreets &&
          nearMainland &&
          !inRightDistrict &&
          !blockedRightCompound &&
          ((playerX < -24.5 && !this.isSpecialCompoundZ(playerZ, 'R')) ||
            this.currentCorridor === 'RIGHT_MARKET_STREET' ||
            mainSpec.type === 'T_JUNCTION_RIGHT' ||
            mainSpec.type === 'FOUR_WAY_INTERSECTION' ||
            mainSpec.type === 'ROUNDABOUT' ||
            mainSpec.type === 'EXPRESSWAY_INTERCHANGE');

        const onLeftCorridor =
          allowSideStreets &&
          nearMainland &&
          centerZ < 1975 &&
          !inLeftDistrict &&
          !blockedLeftCompound &&
          ((playerX > 24.5 && !this.isSpecialCompoundZ(playerZ, 'L')) ||
            this.currentCorridor === 'LEFT_MARKET_STREET' ||
            mainSpec.type === 'T_JUNCTION_LEFT' ||
            mainSpec.type === 'FOUR_WAY_INTERSECTION' ||
            mainSpec.type === 'ROUNDABOUT' ||
            mainSpec.type === 'EXPRESSWAY_INTERCHANGE');

        if (onRightCorridor && !this.tiles.has(`-1:${gz}`)) {
          if (builtThisFrame < maxBuildsThisFrame) {
            this.ensureTile(-1, gz);
            builtThisFrame++;
          } else {
            anyPending = true;
            pendingBuilds++;
          }
        }
        if (onLeftCorridor && !this.tiles.has(`1:${gz}`)) {
          if (builtThisFrame < maxBuildsThisFrame) {
            this.ensureTile(1, gz);
            builtThisFrame++;
          } else {
            anyPending = true;
            pendingBuilds++;
          }
        }
      }
      }
      this.lastTileBuildPending = anyPending;
      this.pendingBuildsCount = pendingBuilds;
    }

    // 2. Active Driving Zone: Raycasting + Bounding-Box Turnoff Detection
    const activeDistrict = findSmallStreetDistrictAt(playerX, playerZ);
    const smallStreetStatus = activeDistrict ? getSmallStreetStatus(playerX, playerZ) : null;
    let activeGridX = 0;
    if (activeDistrict) {
      activeGridX = activeDistrict.side === 'RIGHT' ? -1 : 1;
      this.currentCorridor = activeDistrict.side === 'RIGHT' ? 'RIGHT_MARKET_STREET' : 'LEFT_MARKET_STREET';
    } else if (playerX < -24.2 && !this.isSpecialCompoundZ(playerZ, 'R')) {
      activeGridX = -1;
      this.currentCorridor = 'RIGHT_MARKET_STREET';
    } else if (playerX > 24.2 && !this.isSpecialCompoundZ(playerZ, 'L')) {
      activeGridX = 1;
      this.currentCorridor = 'LEFT_MARKET_STREET';
    } else {
      activeGridX = 0;
      this.currentCorridor = 'MAIN_EXPRESSWAY';
    }

    const activeKey = `${activeGridX}:${currentGridZ}`;
    const activeTile = this.tiles.get(activeKey) || this.tiles.get(`0:${currentGridZ}`);

    // Downward Raycast check from vehicle chassis to active tile road surface (throttled & null-safe)
    let raycastHit = this.lastRaycastHit;
    if (activeTile) {
      const rayStride = this.lowQualityMode ? 12 : this.isAndroid ? 8 : 6;
      if (
        this.updateTick % rayStride === 0 &&
        activeTile.roadSurfaceMesh &&
        activeTile.roadSurfaceMesh.geometry &&
        activeTile.roadSurfaceMesh.parent
      ) {
        this.rayOrigin.set(playerX, 4.0, playerZ);
        this.raycaster.set(this.rayOrigin, this.downVector);
        try {
          const hits = this.raycaster.intersectObject(activeTile.roadSurfaceMesh, false);
          raycastHit = hits.length > 0;
          this.lastRaycastHit = raycastHit;
        } catch {
          raycastHit = this.lastRaycastHit;
        }
      }

      // Check bounding-box turnoff triggers on current tile
      if (activeTile.turnoffBoxes && activeTile.turnoffBoxes.length > 0) {
        this.tmpPlayerPoint.set(playerX, 0.5, playerZ);
        for (const trigger of activeTile.turnoffBoxes) {
          if (trigger?.box && trigger.box.containsPoint(this.tmpPlayerPoint)) {
            this.currentCorridor = trigger.targetCorridor;
            break;
          }
        }
      }
    }

    // 3. Mirror Buffer Tagging & 4. Safe Budgeted Despawn Beyond Rear Threshold
    let mirrorBufferCount = 0;
    if (needsTilePass || this.pendingDisposalsCount > 0 || this.updateTick % 10 === 0) {
      const keysToDelete = this.keysToDeleteScratch;
      keysToDelete.length = 0;

      this.tiles.forEach((tile, key) => {
        const tileFrontEdgeZ = tile.worldZ + RoadManager.TILE_SIZE * 0.5;
        const distBehindPlayer = playerZ - tileFrontEdgeZ;

        if (distBehindPlayer > this.mirrorBufferDist + 10 || (onIslandOrBridge && Math.abs(tile.worldX - playerX) > 120)) {
          keysToDelete.push(key);
        } else if (tile.worldZ < playerZ) {
          tile.inMirrorBuffer = true;
          mirrorBufferCount++;
        } else {
          tile.inMirrorBuffer = false;
        }
      });

      const maxDisposalsThisFrame = this.updateTick <= 2 ? 999 : 2;
      const disposeLimit = Math.min(keysToDelete.length, maxDisposalsThisFrame);
      for (let ki = 0; ki < disposeLimit; ki++) {
        const key = keysToDelete[ki];
        const tile = this.tiles.get(key);
        if (tile) {
          this.tiles.delete(key);
          this.disposeTileSafely(tile);
          this.lastDisposedTileKey = key;
          this.despawnedTilesTotal++;
        }
      }
      this.pendingDisposalsCount = Math.max(0, keysToDelete.length - disposeLimit);
    } else {
      mirrorBufferCount = this.lastTelemetry.mirrorBufferedTilesCount;
    }

    // 5. Compute upcoming intersection / turnoff arrow for Top-Left GPS Minimap (only when position moves >= 2.5m)
    if (
      Math.abs(playerZ - this.lastTurnScanZ) >= 2.5 ||
      Math.abs(playerX - this.lastTurnScanX) >= 3.0 ||
      this.updateTick <= 2
    ) {
      this.lastTurnScanZ = playerZ;
      this.lastTurnScanX = playerX;
      let upcomingTurnDirection: StreetNavigationTelemetry['upcomingTurnDirection'] = 'STRAIGHT';
      let upcomingTurnLabel = 'Expressway Clear Ahead';
      let upcomingTurnDistanceM = 150;

      if (smallStreetStatus) {
        upcomingTurnDirection = 'MERGE_MAIN';
        upcomingTurnDistanceM = smallStreetStatus.distToExitM;
        upcomingTurnLabel = smallStreetStatus.isDeadEnd
          ? `⛔ Dead End — Turn around (${smallStreetStatus.distToExitM}m to exit)`
          : `${smallStreetStatus.streetName} · Exit ${smallStreetStatus.distToExitM}m`;
      } else if (this.currentCorridor === 'RIGHT_MARKET_STREET' || this.currentCorridor === 'LEFT_MARKET_STREET') {
        upcomingTurnDirection = 'MERGE_MAIN';
        upcomingTurnLabel =
          this.currentCorridor === 'RIGHT_MARKET_STREET'
            ? 'Merge Left ↩ Rejoin Expressway'
            : 'Merge Right ↪ Rejoin Expressway';
        upcomingTurnDistanceM = Math.max(10, Math.round(RoadManager.TILE_SIZE - (playerZ % RoadManager.TILE_SIZE)));
      } else if (playerZ >= 1910 && playerZ <= 2035 && Math.abs(playerX) <= 24.2) {
        upcomingTurnDirection = 'LEFT';
        upcomingTurnDistanceM = Math.max(0, Math.round(2020 - playerZ));
        upcomingTurnLabel = '↩ Third Mainland Bridge • Lagos Island / Obalende / VI';
      } else {
        const nextDistrict = SMALL_STREET_DISTRICTS.find(
          (d) =>
            Math.abs((d.roadCenterX ?? 0) - playerX) <= (d.expressHalfW ?? 14.2) + 8 &&
            d.entryZ - playerZ >= -10 &&
            d.entryZ - playerZ <= 140
        );
        if (nextDistrict) {
          upcomingTurnDistanceM = Math.max(0, Math.round(nextDistrict.entryZ - playerZ));
          upcomingTurnDirection = nextDistrict.side === 'RIGHT' ? 'RIGHT' : 'LEFT';
          upcomingTurnLabel =
            nextDistrict.side === 'RIGHT'
              ? `↪ ${nextDistrict.name.split('/')[0].trim()} Street Cut-Off`
              : `↩ ${nextDistrict.name.split('/')[0].trim()} Street Cut-Off`;
        } else {
          for (let lookGz = currentGridZ; lookGz <= currentGridZ + 4; lookGz++) {
            const spec = this.getTileSpec(0, lookGz);
            const dist = Math.round(lookGz * RoadManager.TILE_SIZE - playerZ);
            if (dist >= -10 && spec.type !== 'STRAIGHT_EXPRESSWAY') {
              upcomingTurnDistanceM = Math.max(0, dist);
              if (spec.type === 'T_JUNCTION_RIGHT') {
                upcomingTurnDirection = 'RIGHT';
                upcomingTurnLabel = 'T-Junction Ahead ↪ Right Turnoff Open';
              } else if (spec.type === 'T_JUNCTION_LEFT') {
                upcomingTurnDirection = 'LEFT';
                upcomingTurnLabel = 'T-Junction Ahead ↩ Left Turnoff Open';
              } else if (spec.type === 'FOUR_WAY_INTERSECTION') {
                upcomingTurnDirection = 'BOTH';
                upcomingTurnLabel = '4-Way Crossroad ☩ Left & Right Side Streets';
              } else if (spec.type === 'ROUNDABOUT') {
                upcomingTurnDirection = 'BOTH';
                upcomingTurnLabel = `${spec.streetName} ⟲`;
              }
              break;
            }
          }
        }
      }
      this.cachedTurnDirection = upcomingTurnDirection;
      this.cachedTurnLabel = upcomingTurnLabel;
      this.cachedTurnDistanceM = upcomingTurnDistanceM;
    }

    const tierInfo = getRoadTierAt(playerX, playerZ);
    this.lastTelemetry = {
      currentTileKey: activeKey,
      currentTileType: activeTile ? activeTile.type : 'STRAIGHT_EXPRESSWAY',
      currentCorridor: this.currentCorridor,
      currentStreetName: smallStreetStatus
        ? smallStreetStatus.streetName
        : activeTile
        ? activeTile.streetName
        : tierInfo.streetName,
      gridX: activeGridX,
      gridZ: currentGridZ,
      activeTilesCount: this.tiles.size,
      mirrorBufferedTilesCount: mirrorBufferCount,
      despawnedTilesTotal: this.despawnedTilesTotal,
      upcomingTurnDirection: this.cachedTurnDirection,
      upcomingTurnLabel: this.cachedTurnLabel,
      upcomingTurnDistanceM: this.cachedTurnDistanceM,
      raycastGroundHit: activeDistrict ? true : raycastHit,
      roadTier: tierInfo.tier,
      roadTierLabel: tierInfo.tierLabel,
      trafficLightAhead,
    };

    return this.lastTelemetry;
    } finally {
      this.isUpdatingTiles = false;
    }
  }

  public getTelemetry(): StreetNavigationTelemetry {
    return this.lastTelemetry;
  }

  public getDiagnostics(): {
    activeTilesCount: number;
    mirrorBufferedTilesCount: number;
    despawnedTilesTotal: number;
    pendingBuildsCount: number;
    pendingDisposalsCount: number;
    lastDisposedTileKey: string;
    cachedTexturesCount: number;
    sharedGeosCount: number;
    sharedMatsCount: number;
  } {
    return {
      activeTilesCount: this.tiles.size,
      mirrorBufferedTilesCount: this.lastTelemetry.mirrorBufferedTilesCount,
      despawnedTilesTotal: this.despawnedTilesTotal,
      pendingBuildsCount: this.pendingBuildsCount,
      pendingDisposalsCount: this.pendingDisposalsCount,
      lastDisposedTileKey: this.lastDisposedTileKey,
      cachedTexturesCount: this.textureCache.size,
      sharedGeosCount: this.sharedTileGeoSet.size,
      sharedMatsCount: this.sharedTileMatSet.size,
    };
  }

  public markCachedTexturesDirty(): void {
    this.textureCache.forEach((tex) => {
      if (tex) tex.needsUpdate = true;
    });
    if (this.sharedLampPoolTex) this.sharedLampPoolTex.needsUpdate = true;
    if (this.sharedAsphaltMat?.map) this.sharedAsphaltMat.map.needsUpdate = true;
  }

  /**
   * Disposes unreferenced textures from the shared cache.
   * When `aggressive` is true, evicts every unreferenced texture down to 0.
   */
  public trimCaches(aggressive: boolean = false): number {
    const targetCap = aggressive ? 0 : this.lowQualityMode || this.isAndroid ? 32 : 84;
    const activeTextures = this.activeTexValueSetScratch;
    this.collectReferencedTextures(activeTextures);
    let freed = 0;
    for (const k of this.textureCache.keys()) {
      if (!aggressive && this.textureCache.size <= targetCap) break;
      const candidate = this.textureCache.get(k);
      if (candidate && !activeTextures.has(candidate) && !isSharedCachedTexture(candidate)) {
        this.textureCache.delete(k);
        try {
          candidate.dispose();
          freed++;
        } catch {}
      }
    }
    activeTextures.clear();
    return freed;
  }

  /**
   * Forces a safe re-sync of only the current sector around (playerX, playerZ) after WebGL context loss.
   */
  public rebuildAround(playerX: number, playerZ: number): void {
    if (!Number.isFinite(playerX) || !Number.isFinite(playerZ)) return;
    this.lastTileSyncZ = -99999;
    this.lastTileSyncX = -99999;
    this.lastTileBuildPending = true;
    this.markCachedTexturesDirty();
    this.update(playerX, playerZ, 0.016, true);
  }

  public getTrafficLightSystem(): TrafficLightSystem {
    return this.trafficLights;
  }

  public getWaypointGraph(): WaypointGraph {
    return this.waypointGraph;
  }

  /**
   * Returns true if a 50m tile at (playerZ) has an open left or right turnoff or side street
   */
  public getCorridorBoundsAtZ(z: number): { canTurnRight: boolean; canTurnLeft: boolean } {
    const gz = Math.round(z / RoadManager.TILE_SIZE);
    const spec = this.getTileSpec(0, gz);
    const hasRightDistrict = SMALL_STREET_DISTRICTS.some(
      (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'RIGHT' && z >= d.minZ && z <= d.maxZ
    );
    const hasLeftDistrict = SMALL_STREET_DISTRICTS.some(
      (d) => (d.roadCenterX ?? 0) === 0 && d.side === 'LEFT' && z >= d.minZ && z <= d.maxZ
    );
    const hasRightTile =
      hasRightDistrict ||
      this.tiles.has(`-1:${gz}`) ||
      spec.type === 'T_JUNCTION_RIGHT' ||
      spec.type === 'FOUR_WAY_INTERSECTION' ||
      spec.type === 'ROUNDABOUT' ||
      spec.type === 'EXPRESSWAY_INTERCHANGE';
    const hasLeftTile =
      z < 1980 &&
      (hasLeftDistrict ||
        this.tiles.has(`1:${gz}`) ||
        spec.type === 'T_JUNCTION_LEFT' ||
        spec.type === 'FOUR_WAY_INTERSECTION' ||
        spec.type === 'ROUNDABOUT' ||
        spec.type === 'EXPRESSWAY_INTERCHANGE');
    return { canTurnRight: hasRightTile, canTurnLeft: hasLeftTile };
  }

  public getTileTypeAtZ(z: number): { type: RoadTileType; centerZ: number } {
    const gz = Math.round(z / RoadManager.TILE_SIZE);
    return {
      type: this.getTileSpec(0, gz).type,
      centerZ: gz * RoadManager.TILE_SIZE,
    };
  }

  private ensureTile(gridX: number, gridZ: number) {
    const key = `${gridX}:${gridZ}`;
    if (this.tiles.has(key)) return;

    const spec = this.getTileSpec(gridX, gridZ);
    const worldX = gridX * 33.5;
    const worldZ = gridZ * RoadManager.TILE_SIZE;

    const tileRecord = this.buildTilePrefab(key, gridX, gridZ, worldX, worldZ, spec.type, spec.streetName);
    this.tiles.set(key, tileRecord);
    this.scene.add(tileRecord.group);
  }

  /**
   * Builds a 50m x 50m Modular Tile Prefab:
   * - STRAIGHT_EXPRESSWAY (Concrete jersey dividers, high-speed markings)
   * - T_JUNCTION_RIGHT / T_JUNCTION_LEFT (Branching turnoffs with arrows & triggers)
   * - FOUR_WAY_INTERSECTION (Crossroad junction opening both left & right side streets)
   * - ROUNDABOUT (Circular Lagos roundabout island with reflective chevrons)
   * - MARKET_SIDE_STREET (Lagos Environment Dressing: open concrete gutters, rusted zinc roofs,
   *   roadside Abeg shops, wooden market tables with colored tarps, and weathered compound walls)
   */
  private buildTilePrefab(
    key: string,
    gridX: number,
    gridZ: number,
    worldX: number,
    worldZ: number,
    type: RoadTileType,
    streetName: string
  ): RoadTileRecord {
    const group = new THREE.Group();
    group.position.set(worldX, 0, worldZ);

    const turnoffBoxes: RoadTileRecord['turnoffBoxes'] = [];
    const nightPools: THREE.Object3D[] = [];
    const lampPositions: Array<{ x: number; y: number; z: number }> = [];
    const tileLen = RoadManager.TILE_SIZE;
    const seed = Math.abs(gridZ * 37 + gridX * 13);

    const isBlockedLampPos = (wx: number, wz: number): boolean => {
      if (SMALL_STREET_DISTRICTS.some((d) => d.rects.some((r) => isPointInsideRect(wx, wz, r, -2.0)))) {
        return true;
      }
      if (wx < -24 && wz >= 1705 && wz <= 2155) {
        if (Math.abs(wx - -32.5) < 6.5) return true;
        if (Math.abs(wz - 1720) < 15 || Math.abs(wz - 1900) < 15 || Math.abs(wz - 2140) < 15) return true;
      }
      if (wx < -24 && wz >= 2945 && wz <= 3475) {
        if (Math.abs(wx - -32.5) < 6.5) return true;
        if (Math.abs(wz - 2960) < 15 || Math.abs(wz - 3300) < 15 || Math.abs(wz - 3460) < 15) return true;
      }
      if (wx < -24 && wz >= 1585 && wz <= 1700) return true;
      return false;
    };

    const addTileLamp = (
      localX: number,
      baseY: number,
      localZ: number,
      armDirX: number,
      poolX: number,
      poolZ: number,
      widePool: boolean = true
    ) => {
      const wx = worldX + localX;
      const wz = worldZ + localZ;
      if (baseY < 1.0 && isBlockedLampPos(wx, wz)) return;

      const pole = new THREE.Mesh(this.sharedLampPoleGeo, this.sharedLampPoleMat);
      pole.position.set(localX, baseY + 4.6, localZ);
      const arm = new THREE.Mesh(this.sharedLampArmGeo, this.sharedLampPoleMat);
      arm.position.set(localX + armDirX * 0.85, baseY + 9.15, localZ);
      const bulb = new THREE.Mesh(this.sharedLampBulbGeo, this.sharedLampGlowMat);
      bulb.position.set(localX + armDirX * 1.55, baseY + 9.05, localZ);
      const solarGeo = this.getSharedGeo('lamp-solar-panel', () => new THREE.BoxGeometry(1.18, 0.06, 0.82));
      const solarMat = this.getSharedMat('lamp-solar-mat', () =>
        new THREE.MeshStandardMaterial({ color: 0x0b2545, roughness: 0.22, metalness: 0.72 })
      );
      const solarPanel = new THREE.Mesh(solarGeo, solarMat);
      solarPanel.position.set(localX, baseY + 9.56, localZ);
      solarPanel.rotation.x = 0.28;
      group.add(pole, arm, bulb, solarPanel);

      const pool = new THREE.Mesh(
        widePool ? this.sharedLampPoolGeo : this.sharedSideLampPoolGeo,
        this.sharedLampPoolMat
      );
      pool.position.set(poolX, baseY + 0.055, poolZ);
      pool.visible = this.isNightMode && !this.lowQualityMode;
      group.add(pool);
      nightPools.push(pool);

      // Subtle high-altitude luminaire halo right beneath the 9m bulb (above eye/windshield line)
      const halo = new THREE.Mesh(this.sharedLampHaloGeo, this.sharedLampPoolMat);
      halo.position.set(localX + armDirX * 1.55, baseY + 8.95, localZ);
      halo.visible = this.isNightMode && !this.lowQualityMode;
      group.add(halo);
      nightPools.push(halo);

      lampPositions.push({
        x: worldX + localX + armDirX * 1.55,
        y: baseY + 8.8,
        z: worldZ + localZ,
      });
    };

    // Base raycastable road surface mesh (gridX=0 tucked slightly under roadSegments at y=-0.02 to prevent Z-fighting patches!)
    const roadSurfaceMesh = new THREE.Mesh(
      gridX === 0 ? this.sharedExpresswayPlaneGeo : this.sharedSideStreetPlaneGeo,
      gridX === 0 ? this.sharedAsphaltMat : this.sharedSideStreetMat
    );
    roadSurfaceMesh.rotation.x = -Math.PI / 2;
    const isMarylandTunnelTile = gridX === 0 && gridZ >= 55 && gridZ <= 62;
    roadSurfaceMesh.position.y = gridX === 0 ? (isMarylandTunnelTile ? -5.2 : -0.02) : 0.032;
    if (isMarylandTunnelTile) {
      roadSurfaceMesh.visible = false;
    }
    group.add(roadSurfaceMesh);

    if (gridX === 0) {
      // ==========================================================
      // MAIN CORRIDOR TILES (EXPRESSWAY, T-JUNCTIONS, 4-WAY, ROUNDABOUT)
      // ==========================================================
      if (type === 'STRAIGHT_EXPRESSWAY') {
        // Open median: double-yellow lines in road segments allow U-turns and crossing to opposite lane
      } else if (type === 'T_JUNCTION_RIGHT' || type === 'T_JUNCTION_LEFT') {
        const dirSign = type === 'T_JUNCTION_RIGHT' ? -1 : 1;
        // Intersecting Side-Street Apron Slab bridging outer Service Lane edge (±23.5..±34.5) out to Market Street
        const connector = new THREE.Mesh(
          this.getSharedGeo('conn-11-22', () => new THREE.PlaneGeometry(11.0, 22)),
          this.sharedSideStreetMat
        );
        connector.rotation.x = -Math.PI / 2;
        connector.position.set(dirSign * 29.0, 0.008, 0);
        group.add(connector);

        // Satellite Mini-Map Layer-1 Turnoff Strip
        const mmConnector = new THREE.Mesh(
          this.getSharedGeo('mm-conn-11-6', () => new THREE.PlaneGeometry(11.0, 6)),
          this.sharedGreenMMMat
        );
        mmConnector.rotation.x = -Math.PI / 2;
        mmConnector.position.set(dirSign * 29.0, 0.28, 0);
        mmConnector.layers.set(1);
        group.add(mmConnector);

        // Glowing Turn Arrows on service lane exit
        const arrowMesh = new THREE.Mesh(
          this.getSharedGeo('turn-arrow-cone', () => new THREE.ConeGeometry(0.85, 2.2, 3)),
          this.sharedYellowBasicMat
        );
        arrowMesh.rotation.x = Math.PI / 2;
        arrowMesh.rotation.z = -dirSign * (Math.PI / 3);
        arrowMesh.position.set(dirSign * 22.0, 0.08, 0);
        group.add(arrowMesh);

        // Bounding Box Trigger for Turnoff
        turnoffBoxes.push({
          targetCorridor: dirSign < 0 ? 'RIGHT_MARKET_STREET' : 'LEFT_MARKET_STREET',
          direction: dirSign < 0 ? 'RIGHT' : 'LEFT',
          label: streetName,
          box: new THREE.Box3(
            new THREE.Vector3(dirSign < 0 ? -39 : 23, -1, worldZ - 18),
            new THREE.Vector3(dirSign < 0 ? -23 : 39, 6, worldZ + 18)
          ),
        });
        // Register with active 3D Traffic Light System (Street Turn)
        this.trafficLights.registerJunction(key, streetName, worldZ, 40, 3, 10, {
          roadCenterX: 0,
          roadWidth: 48,
          junctionKind: 'STREET_TURN',
          turnSide: dirSign < 0 ? 'RIGHT' : 'LEFT',
        });
        // Streetlights on outer service curbs & turnoff apron
        [-24.8, 24.8].forEach((lx) => {
          [-15, 15].forEach((lz) => {
            const armDir = lx < 0 ? 1 : -1;
            addTileLamp(lx, 0, lz, armDir, lx + armDir * 4.5, lz, true);
          });
        });
        addTileLamp(dirSign * 27.5, 0, -10.5, -dirSign, dirSign * 26.5, -5.0, false);
        addTileLamp(dirSign * 27.5, 0, 10.5, -dirSign, dirSign * 26.5, 5.0, false);
      } else if (type === 'FOUR_WAY_INTERSECTION') {
        const isLagoonEast = worldZ >= 1980;
        // Register with active 3D Traffic Light System
        this.trafficLights.registerJunction(key, streetName, worldZ, 40, 3, 10, {
          roadCenterX: 0,
          roadWidth: 48,
          junctionKind: 'INTERSECTION',
          turnSide: isLagoonEast ? 'RIGHT' : 'BOTH',
        });

        // 4-Way Crossroad Aprons bridging Service Lanes out to Market Side Streets
        const dirSigns = isLagoonEast ? [-1] : [-1, 1];
        dirSigns.forEach((dirSign) => {
          const crossArm = new THREE.Mesh(
            this.sharedCrossApronGeo,
            this.sharedSideStreetMat
          );
          crossArm.rotation.x = -Math.PI / 2;
          crossArm.position.set(dirSign * 29.0, 0.008, 0);
          group.add(crossArm);

          const mmCross = new THREE.Mesh(
            this.getSharedGeo('mm-cross-11-6.5', () => new THREE.PlaneGeometry(11.0, 6.5)),
            this.sharedCyanMMMat
          );
          mmCross.rotation.x = -Math.PI / 2;
          mmCross.position.set(dirSign * 29.0, 0.28, 0);
          mmCross.layers.set(1);
          group.add(mmCross);

          turnoffBoxes.push({
            targetCorridor: dirSign < 0 ? 'RIGHT_MARKET_STREET' : 'LEFT_MARKET_STREET',
            direction: dirSign < 0 ? 'RIGHT' : 'LEFT',
            label: streetName,
            box: new THREE.Box3(
              new THREE.Vector3(dirSign < 0 ? -39 : 23, -1, worldZ - 20),
              new THREE.Vector3(dirSign < 0 ? -23 : 39, 6, worldZ + 20)
            ),
          });
        });

        // White Zebra Crossing Stripes across main & service lanes
        for (let zx = -22; zx <= 22; zx += 2.2) {
          if (isLagoonEast && zx > 13.5) continue;
          const stripe = new THREE.Mesh(
            this.sharedZebraGeo,
            this.sharedWhiteBasicMat
          );
          stripe.rotation.x = -Math.PI / 2;
          stripe.position.set(zx, 0.04, -12);
          group.add(stripe);
        }
        // 4-Way Intersection Corner Lights + Side Arm Lamps
        [-24.8, 24.8].forEach((lx) => {
          if (isLagoonEast && lx > 0) return;
          [-15, 15].forEach((lz) => {
            const armDir = lx < 0 ? 1 : -1;
            addTileLamp(lx, 0, lz, armDir, lx + armDir * 5.2, lz, true);
          });
        });
        dirSigns.forEach((dirSign) => {
          addTileLamp(dirSign * 28.0, 0, 11.2, -dirSign, dirSign * 27.0, 3.0, false);
        });
      } else if (type === 'ROUNDABOUT') {
        // ==========================================================
        // 🌀 CHAOTIC LAGOS MARKET ROUNDABOUT PREFAB
        // Wide circular asphalt ring, yellow/black hazard curbs, central monument
        // & clocktower, rotating 3-sided high-rise billboard pylons, street vendors
        // with colorful tarps, hawkers carrying Gala/Lacasera trays, parked yellow
        // Keke Marwas — free-flowing roundabout (no phantom traffic light stop!)
        // ==========================================================

        // 1. Roundabout Asphalt Apron Slab proportioned cleanly inside 28m road (zero overhang)
        const ringApron = new THREE.Mesh(
          this.getSharedGeo('rb-apron', () => new THREE.PlaneGeometry(28.0, 36.0)),
          this.sharedAsphaltMat
        );
        ringApron.rotation.x = -Math.PI / 2;
        ringApron.position.y = 0.009;
        group.add(ringApron);

        // 2. Proportional Center Green Grass Island (3.1m radius leaves ~11m drivable circulation lane on each side)
        const islandRadius = 3.1;
        const grassIsland = new THREE.Mesh(
          this.getSharedGeo('rb-grass', () => new THREE.CylinderGeometry(islandRadius, islandRadius + 0.2, 0.34, 24)),
          this.sharedGrassIslandMat
        );
        grassIsland.position.set(0, 0.17, 0);
        group.add(grassIsland);

        // 3. Lagos Hazard Curb Ring (Yellow and Black Checkers)
        const curbMat = this.getSharedMat('curb-mat', () =>
          new THREE.MeshStandardMaterial({
            map: this.getCachedTexture('curb-tex', () => createCurbTexture()),
            roughness: 0.7,
          })
        );
        const curbCylinder = new THREE.Mesh(
          this.getSharedGeo('rb-curb', () => new THREE.CylinderGeometry(islandRadius + 0.08, islandRadius + 0.22, 0.36, 24, 1, true)),
          curbMat
        );
        curbCylinder.position.set(0, 0.18, 0);
        group.add(curbCylinder);

        // 4. Compact Proportional Central Landmark Monument & Clocktower
        const monumentBase = new THREE.Mesh(
          this.getSharedGeo('rb-monument-base', () => new THREE.BoxGeometry(2.0, 0.6, 2.0)),
          this.sharedWeatheredWallMat
        );
        monumentBase.position.set(0, 0.52, 0);
        group.add(monumentBase);

        const clockTower = new THREE.Mesh(
          this.getSharedGeo('rb-clock-tower', () => new THREE.BoxGeometry(1.3, 2.8, 1.3)),
          this.sharedClockTowerMat
        );
        clockTower.position.set(0, 2.2, 0);
        group.add(clockTower);

        // Clock Faces on 4 sides
        const clockMat = this.sharedClockGlowMat;
        const clockFaceGeo = this.getSharedGeo('rb-clock-face', () => new THREE.CircleGeometry(0.36, 14));
        [-0.67, 0.67].forEach((cx) => {
          const face = new THREE.Mesh(clockFaceGeo, clockMat);
          face.position.set(cx, 2.9, 0);
          face.rotation.y = cx > 0 ? Math.PI / 2 : -Math.PI / 2;
          group.add(face);
        });
        [-0.67, 0.67].forEach((cz) => {
          const face = new THREE.Mesh(clockFaceGeo, clockMat);
          face.position.set(0, 2.9, cz);
          face.rotation.y = cz > 0 ? 0 : Math.PI;
          group.add(face);
        });

        // Golden Obelisk Spire & Green-White-Green Nigerian Flag Ribbon
        const spire = new THREE.Mesh(
          this.getSharedGeo('rb-spire', () => new THREE.CylinderGeometry(0.12, 0.5, 2.5, 4)),
          this.sharedSpireGoldMat
        );
        spire.position.set(0, 5.05, 0);
        group.add(spire);

        const flagRibbon = new THREE.Mesh(
          this.getSharedGeo('rb-flag', () => new THREE.BoxGeometry(1.4, 0.25, 1.4)),
          this.sharedFlagGreenMat
        );
        flagRibbon.position.set(0, 3.7, 0);
        group.add(flagRibbon);

        // 5. Compact Overhead Advertising Billboard Pylon
        const billboardPanel = new THREE.Mesh(
          this.getSharedGeo('rb-billboard', () => new THREE.BoxGeometry(0.12, 1.5, 3.0)),
          this.getSharedMat('rb-billboard-wa-mat', () =>
            new THREE.MeshBasicMaterial({
              map: this.getCachedTexture('billboard-wa-08114247388-v2', () =>
                createSignboardTexture('ADVERTISE WITH US', '08114247388', '#ffffff')
              ),
            })
          )
        );
        billboardPanel.position.set(0, 7.1, 0);
        billboardPanel.rotation.y = Math.PI / 4;
        group.add(billboardPanel);

        const isLagoonEast = worldZ >= 1980;
        // 6. Roundabout Blue Directional Signposts
        const rSignMesh = new THREE.Mesh(
          this.getSharedGeo('rb-rsign', () => new THREE.BoxGeometry(0.1, 1.8, 3.2)),
          this.getSharedMat(`rb-sign-mat:${streetName}`, () =>
            new THREE.MeshBasicMaterial({
              map: this.getCachedTexture(`roundabout-sign:${streetName}`, () =>
                createRoundaboutSignTexture(streetName)
              ),
            })
          )
        );
        rSignMesh.position.set(isLagoonEast ? -25.2 : 25.2, 2.2, -18.0);
        group.add(rSignMesh);

        // 7. Market Hustle & Chaotic Stalls along Outer Sidewalk Perimeter (outside service lanes)
        const stallOffsets = [
          { x: -26.5, z: -12.0, colorIdx: 0 },
          { x: -27.2, z: 8.0, colorIdx: 1 },
          { x: 26.5, z: -10.0, colorIdx: 2 },
          { x: 27.2, z: 12.0, colorIdx: 3 },
          { x: -26.2, z: 18.0, colorIdx: 4 },
          { x: 26.4, z: 19.0, colorIdx: 5 },
        ].filter((st) => !isLagoonEast || st.x < 0);

        const rbTableGeo = this.getSharedGeo('rb-stall-table', () => new THREE.BoxGeometry(1.8, 0.8, 2.2));
        const rbTarpGeo = this.getSharedGeo('rb-stall-tarp', () => new THREE.ConeGeometry(1.8, 0.9, 4));
        const rbCrateGeo = this.getSharedGeo('rb-stall-crate', () => new THREE.BoxGeometry(0.65, 0.35, 0.8));
        stallOffsets.forEach((st) => {
          const table = new THREE.Mesh(rbTableGeo, this.sharedWoodTableMat);
          table.position.set(st.x, 0.4, st.z);
          group.add(table);

          const tarp = new THREE.Mesh(
            rbTarpGeo,
            this.sharedTarpMats[st.colorIdx % this.sharedTarpMats.length]
          );
          tarp.position.set(st.x, 2.1, st.z);
          group.add(tarp);

          const crate = new THREE.Mesh(rbCrateGeo, this.sharedYellowAccentMat);
          crate.position.set(st.x, 0.95, st.z);
          group.add(crate);
        });

        // 8. Parked Yellow Bajaj Keke Marwa Waiting Staging Bay (outside outer curb)
        const kekeGroup = new THREE.Group();
        kekeGroup.position.set(-25.5, 0, -2.5);
        kekeGroup.rotation.y = -Math.PI / 6;
        const kekeBody = new THREE.Mesh(
          this.getSharedGeo('rb-keke-body', () => new THREE.BoxGeometry(1.4, 1.3, 2.4)),
          this.sharedYellowAccentMat
        );
        kekeBody.position.y = 0.85;
        const kekeCanopy = new THREE.Mesh(
          this.getSharedGeo('rb-keke-canopy', () => new THREE.BoxGeometry(1.35, 0.2, 2.2)),
          this.sharedGrillMetalMat
        );
        kekeCanopy.position.y = 1.6;
        kekeGroup.add(kekeBody, kekeCanopy);
        group.add(kekeGroup);

        // 9. Street Hawkers near outer sidewalk crossings
        const hawkerBodyGeo = this.getSharedGeo('rb-hawker-body', () => new THREE.CylinderGeometry(0.25, 0.3, 1.4, 8));
        const hawkerHeadGeo = this.getSharedGeo('rb-hawker-head', () => new THREE.SphereGeometry(0.18, 8, 8));
        const hawkerTrayGeo = this.getSharedGeo('rb-hawker-tray', () => new THREE.CylinderGeometry(0.48, 0.48, 0.08, 12));
        (isLagoonEast ? [-24.8] : [-24.8, 24.8]).forEach((hx, idx) => {
          const hawker = new THREE.Group();
          hawker.position.set(hx, 0, idx === 0 ? -15 : 15);
          const body = new THREE.Mesh(
            hawkerBodyGeo,
            idx === 0 ? this.sharedSpireGoldMat : this.sharedBlueCarMat
          );
          body.position.y = 0.7;
          const head = new THREE.Mesh(hawkerHeadGeo, this.sharedSkinBrownMat);
          head.position.y = 1.5;
          const tray = new THREE.Mesh(hawkerTrayGeo, this.sharedSpireGoldMat);
          tray.position.y = 1.72;
          hawker.add(body, head, tray);
          group.add(hawker);
        });

        // 10. Turnoff Triggers linking to Left & Right Market Corridors
        (isLagoonEast ? [-1] : [-1, 1]).forEach((dirSign) => {
          turnoffBoxes.push({
            targetCorridor: dirSign < 0 ? 'RIGHT_MARKET_STREET' : 'LEFT_MARKET_STREET',
            direction: dirSign < 0 ? 'RIGHT' : 'LEFT',
            label: streetName,
            box: new THREE.Box3(
              new THREE.Vector3(dirSign < 0 ? -39 : 23, -1, worldZ - 20),
              new THREE.Vector3(dirSign < 0 ? -23 : 39, 6, worldZ + 20)
            ),
          });
        });
        // 11. Roundabout Perimeter & Island Night Streetlights
        (isLagoonEast ? [-25.2] : [-25.2, 25.2]).forEach((lx) => {
          [-16, 0, 16].forEach((lz) => {
            const armDir = lx < 0 ? 1 : -1;
            addTileLamp(lx, 0, lz, armDir, lx + armDir * 5.2, lz, true);
          });
        });
      } else if (type === 'EXPRESSWAY_INTERCHANGE') {
        // ==========================================================
        // 🌉 MAJOR EXPRESSWAY FLYOVER INTERCHANGE PREFAB
        // ==========================================================
        this.trafficLights.registerJunction(key, streetName, worldZ, 40, 3, 10);

        // 1. Reinforced Concrete Support Piers Outside Service Lanes (x = -24.8m & +24.8m, or +14.8m on Lagoon edge)
        const isLagoonEastFlyover = worldZ >= 1980;
        const pierGeo = this.getSharedGeo('int-pier', () => new THREE.BoxGeometry(1.6, 7.6, 3.4));
        const pierCurbGeo = this.getSharedGeo('int-pier-curb', () => new THREE.BoxGeometry(1.8, 1.2, 3.6));
        const pierCurbMat = this.getSharedMat('int-pier-curb-mat', () =>
          new THREE.MeshStandardMaterial({
            map: this.getCachedTexture('curb-tex', () => createCurbTexture()),
            roughness: 0.6,
          })
        );
        [-24.8, 24.8].forEach((px) => {
          const pier = new THREE.Mesh(pierGeo, this.sharedWeatheredWallMat);
          pier.position.set(px, 3.8, 0);
          group.add(pier);

          const pierCurb = new THREE.Mesh(pierCurbGeo, pierCurbMat);
          pierCurb.position.set(px, 0.6, 0);
          group.add(pierCurb);
        });

        // 2. Heavy Flyover Bridge Deck spanning Mainland highway + service lanes
        const bridgeWidth = 11.5;
        const bridgeLength = 54.0;
        const bridgeHeight = 7.4;

        const bridgeSlab = new THREE.Mesh(
          this.getSharedGeo('int-bridge-slab', () => new THREE.BoxGeometry(bridgeLength, 1.1, bridgeWidth)),
          this.sharedWeatheredWallMat
        );
        bridgeSlab.position.set(0, bridgeHeight, 0);
        group.add(bridgeSlab);

        const flyoverTarmac = new THREE.Mesh(
          this.getSharedGeo('int-flyover-tarmac', () => new THREE.PlaneGeometry(bridgeLength, bridgeWidth - 0.8)),
          this.sharedAsphaltMat
        );
        flyoverTarmac.rotation.x = -Math.PI / 2;
        flyoverTarmac.position.set(0, bridgeHeight + 0.56, 0);
        group.add(flyoverTarmac);

        const parapetGeo = this.getSharedGeo('int-parapet', () => new THREE.BoxGeometry(bridgeLength, 0.95, 0.35));
        [-bridgeWidth / 2 + 0.2, bridgeWidth / 2 - 0.2].forEach((pz) => {
          const parapet = new THREE.Mesh(parapetGeo, this.sharedConcreteDividerMat);
          parapet.position.set(0, bridgeHeight + 0.98, pz);
          group.add(parapet);
        });

        // 3. Overhead Static Vehicles on Flyover Bridge
        const truckGroup = new THREE.Group();
        truckGroup.position.set(-6.0, bridgeHeight + 0.56, -2.5);
        const truckCab = new THREE.Mesh(
          this.getSharedGeo('int-truck-cab', () => new THREE.BoxGeometry(2.4, 2.2, 2.0)),
          this.sharedRedTruckMat
        );
        truckCab.position.set(-2.0, 1.1, 0);
        const truckTrailer = new THREE.Mesh(
          this.getSharedGeo('int-truck-trailer', () => new THREE.BoxGeometry(6.5, 2.8, 2.2)),
          this.sharedTrailerMat
        );
        truckTrailer.position.set(2.8, 1.4, 0);
        truckGroup.add(truckCab, truckTrailer);
        group.add(truckGroup);

        const carMesh = new THREE.Mesh(
          this.getSharedGeo('int-car', () => new THREE.BoxGeometry(3.6, 1.2, 1.6)),
          this.sharedBlueCarMat
        );
        carMesh.position.set(8.5, bridgeHeight + 1.2, 2.2);
        group.add(carMesh);

        // 4. Ground-Level Curving On-Ramps and Off-Ramps
        [-1, 1].forEach((dirSign) => {
          if (worldZ >= 1975 && dirSign > 0) return;
          const rampApron = new THREE.Mesh(
            this.sharedRampApronGeo,
            this.sharedSideStreetMat
          );
          rampApron.rotation.x = -Math.PI / 2;
          rampApron.position.set(dirSign * 29.0, 0.008, 0);
          group.add(rampApron);

          turnoffBoxes.push({
            targetCorridor: dirSign < 0 ? 'RIGHT_MARKET_STREET' : 'LEFT_MARKET_STREET',
            direction: dirSign < 0 ? 'RIGHT' : 'LEFT',
            label: dirSign < 0 ? 'Exit to Service Lane / Alausa' : 'Merge to Flyover On-Ramp',
            box: new THREE.Box3(
              new THREE.Vector3(dirSign < 0 ? -39 : 23, -1, worldZ - 20),
              new THREE.Vector3(dirSign < 0 ? -23 : 39, 6, worldZ + 20)
            ),
          });
        });

        // 5. Massive Green Lagos State Highway Overhead Gantry
        const gantryGroup = new THREE.Group();
        gantryGroup.position.set(0, 0, -14.5);

        const gantryCorridorBounds = this.getCorridorBoundsAtZ(worldZ - 14.5);
        const leftColX = gantryCorridorBounds.canTurnRight ? -37.2 : -24.6;
        const rightColX =
          !isLagoonEastFlyover && gantryCorridorBounds.canTurnLeft ? 37.2 : 24.6;

        const gantryPoleGeo = this.getSharedGeo('int-gantry-pole', () => new THREE.CylinderGeometry(0.18, 0.24, 14.0, 10));
        [leftColX, rightColX].forEach((gx) => {
          const pole = new THREE.Mesh(gantryPoleGeo, this.sharedConcreteDividerMat);
          pole.position.set(gx, 7.0, 0);
          gantryGroup.add(pole);
        });

        const crossbarSpan = Math.abs(rightColX - leftColX) + 1.0;
        const crossbarCenterX = (leftColX + rightColX) * 0.5;
        const crossbar = new THREE.Mesh(
          this.getSharedGeo(`int-crossbar:${crossbarSpan.toFixed(1)}`, () => new THREE.CylinderGeometry(0.14, 0.14, crossbarSpan, 10)),
          this.sharedConcreteDividerMat
        );
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(crossbarCenterX, 13.7, 0);
        gantryGroup.add(crossbar);

        const gantrySignBoard = new THREE.Mesh(
          this.getSharedGeo('int-gantry-board', () => new THREE.BoxGeometry(24.0, 2.5, 0.14)),
          this.getSharedMat('int-gantry-sign-mat', () =>
            new THREE.MeshBasicMaterial({
              map: this.getCachedTexture('highway-gantry-tmb', () =>
                createHighwayGantrySignTexture(
                  'THIRD MAINLAND BRIDGE • CMS • VI',
                  'IKORODU / GBAGADA',
                  'AIRPORT ROAD / IKEJA'
                )
              ),
            })
          )
        );
        gantrySignBoard.position.set(0, 12.2, 0);
        gantryGroup.add(gantrySignBoard);

        group.add(gantryGroup);

        // 6. White Stop Line across the expressway & service lanes
        const stopLine = new THREE.Mesh(
          this.getSharedGeo('int-stop-line', () => new THREE.PlaneGeometry(46.0, 0.8)),
          this.sharedWhiteBasicMat
        );
        stopLine.rotation.x = -Math.PI / 2;
        stopLine.position.set(0, 0.045, -13.5);
        group.add(stopLine);

        // 7. Interchange Ground Lamps, Under-Flyover Lighting & Upper Bridge Deck Streetlights
        [-24.8, 24.8].forEach((lx) => {
          [-16, 16].forEach((lz) => {
            const armDir = lx < 0 ? 1 : -1;
            addTileLamp(lx, 0, lz, armDir, lx + armDir * 5.0, lz, true);
          });
        });
        [-22.0, -7.0, 7.0, 22.0].forEach((fx) => {
          addTileLamp(fx, bridgeHeight + 0.56, -5.2, 0, fx, 0, false);
        });
        [-1, 1].forEach((dirSign) => {
          if (isLagoonEastFlyover && dirSign > 0) return;
          addTileLamp(dirSign * 27.5, 0, -11.5, -dirSign, dirSign * 26.5, 0, false);
        });
      } else if (type === 'BUS_STOP_BAY') {
        // ==========================================================
        // DEDICATED BUS-STOP PULL-OFF BAY PREFAB (FLUSH WITH SERVICE LANE & SHELTERS)
        // ==========================================================
        const isLagoonEast = worldZ >= 1980;
        const matchedBayJuncs = DEFAULT_JUNCTIONS.filter(
          (j) => !j.isOffCorridor && (j.xOffsetMeters || 0) === 0 && Math.abs(j.distanceMarkerMeters - worldZ) <= 28
        );
        const baySidesSet = new Set<-1 | 1>();
        if (matchedBayJuncs.length > 0) {
          matchedBayJuncs.forEach((j) => {
            const jSide = isLagoonEast ? 'RIGHT' : (j.side || 'BOTH');
            if (jSide === 'RIGHT' || jSide === 'BOTH') baySidesSet.add(-1);
            if (!isLagoonEast && (jSide === 'LEFT' || jSide === 'BOTH')) baySidesSet.add(1);
          });
        } else {
          baySidesSet.add(-1);
          if (!isLagoonEast) baySidesSet.add(1);
        }
        const baySides = Array.from(baySidesSet);

        baySides.forEach((baySideSign) => {
          const bayCenterX = baySideSign * 21.4;

          // 1. Flush Bus Bay Asphalt Slab (matches textured asphalt, zero black patch!)
          const baySlab = new THREE.Mesh(
            this.sharedBaySlabGeo,
            this.sharedAsphaltMat
          );
          baySlab.rotation.x = -Math.PI / 2;
          baySlab.position.set(bayCenterX, 0.009, 0);
          group.add(baySlab);

          // 2. Deceleration Entry Taper along outer service lane edge
          const entryTaper = new THREE.Mesh(
            this.sharedBayTaperGeo,
            this.sharedAsphaltMat
          );
          entryTaper.rotation.x = -Math.PI / 2;
          entryTaper.rotation.z = baySideSign * -0.28;
          entryTaper.position.set(baySideSign * 20.1, 0.0085, -20.0);
          group.add(entryTaper);

          // 3. Acceleration Merge Exit Taper
          const exitTaper = new THREE.Mesh(
            this.sharedBayTaperGeo,
            this.sharedAsphaltMat
          );
          exitTaper.rotation.x = -Math.PI / 2;
          exitTaper.rotation.z = baySideSign * 0.28;
          exitTaper.position.set(baySideSign * 20.1, 0.0085, 20.0);
          group.add(exitTaper);

          // 4. Yellow Diagonal Hazard Hatch Markings on Bay Tarmac
          for (let hz = -12; hz <= 12; hz += 4.5) {
            const hatch = new THREE.Mesh(
              this.sharedBayHatchGeo,
              this.sharedYellowBasicMat
            );
            hatch.rotation.x = -Math.PI / 2;
            hatch.rotation.z = 0.65;
            hatch.position.set(bayCenterX, 0.018, hz);
            group.add(hatch);
          }

          // 5. Mini-map layer-1 beacon (shelter itself is rendered by syncJunctionShelters to avoid duplicate overlapping bus stops)
          const mmBay = new THREE.Mesh(
            this.sharedBaySlabGeo,
            this.sharedGreenMMMat
          );
          mmBay.rotation.x = -Math.PI / 2;
          mmBay.position.set(bayCenterX, 0.35, 0);
          mmBay.layers.set(1);
          group.add(mmBay);

          [-11, 11].forEach((lz) => {
            addTileLamp(baySideSign * 24.8, 0, lz, -baySideSign, bayCenterX - baySideSign * 0.8, lz, false);
          });
        });

        // Bus Bay Service-Lane Outer Streetlights on right curb if not already lit
        if (!isLagoonEast && !baySides.includes(-1)) {
          [-16, 0, 16].forEach((lz) => {
            addTileLamp(-24.8, 0, lz, 1, -19.5, lz, true);
          });
        }
      }
    } else {
      // ==========================================================
      // 4. LAGOS-THEMED SIDE STREET DRESSING (MARKET_SIDE_STREET)
      // Open concrete gutters, rusted zinc roofs, roadside Abeg shops,
      // wooden market tables, colored tarps, and weathered compound walls!
      // ==========================================================
      const outerSide = gridX < 0 ? -1 : 1; // Outer edge of side street away from highway
      const sideKey = outerSide < 0 ? 'RIGHT' : 'LEFT';
      const tileStops = DEFAULT_JUNCTIONS.filter((j) => {
        if (j.isOffCorridor || (j.xOffsetMeters || 0) !== 0) return false;
        const jSide = j.distanceMarkerMeters >= 1980 ? 'RIGHT' : j.side || 'BOTH';
        if (jSide !== 'BOTH' && jSide !== sideKey) return false;
        return Math.abs(j.distanceMarkerMeters - worldZ) <= 42;
      });

      // 4a. Open Concrete Drainage Gutters on Edges of the Side Street (skip inner gutter beside bus stop shelters)
      const gutterChannelGeo = this.getSharedGeo('ms-gutter-chan', () => new THREE.PlaneGeometry(0.95, tileLen));
      const gutterLipGeo = this.getSharedGeo('ms-gutter-lip', () => new THREE.BoxGeometry(0.16, 0.26, tileLen));
      const gutterCrossingGeo = this.getSharedGeo('ms-gutter-cross', () => new THREE.BoxGeometry(1.25, 0.08, 1.8));
      [-4.8, 4.8].forEach((gx) => {
        if (gx === -outerSide * 4.8 && tileStops.length > 0) return;
        const gutterChannel = new THREE.Mesh(gutterChannelGeo, this.sharedGutterWaterMat);
        gutterChannel.rotation.x = -Math.PI / 2;
        gutterChannel.position.set(gx, 0.04, 0);
        group.add(gutterChannel);

        const lipLeft = new THREE.Mesh(gutterLipGeo, this.sharedGutterWallMat);
        lipLeft.position.set(gx - 0.45, 0.13, 0);
        const lipRight = new THREE.Mesh(gutterLipGeo, this.sharedGutterWallMat);
        lipRight.position.set(gx + 0.45, 0.13, 0);
        group.add(lipLeft, lipRight);

        for (let sz = -18; sz <= 18; sz += 18) {
          const crossingSlab = new THREE.Mesh(gutterCrossingGeo, this.sharedWoodTableMat);
          crossingSlab.position.set(gx, 0.25, sz);
          group.add(crossingSlab);
        }
      });

      // 4b. Dedicated Roadside Car Park Strip + Compact Sidewalk Apron & Compound Wall
      const streetParkBay = new THREE.Mesh(
        this.getSharedGeo('ms-park-bay', () => new THREE.BoxGeometry(2.8, 0.05, tileLen - 2)),
        this.sharedAsphaltMat
      );
      streetParkBay.position.set(outerSide * 5.7, 0.025, 0);
      group.add(streetParkBay);

      const stallLineGeo = this.getSharedGeo('ms-stall-line', () => new THREE.BoxGeometry(2.2, 0.018, 0.14));
      [-14, -7, 0, 7, 14].forEach((pz) => {
        const stallLine = new THREE.Mesh(stallLineGeo, this.sharedWhiteBasicMat);
        stallLine.position.set(outerSide * 5.7, 0.058, pz);
        group.add(stallLine);
      });

      const sidewalkApron = new THREE.Mesh(
        this.getSharedGeo('ms-sidewalk-apron', () => new THREE.BoxGeometry(3.8, 0.14, tileLen - 1)),
        this.sharedConcreteDividerMat
      );
      sidewalkApron.position.set(outerSide * 8.9, 0.07, 0);
      group.add(sidewalkApron);

      const compoundWall = new THREE.Mesh(
        this.getSharedGeo('ms-compound-wall', () => new THREE.BoxGeometry(0.42, 2.5, tileLen - 2)),
        this.sharedWeatheredWallMat
      );
      compoundWall.position.set(outerSide * 10.9, 1.25, 0);
      group.add(compoundWall);

      // Streetlamp poles with warm glowing bulbs lighting up the shifted car park & side street (skip near bus stop bays)
      [-15, 15].forEach((lz) => {
        if (tileStops.some((j) => Math.abs(worldZ + lz - j.distanceMarkerMeters) <= 17.5)) return;
        addTileLamp(outerSide * 7.8, 0, lz, -outerSide, outerSide * 3.8, lz, false);
      });

      // 4c. Roadside "Abeg" Kiosk Shops + Suya Barrel Grill Stands Shifted Behind the Car Park Strip
      const shopLabels = [
        ['ALABA TECH & SOUND', 'WOOFERS • CHARGERS • FLASH DRIVE'],
        ['MAMA RISI BUKKA', 'HOT AMALA • GBEGIRI • ASSORTED'],
        ['IYA BASIRA PROVISIONS', 'COLD MINERALS • BREAD • INDOMIE'],
        ['CHUKWUDI PHONE CHARGE', 'GEN DEY ON • ACCESSORIES'],
      ];

      const abegShopGeo = this.getSharedGeo('ms-abeg-shop', () => new THREE.BoxGeometry(3.0, 2.4, 4.2));
      const zincRoofGeo = this.getSharedGeo('ms-zinc-roof', () => new THREE.BoxGeometry(3.7, 0.14, 4.8));
      const signBoardGeo = this.getSharedGeo('ms-abeg-sign', () => new THREE.BoxGeometry(0.1, 0.65, 3.4));
      const grillDrumGeo = this.getSharedGeo('ms-suya-drum', () => new THREE.CylinderGeometry(0.42, 0.42, 1.6, 12, 1, false, 0, Math.PI));
      const emberBedGeo = this.getSharedGeo('ms-suya-ember', () => new THREE.BoxGeometry(0.68, 0.08, 1.45));
      const standLegGeo = this.getSharedGeo('ms-suya-leg', () => new THREE.BoxGeometry(0.62, 0.85, 0.08));
      const suyaBulbGeo = this.getSharedGeo('ms-suya-bulb', () => new THREE.SphereGeometry(0.11, 8, 8));
      const tableTopGeo = this.getSharedGeo('ms-table-top', () => new THREE.BoxGeometry(1.4, 0.12, 2.4));
      const tableSupportGeo = this.getSharedGeo('ms-table-supp', () => new THREE.BoxGeometry(1.1, 0.8, 2.0));
      const tarpCanopyGeo = this.getSharedGeo('ms-tarp-canopy', () => new THREE.BoxGeometry(2.2, 0.08, 2.9));
      const bambooPoleGeo = this.getSharedGeo('ms-bamboo-pole', () => new THREE.CylinderGeometry(0.035, 0.04, 1.4, 6));

      for (let sz = -17; sz <= 17; sz += 17) {
        if (tileStops.some((j) => Math.abs(worldZ + sz - j.distanceMarkerMeters) <= 17.5 || Math.abs(worldZ + sz + 4.8 - j.distanceMarkerMeters) <= 17.5)) {
          continue;
        }
        const itemSeed = Math.abs(seed + Math.round(sz));
        const shopMat = this.sharedAbegShopMats[itemSeed % this.sharedAbegShopMats.length];
        const tarpMat = this.sharedTarpMats[(itemSeed + 2) % this.sharedTarpMats.length];
        const labelPair = shopLabels[itemSeed % shopLabels.length];
        const isSuyaStand = Math.round(sz) === 0;

        // Roadside "Abeg" Shop Kiosk Body
        const abegShop = new THREE.Mesh(abegShopGeo, shopMat);
        abegShop.position.set(outerSide * 9.1, 1.32, sz);
        group.add(abegShop);

        // Slanted Rusted Corrugated Zinc Roof overhanging the shop
        const zincRoof = new THREE.Mesh(zincRoofGeo, this.sharedRustedZincMat);
        zincRoof.position.set(outerSide * 8.9, 2.64, sz);
        zincRoof.rotation.z = -outerSide * 0.12;
        group.add(zincRoof);

        // Shopfront Signboard
        const signTitle = isSuyaStand ? 'MALLAM HOT BEEF SUYA' : labelPair[0];
        const signSub = isSuyaStand ? 'SPICY YAJI · ONIONS · COLD MALT' : labelPair[1];
        const signMat = this.getSharedMat(`abeg-sign-mat:${signTitle}`, () =>
          new THREE.MeshStandardMaterial({
            map: this.getCachedTexture(`abeg-sign:${signTitle}`, () =>
              createSignboardTexture(signTitle, signSub, isSuyaStand ? '#991b1b' : '#b45309')
            ),
            roughness: 0.5,
          })
        );
        const signBoard = new THREE.Mesh(signBoardGeo, signMat);
        signBoard.position.set(outerSide * 7.55, 2.27, sz);
        group.add(signBoard);

        if (isSuyaStand) {
          const grillDrum = new THREE.Mesh(grillDrumGeo, this.sharedGrillMetalMat);
          grillDrum.rotation.z = Math.PI / 2;
          grillDrum.rotation.y = Math.PI / 2;
          grillDrum.position.set(outerSide * 7.8, 0.92, sz + 4.8);
          group.add(grillDrum);

          const emberBed = new THREE.Mesh(emberBedGeo, this.sharedEmberMat);
          emberBed.position.set(outerSide * 7.8, 0.96, sz + 4.8);
          group.add(emberBed);

          [-0.6, 0.6].forEach((lz) => {
            const standLeg = new THREE.Mesh(standLegGeo, this.sharedGrillMetalMat);
            standLeg.position.set(outerSide * 7.8, 0.48, sz + 4.8 + lz);
            group.add(standLeg);
          });

          const suyaBulb = new THREE.Mesh(suyaBulbGeo, this.sharedLampGlowMat);
          suyaBulb.position.set(outerSide * 7.65, 2.02, sz + 4.8);
          group.add(suyaBulb);
        } else {
          const tableTop = new THREE.Mesh(tableTopGeo, this.sharedWoodTableMat);
          tableTop.position.set(outerSide * 7.85, 0.92, sz + 4.8);
          group.add(tableTop);

          const tableSupport = new THREE.Mesh(tableSupportGeo, this.sharedWoodTableMat);
          tableSupport.position.set(outerSide * 7.85, 0.46, sz + 4.8);
          group.add(tableSupport);
        }

        // Colored Tarp Canopy pitched over the stall / Suya stand
        const tarpCanopy = new THREE.Mesh(tarpCanopyGeo, tarpMat);
        tarpCanopy.position.set(outerSide * 7.85, 2.25, sz + 4.8);
        tarpCanopy.rotation.z = -outerSide * 0.15;
        group.add(tarpCanopy);

        [-1.15, 1.15].forEach((pz) => {
          const pole = new THREE.Mesh(bambooPoleGeo, this.sharedWoodTableMat);
          pole.position.set(outerSide * 7.25, 1.55, sz + 4.8 + pz);
          group.add(pole);
        });
      }
    }

    return {
      key,
      gridX,
      gridZ,
      worldX,
      worldZ,
      type,
      streetName,
      group,
      roadSurfaceMesh,
      turnoffBoxes,
      inMirrorBuffer: false,
      nightPools,
      lampPositions,
    };
  }

  /**
   * 3. 150-METER MIRROR BUFFER SAFE DESPAWN:
   * Only called when a tile is strictly >150m behind the player's bus.
   * Disposes unique per-tile geometries & sign textures while preserving shared materials.
   */
  private disposeTileSafely(tile: RoadTileRecord) {
    if (!tile) return;
    try {
      if (tile.group) {
        this.scene.remove(tile.group);
      }
    } catch {}
    if (tile.gridX === 0) {
      try {
        this.trafficLights.removeJunction(tile.key);
      } catch {}
    }

    if (!this.cachedSharedGeos) {
      this.cachedSharedGeos = new Set<THREE.BufferGeometry>([
        this.sharedLampPoolGeo,
        this.sharedSideLampPoolGeo,
        this.sharedLampHaloGeo,
        this.sharedLampPoleGeo,
        this.sharedLampArmGeo,
        this.sharedLampBulbGeo,
        this.sharedExpresswayPlaneGeo,
        this.sharedSideStreetPlaneGeo,
        this.sharedCrossApronGeo,
        this.sharedRampApronGeo,
        this.sharedZebraGeo,
        this.sharedBayHatchGeo,
        this.sharedBaySlabGeo,
        this.sharedBayTaperGeo,
      ]);
    }
    if (!this.cachedSharedMats) {
      this.cachedSharedMats = new Set<THREE.Material>([
        this.sharedAsphaltMat,
        this.sharedSideStreetMat,
        this.sharedGutterWallMat,
        this.sharedGutterWaterMat,
        this.sharedRustedZincMat,
        this.sharedWeatheredWallMat,
        this.sharedWoodTableMat,
        this.sharedConcreteDividerMat,
        this.sharedEmberMat,
        this.sharedGrillMetalMat,
        this.sharedLampPoleMat,
        this.sharedLampGlowMat,
        this.sharedLampPoolMat,
        this.sharedYellowBasicMat,
        this.sharedWhiteBasicMat,
        this.sharedGreenMMMat,
        this.sharedCyanMMMat,
        this.sharedClockGlowMat,
        this.sharedDarkSteelMat,
        this.sharedCanopyGlassMat,
        this.sharedWindscreenGlassMat,
        this.sharedYellowAccentMat,
        this.sharedGrassIslandMat,
        this.sharedClockTowerMat,
        this.sharedSpireGoldMat,
        this.sharedFlagGreenMat,
        this.sharedRedTruckMat,
        this.sharedTrailerMat,
        this.sharedBlueCarMat,
        this.sharedSkinBrownMat,
        ...this.sharedTarpMats,
        ...this.sharedAbegShopMats,
      ]);
    }
    const sharedGeos = this.cachedSharedGeos;
    const sharedMats = this.cachedSharedMats;
    // Reuse scratch Set to avoid per-tile Set allocations; protect every texture referenced by textureCache
    const protectedTextures = this.activeTexValueSetScratch;
    protectedTextures.clear();
    this.textureCache.forEach((tex) => {
      if (tex) protectedTextures.add(tex);
    });
    const texSlots = RoadManager.DISPOSABLE_TEX_SLOTS;

    tile.group?.traverse((obj: any) => {
      try {
        if (obj.isInstancedMesh && typeof obj.dispose === 'function') {
          obj.dispose();
        }
        if (obj.isMesh || obj.isLine || obj.isPoints || obj.isSprite) {
          if (obj.geometry && !sharedGeos.has(obj.geometry) && !this.sharedTileGeoSet.has(obj.geometry)) {
            obj.geometry.dispose?.();
          }
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (let mi = 0; mi < mats.length; mi++) {
              const m = mats[mi];
              if (m && !sharedMats.has(m) && !this.sharedTileMatSet.has(m)) {
                for (let si = 0; si < texSlots.length; si++) {
                  const tex = m[texSlots[si]] as THREE.Texture | undefined;
                  if (
                    tex &&
                    !protectedTextures.has(tex) &&
                    !isSharedCachedTexture(tex) &&
                    typeof tex.dispose === 'function'
                  ) {
                    tex.dispose();
                  }
                }
                m.dispose?.();
              }
            }
          }
        }
      } catch {}
    });
    protectedTextures.clear();
    tile.nightPools = [];
    tile.lampPositions = [];
    tile.turnoffBoxes = [];
  }

  public setDrawDistance(drawDistanceMeters?: number, lowQuality: boolean = false) {
    this.lowQualityMode = Boolean(lowQuality);
    const showPools = this.isNightMode && !this.lowQualityMode;
    if (this.sharedLampGlowMat) {
      this.sharedLampGlowMat.emissiveIntensity = this.isNightMode ? (this.lowQualityMode ? 1.4 : 6.4) : 0.25;
    }
    if (this.tiles) {
      this.tiles.forEach((tile) => {
        for (let i = 0; i < tile.nightPools.length; i++) {
          tile.nightPools[i].visible = showPools;
        }
      });
    }
    if (typeof drawDistanceMeters === 'number' && Number.isFinite(drawDistanceMeters)) {
      const minFront = lowQuality ? 65 : 125;
      const clampedFront = Math.max(minFront, Math.min(275, Math.round(drawDistanceMeters)));
      const mirrorFactor = lowQuality ? 0.40 : 0.56;
      const minMirror = lowQuality ? 30 : 70;
      const clampedMirror = Math.max(minMirror, Math.min(160, Math.round(clampedFront * mirrorFactor)));
      const cappedFront = lowQuality ? Math.min(clampedFront, 95) : clampedFront;
      const cappedMirror = lowQuality ? Math.min(clampedMirror, 45) : clampedMirror;
      this.frontSpawnDist = this.isAndroid ? Math.min(cappedFront, 185) : cappedFront;
      this.mirrorBufferDist = this.isAndroid ? Math.min(cappedMirror, 100) : cappedMirror;
    } else {
      if (lowQuality) {
        this.frontSpawnDist = 95;
        this.mirrorBufferDist = 45;
      } else {
        this.frontSpawnDist = this.isAndroid ? 175 : RoadManager.FRONT_SPAWN_DISTANCE;
        this.mirrorBufferDist = this.isAndroid ? 95 : RoadManager.MIRROR_BUFFER_DISTANCE;
      }
    }
  }

  public dispose() {
    this.tiles.forEach((tile) => this.disposeTileSafely(tile));
    this.tiles.clear();
    this.trafficLights.dispose();
    this.textureCache.forEach((tex) => {
      if (!isSharedCachedTexture(tex)) {
        tex.dispose();
      }
    });
    this.textureCache.clear();
    if (this.sharedAsphaltMat.map && !isSharedCachedTexture(this.sharedAsphaltMat.map)) {
      this.sharedAsphaltMat.map.dispose();
    }
    this.sharedAsphaltMat.dispose();
    this.sharedSideStreetMat.dispose();
    this.sharedGutterWallMat.dispose();
    this.sharedGutterWaterMat.dispose();
    this.sharedRustedZincMat.dispose();
    this.sharedWeatheredWallMat.dispose();
    this.sharedWoodTableMat.dispose();
    this.sharedConcreteDividerMat.dispose();
    this.sharedEmberMat.dispose();
    this.sharedGrillMetalMat.dispose();
    this.sharedLampPoleMat.dispose();
    this.sharedLampGlowMat.dispose();
    this.sharedLampPoolTex.dispose();
    this.sharedLampPoolMat.dispose();
    this.sharedLampPoolGeo.dispose();
    this.sharedSideLampPoolGeo.dispose();
    this.sharedLampHaloGeo.dispose();
    this.sharedLampPoleGeo.dispose();
    this.sharedLampArmGeo.dispose();
    this.sharedLampBulbGeo.dispose();
    this.sharedExpresswayPlaneGeo.dispose();
    this.sharedSideStreetPlaneGeo.dispose();
    this.sharedCrossApronGeo.dispose();
    this.sharedRampApronGeo.dispose();
    this.sharedZebraGeo.dispose();
    this.sharedBayHatchGeo.dispose();
    this.sharedBaySlabGeo.dispose();
    this.sharedBayTaperGeo.dispose();
    this.sharedYellowBasicMat.dispose();
    this.sharedWhiteBasicMat.dispose();
    this.sharedGreenMMMat.dispose();
    this.sharedCyanMMMat.dispose();
    this.sharedClockGlowMat.dispose();
    this.sharedDarkSteelMat.dispose();
    this.sharedCanopyGlassMat.dispose();
    this.sharedWindscreenGlassMat.dispose();
    this.sharedYellowAccentMat.dispose();
    this.sharedGrassIslandMat.dispose();
    this.sharedClockTowerMat.dispose();
    this.sharedSpireGoldMat.dispose();
    this.sharedFlagGreenMat.dispose();
    this.sharedRedTruckMat.dispose();
    this.sharedTrailerMat.dispose();
    this.sharedBlueCarMat.dispose();
    this.sharedSkinBrownMat.dispose();
    this.sharedTarpMats.forEach((m) => m.dispose());
    this.sharedAbegShopMats.forEach((m) => m.dispose());
    this.sharedTileGeos.forEach((g) => g.dispose());
    this.sharedTileGeos.clear();
    this.sharedTileGeoSet.clear();
    this.sharedTileMats.forEach((m) => m.dispose());
    this.sharedTileMats.clear();
    this.sharedTileMatSet.clear();
  }
}
