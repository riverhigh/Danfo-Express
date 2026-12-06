import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CameraViewMode, WalkCameraMode, BusUpgrades, JunctionStop, DoorState, GasStationBay, RoadsideShop, DeliveryJob } from '../../types/game';
import type { MultiplayerPlayerState } from '../../types/multiplayer';
import { soundEngine } from '../../audio/soundEngine';
import { 
  createAsphaltTexture, 
  createCurbTexture, 
  createBuildingFacadeTexture, 
  createSignboardTexture,
  createBusStopSignTexture,
  createDashboardClusterTexture,
  createNairaNoteTexture,
  createBankCorporateTexture,
  createBankQueueDisplayTexture,
  createPosUmbrellaSignTexture,
  createCustomCarShopTexture,
  createPoliceLastmaSignTexture,
  createHardwoodFloorTexture,
  createBoutiqueRugTexture,
  createBoutiqueSignTexture,
  createLoungeSignTexture,
  createMobileToiletSignTexture,
  createLicensePlateTexture,
  createAirportGantrySignTexture,
  createLagoonWaterTexture,
  createSpeedLimitSignTexture,
  isSharedCachedTexture
} from './textures';
import { getCustomBillboards, createBillboardTexture, BillboardAd } from '../billboards';
import { RoadManager, StreetNavigationTelemetry } from './RoadManager';
import {
  RIVAL_BUS_DRIVERS,
  PLAYER_OUTFITS,
  BOUTIQUE_LOCATION_METERS,
  LOUNGE_LOCATION_METERS,
  MOBILE_TOILET_SPOTS,
  DEFAULT_JUNCTIONS,
  DEFAULT_ROADSIDE_SHOPS,
  PLAYER_HOUSE_LOCATIONS,
  PlayerHouseLocation,
  HOUSING_AGENCY_LOCATION,
} from '../config';
import { NAMED_MAP_NPCS, NamedMapNpc } from '../npcData';
import { DEALERSHIP_SHOWROOMS, DEALERSHIP_VEHICLE_MAP, isElectricVehicleId } from '../dealershipData';
import { APAPA_PORT_TERMINAL, LAGOS_HOTELS } from '../economyData';
import { buildStylizedHuman, isSharedHumanResource } from './ProceduralHuman';
import {
  SMALL_STREET_DISTRICTS,
  SMALL_STREET_SHOP_SPOTS,
  SmallStreetSpotKind,
  getDistrictPropsOcclusion,
  findSmallStreetDistrictAt,
  isPointInsideRect,
  getSmallStreetStatus,
  resolveDistrict2DContainment,
} from './smallStreets';

export interface SceneUpdateParams {
  speedKmH: number;
  cameraLookYaw?: number;
  cameraLookPitch?: number;
  steeringWheelAngleDeg: number;
  laneOffsetMeters: number;
  headingYaw?: number;
  walkThirdPerson?: boolean;
  walkCameraMode?: WalkCameraMode;
  equippedOutfitId?: string;
  playerGender?: 'MALE' | 'FEMALE';
  angstyStopUids?: string[];
  gear: 'P' | 'R' | 'N' | 'D' | 'L';
  isBraking: boolean;
  cameraMode: CameraViewMode;
  turnSignal: 'OFF' | 'LEFT' | 'RIGHT';
  hazardLights: boolean;
  wipersActive: boolean;
  isEngineRunning: boolean;
  isCranking?: boolean;
  upgrades: BusUpgrades;
  isNightTrip?: boolean;
  roadDistanceTraveled: number;
  fuelPercent: number;
  vehicleHealth?: number;
  hasBootCargo?: boolean;
  throttle: number;
  // Passenger Door & Conductor
  doorState: DoorState;
  bootState?: 'OPEN' | 'CLOSED';
  hasConductor: boolean;
  isSteppedDown: boolean;
  junctions: JunctionStop[];
  activeJunctionIndex: number;
  isBoardingPassengers: boolean;
  activeDelivery?: DeliveryJob | null;
  gasStations?: GasStationBay[];
  roadsideShops?: RoadsideShop[];
  walkMoveX?: number;
  walkMoveZ?: number;
  passengerCount?: number;
  isDashHidden?: boolean;
  activePassengerDestUids?: string[];
  tutorialSafehouseZ?: number | null;
  homeTierIndex?: number;
  unlockedHouses?: string[];
  isPouringJerrycan?: boolean;
  isStoryMode?: boolean;
  rushHourMode?: 'MORNING_ISLAND' | 'EVENING_MAINLAND' | 'NONE';
  worldMinutes?: number;
  activeGpsTarget?: { id: string; name: string; x: number; z: number } | null;
  isRaining?: boolean;
  rainIntensity?: number;
}

export class ThreeDrivingEngine {
  private static modelCache: Map<string, THREE.Group> = new Map();
  private currentBusId: string = 'RUSTIC_VAN';
  private busHeadingYaw: number = 0;
  private lastCameraModeKey: string = 'THIRD_PERSON';
  private resizeObserver: ResizeObserver | null = null;
  private navChevronsGroup!: THREE.Group;
  private navChevrons: THREE.Mesh[] = [];
  private driverWalkPos: THREE.Vector3 = new THREE.Vector3(2.5, 0, 0.5);
  private driverFacingYaw: number = 0;
  private driverWalkAnimTimer: number = 0;
  private walkGaitBlend: number = 0;
  private walkVelX: number = 0;
  private walkVelZ: number = 0;
  private driverCharacterGroup!: THREE.Group;
  private equippedOutfitId: string = 'lagos_hustler';
  private playerGender: 'MALE' | 'FEMALE' = 'MALE';
  private walkBaseYaw: number = 0;
  private wasSteppedDown: boolean = false;
  private bumpTimer: number = 0;
  private bumpImpulse: number = 0;
  private bumpCooldown: number = 0;
  private lastCollisionAlertTime: number = 0;
  private pendingCollisionMessage: string | null = null;
  private roadManager!: RoadManager;
  private smoothedSteerNorm: number = 0;
  private smoothedBodyRoll: number = 0;
  private smoothedBodyPitch: number = 0;
  private smoothedCamYaw: number = 0;
  private smoothedCamX: number = 0;
  private smoothedCamZ: number = 0;
  private smoothedLookYaw: number = 0;
  private smoothedFollowDist: number = 8.8;
  private smoothedFirstPersonZ: number = 2.35;
  private smoothedFirstPersonY: number = 2.02;
  private smoothedFirstPersonFov: number = 68;
  private lastBusPosX: number = -20.4;
  private lastBusPosZ: number = -1.0;
  private mirrorRenderTick: number = 0;
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private miniMapCamera: THREE.OrthographicCamera;
  private miniMapPlayerBeacon!: THREE.Group;
  private leftMirrorCamera: THREE.PerspectiveCamera;
  private rightMirrorCamera: THREE.PerspectiveCamera;
  private rearMirrorCamera: THREE.PerspectiveCamera;
  private leftMirrorCanvas: HTMLCanvasElement | null = null;
  private rightMirrorCanvas: HTMLCanvasElement | null = null;
  private rearMirrorCanvas: HTMLCanvasElement | null = null;
  private miniMapCanvas: HTMLCanvasElement | null = null;
  private lastmaPursuitCar: THREE.Group | null = null;
  private lastmaPursuitActive: boolean = false;
  private lastmaPursuitPosX: number = -7.0;
  private lastmaPursuitPosZ: number = -20.0;
  private lastmaPursuitYaw: number = 0;
  private lastmaPursuitWheelRad: number = 0;
  private gasStationPylons: Array<{
    stationId: string;
    brand: string;
    accentHex: string;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    tex: THREE.CanvasTexture;
    signTexCanvas: HTMLCanvasElement;
    signTexCtx: CanvasRenderingContext2D;
    signTex: THREE.CanvasTexture;
  }> = [];
  private jailHouseGroup: THREE.Group | null = null;
  private jailStationStrobes: Array<{ blue: THREE.Mesh; red: THREE.Mesh }> = [];
  private isStoryModeActive: boolean = false;
  private gasStationZones: Array<{
    id: string;
    name: string;
    brand: string;
    box: THREE.Box3;
    stationZ: number;
    pricePerLiter: number;
  }> = [];
  private fuelPumpPositions: Array<{
    stationId: string;
    stationName: string;
    brand: string;
    x: number;
    z: number;
    pricePerLiter: number;
  }> = [];
  private gasAttendants: Array<{
    group: THREE.Group;
    armR?: THREE.Object3D;
    phase: number;
  }> = [];
  private blackMarketFuelSpots: Array<{
    id: string;
    name: string;
    locationName: string;
    x: number;
    z: number;
    group: THREE.Group;
  }> = [];
  private tutorialSafehouseGroup: THREE.Group | null = null;
  private tutorialSafehouseRing: THREE.Mesh | null = null;
  private tutorialSafehouseOuterRing: THREE.Mesh | null = null;
  private tutorialSafehouseArrow: THREE.Group | null = null;
  private tutorialSafehouseBeam: THREE.Mesh | null = null;
  private playerHouseZones: Array<{
    loc: PlayerHouseLocation;
    group: THREE.Group;
    activeMarker: THREE.Group;
    doorTriggerX: number;
    doorTriggerZ: number;
    apronBox: THREE.Box3;
  }> = [];
  private activeHomeTierIndex: number = 0;
  private jerrycanPourMesh: THREE.Mesh | null = null;
  private mechanicCompoundZones: Array<{
    id: string;
    name: string;
    mechanicName: string;
    specialty: string;
    box: THREE.Box3;
    compoundZ: number;
  }> = [];
  private oshodiBrtStationZones: Array<{
    id: string;
    name: string;
    subtitle: string;
    box: THREE.Box3;
    stationZ: number;
    activeBusCount: number;
  }> = [];
  private brtStationShuttleBuses: Array<{
    group: THREE.Group;
    minZ: number;
    maxZ: number;
    stopZ: number;
    laneX: number;
    speed: number;
    waitTimer: number;
  }> = [];
  private brtStationCommuterSwarms: Array<{
    group: THREE.Group;
    baseX: number;
    baseZ: number;
    phase: number;
  }> = [];
  private oshodiBrtAmberGlassMats: THREE.MeshStandardMaterial[] = [];
  private oshodiBrtNeonPurpleMats: THREE.MeshStandardMaterial[] = [];
  private oshodiBrtNightGlowMats: THREE.MeshStandardMaterial[] = [];
  private oshodiBrtTextures: THREE.CanvasTexture[] = [];
  private airportSpurGroup: THREE.Group | null = null;
  private airportTowerRadar: THREE.Object3D | null = null;
  private airportBeaconLight: THREE.Mesh | null = null;
  private airportPlanes: Array<{
    group: THREE.Group;
    pitchNode: THREE.Group;
    mode: 'TAKEOFF' | 'LANDING';
    cycleLen: number;
    phaseOffset: number;
    runwayX: number;
    strobeMats: THREE.MeshBasicMaterial[];
  }> = [];
  private thirdMainlandGroup: THREE.Group | null = null;
  private thirdMainlandWaterTex: THREE.CanvasTexture | null = null;
  private bridgeMedianLightBulbMat: THREE.MeshStandardMaterial | null = null;
  private makokoLanternMat: THREE.MeshStandardMaterial | null = null;
  private renderer: THREE.WebGLRenderer;

  // 3D Player Bus
  private busRoot: THREE.Group;
  private busBody: THREE.Group;
  private steeringWheelMesh: THREE.Group;
  private speedNeedle: THREE.Mesh;
  private tachNeedle: THREE.Mesh;
  private fuelNeedle: THREE.Mesh;
  private accelNeedle: THREE.Mesh;
  private dashLeftBlinker: THREE.Mesh;
  private dashRightBlinker: THREE.Mesh;
  private slidingDoorGroup: THREE.Group;
  private bootDoorGroup: THREE.Group;
  private bootLuggageGroup: THREE.Group;
  private bootInteriorLight: THREE.PointLight | null = null;
  private conductorMesh: THREE.Group;
  private conductorSeatedMesh: THREE.Group | null = null;
  private playerDriverMesh: THREE.Group | null = null;
  private playerSeatedMount: { parent: THREE.Object3D; pos: THREE.Vector3; scale: number } | null = null;
  private cabinPassengerMeshes: THREE.Group[] = [];
  private doorStepLight: THREE.PointLight | null = null;
  private leftFrontWheel: THREE.Group;
  private rightFrontWheel: THREE.Group;
  private rearWheels: THREE.Group[] = [];
  private leftBlinker: THREE.Mesh;
  private rightBlinker: THREE.Mesh;
  private leftBrakeLight: THREE.Mesh;
  private rightBrakeLight: THREE.Mesh;
  private leftReverseLight: THREE.Mesh;
  private rightReverseLight: THREE.Mesh;
  private cabinDomeLight: THREE.PointLight | null = null;
  private wipersGroup: THREE.Group;
  private danglingRosary: THREE.Group;
  private bullBarMesh: THREE.Group;
  private roofSpeakersMesh: THREE.Group;
  private underglowLight: THREE.PointLight | null = null;
  private underglowMeshGroup: THREE.Group | null = null;
  private headLights: THREE.SpotLight[] = [];
  private headLightRoadFill: THREE.PointLight | null = null;
  private headLightBeams: THREE.Mesh[] = [];
  private headLightBeamTex: THREE.CanvasTexture | null = null;
  private headLightPoolTex: THREE.CanvasTexture | null = null;
  private headLightPoolMesh: THREE.Mesh | null = null;
  private ambientLight!: THREE.AmbientLight;
  private sunLight!: THREE.DirectionalLight;
  private skyLight!: THREE.HemisphereLight;
  private skyDomeMesh: THREE.Mesh | null = null;
  private skyDomeMat: THREE.ShaderMaterial | null = null;
  private sunGroup: THREE.Group | null = null;
  private moonGroup: THREE.Group | null = null;
  private celestialSunDir: THREE.Vector3 = new THREE.Vector3(0.32, 0.72, 0.61).normalize();
  private celestialMoonDir: THREE.Vector3 = new THREE.Vector3(-0.32, 0.54, 0.78).normalize();
  private npcBeamGeo: THREE.CylinderGeometry | null = null;
  private npcBeamTex: THREE.CanvasTexture | null = null;
  private npcBeamMat: THREE.MeshBasicMaterial | null = null;
  private npcPoolGeo: THREE.PlaneGeometry | null = null;
  private npcPoolMat: THREE.MeshBasicMaterial | null = null;
  private npcHeadPoolTex: THREE.CanvasTexture | null = null;
  private npcHeadGlareTex: THREE.CanvasTexture | null = null;
  private npcHeadGlareMat: THREE.SpriteMaterial | null = null;
  private npcTailGlareTex: THREE.CanvasTexture | null = null;
  private npcTailGlareMat: THREE.SpriteMaterial | null = null;
  private npcBulbGeo: THREE.SphereGeometry | null = null;
  private npcBulbMat: THREE.MeshBasicMaterial | null = null;
  private npcTailGeo: THREE.BoxGeometry | null = null;
  private npcTailMat: THREE.MeshBasicMaterial | null = null;
  private roadLampPoolTex: THREE.CanvasTexture | null = null;
  private roadLampPoolMat: THREE.MeshBasicMaterial | null = null;
  private roadLampPoolGeoWide: THREE.PlaneGeometry | null = null;
  private roadLampPoolGeoNarrow: THREE.PlaneGeometry | null = null;
  private roadLampHaloGeo: THREE.PlaneGeometry | null = null;
  private sharedStreetPoleGeo: THREE.CylinderGeometry | null = null;
  private sharedStreetArmGeo: THREE.BoxGeometry | null = null;
  private sharedStreetHeadGeo: THREE.BoxGeometry | null = null;
  private sharedStreetPoleMat: THREE.MeshStandardMaterial | null = null;
  private nightRoadPoolMeshes: THREE.Object3D[] = [];
  private nightRoadLampBulbMats: THREE.MeshStandardMaterial[] = [];
  private staticStreetLampPositions: Array<{ x: number; y: number; z: number }> = [];
  private streetLampPointLights: THREE.PointLight[] = [];
  private npcHeadPointLights: THREE.PointLight[] = [];
  private _lampCandidateScratch: Array<{ x: number; y: number; z: number; distSq: number }> = [];
  private _npcLightCandidateScratch: Array<{ x: number; y: number; z: number; distSq: number }> = [];
  private isNightMode: boolean = false;
  private isContextLost: boolean = false;
  private isDisposed: boolean = false;
  private readonly onWebglContextLost = (ev: Event) => {
    ev.preventDefault();
    this.isContextLost = true;
  };
  private readonly onWebglContextRestored = () => {
    this.isContextLost = false;
  };
  private isSoftwareGl: boolean = false;
  private isAndroid: boolean = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  private _tmpVecA: THREE.Vector3 = new THREE.Vector3();
  private _tmpVecB: THREE.Vector3 = new THREE.Vector3();
  private _tmpBox3: THREE.Box3 = new THREE.Box3();
  private _tmpBoxSize: THREE.Vector3 = new THREE.Vector3(2.4, 2.6, 5.4);
  private _lastCamFov: number = -1;
  private _lastCamAspect: number = -1;
  private _originZero: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  private _chassisPos: THREE.Vector3 = new THREE.Vector3();
  private policeCheckpoints: Array<{
    id: string;
    locationName: string;
    z: number;
    lightBarL: THREE.Mesh;
    lightBarR: THREE.Mesh;
    group: THREE.Group;
    activeThisNight?: boolean;
  }> = [];
  private policeGuardMeshes: THREE.Object3D[] = [];
  private nightPoliceActive: boolean = false;
  private nurtwEnforcers: Array<{
    group: THREE.Group;
    baseX: number;
    baseY: number;
    baseZ: number;
    baseRotY: number;
    isParkSupervisor: boolean;
    stopZ: number;
    phase: number;
  }> = [];
  private nurtwEncounterState: { active: boolean; targetZ: number } = { active: false, targetZ: 0 };
  private isVehicleCollidingWithObstacle: boolean = false;
  private lastCollisionWasHard: boolean = false;
  private lastCollisionImpactSpeedKmH: number = 0;
  private lastCollisionKind: 'NONE' | 'CURB' | 'WALL' | 'TRAFFIC' = 'NONE';
  private playerBodyMat: THREE.MeshStandardMaterial | null = null;
  private playerStripeMat: THREE.MeshStandardMaterial | null = null;
  private hornPanicTimer: number = 0;
  private shoutAttractTimer: number = 0;
  private shoutAttractStopUid: string | null = null;
  private ambientPedestrians: Array<{
    group: THREE.Group;
    legL: THREE.Group;
    legR: THREE.Group;
    armL: THREE.Group;
    armR: THREE.Group;
    sideSign: number;
    sidewalkX: number;
    baseSpeed: number;
    walkDirZ: number;
    phase: number;
    isCrossing: boolean;
    crossTargetX: number;
    panicTimer: number;
    bridgeMode?: 'NONE' | 'TO_FOOT' | 'STAIR_UP' | 'DECK_CROSS' | 'STAIR_DOWN';
    bridgeIdx?: number;
    bridgeLaneOffsetZ?: number;
    isDedicatedBridgeCrosser?: boolean;
    bridgeCooldown?: number;
  }> = [];
  private pedestrianHighBridges: Array<{
    id: string;
    name: string;
    centerX: number;
    z: number;
    stairFootZ: number;
    deckY: number;
    sideOffsetX: number;
  }> = [];
  private _nearbyBridgeIdxScratch: number[] = [];

  // Road & Environment
  private trafficModels: THREE.Group[] = [];
  private npcModels: THREE.Group[] = [];
    
  // Lightweight procedural pedestrians used instead of heavy multi-megabyte GLB downloads
  private loadTrafficModels() {
    this.npcModels = [];
  }

  private roadSegments: THREE.Group[] = [];
  private junctionMeshes: { group: THREE.Group; junction: JunctionStop; passengers: THREE.Group[] }[] = [];
  private junctionMeshMap: Map<string, { group: THREE.Group; junction: JunctionStop; passengers: THREE.Group[] }> = new Map();
  private gasStationMeshes: THREE.Group[] = [];
  private billboardMeshes: { group: THREE.Group; ad: BillboardAd }[] = [];
  private shopMeshes: THREE.Group[] = [];
  private trafficMeshes: THREE.Group[] = [];
  private trafficNightGroups: THREE.Group[] = [];
  private spawnedRusticDanfoGroup: THREE.Group | null = null;
  private danfoSpawnedAtBusStop: boolean = false;
  private namedNpcEntries: Array<{ npc: NamedMapNpc; group: THREE.Group }> = [];
  private dealershipShowroomZones: Array<{ id: string; name: string; x: number; z: number; box: THREE.Box3 }> = [];
  private remotePlayersMap: Map<
    string,
    {
      group: THREE.Group;
      labelSprite: THREE.Sprite;
      labelCanvas: HTMLCanvasElement;
      labelCtx: CanvasRenderingContext2D;
      labelTex: THREE.CanvasTexture;
      lastLabelKey: string;
      targetX: number;
      targetZ: number;
      targetYaw: number;
      busId: string;
    }
  > = new Map();
  private remotePlayersList: MultiplayerPlayerState[] = [];
  private rivalBoardingEvents: Array<{ stopUid: string; stopName: string; driverName: string; slogan: string; count: number }> = [];
  // 🏛️ Commercial Bank Walk-In Branch & 💳 Junction POS Umbrella Ladies
  private bankBranchZone: { id: string; name: string; box: THREE.Box3; bankX: number; bankZ: number } | null = null;
  private posUmbrellaLadies: Array<{ id: string; name: string; junctionName: string; x: number; z: number; group: THREE.Group }> = [];
  private bankQueueCustomers: THREE.Group[] = [];
  // 🎨 Custom Car & Slogan Shop Compound
  private customCarShopZone: { id: string; name: string; box: THREE.Box3; shopX: number; shopZ: number } | null = null;
  // 👕 Eko Drip 3D Clothing Boutique
  private boutiqueZone: {
    id: string;
    name: string;
    box: THREE.Box3;
    interiorBox: THREE.Box3;
    shopX: number;
    shopZ: number;
  } | null = null;
  // 🌴 3D Roadside Palm Wine & Beer Chill Lounge
  private loungeZone: {
    id: string;
    name: string;
    box: THREE.Box3;
    interiorBox: THREE.Box3;
    loungeX: number;
    loungeZ: number;
  } | null = null;
  // 🏢 Eko Homes & Tenancy Agency (Required to rent/move into a different house)
  private housingAgencyZone: {
    id: string;
    name: string;
    box: THREE.Box3;
    interiorBox: THREE.Box3;
    agencyX: number;
    agencyZ: number;
  } | null = null;
  // ⚓ Apapa Wharf & Tin Can Customs Port (z = 4850, Left -X spur)
  private apapaPortZone: {
    id: string;
    name: string;
    x: number;
    z: number;
    apronBox: THREE.Box3;
    dockBox: THREE.Box3;
  } | null = null;
  // 🏨 5 Lagos Hotels & Short-Let Towers (Mainland & Island with Rooftop Pools)
  private hotelZones: Array<{
    hotel: (typeof LAGOS_HOTELS)[number];
    x: number;
    z: number;
    apronBox: THREE.Box3;
    lobbyBox: THREE.Box3;
  }> = [];
  // 🛒 8 Bokuaa Supermarkets & Roadside Shops
  private roadsideShopZones: Array<{
    shop: RoadsideShop;
    x: number;
    z: number;
    doorX: number;
    doorZ: number;
    box: THREE.Box3;
    interiorBox: THREE.Box3;
  }> = [];
  // 🚽 Roadside Mobile Toilets for on-the-go bladder relief
  private mobileToiletZones: Array<{
    id: string;
    name: string;
    locationName: string;
    feeNaira: number;
    x: number;
    z: number;
    box: THREE.Box3;
  }> = [];
  // 🚔 Nigeria Police Force & LASTMA Joint Enforcement Command Compound
  private policeLastmaCompoundZone: {
    id: string;
    name: string;
    box: THREE.Box3;
    officeBox: THREE.Box3;
    compoundX: number;
    compoundZ: number;
    impoundBayX: number;
    impoundBayZ: number;
  } | null = null;
  private exhaustParticles: THREE.Points;
  private exhaustPositions: Float32Array;
  private engineSmokeGroup: THREE.Group | null = null;
  private engineSmokeMeshes: THREE.Mesh[] = [];
  private engineSmokeSeeds: Array<{ age: number; life: number; vx: number; vy: number; vz: number }> = [];
  private engineSmokeGeo: THREE.SphereGeometry | null = null;
  private engineSmokeMat: THREE.MeshBasicMaterial | null = null;
  private rainParticles: THREE.LineSegments | null = null;
  private rainPositions: Float32Array | null = null;
  private rainSpeeds: Float32Array | null = null;
  private currentRainIntensity: number = 0;
  private lastAtmosphereRain: number = -1;
  // 🛍️ Oshodi Central Market Shortcut Vendors & Slow-Moving Market Traffic
  private oshodiMarketVendors: Array<{
    id: string;
    name: string;
    specialty: string;
    x: number;
    z: number;
    kind?: SmallStreetSpotKind;
  }> = [];
  private envMapTarget: THREE.WebGLRenderTarget | null = null;
  private oshodiMarketTraffic: Array<{
    group: THREE.Group;
    speed: number;
    laneX: number;
    minZ: number;
    maxZ: number;
  }> = [];

  // Dynamic Chase Camera Smooth Spring Damping & Speed FOV
  private currentChaseCamPos: THREE.Vector3 = new THREE.Vector3(0, 3.8, -10.5);
  private currentChaseLookTarget: THREE.Vector3 = new THREE.Vector3(0, 1.4, 4.5);
  private dynamicFov: number = 65;

  // Animation Timers & Physics
  private blinkerTimer: number = 0;
  private wiperAngle: number = 0;
  private wiperDirection: number = 1;
  private wheelRotationRad: number = 0;
  private rosarySwingAngle: number = 0;
  private rosaryVel: number = 0;
  private doorSlidePos: number = 0; // 0 (closed) to 1 (open)
  private bootDoorAngle: number = 0; // 0 (closed) to Math.PI * 0.42 (open)
  private conductorClapTimer: number = 0;

  constructor(
    container: HTMLElement,
    busId: string = 'RUSTIC_VAN',
    playerGender: 'MALE' | 'FEMALE' = 'MALE',
    equippedOutfitId: string = 'lagos_hustler'
  ) {
    this.currentBusId = busId || 'RUSTIC_VAN';
    this.playerGender = playerGender === 'FEMALE' ? 'FEMALE' : 'MALE';
    this.equippedOutfitId = equippedOutfitId || 'lagos_hustler';
    (this as any)._currentBusId = this.currentBusId;
    this.container = container;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. Scene & Bright Tropical Lagos Blue-Sky Daytime Atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0ea5e9);
    this.scene.fog = new THREE.FogExp2(0x7dd3fc, this.isAndroid ? 0.0024 : 0.0018);

    // 2. Camera (Wide-Angle Cockpit View Looking Forward Out Windshield)
    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.45, this.isAndroid ? 360 : 620);
    this.camera.layers.disable(1); // Layer 1 is exclusively for Mini-Map satellite markers
    this.leftMirrorCamera = new THREE.PerspectiveCamera(56, 220 / 130, 0.4, this.isAndroid ? 140 : 240);
    this.leftMirrorCamera.layers.disable(1);
    this.rightMirrorCamera = new THREE.PerspectiveCamera(56, 220 / 130, 0.4, this.isAndroid ? 140 : 240);
    this.rightMirrorCamera.layers.disable(1);
    this.rearMirrorCamera = new THREE.PerspectiveCamera(64, 210 / 74, 0.45, this.isAndroid ? 150 : 240);
    this.rearMirrorCamera.layers.disable(1);

    // 2b. Top-Down Orthographic Mini-Map Camera floating high in the sky (Y = 200)
    this.miniMapCamera = new THREE.OrthographicCamera(-50, 50, 50, -50, 1, 1000);
    this.miniMapCamera.position.set(0, 200, 0);
    this.miniMapCamera.up.set(0, 0, 1); // +Z (forward road direction) points UP on the mini-map
    this.miniMapCamera.lookAt(0, 0, 0);
    this.miniMapCamera.layers.enable(1); // Enable Layer 1 so miniMapCamera sees the bus location beacon!

    // 3. WebGL Renderer (Detect software WebGL to prevent driver/iFrame crashes)
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl = (probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')) as WebGLRenderingContext | null;
      if (probeGl) {
        const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
        const rendererStr = String(
          (dbg ? probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || probeGl.getParameter(probeGl.RENDERER) || ''
        );
        this.isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererStr);
        probeGl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {}

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !this.isAndroid,
      alpha: false,
      powerPreference: this.isSoftwareGl ? 'default' : 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl || this.isAndroid ? 1 : Math.min(window.devicePixelRatio || 1, 1.25)
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.addEventListener('webglcontextlost', this.onWebglContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onWebglContextRestored);
    container.appendChild(this.renderer.domElement);

    // 4. Lighting
    this.setupLighting();

    // 5. Road & City Environment (Main Highway + Branching Shortcuts)
    this.setupRoadAndCity();

    // 6. Danfo Bus Cockpit & Passenger Cabin with 3D Driver Hands & Dual Mirrors
    const busComponents = this.createDanfoBus(this.currentBusId);
    this.busRoot = busComponents.busRoot;
    this.busBody = busComponents.busBody;
    this.steeringWheelMesh = busComponents.steeringWheel;
    this.speedNeedle = busComponents.speedNeedle;
    this.tachNeedle = busComponents.tachNeedle;
    this.fuelNeedle = busComponents.fuelNeedle;
    this.accelNeedle = busComponents.accelNeedle;
    this.dashLeftBlinker = busComponents.dashLeftBlinker;
    this.dashRightBlinker = busComponents.dashRightBlinker;
    this.slidingDoorGroup = busComponents.slidingDoor;
    this.bootDoorGroup = busComponents.bootDoor;
    this.bootLuggageGroup = busComponents.bootLuggage;
    this.conductorMesh = busComponents.conductor as any;
    this.conductorSeatedMesh = (busComponents as any).conductorSeated || null;
    this.leftFrontWheel = busComponents.lfWheel as any;
    this.rightFrontWheel = busComponents.rfWheel as any;
    this.rearWheels = busComponents.rearWheels as any;
    this.leftBlinker = busComponents.lBlinker;
    this.rightBlinker = busComponents.rBlinker;
    this.leftBrakeLight = busComponents.lBrake;
    this.rightBrakeLight = busComponents.rBrake;
    this.leftReverseLight = busComponents.lReverse;
    this.rightReverseLight = busComponents.rReverse;
    this.cabinDomeLight = busComponents.cabinDomeLight || null;
    this.wipersGroup = busComponents.wipers;
    this.danglingRosary = busComponents.rosary as any;
    this.bullBarMesh = busComponents.bullBar as any;
    this.roofSpeakersMesh = busComponents.speakers as any;
    this.underglowLight = busComponents.underglow || null;
    this.underglowMeshGroup = busComponents.underglowMeshGroup || null;
    this.playerDriverMesh = busComponents.driverMesh || null;
    this.playerSeatedMount = busComponents.driverMount || null;

    // 6a. Distinct Bright Green/Red Sphere & Arrow Beacon on top of the Player's Bus (Layer 1 ONLY for Mini-Map!)
    this.miniMapPlayerBeacon = new THREE.Group();
    this.miniMapPlayerBeacon.position.set(0, 8.5, 0);
    const beaconSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    beaconSphere.layers.set(1);
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(3.0, 4.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xff0044, side: THREE.DoubleSide })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = -0.2;
    beaconRing.layers.set(1);
    const beaconArrow = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 4.8, 3),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    beaconArrow.rotation.x = Math.PI / 2;
    beaconArrow.position.set(0, 0.4, 3.6);
    beaconArrow.layers.set(1);
    this.miniMapPlayerBeacon.add(beaconSphere, beaconRing, beaconArrow);
    this.miniMapPlayerBeacon.layers.set(1);
    this.busRoot.add(this.miniMapPlayerBeacon);

    // 6a-2. High-Lumen Forward SpotLight Headlights + Cone-Shaped Road Wash & Volumetric Beam Cones
    this.headLights = [];
    this.headLights.length = 0;
    this.headLightBeams = [];

    const beamTexCanvas = document.createElement('canvas');
    beamTexCanvas.width = 64;
    beamTexCanvas.height = 128;
    const bCtx = beamTexCanvas.getContext('2d');
    if (bCtx) {
      const bGrad = bCtx.createLinearGradient(0, 0, 0, 128);
      bGrad.addColorStop(0.0, 'rgba(255, 253, 232, 0.96)');
      bGrad.addColorStop(0.22, 'rgba(255, 249, 205, 0.62)');
      bGrad.addColorStop(0.55, 'rgba(254, 240, 148, 0.22)');
      bGrad.addColorStop(0.84, 'rgba(254, 240, 138, 0.05)');
      bGrad.addColorStop(1.0, 'rgba(254, 240, 138, 0.0)');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(0, 0, 64, 128);
    }
    this.headLightBeamTex = new THREE.CanvasTexture(beamTexCanvas);
    this.headLightBeamTex.colorSpace = THREE.SRGBColorSpace;

    const outerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      map: this.headLightBeamTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const innerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: this.headLightBeamTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    // rotateX(-PI/2) maps top (narrow lens, uv.y=1) to z=0 and bottom (wide flare, uv.y=0) to z=+length
    const outerBeamGeo = new THREE.CylinderGeometry(0.11, 2.25, 24, 18, 1, true);
    outerBeamGeo.rotateX(-Math.PI / 2);
    outerBeamGeo.translate(0, 0, 12);

    const innerBeamGeo = new THREE.CylinderGeometry(0.06, 1.1, 20, 16, 1, true);
    innerBeamGeo.rotateX(-Math.PI / 2);
    innerBeamGeo.translate(0, 0, 10);

    const isKekeInit = this.currentBusId === 'KEKE_NAPEP';
    const isCarInit =
      this.currentBusId === 'HONDA_CIVIC' ||
      this.currentBusId === 'POLICE_CAR' ||
      this.currentBusId === 'ARMY_JEEP' ||
      this.currentBusId === 'BENZ_E' ||
      this.currentBusId === 'COROLLA_2007' ||
      this.currentBusId === 'TOKUNBO_CRV' ||
      this.currentBusId === 'TOYOTA_FORTUNER' ||
      this.currentBusId === 'KIA_CARNIVAL';
    const hlXs = isKekeInit ? [0] : isCarInit ? [-0.66, 0.66] : [-0.74, 0.74];
    const hlY = isKekeInit ? -0.13 : isCarInit ? -0.08 : 0.31;
    const hlZ = isKekeInit ? 0.96 : isCarInit ? 2.15 : 3.0;
    const beamTiltX = isKekeInit ? 0.036 : isCarInit ? 0.042 : 0.06;

    hlXs.forEach((hx) => {
      if (!this.isAndroid && !this.isSoftwareGl) {
        const spot = new THREE.SpotLight(0xfff9db, 0, 155, 0.44, 0.52, 0.92);
        spot.position.set(hx, hlY, hlZ);
        const target = new THREE.Object3D();
        target.position.set(hx * 0.7, -0.45, 42);
        this.busRoot.add(target);
        spot.target = target;
        this.busRoot.add(spot);
        this.headLights.push(spot);
      }

      const outerBeamMesh = new THREE.Mesh(outerBeamGeo, outerBeamMat);
      outerBeamMesh.position.set(hx, hlY, hlZ + 0.04);
      outerBeamMesh.rotation.x = beamTiltX;
      outerBeamMesh.visible = false;
      outerBeamMesh.userData.nightOpacity = 0.34;
      this.busRoot.add(outerBeamMesh);
      this.headLightBeams.push(outerBeamMesh);

      const innerBeamMesh = new THREE.Mesh(innerBeamGeo, innerBeamMat);
      innerBeamMesh.position.set(hx, hlY, hlZ + 0.04);
      innerBeamMesh.rotation.x = beamTiltX;
      innerBeamMesh.visible = false;
      innerBeamMesh.userData.nightOpacity = 0.24;
      this.busRoot.add(innerBeamMesh);
      this.headLightBeams.push(innerBeamMesh);
    });

    // Soft forward road illumination fill light carried ahead of the bumper without creating glare hotspots
    this.headLightRoadFill = new THREE.PointLight(0xfef3c7, 0, 42, 1.35);
    this.headLightRoadFill.position.set(0, isKekeInit ? 0.95 : 1.7, isKekeInit ? 12.5 : 16.0);
    this.busRoot.add(this.headLightRoadFill);

    // Cone-shaped ground light pool ahead of the vehicle at night (Canvas y=0 -> bumper, y=128 -> far ahead)
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = 128;
    poolCanvas.height = 128;
    const pCtx = poolCanvas.getContext('2d');
    if (pCtx) {
      pCtx.clearRect(0, 0, 128, 128);
      const drawCone = (apexX: number, spreadHalf: number, alphaScale: number) => {
        pCtx.save();
        pCtx.filter = 'blur(6px)';
        const grad = pCtx.createLinearGradient(apexX, 4, apexX, 122);
        grad.addColorStop(0.0, `rgba(255, 253, 226, ${(0.95 * alphaScale).toFixed(2)})`);
        grad.addColorStop(0.32, `rgba(254, 249, 195, ${(0.58 * alphaScale).toFixed(2)})`);
        grad.addColorStop(0.72, `rgba(254, 240, 138, ${(0.20 * alphaScale).toFixed(2)})`);
        grad.addColorStop(1.0, 'rgba(254, 240, 138, 0)');
        pCtx.fillStyle = grad;
        pCtx.beginPath();
        pCtx.moveTo(apexX - 5, 4);
        pCtx.lineTo(apexX + 5, 4);
        pCtx.lineTo(apexX + spreadHalf, 122);
        pCtx.lineTo(apexX - spreadHalf, 122);
        pCtx.closePath();
        pCtx.fill();
        pCtx.restore();
      };
      if (isKekeInit) {
        drawCone(64, 46, 0.95);
      } else {
        drawCone(50, 38, 0.72);
        drawCone(78, 38, 0.72);
      }
    }
    const poolTex = new THREE.CanvasTexture(poolCanvas);
    poolTex.colorSpace = THREE.SRGBColorSpace;
    this.headLightPoolTex = poolTex;
    const poolGeo = new THREE.PlaneGeometry(isKekeInit ? 5.6 : 9.4, isKekeInit ? 22 : 28);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.headLightPoolMesh = new THREE.Mesh(poolGeo, poolMat);
    this.headLightPoolMesh.position.set(0, -0.76, isKekeInit ? 12.0 : 17.0);
    this.headLightPoolMesh.visible = false;
    this.busRoot.add(this.headLightPoolMesh);

    this.scene.add(this.busRoot);

    // 6b. 3D On-Foot Driver Character for Walk Mode
    this.driverCharacterGroup = this.createDriverCharacter();
    this.driverCharacterGroup.visible = false;
    this.scene.add(this.driverCharacterGroup);

    // 7. Gas Stations, Mechanic Compounds, Oshodi NPC BRT Terminals & 4-Part Modular RoadManager
    this.roadManager = new RoadManager(this.scene, this.isAndroid || this.isSoftwareGl);
    this.setupGasStations();
    this.setupMechanicCompounds();
    this.setupBlackMarketAndSafehouseProps();
    this.setupOshodiBRTStations();
    this.setupCommercialBankBranch();
    this.setupPosUmbrellaLadies();
    this.setupCustomCarShop();
    this.setupPoliceLastmaCompound();
    this.setupPoliceCheckpoints();
    this.setupNurtwEnforcers();
    this.setupClothingBoutique();
    this.setupRoadsideLounge();
    this.setupRoadsideMobileToilets();
    this.setupPlayerHouses();
    this.setupHousingAgency();
    this.setupApapaPortTerminal();
    this.setupHotelsAcrossLagos();
    this.setupBokuaaAndRoadsideShops();
    this.setupDealershipShowrooms();
    this.setupNamedMapNpcs();

    // 8. Overhead Highway Billboards (Flutterwave, OPay, Chowdeck, Custom Ads)
    this.setupBillboards();

    // 9. Traffic, Hazards & Fearful Sidewalk Pedestrians
    this.setupTrafficAndHazards();
    this.setupAmbientPedestrians();

    // 10. Particle Exhaust System & Hood Damage Smoke Pool
    const { points, posArray } = this.createExhaustSystem();
    this.exhaustParticles = points;
    this.exhaustPositions = posArray;
    this.scene.add(this.exhaustParticles);
    this.createEngineSmokePool();

    // 11. Rain Particles
    this.setupRain();

    // 12. Glowing Blue Lane Navigation Chevrons (Portrait GPS Road Path)
    this.setupNavigationChevrons();

    // 13. LASTMA Pursuit Interceptor Car (Hidden until Red-Light / Traffic Pursuit Begins)
    this.lastmaPursuitCar = this.createLastmaPursuitCar();
    this.lastmaPursuitCar.visible = false;
    this.scene.add(this.lastmaPursuitCar);

    window.addEventListener('resize', this.onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private setupNavigationChevrons() {
    this.navChevronsGroup = new THREE.Group();
    // Create crisp glowing blue chevron shape pointing along +Z
    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.85);
    chevShape.lineTo(0.95, -0.35);
    chevShape.lineTo(0.62, -0.58);
    chevShape.lineTo(0, 0.25);
    chevShape.lineTo(-0.62, -0.58);
    chevShape.lineTo(-0.95, -0.35);
    chevShape.closePath();

    const chevGeo = new THREE.ShapeGeometry(chevShape);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(chevGeo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(0, 0.08, 4.5 + i * 3.1);
      mesh.layers.disable(1);
      this.navChevrons.push(mesh);
      this.navChevronsGroup.add(mesh);
    }
    this.scene.add(this.navChevronsGroup);
  }

  private onResize = () => {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public setMirrorCanvases(
    left: HTMLCanvasElement | null,
    right: HTMLCanvasElement | null,
    miniMap?: HTMLCanvasElement | null,
    rearMirror?: HTMLCanvasElement | null
  ) {
    this.leftMirrorCanvas = left;
    this.rightMirrorCanvas = right;
    if (miniMap !== undefined) {
      this.miniMapCanvas = miniMap;
    }
    if (rearMirror !== undefined) {
      this.rearMirrorCanvas = rearMirror;
    }
  }

  /**
   * Returns exact ground surface elevation Y at world (x, z) so vehicle tyres
   * rest flush on expressway asphalt, bus park concrete, jail yard, or gas station forecourt
   * without ever sinking underground or floating.
   */
  public getSurfaceHeightAt(x: number, z: number): number {
    // 1. Oshodi Motor Park tarmac (-X, top Y = 0.06)
    if (z >= -25 && z <= 42 && x <= -13.5) {
      return 0.06;
    }
    // 2. Kirikiri Jail House concrete yard (+X, top Y = 0.06)
    if (z >= -24 && z <= 35 && x >= 14.4) {
      return 0.06;
    }
    // 3. Gas Station drive-in/drive-out forecourt bays (flush Y = 0.015)
    if (
      (x <= -13.0 && Math.abs(z - 210) <= 34) ||
      (x >= 13.0 && Math.abs(z - 520) <= 34) ||
      (x >= 13.0 && Math.abs(z - 1750) <= 34)
    ) {
      return 0.015;
    }
    // 4. Mechanic compound yards (Y = 0.025)
    if (
      (x >= 11.5 && Math.abs(z - 95) <= 25) ||
      (x <= -11.5 && Math.abs(z - 1160) <= 25) ||
      (x <= -11.5 && Math.abs(z - 2295) <= 25)
    ) {
      return 0.025;
    }
    // 4a. Oshodi BRT Terminals (-X, tarmac 0.02 / blue BRT lanes 0.035)
    if (
      x <= -13.5 &&
      x >= -36.0 &&
      ((z >= 48 && z <= 144) || (z >= 1782 && z <= 1878))
    ) {
      return 0.035;
    }
    // 4b. Eko Zenith Commercial Bank hall (0.04) & customer parking apron (0.025)
    if (x >= 13.0 && Math.abs(z - 950) <= 24) {
      if (x >= 13.2 && Math.abs(z - 950) <= 18) return 0.04;
      return 0.025;
    }
    // 4c. Alaba Custom Danfo & Signwriter Compound (Y = 0.025)
    if (x >= 11.5 && Math.abs(z - 1460) <= 22) {
      return 0.025;
    }
    // 4d. Police & LASTMA Joint Enforcement Compound (ground 0.03, entrance porch 0.12)
    if (x >= 12.5 && Math.abs(z - 620) <= 31) {
      if (x >= 21.7 && x <= 25.2 && Math.abs(z - 620) <= 3.1) return 0.12;
      return 0.03;
    }
    // 4e. Eko Drip 3D Boutique hardwood interior & parking apron
    if (x >= 16.0 && x <= 29.0 && Math.abs(z - BOUTIQUE_LOCATION_METERS) <= 15) {
      return 0.04;
    }
    if (x >= 13.2 && x < 16.0 && Math.abs(z - BOUTIQUE_LOCATION_METERS) <= 21) {
      return 0.025;
    }
    // 4f. Eko Palm Wine & Chill Lounge wooden deck (top = 0.06) & parking apron
    if (x >= 16.0 && x <= 29.0 && Math.abs(z - LOUNGE_LOCATION_METERS) <= 13) {
      return 0.06;
    }
    if (x >= 13.2 && x < 16.0 && Math.abs(z - LOUNGE_LOCATION_METERS) <= 20) {
      return 0.025;
    }
    // 4g. Active Player Residential House yard & curbside parking apron
    for (const h of PLAYER_HOUSE_LOCATIONS) {
      if (h.tierIndex !== this.activeHomeTierIndex) continue;
      if (Math.abs(z - h.z) <= 18) {
        const isRight = h.side === 'RIGHT';
        if ((isRight && x <= -13.2 && x >= -17.2) || (!isRight && x >= 13.2 && x <= 17.2)) {
          return 0.025;
        }
        if ((isRight && x < -17.2 && x >= -30.5) || (!isRight && x > 17.2 && x <= 31.5)) {
          return 0.06;
        }
      }
    }
    // 4h. Apapa Wharf & Tin Can Port Spur & Quay Concrete Pad (z = 4808..4892, x <= -13.0)
    if (x <= -13.0 && x >= -124.0 && z >= 4808 && z <= 4892) {
      return 0.03;
    }
    // 4i. Lagos Hotels Forecourts & Rooftop Pool Towers
    for (const h of LAGOS_HOTELS) {
      if (Math.abs(z - h.z) <= 24) {
        if (h.corridor === 'MAINLAND' && x <= -13.2 && x >= -44.0) return 0.035;
        if (h.corridor === 'ISLAND' && x >= 100.0 && x <= 134.0) return 0.035;
      }
    }
    // 4h. Eko Homes & Tenancy Agency interior (0.04) & curbside apron (0.025)
    if (x <= -13.2 && Math.abs(z - HOUSING_AGENCY_LOCATION.z) <= 20) {
      if (x <= -16.8 && x >= -27.4 && Math.abs(z - HOUSING_AGENCY_LOCATION.z) <= 12.5) return 0.04;
      return 0.025;
    }
    // 4i. Bokuaa Supermarkets, Yokoya Bukka Canteens & Roadside Shops interior (0.04) & pull-up apron (0.025)
    for (const s of DEFAULT_ROADSIDE_SHOPS) {
      if (s.distanceMarkerMeters > 5400) {
        if (s.brand === 'YOKOYA' && Math.abs(z - s.distanceMarkerMeters) <= 13) {
          if (x >= 101.8 && x <= 106.5) return 0.03;
          if (x > 106.5 && x <= 115.8) return 0.045;
        }
        continue; // Island Bokuaa sits on Island Adeniji Plaza (0.03)
      }
      if (Math.abs(z - s.distanceMarkerMeters) <= 13) {
        const isRight = (s.side ?? 'RIGHT') === 'RIGHT';
        if ((isRight && x <= -13.4 && x >= -17.2) || (!isRight && x >= 13.4 && x <= 17.2)) {
          return 0.025;
        }
        if ((isRight && x < -17.2 && x >= -26.5) || (!isRight && x > 17.2 && x <= 26.5)) {
          return 0.04;
        }
      }
    }
    // 5. Small Street branching districts (Y = 0.028)
    if (findSmallStreetDistrictAt(x, z)) {
      return 0.028;
    }
    // 5b. MMIA Airport Express Spur & Terminal Forecourt (-X side, z = 1565..1700)
    if (x <= -13.5 && x >= -146 && z >= 1565 && z <= 1700) {
      return 0.028;
    }
    // 5b2. Parallel Market Shortcut Corridors (Oshodi Market & Yaba Backstreet)
    if (
      x <= -13.5 &&
      ((z >= 1707 && z <= 2153) || (z >= 2947 && z <= 3473))
    ) {
      return x >= -26.8 && x <= -18.2 ? 0.03 : 0.015;
    }
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      return 0.008;
    }
    // 5c. Gbagada Service Spur apron (z=600 -X) + Open Third Mainland Bridge Corridor (+X / East Lagoon & Expanded Island)
    if (x <= -13.0 && Math.abs(z - 600) <= 15) {
      return 0.03;
    }
    if (x >= 13.0 && z >= 1995 && z <= 9480) {
      // Over-Water Bridge Elevated Highway Span (y = 6.50m) — check main deck before ramp tail so there is never a drop seam at x=73.5..102.5
      if (x >= 72.0 && x <= 103.5 && z >= 2152 && z <= 5500) {
        return 6.50;
      }
      // Oworonshoki Mainland Entry/Exit Ramp: smooth curved ascent (22, 2020, 0.02) -> (88, 2160, 6.50)
      if (x <= 104.5 && z >= 1995 && z <= 2190) {
        const rampEval = this.evaluateOworoRampAt(x, z);
        if (rampEval.onRamp) {
          return x >= 72.0 && z >= 2140 ? Math.max(rampEval.y, 6.50) : rampEval.y;
        }
        if (x >= 13.0 && x <= 26.0 && z >= 2004 && z <= 2036) {
          return 0.02;
        }
      }
      if (x >= 72.0 && x <= 103.5 && z >= 2138 && z <= 5500) {
        return 6.50;
      }
      // Island Descent down to Obalende & Adeniji Adele Interchange Plaza (z = 5500..5620)
      if (x >= 72.0 && x <= 148.0 && z > 5500 && z <= 5620) {
        const v = THREE.MathUtils.clamp((z - 5500) / 120, 0, 1);
        return 0.03 + (1 - (3 * v * v - 2 * v * v * v)) * 6.47;
      }
      // Island Adeniji Adele Interchange Plaza (z = 5595..5675, x = 102..156)
      if (x >= 102.0 && x <= 156.0 && z >= 5595 && z <= 5675) {
        return 0.03;
      }
      // Obalende Exit Plaza (z = 5620..5715)
      if (x >= 73.5 && x <= 122.0 && z > 5620 && z <= 5715) {
        return 0.03;
      }
      // Marina / Broad St / TBS / Onikan / Sandgrouse / Sura East Loop (z = 5670..6382, x = 120..166)
      if (x >= 120.0 && x <= 166.0 && z >= 5670 && z <= 6382) {
        return 0.03;
      }
      // Falomo Canal Arched Bridge (z = 5715..5805)
      if (x >= 73.5 && x <= 104.0 && z > 5715 && z <= 5805) {
        const f = THREE.MathUtils.clamp((z - 5715) / 90, 0, 1);
        return 0.03 + Math.sin(f * Math.PI) * 2.35;
      }
      // VI / Eko Hotel & Cross-Links (z = 5805..5940) + Sura Cross-Link (z = 6338..6382)
      if (x >= 73.5 && x <= 166.0 && z > 5805 && z <= 5840) {
        return 0.03;
      }
      if (x >= 73.5 && x <= 134.0 && z > 5840 && z <= 5940) {
        return 0.03;
      }
      if (x >= 73.5 && x <= 166.0 && z >= 6338 && z <= 6382) {
        return 0.03;
      }
      // VI -> Ikoyi -> Lekki Phase 1 -> Chevron -> Ajah Main Island Expressway & Return Loop (z = 5940..9480)
      if (x >= 73.5 && x <= 125.0 && z > 5940 && z <= 9480) {
        return 0.03;
      }
    }
    // 5d. Modular RoadManager Bus Stop Bays, Roundabouts & Side Turnoff Aprons
    if (this.roadManager && Math.abs(x) >= 13.0) {
      const { type, centerZ } = this.roadManager.getTileTypeAtZ(z);
      const dz = Math.abs(z - centerZ);
      if (type === 'BUS_STOP_BAY' && ((z < 1980 && x > 0) || (z >= 1980 && x < 0)) && dz <= 25) return 0.015;
      if (type === 'T_JUNCTION_RIGHT' && x < 0 && dz <= 12) return 0.035;
      if (type === 'T_JUNCTION_LEFT' && x > 0 && z < 1980 && dz <= 12) return 0.035;
      if (type === 'FOUR_WAY_INTERSECTION' && (z < 1980 || x < 0) && dz <= 13) return 0.035;
      if (type === 'EXPRESSWAY_INTERCHANGE' && dz <= 14) return 0.035;
      if (type === 'ROUNDABOUT' && (z < 1980 || x < 0) && dz <= 19) return 0.012;
    }
    // 6. Main Expressway asphalt surface (top Y = 0.008)
    return 0.008;
  }

  private evaluateOworoRampAt(x: number, z: number): {
    onRamp: boolean;
    t: number;
    perp: number;
    halfW: number;
    y: number;
    centerX: number;
    centerZ: number;
    ux: number;
    uz: number;
  } {
    const startX = 22.0;
    const startZ = 2020.0;
    const dx = 66.0; // ends at x = 88.0 (center of 74..102 main deck)
    const dz = 140.0; // ends at z = 2160.0
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;
    const rx = x - startX;
    const rz = z - startZ;
    const t = (rx * ux + rz * uz) / len;
    const perp = rx * uz - rz * ux;
    const tClamped = THREE.MathUtils.clamp(t, 0, 1);
    const halfW = 8.0 + tClamped * 6.0; // 16m at mouth -> 28m flush with bridge deck
    const onRamp = t >= -0.05 && t <= 1.07 && Math.abs(perp) <= halfW + 2.2;
    const y = 0.02 + (3 * tClamped * tClamped - 2 * tClamped * tClamped * tClamped) * 6.48;
    return {
      onRamp,
      t,
      perp,
      halfW,
      y,
      centerX: startX + tClamped * dx,
      centerZ: startZ + tClamped * dz,
      ux,
      uz,
    };
  }

  /**
   * Returns exact walkable surface elevation Y at world (x, z) for the player in Walk Mode,
   * ambient pedestrians, bus stop commuters, and roadside NPCs so feet rest flush on top of
   * sidewalks, curbs, bus stop platforms, BRT boarding decks, porches, and compound floors.
   */
  public getWalkSurfaceHeightAt(x: number, z: number, safehouseZ?: number | null): number {
    const absX = Math.abs(x);

    // 1. Oshodi Motor Park Bay 02 raised boarding platform
    if (x >= -17.5 && x <= -15.1 && z >= -12.2 && z <= 10.2) {
      return 0.22;
    }
    // 2. Oshodi BRT Terminal 1 (-X) & Interchange Terminal 2 (+X) / Terminal 3 (-X apron) raised boarding decks (top Y = 0.36)
    if (x >= -26.4 && x <= -22.4 && Math.abs(z - 96) <= 41.5) {
      return 0.36;
    }
    if (
      Math.abs(z - 1830) <= 42 &&
      ((x >= 17.8 && x <= 21.5) || (x >= -30.5 && x <= -27.2))
    ) {
      return 0.36;
    }
    // 3. Police & LASTMA Compound raised entrance porch (top Y = 0.12)
    if (x >= 21.7 && x <= 25.2 && Math.abs(z - 620) <= 3.1) {
      return 0.12;
    }
    // 4. Gas Station pump islands (top Y = 0.18)
    if (
      (x >= -23.2 && x <= -21.0 && Math.abs(z - 210) <= 5.8) ||
      (x >= 21.0 && x <= 23.2 && (Math.abs(z - 520) <= 5.8 || Math.abs(z - 1750) <= 5.8))
    ) {
      return 0.18;
    }
    // 5. Roadside Mobile Toilet concrete pads (top Y = 0.08)
    for (const wc of MOBILE_TOILET_SPOTS) {
      if (Math.abs(x - wc.x) <= 2.4 && Math.abs(z - wc.distanceMarkerMeters) <= 2.2) {
        return 0.08;
      }
    }
    // 5b. Active Player Residential House veranda/porch (0.16) & compound yard (0.08)
    for (const h of PLAYER_HOUSE_LOCATIONS) {
      if (h.tierIndex !== this.activeHomeTierIndex) continue;
      if (Math.abs(z - h.z) <= 10.5) {
        if (Math.abs(x - h.doorX) <= 1.7 && Math.abs(z - h.z) <= 6.2) {
          return 0.16;
        }
        const isRight = h.side === 'RIGHT';
        if ((isRight && x <= -15.6 && x >= -29.8) || (!isRight && x >= 15.6 && x <= 30.8)) {
          return 0.08;
        }
      }
    }
    // 5c. Eko Homes & Tenancy Agency lobby floor
    if (x <= -16.8 && x >= -27.4 && Math.abs(z - HOUSING_AGENCY_LOCATION.z) <= 12.5) {
      return 0.04;
    }
    // 5d. MMIA Airport Terminal covered departures curb (-153.5 <= x <= -141.5, 1577 <= z <= 1695)
    if (x <= -141.5 && x >= -153.5 && z >= 1577 && z <= 1695) {
      return 0.22;
    }
    // 6. Junction Bus Stop Shelters raised boarding platforms (|x - xOffset| = 14.0..18.4, top Y = 0.22)
    {
      const activeJuncs = this.junctionMeshes.length > 0
        ? this.junctionMeshes.map((jm) => jm.junction)
        : DEFAULT_JUNCTIONS;
      for (const j of activeJuncs) {
        if (Math.abs(z - j.distanceMarkerMeters) <= 11.2) {
          const localX = x - (j.xOffsetMeters || 0);
          if (Math.abs(localX) >= 13.95 && Math.abs(localX) <= 18.45) {
            const jSide =
              !j.isOffCorridor && j.distanceMarkerMeters >= 1980
                ? 'RIGHT'
                : j.side || 'BOTH';
            if (jSide === 'BOTH' || (jSide === 'LEFT' && localX > 0) || (jSide === 'RIGHT' && localX < 0)) {
              return j.isOffCorridor && (j.xOffsetMeters || 0) > 50 ? 0.25 : 0.22;
            }
          }
        }
      }
    }
    // 6b. Third Mainland Bridge Elevated Deck, Oworonshoki Ramp & Island Boulevards (up to Ajah 9480m)
    if (x >= 13.5 && z >= 1995 && z <= 2190 && this.evaluateOworoRampAt(x, z).onRamp) {
      return this.getSurfaceHeightAt(x, z);
    }
    if (x >= 32.0 && z >= 2000 && z <= 9480) {
      // Allow walking onto Island Pedestrian High Bridges without snapping from asphalt below
      for (const hb of this.pedestrianHighBridges) {
        if (hb.centerX < 44) continue;
        if (Math.abs(z - (hb.z + 6.0)) <= 7.5 && Math.abs(x - hb.centerX) <= 18.2) {
          const onSideStair =
            (Math.abs(x - (hb.centerX - hb.sideOffsetX)) <= 1.25 ||
              Math.abs(x - (hb.centerX + hb.sideOffsetX)) <= 1.25) &&
            z >= hb.z + 1.5 &&
            z <= hb.stairFootZ + 0.5;
          if (onSideStair) {
            const stairY = this.getBridgeStairY(hb.z, z, hb.deckY);
            if (stairY <= 1.65 || this.driverWalkPos.y >= stairY - 1.45) {
              return stairY;
            }
          }
          if (Math.abs(z - hb.z) <= 1.75 && Math.abs(x - hb.centerX) <= 17.8 && this.driverWalkPos.y >= 5.2) {
            return hb.deckY;
          }
        }
      }
      return this.getSurfaceHeightAt(x, z);
    }
    // 6c. Mainland Pedestrian High Bridge Staircases & Overhead Walkways (only elevate if entered via stairs)
    for (const hb of this.pedestrianHighBridges) {
      if (hb.centerX >= 44) continue;
      if (Math.abs(z - (hb.z + 6.0)) <= 7.5 && Math.abs(x - hb.centerX) <= 18.2) {
        const onSideStair =
          (Math.abs(x - (hb.centerX - hb.sideOffsetX)) <= 1.25 ||
            Math.abs(x - (hb.centerX + hb.sideOffsetX)) <= 1.25) &&
          z >= hb.z + 1.5 &&
          z <= hb.stairFootZ + 0.5;
        if (onSideStair) {
          const stairY = this.getBridgeStairY(hb.z, z, hb.deckY);
          if (stairY <= 1.65 || this.driverWalkPos.y >= stairY - 1.45) {
            return stairY;
          }
        }
        if (Math.abs(z - hb.z) <= 1.75 && Math.abs(x - hb.centerX) <= 17.8 && this.driverWalkPos.y >= 5.2) {
          return hb.deckY;
        }
      }
    }
    // 7. Modular RoadManager Bus Stop Bay apron (shelter handled by syncJunctionShelters above)
    // 8. Small Street district shop aprons (0.14) and raised N-S walkways (0.11)
    if (absX > 14.0) {
      const district = findSmallStreetDistrictAt(x, z);
      if (district) {
        for (const sp of SMALL_STREET_SHOP_SPOTS) {
          if (sp.districtId !== district.id) continue;
          if (Math.abs(x - sp.x) <= 2.4 && Math.abs(z - sp.z) <= 2.4) {
            return 0.14;
          }
        }
        for (const r of district.rects) {
          const w = r.maxX - r.minX;
          const len = r.maxZ - r.minZ;
          if (r.kind !== 'DEAD_END' && len >= w && len > 36 && z >= r.minZ + 9 && z <= r.maxZ - 9) {
            if ((x >= r.minX - 2.8 && x <= r.minX - 0.1) || (x >= r.maxX + 0.1 && x <= r.maxX + 2.8)) {
              return 0.11;
            }
          }
        }
        return 0.028;
      }
    }
    // 9. Determine whether expressway sidewalk/curb is culled at (x, z)
    if (absX >= 14.0 && absX <= 24.4) {
      const side: 'R' | 'L' = x < 0 ? 'R' : 'L';
      const isMainlandLagoonSide = side === 'L' && z >= 1995;
      const occ = getDistrictPropsOcclusion(z, side);
      const isCulledCompound =
        isMainlandLagoonSide ||
        z >= 5375 ||
        (side === 'R' && z >= -35 && z <= 55) ||
        (side === 'L' && z >= -28 && z <= 44) ||
        (side === 'R' && z >= 170 && z <= 250) ||
        (side === 'L' && ((z >= 480 && z <= 560) || (z >= 1710 && z <= 1790))) ||
        (side === 'L' && Math.abs(z - 95) <= 26) ||
        (side === 'R' && Math.abs(z - 1160) <= 26) ||
        (side === 'R' && Math.abs(z - 2295) <= 26) ||
        (side === 'L' && Math.abs(z - 950) <= 26) ||
        (side === 'L' && Math.abs(z - 1460) <= 24) ||
        (side === 'L' && Math.abs(z - 620) <= 33) ||
        (side === 'R' && (Math.abs(z - 96) <= 46 || Math.abs(z - 1830) <= 46)) ||
        (side === 'L' && Math.abs(z - BOUTIQUE_LOCATION_METERS) <= 22) ||
        (side === 'L' && Math.abs(z - LOUNGE_LOCATION_METERS) <= 21) ||
        (side === 'R' && z >= 1588 && z <= 1702) ||
        (side === 'R' && z >= 1712 && z <= 2148) ||
        (side === 'R' && z >= 2948 && z <= 3472) ||
        (side === 'R' && Math.abs(z - 600) <= 16) ||
        (side === 'L' && Math.abs(z - 2020) <= 16) ||
        (typeof safehouseZ === 'number' && safehouseZ > 0 && side === 'R' && Math.abs(z - safehouseZ) <= 10) ||
        (side === 'R' && Math.abs(z - HOUSING_AGENCY_LOCATION.z) <= 21) ||
        (side === 'R' && Math.abs(z - APAPA_PORT_TERMINAL.z) <= 44) ||
        LAGOS_HOTELS.some(
          (h) => h.corridor === 'MAINLAND' && side === 'R' && Math.abs(z - h.z) <= 24
        ) ||
        DEFAULT_ROADSIDE_SHOPS.some(
          (s) =>
            s.distanceMarkerMeters <= 5400 &&
            (((s.side ?? 'RIGHT') === 'RIGHT' && side === 'R') || ((s.side ?? 'RIGHT') === 'LEFT' && side === 'L')) &&
            Math.abs(z - s.distanceMarkerMeters) <= 13
        ) ||
        PLAYER_HOUSE_LOCATIONS.some(
          (h) =>
            h.tierIndex === this.activeHomeTierIndex &&
            ((h.side === 'RIGHT' && side === 'R') || (h.side === 'LEFT' && side === 'L')) &&
            Math.abs(z - h.z) <= 13
        ) ||
        MOBILE_TOILET_SPOTS.some(
          (wc) =>
            ((wc.side === 'RIGHT' && side === 'R') || (wc.side === 'LEFT' && side === 'L')) &&
            Math.abs(z - wc.distanceMarkerMeters) <= 7
        ) ||
        occ.hideMouth;

      let isCulledRoadTile = false;
      if (this.roadManager) {
        const { type, centerZ } = this.roadManager.getTileTypeAtZ(z);
        const dz = Math.abs(z - centerZ);
        if (
          (type === 'BUS_STOP_BAY' && side === (z >= 1980 ? 'R' : 'L') && dz <= 25) ||
          (type === 'T_JUNCTION_RIGHT' && side === 'R' && dz <= 13) ||
          (type === 'T_JUNCTION_LEFT' && side === 'L' && z < 1980 && dz <= 13) ||
          (type === 'FOUR_WAY_INTERSECTION' && dz <= 13) ||
          (type === 'EXPRESSWAY_INTERCHANGE' && dz <= 14) ||
          (type === 'ROUNDABOUT' && dz <= 19)
        ) {
          isCulledRoadTile = true;
        }
      }

      if (!isCulledCompound && !isCulledRoadTile) {
        return absX < 15.4 ? 0.30 : 0.22;
      }
    }

    return this.getSurfaceHeightAt(x, z);
  }

  public resetPlayerSpawn(isStoryMode: boolean) {
    this.isStoryModeActive = isStoryMode;
    this.rollNightPolicePresence();
    if (!this.busRoot) return;
    if (isStoryMode) {
      const startX = 21.5;
      const startZ = 2.0;
      const startYaw = -0.16;
      const groundY = 0.85 + this.getSurfaceHeightAt(startX, startZ);
      this.busRoot.position.set(startX, groundY, startZ);
      this.busRoot.rotation.set(0, startYaw, 0);
      this.busHeadingYaw = startYaw;
      this.lastBusPosX = startX;
      this.lastBusPosZ = startZ;
      const walkY = this.getWalkSurfaceHeightAt(startX - 2.0, startZ);
      this.driverWalkPos.set(startX - 2.0, walkY, startZ);
      if (this.roadManager) {
        this.roadManager.update(startX, startZ, 0.016);
      }
    } else {
      const startX = -20.4;
      const startZ = -1.0;
      const groundY = 0.85 + this.getSurfaceHeightAt(startX, startZ);
      this.busRoot.position.set(startX, groundY, startZ);
      this.busRoot.rotation.set(0, 0, 0);
      this.busHeadingYaw = 0;
      this.lastBusPosX = startX;
      this.lastBusPosZ = startZ;
      const walkX = -18.1;
      const walkZ = 0.4;
      const walkY = this.getWalkSurfaceHeightAt(walkX, walkZ);
      this.driverWalkPos.set(walkX, walkY, walkZ);
      this.walkBaseYaw = Math.atan2(walkX - startX, walkZ - startZ);
      this.driverFacingYaw = this.walkBaseYaw + Math.PI;
      if (this.driverCharacterGroup) {
        this.driverCharacterGroup.position.set(walkX, walkY, walkZ);
        this.driverCharacterGroup.rotation.y = this.driverFacingYaw;
      }
      if (this.roadManager) {
        this.roadManager.update(startX, startZ, 0.016);
      }
    }
  }

  public resetPlayerAt(targetX: number, targetZ: number, headingYaw: number = 0) {
    if (!this.busRoot) return;
    const safeX = Number.isFinite(targetX) ? targetX : -19.5;
    const safeZ = Number.isFinite(targetZ) ? targetZ : 0;
    const safeYaw = Number.isFinite(headingYaw) ? headingYaw : 0;
    const groundY = 0.85 + this.getSurfaceHeightAt(safeX, safeZ);
    this.busRoot.position.set(safeX, groundY, safeZ);
    this.busRoot.rotation.set(0, safeYaw, 0);
    this.busHeadingYaw = safeYaw;
    this.lastBusPosX = safeX;
    this.lastBusPosZ = safeZ;
    const walkY = this.getWalkSurfaceHeightAt(safeX - 2.0, safeZ);
    this.driverWalkPos.set(safeX - 2.0, walkY, safeZ);
    if (this.driverCharacterGroup) {
      this.driverCharacterGroup.position.set(safeX - 2.0, walkY, safeZ);
    }
    if (this.roadManager) {
      this.roadManager.update(safeX, safeZ, 0.016);
    }
  }

  public setDanfoSpawnedAtBusStop(spawned: boolean) {
    this.danfoSpawnedAtBusStop = spawned;
    if (this.spawnedRusticDanfoGroup) {
      this.spawnedRusticDanfoGroup.visible = spawned && this.currentBusId !== 'RUSTIC_VAN';
    }
  }

  public stepClearOfVenue(exitDist: number = 4.5) {
    if (!this.wasSteppedDown) return;
    const p = this.driverWalkPos;
    // Nudge out of side-road building trigger boxes back toward sidewalk apron / road edge
    if (p.x > 16.0 && p.x < 45) {
      p.x = 15.1;
    } else if (p.x < -16.0 && p.x > -45) {
      p.x = -15.1;
    } else if (p.x > 106.0) {
      p.x = 104.2;
    } else {
      p.z -= Math.cos(this.driverFacingYaw) * Math.min(3.0, exitDist * 0.5);
      p.x -= Math.sin(this.driverFacingYaw) * Math.min(3.0, exitDist * 0.5);
    }
    p.y = this.getWalkSurfaceHeightAt(p.x, p.z);
    this.walkVelX = 0;
    this.walkVelZ = 0;
    if (this.driverCharacterGroup) {
      this.driverCharacterGroup.position.copy(p);
    }
  }

  private drawStationPylonCanvas(
    ctx: CanvasRenderingContext2D,
    brand: string,
    accentHex: string,
    pricePerLiter: number
  ) {
    const isSurge = pricePerLiter > 1200;
    const dieselPrice = Math.round(pricePerLiter * 1.12);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = accentHex;
    ctx.fillRect(10, 10, 236, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(brand, 128, 56);

    ctx.fillStyle = '#18181b';
    ctx.fillRect(16, 100, 224, 86);
    ctx.fillRect(16, 200, 224, 82);
    ctx.fillRect(16, 294, 224, 72);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(isSurge ? 'PMS (SCARCITY)' : 'PMS PETROL', 128, 128);
    ctx.fillStyle = isSurge ? '#fb7185' : '#4ade80';
    ctx.font = 'bold 32px monospace';
    ctx.fillText(`₦${pricePerLiter.toLocaleString()}/L`, 128, 170);

    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 19px monospace';
    ctx.fillText('AGO DIESEL', 128, 228);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(`₦${dieselPrice.toLocaleString()}/L`, 128, 266);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('DRIVE IN • EXIT ➔', 128, 338);
  }

  public updateFuelStationPrices(pricesById: Record<string, number>) {
    for (const z of this.gasStationZones) {
      if (typeof pricesById[z.id] === 'number' && Number.isFinite(pricesById[z.id])) {
        z.pricePerLiter = pricesById[z.id];
      }
    }
    for (const fp of this.fuelPumpPositions) {
      if (typeof pricesById[fp.stationId] === 'number' && Number.isFinite(pricesById[fp.stationId])) {
        fp.pricePerLiter = pricesById[fp.stationId];
      }
    }
    for (const pylon of this.gasStationPylons) {
      const nextPrice = pricesById[pylon.stationId];
      if (typeof nextPrice === 'number' && Number.isFinite(nextPrice)) {
        this.drawStationPylonCanvas(pylon.ctx, pylon.brand, pylon.accentHex, nextPrice);
        pylon.tex.needsUpdate = true;

        const sCtx = pylon.signTexCtx;
        sCtx.fillStyle = '#18181b';
        sCtx.fillRect(0, 0, pylon.signTexCanvas.width, pylon.signTexCanvas.height);
        sCtx.fillStyle = '#facc15';
        sCtx.fillRect(0, 0, pylon.signTexCanvas.width, 10);
        sCtx.fillRect(0, pylon.signTexCanvas.height - 10, pylon.signTexCanvas.width, 10);
        sCtx.fillStyle = nextPrice > 1200 ? '#fb7185' : '#ffffff';
        sCtx.font = 'bold 38px sans-serif';
        sCtx.textAlign = 'center';
        sCtx.fillText(`${pylon.brand} · PMS ₦${nextPrice.toLocaleString()}/L`, pylon.signTexCanvas.width / 2, 56);
        sCtx.fillStyle = '#facc15';
        sCtx.font = 'bold 22px monospace';
        sCtx.fillText('DRIVE IN ➔ FUEL PUMPS ➔ DRIVE OUT', pylon.signTexCanvas.width / 2, 98);
        pylon.signTex.needsUpdate = true;
      }
    }
  }

  /**
   * Returns allowed lateral X bounds at longitudinal coordinate Z, expanding automatically
   * for Oshodi Bus Park, Kirikiri Jail House Compound, Gas Station Drive-In/Out Lanes, and Side Streets!
   */
  public getAllowedRoadBounds(z: number): { minX: number; maxX: number } {
    let minX = -12.8;
    let maxX = 12.8;

    // 1. Starting Oshodi Bus Park (z = -22..38 on Right -X side; terminal building is at x = -28.5)
    if (z >= -25 && z <= 38) {
      minX = -26.5;
    }
    // 1a. Kirikiri Jail House Compound (z = -22..36 on Left +X side; cellblock at x = +28.5)
    if (z >= -24 && z <= 36) {
      maxX = Math.max(maxX, 27.5);
    }
    // 1b. Oshodi Transport Interchange (BRT Terminal 2/3, z = 1785..1885 on both sides)
    if (z >= 1785 && z <= 1885) {
      minX = Math.min(minX, -26.5);
      maxX = Math.max(maxX, 17.6);
    }
    // 2. Gas Station #1 Drive-In/Drive-Out Corridor (Conoil Express at z = 210 on Right -X side)
    if (z >= 174 && z <= 246) {
      minX = Math.min(minX, -20.8);
    }
    // 3. Branching 2D Small-Street Neighborhood Districts
    for (const d of SMALL_STREET_DISTRICTS) {
      if (z >= d.minZ && z <= d.maxZ) {
        if (d.side === 'RIGHT') {
          minX = Math.min(minX, -d.outerAbsX);
        } else {
          maxX = Math.max(maxX, d.outerAbsX);
        }
      }
    }
    // 4. Gas Station #2 Drive-In/Drive-Out Corridor (Total Energies at z = 520 on Left +X side)
    if (z >= 484 && z <= 556) {
      maxX = Math.max(maxX, 20.8);
    }
    // 6a. MMIA Airport Express Spur & Terminal Forecourt (z = 1565..1700 on Right -X side)
    if (z >= 1565 && z <= 1700) {
      minX = Math.min(minX, -141.5);
    }
    // 6b. Oshodi Central Market Shortcut Corridor (z = 1710..2150 on Right -X side, laneCenterX = -22.5)
    if (z >= 1710 && z <= 2150) {
      minX = Math.min(minX, -27.5);
    }
    // 7. Gas Station #3 Drive-In/Drive-Out Corridor (Oando Mega Petrol at z = 1750 on Left +X side)
    if (z >= 1714 && z <= 1786) {
      maxX = Math.max(maxX, 20.8);
    }
    // 8b. Branching Intersection #5: Yaba / Tejuosho Market Backstreet (z = 2950..3470 on Right -X side)
    if (z >= 2950 && z <= 3470) {
      minX = Math.min(minX, -25.5);
    }
    // 9. Mechanic Drive-In Compound #1 (Baba Suwe Mechanic Yard at z = 95 on Left +X side)
    if (z >= 70 && z <= 120) {
      maxX = Math.max(maxX, 25.5);
    }
    // 10. Mechanic Drive-In Compound #2 (Ladipo Auto Mechanic Village at z = 1160 on Right -X side)
    if (z >= 1135 && z <= 1185) {
      minX = Math.min(minX, -25.5);
    }
    // 11. Mechanic Drive-In Compound #3 (Surulere / Costain Express Mechanic Yard at z = 2295 on Right -X side)
    if (z >= 2270 && z <= 2320) {
      minX = Math.min(minX, -25.5);
    }
    // 12. Eko Zenith Commercial Bank Customer Parking Bay (z = 920..980 on Left +X side)
    if (z >= 920 && z <= 980) {
      maxX = Math.max(maxX, 25.5);
    }
    // 13. Alaba Custom Danfo & Slogan Signwriter Drive-In Apron (z = 1430..1490 on Left +X side)
    if (z >= 1430 && z <= 1490) {
      maxX = Math.max(maxX, 25.5);
    }
    // 14. Nigeria Police Force & LASTMA Joint Enforcement Command Compound (z = 585..655 on Left +X side)
    if (z >= 585 && z <= 655) {
      maxX = Math.max(maxX, 32.5);
    }
    // 14b. Eko Drip 3D Boutique roadside customer parking apron (vehicles park neatly on apron at z = 338..382 on Left +X side)
    if (z >= BOUTIQUE_LOCATION_METERS - 22 && z <= BOUTIQUE_LOCATION_METERS + 22) {
      maxX = Math.max(maxX, 15.8);
    }
    // 14c. Eko Palm Wine & Chill Lounge parking apron (z = 415..455 on Left +X side)
    if (z >= LOUNGE_LOCATION_METERS - 20 && z <= LOUNGE_LOCATION_METERS + 20) {
      maxX = Math.max(maxX, 16.2);
    }
    // 14d. Roadside Mobile Toilet pull-over laybys
    for (const wc of MOBILE_TOILET_SPOTS) {
      if (Math.abs(z - wc.distanceMarkerMeters) <= 9) {
        if (wc.side === 'RIGHT') minX = Math.min(minX, -14.2);
        else maxX = Math.max(maxX, 14.2);
      }
    }
    // 14e. Active Player Residential House roadside pull-up apron
    for (const h of PLAYER_HOUSE_LOCATIONS) {
      if (h.tierIndex !== this.activeHomeTierIndex) continue;
      if (Math.abs(z - h.z) <= 16) {
        if (h.side === 'RIGHT') minX = Math.min(minX, -16.8);
        else maxX = Math.max(maxX, 16.8);
      }
    }
    // 14f. Eko Homes & Tenancy Agency parking apron (z = 835..875 on Right -X side)
    if (Math.abs(z - HOUSING_AGENCY_LOCATION.z) <= 20) {
      minX = Math.min(minX, -17.0);
    }
    // 14f1. Apapa Wharf & Tin Can Port Western Quay Spur (z = 4808..4892)
    if (z >= 4808 && z <= 4892) {
      minX = Math.min(minX, -118.0);
    }
    // 14f1b. Lagos Hotels Mainland & Island Pull-Up Aprons
    for (const h of LAGOS_HOTELS) {
      if (Math.abs(z - h.z) <= 22) {
        if (h.corridor === 'MAINLAND') minX = Math.min(minX, -21.0);
      }
    }

    // 14f2. Yokoya Bukka Canteens & Bokuaa pull-up aprons on Mainland & Island
    for (const s of DEFAULT_ROADSIDE_SHOPS) {
      if (s.brand === 'YOKOYA' || s.brand === 'BOKUAA') {
        if (Math.abs(z - s.distanceMarkerMeters) <= 13) {
          if (s.distanceMarkerMeters > 5400) {
            maxX = Math.max(maxX, 106.5);
          } else if ((s.side ?? 'RIGHT') === 'RIGHT') {
            minX = Math.min(minX, -17.2);
          } else {
            maxX = Math.max(maxX, 17.2);
          }
        }
      }
    }

    // 14g. Third Mainland Bridge Ramps, Elevated Span & Expanded Lagos Island -> Ajah Corridor (+X side)
    if (
      (z >= 1995 && z <= 2190) ||
      (this.busRoot && this.busRoot.position.x >= 32.0 && z >= 2140 && z <= 9480)
    ) {
      const rampEval = this.evaluateOworoRampAt(Math.max(14, this.busRoot?.position.x ?? 22), z);
      const rampMaxX = z >= 1995 && z <= 2190 && rampEval.onRamp ? Math.min(102.5, rampEval.centerX + rampEval.halfW + 6) : 102.5;
      const nearIslandHotel = LAGOS_HOTELS.some((h) => h.corridor === 'ISLAND' && Math.abs(z - h.z) <= 22);
      const islandMaxX =
        z < 5595
          ? rampMaxX
          : z <= 6385
          ? 164.0
          : z >= 9335
          ? 122.0
          : nearIslandHotel
          ? 107.5
          : 102.5;
      maxX = Math.max(maxX, islandMaxX);
    }

    // 15. Modular RoadManager T-Junctions, 4-Way Intersections, Roundabouts & Active Market Side Streets
    if (this.roadManager) {
      const tileBounds = this.roadManager.getCorridorBoundsAtZ(z);
      if (tileBounds.canTurnRight) {
        minX = Math.min(minX, -25.5);
      }
      if (tileBounds.canTurnLeft && z < 1980) {
        maxX = Math.max(maxX, 25.5);
      }
    }

    return { minX, maxX };
  }

  public isColliding(): boolean {
    return this.isVehicleCollidingWithObstacle;
  }

  public isHardCollision(): boolean {
    return this.lastCollisionWasHard;
  }

  public getLastCollisionImpactSpeedKmH(): number {
    return this.lastCollisionImpactSpeedKmH;
  }

  public getLastCollisionKind(): 'NONE' | 'CURB' | 'WALL' | 'TRAFFIC' {
    return this.lastCollisionKind;
  }

  public triggerHornPanic(): void {
    this.hornPanicTimer = 2.0;
  }

  public triggerShoutAttract(stopUid?: string): void {
    this.shoutAttractTimer = 3.8;
    this.shoutAttractStopUid = stopUid || null;
    this.hornPanicTimer = 0;
  }

  /**
   * Solid obstacle & building collision resolution:
   * Prevents Danfo bus from driving through walls, buildings, curbs, and roadblock barricades!
   * Distinguishes head-on hard wall impacts from gentle lateral curb scrapes so steering feels fluid.
   */
  public resolveVehicleObstacleCollisions(
    targetX: number,
    targetZ: number,
    speedMps: number,
    _dt: number
  ): { x: number; z: number; collided: boolean; message: string | null } {
    if (!Number.isFinite(targetX)) targetX = 0;
    if (!Number.isFinite(targetZ)) targetZ = 0;
    if (!Number.isFinite(this.lastBusPosX)) this.lastBusPosX = targetX;
    if (!Number.isFinite(this.lastBusPosZ)) this.lastBusPosZ = targetZ;
    let newX = targetX;
    let newZ = targetZ;
    let collided = false;
    let isHardHit = false;
    let collisionMsg: string | null = null;

    // 1a. Kirikiri Jail House Compound Grounds (+X side, targetZ < 40 && targetX > 13.5)
    if (targetZ < 40 && targetX > 13.5) {
      if (newZ < -17.5) {
        newZ = -17.5;
        collided = true;
        isHardHit = true;
        collisionMsg = '🚧 Kirikiri Cellblock back wall! Shift to D and drive out the open gate!';
      }
      // Left concrete prison wall separating yard from expressway (stops at z = 9.5 so prison exit gate opens cleanly z=10..33)
      if (newZ < 9.5 && newX < 14.6) {
        newX = 14.6;
        collided = true;
        collisionMsg = '🚧 Kirikiri Prison perimeter wall! Drive forward to the open Exit Gate!';
      }
      // Front boundary prison wall (z > 32.5) when still inside yard (x > 14.6)
      if (newZ > 32.5 && newX > 14.6) {
        newZ = 32.5;
        collided = true;
        isHardHit = true;
        collisionMsg = '🚧 Kirikiri Prison front wall! Steer out through the open gate onto the expressway!';
      }
      // Cellblock structure at x > 26.8
      if (newX > 26.8) {
        newX = 26.8;
        collided = true;
        collisionMsg = '🚧 Kirikiri Cellblock wall!';
      }
    } else if (targetZ < 40) {
      // 1b. Starting Motor Park Terminal Grounds (targetZ < 40, expressway & -X park)
      if (newZ < -16.5) {
        newZ = -16.5;
        collided = true;
        isHardHit = true;
        collisionMsg = '🚧 Motor Park back wall! Shift to D to drive forward!';
      }
      if (newZ < 8.5 && newX > -14.2 && newX < -13.5) {
        newX = -14.2;
        collided = true;
        collisionMsg = '🚧 Motor Park Departure Platform curb! Drive forward to the Exit Gate!';
      }
      if (newZ > 36.5 && newX < -14.2) {
        newZ = 36.5;
        collided = true;
        isHardHit = true;
        collisionMsg = '🚧 Motor Park boundary fence! Merge left through the gate onto the highway!';
      }
      if (newX < -25.0 && newZ < 26.0) {
        newX = -25.0;
        collided = true;
        isHardHit = speedMps > 5.5;
        collisionMsg = '💥 Watch out! You bumped a parked Danfo bus in the terminal!';
      }
      if (newX < -26.5) {
        newX = -26.5;
        collided = true;
        collisionMsg = '💥 Motor park boundary wall!';
      }
      if (newZ < 9.5 && newX > 12.8 && newX <= 13.5) {
        newX = 12.8;
        collided = true;
        collisionMsg = '🚧 Kirikiri Prison outer perimeter wall!';
      }
    } else {
      // 2. Gbagada Service Spur Roadblock Barricade (z = 600 Right; Oworonshoki z = 2020 is OPEN!)
      if (targetZ >= 586 && targetZ <= 614 && newX <= -12.8) {
        newX = -12.6;
        collided = true;
        isHardHit = true;
        collisionMsg = '⛔ GBAGADA SERVICE SPUR CLOSED! Take Third Mainland Bridge at Oworonshoki (2020m)!';
      }

      // 2.5 Branching 2D Small-Street Neighborhood Containment & Smooth Wall Sliding
      const activeDistrict =
        findSmallStreetDistrictAt(targetX, targetZ) ||
        findSmallStreetDistrictAt(this.lastBusPosX, this.lastBusPosZ);

      if (activeDistrict) {
        const res2d = resolveDistrict2DContainment(
          activeDistrict,
          this.lastBusPosX,
          this.lastBusPosZ,
          newX,
          newZ,
          1.25
        );
        newX = res2d.x;
        newZ = res2d.z;
        if (res2d.collided) {
          collided = true;
          isHardHit = res2d.hitAxis === 'CORNER' && speedMps > 7.0;
          collisionMsg = res2d.msg;
        }
      } else {
        // 2.6 MMIA Airport Spur & Departures Terminal Forecourt Containment (z = 1565..1702, x < -13.2)
      const inAirportZone =
        (targetX < -13.2 && targetZ >= 1565 && targetZ <= 1702) ||
        (this.lastBusPosX < -13.2 && this.lastBusPosZ >= 1565 && this.lastBusPosZ <= 1702);

      if (inAirportZone) {
        if (newX > -94) {
          // Spur Boulevard Throat connecting expressway (-13.5) to Terminal Loop (-94)
          if (newZ < 1602) {
            newZ = 1602;
            collided = true;
            collisionMsg = '🛫 Airport Spur curb! Stay on the MMIA Airport Boulevard!';
          } else if (newZ > 1688) {
            newZ = 1688;
            collided = true;
            collisionMsg = '🛫 Airport Spur curb! Stay on the MMIA Airport Boulevard!';
          }
          // Center landscaped palm median (x = -86..-24, z = 1641..1649)
          if (newX < -24 && newX > -86 && newZ > 1641 && newZ < 1649) {
            if (Math.abs(this.lastBusPosZ - 1645) >= 3.5) {
              newZ = this.lastBusPosZ >= 1645 ? 1649 : 1641;
            } else {
              newX = this.lastBusPosX >= -55 ? -24 : -86;
            }
            collided = true;
            collisionMsg = '🌴 Airport Boulevard median curb!';
          }
        } else {
          // Terminal Forecourt Plaza (-141.5 <= x <= -94, 1572 <= z <= 1696)
          if (newX < -141.5) {
            newX = -141.5;
            collided = true;
            collisionMsg = '✈️ MMIA International Terminal Forecourt curb!';
          }
          if (newZ < 1572) {
            newZ = 1572;
            collided = true;
            collisionMsg = '🛫 Airport Terminal South Runway Security Fence!';
          } else if (newZ > 1696) {
            newZ = 1696;
            collided = true;
            collisionMsg = '🛫 Airport Terminal North Apron Fence!';
          }
        }
      } else {
        // 2.7 Third Mainland Bridge Corridor, Ramps, Lagos Island Terminals & Return Loop Containment
        const prevRampEval = this.evaluateOworoRampAt(this.lastBusPosX, this.lastBusPosZ);
        const curRampEval = this.evaluateOworoRampAt(newX, newZ);
        const inThirdMainlandOworoRamp =
          ((targetX > 13.0 || this.lastBusPosX > 13.0) &&
            targetZ >= 1995 &&
            targetZ <= 2182 &&
            (prevRampEval.onRamp || curRampEval.onRamp || (targetX > 13.0 && targetZ >= 2005 && targetZ <= 2036))) &&
          !(this.lastBusPosX >= 74.0 && targetZ >= 2160) &&
          !(curRampEval.t >= 0.96 && newX >= 73.5);
        const inThirdMainlandMainDeck =
          !inThirdMainlandOworoRamp &&
          (targetX >= 72.5 || this.lastBusPosX >= 72.5) &&
          targetZ >= 2138 &&
          targetZ <= 9480;

        if (inThirdMainlandOworoRamp) {
          if (newX <= 22.0) {
            if (newX > 14.8 && newZ < 2009) {
              newZ = 2009;
              collided = true;
              collisionMsg = '🌉 Third Mainland Oworonshoki Ramp parapet! Keep on the curved bridge approach!';
            } else if (newX > 14.8 && newZ > 2031) {
              newZ = 2031;
              collided = true;
              collisionMsg = '🌉 Third Mainland Oworonshoki Ramp parapet! Keep on the curved bridge approach!';
            }
          } else {
            const rampInfo = this.evaluateOworoRampAt(newX, newZ);
            const maxLat = Math.max(5.5, rampInfo.halfW - 1.2);
            if (rampInfo.t > 0.04 && rampInfo.t < 0.92 && Math.abs(rampInfo.perp) > maxLat) {
              const clampedPerp = THREE.MathUtils.clamp(rampInfo.perp, -maxLat, maxLat);
              const excess = rampInfo.perp - clampedPerp;
              newX -= excess * rampInfo.uz;
              newZ += excess * rampInfo.ux;
              collided = true;
              collisionMsg = '🌉 Third Mainland Oworonshoki Ramp parapet! Keep on the curved bridge approach!';
            }
          }
        } else if (inThirdMainlandMainDeck) {
          if (newZ < 2140) {
            newZ = 2140;
            collided = true;
            collisionMsg = '🌉 Bridge North Abutment! Take the Oworonshoki ramp on your right!';
          }
          if (newZ > 9455) {
            newZ = 9455;
            collided = true;
            collisionMsg = '🌴 Ajah Jubilee Bridge Return Loop! Swing around toward Northbound lanes!';
          }
          const inMarinaEastLoop =
            newZ >= 5670 &&
            newZ <= 6382 &&
            (this.lastBusPosX >= 114 || targetX >= 114);
          const westMinX = inMarinaEastLoop
            ? (newZ <= 5840 || newZ >= 6338 ? 74.8 : 121.0)
            : 74.8;
          // West concrete parapet (only open at Oworonshoki Mainland ramp mouth 2134..2182)
          const atOworoDeckMouth = newZ >= 2134 && newZ <= 2182 && (this.lastBusPosX < 77.5 || targetX < 77.5);
          if (!atOworoDeckMouth && newX < westMinX) {
            newX = westMinX;
            collided = true;
            collisionMsg = inMarinaEastLoop
              ? '🌊 Marina / TBS Boulevard curb!'
              : '🌉 Island Expressway Lagoon-side parapet wall!';
          }
          // East parapet / Island Adeniji, Marina-TBS Loop, VI-Lekki-Ajah, Hotels & Yokoya Aprons
          const atIslandYokoyaApron =
            Math.abs(newZ - 6120) <= 13 ||
            Math.abs(newZ - 7680) <= 13 ||
            LAGOS_HOTELS.some((h) => h.corridor === 'ISLAND' && Math.abs(newZ - h.z) <= 20);
          const eastMaxX =
            newZ <= 5500
              ? 101.2
              : newZ <= 5620
              ? 101.2 + ((newZ - 5500) / 120) * 44.8
              : newZ <= 5675
              ? 154.0
              : newZ <= 5840
              ? 164.0
              : newZ <= 6382
              ? (inMarinaEastLoop ? 164.0 : atIslandYokoyaApron ? 106.8 : 101.4)
              : newZ >= 9338
              ? 121.5
              : atIslandYokoyaApron
              ? 106.8
              : 101.4;
          if (newX > eastMaxX) {
            newX = eastMaxX;
            collided = true;
            collisionMsg =
              newZ >= 5675 && newZ <= 6382 && inMarinaEastLoop
                ? '🏛️ Marina / TBS / Onikan Waterfront seawall!'
                : newZ >= 9338
                ? '🛣️ Ajah Jubilee Bridge Return Loop outer wall!'
                : '🌴 Victoria Island / Lekki Expressway outer curb!';
          }
          // Solid Central Concrete Median Divider separating Southbound (+Z) & Northbound (-Z)
          const hasMedianBarrier =
            (newZ >= 2200 && newZ <= 5465) ||
            (newZ >= 5545 && newZ <= 5802) ||
            (newZ >= 5842 && newZ <= 6335) ||
            (newZ >= 6385 && newZ <= 9325);
          if (hasMedianBarrier && newX > 87.1 && newX < 88.9) {
            if (this.lastBusPosX <= 88.0) {
              newX = 87.1;
            } else {
              newX = 88.9;
            }
            collided = true;
            collisionMsg = '🚧 Central Concrete Expressway Divider! Stay in your directional lanes!';
          }
        } else {
        // 2.8 Zone 2 Joint Police & LASTMA Compound Containment (z = 589..651, x > 13.0)
        const inPoliceZone =
          (targetZ >= 588 && targetZ <= 652 && targetX > 13.0) ||
          (this.lastBusPosZ >= 588 && this.lastBusPosZ <= 652 && this.lastBusPosX > 13.0);
        if (inPoliceZone) {
          // Front perimeter wall flanking the open drive-in gate (gate open z = 609.5..630.5)
          const inFrontWallZ = newZ < 609.5 || newZ > 630.5;
          if (inFrontWallZ && newX > 12.3 && newX < 14.3) {
            newX = this.lastBusPosX >= 13.3 ? 14.3 : 12.3;
            collided = true;
            collisionMsg = '🚔 Zone 2 Police & LASTMA perimeter wall! Enter via the central archway gate!';
          }
          if (this.lastBusPosX >= 13.3 || newX >= 14.0) {
            if (newZ < 590.5) {
              newZ = 590.5;
              collided = true;
              collisionMsg = '🚔 Police & LASTMA Compound south boundary wall!';
            } else if (newZ > 649.5) {
              newZ = 649.5;
              collided = true;
              collisionMsg = '🚔 Police & LASTMA Compound north boundary wall!';
            }
            // Station building facade (x = 25.05..33.55, z = 604..636)
            if (newZ >= 603.2 && newZ <= 636.8 && newX > 23.8) {
              newX = 23.8;
              collided = true;
              isHardHit = speedMps > 5.0;
              collisionMsg = '🏛️ Police & LASTMA Station Building! Step out to enter the Reception Desk!';
            } else if (newX > 32.2) {
              newX = 32.2;
              collided = true;
              collisionMsg = '🚔 Police & LASTMA Compound rear security wall!';
            }
          }
        } else if (
          (targetX < -13.2 && targetZ >= 4808 && targetZ <= 4892) ||
          (this.lastBusPosX < -13.2 && this.lastBusPosZ >= 4808 && this.lastBusPosZ <= 4892)
        ) {
          // 2.9 Apapa Wharf & Tin Can Customs Port Quay Yard Containment
          if (newZ < 4812) {
            newZ = 4812;
            collided = true;
            collisionMsg = '⚓ Apapa Port South Perimeter Wall!';
          } else if (newZ > 4888) {
            newZ = 4888;
            collided = true;
            collisionMsg = '⚓ Apapa Port North Perimeter Wall!';
          }
          if (newX < -112.0) {
            newX = -112.0;
            collided = true;
            collisionMsg = '🚢 Apapa Wharf Quay Wall! Mind the Lagos Harbour Basin!';
          }
        } else {
        // 3. Dynamic Corridor Bounds (handles 28m Expressway, Gas Stations, Mechanics & Oshodi Market)
        const bounds = this.getAllowedRoadBounds(targetZ);

        // Check Branching Shortcut Island Separators for Oshodi Market & Yaba Backstreet
        const isAtCrossroad = [1900, 3300].some((cz) => Math.abs(targetZ - cz) <= 22);
        const isShortcutZoneOshodi = !isAtCrossroad && targetZ >= 1738 && targetZ <= 2122; // Oshodi Central Market (Right, lane -22.5)
        const isShortcutZone5 = !isAtCrossroad && targetZ >= 2978 && targetZ <= 3442; // Yaba / Tejuosho (Right, lane -22.5)

        if (isShortcutZoneOshodi) {
          if (targetX > -14.8) {
            if (newX < -12.8) {
              newX = -12.8;
              collided = true;
              collisionMsg = '💥 Island divider wall! Turn right into the marked Oshodi Market shortcut entry!';
            }
          } else {
            if (newX > -17.8) {
              newX = -17.8;
              collided = true;
              collisionMsg = '💥 Watch out! You brushed a right-side market stall!';
            } else if (newX < -27.2) {
              newX = -27.2;
              collided = true;
              collisionMsg = '💥 Watch out! You brushed a left-side market stall!';
            }
          }
        } else if (isShortcutZone5) {
          if (targetX > -14.8) {
            if (newX < -12.8) {
              newX = -12.8;
              collided = true;
              collisionMsg = '💥 Island divider curb! Enter Yaba / Tejuosho shortcut at the turnoff!';
            }
          } else {
            if (newX > -17.8) {
              newX = -17.8;
              collided = true;
              collisionMsg = '💥 Island divider barrier!';
            } else if (newX < -26.0) {
              newX = -26.0;
              collided = true;
              collisionMsg = '💥 Tejuosho market stall scrape!';
            }
          }
        } else {
          // Standard Roadside Curbs & Building Facades (soft lateral scrape unless severe high-speed impact)
          if (newX < bounds.minX) {
            newX = bounds.minX;
            collided = true;
            if (!collisionMsg) {
              collisionMsg = bounds.minX < -14.0
                ? '💥 Careful! You scraped the roadside shopfront curb!'
                : '💥 Careful! Stay off the street curb!';
            }
          } else if (newX > bounds.maxX) {
            newX = bounds.maxX;
            collided = true;
            if (!collisionMsg) {
              collisionMsg = bounds.maxX > 14.0
                ? '💥 Careful! You scraped the roadside curb!'
                : '💥 Careful! Stay off the expressway outer curb!';
            }
          }
        }

        // Mainland Expressway Terminus Turnaround Barrier (z = 5375): Adeniji & CMS Marina are Island-only!
        if (newZ > 5375 && Math.abs(newX) <= 26) {
          newZ = 5375;
          collided = true;
          isHardHit = speedMps > 7.0;
          collisionMsg = '⛔ Mainland Expressway Terminus! Take Third Mainland Bridge at Oworonshoki (2020m Left) for Adeniji, CMS & VI!';
        }
        }
        }
      }
    }
    }

    this.lastBusPosX = newX;
    this.lastBusPosZ = newZ;
    this.isVehicleCollidingWithObstacle = collided;
    this.lastCollisionWasHard = collided && isHardHit;
    if (collided) {
      const lateralImpactScale = isHardHit ? 1.0 : 0.6;
      this.lastCollisionImpactSpeedKmH = Math.max(0, Math.abs(speedMps) * lateralImpactScale * 3.6);
      this.lastCollisionKind = isHardHit ? 'WALL' : 'CURB';
    } else {
      this.lastCollisionImpactSpeedKmH = 0;
      this.lastCollisionKind = 'NONE';
    }
    return { x: newX, z: newZ, collided, message: collisionMsg };
  }

  public getStreetNavigationTelemetry(): StreetNavigationTelemetry | null {
    return this.roadManager ? this.roadManager.getTelemetry() : null;
  }

  /**
   * Checks if the player's 3D Danfo bus bounding box (THREE.Box3) intersects any static Gas Station Zone (THREE.Box3)
   */
  public getIntersectingGasStationZone(): {
    id: string;
    name: string;
    brand: string;
    stationZ: number;
    pricePerLiter: number;
  } | null {
    if (!this.busRoot) return null;
    this._tmpBox3.setFromCenterAndSize(this.busRoot.position, this._tmpBoxSize);
    for (const zone of this.gasStationZones) {
      if (zone.box.intersectsBox(this._tmpBox3)) {
        return {
          id: zone.id,
          name: zone.name,
          brand: zone.brand,
          stationZ: zone.stationZ,
          pricePerLiter: zone.pricePerLiter,
        };
      }
    }
    return null;
  }

  /**
   * Checks if the player's 3D Danfo bus bounding box intersects any Drive-In Mechanic Compound Zone
   */
  public getIntersectingMechanicCompoundZone(): {
    id: string;
    name: string;
    mechanicName: string;
    specialty: string;
    compoundZ: number;
  } | null {
    if (!this.busRoot) return null;
    this._tmpBox3.setFromCenterAndSize(this.busRoot.position, this._tmpBoxSize);
    for (const zone of this.mechanicCompoundZones) {
      if (zone.box.intersectsBox(this._tmpBox3)) {
        return {
          id: zone.id,
          name: zone.name,
          mechanicName: zone.mechanicName,
          specialty: zone.specialty,
          compoundZ: zone.compoundZ,
        };
      }
    }
    return null;
  }

  /**
   * Checks if the player's 3D Danfo bus bounding box intersects an Oshodi NPC BRT Station Zone
   */
  public getIntersectingOshodiBRTStation(): {
    id: string;
    name: string;
    subtitle: string;
    stationZ: number;
    activeBusCount: number;
  } | null {
    if (!this.busRoot) return null;
    this._tmpBox3.setFromCenterAndSize(this.busRoot.position, this._tmpBoxSize);
    for (const zone of this.oshodiBrtStationZones) {
      if (zone.box.intersectsBox(this._tmpBox3)) {
        return {
          id: zone.id,
          name: zone.name,
          subtitle: zone.subtitle,
          stationZ: zone.stationZ,
          activeBusCount: zone.activeBusCount,
        };
      }
    }
    return null;
  }

  private static readonly SHORTCUT_CORRIDORS: Array<{
    id: string;
    name: string;
    subtitle: string;
    corridorType: 'EXPRESS_BYPASS' | 'MARKET_ALLEY' | 'COMMERCIAL_LINK';
    startZ: number;
    endZ: number;
    crossroadZ: number;
    side: 'LEFT' | 'RIGHT';
    laneCenterX: number;
    speedMultiplier: number;
    bonusNaira: number;
    bypassesCheckpoint: boolean;
  }> = [
    {
      id: 'sc-oshodi',
      name: 'Oshodi Central Market Passage',
      subtitle: 'MARKET ALLEY · STREET HAILERS ON BOTH SIDES',
      corridorType: 'MARKET_ALLEY',
      startZ: 1720,
      endZ: 2140,
      crossroadZ: 1900,
      side: 'RIGHT',
      laneCenterX: -22.5,
      speedMultiplier: 1.35,
      bonusNaira: 450,
      bypassesCheckpoint: false,
    },
    {
      id: 'sc-yaba',
      name: 'Yaba / Tejuosho Market Backstreet',
      subtitle: 'MARKET ALLEY · CUTS THROUGH OJUELEGBA CROSSROAD',
      corridorType: 'MARKET_ALLEY',
      startZ: 2960,
      endZ: 3460,
      crossroadZ: 3300,
      side: 'RIGHT',
      laneCenterX: -22.5,
      speedMultiplier: 1.38,
      bonusNaira: 500,
      bypassesCheckpoint: true,
    },
  ];

  public getActiveShortcutInfo(): {
    active: boolean;
    id: string;
    name: string;
    streetName?: string;
    isDeadEnd?: boolean;
    corridorType: 'EXPRESS_BYPASS' | 'MARKET_ALLEY' | 'COMMERCIAL_LINK';
    speedMultiplier: number;
    bonusNaira: number;
    bypassesCheckpoint: boolean;
    remainingMeters: number;
    side: 'LEFT' | 'RIGHT';
  } | null {
    if (!this.busRoot) return null;
    const x = this.busRoot.position.x;
    const z = this.busRoot.position.z;
    if (Math.abs(x) <= 14.2) return null;

    if (x < -14.2 && z >= 1565 && z <= 1705) {
      return {
        active: true,
        id: 'airport-spur',
        name: 'MMIA Airport Express Spur',
        streetName: 'Murtala Muhammed Intl Airport Rd (Ikeja)',
        isDeadEnd: false,
        corridorType: 'EXPRESS_BYPASS',
        speedMultiplier: 1.25,
        bonusNaira: 600,
        bypassesCheckpoint: false,
        remainingMeters: Math.max(0, Math.round(Math.abs(-108 - x))),
        side: 'RIGHT',
      };
    }

    const smallStatus = getSmallStreetStatus(x, z);
    if (smallStatus) {
      return {
        active: true,
        id: smallStatus.district.id,
        name: smallStatus.district.name,
        streetName: smallStatus.streetName,
        isDeadEnd: smallStatus.isDeadEnd,
        corridorType: smallStatus.district.corridorType,
        speedMultiplier: smallStatus.district.speedMultiplier,
        bonusNaira: smallStatus.district.bonusNaira,
        bypassesCheckpoint: smallStatus.district.bypassesCheckpoint,
        remainingMeters: smallStatus.distToExitM,
        side: smallStatus.district.side,
      };
    }

    // Keep special roadside compounds cleanly labeled (or null) instead of Market Side Street
    const isSpecialCompound =
      (x < -14.2 &&
        ((z >= -55 && z <= 150) || // Ikeja Motor Park & Oshodi BRT 0
          (z >= 165 && z <= 255) || // NNPC Gas 0
          (z >= 350 && z <= 415) || // House 0
          (z >= 575 && z <= 625) || // Closed bridge ramp
          (z >= 820 && z <= 890) || // Housing agency
          (z >= 1125 && z <= 1195) || // Mechanic 1
          (z >= 1775 && z <= 1890) || // BRT 1
          (z >= 2260 && z <= 2390) || // Mechanic 2 & House 1
          (z >= 3570 && z <= 3630))) || // House 3
      (x > 14.2 &&
        ((z >= -45 && z <= 130) || // Kirikiri Jail & Mechanic 0
          (z >= 330 && z <= 665) || // Boutique, Lounge, Gas 1, Police/LASTMA
          (z >= 915 && z <= 985) || // Zenith Bank
          (z >= 1315 && z <= 1375) || // House 2
          (z >= 1425 && z <= 1495) || // Custom car shop
          (z >= 1705 && z <= 1795) || // Gas 2
          z >= 1975)); // Third Mainland Bridge & Island

    if (isSpecialCompound) {
      return null;
    }

    const matched = ThreeDrivingEngine.SHORTCUT_CORRIDORS.find(
      (sc) =>
        z >= sc.startZ - 15 &&
        z <= sc.endZ + 15 &&
        ((sc.side === 'RIGHT' && x < -14.2) || (sc.side === 'LEFT' && x > 14.2))
    );
    if (!matched) {
      return {
        active: true,
        id: 'sc-side',
        name: x < 0 ? 'Right Market Side Street' : 'Left Commercial Side Street',
        corridorType: 'COMMERCIAL_LINK',
        speedMultiplier: 1.32,
        bonusNaira: 300,
        bypassesCheckpoint: true,
        remainingMeters: 80,
        side: x < 0 ? 'RIGHT' : 'LEFT',
      };
    }
    return {
      active: true,
      id: matched.id,
      name: matched.name,
      corridorType: matched.corridorType,
      speedMultiplier: matched.speedMultiplier,
      bonusNaira: matched.bonusNaira,
      bypassesCheckpoint: matched.bypassesCheckpoint,
      remainingMeters: Math.max(0, Math.round(matched.endZ - z)),
      side: matched.side,
    };
  }

  /**
   * Returns true when the player is actively driving along one of the off-highway branching shortcut streets
   */
  public isOnShortcutBranch(): boolean {
    if (!this.busRoot) return false;
    const x = this.busRoot.position.x;
    return Math.abs(x) > 14.2;
  }

  /**
   * Returns true if the player is near the closed Gbagada Service Spur barricade (600m)
   */
  public isNearLockedThirdMainlandRamp(): boolean {
    if (!this.busRoot) return false;
    const z = this.busRoot.position.z;
    return z >= 555 && z <= 645 && this.busRoot.position.x < -8;
  }

  /**
   * Returns rich Third Mainland Bridge corridor zone telemetry for HUD guidance & Keke LASTMA enforcement.
   */
  public getThirdMainlandBridgeZone(): {
    onBridge: boolean;
    zone: 'NONE' | 'OWORONSHOKI_RAMP' | 'BRIDGE_SPAN' | 'ADENIJI_EXIT' | 'CMS_MARINA' | 'OBALENDE' | 'FALOMO_BRIDGE' | 'VICTORIA_ISLAND' | 'RETURN_LOOP';
    isSouthbound: boolean;
    distToExitM: number;
  } {
    if (!this.busRoot) {
      return { onBridge: false, zone: 'NONE', isSouthbound: true, distToExitM: 0 };
    }
    const x = this.busRoot.position.x;
    const z = this.busRoot.position.z;
    const isSouthbound = Math.cos(this.busHeadingYaw) >= 0;

    if (x >= 20 && z >= 1998 && z <= 2185 && x < 74.2) {
      return {
        onBridge: true,
        zone: 'OWORONSHOKI_RAMP',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(isSouthbound ? 2160 - z : z - 2020)),
      };
    }
    if (x >= 72.5 && z >= 2140 && z <= 5500) {
      return {
        onBridge: true,
        zone: 'BRIDGE_SPAN',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(isSouthbound ? 5500 - z : z - 2160)),
      };
    }
    if (x >= 112.0 && z >= 5585 && z <= 5675) {
      return {
        onBridge: true,
        zone: 'ADENIJI_EXIT',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(5765 - z)),
      };
    }
    if (x >= 118.0 && z > 5675 && z <= 6382) {
      return {
        onBridge: true,
        zone: 'CMS_MARINA',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(5765 - z)),
      };
    }
    if (x >= 72.5 && z > 5500 && z <= 5715) {
      return {
        onBridge: true,
        zone: 'OBALENDE',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(5660 - z)),
      };
    }
    if (x >= 72.5 && z > 5715 && z <= 5805) {
      return {
        onBridge: true,
        zone: 'FALOMO_BRIDGE',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(5860 - z)),
      };
    }
    if (x >= 72.5 && z > 5805 && z <= 9480) {
      return {
        onBridge: true,
        zone: z >= 9335 ? 'RETURN_LOOP' : 'VICTORIA_ISLAND',
        isSouthbound,
        distToExitM: Math.max(0, Math.round(9360 - z)),
      };
    }
    return { onBridge: false, zone: 'NONE', isSouthbound, distToExitM: 0 };
  }

  public consumeCollisionMessage(): string | null {
    const msg = this.pendingCollisionMessage;
    this.pendingCollisionMessage = null;
    return msg;
  }

  public consumeRivalBoardingEvents() {
    if (this.rivalBoardingEvents.length === 0) return [];
    const events = [...this.rivalBoardingEvents];
    this.rivalBoardingEvents = [];
    return events;
  }

  public getWalkLookYawToBus(): number {
    if (!this.busRoot) return 0;
    const targetYaw = Math.atan2(
      this.driverWalkPos.x - this.busRoot.position.x,
      this.driverWalkPos.z - this.busRoot.position.z
    );
    return targetYaw - this.walkBaseYaw;
  }

  private normalizeVehicleModel(model: THREE.Group, _path: string) {
    // 1. Clean out ground shadow pedestals / turntables
    model.traverse((child: any) => {
      if (child.isMesh && child.name) {
        const n = child.name.toLowerCase();
        if (
          n.includes('shadow') ||
          n.includes('pedestal') ||
          n.includes('turntable') ||
          n.includes('ground_plane')
        ) {
          child.visible = false;
        }
      }
    });

    // 2. Danfo Bus: Authored facing front (+Z)
    model.rotation.set(0, 0, 0);
    model.scale.set(1, 1, 1);
    model.position.set(0, 0, 0);
    model.updateMatrixWorld(true);

    const b = new THREE.Box3().setFromObject(model);
    const sz = new THREE.Vector3();
    b.getSize(sz);
    const scale = 5.0 / Math.max(0.1, sz.z);
    model.scale.set(scale, scale, scale);
    model.updateMatrixWorld(true);

    // Ground alignment: place bottom of tyres at exactly Y = 0
    const finalBox = new THREE.Box3().setFromObject(model);
    model.position.y = -finalBox.min.y;
  }

  private ensureSharedRoadLightingResources() {
    if (!this.roadLampPoolTex) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, 'rgba(255, 244, 206, 0.88)');
        g.addColorStop(0.42, 'rgba(253, 218, 128, 0.46)');
        g.addColorStop(0.78, 'rgba(245, 182, 60, 0.14)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
      }
      this.roadLampPoolTex = new THREE.CanvasTexture(c);
      this.roadLampPoolTex.colorSpace = THREE.SRGBColorSpace;
    }
    if (!this.roadLampPoolMat) {
      this.roadLampPoolMat = new THREE.MeshBasicMaterial({
        map: this.roadLampPoolTex,
        transparent: true,
        opacity: 0.50,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
    }
    if (!this.roadLampPoolGeoWide) {
      this.roadLampPoolGeoWide = new THREE.PlaneGeometry(18.0, 20.0);
      this.roadLampPoolGeoWide.rotateX(-Math.PI / 2);
    }
    if (!this.roadLampPoolGeoNarrow) {
      this.roadLampPoolGeoNarrow = new THREE.PlaneGeometry(12.5, 14.5);
      this.roadLampPoolGeoNarrow.rotateX(-Math.PI / 2);
    }
    if (!this.roadLampHaloGeo) {
      this.roadLampHaloGeo = new THREE.PlaneGeometry(3.4, 3.4);
      this.roadLampHaloGeo.rotateX(Math.PI / 2);
    }
    if (!this.sharedStreetPoleGeo) {
      this.sharedStreetPoleGeo = new THREE.CylinderGeometry(0.085, 0.13, 10.2, 8);
    }
    if (!this.sharedStreetArmGeo) {
      this.sharedStreetArmGeo = new THREE.BoxGeometry(2.15, 0.09, 0.12);
    }
    if (!this.sharedStreetHeadGeo) {
      this.sharedStreetHeadGeo = new THREE.BoxGeometry(0.68, 0.15, 0.36);
    }
    if (!this.sharedStreetPoleMat) {
      this.sharedStreetPoleMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.42,
        metalness: 0.78,
      });
    }
    if (this.nightRoadLampBulbMats.length === 0) {
      this.nightRoadLampBulbMats.push(
        new THREE.MeshStandardMaterial({
          color: 0xfef9c3,
          emissive: 0xfde68a,
          emissiveIntensity: this.isNightMode ? 5.2 : 0.25,
          roughness: 0.2,
        })
      );
    }
  }

  private addStreetLampFixture(
    parent: THREE.Object3D,
    localX: number,
    baseY: number,
    localZ: number,
    armDirX: number,
    poolX: number,
    poolZ: number,
    widePool: boolean = false,
    registerWorldPos?: { x: number; y: number; z: number }
  ) {
    this.ensureSharedRoadLightingResources();
    const bulbMat = this.nightRoadLampBulbMats[0];
    const pole = new THREE.Mesh(this.sharedStreetPoleGeo!, this.sharedStreetPoleMat!);
    pole.position.set(localX, baseY + 5.1, localZ);
    const arm = new THREE.Mesh(this.sharedStreetArmGeo!, this.sharedStreetPoleMat!);
    arm.position.set(localX + armDirX * 0.95, baseY + 10.12, localZ);
    const head = new THREE.Mesh(this.sharedStreetHeadGeo!, bulbMat);
    head.position.set(localX + armDirX * 1.75, baseY + 10.02, localZ);
    parent.add(pole, arm, head);

    const pool = new THREE.Mesh(
      widePool ? this.roadLampPoolGeoWide! : this.roadLampPoolGeoNarrow!,
      this.roadLampPoolMat!
    );
    pool.position.set(poolX, baseY + 0.048, poolZ);
    pool.visible = this.isNightMode;
    parent.add(pool);
    this.nightRoadPoolMeshes.push(pool);

    const halo = new THREE.Mesh(this.roadLampHaloGeo!, this.roadLampPoolMat!);
    halo.position.set(localX + armDirX * 1.75, baseY + 9.9, localZ);
    halo.visible = this.isNightMode;
    parent.add(halo);
    this.nightRoadPoolMeshes.push(halo);

    if (registerWorldPos) {
      this.staticStreetLampPositions.push(registerWorldPos);
    }
  }

  private setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0xf0f9ff, 1.05);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 2.25);
    this.sunLight.position.set(42, 68, 28);
    this.sunLight.castShadow = false;
    this.scene.add(this.sunLight);

    this.skyLight = new THREE.HemisphereLight(0x38bdf8, 0x78716c, 1.05);
    this.scene.add(this.skyLight);

    // Lightweight Sky Dome (Vivid blue sky gradient + wispy clouds + sun disc in daytime; deep night sky after dusk)
    const skyRadius = this.isAndroid ? 250 : 420;
    const skyGeo = new THREE.SphereGeometry(skyRadius, 24, 16);
    this.skyDomeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(0x0284c7) },
        uMidColor: { value: new THREE.Color(0x0ea5e9) },
        uHorizonColor: { value: new THREE.Color(0x7dd3fc) },
        uSunDir: { value: new THREE.Vector3(42, 68, 28).normalize() },
        uSunColor: { value: new THREE.Color(0xfffbeb) },
        uSunStrength: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vLocalDir;
        void main() {
          vLocalDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunStrength;
        varying vec3 vLocalDir;
        void main() {
          vec3 dir = normalize(vLocalDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
          col = mix(col, uZenithColor, smoothstep(0.18, 0.85, h));
          // Subtle tropical cloud wisps during daytime
          float cloudWave = sin(dir.x * 7.5 + dir.z * 5.2) * cos(dir.z * 8.1 - dir.x * 4.3);
          float clouds = smoothstep(0.32, 0.85, cloudWave) * smoothstep(0.08, 0.35, h) * (1.0 - smoothstep(0.55, 0.95, h));
          col = mix(col, vec3(0.95, 0.98, 1.0), clouds * 0.26 * uSunStrength);
          float sunAmt = max(dot(dir, uSunDir), 0.0);
          float halo = pow(sunAmt, 14.0) * 0.24 * uSunStrength;
          float disc = smoothstep(0.9965, 0.9992, sunAmt) * 0.95 * uSunStrength;
          col += uSunColor * (halo + disc);
          // Subtle starry sky after dusk (fades out completely in daytime)
          float nightFactor = clamp(1.0 - (uSunStrength - 0.35) * 1.8, 0.0, 1.0);
          vec3 starCell = floor(dir * 190.0);
          float starHash = fract(sin(dot(starCell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float starMask = step(0.9945, starHash) * smoothstep(0.14, 0.45, h) * nightFactor;
          col += vec3(0.85, 0.92, 1.0) * starMask * 0.65;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    });
    this.skyDomeMesh = new THREE.Mesh(skyGeo, this.skyDomeMat);
    this.skyDomeMesh.frustumCulled = false;
    this.skyDomeMesh.renderOrder = -10;
    this.scene.add(this.skyDomeMesh);

    // 3D Sun & Moon Celestial Bodies (positioned clearly inside skyDome ahead of Lagos horizon)
    const makeGlowTexture = (innerRgba: string, midRgba: string) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, innerRgba);
        g.addColorStop(0.35, midRgba);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const makeMoonSurfaceTexture = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(0, 0, 128, 128);
        const craters: Array<[number, number, number, string]> = [
          [42, 46, 16, 'rgba(148,163,184,0.45)'],
          [84, 38, 12, 'rgba(148,163,184,0.38)'],
          [66, 76, 20, 'rgba(100,116,139,0.34)'],
          [32, 86, 10, 'rgba(148,163,184,0.4)'],
          [94, 82, 13, 'rgba(148,163,184,0.42)'],
        ];
        craters.forEach(([cx, cy, cr, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    this.sunGroup = new THREE.Group();
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(skyRadius * 0.044, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff8c5, fog: false, toneMapped: false })
    );
    sunDisc.frustumCulled = false;
    sunDisc.renderOrder = -8;
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(255,248,195,0.88)', 'rgba(253,224,71,0.34)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      })
    );
    sunHalo.scale.set(skyRadius * 0.24, skyRadius * 0.24, 1);
    sunHalo.frustumCulled = false;
    sunHalo.renderOrder = -9;
    this.sunGroup.add(sunDisc, sunHalo);
    this.sunGroup.frustumCulled = false;
    this.scene.add(this.sunGroup);

    this.moonGroup = new THREE.Group();
    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(skyRadius * 0.036, 20, 16),
      new THREE.MeshBasicMaterial({
        map: makeMoonSurfaceTexture(),
        color: 0xf8fafc,
        fog: false,
        toneMapped: false,
      })
    );
    moonDisc.frustumCulled = false;
    moonDisc.renderOrder = -8;
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(226,232,240,0.65)', 'rgba(148,163,184,0.22)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      })
    );
    moonHalo.scale.set(skyRadius * 0.16, skyRadius * 0.16, 1);
    moonHalo.frustumCulled = false;
    moonHalo.renderOrder = -9;
    this.moonGroup.add(moonDisc, moonHalo);
    this.moonGroup.visible = false;
    this.moonGroup.frustumCulled = false;
    this.scene.add(this.moonGroup);

    // Pooled dynamic PointLights for real-time night road streetlamps & oncoming/nearby NPC headlights
    this.streetLampPointLights = [];
    const lampPoolCount = this.isAndroid || this.isSoftwareGl ? 3 : 8;
    for (let i = 0; i < lampPoolCount; i++) {
      const sl = new THREE.PointLight(0xffdca8, 0, 58, 1.08);
      sl.position.set(0, 9.4, 0);
      this.scene.add(sl);
      this.streetLampPointLights.push(sl);
    }
    this.npcHeadPointLights = [];
    const npcLightCount = this.isAndroid || this.isSoftwareGl ? 1 : 4;
    for (let i = 0; i < npcLightCount; i++) {
      const nl = new THREE.PointLight(0xfff6d1, 0, 34, 1.1);
      nl.position.set(0, 1.1, 0);
      this.scene.add(nl);
      this.npcHeadPointLights.push(nl);
    }

    const viewportWidth = this.container?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 800);
    if (!this.isSoftwareGl && !this.isAndroid && viewportWidth >= 640) {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        pmrem.compileEquirectangularShader();
        const envRoom = new RoomEnvironment();
        const envRT = pmrem.fromScene(envRoom, 0.04);
        this.envMapTarget = envRT;
        this.scene.environment = envRT.texture;
        this.scene.environmentIntensity = 0.85;
        envRoom.dispose();
        pmrem.dispose();
      } catch {
        // Fallback safely if environment map generation fails on low-end GPUs
      }
    }
  }

  public rollNightPolicePresence() {
    this.nightPoliceActive = Math.random() < 0.5;
    let activatedAny = false;
    for (let i = 0; i < this.policeCheckpoints.length; i++) {
      const cp = this.policeCheckpoints[i];
      const active = this.nightPoliceActive && Math.random() < 0.7;
      cp.activeThisNight = active;
      if (active) activatedAny = true;
    }
    if (this.nightPoliceActive && !activatedAny && this.policeCheckpoints.length > 0) {
      const pickIdx = Math.floor(Math.random() * this.policeCheckpoints.length);
      this.policeCheckpoints[pickIdx].activeThisNight = true;
    }
    this.applyPoliceVisibility();
  }

  private applyPoliceVisibility() {
    const allowPolice = this.isNightMode && this.nightPoliceActive;
    for (let i = 0; i < this.policeCheckpoints.length; i++) {
      const cp = this.policeCheckpoints[i];
      cp.group.visible = allowPolice && Boolean(cp.activeThisNight);
    }
    for (let i = 0; i < this.policeGuardMeshes.length; i++) {
      this.policeGuardMeshes[i].visible = allowPolice;
    }
    for (let i = 0; i < this.trafficMeshes.length; i++) {
      const t = this.trafficMeshes[i];
      if (t.userData?.isPoliceTraffic) {
        t.visible = allowPolice;
      }
    }
  }

  public isNightPoliceActive(): boolean {
    return this.isNightMode && this.nightPoliceActive;
  }

  public setNightMode(isNight: boolean) {
    if (this.isNightMode === isNight) return;
    const enteringNight = isNight && !this.isNightMode;
    this.isNightMode = isNight;
    if (this.roadManager) {
      this.roadManager.setNightMode(isNight);
    }

    if (enteringNight) {
      this.rollNightPolicePresence();
    }

    if (isNight) {
      this.applyAtmosphereColors(true, this.currentRainIntensity);
      this.headLights.forEach((spot) => {
        spot.intensity = 115;
      });
      if (this.headLightRoadFill) {
        this.headLightRoadFill.intensity = 1.65;
      }
      this.headLightBeams.forEach((beam) => {
        const mat = beam.material as THREE.MeshBasicMaterial;
        mat.opacity = typeof beam.userData.nightOpacity === 'number' ? beam.userData.nightOpacity : 0.34;
        beam.visible = true;
      });
      if (this.headLightPoolMesh) {
        const pMat = this.headLightPoolMesh.material as THREE.MeshBasicMaterial;
        pMat.opacity = 0.44;
        this.headLightPoolMesh.visible = true;
      }
      this.trafficNightGroups.forEach((g) => {
        g.visible = true;
      });
      this.applyPoliceVisibility();
      if (this.bridgeMedianLightBulbMat) {
        this.bridgeMedianLightBulbMat.emissiveIntensity = 4.8;
      }
      if (this.makokoLanternMat) {
        this.makokoLanternMat.emissiveIntensity = 3.2;
      }
      for (let i = 0; i < this.nightRoadLampBulbMats.length; i++) {
        this.nightRoadLampBulbMats[i].emissiveIntensity = 5.2;
      }
      for (let i = 0; i < this.nightRoadPoolMeshes.length; i++) {
        this.nightRoadPoolMeshes[i].visible = true;
      }
      for (let i = 0; i < this.oshodiBrtAmberGlassMats.length; i++) {
        this.oshodiBrtAmberGlassMats[i].emissiveIntensity = 2.6;
      }
      for (let i = 0; i < this.oshodiBrtNeonPurpleMats.length; i++) {
        this.oshodiBrtNeonPurpleMats[i].emissiveIntensity = 4.8;
      }
      for (let i = 0; i < this.oshodiBrtNightGlowMats.length; i++) {
        this.oshodiBrtNightGlowMats[i].emissiveIntensity = 2.5;
      }
    } else {
      this.applyAtmosphereColors(false, this.currentRainIntensity);
      this.headLights.forEach((spot) => {
        spot.intensity = 0;
      });
      if (this.headLightRoadFill) {
        this.headLightRoadFill.intensity = 0;
      }
      this.headLightBeams.forEach((beam) => {
        const mat = beam.material as THREE.MeshBasicMaterial;
        mat.opacity = 0;
        beam.visible = false;
      });
      if (this.headLightPoolMesh) {
        const pMat = this.headLightPoolMesh.material as THREE.MeshBasicMaterial;
        pMat.opacity = 0;
        this.headLightPoolMesh.visible = false;
      }
      this.trafficNightGroups.forEach((g) => {
        g.visible = false;
      });
      this.applyPoliceVisibility();
      if (this.bridgeMedianLightBulbMat) {
        this.bridgeMedianLightBulbMat.emissiveIntensity = 0.25;
      }
      if (this.makokoLanternMat) {
        this.makokoLanternMat.emissiveIntensity = 0.12;
      }
      for (let i = 0; i < this.nightRoadLampBulbMats.length; i++) {
        this.nightRoadLampBulbMats[i].emissiveIntensity = 0.25;
      }
      for (let i = 0; i < this.nightRoadPoolMeshes.length; i++) {
        this.nightRoadPoolMeshes[i].visible = false;
      }
      for (let i = 0; i < this.oshodiBrtAmberGlassMats.length; i++) {
        this.oshodiBrtAmberGlassMats[i].emissiveIntensity = 0.22;
      }
      for (let i = 0; i < this.oshodiBrtNeonPurpleMats.length; i++) {
        this.oshodiBrtNeonPurpleMats[i].emissiveIntensity = 0.35;
      }
      for (let i = 0; i < this.oshodiBrtNightGlowMats.length; i++) {
        this.oshodiBrtNightGlowMats[i].emissiveIntensity = 0.25;
      }
      for (let i = 0; i < this.streetLampPointLights.length; i++) {
        this.streetLampPointLights[i].intensity = 0;
      }
      for (let i = 0; i < this.npcHeadPointLights.length; i++) {
        this.npcHeadPointLights[i].intensity = 0;
      }
    }
  }

  private updateSkyCelestials(worldMinutes?: number) {
    const mins = typeof worldMinutes === 'number' && Number.isFinite(worldMinutes)
      ? ((worldMinutes % 1440) + 1440) % 1440
      : this.isNightMode
      ? 1350
      : 690;

    // Sun arcs across visible forward Lagos sky during daytime (06:00 -> 18:30)
    const dayProgress = Math.max(0, Math.min(1, (mins - 360) / 750));
    const sunAz = (0.5 - dayProgress) * 1.45; // East -> Overhead -> West
    const sunElev = 0.28 + Math.sin(dayProgress * Math.PI) * 0.56;
    const sunHoriz = Math.cos(sunElev);
    this.celestialSunDir
      .set(Math.sin(sunAz) * sunHoriz, Math.sin(sunElev), Math.cos(sunAz) * sunHoriz * 0.85 + 0.25)
      .normalize();

    // Moon arcs gracefully across visible forward sky during night (18:30 -> 06:00)
    const nightMins = mins >= 1080 ? mins - 1080 : mins + 360; // 0..720
    const nightProgress = Math.max(0, Math.min(1, nightMins / 720));
    const moonAz = (nightProgress - 0.5) * 1.25;
    const moonElev = 0.30 + Math.sin(nightProgress * Math.PI) * 0.38;
    const moonHoriz = Math.cos(moonElev);
    this.celestialMoonDir
      .set(Math.sin(moonAz) * moonHoriz, Math.sin(moonElev), Math.cos(moonAz) * moonHoriz * 0.88 + 0.28)
      .normalize();

    const activeDir = this.isNightMode ? this.celestialMoonDir : this.celestialSunDir;
    if (this.skyDomeMat) {
      this.skyDomeMat.uniforms.uSunDir.value.copy(activeDir);
    }
    if (this.sunLight) {
      this.sunLight.position.set(activeDir.x * 80, Math.max(24, activeDir.y * 80), activeDir.z * 80);
    }
    const skyRadius = this.isAndroid ? 250 : 420;
    const orbitDist = skyRadius * 0.88;
    const baseCam = this.skyDomeMesh ? this.skyDomeMesh.position : this.camera.position;

    if (this.sunGroup) {
      this.sunGroup.visible = !this.isNightMode && this.currentRainIntensity < 0.72;
      this.sunGroup.position.set(
        baseCam.x + this.celestialSunDir.x * orbitDist,
        baseCam.y + this.celestialSunDir.y * orbitDist,
        baseCam.z + this.celestialSunDir.z * orbitDist
      );
    }
    if (this.moonGroup) {
      this.moonGroup.visible = this.isNightMode && this.currentRainIntensity < 0.8;
      this.moonGroup.position.set(
        baseCam.x + this.celestialMoonDir.x * orbitDist,
        baseCam.y + this.celestialMoonDir.y * orbitDist,
        baseCam.z + this.celestialMoonDir.z * orbitDist
      );
    }
  }

  private applyAtmosphereColors(isNight: boolean, rainIntensity: number) {
    const r = Math.max(0, Math.min(1, rainIntensity));
    if (isNight) {
      const bg = new THREE.Color(0x02050e).lerp(new THREE.Color(0x010308), r * 0.7);
      const fogCol = new THREE.Color(0x040814).lerp(new THREE.Color(0x02040a), r * 0.75);
      this.scene.background = bg;
      this.scene.fog = new THREE.FogExp2(fogCol.getHex(), (this.isAndroid ? 0.0052 : 0.0042) + r * 0.0024);
      if (this.renderer) {
        this.renderer.toneMappingExposure = 0.84 - r * 0.08;
      }
      if (this.scene.environment) {
        this.scene.environmentIntensity = 0.05 - r * 0.02;
      }
      if (this.skyDomeMat) {
        this.skyDomeMat.uniforms.uZenithColor.value.setHex(0x010308).lerp(new THREE.Color(0x010205), r);
        this.skyDomeMat.uniforms.uMidColor.value.setHex(0x030816).lerp(new THREE.Color(0x02050c), r);
        this.skyDomeMat.uniforms.uHorizonColor.value.setHex(0x081024).lerp(new THREE.Color(0x050915), r);
        this.skyDomeMat.uniforms.uSunColor.value.setHex(0xe2e8f0);
        this.skyDomeMat.uniforms.uSunStrength.value = 0.16 * (1 - r * 0.75);
      }
      if (this.ambientLight) {
        this.ambientLight.color.setHex(0x1e293b);
        this.ambientLight.intensity = 0.09 - r * 0.02;
      }
      if (this.sunLight) {
        this.sunLight.color.setHex(0x64748b);
        this.sunLight.intensity = 0.14 - r * 0.04;
      }
      if (this.skyLight) {
        this.skyLight.color.setHex(0x0f172a);
        this.skyLight.groundColor.setHex(0x020409);
        this.skyLight.intensity = 0.10 - r * 0.02;
      }
    } else {
      const bg = new THREE.Color(0x0ea5e9).lerp(new THREE.Color(0x475569), r * 0.85);
      const fogCol = new THREE.Color(0x7dd3fc).lerp(new THREE.Color(0x64748b), r * 0.88);
      this.scene.background = bg;
      this.scene.fog = new THREE.FogExp2(fogCol.getHex(), (this.isAndroid ? 0.0024 : 0.0018) + r * 0.0034);
      if (this.renderer) {
        this.renderer.toneMappingExposure = 1.18 - r * 0.16;
      }
      if (this.scene.environment) {
        this.scene.environmentIntensity = 0.9 - r * 0.35;
      }
      if (this.skyDomeMat) {
        this.skyDomeMat.uniforms.uZenithColor.value.setHex(0x0284c7).lerp(new THREE.Color(0x1e293b), r * 0.85);
        this.skyDomeMat.uniforms.uMidColor.value.setHex(0x0ea5e9).lerp(new THREE.Color(0x334155), r * 0.88);
        this.skyDomeMat.uniforms.uHorizonColor.value.setHex(0x7dd3fc).lerp(new THREE.Color(0x64748b), r * 0.88);
        this.skyDomeMat.uniforms.uSunColor.value.setHex(0xfffbeb).lerp(new THREE.Color(0xcbd5e1), r);
        this.skyDomeMat.uniforms.uSunStrength.value = 1.0 * (1 - r * 0.82);
      }
      if (this.ambientLight) {
        this.ambientLight.color.setHex(0xf0f9ff).lerp(new THREE.Color(0x94a3b8), r * 0.75);
        this.ambientLight.intensity = 1.05 - r * 0.28;
      }
      if (this.sunLight) {
        this.sunLight.color.setHex(0xfffbeb).lerp(new THREE.Color(0xcbd5e1), r);
        this.sunLight.intensity = 2.25 - r * 1.25;
      }
      if (this.skyLight) {
        this.skyLight.color.setHex(0x38bdf8).lerp(new THREE.Color(0x64748b), r * 0.8);
        this.skyLight.groundColor.setHex(0x78716c).lerp(new THREE.Color(0x334155), r * 0.65);
        this.skyLight.intensity = 1.05 - r * 0.25;
      }
    }
  }

  private setupPoliceCheckpoints() {
    const spots = [
      { id: 'cp-1', locationName: 'Mangoro Patrol Barrier', z: 420 },
      { id: 'cp-2', locationName: 'Alausa Expressway Checkpoint', z: 780 },
      { id: 'cp-3', locationName: 'Oshodi Expressway Checkpoint', z: 1920 },
      { id: 'cp-4', locationName: 'Surulere–Costain Barrier', z: 2420 },
    ];

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

    spots.forEach((cp) => {
      const group = new THREE.Group();
      group.position.set(0, 0, cp.z);

      // Cones tapering across right lane shoulder
      [-6.8, -5.0, -3.2].forEach((cx, idx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 10), coneMat);
        cone.position.set(cx, 0.36, -3 + idx * 1.4);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.16, 10), whiteMat);
        stripe.position.set(cx, 0.42, -3 + idx * 1.4);
        group.add(cone, stripe);
      });

      // Parked NPF Patrol Car on shoulder with 4 visible wheels, rims & flashing lightbar
      const patrolCar = this.createProceduralPoliceCar();
      patrolCar.position.set(-7.8, 0.02, 2.5);
      patrolCar.rotation.y = Math.PI * 0.06;
      group.add(patrolCar);

      const lightBarL = (patrolCar.userData.lightBarL as THREE.Mesh) || new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.12, 0.18),
        new THREE.MeshBasicMaterial({ color: 0x2563eb })
      );
      const lightBarR = (patrolCar.userData.lightBarR as THREE.Mesh) || new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.12, 0.18),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );

      // Uniformed Police Officer at cone line
      const officer = buildStylizedHuman({
        topColor: 0x0f172a,
        accentColor: 0xfacc15,
        pantsColor: 0x0f172a,
        hairStyle: 'BERET',
        hairColor: 0x0f172a,
        skinColor: 0x3e2723,
        hasShades: true,
        waving: true,
        scale: 1.0,
      });
      officer.position.set(-4.6, 0, 1.8);
      officer.rotation.y = Math.PI * 0.15;
      group.add(officer);

      group.visible = false;
      this.scene.add(group);
      this.policeCheckpoints.push({
        id: cp.id,
        locationName: cp.locationName,
        z: cp.z,
        lightBarL,
        lightBarR,
        group,
        activeThisNight: false,
      });
    });
    this.rollNightPolicePresence();
  }

  public getNearbyPoliceCheckpoint(busZ: number): { id: string; locationName: string; z: number } | null {
    if (!this.isNightMode || !this.nightPoliceActive) return null;
    for (const cp of this.policeCheckpoints) {
      if (!cp.group.visible || !cp.activeThisNight) continue;
      if (Math.abs(cp.z - busZ) <= 13) {
        return { id: cp.id, locationName: cp.locationName, z: cp.z };
      }
    }
    return null;
  }

  private setupNurtwEnforcers() {
    this.nurtwEnforcers = [];
    const specs: Array<{
      x: number;
      y: number;
      z: number;
      rotY: number;
      isParkSupervisor: boolean;
      stopZ: number;
    }> = [
      // Major Motor Parks: Ikeja Bay 02, Oshodi Terminal, Adeniji Adele & Obalende Island Plaza
      { x: -17.1, y: 0.22, z: 3.8, rotY: -Math.PI / 2, isParkSupervisor: true, stopZ: 0 },
      { x: -15.4, y: 0.22, z: 1902.0, rotY: -Math.PI / 2, isParkSupervisor: true, stopZ: 1900 },
      { x: 144.5, y: 0.25, z: 5625.0, rotY: -Math.PI / 2, isParkSupervisor: true, stopZ: 5625 },
      { x: 113.5, y: 0.05, z: 5662.0, rotY: -Math.PI / 2, isParkSupervisor: true, stopZ: 5660 },
      // Roadside Enforcer Zones (distinct white shirt + emerald green collar/pants + union ticket booklet)
      { x: -15.2, y: 0.22, z: 702.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 700 },
      { x: -15.2, y: 0.22, z: 1052.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 1050 },
      { x: -15.2, y: 0.22, z: 1602.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 1600 },
      { x: -15.2, y: 0.22, z: 2402.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 2400 },
      { x: -15.2, y: 0.22, z: 4002.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 4000 },
      { x: -15.2, y: 0.22, z: 4352.0, rotY: -Math.PI / 2, isParkSupervisor: false, stopZ: 4350 },
    ];

    specs.forEach((sp, idx) => {
      const enforcer = buildStylizedHuman({
        topColor: 0xf8fafc,      // Crisp white NURTW collared uniform shirt
        accentColor: 0x15803d,   // Emerald green collar, chest trim & pocket badge
        pantsColor: 0x15803d,    // Emerald green union trousers
        shoeColor: 0x111827,
        hairStyle: 'BERET',
        hairColor: 0x14532d,
        skinColor: idx % 2 === 0 ? 0x3e2723 : 0x4a2c18,
        hasTicketBooklet: true,
        waving: sp.isParkSupervisor,
        scale: 1.0,
        lightweight: true,
      });
      enforcer.position.set(sp.x, sp.y, sp.z);
      enforcer.rotation.y = sp.rotY;
      this.scene.add(enforcer);
      this.nurtwEnforcers.push({
        group: enforcer,
        baseX: sp.x,
        baseY: sp.y,
        baseZ: sp.z,
        baseRotY: sp.rotY,
        isParkSupervisor: sp.isParkSupervisor,
        stopZ: sp.stopZ,
        phase: idx * 0.9,
      });
    });
  }

  public setNurtwEncounterActive(active: boolean, targetZ: number = 0) {
    this.nurtwEncounterState = { active, targetZ };
  }

  private setupRoadAndCity() {
      this.loadTrafficModels();
    const asphaltTex = createAsphaltTexture();
    const curbTex = createCurbTexture();

    const roadLength = 120;
    const segmentCount = 8; // 8 segments = 960m continuous urban horizon with full 150m+ rear mirror buffer!

    // Hoisted shared geometries and materials across all 8 segments to prevent redundant GPU shader/buffer bloat
    const sharedRoadGeo = new THREE.PlaneGeometry(28, roadLength);
    const sharedRoadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.82, metalness: 0.08 });
    const sharedCenterLineGeo = new THREE.PlaneGeometry(0.18, roadLength);
    const sharedCenterLineMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const sharedDashGeo = new THREE.PlaneGeometry(0.16, 5);
    const sharedDashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const sharedChunkLen = 15;
    const sharedCurbGeo = new THREE.BoxGeometry(1.4, 0.3, sharedChunkLen);
    const sharedWalkGeo = new THREE.BoxGeometry(16.0, 0.22, sharedChunkLen);
    const sharedCurbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.7 });
    const sharedWalkMat = new THREE.MeshStandardMaterial({ color: 0x3a3732, roughness: 0.95 });
    const sharedBalconyMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.75 });
    const sharedTankMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 });
    const sharedWaterTankGeo = new THREE.CylinderGeometry(0.9, 0.9, 2.2, 10);
    const sharedTreeGeo = new THREE.ConeGeometry(1.8, 5.2, 8);
    const sharedTrunkGeo = new THREE.CylinderGeometry(0.32, 0.38, 2.0);
    const sharedLeafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
    const sharedTrunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const awningColors = [0xfacc15, 0xef4444, 0x10b981, 0x3b82f6, 0xf97316, 0x8b5cf6];
    const sharedAwningMats = awningColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })
    );
    const sharedLampPoleGeo = new THREE.CylinderGeometry(0.095, 0.145, 11.5, 8);
    const sharedLampArmGeo = new THREE.BoxGeometry(2.55, 0.1, 0.14);
    const sharedLampBulbGeo = new THREE.BoxGeometry(0.75, 0.16, 0.38);
    const sharedBumpGeo = new THREE.CylinderGeometry(0.5, 0.5, 25, 12, 1, false, 0, Math.PI);
    const sharedBumpMat = new THREE.MeshStandardMaterial({
      color: 0x332a20,
      roughness: 0.9,
      metalness: 0.1,
    });
    const sharedGantryMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65 });
    const sharedGantryCrossbarGeo = new THREE.CylinderGeometry(0.16, 0.16, 31.4, 10);
    const sharedGantryPillarGeo = new THREE.CylinderGeometry(0.24, 0.28, 13.8, 10);
    const sharedGantrySignGeo = new THREE.BoxGeometry(22, 3.0, 0.35);
    const sharedGantrySignTex = createSignboardTexture(
      'LAGOS MAINLAND CORRIDOR',
      'IKEJA • OSHODI • IKORODU RD • WESTERN AVE',
      '#047857'
    );
    const sharedGantrySignMat = new THREE.MeshStandardMaterial({ map: sharedGantrySignTex, roughness: 0.35 });
    const buildingBoxCache = new Map<string, THREE.BoxGeometry>();
    const getBoxGeo = (w: number, h: number, d: number) => {
      const k = `${w}x${h}x${d}`;
      let g = buildingBoxCache.get(k);
      if (!g) {
        g = new THREE.BoxGeometry(w, h, d);
        buildingBoxCache.set(k, g);
      }
      return g;
    };
    const facadeMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const getFacadeMat = (label: string, accent: string, roughness: number) => {
      const k = `${label}:${accent}:${roughness}`;
      let m = facadeMatCache.get(k);
      if (!m) {
        const tex = createBuildingFacadeTexture(label, accent);
        m = new THREE.MeshStandardMaterial({ map: tex, roughness });
        facadeMatCache.set(k, m);
      }
      return m;
    };

    this.ensureSharedRoadLightingResources();

    for (let i = 0; i < segmentCount; i++) {
      const group = new THREE.Group();
      group.position.z = (i - 1) * roadLength; // Starts at -120m so rear mirror buffer is populated immediately at z=0!

      // 1. Asphalt Roadway (wider — 28m 6-lane Lagos two-way expressway)
      const roadMesh = new THREE.Mesh(sharedRoadGeo, sharedRoadMat);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.receiveShadow = true;
      group.add(roadMesh);

      // Yellow double center line dividing outbound (-X) & oncoming (+X) expressway
      [-0.22, 0.22].forEach((cx) => {
        const cl = new THREE.Mesh(sharedCenterLineGeo, sharedCenterLineMat);
        cl.rotation.x = -Math.PI / 2;
        cl.position.set(cx, 0.01, 0);
        group.add(cl);
      });

      // White lane dashes (3 lanes each direction: ±3.5, ±7.0, ±10.5)
      [-10.5, -7.0, -3.5, 3.5, 7.0, 10.5].forEach((laneX) => {
        for (let s = -roadLength / 2; s < roadLength / 2; s += 10) {
          const dash = new THREE.Mesh(sharedDashGeo, sharedDashMat);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(laneX, 0.01, s);
          group.add(dash);
        }
      });

      // 2. Curbs, Sidewalks & Dense Urban Lagos Buildings on BOTH sides
      const rightSideProps = new THREE.Group();
      rightSideProps.visible = i > 0; // Only hidden at segment 0 so Oshodi Park yard opens onto the road
      group.add(rightSideProps);
      group.userData.rightSideProps = rightSideProps;

      const leftSideProps = new THREE.Group();
      group.add(leftSideProps);
      group.userData.leftSideProps = leftSideProps;
      group.userData.roadPropsToCull = [] as Array<{
        obj: THREE.Object3D;
        localZ: number;
        side: 'R' | 'L';
        kind: 'CURB' | 'SIDEWALK' | 'BUILDING';
      }>;

      for (let cz = -roadLength / 2 + sharedChunkLen / 2; cz < roadLength / 2; cz += sharedChunkLen) {
        [-14.7, 14.7].forEach((curbX, idx) => {
          const sideChar: 'R' | 'L' = idx === 0 ? 'R' : 'L';
          const curb = new THREE.Mesh(sharedCurbGeo, sharedCurbMat);
          curb.position.set(curbX, 0.15, cz);
          curb.receiveShadow = true;
          const walk = new THREE.Mesh(sharedWalkGeo, sharedWalkMat);
          walk.position.set(idx === 0 ? -22.2 : 22.2, 0.11, cz);
          if (idx === 0) {
            rightSideProps.add(curb, walk);
          } else {
            leftSideProps.add(curb, walk);
          }
          group.userData.roadPropsToCull.push(
            { obj: curb, localZ: cz, side: sideChar, kind: 'CURB' },
            { obj: walk, localZ: cz, side: sideChar, kind: 'SIDEWALK' }
          );
        });
      }

      // 3. DENSE MULTI-STORY LAGOS BUILDINGS, BALCONIES, SHOP AWNINGS & SECOND-ROW SKYLINE TOWERS
      const shopVariants: [string, string, number, number][] = [
        ['EKO PHARMACY & SUPERSTORE', '#0284c7', 16, 16],
        ['MAMA PUT AMALA & EWEDU HQ', '#dc2626', 12, 16],
        ['COMPUTER VILLAGE MEGA PLAZA', '#16a34a', 20, 17],
        ['SLOT SYSTEMS & TELECOMS', '#9333ea', 15, 16],
        ['FIRST BANK OF NIGERIA PLC', '#1e40af', 24, 17],
        ['ZENITH BANK CORPORATE HUB', '#991b1b', 18, 16],
        ['MTN NIGERIA EXPERIENCE CTR', '#b45309', 15, 16],
        ['SHOPRITE LAGOS CITY MALL', '#065f46', 21, 17],
        ['GTBANK GUARANTEE PLAZA', '#c2410c', 22, 16],
        ['BALOGUN LACE & TEXTILE HOUSE', '#4338ca', 17, 16],
        ['UBA MARINA COMMERCIAL TOWER', '#b91c1c', 26, 17],
        ['OANDO ENERGY & LUBRICANTS', '#0f766e', 14, 16],
      ];

      // Place Front-Row Street Buildings every 18m on BOTH sides (-X and +X)
      for (let s = -roadLength / 2 + 9; s < roadLength / 2; s += 18) {
        const seed = Math.abs(Math.round(i * 130 + s));
        const shopL = shopVariants[seed % shopVariants.length];
        const shopR = shopVariants[(seed + 5) % shopVariants.length];

        // --- RIGHT SIDE (-X) FRONT-ROW BUILDING (Placed at x = -23.5 so side lanes/shortcuts pass cleanly!) ---
        const hL = shopL[2];
        const bGroupL = new THREE.Group();
        const bMeshL = new THREE.Mesh(
          getBoxGeo(11, hL, shopL[3]),
          getFacadeMat(shopL[0], shopL[1], 0.82)
        );
        bMeshL.position.set(0, hL / 2, 0);
        bGroupL.add(bMeshL);

        // Ground-floor colorful shopfront awning facing street (+X)
        const awningL = new THREE.Mesh(
          getBoxGeo(1.8, 0.22, shopL[3] - 1.5),
          sharedAwningMats[seed % sharedAwningMats.length]
        );
        awningL.position.set(6.0, 3.4, 0);
        bGroupL.add(awningL);

        // Upper-floor cantilevered Lagos balconies
        const balcGeoL = getBoxGeo(1.4, 0.35, shopL[3] * 0.7);
        for (let by = 6.5; by < hL - 2; by += 4.2) {
          const balc = new THREE.Mesh(balcGeoL, sharedBalconyMat);
          balc.position.set(5.9, by, 0);
          bGroupL.add(balc);
        }

        // Rooftop Black GP Water Tank
        const waterTankL = new THREE.Mesh(sharedWaterTankGeo, sharedTankMat);
        waterTankL.position.set(0, hL + 1.1, -2);
        bGroupL.add(waterTankL);

        bGroupL.position.set(-33.5, 0, s);
        rightSideProps.add(bGroupL);
        group.userData.roadPropsToCull.push({ obj: bGroupL, localZ: s, side: 'R', kind: 'BUILDING' });

        // --- LEFT SIDE (+X) FRONT-ROW BUILDING ---
        const hR = shopR[2];
        const bGroupR = new THREE.Group();
        const bMeshR = new THREE.Mesh(
          getBoxGeo(11, hR, shopR[3]),
          getFacadeMat(shopR[0], shopR[1], 0.82)
        );
        bMeshR.position.set(0, hR / 2, 0);
        bGroupR.add(bMeshR);

        const awningR = new THREE.Mesh(
          getBoxGeo(1.8, 0.22, shopR[3] - 1.5),
          sharedAwningMats[(seed + 2) % sharedAwningMats.length]
        );
        awningR.position.set(-6.0, 3.4, 0);
        bGroupR.add(awningR);

        const balcGeoR = getBoxGeo(1.4, 0.35, shopR[3] * 0.7);
        for (let by = 6.5; by < hR - 2; by += 4.2) {
          const balc = new THREE.Mesh(balcGeoR, sharedBalconyMat);
          balc.position.set(-5.9, by, 0);
          bGroupR.add(balc);
        }

        const waterTankR = new THREE.Mesh(sharedWaterTankGeo, sharedTankMat);
        waterTankR.position.set(0, hR + 1.1, 2);
        bGroupR.add(waterTankR);

        bGroupR.position.set(33.5, 0, s);
        leftSideProps.add(bGroupR);
        group.userData.roadPropsToCull.push({ obj: bGroupR, localZ: s, side: 'L', kind: 'BUILDING' });

        // --- SECOND-ROW TALL SKYLINE HIGH-RISE TOWERS (x = -47 and x = +47) ---
        if (seed % 2 === 0) {
          const towerInfoL = shopVariants[(seed + 3) % shopVariants.length];
          const towerHL = 28 + (seed % 16);
          const towerL = new THREE.Mesh(
            getBoxGeo(14, towerHL, 20),
            getFacadeMat(towerInfoL[0], towerInfoL[1], 0.75)
          );
          towerL.position.set(-47, towerHL / 2, s);
          rightSideProps.add(towerL);
          group.userData.roadPropsToCull.push({ obj: towerL, localZ: s, side: 'R', kind: 'BUILDING' });

          const towerInfoR = shopVariants[(seed + 7) % shopVariants.length];
          const towerHR = 26 + ((seed + 5) % 18);
          const towerR = new THREE.Mesh(
            getBoxGeo(14, towerHR, 20),
            getFacadeMat(towerInfoR[0], towerInfoR[1], 0.75)
          );
          towerR.position.set(47, towerHR / 2, s);
          leftSideProps.add(towerR);
          group.userData.roadPropsToCull.push({ obj: towerR, localZ: s, side: 'L', kind: 'BUILDING' });
        }

        if (seed % 3 === 0) {
          [-16.2, 16.2].forEach((tx) => {
            const tree = new THREE.Group();
            const trunk = new THREE.Mesh(sharedTrunkGeo, sharedTrunkMat);
            trunk.position.y = 1;
            const leaves = new THREE.Mesh(sharedTreeGeo, sharedLeafMat);
            leaves.position.y = 3.8;
            tree.add(trunk, leaves);
            tree.position.set(tx, 0, s + 6);
            if (tx < 0) {
              rightSideProps.add(tree);
              group.userData.roadPropsToCull.push({ obj: tree, localZ: s + 6, side: 'R', kind: 'CURB' });
            } else {
              leftSideProps.add(tree);
              group.userData.roadPropsToCull.push({ obj: tree, localZ: s + 6, side: 'L', kind: 'CURB' });
            }
          });
        }
      }

      // Tall 11.5m cobra-head highway lamps spaced cleanly every 30m seamlessly across segment joins
      group.userData.expresswayLampSpecs = [] as Array<{ obj: THREE.Object3D; x: number; localZ: number }>;
      [-45, -15, 15, 45].forEach((lz) => {
        [-15.0, 15.0].forEach((lx) => {
          const armDir = lx < 0 ? 1 : -1;
          const lampGroup = new THREE.Group();
          const pole = new THREE.Mesh(sharedLampPoleGeo, this.sharedStreetPoleMat!);
          pole.position.set(lx, 5.75, lz);
          const arm = new THREE.Mesh(sharedLampArmGeo, this.sharedStreetPoleMat!);
          arm.position.set(lx + armDir * 1.15, 11.42, lz);
          const bulb = new THREE.Mesh(sharedLampBulbGeo, this.nightRoadLampBulbMats[0]);
          bulb.position.set(lx + armDir * 2.15, 11.32, lz);
          lampGroup.add(pole, arm, bulb);

          const tarmacPool = new THREE.Mesh(
            this.roadLampPoolGeoWide!,
            this.roadLampPoolMat!
          );
          tarmacPool.position.set(lx + armDir * 5.0, 0.045, lz);
          tarmacPool.visible = this.isNightMode;
          lampGroup.add(tarmacPool);
          this.nightRoadPoolMeshes.push(tarmacPool);

          const lampHalo = new THREE.Mesh(
            this.roadLampHaloGeo!,
            this.roadLampPoolMat!
          );
          lampHalo.position.set(lx + armDir * 2.15, 11.2, lz);
          lampHalo.visible = this.isNightMode;
          lampGroup.add(lampHalo);
          this.nightRoadPoolMeshes.push(lampHalo);

          if (lx < 0) {
            rightSideProps.add(lampGroup);
            group.userData.roadPropsToCull.push({ obj: lampGroup, localZ: lz, side: 'R', kind: 'CURB' });
          } else {
            leftSideProps.add(lampGroup);
            group.userData.roadPropsToCull.push({ obj: lampGroup, localZ: lz, side: 'L', kind: 'CURB' });
          }
          group.userData.expresswayLampSpecs.push({ obj: lampGroup, x: lx + armDir * 2.15, localZ: lz });
        });
      });

      // 3D Road Speed Bump / Asphalt Ridge across lanes
      if (i % 2 === 0 && i > 0) {
        const bumpMesh = new THREE.Mesh(sharedBumpGeo, sharedBumpMat);
        bumpMesh.rotation.z = Math.PI / 2;
        bumpMesh.position.set(0, 0.06, 25);
        bumpMesh.scale.set(0.12, 1.0, 1.6);
        group.add(bumpMesh);
      }

      // Overhead gantry signs on every other segment (poles on curb ±15.4m, sign raised to y=12.2m above traffic lights)
      if (i % 2 === 1) {
        const gantryGroup = new THREE.Group();
        const sign = new THREE.Mesh(sharedGantrySignGeo, sharedGantrySignMat);
        sign.position.set(0, 12.2, -24);
        gantryGroup.add(sign);

        const crossbar = new THREE.Mesh(sharedGantryCrossbarGeo, sharedGantryMat);
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0, 13.7, -24);
        gantryGroup.add(crossbar);

        [-15.4, 15.4].forEach((px) => {
          const pillar = new THREE.Mesh(sharedGantryPillarGeo, sharedGantryMat);
          pillar.position.set(px, 6.9, -24);
          gantryGroup.add(pillar);
        });
        group.add(gantryGroup);
        group.userData.gantryGroup = gantryGroup;
      }

      this.scene.add(group);
      this.roadSegments.push(group);
    }

    // ================================================
    // STARTING MOTOR PARK, KIRIKIRI JAIL HOUSE, INTERSECTIONS & LANDMARKS
    // ================================================
    // Continuous Mainland & Island Urban Ground Terrain Slabs + Deep Horizon Skirt (eliminates exposed blue sky voids beside any road or curb!)
    const urbanGroundMat = new THREE.MeshStandardMaterial({
      color: 0x28292e,
      roughness: 0.96,
      metalness: 0.02,
    });
    const westGround = new THREE.Mesh(new THREE.PlaneGeometry(1200, 6800), urbanGroundMat);
    westGround.rotation.x = -Math.PI / 2;
    westGround.position.set(-613.5, -0.06, 2850);
    westGround.receiveShadow = true;
    const eastNorthGround = new THREE.Mesh(new THREE.PlaneGeometry(1200, 2600), urbanGroundMat);
    eastNorthGround.rotation.x = -Math.PI / 2;
    eastNorthGround.position.set(613.5, -0.06, 1050);
    eastNorthGround.receiveShadow = true;
    // Fills x = +12..+34 beside the Mainland waterfront retaining wall (z = 1970..5690) cleanly flush so zero gap appears!
    const eastMainlandShoreApron = new THREE.Mesh(new THREE.PlaneGeometry(24, 3760), urbanGroundMat);
    eastMainlandShoreApron.rotation.x = -Math.PI / 2;
    eastMainlandShoreApron.position.set(24.0, -0.04, 3850);
    eastMainlandShoreApron.receiveShadow = true;
    const oworoCornerApron = new THREE.Mesh(new THREE.PlaneGeometry(22, 185), urbanGroundMat);
    oworoCornerApron.rotation.x = -Math.PI / 2;
    oworoCornerApron.position.set(23.0, -0.02, 2085);
    oworoCornerApron.receiveShadow = true;
    // Full Island Peninsula Ground covering Marina, TBS, Ikoyi, VI, Lekki Phase 1, Chevron & Ajah (z = 5300..9900)
    const islandGround = new THREE.Mesh(new THREE.PlaneGeometry(900, 4600), urbanGroundMat);
    islandGround.rotation.x = -Math.PI / 2;
    islandGround.position.set(502, -0.05, 7600);
    islandGround.receiveShadow = true;
    // Vast Atlantic / Urban DeepHorizon Floor (y = -2.05) preventing any sky-void below horizon anywhere in Lagos
    const horizonFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0b2538,
      roughness: 0.85,
      metalness: 0.12,
    });
    const deepHorizonSkirt = new THREE.Mesh(new THREE.PlaneGeometry(2800, 12000), horizonFloorMat);
    deepHorizonSkirt.rotation.x = -Math.PI / 2;
    deepHorizonSkirt.position.set(140, -2.05, 4800);
    this.scene.add(westGround, eastNorthGround, eastMainlandShoreApron, oworoCornerApron, islandGround, deepHorizonSkirt);

    this.buildBusPark();
    this.buildJailHouse();
    this.buildSmallStreetDistricts();
    this.buildBranchingShortcuts();
    this.buildThirdMainlandRoadblocks();
    this.buildThirdMainlandBridgeSystem();
    this.buildIkejaArea();
    this.buildOshodiArea();
    this.buildOshodiMarketShortcut();
    this.buildSurulereArea();
    this.buildAirportCorridorAndPlanes();
    this.buildPedestrianHighBridges();
  }

  /**
   * Builds the 4 real branching 2D Small-Street Neighborhood Districts off the expressway
   * with perpendicular cutouts, inner blocks, dead ends, street signs, and clear exit roads.
   */
  private buildSmallStreetDistricts() {
    const asphaltTex = createAsphaltTexture();
    const curbTex = createCurbTexture();
    const streetMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.86, metalness: 0.05 });
    const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.82 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.88 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenGlowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const deadEndMat = new THREE.MeshStandardMaterial({ color: 0x2c2420, roughness: 0.92 });
    const barrierRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const barrierWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    const kioskRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65, metalness: 0.4 });
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.78 });
    const lampGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: this.isNightMode ? 3.2 : 0.25,
      roughness: 0.2,
    });
    this.nightRoadLampBulbMats.push(lampGlowMat);
    this.ensureSharedRoadLightingResources();
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.62, metalness: 0.72 });
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      emissive: 0xff4500,
      emissiveIntensity: 1.9,
      roughness: 0.85,
    });
    const suyaMeatMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.58 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

    const buildingPalette = [
      ['MAMA PUT BUKKA', '#b45309'],
      ['ABEG PHONES & POS', '#0284c7'],
      ['ALABA SPARES PLAZA', '#4338ca'],
      ['CHINEDUM SUPERMART', '#15803d'],
      ['EKO BAKERY & CHILLS', '#be123c'],
      ['IKEJA BARBING SALON', '#0f766e'],
    ];
    const facadeMaterials = buildingPalette.map(
      ([title, color]) =>
        new THREE.MeshStandardMaterial({
          map: createBuildingFacadeTexture(title, color),
          roughness: 0.85,
        })
    );

    SMALL_STREET_DISTRICTS.forEach((d) => {
      const group = new THREE.Group();
      const sideSign = d.side === 'RIGHT' ? -1 : 1;
      const distGroundMat = new THREE.MeshStandardMaterial({ color: 0x242529, roughness: 0.96 });

      // 0. Full Neighborhood Ground Apron (covers sideSign*14 .. sideSign*(outerAbsX+26) so zero sky gaps appear!)
      const padW = d.outerAbsX + 12;
      const padLen = d.maxZ - d.minZ + 32;
      const padCenterX = sideSign * (14 + padW / 2);
      const padCenterZ = (d.minZ + d.maxZ) / 2;
      const padSlab = new THREE.Mesh(new THREE.PlaneGeometry(padW, padLen), distGroundMat);
      padSlab.rotation.x = -Math.PI / 2;
      padSlab.position.set(padCenterX, 0.008, padCenterZ);
      padSlab.receiveShadow = true;
      group.add(padSlab);

      const isBlockedByAnyStreet = (px: number, pz: number, margin: number = -1.7) =>
        d.rects.some((anyR) => isPointInsideRect(px, pz, anyR, margin));

      // 1. Ground Asphalt Rectangles, Painted Curbs, Sidewalks, Streetlamps & Center Lane Dashes
      d.rects.forEach((r) => {
        const w = r.maxX - r.minX;
        const len = r.maxZ - r.minZ;
        const cx = (r.minX + r.maxX) / 2;
        const cz = (r.minZ + r.maxZ) / 2;

        const slab = new THREE.Mesh(
          new THREE.PlaneGeometry(w, len),
          r.kind === 'DEAD_END' ? deadEndMat : streetMat
        );
        slab.rotation.x = -Math.PI / 2;
        slab.position.set(cx, r.kind === 'ENTRY' || r.kind === 'EXIT' ? 0.026 : 0.028, cz);
        slab.receiveShadow = true;
        group.add(slab);

        if (r.kind !== 'DEAD_END') {
          if (w > len) {
            // East-West street: add center dashes, safe segmented curbs/sidewalks & non-obstructing streetlamps
            for (let x = r.minX + 5; x < r.maxX - 4; x += 9) {
              const dash = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.22), yellowLineMat);
              dash.rotation.x = -Math.PI / 2;
              dash.position.set(x, 0.036, cz);
              group.add(dash);
            }
            for (let sx = r.minX + 3; sx <= r.maxX - 3; sx += 6) {
              [
                { edgeZ: r.minZ - 0.35, walkZ: r.minZ - 1.55 },
                { edgeZ: r.maxZ + 0.35, walkZ: r.maxZ + 1.55 },
              ].forEach(({ edgeZ, walkZ }) => {
                if (Math.abs(sx) < 15.0) return;
                if (isBlockedByAnyStreet(sx, walkZ, -2.5)) return;
                const curb = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 0.55), curbMat);
                curb.position.set(sx, 0.08, edgeZ);
                const walkway = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.11, 1.9), sidewalkMat);
                walkway.position.set(sx, 0.055, walkZ);
                group.add(curb, walkway);
              });
            }
            if (w >= 16) {
              for (let lx = r.minX + 10; lx <= r.maxX - 8; lx += 30) {
                if (Math.abs(lx) <= 16.0) continue;
                const candidateZ1 = r.minZ - 0.95;
                const candidateZ2 = r.maxZ + 0.95;
                if (!isBlockedByAnyStreet(lx, candidateZ1, -1.8)) {
                  this.addStreetLampFixture(group, lx, 0, candidateZ1, 0, lx, cz, false, { x: lx, y: 9.8, z: candidateZ1 });
                } else if (!isBlockedByAnyStreet(lx, candidateZ2, -1.8)) {
                  this.addStreetLampFixture(group, lx, 0, candidateZ2, 0, lx, cz, false, { x: lx, y: 9.8, z: candidateZ2 });
                }
              }
            }
          } else {
            // North-South street: add raised sidewalk strips + non-obstructing streetlamps along corridor
            for (let z = r.minZ + 5; z < r.maxZ - 4; z += 9) {
              const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 4.5), yellowLineMat);
              dash.rotation.x = -Math.PI / 2;
              dash.position.set(cx, 0.036, z);
              group.add(dash);
            }
            for (let sz = r.minZ + 3; sz <= r.maxZ - 3; sz += 6) {
              [
                { edgeX: r.minX - 0.4, walkX: r.minX - 1.65 },
                { edgeX: r.maxX + 0.4, walkX: r.maxX + 1.65 },
              ].forEach(({ edgeX, walkX }) => {
                if (Math.abs(walkX) < 14.5) return;
                if (isBlockedByAnyStreet(walkX, sz, -2.5)) return;
                const curb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 5.8), curbMat);
                curb.position.set(edgeX, 0.08, sz);
                const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.11, 5.8), sidewalkMat);
                walkway.position.set(walkX, 0.055, sz);
                group.add(curb, walkway);
              });
            }
            if (len > 30) {
              for (let lz = r.minZ + 20; lz <= r.maxZ - 18; lz += 34) {
                const lampX1 = r.minX - 0.9;
                const lampX2 = r.maxX + 0.9;
                if (Math.abs(lampX1) > 15.5 && !isBlockedByAnyStreet(lampX1, lz, -1.8)) {
                  this.addStreetLampFixture(group, lampX1, 0, lz, 1, cx, lz, false, { x: lampX1 + 1.4, y: 9.8, z: lz });
                } else if (Math.abs(lampX2) > 15.5 && !isBlockedByAnyStreet(lampX2, lz, -1.8)) {
                  this.addStreetLampFixture(group, lampX2, 0, lz, -1, cx, lz, false, { x: lampX2 - 1.4, y: 9.8, z: lz });
                }
              }
            }
          }
        }
      });

      // 2. Entry & Exit Directional Glowing Chevrons
      [13.5, 19.5, 25.5].forEach((absX, idx) => {
        const inChev = new THREE.Mesh(
          new THREE.ConeGeometry(0.85, 2.0, 3),
          idx % 2 === 0 ? greenGlowMat : yellowLineMat
        );
        inChev.rotation.x = Math.PI / 2;
        inChev.rotation.z = -sideSign * (Math.PI / 2);
        inChev.position.set(sideSign * absX, 0.07, d.entryZ);
        group.add(inChev);

        const outChev = new THREE.Mesh(
          new THREE.ConeGeometry(0.85, 2.0, 3),
          idx % 2 === 0 ? greenGlowMat : yellowLineMat
        );
        outChev.rotation.x = Math.PI / 2;
        outChev.rotation.z = sideSign * (Math.PI / 2);
        outChev.position.set(sideSign * absX, 0.07, d.exitZ);
        group.add(outChev);
      });

      // 3. Directional Street Signboards (posts guaranteed outside all street rects)
      d.signs.forEach((s) => {
        const tex = createSignboardTexture(s.title, s.subtitle, s.color);
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(8.2, 1.8, 0.28),
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
        );
        board.position.set(s.x, 5.2, s.z);
        board.rotation.y = s.rotY;
        group.add(board);

        if (!isBlockedByAnyStreet(s.x, s.z, -0.4)) {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.16, 5.0, 8),
            wallMat
          );
          post.position.set(s.x, 2.5, s.z);
          group.add(post);
        }
      });

      // 4. Full-Width Dead-End Barricades, Gate Walls & Warning Signs
      d.deadEnds.forEach((de) => {
        const deSignTex = createSignboardTexture(de.label, 'REVERSE OR TURN AROUND', '#b91c1c');
        const deBoard = new THREE.Mesh(
          new THREE.BoxGeometry(8.8, 1.8, 0.28),
          new THREE.MeshStandardMaterial({ map: deSignTex, roughness: 0.35 })
        );
        deBoard.position.set(de.x, 3.0, de.z);
        deBoard.rotation.y = de.axis === 'X' ? Math.PI / 2 : 0;
        group.add(deBoard);

        for (let k = -6.0; k <= 6.0; k += 2.0) {
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(de.axis === 'X' ? 0.9 : 1.8, 1.15, de.axis === 'X' ? 1.8 : 0.9),
            Math.abs(Math.round(k)) % 2 === 0 ? barrierRedMat : barrierWhiteMat
          );
          block.position.set(
            de.axis === 'X' ? de.x : de.x + k,
            0.58,
            de.axis === 'Z' ? de.z : de.z + k
          );
          group.add(block);
        }

        // Solid compound wall directly behind dead-end barricade so no empty void appears
        const gateWall = new THREE.Mesh(
          new THREE.BoxGeometry(de.axis === 'X' ? 0.8 : 14.4, 3.6, de.axis === 'X' ? 14.4 : 0.8),
          wallMat
        );
        gateWall.position.set(
          de.axis === 'X' ? de.x - de.dirSign * 1.1 : de.x,
          1.8,
          de.axis === 'Z' ? de.z - de.dirSign * 1.1 : de.z
        );
        group.add(gateWall);
      });

      // 5. Roadside Interactive Suya Grill Spots, Bukka Kitchens & Shortcut Shops
      const districtSpots = SMALL_STREET_SHOP_SPOTS.filter((sp) => sp.districtId === d.id);
      districtSpots.forEach((sp, sIdx) => {
        const spotGroup = new THREE.Group();
        spotGroup.position.set(sp.x, 0, sp.z);
        spotGroup.rotation.y = sp.rotY;

        // Concrete apron platform
        const apron = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 2.9), sidewalkMat);
        apron.position.set(0, 0.07, -0.75);
        spotGroup.add(apron);

        // Awning / Kiosk color by type
        const kioskColor =
          sp.kind === 'SUYA'
            ? 0x991b1b
            : sp.kind === 'BUKKA'
              ? 0xb45309
              : sp.kind === 'SPARES'
                ? 0x1d4ed8
                : 0x0f766e;
        const kioskMat = new THREE.MeshStandardMaterial({ color: kioskColor, roughness: 0.72 });
        const canopyColor =
          sp.kind === 'SUYA'
            ? 0xdc2626
            : sp.kind === 'BUKKA'
              ? 0xf59e0b
              : sp.kind === 'SPARES'
                ? 0x0284c7
                : 0x10b981;
        const canopyMat = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.55 });

        // Back Shop Shed + Slanted Canopy
        const shed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.35, 1.65), kioskMat);
        shed.position.set(0, 1.25, -1.35);
        spotGroup.add(shed);

        const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 2.3), canopyMat);
        canopy.position.set(0, 2.48, -0.55);
        canopy.rotation.x = 0.14;
        spotGroup.add(canopy);

        // Front Poles
        [-1.85, 1.85].forEach((px) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.25, 8), woodMat);
          pole.position.set(px, 1.2, 0.42);
          spotGroup.add(pole);
        });

        // Illuminated Overhead Signboard
        const signBg =
          sp.kind === 'SUYA'
            ? '#7f1d1d'
            : sp.kind === 'BUKKA'
              ? '#92400e'
              : sp.kind === 'SPARES'
                ? '#1e3a8a'
                : '#065f46';
        const spotSignTex = createSignboardTexture(sp.name.toUpperCase(), sp.subtitle, signBg);
        const signBoard = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 0.68, 0.12),
          new THREE.MeshStandardMaterial({
            map: spotSignTex,
            roughness: 0.3,
            emissive: 0x3f2e09,
            emissiveIntensity: 0.25,
          })
        );
        signBoard.position.set(0, 2.68, 0.54);
        spotGroup.add(signBoard);

        // Warm hanging lantern bulb
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lampGlowMat);
        bulb.position.set(0, 2.15, 0.35);
        spotGroup.add(bulb);

        if (sp.kind === 'SUYA') {
          // Authentic Roadside Charcoal Barrel Suya Grill + Skewers + Spice Bowls
          const drum = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.36, 1.55, 12, 1, false, 0, Math.PI),
            barrelMat
          );
          drum.rotation.z = Math.PI / 2;
          drum.position.set(-0.55, 0.92, 0.15);
          spotGroup.add(drum);

          const embers = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.56), emberMat);
          embers.position.set(-0.55, 0.96, 0.15);
          spotGroup.add(embers);

          [-1.18, 0.08].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.55), barrelMat);
            leg.position.set(lx, 0.48, 0.15);
            spotGroup.add(leg);
          });

          for (let sk = -3; sk <= 3; sk++) {
            const meat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.38), suyaMeatMat);
            meat.position.set(-0.55 + sk * 0.18, 1.03, 0.15);
            spotGroup.add(meat);
          }

          // Side cutting table for yaji pepper, onions & malt crates
          const sideTable = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.78, 0.85), woodMat);
          sideTable.position.set(1.05, 0.46, 0.1);
          spotGroup.add(sideTable);
        } else {
          // Shop Counter + Crates / Jerrycans / Spare Tyres
          const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.9), woodMat);
          counter.position.set(0, 0.5, 0.12);
          spotGroup.add(counter);

          const wareColor =
            sp.kind === 'SPARES' ? 0x111827 : sp.kind === 'BUKKA' ? 0xea580c : 0x2563eb;
          const wareMat = new THREE.MeshStandardMaterial({ color: wareColor, roughness: 0.65 });
          [-0.9, 0.0, 0.9].forEach((wx, wIdx) => {
            const crate = new THREE.Mesh(
              sp.kind === 'SPARES'
                ? new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12)
                : new THREE.BoxGeometry(0.42, 0.28, 0.38),
              wareMat
            );
            crate.position.set(wx, 1.04 + (wIdx % 2) * 0.04, 0.12);
            spotGroup.add(crate);
          });
        }

        // Stylized Shopkeeper / Suya Master NPC standing ready
        const vendorNpc = buildStylizedHuman({
          topColor: sp.kind === 'SUYA' ? 0xf8fafc : canopyColor,
          accentColor: 0xfacc15,
          pantsColor: 0x1e293b,
          hairStyle: sp.kind === 'SUYA' ? 'FILA' : sp.kind === 'BUKKA' ? 'GELE' : 'CAP',
          hairColor: sp.kind === 'SUYA' ? 0x991b1b : 0xfacc15,
          skinColor: sIdx % 2 === 0 ? 0x4a2c18 : 0x3e2723,
          isWoman: sp.kind === 'BUKKA' || sp.kind === 'PROVISIONS',
          hasSuyaTray: sp.kind === 'SUYA',
          waving: sp.kind !== 'SUYA',
          scale: 0.96,
        });
        vendorNpc.position.set(0.35, 0.14, -0.45);
        spotGroup.add(vendorNpc);

        group.add(spotGroup);

        // Register into interactive vendor list so drivers can stop & buy right on the shortcut street!
        this.oshodiMarketVendors.push({
          id: sp.id,
          name: sp.vendorName,
          specialty: sp.subtitle,
          x: sp.x,
          z: sp.z,
          kind: sp.kind,
        });
      });

      // 6. Complete Neighborhood Buildings, Outer Perimeter Skyline & Courtyard Compound Blocks
      const minBlockX = d.side === 'RIGHT' ? -(d.outerAbsX + 18) : 20;
      const maxBlockX = d.side === 'RIGHT' ? -20 : d.outerAbsX + 18;
      for (let bx = minBlockX; bx <= maxBlockX; bx += 14) {
        if (Math.abs(bx) < 19.5) continue;
        for (let bz = d.minZ - 8; bz <= d.maxZ + 8; bz += 14) {
          const overlapsStreet = d.rects.some((r) => isPointInsideRect(bx, bz, r, -5.0));
          if (overlapsStreet) continue;
          const overlapsShop = districtSpots.some((sp) => Math.hypot(bx - sp.x, bz - sp.z) < 8.0);
          if (overlapsShop) continue;
          const overlapsHouse = PLAYER_HOUSE_LOCATIONS.some(
            (h) => h.side === d.side && Math.hypot(bx - h.houseCenterX, bz - h.z) < 16
          );
          if (overlapsHouse) continue;

          const seed = Math.abs(Math.round(bx * 17 + bz * 31));
          const mat = facadeMaterials[seed % facadeMaterials.length];
          const isOuterRing = Math.abs(bx) > d.outerAbsX - 2 || bz < d.minZ || bz > d.maxZ;
          const bh = isOuterRing ? 14 + (seed % 14) : 8 + (seed % 11);
          const bldg = new THREE.Mesh(new THREE.BoxGeometry(8.8, bh, 9.6), mat);
          bldg.position.set(bx, bh / 2, bz);
          group.add(bldg);

          // Low compound fence wall around inner courtyard blocks
          const fence = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.5, 10.6), wallMat);
          fence.position.set(bx, 0.75, bz);
          group.add(fence);

          if (seed % 2 === 0) {
            const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.25, 10.2), kioskRoofMat);
            roof.position.set(bx, bh + 0.12, bz);
            group.add(roof);
          }
        }
      }

      this.scene.add(group);
    });
  }

  /**
   * Builds remaining parallel market shortcuts (Oshodi Market & Yaba Backstreet)
   */
  private buildBranchingShortcuts() {
    const asphaltTex = createAsphaltTexture();
    const shortcutMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.8, metalness: 0.08 });
    const groundPadMat = new THREE.MeshStandardMaterial({ color: 0x242529, roughness: 0.96 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenNeonMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    const shortcutConfigs = ThreeDrivingEngine.SHORTCUT_CORRIDORS;

    shortcutConfigs.forEach((sc) => {
      const group = new THREE.Group();
      const lengthZ = sc.endZ - sc.startZ;
      const midZ = (sc.startZ + sc.endZ) / 2;
      const sideSign = sc.side === 'RIGHT' ? -1 : 1;

      // 0. Continuous Ground Apron Pad under entire shortcut street & outer block row
      const padSlab = new THREE.Mesh(new THREE.PlaneGeometry(34, lengthZ + 28), groundPadMat);
      padSlab.rotation.x = -Math.PI / 2;
      padSlab.position.set(sideSign * 31.0, 0.008, midZ);
      padSlab.receiveShadow = true;
      group.add(padSlab);

      // 1. Entry 90-Degree Intersection Road Box at startZ (strictly outside |x| >= 14.0)
      const entryRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), shortcutMat);
      entryRoad.rotation.x = -Math.PI / 2;
      entryRoad.position.set(sideSign * 21.0, 0.025, sc.startZ);
      group.add(entryRoad);

      // 1b. Mid-Corridor Crossroad Link at crossroadZ linking side street back to main expressway!
      const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), shortcutMat);
      crossRoad.rotation.x = -Math.PI / 2;
      crossRoad.position.set(sideSign * 21.0, 0.025, sc.crossroadZ);
      group.add(crossRoad);

      // 2. Main Parallel District Street Box cutting through urban buildings (z = startZ..endZ)
      const bypassRoad = new THREE.Mesh(new THREE.PlaneGeometry(10.5, lengthZ), shortcutMat);
      bypassRoad.rotation.x = -Math.PI / 2;
      bypassRoad.position.set(sc.laneCenterX, 0.025, midZ);
      group.add(bypassRoad);

      // 3. Exit 90-Degree Intersection Road Box looping back onto main expressway at endZ
      const exitRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), shortcutMat);
      exitRoad.rotation.x = -Math.PI / 2;
      exitRoad.position.set(sideSign * 21.0, 0.025, sc.endZ);
      group.add(exitRoad);

      // 3b. Continuous Outer Sidewalk Edge along x = -28.6
      const outerWalk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, lengthZ + 12), sidewalkMat);
      outerWalk.position.set(sideSign * 28.8, 0.07, midZ);
      group.add(outerWalk);

      // 4. Center Dashed Yellow Line & Layer-1 Satellite Mini-Map Highlight Strip
      for (let z = sc.startZ; z <= sc.endZ; z += 14) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 7), yellowLineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(sc.laneCenterX, 0.05, z);
        group.add(dash);
      }

      // Subtle painted yellow market speed-bump strips along Market Alley corridors
      if (sc.corridorType === 'MARKET_ALLEY') {
        for (let sz = sc.startZ + 90; sz < sc.endZ - 60; sz += 140) {
          if (Math.abs(sz - sc.crossroadZ) < 30) continue;
          const bump = new THREE.Mesh(
            new THREE.BoxGeometry(8.5, 0.08, 0.7),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 })
          );
          bump.position.set(sc.laneCenterX, 0.04, sz);
          group.add(bump);
        }
      }

      const miniMapPath = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, lengthZ),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      miniMapPath.rotation.x = -Math.PI / 2;
      miniMapPath.position.set(sc.laneCenterX, 0.25, midZ);
      miniMapPath.layers.set(1);
      group.add(miniMapPath);

      const miniMapEntry = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 5),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      miniMapEntry.rotation.x = -Math.PI / 2;
      miniMapEntry.position.set(sideSign * 21.0, 0.25, sc.startZ);
      miniMapEntry.layers.set(1);
      group.add(miniMapEntry);

      const miniMapExit = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 5),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      miniMapExit.rotation.x = -Math.PI / 2;
      miniMapExit.position.set(sideSign * 21.0, 0.25, sc.endZ);
      miniMapExit.layers.set(1);
      group.add(miniMapExit);

      // 5. Glowing Entry & Exit Guidance Chevrons on the road surface
      [14.5, 17.5, 20.5].forEach((absX, idx) => {
        const cx = sideSign * absX;
        const entryChev = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 3), idx % 2 === 0 ? greenNeonMat : yellowLineMat);
        entryChev.rotation.x = Math.PI / 2;
        entryChev.rotation.z = -sideSign * (Math.PI / 4);
        entryChev.position.set(cx, 0.09, sc.startZ - 4 + idx * 3);
        group.add(entryChev);

        const exitChev = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 3), idx % 2 === 0 ? greenNeonMat : yellowLineMat);
        exitChev.rotation.x = Math.PI / 2;
        exitChev.rotation.z = sideSign * (Math.PI / 4);
        exitChev.position.set(cx, 0.09, sc.endZ - 4 + idx * 3);
        group.add(exitChev);
      });

      // 6. Overhead Intersection Entrance & Rejoin Signboards (raised well above traffic lights)
      const entrySignTex = createSignboardTexture(sc.name.toUpperCase(), sc.subtitle, '#15803d');
      const entrySign = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 2.3, 0.32),
        new THREE.MeshStandardMaterial({ map: entrySignTex, roughness: 0.3 })
      );
      entrySign.position.set(sideSign * 17.5, 10.8, sc.startZ - 10);
      group.add(entrySign);

      const exitSignTex = createSignboardTexture('↩ REJOIN MAIN EXPRESSWAY', 'MERGE BACK ONTO LAGOS CORRIDOR', '#0284c7');
      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(9.5, 2.0, 0.3),
        new THREE.MeshStandardMaterial({ map: exitSignTex, roughness: 0.3 })
      );
      exitSign.position.set(sideSign * 20.5, 10.2, sc.endZ - 6);
      group.add(exitSign);

      // 7. Complete Inner & Outer Urban District Buildings flanking the Shortcut Street
      const shortcutBuildings = [
        ['ALLEN ROUNDABOUT PLAZA', '#0f766e'],
        ['BALA SUYA & SHAWARMA SPOT', '#b91c1c'],
        ['LAGOS ISLAND MICROFINANCE', '#1d4ed8'],
        ['MAMA CHINEDU BUKKA JOINT', '#b45309'],
        ['LADIPO AUTO SPARES PLAZA', '#4338ca'],
        ['SURULERE SHOPPING ARCADE', '#15803d'],
      ];
      for (let bz = sc.startZ + 22; bz < sc.endZ - 20; bz += 22) {
        const bInfo = shortcutBuildings[Math.abs(Math.round(bz)) % shortcutBuildings.length];
        const bTex = createBuildingFacadeTexture(bInfo[0], bInfo[1]);
        const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.85 });
        const bHeight = 14 + (bz % 10);

        // Outer building row enclosing the far side of the street (never blocks crossroads!)
        const outerB = new THREE.Mesh(new THREE.BoxGeometry(11.5, bHeight + 4, 17), bMat);
        outerB.position.set(sideSign * 36.0, (bHeight + 4) / 2, bz);
        group.add(outerB);

        if (Math.abs(bz - sc.crossroadZ) < 22) continue;
        // Inner island building separating shortcut from main highway
        if (sc.id !== 'sc-oshodi') {
          const innerB = new THREE.Mesh(new THREE.BoxGeometry(2.8, bHeight * 0.75, 16), bMat);
          innerB.position.set(sideSign * 15.8, (bHeight * 0.75) / 2, bz);
          group.add(innerB);
        }
      }

      // 8. Safe Streetlights along shortcut edges (NEVER inside cross-cuts or roadway center!)
      if (sc.id !== 'sc-oshodi') {
        for (let lz = sc.startZ + 20, lIdx = 0; lz <= sc.endZ - 20; lz += 34, lIdx++) {
          if (Math.abs(lz - sc.startZ) < 16 || Math.abs(lz - sc.crossroadZ) < 16 || Math.abs(lz - sc.endZ) < 16) {
            continue;
          }
          const edgeSide = lIdx % 2 === 0 ? -1 : 1;
          const lampX = sc.laneCenterX + edgeSide * 5.8;
          this.addStreetLampFixture(
            group,
            lampX,
            0,
            lz,
            -edgeSide,
            sc.laneCenterX,
            lz,
            false,
            { x: sc.laneCenterX, y: 9.8, z: lz }
          );
        }
      }
      [sc.startZ, sc.crossroadZ, sc.endZ].forEach((apronZ) => {
        const edgeLampX = sideSign * 28.4;
        this.addStreetLampFixture(
          group,
          edgeLampX,
          0,
          apronZ - 13.5,
          -sideSign,
          sideSign * 22.5,
          apronZ,
          false,
          { x: edgeLampX, y: 9.8, z: apronZ - 13.5 }
        );
      });

      this.scene.add(group);
    });
  }

  /**
   * Builds the 🌉 3RD MAINLAND BRIDGE INTERSECTIONS (at z = 600m and z = 2020m)
   * with a Giant Overhead Highway Banner ("3RD MAINLAND BRIDGE — LOCKED") and a
   * Full 3D Physical Roadblock (Concrete Jersey Barriers, Chevron Barricades, Cones & Police Van)!
   */
  private buildThirdMainlandRoadblocks() {
    const asphaltTex = createAsphaltTexture();
    const rampMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.8, metalness: 0.1 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
    const redBarrierMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const whiteBarrierMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const yellowHazardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const blackHazardMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });

    const bridgeIntersections = [
      {
        z: 600,
        side: 'RIGHT' as const,
        title: '🚧 GBAGADA SERVICE SPUR (CLOSED)',
        subtitle: '🔒 ROADWORK ACTIVE • CONTINUE SOUTH TO OWORONSHOKI (2020M) FOR 3RD MAINLAND BRIDGE',
      },
    ];

    bridgeIntersections.forEach((br) => {
      const group = new THREE.Group();
      group.position.set(0, 0, br.z);
      const sideSign = br.side === 'RIGHT' ? -1 : 1;

      // 1. Wide Highway Off-Ramp branching toward the Lagoon Bridge
      const rampRoad = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), rampMat);
      rampRoad.rotation.x = -Math.PI / 2;
      rampRoad.position.set(sideSign * 23, 0.03, 0);
      group.add(rampRoad);

      // Elevated Concrete Bridge Flyover Deck kept cleanly west of the roadblock without overlapping buildings
      const elevatedDeck = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 12), concreteMat);
      elevatedDeck.position.set(sideSign * 48, 3.8, 0);
      elevatedDeck.rotation.z = -sideSign * 0.14;
      group.add(elevatedDeck);

      // Bridge Lagoon Pillars & Suspension Cables Silhouette
      [-1, 1].forEach((pz) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 1.8), concreteMat);
        pylon.position.set(sideSign * 46, 11, pz * 5.8);
        group.add(pylon);
      });

      // 2. Giant Overhead Federal Highway Gantry Banner Across Main Road (curb poles at ±15.4m before ramp mouth)
      const bannerTex = createSignboardTexture(br.title, br.subtitle, '#047857');
      const mainBanner = new THREE.Mesh(
        new THREE.BoxGeometry(22, 3.0, 0.45),
        new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.3 })
      );
      mainBanner.position.set(0, 12.0, -16);
      group.add(mainBanner);
      const mainBannerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 31.4, 10), concreteMat);
      mainBannerBar.rotation.z = Math.PI / 2;
      mainBannerBar.position.set(0, 13.5, -16);
      group.add(mainBannerBar);
      [-15.4, 15.4].forEach((bx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 13.6, 10), concreteMat);
        col.position.set(bx, 6.8, -16);
        group.add(col);
      });

      // Dedicated Ramp Entrance "GBAGADA SERVICE SPUR - ROAD CLOSED" Gantry
      const lockedTex = createSignboardTexture(
        '🚧 GBAGADA SERVICE SPUR (CLOSED)',
        '⛔ ROADWORK AHEAD • USE OWORONSHOKI (2020M) FOR 3RD MAINLAND BRIDGE',
        '#b91c1c'
      );
      const rampGantry = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 2.8, 20),
        new THREE.MeshStandardMaterial({ map: lockedTex, roughness: 0.3 })
      );
      rampGantry.position.set(sideSign * 15.2, 5.4, 0);
      group.add(rampGantry);

      [-9.5, 9.5].forEach((gz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.2), concreteMat);
        col.position.set(sideSign * 15.2, 3.1, gz);
        group.add(col);
      });

      // 3. PHYSICAL 3D ROADBLOCK BARRICADE ACROSS THE RAMP MOUTH (x = sideSign * 14.2)
      for (let bz = -10; bz <= 10; bz += 3.2) {
        const isRed = Math.abs(Math.round(bz)) % 2 === 0;
        // Concrete Jersey Barrier block
        const jersey = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 1.25, 2.8),
          isRed ? redBarrierMat : whiteBarrierMat
        );
        jersey.position.set(sideSign * 14.2, 0.62, bz);
        group.add(jersey);

        // Top Yellow/Black Hazard Barricade Board
        const hazardBoard = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 0.65, 2.7),
          isRed ? yellowHazardMat : blackHazardMat
        );
        hazardBoard.position.set(sideSign * 14.2, 1.65, bz);
        group.add(hazardBoard);

        // Flashing Red Warning Beacon Light on top of each barrier
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 8, 8),
          new THREE.MeshBasicMaterial({ color: isRed ? 0xff0000 : 0xfacc15 })
        );
        beacon.position.set(sideSign * 14.2, 2.15, bz);
        group.add(beacon);

        // Orange Traffic Cone in front of the barrier
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 0.85, 10),
          new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
        );
        cone.position.set(sideSign * 12.9, 0.42, bz);
        group.add(cone);
      }

      // 4. Parked Night Patrol Enforcement Vehicle Guarding Behind the Roadblock (Night Only)
      const policeGuard = this.createProceduralPoliceCar();
      policeGuard.position.set(sideSign * 17.8, 0.05, 0);
      policeGuard.rotation.y = sideSign * 0.45;
      policeGuard.visible = this.isNightMode;
      group.add(policeGuard);
      this.policeGuardMeshes.push(policeGuard);

      // 5. Layer-1 Satellite Mini-Map Red Roadblock Marker
      const miniMapBlock = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 16),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      miniMapBlock.rotation.x = -Math.PI / 2;
      miniMapBlock.position.set(sideSign * 18.5, 0.4, 0);
      miniMapBlock.layers.set(1);
      group.add(miniMapBlock);

      this.scene.add(group);
    });
  }

  /**
   * THIRD MAINLAND BRIDGE ELEVATED HIGHWAY CORRIDOR (Oworonshoki 2020m -> Lagos Lagoon -> Makoko Waterfront -> Adeniji / Obalende / Victoria Island)
   * Features:
   * - Open Oworonshoki curved approach ramp rising smoothly from y=0.02 to y=6.50m
   * - 3.35km multi-lane over-water elevated deck with median concrete barrier, twin-arm streetlights (InstancedMesh), concrete water piers (InstancedMesh), and 80 KM/H speed limit signage
   * - Shimmering Lagos Lagoon water surface below with Makoko stilt waterfront village on the right (-X) heading south & barges/canoes
   * - Adeniji Adele / CMS exit ramp (5500m), Obalende Island Exit Plaza (5660m), Falomo Canal Bridge, and Victoria Island (Eko Hotel Suites, 5860m) with Southern Return Loop back onto Northbound lanes!
   */
  private buildThirdMainlandBridgeSystem() {
    const tmb = new THREE.Group();
    const asphaltTex = createAsphaltTexture();
    const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.78, metalness: 0.1 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.1 });
    const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const whiteLineMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const yellowLineMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });

    // 1. LAGOS LAGOON & FIVE COWRIE CREEK WATER PLANES (Zero coplanar Z-fighting!)
    const waterTex = createLagoonWaterTexture();
    this.thirdMainlandWaterTex = waterTex;
    const lagoonMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      color: 0x0e7490,
      roughness: 0.24,
      metalness: 0.55,
    });
    const lagoonWater = new THREE.Mesh(new THREE.PlaneGeometry(1100, 8100), lagoonMat);
    lagoonWater.rotation.x = -Math.PI / 2;
    lagoonWater.position.set(581, -1.45, 5950);
    tmb.add(lagoonWater);

    // East Marina Jetty Lagoon water (east of CMS Marina seawall x >= 165)
    const marinaLagoonWater = new THREE.Mesh(new THREE.PlaneGeometry(240, 850), lagoonMat);
    marinaLagoonWater.rotation.x = -Math.PI / 2;
    marinaLagoonWater.position.set(285, -1.45, 5980);
    tmb.add(marinaLagoonWater);

    // Five Cowrie Creek channel strictly under Falomo Bridge (x = 48..120, z = 5716..5804)
    const creekWater = new THREE.Mesh(new THREE.PlaneGeometry(72, 88), lagoonMat);
    creekWater.rotation.x = -Math.PI / 2;
    creekWater.position.set(84, -1.35, 5760);
    tmb.add(creekWater);

    // Mainland Waterfront Retaining Embankment Wall along x = +31.8 (z = 2165..5405, clears Oworonshoki ramp!)
    const waterfrontWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 3240), darkConcreteMat);
    waterfrontWall.position.set(31.8, -0.55, 3785);
    tmb.add(waterfrontWall);

    // 2. OWORONSHOKI MAINLAND APPROACH GANTRY & INCLINED CURVED RAMP (z = 2020 -> 2160, x = 22 -> 88)
    const entryGantryTex = createSignboardTexture(
      '🌉 THIRD MAINLAND BRIDGE ➔ ISLAND / OBALENDE / VI',
      'KEEP LEFT AT OWORONSHOKI (2020M) • NO KEKE NAPEP ALLOWED • MAX 80 KM/H',
      '#047857'
    );
    const entryGantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(22, 3.1, 0.45),
      new THREE.MeshStandardMaterial({ map: entryGantryTex, roughness: 0.3 })
    );
    entryGantrySign.position.set(0, 12.1, 1990);
    tmb.add(entryGantrySign);
    const entryBar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 31.4, 10), steelMat);
    entryBar.rotation.z = Math.PI / 2;
    entryBar.position.set(0, 13.7, 1990);
    tmb.add(entryBar);
    [-15.4, 15.4].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 13.8, 10), steelMat);
      col.position.set(px, 6.9, 1990);
      tmb.add(col);
    });

    // Level throat apron connecting Expressway (+14.0m edge) cleanly into ramp mouth (22.0m center)
    const rampThroatApron = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.4, 24.0), roadMat);
    rampThroatApron.position.set(20.5, -0.18, 2020.0);
    tmb.add(rampThroatApron);

    // Segmented smooth incline connecting Expressway throat (22, 0.02, 2020) to Bridge Deck center (88, 6.50, 2160)
    const rampSteps = 16;
    for (let s = 0; s < rampSteps; s++) {
      const t0 = s / rampSteps;
      const t1 = (s + 1) / rampSteps;
      const tm = (t0 + t1) * 0.5;
      const x0 = 22.0 + t0 * 66.0;
      const x1 = 22.0 + t1 * 66.0;
      const z0 = 2020.0 + t0 * 140.0;
      const z1 = 2020.0 + t1 * 140.0;
      const y0 = 0.02 + (3 * t0 * t0 - 2 * t0 * t0 * t0) * 6.48;
      const y1 = 0.02 + (3 * t1 * t1 - 2 * t1 * t1 * t1) * 6.48;
      const dx = x1 - x0;
      const dz = z1 - z0;
      const dy = y1 - y0;
      const horizLen = Math.hypot(dx, dz);
      const segLen = Math.hypot(horizLen, dy) + 0.55;
      const yaw = Math.atan2(dx, dz);
      const pitch = -Math.atan2(dy, horizLen);
      const segWidth = 16.0 + tm * 12.0; // flares smoothly from 16m throat to 28m main deck

      const segGroup = new THREE.Group();
      segGroup.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      segGroup.rotation.order = 'YXZ';
      segGroup.rotation.y = yaw;
      segGroup.rotation.x = pitch;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(segWidth, 0.9, segLen), roadMat);
      deck.position.y = -0.45;
      segGroup.add(deck);

      // Left/Right concrete parapet walls (skip throat mouth s<=1 and top deck merge s>=13 so ramp merges cleanly with ZERO wall obstruction)
      if (s >= 2 && s <= 12) {
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, segLen), concreteMat);
        leftWall.position.set(-(segWidth * 0.5 - 0.38), 0.48, 0);
        segGroup.add(leftWall);
      }
      if (s >= 1 && s <= 13) {
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, segLen), concreteMat);
        rightWall.position.set(segWidth * 0.5 - 0.38, 0.48, 0);
        segGroup.add(rightWall);
      }

      // Center yellow stripe
      const centerMark = new THREE.Mesh(new THREE.PlaneGeometry(0.32, segLen * 0.85), yellowLineMat);
      centerMark.rotation.x = -Math.PI / 2;
      centerMark.position.y = 0.045;
      segGroup.add(centerMark);

      tmb.add(segGroup);

      if (s % 4 === 2) {
        const pierH = Math.max(0.5, (y0 + y1) * 0.5 + 1.5);
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pierH, 2.2), darkConcreteMat);
        pier.position.set(22.0 + tm * 66.0, (y0 + y1) * 0.25 - 0.75, 2020.0 + tm * 140.0);
        tmb.add(pier);
      }
      if (s % 3 === 1) {
        const edgeX = segWidth * 0.5 - 0.9;
        const sideX = s % 2 === 0 ? -edgeX : edgeX;
        this.addStreetLampFixture(
          segGroup,
          sideX,
          0,
          0,
          sideX < 0 ? 1 : -1,
          sideX < 0 ? -5.0 : 5.0,
          0,
          true,
          { x: (x0 + x1) * 0.5, y: (y0 + y1) * 0.5 + 9.8, z: (z0 + z1) * 0.5 }
        );
      }
    }

    // 3. MAIN OVER-WATER ELEVATED HIGHWAY DECK (z = 2140..5500, x = 74..102, y = 6.50)
    const spanLen = 3360;
    const spanCenterZ = 2140 + spanLen * 0.5;
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(28.0, 1.2, spanLen), roadMat);
    bridgeDeck.position.set(88.0, 5.9, spanCenterZ);
    bridgeDeck.receiveShadow = true;
    tmb.add(bridgeDeck);

    // North Abutment & Merge Gusset Apron so ramp meets main deck flush with zero gap
    const northAbutment = new THREE.Mesh(new THREE.BoxGeometry(28.0, 1.15, 0.8), concreteMat);
    northAbutment.position.set(88.0, 7.05, 2140.2);
    tmb.add(northAbutment);

    // Underside concrete box-girder spine
    const girderSpine = new THREE.Mesh(new THREE.BoxGeometry(20.0, 1.6, spanLen), darkConcreteMat);
    girderSpine.position.set(88.0, 4.5, spanCenterZ);
    tmb.add(girderSpine);

    // Outer Parapet Walls (leave opening only at Oworonshoki Mainland ramp mouth 2140..2180)
    const eastParapet = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.15, spanLen), concreteMat);
    eastParapet.position.set(101.6, 7.05, spanCenterZ);
    tmb.add(eastParapet);

    const westParapetMain = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.15, 3318), concreteMat);
    westParapetMain.position.set(74.4, 7.05, 2182 + 1659);
    tmb.add(westParapetMain);

    // Solid Central Concrete Divider (z = 2200..5465)
    const medianWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 3265), concreteMat);
    medianWall.position.set(88.0, 6.95, 2200 + 1632.5);
    tmb.add(medianWall);

    // Yellow shoulder lines & Instanced white dashed lane markings (4 lanes each way!)
    [75.1, 87.2, 88.8, 100.9].forEach((yx) => {
      const yl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, spanLen), yellowLineMat);
      yl.rotation.x = -Math.PI / 2;
      yl.position.set(yx, 6.52, spanCenterZ);
      tmb.add(yl);
    });

    const dashXs = [78.0, 81.2, 84.4, 91.6, 94.8, 98.0];
    const dashStepZ = 14;
    const dashPerLane = Math.floor(spanLen / dashStepZ);
    const totalDashes = dashXs.length * dashPerLane;
    const dashGeo = new THREE.PlaneGeometry(0.18, 5.2);
    const dashInst = new THREE.InstancedMesh(dashGeo, whiteLineMat, totalDashes);
    const dummy = new THREE.Object3D();
    let dashIdx = 0;
    for (const lx of dashXs) {
      for (let dz = 2148; dz < 5495 && dashIdx < totalDashes; dz += dashStepZ) {
        dummy.position.set(lx, 6.52, dz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dashInst.setMatrixAt(dashIdx++, dummy.matrix);
      }
    }
    dashInst.count = dashIdx;
    dashInst.instanceMatrix.needsUpdate = true;
    dashInst.computeBoundingSphere();
    tmb.add(dashInst);

    // 4. BATCHED CONCRETE LAGOON PIERS & TWIN-ARM HIGHWAY STREETLIGHTS (InstancedMesh)
    const pierZs: number[] = [];
    for (let pz = 2175; pz <= 5485; pz += 45) pierZs.push(pz);
    const pierColGeo = new THREE.CylinderGeometry(0.95, 1.15, 9.2, 10);
    const pierCapGeo = new THREE.BoxGeometry(24.5, 1.1, 2.2);
    const pierColsInst = new THREE.InstancedMesh(pierColGeo, darkConcreteMat, pierZs.length * 2);
    const pierCapsInst = new THREE.InstancedMesh(pierCapGeo, darkConcreteMat, pierZs.length);
    pierZs.forEach((pz, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(78.5, 0.3, pz);
      dummy.updateMatrix();
      pierColsInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(97.5, 0.3, pz);
      dummy.updateMatrix();
      pierColsInst.setMatrixAt(idx * 2 + 1, dummy.matrix);

      dummy.position.set(88.0, 4.0, pz);
      dummy.updateMatrix();
      pierCapsInst.setMatrixAt(idx, dummy.matrix);
    });
    pierColsInst.instanceMatrix.needsUpdate = true;
    pierColsInst.computeBoundingSphere();
    pierCapsInst.instanceMatrix.needsUpdate = true;
    pierCapsInst.computeBoundingSphere();
    tmb.add(pierColsInst, pierCapsInst);

    // Median Twin-Arm Streetlights every 36m
    const lampZs: number[] = [];
    for (let lz = 2215; lz <= 5890; lz += 36) lampZs.push(lz);
    this.bridgeMedianLightBulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: this.isNightMode ? 2.5 : 0.25,
      roughness: 0.2,
    });
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 10.6, 8);
    const armGeo = new THREE.BoxGeometry(6.4, 0.15, 0.18);
    const bulbGeo = new THREE.BoxGeometry(0.95, 0.18, 0.42);
    const polesInst = new THREE.InstancedMesh(poleGeo, steelMat, lampZs.length);
    const armsInst = new THREE.InstancedMesh(armGeo, steelMat, lampZs.length);
    const bulbsInst = new THREE.InstancedMesh(bulbGeo, this.bridgeMedianLightBulbMat, lampZs.length * 2);
    lampZs.forEach((lz, idx) => {
      const deckY = lz <= 5500 ? 6.5 : this.getSurfaceHeightAt(88.0, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(88.0, deckY + 5.6, lz);
      dummy.updateMatrix();
      polesInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(88.0, deckY + 10.85, lz);
      dummy.updateMatrix();
      armsInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(85.0, deckY + 10.72, lz);
      dummy.updateMatrix();
      bulbsInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(91.0, deckY + 10.72, lz);
      dummy.updateMatrix();
      bulbsInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    polesInst.instanceMatrix.needsUpdate = true;
    polesInst.computeBoundingSphere();
    armsInst.instanceMatrix.needsUpdate = true;
    armsInst.computeBoundingSphere();
    bulbsInst.instanceMatrix.needsUpdate = true;
    bulbsInst.computeBoundingSphere();
    tmb.add(polesInst, armsInst, bulbsInst);

    // Instanced Night Road Light Pools under all Third Mainland Bridge twin-arm median streetlamps
    this.ensureSharedRoadLightingResources();
    const bridgePoolInst = new THREE.InstancedMesh(
      this.roadLampPoolGeoWide!,
      this.roadLampPoolMat!,
      lampZs.length * 2
    );
    lampZs.forEach((lz, idx) => {
      const deckY = lz <= 5500 ? 6.5 : this.getSurfaceHeightAt(88.0, lz);
      this.staticStreetLampPositions.push({ x: 88.0, y: deckY + 10.4, z: lz });

      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(82.4, deckY + 0.048, lz);
      dummy.updateMatrix();
      bridgePoolInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(93.6, deckY + 0.048, lz);
      dummy.updateMatrix();
      bridgePoolInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    bridgePoolInst.instanceMatrix.needsUpdate = true;
    bridgePoolInst.computeBoundingSphere();
    bridgePoolInst.visible = this.isNightMode;
    tmb.add(bridgePoolInst);
    this.nightRoadPoolMeshes.push(bridgePoolInst);

    // Overhead Directional Bridge Gantries & 80 KM/H Regulatory Speed Limit Signs
    const bridgeGantries = [
      {
        z: 2245,
        title: '🌉 THIRD MAINLAND BRIDGE • LAGOS LAGOON',
        sub: 'SOUTHBOUND TO ADENIJI ADELE / OBALENDE / VICTORIA ISLAND • MAX 80 KM/H',
        bg: '#047857',
      },
      {
        z: 3650,
        title: '🏘️ MAKOKO WATERFRONT STILT VILLAGE (RIGHT)',
        sub: 'LAGOS LAGOON CORRIDOR • MAINTAIN 80 KM/H • NO KEKE NAPEP',
        bg: '#0f766e',
      },
      {
        z: 5360,
        title: 'LAGOS ISLAND FOOT ➔ ADENIJI ADELE / CMS MARINA / OBALENDE / VI',
        sub: 'ISLAND DESCENT AHEAD • BRANCH LEFT FOR ADENIJI ADELE & CMS MARINA',
        bg: '#1d4ed8',
      },
    ];
    bridgeGantries.forEach((g) => {
      const tex = createSignboardTexture(g.title, g.sub, g.bg);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(22.5, 3.0, 0.4),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
      );
      board.position.set(88.0, 13.8, g.z);
      tmb.add(board);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 27.6, 10), steelMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(88.0, 15.4, g.z);
      tmb.add(bar);
      [74.4, 101.6].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 9.2, 10), steelMat);
        pillar.position.set(px, 11.1, g.z);
        tmb.add(pillar);
      });
    });

    const speed80Tex = createSpeedLimitSignTexture('80');
    const speedSignMat = new THREE.MeshStandardMaterial({ map: speed80Tex, roughness: 0.4 });
    [2350, 3200, 4300, 5150].forEach((sz) => {
      [74.6, 101.4].forEach((sx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.2, 8), steelMat);
        post.position.set(sx, 8.1, sz);
        const plate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.1), speedSignMat);
        plate.position.set(sx, 9.3, sz);
        tmb.add(post, plate);
      });
    });

    // 5. SHOULDER BREAKDOWNS & PARKED LASTMA PATROL VANS
    const breakdownSpots = [
      { x: 75.7, z: 2780, kind: 'DANFO' },
      { x: 75.7, z: 4180, kind: 'CAR' },
      { x: 99.9, z: 4720, kind: 'DANFO' },
      { x: 99.9, z: 3120, kind: 'CAR' },
    ];
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
    const triangleMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
    breakdownSpots.forEach((bd, idx) => {
      const veh = bd.kind === 'DANFO'
        ? this.createProceduralDanfo(0xeab308, 'ENGINE OVERHEAT')
        : this.createProceduralLuxuryCar(idx % 2 === 0 ? 0x334155 : 0x7f1d1d);
      veh.position.set(bd.x, 6.5, bd.z);
      veh.rotation.y = bd.x < 88 ? 0.04 : Math.PI - 0.04;
      tmb.add(veh);

      // Warning triangle & cones behind stalled vehicle
      const triDir = bd.x < 88 ? -1 : 1;
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.55, 3), triangleMat);
      tri.position.set(bd.x, 6.78, bd.z + triDir * 5.2);
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 8), coneMat);
      cone1.position.set(bd.x + (bd.x < 88 ? 0.9 : -0.9), 6.84, bd.z + triDir * 3.5);
      tmb.add(tri, cone1);
    });

    // Parked LASTMA Patrol Vans on Bridge Shoulders (monitoring Keke ban & stalled traffic)
    [
      { x: 75.7, z: 2210, yaw: 0 },
      { x: 75.7, z: 5320, yaw: 0 },
      { x: 99.9, z: 3860, yaw: Math.PI },
    ].forEach((pv) => {
      const van = this.createProceduralPoliceCar();
      van.position.set(pv.x, 6.5, pv.z);
      van.rotation.y = pv.yaw;
      tmb.add(van);
    });

    // 6. MAKOKO WATERFRONT STILT VILLAGE (z = 3350..4500, x = 36..68 — RIGHT side heading South!)
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const plankWallMat = new THREE.MeshStandardMaterial({ color: 0x785233, roughness: 0.88 });
    const zincRoofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72, metalness: 0.45 });
    const houseCount = 72;
    const shackGeo = new THREE.BoxGeometry(5.4, 2.5, 4.8);
    const roofGeo = new THREE.ConeGeometry(4.2, 1.4, 4);
    const pilingGeo = new THREE.CylinderGeometry(0.13, 0.15, 3.2, 6);
    const lanternGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    this.makokoLanternMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf97316,
      emissiveIntensity: this.isNightMode ? 2.2 : 0.12,
    });

    const shacksInst = new THREE.InstancedMesh(shackGeo, plankWallMat, houseCount);
    const roofsInst = new THREE.InstancedMesh(roofGeo, zincRoofMat, houseCount);
    const pilingsInst = new THREE.InstancedMesh(pilingGeo, timberMat, houseCount * 4);
    const lanternsInst = new THREE.InstancedMesh(lanternGeo, this.makokoLanternMat, houseCount);

    for (let h = 0; h < houseCount; h++) {
      const hx = 37 + ((h * 19) % 28);
      const hz = 3365 + h * 15.5 + ((h % 3) - 1) * 3.5;
      const rotY = ((h % 5) - 2) * 0.14;
      const scaleW = 0.85 + (h % 4) * 0.12;

      dummy.position.set(hx, 0.95, hz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(scaleW, 1, scaleW);
      dummy.updateMatrix();
      shacksInst.setMatrixAt(h, dummy.matrix);

      dummy.position.set(hx, 2.85, hz);
      dummy.rotation.set(0, rotY + Math.PI * 0.25, 0);
      dummy.scale.set(scaleW, 1, scaleW);
      dummy.updateMatrix();
      roofsInst.setMatrixAt(h, dummy.matrix);

      dummy.position.set(hx + 2.5, 1.15, hz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lanternsInst.setMatrixAt(h, dummy.matrix);

      const offsets = [[-2.0, -1.8], [2.0, -1.8], [-2.0, 1.8], [2.0, 1.8]];
      offsets.forEach(([ox, oz], pIdx) => {
        dummy.position.set(hx + ox, -0.4, hz + oz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pilingsInst.setMatrixAt(h * 4 + pIdx, dummy.matrix);
      });
    }
    [shacksInst, roofsInst, pilingsInst, lanternsInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      tmb.add(inst);
    });

    // Lagoon Wooden Fishing Canoes & Cargo Barges visible from bridge
    const canoeHullMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
    const bargeMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6, metalness: 0.3 });
    for (let c = 0; c < 18; c++) {
      const isBarge = c % 5 === 0;
      const boat = new THREE.Mesh(
        isBarge ? new THREE.BoxGeometry(5.5, 1.6, 18.0) : new THREE.BoxGeometry(1.3, 0.55, 5.2),
        isBarge ? bargeMat : canoeHullMat
      );
      const bx = isBarge ? 118 + (c % 3) * 26 : 52 + (c % 4) * 5;
      const bz = 2450 + c * 170;
      boat.position.set(bx, isBarge ? -0.75 : -1.2, bz);
      boat.rotation.y = (c % 7) * 0.28;
      tmb.add(boat);
    }

    // 7. MAINLAND EXPRESSWAY TERMINUS PLAZA (z = 5375..5405, x = -14.5..14.5)
    const terminusApron = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 32), darkConcreteMat);
    terminusApron.position.set(0, 0.08, 5390);
    tmb.add(terminusApron);

    const terminusBarrier = new THREE.Mesh(
      new THREE.BoxGeometry(28.5, 1.4, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })
    );
    terminusBarrier.position.set(0, 0.72, 5378);
    tmb.add(terminusBarrier);

    const terminusSignTex = createSignboardTexture(
      '⛔ MAINLAND TERMINUS — ISLAND VIA 3RD MAINLAND BRIDGE',
      'ADENIJI ADELE, CMS MARINA, OBALENDE & VI ARE ON LAGOS ISLAND (OWORONSHOKI 2020M LEFT)',
      '#b91c1c'
    );
    const terminusSign = new THREE.Mesh(
      new THREE.BoxGeometry(23, 3.2, 0.45),
      new THREE.MeshStandardMaterial({ map: terminusSignTex, roughness: 0.35 })
    );
    terminusSign.position.set(0, 5.2, 5378);
    tmb.add(terminusSign);

    // 8. ISLAND DESCENT TO ADENIJI ADELE PLAZA, CMS MARINA WATERFRONT, OBALENDE, FALOMO & VICTORIA ISLAND + RETURN LOOP
    // Widened Island descent ramp (z = 5500..5620) fanning from bridge deck (x=74..102) to x=74..146 at Island foot
    const islandSteps = 12;
    for (let s = 0; s < islandSteps; s++) {
      const v0 = s / islandSteps;
      const v1 = (s + 1) / islandSteps;
      const z0 = 5500 + v0 * 120;
      const z1 = 5500 + v1 * 120;
      const y0 = 0.03 + (1 - (3 * v0 * v0 - 2 * v0 * v0 * v0)) * 6.47;
      const y1 = 0.03 + (1 - (3 * v1 * v1 - 2 * v1 * v1 * v1)) * 6.47;
      const dz = z1 - z0;
      const dy = y1 - y0;
      const segLen = Math.hypot(dz, dy) + 0.45;
      const w0 = 28 + v0 * 44;
      const segGroup = new THREE.Group();
      segGroup.position.set(88 + v0 * 22, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      segGroup.rotation.x = -Math.atan2(dy, dz);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w0, 0.85, segLen), roadMat);
      deck.position.y = -0.425;
      segGroup.add(deck);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.05, segLen), concreteMat);
      leftWall.position.set(-w0 * 0.5 + 0.4, 0.48, 0);
      segGroup.add(leftWall);
      if (s <= 8) {
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.05, segLen), concreteMat);
        rightWall.position.set(w0 * 0.5 - 0.4, 0.48, 0);
        segGroup.add(rightWall);
      }
      tmb.add(segGroup);
    }

    // Lagos Island Adeniji Adele Interchange Plaza (z = 5595..5675, x = 102..156)
    const adenijiPlaza = new THREE.Mesh(new THREE.BoxGeometry(56, 0.6, 82), roadMat);
    adenijiPlaza.position.set(129, -0.27, 5635);
    tmb.add(adenijiPlaza);

    const adenijiIslandGantryTex = createSignboardTexture(
      'ADENIJI ADELE (LAGOS ISLAND) ➔ CMS MARINA JETTY',
      'ADENIJI STOP (LEFT) • CONTINUE SOUTH ALONG MARINA WATERFRONT FOR CMS & BROAD STREET',
      '#047857'
    );
    const adenijiIslandGantry = new THREE.Mesh(
      new THREE.BoxGeometry(26, 2.8, 0.4),
      new THREE.MeshStandardMaterial({ map: adenijiIslandGantryTex, roughness: 0.35 })
    );
    adenijiIslandGantry.position.set(128, 7.2, 5610);
    tmb.add(adenijiIslandGantry);

    // CMS Marina Waterfront Spur & Broad Street Connector (z = 5670..5835, x = 120..166)
    const cmsMarinaRoad = new THREE.Mesh(new THREE.BoxGeometry(46, 0.6, 166), roadMat);
    cmsMarinaRoad.position.set(143, -0.27, 5753);
    tmb.add(cmsMarinaRoad);

    // VI <-> CMS Cross-Link Plaza (z = 5805..5838, x = 102..166)
    const cmsViCrossLink = new THREE.Mesh(new THREE.BoxGeometry(64, 0.6, 34), roadMat);
    cmsViCrossLink.position.set(134, -0.27, 5821);
    tmb.add(cmsViCrossLink);

    // Broad Street & CMS Financial District Skyscrapers along East Marina Skyline (x = 176..196)
    const cmsTowers = [
      { z: 5625, x: 174, w: 18, h: 36, d: 30, name: 'ADENIJI EXCHANGE HOUSE', accent: '#047857' },
      { z: 5710, x: 182, w: 20, h: 48, d: 32, name: 'UBA HOUSE • MARINA BROAD ST', accent: '#b91c1c' },
      { z: 5755, x: 184, w: 22, h: 54, d: 34, name: 'CMS MARINA TOWER • LAGOS', accent: '#1d4ed8' },
      { z: 5805, x: 180, w: 20, h: 42, d: 30, name: 'MARINA CENTRAL PLAZA', accent: '#b45309' },
    ];
    cmsTowers.forEach((tw) => {
      const fTex = createBuildingFacadeTexture(tw.name, tw.accent);
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(tw.w, tw.h, tw.d),
        new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45 })
      );
      b.position.set(tw.x, tw.h * 0.5, tw.z);
      tmb.add(b);
    });

    // CMS Marina Lagoon Ferry Jetty & Boats beside Seawall (x = 166..182, z = 5740..5790)
    const jettyDeck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.35, 36), concreteMat);
    jettyDeck.position.set(170, 0.15, 5765);
    tmb.add(jettyDeck);
    [5750, 5782].forEach((fz) => {
      const ferry = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 13.0), bargeMat);
      ferry.position.set(179, -0.75, fz);
      tmb.add(ferry);
    });

    [5620, 5665, 5715, 5765, 5810].forEach((mz) => {
      this.addStreetLampFixture(tmb, 163.5, 0.03, mz, -1, 152.0, mz, true, { x: 152.0, y: 10.0, z: mz });
    });

    // Obalende Exit Plaza Ground Deck (z = 5620..5715, x = 74..116)
    const obalendeGround = new THREE.Mesh(new THREE.BoxGeometry(44, 0.6, 98), roadMat);
    obalendeGround.position.set(96, -0.27, 5668);
    tmb.add(obalendeGround);

    const obalendeSignTex = createSignboardTexture(
      'OBALENDE ISLAND PLAZA • IKOYI LINK',
      'OBALENDE BUS STOP (LEFT) • CONTINUE SOUTH OVER FALOMO BRIDGE TO VICTORIA ISLAND',
      '#0369a1'
    );
    const obalendeGantry = new THREE.Mesh(
      new THREE.BoxGeometry(26, 2.8, 0.4),
      new THREE.MeshStandardMaterial({ map: obalendeSignTex, roughness: 0.35 })
    );
    obalendeGantry.position.set(92, 7.2, 5630);
    tmb.add(obalendeGantry);

    // Falomo Canal Arched Bridge (z = 5715..5805, 9 segments following sin curve)
    const falomoSteps = 10;
    for (let s = 0; s < falomoSteps; s++) {
      const f0 = s / falomoSteps;
      const f1 = (s + 1) / falomoSteps;
      const z0 = 5715 + f0 * 90;
      const z1 = 5715 + f1 * 90;
      const y0 = 0.03 + Math.sin(f0 * Math.PI) * 2.35;
      const y1 = 0.03 + Math.sin(f1 * Math.PI) * 2.35;
      const dz = z1 - z0;
      const dy = y1 - y0;
      const segGroup = new THREE.Group();
      segGroup.position.set(88.0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      segGroup.rotation.x = -Math.atan2(dy, dz);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.9, Math.hypot(dz, dy) + 0.3), roadMat);
      deck.position.y = -0.45;
      segGroup.add(deck);
      [-13.6, 13.6].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, dz + 0.3), concreteMat);
        rail.position.set(rx, 0.48, 0);
        segGroup.add(rail);
      });
      tmb.add(segGroup);
    }

    // Victoria Island Boulevard (z = 5805..5960, x = 74..136)
    const viGround = new THREE.Mesh(new THREE.BoxGeometry(64, 0.6, 158), roadMat);
    viGround.position.set(105, -0.27, 5882);
    tmb.add(viGround);

    // Marina / Broad St / TBS / Onikan / Kings College / Sandgrouse / Sura East Loop (z = 5835..6382, x = 120..166)
    const marinaSouthExt = new THREE.Mesh(new THREE.BoxGeometry(46, 0.6, 548), roadMat);
    marinaSouthExt.position.set(143, -0.27, 6109);
    tmb.add(marinaSouthExt);

    // Sura / Onikan Cross-Link joining Marina East Loop back to Island Main Expressway (z = 6338..6382, x = 74..166)
    const suraCrossLink = new THREE.Mesh(new THREE.BoxGeometry(92, 0.6, 44), roadMat);
    suraCrossLink.position.set(120, -0.27, 6360);
    tmb.add(suraCrossLink);

    // Tafawa Balewa Square (TBS) & Onikan Stadium Landmark Towers along East Marina
    const tbsTowers = [
      { z: 5985, x: 178, w: 20, h: 32, d: 46, name: 'TAFAWA BALEWA SQUARE (TBS) • LAGOS', accent: '#15803d' },
      { z: 6085, x: 182, w: 24, h: 24, d: 44, name: 'ONIKAN STADIUM • NATIONAL MUSEUM', accent: '#0284c7' },
      { z: 6190, x: 178, w: 18, h: 28, d: 38, name: 'KINGS COLLEGE • RACE COURSE', accent: '#b45309' },
      { z: 6295, x: 178, w: 20, h: 22, d: 40, name: 'SANDGROUSE MARKET • SURA BRIDGE', accent: '#b91c1c' },
    ];
    tbsTowers.forEach((tw) => {
      const fTex = createBuildingFacadeTexture(tw.name, tw.accent);
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(tw.w, tw.h, tw.d),
        new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.48 })
      );
      b.position.set(tw.x, tw.h * 0.5, tw.z);
      tmb.add(b);
    });

    // Victoria Island -> Ikoyi -> Lekki Phase 1 -> Chevron -> Ajah 6-Lane Expressway (z = 5940..9360, x = 74..102)
    const islandExpressLen = 3420;
    const islandExpressCenterZ = 5940 + islandExpressLen * 0.5;
    const islandExpressDeck = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.6, islandExpressLen), roadMat);
    islandExpressDeck.position.set(88.0, -0.27, islandExpressCenterZ);
    islandExpressDeck.receiveShadow = true;
    tmb.add(islandExpressDeck);

    // Ajah Jubilee Bridge Return Loop Plaza (z = 9340..9460, x = 74..122)
    const ajahReturnPlaza = new THREE.Mesh(new THREE.BoxGeometry(50, 0.6, 122), roadMat);
    ajahReturnPlaza.position.set(98, -0.27, 9400);
    tmb.add(ajahReturnPlaza);

    // Continuous Central Median Barrier across VI–Lekki–Ajah (ends at z = 9325 so Ajah Return Loop is wide open!)
    const viMedian = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 85), concreteMat);
    viMedian.position.set(88.0, 0.25, 5884);
    const lekkiMedianA = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 390), concreteMat);
    lekkiMedianA.position.set(88.0, 0.25, 6140);
    const lekkiMedianB = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 2940), concreteMat);
    lekkiMedianB.position.set(88.0, 0.25, 7855);
    tmb.add(viMedian, lekkiMedianA, lekkiMedianB);

    // Instanced white dashed lane markings along VI–Lekki–Ajah Expressway (z = 5945..9345)
    const islDashXs = [78.0, 81.2, 84.4, 91.6, 94.8, 98.0];
    const islDashStepZ = 16;
    const islDashPerLane = Math.floor(islandExpressLen / islDashStepZ);
    const islDashInst = new THREE.InstancedMesh(dashGeo, whiteLineMat, islDashXs.length * islDashPerLane);
    let islDashIdx = 0;
    for (const lx of islDashXs) {
      for (let dz = 5950; dz < 9340 && islDashIdx < islDashXs.length * islDashPerLane; dz += islDashStepZ) {
        dummy.position.set(lx, 0.042, dz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        islDashInst.setMatrixAt(islDashIdx++, dummy.matrix);
      }
    }
    islDashInst.count = islDashIdx;
    islDashInst.instanceMatrix.needsUpdate = true;
    islDashInst.computeBoundingSphere();
    tmb.add(islDashInst);

    // Instanced Twin-Arm Streetlights & Night Pools along VI–Lekki–Ajah (z = 5940..9320)
    const islLampZs: number[] = [];
    for (let lz = 5940; lz <= 9320; lz += 48) islLampZs.push(lz);
    const islPolesInst = new THREE.InstancedMesh(poleGeo, steelMat, islLampZs.length);
    const islArmsInst = new THREE.InstancedMesh(armGeo, steelMat, islLampZs.length);
    const islBulbsInst = new THREE.InstancedMesh(bulbGeo, this.bridgeMedianLightBulbMat, islLampZs.length * 2);
    const islPoolsInst = new THREE.InstancedMesh(this.roadLampPoolGeoWide!, this.roadLampPoolMat!, islLampZs.length * 2);
    islLampZs.forEach((lz, idx) => {
      this.staticStreetLampPositions.push({ x: 88.0, y: 10.4, z: lz });
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(88.0, 5.6, lz);
      dummy.updateMatrix();
      islPolesInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(88.0, 10.85, lz);
      dummy.updateMatrix();
      islArmsInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(85.0, 10.72, lz);
      dummy.updateMatrix();
      islBulbsInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(91.0, 10.72, lz);
      dummy.updateMatrix();
      islBulbsInst.setMatrixAt(idx * 2 + 1, dummy.matrix);

      dummy.position.set(82.4, 0.048, lz);
      dummy.updateMatrix();
      islPoolsInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(93.6, 0.048, lz);
      dummy.updateMatrix();
      islPoolsInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    [islPolesInst, islArmsInst, islBulbsInst, islPoolsInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      tmb.add(inst);
    });
    islPoolsInst.visible = this.isNightMode;
    this.nightRoadPoolMeshes.push(islPoolsInst);

    // Lekki Phase 1 Toll Plaza Overhead Canopy & Gantry (z = 7350) + District Skyscrapers
    const lekkiTollTex = createSignboardTexture(
      '🚧 LEKKI PHASE 1 TOLL PLAZA • ADMIRALTY LINK',
      'VI • ADMIRALTY WAY • IKATE ELEGUSHI • CHEVRON • AJAH EXPRESSWAY',
      '#0369a1'
    );
    const lekkiCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(30, 1.4, 7.5),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    lekkiCanopy.position.set(88, 7.2, 7350);
    const lekkiTollBoard = new THREE.Mesh(
      new THREE.BoxGeometry(26, 2.4, 0.4),
      new THREE.MeshStandardMaterial({ map: lekkiTollTex, roughness: 0.25 })
    );
    lekkiTollBoard.position.set(88, 7.5, 7346);
    tmb.add(lekkiCanopy, lekkiTollBoard);
    [74.4, 88.0, 101.6].forEach((px) => {
      const tp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.0, 4.2), concreteMat);
      tp.position.set(px, 3.5, 7350);
      tmb.add(tp);
    });

    // Iconic VI, Lekki & Chevron Commercial Towers flanking the Island Expressway
    const viLekkiBuildings = [
      { z: 6520, x: 118, w: 22, h: 38, d: 36, name: 'ADEOLA ODEKU TOWER • VI', accent: '#1d4ed8' },
      { z: 6820, x: 120, w: 24, h: 42, d: 38, name: 'EKO ATLANTIC • BAR BEACH', accent: '#0284c7' },
      { z: 7160, x: 118, w: 22, h: 30, d: 42, name: 'LANDMARK CENTRE • ONIRU', accent: '#047857' },
      { z: 7520, x: 120, w: 22, h: 26, d: 40, name: 'ADMIRALTY WAY • LEKKI PH 1', accent: '#b45309' },
      { z: 8060, x: 120, w: 24, h: 24, d: 44, name: 'SPAR / CHISCO PLAZA • LEKKI', accent: '#dc2626' },
      { z: 8560, x: 120, w: 22, h: 22, d: 38, name: 'IGBO EFON • AGUNGI MALL', accent: '#7c3aed' },
      { z: 9010, x: 120, w: 24, h: 28, d: 42, name: 'CHEVRON HQ • CONSERVATION', accent: '#0369a1' },
      { z: 9280, x: 132, w: 26, h: 24, d: 46, name: 'AJAH JUBILEE TERMINAL PLAZA', accent: '#15803d' },
    ];
    viLekkiBuildings.forEach((vb) => {
      const fTex = createBuildingFacadeTexture(vb.name, vb.accent);
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(vb.w, vb.h, vb.d),
        new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45 })
      );
      b.position.set(vb.x, vb.h * 0.5, vb.z);
      tmb.add(b);
    });

    // Return Loop Turnaround Sign & Painted U-Turn Gantry at Ajah (z = 9448)
    const returnSignTex = createSignboardTexture(
      '↩ AJAH JUBILEE RETURN LOOP ➔ VI / 3RD MAINLAND / MAINLAND',
      'U-TURN AROUND AJAH PLAZA TO MERGE NORTHBOUND FOR LEKKI, VI, OBALENDE & IKEJA',
      '#b45309'
    );
    const returnGantry = new THREE.Mesh(
      new THREE.BoxGeometry(34, 3.0, 0.4),
      new THREE.MeshStandardMaterial({ map: returnSignTex, roughness: 0.35 })
    );
    returnGantry.position.set(98, 7.2, 9448);
    tmb.add(returnGantry);

    // Eko Hotel & Suites Iconic Illuminated Tower on Victoria Island (+X side at x = 145, z = 5860)
    const ekoTex = createBuildingFacadeTexture('EKO HOTEL & SUITES • VICTORIA ISLAND', '#0f766e');
    const ekoTower = new THREE.Mesh(
      new THREE.BoxGeometry(22, 34, 48),
      new THREE.MeshStandardMaterial({ map: ekoTex, roughness: 0.45 })
    );
    ekoTower.position.set(145, 17, 5860);
    tmb.add(ekoTower);

    const ekoBannerTex = createSignboardTexture(
      '🏨 EKO HOTEL & SUITES • VICTORIA ISLAND',
      'FALOMO • ADETOKUNBO ADEMOLA BOULEVARD • ISLAND HUB',
      '#047857'
    );
    const ekoBanner = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.2, 24),
      new THREE.MeshStandardMaterial({ map: ekoBannerTex, roughness: 0.3 })
    );
    ekoBanner.position.set(133.7, 7.5, 5860);
    tmb.add(ekoBanner);

    // Coastal Island Palm Trees along VI, Lekki & Ajah Curbs (Instanced!)
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const palmTrunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 6.2, 7);
    const palmCrownGeo = new THREE.ConeGeometry(2.3, 2.8, 7);
    const palmSpots: Array<{ x: number; z: number }> = [];
    for (let pz = 5980; pz <= 9360; pz += 65) {
      if (Math.abs(pz - 6120) > 22 && Math.abs(pz - 7680) > 22) {
        palmSpots.push({ x: 103.5, z: pz });
      }
      palmSpots.push({ x: 72.5, z: pz });
    }
    const palmTrunksInst = new THREE.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmSpots.length);
    const palmCrownsInst = new THREE.InstancedMesh(palmCrownGeo, palmLeafMat, palmSpots.length);
    palmSpots.forEach((ps, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(ps.x, 3.1, ps.z);
      dummy.updateMatrix();
      palmTrunksInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(ps.x, 6.6, ps.z);
      dummy.updateMatrix();
      palmCrownsInst.setMatrixAt(idx, dummy.matrix);
    });
    [palmTrunksInst, palmCrownsInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      tmb.add(inst);
    });

    // Obalende Exit Plaza, Marina & Ajah Loop Floodlights
    [5635, 5670, 5705].forEach((oz) => {
      this.addStreetLampFixture(tmb, 114.5, 0.03, oz, -1, 108.0, oz, true, { x: 108.0, y: 10.0, z: oz });
    });
    [5870, 5940, 6030, 6130, 6230, 6330].forEach((mz) => {
      this.addStreetLampFixture(tmb, 163.5, 0.03, mz, -1, 152.0, mz, true, { x: 152.0, y: 10.0, z: mz });
    });
    this.addStreetLampFixture(tmb, 102.0, 0.03, 9446, 0, 102.0, 9420, true, { x: 102.0, y: 10.0, z: 9420 });

    this.scene.add(tmb);
    this.thirdMainlandGroup = tmb;
  }

  /**
   * STARTING LAGOS DANFO MOTOR PARK (BUS GARAGE TERMINAL)
   * Player spawns parked in Departure Bay 02 (-19.5, 0) and drives forward + steers LEFT
   * through the Motor Park Exit Gate onto the main expressway!
   */
  private buildBusPark() {
    const park = new THREE.Group();
    park.position.set(0, 0, 0);

    // 1. Concrete Tarmac Yard on right-hand side of expressway (-X is right side when looking down +Z)
    const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88, metalness: 0.05 });
    const tarmac = new THREE.Mesh(new THREE.BoxGeometry(22, 0.06, 85), tarmacMat);
    tarmac.position.set(-24.5, 0.03, 12);
    park.add(tarmac);

    // Smooth Asphalt Driveway Merge Apron connecting Park to Expressway
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 42), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-14.5, 0.02, 22);
    park.add(apron);

    // 2. Yellow Painted Parking Bays & Departure Lane Striping
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenGlowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    // Parking bay dividers
    [-14, -4, 6, 16].forEach((bz) => {
      const bayLine = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 0.2), lineMat);
      bayLine.rotation.x = -Math.PI / 2;
      bayLine.position.set(-26.0, 0.07, bz);
      park.add(bayLine);
    });

    // Player Starting Bay Frame (Bay 02 centered at x = -20.4, z = 0, clear of platform & sign)
    [-22.1, -18.7].forEach((bx) => {
      const sideStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 7.5), greenGlowMat);
      sideStripe.rotation.x = -Math.PI / 2;
      sideStripe.position.set(bx, 0.07, 0);
      park.add(sideStripe);
    });

    // Directional Exit Arrows / Chevrons guiding player forward and LEFT out the Exit Gate onto Expressway
    const chevronWaypoints: [number, number, number][] = [
      [-20.4, 7, 0],
      [-19.8, 13, 0.15],
      [-18.2, 19, 0.45],
      [-16.6, 24, 0.75],
      [-14.4, 28, 0.95],
      [-11.8, 32, 0.65],
    ];
    chevronWaypoints.forEach(([cx, cz, rotY], idx) => {
      const chev = new THREE.Mesh(
        new THREE.ConeGeometry(0.75, 1.8, 3),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xfacc15 : 0x4ade80 })
      );
      chev.rotation.x = Math.PI / 2;
      chev.rotation.z = -rotY;
      chev.position.set(cx, 0.09, cz);
      park.add(chev);
    });

    // 3. Grand Motor Park Exit Archway Gate (at driveway exit x = -15.2, z = 14..36)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4, metalness: 0.3 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    [14, 36].forEach((gz) => {
      const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.2, 0.8), pillarMat);
      pCol.position.set(-15.2, 3.1, gz);
      park.add(pCol);
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 1.1), trimMat);
      pBase.position.set(-15.2, 0.6, gz);
      park.add(pBase);
    });

    // Overhead Archway Signboard facing the player inside the park
    const gateSignTex = createSignboardTexture('IKEJA CENTRAL DANFO PARK', 'EXIT TO EXPRESSWAY ➔ DRIVE SAFE', '#15803d');
    const gateBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 2.0, 23.5),
      new THREE.MeshStandardMaterial({ map: gateSignTex, roughness: 0.3 })
    );
    gateBeam.position.set(-15.2, 5.8, 25);
    park.add(gateBeam);

    // Second Overhead Signboard directly in front of player's starting bay (outer left post only; right edge rests cleanly on -15.2 gate pillar)
    const frontExitSignTex = createSignboardTexture('⬅ EXPRESSWAY EXIT GATE', 'STEER LEFT TO MERGE ONTO HIGHWAY', '#ca8a04');
    const frontExitBoard = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 1.8, 0.3),
      new THREE.MeshStandardMaterial({ map: frontExitSignTex, roughness: 0.3 })
    );
    frontExitBoard.position.set(-19.4, 4.8, 36);
    park.add(frontExitBoard);
    const frontLeftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.8), pillarMat);
    frontLeftPost.position.set(-23.4, 2.4, 36);
    park.add(frontLeftPost);

    // 4. Parked Fellow Danfo Buses & Keke Napep in Adjacent Terminal Bays
    const parkedDanfo1 = this.createProceduralDanfo(0xfacc15, 'GOD DEY');
    parkedDanfo1.position.set(-25.5, 0.06, -9);
    parkedDanfo1.rotation.y = 0.25;
    park.add(parkedDanfo1);

    const parkedDanfo2 = this.createProceduralDanfo(0xf59e0b, 'NO KING AS GOD');
    parkedDanfo2.position.set(-25.5, 0.06, 1);
    parkedDanfo2.rotation.y = 0.22;
    park.add(parkedDanfo2);

    const parkedDanfo3 = this.createProceduralDanfo(0xeab308, 'OSHODI EXPRESS');
    parkedDanfo3.position.set(-25.5, 0.06, 11);
    parkedDanfo3.rotation.y = 0.2;
    park.add(parkedDanfo3);

    const parkedBehind = this.createProceduralDanfo(0xfacc15, 'LAGOS HUSTLER');
    parkedBehind.position.set(-25.5, 0.06, -18);
    parkedBehind.rotation.y = 0.22;
    park.add(parkedBehind);

    const parkedKeke = this.createProceduralKeke('BLESSING');
    parkedKeke.position.set(-25.5, 0.06, 21);
    parkedKeke.rotation.y = 0.4;
    park.add(parkedKeke);

    // 4b. Brother Chinedu's Delivered Rustic Danfo (Spawns here after player completes Keke trip & goes home)
    const chineduDanfo = this.createProceduralDanfo(0xfacc15, 'CHINEDU WORK & PAY');
    chineduDanfo.position.set(-19.5, 0.06, 5.2);
    chineduDanfo.rotation.y = 0.04;
    const danfoTagCanvas = document.createElement('canvas');
    danfoTagCanvas.width = 420;
    danfoTagCanvas.height = 96;
    const dtCtx = danfoTagCanvas.getContext('2d');
    if (dtCtx) {
      dtCtx.fillStyle = 'rgba(12, 10, 9, 0.9)';
      dtCtx.beginPath();
      dtCtx.roundRect(6, 6, 408, 84, 16);
      dtCtx.fill();
      dtCtx.lineWidth = 4;
      dtCtx.strokeStyle = '#facc15';
      dtCtx.stroke();
      dtCtx.textAlign = 'center';
      dtCtx.fillStyle = '#facc15';
      dtCtx.font = 'bold 26px sans-serif';
      dtCtx.fillText('🚐 YOUR RUSTIC DANFO READY!', 210, 40);
      dtCtx.fillStyle = '#34d399';
      dtCtx.font = 'bold 20px monospace';
      dtCtx.fillText('WALK CLOSE & PRESS [E] TO DRIVE', 210, 72);
    }
    const danfoTagTex = new THREE.CanvasTexture(danfoTagCanvas);
    const danfoTagSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: danfoTagTex, transparent: true, depthTest: false })
    );
    danfoTagSprite.position.set(0, 3.6, 0);
    danfoTagSprite.scale.set(4.8, 1.1, 1);
    chineduDanfo.add(danfoTagSprite);
    chineduDanfo.visible = this.danfoSpawnedAtBusStop && this.currentBusId !== 'RUSTIC_VAN';
    park.add(chineduDanfo);
    this.spawnedRusticDanfoGroup = chineduDanfo;

    // 5. Motor Park Dispatch Shed, Union Ticket Booth & Waiting Shelter
    const shedRoof = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.35, 38),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 })
    );
    shedRoof.position.set(-30.8, 4.2, 2);
    park.add(shedRoof);

    const terminalBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 4.0, 36),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
    );
    terminalBuilding.position.set(-32.5, 2.0, 2);
    park.add(terminalBuilding);

    const unionSignTex = createSignboardTexture('NURTW MOTOR PARK TERMINAL', 'TICKETS • DISPATCH • WAYBILL OFFICE', '#b45309');
    const unionSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 1.6, 18),
      new THREE.MeshStandardMaterial({ map: unionSignTex })
    );
    unionSign.position.set(-28.2, 4.4, 2);
    park.add(unionSign);

    // 6. 🚏 Starting Bus Stop & Passenger Boarding Platform (Bay 02 - Strictly inside curb bounds z = -12..+10 so Exit Gate z >= 12 is 100% clear!)
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
    const safetyYellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 22), platformMat);
    platform.position.set(-16.3, 0.11, -1);
    park.add(platform);

    const platformSafetyEdge = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 22), safetyYellowMat);
    platformSafetyEdge.rotation.x = -Math.PI / 2;
    platformSafetyEdge.position.set(-17.28, 0.228, -1);
    park.add(platformSafetyEdge);

    // Protective Steel Curb Bollards keeping boarding passengers safely behind the platform edge
    const bollardGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10);
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
    const bollardBandMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    [-10.5, -6.5, -2.5, 1.5, 5.5, 9.2].forEach((bz) => {
      const bollard = new THREE.Mesh(bollardGeo, bollardMat);
      bollard.position.set(-17.2, 0.67, bz);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 10), bollardBandMat);
      band.position.set(-17.2, 0.96, bz);
      park.add(bollard, band);
    });

    // Sleek Modern Departure Canopy over Bay 02
    const bayCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 17),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
    );
    bayCanopy.position.set(-16.1, 3.65, -1);
    park.add(bayCanopy);
    const bayLedStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 16.4),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bayLedStrip.position.set(-16.4, 3.55, -1);
    park.add(bayLedStrip);
    [-8.5, -1, 6.5].forEach((pz) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 3.55, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 })
      );
      col.position.set(-15.4, 1.85, pz);
      park.add(col);
    });

    // Waiting Benches & Departure Sign
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    [-6, 0, 6].forEach((bz) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 2.6), benchMat);
      bench.position.set(-15.8, 0.45, bz);
      park.add(bench);
    });

    const platformSignTex = createSignboardTexture('🚏 DEPARTURE BAY 02', 'CMS MARINA • OSHODI • MARYLAND (ENTER WITH CHANGE)', '#15803d');
    const platformSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.35, 11),
      new THREE.MeshStandardMaterial({ map: platformSignTex })
    );
    platformSign.position.set(-15.4, 3.85, -1);
    park.add(platformSign);

    // 7. Lively 3D Nigerian Commuters Waiting Strictly on the Raised Bay 02 Platform (Exit Corridor z = 11..42 100% CLEAR!)
    const startingCommuters = [
      { role: 'Market Woman (Mama Nkechi)', isWoman: true, outfitColor: 0x16a34a, capColor: 0xfacc15, hasBasket: true, waving: true, x: -16.6, z: -0.6, rotY: 0.0 },
      { role: 'Conductor Tout (Segun)', isWoman: false, outfitColor: 0xfacc15, capColor: 0x09090b, waving: true, x: -16.75, z: 1.2, rotY: 0.05 },
      { role: 'Corporate Worker (Emeka)', isWoman: false, outfitColor: 0xf8fafc, pantsColor: 0x1e3a8a, hasBriefcase: true, waving: true, x: -16.55, z: 2.9, rotY: -0.1 },
      { role: 'VIP Mama (Sister Blessing)', isWoman: true, outfitColor: 0x9333ea, capColor: 0xec4899, hasBag: true, waving: true, x: -16.6, z: 4.7, rotY: 0.1 },
      { role: 'Student (Tunde Campus)', isWoman: false, outfitColor: 0xdc2626, capColor: 0x18181b, waving: true, x: -16.7, z: 6.8, rotY: -0.15 },
      { role: 'Market Trader (Iya Moria)', isWoman: true, outfitColor: 0xea580c, capColor: 0x15803d, hasBasket: true, waving: true, x: -16.45, z: 8.6, rotY: 0.12 },
      { role: 'Tech Buyer (Chinedu)', isWoman: false, outfitColor: 0x0284c7, hasBriefcase: true, x: -16.55, z: -3.4, rotY: 0.2 },
      { role: 'Market Matron (Iya Risi)', isWoman: true, outfitColor: 0xca8a04, capColor: 0x16a34a, hasBag: true, x: -16.45, z: -6.2, rotY: 0.2 },
      { role: 'Elderly Commuter (Pa Johnson)', isWoman: false, outfitColor: 0x334155, pantsColor: 0x0f172a, x: -15.9, z: -8.6, rotY: 0.25 },
      { role: 'Youth Corp Member (Corper Bisi)', isWoman: true, outfitColor: 0x15803d, capColor: 0x15803d, hasBag: true, waving: true, x: -16.0, z: 3.9, rotY: -0.1 },
    ];

    startingCommuters.forEach((c) => {
      const commuter = this.createProceduralCommuter(c);
      commuter.position.set(c.x, 0.22, c.z);
      commuter.rotation.y = c.rotY - Math.PI / 2;
      park.add(commuter);
    });

    // Piles of passenger luggage & yam baskets safely behind platform bench line
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    [-4.5, 2, 7.6].forEach((lz) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.75), crateMat);
      crate.position.set(-15.75, 0.47, lz);
      park.add(crate);
    });

    // Perimeter low concrete wall at back & far end of park (leaving z=11..42 exit wide open)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 1.1, 0.6), wallMat);
    backWall.position.set(-24.5, 0.55, -24);
    park.add(backWall);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(18, 1.1, 0.6), wallMat);
    frontWall.position.set(-24.5, 0.55, 46);
    park.add(frontWall);

    const curbWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 34), wallMat);
    curbWall.position.set(-15.1, 0.45, -6.5);
    park.add(curbWall);

    // Motor Park Yard Floodlights so Departure Bay & Merge Gate are well lit at night
    [-12, 8, 28].forEach((pz) => {
      this.addStreetLampFixture(park, -33.5, 0.06, pz, 1, -24.5, pz, true, { x: -24.5, y: 10.0, z: pz });
    });

    this.scene.add(park);
  }

  private createProceduralPoliceOfficer(pose: 'GUARD' | 'SALUTE' | 'PATROL' = 'GUARD'): THREE.Group {
    const officer = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.78 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65 });
    const darkTrouserMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.3 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.5 });

    // Boots & Trousers
    [-0.095, 0.095].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.76, 0.17), darkTrouserMat);
      leg.position.set(lx, 0.46, 0);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.23), bootMat);
      boot.position.set(lx, 0.06, 0.03);
      officer.add(leg, boot);
    });

    // Navy Uniform Torso + White Duty Belt + Gold Badge & Buttons
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.25), navyMat);
    torso.position.set(0, 1.14, 0);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.27), beltMat);
    belt.position.set(0, 0.88, 0);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.03), goldMat);
    buckle.position.set(0, 0.88, 0.14);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), goldMat);
    badge.position.set(-0.11, 1.31, 0.13);
    [-0.17, 0.17].forEach((epX) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.18), goldMat);
      ep.position.set(epX, 1.45, 0);
      officer.add(ep);
    });
    officer.add(torso, belt, buckle, badge);

    // Head & NPF Peaked Officer Cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), skinMat);
    head.position.set(0, 1.59, 0);
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.15, 0.1, 12), navyMat);
    capCrown.position.set(0, 1.73, 0);
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.04, 12), goldMat);
    capBand.position.set(0, 1.67, 0);
    const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.14), bootMat);
    capVisor.position.set(0, 1.66, 0.11);
    const capCrest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), goldMat);
    capCrest.position.set(0, 1.73, 0.16);
    officer.add(head, capCrown, capBand, capVisor, capCrest);

    // Arms
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.12), navyMat);
    armL.position.set(-0.27, 1.14, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.12), navyMat);
    if (pose === 'SALUTE') {
      armR.position.set(0.25, 1.46, 0.1);
      armR.rotation.x = -2.1;
      armR.rotation.z = 0.35;
    } else if (pose === 'PATROL') {
      armR.position.set(0.27, 1.18, 0.12);
      armR.rotation.x = -0.55;
    } else {
      armR.position.set(0.27, 1.14, 0);
    }
    officer.add(armL, armR);

    return officer;
  }

  /**
   * 3D NIGERIA POLICE FORCE · KIRIKIRI DIVISION & CORRECTIONAL COMPOUND (+X SIDE, z = -22 .. +34)
   * Story Mode spawns the Keke Napep cleanly inside this police/prison courtyard at (21.5, 2.0),
   * facing the open steel gates onto the expressway (NO passengers allowed during Story Mode).
   */
  private buildJailHouse() {
    this.jailStationStrobes = [];
    const jail = new THREE.Group();
    jail.position.set(0, 0, 0);

    // 1. Concrete Police Courtyard Slab (top Y = 0.06, matching getSurfaceHeightAt)
    const yardMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88, metalness: 0.05 });
    const yard = new THREE.Mesh(new THREE.BoxGeometry(20, 0.06, 58), yardMat);
    yard.position.set(24.5, 0.03, 6);
    jail.add(yard);

    // Painted White Parking Bay Lines inside compound (clear of exit path)
    const bayLineMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    [-9.5, 17.5].forEach((bayZ) => {
      [-1.5, 1.5].forEach((dz) => {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.12), bayLineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(24.8, 0.064, bayZ + dz);
        jail.add(line);
      });
    });

    // Smooth Exit Drive-Out Apron connecting Station Gate (z = 10..33) to Expressway
    const exitApron = new THREE.Mesh(
      new THREE.PlaneGeometry(6.0, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86 })
    );
    exitApron.rotation.x = -Math.PI / 2;
    exitApron.position.set(14.8, 0.02, 21.5);
    jail.add(exitApron);

    // Painted Green Exit Lane Markers guiding player from (21.5, 2.0) out the Station Gate
    const exitGuidePoints: [number, number, number][] = [
      [21.5, 7, 0],
      [20.6, 13, -0.25],
      [18.8, 18.5, -0.55],
      [16.2, 23, -0.82],
      [13.4, 27, -0.6],
    ];
    exitGuidePoints.forEach(([gx, gz, rotY], idx) => {
      const chev = new THREE.Mesh(
        new THREE.ConeGeometry(0.7, 1.6, 3),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x22c55e : 0xfacc15 })
      );
      chev.rotation.x = Math.PI / 2;
      chev.rotation.z = -rotY;
      chev.position.set(gx, 0.08, gz);
      jail.add(chev);
    });

    // 2. Police Station Perimeter Wall (White upper with Police Navy & Yellow base band)
    const wallWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.82 });
    const policeNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
    const policeGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.35 });

    // Back wall (z = -21)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 4.2, 0.8), wallWhiteMat);
    backWall.position.set(24.5, 2.1, -21);
    const backBand = new THREE.Mesh(new THREE.BoxGeometry(20.1, 1.2, 0.86), policeNavyMat);
    backBand.position.set(24.5, 0.65, -21);
    jail.add(backWall, backBand);

    // Front perimeter wall (z = 34)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(19, 4.2, 0.8), wallWhiteMat);
    frontWall.position.set(24.8, 2.1, 34);
    const frontBand = new THREE.Mesh(new THREE.BoxGeometry(19.1, 1.2, 0.86), policeNavyMat);
    frontBand.position.set(24.8, 0.65, 34);
    jail.add(frontWall, frontBand);

    // Expressway-facing wall south of exit gate (z = -21..10)
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 31), wallWhiteMat);
    westWall.position.set(14.8, 2.1, -5.5);
    const westNavyBand = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.25, 31.1), policeNavyMat);
    westNavyBand.position.set(14.8, 0.68, -5.5);
    const westGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 31.1), policeGoldMat);
    westGoldTrim.position.set(14.8, 1.42, -5.5);
    jail.add(westWall, westNavyBand, westGoldTrim);

    const westWire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 31, 10), wireMat);
    westWire.rotation.x = Math.PI / 2;
    westWire.position.set(14.8, 4.45, -5.5);
    jail.add(westWire);

    const backWire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 20, 10), wireMat);
    backWire.rotation.z = Math.PI / 2;
    backWire.position.set(24.5, 4.45, -21);
    jail.add(backWire);

    // 3. NIGERIA POLICE STATION COMMAND BUILDING & CUSTODY WING (x = 31.2)
    const stationBody = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 7.6, 52),
      wallWhiteMat
    );
    stationBody.position.set(31.2, 3.8, 6);
    const stationLowerNavy = new THREE.Mesh(
      new THREE.BoxGeometry(7.3, 2.3, 52.1),
      policeNavyMat
    );
    stationLowerNavy.position.set(31.2, 1.2, 6);
    const stationAmberStripe = new THREE.Mesh(
      new THREE.BoxGeometry(7.36, 0.32, 52.1),
      policeGoldMat
    );
    stationAmberStripe.position.set(31.2, 2.5, 6);
    const stationRoofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 0.55, 52.3),
      policeNavyMat
    );
    stationRoofTrim.position.set(31.2, 7.75, 6);
    jail.add(stationBody, stationLowerNavy, stationAmberStripe, stationRoofTrim);

    // Police Station Front Entrance Porch & Charge Room Signboard (at x = 27.3, z = 4.0)
    const porchFloor = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.22, 8.6),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 })
    );
    porchFloor.position.set(26.4, 0.14, 4.0);
    const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 9.0), policeNavyMat);
    porchCanopy.position.set(26.3, 3.55, 4.0);
    [-0.1, 8.1].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.3, 10), wallWhiteMat);
      col.position.set(25.25, 1.82, pz);
      jail.add(col);
    });
    const glassDoors = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.5, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 })
    );
    glassDoors.position.set(27.58, 1.48, 4.0);
    jail.add(porchFloor, porchCanopy, glassDoors);

    const stationSignTex = createSignboardTexture(
      'NIGERIA POLICE FORCE · KIRIKIRI',
      'CHARGE ROOM & CUSTODY DIVISION',
      '#1e3a8a'
    );
    const stationSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 1.85, 16.0),
      new THREE.MeshStandardMaterial({
        map: stationSignTex,
        emissive: 0xffffff,
        emissiveMap: stationSignTex,
        emissiveIntensity: 0.25,
      })
    );
    stationSign.position.set(27.45, 5.2, 4.0);
    jail.add(stationSign);

    // Flashing Blue & Red Beacons atop Police Station Porch & Gate Arch
    [
      [25.2, 3.85, 4.0],
      [14.8, 6.75, 21.7],
    ].forEach(([bx, by, bz]) => {
      const blueBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.26, 0.75),
        new THREE.MeshBasicMaterial({ color: 0x2563eb })
      );
      blueBeacon.position.set(bx, by, bz - 0.55);
      const redBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.26, 0.75),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      redBeacon.position.set(bx, by, bz + 0.55);
      jail.add(blueBeacon, redBeacon);
      this.jailStationStrobes.push({ blue: blueBeacon, red: redBeacon });
    });

    // Cellblock & Charge Room Barred Windows along x = 27.55
    for (let wz = -14; wz <= 26; wz += 8) {
      if (Math.abs(wz - 4) < 5) continue; // keep entrance porch clear
      [1.8, 5.2].forEach((wy) => {
        const winBg = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1.15, 2.4),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
        );
        winBg.position.set(27.55, wy, wz);
        jail.add(winBg);
        [-0.7, 0, 0.7].forEach((bo) => {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), ironMat);
          bar.position.set(27.46, wy, wz + bo);
          jail.add(bar);
        });
      });
    }

    // 4. Police Watchtower + Nigerian Flagpole
    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.4, 2.8), wallWhiteMat);
    towerBase.position.set(15.8, 3.7, -18.5);
    const towerCab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 3.6), policeNavyMat);
    towerCab.position.set(15.8, 8.2, -18.5);
    const towerRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.9, 1.4, 4),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 })
    );
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(15.8, 9.9, -18.5);
    jail.add(towerBase, towerCab, towerRoof);

    // Nigerian Flagpole (Green-White-Green) near entrance porch
    const flagpole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 7.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 })
    );
    flagpole.position.set(25.2, 3.66, 9.6);
    const flagMatG = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7, side: THREE.DoubleSide });
    const flagMatW = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide });
    [0, 1, 2].forEach((fi) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 1.15), fi === 1 ? flagMatW : flagMatG);
      strip.position.set(25.2, 6.6, 10.0 + fi * 0.65);
      strip.rotation.y = Math.PI / 2;
      jail.add(strip);
    });
    jail.add(flagpole);

    // 5. Open Police Gatehouse Archway ("NIGERIA POLICE FORCE · KIRIKIRI STATION" at x = 14.8, z = 10..33)
    [10.2, 33.2].forEach((gz) => {
      const gatePost = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.2, 1.15), policeNavyMat);
      gatePost.position.set(14.8, 3.1, gz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.45, 1.35), policeGoldMat);
      cap.position.set(14.8, 6.35, gz);
      jail.add(gatePost, cap);
    });

    const jailArchTex = createSignboardTexture(
      'NIGERIA POLICE FORCE · KIRIKIRI STATION',
      'EXIT GATE ➔ DRIVE TO MUSHIN SAFEHOUSE',
      '#1e3a8a'
    );
    const jailArch = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 2.0, 23.6),
      new THREE.MeshStandardMaterial({
        map: jailArchTex,
        emissive: 0xffffff,
        emissiveMap: jailArchTex,
        emissiveIntensity: 0.22,
        roughness: 0.35,
      })
    );
    jailArch.position.set(14.8, 5.6, 21.7);
    jail.add(jailArch);

    // Open Security Boom Barrier & Police Traffic Cones at Gatehouse
    const barrierPedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.1, 0.45),
      policeGoldMat
    );
    barrierPedestal.position.set(15.6, 0.61, 11.2);
    const boomPivot = new THREE.Group();
    boomPivot.position.set(15.6, 1.05, 11.2);
    boomPivot.rotation.x = -0.82; // Raised open cleanly above vehicle clearance!
    const boomPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 4.8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
    );
    boomPole.position.set(0, 2.3, 0);
    boomPivot.add(boomPole);
    jail.add(barrierPedestal, boomPivot);

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
    const coneStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    [
      [15.8, 12.2],
      [15.8, 31.8],
      [23.2, 12.5],
      [23.2, 22.5],
    ].forEach(([cx, cz]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 10), coneMat);
      cone.position.set(cx, 0.42, cz);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.16, 10), coneStripeMat);
      stripe.position.set(cx, 0.48, cz);
      jail.add(cone, stripe);
    });

    // Twin Heavy Black-Iron Gates slid open cleanly to either side
    [-0.4, 29.8].forEach((_, idx) => {
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 7.5), ironMat);
      gateFrame.position.set(15.35, 1.8, idx === 0 ? 6.0 : 37.2);
      jail.add(gateFrame);
      for (let b = -3.0; b <= 3.0; b += 1.0) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), ironMat);
        bar.position.set(15.35, 1.8, (idx === 0 ? 6.0 : 37.2) + b);
        jail.add(bar);
      }
    });

    // 6. PARKED 3D NPF POLICE PATROL VEHICLES (Flush at y = 0.06, clear of spawn & exit lane!)
    const policeSpecs: Array<[number, number, number]> = [
      [24.8, -9.5, -0.18],   // Behind & right of player spawn
      [25.0, 17.5, -0.82],   // Angled patrol bay right ahead on the right as you exit!
      [18.2, -12.8, 0.12],   // Watchtower patrol unit
    ];
    policeSpecs.forEach(([px, pz, pyaw]) => {
      const patrolCar = this.createProceduralPoliceCar();
      patrolCar.position.set(px, 0.06, pz);
      patrolCar.rotation.y = pyaw;
      jail.add(patrolCar);
    });

    // 7. UNIFORMED 3D NIGERIA POLICE OFFICERS ON DUTY (5 officers at gate, patrol cars & station porch)
    const officerSpecs: Array<[number, number, number, 'GUARD' | 'SALUTE' | 'PATROL']> = [
      [16.3, 11.4, -Math.PI * 0.45, 'GUARD'],
      [22.9, 14.8, -Math.PI * 0.55, 'PATROL'],
      [25.1, 1.8, -Math.PI * 0.5, 'SALUTE'],
      [25.1, 6.2, -Math.PI * 0.5, 'GUARD'],
      [22.9, -7.8, -Math.PI * 0.35, 'PATROL'],
    ];
    officerSpecs.forEach(([ox, oz, oyaw, pose]) => {
      const officer = this.createProceduralPoliceOfficer(pose);
      officer.position.set(ox, 0.06, oz);
      officer.rotation.y = oyaw;
      jail.add(officer);
    });

    // Brother Chinedu waving near the Station Gatehouse exit lane
    const chinedu = this.createProceduralCommuter({
      outfitColor: 0x0284c7,
      pantsColor: 0x1e293b,
      capColor: 0xfacc15,
      waving: true,
    });
    chinedu.position.set(17.8, 0.06, 13.0);
    chinedu.rotation.y = 0.65;
    jail.add(chinedu);

    // Layer-1 Satellite Mini-Map Beacon for Police & Kirikiri Station
    const miniMapJailPad = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 46),
      new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })
    );
    miniMapJailPad.rotation.x = -Math.PI / 2;
    miniMapJailPad.position.set(24.0, 6.2, 6);
    miniMapJailPad.layers.set(1);
    jail.add(miniMapJailPad);

    // Kirikiri Station Yard Floodlights
    [-10, 8, 24].forEach((jz) => {
      this.addStreetLampFixture(jail, 33.2, 0.06, jz, -1, 23.5, jz, true, { x: 23.5, y: 10.0, z: jz });
    });

    this.jailHouseGroup = jail;
    this.scene.add(jail);
  }

  /** IKEJA — Administrative capital vibe. Tall glass buildings, Computer Village market */
  private buildIkejaArea() {
    const group = new THREE.Group();
    group.position.set(0, 0, 280); // Matches distanceMarker 280

    // IKEJA overhead sign (curb-mounted above traffic lights)
    const signTex = createSignboardTexture('IKEJA ALONG', 'Computer Village • Allen Avenue', '#1e40af');
    const sign = new THREE.Mesh(new THREE.BoxGeometry(15, 2.5, 0.3), new THREE.MeshStandardMaterial({ map: signTex }));
    sign.position.set(0, 12.2, 0);
    group.add(sign);
    const ikejaBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 31.4, 10), new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.5 }));
    ikejaBar.rotation.z = Math.PI / 2;
    ikejaBar.position.set(0, 12.2, 0);
    group.add(ikejaBar);
    [-15.4, 15.4].forEach((px) => {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 12.4, 10), new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.5 }));
      pCol.position.set(px, 6.2, 0);
      group.add(pCol);
    });

    // Computer Village stalls (market on right)
    for (let i = 0; i < 5; i++) {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.8, 4), new THREE.MeshStandardMaterial({ color: [0x1e3a5f, 0x3d1a0d, 0x0f3d1a, 0x3d1a3d, 0x1a3d1a][i % 5], roughness: 0.85 }));
      stall.position.set(18 + i * 4.5, 1.4, i * 3 - 6);
      group.add(stall);
      // Stall awning
      const awning = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.15, 5), new THREE.MeshStandardMaterial({ color: [0x3b82f6, 0xef4444, 0x22c55e, 0xa855f7, 0xf59e0b][i % 5] }));
      awning.position.set(18 + i * 4.5, 2.8, i * 3 - 6);
      group.add(awning);
    }

    // Tall office buildings behind
    [[-26, 0, 28], [26, 0, 28], [-26, 0, -15], [26, 0, -15]].forEach(([x, , z], idx) => {
      const h = [26, 32, 22, 28][idx];
      const bTex = createBuildingFacadeTexture(['IKEJA CITY MALL', 'ACCESS BANK TOWER', 'MINISTERIAL QUARTERS', 'GTB PLAZA'][idx], ['#1e40af', '#dc2626', '#065f46', '#b45309'][idx]);
      const b = new THREE.Mesh(new THREE.BoxGeometry(12, h, 18), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.75 }));
      b.position.set(x, h / 2, z);
      group.add(b);
    });

    this.scene.add(group);
  }

  /** OSHODI — Busy interchange approach gantry & adjacent market stalls cleanly outside BRT Interchange */
  private buildOshodiArea() {
    const group = new THREE.Group();
    group.position.set(0, 0, 1800); // distanceMarker 1800

    // OSHODI INTERCHANGE approach gantry mounted cleanly ahead of the twin-terminal skybridge (z = 1780)
    const signTex = createSignboardTexture('OSHODI TRANSPORT INTERCHANGE', 'BRT Terminals 2 & 3 • Airport Rd • Ikorodu', '#dc2626');
    const gantryMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.5, 0.32), new THREE.MeshStandardMaterial({ map: signTex }));
    sign.position.set(0, 12.2, -20);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(31.2, 0.32, 0.32), gantryMat);
    bar.position.set(0, 12.2, -20);
    group.add(sign, bar);
    [-15.4, 15.4].forEach((px) => {
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 12.4, 10), gantryMat);
      fp.position.set(px, 6.2, -20);
      group.add(fp);
    });

    // Bustling roadside market stalls placed cleanly north of Terminal 2 (+X side, z = 1882..1914)
    const stallMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0d, roughness: 0.9 });
    const awningColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6];
    for (let i = 0; i < 5; i++) {
      const sz = 84 + i * 7.5;
      const sx = 20.5 + (i % 2) * 3.8;
      const stall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 3.4), stallMat);
      stall.position.set(sx, 1.15, sz);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 4.2), new THREE.MeshStandardMaterial({ color: awningColors[i % 4] }));
      awning.position.set(sx, 2.4, sz);
      group.add(stall, awning);
    }

    this.scene.add(group);
  }

  /**
   * 🛍️ OSHODI CENTRAL MARKET SHORTCUT (z = 1720m to 2160m)
   * Authentic bustling Lagos street market with NPC vendors on BOTH sides of the road!
   * Stalls selling peppers, tomatoes, plantains, yams, Ankara fabrics, Alaba electronics, cold minerals.
   * Road running right in the middle where cars and fellow Danfo buses & Keke Napeps crawl slowly.
   * Full walkability: player can drive slowly through or step out on foot to walk between stalls!
   */
  private buildOshodiMarketShortcut() {
    const market = new THREE.Group();
    market.position.set(0, 0, 0);

    const asphaltTex = createAsphaltTexture();
    const marketRoadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88, color: 0x222226 });
    const gutterWaterMat = new THREE.MeshStandardMaterial({ color: 0x1c2826, roughness: 0.3, metalness: 0.3 });
    const gutterWallMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });

    const umbrellaColors = [0xfacc15, 0xef4444, 0x16a34a, 0x2563eb, 0x9333ea, 0xea580c];

    const startZ = 1720;
    const endZ = 2140;
    const lengthZ = endZ - startZ;
    const midZ = (startZ + endZ) / 2;
    const streetCenterX = -22.5; // Middle road lane where vehicles drive

    // 1. Weathered Paved Road in the Middle (width 8.2m)
    const marketRoad = new THREE.Mesh(new THREE.PlaneGeometry(8.2, lengthZ), marketRoadMat);
    marketRoad.rotation.x = -Math.PI / 2;
    marketRoad.position.set(streetCenterX, 0.03, midZ);
    market.add(marketRoad);

    // Open concrete gutters along both curbs of the market street
    [-4.3, 4.3].forEach((gxOffset) => {
      const gx = streetCenterX + gxOffset;
      const gutter = new THREE.Mesh(new THREE.PlaneGeometry(0.8, lengthZ), gutterWaterMat);
      gutter.rotation.x = -Math.PI / 2;
      gutter.position.set(gx, 0.04, midZ);
      market.add(gutter);

      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, lengthZ), gutterWallMat);
      lip.position.set(gx, 0.11, midZ);
      market.add(lip);
    });

    // 2. Entrance & Exit Overhead Market Gantries
    [
      { z: startZ, title: '🛍️ OSHODI CENTRAL MARKET SHORTCUT', sub: 'SLOW CRAWL ZONE • VENDORS ON BOTH SIDES • EXPRESS BYPASS' },
      { z: endZ, title: '↩ REJOIN LAGOS EXPRESSWAY', sub: 'END OF OSHODI MARKET • MERGE ONTO MAIN HIGHWAY' },
    ].forEach((gantry) => {
      const signTex = createSignboardTexture(gantry.title, gantry.sub, '#d97706');
      const beam = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.35), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 }));
      beam.position.set(streetCenterX, 6.2, gantry.z);
      market.add(beam);

      [-4.6, 4.6].forEach((colX) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), new THREE.MeshStandardMaterial({ color: 0x78350f }));
        pillar.position.set(streetCenterX + colX, 3.1, gantry.z);
        market.add(pillar);
      });
    });

    // 2b. Oshodi Central Market Night Streetlamps along both curbs of the market lane
    for (let mz = startZ + 18, mIdx = 0; mz <= endZ - 18; mz += 28, mIdx++) {
      const curbSide = mIdx % 2 === 0 ? -1 : 1;
      const lampX = streetCenterX + curbSide * 4.55;
      this.addStreetLampFixture(
        market,
        lampX,
        0.02,
        mz,
        -curbSide,
        streetCenterX,
        mz,
        false,
        { x: streetCenterX, y: 9.8, z: mz }
      );
    }

    // 3. Dense Market Stalls on BOTH SIDES of the Middle Road
    // Left stalls: x = -27.5 (facing +X into the street)
    // Right stalls: x = -17.5 (facing -X into the street)
    const stallTemplates = [
      { name: 'IYA OLOJA', specialty: 'Fresh Pepper, Tomatoes & Yam Tubers', color: 0xdc2626, goodsType: 'PEPPERS', isWoman: true, outfitColor: 0x16a34a },
      { name: 'BRO EMEKA', specialty: 'Alaba Woofers, Radios & Phones', color: 0x2563eb, goodsType: 'ELECTRONICS', isWoman: false, outfitColor: 0x1e3a8a },
      { name: 'MAMA NKECHI', specialty: 'Ankara Wax Prints & George Lace', color: 0xca8a04, goodsType: 'ANKARA', isWoman: true, outfitColor: 0xf59e0b },
      { name: 'IYA BASIRA', specialty: 'Chilled Minerals, Pure Water & Bread', color: 0x16a34a, goodsType: 'PROVISIONS', isWoman: true, outfitColor: 0x059669 },
      { name: 'CHINEDU', specialty: 'Original Jeans, Hoodies & Sneakers', color: 0x9333ea, goodsType: 'CLOTHES', isWoman: false, outfitColor: 0x6b21a8 },
      { name: 'BABA AFEEZ', specialty: 'Hot Suya Grill & Smoked Fish', color: 0xea580c, goodsType: 'SUYA', isWoman: false, outfitColor: 0xc2410c },
      { name: 'AUNTY BISI', specialty: 'Yellow Plantains & Cassava Tubers', color: 0x10b981, goodsType: 'PLANTAIN', isWoman: true, outfitColor: 0x047857 },
      { name: 'SEGUN SOUNDS', specialty: 'Headphones, Flash Drives & Powerbanks', color: 0x0284c7, goodsType: 'ELECTRONICS', isWoman: false, outfitColor: 0x0369a1 },
    ];

    this.oshodiMarketVendors = [];

    for (let i = 0; i < 16; i++) {
      const zPos = startZ + 25 + i * 23;
      if (zPos > endZ - 20) break;

      const tLeft = stallTemplates[i % stallTemplates.length];
      const tRight = stallTemplates[(i + 4) % stallTemplates.length];

      // Keep market lane clear inside Oshodi Transport Interchange Terminal 3 footprint (z = 1786..1876)
      const insideInterchangeSpan = zPos >= 1786 && zPos <= 1876;

      // Build Left Stall at x = -27.5 (facing +X, rotY = Math.PI / 2)
      if (!insideInterchangeSpan) {
        this.createMarketStallUnit(market, -27.5, zPos, Math.PI / 2, tLeft, umbrellaColors[i % umbrellaColors.length]);
        this.oshodiMarketVendors.push({
          id: `vendor-l-${i}`,
          name: tLeft.name,
          specialty: tLeft.specialty,
          x: -27.5,
          z: zPos,
        });

        // Build Right Stall at x = -17.5 (facing -X, rotY = -Math.PI / 2)
        this.createMarketStallUnit(market, -17.5, zPos, -Math.PI / 2, tRight, umbrellaColors[(i + 3) % umbrellaColors.length]);
        this.oshodiMarketVendors.push({
          id: `vendor-r-${i}`,
          name: tRight.name,
          specialty: tRight.specialty,
          x: -17.5,
          z: zPos,
        });
      }
    }

    // 4. Moving Traffic Inside the Oshodi Market Shortcut (Danfos, Kekes, Cabs & Bikes crawling through crowds)
    this.oshodiMarketTraffic = [];
    const marketVehicles = [
      { type: 'DANFO', z: startZ + 35, speed: 4.1, slogan: 'NO SHAKING' },
      { type: 'KEKE', z: startZ + 95, speed: 3.6, slogan: 'BLESSING' },
      { type: 'CAR', z: startZ + 160, speed: 3.9, color: 0x1e3a8a },
      { type: 'DANFO', z: startZ + 230, speed: 4.0, slogan: 'FACE YOUR FRONT' },
      { type: 'KEKE', z: startZ + 300, speed: 3.5, slogan: 'GOD DEY' },
      { type: 'CAR', z: startZ + 370, speed: 3.8, color: 0xb45309 },
    ];

    marketVehicles.forEach((mv) => {
      const mGroup = new THREE.Group();
      mGroup.position.set(streetCenterX, 0, mv.z);

      let model: THREE.Group;
      if (mv.type === 'DANFO') {
        model = this.createProceduralDanfo(0xfacc15, mv.slogan || 'LAGOS HUSTLER');
        this.attachNightHeadlights(mGroup, 2.55, 0.82, 1.05, false);
      } else if (mv.type === 'KEKE') {
        model = this.createProceduralKeke(mv.slogan || 'GOD DEY');
        this.attachNightHeadlights(mGroup, 1.25, 0.72, 0.68, true);
      } else {
        model = this.createProceduralLuxuryCar(mv.color || 0x1e3a8a);
        this.attachNightHeadlights(mGroup, 2.25, 0.68, 0.95, false);
      }
      mGroup.add(model);
      market.add(mGroup);

      this.oshodiMarketTraffic.push({
        group: mGroup,
        speed: mv.speed + 2.11,
        laneX: streetCenterX,
        minZ: startZ + 10,
        maxZ: endZ - 10,
      });
    });

    this.scene.add(market);
  }

  private createMarketStallUnit(
    parent: THREE.Group,
    x: number,
    z: number,
    rotY: number,
    template: {
      name: string;
      specialty: string;
      color: number;
      goodsType: string;
      isWoman: boolean;
      outfitColor: number;
    },
    umbrellaColor: number
  ) {
    const stall = new THREE.Group();
    stall.position.set(x, this.getWalkSurfaceHeightAt(x, z), z);
    stall.rotation.y = rotY;

    // 1. Wooden Display Table
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 2.8), woodMat);
    tableTop.position.set(0, 0.85, 0);
    const tableLegs = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 2.6), woodMat);
    tableLegs.position.set(0, 0.4, 0);
    stall.add(tableTop, tableLegs);

    // 2. Large Vibrant Canvas Parasol Market Umbrella (2.6m diameter)
    const umbrellaPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 2.9),
      new THREE.MeshStandardMaterial({ color: 0x52525b, metalness: 0.6 })
    );
    umbrellaPole.position.set(-0.2, 1.45, 0);
    const umbrellaCanopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 0.6, 12),
      new THREE.MeshStandardMaterial({ color: umbrellaColor, roughness: 0.4, side: THREE.DoubleSide })
    );
    umbrellaCanopy.position.set(-0.2, 2.9, 0);
    stall.add(umbrellaPole, umbrellaCanopy);

    // 3. Merchandised Goods on Table
    if (template.goodsType === 'PEPPERS') {
      [-0.8, 0, 0.8].forEach((pz, idx) => {
        const basin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.3, 0.16, 10),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 })
        );
        basin.position.set(0.1, 0.95, pz);
        const producePile = new THREE.Mesh(
          new THREE.ConeGeometry(0.34, 0.32, 8),
          new THREE.MeshStandardMaterial({ color: idx === 1 ? 0xdc2626 : (idx === 0 ? 0xef4444 : 0xb91c1c), roughness: 0.3 })
        );
        producePile.position.set(0.1, 1.15, pz);
        stall.add(basin, producePile);
      });
    } else if (template.goodsType === 'PLANTAIN') {
      for (let pz = -0.9; pz <= 0.9; pz += 0.45) {
        const plantain = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.14, 0.65, 8),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
        );
        plantain.rotation.z = Math.PI / 2;
        plantain.position.set(0.1, 0.96, pz);
        const yam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.1, 0.7, 8),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
        );
        yam.position.set(-0.3, 0.96, pz);
        stall.add(plantain, yam);
      }
    } else if (template.goodsType === 'ELECTRONICS') {
      [-0.7, 0.1, 0.7].forEach((ez) => {
        const woofer = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.55, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.3 })
        );
        woofer.position.set(0.1, 1.18, ez);
        stall.add(woofer);
      });
    } else if (template.goodsType === 'ANKARA') {
      const ankaraColors = [0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899];
      [-0.8, -0.3, 0.3, 0.8].forEach((az, idx) => {
        const roll = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.65, 8),
          new THREE.MeshStandardMaterial({ color: ankaraColors[idx % ankaraColors.length], roughness: 0.6 })
        );
        roll.position.set(0.1, 0.98, az);
        stall.add(roll);
      });
    } else if (template.goodsType === 'PROVISIONS') {
      const cooler = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.48, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 })
      );
      cooler.position.set(0.1, 1.15, -0.6);
      const carton = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.4, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 })
      );
      carton.position.set(0.1, 1.12, 0.6);
      stall.add(cooler, carton);
    } else {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.45, 2.2),
        new THREE.MeshStandardMaterial({ color: template.color, roughness: 0.6 })
      );
      box.position.set(0.1, 1.12, 0);
      stall.add(box);
    }

    // 4. 3D NPC Vendor (Standing behind table, facing forward towards the middle street!)
    const vendor = this.createProceduralCommuter({
      isWoman: template.isWoman,
      outfitColor: template.outfitColor,
      capColor: template.isWoman ? umbrellaColor : 0x09090b,
      waving: true,
    });
    vendor.position.set(-0.85, 0, 0);
    vendor.rotation.y = Math.PI / 2;
    stall.add(vendor);

    // 5. Overhead Floating Stall Signboard
    const signTex = createSignboardTexture(template.name, template.specialty, '#b45309');
    const signboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.65, 2.6),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
    );
    signboard.position.set(0.85, 2.1, 0);
    stall.add(signboard);

    parent.add(stall);
  }

  /** SURULERE — Residential + Teslim Balogun stadium area */
  private buildSurulereArea() {
    const group = new THREE.Group();
    group.position.set(0, 0, 4700); // National Stadium Surulere distanceMarker 4700m

    // SURULERE overhead sign & curb-mounted rods (moved past T-junction mouth to z=+18 and curbs ±15.4m away from road)
    const signTex = createSignboardTexture('SURULERE', 'Balogun Stadium • Ojuelegba • Costain', '#7c3aed');
    const sign = new THREE.Mesh(new THREE.BoxGeometry(16, 2.6, 0.35), new THREE.MeshStandardMaterial({ map: signTex }));
    sign.position.set(0, 12.2, 18);
    group.add(sign);
    const surulereBar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 31.4, 10), new THREE.MeshStandardMaterial({ color: 0x52525b }));
    surulereBar.rotation.z = Math.PI / 2;
    surulereBar.position.set(0, 12.2, 18);
    group.add(surulereBar);
    [-15.4, 15.4].forEach((px) => {
      const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 12.6, 10), new THREE.MeshStandardMaterial({ color: 0x52525b }));
      pc.position.set(px, 6.3, 18);
      group.add(pc);
    });

    // Teslim Balogun Stadium (visible from expressway — large curved structure)
    const stadiumBase = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 8, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.7, side: THREE.DoubleSide }));
    stadiumBase.position.set(-39, 4, 25);
    group.add(stadiumBase);
    const stadiumRoof = new THREE.Mesh(new THREE.TorusGeometry(16, 2.5, 8, 24), new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5, metalness: 0.3 }));
    stadiumRoof.rotation.x = Math.PI / 2;
    stadiumRoof.position.set(-39, 8.5, 25);
    group.add(stadiumRoof);

    // Stadium TESLIM BALOGUN sign
    const sTex = createSignboardTexture('TESLIM BALOGUN STADIUM', 'Home of Lagos Sports', '#7c3aed');
    const sSign = new THREE.Mesh(new THREE.BoxGeometry(10, 1.8, 0.3), new THREE.MeshStandardMaterial({ map: sTex }));
    sSign.position.set(-39, 9.5, 9);
    group.add(sSign);

    // Surulere residential apartments
    [[-26, 0, -10], [-26, 0, 20], [26, 0, -10], [26, 0, 20]].forEach(([x, , z], idx) => {
      const h = [18, 22, 16, 20][idx];
      const bTex = createBuildingFacadeTexture(['SURULERE COURTS', 'BODE THOMAS FLATS', 'ADENIRAN OGUNSANYA ST', 'OJUELEGBA LINK'][idx], ['#7c3aed', '#059669', '#1e40af', '#9333ea'][idx]);
      const b = new THREE.Mesh(new THREE.BoxGeometry(10, h, 14), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.8 }));
      b.position.set(x, h / 2, z);
      group.add(b);
    });

    this.scene.add(group);
  }

  /**
   * MMIA IKEJA AIRPORT EXPRESS SPUR, TERMINAL FORECOURT & ANIMATED RUNWAY PLANES
   * Branches cleanly off the Right (-X) side at z = 1595..1695 between Ladipo and Oshodi,
   * with Runway 18R/36L + ATC Control Tower + 3 animated commercial airliners taking off & landing!
   */
  private buildAirportCorridorAndPlanes() {
    this.airportPlanes = [];
    const airportGroup = new THREE.Group();
    this.airportSpurGroup = airportGroup;

    const asphaltTex = createAsphaltTexture();
    const curbTex = createCurbTexture();
    const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.84, metalness: 0.06 });
    const runwayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.08 });
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.78 });
    const whitePaintMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const yellowPaintMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenGuideMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.35,
      roughness: 0.08,
      transparent: true,
      opacity: 0.68,
    });
    const terminalWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const roofCanopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.3 });

    // 1. Expressway Overhead Gantry Sign just ahead of Airport Exit (z = 1582)
    const gantryTex = createAirportGantrySignTexture(
      'MMIA AIRPORT SPUR ➔ RIGHT EXIT',
      'Murtala Muhammed Intl Airport (Ikeja) · Departures & Arrivals · Spur Loop'
    );
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(16.5, 2.7, 0.38),
      new THREE.MeshStandardMaterial({ map: gantryTex, roughness: 0.25 })
    );
    gantrySign.position.set(0, 12.2, 1582);
    const gantryBar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 31.4, 10), steelMat);
    gantryBar.rotation.z = Math.PI / 2;
    gantryBar.position.set(0, 12.2, 1582);
    airportGroup.add(gantrySign, gantryBar);
    [-15.4, 15.4].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 12.6, 10), steelMat);
      col.position.set(px, 6.3, 1582);
      airportGroup.add(col);
    });

    // 2. Airport Boulevard Spur Throat (-13.5 >= x >= -96, 1600 <= z <= 1690)
    const spurRoad = new THREE.Mesh(new THREE.PlaneGeometry(84, 92), roadMat);
    spurRoad.rotation.x = -Math.PI / 2;
    spurRoad.position.set(-55, 0.028, 1645);
    airportGroup.add(spurRoad);

    // Painted directional lane dashes + approach yellow lines along spur
    for (let x = -22; x >= -88; x -= 8) {
      const dashN = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.2), whitePaintMat);
      dashN.rotation.x = -Math.PI / 2;
      dashN.position.set(x, 0.036, 1668);
      const dashS = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.2), whitePaintMat);
      dashS.rotation.x = -Math.PI / 2;
      dashS.position.set(x, 0.036, 1622);
      airportGroup.add(dashN, dashS);
    }

    // Center landscaped median with palm lights (x = -86..-24, z = 1641..1649)
    const median = new THREE.Mesh(new THREE.BoxGeometry(62, 0.28, 7.6), curbMat);
    median.position.set(-55, 0.14, 1645);
    airportGroup.add(median);
    this.ensureSharedRoadLightingResources();
    for (let lx = -82; lx <= -28; lx += 13.5) {
      const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 10.2, 8), steelMat);
      lampPost.position.set(lx, 5.1, 1645);
      const lampHead = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.65), this.nightRoadLampBulbMats[0]);
      lampHead.position.set(lx, 10.25, 1645);
      airportGroup.add(lampPost, lampHead);

      // Night light pools across both Inbound & Outbound Airport Spur carriageways
      [1622, 1668].forEach((cz) => {
        const spurPool = new THREE.Mesh(this.roadLampPoolGeoWide!, this.roadLampPoolMat!);
        spurPool.position.set(lx, 0.048, cz);
        spurPool.visible = this.isNightMode;
        airportGroup.add(spurPool);
        this.nightRoadPoolMeshes.push(spurPool);
      });
      this.staticStreetLampPositions.push({ x: lx, y: 10.0, z: 1645 });
    }

    // North & South Spur Side Curbs + Airport Entrance Arch at x = -22
    [1600.2, 1689.8].forEach((cz) => {
      const spurCurb = new THREE.Mesh(new THREE.BoxGeometry(82, 0.34, 1.4), curbMat);
      spurCurb.position.set(-55, 0.17, cz);
      airportGroup.add(spurCurb);
    });

    const gateArchTex = createAirportGantrySignTexture(
      'FAAN • MURTALA MUHAMMED INTL AIRPORT',
      'IKEJA LAGOS · TERMINAL FORECOURT & CARGO ZONE'
    );
    const gateSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.4, 24),
      new THREE.MeshStandardMaterial({ map: gateArchTex, roughness: 0.25 })
    );
    gateSign.position.set(-22, 8.6, 1645);
    airportGroup.add(gateSign);
    [1602, 1645, 1688].forEach((gz) => {
      const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 8.8, 10), steelMat);
      gp.position.set(-22, 4.4, gz);
      airportGroup.add(gp);
    });

    // Green illuminated turnoff beacons along expressway curb throat
    [1602, 1688].forEach((bz) => {
      const gDot = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 10), greenGuideMat);
      gDot.position.set(-14.6, 1.4, bz);
      airportGroup.add(gDot);
    });

    // 3. Western Terminal Forecourt Loop (-144 <= x <= -94, 1568 <= z <= 1700)
    const forecourt = new THREE.Mesh(new THREE.PlaneGeometry(54, 134), roadMat);
    forecourt.rotation.x = -Math.PI / 2;
    forecourt.position.set(-119, 0.028, 1634);
    airportGroup.add(forecourt);

    // Terminal Curb Sidewalk & Departures Canopy + Concourse Building (x = -142..-164)
    const termSidewalk = new THREE.Mesh(new THREE.BoxGeometry(12, 0.22, 118), curbMat);
    termSidewalk.position.set(-147.5, 0.11, 1636);
    airportGroup.add(termSidewalk);

    const termConcourse = new THREE.Mesh(new THREE.BoxGeometry(16, 12.5, 112), terminalWallMat);
    termConcourse.position.set(-158, 6.25, 1636);
    const termGlassFacade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9.2, 104), glassMat);
    termGlassFacade.position.set(-149.9, 5.2, 1636);
    const termCanopy = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.45, 96), roofCanopyMat);
    termCanopy.position.set(-143.5, 5.9, 1636);
    airportGroup.add(termConcourse, termGlassFacade, termCanopy);

    for (let pz = 1594; pz <= 1678; pz += 14) {
      const tPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.8, 10), steelMat);
      tPillar.position.set(-139.2, 2.9, pz);
      airportGroup.add(tPillar);
    }

    // Airport Terminal Forecourt Floodlights
    [1586, 1618, 1650, 1682].forEach((fz) => {
      this.addStreetLampFixture(airportGroup, -138.0, 0.028, fz, 1, -130.0, fz, true, { x: -130.0, y: 10.0, z: fz });
      this.addStreetLampFixture(airportGroup, -98.0, 0.028, fz, -1, -106.0, fz, true, { x: -106.0, y: 10.0, z: fz });
    });

    const fasciaTex = createAirportGantrySignTexture(
      'MMIA LAGOS • INTL DEPARTURES',
      'CHECK-IN HALLS 1-4 · ARRIVALS LOUNGE · IKJ AIRPORT'
    );
    const termFascia = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 1.8, 34),
      new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.22 })
    );
    termFascia.position.set(-137.7, 6.35, 1645);
    airportGroup.add(termFascia);

    // 4. MMIA Runway 18R / 36L (x = -225, z = 250..2200) — Visible across Ikeja–Oshodi horizon!
    const runwayLen = 1950;
    const runwayCenterZ = 1225;
    const runwayDeck = new THREE.Mesh(new THREE.PlaneGeometry(42, runwayLen), runwayMat);
    runwayDeck.rotation.x = -Math.PI / 2;
    runwayDeck.position.set(-225, 0.04, runwayCenterZ);
    airportGroup.add(runwayDeck);

    const apronDeck = new THREE.Mesh(new THREE.PlaneGeometry(52, 1380), apronMat);
    apronDeck.rotation.x = -Math.PI / 2;
    apronDeck.position.set(-182, 0.032, 1180);
    airportGroup.add(apronDeck);

    // Runway Centerline & Threshold Piano Keys
    for (let rz = 320; rz <= 2130; rz += 28) {
      const rDash = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 14), whitePaintMat);
      rDash.rotation.x = -Math.PI / 2;
      rDash.position.set(-225, 0.06, rz);
      airportGroup.add(rDash);
    }
    [290, 2160].forEach((tz) => {
      for (let kx = -15; kx <= 15; kx += 5) {
        const key = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 18), whitePaintMat);
        key.rotation.x = -Math.PI / 2;
        key.position.set(-225 + kx, 0.06, tz);
        airportGroup.add(key);
      }
    });
    // Runway edge lights
    for (let lz = 280; lz <= 2170; lz += 60) {
      [-205, -245].forEach((lx) => {
        const eLight = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.35, 0.65),
          lz < 420 || lz > 2030 ? yellowPaintMat : whitePaintMat
        );
        eLight.position.set(lx, 0.18, lz);
        airportGroup.add(eLight);
      });
    }

    // 5. Air Traffic Control (ATC) Tower at (-178, z = 1480)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(-178, 0, 1480);
    const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 34, 10), terminalWallMat);
    towerShaft.position.y = 17;
    const towerCollar = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 3.6, 3.4, 10), steelMat);
    towerCollar.position.y = 35.5;
    const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.6, 4.4, 10), glassMat);
    towerCab.position.y = 39.2;
    const towerRoof = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 1.2, 10), roofCanopyMat);
    towerRoof.position.y = 42.0;
    towerGroup.add(towerShaft, towerCollar, towerCab, towerRoof);

    const radarMount = new THREE.Group();
    radarMount.position.set(0, 44.2, 0);
    const radarDish = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.45), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4 }));
    radarMount.add(radarDish);
    towerGroup.add(radarMount);
    this.airportTowerRadar = radarMount;

    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), beaconMat);
    beaconMesh.position.set(0, 46.2, 0);
    towerGroup.add(beaconMesh);
    this.airportBeaconLight = beaconMesh;
    airportGroup.add(towerGroup);

    // 6. Airport Hangars & Static Parked Jets on Apron (x = -182)
    [820, 1220].forEach((hz) => {
      const hangar = new THREE.Mesh(
        new THREE.BoxGeometry(22, 11, 34),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 })
      );
      hangar.position.set(-178, 5.5, hz);
      const hangarRoof = new THREE.Mesh(
        new THREE.BoxGeometry(23, 1.4, 35),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      hangarRoof.position.set(-178, 11.4, hz);
      airportGroup.add(hangar, hangarRoof);
    });

    // Helper to build a sleek 3D Commercial Jetliner (nose pointing +Z)
    const buildJetliner = (liveryHex: number) => {
      const outer = new THREE.Group();
      const pitchNode = new THREE.Group();
      outer.add(pitchNode);

      const fuseMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.2 });
      const liveryMat = new THREE.MeshStandardMaterial({ color: liveryHex, roughness: 0.28, metalness: 0.2 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.35 });
      const engineMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.25 });
      const cockpitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

      // Fuselage Cylinder + Nose Cone + Tail Taper (aligned along Z)
      const bodyGeo = new THREE.CylinderGeometry(1.75, 1.75, 22, 16);
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(bodyGeo, fuseMat);
      body.position.set(0, 2.2, 0);

      const noseGeo = new THREE.ConeGeometry(1.75, 5.4, 16);
      noseGeo.rotateX(Math.PI / 2);
      const nose = new THREE.Mesh(noseGeo, fuseMat);
      nose.position.set(0, 2.0, 13.5);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 1.8), cockpitMat);
      cockpit.position.set(0, 2.95, 11.8);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.55, 20.5), liveryMat);
      stripe.position.set(0, 2.2, 0);

      // Swept Main Wings
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.32, 3.8), wingMat);
      wingL.position.set(7.2, 1.7, 0.5);
      wingL.rotation.y = -0.34;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.32, 3.8), wingMat);
      wingR.position.set(-7.2, 1.7, 0.5);
      wingR.rotation.y = 0.34;

      // Twin Underwing Turbofans
      [-5.2, 5.2].forEach((ex) => {
        const nacGeo = new THREE.CylinderGeometry(0.75, 0.68, 3.2, 14);
        nacGeo.rotateX(Math.PI / 2);
        const nac = new THREE.Mesh(nacGeo, liveryMat);
        nac.position.set(ex, 0.95, 1.4);
        const intake = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 8, 16), engineMat);
        intake.position.set(ex, 0.95, 3.0);
        pitchNode.add(nac, intake);
      });

      // Vertical Tail Fin + Horizontal Stabilizers
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 3.8), liveryMat);
      tailFin.position.set(0, 5.0, -9.8);
      tailFin.rotation.x = -0.32;
      const hStab = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.24, 2.2), wingMat);
      hStab.position.set(0, 2.5, -10.2);

      // Landing lights & wingtip nav strobes (fog: false so horizon jets stay crisp from Oshodi to Ikeja)
      const landLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
      );
      landLight.position.set(0, 0.95, 11.6);

      const portStrobeMat = new THREE.MeshBasicMaterial({ color: 0xef4444, fog: false });
      const stbdStrobeMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, fog: false });
      const cabinWinBand = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.28, 17.2),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3, fog: false })
      );
      cabinWinBand.position.set(0, 2.75, 0.4);
      const portTip = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), portStrobeMat);
      portTip.position.set(13.3, 1.75, -1.6);
      const stbdTip = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), stbdStrobeMat);
      stbdTip.position.set(-13.3, 1.75, -1.6);

      // Landing gear struts
      [-1.8, 1.8].forEach((gx) => {
        const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 8), engineMat);
        gear.position.set(gx, 0.7, -0.5);
        pitchNode.add(gear);
      });
      const noseGear = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 8), engineMat);
      noseGear.position.set(0, 0.65, 10.5);

      pitchNode.add(body, nose, cockpit, stripe, cabinWinBand, wingL, wingR, tailFin, hStab, landLight, portTip, stbdTip, noseGear);
      return { outer, pitchNode, strobeMats: [portStrobeMat, stbdStrobeMat] };
    };

    // Static parked jets on apron
    [1020, 1340].forEach((pz, idx) => {
      const parked = buildJetliner(idx === 0 ? 0x16a34a : 0x0284c7);
      parked.outer.position.set(-182, 0, pz);
      parked.outer.rotation.y = Math.PI * 0.45;
      airportGroup.add(parked.outer);
    });

    // 4 Animated Flying Commercial Airliners (Frequent Takeoffs & Landings visible across Oshodi-Ikeja sky)
    const activeJetConfigs: Array<{ mode: 'TAKEOFF' | 'LANDING'; cycleLen: number; phaseOffset: number; livery: number }> = [
      { mode: 'TAKEOFF', cycleLen: 26, phaseOffset: 0, livery: 0x0284c7 },
      { mode: 'LANDING', cycleLen: 28, phaseOffset: 6.5, livery: 0x16a34a },
      { mode: 'TAKEOFF', cycleLen: 30, phaseOffset: 13.5, livery: 0xdc2626 },
      { mode: 'LANDING', cycleLen: 28, phaseOffset: 20.5, livery: 0xf59e0b },
    ];
    activeJetConfigs.forEach((cfg) => {
      const jet = buildJetliner(cfg.livery);
      jet.outer.scale.setScalar(1.38);
      jet.outer.position.set(-225, 0.05, 420);
      airportGroup.add(jet.outer);
      this.airportPlanes.push({
        group: jet.outer,
        pitchNode: jet.pitchNode,
        mode: cfg.mode,
        cycleLen: cfg.cycleLen,
        phaseOffset: cfg.phaseOffset,
        runwayX: -225,
        strobeMats: jet.strobeMats,
      });
    });

    this.scene.add(airportGroup);
  }

  private getBridgeStairY(bridgeZ: number, z: number, deckY: number = 7.65): number {
    const topZ = bridgeZ + 1.6;
    const footZ = bridgeZ + 12.0;
    if (z <= topZ) return deckY;
    if (z >= footZ) return 0.22;
    const t = (footZ - z) / (footZ - topZ);
    return 0.22 + t * (deckY - 0.22);
  }

  /**
   * Builds iconic Lagos Overhead Pedestrian High Bridges (steel truss + canopy roof + night LEDs + twin staircases)
   * at conflict-free Mainland & Island Expressway locations so NPCs and walking players can cross safely overhead.
   */
  private buildPedestrianHighBridges() {
    this.ensureSharedRoadLightingResources();
    this.pedestrianHighBridges = [];

    const DECK_Y = 7.65;
    const SIDE_OFFSET_X = 16.4;
    const STAIR_TOP_Z = 1.6;
    const STAIR_FOOT_Z = 12.0;
    const STAIR_RUN = STAIR_FOOT_Z - STAIR_TOP_Z; // 10.4m
    const STAIR_RISE = DECK_Y - 0.22; // 7.43m
    const STAIR_LEN = Math.hypot(STAIR_RUN, STAIR_RISE);
    const STAIR_PITCH = Math.atan2(STAIR_RISE, STAIR_RUN);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.08 });
    const walkwayMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 });
    const greenSteelMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42, metalness: 0.55 });
    const yellowTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.35 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.65 });
    const handrailMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 });
    const bulbMat = this.nightRoadLampBulbMats[0];

    const deckSlabGeo = new THREE.BoxGeometry(35.0, 0.52, 3.2);
    const walkwayStripGeo = new THREE.BoxGeometry(34.6, 0.05, 2.75);
    const mainPillarGeo = new THREE.CylinderGeometry(0.34, 0.42, DECK_Y - 0.25, 10);
    const pillarPlinthGeo = new THREE.BoxGeometry(1.15, 0.45, 1.15);
    const topLandingGeo = new THREE.BoxGeometry(2.5, 0.42, 3.2);
    const footApronGeo = new THREE.BoxGeometry(3.2, 0.28, 3.4);
    const chordBeamGeo = new THREE.BoxGeometry(34.6, 0.16, 0.16);
    const midRailGeo = new THREE.BoxGeometry(34.6, 0.09, 0.09);
    const trussPostGeo = new THREE.BoxGeometry(0.12, 2.2, 0.12);
    const trussDiagGeo = new THREE.BoxGeometry(0.1, 2.85, 0.1);
    const roofRibGeo = new THREE.BoxGeometry(0.14, 0.14, 3.7);
    const roofSlopeGeo = new THREE.BoxGeometry(35.2, 0.08, 2.05);
    const underLightGeo = new THREE.BoxGeometry(1.6, 0.08, 0.22);
    const stairStringerGeo = new THREE.BoxGeometry(0.18, 0.32, STAIR_LEN);
    const stairStepGeo = new THREE.BoxGeometry(2.15, 0.16, 0.62);
    const stairRailGeo = new THREE.BoxGeometry(0.08, 0.08, STAIR_LEN);
    const stairPostGeo = new THREE.BoxGeometry(0.07, 1.0, 0.07);
    const stairMidPierGeo = new THREE.CylinderGeometry(0.24, 0.28, 3.9, 8);
    const signBoardGeo = new THREE.BoxGeometry(12.2, 1.35, 0.18);

    const bridgeSpecs = [
      { id: 'ped-bridge-ikeja', name: 'MANGORO • IKEJA ALONG', centerX: 0, z: 135, color: '#15803d' },
      { id: 'ped-bridge-allen', name: 'ALLEN • ALAUSA LINK', centerX: 0, z: 472, color: '#0369a1' },
      { id: 'ped-bridge-maryland', name: 'ANTHONY • MARYLAND', centerX: 0, z: 1005, color: '#15803d' },
      { id: 'ped-bridge-ladipo', name: 'LADIPO • PAPA AJAO', centerX: 0, z: 1415, color: '#b45309' },
      { id: 'ped-bridge-oshodi', name: 'OSHODI INTERCHANGE', centerX: 0, z: 1955, color: '#dc2626' },
      { id: 'ped-bridge-palmgrove', name: 'PALMGROVE • FADEYI', centerX: 0, z: 2620, color: '#15803d' },
      { id: 'ped-bridge-yaba', name: 'JIBOWU • YABA TECH', centerX: 0, z: 3925, color: '#0369a1' },
      { id: 'ped-bridge-stadium', name: 'SURULERE • STADIUM', centerX: 0, z: 4620, color: '#15803d' },
      { id: 'ped-bridge-vi', name: 'VI • ADMIRALTY WAY', centerX: 88, z: 6520, color: '#0f766e' },
      { id: 'ped-bridge-lekki', name: 'LEKKI • IKATE CHEVRON', centerX: 88, z: 7820, color: '#0369a1' },
    ];

    const root = new THREE.Group();

    bridgeSpecs.forEach((spec) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(spec.centerX, 0, spec.z);

      // 1. Main Overhead Deck & Non-Slip Walkway Surface (top Y = DECK_Y = 7.65m)
      const deckSlab = new THREE.Mesh(deckSlabGeo, concreteMat);
      deckSlab.position.set(0, DECK_Y - 0.26, 0);
      const walkwayStrip = new THREE.Mesh(walkwayStripGeo, walkwayMat);
      walkwayStrip.position.set(0, DECK_Y + 0.015, 0);
      bGroup.add(deckSlab, walkwayStrip);

      // 2. Concrete Support Columns cleanly outside the road asphalt (±15.6m)
      [-15.6, 15.6].forEach((px) => {
        [-1.25, 1.25].forEach((pz) => {
          const col = new THREE.Mesh(mainPillarGeo, concreteMat);
          col.position.set(px, (DECK_Y - 0.25) / 2, pz);
          const plinth = new THREE.Mesh(pillarPlinthGeo, greenSteelMat);
          plinth.position.set(px, 0.22, pz);
          bGroup.add(col, plinth);
        });
      });

      // 3. Lagos Green & Yellow Steel Truss Sides & Guardrails
      [-1.54, 1.54].forEach((tz) => {
        const botChord = new THREE.Mesh(chordBeamGeo, greenSteelMat);
        botChord.position.set(0, DECK_Y - 0.04, tz);
        const topChord = new THREE.Mesh(chordBeamGeo, greenSteelMat);
        topChord.position.set(0, DECK_Y + 2.15, tz);
        const midGuard = new THREE.Mesh(midRailGeo, yellowTrimMat);
        midGuard.position.set(0, DECK_Y + 1.05, tz);
        bGroup.add(botChord, topChord, midGuard);

        for (let stepIdx = 0; stepIdx <= 12; stepIdx++) {
          const sx = -16.8 + stepIdx * 2.8;
          const post = new THREE.Mesh(trussPostGeo, greenSteelMat);
          post.position.set(sx, DECK_Y + 1.08, tz);
          bGroup.add(post);

          if (stepIdx < 12) {
            const diag = new THREE.Mesh(trussDiagGeo, yellowTrimMat);
            diag.position.set(sx + 1.4, DECK_Y + 1.08, tz);
            diag.rotation.z = stepIdx % 2 === 0 ? 0.68 : -0.68;
            bGroup.add(diag);
          }
        }
      });

      // 4. Pitched Galvanized Canopy Roof + Ribs + Night Under-Canopy LED Strips
      [-1.0, 1.0].forEach((rz) => {
        const roofPanel = new THREE.Mesh(roofSlopeGeo, canopyMat);
        roofPanel.position.set(0, DECK_Y + 2.52, rz * 0.92);
        roofPanel.rotation.x = rz < 0 ? 0.16 : -0.16;
        bGroup.add(roofPanel);
      });
      for (let rx = -16.0; rx <= 16.01; rx += 4.0) {
        const rib = new THREE.Mesh(roofRibGeo, greenSteelMat);
        rib.position.set(rx, DECK_Y + 2.34, 0);
        bGroup.add(rib);
      }
      [-10.5, -3.5, 3.5, 10.5].forEach((lx) => {
        const lamp = new THREE.Mesh(underLightGeo, bulbMat);
        lamp.position.set(lx, DECK_Y + 2.26, 0);
        bGroup.add(lamp);
      });

      // 5. Dual-Faced Overpass Signboards facing oncoming & outbound drivers
      const signTex = createSignboardTexture(
        `PEDESTRIAN OVERPASS • ${spec.name}`,
        'USE FOOTBRIDGE • KEEP EXPRESSWAY CLEAR',
        spec.color
      );
      const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.32 });
      [-1.7, 1.7].forEach((sz) => {
        const sb = new THREE.Mesh(signBoardGeo, signMat);
        sb.position.set(0, DECK_Y + 1.15, sz);
        if (sz < 0) sb.rotation.y = Math.PI;
        bGroup.add(sb);
      });

      // 6. Two Full Staircase Flights (-X Right Sidewalk & +X Left Sidewalk)
      [-SIDE_OFFSET_X, SIDE_OFFSET_X].forEach((sx) => {
        const landing = new THREE.Mesh(topLandingGeo, concreteMat);
        landing.position.set(sx, DECK_Y - 0.21, 0);
        const footApron = new THREE.Mesh(footApronGeo, concreteMat);
        footApron.position.set(sx, 0.08, STAIR_FOOT_Z + 1.2);
        const midPier = new THREE.Mesh(stairMidPierGeo, concreteMat);
        midPier.position.set(sx, 1.95, (STAIR_TOP_Z + STAIR_FOOT_Z) / 2);
        bGroup.add(landing, footApron, midPier);

        // Twin Steel Stringers + Handrails along the 10.4m run
        [-1.08, 1.08].forEach((ox) => {
          const stringer = new THREE.Mesh(stairStringerGeo, greenSteelMat);
          stringer.position.set(sx + ox, (DECK_Y + 0.22) / 2 - 0.14, (STAIR_TOP_Z + STAIR_FOOT_Z) / 2);
          stringer.rotation.x = STAIR_PITCH;
          const rail = new THREE.Mesh(stairRailGeo, handrailMat);
          rail.position.set(sx + ox, (DECK_Y + 0.22) / 2 + 0.96, (STAIR_TOP_Z + STAIR_FOOT_Z) / 2);
          rail.rotation.x = STAIR_PITCH;
          bGroup.add(stringer, rail);
        });

        // 18 Stepped Stair Treads + Handrail Posts
        const stepCount = 18;
        for (let k = 0; k < stepCount; k++) {
          const f = (k + 0.5) / stepCount;
          const tz = STAIR_TOP_Z + f * STAIR_RUN;
          const ty = DECK_Y - f * STAIR_RISE;
          const tread = new THREE.Mesh(stairStepGeo, walkwayMat);
          tread.position.set(sx, ty - 0.08, tz);
          bGroup.add(tread);

          if (k % 4 === 0 || k === stepCount - 1) {
            [-1.08, 1.08].forEach((ox) => {
              const post = new THREE.Mesh(stairPostGeo, yellowTrimMat);
              post.position.set(sx + ox, ty + 0.48, tz);
              bGroup.add(post);
            });
          }
        }
      });

      root.add(bGroup);
      this.pedestrianHighBridges.push({
        id: spec.id,
        name: spec.name,
        centerX: spec.centerX,
        z: spec.z,
        stairFootZ: spec.z + STAIR_FOOT_Z,
        deckY: DECK_Y,
        sideOffsetX: SIDE_OFFSET_X,
      });
    });

    this.scene.add(root);
  }


  /**
   * Builds the 3D Zuuks-Style Gas Stations with Paved Pull-Off Side Lanes
   * and static THREE.Box3 Refueling Bounding Zones!
   */
  private setupGasStations() {
    this.gasStationZones = [];
    this.fuelPumpPositions = [];
    this.gasAttendants = [];
    this.gasStationPylons = [];
    const stationSpecs = [
      { id: 'gas-0', name: 'Conoil Express Service Bay', brand: 'CONOIL', z: 210, x: -18.5, color: 0x16a34a, accentHex: '#16a34a' },
      { id: 'gas-1', name: 'Total Energies Express Plaza', brand: 'TOTAL', z: 520, x: 18.5, color: 0xdc2626, accentHex: '#dc2626' },
      { id: 'gas-2', name: 'Oando Mega Petrol Station', brand: 'OANDO', z: 1750, x: 18.5, color: 0x0284c7, accentHex: '#0284c7' },
    ];

    const bollardGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.85, 10);
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const bollardStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const oilStainGeo = new THREE.CircleGeometry(1.05, 14);
    const oilStainMat = new THREE.MeshBasicMaterial({
      color: 0x09090b,
      transparent: true,
      opacity: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const ledPanelMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    });
    const roadAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86, metalness: 0.06 });
    const concreteForecourtMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
    const whiteLineMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const lanePaintGreen = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const lanePaintAmber = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.65 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.25 });

    // Helper: Crisp painted pavement arrow texture for IN / OUT lanes
    const makeLaneStencilTex = (label: string, accent: string) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const g = c.getContext('2d')!;
      g.clearRect(0, 0, 256, 512);
      g.fillStyle = 'rgba(24,24,27,0.65)';
      g.fillRect(28, 16, 200, 480);
      g.strokeStyle = accent;
      g.lineWidth = 10;
      g.strokeRect(34, 22, 188, 468);
      // Chevron arrow pointing up (+Z)
      g.fillStyle = accent;
      g.beginPath();
      g.moveTo(128, 70);
      g.lineTo(196, 175);
      g.lineTo(154, 175);
      g.lineTo(154, 290);
      g.lineTo(102, 290);
      g.lineTo(102, 175);
      g.lineTo(60, 175);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = 'bold 44px sans-serif';
      g.textAlign = 'center';
      g.fillText(label, 128, 375);
      g.fillStyle = accent;
      g.font = 'bold 26px monospace';
      g.fillText('SLOW 15', 128, 425);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const inStencilTex = makeLaneStencilTex('DRIVE IN', '#22c55e');
    const outStencilTex = makeLaneStencilTex('EXIT', '#facc15');

    stationSpecs.forEach((st, stIdx) => {
      const group = new THREE.Group();
      group.position.set(st.x, 0, st.z);
      const isRightSide = st.x < 0;
      const roadFacingSign = isRightSide ? 1 : -1;

      // 1. Clean Flush Asphalt Forecourt strictly outside expressway (|x| = 14.0 .. 28.0, top Y = 0.015)
      // Never overlaps the expressway asphalt or white lane dashes!
      const bayAsphalt = new THREE.Mesh(
        new THREE.BoxGeometry(14.0, 0.03, 68),
        roadAsphaltMat
      );
      bayAsphalt.position.set(isRightSide ? -2.5 : 2.5, 0.0, 0);
      group.add(bayAsphalt);

      // Raised back concrete apron behind pump island (for shop & attendants)
      const backApron = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 0.04, 52),
        concreteForecourtMat
      );
      backApron.position.set(isRightSide ? -6.5 : 6.5, 0.002, 0);
      group.add(backApron);

      // Smooth painted curb opening dashes at expressway edge (|x| = 14.05, local x = ±4.45)
      // On -X (isRightSide=true), traffic drives +Z: enter at -Z (-28), exit at +Z (+28).
      // On +X (isRightSide=false), oncoming traffic drives -Z: enter at +Z (+28), exit at -Z (-28).
      const entryZSign = isRightSide ? -1 : 1;
      const edgeX = isRightSide ? 4.45 : -4.45;
      [-28, -22, -16, 16, 22, 28].forEach((dz) => {
        const isEntrySide = dz * entryZSign > 0;
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.6), isEntrySide ? lanePaintGreen : lanePaintAmber);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(edgeX, 0.02, dz);
        group.add(dash);
      });

      // Clean Drive-In and Drive-Out Painted Lane Stencils & Guide Lines aligned with actual lane direction
      const laneCenterOffset = isRightSide ? 1.2 : -1.2; // World |x| = 17.3 (clean center of fueling lane)
      const inStencil = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 7.6),
        new THREE.MeshBasicMaterial({ map: inStencilTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      inStencil.rotation.x = -Math.PI / 2;
      inStencil.rotation.z = isRightSide ? Math.PI - 0.22 : -0.22;
      inStencil.position.set(laneCenterOffset + roadFacingSign * 1.1, 0.021, entryZSign * 23.5);
      group.add(inStencil);

      const outStencil = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 7.6),
        new THREE.MeshBasicMaterial({ map: outStencilTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      outStencil.rotation.x = -Math.PI / 2;
      outStencil.rotation.z = isRightSide ? Math.PI + 0.22 : 0.22;
      outStencil.position.set(laneCenterOffset + roadFacingSign * 1.1, 0.021, -entryZSign * 23.5);
      group.add(outStencil);

      // Crisp Painted Refueling Stop Bay Outline (clean hollow rectangle border, not solid block)
      const outerGuideStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 36.0), whiteLineMat);
      outerGuideStripe.rotation.x = -Math.PI / 2;
      outerGuideStripe.position.set(laneCenterOffset + roadFacingSign * 2.55, 0.02, 0);
      group.add(outerGuideStripe);
      [-2.4, 2.4].forEach((bx) => {
        const sideStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 18.0), lanePaintGreen);
        sideStripe.rotation.x = -Math.PI / 2;
        sideStripe.position.set(laneCenterOffset + bx, 0.021, 0);
        group.add(sideStripe);
      });
      [-9.0, 9.0].forEach((bz) => {
        const endStripe = new THREE.Mesh(new THREE.PlaneGeometry(4.98, 0.18), lanePaintGreen);
        endStripe.rotation.x = -Math.PI / 2;
        endStripe.position.set(laneCenterOffset, 0.021, bz);
        group.add(endStripe);
      });
      [-14, -10.5, 10.5, 14].forEach((cz) => {
        const isEntryChev = cz * entryZSign > 0;
        const chev = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 1.3, 3),
          isEntryChev ? lanePaintGreen : lanePaintAmber
        );
        chev.rotation.x = isRightSide ? Math.PI / 2 : -Math.PI / 2;
        chev.position.set(laneCenterOffset, 0.025, cz);
        group.add(chev);
      });

      // Underground Fuel Tank Manhole Inspection Lids flush on forecourt
      [-7.0, 7.0].forEach((mz) => {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.02, 16), steelMat);
        ring.position.set(laneCenterOffset - roadFacingSign * 1.2, 0.018, mz);
        const lid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46, 0.46, 0.024, 16),
          new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 })
        );
        lid.position.set(laneCenterOffset - roadFacingSign * 1.2, 0.02, mz);
        group.add(ring, lid);
      });

      // Entry "DRIVE IN ➔" and Exit "DRIVE OUT ➔" Roadside Gantry Signposts (matched to traffic direction)
      const signPostX = isRightSide ? -4.8 : 4.8;
      const entrySignTex = createSignboardTexture(`${st.brand} DRIVE-IN`, 'ENTER SLOWLY ➔ FUEL PUMPS', '#15803d');
      const entrySign = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 1.05, 0.2),
        new THREE.MeshStandardMaterial({ map: entrySignTex })
      );
      entrySign.position.set(signPostX, 2.75, entryZSign * 28.0);
      entrySign.rotation.y = isRightSide ? 0.12 : -0.12;
      const entryPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), steelMat);
      entryPole.position.set(signPostX, 1.4, entryZSign * 28.0);
      group.add(entrySign, entryPole);

      const exitSignTex = createSignboardTexture('DRIVE-OUT MERGE ➔', 'CHECK EXPRESSWAY TRAFFIC', '#b45309');
      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 1.05, 0.2),
        new THREE.MeshStandardMaterial({ map: exitSignTex })
      );
      exitSign.position.set(signPostX, 2.75, -entryZSign * 28.0);
      exitSign.rotation.y = isRightSide ? -0.12 : 0.12;
      const exitPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), steelMat);
      exitPole.position.set(signPostX, 1.4, -entryZSign * 28.0);
      group.add(exitSign, exitPole);

      // Subtle Oil Stain Decals inside bay
      [-4.8, 0.4, 4.4].forEach((oz, oIdx) => {
        const stain = new THREE.Mesh(oilStainGeo, oilStainMat);
        stain.rotation.x = -Math.PI / 2;
        stain.scale.set(0.95 + (oIdx % 2) * 0.35, 0.8 + oIdx * 0.15, 1);
        stain.position.set(laneCenterOffset + (oIdx - 1) * 0.35, 0.019, oz);
        group.add(stain);
      });

      // Layer-1 Mini-Map Fuel Station Beacon
      const miniMapFuelPad = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 28),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      miniMapFuelPad.rotation.x = -Math.PI / 2;
      miniMapFuelPad.position.set(0, 6.2, 0);
      miniMapFuelPad.layers.set(1);
      group.add(miniMapFuelPad);

      // 2. Double-Tiered Branded Station Canopy Roof + Glowing Underside Recessed LED Panels
      const canopyCenterX = isRightSide ? -1.4 : 1.4;
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 0.65, 24),
        new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.38, metalness: 0.15 })
      );
      canopy.position.set(canopyCenterX, 5.45, 0);
      const canopyTrim = new THREE.Mesh(
        new THREE.BoxGeometry(11.75, 0.16, 24.15),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      canopyTrim.position.set(canopyCenterX, 5.2, 0);
      const canopySoffit = new THREE.Mesh(
        new THREE.BoxGeometry(11.1, 0.08, 23.4),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
      );
      canopySoffit.position.set(canopyCenterX, 5.08, 0);
      group.add(canopy, canopyTrim, canopySoffit);

      [canopyCenterX - 2.6, canopyCenterX + 2.6].forEach((lx) => {
        [-6.5, 0, 6.5].forEach((lz) => {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 2.8), ledPanelMat);
          panel.position.set(lx, 5.03, lz);
          group.add(panel);
        });
      });

      // 3. Station Brand Fascia Signboard (Front, Back & Expressway Side — Live-updatable canvas!)
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 768;
      signCanvas.height = 128;
      const signCtx = signCanvas.getContext('2d')!;
      signCtx.fillStyle = '#18181b';
      signCtx.fillRect(0, 0, 768, 128);
      signCtx.fillStyle = '#facc15';
      signCtx.fillRect(0, 0, 768, 10);
      signCtx.fillRect(0, 118, 768, 10);
      signCtx.fillStyle = '#ffffff';
      signCtx.font = 'bold 38px sans-serif';
      signCtx.textAlign = 'center';
      signCtx.fillText(`${st.brand} · PMS ₦900/L`, 384, 56);
      signCtx.fillStyle = '#facc15';
      signCtx.font = 'bold 22px monospace';
      signCtx.fillText('DRIVE IN ➔ FUEL PUMPS ➔ DRIVE OUT', 384, 98);
      const signTex = new THREE.CanvasTexture(signCanvas);
      signTex.colorSpace = THREE.SRGBColorSpace;

      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: 0xffffff,
        emissiveMap: signTex,
        emissiveIntensity: 0.22,
      });
      [-12.05, 12.05].forEach((sz) => {
        const sign = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.15, 0.2), signMat);
        sign.position.set(canopyCenterX, 5.5, sz);
        group.add(sign);
      });
      // Expressway-facing canopy fascia banner
      const roadFascia = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 22.8), signMat);
      roadFascia.position.set(canopyCenterX + roadFacingSign * 5.85, 5.5, 0);
      group.add(roadFascia);

      // 3b. Digital LED Price Board Pylon (Fluctuating ₦900–₦3,000/L live updates — pole stops cleanly below board)
      const pylonCanvas = document.createElement('canvas');
      pylonCanvas.width = 256;
      pylonCanvas.height = 384;
      const pCtx = pylonCanvas.getContext('2d')!;
      this.drawStationPylonCanvas(pCtx, st.brand, st.accentHex, 900);
      const pylonTex = new THREE.CanvasTexture(pylonCanvas);
      pylonTex.colorSpace = THREE.SRGBColorSpace;
      const pylonPole = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.15, 0.38), steelMat);
      pylonPole.position.set(roadFacingSign * 3.7, 1.075, entryZSign * 18.5);
      const pylonMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 3.6, 0.36),
        new THREE.MeshStandardMaterial({
          map: pylonTex,
          emissive: 0xffffff,
          emissiveMap: pylonTex,
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
      );
      pylonMesh.position.set(roadFacingSign * 3.7, 3.9, entryZSign * 18.5);
      pylonMesh.rotation.y = isRightSide ? Math.PI * 0.16 : -Math.PI * 0.16;
      group.add(pylonPole, pylonMesh);

      this.gasStationPylons.push({
        stationId: st.id,
        brand: st.brand,
        accentHex: st.accentHex,
        canvas: pylonCanvas,
        ctx: pCtx,
        tex: pylonTex,
        signTexCanvas: signCanvas,
        signTexCtx: signCtx,
        signTex,
      });

      // Canopy Pillars (Positioned cleanly outside drive-in/drive-out bay)
      const pillarXs = isRightSide ? [-5.8, 3.6] : [-3.6, 5.8];
      pillarXs.forEach((colX) => {
        [-10.2, 10.2].forEach((pz) => {
          const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.42, 0.68),
            new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.5 })
          );
          base.position.set(colX, 0.22, pz);
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.24, 5.05, 12),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
          );
          col.position.set(colX, 2.7, pz);
          group.add(base, col);
        });
      });

      // Fuel Pump Island + Multi-Part 3D Fuel Dispensers w/ Curved Rubber Hoses + Fire Extinguisher
      const pumpSideX = isRightSide ? -3.6 : 3.6;
      const islandPad = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.18, 11.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
      );
      islandPad.position.set(pumpSideX, 0.09, 0);
      const islandCurbTrim = new THREE.Mesh(
        new THREE.BoxGeometry(2.18, 0.06, 11.48),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      islandCurbTrim.position.set(pumpSideX, 0.045, 0);
      group.add(islandPad, islandCurbTrim);

      [-3.2, 3.2].forEach((pz) => {
        const dispenser = new THREE.Group();
        dispenser.position.set(pumpSideX, 0.18, pz);

        // Plinth + Core Body + Branded Upper Crown
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.22, 1.75),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
        );
        plinth.position.y = 0.11;
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.02, 1.55, 1.56),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.4, roughness: 0.3 })
        );
        body.position.y = 0.98;
        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(1.08, 0.34, 1.66),
          new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.35 })
        );
        crown.position.y = 1.9;
        dispenser.add(plinth, body, crown);

        // Digital LED Meter Face (Naira & Liters Display)
        const meterScreen = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.44, 0.86),
          new THREE.MeshBasicMaterial({ color: 0x22c55e })
        );
        meterScreen.position.set(roadFacingSign * 0.51, 1.38, 0);
        const meterBack = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.44, 0.86),
          new THREE.MeshBasicMaterial({ color: 0x22c55e })
        );
        meterBack.position.set(-roadFacingSign * 0.51, 1.38, 0);
        dispenser.add(meterScreen, meterBack);

        // Curved Rubber Fuel Hose (TubeGeometry) + Silver Nozzle Holster
        const hoseCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(roadFacingSign * 0.48, 1.58, 0.55),
          new THREE.Vector3(roadFacingSign * 0.72, 1.15, 0.68),
          new THREE.Vector3(roadFacingSign * 0.68, 0.62, 0.52),
          new THREE.Vector3(roadFacingSign * 0.52, 0.98, 0.38),
        ]);
        const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 12, 0.032, 8, false), hoseMat);
        const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), steelMat);
        nozzle.position.set(roadFacingSign * 0.53, 1.04, 0.38);
        dispenser.add(hose, nozzle);

        group.add(dispenser);

        this.fuelPumpPositions.push({
          stationId: st.id,
          stationName: st.name,
          brand: st.brand,
          x: st.x + pumpSideX,
          z: st.z + pz,
          pricePerLiter: 900,
        });
      });

      // Red Fire Extinguisher Stand in middle of pump island
      const extBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
      );
      extBody.position.set(pumpSideX, 0.52, 0);
      const extValve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.12, 8), steelMat);
      extValve.position.set(pumpSideX, 0.88, 0);
      group.add(extBody, extValve);

      // Safety Bollards guarding pump island ends
      [-6.0, 6.0].forEach((bz) => {
        [-0.8, 0.8].forEach((bx) => {
          const b = new THREE.Mesh(bollardGeo, bollardMat);
          b.position.set(pumpSideX + bx, 0.44, bz);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.18, 10), bollardStripeMat);
          cap.position.set(pumpSideX + bx, 0.74, bz);
          group.add(b, cap);
        });
      });

      // Air / Water Tire Gauge Station at front apron
      const airStation = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 1.5, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
      );
      airStation.position.set(pumpSideX, 0.76, -9.2);
      const airFace = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.5, 0.5),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      airFace.position.set(pumpSideX + roadFacingSign * 0.42, 1.06, -9.2);
      group.add(airStation, airFace);

      // Convenience Shop Kiosk ("FUEL MART") w/ storefront glass & awning behind pump island
      const shopX = isRightSide ? -8.2 : 8.2;
      const martTex = createSignboardTexture('FUEL MART', 'JERRYCANS • DRINKS • OIL', '#0f172a');
      const kiosk = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 3.3, 8.6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
      );
      kiosk.position.set(shopX, 1.66, 11.5);
      const kioskRoof = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.25, 9.0),
        new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.45 })
      );
      kioskRoof.position.set(shopX, 3.4, 11.5);
      const kioskGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.8, 5.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.7 })
      );
      kioskGlass.position.set(shopX + roadFacingSign * 1.62, 1.25, 11.5);
      const kioskSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.9, 7.6),
        new THREE.MeshStandardMaterial({ map: martTex })
      );
      kioskSign.position.set(shopX + roadFacingSign * 1.66, 2.85, 11.5);
      group.add(kiosk, kioskRoof, kioskGlass, kioskSign);

      // Pump Attendant in Bright Orange Overall w/ Reflective Trim & Branded Cap
      const attendant = buildStylizedHuman({
        topColor: 0xea580c,
        accentColor: 0xfacc15,
        pantsColor: 0xc2410c,
        hairStyle: 'CAP',
        hairColor: st.color,
        skinColor: 0x5c341d,
        waving: true,
        scale: 0.98,
      });
      attendant.position.set(isRightSide ? -2.2 : 2.2, 0.015, 0.8);
      attendant.rotation.y = isRightSide ? Math.PI / 2 : -Math.PI / 2;
      group.add(attendant);
      this.gasAttendants.push({
        group: attendant,
        armR: (attendant.userData.armR as THREE.Group) || attendant,
        phase: stIdx * 1.4,
      });

      this.scene.add(group);
      this.gasStationMeshes.push(group);

      // 4. Static 3D Bounding Box representing the drivable Gas Station Forecourt Bay
      const minX = isRightSide ? -23.5 : 13.5;
      const maxX = isRightSide ? -13.5 : 23.5;
      const zoneBox = new THREE.Box3(
        new THREE.Vector3(minX, -1.0, st.z - 18),
        new THREE.Vector3(maxX, 6.0, st.z + 18)
      );
      this.gasStationZones.push({
        id: st.id,
        name: st.name,
        brand: st.brand,
        box: zoneBox,
        stationZ: st.z,
        pricePerLiter: 900,
      });
    });
  }

  private setupBlackMarketAndSafehouseProps() {
    this.blackMarketFuelSpots = [];
    const bmSpecs = [
      { id: 'bm-1', name: 'Oshodi Express Fuel Hawker', locationName: 'Mile 2 / Mushin Verge', z: 360, x: -16.5 },
      { id: 'bm-2', name: 'Anthony Black-Market Kegs', locationName: 'Anthony Roadside Layby', z: 980, x: 16.5 },
      { id: 'bm-3', name: 'Yaba Underbridge Keg Plug', locationName: 'Jibowu / Yaba Verge', z: 1550, x: -16.5 },
    ];

    const kegGeo = new THREE.BoxGeometry(0.38, 0.52, 0.28);
    const kegMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });

    bmSpecs.forEach((bm) => {
      const grp = new THREE.Group();
      grp.position.set(bm.x, this.getWalkSurfaceHeightAt(bm.x, bm.z), bm.z);

      // Crate table + 3 yellow fuel jerrycans
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.45, 1.0),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
      );
      table.position.set(0, 0.22, 0);
      grp.add(table);

      [-0.42, 0, 0.42].forEach((kx) => {
        const keg = new THREE.Mesh(kegGeo, kegMat);
        keg.position.set(kx, 0.7, 0);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), capMat);
        cap.position.set(kx + 0.08, 0.98, 0);
        grp.add(keg, cap);
      });

      // Roadside sign + Hawker figure
      const bmTex = createSignboardTexture('BLACK MARKET FUEL', '10L KEGS • EMERGENCY PMS', '#b45309');
      const bmSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.75, 1.8),
        new THREE.MeshStandardMaterial({ map: bmTex })
      );
      bmSign.position.set(bm.x < 0 ? 0.9 : -0.9, 1.65, 0);
      grp.add(bmSign);

      const hawker = buildStylizedHuman({
        topColor: 0x15803d,
        accentColor: 0xfacc15,
        pantsColor: 0x1e293b,
        hairStyle: 'CAP',
        hairColor: 0xd97706,
        skinColor: 0x4a2c18,
        lightweight: true,
      });
      hawker.position.set(0, 0, -0.75);
      grp.add(hawker);

      this.scene.add(grp);
      this.blackMarketFuelSpots.push({
        id: bm.id,
        name: bm.name,
        locationName: bm.locationName,
        x: bm.x,
        z: bm.z,
        group: grp,
      });
    });

    // Tutorial Safehouse Compound Gate + Towering Sky-Beam + Floating Arrow + 3D Mushin House (at z = 380m)
    const shGroup = new THREE.Group();
    shGroup.position.set(-12.5, 0.04, 380);
    shGroup.visible = false;

    // 1. Wide Double Glowing Ground Stop Pad
    const ringGeo = new THREE.RingGeometry(2.8, 3.8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    shGroup.add(ringMesh);

    const outerRingMesh = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.9, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    outerRingMesh.rotation.x = -Math.PI / 2;
    shGroup.add(outerRingMesh);

    const innerDisk = new THREE.Mesh(
      new THREE.CircleGeometry(2.75, 28),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.34,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    innerDisk.rotation.x = -Math.PI / 2;
    shGroup.add(innerDisk);

    // 2. 55-Meter Vertical Glowing Emerald Sky-Beam Pillar + Bright Core (visible from jail exit 380m away!)
    const beamOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 2.2, 55, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beamOuter.position.set(0, 27.5, 0);
    shGroup.add(beamOuter);

    const beamCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.38, 55, 12),
      new THREE.MeshBasicMaterial({
        color: 0x86efac,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    beamCore.position.set(0, 27.5, 0);
    shGroup.add(beamCore);

    // 3. Giant Floating Bobbing & Spinning 3D Down-Arrow Marker
    const arrowGroup = new THREE.Group();
    arrowGroup.position.set(0, 10.8, 0);
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const arrowTrimMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.4, 10), arrowMat);
    arrowShaft.position.y = 1.6;
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.3, 8), arrowMat);
    arrowHead.rotation.x = Math.PI;
    arrowHead.position.y = -0.35;
    const beaconDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), arrowTrimMat);
    beaconDiamond.position.y = 3.5;
    arrowGroup.add(arrowShaft, arrowHead, beaconDiamond);
    shGroup.add(arrowGroup);

    // 4. Overhead Road-Side Welcome Gantry Archway facing incoming player (-Z)
    const gantryPillarMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
    [-3.6, 2.8].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.6, 10), gantryPillarMat);
      post.position.set(gx, 3.3, -1.8);
      shGroup.add(post);
    });
    const shTex = createSignboardTexture('🏠 YOUR NEW PLACE · MUSHIN', 'PULL IN & STOP IN GREEN ZONE', '#15803d');
    const shGantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.85, 0.35),
      new THREE.MeshStandardMaterial({
        map: shTex,
        emissive: 0xffffff,
        emissiveMap: shTex,
        emissiveIntensity: 0.42,
      })
    );
    shGantrySign.position.set(-0.4, 6.4, -1.8);
    shGroup.add(shGantrySign);

    this.scene.add(shGroup);
    this.tutorialSafehouseGroup = shGroup;
    this.tutorialSafehouseRing = ringMesh;
    this.tutorialSafehouseOuterRing = outerRingMesh;
    this.tutorialSafehouseArrow = arrowGroup;
    this.tutorialSafehouseBeam = beamOuter;

    // Jerrycan pouring stream mesh (shown near vehicle fuel cap during road refuel)
    const pourGeo = new THREE.CylinderGeometry(0.035, 0.02, 0.65, 8);
    const pourMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85 });
    const pourMesh = new THREE.Mesh(pourGeo, pourMat);
    pourMesh.visible = false;
    this.scene.add(pourMesh);
    this.jerrycanPourMesh = pourMesh;
  }

  private createBrokenDownVehicle(
    kind: 'SEDAN' | 'SUV' | 'DANFO',
    colorHex: number,
    missingWheelSide: 1 | -1 = -1,
    hoodOpen: boolean = true
  ): THREE.Group {
    const g = new THREE.Group();
    const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.62, metalness: 0.25 });
    const rustMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const blockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });
    const standMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, transparent: true, opacity: 0.7 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.7 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
    const oilMat = new THREE.MeshBasicMaterial({ color: 0x09090b, transparent: true, opacity: 0.72 });

    const chassis = new THREE.Group();
    const isDanfo = kind === 'DANFO';
    const isSuv = kind === 'SUV';
    const w = isDanfo ? 2.1 : isSuv ? 2.0 : 1.88;
    const l = isDanfo ? 4.8 : 4.55;
    const h = isDanfo ? 1.02 : isSuv ? 0.68 : 0.48;
    const wheelR = isDanfo ? 0.36 : isSuv ? 0.40 : 0.33;

    // Slight tilt because one front wheel is removed and propped on cinder blocks / jack stands
    chassis.position.y = 0.14;
    chassis.rotation.z = missingWheelSide * 0.065;
    chassis.rotation.x = hoodOpen ? -0.025 : 0.02;
    g.add(chassis);

    // Main rusted/damaged body
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(w, h, l * (hoodOpen && !isDanfo ? 0.72 : 1.0)), paintMat);
    lowerBody.position.set(0, wheelR + h / 2, hoodOpen && !isDanfo ? -l * 0.14 : 0);
    chassis.add(lowerBody);

    // Cabin / roof
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(w * (isDanfo ? 0.96 : 0.84), isDanfo ? 0.82 : isSuv ? 0.7 : 0.5, l * (isDanfo ? 0.9 : 0.52)),
      paintMat
    );
    cab.position.set(0, wheelR + h + (isDanfo ? 0.4 : isSuv ? 0.34 : 0.24), isDanfo ? -0.1 : -0.32);
    const cabGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w * (isDanfo ? 0.98 : 0.86), isDanfo ? 0.54 : 0.42, l * (isDanfo ? 0.82 : 0.44)),
      glassMat
    );
    cabGlass.position.copy(cab.position);
    chassis.add(cab, cabGlass);

    if (isDanfo) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.18, l * 0.96), darkMat);
      stripe.position.set(0, wheelR + h * 0.72, 0);
      chassis.add(stripe);
    }

    // Popped-open engine bay & propped hood on sedans / SUVs
    if (!isDanfo) {
      const bayWalls = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.8, l * 0.28), paintMat);
      bayWalls.position.set(0, wheelR + h * 0.4, l * 0.36);
      const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(w * 0.54, h * 0.72, l * 0.2), darkMat);
      engineBlock.position.set(0, wheelR + h * 0.48, l * 0.36);
      const radiator = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, h * 0.55, 0.08), rustMat);
      radiator.position.set(0, wheelR + h * 0.42, l * 0.48);
      chassis.add(bayWalls, engineBlock, radiator);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.06, l * 0.28), paintMat);
      hood.position.set(0, wheelR + h + (hoodOpen ? 0.42 : 0.02), l * (hoodOpen ? 0.28 : 0.36));
      if (hoodOpen) hood.rotation.x = -0.68;
      chassis.add(hood);
    }

    // Front & rear bumpers (front bumper slightly hanging askew)
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.16, 0.2), darkMat);
    frontBumper.position.set(0.04, wheelR + 0.04, l / 2 + 0.06);
    frontBumper.rotation.z = 0.08;
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.16, 0.18), darkMat);
    rearBumper.position.set(0, wheelR + 0.08, -l / 2 - 0.04);
    chassis.add(frontBumper, rearBumper);

    // 3 mounted wheels + 1 MISSING wheel propped on red jack stand & grey cinder blocks
    const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.24, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wheelR * 0.55, wheelR * 0.55, 0.26, 12);
    rimGeo.rotateZ(Math.PI / 2);

    const missingPos: [number, number] = [missingWheelSide * (w / 2), 1.32];
    const wheelCoords: Array<[number, number]> = [
      [w / 2, 1.32],
      [-w / 2, 1.32],
      [w / 2, -1.32],
      [-w / 2, -1.32],
    ];
    wheelCoords.forEach(([wx, wz]) => {
      if (wx === missingPos[0] && wz === missingPos[1]) {
        // Empty brake hub + cinder blocks & red jack stand under frame rail
        const hubRotor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), rustMat);
        hubRotor.rotation.z = Math.PI / 2;
        hubRotor.position.set(wx * 0.88, wheelR, wz);
        chassis.add(hubRotor);

        const cinderBlock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.24), blockMat);
        cinderBlock.position.set(wx * 0.72, 0.12, wz - 0.18);
        const jackStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.34, 6), standMat);
        jackStand.position.set(wx * 0.72, 0.17, wz + 0.2);
        g.add(cinderBlock, jackStand);
      } else {
        const wMesh = new THREE.Mesh(wheelGeo, tireMat);
        wMesh.position.set(wx, wheelR, wz);
        wMesh.add(new THREE.Mesh(rimGeo, chromeMat));
        chassis.add(wMesh);
      }
    });

    // Detached spare tyre lying flat beside the broken car
    const detachedTire = new THREE.Mesh(wheelGeo, tireMat);
    detachedTire.rotation.z = Math.PI / 2;
    detachedTire.position.set(missingWheelSide * (w / 2 + 0.72), 0.13, 0.85);
    detachedTire.add(new THREE.Mesh(rimGeo, chromeMat));
    g.add(detachedTire);

    // Dark oil spill puddle underneath engine bay & 2 orange mechanic safety cones
    const oilPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.85, 14), oilMat);
    oilPuddle.rotation.x = -Math.PI / 2;
    oilPuddle.position.set(0, 0.015, 1.15);
    g.add(oilPuddle);

    [-1.1, 1.1].forEach((cx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 8), coneMat);
      cone.position.set(cx, 0.24, l / 2 + 0.65);
      g.add(cone);
    });

    return g;
  }

  /**
   * Builds 3D Walled Mechanic Drive-In Compounds along the highway where players can pull off
   * the road through an entrance gate archway onto a hydraulic service ramp for instant repairs & upgrades!
   */
  private setupMechanicCompounds() {
    this.mechanicCompoundZones = [];
    const compoundSpecs = [
      {
        id: 'mech-0',
        mechanicName: 'Baba Suwe',
        name: 'Baba Suwe Drive-In Mechanic Compound',
        specialty: 'Engine Overhaul • Radiator • Bull-Bar & Sound System',
        z: 95,
        x: 20.5, // Left side (+X) just after exiting Oshodi Motor Park
      },
      {
        id: 'mech-1',
        mechanicName: 'Baba Kazeem',
        name: 'Ladipo Auto Parts & Mechanic Village',
        specialty: 'Complete Chassis Repair • Turbo • Custom Upgrades',
        z: 1160,
        x: -20.5, // Right side (-X) near Mushin / Ladipo
      },
      {
        id: 'mech-2',
        mechanicName: 'Master Kabiru',
        name: 'Surulere / Costain Express Mechanic Yard',
        specialty: 'Heavy Duty Shocks • Brake Servicing • Body Work',
        z: 2295,
        x: -20.5, // Right side (-X) Mainland corridor cleanly clear of Third Mainland Bridge
      },
    ];

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const rampSteelMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.35 });
    const roofTinMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.6 });
    const tyreMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const kioskWallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const kioskTrimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
    const kioskCounterMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });

    compoundSpecs.forEach((mc) => {
      const group = new THREE.Group();
      group.position.set(mc.x, 0, mc.z);
      const isLeft = mc.x > 0; // +X is left of highway, -X is right of highway
      const roadEdgeSign = isLeft ? -1 : 1; // Direction back toward the main highway

      // 1. Wide Concrete Compound Yard & Drive-In Apron connecting to the highway
      const yardFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 48), concreteMat);
      yardFloor.rotation.x = -Math.PI / 2;
      yardFloor.position.set(0, 0.025, 0);
      group.add(yardFloor);

      // Glowing Cyan/Amber Drive-In Service Pit Floor Marker
      const serviceBayPad = new THREE.Mesh(
        new THREE.PlaneGeometry(7.5, 20),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 })
      );
      serviceBayPad.rotation.x = -Math.PI / 2;
      serviceBayPad.position.set(roadEdgeSign * 1.5, 0.06, 0);
      group.add(serviceBayPad);

      // Satellite Mini-Map Layer-1 Blue Mechanic Beacon
      const miniMapMechPad = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      miniMapMechPad.rotation.x = -Math.PI / 2;
      miniMapMechPad.position.set(0, 6.4, 0);
      miniMapMechPad.layers.set(1);
      group.add(miniMapMechPad);

      // 2. Perimeter Compound Walls (Back Wall + North/South Side Walls, leaving wide highway entrance open)
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.6, 46), wallMat);
      backWall.position.set(-roadEdgeSign * 8.2, 1.3, 0);
      group.add(backWall);

      const backWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 46.2), darkTrimMat);
      backWallTop.position.set(-roadEdgeSign * 8.2, 2.7, 0);
      group.add(backWallTop);

      [-22.5, 22.5].forEach((wz) => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(15, 2.4, 0.6), wallMat);
        sideWall.position.set(-roadEdgeSign * 1.0, 1.2, wz);
        group.add(sideWall);
      });

      // 3. Entrance Gate Pillars & Overhead "MECHANIC DRIVE-IN COMPOUND" Signboard Gantry facing the road
      [-12, 12].forEach((gz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.4, 0.9), wallMat);
        pillar.position.set(roadEdgeSign * 6.2, 2.7, gz);
        group.add(pillar);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.95), darkTrimMat);
        stripe.position.set(roadEdgeSign * 6.2, 1.2, gz);
        group.add(stripe);
      });

      const gateTex = createSignboardTexture(
        `🔧 ${mc.name.toUpperCase()}`,
        'DRIVE IN FOR REPAIRS • OVERHAUL • UPGRADES',
        '#0369a1'
      );
      const gateSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 1.9, 25.5),
        new THREE.MeshStandardMaterial({ map: gateTex, roughness: 0.3 })
      );
      gateSign.position.set(roadEdgeSign * 6.2, 5.1, 0);
      group.add(gateSign);

      // Perpendicular Roadside Pointer Signboard so drivers approaching from down the highway see it clearly
      const approachSign = new THREE.Mesh(
        new THREE.BoxGeometry(9.5, 1.7, 0.35),
        new THREE.MeshStandardMaterial({ map: gateTex, roughness: 0.3 })
      );
      approachSign.position.set(roadEdgeSign * 2.5, 4.8, -19);
      group.add(approachSign);

      // 4. Corrugated Iron Mechanic Workshop Shed, 2-Post Hydraulic Lift, Engine Hoist & Compressor
      const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.38, 25), roofTinMat);
      shedRoof.position.set(-roadEdgeSign * 3.2, 5.1, 0);
      group.add(shedRoof);

      // Shed Support Columns & Overhead LED Workshop Light Bar
      [-10.5, 0, 10.5].forEach((sz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.1, 0.28), darkTrimMat);
        col.position.set(-roadEdgeSign * 7.2, 2.55, sz);
        group.add(col);
      });
      const bayLightBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.14, 10.5),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.6 })
      );
      bayLightBar.position.set(roadEdgeSign * 1.5, 4.78, 0);
      group.add(bayLightBar);

      // Painted Yellow-Amber Service Bay Alignment Rails & 2-Post Hydraulic Vehicle Lift
      [-1.15, 1.15].forEach((rx) => {
        const rampTrack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 10.8), rampSteelMat);
        rampTrack.position.set(roadEdgeSign * 1.5 + rx, 0.08, 0);
        group.add(rampTrack);
      });

      const liftGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.65 });
      [-1.95, 1.95].forEach((lx) => {
        const liftPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.05, 0.34), rampSteelMat);
        liftPost.position.set(roadEdgeSign * 1.5 + lx, 2.02, 0);
        const postBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), darkTrimMat);
        postBase.position.set(roadEdgeSign * 1.5 + lx, 0.04, 0);
        const liftArm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.18), liftGoldMat);
        liftArm.position.set(roadEdgeSign * 1.5 + (lx > 0 ? lx - 0.55 : lx + 0.55), 0.34, 0.4);
        group.add(liftPost, postBase, liftArm);
      });
      const liftHeader = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 0.3), liftGoldMat);
      liftHeader.position.set(roadEdgeSign * 1.5, 4.05, 0);
      group.add(liftHeader);

      // Heavy Industrial Air Compressor & Lubricant Oil Drums near Back Wall
      const compressorTank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 1.45, 14),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.65 })
      );
      compressorTank.rotation.z = Math.PI / 2;
      compressorTank.position.set(-roadEdgeSign * 6.4, 0.52, -13.5);
      const motorPod = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.42), darkTrimMat);
      motorPod.position.set(-roadEdgeSign * 6.4, 1.05, -13.5);
      group.add(compressorTank, motorPod);

      [0xb91c1c, 0x15803d, 0xd97706].forEach((dCol, dIdx) => {
        const drum = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.96, 12),
          new THREE.MeshStandardMaterial({ color: dCol, roughness: 0.42, metalness: 0.45 })
        );
        drum.position.set(-roadEdgeSign * 6.6, 0.48, -16.2 + dIdx * 0.95);
        group.add(drum);
      });

      // Rolling Yellow Engine Hoist Crane (shifted past kiosk)
      const hoistBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.4), liftGoldMat);
      hoistBase.position.set(-roadEdgeSign * 5.2, 0.08, 10.4);
      const hoistMast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), liftGoldMat);
      hoistMast.position.set(-roadEdgeSign * 5.6, 1.05, 10.4);
      const hoistBoom = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), liftGoldMat);
      hoistBoom.position.set(-roadEdgeSign * 4.9, 2.02, 10.4);
      hoistBoom.rotation.z = roadEdgeSign * 0.18;
      group.add(hoistBase, hoistMast, hoistBoom);

      // Stacked Spare Tyres & Red Tool Chests inside the Compound (clear of kiosk)
      [-10.2, -7.8, 9.6, 11.8].forEach((tz, idx) => {
        for (let h = 0; h < 3; h++) {
          const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.28, 12), tyreMat);
          tyre.position.set(-roadEdgeSign * 6.4, 0.16 + h * 0.29, tz);
          group.add(tyre);
        }
        if (idx % 2 === 0) {
          const toolBox = new THREE.Mesh(
            new THREE.BoxGeometry(1.1, 1.1, 1.8),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4 })
          );
          toolBox.position.set(-roadEdgeSign * 6.8, 0.55, tz + 1.4);
          group.add(toolBox);
        }
      });

      // Broken-Down Vehicles Under Repair parked off the central lift bay (no lane obstruction)
      const brokenSedan = this.createBrokenDownVehicle('SEDAN', 0x991b1b, isLeft ? -1 : 1, true);
      brokenSedan.position.set(-roadEdgeSign * 3.8, 0.025, -14.8);
      brokenSedan.rotation.y = roadEdgeSign * 0.28;
      group.add(brokenSedan);

      const brokenDanfo = this.createBrokenDownVehicle('DANFO', 0xeab308, isLeft ? 1 : -1, false);
      brokenDanfo.position.set(-roadEdgeSign * 4.2, 0.025, 15.2);
      brokenDanfo.rotation.y = roadEdgeSign * 0.35;
      group.add(brokenDanfo);

      const brokenSuv = this.createBrokenDownVehicle('SUV', 0x1e3a8a, isLeft ? -1 : 1, true);
      brokenSuv.position.set(-roadEdgeSign * 5.0, 0.025, -4.6);
      brokenSuv.rotation.y = roadEdgeSign * 0.12;
      group.add(brokenSuv);

      // Clearly Signed Mechanic Reception Kiosk (+Z in local space points toward highway service lane)
      const kioskGroup = new THREE.Group();
      kioskGroup.position.set(-roadEdgeSign * 4.2, 0.025, 5.8);
      kioskGroup.rotation.y = roadEdgeSign * (Math.PI / 2);

      const kBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.2), darkTrimMat);
      kBase.position.set(0, 0.04, 0);
      const kBack = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.4, 0.14), kioskWallMat);
      kBack.position.set(0, 1.24, -1.0);
      const kSideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 2.1), kioskWallMat);
      kSideL.position.set(-1.58, 1.24, 0);
      const kSideR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 2.1), kioskWallMat);
      kSideR.position.set(1.58, 1.24, 0);
      const kFrontHalf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.02, 0.18), kioskTrimMat);
      kFrontHalf.position.set(0, 0.55, 0.96);
      const kCounterTop = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.08, 0.52), kioskCounterMat);
      kCounterTop.position.set(0, 1.08, 0.98);
      const kRoof = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.16, 2.85), kioskTrimMat);
      kRoof.position.set(0, 2.52, 0.22);
      kRoof.rotation.x = 0.08;
      const kLightStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.06, 0.18),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      kLightStrip.position.set(0, 2.34, 0.72);
      const kLaptop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.3), darkTrimMat);
      kLaptop.position.set(-0.6, 1.14, 0.96);
      kioskGroup.add(kBase, kBack, kSideL, kSideR, kFrontHalf, kCounterTop, kRoof, kLightStrip, kLaptop);

      const kioskSignTex = createSignboardTexture(
        `🔧 ${mc.mechanicName.toUpperCase()} KIOSK`,
        'WALK UP & TALK TO MECHANIC • REPAIRS & UPGRADES',
        '#0284c7'
      );
      const kioskSign = new THREE.Mesh(
        new THREE.BoxGeometry(3.45, 0.68, 0.14),
        new THREE.MeshStandardMaterial({
          map: kioskSignTex,
          emissive: 0xffffff,
          emissiveMap: kioskSignTex,
          emissiveIntensity: 0.22,
          roughness: 0.25,
        })
      );
      kioskSign.position.set(0, 2.88, 1.38);
      kioskGroup.add(kioskSign);
      group.add(kioskGroup);

      // Glowing Cyan/Gold Customer Interaction Pad in front of the Kiosk Window
      const talkPadRing = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1.15, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      talkPadRing.rotation.x = -Math.PI / 2;
      talkPadRing.position.set(-roadEdgeSign * 2.2, 0.055, 5.8);
      const talkPadFill = new THREE.Mesh(
        new THREE.CircleGeometry(0.92, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.28 })
      );
      talkPadFill.rotation.x = -Math.PI / 2;
      talkPadFill.position.set(-roadEdgeSign * 2.2, 0.05, 5.8);
      group.add(talkPadRing, talkPadFill);

      // Lead Mechanic NPC standing inside the Reception Kiosk behind the service counter waving at the driver
      const mechNpc = buildStylizedHuman({
        topColor: 0x0284c7,
        accentColor: 0xfacc15,
        pantsColor: 0x1e3a8a,
        hairStyle: 'CAP',
        hairColor: 0xfacc15,
        skinColor: 0x4a2c18,
        waving: true,
        scale: 1.0,
      });
      mechNpc.position.set(-roadEdgeSign * 4.15, 0.105, 5.8);
      mechNpc.rotation.y = roadEdgeSign * Math.PI * 0.5;
      group.add(mechNpc);

      this.scene.add(group);

      // 5. Static 3D Bounding Box (THREE.Box3) for Mechanic Drive-In Compound detection
      const minX = isLeft ? 14.2 : -29.5;
      const maxX = isLeft ? 29.5 : -14.2;
      const zoneBox = new THREE.Box3(
        new THREE.Vector3(minX, -1.0, mc.z - 15),
        new THREE.Vector3(maxX, 6.0, mc.z + 15)
      );
      this.mechanicCompoundZones.push({
        id: mc.id,
        name: mc.name,
        mechanicName: mc.mechanicName,
        specialty: mc.specialty,
        box: zoneBox,
        compoundZ: mc.z,
      });
    });
  }

  /**
   * Builds the redesigned OSHODI TRANSPORT INTERCHANGE & LAMATA BRT TERMINALS
   * inspired by the real Oshodi Interchange:
   * - Twin rounded-end multi-level steel-ribbed Terminal Halls with warm amber-gold gridded glass curtain walls
   * - Iconic diagonal sloped steel space-frame exoskeleton roofs with glowing "Terminal 3" / "Terminal 2" badges
   * - Vivid blue curved roof barrel skylights & curved perimeter feeder canopies
   * - Cable-stayed steel truss skybridge spanning the expressway with lattice pylon towers, radiating stay cables,
   *   and continuous neon purple/magenta LED strip tubes underneath
   * - Covered stepped "OSHODI STATION" pedestrian access stairs, Cowry turnstiles, PIDS boards, & active Blue Long BRT buses
   */
  private setupOshodiBRTStations() {
    this.oshodiBrtStationZones = [];
    this.brtStationShuttleBuses = [];
    this.brtStationCommuterSwarms = [];
    this.oshodiBrtAmberGlassMats = [];
    this.oshodiBrtNeonPurpleMats = [];
    this.oshodiBrtNightGlowMats = [];
    this.oshodiBrtTextures = [];

    const brtTerminals = [
      {
        id: 'oshodi-brt-1',
        name: 'OSHODI BRT TERMINAL 1 (TERMINAL 3 HUB)',
        subtitle: 'CABLE-STAYED SKYBRIDGE • OSHODI ➔ IKEJA • YABA • TBS / CMS',
        centerZ: 96,
        lengthZ: 88,
        isDualTerminalInterchange: false,
      },
      {
        id: 'oshodi-brt-2',
        name: 'OSHODI TRANSPORT INTERCHANGE (TERMINALS 2 & 3)',
        subtitle: 'TWIN EXOSKELETON INTERCHANGE • ABULE-EGBA • IKORODU • CMS',
        centerZ: 1830,
        lengthZ: 92,
        isDualTerminalInterchange: true,
      },
    ];

    // Procedural Textures (SRGBColorSpace)
    const makeAmberGlassTex = (): THREE.CanvasTexture => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      const bg = ctx.createLinearGradient(0, 0, 512, 256);
      bg.addColorStop(0.0, '#d97706');
      bg.addColorStop(0.35, '#fbbf24');
      bg.addColorStop(0.7, '#f59e0b');
      bg.addColorStop(1.0, '#92400e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);

      // Subtle architectural interior window bay glow & steel truss reflections
      const cols = 16;
      const rows = 8;
      const cw = 512 / cols;
      const rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const seed = (r * 19 + col * 11) % 7;
          ctx.fillStyle =
            seed === 0
              ? 'rgba(254, 249, 195, 0.52)'
              : seed <= 2
              ? 'rgba(253, 224, 71, 0.28)'
              : seed === 5
              ? 'rgba(69, 26, 3, 0.34)'
              : 'rgba(180, 83, 9, 0.16)';
          ctx.fillRect(col * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }

      // Subtle diagonal truss reflection streak across the curtain wall
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 7;
      for (let sx = -120; sx < 560; sx += 95) {
        ctx.beginPath();
        ctx.moveTo(sx, 256);
        ctx.lineTo(sx + 160, 0);
        ctx.stroke();
      }

      // Crisp dark curtain-wall steel mullions
      ctx.fillStyle = '#0f172a';
      for (let col = 0; col <= cols; col++) {
        ctx.fillRect(Math.round(col * cw) - 1, 0, 3, 256);
      }
      for (let r = 0; r <= rows; r++) {
        ctx.fillRect(0, Math.round(r * rh) - 1, 512, r % 2 === 0 ? 4 : 2);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(2, 1);
      this.oshodiBrtTextures.push(tex);
      return tex;
    };

    const makeOshodiStationRedSignTex = (): THREE.CanvasTexture => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 192;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 1024, 192);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, 1024, 10);
      ctx.fillRect(0, 182, 1024, 10);

      // Left Lagos crest roundel
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(82, 96, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LASG', 82, 98);

      // Right Blue LAMATA roundel
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(942, 96, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('BRT', 942, 98);

      // Bold red "OSHODI STATION" 3D drop-shadow lettering
      ctx.font = '900 88px sans-serif';
      ctx.fillStyle = '#7f1d1d';
      ctx.fillText('OSHODI STATION', 516, 104);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('OSHODI STATION', 512, 98);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.oshodiBrtTextures.push(tex);
      return tex;
    };

    const makeTerminalBadgeTex = (label: string): THREE.CanvasTexture => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 504, 120);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 256, 66);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.oshodiBrtTextures.push(tex);
      return tex;
    };

    const amberGlassTex = makeAmberGlassTex();
    const oshodiStationSignTex = makeOshodiStationRedSignTex();
    const terminal3BadgeTex = makeTerminalBadgeTex('Terminal 3');
    const terminal2BadgeTex = makeTerminalBadgeTex('Terminal 2');

    // Shared Materials
    const brtLaneBlueMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.72, metalness: 0.08 });
    const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86 });
    const platformConcreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });
    const deckConcreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 });
    const tactileYellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const whiteStripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const exoDarkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.82 });
    const trussSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.76 });
    const steelPillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.82 });
    const roofSheetMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.42, metalness: 0.58 });
    const blueSkylightMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.16,
      metalness: 0.32,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    const amberGlassMat = new THREE.MeshStandardMaterial({
      map: amberGlassTex,
      emissiveMap: amberGlassTex,
      color: 0xffffff,
      emissive: 0xf59e0b,
      emissiveIntensity: this.isNightMode ? 2.6 : 0.22,
      roughness: 0.18,
      metalness: 0.42,
    });
    const neonPurpleMat = new THREE.MeshStandardMaterial({
      color: 0xf5d0fe,
      emissive: 0xd946ef,
      emissiveIntensity: this.isNightMode ? 4.8 : 0.35,
      roughness: 0.18,
    });
    const soffitGlowMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xf59e0b,
      emissiveIntensity: this.isNightMode ? 1.8 : 0.15,
      roughness: 0.45,
      metalness: 0.35,
    });
    const terminal3BadgeMat = new THREE.MeshStandardMaterial({
      map: terminal3BadgeTex,
      emissiveMap: terminal3BadgeTex,
      emissive: 0xfde047,
      emissiveIntensity: this.isNightMode ? 2.4 : 0.25,
      roughness: 0.25,
    });
    const terminal2BadgeMat = new THREE.MeshStandardMaterial({
      map: terminal2BadgeTex,
      emissiveMap: terminal2BadgeTex,
      emissive: 0xfde047,
      emissiveIntensity: this.isNightMode ? 2.4 : 0.25,
      roughness: 0.25,
    });
    const stationRedSignMat = new THREE.MeshStandardMaterial({
      map: oshodiStationSignTex,
      emissiveMap: oshodiStationSignTex,
      emissive: 0xffffff,
      emissiveIntensity: this.isNightMode ? 1.45 : 0.15,
      roughness: 0.28,
    });
    const redCurbMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
    const whiteCurbMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const turnstileMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
    const cowryGlowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    this.oshodiBrtAmberGlassMats.push(amberGlassMat);
    this.oshodiBrtNeonPurpleMats.push(neonPurpleMat);
    this.oshodiBrtNightGlowMats.push(soffitGlowMat, terminal3BadgeMat, terminal2BadgeMat, stationRedSignMat);

    // Reusable unit cylinder & shared beam helpers (zero redundant allocations)
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    const UP = new THREE.Vector3(0, 1, 0);
    const tmpDir = new THREE.Vector3();
    const tmpMid = new THREE.Vector3();
    const connectBeam = (
      parent: THREE.Object3D,
      p1: THREE.Vector3,
      p2: THREE.Vector3,
      radius: number,
      mat: THREE.Material
    ) => {
      tmpDir.subVectors(p2, p1);
      const len = tmpDir.length();
      if (len < 0.01) return;
      tmpMid.copy(p1).addScaledVector(tmpDir, 0.5);
      const m = new THREE.Mesh(unitCylGeo, mat);
      m.position.copy(tmpMid);
      m.scale.set(radius, len, radius);
      m.quaternion.setFromUnitVectors(UP, tmpDir.normalize());
      parent.add(m);
    };

    // Shared terminal core & bullnose geometries (widthX = 16, lengthZ = 64 => straightZ = 48, endR = 8, height = 9.2)
    const TERM_W = 16.0;
    const TERM_R = TERM_W / 2; // 8.0m
    const TERM_STRAIGHT_Z = 46.0;
    const TERM_H = 9.2;
    const coreStraightGeo = new THREE.BoxGeometry(TERM_W, TERM_H, TERM_STRAIGHT_Z);
    const bullnoseNorthGeo = new THREE.CylinderGeometry(TERM_R, TERM_R, TERM_H, 16, 1, false, -Math.PI / 2, Math.PI);
    const bullnoseSouthGeo = new THREE.CylinderGeometry(TERM_R, TERM_R, TERM_H, 16, 1, false, Math.PI / 2, Math.PI);
    const floorBandStraightGeo = new THREE.BoxGeometry(TERM_W + 0.36, 0.34, TERM_STRAIGHT_Z + 0.1);
    const floorBandNorthGeo = new THREE.CylinderGeometry(TERM_R + 0.18, TERM_R + 0.18, 0.34, 16, 1, false, -Math.PI / 2, Math.PI);
    const floorBandSouthGeo = new THREE.CylinderGeometry(TERM_R + 0.18, TERM_R + 0.18, 0.34, 16, 1, false, Math.PI / 2, Math.PI);
    const blueBarrelGeo = new THREE.CylinderGeometry(2.45, 2.45, 28, 14, 1, false, -Math.PI / 2, Math.PI);
    blueBarrelGeo.rotateX(-Math.PI / 2);
    const barrelRibGeo = new THREE.TorusGeometry(2.52, 0.08, 6, 14, Math.PI);
    const feederCanopyStraightGeo = new THREE.BoxGeometry(3.2, 0.22, TERM_STRAIGHT_Z);
    const feederCanopyCurveGeo = new THREE.RingGeometry(TERM_R, TERM_R + 3.0, 14, 1, 0, Math.PI);
    const exteriorVertRibGeo = new THREE.BoxGeometry(0.28, TERM_H + 0.35, 0.28);
    const badgeGeo = new THREE.BoxGeometry(0.28, 1.35, 6.2);
    const pylonTowerCordGeo = new THREE.BoxGeometry(0.22, 25.6, 0.22);
    const pylonPortalLegGeo = new THREE.BoxGeometry(0.36, 6.4, 0.36);

    /**
     * Builds one monumental rounded-end multi-level Oshodi Terminal Hall with:
     * - Amber glowing glass curtain wall & dark steel exterior ribs
     * - Curved ground feeder canopy & optional vivid blue curved roof barrel skylight
     * - Iconic diagonal sloped steel space-frame exoskeleton wing towering toward the expressway
     */
    const buildTerminalHall = (
      parent: THREE.Group,
      centerX: number,
      centerZ: number,
      roadDir: 1 | -1, // +1 for -X terminal facing +X highway; -1 for +X terminal facing -X highway
      badgeMat: THREE.Material,
      hasBlueSkylight: boolean,
      peakReachFromCenterX: number
    ) => {
      const hall = new THREE.Group();
      hall.position.set(centerX, 0, centerZ);

      // 1. Multi-level Amber Glass Curtain-Wall Capsule Core
      const coreBox = new THREE.Mesh(coreStraightGeo, amberGlassMat);
      coreBox.position.set(0, TERM_H / 2, 0);
      const bullN = new THREE.Mesh(bullnoseNorthGeo, amberGlassMat);
      bullN.position.set(0, TERM_H / 2, TERM_STRAIGHT_Z / 2);
      const bullS = new THREE.Mesh(bullnoseSouthGeo, amberGlassMat);
      bullS.position.set(0, TERM_H / 2, -TERM_STRAIGHT_Z / 2);
      hall.add(coreBox, bullN, bullS);

      // Horizontal dark steel spandrel / floor bands wrapping straight + curved ends (3 levels + parapet)
      [0.25, 3.25, 6.25, 9.2].forEach((bandY) => {
        const bMid = new THREE.Mesh(floorBandStraightGeo, exoDarkSteelMat);
        bMid.position.set(0, bandY, 0);
        const bN = new THREE.Mesh(floorBandNorthGeo, exoDarkSteelMat);
        bN.position.set(0, bandY, TERM_STRAIGHT_Z / 2);
        const bS = new THREE.Mesh(floorBandSouthGeo, exoDarkSteelMat);
        bS.position.set(0, bandY, -TERM_STRAIGHT_Z / 2);
        hall.add(bMid, bN, bS);
      });

      // Exposed curved & straight exterior steel rib cage (matching IMG_7430)
      for (let rz = -TERM_STRAIGHT_Z / 2; rz <= TERM_STRAIGHT_Z / 2; rz += 7.66) {
        [-TERM_R - 0.14, TERM_R + 0.14].forEach((rx) => {
          const rib = new THREE.Mesh(exteriorVertRibGeo, trussSteelMat);
          rib.position.set(rx, TERM_H / 2, rz);
          hall.add(rib);
        });
      }
      // Curved perimeter vertical ribs & parapet ribs on both bullnose ends
      for (let i = 1; i <= 5; i++) {
        const aN = -Math.PI / 2 + (i / 6) * Math.PI;
        const rxN = (TERM_R + 0.18) * Math.sin(aN);
        const rzN = TERM_STRAIGHT_Z / 2 + (TERM_R + 0.18) * Math.cos(aN);
        const ribN = new THREE.Mesh(exteriorVertRibGeo, trussSteelMat);
        ribN.position.set(rxN, TERM_H / 2, rzN);
        ribN.rotation.y = aN;
        hall.add(ribN);

        const aS = Math.PI / 2 + (i / 6) * Math.PI;
        const rxS = (TERM_R + 0.18) * Math.sin(aS);
        const rzS = -TERM_STRAIGHT_Z / 2 + (TERM_R + 0.18) * Math.cos(aS);
        const ribS = new THREE.Mesh(exteriorVertRibGeo, trussSteelMat);
        ribS.position.set(rxS, TERM_H / 2, rzS);
        ribS.rotation.y = aS;
        hall.add(ribS);
      }

      // Ground-level perimeter curved feeder canopy (y = 3.4m)
      [-TERM_R - 1.5, TERM_R + 1.5].forEach((cx) => {
        const fCan = new THREE.Mesh(feederCanopyStraightGeo, exoDarkSteelMat);
        fCan.position.set(cx, 3.35, 0);
        hall.add(fCan);
      });
      const curveCanN = new THREE.Mesh(feederCanopyCurveGeo, exoDarkSteelMat);
      curveCanN.rotation.x = -Math.PI / 2;
      curveCanN.position.set(0, 3.35, TERM_STRAIGHT_Z / 2);
      const curveCanS = new THREE.Mesh(feederCanopyCurveGeo, exoDarkSteelMat);
      curveCanS.rotation.x = -Math.PI / 2;
      curveCanS.rotation.z = Math.PI;
      curveCanS.position.set(0, 3.35, -TERM_STRAIGHT_Z / 2);
      hall.add(curveCanN, curveCanS);

      // Vivid Blue Curved Roof Barrel Skylight on the flat roof deck (IMG_7430)
      if (hasBlueSkylight) {
        const barrel = new THREE.Mesh(blueBarrelGeo, blueSkylightMat);
        barrel.position.set(-roadDir * 1.4, TERM_H + 0.25, -4);
        hall.add(barrel);
        for (let bz = -16; bz <= 8; bz += 6) {
          const hoop = new THREE.Mesh(barrelRibGeo, trussSteelMat);
          hoop.position.set(-roadDir * 1.4, TERM_H + 0.25, bz);
          hall.add(hoop);
        }
      }

      // 2. Iconic Diagonal Sloped Steel Space-Frame Exoskeleton Wing (IMG_7429, IMG_7431, IMG_7430)
      const wingLenZ = 38.0;
      const xRear = -roadDir * (TERM_R + 0.4);
      const xPeak = roadDir * peakReachFromCenterX;
      const yRear = TERM_H + 0.35; // 9.55m
      const yPeak = 16.9;
      const wingRun = Math.abs(xPeak - xRear);
      const wingRise = yPeak - yRear;
      const slopeLen = Math.hypot(wingRun, wingRise);
      const slopePitch = Math.atan2(wingRise, wingRun);
      const wingMidX = (xRear + xPeak) * 0.5;
      const wingMidY = (yRear + yPeak) * 0.5;

      const roofShell = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.36, wingLenZ), exoDarkSteelMat);
      roofShell.position.set(wingMidX, wingMidY, 0);
      roofShell.rotation.z = roadDir * slopePitch;
      hall.add(roofShell);

      // Warm golden-amber underside soffit strip reflecting terminal lights (IMG_7429)
      const soffitPanel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 1.2, 0.12, wingLenZ - 1.8), soffitGlowMat);
      soffitPanel.position.set(wingMidX, wingMidY - 0.32, 0);
      soffitPanel.rotation.z = roadDir * slopePitch;
      hall.add(soffitPanel);

      // Deep 3D Space-Frame Diagonal Truss Ribs underneath sloped canopy & Vertical Highway-Side Lattice Portals
      const trussDrop = 1.45;
      for (let i = 0; i <= 5; i++) {
        const tz = -wingLenZ / 2 + 1.0 + i * ((wingLenZ - 2.0) / 5);
        const topRear = new THREE.Vector3(xRear, yRear, tz);
        const topPeak = new THREE.Vector3(xPeak, yPeak, tz);
        const botRear = new THREE.Vector3(xRear, yRear - trussDrop, tz);
        const botPeak = new THREE.Vector3(xPeak, yPeak - trussDrop, tz);

        connectBeam(hall, botRear, botPeak, 0.11, exoDarkSteelMat);
        connectBeam(hall, topRear, botRear, 0.1, trussSteelMat);
        connectBeam(hall, topPeak, botPeak, 0.12, exoDarkSteelMat);

        // Diagonal lattice web zig-zag along sloped chord
        const segs = 5;
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs;
          const t1 = (s + 1) / segs;
          const pA = new THREE.Vector3().lerpVectors(topRear, topPeak, t0);
          const pB = new THREE.Vector3().lerpVectors(botRear, botPeak, t0);
          const pC = new THREE.Vector3().lerpVectors(topRear, topPeak, t1);
          const pD = new THREE.Vector3().lerpVectors(botRear, botPeak, t1);
          connectBeam(hall, pA, pD, 0.065, trussSteelMat);
          connectBeam(hall, pB, pC, 0.065, trussSteelMat);
        }

        // Monumental vertical/angled open-lattice corner exoskeleton legs at North & South wing edges (IMG_7429)
        if (i === 0 || i === 5) {
          const outerFoot = new THREE.Vector3(xPeak - roadDir * 1.4, 0.0, tz);
          const innerFoot = new THREE.Vector3(xPeak - roadDir * 3.8, 0.0, tz);
          const innerMidTop = new THREE.Vector3(xPeak - roadDir * 2.6, yPeak - trussDrop - 0.5, tz);
          connectBeam(hall, outerFoot, topPeak, 0.22, exoDarkSteelMat);
          connectBeam(hall, innerFoot, innerMidTop, 0.17, exoDarkSteelMat);
          // Cross-braced lattice rungs climbing the corner portal
          for (let lv = 0; lv < 5; lv++) {
            const k0 = lv / 5;
            const k1 = (lv + 1) / 5;
            const lA = new THREE.Vector3().lerpVectors(outerFoot, topPeak, k0);
            const lB = new THREE.Vector3().lerpVectors(innerFoot, innerMidTop, k0);
            const lC = new THREE.Vector3().lerpVectors(outerFoot, topPeak, k1);
            const lD = new THREE.Vector3().lerpVectors(innerFoot, innerMidTop, k1);
            connectBeam(hall, lA, lB, 0.08, trussSteelMat);
            connectBeam(hall, lA, lD, 0.06, trussSteelMat);
            connectBeam(hall, lB, lC, 0.06, trussSteelMat);
          }
        }
      }

      // Longitudinal space-frame purlins tying the 6 ribs together
      [0.2, 0.45, 0.7, 0.95].forEach((frac) => {
        const px = THREE.MathUtils.lerp(xRear, xPeak, frac);
        const py = THREE.MathUtils.lerp(yRear, yPeak, frac) - trussDrop;
        connectBeam(
          hall,
          new THREE.Vector3(px, py, -wingLenZ / 2 + 1.0),
          new THREE.Vector3(px, py, wingLenZ / 2 - 1.0),
          0.08,
          trussSteelMat
        );
      });

      // Illuminated Yellow "Terminal 3" / "Terminal 2" Badge mounted on top edge of amber glass curtain wall (IMG_7429)
      const badge = new THREE.Mesh(badgeGeo, badgeMat);
      badge.position.set(roadDir * (TERM_R + 0.28), TERM_H + 0.52, -8.0);
      hall.add(badge);

      parent.add(hall);
    };

    /**
     * Builds the Elevated Cable-Stayed Steel-Truss Pedestrian Skybridge with:
     * - Open-web N-truss deck spanning cleanly across the expressway (y = 8.45m)
     * - Continuous Neon Purple/Magenta LED strip tubes along both bottom edges (IMG_7429)
     * - Twin 25.5m-tall Lattice Steel Pylon Towers with fanning diagonal Stay Cables (IMG_7431, IMG_7430)
     */
    const buildCableStayedSkybridge = (
      parent: THREE.Group,
      zLocal: number,
      xStart: number,
      xEnd: number,
      pylonXs: number[],
      deckY: number = 8.45
    ) => {
      const bridge = new THREE.Group();
      bridge.position.set(0, 0, zLocal);
      const span = Math.abs(xEnd - xStart);
      const midX = (xStart + xEnd) * 0.5;
      const bridgeW = 3.4;
      const trussH = 2.35;

      // 1. Pedestrian Deck Slab & Covered Pitched Steel Canopy
      const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(span, 0.36, bridgeW), deckConcreteMat);
      deckSlab.position.set(midX, deckY - 0.18, 0);
      const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(span + 0.6, 0.16, bridgeW + 0.8), roofSheetMat);
      canopyRoof.position.set(midX, deckY + trussH + 0.14, 0);
      bridge.add(deckSlab, canopyRoof);

      // 2. Top & Bottom Longitudinal Chords + Glowing Neon Purple LED Strips along Both Underside Edges (IMG_7429)
      [-bridgeW / 2, bridgeW / 2].forEach((cz) => {
        const botChord = new THREE.Mesh(new THREE.BoxGeometry(span, 0.22, 0.22), exoDarkSteelMat);
        botChord.position.set(midX, deckY - 0.1, cz);
        const topChord = new THREE.Mesh(new THREE.BoxGeometry(span, 0.2, 0.2), exoDarkSteelMat);
        topChord.position.set(midX, deckY + trussH, cz);
        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(span, 0.11, 0.14), neonPurpleMat);
        neonStrip.position.set(midX, deckY - 0.26, cz + Math.sign(cz) * 0.06);
        bridge.add(botChord, topChord, neonStrip);
      });

      // Subtle purple night light strip glow pool on the tarmac directly below the skybridge
      const underGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(28.0, 5.5),
        new THREE.MeshBasicMaterial({
          color: 0xd946ef,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      underGlow.rotation.x = -Math.PI / 2;
      underGlow.position.set(0, 0.046, 0);
      underGlow.visible = this.isNightMode;
      bridge.add(underGlow);
      this.nightRoadPoolMeshes.push(underGlow);

      // 3. Open-Web N-Truss Verticals & Diagonal Web Struts
      const bayW = 3.2;
      const bays = Math.max(4, Math.round(span / bayW));
      const actualBayW = span / bays;
      for (let b = 0; b <= bays; b++) {
        const bx = xStart + b * actualBayW;
        [-bridgeW / 2, bridgeW / 2].forEach((cz) => {
          connectBeam(
            bridge,
            new THREE.Vector3(bx, deckY, cz),
            new THREE.Vector3(bx, deckY + trussH, cz),
            0.075,
            trussSteelMat
          );
          if (b < bays) {
            const nx = bx + actualBayW;
            const leanForward = b % 2 === 0;
            connectBeam(
              bridge,
              new THREE.Vector3(leanForward ? bx : nx, deckY, cz),
              new THREE.Vector3(leanForward ? nx : bx, deckY + trussH, cz),
              0.06,
              trussSteelMat
            );
          }
        });
        // Overhead transverse roof tie
        connectBeam(
          bridge,
          new THREE.Vector3(bx, deckY + trussH, -bridgeW / 2 - 0.15),
          new THREE.Vector3(bx, deckY + trussH, bridgeW / 2 + 0.15),
          0.07,
          exoDarkSteelMat
        );
      }

      // 4. Tall Steel Lattice Cable-Stayed Pylon Towers & Fanning Stay Cables (IMG_7431, IMG_7430)
      pylonXs.forEach((px) => {
        const towerGroup = new THREE.Group();
        towerGroup.position.set(px, 0, 0);
        const halfT = 0.72;
        const portalSpanZ = 2.45; // Straddles cleanly over bridge width or BRT edge
        const portalClearH = 6.3;
        const towerTopH = 25.5;

        // Lower 4-leg portal frame (leaves clear passage underneath if straddling BRT lane!)
        [-halfT, halfT].forEach((lx) => {
          [-portalSpanZ, portalSpanZ].forEach((lz) => {
            const leg = new THREE.Mesh(pylonPortalLegGeo, exoDarkSteelMat);
            leg.position.set(lx, portalClearH / 2, lz);
            towerGroup.add(leg);
          });
        });

        // Upper 4-chord rectangular lattice mast rising from y = 0 to y = 25.5m (just outside skybridge sides z = ±2.45)
        [-portalSpanZ, portalSpanZ].forEach((mastZ) => {
          [-halfT, halfT].forEach((lx) => {
            const mast = new THREE.Mesh(pylonTowerCordGeo, exoDarkSteelMat);
            mast.position.set(lx, towerTopH / 2, mastZ);
            towerGroup.add(mast);
          });
          // Stacked X-bracing bays from y = 6.5m up to y = 25.2m
          for (let lv = 0; lv < 7; lv++) {
            const y0 = 6.5 + lv * 2.65;
            const y1 = y0 + 2.65;
            connectBeam(
              towerGroup,
              new THREE.Vector3(-halfT, y0, mastZ),
              new THREE.Vector3(halfT, y0, mastZ),
              0.075,
              trussSteelMat
            );
            connectBeam(
              towerGroup,
              new THREE.Vector3(-halfT, y0, mastZ),
              new THREE.Vector3(halfT, y1, mastZ),
              0.055,
              trussSteelMat
            );
            connectBeam(
              towerGroup,
              new THREE.Vector3(halfT, y0, mastZ),
              new THREE.Vector3(-halfT, y1, mastZ),
              0.055,
              trussSteelMat
            );
          }
        });
        // Cross-ties linking the front & back twin pylon masts overhead above the skybridge roof
        [14.5, 19.5, 24.8].forEach((ty) => {
          [-halfT, halfT].forEach((lx) => {
            connectBeam(
              towerGroup,
              new THREE.Vector3(lx, ty, -portalSpanZ),
              new THREE.Vector3(lx, ty, portalSpanZ),
              0.11,
              exoDarkSteelMat
            );
          });
        });
        bridge.add(towerGroup);

        // Fanning Diagonal Steel Stay Cables anchoring skybridge deck to upper pylon tiers (IMG_7431)
        const cableOffsets = [-15.5, -11.2, -7.2, -3.6, 3.6, 7.2, 11.2, 15.5];
        cableOffsets.forEach((dx, cIdx) => {
          const anchorDeckX = px + dx;
          if (anchorDeckX < xStart + 1.0 || anchorDeckX > xEnd - 1.0) return;
          const anchorTowerY = cIdx === 0 || cIdx === 7 || cIdx === 1 || cIdx === 6 ? 24.4 : 19.6;
          [-bridgeW / 2, bridgeW / 2].forEach((cz) => {
            const mastZ = cz > 0 ? portalSpanZ : -portalSpanZ;
            connectBeam(
              bridge,
              new THREE.Vector3(px, anchorTowerY, mastZ),
              new THREE.Vector3(anchorDeckX, deckY + trussH - 0.1, cz),
              0.042,
              steelPillarMat
            );
          });
        });
      });

      parent.add(bridge);
    };

    /**
     * Builds covered stepped "OSHODI STATION" pedestrian access stairs & fascia banner (IMG_7431)
     */
    const buildOshodiStationStair = (
      parent: THREE.Group,
      xPos: number,
      zFoot: number,
      dirZToTop: 1 | -1,
      facingSign: 1 | -1
    ) => {
      const stair = new THREE.Group();
      stair.position.set(xPos, 0, zFoot);
      const runZ = 12.0;
      const riseY = 5.4;
      const steps = 15;
      const stairLen = Math.hypot(runZ, riseY);
      const pitch = Math.atan2(riseY, runZ);

      for (let s = 0; s < steps; s++) {
        const frac = (s + 0.5) / steps;
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.86), deckConcreteMat);
        step.position.set(0, 0.22 + frac * riseY, dirZToTop * frac * runZ);
        stair.add(step);
      }

      // Sloping corrugated steel stairwell canopy roof & structural stringers
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, stairLen), roofSheetMat);
      canopy.position.set(0, riseY * 0.5 + 2.85, dirZToTop * runZ * 0.5);
      canopy.rotation.x = -dirZToTop * pitch;
      stair.add(canopy);

      [-1.15, 1.15].forEach((sx) => {
        const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, stairLen), exoDarkSteelMat);
        stringer.position.set(sx, riseY * 0.5 + 0.15, dirZToTop * runZ * 0.5);
        stringer.rotation.x = -dirZToTop * pitch;
        stair.add(stringer);
      });

      // Top landing deck & prominent red "OSHODI STATION" fascia banner (IMG_7431)
      const landing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 4.2), deckConcreteMat);
      landing.position.set(0, riseY + 0.1, dirZToTop * (runZ + 1.8));
      stair.add(landing);

      const topCols = [-1.3, 1.3];
      topCols.forEach((cx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, riseY + 2.8, 8), steelPillarMat);
        post.position.set(cx, (riseY + 2.8) / 2, dirZToTop * (runZ + 2.8));
        stair.add(post);
      });

      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 13.5), stationRedSignMat);
      signBoard.position.set(facingSign * 1.45, riseY + 2.65, dirZToTop * (runZ * 0.55));
      stair.add(signBoard);

      parent.add(stair);
    };

    const brtRouteAssignments = [
      ['BRT-101 • OSHODI ➔ TBS / CMS', 'LAMATA EXPRESS • BAY 01'],
      ['BRT-102 • OSHODI ➔ ABULE-EGBA', 'PRIMERO BLUE BUS • BAY 02'],
      ['BRT-103 • OSHODI ➔ IKORODU', 'HIGH-CAPACITY • BAY 03'],
      ['BRT-104 • OSHODI ➔ IKEJA / BERGER', 'ALAUSA CORRIDOR • BAY 04'],
      ['BRT-105 • OSHODI ➔ LEKKI / AJAH', 'ISLAND EXPRESS • STAGING'],
      ['BRT-106 • OSHODI ➔ YABA / OYINGBO', 'MAINLAND LINK • STAGING'],
    ];

    const shirtPalette = [0x0284c7, 0xfacc15, 0x10b981, 0xef4444, 0x8b5cf6, 0xf97316, 0xec4899, 0x14b8a6];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

    const spawnCommuter = (
      parent: THREE.Group,
      cx: number,
      cz: number,
      rotY: number,
      idx: number
    ) => {
      const npc = new THREE.Group();
      const isMarshal = idx % 6 === 0;
      const torsoMat = new THREE.MeshStandardMaterial({
        color: isMarshal ? 0x38bdf8 : shirtPalette[idx % shirtPalette.length],
        roughness: 0.5,
      });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), skinMat);
      head.position.y = 1.56;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.24), torsoMat);
      torso.position.y = 1.14;
      npc.add(head, torso);
      [-0.1, 0.1].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.16), pantsMat);
        leg.position.set(lx, 0.45, 0);
        npc.add(leg);
      });
      npc.position.set(cx, 0.36, cz);
      npc.rotation.y = rotY;
      parent.add(npc);
      this.brtStationCommuterSwarms.push({
        group: npc,
        baseX: cx,
        baseZ: cz,
        phase: idx * 0.7,
      });
    };

    brtTerminals.forEach((term, tIdx) => {
      const group = new THREE.Group();
      group.position.set(0, 0, term.centerZ);
      const halfL = term.lengthZ / 2;

      if (!term.isDualTerminalInterchange) {
        // =========================================================================
        // TERMINAL 1 (z = 96): TERMINAL 3 EXOSKELETON HALL + CABLE-STAYED SKYBRIDGE
        // =========================================================================
        // 1. Dedicated Blue-Painted BRT Busway Corridor & Boarding Tarmac (x = -13.5 to -44.5)
        const terminalTarmac = new THREE.Mesh(new THREE.PlaneGeometry(31, term.lengthZ + 8), tarmacMat);
        terminalTarmac.rotation.x = -Math.PI / 2;
        terminalTarmac.position.set(-29.0, 0.02, 0);
        group.add(terminalTarmac);

        const brtDedicatedLane1 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, term.lengthZ + 4), brtLaneBlueMat);
        brtDedicatedLane1.rotation.x = -Math.PI / 2;
        brtDedicatedLane1.position.set(-16.0, 0.035, 0);
        const brtDedicatedLane2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, term.lengthZ), brtLaneBlueMat);
        brtDedicatedLane2.rotation.x = -Math.PI / 2;
        brtDedicatedLane2.position.set(-20.2, 0.035, 0);
        group.add(brtDedicatedLane1, brtDedicatedLane2);

        // Mini-Map Layer-1 Bright Cyan-Blue BRT Marker
        const miniMapBrtPad = new THREE.Mesh(
          new THREE.PlaneGeometry(24, term.lengthZ),
          new THREE.MeshBasicMaterial({ color: 0x0284c7 })
        );
        miniMapBrtPad.rotation.x = -Math.PI / 2;
        miniMapBrtPad.position.set(-27.0, 6.5, 0);
        miniMapBrtPad.layers.set(1);
        group.add(miniMapBrtPad);

        for (let dz = -halfL + 6; dz <= halfL - 6; dz += 8) {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 4.2), whiteStripeMat);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(-18.1, 0.05, dz);
          group.add(dash);
        }

        for (let cz = -halfL + 14; cz <= halfL - 14; cz += 4.5) {
          const isRed = Math.abs(Math.round(cz)) % 2 === 0;
          const curbBlock = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.32, 3.2),
            isRed ? redCurbMat : whiteCurbMat
          );
          curbBlock.position.set(-13.6, 0.16, cz);
          group.add(curbBlock);
        }

        // Raised Concrete Passenger Boarding Platform (x = -24.4, top Y = 0.36)
        const platform = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, term.lengthZ - 6), platformConcreteMat);
        platform.position.set(-24.4, 0.18, 0);
        group.add(platform);

        [-22.6, -26.2].forEach((tx) => {
          const tactile = new THREE.Mesh(new THREE.PlaneGeometry(0.28, term.lengthZ - 6), tactileYellowMat);
          tactile.rotation.x = -Math.PI / 2;
          tactile.position.set(tx, 0.37, 0);
          group.add(tactile);
        });

        // 2. Monumental Rounded-End Terminal 3 Exoskeleton Hall behind platform (x = -35.8)
        // Its sloped space-frame wing reaches out to x = -18.3m soaring high above the BRT bays!
        buildTerminalHall(group, -35.8, -2.0, 1, terminal3BadgeMat, true, 17.5);

        // 3. Cable-Stayed Skywalk Bridge spanning across Expressway at local z = -37 (world z = 59, cleanly clearing Jail & Baba Suwe Mechanic)
        buildCableStayedSkybridge(group, -37.0, -30.5, 20.5, [-15.8, 15.8], 8.45);

        // Stepped "OSHODI STATION" pedestrian access stairs on both sides (East side sits in z = 47..62 gap cleanly clear of Kirikiri Jail & Baba Suwe Mechanic)
        buildOshodiStationStair(group, -24.4, -22.0, -1, 1);
        buildOshodiStationStair(group, 18.2, -49.0, 1, -1);

        // 4. Digital LED Countdown Boards & Cowry Card Turnstiles on the boarding platform
        [-22, 2, 26].forEach((bz, bIdx) => {
          const pidsTex = createSignboardTexture(
            `BAY 0${bIdx * 2 + 1}: TBS/CMS (BOARDING)  |  BAY 0${bIdx * 2 + 2}: IKORODU (1 MIN)`,
            'TAP COWRY CARD AT TURNSTILE • QUEUE BEHIND YELLOW LINE',
            '#0f172a'
          );
          const pidsBoard = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 0.95, 0.18),
            new THREE.MeshStandardMaterial({ map: pidsTex, roughness: 0.2 })
          );
          pidsBoard.position.set(-22.8, 4.35, bz);
          group.add(pidsBoard);
        });

        for (let tz = -28; tz <= 32; tz += 15) {
          [-23.2, -23.8, -24.4].forEach((tx) => {
            const gateBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.95), turnstileMat);
            gateBox.position.set(tx, 0.88, tz);
            const validator = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), cowryGlowMat);
            validator.position.set(tx, 1.44, tz + 0.32);
            group.add(gateBox, validator);
          });
        }

        // 5. Docked & Moving Blue Long BRT Buses + Commuter Crowds
        [-30, -10, 10, 30].forEach((bayZ, bIdx) => {
          const [routeTitle, routeSub] = brtRouteAssignments[bIdx % brtRouteAssignments.length];
          const brtBus = this.createProceduralBRTLongBus(routeTitle, routeSub, true);
          brtBus.position.set(-20.2, 0.04, bayZ);
          brtBus.rotation.y = bIdx % 2 === 0 ? -0.04 : 0.02;
          group.add(brtBus);
        });

        for (let c = 0; c < 18; c++) {
          spawnCommuter(group, -23.0 - (c % 3) * 0.85, -30 + c * 3.6, Math.PI / 2, c);
        }
      } else {
        // =========================================================================
        // TERMINAL 2 & 3 (z = 1830): TWIN-TERMINAL OSHODI TRANSPORT INTERCHANGE
        // Straddles BOTH sides of the Expressway like the real Oshodi Interchange!
        // =========================================================================
        // West (-X) Dedicated BRT Express Lane (x = -16.0) + Clear Market Shortcut Corridor (x = -22.5)
        const westBrtLane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, term.lengthZ + 6), brtLaneBlueMat);
        westBrtLane.rotation.x = -Math.PI / 2;
        westBrtLane.position.set(-16.0, 0.036, 0);
        group.add(westBrtLane);

        const westApron = new THREE.Mesh(new THREE.PlaneGeometry(21.0, term.lengthZ + 6), tarmacMat);
        westApron.rotation.x = -Math.PI / 2;
        westApron.position.set(-37.5, 0.02, 0);
        group.add(westApron);

        // West (-X) Outer Concourse Boarding Apron (x = -28.8, clear of -22.5 market road)
        const westPlatform = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, term.lengthZ - 14), platformConcreteMat);
        westPlatform.position.set(-28.8, 0.18, 0);
        group.add(westPlatform);

        // East (+X) Dedicated Blue BRT Busway & Multi-Bay Terminal Forecourt (x = +14.0 to +50.0)
        const eastTarmac = new THREE.Mesh(new THREE.PlaneGeometry(36.0, term.lengthZ + 8), tarmacMat);
        eastTarmac.rotation.x = -Math.PI / 2;
        eastTarmac.position.set(32.0, 0.02, 0);
        group.add(eastTarmac);

        const eastBrtLane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, term.lengthZ + 4), brtLaneBlueMat);
        eastBrtLane.rotation.x = -Math.PI / 2;
        eastBrtLane.position.set(16.1, 0.036, 0);
        const eastOuterFeederLane = new THREE.Mesh(new THREE.PlaneGeometry(5.5, term.lengthZ - 8), brtLaneBlueMat);
        eastOuterFeederLane.rotation.x = -Math.PI / 2;
        eastOuterFeederLane.position.set(44.5, 0.032, 0);
        group.add(eastBrtLane, eastOuterFeederLane);

        // East (+X) Raised Concrete Passenger Boarding Platform (x = +19.6, top Y = 0.36)
        const eastPlatform = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.36, term.lengthZ - 12), platformConcreteMat);
        eastPlatform.position.set(19.6, 0.18, 0);
        group.add(eastPlatform);

        [18.05, 21.15].forEach((tx) => {
          const tactile = new THREE.Mesh(new THREE.PlaneGeometry(0.28, term.lengthZ - 12), tactileYellowMat);
          tactile.rotation.x = -Math.PI / 2;
          tactile.position.set(tx, 0.37, 0);
          group.add(tactile);
        });

        for (let cz = -halfL + 16; cz <= halfL - 16; cz += 4.5) {
          const isRed = Math.abs(Math.round(cz)) % 2 === 0;
          const curbR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 3.0), isRed ? redCurbMat : whiteCurbMat);
          curbR.position.set(-13.7, 0.16, cz);
          const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 3.0), isRed ? redCurbMat : whiteCurbMat);
          curbL.position.set(13.7, 0.16, cz);
          group.add(curbR, curbL);
        }

        // Satellite Mini-Map Layer-1 Twin-Terminal Cyan Footprint
        [-36.5, 31.0].forEach((mx) => {
          const miniMapPad = new THREE.Mesh(
            new THREE.PlaneGeometry(18, term.lengthZ - 6),
            new THREE.MeshBasicMaterial({ color: 0x0284c7 })
          );
          miniMapPad.rotation.x = -Math.PI / 2;
          miniMapPad.position.set(mx, 6.5, 0);
          miniMapPad.layers.set(1);
          group.add(miniMapPad);
        });

        // TWIN MONUMENTAL EXOSKELETON TERMINAL HALLS (IMG_7430, IMG_7429, IMG_7431):
        // West Side (-X): Terminal 3 at x = -38.5 (wing reaches to x = -19.0 high over market road!)
        buildTerminalHall(group, -38.5, 0, 1, terminal3BadgeMat, false, 19.5);
        // East Side (+X): Terminal 2 at x = +31.5 with vivid Blue Curved Barrel Roof Skylight!
        buildTerminalHall(group, 31.5, 0, -1, terminal2BadgeMat, true, 14.0);

        // GRAND DUAL-PYLON CABLE-STAYED SKYWALK BRIDGE SPANNING THE EXPRESSWAY AT z = 1832 (local z = 2.0)
        buildCableStayedSkybridge(group, 2.0, -31.5, 24.5, [-16.0, 16.0], 8.45);

        // Foreground Stepped Covered "OSHODI STATION" Pedestrian Access Stairs (IMG_7431)
        buildOshodiStationStair(group, -28.8, 36.0, -1, 1);
        buildOshodiStationStair(group, 19.6, 40.5, -1, -1);

        // East Platform Cowry Card Turnstiles & Digital PIDS Departure Boards
        [-20, 0, 20].forEach((bz, bIdx) => {
          const pidsTex = createSignboardTexture(
            `BAY 0${bIdx + 1}: IKORODU / CMS  |  TERMINAL 2 BOARDING`,
            'TAP COWRY CARD • CROSS VIA OVERHEAD CABLE SKYBRIDGE',
            '#0f172a'
          );
          const pidsBoard = new THREE.Mesh(
            new THREE.BoxGeometry(3.0, 0.9, 0.18),
            new THREE.MeshStandardMaterial({ map: pidsTex, roughness: 0.2 })
          );
          pidsBoard.position.set(18.5, 4.35, bz);
          group.add(pidsBoard);

          [18.8, 19.5, 20.2].forEach((tx) => {
            const gateBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.95), turnstileMat);
            gateBox.position.set(tx, 0.88, bz + 6);
            const validator = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), cowryGlowMat);
            validator.position.set(tx, 1.44, bz + 6.32);
            group.add(gateBox, validator);
          });
        });

        // East (+X) LAMATA Blue Long BRT Buses docked in Terminal 2 Bays & Outer Feeder Apron
        [-26, -6, 18].forEach((bayZ, bIdx) => {
          const [routeTitle, routeSub] = brtRouteAssignments[(bIdx + 2) % brtRouteAssignments.length];
          const brtBus = this.createProceduralBRTLongBus(routeTitle, routeSub, true);
          brtBus.position.set(16.1, 0.04, bayZ);
          brtBus.rotation.y = Math.PI; // Facing southbound oncoming lane direction
          group.add(brtBus);
        });
        [-16, 14].forEach((stageZ, sIdx) => {
          const [routeTitle, routeSub] = brtRouteAssignments[(4 + sIdx) % brtRouteAssignments.length];
          const outerBus = this.createProceduralBRTLongBus(routeTitle, routeSub, false);
          outerBus.position.set(44.5, 0.04, stageZ);
          group.add(outerBus);
        });

        // Queuing Commuters on both East Terminal 2 platform & West Terminal 3 concourse apron
        for (let c = 0; c < 14; c++) {
          spawnCommuter(group, 18.6 + (c % 3) * 0.75, -26 + c * 4.0, -Math.PI / 2, c);
        }
        for (let c = 0; c < 8; c++) {
          spawnCommuter(group, -28.4 - (c % 2) * 0.7, -24 + c * 6.0, Math.PI / 2, c + 14);
        }
      }

      // 6. Animated Live Blue Long BRT Shuttle Buses cruising the Dedicated -X BRT Corridor (x = -16.0)
      const shuttleCount = tIdx === 0 ? 2 : 1;
      for (let s = 0; s < shuttleCount; s++) {
        const shuttleRoute = s === 0
          ? 'BRT-107 • OSHODI ➔ TBS EXPRESS'
          : 'BRT-108 • OSHODI ➔ IKEJA / MARYLAND';
        const shuttleBus = this.createProceduralBRTLongBus(shuttleRoute, 'LIVE SHUTTLE • ACTIVE', false);
        const startZ = term.centerZ - 32 + s * 38;
        shuttleBus.position.set(-16.0, 0.04, startZ);
        this.scene.add(shuttleBus);
        this.brtStationShuttleBuses.push({
          group: shuttleBus,
          minZ: term.centerZ - 44,
          maxZ: term.centerZ + 44,
          stopZ: term.centerZ - 8 + s * 22,
          laneX: -16.0,
          speed: 7.5 + s * 1.2 + 0.110,
          waitTimer: s * 2.5,
        });
      }

      // Register Streetlamp Poles & Dynamic Night Light Positions along Station Aprons
      [-28, 28].forEach((lz) => {
        this.addStreetLampFixture(
          group,
          -14.2,
          0.02,
          lz,
          -1,
          -16.0,
          lz,
          true,
          { x: -16.0, y: 9.8, z: term.centerZ + lz }
        );
        if (term.isDualTerminalInterchange) {
          this.addStreetLampFixture(
            group,
            14.2,
            0.02,
            lz,
            1,
            16.1,
            lz,
            true,
            { x: 16.1, y: 9.8, z: term.centerZ + lz }
          );
        }
      });

      this.scene.add(group);

      // 7. Register 3D Bounding Box for Oshodi BRT Station HUD Detection
      const stationBox = new THREE.Box3(
        new THREE.Vector3(-34.0, -1.0, term.centerZ - halfL),
        new THREE.Vector3(term.isDualTerminalInterchange ? 24.0 : -12.5, 9.0, term.centerZ + halfL)
      );
      this.oshodiBrtStationZones.push({
        id: term.id,
        name: term.name,
        subtitle: term.subtitle,
        box: stationBox,
        stationZ: term.centerZ,
        activeBusCount: 8,
      });
    });
  }

  /**
   * 🏛️ Builds the Walk-In Commercial Bank Branch (Eko Zenith Bank) at z = 950m
   * Featuring a dedicated Danfo customer parking apron, 24/7 outdoor ATM gallery,
   * armed MOPOL security guard, grand double glass entrance, and a FULL WALK-IN BANKING HALL
   * with brass queue stanchions, waiting queue of 3D customers, digital LED queue display board,
   * customer waiting chairs, bulletproof glass teller counters, cash counting machines, and teller!
   */
  private setupCommercialBankBranch() {
    const bankZ = 950;
    const bankX = 20.5; // Left +X side of 28m expressway
    const group = new THREE.Group();
    group.position.set(bankX, 0, bankZ);

    // Shared styling materials
    const marbleFloorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.12 });
    const asphaltApronMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    const navyFacadeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.2 });
    const royalBlueTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35, metalness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.1,
      metalness: 0.35,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.9 });
    const redVelvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
    const yellowStripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x452210, roughness: 0.72 });
    const blackPantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

    // 1. Wide Paved Bank Customer Parking Apron connecting highway to entrance
    const parkingApron = new THREE.Mesh(new THREE.PlaneGeometry(22, 48), asphaltApronMat);
    parkingApron.rotation.x = -Math.PI / 2;
    parkingApron.position.set(0, 0.025, 0);
    group.add(parkingApron);

    // Yellow Painted Danfo Parking Bays & Marking
    for (let pz = -16; pz <= 16; pz += 10.5) {
      const bayOutline = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.22), yellowStripeMat);
      bayOutline.rotation.x = -Math.PI / 2;
      bayOutline.position.set(-4.5, 0.035, pz);
      group.add(bayOutline);
    }

    // Roadside Parking Signboard facing incoming drivers
    const gantryTex = createSignboardTexture(
      '🏛️ EKO ZENITH BANK (COMMERCIAL BRANCH)',
      'CUSTOMER PARKING APRON • WITHDRAWALS >₦100,000 • DEPOSIT',
      '#0f172a'
    );
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 2.0, 22),
      new THREE.MeshStandardMaterial({ map: gantryTex, roughness: 0.35 })
    );
    gantrySign.position.set(-6.5, 5.2, 0);
    group.add(gantrySign);

    [-11, 11].forEach((gz) => {
      const gantryPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.22, 5.4, 8),
        royalBlueTrimMat
      );
      gantryPole.position.set(-6.5, 2.7, gz);
      group.add(gantryPole);
    });

    // 2. Bank Building Exterior Shell (Width: 18m, Depth: 16m, Height: 6.8m)
    // Building Back Wall (Solid barrier)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.8, 38), navyFacadeMat);
    backWall.position.set(7.8, 3.4, 0);
    group.add(backWall);

    // North & South Exterior Walls
    [-19, 19].forEach((wz) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6.8, 0.8), navyFacadeMat);
      sideWall.position.set(0, 3.4, wz);
      group.add(sideWall);

      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.45, 0.95), royalBlueTrimMat);
      roofTrim.position.set(0, 6.8, wz);
      group.add(roofTrim);
    });

    // Front Wall Left & Right Wings (Leaving wide open entrance portal in center)
    [-13, 13].forEach((wz) => {
      const frontWing = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.8, 12), navyFacadeMat);
      frontWing.position.set(-7.8, 3.4, wz);
      group.add(frontWing);

      // Glass Windows on front wings
      const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.2, 9.6), glassMat);
      windowMesh.position.set(-7.9, 3.5, wz);
      group.add(windowMesh);
    });

    // Grand Entrance Overhead Canopy & Corporate Signboard
    const entranceCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 14.5), royalBlueTrimMat);
    entranceCanopy.position.set(-7.8, 4.8, 0);
    group.add(entranceCanopy);

    const mainSignMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 1.8, 13.8),
      new THREE.MeshStandardMaterial({
        map: createBankCorporateTexture('EKO ZENITH BANK', 'COMMERCIAL BRANCH • TELLER TRANSFERS'),
        roughness: 0.3,
      })
    );
    mainSignMesh.position.set(-8.05, 5.8, 0);
    group.add(mainSignMesh);

    // 3. Outdoor 24/7 ATM Gallery & Armed MOPOL Security Guard
    [-9.5, -7.5].forEach((az) => {
      // ATM Kiosk embedded in front wall wing
      const atmBody = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 1.3), royalBlueTrimMat);
      atmBody.position.set(-7.6, 1.1, az);
      group.add(atmBody);

      const atmScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 0.65),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      atmScreen.rotation.y = -Math.PI / 2;
      atmScreen.position.set(-8.0, 1.35, az);
      group.add(atmScreen);

      const atmHeader = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.32),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      atmHeader.rotation.y = -Math.PI / 2;
      atmHeader.position.set(-8.0, 1.95, az);
      group.add(atmHeader);
    });

    // Armed MOPOL / Security Guard outside the entrance
    const guardGroup = buildStylizedHuman({
      topColor: 0x0f172a,
      accentColor: 0xfacc15,
      pantsColor: 0x09090b,
      hairStyle: 'BERET',
      hairColor: 0x1e3a8a,
      skinColor: 0x452210,
      hasShades: true,
      lightweight: true,
    });
    guardGroup.position.set(-7.2, 0.025, 4.8);
    group.add(guardGroup);

    // 4. 🏛️ WALK-IN BANKING HALL INTERIOR (Flooring, Mantrap, Queue, Chairs, Teller)
    // High-Polished Marble Banking Floor
    const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(15, 36), marbleFloorMat);
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(0.2, 0.04, 0);
    group.add(hallFloor);

    // Security Mantrap Revolving Checkpoint Booth at the entrance portal
    const mantrapMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 3.6, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      })
    );
    mantrapMesh.position.set(-6.2, 1.8, 0);
    group.add(mantrapMesh);

    // 5. 👥 THE QUEUE OF PEOPLE (Brass stanchions, velvet ropes, 4 queueing 3D customers)
    // Brass Stanchion Poles & Red Velvet Ropes forming the queue lane
    const stanchionZCoords = [-5.5, -2.8, 0, 2.8, 5.5];
    stanchionZCoords.forEach((sz) => {
      [-1.8, 1.8].forEach((sx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 8), brassMat);
        post.position.set(sx, 0.53, sz);
        const topBall = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
        topBall.position.set(sx, 1.1, sz);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), brassMat);
        base.position.set(sx, 0.06, sz);
        group.add(post, topBall, base);
      });

      // Red Velvet Rope connection
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.7, 8), redVelvetMat);
      rope.rotation.x = Math.PI / 2;
      rope.position.set(1.8, 0.88, sz);
      group.add(rope);
    });

    // 4 Waiting 3D Commuter / Customer Models in the Queue
    const queueCustomers = [
      {
        name: 'Alhaji Musa (Spare Parts Dealer)',
        role: 'Alhaji',
        outfitColor: 0xf8fafc, // Flowing White Agbada
        capColor: 0xfacc15,
        z: 4.2,
        x: 0,
        hasFolder: true,
      },
      {
        name: 'Madam Ngozi (Balogun Trader)',
        role: 'Trader',
        outfitColor: 0x1d4ed8, // Royal Blue Ankara Gown
        capColor: 0x3b82f6, // Gele
        z: 1.6,
        x: 0,
        hasBag: true,
      },
      {
        name: 'Chinedu (Auto Importer)',
        role: 'Importer',
        outfitColor: 0xdc2626, // Red Polo
        capColor: 0x0f172a,
        z: -1.2,
        x: 0,
        hasCashBag: true,
      },
      {
        name: 'Femi (Corporate Professional)',
        role: 'Corporate',
        outfitColor: 0x334155, // Charcoal Suit
        capColor: 0x0f172a,
        z: -3.8,
        x: 0,
        hasLanyard: true,
      },
    ];

    this.bankQueueCustomers = [];
    queueCustomers.forEach((c) => {
      const customer = buildStylizedHuman({
        topColor: c.outfitColor,
        accentColor: c.capColor,
        pantsColor: c.role === 'Alhaji' ? 0xf8fafc : 0x0f172a,
        hairStyle: c.role === 'Alhaji' ? 'FILA' : c.role === 'Trader' ? 'GELE' : 'SHORT_FADE',
        hairColor: c.role === 'Alhaji' || c.role === 'Trader' ? c.capColor : 0x141414,
        isWoman: c.role === 'Trader',
        isRobe: c.role === 'Alhaji',
        isBlazer: c.role === 'Corporate',
        hasTie: c.role === 'Corporate',
        hasBriefcase: Boolean(c.hasFolder),
        hasBag: Boolean(c.hasBag),
        hasGhanaMustGo: Boolean(c.hasCashBag),
        lightweight: true,
      });
      customer.position.set(c.x, 0.04, c.z);
      customer.rotation.y = Math.PI / 2; // Facing forward (+X) toward the Bank Teller counter!
      group.add(customer);
      this.bankQueueCustomers.push(customer);
    });

    // Customer Waiting Chairs along the interior North wall
    for (let cz = 8; cz <= 14; cz += 1.8) {
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.7), royalBlueTrimMat);
      chairSeat.position.set(-2.5, 0.45, cz);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.7), royalBlueTrimMat);
      chairBack.position.set(-2.8, 0.75, cz);
      const chairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), brassMat);
      chairLeg.position.set(-2.5, 0.22, cz);
      group.add(chairSeat, chairBack, chairLeg);
    }

    // 6. Overhead Electronic LED Queue Display Board
    const displayBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 1.1, 4.4),
      new THREE.MeshBasicMaterial({ map: createBankQueueDisplayTexture() })
    );
    displayBoard.position.set(3.4, 3.4, 0);
    group.add(displayBoard);

    // 7. Polished Bank Teller Counter with Bulletproof Glass, Cash Counter & Seated Teller
    const tellerCounter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 12), darkWoodMat);
    tellerCounter.position.set(4.8, 0.58, 0);
    group.add(tellerCounter);

    const counterTopMarble = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 12.2), marbleFloorMat);
    counterTopMarble.position.set(4.8, 1.18, 0);
    group.add(counterTopMarble);

    // Bulletproof Glass Screen partition with speaker grilles and pass trays
    const bulletproofGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 11.5), glassMat);
    bulletproofGlass.position.set(4.2, 1.9, 0);
    group.add(bulletproofGlass);

    // Stacked Bundles of ₦1,000 Naira Notes on Counter
    const nairaStack = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.18, 0.6),
      new THREE.MeshStandardMaterial({ map: createNairaNoteTexture(), roughness: 0.4 })
    );
    nairaStack.position.set(4.6, 1.28, 0);
    group.add(nairaStack);

    // Bank Teller (Teller Tunde) seated behind Counter 2
    const tellerGroup = buildStylizedHuman({
      topColor: 0xf8fafc,
      accentColor: 0x1e3a8a,
      pantsColor: 0x0f172a,
      hasTie: true,
      hairStyle: 'SHORT_FADE',
      skinColor: 0x452210,
      lightweight: true,
    });
    tellerGroup.position.set(5.8, 0.04, 0);
    tellerGroup.rotation.y = -Math.PI / 2; // Facing customer queue (-X)
    group.add(tellerGroup);

    // 8. Mini-Map Layer-1 Blue/Gold Bank Beacon
    const miniMapBankBeacon = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 28),
      new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })
    );
    miniMapBankBeacon.rotation.x = -Math.PI / 2;
    miniMapBankBeacon.position.set(0, 6.8, 0);
    miniMapBankBeacon.layers.set(1);
    group.add(miniMapBankBeacon);

    this.scene.add(group);

    // Register 3D Bounding Box for zone detection
    const bankBox = new THREE.Box3(
      new THREE.Vector3(bankX - 8.5, -1.0, bankZ - 24),
      new THREE.Vector3(bankX + 9.5, 7.5, bankZ + 24)
    );
    this.bankBranchZone = {
      id: 'bank-branch-ikeja',
      name: 'Eko Zenith Commercial Bank',
      box: bankBox,
      bankX,
      bankZ,
    };
  }

  /**
   * 💳 Builds the authentic Nigerian POS Umbrella Ladies stationed at key iconic junctions!
   * Features a large colorful telecom/fintech parasol umbrella, classic plastic chair,
   * seated "Umbrella Lady" (Aunty POS) with vibrant Ankara & Gele headwrap,
   * wooden desk with POS card machine, receipt roll, cash ledger, and money box!
   */
  private setupPosUmbrellaLadies() {
    this.posUmbrellaLadies = [];

    const posLocations = [
      {
        id: 'pos-ikeja',
        name: 'Aunty Folake',
        junctionName: 'Ikeja Along Bus Stop',
        z: 720,
        x: 16.0, // Right roadside sidewalk
        umbrellaColor: 0x16a34a, // OPay Green
        fringeColor: 0xf8fafc, // White
        themeHex: '#16a34a',
      },
      {
        id: 'pos-maryland',
        name: 'Mama Chidinma',
        junctionName: 'Maryland Bus Stop',
        z: 2020,
        x: -16.0, // Left roadside sidewalk
        umbrellaColor: 0xfacc15, // MTN Yellow
        fringeColor: 0x0284c7, // Blue
        themeHex: '#facc15',
      },
      {
        id: 'pos-oshodi',
        name: 'Aunty Blessing',
        junctionName: 'Oshodi Underbridge',
        z: 2900,
        x: 16.0, // Right roadside
        umbrellaColor: 0xdc2626, // Airtel Red
        fringeColor: 0xf8fafc, // White
        themeHex: '#dc2626',
      },
      {
        id: 'pos-ojuelegba',
        name: 'Iya Moria',
        junctionName: 'Ojuelegba Underbridge',
        z: 3360,
        x: -16.0, // Left roadside
        umbrellaColor: 0x059669, // Lagos Green
        fringeColor: 0xfacc15, // Yellow
        themeHex: '#059669',
      },
    ];

    const skinMat = new THREE.MeshStandardMaterial({ color: 0x482413, roughness: 0.75 });
    const woodTableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
    const plasticChairMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    const posDeviceMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35 });
    const moneyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });

    posLocations.forEach((pos) => {
      const group = new THREE.Group();
      const groundY = this.getWalkSurfaceHeightAt(pos.x, pos.z);
      group.position.set(pos.x, groundY, pos.z);
      const isRight = pos.x > 0;
      group.rotation.y = isRight ? -Math.PI / 2 : Math.PI / 2; // Facing oncoming Danfo bus!

      // 1. Large 2.4m Parasol Umbrella with metal pole, conical canopy & scalloped fringe
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.038, 2.35, 8),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 })
      );
      pole.position.set(0, 1.18, 0);
      group.add(pole);

      const canopyMat = new THREE.MeshStandardMaterial({
        color: pos.umbrellaColor,
        roughness: 0.6,
        side: THREE.DoubleSide,
      });
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.65, 12, 1, true), canopyMat);
      canopy.position.set(0, 2.35, 0);
      group.add(canopy);

      const fringeMat = new THREE.MeshBasicMaterial({ color: pos.fringeColor, side: THREE.DoubleSide });
      const fringe = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.14, 12, 1, true), fringeMat);
      fringe.position.set(0, 2.05, 0);
      group.add(fringe);

      // 2. Plastic Chair & Seated "Umbrella Lady" (Aunty POS)
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), plasticChairMat);
      chairSeat.position.set(0, 0.42, 0.3);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.08), plasticChairMat);
      chairBack.position.set(0, 0.72, 0.55);
      group.add(chairSeat, chairBack);

      const ladyGroup = buildStylizedHuman({
        topColor: pos.umbrellaColor,
        accentColor: pos.fringeColor,
        pantsColor: pos.fringeColor,
        hairStyle: 'GELE',
        hairColor: pos.umbrellaColor,
        isWoman: true,
        seated: true,
        skinColor: 0x482413,
        lightweight: true,
      });
      ladyGroup.position.set(0, 0.06, 0.25);
      ladyGroup.rotation.y = Math.PI; // Facing desk (-Z)
      group.add(ladyGroup);

      // 3. Wooden POS Desk Table in front of her
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.65), woodTableMat);
      tableTop.position.set(0, 0.74, -0.25);
      const tableLegs = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.45), woodTableMat);
      tableLegs.position.set(0, 0.35, -0.25);
      group.add(tableTop, tableLegs);

      // Handheld POS Terminal Device with glowing display
      const posDevice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.26), posDeviceMat);
      posDevice.position.set(-0.22, 0.81, -0.25);
      const posScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.12, 0.1),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      posScreen.rotation.x = -Math.PI / 2;
      posScreen.position.set(-0.22, 0.84, -0.28);
      group.add(posDevice, posScreen);

      // Money Cash Box & Naira Notes
      const cashBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.2), moneyMat);
      cashBox.position.set(0.25, 0.82, -0.25);
      group.add(cashBox);

      // Tablefront Signboard: "POS CASH OUT HERE ₦"
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.45, 0.05),
        new THREE.MeshStandardMaterial({
          map: createPosUmbrellaSignTexture(pos.name, pos.themeHex),
          roughness: 0.4,
        })
      );
      signMesh.position.set(0, 0.45, -0.58);
      group.add(signMesh);

      // Floating Overhead 3D Badge: "💳 AUNTY POS (₦100k MAX)"
      const badgeTex = createSignboardTexture(`💳 ${pos.name.toUpperCase()} POS`, 'CASH OUT (MAX ₦100,000)', pos.themeHex);
      const badgeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.55, 1.8),
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.3 })
      );
      badgeMesh.position.set(0, 2.7, 0);
      group.add(badgeMesh);

      // Mini-Map Layer-1 Green Marker
      const miniMapBeacon = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 6),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      miniMapBeacon.rotation.x = -Math.PI / 2;
      miniMapBeacon.position.set(0, 5.0, 0);
      miniMapBeacon.layers.set(1);
      group.add(miniMapBeacon);

      this.scene.add(group);
      this.posUmbrellaLadies.push({
        id: pos.id,
        name: pos.name,
        junctionName: pos.junctionName,
        x: pos.x,
        z: pos.z,
        group,
      });
    });
  }

  /**
   * 🎨 Builds the 3D Alaba Custom Danfo & Slogan Signwriter Drive-In Compound!
   * Located at z = 1460m on Left side (+X). Players can drive in onto the custom detailing pad
   * or walk in to pick rear window slogans like "No Condition Is Permanent", "Face Your Front", etc.
   */
  private setupCustomCarShop() {
    const shopZ = 1460;
    const shopX = 20.5;
    const group = new THREE.Group();
    group.position.set(shopX, 0, shopZ);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.4 });
    const tinRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.6 });

    // 1. Concrete Detailing Bay & Driveway Apron
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 44), concreteMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.025, 0);
    group.add(floor);

    // Glowing Amber Custom Workstation Pad
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 18),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(-1.5, 0.06, 0);
    group.add(pad);

    // Mini-Map Layer 1 Beacon (Amber)
    const miniMapBeacon = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 20),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    miniMapBeacon.rotation.x = -Math.PI / 2;
    miniMapBeacon.position.set(0, 6.0, 0);
    miniMapBeacon.layers.set(1);
    group.add(miniMapBeacon);

    // 2. Perimeter Compound Walls
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.8, 42), wallMat);
    backWall.position.set(8.2, 1.4, 0);
    group.add(backWall);

    [-20.5, 20.5].forEach((wz) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(15, 2.5, 0.6), wallMat);
      sideWall.position.set(1.0, 1.25, wz);
      group.add(sideWall);
    });

    // 3. Overhead Gantry Signboard: "🎨 ALABA CUSTOM DANFO & SIGNWRITER"
    const signTex = createCustomCarShopTexture(
      'ALABA CUSTOM DANFO & SIGNWRITER',
      'CUSTOM SPRAY PAINT • BODY KITS • ARTWORK • HORNS'
    );
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 2.0, 24),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.25 })
    );
    gantrySign.position.set(-6.2, 5.0, 0);
    group.add(gantrySign);

    // Roadside Perpendicular Pointer Sign
    const approachSign = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 1.8, 0.35),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.25 })
    );
    approachSign.position.set(-2.5, 4.6, -18);
    group.add(approachSign);

    // 4. Detailing Shed
    const shed = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.4, 22), tinRoofMat);
    shed.position.set(3.5, 4.8, 0);
    group.add(shed);

    // Paint Cans & Signwriting Stencils Table
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 3.2), goldTrimMat);
    table.position.set(6.2, 0.45, 6.0);
    group.add(table);

    // Signwriter NPC (Bro Shola in stylish artist beret & streetwear)
    const artist = buildStylizedHuman({
      topColor: 0xfacc15,
      accentColor: 0xdc2626,
      pantsColor: 0x1e293b,
      hairStyle: 'BERET',
      hairColor: 0xdc2626,
      skinColor: 0x3e2723,
      hasShades: true,
      lightweight: true,
    });
    artist.position.set(2.2, 0.025, 5.2);
    artist.rotation.y = -Math.PI / 2;
    group.add(artist);

    this.scene.add(group);

    const minX = 14.2;
    const maxX = 29.5;
    const zoneBox = new THREE.Box3(
      new THREE.Vector3(minX, -1.0, shopZ - 16),
      new THREE.Vector3(maxX, 6.0, shopZ + 16)
    );
    this.customCarShopZone = {
      id: 'custom-car-alaba',
      name: 'Alaba Custom Danfo & Signwriter',
      box: zoneBox,
      shopX,
      shopZ,
    };
  }

  /**
   * 🚔 Builds the NIGERIA POLICE FORCE & LASTMA JOINT ENFORCEMENT COMMAND COMPOUND!
   * Located at z = 620m on the Left (+X) side of the expressway.
   * Features a big walled compound with security gates, two-wing charge station and LASTMA office,
   * LASTMA officers in authentic cream shirts with wine lines and wine trousers,
   * police officers in navy/black uniforms, parked police patrol cars, LASTMA heavy tow trucks,
   * and an impound bay where towed vehicles are held!
   */
  private setupPoliceLastmaCompound() {
    const compoundZ = 620;
    const compoundX = 23.5;
    const group = new THREE.Group();
    group.position.set(compoundX, 0, compoundZ);

    // 1. Tarmac Ground & Concrete Parking Bays (22m wide x 62m long)
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(22, 62), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0.03, 0);
    group.add(ground);

    // Curb edge marking at compound entrance
    const curbMat = createCurbTexture();
    const curbFront = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 62), new THREE.MeshStandardMaterial({ map: curbMat }));
    curbFront.position.set(-10.8, 0.09, 0);
    group.add(curbFront);

    // 2. High Concrete Perimeter Wall with Barbed Wire
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 });

    // Rear Wall (+X back edge)
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 62), wallMat);
    rearWall.position.set(10.8, 1.6, 0);
    group.add(rearWall);

    // Side Walls (-Z and +Z)
    [-31, 31].forEach((wz) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(22, 3.2, 0.4), wallMat);
      sideWall.position.set(0, 1.6, wz);
      group.add(sideWall);
    });

    // Front Security Wall flanking the 22m drive-in entrance gate (-10.8 X)
    [-21, 21].forEach((wz) => {
      const frontWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 20), wallMat);
      frontWall.position.set(-10.8, 1.6, wz);
      group.add(frontWall);
    });

    // 3. Security Entrance Archway & Signboard
    [-10.5, 10.5].forEach((pz) => {
      const archPillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.4, 0.9), wallMat);
      archPillar.position.set(-10.8, 2.7, pz);
      group.add(archPillar);
    });

    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 22), wallMat);
    archBeam.position.set(-10.8, 5.2, 0);
    group.add(archBeam);

    // Archway Master Signboard (Facing Expressway)
    const signTex = createPoliceLastmaSignTexture();
    const archSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2.2, 16.5),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 })
    );
    archSign.position.set(-10.95, 5.2, 0);
    group.add(archSign);

    // Security Boom Barrier (Yellow-Black stripes)
    const barrierPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0x09090b }));
    barrierPost.position.set(-9.8, 0.6, -9.5);
    const barrierArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8.5, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    barrierArm.rotation.x = Math.PI / 2;
    barrierArm.position.set(-9.8, 0.85, -5.2);
    group.add(barrierPost, barrierArm);

    // 4. Two-Wing Joint Command Station Building (Left wing Police, Right wing LASTMA)
    const bldgWidth = 8.5;
    const bldgLength = 32;
    const bldgHeight = 6.2;
    const bldgX = 5.8;

    // Building body
    const stationBldg = new THREE.Mesh(
      new THREE.BoxGeometry(bldgWidth, bldgHeight, bldgLength),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
    );
    stationBldg.position.set(bldgX, bldgHeight / 2, 0);
    group.add(stationBldg);

    // Roof parapet
    const roofParapet = new THREE.Mesh(
      new THREE.BoxGeometry(bldgWidth + 0.4, 0.4, bldgLength + 0.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    roofParapet.position.set(bldgX, bldgHeight + 0.2, 0);
    group.add(roofParapet);

    // Left Wing (NPF Police) Fascia Banner (Blue)
    const policeBanner = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.2, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4 })
    );
    policeBanner.position.set(bldgX - bldgWidth / 2 - 0.12, 4.8, -8);
    group.add(policeBanner);

    // Right Wing (LASTMA) Fascia Banner (Wine with Cream Trim)
    const lastmaBanner = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.2, 14),
      new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.4 })
    );
    lastmaBanner.position.set(bldgX - bldgWidth / 2 - 0.12, 4.8, 8);
    group.add(lastmaBanner);

    // Open Walk-In Entrance Porch & Doorway (Player can walk right inside!)
    const porchFloor = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.12, 6.0),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    );
    porchFloor.position.set(bldgX - bldgWidth / 2 - 1.6, 0.06, 0);
    group.add(porchFloor);

    // Porch Canopy
    const porchCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.25, 6.0),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    porchCanopy.position.set(bldgX - bldgWidth / 2 - 1.6, 3.8, 0);
    group.add(porchCanopy);

    // Inside Office Reception Counter
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 4.5), deskMat);
    desk.position.set(bldgX - 1.5, 0.5, 0);
    group.add(desk);

    // 5. OFFICERS:
    // (a) LASTMA Marshal Balogun (Authentic Cream shirt with Wine accents & Wine trousers)
    const lastmaOfficer = buildStylizedHuman({
      topColor: 0xfef08a,
      accentColor: 0x881337,
      pantsColor: 0x881337,
      hairStyle: 'CAP',
      hairColor: 0x881337,
      skinColor: 0x4a2c18,
      lightweight: true,
    });
    lastmaOfficer.position.set(bldgX - 0.4, 0.03, 1.2);
    lastmaOfficer.rotation.y = -Math.PI / 2;
    group.add(lastmaOfficer);

    // (b) Police Officer Adebayo (Navy/Black uniform with beret)
    const policeOfficer = buildStylizedHuman({
      topColor: 0x0f172a,
      accentColor: 0xfacc15,
      pantsColor: 0x09090b,
      hairStyle: 'BERET',
      hairColor: 0x0f172a,
      skinColor: 0x3e2723,
      lightweight: true,
    });
    policeOfficer.position.set(bldgX - 0.4, 0.03, -1.2);
    policeOfficer.rotation.y = -Math.PI / 2;
    group.add(policeOfficer);

    // (c) Armed Police Officer by the Security Gate Barrier
    const gateGuard = buildStylizedHuman({
      topColor: 0x0f172a,
      accentColor: 0x38bdf8,
      pantsColor: 0x09090b,
      hairStyle: 'BERET',
      hairColor: 0x0f172a,
      skinColor: 0x3e2723,
      hasShades: true,
      lightweight: true,
    });
    gateGuard.position.set(-8.5, 0.03, -8.2);
    gateGuard.rotation.y = -Math.PI / 2;
    group.add(gateGuard);

    // 6. PARKED VEHICLES IN COMPOUND YARD:
    // (a) Police Patrol Hilux Truck #1
    const policeTruck1 = this.createProceduralPoliceCar();
    policeTruck1.position.set(-2.5, 0.08, -18);
    policeTruck1.rotation.y = Math.PI / 2;
    group.add(policeTruck1);

    // (b) Police Patrol Hilux Truck #2
    const policeTruck2 = this.createProceduralPoliceCar();
    policeTruck2.position.set(-2.5, 0.08, -24);
    policeTruck2.rotation.y = Math.PI / 2;
    group.add(policeTruck2);

    // (c) LASTMA Heavy Tow Truck
    const lastmaTowTruck = this.createLastmaTowTruck();
    lastmaTowTruck.position.set(-3.2, 0.08, 18);
    lastmaTowTruck.rotation.y = -Math.PI / 2;
    group.add(lastmaTowTruck);

    // (d) Impounded Vehicles Bay (Chalk marked impounded civilian cars)
    const impoundedBus = this.createProceduralDanfo(0xfacc15, 'IMPOUNDED: ONE-WAY');
    impoundedBus.position.set(-3.5, 0.08, 24);
    impoundedBus.rotation.y = -Math.PI / 2;
    group.add(impoundedBus);

    const impoundedSedan = this.createProceduralLuxuryCar(0xdc2626);
    impoundedSedan.position.set(-3.5, 0.08, 12);
    impoundedSedan.rotation.y = -Math.PI / 2;
    group.add(impoundedSedan);

    this.scene.add(group);

    // Compound 3D Bounding Box
    const minX = 14.8;
    const maxX = 33.5;
    const zoneBox = new THREE.Box3(
      new THREE.Vector3(minX, -1.0, compoundZ - 31),
      new THREE.Vector3(maxX, 8.0, compoundZ + 31)
    );
    const officeBox = new THREE.Box3(
      new THREE.Vector3(compoundX + bldgX - bldgWidth / 2 - 2.5, -1.0, compoundZ - 8),
      new THREE.Vector3(compoundX + bldgX + bldgWidth / 2 + 1.0, 7.0, compoundZ + 8)
    );

    this.policeLastmaCompoundZone = {
      id: 'police-lastma-zone2',
      name: 'Joint Police & LASTMA Enforcement Command (Zone 2)',
      box: zoneBox,
      officeBox,
      compoundX,
      compoundZ,
      impoundBayX: compoundX - 3.5,
      impoundBayZ: compoundZ + 24,
    };
  }

  /**
   * Builds 3D Highway Overhead Gantries & Large Billboards for Brands & Custom Owner Ads
   */
  private setupBillboards() {
    const ads = getCustomBillboards();
    ads.forEach((ad) => {
      const group = new THREE.Group();
      group.position.set(0, 0, ad.distanceMarkerMeters);

      // Steel gantry columns on left and right curbs well outside road lanes
      [-15.4, 15.4].forEach((colX) => {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.38, 12.6, 12),
          new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3 })
        );
        col.position.set(colX, 6.3, 0);
        group.add(col);
      });

      // Overhead cross-truss bridge spanning across both lanes above traffic lights
      const truss = new THREE.Mesh(
        new THREE.BoxGeometry(31.8, 0.7, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
      );
      truss.position.set(0, 12.0, 0);
      group.add(truss);

      // Billboard LED Board
      const billboardTex = createBillboardTexture(ad);
      const boardGeo = new THREE.BoxGeometry(18, 4.6, 0.25);
      const boardMat = new THREE.MeshStandardMaterial({
        map: billboardTex,
        roughness: 0.2,
      });
      const board = new THREE.Mesh(boardGeo, boardMat);
      board.position.set(0, 12.0, 0);
      group.add(board);

      this.scene.add(group);
      this.billboardMeshes.push({ group, ad });
    });
  }

  /**
   * Builds the detailed 3D Danfo Bus, with Dr. Driving style First-Person Driver Cockpit,
   * 3D Driver Hands gripping the wheel, working dashboard cluster, dual side mirrors,
   * and the animated Passenger Sliding Door on the right!
   */
  /**
   * Builds a 3D Lagos Driver Character for On-Foot Walk Mode with articulated limbs
   */
  private createDriverCharacter(outfitId?: string): THREE.Group {
    const id = outfitId || this.equippedOutfitId || 'lagos_hustler';
    const outfit = PLAYER_OUTFITS.find((o) => o.id === id) || PLAYER_OUTFITS[0];
    return buildStylizedHuman({
      outfit,
      gender: this.playerGender,
      withSelectionRing: true,
      selectionRingColor: 0xfacc15,
    });
  }

  public setPlayerGender(gender: 'MALE' | 'FEMALE') {
    const nextGender: 'MALE' | 'FEMALE' = gender === 'FEMALE' ? 'FEMALE' : 'MALE';
    if (this.playerGender === nextGender) return;
    this.playerGender = nextGender;
    this.setPlayerOutfit(this.equippedOutfitId, true);
  }

  public setPlayerOutfit(outfitId: string, forceRebuild: boolean = false) {
    const nextId = outfitId || 'lagos_hustler';
    if (!forceRebuild && this.equippedOutfitId === nextId && this.driverCharacterGroup) {
      return;
    }
    this.equippedOutfitId = nextId;
    const outfit = PLAYER_OUTFITS.find((o) => o.id === nextId) || PLAYER_OUTFITS[0];

    // 1. Rebuild Walk Mode 3D Driver Character cleanly preserving position, facing & visibility
    if (this.driverCharacterGroup && this.scene) {
      const prevPos = this.driverCharacterGroup.position.clone();
      const prevRotY = this.driverCharacterGroup.rotation.y;
      const prevVis = this.driverCharacterGroup.visible;
      this.scene.remove(this.driverCharacterGroup);
      this.driverCharacterGroup = buildStylizedHuman({
        outfit,
        gender: this.playerGender,
        withSelectionRing: true,
        selectionRingColor: 0xfacc15,
      });
      this.driverCharacterGroup.position.copy(prevPos);
      this.driverCharacterGroup.rotation.y = prevRotY;
      this.driverCharacterGroup.visible = prevVis;
      this.scene.add(this.driverCharacterGroup);
    }

    // 2. Rebuild Seated Driver Mesh inside vehicle cabin
    if (this.playerSeatedMount) {
      const wasVisible = this.playerDriverMesh ? this.playerDriverMesh.visible : true;
      if (this.playerDriverMesh) {
        this.playerSeatedMount.parent.remove(this.playerDriverMesh);
      }
      const seated = buildStylizedHuman({
        outfit,
        gender: this.playerGender,
        seated: true,
        scale: this.playerSeatedMount.scale,
        lightweight: true,
      });
      seated.position.copy(this.playerSeatedMount.pos);
      seated.visible = wasVisible;
      this.playerSeatedMount.parent.add(seated);
      this.playerDriverMesh = seated;
    }
  }

  /**
   * 🚶 Builds 3D Nigerian Commuters, Passengers & Market Vendors
   * with authentic Ankara fabrics, traditional caps / Gele headwraps,
   * baskets, briefcases, bags, and hailing gestures!
   */
  public createProceduralCommuter(options: {
    outfitColor?: number;
    pantsColor?: number;
    capColor?: number;
    hasBag?: boolean;
    hasBasket?: boolean;
    hasBriefcase?: boolean;
    hasGhanaMustGo?: boolean;
    isWoman?: boolean;
    waving?: boolean;
    seated?: boolean;
  } = {}): THREE.Group {
    return buildStylizedHuman({
      topColor: options.outfitColor ?? 0xd97706,
      accentColor: options.capColor ?? (options.isWoman ? 0xfacc15 : 0xf8fafc),
      pantsColor: options.pantsColor ?? (options.isWoman ? 0xb45309 : 0x1e293b),
      hairStyle: options.isWoman ? 'GELE' : options.capColor ? 'CAP' : 'SHORT_FADE',
      hairColor: options.capColor ?? 0x141414,
      isWoman: options.isWoman,
      hasBag: options.hasBag,
      hasBasket: options.hasBasket,
      hasBriefcase: options.hasBriefcase,
      hasGhanaMustGo: options.hasGhanaMustGo,
      waving: options.waving,
      seated: options.seated,
      lightweight: true,
    });
  }

  private isKekeId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) return spec.category === 'KEKE' || spec.chassisKind === 'KEKE';
    return busId === 'KEKE_NAPEP' || busId === 'KEKE_EV' || busId === 'BOLT_RIDE';
  }

  private isSupercarId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) return spec.category === 'SUPERCAR' || spec.chassisKind === 'SUPERCAR';
    return (
      busId === 'UBUS_RAMBO' ||
      busId === 'FERARI_EKO' ||
      busId === 'BUGATI_LAGOS' ||
      busId === 'MCLAGOS_720' ||
      busId === 'PORCHE_911_VI' ||
      busId === 'ASTON_ISLAND' ||
      busId === 'KOENIG_3MB' ||
      busId === 'PAGANI_LEKKI' ||
      busId === 'MASERATI_IKOYI' ||
      busId === 'GTR_OSHODI'
    );
  }

  private isPickupId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) return spec.category === 'PICKUP' || spec.chassisKind === 'PICKUP';
    return (
      busId === 'MILUX_PICKUP' ||
      busId === 'MILUX_GR_4X4' ||
      busId === 'EKO_RANGER_XLT' ||
      busId === 'LAGOS_TUNDRA_V8'
    );
  }

  private isHeavyTruckId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) {
      return (
        spec.category === 'HEAVY' ||
        spec.chassisKind === 'TIPPER' ||
        spec.chassisKind === 'EIGHTEEN_WHEELER'
      );
    }
    return (
      busId === 'SAND_TIPPER_911' ||
      busId === 'HOWO_TIPPER_PRO' ||
      busId === 'MACK_18WHEELER' ||
      busId === 'MAN_DIESEL_18W'
    );
  }

  private isElectricCarId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) return (spec.category === 'ELECTRIC' || spec.chassisKind === 'ELECTRIC') && !this.isKekeId(busId);
    return isElectricVehicleId(busId) && !this.isKekeId(busId);
  }

  private isCompactCarId(busId: string): boolean {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (spec) {
      return (
        spec.category === 'CAR' ||
        spec.category === 'SUV' ||
        spec.category === 'SUPERCAR' ||
        spec.category === 'PICKUP' ||
        spec.category === 'ELECTRIC' ||
        spec.chassisKind === 'CAR'
      );
    }
    return (
      busId === 'HONDA_CIVIC' ||
      busId === 'COROLLA_2007' ||
      busId === 'POLICE_CAR' ||
      busId === 'ARMY_JEEP' ||
      busId === 'TOKUNBO_CRV' ||
      busId === 'BENZ_E' ||
      busId === 'TOYOTA_FORTUNER' ||
      busId === 'KIA_CARNIVAL' ||
      this.isSupercarId(busId) ||
      this.isPickupId(busId) ||
      this.isElectricCarId(busId)
    );
  }

  private parseCatalogHex(hex: string | undefined, fallback: number): number {
    if (!hex) return fallback;
    const parsed = parseInt(hex.replace('#', ''), 16);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  /**
   * Dispatches player 3D vehicle construction based on selected BusModelId across all 100 vehicles.
   */
  private createDanfoBus(busId: string = 'RUSTIC_VAN') {
    if (this.isKekeId(busId)) {
      return this.createPlayerKekeRig(busId);
    }
    if (this.isSupercarId(busId)) {
      return this.createPlayerSupercarRig(busId);
    }
    if (this.isPickupId(busId)) {
      return this.createPlayerPickupRig(busId);
    }
    if (this.isElectricCarId(busId)) {
      return this.createPlayerElectricRig(busId);
    }
    if (this.isHeavyTruckId(busId)) {
      return this.createPlayerHeavyTruckRig(busId);
    }
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    if (
      spec?.category === 'CAR' ||
      spec?.category === 'SUV' ||
      spec?.chassisKind === 'CAR' ||
      busId === 'HONDA_CIVIC' ||
      busId === 'COROLLA_2007' ||
      busId === 'POLICE_CAR' ||
      busId === 'ARMY_JEEP' ||
      busId === 'TOKUNBO_CRV' ||
      busId === 'BENZ_E' ||
      busId === 'TOYOTA_FORTUNER' ||
      busId === 'KIA_CARNIVAL'
    ) {
      return this.createPlayerCarRig(busId);
    }

    const isTownace = busId === 'TOYOTA_TOWNACE' || (spec ? spec.capacity <= 12 : false);
    const isSprinter = busId === 'TURBO_SPRINTER' || busId === 'SHARP_DANFO' || (spec ? spec.capacity >= 16 && spec.capacity < 22 : false);
    const isCoaster = busId === 'HIGH_RISER_COASTER' || busId === 'OSHODI_BEAST' || (spec ? spec.capacity >= 22 : false);
    const seatCap = spec?.capacity ?? (busId === 'OSHODI_BEAST' ? 30 : isCoaster ? 24 : isSprinter ? 18 : isTownace ? 12 : 14);
    const bodyColorHex = spec
      ? this.parseCatalogHex(spec.defaultColorHex, 0xfacc15)
      : busId === 'SHARP_DANFO'
      ? 0xf59e0b
      : isTownace
      ? 0xfacc15
      : isSprinter
      ? 0xfef08a
      : isCoaster
      ? 0xfbbf24
      : 0xfacc15;
    const lengthScale = seatCap >= 28 ? 1.38 : isCoaster ? 1.32 : isSprinter ? 1.14 : isTownace ? 0.92 : 1.0;
    const heightScale = seatCap >= 28 ? 1.16 : isCoaster ? 1.12 : isSprinter ? 1.08 : isTownace ? 0.96 : 1.0;

    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    // Offset visual bus group so the wheels seat cleanly on physical road at Y = 0
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const danfoGroup = new THREE.Group();
    danfoGroup.scale.set(1, heightScale, lengthScale);
    busBody.add(danfoGroup);

    // --- Showcase-Grade Lagos Commercial Vehicle Materials ---
    const yellowMat = new THREE.MeshStandardMaterial({
      color: bodyColorHex,
      roughness: 0.18,
      metalness: 0.22,
    });
    const warmAmberMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.24,
      metalness: 0.2,
    });
    const blackStripeMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      roughness: 0.35,
      metalness: 0.15,
    });
    this.playerBodyMat = yellowMat;
    this.playerStripeMat = blackStripeMat;
    const greenBadgeMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.3,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.04,
      metalness: 0.12,
      transparent: true,
      opacity: 0.22, // Clean transparent tinted glass so cabin interior is crystal clear!
      depthWrite: false, // Ensures interior passengers and benches are never occluded
      side: THREE.DoubleSide,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.92 });
    const rustFloorMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 });
    const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0x7c4a27, roughness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.08, metalness: 0.96 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.55 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.82 });

    // 1. Heavy Chassis Frame, Rocker Skirts & Cabin Floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 5.28), rustFloorMat);
    floor.position.set(0, 0.68, 0.22);
    danfoGroup.add(floor);

    const rockerSkirt = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.16, 5.15), darkMat);
    rockerSkirt.position.set(0, 0.64, 0.22);
    danfoGroup.add(rockerSkirt);

    // 2. Sculpted Hollow Cabin Body Panels (Hollow Interior so Cabin & Seated Passengers are 100% visible!)
    // Left exterior side wall panel (+X = Driver / Oncoming Side)
    const leftSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 5.26), yellowMat);
    leftSideWall.position.set(1.10, 1.15, 0.18);
    danfoGroup.add(leftSideWall);

    // Right exterior side wall panel (-X = Curbside Passenger Door Side, split around sliding door entrance cavity)
    const rightSideWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 1.8), yellowMat);
    rightSideWallFront.position.set(-1.10, 1.15, 1.91);
    const rightSideWallRear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 2.16), yellowMat);
    rightSideWallRear.position.set(-1.10, 1.15, -1.37);
    danfoGroup.add(rightSideWallFront, rightSideWallRear);

    // Front firewall & dashboard bulkhead
    const frontBulkhead = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.88, 0.12), yellowMat);
    frontBulkhead.position.set(0, 1.15, 2.76);
    danfoGroup.add(frontBulkhead);

    // Rear tailgate perimeter frame
    const rearWallL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.88, 0.12), yellowMat);
    rearWallL.position.set(-0.95, 1.15, -2.42);
    const rearWallR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.88, 0.12), yellowMat);
    rearWallR.position.set(0.95, 1.15, -2.42);
    danfoGroup.add(rearWallL, rearWallR);

    // Inner Cabin Floor with visible warm checker plate & brushed center aisle runner (never looks pitch black when door opens!)
    const cabinFloorMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.68 });
    const aisleRunnerMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.72 });
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.04, 5.1), cabinFloorMat);
    cabinFloor.position.set(0, 0.76, 0.18);
    const aisleRunner = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 4.8), aisleRunnerMat);
    aisleRunner.position.set(0, 0.77, 0.1);
    danfoGroup.add(cabinFloor, aisleRunner);

    // Beltline molding on exterior perimeter (split around -X right-side passenger doorway)
    const beltL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 5.32), warmAmberMat);
    beltL.position.set(1.16, 1.56, 0.18);
    const beltRFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.83), warmAmberMat);
    beltRFront.position.set(-1.16, 1.56, 1.925);
    const beltRRear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 2.19), warmAmberMat);
    beltRRear.position.set(-1.16, 1.56, -1.385);
    const beltF = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.07, 0.06), warmAmberMat);
    beltF.position.set(0, 1.56, 2.82);
    danfoGroup.add(beltL, beltRFront, beltRRear, beltF);

    // 3. Flared Black Wheel Arch Fenders over all 4 Wheels
    const archGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.14, 20, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    [
      [-1.13, 1.6],
      [1.13, 1.6],
      [-1.13, -1.6],
      [1.13, -1.6],
    ].forEach(([ax, az]) => {
      const arch = new THREE.Mesh(archGeo, darkMat);
      arch.position.set(ax, 0.45, az);
      danfoGroup.add(arch);
    });

    // 4. Dual Iconic Matte-Black Lagos Danfo Waistline Stripes (split around -X right-side passenger doorway)
    [1.02, 1.32].forEach((sy) => {
      const sLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 5.30), blackStripeMat);
      sLeft.position.set(1.175, sy, 0.18);
      const sRightFront = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 1.80), blackStripeMat);
      sRightFront.position.set(-1.175, sy, 1.91);
      const sRightRear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 2.16), blackStripeMat);
      sRightRear.position.set(-1.175, sy, -1.37);
      const sFront = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.13, 0.04), blackStripeMat);
      sFront.position.set(0, sy, 3.21);
      const sRearL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.04), blackStripeMat);
      sRearL.position.set(-0.96, sy, -2.47);
      const sRearR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.04), blackStripeMat);
      sRearR.position.set(0.96, sy, -2.47);
      danfoGroup.add(sLeft, sRightFront, sRightRear, sFront, sRearL, sRearR);
    });

    // Lagos State Commercial Green-White-Green Hack Stripes on Front Quarter Panels
    [-1.18, 1.18].forEach((qx) => {
      const gStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.45), greenBadgeMat);
      gStripe1.position.set(qx, 1.18, 2.25);
      const wStripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.16), chromeMat);
      wStripe.position.set(qx, 1.18, 2.25);
      danfoGroup.add(gStripe1, wStripe);
    });

    // 5. Aerodynamic Slanted Front Nose Cone & Heavy Front Bumper
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.82, 0.68), yellowMat);
    frontNose.position.set(0, 1.16, 2.86);
    frontNose.rotation.x = -0.12;
    danfoGroup.add(frontNose);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.24, 0.28), darkMat);
    frontBumper.position.set(0, 0.72, 3.22);
    danfoGroup.add(frontBumper);

    const frontBumperChrome = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.05, 0.3), chromeMat);
    frontBumperChrome.position.set(0, 0.78, 3.22);
    const frontValance = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.12, 0.2), darkMat);
    frontValance.position.set(0, 0.56, 3.26);
    danfoGroup.add(frontBumperChrome, frontValance);

    // Yellow warning fog lights & chrome tow hooks in front bumper
    [-0.86, 0.86].forEach((fx) => {
      const fog = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.09, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      fog.position.set(fx, 0.68, 3.36);
      const towHook = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.014, 8, 12), chromeMat);
      towHook.position.set(fx * 0.65, 0.54, 3.35);
      danfoGroup.add(fog, towHook);
    });

    // 6. Classic VW T3 Recessed Radiator Grille with Chrome Louver Bars & Center Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.42, 0.1), darkMat);
    grille.position.set(0, 1.16, 3.19);
    danfoGroup.add(grille);

    [-0.12, 0, 0.12].forEach((gy) => {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.022, 0.11), chromeMat);
      louver.position.set(0, 1.16 + gy, 3.195);
      danfoGroup.add(louver);
    });

    const centerEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20), chromeMat);
    centerEmblem.rotation.x = Math.PI / 2;
    centerEmblem.position.set(0, 1.16, 3.24);
    danfoGroup.add(centerEmblem);

    // 7. Dual Crystal Projector Headlights with Chrome Bezels, Inner Bulbs & LED DRL Strips
    const createHeadlightUnit = (hx: number) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.07, 24), chromeMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(hx, 1.16, 3.2);
      danfoGroup.add(bezel);

      const housingInner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.08, 24), darkMat);
      housingInner.rotation.x = Math.PI / 2;
      housingInner.position.set(hx, 1.16, 3.205);
      danfoGroup.add(housingInner);

      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.095, 24),
        new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.25 })
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(hx, 1.16, 3.21);
      const drlBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.03, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      drlBar.position.set(hx, 0.96, 3.25);
      danfoGroup.add(lens, drlBar);
      return lens;
    };
    createHeadlightUnit(-0.74);
    createHeadlightUnit(0.74);

    // Roofline Amber & Red Marker Lights
    [-0.95, 0, 0.95].forEach((mx) => {
      const fMarker = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.045, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      fMarker.position.set(mx, 2.55, 2.66);
      const rMarker = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.045, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      rMarker.position.set(mx, 2.55, -2.47);
      danfoGroup.add(fMarker, rMarker);
    });

    // 8. Wrap-Around Amber Turn Signal Blinkers (Left = +X, Right = -X)
    const lBlinker = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.13, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xd97706 })
    );
    lBlinker.position.set(1.08, 1.16, 3.17);
    danfoGroup.add(lBlinker);

    const rBlinker = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.13, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xd97706 })
    );
    rBlinker.position.set(-1.08, 1.16, 3.17);
    danfoGroup.add(rBlinker);

    // 9. Stamped Nigerian Commercial Number Plates (Front & Rear)
    const danfoPlateTex = createLicensePlateTexture(
      isCoaster ? 'LAG-802LX' : isSprinter ? 'APP-514LX' : isTownace ? 'EKY-219LX' : 'KTU-419LX',
      'COMMERCIAL'
    );
    const plateGeo = new THREE.BoxGeometry(0.76, 0.22, 0.04);
    const plateMat = new THREE.MeshStandardMaterial({ map: danfoPlateTex, roughness: 0.25, metalness: 0.15 });
    const frontPlate = new THREE.Mesh(plateGeo, plateMat);
    frontPlate.position.set(0, 0.72, 3.36);
    danfoGroup.add(frontPlate);

    const rearPlate = new THREE.Mesh(plateGeo, plateMat);
    rearPlate.position.set(0, 0.94, -2.5);
    danfoGroup.add(rearPlate);

    // 10. Sculpted Cabin Window Pillars, VW Rear Engine Vents & Crowned High Roof
    const pillarGeo = new THREE.BoxGeometry(0.11, 0.96, 0.14);
    [-2.35, -1.0, 0.4, 1.65, 2.52].forEach((pz) => {
      [-1.13, 1.13].forEach((px) => {
        const pillar = new THREE.Mesh(pillarGeo, yellowMat);
        pillar.position.set(px, 1.96, pz);
        danfoGroup.add(pillar);
      });
    });

    // Signature VW T3 Rear-Pillar Black Engine Air Intake Louver Panels
    [-1.15, 1.15].forEach((vx) => {
      const ventPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.36), darkMat);
      ventPanel.position.set(vx, 1.98, -2.12);
      danfoGroup.add(ventPanel);
    });

    // Main Framed Roof with Panoramic Glass Sunroof Skylights (Permits looking straight down into the seated passengers from 3rd-Person Chase Cam!)
    const frontRoofCap = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 1.15), yellowMat);
    frontRoofCap.position.set(0, 2.45, 2.15);
    const rearRoofCap = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 1.05), yellowMat);
    rearRoofCap.position.set(0, 2.45, -1.96);
    const leftRoofRim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 3.05), yellowMat);
    leftRoofRim.position.set(-0.97, 2.45, 0.095);
    const rightRoofRim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 3.05), yellowMat);
    rightRoofRim.position.set(0.97, 2.45, 0.095);
    const centerRoofSpine = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 3.05), warmAmberMat);
    centerRoofSpine.position.set(0, 2.45, 0.095);
    const midCrossRib = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 0.24), warmAmberMat);
    midCrossRib.position.set(0, 2.45, 0.095);
    danfoGroup.add(frontRoofCap, rearRoofCap, leftRoofRim, rightRoofRim, centerRoofSpine, midCrossRib);

    // Twin Clear Panoramic Roof Skylights
    const skylightGlassL = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 2.85), glassMat);
    skylightGlassL.rotation.x = -Math.PI / 2;
    skylightGlassL.position.set(-0.48, 2.47, 0.095);
    const skylightGlassR = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 2.85), glassMat);
    skylightGlassR.rotation.x = -Math.PI / 2;
    skylightGlassR.position.set(0.48, 2.47, 0.095);
    danfoGroup.add(skylightGlassL, skylightGlassR);

    // Upper Roof Perimeter Crown Rails
    const crownFront = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.1, 0.95), warmAmberMat);
    crownFront.position.set(0, 2.56, 2.12);
    const crownRear = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.1, 0.9), warmAmberMat);
    crownRear.position.set(0, 2.56, -1.94);
    danfoGroup.add(crownFront, crownRear);

    // Side Route Banner Boards along Roofline ("OSHODI • IKEJA • CMS EXPRESS")
    const routeSideTex = createSignboardTexture('OSHODI • IKEJA • CMS', 'EXPRESS COMMUTER DANFO', '#111827');
    [-1.17, 1.17].forEach((rx) => {
      const rBanner = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.2, 3.2),
        new THREE.MeshStandardMaterial({ map: routeSideTex, roughness: 0.3 })
      );
      rBanner.position.set(rx, 2.44, 0.1);
      danfoGroup.add(rBanner);
    });

    // 11. Tubular Galvanized Roof Carrier Rack, Rear Ladder & Authentic Lagos Cargo
    const roofRack = new THREE.Group();
    const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 3.6), steelMat);
    rackFrame.position.set(0, 2.66, -0.2);
    roofRack.add(rackFrame);

    // Tubular Chrome Side Rails on Roof Rack
    [-0.94, 0.94].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 12), chromeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(rx, 2.78, -0.2);
      roofRack.add(rail);
    });

    // Rear Tailgate Access Ladder
    const ladderGroup = new THREE.Group();
    [-0.78, -0.48].forEach((lx) => {
      const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.55, 8), steelMat);
      stile.position.set(lx, 1.72, -2.52);
      ladderGroup.add(stile);
    });
    [1.1, 1.4, 1.7, 2.0, 2.3].forEach((ry) => {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8), chromeMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(-0.63, ry, -2.52);
      ladderGroup.add(rung);
    });
    roofRack.add(ladderGroup);

    // Colorful "Ghana-Must-Go" Bags, Market Sacks & Strapped Spare Tire on Roof Rack
    const sackColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xd97706];
    [-0.48, 0.48].forEach((sx, idx) => {
      const sack1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.34, 0.95),
        new THREE.MeshStandardMaterial({ color: sackColors[idx], roughness: 0.7 })
      );
      sack1.position.set(sx, 2.86, -0.85 + idx * 0.35);
      roofRack.add(sack1);

      const sack2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.3, 0.85),
        new THREE.MeshStandardMaterial({ color: sackColors[idx + 2], roughness: 0.75 })
      );
      sack2.position.set(sx, 2.84, 0.35 - idx * 0.25);
      roofRack.add(sack2);
    });

    // Spare Tire Strapped Flat on Front of Roof Rack
    const roofSpareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 20), tireMat);
    roofSpareTire.position.set(0, 2.82, 1.12);
    const roofSpareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.21, 16), rimMat);
    roofSpareRim.position.set(0, 2.82, 1.12);
    roofRack.add(roofSpareTire, roofSpareRim);

    if (!isTownace) {
      danfoGroup.add(roofRack);
    }

    // Extra Sprinter / Coaster Rooftop AC Pod so each commercial bus looks visually unmistakable
    if (isSprinter || isCoaster) {
      const acPod = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.22, isCoaster ? 2.4 : 1.55),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 })
      );
      acPod.position.set(0, 2.74, 0.2);
      danfoGroup.add(acPod);
    }

    // Roof Mega-Speakers upgrade
    const roofSpeakers = new THREE.Group();
    [-0.62, 0.62].forEach((spx) => {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.35, 16), chromeMat);
      spk.rotation.x = Math.PI / 2;
      spk.position.set(spx, 2.84, 1.45);
      roofSpeakers.add(spk);
    });
    roofSpeakers.visible = false;
    danfoGroup.add(roofSpeakers);

    // 12. Illuminated Front Route Signboard Lightbox (Above front windscreen)
    const boardLabel = isCoaster
      ? 'COASTER HEAVY • LAGOS EXPRESS'
      : isSprinter
        ? 'SPRINTER EXPRESS • OSHODI ➔ VI'
        : isTownace
          ? 'KOROPE TOWNACE • FAST DROP'
          : 'OSHODI ➔ CMS EXPRESS';
    const boardSub = isTownace
      ? 'MINI BUS • QUICK HUSTLE'
      : 'NO KING AS GOD • ENTER WITH CHANGE';
    const signBoxTex = createSignboardTexture(boardLabel, boardSub, '#ca8a04');
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.3, 0.18),
      new THREE.MeshStandardMaterial({ map: signBoxTex, roughness: 0.25, emissive: 0x451a03, emissiveIntensity: 0.18 })
    );
    signBox.position.set(0, 2.48, 2.66);
    danfoGroup.add(signBox);

    // 13. Framed Front Windshield & Dual Wipers
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 1.0, 0.04), darkMat);
    wsFrame.position.set(0, 1.96, 2.61);
    wsFrame.rotation.x = -0.22;
    danfoGroup.add(wsFrame);

    const frontWindshield = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.92), glassMat);
    frontWindshield.position.set(0, 1.96, 2.64);
    frontWindshield.rotation.x = -0.22;
    danfoGroup.add(frontWindshield);

    const wipersGroup = new THREE.Group();
    [-0.45, 0.45].forEach((wx) => {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.48, 0.025), darkMat);
      wiper.position.set(wx, 1.72, 2.68);
      wiper.rotation.x = -0.22;
      wipersGroup.add(wiper);
    });
    danfoGroup.add(wipersGroup);

    // 14. Panoramic Side Windows (split cleanly around -X RIGHT-SIDE sliding doorway opening)
    const sideGlassPassengerFront = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.84), glassMat);
    sideGlassPassengerFront.position.set(-1.15, 1.96, 1.735);
    sideGlassPassengerFront.rotation.y = -Math.PI / 2;
    const sideGlassPassengerRear = new THREE.Mesh(new THREE.PlaneGeometry(2.01, 0.84), glassMat);
    sideGlassPassengerRear.position.set(-1.15, 1.96, -1.295);
    sideGlassPassengerRear.rotation.y = -Math.PI / 2;
    danfoGroup.add(sideGlassPassengerFront, sideGlassPassengerRear);

    const sideGlassL = new THREE.Mesh(new THREE.PlaneGeometry(4.75, 0.84), glassMat);
    sideGlassL.position.set(1.15, 1.96, 0.08);
    sideGlassL.rotation.y = Math.PI / 2;
    danfoGroup.add(sideGlassL);

    // 15. Sculpted Rear Tailgate, Multi-Lens Taillights, Exhaust Tip & Bumper
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 0.28), darkMat);
    rearBumper.position.set(0, 0.72, -2.52);
    danfoGroup.add(rearBumper);

    const rearBumperChrome = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.05, 0.3), chromeMat);
    rearBumperChrome.position.set(0, 0.78, -2.52);
    danfoGroup.add(rearBumperChrome);

    // Chrome Exhaust Pipe Tip
    const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.38, 12), chromeMat);
    exhaustPipe.rotation.x = Math.PI / 2;
    exhaustPipe.position.set(-0.85, 0.56, -2.58);
    danfoGroup.add(exhaustPipe);

    const lBrake = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.32, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.9 })
    );
    lBrake.position.set(-0.96, 1.18, -2.48);
    danfoGroup.add(lBrake);

    const rBrake = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.32, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.9 })
    );
    rBrake.position.set(0.96, 1.18, -2.48);
    danfoGroup.add(rBrake);

    // Twin Clear-Lens White Reverse Backup Lamps
    const lReverse = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.095),
      new THREE.MeshStandardMaterial({ color: 0x27272a, emissive: 0x000000, roughness: 0.2 })
    );
    lReverse.position.set(-0.96, 0.94, -2.48);
    danfoGroup.add(lReverse);

    const rReverse = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.095),
      new THREE.MeshStandardMaterial({ color: 0x27272a, emissive: 0x000000, roughness: 0.2 })
    );
    rReverse.position.set(0.96, 0.94, -2.48);
    danfoGroup.add(rReverse);

    // Rear Amber Indicator Accents above Brake Lenses
    [-0.96, 0.96].forEach((tx) => {
      const rearTurn = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.1, 0.095),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      rearTurn.position.set(tx, 1.38, -2.48);
      danfoGroup.add(rearTurn);
    });

    // Yellow-accented Mudflaps behind rear wheels
    [-0.96, 0.96].forEach((mx) => {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.025), darkMat);
      flap.position.set(mx, 0.32, -2.02);
      const flapStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.03), yellowMat);
      flapStripe.position.set(mx, 0.2, -2.02);
      danfoGroup.add(flap, flapStripe);
    });

    // 15b. Well-Lit Hollow Rear Trunk Interior & Outward-Opening Rear Boot Tailgate
    const trunkBayMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.2 });
    const trunkDeckMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.65 });
    const trunkFloor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 0.85), trunkDeckMat);
    trunkFloor.position.set(0, 0.82, -2.04);
    const trunkWallL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.42, 0.85), trunkBayMat);
    trunkWallL.position.set(-0.82, 1.54, -2.04);
    const trunkWallR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.42, 0.85), trunkBayMat);
    trunkWallR.position.set(0.82, 1.54, -2.04);
    const trunkInnerDivider = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.42, 0.05), trunkBayMat);
    trunkInnerDivider.position.set(0, 1.03, -1.64);
    danfoGroup.add(trunkFloor, trunkWallL, trunkWallR, trunkInnerDivider);
    this.bootInteriorLight = null;

    // Rear boot door (Hinged at top y = 2.32, swings OUTWARDS & UPWARDS when opened!)
    const bootDoor = new THREE.Group();
    bootDoor.position.set(0, 2.32, -2.47);
    const bootDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.44, 0.08), yellowMat);
    bootDoorPanel.position.set(0, -0.72, -0.02);
    const bootDoorWindow = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.58, 0.09), glassMat);
    bootDoorWindow.position.set(0, -0.36, -0.02);
    const bootDoorStripe = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.095), blackStripeMat);
    bootDoorStripe.position.set(0, -1.02, -0.02);
    const bootHandle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.12), chromeMat);
    bootHandle.position.set(0, -1.32, -0.05);
    bootDoor.add(bootDoorPanel, bootDoorWindow, bootDoorStripe, bootHandle);
    danfoGroup.add(bootDoor);

    // Cargo Load inside Rear Trunk Bay (Rendered ONLY when bus actually carries Waybill cargo or passenger luggage!)
    const bootLuggage = new THREE.Group();
    bootLuggage.position.set(0, 0.86, -2.05);
    const trunkBag1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.42, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 })
    );
    trunkBag1.position.set(-0.42, 0.21, 0);
    const trunkBag2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.46, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 })
    );
    trunkBag2.position.set(0.36, 0.23, 0.02);
    const waybillCarton = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.32, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
    );
    waybillCarton.position.set(-0.02, 0.16, -0.18);
    bootLuggage.add(trunkBag1, trunkBag2, waybillCarton);
    bootLuggage.visible = false;
    danfoGroup.add(bootLuggage);

    // 16. Genuine Hollow Open Passenger Doorway, Step-Well, Grab Rail & Sliding Door (RIGHT = -X curbside!)
    const stepPlate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 1.24), chromeMat);
    stepPlate.position.set(-1.06, 0.73, 0.38);
    danfoGroup.add(stepPlate);

    const grabPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 10), yellowMat);
    grabPole.position.set(-1.09, 1.48, 0.98);
    danfoGroup.add(grabPole);

    const slideTrack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.65), darkMat);
    slideTrack.position.set(-1.16, 1.56, -0.22);
    danfoGroup.add(slideTrack);
    this.doorStepLight = null;

    // Passenger Sliding Door on RIGHT (-X) side (Pops out on track and slides rearward to expose the well-lit open cabin doorway!)
    const slidingDoor = new THREE.Group();
    slidingDoor.position.set(-1.18, 0, 0);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.64, 1.32), yellowMat);
    doorPanel.position.set(0, 1.48, 0.42);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.68, 1.12), glassMat);
    doorGlass.position.set(0, 1.88, 0.42);
    const doorStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 1.34), blackStripeMat);
    doorStripe1.position.set(0, 1.32, 0.42);
    const doorStripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 1.34), blackStripeMat);
    doorStripe2.position.set(0, 1.02, 0.42);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.22), chromeMat);
    doorHandle.position.set(-0.05, 1.46, 0.92);
    slidingDoor.add(doorPanel, doorGlass, doorStripe1, doorStripe2, doorHandle);
    danfoGroup.add(slidingDoor);

    // 17. Conductor Character (Slim stylized Lagos conductor hanging on RIGHT/-X step-well when open, or seated inside when closed)
    const conductor = buildStylizedHuman({
      topColor: 0x16a34a,
      accentColor: 0xfacc15,
      pantsColor: 0x1f2937,
      hairStyle: 'CAP',
      hairColor: 0xfacc15,
      skinColor: 0x3e2723,
      scale: 0.90,
      lightweight: true,
    });
    conductor.position.set(-1.04, 0.77, 0.56);
    conductor.visible = false;
    danfoGroup.add(conductor);

    // Padded curbside jump seat & seated conductor pose when sliding door is closed
    const condSeatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.44), darkMat);
    condSeatCushion.position.set(-0.78, 0.96, 1.02);
    const condSeatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.08), darkMat);
    condSeatBack.position.set(-0.78, 1.24, 0.8);
    danfoGroup.add(condSeatCushion, condSeatBack);

    const conductorSeated = buildStylizedHuman({
      topColor: 0x16a34a,
      accentColor: 0xfacc15,
      pantsColor: 0x1f2937,
      hairStyle: 'CAP',
      hairColor: 0xfacc15,
      skinColor: 0x3e2723,
      seated: true,
      scale: 0.88,
      lightweight: true,
    });
    conductorSeated.position.set(-0.78, 0.72, 1.05);
    conductorSeated.rotation.y = Math.PI * 0.06;
    conductorSeated.visible = false;
    danfoGroup.add(conductorSeated);

    // 18. Heavy Steel Front Bull Bar upgrade
    const bullBar = new THREE.Group();
    const bullTube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.25, 12), chromeMat);
    bullTube.rotation.z = Math.PI / 2;
    bullTube.position.set(0, 0.88, 3.38);
    const bullUpL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.58, 12), chromeMat);
    bullUpL.position.set(-0.62, 1.04, 3.36);
    const bullUpR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.58, 12), chromeMat);
    bullUpR.position.set(0.62, 1.04, 3.36);
    bullBar.add(bullTube, bullUpL, bullUpR);
    bullBar.visible = false;
    danfoGroup.add(bullBar);

    // 19. Custom Underglow 3D Neon Tubes (Shader-friendly emissive tubes, no extra PointLight)
    const underglow = null;

    const underglowMeshGroup = new THREE.Group();
    const neonMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-1.08, 1.08].forEach((ux) => {
      const sideTube = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 4.4), neonMat);
      sideTube.position.set(ux, 0.54, 0.2);
      underglowMeshGroup.add(sideTube);
    });
    [2.65, -2.25].forEach((uz) => {
      const crossTube = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.045, 0.06), neonMat);
      crossTube.position.set(0, 0.54, uz);
      underglowMeshGroup.add(crossTube);
    });
    underglowMeshGroup.visible = false;
    danfoGroup.add(underglowMeshGroup);

    // 20. Cockpit Dashboard, Glowing Gauge Cluster & Working Needles (LEFT = +X Left-Hand Drive!)
    const dashboard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.46), darkMat);
    dashboard.position.set(0, 1.45, 2.52);
    danfoGroup.add(dashboard);

    const binnacleHood = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.14), darkMat);
    binnacleHood.position.set(0.55, 1.54, 2.28);
    danfoGroup.add(binnacleHood);

    const dashClusterTex = createDashboardClusterTexture();
    const dashClusterPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.30),
      new THREE.MeshBasicMaterial({ map: dashClusterTex })
    );
    dashClusterPanel.position.set(0.55, 1.50, 2.265);
    dashClusterPanel.rotation.y = Math.PI;
    danfoGroup.add(dashClusterPanel);

    const makeNeedle = (nx: number, ny: number) => {
      const group = new THREE.Group();
      group.position.set(nx, ny, 2.252);
      const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.068, 0.01),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      needle.position.y = 0.03;
      group.add(needle);
      danfoGroup.add(group);
      return group as any;
    };

    const tachNeedle = makeNeedle(0.78, 1.49);
    const fuelNeedle = makeNeedle(0.626, 1.48);
    const accelNeedle = makeNeedle(0.474, 1.48);
    const speedNeedle = makeNeedle(0.318, 1.49);

    const dashLeftBlinker = new THREE.Mesh(
      new THREE.CircleGeometry(0.018, 12),
      new THREE.MeshBasicMaterial({ color: 0x14532d })
    );
    dashLeftBlinker.position.set(0.68, 1.58, 2.252);
    dashLeftBlinker.rotation.y = Math.PI;
    danfoGroup.add(dashLeftBlinker);

    const dashRightBlinker = new THREE.Mesh(
      new THREE.CircleGeometry(0.018, 12),
      new THREE.MeshBasicMaterial({ color: 0x14532d })
    );
    dashRightBlinker.position.set(0.42, 1.58, 2.252);
    dashRightBlinker.rotation.y = Math.PI;
    danfoGroup.add(dashRightBlinker);

    // 21. 3-Spoke Bus Steering Wheel with Woodgrain Top Rim & Exterior Side Mirrors (LEFT = +X)
    const steeringWheel = new THREE.Group();
    const rimLeatherMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.2 });
    const woodArcMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.22, metalness: 0.3 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 16, 36), rimLeatherMat);
    const woodArc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.034, 16, 24, Math.PI * 0.65), woodArcMat);
    woodArc.rotation.z = Math.PI * 0.175;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 20), darkMat);
    hub.rotation.x = Math.PI / 2;
    const spokeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.02), chromeMat);
    spokeL.position.set(-0.12, -0.02, 0);
    spokeL.rotation.z = 0.22;
    const spokeR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.02), chromeMat);
    spokeR.position.set(0.12, -0.02, 0);
    spokeR.rotation.z = -0.22;
    const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.02), chromeMat);
    spokeB.position.set(0, -0.12, 0);
    steeringWheel.add(rim, woodArc, spokeL, spokeR, spokeB, hub);
    steeringWheel.position.set(0.55, 1.5, 2.10);
    steeringWheel.rotation.x = -Math.PI * 0.28;
    danfoGroup.add(steeringWheel);

    // 3D Exterior Dual Chrome-Trimmed Side Mirrors (Mounted on Front Cab Pillars)
    [-1.26, 1.26].forEach((mx) => {
      const mirrorGroup = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), chromeMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(mx > 0 ? -0.11 : 0.11, 0, 0);
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.09), yellowMat);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.31, 0.04), darkMat);
      trim.position.z = -0.025;
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.11, 0.26),
        new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.95, roughness: 0.04 })
      );
      glass.position.z = -0.048;
      glass.rotation.y = Math.PI;
      mirrorGroup.add(arm, housing, trim, glass);
      mirrorGroup.position.set(mx, 1.9, 2.4);
      busBody.add(mirrorGroup);
    });

    // Central rearview mirror with dangling holy rosary
    const rosary = new THREE.Group();
    rosary.position.set(0, 2.25, 2.45);
    const rosaryString = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 8), darkMat);
    rosaryString.position.y = -0.11;
    const rosaryCross = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.015), chromeMat);
    rosaryCross.position.y = -0.24;
    rosary.add(rosaryString, rosaryCross);
    danfoGroup.add(rosary);
    const cabinDomeLight = null;

    // Overhead Yellow Handrails & Hanging Passenger Grab Straps
    const handrailGeo = new THREE.CylinderGeometry(0.02, 0.02, 4.2, 10);
    [-0.38, 0.38].forEach((hx) => {
      const hRail = new THREE.Mesh(handrailGeo, yellowMat);
      hRail.rotation.x = Math.PI / 2;
      hRail.position.set(hx, 2.3, 0.1);
      danfoGroup.add(hRail);
      [-1.4, -0.6, 0.2, 1.0].forEach((sz) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.035), darkMat);
        strap.position.set(hx, 2.18, sz);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16), yellowMat);
        ring.position.set(hx, 2.08, sz);
        danfoGroup.add(strap, ring);
      });
    });

    // Driver Seat & 3D Driver Model (LEFT = +X Left-Hand Drive!)
    const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.65), darkMat);
    driverSeat.position.set(0.55, 0.95, 1.7);
    const driverSeatBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.12), darkMat);
    driverSeatBack.position.set(0.55, 1.24, 1.42);
    danfoGroup.add(driverSeat, driverSeatBack);

    const activeOutfit = PLAYER_OUTFITS.find((o) => o.id === this.equippedOutfitId) || PLAYER_OUTFITS[0];
    const driverMountPos = new THREE.Vector3(0.55, 0.68, 1.72);
    const driverGroup = buildStylizedHuman({
      outfit: activeOutfit,
      gender: this.playerGender,
      seated: true,
      scale: 0.9,
      lightweight: true,
    });
    driverGroup.position.copy(driverMountPos);
    danfoGroup.add(driverGroup);

    // Rich African Passenger Styles & Commuters
    const paxStylePresets = [
      { shirt: 0xdc2626, headgear: 'CAP' as const, headgearColor: 0xfacc15, skin: 0x3e2723, woman: false },
      { shirt: 0x1e3a8a, headgear: 'GELE' as const, headgearColor: 0x9333ea, skin: 0x4a2c18, woman: true },
      { shirt: 0xf8fafc, headgear: 'SHORT_FADE' as const, headgearColor: 0x141414, skin: 0x3e2723, woman: false },
      { shirt: 0x16a34a, headgear: 'HEADPHONES' as const, headgearColor: 0x111827, skin: 0x4a2c18, woman: false },
      { shirt: 0xd97706, headgear: 'BEANIE' as const, headgearColor: 0xdc2626, skin: 0x381e0d, woman: false },
      { shirt: 0x7c3aed, headgear: 'GELE' as const, headgearColor: 0xec4899, skin: 0x4a2c18, woman: true },
      { shirt: 0x0284c7, headgear: 'CAP' as const, headgearColor: 0x15803d, skin: 0x3e2723, woman: false },
      { shirt: 0x111827, headgear: 'LONG_SLEEK' as const, headgearColor: 0x141414, skin: 0x4a2c18, woman: true },
      { shirt: 0xea580c, headgear: 'HEADPHONES' as const, headgearColor: 0xfacc15, skin: 0x3e2723, woman: false },
      { shirt: 0x059669, headgear: 'CAP' as const, headgearColor: 0x1e293b, skin: 0x381e0d, woman: false },
      { shirt: 0xb91c1c, headgear: 'GELE' as const, headgearColor: 0xf59e0b, skin: 0x4a2c18, woman: true },
      { shirt: 0x4f46e5, headgear: 'SHORT_FADE' as const, headgearColor: 0x141414, skin: 0x3e2723, woman: false },
      { shirt: 0xca8a04, headgear: 'BEANIE' as const, headgearColor: 0x166534, skin: 0x4a2c18, woman: false },
      { shirt: 0x0f766e, headgear: 'CAP' as const, headgearColor: 0xd97706, skin: 0x381e0d, woman: false },
    ];

    this.cabinPassengerMeshes = [];
    let paxGlobalIdx = 0;
    const benchZs = isCoaster
      ? [1.82, 1.02, 0.22, -0.58, -1.32, -1.96]
      : isSprinter
        ? [1.76, 0.88, 0.0, -0.88, -1.72]
        : [1.65, 0.5, -0.65, -1.75];

    benchZs.forEach((pz, rIdx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.07, 0.44), woodBenchMat);
      bench.position.set(0, 1.05, pz);
      danfoGroup.add(bench);

      const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.45, 0.06), woodBenchMat);
      benchBack.position.set(0, 1.35, pz - 0.2);
      danfoGroup.add(benchBack);

      // Create dynamic 3D seated passenger figures up to seatCap
      [-0.64, -0.18, 0.28, 0.68].forEach((px, cIdx) => {
        if (rIdx === 0 && cIdx >= 2) return; // Leave front LEFT (+X) driver seat & steering area open
        if (paxGlobalIdx >= seatCap) return;

        const preset = paxStylePresets[paxGlobalIdx % paxStylePresets.length];
        paxGlobalIdx++;

        const paxGroup = buildStylizedHuman({
          topColor: preset.shirt,
          accentColor: preset.headgearColor,
          pantsColor: 0x1e293b,
          hairStyle: preset.headgear,
          hairColor: preset.headgearColor,
          skinColor: preset.skin,
          isWoman: preset.woman,
          seated: true,
          scale: 0.9,
          lightweight: true,
        });
        paxGroup.position.set(px, 0.72, pz - 0.14);
        paxGroup.visible = false; // Starts empty until passengers board at bus stops!
        danfoGroup.add(paxGroup);
        this.cabinPassengerMeshes.push(paxGroup);
      });
    });

    // 22. 4 Zero-Wobble Deep-Dish Chrome Rim Wheels (Decoupled Steering Knuckle Y + Concentric Spin Hub X + Brake Rotor/Caliper)
    const brakeDiscMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.4 });
    const createDanfoWheel = (wx: number, wz: number) => {
      // Outer Steering Knuckle Group: ONLY rotates around vertical kingpin Y-axis (Zero gimbal wobble!)
      const wSteerKnuckle = new THREE.Group();
      wSteerKnuckle.rotation.order = 'YXZ';
      wSteerKnuckle.position.set(wx, 0.4, wz);

      // Non-spinning brake rotor & red caliper mounted on steering knuckle
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18), brakeDiscMat);
      disc.rotation.z = Math.PI / 2;
      disc.position.x = wx > 0 ? -0.05 : 0.05;
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.09), caliperMat);
      caliper.position.set(wx > 0 ? -0.04 : 0.04, 0.09, 0.11);
      wSteerKnuckle.add(disc, caliper);

      // Inner Concentric Wheel Spin Hub: ONLY rotates around horizontal axle X-axis
      const wSpinHub = new THREE.Group();
      wSpinHub.rotation.order = 'XYZ';

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 32), tireMat);
      tire.rotation.z = Math.PI / 2;
      const sidewallRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 10, 28), darkMat);
      sidewallRing.rotation.y = Math.PI / 2;
      sidewallRing.position.x = wx > 0 ? 0.115 : -0.115;
      const chromeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.29, 28), chromeMat);
      chromeRing.rotation.z = Math.PI / 2;
      const innerDish = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.295, 24), rimMat);
      innerDish.rotation.z = Math.PI / 2;
      const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.312, 16), darkMat);
      centerCap.rotation.z = Math.PI / 2;
      wSpinHub.add(tire, sidewallRing, chromeRing, innerDish, centerCap);

      // 5 Symmetric Chrome Spokes & Lug Bolts so concentric wheel rotation is visually crisp and balanced
      for (let s = 0; s < 5; s++) {
        const angle = (s * Math.PI * 2) / 5;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.302, 0.036, 0.19), chromeMat);
        spoke.position.set(0, Math.cos(angle) * 0.11, Math.sin(angle) * 0.11);
        spoke.rotation.x = -angle;
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.31, 6), chromeMat);
        lug.rotation.z = Math.PI / 2;
        lug.position.set(0, Math.cos(angle + 0.31) * 0.115, Math.sin(angle + 0.31) * 0.115);
        wSpinHub.add(spoke, lug);
      }

      wSteerKnuckle.add(wSpinHub);
      wSteerKnuckle.userData.spinHub = wSpinHub;
      danfoGroup.add(wSteerKnuckle);
      return wSteerKnuckle;
    };

    const lfWheel = createDanfoWheel(1.13, 1.6);
    const rfWheel = createDanfoWheel(-1.13, 1.6);
    const rearWheels = [
      createDanfoWheel(1.13, -1.6),
      createDanfoWheel(-1.13, -1.6),
    ];

    danfoGroup.visible = true;

    return {
      busRoot,
      busBody,
      steeringWheel,
      speedNeedle,
      tachNeedle,
      fuelNeedle,
      accelNeedle,
      dashLeftBlinker,
      dashRightBlinker,
      slidingDoor,
      bootDoor,
      bootLuggage,
      conductor,
      conductorSeated,
      lfWheel,
      rfWheel,
      rearWheels,
      lBlinker,
      rBlinker,
      lBrake,
      rBrake,
      lReverse,
      rReverse,
      cabinDomeLight,
      wipers: wipersGroup,
      rosary,
      bullBar,
      speakers: roofSpeakers,
      underglow,
      underglowMeshGroup,
      driverMesh: driverGroup,
      driverMount: { parent: danfoGroup, pos: driverMountPos, scale: 0.9 },
    } as any;
  }

  /**
   * Builds the full player-drivable 3D Keke Maruwa (Bajaj RE Tricycle) with:
   * - Single steerable front wheel & telescopic fork + animated handlebar
   * - Dual spinning rear wheels
   * - Yellow tub with twin customizable black livery stripes & open rear bench
   * - 3D rider on front saddle + exact 3 seated rear commuter meshes
   * - Working dashboard gauges, headlights/taillights/reverse, side entry bar & rear engine hatch
   */
  private createPlayerKekeRig(busId: string = 'KEKE_NAPEP') {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const kekeColorHex = spec ? this.parseCatalogHex(spec.defaultColorHex, 0xfacc15) : 0xfacc15;
    const kekeStripeHex = spec ? this.parseCatalogHex(spec.defaultStripeHex, 0x141416) : 0x141416;
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const keke = new THREE.Group();
    busBody.add(keke);

    const yellowMat = new THREE.MeshStandardMaterial({
      color: kekeColorHex,
      roughness: 0.22,
      metalness: 0.22,
    });
    const blackStripeMat = new THREE.MeshStandardMaterial({
      color: kekeStripeHex,
      roughness: 0.35,
      metalness: 0.15,
    });
    this.playerBodyMat = yellowMat;
    this.playerStripeMat = blackStripeMat;

    const blackCanvasMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.88,
      metalness: 0.05,
    });
    const darkCanvasRibMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.85,
      metalness: 0.08,
    });
    const tubularFrameMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.35,
      metalness: 0.65,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      roughness: 0.12,
      metalness: 0.9,
    });
    const rubberTireMat = new THREE.MeshStandardMaterial({
      color: 0x222224,
      roughness: 0.85,
      metalness: 0.06,
    });
    const steelRimMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.75,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 });
    const vinylSeatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: 0.95,
      roughness: 0.12,
    });

    const buildRigKekeWheel = (radius: number = 0.24, width: number = 0.14) => {
      const wSpinHub = new THREE.Group();
      wSpinHub.rotation.order = 'XYZ';

      const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 20);
      tireGeo.rotateZ(Math.PI / 2);
      wSpinHub.add(new THREE.Mesh(tireGeo, rubberTireMat));

      const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.008, 18);
      rimGeo.rotateZ(Math.PI / 2);
      wSpinHub.add(new THREE.Mesh(rimGeo, steelRimMat));

      const hubGeo = new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, width + 0.015, 12);
      hubGeo.rotateZ(Math.PI / 2);
      wSpinHub.add(new THREE.Mesh(hubGeo, chromeMat));

      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const nutGeo = new THREE.CylinderGeometry(0.016, 0.016, width + 0.018, 6);
        nutGeo.rotateZ(Math.PI / 2);
        const nut = new THREE.Mesh(nutGeo, chromeMat);
        nut.position.set(0, Math.sin(ang) * (radius * 0.44), Math.cos(ang) * (radius * 0.44));
        wSpinHub.add(nut);
      }
      return wSpinHub;
    };

    // Single Steerable Front Wheel + Fork Knuckle
    const lfWheel = new THREE.Group();
    lfWheel.rotation.order = 'YXZ';
    lfWheel.position.set(0, 0.24, 1.05);
    const frontSpinHub = buildRigKekeWheel(0.24, 0.13);
    lfWheel.add(frontSpinHub);
    lfWheel.userData.spinHub = frontSpinHub;

    [-0.09, 0.09].forEach((fx) => {
      const forkLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 10), chromeMat);
      forkLeg.position.set(fx, 0.22, -0.01);
      forkLeg.rotation.x = -0.12;
      lfWheel.add(forkLeg);
    });
    const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.48), yellowMat);
    mudguard.position.set(0, 0.20, -0.01);
    mudguard.rotation.x = -0.12;
    lfWheel.add(mudguard);
    keke.add(lfWheel);

    // Dummy rightFrontWheel so engine steering assignment stays safe
    const rfWheel = new THREE.Group();
    keke.add(rfWheel);

    // Dual Rear Wheels
    const rearWheels: THREE.Group[] = [];
    [-0.58, 0.58].forEach((rx) => {
      const rwKnuckle = new THREE.Group();
      rwKnuckle.position.set(rx, 0.24, -0.68);
      const rwSpin = buildRigKekeWheel(0.24, 0.14);
      rwKnuckle.add(rwSpin);
      rwKnuckle.userData.spinHub = rwSpin;
      keke.add(rwKnuckle);
      rearWheels.push(rwKnuckle);
    });

    // Chassis, Hollow Floorpans & Rear Tub Walls (hollow passenger bay so legs & feet are clearly visible!)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 2.3), darkMat);
    chassis.position.set(0, 0.22, 0);
    keke.add(chassis);

    const rearFloor = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 1.38), darkMat);
    rearFloor.position.set(0, 0.27, -0.45);
    const frontFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.90), darkMat);
    frontFloor.position.set(0, 0.27, 0.42);
    const rearLowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.56, 0.07), yellowMat);
    rearLowerBody.position.set(0, 0.55, -1.11);
    const midBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.24, 0.06), yellowMat);
    midBulkhead.position.set(0, 0.40, -0.02);
    const rightStepSill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.58), chromeMat);
    rightStepSill.position.set(-0.60, 0.30, -0.20);
    keke.add(rearFloor, frontFloor, rearLowerBody, midBulkhead, rightStepSill);

    // Left (+X, oncoming) full side wall & right (-X, curbside) rear wall with open passenger step bay down to floor
    const leftSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 1.25), yellowMat);
    leftSideWall.position.set(0.62, 0.57, -0.52);
    keke.add(leftSideWall);
    const lStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 1.25), blackStripeMat);
    lStripe1.position.set(0.646, 0.74, -0.52);
    const lStripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 1.25), blackStripeMat);
    lStripe2.position.set(0.646, 0.62, -0.52);
    const leftRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.24, 8), chromeMat);
    leftRail.rotation.x = Math.PI / 2;
    leftRail.position.set(0.62, 0.88, -0.52);
    keke.add(lStripe1, lStripe2, leftRail);

    // Right (-X, curbside) rear quarter panel behind entry bay
    const rightRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 0.65), yellowMat);
    rightRearWall.position.set(-0.62, 0.57, -0.82);
    const rStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 0.65), blackStripeMat);
    rStripe1.position.set(-0.646, 0.74, -0.82);
    const rStripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 0.65), blackStripeMat);
    rStripe2.position.set(-0.646, 0.62, -0.82);
    keke.add(rightRearWall, rStripe1, rStripe2);

    // Open-sided Keke passenger bay (no doors)
    const slidingDoor = new THREE.Group();
    keke.add(slidingDoor);

    // Sloping Front Nosecone / Apron + Stripes (uses yellowMat so custom paint resprays full body)
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.78), yellowMat);
    frontNose.position.set(0, 0.46, 0.6);
    keke.add(frontNose);

    const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.34), yellowMat);
    frontApron.position.set(0, 0.54, 0.98);
    frontApron.rotation.x = -0.16;
    keke.add(frontApron);

    const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.065, 0.02), blackStripeMat);
    frontStripe.position.set(0, 0.56, 1.15);
    frontStripe.rotation.x = -0.16;
    keke.add(frontStripe);

    const frontBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 10), chromeMat);
    frontBumper.rotation.z = Math.PI / 2;
    frontBumper.position.set(0, 0.3, 1.18);
    keke.add(frontBumper);

    // Driver Saddle Seat & 3D Rider (Lifted slightly above saddle with full seated thighs, shins & shoes)
    const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.34), vinylSeatMat);
    driverSeat.position.set(0, 0.57, 0.18);
    const driverSeatPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), darkMat);
    driverSeatPost.position.set(0, 0.41, 0.18);
    keke.add(driverSeat, driverSeatPost);

    const activeOutfitKeke = PLAYER_OUTFITS.find((o) => o.id === this.equippedOutfitId) || PLAYER_OUTFITS[0];
    const kekeDriverMountPos = new THREE.Vector3(0, 0.345, 0.14);
    const riderGroup = buildStylizedHuman({
      outfit: activeOutfitKeke,
      gender: this.playerGender,
      seated: true,
      scale: 0.85,
      lightweight: true,
    });
    riderGroup.position.copy(kekeDriverMountPos);
    keke.add(riderGroup);

    // Steering Handlebar Assembly (Pivots cleanly on Y in update() when KEKE_NAPEP!)
    const steeringWheel = new THREE.Group();
    steeringWheel.position.set(0, 0.89, 0.74);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 10), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    steeringWheel.add(handlebar);
    [-0.26, 0.26].forEach((gx) => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 8), darkMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(gx, 0, 0);
      steeringWheel.add(grip);
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), chromeMat);
    stem.position.set(0, -0.09, 0.02);
    steeringWheel.add(stem);
    keke.add(steeringWheel);

    // Dashboard Pod + Glowing Gauge Face + Working Needles & Blinkers
    const dashPod = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.1), darkMat);
    dashPod.position.set(0, 0.87, 0.82);
    keke.add(dashPod);

    const kekeDashFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.30, 0.08),
      new THREE.MeshBasicMaterial({ map: createDashboardClusterTexture() })
    );
    kekeDashFace.position.set(0, 0.88, 0.768);
    kekeDashFace.rotation.y = Math.PI;
    keke.add(kekeDashFace);

    const makeKekeNeedle = (nx: number, ny: number) => {
      const g = new THREE.Group();
      g.position.set(nx, ny, 0.762);
      const n = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.036, 0.006), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      n.position.y = 0.016;
      g.add(n);
      keke.add(g);
      return g as any;
    };
    const speedNeedle = makeKekeNeedle(-0.07, 0.88);
    const tachNeedle = makeKekeNeedle(0.0, 0.88);
    const fuelNeedle = makeKekeNeedle(0.07, 0.88);
    const accelNeedle = makeKekeNeedle(0.12, 0.88);
    const dashLeftBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashLeftBlinker.position.set(0.115, 0.90, 0.762);
    dashLeftBlinker.rotation.y = Math.PI;
    const dashRightBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashRightBlinker.position.set(-0.115, 0.90, 0.762);
    dashRightBlinker.rotation.y = Math.PI;
    keke.add(dashLeftBlinker, dashRightBlinker);

    // Rear Bench & Bolstered Cushion + Exact 3 Seated Passengers
    const benchPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.34), yellowMat);
    benchPedestal.position.set(0, 0.41, -0.80);
    const passengerBench = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.12, 0.42), vinylSeatMat);
    passengerBench.position.set(0, 0.56, -0.75);
    const passengerBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.38, 0.09), vinylSeatMat);
    passengerBackrest.position.set(0, 0.89, -0.97);
    const benchTrim = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.04, 0.43), yellowMat);
    benchTrim.position.set(0, 0.51, -0.75);
    keke.add(benchPedestal, passengerBench, passengerBackrest, benchTrim);

    const paxColors = [
      { shirt: 0xdc2626, skin: 0x3e2723, head: 0xfacc15, woman: false },
      { shirt: 0x1e3a8a, skin: 0x4a2c18, head: 0x9333ea, woman: true },
      { shirt: 0x16a34a, skin: 0x381e0d, head: 0x111827, woman: false },
    ];
    this.cabinPassengerMeshes = [];
    [-0.36, 0.0, 0.36].forEach((px, idx) => {
      const style = paxColors[idx];
      const pax = buildStylizedHuman({
        topColor: style.shirt,
        accentColor: style.head,
        pantsColor: 0x1e293b,
        hairStyle: style.woman ? 'GELE' : 'CAP',
        hairColor: style.head,
        skinColor: style.skin,
        isWoman: style.woman,
        seated: true,
        scale: 0.82,
        lightweight: true,
      });
      pax.position.set(px, 0.345, -0.78);
      pax.visible = false;
      keke.add(pax);
      this.cabinPassengerMeshes.push(pax);
    });

    // Windshield & Single Wiper
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.025), darkMat);
    wsFrame.position.set(0, 1.25, 0.93);
    wsFrame.rotation.x = -0.16;
    const wsGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.58), glassMat);
    wsGlass.position.set(0, 1.25, 0.945);
    wsGlass.rotation.x = -0.16;
    keke.add(wsFrame, wsGlass);

    const wipers = new THREE.Group();
    const wiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.32, 0.015), darkMat);
    wiperArm.position.set(0.04, 1.15, 0.95);
    wiperArm.rotation.x = -0.16;
    wiperArm.rotation.z = -0.22;
    wipers.add(wiperArm);
    keke.add(wipers);

    // Canvas Canopy & Roll Cage Pillars
    const canopyBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 2.32), blackCanvasMat);
    canopyBase.position.set(0, 1.62, -0.06);
    const canopyCrown = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 2.26), darkCanvasRibMat);
    canopyCrown.position.set(0, 1.66, -0.06);
    keke.add(canopyBase, canopyCrown);

    [-0.41, 0.41].forEach((px) => {
      const aPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.88, 8), tubularFrameMat);
      aPillar.position.set(px, 1.25, 0.93);
      aPillar.rotation.x = -0.16;
      keke.add(aPillar);
    });
    [-0.62, 0.62].forEach((px) => {
      const bPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 8), tubularFrameMat);
      bPillar.position.set(px, 1.24, 0.04);
      const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 8), tubularFrameMat);
      cPillar.position.set(px, 1.24, -1.14);
      const roofRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.15, 8), tubularFrameMat);
      roofRail.rotation.x = Math.PI / 2;
      roofRail.position.set(px, 1.6, -0.1);
      keke.add(bPillar, cPillar, roofRail);
    });

    // Rear Canvas Flap + Hinged Boot/Engine Hatch with Framed Rear Back Glass
    const bootDoor = new THREE.Group();
    bootDoor.position.set(0, 1.56, -1.16);
    const rearFlap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.62, 0.03), blackCanvasMat);
    rearFlap.position.set(0, -0.3, 0);
    const rearWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.045), darkMat);
    rearWinFrame.position.set(0, -0.25, -0.008);
    const rearWinMat = glassMat.clone();
    rearWinMat.side = THREE.DoubleSide;
    const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), rearWinMat);
    rearWin.position.set(0, -0.25, -0.032);
    rearWin.rotation.y = Math.PI;
    bootDoor.add(rearFlap, rearWinFrame, rearWin);
    keke.add(bootDoor);

    const bootLuggage = new THREE.Group();
    const smallParcel = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.24, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 })
    );
    smallParcel.position.set(0, 0.52, -1.04);
    bootLuggage.add(smallParcel);
    bootLuggage.visible = false;
    keke.add(bootLuggage);

    // Headlamp, Twin LED Brow Bars, Indicators, Brake, Reverse Lamps & Stamped Plate
    const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), headlampMatForKeke(headlightMat));
    headlamp.rotateX(Math.PI / 2);
    headlamp.position.set(0, 0.72, 1.16);
    const headlampRim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), chromeMat);
    headlampRim.rotateX(Math.PI / 2);
    headlampRim.position.set(0, 0.72, 1.14);
    keke.add(headlamp, headlampRim);

    const kekePlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('KKE-208LX', 'COMMERCIAL'),
      roughness: 0.35,
      metalness: 0.2,
    });
    const kekeFrontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.018), kekePlateMat);
    kekeFrontPlate.position.set(0, 0.37, 1.16);
    const kekeRearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.018), kekePlateMat);
    kekeRearPlate.position.set(0, 0.33, -1.16);
    kekeRearPlate.rotation.y = Math.PI;
    keke.add(kekeFrontPlate, kekeRearPlate);

    [-0.18, 0.18].forEach((bx) => {
      const ledBrow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.03), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      ledBrow.position.set(bx, 0.74, 1.15);
      keke.add(ledBrow);
    });

    const lBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.065, 0.04), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    lBlinker.position.set(0.32, 0.72, 1.12);
    const rBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.065, 0.04), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    rBlinker.position.set(-0.32, 0.72, 1.12);
    keke.add(lBlinker, rBlinker);

    const lBrake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    lBrake.position.set(0.5, 0.64, -1.16);
    const rBrake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    rBrake.position.set(-0.5, 0.64, -1.16);
    const lReverse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    lReverse.position.set(0.5, 0.53, -1.16);
    const rReverse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    rReverse.position.set(-0.5, 0.53, -1.16);
    keke.add(lBrake, rBrake, lReverse, rReverse);

    // Rear Bumper, Chrome Muffler Exhaust & Story Slogan Plate
    const rearBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.24, 10), chromeMat);
    rearBumper.rotation.z = Math.PI / 2;
    rearBumper.position.set(0, 0.28, -1.18);
    const kekeMuffler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 12), chromeMat);
    kekeMuffler.rotation.x = Math.PI / 2;
    kekeMuffler.position.set(-0.36, 0.20, -1.08);
    keke.add(rearBumper, kekeMuffler);

    const sloganCanvas = document.createElement('canvas');
    sloganCanvas.width = 256;
    sloganCanvas.height = 64;
    const sCtx = sloganCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#09090b';
      sCtx.fillRect(0, 0, 256, 64);
      sCtx.strokeStyle = '#facc15';
      sCtx.lineWidth = 4;
      sCtx.strokeRect(4, 4, 248, 56);
      sCtx.fillStyle = '#fef08a';
      sCtx.font = 'bold 20px "Bungee", monospace, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('8 YRS OUT • GOD DEY', 128, 32);
    }
    const sloganPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.18, 0.02),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(sloganCanvas), roughness: 0.7 })
    );
    sloganPlate.position.set(0, 0.48, -1.16);
    keke.add(sloganPlate);

    // Required rig upgrade & rosary/conductor placeholders (curbside -X)
    this.doorStepLight = null;
    this.bootInteriorLight = null;
    const cabinDomeLight = null;

    const rosary = new THREE.Group();
    rosary.position.set(0, 1.55, 0.85);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), darkMat);
    cord.position.y = -0.07;
    const charm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.01), chromeMat);
    charm.position.y = -0.15;
    rosary.add(cord, charm);
    keke.add(rosary);

    const bullBar = new THREE.Group();
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 10), chromeMat);
    bb.rotation.z = Math.PI / 2;
    bb.position.set(0, 0.45, 1.24);
    const bbLower = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 10), chromeMat);
    bbLower.rotation.z = Math.PI / 2;
    bbLower.position.set(0, 0.31, 1.24);
    const bbPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), chromeMat);
    bbPostL.position.set(-0.28, 0.44, 1.23);
    const bbPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), chromeMat);
    bbPostR.position.set(0.28, 0.44, 1.23);
    bullBar.add(bb, bbLower, bbPostL, bbPostR);
    bullBar.visible = false;
    keke.add(bullBar);

    const speakers = new THREE.Group();
    [-0.45, 0.45].forEach((sx) => {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.14, 10), chromeMat);
      spk.rotation.x = Math.PI / 2;
      spk.position.set(sx, 1.55, -0.95);
      speakers.add(spk);
    });
    speakers.visible = false;
    keke.add(speakers);

    const underglow = null;

    const underglowMeshGroup = new THREE.Group();
    const kekeNeonMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-0.56, 0.56].forEach((ux) => {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 1.85), kekeNeonMat);
      tube.position.set(ux, 0.19, -0.1);
      underglowMeshGroup.add(tube);
    });
    const kekeRearTube = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.035, 0.045), kekeNeonMat);
    kekeRearTube.position.set(0, 0.19, -1.04);
    underglowMeshGroup.add(kekeRearTube);
    underglowMeshGroup.visible = false;
    keke.add(underglowMeshGroup);

    const conductor = new THREE.Group();
    conductor.visible = false;
    keke.add(conductor);

    function headlampMatForKeke(mat: THREE.MeshStandardMaterial) {
      return mat;
    }

    return {
      busRoot,
      busBody,
      steeringWheel,
      speedNeedle,
      tachNeedle,
      fuelNeedle,
      accelNeedle,
      dashLeftBlinker,
      dashRightBlinker,
      slidingDoor,
      bootDoor,
      bootLuggage,
      conductor,
      lfWheel,
      rfWheel,
      rearWheels,
      lBlinker,
      rBlinker,
      lBrake,
      rBrake,
      lReverse,
      rReverse,
      cabinDomeLight,
      wipers,
      rosary,
      bullBar,
      speakers,
      underglow,
      underglowMeshGroup,
      driverMesh: riderGroup,
      driverMount: { parent: keke, pos: kekeDriverMountPos, scale: 0.85 },
    } as any;
  }

  /**
   * Builds compact & luxury 4-wheel player rigs for HONDA_CIVIC, BENZ_E, TOKUNBO_CRV,
   * TOYOTA_FORTUNER, KIA_CARNIVAL, POLICE_CAR, and ARMY_JEEP.
   */
  private createPlayerCarRig(busId: string) {
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const car = new THREE.Group();
    busBody.add(car);

    const isPolice = busId === 'POLICE_CAR' || busId.includes('POLICE');
    const isJeep = busId === 'ARMY_JEEP' || busId.includes('LAND_CRUISER') || busId.includes('G_WAGON') || busId.includes('DEFENDER');
    const isBenz = busId === 'BENZ_E' || busId.includes('BENZ');
    const isCorolla = busId === 'COROLLA_2007' || busId.includes('COROLLA') || busId.includes('CAMRY');
    const isCRV = busId === 'TOKUNBO_CRV' || busId.includes('CRV');
    const isFortuner = busId === 'TOYOTA_FORTUNER' || busId.includes('FORTUNER') || busId.includes('PRADO') || busId.includes('HIGHLANDER');
    const isCarnival = busId === 'KIA_CARNIVAL' || busId.includes('SIENNA') || busId.includes('CARNIVAL') || busId.includes('MINIVAN');
    const isLuxSUV = spec?.category === 'SUV' || isCRV || isFortuner || isCarnival;
    const isLuxury = Boolean(
      spec && (spec.price >= 12_000_000 || spec.outDriveTier === 'OUTDRIVE_X')
    ) || isBenz || isLuxSUV || isCorolla;

    const fallbackPaintHex = isPolice
      ? 0xf8fafc
      : isJeep
      ? 0x3f4f2f
      : isBenz
      ? 0x111827
      : isCorolla
      ? 0xcbd5e1
      : isCRV
      ? 0x1e3a5f
      : isFortuner
      ? 0xe2e8f0
      : isCarnival
      ? 0x334155
      : 0xdc2626;
    const paintHex = spec ? this.parseCatalogHex(spec.defaultColorHex, fallbackPaintHex) : fallbackPaintHex;
    const stripeHex = spec
      ? this.parseCatalogHex(spec.defaultStripeHex, 0x111827)
      : isPolice
      ? 0x1d4ed8
      : isJeep
      ? 0x1c1917
      : isBenz
      ? 0xd4af37
      : isCorolla
      ? 0x334155
      : isLuxSUV
      ? 0xcbd5e1
      : 0x111827;

    const paintMat = isLuxury
      ? new THREE.MeshPhysicalMaterial({
          color: paintHex,
          roughness: 0.14,
          metalness: 0.72,
          clearcoat: 0.92,
          clearcoatRoughness: 0.06,
        })
      : new THREE.MeshStandardMaterial({
          color: paintHex,
          roughness: isJeep ? 0.52 : 0.16,
          metalness: isJeep ? 0.18 : 0.58,
        });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: stripeHex,
      roughness: isLuxury ? 0.16 : 0.3,
      metalness: isLuxury ? 0.88 : 0.25,
    });
    this.playerBodyMat = paintMat as unknown as THREE.MeshStandardMaterial;
    this.playerStripeMat = stripeMat;

    const glassMat = new THREE.MeshStandardMaterial({
      color: isLuxury ? 0x38bdf8 : 0x93c5fd,
      roughness: 0.04,
      metalness: 0.16,
      transparent: true,
      opacity: isLuxury ? 0.42 : 0.44,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sunroofGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x060b14,
      roughness: 0.04,
      metalness: 0.35,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.08, metalness: 0.96 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.58 });
    const discMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
    const caliperMat = new THREE.MeshStandardMaterial({
      color: isBenz ? 0xf59e0b : 0xdc2626,
      roughness: 0.32,
      metalness: 0.45,
    });

    const carW = isJeep || isLuxSUV ? 2.1 : isBenz ? 2.02 : 1.94;
    const carL = isBenz ? 4.86 : isLuxSUV ? 4.78 : isJeep ? 4.5 : 4.42;
    const tireR = isJeep ? 0.42 : isLuxSUV ? 0.39 : isBenz ? 0.35 : 0.33;
    const seatCap = spec?.capacity ?? (isJeep ? 6 : isCarnival || isFortuner ? 7 : isCRV ? 5 : 4);
    const wheelZ = carL * 0.31;

    const bodyH = isJeep ? 0.68 : isLuxSUV ? 0.66 : isBenz ? 0.54 : 0.52;
    const lower = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH, carL), paintMat);
    lower.position.set(0, tireR + bodyH / 2 + 0.08, 0);
    car.add(lower);

    // Sculpted Hood Power Dome & Side Rocker Skirts for Luxury Cars
    if (isLuxury) {
      const hoodCrease = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.58, 0.055, carL * 0.28), paintMat);
      hoodCrease.position.set(0, tireR + bodyH + 0.09, carL * 0.3);
      car.add(hoodCrease);

      [-carW / 2 - 0.02, carW / 2 + 0.02].forEach((sx) => {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, carL * 0.58), darkMat);
        skirt.position.set(sx, tireR + 0.08, 0);
        const chromeSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.025, carL * 0.54), chromeMat);
        chromeSkirt.position.set(sx, tireR + 0.1, 0);
        car.add(skirt, chromeSkirt);
      });
    }

    // Front & Rear Sculpted Bumpers, Chrome Diamond/Slat Grille & Aero Splitters
    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.06, 0.16, 0.18), isBenz ? paintMat : darkMat);
    fBumper.position.set(0, tireR + 0.14, carL / 2 + 0.04);
    const rBumper = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.06, 0.17, 0.18), isLuxury ? darkMat : darkMat);
    rBumper.position.set(0, tireR + 0.14, -carL / 2 - 0.04);

    const frontGrille = new THREE.Mesh(
      new THREE.BoxGeometry(carW * (isLuxury ? 0.58 : 0.52), isLuxury ? 0.26 : 0.18, 0.07),
      darkMat
    );
    frontGrille.position.set(0, tireR + bodyH * 0.52, carL / 2 + 0.03);
    const grilleTrim = new THREE.Mesh(
      new THREE.BoxGeometry(carW * (isLuxury ? 0.61 : 0.54), 0.04, 0.08),
      chromeMat
    );
    grilleTrim.position.set(0, tireR + bodyH * (isLuxury ? 0.69 : 0.62), carL / 2 + 0.032);
    car.add(fBumper, rBumper, frontGrille, grilleTrim);

    if (isLuxury) {
      // Lower chrome grille frame + twin horizontal chrome louvres + emblem crest
      const lowerGrilleChrome = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.61, 0.032, 0.08), chromeMat);
      lowerGrilleChrome.position.set(0, tireR + bodyH * 0.34, carL / 2 + 0.032);
      const midWing = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.56, 0.032, 0.085), chromeMat);
      midWing.position.set(0, tireR + bodyH * 0.52, carL / 2 + 0.035);
      const crestRing = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), chromeMat);
      crestRing.rotation.x = Math.PI / 2;
      crestRing.position.set(0, tireR + bodyH * 0.52, carL / 2 + 0.065);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.96, 0.045, 0.14), chromeMat);
      splitter.position.set(0, tireR + 0.055, carL / 2 + 0.06);
      car.add(lowerGrilleChrome, midWing, crestRing, splitter);
    }

    // Quad or Dual Chrome Exhaust Tips on Rear Diffuser
    const exhaustOffsets = isLuxury ? [-0.62, -0.48, 0.48, 0.62] : [-0.52, 0.52];
    exhaustOffsets.forEach((ex) => {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12), chromeMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(ex, tireR + 0.1, -carL / 2 - 0.07);
      car.add(exhaust);
    });

    // Flared Wheel Arch Fenders over all 4 tires
    const carArchGeo = new THREE.CylinderGeometry(tireR + 0.085, tireR + 0.085, 0.14, 18, 1, false, 0, Math.PI);
    carArchGeo.rotateZ(Math.PI / 2);
    const archMat = isBenz ? paintMat : darkMat;
    [
      [carW / 2 + 0.01, wheelZ],
      [-carW / 2 - 0.01, wheelZ],
      [carW / 2 + 0.01, -wheelZ],
      [-carW / 2 - 0.01, -wheelZ],
    ].forEach(([ax, az]) => {
      const arch = new THREE.Mesh(carArchGeo, archMat);
      arch.position.set(ax, tireR + 0.04, az);
      car.add(arch);
    });

    if (isPolice) {
      [-carW / 2 - 0.01, carW / 2 + 0.01].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, carL * 0.92), stripeMat);
        stripe.position.set(sx, tireR + 0.34, 0);
        car.add(stripe);
      });
    } else {
      // Chrome / accent beltline molding + flush luxury door handles
      [-carW / 2 - 0.01, carW / 2 + 0.01].forEach((sx) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.025, isLuxury ? 0.035 : 0.06, carL * 0.84), isLuxury ? chromeMat : stripeMat);
        trim.position.set(sx, tireR + bodyH * 0.78, 0);
        car.add(trim);
        if (isLuxury) {
          [0.32, -0.46].forEach((hz) => {
            const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.032, 0.17), chromeMat);
            handle.position.set(sx + (sx > 0 ? 0.012 : -0.012), tireR + bodyH * 0.66, hz);
            car.add(handle);
          });
        }
      });
    }

    const cabinH = isJeep ? 0.86 : isLuxSUV ? 0.82 : isBenz ? 0.74 : 0.82;
    const cabinW = carW * 0.86;
    const cabinL = isLuxSUV ? carL * 0.64 : carL * 0.56;
    const cabinBaseY = tireR + bodyH;
    const cabinRoofY = cabinBaseY + cabinH;
    const roofColorMat = isJeep
      ? new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85 })
      : paintMat;
    // Open-window car cabin: roof panel + panoramic glass sunroof + A/B/C pillars
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(cabinW, 0.08, cabinL), roofColorMat);
    cabinRoof.position.set(0, cabinRoofY - 0.04, isLuxSUV ? -0.28 : -0.18);
    car.add(cabinRoof);

    if (isLuxury) {
      const sunroof = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.74, 0.025, cabinL * 0.68), sunroofGlassMat);
      sunroof.position.set(0, cabinRoofY + 0.004, isLuxSUV ? -0.26 : -0.16);
      car.add(sunroof);
      if (isLuxSUV) {
        [-cabinW * 0.44, cabinW * 0.44].forEach((rx) => {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, cabinL * 0.86, 10), chromeMat);
          rail.rotation.x = Math.PI / 2;
          rail.position.set(rx, cabinRoofY + 0.032, -0.28);
          car.add(rail);
        });
      }
    }

    const pillarPositions: Array<[number, number, number]> = [
      [-cabinW * 0.46, 0.72, isJeep ? -0.08 : -0.34],
      [cabinW * 0.46, 0.72, isJeep ? -0.08 : -0.34],
      [-cabinW * 0.46, -0.15, 0],
      [cabinW * 0.46, -0.15, 0],
      [-cabinW * 0.46, isLuxSUV ? -1.42 : -1.06, isJeep ? 0.05 : isLuxSUV ? 0.16 : 0.3],
      [cabinW * 0.46, isLuxSUV ? -1.42 : -1.06, isJeep ? 0.05 : isLuxSUV ? 0.16 : 0.3],
    ];
    pillarPositions.forEach(([px, pz, tiltX]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, cabinH, 0.09), roofColorMat);
      p.position.set(px, cabinBaseY + cabinH * 0.5, pz);
      p.rotation.x = tiltX;
      car.add(p);
    });

    const ws = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, cabinH * 0.88, 0.04), glassMat);
    ws.position.set(0, cabinBaseY + cabinH * 0.46, carL * 0.22);
    ws.rotation.x = isJeep ? -0.1 : -0.38;
    const rearGlassFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.82, cabinH * 0.88, 0.03), darkMat);
    rearGlassFrame.position.set(0, cabinBaseY + cabinH * 0.46, isLuxSUV ? -1.55 : -1.23);
    rearGlassFrame.rotation.x = isJeep ? 0.06 : isLuxSUV ? 0.22 : 0.36;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.76, cabinH * 0.82, 0.05), glassMat);
    rearGlass.position.set(0, cabinBaseY + cabinH * 0.46, isLuxSUV ? -1.57 : -1.25);
    rearGlass.rotation.x = isJeep ? 0.06 : isLuxSUV ? 0.22 : 0.36;
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.01, cabinH * 0.74, cabinL * 0.76), glassMat);
    sideGlass.position.set(0, cabinBaseY + cabinH * 0.48, isLuxSUV ? -0.28 : -0.18);
    car.add(ws, rearGlassFrame, rearGlass, sideGlass);

    // Wing Mirrors (with amber LED turn signal strip on luxury cars)
    [-carW / 2 - 0.06, carW / 2 + 0.06].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.12), paintMat);
      mirror.position.set(mx, tireR + bodyH + 0.16, 0.75);
      car.add(mirror);
      if (isLuxury) {
        const mLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.03), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
        mLed.position.set(mx, tireR + bodyH + 0.16, 0.81);
        car.add(mLed);
      }
    });

    if (isPolice) {
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.22), chromeMat);
      barBase.position.set(0, tireR + bodyH + cabinH + 0.05, -0.15);
      const blueLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
      blueLed.position.set(-0.24, tireR + bodyH + cabinH + 0.11, -0.15);
      const redLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      redLed.position.set(0.24, tireR + bodyH + cabinH + 0.11, -0.15);
      car.add(barBase, blueLed, redLed);
    } else if (busId === 'HONDA_CIVIC') {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.88, 0.05, 0.22), stripeMat);
      wing.position.set(0, tireR + bodyH + 0.32, -carL / 2 + 0.18);
      car.add(wing);
    } else if (isBenz) {
      // Subtle AMG carbon boot lip spoiler + side chrome step trim
      const lip = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.045, 0.14), darkMat);
      lip.position.set(0, tireR + bodyH + 0.11, -carL / 2 + 0.1);
      car.add(lip);
    } else if (isLuxSUV) {
      // Integrated tailgate spoiler + side step boards
      const roofSpoiler = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.94, 0.07, 0.22), paintMat);
      roofSpoiler.position.set(0, cabinRoofY - 0.04, -1.78);
      car.add(roofSpoiler);
      [-carW / 2 - 0.05, carW / 2 + 0.05].forEach((rx) => {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, carL * 0.52), chromeMat);
        board.position.set(rx, tireR + 0.08, 0);
        car.add(board);
      });
    } else if (isJeep) {
      // Spare Wheel mounted on rear tailgate
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(tireR * 0.85, tireR * 0.85, 0.22, 16), tireMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, tireR + 0.65, -carL / 2 - 0.12);
      car.add(spare);
    }

    // 4 Steerable/Spinning Multi-Spoke Alloy Wheels + Ventilated Brake Discs + Calipers
    const makeCarWheel = (wx: number, wz: number) => {
      const knuckle = new THREE.Group();
      knuckle.rotation.order = 'YXZ';
      knuckle.position.set(wx, tireR, wz);
      const discGeo = new THREE.CylinderGeometry(tireR * 0.52, tireR * 0.52, 0.04, 18);
      discGeo.rotateZ(Math.PI / 2);
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(wx > 0 ? -0.05 : 0.05, 0, 0);
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.09), caliperMat);
      caliper.position.set(wx > 0 ? -0.055 : 0.055, 0.07, 0.09);
      knuckle.add(disc, caliper);
      const spin = new THREE.Group();
      spin.rotation.order = 'XYZ';
      const tGeo = new THREE.CylinderGeometry(tireR, tireR, 0.25, 24);
      tGeo.rotateZ(Math.PI / 2);
      const rGeo = new THREE.CylinderGeometry(tireR * 0.65, tireR * 0.65, 0.26, 20);
      rGeo.rotateZ(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(tireR * 0.22, tireR * 0.22, 0.28, 12);
      hubGeo.rotateZ(Math.PI / 2);
      spin.add(new THREE.Mesh(tGeo, tireMat), new THREE.Mesh(rGeo, chromeMat), new THREE.Mesh(hubGeo, isBenz ? stripeMat : darkMat));
      const spokeCount = isLuxury ? 7 : 5;
      for (let s = 0; s < spokeCount; s++) {
        const ang = (s * Math.PI * 2) / spokeCount;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.024, tireR * 0.46), darkMat);
        spk.position.set(0, Math.cos(ang) * tireR * 0.35, Math.sin(ang) * tireR * 0.35);
        spk.rotation.x = -ang;
        spin.add(spk);
      }
      knuckle.add(spin);
      knuckle.userData.spinHub = spin;
      car.add(knuckle);
      return knuckle;
    };

    const lfWheel = makeCarWheel(carW / 2 + 0.02, wheelZ);
    const rfWheel = makeCarWheel(-carW / 2 - 0.02, wheelZ);
    const rearWheels = [makeCarWheel(carW / 2 + 0.02, -wheelZ), makeCarWheel(-carW / 2 - 0.02, -wheelZ)];

    // Nigerian LHD Steering wheel (+X) & Glowing Instrument Cluster (+ Wide Infotainment Screen on Luxury Cars)
    const carDashBoard = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, 0.24, 0.34), darkMat);
    carDashBoard.position.set(0, tireR + bodyH + 0.12, 1.07);
    const carBinnacle = new THREE.Mesh(new THREE.BoxGeometry(isLuxury ? 1.05 : 0.62, 0.19, 0.22), darkMat);
    carBinnacle.position.set(isLuxury ? 0.22 : 0.42, tireR + bodyH + 0.21, 1.0);
    const carDashFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.15),
      new THREE.MeshBasicMaterial({ map: createDashboardClusterTexture() })
    );
    carDashFace.position.set(0.42, tireR + bodyH + 0.21, 0.886);
    carDashFace.rotation.y = Math.PI;
    car.add(carDashBoard, carBinnacle, carDashFace);

    if (isLuxury) {
      const mmiScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.15),
        new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
      );
      mmiScreen.position.set(-0.08, tireR + bodyH + 0.21, 0.885);
      mmiScreen.rotation.y = Math.PI;
      car.add(mmiScreen);
    }

    const steeringWheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 12, 24), darkMat);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.02), chromeMat);
    const hubBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), isBenz ? stripeMat : darkMat);
    hubBoss.rotation.x = Math.PI / 2;
    steeringWheel.add(rim, spoke, hubBoss);
    steeringWheel.position.set(0.42, tireR + bodyH + 0.18, 0.72);
    steeringWheel.rotation.x = -0.35;
    car.add(steeringWheel);

    const makeNeedle = (nx: number, ny: number) => {
      const g = new THREE.Group();
      g.position.set(nx, ny, 0.878);
      const n = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.052, 0.008), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      n.position.y = 0.024;
      g.add(n);
      car.add(g);
      return g as any;
    };
    const speedNeedle = makeNeedle(0.34, tireR + bodyH + 0.205);
    const tachNeedle = makeNeedle(0.48, tireR + bodyH + 0.205);
    const fuelNeedle = makeNeedle(0.59, tireR + bodyH + 0.205);
    const accelNeedle = makeNeedle(0.24, tireR + bodyH + 0.205);
    const dashLeftBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashLeftBlinker.position.set(0.54, tireR + bodyH + 0.25, 0.875);
    dashLeftBlinker.rotation.y = Math.PI;
    const dashRightBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashRightBlinker.position.set(0.28, tireR + bodyH + 0.25, 0.875);
    dashRightBlinker.rotation.y = Math.PI;
    car.add(dashLeftBlinker, dashRightBlinker);

    // Interior front & rear seat cushions (Nappa cream leather on Benz/Luxury, charcoal on sports/patrol)
    const frontSeatMat = new THREE.MeshStandardMaterial({
      color: isBenz ? 0xd6c7b2 : isLuxSUV ? 0x5c3a21 : 0x1e293b,
      roughness: isLuxury ? 0.42 : 0.72,
    });
    [-0.42, 0.42].forEach((sx) => {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.42), frontSeatMat);
      cushion.position.set(sx, tireR + bodyH + 0.06, 0.32);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.1), frontSeatMat);
      back.position.set(sx, tireR + bodyH + 0.28, 0.14);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), frontSeatMat);
      head.position.set(sx, tireR + bodyH + 0.56, 0.13);
      car.add(cushion, back, head);
    });
    const rearBenchSeat = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.76, 0.1, 0.44), frontSeatMat);
    rearBenchSeat.position.set(0, tireR + bodyH + 0.06, -0.35);
    car.add(rearBenchSeat);

    // Curbside (-X) Passenger Door, Boot & Passengers
    const slidingDoor = new THREE.Group();
    slidingDoor.position.set(-carW / 2 - 0.02, 0, 0);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, bodyH * 0.9, 1.15), paintMat);
    doorMesh.position.set(0, tireR + bodyH / 2 + 0.08, 0.1);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
    doorHandle.position.set(-0.03, tireR + bodyH * 0.85, -0.2);
    slidingDoor.add(doorMesh, doorHandle);
    car.add(slidingDoor);

    const bootDoor = new THREE.Group();
    bootDoor.position.set(0, tireR + bodyH + 0.1, -carL / 2);
    const bootLid = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.44, 0.07), paintMat);
    bootLid.position.set(0, -0.22, 0);
    bootDoor.add(bootLid);
    car.add(bootDoor);

    const bootLuggage = new THREE.Group();
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.4), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
    bag.position.set(0, tireR + 0.35, -carL / 2 + 0.45);
    bootLuggage.add(bag);
    bootLuggage.visible = false;
    car.add(bootLuggage);

    // Seated Driver in Car/SUV (+X, Nigerian LHD) positioned cleanly on cushion below roof
    const activeOutfitCar = PLAYER_OUTFITS.find((o) => o.id === this.equippedOutfitId) || PLAYER_OUTFITS[0];
    const carDriverMountPos = new THREE.Vector3(0.42, tireR + bodyH - 0.16, 0.32);
    const carDriverGroup = buildStylizedHuman({
      outfit: activeOutfitCar,
      gender: this.playerGender,
      seated: true,
      scale: 0.72,
      lightweight: true,
    });
    carDriverGroup.position.copy(carDriverMountPos);
    car.add(carDriverGroup);

    // Seated passengers up to seatCap (front passenger sits at curbside -0.42)
    this.cabinPassengerMeshes = [];
    const carSeatCoords: Array<[number, number]> = isJeep || isFortuner || isCarnival
      ? [
          [-0.42, 0.45],
          [-0.45, -0.28],
          [0.0, -0.28],
          [0.45, -0.28],
          [-0.4, -1.05],
          [0.4, -1.05],
          [0.0, -1.05],
        ]
      : isCRV
      ? [
          [-0.42, 0.42],
          [-0.45, -0.35],
          [0.0, -0.35],
          [0.45, -0.35],
          [0.0, -0.95],
        ]
      : [
          [-0.42, 0.42],
          [-0.45, -0.35],
          [0.0, -0.35],
          [0.45, -0.35],
        ];
    for (let i = 0; i < Math.min(seatCap, carSeatCoords.length); i++) {
      const [px, pz] = carSeatCoords[i];
      const pax = buildStylizedHuman({
        topColor: i % 2 === 0 ? 0xf59e0b : 0x2563eb,
        accentColor: i % 2 === 0 ? 0x16a34a : 0xfacc15,
        pantsColor: 0x1e293b,
        hairStyle: i % 2 === 1 ? 'GELE' : 'SHORT_FADE',
        isWoman: i % 2 === 1,
        seated: true,
        scale: 0.72,
        lightweight: true,
      });
      pax.position.set(px, tireR + bodyH - 0.16, pz);
      pax.visible = false;
      car.add(pax);
      this.cabinPassengerMeshes.push(pax);
    }

    // Stamped Nigerian License Plates + Multi-Element LED Projectors, DRL Blades, OLED Rear Lightbar
    const carPlateTex = createLicensePlateTexture(
      isPolice ? 'NPF-204HQ' : isJeep ? 'NA-718HQ' : isBenz ? 'EKO-001VIP' : isLuxSUV ? 'LAG-405CRV' : 'LND-904LX',
      isPolice ? 'POLICE' : isJeep ? 'ARMY' : 'PRIVATE'
    );
    const carPlateMat = new THREE.MeshStandardMaterial({ map: carPlateTex, roughness: 0.32, metalness: 0.25 });
    const carFrontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), carPlateMat);
    carFrontPlate.position.set(0, tireR + 0.18, carL / 2 + 0.13);
    const carRearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), carPlateMat);
    carRearPlate.position.set(0, tireR + bodyH * 0.42, -carL / 2 - 0.03);
    carRearPlate.rotation.y = Math.PI;
    car.add(carFrontPlate, carRearPlate);

    [-0.68, 0.68].forEach((lx) => {
      const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.045), darkMat);
      hlHousing.position.set(lx, tireR + bodyH * 0.68, carL / 2 + 0.015);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.055), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      hl.position.set(lx, tireR + bodyH * 0.69, carL / 2 + 0.028);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.026, 0.058), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      drl.position.set(lx, tireR + bodyH * 0.6, carL / 2 + 0.03);
      car.add(hlHousing, hl, drl);
    });
    if (isLuxury) {
      const rearLightBar = new THREE.Mesh(
        new THREE.BoxGeometry(carW * 0.86, 0.04, 0.045),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      rearLightBar.position.set(0, tireR + bodyH * 0.72, -carL / 2 - 0.02);
      car.add(rearLightBar);
    }
    const lBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    lBlinker.position.set(0.88, tireR + bodyH * 0.68, carL / 2 + 0.01);
    const rBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    rBlinker.position.set(-0.88, tireR + bodyH * 0.68, carL / 2 + 0.01);
    const lBrake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    lBrake.position.set(0.72, tireR + bodyH * 0.68, -carL / 2 - 0.025);
    const rBrake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    rBrake.position.set(-0.72, tireR + bodyH * 0.68, -carL / 2 - 0.025);
    const lReverse = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    lReverse.position.set(0.72, tireR + bodyH * 0.45, -carL / 2 - 0.025);
    const rReverse = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    rReverse.position.set(-0.72, tireR + bodyH * 0.45, -carL / 2 - 0.025);
    car.add(lBlinker, rBlinker, lBrake, rBrake, lReverse, rReverse);

    const wipers = new THREE.Group();
    const wArm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.38, 0.02), darkMat);
    wArm.position.set(0.18, tireR + bodyH + 0.12, carL * 0.27);
    wipers.add(wArm);
    car.add(wipers);

    this.doorStepLight = null;
    this.bootInteriorLight = null;
    const cabinDomeLight = null;

    const rosary = new THREE.Group();
    rosary.position.set(0, tireR + bodyH + cabinH - 0.1, 0.6);
    car.add(rosary);

    const bullBar = new THREE.Group();
    const bBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, carW * 0.88, 10), chromeMat);
    bBar.rotation.z = Math.PI / 2;
    bBar.position.set(0, tireR + 0.35, carL / 2 + 0.14);
    bullBar.add(bBar);
    bullBar.visible = false;
    car.add(bullBar);

    const speakers = new THREE.Group();
    [-0.46, 0.46].forEach((spx) => {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.24, 12), chromeMat);
      spk.rotation.x = Math.PI / 2;
      spk.position.set(spx, tireR + bodyH + cabinH + 0.11, -0.1);
      speakers.add(spk);
    });
    speakers.visible = false;
    car.add(speakers);

    const underglow = null;

    const underglowMeshGroup = new THREE.Group();
    const carNeonMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-carW * 0.46, carW * 0.46].forEach((ux) => {
      const sideTube = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, carL * 0.78), carNeonMat);
      sideTube.position.set(ux, tireR * 0.55, 0);
      underglowMeshGroup.add(sideTube);
    });
    underglowMeshGroup.visible = false;
    car.add(underglowMeshGroup);

    const conductor = new THREE.Group();
    conductor.visible = false;
    car.add(conductor);

    return {
      busRoot,
      busBody,
      steeringWheel,
      speedNeedle,
      tachNeedle,
      fuelNeedle,
      accelNeedle,
      dashLeftBlinker,
      dashRightBlinker,
      slidingDoor,
      bootDoor,
      bootLuggage,
      conductor,
      lfWheel,
      rfWheel,
      rearWheels,
      lBlinker,
      rBlinker,
      lBrake,
      rBrake,
      lReverse,
      rReverse,
      cabinDomeLight,
      wipers,
      rosary,
      bullBar,
      speakers,
      underglow,
      underglowMeshGroup,
      driverMesh: carDriverGroup,
      driverMount: { parent: car, pos: carDriverMountPos, scale: 0.72 },
    } as any;
  }

  private buildGenericDashAndLights(
    parent: THREE.Group,
    carW: number,
    carL: number,
    tireR: number,
    bodyH: number,
    cabinH: number,
    seatCap: number,
    accentHex: number,
    plateText: string,
    driverHeightOffset: number = 0
  ) {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.55 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.1, metalness: 0.94 });

    const dashY = tireR + bodyH + 0.14 + driverHeightOffset;
    const dashBoard = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.76, 0.22, 0.32), darkMat);
    dashBoard.position.set(0, dashY, Math.min(2.2, carL * 0.23));
    const dashFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.15),
      new THREE.MeshBasicMaterial({ map: createDashboardClusterTexture() })
    );
    dashFace.position.set(0.42, dashY + 0.08, dashBoard.position.z - 0.17);
    dashFace.rotation.y = Math.PI;
    parent.add(dashBoard, dashFace);

    const steeringWheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 12, 24), darkMat);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.02), chromeMat);
    steeringWheel.add(rim, spoke);
    steeringWheel.position.set(0.42, dashY + 0.05, dashBoard.position.z - 0.34);
    steeringWheel.rotation.x = -0.35;
    parent.add(steeringWheel);

    const makeNeedle = (nx: number, ny: number) => {
      const g = new THREE.Group();
      g.position.set(nx, ny, dashBoard.position.z - 0.18);
      const n = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.008), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      n.position.y = 0.022;
      g.add(n);
      parent.add(g);
      return g as any;
    };
    const speedNeedle = makeNeedle(0.34, dashY + 0.08);
    const tachNeedle = makeNeedle(0.48, dashY + 0.08);
    const fuelNeedle = makeNeedle(0.58, dashY + 0.08);
    const accelNeedle = makeNeedle(0.24, dashY + 0.08);

    const dashLeftBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashLeftBlinker.position.set(0.54, dashY + 0.12, dashBoard.position.z - 0.18);
    dashLeftBlinker.rotation.y = Math.PI;
    const dashRightBlinker = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), new THREE.MeshBasicMaterial({ color: 0x14532d }));
    dashRightBlinker.position.set(0.28, dashY + 0.12, dashBoard.position.z - 0.18);
    dashRightBlinker.rotation.y = Math.PI;
    parent.add(dashLeftBlinker, dashRightBlinker);

    const activeOutfit = PLAYER_OUTFITS.find((o) => o.id === this.equippedOutfitId) || PLAYER_OUTFITS[0];
    const driverMountPos = new THREE.Vector3(0.42, tireR + bodyH - 0.16 + driverHeightOffset, Math.min(1.6, carL * 0.08));
    const driverGroup = buildStylizedHuman({
      outfit: activeOutfit,
      gender: this.playerGender,
      seated: true,
      scale: 0.72,
      lightweight: true,
    });
    driverGroup.position.copy(driverMountPos);
    parent.add(driverGroup);

    this.cabinPassengerMeshes = [];
    for (let i = 0; i < Math.min(seatCap, 5); i++) {
      const pax = buildStylizedHuman({
        topColor: i % 2 === 0 ? accentHex : 0x2563eb,
        accentColor: 0xfacc15,
        pantsColor: 0x1e293b,
        hairStyle: i % 2 === 1 ? 'GELE' : 'SHORT_FADE',
        isWoman: i % 2 === 1,
        seated: true,
        scale: 0.72,
        lightweight: true,
      });
      const px = i === 0 ? -0.42 : (i - 2) * 0.36;
      const pz = i === 0 ? driverMountPos.z : driverMountPos.z - 0.68;
      pax.position.set(px, driverMountPos.y, pz);
      pax.visible = false;
      parent.add(pax);
      this.cabinPassengerMeshes.push(pax);
    }

    const plateTex = createLicensePlateTexture(plateText, 'PRIVATE');
    const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.3 });
    const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), plateMat);
    fPlate.position.set(0, tireR + 0.2, carL / 2 + 0.08);
    const rPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), plateMat);
    rPlate.position.set(0, tireR + bodyH * 0.45, -carL / 2 - 0.05);
    rPlate.rotation.y = Math.PI;
    parent.add(fPlate, rPlate);

    const lBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    lBlinker.position.set(carW * 0.44, tireR + bodyH * 0.65, carL / 2 + 0.02);
    const rBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: 0x291804 }));
    rBlinker.position.set(-carW * 0.44, tireR + bodyH * 0.65, carL / 2 + 0.02);
    const lBrake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    lBrake.position.set(carW * 0.36, tireR + bodyH * 0.65, -carL / 2 - 0.03);
    const rBrake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0x500707 }));
    rBrake.position.set(-carW * 0.36, tireR + bodyH * 0.65, -carL / 2 - 0.03);
    const lReverse = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    lReverse.position.set(carW * 0.36, tireR + bodyH * 0.42, -carL / 2 - 0.03);
    const rReverse = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x27272a }));
    rReverse.position.set(-carW * 0.36, tireR + bodyH * 0.42, -carL / 2 - 0.03);
    parent.add(lBlinker, rBlinker, lBrake, rBrake, lReverse, rReverse);

    const slidingDoor = new THREE.Group();
    const bootDoor = new THREE.Group();
    const bootLuggage = new THREE.Group();
    bootLuggage.visible = false;
    const wipers = new THREE.Group();
    const rosary = new THREE.Group();
    const bullBar = new THREE.Group();
    bullBar.visible = false;
    const speakers = new THREE.Group();
    speakers.visible = false;
    const underglowMeshGroup = new THREE.Group();
    underglowMeshGroup.visible = false;
    const conductor = new THREE.Group();
    conductor.visible = false;
    parent.add(slidingDoor, bootDoor, bootLuggage, wipers, rosary, bullBar, speakers, underglowMeshGroup, conductor);

    this.doorStepLight = null;
    this.bootInteriorLight = null;

    return {
      steeringWheel,
      speedNeedle,
      tachNeedle,
      fuelNeedle,
      accelNeedle,
      dashLeftBlinker,
      dashRightBlinker,
      slidingDoor,
      bootDoor,
      bootLuggage,
      conductor,
      lBlinker,
      rBlinker,
      lBrake,
      rBrake,
      lReverse,
      rReverse,
      cabinDomeLight: null,
      wipers,
      rosary,
      bullBar,
      speakers,
      underglow: null,
      underglowMeshGroup,
      driverMesh: driverGroup,
      driverMount: { parent, pos: driverMountPos, scale: 0.72 },
    };
  }

  private createPlayerSupercarRig(busId: string) {
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const car = new THREE.Group();
    busBody.add(car);

    const isUbus = busId === 'UBUS_RAMBO';
    const colorMap: Record<string, number> = {
      UBUS_RAMBO: 0xfacc15,
      FERARI_EKO: 0xdc2626,
      BUGATI_LAGOS: 0x1d4ed8,
      MCLAGOS_720: 0xf97316,
      PORCHE_911_VI: 0xe2e8f0,
      ASTON_ISLAND: 0x065f46,
      KOENIG_3MB: 0x0f172a,
      PAGANI_LEKKI: 0x94a3b8,
      MASERATI_IKOYI: 0x1e3a8a,
      GTR_OSHODI: 0x7c3aed,
    };
    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const paintHex = colorMap[busId] ?? (spec ? this.parseCatalogHex(spec.defaultColorHex, 0xfacc15) : 0xfacc15);
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: paintHex,
      roughness: 0.12,
      metalness: 0.76,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.25,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.08, metalness: 0.96 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: isUbus ? 0x18181b : 0xe2e8f0, roughness: 0.14, metalness: 0.9 });
    const caliperMat = new THREE.MeshBasicMaterial({ color: isUbus ? 0xfacc15 : 0xef4444 });
    this.playerBodyMat = paintMat as unknown as THREE.MeshStandardMaterial;
    this.playerStripeMat = carbonMat;

    const carW = isUbus ? 2.16 : 2.08;
    const carL = isUbus ? 4.92 : 4.58;
    const tireR = isUbus ? 0.4 : 0.34;
    const bodyH = isUbus ? 0.62 : 0.44;
    const cabinH = isUbus ? 0.66 : 0.46;
    const wheelZ = carL * 0.32;

    const lower = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH, carL), paintMat);
    lower.position.set(0, tireR + bodyH / 2 + 0.04, 0);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.08, 0.08, 0.24), carbonMat);
    splitter.position.set(0, tireR + 0.06, carL / 2 + 0.05);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.04, 0.14, 0.22), carbonMat);
    diffuser.position.set(0, tireR + 0.1, -carL / 2 - 0.04);
    car.add(lower, splitter, diffuser);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.82, cabinH, carL * 0.5), paintMat);
    cabin.position.set(0, tireR + bodyH + cabinH / 2, isUbus ? -0.15 : -0.1);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, cabinH * 0.85, 0.08), glassMat);
    windshield.position.set(0, tireR + bodyH + cabinH * 0.45, cabin.position.z + carL * 0.26);
    windshield.rotation.x = -0.58;
    const rearGlassFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, cabinH * 0.84, 0.04), carbonMat);
    rearGlassFrame.position.set(0, tireR + bodyH + cabinH * 0.48, cabin.position.z - carL * 0.25);
    rearGlassFrame.rotation.x = 0.64;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.72, cabinH * 0.76, 0.06), glassMat);
    rearGlass.position.set(0, tireR + bodyH + cabinH * 0.48, cabin.position.z - carL * 0.265);
    rearGlass.rotation.x = 0.64;
    const wingPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.12), carbonMat);
    wingPillarL.position.set(carW * 0.32, tireR + bodyH + 0.12, -carL / 2 + 0.16);
    const wingPillarR = wingPillarL.clone();
    wingPillarR.position.x = -carW * 0.32;
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.94, 0.05, 0.28), carbonMat);
    rearWing.position.set(0, tireR + bodyH + 0.24, -carL / 2 + 0.12);
    car.add(cabin, windshield, rearGlassFrame, rearGlass, wingPillarL, wingPillarR, rearWing);

    // Quad sports exhaust + Y-shape hyper LED headlights
    [-0.72, 0.72].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      hl.position.set(lx, tireR + bodyH * 0.72, carL / 2 + 0.02);
      const ex1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), chromeMat);
      ex1.rotation.x = Math.PI / 2;
      ex1.position.set(lx * 0.72, tireR + 0.12, -carL / 2 - 0.08);
      car.add(hl, ex1);
    });
    const rearLedBar = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    rearLedBar.position.set(0, tireR + bodyH * 0.78, -carL / 2 - 0.02);
    car.add(rearLedBar);

    const makeWheel = (wx: number, wz: number) => {
      const knuckle = new THREE.Group();
      knuckle.position.set(wx, tireR, wz);
      const spin = new THREE.Group();
      const tGeo = new THREE.CylinderGeometry(tireR, tireR, 0.28, 22);
      tGeo.rotateZ(Math.PI / 2);
      const rGeo = new THREE.CylinderGeometry(tireR * 0.68, tireR * 0.68, 0.29, 18);
      rGeo.rotateZ(Math.PI / 2);
      const cal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.09), caliperMat);
      cal.position.set(wx > 0 ? -0.05 : 0.05, 0.07, 0.09);
      spin.add(new THREE.Mesh(tGeo, tireMat), new THREE.Mesh(rGeo, rimMat));
      knuckle.add(spin, cal);
      knuckle.userData.spinHub = spin;
      car.add(knuckle);
      return knuckle;
    };
    const lfWheel = makeWheel(carW / 2 + 0.02, wheelZ);
    const rfWheel = makeWheel(-carW / 2 - 0.02, wheelZ);
    const rearWheels = [makeWheel(carW / 2 + 0.02, -wheelZ), makeWheel(-carW / 2 - 0.02, -wheelZ)];

    const extras = this.buildGenericDashAndLights(
      car,
      carW,
      carL,
      tireR,
      bodyH,
      cabinH,
      isUbus ? 4 : 1,
      paintHex,
      isUbus ? 'UBUS-001' : 'EKO-VIP9'
    );

    return { busRoot, busBody, lfWheel, rfWheel, rearWheels, ...extras } as any;
  }

  private createPlayerPickupRig(busId: string) {
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const truck = new THREE.Group();
    busBody.add(truck);

    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const fallbackPickupHex =
      busId === 'MILUX_GR_4X4'
        ? 0x991b1b
        : busId === 'EKO_RANGER_XLT'
        ? 0x1d4ed8
        : busId === 'LAGOS_TUNDRA_V8'
        ? 0x1e293b
        : 0xf8fafc;
    const paintHex = spec ? this.parseCatalogHex(spec.defaultColorHex, fallbackPickupHex) : fallbackPickupHex;
    const paintMat = new THREE.MeshStandardMaterial({ color: paintHex, roughness: 0.24, metalness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
    const bedLinerMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.1, metalness: 0.92 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.88 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.06, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
    this.playerBodyMat = paintMat;
    this.playerStripeMat = darkMat;

    const carW = 2.12;
    const carL = 5.25;
    const tireR = 0.43;
    const bodyH = 0.66;
    const cabinH = 0.74;
    const wheelZ = carL * 0.31;

    // Front hood + Crew Cab + Framed Rear Cab Slider Window
    const hood = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH, 1.45), paintMat);
    hood.position.set(0, tireR + bodyH / 2 + 0.1, carL / 2 - 0.72);
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH + cabinH, 1.95), paintMat);
    cabBody.position.set(0, tireR + (bodyH + cabinH) / 2 + 0.1, 0.2);
    const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.02, cabinH * 0.72, 1.55), glassMat);
    cabGlass.position.set(0, tireR + bodyH + cabinH * 0.5, 0.25);
    const cabRearFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.82, cabinH * 0.66, 0.04), darkMat);
    cabRearFrame.position.set(0, tireR + bodyH + cabinH * 0.52, -0.785);
    const cabRearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.74, cabinH * 0.58, 0.05), glassMat);
    cabRearGlass.position.set(0, tireR + bodyH + cabinH * 0.52, -0.795);
    truck.add(cabRearFrame, cabRearGlass);

    // Open Cargo Bed at rear
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(carW - 0.1, 0.14, 1.85), bedLinerMat);
    bedFloor.position.set(0, tireR + 0.36, -carL / 2 + 0.92);
    [-carW / 2 + 0.07, carW / 2 - 0.07].forEach((sx) => {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, bodyH, 1.85), paintMat);
      sidePanel.position.set(sx, tireR + bodyH / 2 + 0.1, -carL / 2 + 0.92);
      truck.add(sidePanel);
    });
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH, 0.12), paintMat);
    tailgate.position.set(0, tireR + bodyH / 2 + 0.1, -carL / 2 + 0.06);
    const bullFront = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.28, 0.14), chromeMat);
    bullFront.position.set(0, tireR + 0.32, carL / 2 + 0.08);
    truck.add(hood, cabBody, cabGlass, bedFloor, tailgate, bullFront);

    // Sport roll-bar & cargo boxes in truck bed
    const rollBar = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.85, 0.55, 0.1), darkMat);
    rollBar.position.set(0, tireR + bodyH + 0.32, -0.82);
    truck.add(rollBar);

    const makeWheel = (wx: number, wz: number) => {
      const knuckle = new THREE.Group();
      knuckle.position.set(wx, tireR, wz);
      const spin = new THREE.Group();
      const tGeo = new THREE.CylinderGeometry(tireR, tireR, 0.3, 18);
      tGeo.rotateZ(Math.PI / 2);
      const rGeo = new THREE.CylinderGeometry(tireR * 0.58, tireR * 0.58, 0.31, 16);
      rGeo.rotateZ(Math.PI / 2);
      spin.add(new THREE.Mesh(tGeo, tireMat), new THREE.Mesh(rGeo, chromeMat));
      knuckle.add(spin);
      knuckle.userData.spinHub = spin;
      truck.add(knuckle);
      return knuckle;
    };
    const lfWheel = makeWheel(carW / 2 + 0.04, wheelZ);
    const rfWheel = makeWheel(-carW / 2 - 0.04, wheelZ);
    const rearWheels = [makeWheel(carW / 2 + 0.04, -wheelZ), makeWheel(-carW / 2 - 0.04, -wheelZ)];

    const extras = this.buildGenericDashAndLights(
      truck,
      carW,
      carL,
      tireR,
      bodyH,
      cabinH,
      4,
      paintHex,
      busId === 'MILUX_GR_4X4' ? 'MILUX-4X4' : 'MILUX-LAG'
    );

    return { busRoot, busBody, lfWheel, rfWheel, rearWheels, ...extras } as any;
  }

  private createPlayerElectricRig(busId: string) {
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const ev = new THREE.Group();
    busBody.add(ev);

    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const isCyber = busId === 'LEKKI_CYBER_EV';
    const isHummer = busId === 'EKO_HUMMER_EV';
    const isSeal = busId === 'ISLAND_SEAL_EV';
    const fallbackEvHex = isCyber ? 0xcbd5e1 : isHummer ? 0xf8fafc : isSeal ? 0x06b6d4 : 0x0ea5e9;
    const paintHex = spec ? this.parseCatalogHex(spec.defaultColorHex, fallbackEvHex) : fallbackEvHex;
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: paintHex,
      roughness: isCyber ? 0.25 : 0.14,
      metalness: isCyber ? 0.85 : 0.62,
      clearcoat: isCyber ? 0.4 : 0.9,
    });
    const evAccentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.55 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.92 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.05, transparent: true, opacity: 0.56, depthWrite: false, side: THREE.DoubleSide });
    this.playerBodyMat = paintMat as unknown as THREE.MeshStandardMaterial;
    this.playerStripeMat = darkMat;

    const carW = isHummer || isCyber ? 2.16 : 1.98;
    const carL = isCyber ? 5.2 : isHummer ? 5.05 : 4.68;
    const tireR = isCyber || isHummer ? 0.42 : 0.35;
    const bodyH = isCyber || isHummer ? 0.64 : 0.52;
    const cabinH = isCyber || isHummer ? 0.68 : 0.52;
    const wheelZ = carL * 0.31;

    const lower = new THREE.Mesh(new THREE.BoxGeometry(carW, bodyH, carL), paintMat);
    lower.position.set(0, tireR + bodyH / 2 + 0.06, 0);
    const cabin = new THREE.Mesh(
      isCyber ? new THREE.ConeGeometry(carW * 0.68, carL * 0.62, 4) : new THREE.BoxGeometry(carW * 0.86, cabinH, carL * 0.54),
      isCyber ? paintMat : glassMat
    );
    if (isCyber) {
      cabin.rotation.x = -Math.PI / 2;
      cabin.rotation.z = Math.PI / 4;
      cabin.scale.set(1.0, 1.0, 0.55);
      cabin.position.set(0, tireR + bodyH + 0.26, 0.1);
    } else {
      cabin.position.set(0, tireR + bodyH + cabinH / 2 + 0.04, -0.1);
    }
    const evFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, cabinH * 0.78, 0.04), glassMat);
    evFrontGlass.position.set(0, tireR + bodyH + cabinH * 0.46, carL * 0.22);
    evFrontGlass.rotation.x = -0.52;
    const evRearFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.8, cabinH * 0.78, 0.03), darkMat);
    evRearFrame.position.set(0, tireR + bodyH + cabinH * 0.46, -carL * 0.29);
    evRearFrame.rotation.x = 0.52;
    const evRearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.74, cabinH * 0.72, 0.05), glassMat);
    evRearGlass.position.set(0, tireR + bodyH + cabinH * 0.46, -carL * 0.305);
    evRearGlass.rotation.x = 0.52;
    const frontLightBar = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.9, 0.06, 0.06), evAccentMat);
    frontLightBar.position.set(0, tireR + bodyH * 0.82, carL / 2 + 0.02);
    const rearLightBar = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.9, 0.06, 0.05), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    rearLightBar.position.set(0, tireR + bodyH * 0.82, -carL / 2 - 0.02);
    ev.add(lower, cabin, evFrontGlass, evRearFrame, evRearGlass, frontLightBar, rearLightBar);

    const makeWheel = (wx: number, wz: number) => {
      const knuckle = new THREE.Group();
      knuckle.position.set(wx, tireR, wz);
      const spin = new THREE.Group();
      const tGeo = new THREE.CylinderGeometry(tireR, tireR, 0.27, 20);
      tGeo.rotateZ(Math.PI / 2);
      const rGeo = new THREE.CylinderGeometry(tireR * 0.66, tireR * 0.66, 0.28, 18);
      rGeo.rotateZ(Math.PI / 2);
      spin.add(new THREE.Mesh(tGeo, tireMat), new THREE.Mesh(rGeo, chromeMat));
      knuckle.add(spin);
      knuckle.userData.spinHub = spin;
      ev.add(knuckle);
      return knuckle;
    };
    const lfWheel = makeWheel(carW / 2 + 0.02, wheelZ);
    const rfWheel = makeWheel(-carW / 2 - 0.02, wheelZ);
    const rearWheels = [makeWheel(carW / 2 + 0.02, -wheelZ), makeWheel(-carW / 2 - 0.02, -wheelZ)];

    const extras = this.buildGenericDashAndLights(
      ev,
      carW,
      carL,
      tireR,
      bodyH,
      cabinH,
      4,
      paintHex,
      isCyber ? 'CYBER-VI' : 'VOLT-01E'
    );

    return { busRoot, busBody, lfWheel, rfWheel, rearWheels, ...extras } as any;
  }

  private createPlayerHeavyTruckRig(busId: string) {
    const busRoot = new THREE.Group();
    const busBody = new THREE.Group();
    busBody.position.set(0, -0.85, -0.21);
    busRoot.add(busBody);

    const spec = DEALERSHIP_VEHICLE_MAP[busId as keyof typeof DEALERSHIP_VEHICLE_MAP];
    const is18W = spec ? spec.chassisKind === 'EIGHTEEN_WHEELER' : (busId === 'MACK_18WHEELER' || busId === 'MAN_DIESEL_18W');
    const fallbackCabHex =
      busId === 'MACK_18WHEELER'
        ? 0xb91c1c
        : busId === 'MAN_DIESEL_18W'
        ? 0x15803d
        : busId === 'HOWO_TIPPER_PRO'
        ? 0xd97706
        : 0x0369a1;
    const cabHex = spec ? this.parseCatalogHex(spec.defaultColorHex, fallbackCabHex) : fallbackCabHex;
    const containerHex = spec ? this.parseCatalogHex(spec.defaultStripeHex, 0xe2e8f0) : 0xe2e8f0;
    const haulLabel = spec ? spec.name.toUpperCase() : 'APAPA HEAVY HAULAGE';
    const mesh = is18W
      ? this.createProceduralEighteenWheeler(cabHex, containerHex, haulLabel)
      : this.createProceduralSandTipper(cabHex);
    busBody.add(mesh);

    const makeHiddenWheel = (wx: number, wz: number) => {
      const knuckle = new THREE.Group();
      knuckle.position.set(wx, 0.5, wz);
      const spin = new THREE.Group();
      knuckle.add(spin);
      knuckle.userData.spinHub = spin;
      busBody.add(knuckle);
      return knuckle;
    };
    const lfWheel = makeHiddenWheel(1.2, 2.8);
    const rfWheel = makeHiddenWheel(-1.2, 2.8);
    const rearWheels = [makeHiddenWheel(1.2, -2.5), makeHiddenWheel(-1.2, -2.5)];

    const extras = this.buildGenericDashAndLights(
      busBody,
      2.4,
      is18W ? 10.5 : 7.5,
      0.52,
      1.15,
      0.95,
      2,
      cabHex,
      is18W ? 'APP-18WH' : 'TIP-911L',
      0.45
    );

    return { busRoot, busBody, lfWheel, rfWheel, rearWheels, ...extras } as any;
  }

  private createProceduralSupercar(paintHex: number = 0xfacc15, isUbusSuv: boolean = false): THREE.Group {
    const grp = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({ color: paintHex, roughness: 0.14, metalness: 0.72, clearcoat: 0.9 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, transparent: true, opacity: 0.72 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const tireR = isUbusSuv ? 0.39 : 0.33;
    const w = 2.08;
    const l = isUbusSuv ? 4.85 : 4.55;
    const h = isUbusSuv ? 0.58 : 0.42;

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), paintMat);
    body.position.set(0, tireR + h / 2 + 0.05, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, isUbusSuv ? 0.62 : 0.42, l * 0.48), glassMat);
    cab.position.set(0, tireR + h + (isUbusSuv ? 0.3 : 0.2), -0.15);
    const rearWinFrame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, isUbusSuv ? 0.48 : 0.34, 0.04), darkMat);
    rearWinFrame.position.set(0, tireR + h + (isUbusSuv ? 0.3 : 0.2), -0.15 - l * 0.24);
    rearWinFrame.rotation.x = 0.56;
    const rearWinGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, isUbusSuv ? 0.42 : 0.28, 0.06), glassMat);
    rearWinGlass.position.set(0, tireR + h + (isUbusSuv ? 0.3 : 0.2), -0.165 - l * 0.24);
    rearWinGlass.rotation.x = 0.56;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.06, 0.26), darkMat);
    wing.position.set(0, tireR + h + 0.22, -l / 2 + 0.14);
    grp.add(body, cab, rearWinFrame, rearWinGlass, wing);

    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.26, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    [l * 0.32, -l * 0.32].forEach((wz) => {
      [-w / 2, w / 2].forEach((wx) => {
        const wh = new THREE.Mesh(wheelGeo, tireMat);
        wh.position.set(wx, tireR, wz);
        grp.add(wh);
      });
    });
    return grp;
  }

  private createProceduralPickup(paintHex: number = 0xf8fafc): THREE.Group {
    const grp = new THREE.Group();
    const paintMat = new THREE.MeshStandardMaterial({ color: paintHex, roughness: 0.28, metalness: 0.45 });
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, transparent: true, opacity: 0.78 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.86 });
    const tireR = 0.42;
    const w = 2.08;
    const l = 5.1;

    const hood = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, 1.4), paintMat);
    hood.position.set(0, tireR + 0.38, l / 2 - 0.7);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(w, 1.32, 1.85), paintMat);
    cab.position.set(0, tireR + 0.72, 0.2);
    const win = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.5, 1.4), glassMat);
    win.position.set(0, tireR + 1.02, 0.25);
    const rearCabFrame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.46, 0.04), bedMat);
    rearCabFrame.position.set(0, tireR + 1.04, -0.73);
    const rearCabWin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.38, 0.05), glassMat);
    rearCabWin.position.set(0, tireR + 1.04, -0.745);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.56, 1.8), paintMat);
    bed.position.set(0, tireR + 0.35, -l / 2 + 0.9);
    const bedTop = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.08, 1.68), bedMat);
    bedTop.position.set(0, tireR + 0.62, -l / 2 + 0.9);
    grp.add(hood, cab, win, rearCabFrame, rearCabWin, bed, bedTop);

    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.28, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    [l * 0.31, -l * 0.31].forEach((wz) => {
      [-w / 2, w / 2].forEach((wx) => {
        const wh = new THREE.Mesh(wheelGeo, tireMat);
        wh.position.set(wx, tireR, wz);
        grp.add(wh);
      });
    });
    return grp;
  }

  private createProceduralEVCar(paintHex: number = 0x0ea5e9): THREE.Group {
    const grp = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({ color: paintHex, roughness: 0.15, metalness: 0.65, clearcoat: 0.9 });
    const darkTrim = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.06, transparent: true, opacity: 0.74 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const tireR = 0.35;
    const w = 1.98;
    const l = 4.65;

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, l), paintMat);
    body.position.set(0, tireR + 0.3, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.5, l * 0.54), glassMat);
    cab.position.set(0, tireR + 0.78, -0.1);
    const evRearFrame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.44, 0.04), darkTrim);
    evRearFrame.position.set(0, tireR + 0.78, -l * 0.29);
    evRearFrame.rotation.x = 0.45;
    const evRearGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.38, 0.06), glassMat);
    evRearGlass.position.set(0, tireR + 0.78, -l * 0.305);
    evRearGlass.rotation.x = 0.45;
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.05, 0.06), cyanGlow);
    ledBar.position.set(0, tireR + 0.45, l / 2 + 0.02);
    grp.add(body, cab, evRearFrame, evRearGlass, ledBar);

    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.24, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    [l * 0.31, -l * 0.31].forEach((wz) => {
      [-w / 2, w / 2].forEach((wx) => {
        const wh = new THREE.Mesh(wheelGeo, tireMat);
        wh.position.set(wx, tireR, wz);
        grp.add(wh);
      });
    });
    return grp;
  }

  /**
   * Builds modern architectural Lagos BRT / Danfo Junction Bus Stops with raised platforms,
   * tactile safety curbs, steel bollards, glass windscreens, backlit route maps, and curb-only waiting passengers!
   */
  public syncJunctionShelters(junctions: JunctionStop[]) {
    if (this.junctionMeshes.length > 0) return;

    // Shared architectural materials & geometries for upgraded Bus Stops
    const platformGeo = new THREE.BoxGeometry(4.4, 0.22, 24);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const safetyStripGeo = new THREE.PlaneGeometry(0.32, 24);
    const safetyStripMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const bollardGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.88, 10);
    const bollardBandGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.32 });
    const canopyFrameGeo = new THREE.BoxGeometry(4.2, 0.18, 22);
    const canopyFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.3 });
    const canopyGlassGeo = new THREE.BoxGeometry(3.5, 0.08, 20.5);
    const canopyGlassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.25,
      roughness: 0.1,
      transparent: true,
      opacity: 0.45,
    });
    const fasciaStripGeo = new THREE.BoxGeometry(0.18, 0.2, 22);
    const fasciaYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const soffitLedGeo = new THREE.BoxGeometry(0.16, 0.06, 20.5);
    const soffitLedMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const columnGeo = new THREE.BoxGeometry(0.18, 3.65, 0.22);
    const backGlassGeo = new THREE.BoxGeometry(0.08, 2.35, 18.5);
    const backGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: 0.28,
    });
    const benchSeatGeo = new THREE.BoxGeometry(0.58, 0.1, 3.8);
    const benchLegGeo = new THREE.BoxGeometry(0.45, 0.42, 0.12);
    const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const trashBinGeo = new THREE.CylinderGeometry(0.24, 0.22, 0.85, 12);
    const trashBinMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
    const totemPoleGeo = new THREE.CylinderGeometry(0.08, 0.09, 4.2, 10);
    const signBoardGeo = new THREE.BoxGeometry(0.14, 2.1, 4.2);
    const stopBoxGeo = new THREE.PlaneGeometry(4.2, 24);
    const stopBoxMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const stopRingGeo = new THREE.RingGeometry(1.55, 1.95, 24);
    const stopRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const stopFrameGeo = new THREE.PlaneGeometry(0.24, 24);
    const stopFrameMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    // Shared commuter character geometries & materials
    const headGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const torsoGeo = new THREE.BoxGeometry(0.38, 0.56, 0.24);
    const legGeo = new THREE.BoxGeometry(0.14, 0.72, 0.16);
    const armGeo = new THREE.BoxGeometry(0.11, 0.44, 0.11);
    const bagGeo = new THREE.BoxGeometry(0.32, 0.26, 0.22);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
    const shirtColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xfacc15, 0x9333ea, 0xea580c, 0xec4899, 0x14b8a6];
    const shirtMats = shirtColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));

    const crateGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.2 });
    const arrowGeo = new THREE.ConeGeometry(0.35, 0.75, 8);
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

    junctions.forEach((junc, jIdx) => {
      const group = new THREE.Group();
      group.position.set(junc.xOffsetMeters || 0, 0, junc.distanceMarkerMeters);

      const rawSide = junc.side || (jIdx % 2 === 0 ? 'RIGHT' : 'LEFT');
      const effectiveSide =
        !junc.isOffCorridor && junc.distanceMarkerMeters >= 1980
          ? 'RIGHT'
          : rawSide;
      const sidesToBuild: Array<'LEFT' | 'RIGHT'> =
        effectiveSide === 'BOTH' ? ['LEFT', 'RIGHT'] : [effectiveSide];

      const passengers: THREE.Group[] = [];

      sidesToBuild.forEach((side) => {
        const isLeft = side === 'LEFT';
        // World X convention across the entire engine: RIGHT = -X (outbound curb), LEFT = +X (oncoming curb)
        const sideMult = isLeft ? 1 : -1;
        const platformCenterX = 16.2 * sideMult;
        const curbLipX = 14.15 * sideMult;
        const bollardX = 14.35 * sideMult;
        const benchX = 16.75 * sideMult;
        const backWallX = 17.95 * sideMult;
        const signX = 13.95 * sideMult;
        const stopBoxX = 11.2 * sideMult;

        // 1. Raised Architectural Concrete Curb Platform + Yellow Tactile Edge
        const platform = new THREE.Mesh(platformGeo, platformMat);
        platform.position.set(platformCenterX, 0.11, 0);
        group.add(platform);

        const safetyStrip = new THREE.Mesh(safetyStripGeo, safetyStripMat);
        safetyStrip.rotation.x = -Math.PI / 2;
        safetyStrip.position.set(curbLipX, 0.228, 0);
        group.add(safetyStrip);

        // 2. Steel Curb Bollards (keep standing commuters safely off the asphalt road)
        for (let bz = -10.5; bz <= 10.5; bz += 3.5) {
          const bollard = new THREE.Mesh(bollardGeo, steelMat);
          bollard.position.set(bollardX, 0.66, bz);
          const band = new THREE.Mesh(bollardBandGeo, safetyStripMat);
          band.position.set(bollardX, 0.96, bz);
          group.add(bollard, band);
        }

        // 3. Cantilevered Metallic + Tinted-Glass Shelter Roof with Warm LED Soffit Strip
        const canopyFrame = new THREE.Mesh(canopyFrameGeo, canopyFrameMat);
        canopyFrame.position.set(platformCenterX, 3.72, 0);
        canopyFrame.rotation.z = sideMult < 0 ? 0.04 : -0.04;
        group.add(canopyFrame);

        const canopyGlass = new THREE.Mesh(canopyGlassGeo, canopyGlassMat);
        canopyGlass.position.set(platformCenterX - sideMult * 0.15, 3.78, 0);
        canopyGlass.rotation.z = sideMult < 0 ? 0.04 : -0.04;
        group.add(canopyGlass);

        const fascia = new THREE.Mesh(fasciaStripGeo, fasciaYellowMat);
        fascia.position.set(curbLipX + sideMult * 0.05, 3.65, 0);
        group.add(fascia);

        const ledStrip = new THREE.Mesh(soffitLedGeo, soffitLedMat);
        ledStrip.position.set(platformCenterX - sideMult * 1.1, 3.6, 0);
        group.add(ledStrip);

        // 6 Brushed-Steel Columns along rear & center mullions
        [-9.2, -4.6, 0, 4.6, 9.2].forEach((sz) => {
          const column = new THREE.Mesh(columnGeo, steelMat);
          column.position.set(backWallX, 1.92, sz);
          group.add(column);
        });

        // 4. Tinted Glass Back Windscreen + Illuminated Backlit Route-Map Display
        const backGlass = new THREE.Mesh(backGlassGeo, backGlassMat);
        backGlass.position.set(backWallX, 1.48, 0);
        group.add(backGlass);

        const directionalNextStop = isLeft
          ? junc.oppositeNextStopName || junc.destinationTag
          : junc.nextStopName || junc.destinationTag;
        const signTex = createBusStopSignTexture(junc.name, directionalNextStop, junc.uid, isLeft);

        const routeMapPanel = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 1.65, 3.4),
          new THREE.MeshStandardMaterial({
            map: signTex,
            emissive: 0xffffff,
            emissiveMap: signTex,
            emissiveIntensity: 0.18,
            roughness: 0.25,
          })
        );
        routeMapPanel.position.set(backWallX - sideMult * 0.08, 1.65, 0);
        if (sideMult < 0) routeMapPanel.rotation.y = Math.PI;
        group.add(routeMapPanel);

        // 5. Three Slatted Timber Waiting Benches + Green Waste Bin
        [-6.4, 0, 6.4].forEach((bz) => {
          const seat = new THREE.Mesh(benchSeatGeo, benchWoodMat);
          seat.position.set(benchX, 0.62, bz);
          const leg1 = new THREE.Mesh(benchLegGeo, steelMat);
          leg1.position.set(benchX, 0.41, bz - 1.5);
          const leg2 = new THREE.Mesh(benchLegGeo, steelMat);
          leg2.position.set(benchX, 0.41, bz + 1.5);
          group.add(seat, leg1, leg2);
        });

        const trashBin = new THREE.Mesh(trashBinGeo, trashBinMat);
        trashBin.position.set(15.35 * sideMult, 0.64, -9.6);
        group.add(trashBin);

        // 6. Lagos Transit Totem Pole Sign facing incoming traffic
        const totemPole = new THREE.Mesh(totemPoleGeo, steelMat);
        totemPole.position.set(signX, 2.1, 10.8);
        group.add(totemPole);

        const signMesh = new THREE.Mesh(
          signBoardGeo,
          new THREE.MeshStandardMaterial({
            map: signTex,
            emissive: 0xffffff,
            emissiveMap: signTex,
            emissiveIntensity: 0.18,
            roughness: 0.35,
          })
        );
        signMesh.position.set(signX, 3.15, 9.2);
        if (sideMult < 0) signMesh.rotation.y = Math.PI;
        group.add(signMesh);

        // 7. Painted Yellow/Amber Bus Pull-In Bay Zone + Ground Stopping Rings on Road Asphalt
        const stopBox = new THREE.Mesh(stopBoxGeo, stopBoxMat);
        stopBox.rotation.x = -Math.PI / 2;
        stopBox.position.set(stopBoxX, 0.025, 0);
        group.add(stopBox);

        const stopBorderL = new THREE.Mesh(stopFrameGeo, stopFrameMat);
        stopBorderL.rotation.x = -Math.PI / 2;
        stopBorderL.position.set(stopBoxX - 2.0, 0.03, 0);
        const stopBorderR = new THREE.Mesh(stopFrameGeo, stopFrameMat);
        stopBorderR.rotation.x = -Math.PI / 2;
        stopBorderR.position.set(stopBoxX + 2.0, 0.03, 0);
        group.add(stopBorderL, stopBorderR);

        [-5.5, 0, 5.5].forEach((rz) => {
          const stopRing = new THREE.Mesh(stopRingGeo, stopRingMat);
          stopRing.rotation.x = -Math.PI / 2;
          stopRing.position.set(stopBoxX, 0.032, rz);
          group.add(stopRing);
        });

        // 8. Curb-Only Waiting Commuters: spawn along active curbs (BOTH curbs on bidirectional corridors!)
        const shouldSpawnBoardableHere =
          effectiveSide === 'BOTH' ? true : effectiveSide === 'LEFT' ? isLeft : !isLeft;
        const initialWaiting = Math.min(8, Math.max(0, junc.waitingPassengersCount));
        const totalCommuters = shouldSpawnBoardableHere ? (effectiveSide === 'BOTH' ? 4 : 8) : 0;
        for (let p = 0; p < totalCommuters; p++) {
          const pX = (p % 2 === 0 ? 14.78 : 15.95) * sideMult;
          const pZ = -7.5 + p * (effectiveSide === 'BOTH' ? 4.2 : 2.2);
          const paletteIdx = (jIdx * 3 + p + (isLeft ? 2 : 0)) % 6;
          const shirtPalette = [0xf59e0b, 0x0284c7, 0x16a34a, 0xdc2626, 0x9333ea, 0x0f172a];
          const hairPool = ['SHORT_FADE', 'LONG_SLEEK', 'CAP', 'GELE', 'DREADS', 'AFRO_PUFF'] as const;
          const isWoman = p % 3 === 1;

          const pGroup = buildStylizedHuman({
            topColor: shirtPalette[paletteIdx],
            accentColor: paletteIdx % 2 === 0 ? 0xfacc15 : 0xf8fafc,
            pantsColor: p % 2 === 0 ? 0x1e293b : 0x0f172a,
            hairStyle: isWoman ? (p % 2 === 0 ? 'GELE' : 'LONG_SLEEK') : hairPool[paletteIdx],
            hairColor: isWoman && p % 2 === 0 ? shirtPalette[paletteIdx] : 0x141414,
            isWoman,
            hasBag: (jIdx + p) % 2 === 0,
            waving: p % 2 === 0,
            lightweight: true,
          });
          (pGroup as any)._isNpc = true;
          pGroup.position.set(pX, 0.22, pZ);
          pGroup.rotation.y = sideMult < 0 ? Math.PI / 2 : -Math.PI / 2;

          const startsVisible = p < initialWaiting;
          pGroup.visible = startsVisible;
          pGroup.userData = {
            ...pGroup.userData,
            origX: pX,
            origZ: pZ,
            isLeft,
            sideMult,
            boarded: !startsVisible,
            walkPhase: p * 0.9,
          };

          group.add(pGroup);
          passengers.push(pGroup);
        }

        // 9. Keke Tricycles parked neatly OFF the expressway lane beyond shelter ends
        const kekeSlogans = ['ALAFIA', 'NO SHAKING'];
        [-14.2, 14.2].forEach((kz, kIdx) => {
          const keke = this.createProceduralKeke(kekeSlogans[kIdx % kekeSlogans.length]);
          keke.position.set(18.5 * sideMult, 0.08, kz);
          keke.rotation.y = sideMult < 0 ? 0 : Math.PI;
          group.add(keke);
        });
      });

      // 3D Delivery Waybill Floating Beacon above stop
      const waybillBeacon = new THREE.Group();
      waybillBeacon.position.set(sidesToBuild[0] === 'LEFT' ? 15.5 : -15.5, 5.8, 0);
      waybillBeacon.visible = false;

      const crateMesh = new THREE.Mesh(crateGeo, crateMat);
      crateMesh.rotation.y = 0.4;
      waybillBeacon.add(crateMesh);

      const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
      arrowMesh.position.y = -0.9;
      arrowMesh.rotation.x = Math.PI;
      waybillBeacon.add(arrowMesh);

      group.add(waybillBeacon);

      this.scene.add(group);
      const jMeshEntry = { group, junction: junc, passengers, waybillBeacon: waybillBeacon as any } as any;
      this.junctionMeshes.push(jMeshEntry);
      this.junctionMeshMap.set(junc.uid, jMeshEntry);
    });
  }

  /**
   * PROCEDURAL VEHICLE FACTORY FUNCTIONS FOR HYPER-REALISTIC LAGOS TRAFFIC
   * Spawns Keke Maruwa, Blue BRT Long Buses, Luxury SUVs, Executive Luxury Sedans,
   * Dispatch Courier Bikes with delivery boxes, Police Patrol cars, and Danfo Vans.
   */

  // 1. KEKE NAPEP (BAJAJ RE TRICYCLE) - HIGH QUALITY PBR ASSET + ARTICULATED DRIVER
  public createProceduralKeke(slogan: string = 'GOD DEY'): THREE.Group {
    const keke = new THREE.Group();

    // Stylized PBR Materials matching player Danfo & Lagos environment
    const yellowMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.22,
    });
    const yellowNoseMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.2,
      metalness: 0.22,
    });
    const blackStripeMat = new THREE.MeshStandardMaterial({
      color: 0x141416,
      roughness: 0.35,
      metalness: 0.15,
    });
    const blackCanvasMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.88,
      metalness: 0.05,
    });
    const darkCanvasRibMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.85,
      metalness: 0.08,
    });
    const tubularFrameMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.35,
      metalness: 0.65,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      roughness: 0.12,
      metalness: 0.9,
    });
    const rubberTireMat = new THREE.MeshStandardMaterial({
      color: 0x222224,
      roughness: 0.85,
      metalness: 0.06,
    });
    const steelRimMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.75,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.52,
    });
    const rubberGasketMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.92,
    });
    const vinylSeatMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.75,
      metalness: 0.05,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: 0.75,
      roughness: 0.12,
      metalness: 0.1,
    });
    const indicatorMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });

    // Helper for 10-inch Keke wheels with tires, rims, and lug nuts
    const buildKekeWheel = (radius: number = 0.24, width: number = 0.14) => {
      const wheel = new THREE.Group();
      // Outer rubber tire with tread bevel
      const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 18);
      tireGeo.rotateZ(Math.PI / 2);
      const tireMesh = new THREE.Mesh(tireGeo, rubberTireMat);
      wheel.add(tireMesh);

      // Silver pressed steel rim
      const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.006, 18);
      rimGeo.rotateZ(Math.PI / 2);
      const rimMesh = new THREE.Mesh(rimGeo, steelRimMat);
      wheel.add(rimMesh);

      // Chrome center hubcap
      const hubGeo = new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, width + 0.012, 12);
      hubGeo.rotateZ(Math.PI / 2);
      const hubMesh = new THREE.Mesh(hubGeo, chromeMat);
      wheel.add(hubMesh);

      // 4 Wheel Lug Nuts
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const nutGeo = new THREE.CylinderGeometry(0.016, 0.016, width + 0.014, 6);
        nutGeo.rotateZ(Math.PI / 2);
        const nut = new THREE.Mesh(nutGeo, chromeMat);
        nut.position.set(0, Math.sin(ang) * (radius * 0.44), Math.cos(ang) * (radius * 0.44));
        wheel.add(nut);
      }
      return wheel;
    };

    // Single Front Wheel & Telescopic Fork
    const frontWheel = buildKekeWheel(0.24, 0.13);
    frontWheel.position.set(0, 0.24, 1.05);
    keke.add(frontWheel);

    // Dual chrome front fork legs
    [-0.09, 0.09].forEach((fx) => {
      const forkLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 10), chromeMat);
      forkLeg.position.set(fx, 0.46, 1.04);
      forkLeg.rotation.x = -0.12;
      keke.add(forkLeg);
    });

    // Front fork crown & yellow mudguard
    const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.48), yellowMat);
    mudguard.position.set(0, 0.44, 1.04);
    mudguard.rotation.x = -0.12;
    keke.add(mudguard);

    // Dual Rear Wheels
    [-0.58, 0.58].forEach((rx) => {
      const rearWheel = buildKekeWheel(0.24, 0.14);
      rearWheel.position.set(rx, 0.24, -0.68);
      keke.add(rearWheel);
    });

    // Chassis & Hollow Floorpans (Open-sided Lagos Bajaj RE Keke silhouette matching player Keke)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 2.30), rubberGasketMat);
    chassis.position.set(0, 0.22, 0);
    keke.add(chassis);

    const rearFloor = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 1.38), rubberGasketMat);
    rearFloor.position.set(0, 0.27, -0.45);
    const frontFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.90), rubberGasketMat);
    frontFloor.position.set(0, 0.27, 0.42);
    const rearLowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.56, 0.07), yellowMat);
    rearLowerBody.position.set(0, 0.55, -1.11);
    const midBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.24, 0.06), yellowMat);
    midBulkhead.position.set(0, 0.40, -0.02);
    const rightStepSill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.58), chromeMat);
    rightStepSill.position.set(-0.60, 0.30, -0.20);
    keke.add(rearFloor, frontFloor, rearLowerBody, midBulkhead, rightStepSill);

    // Left (+X, oncoming) full side wall & right (-X, curbside) rear quarter panel with open boarding bay + twin Lagos black stripes
    const leftSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 1.25), yellowMat);
    leftSideWall.position.set(0.62, 0.57, -0.52);
    const lStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 1.25), blackStripeMat);
    lStripe1.position.set(0.646, 0.74, -0.52);
    const lStripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 1.25), blackStripeMat);
    lStripe2.position.set(0.646, 0.62, -0.52);
    const leftRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.24, 8), chromeMat);
    leftRail.rotation.x = Math.PI / 2;
    leftRail.position.set(0.62, 0.88, -0.52);
    keke.add(leftSideWall, lStripe1, lStripe2, leftRail);

    const rightRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 0.65), yellowMat);
    rightRearWall.position.set(-0.62, 0.57, -0.82);
    const rStripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 0.65), blackStripeMat);
    rStripe1.position.set(-0.646, 0.74, -0.82);
    const rStripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.05, 0.65), blackStripeMat);
    rStripe2.position.set(-0.646, 0.62, -0.82);
    keke.add(rightRearWall, rStripe1, rStripe2);

    // Sloping Front Nosecone / Apron + Stripes + Chrome Crash Guard
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.78), yellowNoseMat);
    frontNose.position.set(0, 0.46, 0.60);
    keke.add(frontNose);

    const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.42, 0.34), yellowMat);
    frontApron.position.set(0, 0.54, 0.98);
    frontApron.rotation.x = -0.16;
    keke.add(frontApron);

    const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.065, 0.02), blackStripeMat);
    frontStripe.position.set(0, 0.56, 1.15);
    frontStripe.rotation.x = -0.16;
    keke.add(frontStripe);

    const frontBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 10), chromeMat);
    frontBumper.rotation.z = Math.PI / 2;
    frontBumper.position.set(0, 0.30, 1.18);
    keke.add(frontBumper);

    // Steering Handlebar & Compact Speedo Pod
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 10), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.89, 0.74);
    const dashPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.10), rubberGasketMat);
    dashPod.position.set(0, 0.87, 0.82);
    keke.add(handlebar, dashPod);

    // Driver Saddle Seat & Articulated Seated Rider (varied shirt color deterministically)
    const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.34), vinylSeatMat);
    driverSeat.position.set(0, 0.57, 0.18);
    const driverSeatPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), rubberGasketMat);
    driverSeatPost.position.set(0, 0.41, 0.18);
    keke.add(driverSeat, driverSeatPost);

    const driverShirtPalette = [0x16a34a, 0x0284c7, 0xd97706, 0x1d4ed8, 0xbe123c];
    const sloganSeed = (slogan || 'GOD DEY').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const kekeDriver = buildStylizedHuman({
      topColor: driverShirtPalette[sloganSeed % driverShirtPalette.length],
      accentColor: 0xfacc15,
      pantsColor: 0x1e293b,
      hairStyle: 'CAP',
      hairColor: 0x111827,
      seated: true,
      scale: 0.82,
      lightweight: true,
    });
    kekeDriver.position.set(0, 0.345, 0.14);
    keke.add(kekeDriver);

    // Rear Passenger Bench + Backrest + 1-2 Seated Commuters tucked under the canopy!
    const benchPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.34), yellowMat);
    benchPedestal.position.set(0, 0.41, -0.80);
    const passengerBench = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.12, 0.42), vinylSeatMat);
    passengerBench.position.set(0, 0.56, -0.75);
    const passengerBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.38, 0.09), vinylSeatMat);
    passengerBackrest.position.set(0, 0.89, -0.97);
    keke.add(benchPedestal, passengerBench, passengerBackrest);

    if (sloganSeed % 2 === 0) {
      const npcPax = buildStylizedHuman({
        topColor: sloganSeed % 4 === 0 ? 0x9333ea : 0x0ea5e9,
        accentColor: 0xfef08a,
        pantsColor: 0x0f172a,
        hairStyle: sloganSeed % 4 === 0 ? 'GELE' : 'SHORT_FADE',
        hairColor: sloganSeed % 4 === 0 ? 0xfacc15 : 0x161210,
        isWoman: sloganSeed % 4 === 0,
        seated: true,
        scale: 0.78,
        lightweight: true,
      });
      npcPax.position.set(0.28, 0.345, -0.78);
      keke.add(npcPax);
    }

    // Angled Windshield Frame + Tinted Glass + Single Wiper
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.025), rubberGasketMat);
    wsFrame.position.set(0, 1.25, 0.93);
    wsFrame.rotation.x = -0.16;
    const wsGlassMat = glassMat.clone();
    wsGlassMat.depthWrite = false;
    wsGlassMat.side = THREE.DoubleSide;
    const wsGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.58), wsGlassMat);
    wsGlass.position.set(0, 1.25, 0.945);
    wsGlass.rotation.x = -0.16;
    const wiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.32, 0.015), rubberGasketMat);
    wiperArm.position.set(0.04, 1.15, 0.95);
    wiperArm.rotation.x = -0.16;
    wiperArm.rotation.z = -0.22;
    keke.add(wsFrame, wsGlass, wiperArm);

    // Full Curved Black Tarpaulin Canopy Roof & Tubular Roll Cage Pillars!
    const canopyBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 2.32), blackCanvasMat);
    canopyBase.position.set(0, 1.62, -0.06);
    const canopyCrown = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 2.26), darkCanvasRibMat);
    canopyCrown.position.set(0, 1.66, -0.06);
    keke.add(canopyBase, canopyCrown);

    [-0.41, 0.41].forEach((px) => {
      const aPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.88, 8), tubularFrameMat);
      aPillar.position.set(px, 1.25, 0.93);
      aPillar.rotation.x = -0.16;
      keke.add(aPillar);
    });
    [-0.62, 0.62].forEach((px) => {
      const bPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 8), tubularFrameMat);
      bPillar.position.set(px, 1.24, 0.04);
      const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 8), tubularFrameMat);
      cPillar.position.set(px, 1.24, -1.14);
      const roofRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.15, 8), tubularFrameMat);
      roofRail.rotation.x = Math.PI / 2;
      roofRail.position.set(px, 1.60, -0.10);
      keke.add(bPillar, cPillar, roofRail);
    });

    // Rear Canvas Flap + Rear Plastic Window (eliminates open bathtub rear silhouette!)
    const rearFlap = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.62, 0.03), blackCanvasMat);
    rearFlap.position.set(0, 1.26, -1.16);
    const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.30), wsGlassMat);
    rearWin.position.set(0, 1.31, -1.176);
    rearWin.rotation.y = Math.PI;
    keke.add(rearFlap, rearWin);

    // Headlamp, Front Indicators, Rear Taillights, Chrome Bumper, Exhaust & Slogan Plate
    const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.06, 14), headlightMat);
    headlamp.rotateX(Math.PI / 2);
    headlamp.position.set(0, 0.72, 1.16);
    const headlampRim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), chromeMat);
    headlampRim.rotateX(Math.PI / 2);
    headlampRim.position.set(0, 0.72, 1.14);
    const lBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.065, 0.04), indicatorMat);
    lBlinker.position.set(0.32, 0.72, 1.12);
    const rBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.065, 0.04), indicatorMat);
    rBlinker.position.set(-0.32, 0.72, 1.12);
    const lBrake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), taillightMat);
    lBrake.position.set(0.50, 0.64, -1.16);
    const rBrake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), taillightMat);
    rBrake.position.set(-0.50, 0.64, -1.16);
    const rearBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.24, 10), chromeMat);
    rearBumper.rotation.z = Math.PI / 2;
    rearBumper.position.set(0, 0.28, -1.18);
    const kekeMuffler = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10), chromeMat);
    kekeMuffler.rotation.x = Math.PI / 2;
    kekeMuffler.position.set(-0.36, 0.20, -1.08);
    const kekeProcPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('IKJ-441KQ', 'COMMERCIAL'),
      roughness: 0.35,
    });
    const kekeProcFrontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.018), kekeProcPlateMat);
    kekeProcFrontPlate.position.set(0, 0.37, 1.16);
    keke.add(headlamp, headlampRim, lBlinker, rBlinker, lBrake, rBrake, rearBumper, kekeMuffler, kekeProcFrontPlate);

    const sloganTex = createSignboardTexture((slogan || 'GOD DEY').toUpperCase(), 'LAGOS KEKE', '#09090b');
    const sloganPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.70, 0.16, 0.02),
      new THREE.MeshStandardMaterial({ map: sloganTex, roughness: 0.65 })
    );
    sloganPlate.position.set(0, 0.44, -1.15);
    keke.add(sloganPlate);

    keke.scale.set(1.22, 1.2, 1.22);
    return keke;
  }

  // 2. BRT LONG BUS (LAGOS LAMATA / PRIMERO BLUE HIGH-CAPACITY 12.2M COMMUTER BUS)
  public createProceduralBRTLongBus(
    routeText: string = 'BRT 101 • OSHODI ➔ TBS / CMS',
    fleetSub: string = 'LAMATA HIGH-CAPACITY BLUE BUS • COWRY CARD',
    doorsOpen: boolean = false
  ): THREE.Group {
    const bus = new THREE.Group();
    const brtBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.28 });
    const deepBlueSkirtMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.25 });
    const whiteRoofMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.15 });
    const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const yellowSafetyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.9 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const amberBlinkMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
    const cabinGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

    const busW = 2.62;
    const busL = 12.2;
    const busH = 2.52;
    const tireR = 0.52;

    // 1. Lower Deep-Blue Rocker Skirt & Lower Coach Wall (stops cleanly at window sill tireR + 1.14)
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(busW + 0.02, 0.38, busL + 0.04), deepBlueSkirtMat);
    skirt.position.set(0, tireR + 0.22, 0);
    bus.add(skirt);

    const lowerBodyH = 0.84;
    const body = new THREE.Mesh(new THREE.BoxGeometry(busW, lowerBodyH, busL), brtBlueMat);
    body.position.set(0, tireR + 0.28 + lowerBodyH / 2, 0);
    bus.add(body);

    // Interior Cabin Floor & Slim Front/Rear End Pillars so cabin opens transparently behind windows
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.14, 0.08, busL - 0.3), darkTrimMat);
    cabinFloor.position.set(0, tireR + 1.12, 0);
    bus.add(cabinFloor);
    [-busL / 2 + 0.26, busL / 2 - 0.26].forEach((ez) => {
      const endWall = new THREE.Mesh(new THREE.BoxGeometry(busW, 1.24, 0.44), brtBlueMat);
      endWall.position.set(0, tireR + 1.72, ez);
      bus.add(endWall);
    });

    // Crisp White Window Sill Beltline & Red Stripe directly below panoramic cabin glass
    const upperBelt = new THREE.Mesh(new THREE.BoxGeometry(busW + 0.03, 0.09, busL + 0.02), whiteRoofMat);
    upperBelt.position.set(0, tireR + 1.15, 0);
    bus.add(upperBelt);

    const redRibbon = new THREE.Mesh(new THREE.BoxGeometry(busW + 0.035, 0.06, busL + 0.02), redStripeMat);
    redRibbon.position.set(0, tireR + 1.07, 0);
    bus.add(redRibbon);

    // Upper Blue Window Frame Header & White Roof
    const upperHeader = new THREE.Mesh(new THREE.BoxGeometry(busW, 0.32, busL), brtBlueMat);
    upperHeader.position.set(0, tireR + busH - 0.02, 0);
    bus.add(upperHeader);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.96, 0.24, busL * 0.98), whiteRoofMat);
    roof.position.set(0, tireR + busH + 0.22, 0);
    bus.add(roof);

    // 2. Triple Heavy-Duty ThermoKing Rooftop Air-Conditioning Pods
    [-3.6, 0, 3.6].forEach((pz) => {
      const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.26, 1.85), whiteRoofMat);
      acPod.position.set(0, tireR + busH + 0.42, pz);
      bus.add(acPod);
      const acGrille = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 1.4), darkTrimMat);
      acGrille.position.set(0, tireR + busH + 0.56, pz);
      bus.add(acGrille);
    });

    // 3. Illuminated Side Route & LAMATA Branding Boards along Both Sides (below window sill)
    const sideBannerTex = createSignboardTexture(routeText, fleetSub, '#0369a1');
    [-busW / 2 - 0.02, busW / 2 + 0.02].forEach((sx) => {
      const sideSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.26, 7.6),
        new THREE.MeshStandardMaterial({ map: sideBannerTex, roughness: 0.25 })
      );
      sideSign.position.set(sx, tireR + 0.8, 0);
      bus.add(sideSign);
    });

    // 4. Deep Panoramic Side Windows (sill at tireR+1.18 to header at tireR+2.34) + Mullions + Visible Seated Commuters
    [-busW / 2 - 0.01, busW / 2 + 0.01].forEach((px) => {
      const windowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.16, busL * 0.93), glassMat);
      windowStrip.position.set(px, tireR + 1.76, 0);
      bus.add(windowStrip);

      // Vertical Black Window Pillars
      for (let wz = -5.2; wz <= 5.2; wz += 1.48) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.18, 0.1), darkTrimMat);
        mullion.position.set(px, tireR + 1.76, wz);
        bus.add(mullion);
      }
    });

    // Interior Ceiling LED Light Strip & Full-Upper-Body Seated Commuters inside the Long Bus
    const ceilingLight = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, busL * 0.85), cabinGlowMat);
    ceilingLight.position.set(0, tireR + 2.3, 0);
    bus.add(ceilingLight);

    const shirtMats = [
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }),
    ];
    const seatBackMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 });
    const paxHeadMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.65 });
    let paxIdx = 0;
    for (let sz = -4.5; sz <= 4.0; sz += 1.22) {
      [-0.82, 0.82].forEach((sx) => {
        const shirtMat = shirtMats[paxIdx % shirtMats.length];
        paxIdx++;
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.56, 0.08), seatBackMat);
        seatBack.position.set(sx, tireR + 1.44, sz - 0.16);
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.22), shirtMat);
        torso.position.set(sx, tireR + 1.45, sz);
        const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), shirtMat);
        shoulders.position.set(sx, tireR + 1.63, sz);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 8), paxHeadMat);
        neck.position.set(sx, tireR + 1.74, sz);
        const seatHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), paxHeadMat);
        seatHead.position.set(sx, tireR + 1.86, sz);
        bus.add(seatBack, torso, shoulders, neck, seatHead);
      });
    }

    // 5. Double-Folding Pneumatic Boarding Doors (Front & Mid-Coach)
    [3.8, -0.4].forEach((dz) => {
      const doorX = -busW / 2 - (doorsOpen ? 0.16 : 0.02);
      const doorFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.85, doorsOpen ? 0.45 : 1.15),
        yellowSafetyMat
      );
      doorFrame.position.set(doorX, tireR + 1.22, doorsOpen ? dz - 0.38 : dz);
      bus.add(doorFrame);

      if (doorsOpen) {
        // Illuminated Boarding Step-Well when docked at Oshodi BRT Station!
        const stepGlow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.75, 1.05), cabinGlowMat);
        stepGlow.position.set(-busW / 2 + 0.06, tireR + 1.2, dz);
        bus.add(stepGlow);
      }
    });

    // 6. Panoramic Curved Front Windshield, Framed Rear Coach Window, Oversized Coach Wing Mirrors & Digital LED Matrix Board
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.94, 1.28, 0.06), glassMat);
    windshield.position.set(0, tireR + 1.62, busL / 2 + 0.02);
    windshield.rotation.x = -0.1;
    const brtRearFrame = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.84, 0.96, 0.04), darkTrimMat);
    brtRearFrame.position.set(0, tireR + 1.76, -busL / 2 - 0.005);
    const brtRearGlass = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.78, 0.88, 0.06), glassMat);
    brtRearGlass.position.set(0, tireR + 1.76, -busL / 2 - 0.018);
    bus.add(windshield, brtRearFrame, brtRearGlass);

    // Front Digital LED Route Matrix Sign ("BRT 101 • OSHODI ➔ TBS / CMS")
    const frontLedTex = createSignboardTexture(routeText, 'LAMATA BRT • AIR CONDITIONED', '#0f172a');
    const ledSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.36, 0.08),
      new THREE.MeshStandardMaterial({ map: frontLedTex, roughness: 0.2 })
    );
    ledSign.position.set(0, tireR + busH - 0.02, busL / 2 + 0.03);
    bus.add(ledSign);

    // Oversized Bug-Eye Transit Coach Mirrors on Front A-Pillars
    [-busW / 2 - 0.18, busW / 2 + 0.18].forEach((mx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.35), darkTrimMat);
      arm.position.set(mx * 0.92, tireR + 2.05, busL / 2 + 0.15);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.16), brtBlueMat);
      pod.position.set(mx, tireR + 1.92, busL / 2 + 0.28);
      bus.add(arm, pod);
    });

    // Front Chrome LAMATA Grille & Nigerian Commercial Number Plate
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.06), darkTrimMat);
    frontGrille.position.set(0, tireR + 0.56, busL / 2 + 0.03);
    bus.add(frontGrille);

    const brtPlateTex = createLicensePlateTexture('BRT-101LA', 'COMMERCIAL');
    const brtPlateMat = new THREE.MeshStandardMaterial({ map: brtPlateTex, roughness: 0.3 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.04), brtPlateMat);
    plate.position.set(0, tireR + 0.24, busL / 2 + 0.04);
    const rearBrtPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.04), brtPlateMat);
    rearBrtPlate.position.set(0, tireR + 0.32, -busL / 2 - 0.03);
    rearBrtPlate.rotation.y = Math.PI;
    bus.add(plate, rearBrtPlate);

    // 7. 6 Heavy-Duty Coach Tires with Chrome Multi-Lug Hubs (Front Steer + Dual Rear Tandem Axles)
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.34, 18);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.48, tireR * 0.48, 0.36, 14);
    hubGeo.rotateZ(Math.PI / 2);

    const wheelZs = [
      busL / 2 - 2.05,  // Front axle
      -busL / 2 + 3.45, // Rear drive axle
      -busL / 2 + 1.95, // Rear tag axle
    ];

    wheelZs.forEach((wz) => {
      [-busW / 2 - 0.02, busW / 2 + 0.02].forEach((wx) => {
        const wheel = new THREE.Mesh(wheelGeo, tireMat);
        wheel.position.set(wx, tireR, wz);
        const hub = new THREE.Mesh(hubGeo, chromeMat);
        wheel.add(hub);
        bus.add(wheel);
      });
    });

    // 8. Quad LED Projector Headlights + DRL Bars, Amber Hazards & Vertical Rear LED Taillight Towers
    [-0.98, 0.98].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.06), headlightMat);
      hl.position.set(lx, tireR + 0.48, busL / 2 + 0.04);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.065), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      drl.position.set(lx, tireR + 0.36, busL / 2 + 0.045);
      bus.add(hl, drl);

      const blink = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), amberBlinkMat);
      blink.position.set(lx * 1.14, tireR + 0.68, busL / 2 + 0.04);
      bus.add(blink);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.06), taillightMat);
      tl.position.set(lx, tireR + 0.78, -busL / 2 - 0.03);
      bus.add(tl);
    });

    return bus;
  }

  // 3. LUXURY SUV (RANGE ROVER / G-WAGON / CR-V / PRADO)
  public createProceduralLuxurySUV(colorHex: number = 0x09090b): THREE.Group {
    const suv = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.14,
      metalness: 0.72,
      clearcoat: 0.92,
      clearcoatRoughness: 0.06,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x060913,
      roughness: 0.04,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.84,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.08, metalness: 0.96 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.84 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.48 });
    const discMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.86 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.45 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const drlMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const suvW = 2.12;
    const suvL = 4.94;
    const tireR = 0.42;

    // Sculpted Beveled SUV Silhouette (ExtrudeGeometry side profile rotated to face +Z)
    const suvShape = new THREE.Shape();
    suvShape.moveTo(-2.38, 0.44);
    suvShape.lineTo(2.38, 0.44);
    suvShape.lineTo(2.44, 0.98);
    suvShape.lineTo(2.26, 1.18);
    suvShape.lineTo(1.22, 1.24);
    suvShape.lineTo(0.56, 1.92);
    suvShape.lineTo(-1.72, 1.92);
    suvShape.lineTo(-2.06, 1.78);
    suvShape.lineTo(-2.36, 1.24);
    suvShape.lineTo(-2.44, 0.72);
    suvShape.closePath();

    const bodyWidthCore = suvW - 0.14;
    const suvBodyGeo = new THREE.ExtrudeGeometry(suvShape, {
      depth: bodyWidthCore,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.055,
      bevelSegments: 2,
    });
    suvBodyGeo.translate(0, 0, -bodyWidthCore / 2);
    suvBodyGeo.rotateY(-Math.PI / 2);
    const sculptedBody = new THREE.Mesh(suvBodyGeo, paintMat);
    suv.add(sculptedBody);

    // Sculpted Front Skid Plate, Running Boards & Chrome Beltline Trim
    const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.72, 0.14, 0.16), chromeMat);
    skidPlate.position.set(0, tireR + 0.06, suvL / 2 + 0.01);
    suv.add(skidPlate);

    [-suvW / 2 - 0.04, suvW / 2 + 0.04].forEach((rx) => {
      const stepBoard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, suvL * 0.56), darkTrimMat);
      stepBoard.position.set(rx, tireR + 0.06, 0);
      const stepTrim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, suvL * 0.52), chromeMat);
      stepTrim.position.set(rx, tireR + 0.08, 0);
      const beltChrome = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, suvL * 0.62), chromeMat);
      beltChrome.position.set(rx > 0 ? suvW / 2 - 0.01 : -suvW / 2 + 0.01, 1.26, -0.35);
      suv.add(stepBoard, stepTrim, beltChrome);
      [0.35, -0.52].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.18), chromeMat);
        handle.position.set(rx > 0 ? suvW / 2 + 0.01 : -suvW / 2 - 0.01, 1.12, hz);
        suv.add(handle);
      });
    });

    // Flared Wheel Arches
    const suvArchGeo = new THREE.CylinderGeometry(tireR + 0.09, tireR + 0.09, 0.15, 18, 1, false, 0, Math.PI);
    suvArchGeo.rotateZ(Math.PI / 2);
    [
      [-suvW / 2 - 0.01, 1.48],
      [suvW / 2 + 0.01, 1.48],
      [-suvW / 2 - 0.01, -1.48],
      [suvW / 2 + 0.01, -1.48],
    ].forEach(([ax, az]) => {
      const arch = new THREE.Mesh(suvArchGeo, darkTrimMat);
      arch.position.set(ax, tireR + 0.03, az);
      suv.add(arch);
    });

    // Side Tinted Greenhouse, Panoramic Sunroof & Wing Mirrors with LED Strip
    const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.91, 0.52, suvL * 0.54), glassMat);
    sideWindows.position.set(0, 1.56, -0.45);
    const sunroof = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.68, 0.035, suvL * 0.42), glassMat);
    sunroof.position.set(0, 1.98, -0.55);
    suv.add(sideWindows, sunroof);

    [-suvW / 2 - 0.07, suvW / 2 + 0.07].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.13), paintMat);
      mirror.position.set(mx, 1.32, 0.88);
      const mLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.03), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      mLed.position.set(mx, 1.32, 0.95);
      suv.add(mirror, mLed);
    });

    // Luxury Multi-Slat Chrome Grille & Central Crest
    const grille = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.68, 0.36, 0.1), darkTrimMat);
    grille.position.set(0, 0.92, suvL / 2 + 0.01);
    const gFrameTop = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.72, 0.04, 0.11), chromeMat);
    gFrameTop.position.set(0, 1.11, suvL / 2 + 0.015);
    const gFrameBot = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.72, 0.04, 0.11), chromeMat);
    gFrameBot.position.set(0, 0.73, suvL / 2 + 0.015);
    const gCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 16), chromeMat);
    gCrest.rotation.x = Math.PI / 2;
    gCrest.position.set(0, 0.92, suvL / 2 + 0.06);
    suv.add(grille, gFrameTop, gFrameBot, gCrest);
    [-0.45, -0.22, 0.22, 0.45].forEach((gx) => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.115), chromeMat);
      slat.position.set(gx, 0.92, suvL / 2 + 0.02);
      suv.add(slat);
    });

    // Brushed Chrome Roof Rails
    [-suvW * 0.4, suvW * 0.4].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, suvL * 0.52, 10), chromeMat);
      rail.rotateX(Math.PI / 2);
      rail.position.set(rx, 2.01, -0.56);
      suv.add(rail);
    });

    // Front & Rear Sloped Tinted Glass
    const ws = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.82, 0.72, 0.05), glassMat);
    ws.position.set(0, 1.56, 0.94);
    ws.rotation.x = -0.68;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.8, 0.56, 0.05), glassMat);
    rearGlass.position.set(0, 1.54, -2.18);
    rearGlass.rotation.x = 0.46;
    suv.add(ws, rearGlass);

    // 4 Twin-Spoke Diamond Alloys + Ventilated Discs & Red Calipers
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.29, 20);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.62, tireR * 0.62, 0.31, 16);
    hubGeo.rotateZ(Math.PI / 2);
    const discGeo = new THREE.CylinderGeometry(tireR * 0.5, tireR * 0.5, 0.05, 16);
    discGeo.rotateZ(Math.PI / 2);

    [
      [-suvW / 2 - 0.02, 1.48],
      [suvW / 2 + 0.02, 1.48],
      [-suvW / 2 - 0.02, -1.48],
      [suvW / 2 + 0.02, -1.48],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, tireR, wz);
      const hub = new THREE.Mesh(hubGeo, chromeMat);
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(wx > 0 ? -0.05 : 0.05, 0, 0);
      const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.09), caliperMat);
      cal.position.set(wx > 0 ? -0.06 : 0.06, 0.08, 0.09);
      wheel.add(hub, disc, cal);
      for (let s = 0; s < 6; s++) {
        const ang = (s * Math.PI * 2) / 6;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, tireR * 0.44), darkTrimMat);
        spk.position.set(0, Math.cos(ang) * tireR * 0.34, Math.sin(ang) * tireR * 0.34);
        spk.rotation.x = -ang;
        wheel.add(spk);
      }
      suv.add(wheel);
    });

    // Rear Diffuser + Quad Chrome Exhaust Tips
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.88, 0.14, 0.12), darkTrimMat);
    diffuser.position.set(0, tireR + 0.08, -suvL / 2 - 0.01);
    suv.add(diffuser);
    [-0.7, -0.54, 0.54, 0.7].forEach((ex) => {
      const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), chromeMat);
      exPipe.rotateX(Math.PI / 2);
      exPipe.position.set(ex, tireR + 0.08, -suvL / 2 - 0.06);
      suv.add(exPipe);
    });

    // Nigerian Stamped Plates + Quad LED Headlights, DRLs & Full-Width OLED Taillight Bar
    const suvPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('EKY-772JG', 'PRIVATE'),
      roughness: 0.3,
    });
    const suvFPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), suvPlateMat);
    suvFPlate.position.set(0, tireR + 0.22, suvL / 2 + 0.05);
    const suvRPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), suvPlateMat);
    suvRPlate.position.set(0, tireR + 0.34, -suvL / 2 - 0.01);
    suvRPlate.rotation.y = Math.PI;
    suv.add(suvFPlate, suvRPlate);

    [-0.76, 0.76].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.06), headlightMat);
      hl.position.set(lx, 1.0, suvL / 2 + 0.02);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.026, 0.065), drlMat);
      drl.position.set(lx, 0.9, suvL / 2 + 0.025);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), taillightMat);
      tl.position.set(lx, 1.14, -suvL / 2 + 0.01);
      suv.add(hl, drl, tl);
    });
    const suvLightBar = new THREE.Mesh(new THREE.BoxGeometry(suvW * 0.84, 0.04, 0.05), taillightMat);
    suvLightBar.position.set(0, 1.14, -suvL / 2 + 0.01);
    suv.add(suvLightBar);

    return suv;
  }

  // 4. EXECUTIVE LUXURY SEDAN / COUPE (MERCEDES E-CLASS / S-CLASS / LEXUS ES)
  public createProceduralLuxuryCar(colorHex: number = 0x1e3a8a): THREE.Group {
    const car = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.12,
      metalness: 0.78,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x050812,
      roughness: 0.04,
      metalness: 0.28,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.84,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.08, metalness: 0.96 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42 });
    const discMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.86 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.55 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const drlMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const carW = 1.98;
    const carL = 4.82;
    const tireR = 0.35;

    // Sculpted Beveled Executive Coupe-Sedan Silhouette (ExtrudeGeometry side profile)
    const sedanShape = new THREE.Shape();
    sedanShape.moveTo(-2.34, 0.34);
    sedanShape.lineTo(2.34, 0.34);
    sedanShape.lineTo(2.41, 0.7);
    sedanShape.lineTo(2.22, 0.88);
    sedanShape.lineTo(1.06, 0.94);
    sedanShape.lineTo(0.32, 1.44);
    sedanShape.lineTo(-1.02, 1.44);
    sedanShape.lineTo(-1.82, 1.0);
    sedanShape.lineTo(-2.32, 0.94);
    sedanShape.lineTo(-2.38, 0.56);
    sedanShape.closePath();

    const bodyWidthCore = carW - 0.12;
    const sedanGeo = new THREE.ExtrudeGeometry(sedanShape, {
      depth: bodyWidthCore,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    sedanGeo.translate(0, 0, -bodyWidthCore / 2);
    sedanGeo.rotateY(-Math.PI / 2);
    const sculptedSedan = new THREE.Mesh(sedanGeo, paintMat);
    car.add(sculptedSedan);

    // Chrome Diamond Front Grille, Hood Star Emblem & Lower AMG Aero Splitter
    const grille = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.54, 0.24, 0.07), darkMat);
    grille.position.set(0, 0.65, carL / 2 + 0.02);
    const grilleChrome = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.56, 0.035, 0.08), chromeMat);
    grilleChrome.position.set(0, 0.78, carL / 2 + 0.025);
    const grilleWing = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.5, 0.03, 0.085), chromeMat);
    grilleWing.position.set(0, 0.65, carL / 2 + 0.03);
    const starBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 16), chromeMat);
    starBadge.rotation.x = Math.PI / 2;
    starBadge.position.set(0, 0.65, carL / 2 + 0.055);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.98, 0.05, 0.16), chromeMat);
    splitter.position.set(0, tireR + 0.04, carL / 2 + 0.05);
    car.add(grille, grilleChrome, grilleWing, starBadge, splitter);

    // Panoramic Sunroof Glass, Side Greenhouse, Chrome DLO Trim, Door Handles & Wing Mirrors
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.88, 0.36, carL * 0.45), glassMat);
    sideWin.position.set(0, 1.15, -0.34);
    const sunroof = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.68, 0.03, carL * 0.32), glassMat);
    sunroof.position.set(0, 1.49, -0.34);
    car.add(sideWin, sunroof);

    [-carW / 2 - 0.01, carW / 2 + 0.01].forEach((sx) => {
      const beltChrome = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, carL * 0.54), chromeMat);
      beltChrome.position.set(sx > 0 ? carW / 2 - 0.01 : -carW / 2 + 0.01, 0.95, -0.34);
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, carL * 0.58), darkMat);
      skirt.position.set(sx, tireR + 0.04, 0);
      car.add(beltChrome, skirt);
      [0.25, -0.52].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.028, 0.16), chromeMat);
        handle.position.set(sx, 0.84, hz);
        car.add(handle);
      });
    });

    [-carW / 2 - 0.06, carW / 2 + 0.06].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.12), paintMat);
      mirror.position.set(mx, 0.98, 0.72);
      const mLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.03), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      mLed.position.set(mx, 0.98, 0.79);
      car.add(mirror, mLed);
    });

    // Subtle AMG Trunk Lip Spoiler
    const lip = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.045, 0.14), darkMat);
    lip.position.set(0, 1.0, -carL / 2 + 0.14);
    car.add(lip);

    // Front & Rear Sloped Windshields
    const ws = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, 0.64, 0.04), glassMat);
    ws.position.set(0, 1.18, 0.7);
    ws.rotation.x = -0.82;
    const rw = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, 0.66, 0.04), glassMat);
    rw.position.set(0, 1.2, -1.42);
    rw.rotation.x = 0.95;
    car.add(ws, rw);

    // 4 Twin-Spoke Alloy Wheels + Ventilated Discs & Gold Calipers
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.25, 20);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.64, tireR * 0.64, 0.27, 16);
    hubGeo.rotateZ(Math.PI / 2);
    const discGeo = new THREE.CylinderGeometry(tireR * 0.52, tireR * 0.52, 0.045, 16);
    discGeo.rotateZ(Math.PI / 2);

    [
      [-carW / 2 - 0.01, 1.44],
      [carW / 2 + 0.01, 1.44],
      [-carW / 2 - 0.01, -1.44],
      [carW / 2 + 0.01, -1.44],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, tireR, wz);
      const hub = new THREE.Mesh(hubGeo, chromeMat);
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(wx > 0 ? -0.04 : 0.04, 0, 0);
      const cal = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.08), caliperMat);
      cal.position.set(wx > 0 ? -0.05 : 0.05, 0.07, 0.08);
      wheel.add(hub, disc, cal);
      for (let s = 0; s < 7; s++) {
        const ang = (s * Math.PI * 2) / 7;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, tireR * 0.44), darkMat);
        spk.position.set(0, Math.cos(ang) * tireR * 0.35, Math.sin(ang) * tireR * 0.35);
        spk.rotation.x = -ang;
        wheel.add(spk);
      }
      car.add(wheel);
    });

    // Stamped Plates + Twin Projector LEDs + DRL Blades + Continuous OLED Taillight Bar
    const sedPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('AAA-819FX', 'PRIVATE'),
      roughness: 0.3,
    });
    const sedFPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.025), sedPlateMat);
    sedFPlate.position.set(0, tireR + 0.16, carL / 2 + 0.04);
    const sedRPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.025), sedPlateMat);
    sedRPlate.position.set(0, tireR + 0.28, -carL / 2 - 0.01);
    sedRPlate.rotation.y = Math.PI;
    car.add(sedFPlate, sedRPlate);

    [-0.72, 0.72].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.05), headlightMat);
      hl.position.set(lx, 0.76, carL / 2 + 0.02);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.055), drlMat);
      drl.position.set(lx, 0.69, carL / 2 + 0.025);
      car.add(hl, drl);
    });

    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.88, 0.065, 0.05), taillightMat);
    tailBar.position.set(0, 0.84, -carL / 2 + 0.02);
    car.add(tailBar);

    // Rear Diffuser + Quad Chrome Exhaust Tips
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.12, 0.12), darkMat);
    diffuser.position.set(0, tireR + 0.06, -carL / 2 - 0.01);
    car.add(diffuser);
    [-0.6, -0.46, 0.46, 0.6].forEach((ex) => {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.14, 10), chromeMat);
      exhaust.rotateX(Math.PI / 2);
      exhaust.position.set(ex, tireR + 0.08, -carL / 2 - 0.05);
      car.add(exhaust);
    });

    return car;
  }

  // 5. DISPATCH BIKE (OKADA / COURIER RIDER WITH ARTICULATED HUMAN + VISOR HELMET + BRANDED BOX)
  public createProceduralDispatchBike(boxColor: number = 0xea580c, brand: string = 'CHOWDECK'): THREE.Group {
    const bike = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.2 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.1, metalness: 0.95 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.24, metalness: 0.15 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const wheelR = 0.32;

    // Bike Frame spine & Fuel Tank
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.4), frameMat);
    frame.position.set(0, wheelR + 0.22, 0);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.46), boxMat);
    tank.position.set(0, wheelR + 0.45, 0.32);
    bike.add(frame, tank);

    // Front Fork & Mudguard
    [-0.08, 0.08].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8), chromeMat);
      fork.position.set(fx, wheelR + 0.32, 0.78);
      fork.rotation.x = -0.3;
      bike.add(fork);
    });
    const fender = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.38), frameMat);
    fender.position.set(0, wheelR + 0.34, 0.9);
    bike.add(fender);

    // Engine block & exhaust pipe
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.45), chromeMat);
    engine.position.set(0, wheelR + 0.12, 0.05);
    bike.add(engine);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95), chromeMat);
    exhaust.rotateX(Math.PI / 2);
    exhaust.position.set(0.2, wheelR + 0.08, -0.35);
    bike.add(exhaust);

    // Two Alloy-Spoked Wheels (Front & Rear)
    const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.1, 18);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wheelR * 0.64, wheelR * 0.64, 0.11, 14);
    rimGeo.rotateZ(Math.PI / 2);

    [0.92, -0.78].forEach((wz) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(0, wheelR, wz);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      wheel.add(rim);
      bike.add(wheel);
    });

    // Handlebars & Mirrors
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75), chromeMat);
    bar.rotateZ(Math.PI / 2);
    bar.position.set(0, wheelR + 0.65, 0.65);
    bike.add(bar);

    // Front Headlight
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), headlightMat);
    hl.rotateX(Math.PI / 2);
    hl.position.set(0, wheelR + 0.58, 0.95);
    bike.add(hl);

    // Articulated Stylized Courier Rider wearing High-Vis Vest & Helmet Visor
    const courierRider = buildStylizedHuman({
      topColor: 0x22c55e,
      accentColor: 0xfacc15,
      pantsColor: 0x0f172a,
      hairStyle: 'BEANIE',
      hairColor: 0xfacc15,
      seated: true,
      scale: 0.78,
      lightweight: true,
    });
    courierRider.position.set(0, wheelR + 0.16, 0.02);
    courierRider.rotation.x = 0.14;
    bike.add(courierRider);

    // Helmet Outer Shell + Tinted Visor over Rider's Head
    const helmetShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.18, metalness: 0.25 })
    );
    helmetShell.position.set(0, wheelR + 1.15, 0.14);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.09, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.08, metalness: 0.6 })
    );
    visor.position.set(0, wheelR + 1.14, 0.27);
    bike.add(helmetShell, visor);

    // Large Insulated Branded Delivery Courier Box on Rear Luggage Rack
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), boxMat);
    box.position.set(0, wheelR + 0.75, -0.65);
    const boxLid = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.07, 0.65), frameMat);
    boxLid.position.set(0, wheelR + 1.06, -0.65);
    const brandTex = createSignboardTexture(brand || 'CHOWDECK', 'EXPRESS', '#0f172a');
    const sideLabel = new THREE.Mesh(
      new THREE.BoxGeometry(0.70, 0.24, 0.44),
      new THREE.MeshStandardMaterial({ map: brandTex, roughness: 0.35 })
    );
    sideLabel.position.set(0, wheelR + 0.78, -0.65);
    bike.add(box, boxLid, sideLabel);

    // Tail light under box
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), taillightMat);
    tl.position.set(0, wheelR + 0.42, -0.92);
    bike.add(tl);

    return bike;
  }

  // 6. POLICE PATROL CAR (LAGOS RAPID RESPONSE SQUAD - RRS)
  public createProceduralPoliceCar(): THREE.Group {
    const police = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.16, metalness: 0.4 });
    const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x050812, roughness: 0.05, transparent: true, opacity: 0.74 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.1, metalness: 0.95 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const carW = 1.95;
    const carL = 4.6;
    const tireR = 0.38;

    // Body, Front Push-Bumper Bar & Cabin
    const body = new THREE.Mesh(new THREE.BoxGeometry(carW, 0.52, carL), whiteMat);
    body.position.set(0, tireR + 0.32, 0);
    police.add(body);

    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.12), darkTrimMat);
    pushBar.position.set(0, tireR + 0.32, carL / 2 + 0.08);
    police.add(pushBar);

    // Police Blue Side Stripes
    [-carW / 2 - 0.01, carW / 2 + 0.01].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, carL * 0.92), blueStripeMat);
      stripe.position.set(sx, tireR + 0.34, 0);
      police.add(stripe);
    });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.82, 0.54, carL * 0.52), whiteMat);
    cabin.position.set(0, tireR + 0.77, -0.15);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.84, 0.40, carL * 0.45), glassMat);
    sideGlass.position.set(0, tireR + 0.78, -0.15);
    police.add(cabin, sideGlass);

    [-carW / 2 - 0.05, carW / 2 + 0.05].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.10), blueStripeMat);
      mirror.position.set(mx, tireR + 0.62, 0.72);
      police.add(mirror);
    });

    // Windshields (Front & Rear Framed Back Glass)
    const ws = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, 0.52, 0.04), glassMat);
    ws.position.set(0, tireR + 0.74, 0.92);
    ws.rotation.x = -0.35;
    const polRearFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.8, 0.5, 0.03), darkTrimMat);
    polRearFrame.position.set(0, tireR + 0.76, -1.24);
    polRearFrame.rotation.x = 0.35;
    const polRearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.74, 0.44, 0.05), glassMat);
    polRearGlass.position.set(0, tireR + 0.76, -1.255);
    polRearGlass.rotation.x = 0.35;
    police.add(ws, polRearFrame, polRearGlass);

    // ROOF EMERGENCY STROBE LIGHTBAR (Flashing Red & Blue)
    const lightbarBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.22), chromeMat);
    lightbarBase.position.set(0, tireR + 1.07, -0.15);
    police.add(lightbarBase);

    const blueStrobe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
    blueStrobe.position.set(-0.24, tireR + 1.14, -0.15);
    police.add(blueStrobe);

    const redStrobe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    redStrobe.position.set(0.24, tireR + 1.14, -0.15);
    police.add(redStrobe);

    // 4 Protruding Tyres with Bright Alloy Rims & Center Hubs (clearly visible day & night)
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.28, 18);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(tireR * 0.62, tireR * 0.62, 0.3, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.24, tireR * 0.24, 0.315, 10);
    hubGeo.rotateZ(Math.PI / 2);
    const wheelRubberMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.75, metalness: 0.08 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.8 });

    [
      [-carW / 2 - 0.06, 1.38],
      [carW / 2 + 0.06, 1.38],
      [-carW / 2 - 0.06, -1.38],
      [carW / 2 + 0.06, -1.38],
    ].forEach(([wx, wz]) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, tireR, wz);
      wheelGroup.add(
        new THREE.Mesh(wheelGeo, wheelRubberMat),
        new THREE.Mesh(rimGeo, chromeMat),
        new THREE.Mesh(hubGeo, hubMat)
      );
      police.add(wheelGroup);
    });

    // NPF Police Plates & Lights
    const polPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('NPF-492LS', 'POLICE'),
      roughness: 0.3,
    });
    const polFPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), polPlateMat);
    polFPlate.position.set(0, tireR + 0.17, carL / 2 + 0.035);
    const polRPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.025), polPlateMat);
    polRPlate.position.set(0, tireR + 0.25, -carL / 2 - 0.03);
    polRPlate.rotation.y = Math.PI;
    police.add(polFPlate, polRPlate);

    [-0.7, 0.7].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.05), headlightMat);
      hl.position.set(lx, tireR + 0.4, carL / 2 + 0.02);
      police.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), taillightMat);
      tl.position.set(lx, tireR + 0.42, -carL / 2 - 0.02);
      police.add(tl);
    });

    police.userData.lightBarL = blueStrobe;
    police.userData.lightBarR = redStrobe;
    police.scale.set(1.1, 1.12, 1.08);

    return police;
  }

  // 6b. LASTMA PURSUIT INTERCEPTOR VEHICLE (CREAM & WINE WITH FLASHING RED/BLUE SIREN BAR)
  private createLastmaPursuitCar(): THREE.Group {
    const car = new THREE.Group();
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.24, metalness: 0.2 });
    const wineMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.28, metalness: 0.28 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x050812, roughness: 0.05, transparent: true, opacity: 0.78 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.12, metalness: 0.9 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const carW = 2.0;
    const carL = 4.65;
    const tireR = 0.38;

    const body = new THREE.Mesh(new THREE.BoxGeometry(carW, 0.54, carL), creamMat);
    body.position.set(0, tireR + 0.32, 0);
    car.add(body);

    // Hood & Trunk LASTMA Wine accents
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.96, 0.05, 1.25), wineMat);
    hoodStripe.position.set(0, tireR + 0.6, carL * 0.31);
    car.add(hoodStripe);

    [-carW / 2 - 0.015, carW / 2 + 0.015].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, carL * 0.94), wineMat);
      stripe.position.set(sx, tireR + 0.34, 0);
      car.add(stripe);
    });

    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 0.12), darkTrimMat);
    pushBar.position.set(0, tireR + 0.32, carL / 2 + 0.08);
    car.add(pushBar);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.84, 0.54, carL * 0.52), wineMat);
    cabin.position.set(0, tireR + 0.78, -0.15);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.86, 0.38, carL * 0.45), glassMat);
    sideGlass.position.set(0, tireR + 0.78, -0.15);
    car.add(cabin, sideGlass);

    const ws = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.78, 0.52, 0.04), glassMat);
    ws.position.set(0, tireR + 0.74, 0.92);
    ws.rotation.x = -0.35;
    const lastmaRearFrame = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.8, 0.5, 0.03), darkTrimMat);
    lastmaRearFrame.position.set(0, tireR + 0.76, -1.24);
    lastmaRearFrame.rotation.x = 0.35;
    const lastmaRearGlass = new THREE.Mesh(new THREE.BoxGeometry(carW * 0.74, 0.44, 0.05), glassMat);
    lastmaRearGlass.position.set(0, tireR + 0.76, -1.255);
    lastmaRearGlass.rotation.x = 0.35;
    car.add(ws, lastmaRearFrame, lastmaRearGlass);

    // Flashing roof siren lightbar
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.07, 0.24), chromeMat);
    barBase.position.set(0, tireR + 1.09, -0.15);
    car.add(barBase);

    const lightBarL = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    lightBarL.position.set(-0.27, tireR + 1.18, -0.15);
    const lightBarR = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    lightBarR.position.set(0.27, tireR + 1.18, -0.15);
    car.add(lightBarL, lightBarR);

    // 4 spinning wheels
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.28, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(tireR * 0.6, tireR * 0.6, 0.3, 14);
    rimGeo.rotateZ(Math.PI / 2);
    const wheelRubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
    const wheels: THREE.Group[] = [];
    [
      [-carW / 2 - 0.06, 1.4],
      [carW / 2 + 0.06, 1.4],
      [-carW / 2 - 0.06, -1.4],
      [carW / 2 + 0.06, -1.4],
    ].forEach(([wx, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, tireR, wz);
      wg.add(new THREE.Mesh(wheelGeo, wheelRubberMat), new THREE.Mesh(rimGeo, chromeMat));
      car.add(wg);
      wheels.push(wg);
    });

    const plateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('LAS-911TM', 'POLICE'),
      roughness: 0.3,
    });
    const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.03), plateMat);
    fPlate.position.set(0, tireR + 0.16, carL / 2 + 0.03);
    const rPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.03), plateMat);
    rPlate.position.set(0, tireR + 0.26, -carL / 2 - 0.03);
    rPlate.rotation.y = Math.PI;
    car.add(fPlate, rPlate);

    [-0.72, 0.72].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.06), headlightMat);
      hl.position.set(lx, tireR + 0.4, carL / 2 + 0.025);
      car.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), taillightMat);
      tl.position.set(lx, tireR + 0.42, -carL / 2 - 0.025);
      car.add(tl);
    });

    car.userData.lightBarL = lightBarL;
    car.userData.lightBarR = lightBarR;
    car.userData.wheels = wheels;
    return car;
  }

  public setLastmaChaseActive(active: boolean) {
    const next = Boolean(active);
    if (next && !this.lastmaPursuitActive && this.busRoot) {
      const bx = Number.isFinite(this.busRoot.position.x) ? this.busRoot.position.x : -7.0;
      const bz = Number.isFinite(this.busRoot.position.z) ? this.busRoot.position.z : 0;
      this.lastmaPursuitPosX = THREE.MathUtils.clamp(bx, -12.0, 175.0);
      this.lastmaPursuitPosZ = bz - 16.5;
      this.lastmaPursuitYaw = this.busHeadingYaw;
    }
    this.lastmaPursuitActive = next;
    if (this.lastmaPursuitCar) {
      this.lastmaPursuitCar.visible = next;
    }
  }

  // 7. CIVILIAN COMMUTER SEDAN
  public createProceduralSedan(colorHex: number = 0x2563eb): THREE.Group {
    return this.createProceduralLuxuryCar(colorHex);
  }

  // 7b. LASTMA HEAVY-DUTY TOW TRUCK (WINE & CREAM WITH REAR TOW CRANE BOOM)
  public createLastmaTowTruck(): THREE.Group {
    const truck = new THREE.Group();
    const wineMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.28, metalness: 0.28 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
    const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, transparent: true, opacity: 0.75 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const yellowHazardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const amberBeaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });

    const truckW = 2.4;
    const truckL = 6.8;
    const tireR = 0.48;

    // Chassis frame
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(truckW * 0.9, 0.45, truckL), darkFrameMat);
    chassis.position.set(0, tireR + 0.25, 0);
    truck.add(chassis);

    // Front Cab (LASTMA Wine color) + Chrome Grille + Headlights + Side Mirrors
    const cab = new THREE.Mesh(new THREE.BoxGeometry(truckW, 1.45, 2.4), wineMat);
    cab.position.set(0, tireR + 1.05, 1.9);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.08), chromeMat);
    grille.position.set(0, tireR + 0.65, 3.12);
    truck.add(cab, grille);

    [-0.9, 0.9].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), hlMat);
      hl.position.set(hx, tireR + 0.62, 3.12);
      truck.add(hl);
    });
    [-truckW / 2 - 0.12, truckW / 2 + 0.12].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.1), darkFrameMat);
      m.position.set(mx, tireR + 1.35, 2.85);
      truck.add(m);
    });

    // Cream Side Stripes on Cab Doors ("LASTMA TOW UNIT")
    [-truckW / 2 - 0.01, truckW / 2 + 0.01].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 2.2), creamMat);
      stripe.position.set(sx, tireR + 1.05, 1.9);
      truck.add(stripe);
    });

    // Front Windshield & Rear Cab Window
    const ws = new THREE.Mesh(new THREE.BoxGeometry(truckW * 0.88, 0.72, 0.05), glassMat);
    ws.position.set(0, tireR + 1.35, 3.12);
    const towRearWin = new THREE.Mesh(new THREE.BoxGeometry(truckW * 0.76, 0.56, 0.05), glassMat);
    towRearWin.position.set(0, tireR + 1.35, 0.69);
    truck.add(ws, towRearWin);

    // Amber Rotating Warning Beacon on Cab Roof
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.25, 12), amberBeaconMat);
    beacon.position.set(0, tireR + 1.9, 1.9);
    truck.add(beacon);

    // Rear Flatbed Tow Platform (Steel diamond plate)
    const bed = new THREE.Mesh(new THREE.BoxGeometry(truckW, 0.22, 4.2), darkFrameMat);
    bed.position.set(0, tireR + 0.55, -1.2);
    truck.add(bed);

    // Heavy Tow Crane Boom & Winch
    const boomPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.8, 10), yellowHazardMat);
    boomPost.position.set(0, tireR + 1.4, -0.6);
    truck.add(boomPost);

    const boomArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 2.8), yellowHazardMat);
    boomArm.rotation.x = -0.45;
    boomArm.position.set(0, tireR + 2.0, -1.8);
    truck.add(boomArm);

    // Tow Cable & Hook
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 12, Math.PI * 1.5), chromeMat);
    hook.position.set(0, tireR + 1.1, -3.1);
    truck.add(hook);

    // Wheels (6 wheels: 2 front, 4 rear duals) with Chrome Hubs
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.32, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.48, tireR * 0.48, 0.34, 12);
    hubGeo.rotateZ(Math.PI / 2);
    [
      [-truckW / 2, 2.0],
      [truckW / 2, 2.0],
      [-truckW / 2, -1.2],
      [truckW / 2, -1.2],
      [-truckW / 2, -2.3],
      [truckW / 2, -2.3],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, tireR, wz);
      wheel.add(new THREE.Mesh(hubGeo, chromeMat));
      truck.add(wheel);
    });

    return truck;
  }

  // 8. PROCEDURAL DANFO BUS (RIVAL TRANSPORTER)
  public createProceduralDanfo(colorHex: number = 0xfacc15, slogan: string = 'No King as God'): THREE.Group {
    const bus = new THREE.Group();
    const yellowMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.2, metalness: 0.22 });
    const blackStripeMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0c192c, roughness: 0.05, transparent: true, opacity: 0.62 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.9 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const tireR = 0.36;
    const bodyW = 2.18;
    const bodyL = 4.9;
    const bodyH = 1.08;
    const cabinH = 0.86;

    // Lower van body & bumpers + Wheel Arch Flares
    const lower = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), yellowMat);
    lower.position.set(0, tireR + bodyH / 2 + 0.04, 0);
    bus.add(lower);

    const archGeo = new THREE.CylinderGeometry(tireR + 0.07, tireR + 0.07, 0.12, 14, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    [
      [-bodyW / 2 - 0.01, 1.45],
      [bodyW / 2 + 0.01, 1.45],
      [-bodyW / 2 - 0.01, -1.45],
      [bodyW / 2 + 0.01, -1.45],
    ].forEach(([ax, az]) => {
      const arch = new THREE.Mesh(archGeo, darkMat);
      arch.position.set(ax, tireR + 0.04, az);
      bus.add(arch);
    });

    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.08, 0.2, 0.22), darkMat);
    fBumper.position.set(0, tireR + 0.14, bodyL / 2 + 0.06);
    const rBumper = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.08, 0.2, 0.22), darkMat);
    rBumper.position.set(0, tireR + 0.14, -bodyL / 2 - 0.06);
    bus.add(fBumper, rBumper);

    // Front radiator grille with chrome emblem & louvers
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.76, 0.34, 0.06), darkMat);
    grille.position.set(0, tireR + 0.52, bodyL / 2 + 0.02);
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14), chromeMat);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(0, tireR + 0.52, bodyL / 2 + 0.06);
    bus.add(grille, emblem);

    // Iconic twin matte-black Danfo stripes
    [-0.12, 0.14].forEach((sy) => {
      const stripeWrap = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.11, bodyL + 0.02), blackStripeMat);
      stripeWrap.position.set(0, tireR + bodyH / 2 + sy, 0);
      bus.add(stripeWrap);
    });

    // Upper high roof cabin, side windows & wing mirrors
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.96, cabinH, bodyL * 0.94), yellowMat);
    cabin.position.set(0, tireR + bodyH + cabinH / 2, -0.04);
    bus.add(cabin);

    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.98, 0.62, bodyL * 0.82), glassMat);
    sideWin.position.set(0, tireR + bodyH + 0.42, -0.05);
    bus.add(sideWin);

    [-bodyW / 2 - 0.08, bodyW / 2 + 0.08].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.09), darkMat);
      m.position.set(mx, tireR + bodyH + 0.3, bodyL * 0.4);
      bus.add(m);
    });

    // Front windshield & Rear Tailgate Back Glass
    const ws = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.9, 0.72, 0.06), glassMat);
    ws.position.set(0, tireR + bodyH + 0.38, bodyL * 0.47);
    ws.rotation.x = -0.22;
    const danfoRearFrame = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.84, 0.62, 0.04), darkMat);
    danfoRearFrame.position.set(0, tireR + bodyH + 0.42, -bodyL * 0.475);
    const danfoRearGlass = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.76, 0.54, 0.06), glassMat);
    danfoRearGlass.position.set(0, tireR + bodyH + 0.42, -bodyL * 0.485);
    bus.add(ws, danfoRearFrame, danfoRearGlass);

    // Roof Slogan Lightbox & Luggage Rack
    const signTex = createSignboardTexture((slogan || 'NO KING AS GOD').toUpperCase(), 'OSHODI ➔ CMS EXPRESS', '#ca8a04');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.25 })
    );
    sign.position.set(0, tireR + bodyH + cabinH + 0.1, 1.55);
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 2.8), chromeMat);
    rack.position.set(0, tireR + bodyH + cabinH + 0.08, -0.25);
    bus.add(sign, rack);

    // Chrome Exhaust Tip
    const exTip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 10), chromeMat);
    exTip.rotation.x = Math.PI / 2;
    exTip.position.set(-0.78, tireR + 0.04, -bodyL / 2 - 0.1);
    bus.add(exTip);

    // 4 Chrome-Hubbed Wheels
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.24, 20);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.56, tireR * 0.56, 0.26, 16);
    hubGeo.rotateZ(Math.PI / 2);
    [
      [-bodyW / 2 - 0.02, 1.45],
      [bodyW / 2 + 0.02, 1.45],
      [-bodyW / 2 - 0.02, -1.45],
      [bodyW / 2 + 0.02, -1.45],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, tireR, wz);
      const hub = new THREE.Mesh(hubGeo, chromeMat);
      wheel.add(hub);
      bus.add(wheel);
    });

    // Stamped Lagos Commercial Plates, Round Headlights & Rear Taillights
    const procDanfoPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('LSD-528XA', 'COMMERCIAL'),
      roughness: 0.3,
    });
    const procDanfoFPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.025), procDanfoPlateMat);
    procDanfoFPlate.position.set(0, tireR + 0.24, bodyL / 2 + 0.18);
    const procDanfoRPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.025), procDanfoPlateMat);
    procDanfoRPlate.position.set(0, tireR + 0.24, -bodyL / 2 - 0.18);
    procDanfoRPlate.rotation.y = Math.PI;
    bus.add(procDanfoFPlate, procDanfoRPlate);

    [-0.76, 0.76].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(lx, tireR + 0.52, bodyL / 2 + 0.03);
      bus.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.05), taillightMat);
      tl.position.set(lx, tireR + 0.5, -bodyL / 2 - 0.02);
      bus.add(tl);
    });

    return bus;
  }

  // 9. HEAVY 18-WHEELER ARTICULATED CONTAINER TRAILER (APAPA FREIGHT / DANGOTE HAULAGE)
  public createProceduralEighteenWheeler(
    cabColorHex: number = 0xb91c1c,
    containerColorHex: number = 0xe2e8f0,
    haulLabel: string = 'DANGOTE LOGISTICS • LAGOS'
  ): THREE.Group {
    const rig = new THREE.Group();
    const cabMat = new THREE.MeshStandardMaterial({ color: cabColorHex, roughness: 0.35, metalness: 0.4 });
    const containerMat = new THREE.MeshStandardMaterial({ color: containerColorHex, roughness: 0.55, metalness: 0.2 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.9 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.88 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, transparent: true, opacity: 0.78 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    const tireR = 0.52;
    const width = 2.58;

    // Tractor chassis + Front cab positioned forward (+Z: 3.1 to 6.8)
    const tractorChassis = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 5.2), frameMat);
    tractorChassis.position.set(0, tireR + 0.18, 4.3);
    const sleeperCab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 2.35, 2.8), cabMat);
    sleeperCab.position.set(0, tireR + 1.52, 5.4);
    const engineHood = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 1.35, 1.4), cabMat);
    engineHood.position.set(0, tireR + 1.02, 6.7);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.65, 1.0, 0.08), chromeMat);
    grille.position.set(0, tireR + 0.98, 7.42);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.32, 0.25), chromeMat);
    bumper.position.set(0, tireR + 0.22, 7.42);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.76, 0.06), glassMat);
    ws.position.set(0, tireR + 2.15, 6.82);
    const rearCabWin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.54, 0.06), glassMat);
    rearCabWin.position.set(0, tireR + 2.15, 3.99);
    rig.add(tractorChassis, sleeperCab, engineHood, grille, bumper, ws, rearCabWin);

    // Chrome dual exhaust stacks behind sleeper cab
    [-1.12, 1.12].forEach((sx) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 10), chromeMat);
      stack.position.set(sx, tireR + 2.1, 4.05);
      rig.add(stack);
    });

    // Articulated 40ft Container Trailer (-Z: -7.4 to +3.6)
    const trailerBed = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, 11.2), frameMat);
    trailerBed.position.set(0, tireR + 0.66, -1.8);
    const container = new THREE.Mesh(new THREE.BoxGeometry(width, 2.55, 11.1), containerMat);
    container.position.set(0, tireR + 2.08, -1.8);
    rig.add(trailerBed, container);

    // Side Container Fleet Signboard
    const sideSignTex = createSignboardTexture(haulLabel, 'HEAVY HAULAGE • KEEP CLEAR', '#1e293b');
    [-width / 2 - 0.02, width / 2 + 0.02].forEach((sx) => {
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.95, 7.2),
        new THREE.MeshStandardMaterial({ map: sideSignTex, roughness: 0.45 })
      );
      banner.position.set(sx, tireR + 2.1, -1.8);
      rig.add(banner);
    });

    // Multi-Axle Wheel Sets (1 front steer + 2 drive axles + 2 trailer axles = 10 wheel stations / 18-wheeler)
    const outerWheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.34, 16);
    outerWheelGeo.rotateZ(Math.PI / 2);
    const dualWheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.62, 16);
    dualWheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.45, tireR * 0.45, 0.66, 12);
    hubGeo.rotateZ(Math.PI / 2);

    [6.6].forEach((wz) => {
      [-width / 2 + 0.04, width / 2 - 0.04].forEach((wx) => {
        const w = new THREE.Mesh(outerWheelGeo, tireMat);
        w.position.set(wx, tireR, wz);
        rig.add(w);
      });
    });
    [3.8, 2.55, -5.0, -6.25].forEach((wz) => {
      [-width / 2 + 0.08, width / 2 - 0.08].forEach((wx) => {
        const w = new THREE.Mesh(dualWheelGeo, tireMat);
        w.position.set(wx, tireR, wz);
        w.add(new THREE.Mesh(hubGeo, chromeMat));
        rig.add(w);
      });
    });

    // Headlights, Roof Clearance Amber Lamps & Rear Trailer Taillights
    [-0.95, 0.95].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.06), headlightMat);
      hl.position.set(lx, tireR + 0.6, 7.43);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.06), taillightMat);
      tl.position.set(lx, tireR + 0.65, -7.42);
      const roofAmber = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), amberMat);
      roofAmber.position.set(lx * 0.85, tireR + 2.74, 6.72);
      rig.add(hl, tl, roofAmber);
    });

    return rig;
  }

  // 10. HEAVY SAND TIPPER / CONSTRUCTION DUMP TRUCK
  public createProceduralSandTipper(cabColorHex: number = 0x0369a1): THREE.Group {
    const tipper = new THREE.Group();
    const cabMat = new THREE.MeshStandardMaterial({ color: cabColorHex, roughness: 0.35, metalness: 0.35 });
    const dumpMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6, metalness: 0.3 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.96 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.2, metalness: 0.85 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.88 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, transparent: true, opacity: 0.78 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });

    const tireR = 0.5;
    const width = 2.48;

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 7.9), frameMat);
    chassis.position.set(0, tireR + 0.2, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 2.05, 2.1), cabMat);
    cab.position.set(0, tireR + 1.38, 2.85);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, 0.78, 0.06), glassMat);
    ws.position.set(0, tireR + 1.78, 3.92);
    const tipperRearWin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.7, 0.52, 0.06), glassMat);
    tipperRearWin.position.set(0, tireR + 1.78, 1.79);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.68, 0.62, 0.08), frameMat);
    grille.position.set(0, tireR + 0.82, 3.92);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.3, 0.22), chromeMat);
    bumper.position.set(0, tireR + 0.26, 3.98);
    tipper.add(chassis, cab, ws, tipperRearWin, grille, bumper);

    // Steel Dump Bucket + Heaping Golden-Brown Laterite Sand Mound
    const dumpBox = new THREE.Mesh(new THREE.BoxGeometry(width, 1.55, 5.15), dumpMat);
    dumpBox.position.set(0, tireR + 1.22, -1.22);
    const cabShield = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, 0.9), dumpMat);
    cabShield.position.set(0, tireR + 2.1, 1.55);
    const sandMound = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.42, width * 0.46, 4.75, 10), sandMat);
    sandMound.rotation.x = Math.PI / 2;
    sandMound.scale.set(1.0, 1.0, 0.48);
    sandMound.position.set(0, tireR + 2.0, -1.25);
    tipper.add(dumpBox, cabShield, sandMound);

    // 10-Wheel Tri-Axle Stance
    const wheelGeo = new THREE.CylinderGeometry(tireR, tireR, 0.36, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(tireR * 0.44, tireR * 0.44, 0.38, 12);
    hubGeo.rotateZ(Math.PI / 2);
    [2.85, -1.35, -2.65].forEach((wz) => {
      [-width / 2 + 0.02, width / 2 - 0.02].forEach((wx) => {
        const w = new THREE.Mesh(wheelGeo, tireMat);
        w.position.set(wx, tireR, wz);
        w.add(new THREE.Mesh(hubGeo, chromeMat));
        tipper.add(w);
      });
    });

    [-0.9, 0.9].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), hlMat);
      hl.position.set(lx, tireR + 0.62, 3.96);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.06), tlMat);
      tl.position.set(lx, tireR + 0.56, -3.98);
      tipper.add(hl, tl);
    });

    return tipper;
  }

  /**
   * SETUP DIVERSE LAGOS HIGHWAY TRAFFIC FLEET (24+ WELL-SPACED VEHICLES + HEAVY TRUCKS)
   * Every vehicle has accurate physical half-width (halfW) and half-length (halfL)
   * so NPCs never collide or phase through each other or the player!
   */
  private getVehicleDimensions(type: string): { halfW: number; halfL: number } {
    switch (type) {
      case 'TRAILER_18_WHEELER':
        return { halfW: 1.38, halfL: 7.45 };
      case 'SAND_TIPPER':
        return { halfW: 1.32, halfL: 4.15 };
      case 'MILUX_PICKUP':
        return { halfW: 1.12, halfL: 2.65 };
      case 'SUPERCAR':
      case 'EV_CAR':
        return { halfW: 1.08, halfL: 2.45 };
      case 'BRT':
        return { halfW: 1.35, halfL: 5.85 };
      case 'DANFO':
        return { halfW: 1.15, halfL: 2.55 };
      case 'SUV':
        return { halfW: 1.18, halfL: 2.65 };
      case 'LUXURY_CAR':
      case 'POLICE':
        return { halfW: 1.1, halfL: 2.6 };
      case 'KEKE':
        return { halfW: 0.88, halfL: 1.54 };
      case 'DISPATCH_BIKE':
        return { halfW: 0.42, halfL: 1.05 };
      default:
        return { halfW: 1.12, halfL: 2.55 };
    }
  }

  private attachNightHeadlights(
    trafficGroup: THREE.Group,
    zFront: number,
    yHeight: number,
    widthHalf: number,
    isSingleLamp: boolean = false
  ) {
    if (!this.npcBeamGeo) {
      // rotateX(-PI/2) places the narrow lens radius (0.11m, uv.y=1) at z=0 and wide flare (2.05m, uv.y=0) at z=+20m
      this.npcBeamGeo = new THREE.CylinderGeometry(0.11, 2.05, 20.0, 14, 1, true);
      this.npcBeamGeo.rotateX(-Math.PI / 2);
      this.npcBeamGeo.translate(0, 0, 10.0);
    }
    if (!this.npcBeamTex) {
      const bc = document.createElement('canvas');
      bc.width = 64;
      bc.height = 128;
      const bCtx = bc.getContext('2d');
      if (bCtx) {
        const bGrad = bCtx.createLinearGradient(0, 0, 0, 128);
        bGrad.addColorStop(0.0, 'rgba(255, 253, 232, 0.96)');
        bGrad.addColorStop(0.24, 'rgba(255, 249, 205, 0.58)');
        bGrad.addColorStop(0.58, 'rgba(254, 240, 148, 0.18)');
        bGrad.addColorStop(0.86, 'rgba(254, 240, 138, 0.04)');
        bGrad.addColorStop(1.0, 'rgba(254, 240, 138, 0.0)');
        bCtx.fillStyle = bGrad;
        bCtx.fillRect(0, 0, 64, 128);
      }
      this.npcBeamTex = new THREE.CanvasTexture(bc);
      this.npcBeamTex.colorSpace = THREE.SRGBColorSpace;
    }
    if (!this.npcBeamMat) {
      this.npcBeamMat = new THREE.MeshBasicMaterial({
        color: 0xfff8cc,
        map: this.npcBeamTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
    }
    if (!this.npcHeadPoolTex) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 128, 128);
        const drawNpcCone = (apexX: number, spreadHalf: number, alphaScale: number) => {
          ctx.save();
          ctx.filter = 'blur(6px)';
          const g = ctx.createLinearGradient(apexX, 4, apexX, 122);
          g.addColorStop(0.0, `rgba(255, 253, 236, ${(0.95 * alphaScale).toFixed(2)})`);
          g.addColorStop(0.35, `rgba(254, 240, 138, ${(0.52 * alphaScale).toFixed(2)})`);
          g.addColorStop(0.75, `rgba(253, 224, 71, ${(0.16 * alphaScale).toFixed(2)})`);
          g.addColorStop(1.0, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(apexX - 5, 4);
          ctx.lineTo(apexX + 5, 4);
          ctx.lineTo(apexX + spreadHalf, 122);
          ctx.lineTo(apexX - spreadHalf, 122);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawNpcCone(48, 36, 0.72);
        drawNpcCone(80, 36, 0.72);
      }
      this.npcHeadPoolTex = new THREE.CanvasTexture(c);
      this.npcHeadPoolTex.colorSpace = THREE.SRGBColorSpace;
    }
    if (!this.npcPoolGeo) {
      this.npcPoolGeo = new THREE.PlaneGeometry(6.8, 22.0);
      this.npcPoolGeo.rotateX(-Math.PI / 2);
      this.npcPoolGeo.translate(0, 0.08, 11.1);
    }
    if (!this.npcPoolMat) {
      this.npcPoolMat = new THREE.MeshBasicMaterial({
        map: this.npcHeadPoolTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    }
    if (!this.npcHeadGlareTex) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
        g.addColorStop(0.32, 'rgba(254, 249, 195, 0.85)');
        g.addColorStop(0.7, 'rgba(253, 224, 71, 0.34)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
      }
      this.npcHeadGlareTex = new THREE.CanvasTexture(c);
    }
    if (!this.npcHeadGlareMat) {
      this.npcHeadGlareMat = new THREE.SpriteMaterial({
        map: this.npcHeadGlareTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    }
    if (!this.npcTailGlareTex) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0, 'rgba(255, 210, 210, 0.96)');
        g.addColorStop(0.35, 'rgba(239, 68, 68, 0.78)');
        g.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
      }
      this.npcTailGlareTex = new THREE.CanvasTexture(c);
    }
    if (!this.npcTailGlareMat) {
      this.npcTailGlareMat = new THREE.SpriteMaterial({
        map: this.npcTailGlareTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    }
    if (!this.npcBulbGeo) {
      this.npcBulbGeo = new THREE.SphereGeometry(0.13, 8, 8);
    }
    if (!this.npcBulbMat) {
      this.npcBulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    }
    if (!this.npcTailGeo) {
      this.npcTailGeo = new THREE.BoxGeometry(0.24, 0.14, 0.08);
    }
    if (!this.npcTailMat) {
      this.npcTailMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    }

    const nightGroup = new THREE.Group();
    nightGroup.position.set(0, 0, 0);

    const offsets = isSingleLamp ? [0] : [-widthHalf * 0.72, widthHalf * 0.72];

    offsets.forEach((ox) => {
      const bulb = new THREE.Mesh(this.npcBulbGeo!, this.npcBulbMat!);
      bulb.position.set(ox, yHeight, zFront + 0.06);
      nightGroup.add(bulb);

      const glare = new THREE.Sprite(this.npcHeadGlareMat!);
      glare.position.set(ox, yHeight, zFront + 0.16);
      glare.scale.set(isSingleLamp ? 0.95 : 1.28, isSingleLamp ? 0.8 : 1.05, 1);
      nightGroup.add(glare);

      const beam = new THREE.Mesh(this.npcBeamGeo!, this.npcBeamMat!);
      beam.position.set(ox, yHeight - 0.04, zFront + 0.08);
      beam.rotation.x = 0.042;
      nightGroup.add(beam);

      const tail = new THREE.Mesh(this.npcTailGeo!, this.npcTailMat!);
      tail.position.set(ox, yHeight, -zFront - 0.05);
      nightGroup.add(tail);

      const tailGlare = new THREE.Sprite(this.npcTailGlareMat!);
      tailGlare.position.set(ox, yHeight, -zFront - 0.12);
      tailGlare.scale.set(1.25, 1.0, 1);
      nightGroup.add(tailGlare);
    });

    const pool = new THREE.Mesh(this.npcPoolGeo, this.npcPoolMat);
    pool.position.set(0, 0, zFront);
    nightGroup.add(pool);

    nightGroup.visible = this.isNightMode;
    trafficGroup.add(nightGroup);
    this.trafficNightGroups.push(nightGroup);
  }

  private setupTrafficAndHazards() {
    this.trafficMeshes = [];
    this.trafficNightGroups = [];

    // 6-lane 28m bidirectional expressway:
    // Outbound (+Z, dir: 1): -10.5 (Right Outer/Stop Curb), -7.0 (Right Middle), -3.5 (Right Fast)
    // Oncoming (-Z, dir: -1): 3.5 (Oncoming Fast), 7.0 (Oncoming Middle), 10.5 (Oncoming Outer)
    const trafficFleetConfig: Array<{
      type: string;
      lane: number;
      z: number;
      speed: number;
      dir: 1 | -1;
      name?: string;
      slogan?: string;
      color?: number;
      boxColor?: number;
      brand?: string;
      isRivalBus?: boolean;
      rivalId?: string;
      isBridgeTraffic?: boolean;
      isIslandTraffic?: boolean;
    }> = [
      // Outbound Lane -10.5 (Outer Commuter & BRT Lane)
      { type: 'BRT', lane: -10.5, z: 72, speed: 10.6, dir: 1, name: 'BRT Oshodi-TBS 01', slogan: 'BRT 101 • OSHODI ➔ TBS / CMS' },
      { type: 'KEKE', lane: -10.5, z: 165, speed: 10.4, dir: 1, name: 'Ikeja Keke Maruwa', slogan: 'NO WEAPON' },
      { type: 'BRT', lane: -10.5, z: 260, speed: 10.9, dir: 1, name: 'BRT Ketu Express', slogan: 'BRT 102 • OSHODI ➔ IKORODU' },
      { type: 'KEKE', lane: -10.5, z: 365, speed: 10.3, dir: 1, name: 'Obalende Trike', slogan: 'NO CONDITION PERMANENT' },
      { type: 'POLICE', lane: -10.5, z: 470, speed: 11.2, dir: 1, name: 'Alausa Task Force' },
      { type: 'BRT', lane: -10.5, z: 590, speed: 11.1, dir: 1, name: 'BRT Mile 12 Line', slogan: 'BRT 109 • OSHODI ➔ MILE 12' },

      // Outbound Lane -7.0 (Middle Express Lane)
      { type: 'LUXURY_CAR', lane: -7.0, z: 85, speed: 13.8, dir: 1, color: 0x1e3a8a, name: 'Royal Blue Benz C300' },
      { type: 'DISPATCH_BIKE', lane: -7.0, z: 155, speed: 14.5, dir: 1, boxColor: 0x16a34a, brand: 'GOKADA' },
      { type: 'SUV', lane: -7.0, z: 235, speed: 14.0, dir: 1, color: 0x334155, name: 'Gunmetal Land Cruiser' },
      { type: 'POLICE', lane: -7.0, z: 345, speed: 14.8, dir: 1, name: 'RRS Rapid Response' },
      { type: 'LUXURY_CAR', lane: -7.0, z: 445, speed: 14.6, dir: 1, color: 0x0f172a, name: 'Midnight Executive Benz' },
      { type: 'SUV', lane: -7.0, z: 550, speed: 14.2, dir: 1, color: 0x475569, name: 'Silver Lexus RX' },

      // Outbound Lane -3.5 (Fast Inner Lane)
      { type: 'SUV', lane: -3.5, z: 95, speed: 15.6, dir: 1, color: 0x09090b, name: 'Black Prado V8' },
      { type: 'LUXURY_CAR', lane: -3.5, z: 190, speed: 16.2, dir: 1, color: 0xd4af37, name: 'Champagne Gold Lexus ES' },
      { type: 'DISPATCH_BIKE', lane: -3.5, z: 295, speed: 16.0, dir: 1, boxColor: 0xea580c, brand: 'CHOWDECK' },
      { type: 'LUXURY_CAR', lane: -3.5, z: 410, speed: 16.4, dir: 1, color: 0x064e3b, name: 'Emerald Benz E-Class' },
      { type: 'SUV', lane: -3.5, z: 525, speed: 15.8, dir: 1, color: 0xb91c1c, name: 'Crimson Range Rover' },
      { type: 'LUXURY_CAR', lane: -3.5, z: 640, speed: 16.1, dir: 1, color: 0x1e293b, name: 'Navy BMW 5-Series' },

      // Oncoming Lane 3.5 (Opposite Direction -Z Fast Inner)
      { type: 'SUV', lane: 3.5, z: 130, speed: 15.2, dir: -1, color: 0xf8fafc, name: 'Oncoming Pearl G-Wagon' },
      { type: 'LUXURY_CAR', lane: 3.5, z: 270, speed: 15.8, dir: -1, color: 0x1e3a8a, name: 'Oncoming Executive Sedan' },
      { type: 'DISPATCH_BIKE', lane: 3.5, z: 420, speed: 15.4, dir: -1, boxColor: 0xdc2626, brand: 'MAX.NG' },
      { type: 'SUV', lane: 3.5, z: 575, speed: 15.5, dir: -1, color: 0x0f172a, name: 'Oncoming Escort SUV' },
      { type: 'LUXURY_CAR', lane: 3.5, z: 730, speed: 15.9, dir: -1, color: 0x7c2d12, name: 'Oncoming Sienna' },

      // Oncoming Lane 7.0 (Opposite Direction -Z Middle)
      { type: 'DANFO', lane: 7.0, z: 160, speed: 13.0, dir: -1, name: 'Return Oshodi Express', slogan: 'OSHODI DIRECT' },
      { type: 'KEKE', lane: 7.0, z: 315, speed: 10.6, dir: -1, name: 'Return Maruwa', slogan: 'EKO ONI BAJE' },
      { type: 'POLICE', lane: 7.0, z: 485, speed: 13.6, dir: -1, name: 'Highway Patrol 04' },
      { type: 'DANFO', lane: 7.0, z: 660, speed: 13.2, dir: -1, name: 'Ikeja Return Shuttle', slogan: 'NO TIME' },

      // Oncoming Lane 10.5 (Opposite Direction -Z Outer Curb/BRT)
      { type: 'BRT', lane: 10.5, z: 140, speed: 11.4, dir: -1, name: 'BRT Return Terminal', slogan: 'BRT 105 • CMS ➔ OSHODI' },
      { type: 'BRT', lane: 10.5, z: 350, speed: 11.6, dir: -1, name: 'BRT Return Ikorodu', slogan: 'BRT 106 • IKEJA ➔ OSHODI' },
      { type: 'KEKE', lane: 10.5, z: 540, speed: 10.2, dir: -1, name: 'Return Tricycle', slogan: 'GRACE OF GOD' },
      { type: 'BRT', lane: 10.5, z: 720, speed: 11.5, dir: -1, name: 'BRT Costain Return', slogan: 'BRT 110 • COSTAIN ➔ OSHODI' },
    ];

    // Append all 10 Rival NPC Commercial Bus Drivers along the outbound corridor
    RIVAL_BUS_DRIVERS.forEach((rival) => {
      trafficFleetConfig.push({
        type: 'DANFO',
        lane: rival.lane,
        z: rival.startZ,
        speed: rival.speed,
        dir: 1,
        name: rival.name,
        slogan: rival.slogan,
        isRivalBus: true,
        rivalId: rival.id,
      });
    });

    // Append Third Mainland Bridge Elevated Highway Traffic (Danfo, BRT, Cars, SUVs, Bikes — NO Kekes!)
    const bridgeTrafficFleet: Array<{
      type: string;
      lane: number;
      z: number;
      speed: number;
      dir: 1 | -1;
      name?: string;
      slogan?: string;
      color?: number;
      boxColor?: number;
      brand?: string;
    }> = [
      { type: 'DANFO', lane: 77.5, z: 2320, speed: 15.8, dir: 1, name: 'Bridge Danfo VI', slogan: 'OBALENDE / VI' },
      { type: 'BRT', lane: 77.5, z: 2840, speed: 14.5, dir: 1, name: 'BRT Island Express', slogan: 'BRT 201 • OWORONSHOKI ➔ VI' },
      { type: 'LUXURY_CAR', lane: 81.2, z: 2560, speed: 19.2, dir: 1, color: 0x0f172a, name: 'VI Executive Benz' },
      { type: 'SUV', lane: 84.8, z: 3180, speed: 20.5, dir: 1, color: 0x1e3a8a, name: 'Ikoyi Prado V8' },
      { type: 'DANFO', lane: 81.2, z: 3680, speed: 16.4, dir: 1, name: 'CMS Bullet Danfo', slogan: 'CMS DIRECT' },
      { type: 'DISPATCH_BIKE', lane: 84.8, z: 4120, speed: 19.5, dir: 1, boxColor: 0x16a34a, brand: 'GOKADA' },
      { type: 'LUXURY_CAR', lane: 77.5, z: 4580, speed: 18.6, dir: 1, color: 0xb91c1c, name: 'Lekki Lexus Sedan' },
      { type: 'SUV', lane: 81.2, z: 5050, speed: 19.8, dir: 1, color: 0x334155, name: 'Victoria Island Range Rover' },
      // Northbound (-Z) Mainland-bound lanes
      { type: 'BRT', lane: 98.2, z: 5250, speed: 14.8, dir: -1, name: 'BRT Return Mainland', slogan: 'BRT 202 • VI ➔ OSHODI' },
      { type: 'DANFO', lane: 94.8, z: 4760, speed: 16.2, dir: -1, name: 'Mainland Return Danfo', slogan: 'IKEJA / OSHODI' },
      { type: 'LUXURY_CAR', lane: 91.2, z: 4240, speed: 19.6, dir: -1, color: 0xd4af37, name: 'Northbound Champagne ES' },
      { type: 'SUV', lane: 94.8, z: 3620, speed: 20.1, dir: -1, color: 0x064e3b, name: 'Northbound Land Cruiser' },
      { type: 'DANFO', lane: 98.2, z: 3040, speed: 15.6, dir: -1, name: 'Oworonshoki Express', slogan: 'NO TIME' },
      { type: 'DISPATCH_BIKE', lane: 91.2, z: 2480, speed: 19.0, dir: -1, boxColor: 0xea580c, brand: 'CHOWDECK' },
    ];
    bridgeTrafficFleet.forEach((bv) => {
      trafficFleetConfig.push({ ...bv, isBridgeTraffic: true });
    });

    // Append Island Expressway Traffic (VI / Ikoyi / Lekki / Chevron / Ajah Corridor z = 5900..9320)
    const islandTrafficFleet: Array<{
      type: string;
      lane: number;
      z: number;
      speed: number;
      dir: 1 | -1;
      name?: string;
      slogan?: string;
      color?: number;
      boxColor?: number;
      brand?: string;
    }> = [
      { type: 'BRT', lane: 77.5, z: 6040, speed: 13.8, dir: 1, name: 'BRT Lekki Line 01', slogan: 'BRT 301 • CMS ➔ AJAH' },
      { type: 'LUXURY_CAR', lane: 81.2, z: 6260, speed: 18.6, dir: 1, color: 0x0f172a, name: 'VI Executive Benz' },
      { type: 'SUV', lane: 84.8, z: 6520, speed: 19.5, dir: 1, color: 0x1e3a8a, name: 'Ikoyi Range Rover' },
      { type: 'DANFO', lane: 77.5, z: 6780, speed: 14.5, dir: 1, name: 'Obalende-Ajah Express', slogan: 'AJAH STRAIGHT' },
      { type: 'DISPATCH_BIKE', lane: 84.8, z: 7060, speed: 18.2, dir: 1, boxColor: 0xea580c, brand: 'CHOWDECK' },
      { type: 'LUXURY_CAR', lane: 81.2, z: 7380, speed: 19.0, dir: 1, color: 0xd4af37, name: 'Lekki Phase 1 Lexus' },
      { type: 'SUV', lane: 84.8, z: 7740, speed: 20.0, dir: 1, color: 0x064e3b, name: 'Chevron Prado V8' },
      { type: 'DANFO', lane: 77.5, z: 8140, speed: 14.8, dir: 1, name: 'Jakande Shuttle', slogan: 'NO TIME' },
      { type: 'BRT', lane: 77.5, z: 8620, speed: 14.2, dir: 1, name: 'BRT Ajah Express', slogan: 'BRT 302 • AJAH TERMINAL' },
      // Northbound (-Z) Ajah -> Lekki -> VI -> Bridge
      { type: 'LUXURY_CAR', lane: 91.2, z: 9140, speed: 19.2, dir: -1, color: 0xb91c1c, name: 'Ajah Crimson Sedan' },
      { type: 'DANFO', lane: 98.2, z: 8820, speed: 14.6, dir: -1, name: 'Ajah-CMS Return', slogan: 'CMS / OBALENDE' },
      { type: 'SUV', lane: 94.8, z: 8420, speed: 19.8, dir: -1, color: 0x334155, name: 'Lekki Gunmetal G-Wagon' },
      { type: 'BRT', lane: 98.2, z: 7940, speed: 14.0, dir: -1, name: 'BRT Return CMS', slogan: 'BRT 305 • AJAH ➔ TBS' },
      { type: 'DISPATCH_BIKE', lane: 91.2, z: 7480, speed: 18.5, dir: -1, boxColor: 0x16a34a, brand: 'GOKADA' },
      { type: 'LUXURY_CAR', lane: 94.8, z: 6980, speed: 18.8, dir: -1, color: 0x1e293b, name: 'Victoria Island BMW' },
      { type: 'DANFO', lane: 98.2, z: 6480, speed: 14.4, dir: -1, name: 'Sandfill Return Danfo', slogan: 'OSHODI / CMS' },
    ];
    islandTrafficFleet.forEach((iv) => {
      trafficFleetConfig.push({ ...iv, isIslandTraffic: true });
    });

    // Append NPC Buyers Driving Supercars (incl. Ubus Rambo), Milux Pickups, and Electric Cars
    const customDealershipTrafficFleet: Array<{
      type: 'SUPERCAR' | 'MILUX_PICKUP' | 'EV_CAR';
      lane: number;
      z: number;
      speed: number;
      dir: 1 | -1;
      name: string;
      slogan?: string;
      color: number;
      isBridgeTraffic?: boolean;
      isIslandTraffic?: boolean;
    }> = [
      { type: 'MILUX_PICKUP', lane: -7.0, z: 290, speed: 14.4, dir: 1, color: 0xf8fafc, name: 'NPC Toyo Milux Pickup' },
      { type: 'EV_CAR', lane: -3.5, z: 480, speed: 16.5, dir: 1, color: 0x0ea5e9, name: 'NPC Volt Eko S Electric' },
      { type: 'SUPERCAR', lane: -3.5, z: 780, speed: 18.8, dir: 1, color: 0xfacc15, slogan: 'UBUS_SUV', name: 'NPC Ubus Rambo (₦400M)' },
      { type: 'MILUX_PICKUP', lane: 7.0, z: 620, speed: 14.2, dir: -1, color: 0x991b1b, name: 'NPC Milux GR Sport 4x4' },
      { type: 'SUPERCAR', lane: 84.8, z: 2920, speed: 22.0, dir: 1, color: 0xdc2626, name: 'NPC Ferari Eko 488', isBridgeTraffic: true },
      { type: 'EV_CAR', lane: 91.2, z: 3920, speed: 20.5, dir: -1, color: 0xcbd5e1, name: 'NPC Lekki Cyber-EV', isBridgeTraffic: true },
      { type: 'SUPERCAR', lane: 84.8, z: 6880, speed: 22.4, dir: 1, color: 0xfacc15, slogan: 'UBUS_SUV', name: 'NPC Island Ubus Rambo', isIslandTraffic: true },
      { type: 'SUPERCAR', lane: 91.2, z: 7260, speed: 22.8, dir: -1, color: 0x1d4ed8, name: 'NPC Bugati Lagos Chiron', isIslandTraffic: true },
      { type: 'MILUX_PICKUP', lane: 81.2, z: 8340, speed: 16.5, dir: 1, color: 0x1e293b, name: 'NPC Lekki Milux 4x4', isIslandTraffic: true },
    ];
    customDealershipTrafficFleet.forEach((cv) => {
      trafficFleetConfig.push(cv);
    });

    // Append Random Heavy Trailers (18-Wheelers) & Sand Tippers on Mainland, Bridge & Island Highways
    const truckColors = [0xb91c1c, 0x0369a1, 0x15803d, 0xd97706, 0x334155];
    const containerColors = [0xe2e8f0, 0xfef3c7, 0xdbeafe, 0xd1fae5];
    const trailerLabels = [
      'DANGOTE LOGISTICS • LAGOS',
      'APAPA PORT FREIGHT',
      'LAGOS CEMENT HAULAGE',
      'EKET CARGO EXPRESS',
    ];
    const pickRand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const randomTruckFleet: Array<{
      type: 'TRAILER_18_WHEELER' | 'SAND_TIPPER';
      lane: number;
      z: number;
      speed: number;
      dir: 1 | -1;
      name: string;
      slogan?: string;
      color: number;
      boxColor?: number;
      isBridgeTraffic?: boolean;
      isIslandTraffic?: boolean;
    }> = [
      {
        type: 'TRAILER_18_WHEELER',
        lane: pickRand([-10.5, -7.0]),
        z: 315 + Math.round(Math.random() * 80),
        speed: 9.2 + Math.random() * 1.4,
        dir: 1,
        name: 'Apapa 18-Wheeler Container',
        slogan: pickRand(trailerLabels),
        color: pickRand(truckColors),
        boxColor: pickRand(containerColors),
      },
      {
        type: 'SAND_TIPPER',
        lane: pickRand([-10.5, -7.0]),
        z: 740 + Math.round(Math.random() * 120),
        speed: 10.1 + Math.random() * 1.4,
        dir: 1,
        name: 'Ikorodu Sand Tipper',
        color: pickRand(truckColors),
      },
      {
        type: 'TRAILER_18_WHEELER',
        lane: pickRand([7.0, 10.5]),
        z: 495 + Math.round(Math.random() * 110),
        speed: 9.0 + Math.random() * 1.4,
        dir: -1,
        name: 'Oncoming Heavy Trailer',
        slogan: pickRand(trailerLabels),
        color: pickRand(truckColors),
        boxColor: pickRand(containerColors),
      },
      {
        type: 'SAND_TIPPER',
        lane: pickRand([7.0, 10.5]),
        z: 860 + Math.round(Math.random() * 140),
        speed: 9.8 + Math.random() * 1.4,
        dir: -1,
        name: 'Oncoming Laterite Tipper',
        color: pickRand(truckColors),
      },
      {
        type: 'SAND_TIPPER',
        lane: 77.5,
        z: 3360 + Math.round(Math.random() * 240),
        speed: 13.4 + Math.random() * 1.5,
        dir: 1,
        name: 'Island Fill Sand Tipper',
        color: pickRand(truckColors),
        isBridgeTraffic: true,
      },
      {
        type: 'TRAILER_18_WHEELER',
        lane: 98.2,
        z: 4460 + Math.round(Math.random() * 240),
        speed: 12.6 + Math.random() * 1.5,
        dir: -1,
        name: 'Apapa Bound Bridge Trailer',
        slogan: pickRand(trailerLabels),
        color: pickRand(truckColors),
        boxColor: pickRand(containerColors),
        isBridgeTraffic: true,
      },
      {
        type: 'TRAILER_18_WHEELER',
        lane: 77.5,
        z: 6620 + Math.round(Math.random() * 300),
        speed: 12.8 + Math.random() * 1.5,
        dir: 1,
        name: 'Lekki Port 18-Wheeler',
        slogan: pickRand(trailerLabels),
        color: pickRand(truckColors),
        boxColor: pickRand(containerColors),
        isIslandTraffic: true,
      },
      {
        type: 'SAND_TIPPER',
        lane: 98.2,
        z: 7680 + Math.round(Math.random() * 300),
        speed: 13.2 + Math.random() * 1.5,
        dir: -1,
        name: 'Lekki Epe Sand Tipper',
        color: pickRand(truckColors),
        isIslandTraffic: true,
      },
    ];
    randomTruckFleet.forEach((tv) => {
      trafficFleetConfig.push(tv);
    });

    trafficFleetConfig.forEach((veh, idx) => {
      const dims = this.getVehicleDimensions(veh.type);
      const trafficGroup = new THREE.Group();
      const baseRotY = veh.dir === -1 ? Math.PI : 0;
      const isPoliceTraffic = veh.type === 'POLICE';
      const nightActive = isPoliceTraffic ? true : (veh.isBridgeTraffic || veh.isIslandTraffic) ? true : veh.isRivalBus ? true : idx % 4 !== 3;
      const npcSpeedWithBoost = veh.speed + 5.11;

      trafficGroup.userData = {
        type: veh.type,
        driverName: veh.name || veh.type,
        slogan: veh.slogan || '',
        targetLaneX: veh.lane,
        baseLaneX: veh.lane,
        dir: veh.dir,
        baseRotY,
        currentSpeed: npcSpeedWithBoost,
        baseSpeed: npcSpeedWithBoost,
        halfW: dims.halfW,
        halfL: dims.halfL,
        lateralVelX: 0,
        laneChangeCooldown: Math.random() * 3.0 + 2.0,
        nightActive,
        isPoliceTraffic,
        isRivalBus: Boolean(veh.isRivalBus),
        isBridgeTraffic: Boolean(veh.isBridgeTraffic),
        isIslandTraffic: Boolean(veh.isIslandTraffic),
        rivalId: veh.rivalId || null,
        waitTimer: 0,
        lastServicedStopUid: '',
        streetRoute: null as Array<{ x: number; z: number }> | null,
        streetWpIdx: 0,
        streetId: '',
        streetCooldown: (idx % 5) * 2.5,
      };

      trafficGroup.position.set(veh.lane, veh.isBridgeTraffic ? 6.5 : veh.isIslandTraffic ? 0.03 : 0, veh.z);
      trafficGroup.rotation.y = baseRotY;
      trafficGroup.visible = isPoliceTraffic ? this.isNightMode : true;
      this.scene.add(trafficGroup);
      this.trafficMeshes.push(trafficGroup);

      // Build model based on vehicle type
      let modelMesh: THREE.Group;
      if (veh.type === 'TRAILER_18_WHEELER') {
        modelMesh = this.createProceduralEighteenWheeler(
          veh.color || 0xb91c1c,
          veh.boxColor || 0xe2e8f0,
          veh.slogan || 'DANGOTE LOGISTICS • LAGOS'
        );
        this.attachNightHeadlights(trafficGroup, dims.halfL, 1.05, dims.halfW, false);
      } else if (veh.type === 'SAND_TIPPER') {
        modelMesh = this.createProceduralSandTipper(veh.color || 0x0369a1);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 1.05, dims.halfW, false);
      } else if (veh.type === 'KEKE') {
        modelMesh = this.createProceduralKeke(veh.slogan);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.72, dims.halfW, true);
      } else if (veh.type === 'BRT') {
        modelMesh = this.createProceduralBRTLongBus(veh.slogan || 'BRT • OSHODI ➔ CMS EXPRESS');
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.92, dims.halfW, false);
      } else if (veh.type === 'SUV') {
        modelMesh = this.createProceduralLuxurySUV(veh.color || 0x09090b);
        modelMesh.scale.set(1.06, 1.06, 1.06);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.85, dims.halfW, false);
      } else if (veh.type === 'LUXURY_CAR') {
        modelMesh = this.createProceduralLuxuryCar(veh.color || 0x1e3a8a);
        modelMesh.scale.set(1.1, 1.14, 1.1);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.68, dims.halfW, false);
      } else if (veh.type === 'DISPATCH_BIKE') {
        modelMesh = this.createProceduralDispatchBike(veh.boxColor || 0xea580c, veh.brand || 'CHOWDECK');
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.82, dims.halfW, true);
      } else if (veh.type === 'SUPERCAR') {
        modelMesh = this.createProceduralSupercar(veh.color || 0xfacc15, veh.slogan === 'UBUS_SUV');
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.68, dims.halfW, false);
      } else if (veh.type === 'MILUX_PICKUP') {
        modelMesh = this.createProceduralPickup(veh.color || 0xf8fafc);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.85, dims.halfW, false);
      } else if (veh.type === 'EV_CAR') {
        modelMesh = this.createProceduralEVCar(veh.color || 0x0ea5e9);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.68, dims.halfW, false);
      } else if (veh.type === 'POLICE') {
        modelMesh = this.createProceduralPoliceCar();
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.72, dims.halfW, false);
      } else {
        modelMesh = this.createProceduralDanfo(0xfacc15, veh.slogan);
        modelMesh.scale.set(1.04, 1.04, 1.04);
        this.attachNightHeadlights(trafficGroup, dims.halfL, 0.82, dims.halfW, false);
      }

      trafficGroup.add(modelMesh);
    });
  }

  /**
   * Spawns lively sidewalk pedestrians along Lagos corridors with hip/shoulder pivot joints
   * so arms and legs swing naturally without crossing like an X.
   */
  private setupAmbientPedestrians() {
    this.ambientPedestrians = [];
    const shirtPalette = [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xa855f7, 0xf97316, 0x06b6d4, 0xf43f5e];
    const hairStyles = ['SHORT_FADE', 'DREADS', 'CAP', 'LONG_SLEEK', 'AFRO_PUFF', 'BEANIE', 'BERET'] as const;
    const skinTones = [0x4a2c18, 0x3e2723, 0x5c341e, 0x361e10];

    const sidewalkPeds = this.isAndroid ? 20 : 34;
    const bridgeCrosserPeds = this.isAndroid ? 8 : 14;
    const totalPeds = sidewalkPeds + bridgeCrosserPeds;
    for (let i = 0; i < totalPeds; i++) {
      const isDedicatedBridgeCrosser = i >= sidewalkPeds;
      const sideSign = i % 2 === 0 ? -1 : 1; // -1 right sidewalk, +1 left sidewalk
      const sidewalkX = sideSign * (isDedicatedBridgeCrosser ? 16.4 : 15.3 + (i % 4) * 0.45);
      const startZ = 65 + i * 28;
      const walkDirZ = i % 3 === 0 ? -1 : 1;
      const isWoman = i % 2 === 1;

      const group = buildStylizedHuman({
        topColor: shirtPalette[i % shirtPalette.length],
        accentColor: i % 3 === 0 ? 0xfacc15 : 0xf8fafc,
        pantsColor: i % 4 === 0 ? 0x0f172a : 0x1e293b,
        hairStyle: isWoman ? (i % 3 === 0 ? 'AFRO_PUFF' : 'LONG_SLEEK') : hairStyles[i % hairStyles.length],
        hairColor: i % 5 === 0 ? 0x881337 : 0x161210,
        skinColor: skinTones[i % skinTones.length],
        isWoman,
        hasBag: isWoman && i % 4 === 1,
        hasShades: i % 7 === 0,
        lightweight: true,
      });

      const legL = (group.userData.legL as THREE.Group) || new THREE.Group();
      const legR = (group.userData.legR as THREE.Group) || new THREE.Group();
      const armL = (group.userData.armL as THREE.Group) || new THREE.Group();
      const armR = (group.userData.armR as THREE.Group) || new THREE.Group();

      group.position.set(sidewalkX, 0.22, startZ);
      group.rotation.y = walkDirZ > 0 ? 0 : Math.PI;
      this.scene.add(group);

      this.ambientPedestrians.push({
        group,
        legL,
        legR,
        armL,
        armR,
        sideSign,
        sidewalkX,
        baseSpeed: isDedicatedBridgeCrosser ? 1.85 + (i % 3) * 0.22 : 1.3 + (i % 4) * 0.25,
        walkDirZ,
        phase: i * 1.17,
        isCrossing: false,
        crossTargetX: sidewalkX,
        panicTimer: 0,
        bridgeMode: 'NONE',
        bridgeIdx: -1,
        bridgeLaneOffsetZ: ((i % 3) - 1) * 0.44,
        isDedicatedBridgeCrosser,
        bridgeCooldown: 0,
      });
    }
  }

  private updatePedestrianAvoidance(streamZ: number, speedMps: number, dt: number, vehicleZ: number = streamZ) {
    if (this.hornPanicTimer > 0) {
      this.hornPanicTimer = Math.max(0, this.hornPanicTimer - dt);
    }
    if (this.shoutAttractTimer > 0) {
      this.shoutAttractTimer = Math.max(0, this.shoutAttractTimer - dt);
    }

    const busX = this.busRoot.position.x;
    const isIslandCorridor = busX >= 44;
    const corridorCenterX = isIslandCorridor ? 88 : 0;
    const onOverWaterBridge = isIslandCorridor && streamZ < 5920;

    this._nearbyBridgeIdxScratch.length = 0;
    for (let bIdx = 0; bIdx < this.pedestrianHighBridges.length; bIdx++) {
      const hb = this.pedestrianHighBridges[bIdx];
      if (hb.centerX !== corridorCenterX) continue;
      if (hb.z >= streamZ - 65 && hb.z <= streamZ + 290) {
        this._nearbyBridgeIdxScratch.push(bIdx);
      }
    }

    const oshodiBridgeIdx = this.pedestrianHighBridges.findIndex((hb) => hb.id === 'ped-bridge-oshodi');

    for (let i = 0; i < this.ambientPedestrians.length; i++) {
      const ped = this.ambientPedestrians[i];
      const pos = ped.group.position;
      if (ped.bridgeCooldown && ped.bridgeCooldown > 0) {
        ped.bridgeCooldown = Math.max(0, ped.bridgeCooldown - dt);
      }

      // Dedicated High-Bridge Crossers: continuously climb stairs, walk across expressway overhead, and descend
      if (ped.isDedicatedBridgeCrosser) {
        if (this._nearbyBridgeIdxScratch.length === 0) {
          ped.group.visible = false;
          ped.bridgeMode = 'NONE';
          ped.bridgeIdx = -1;
          continue;
        }
        ped.group.visible = true;

        const hasValidBridge =
          ped.bridgeIdx !== undefined &&
          ped.bridgeIdx >= 0 &&
          this._nearbyBridgeIdxScratch.includes(ped.bridgeIdx);

        if (!hasValidBridge || ped.bridgeMode === 'NONE') {
          const bIdx = this._nearbyBridgeIdxScratch[i % this._nearbyBridgeIdxScratch.length];
          const hb = this.pedestrianHighBridges[bIdx];
          ped.bridgeIdx = bIdx;
          ped.sideSign = i % 2 === 0 ? -1 : 1;
          ped.sidewalkX = hb.centerX + ped.sideSign * hb.sideOffsetX;
          const laneZ = ped.bridgeLaneOffsetZ ?? 0;
          const stagePick = i % 4;
          if (stagePick === 0) {
            ped.bridgeMode = 'STAIR_UP';
            pos.set(ped.sidewalkX, this.getBridgeStairY(hb.z, hb.z + 7.2, hb.deckY), hb.z + 7.2);
            ped.group.rotation.y = Math.PI;
          } else if (stagePick === 1 || stagePick === 2) {
            ped.bridgeMode = 'DECK_CROSS';
            const frac = stagePick === 1 ? -0.32 : 0.28;
            pos.set(hb.centerX + ped.sideSign * (hb.sideOffsetX * frac), hb.deckY, hb.z + laneZ);
            ped.group.rotation.y = ped.sideSign > 0 ? -Math.PI / 2 : Math.PI / 2;
          } else {
            ped.bridgeMode = 'STAIR_DOWN';
            const exitX = hb.centerX - ped.sideSign * hb.sideOffsetX;
            pos.set(exitX, this.getBridgeStairY(hb.z, hb.z + 5.8, hb.deckY), hb.z + 5.8);
            ped.group.rotation.y = 0;
          }
          ped.panicTimer = 0;
        }
      } else {
        if (onOverWaterBridge) {
          ped.group.visible = false;
          continue;
        }
        ped.group.visible = true;

        // Keep sidewalk walkers on active Mainland or Island corridor when NOT mid-bridge
        const onBridgeStruct =
          ped.bridgeMode === 'STAIR_UP' ||
          ped.bridgeMode === 'DECK_CROSS' ||
          ped.bridgeMode === 'STAIR_DOWN';

        if (!onBridgeStruct) {
          // Never allow ground sidewalk walkers in front of the Third Mainland Bridge Oworonshoki ramp mouth (x >= 11.5, z = 1972..2210)
          if (!isIslandCorridor && ped.sideSign > 0 && pos.z >= 1966 && pos.z <= 2210) {
            if (oshodiBridgeIdx >= 0 && pos.z <= 2005) {
              const oshBridge = this.pedestrianHighBridges[oshodiBridgeIdx];
              ped.bridgeMode = 'TO_FOOT';
              ped.bridgeIdx = oshodiBridgeIdx;
              ped.panicTimer = 0;
              if (pos.z > 1972) {
                pos.set(oshBridge.centerX + oshBridge.sideOffsetX, 0.22, oshBridge.stairFootZ + 0.15);
                ped.bridgeMode = 'STAIR_UP';
              }
            } else {
              ped.sideSign = -1;
              ped.sidewalkX = corridorCenterX - (15.4 + (i % 4) * 0.42);
              pos.x = ped.sidewalkX;
              pos.y = this.getWalkSurfaceHeightAt(pos.x, pos.z);
            }
          }

          const expectedSideX = corridorCenterX + ped.sideSign * (15.4 + (i % 4) * 0.42);
          ped.sidewalkX = expectedSideX;
          if (Math.abs(pos.x - corridorCenterX) > 36 || pos.z < streamZ - 55) {
            let nextZ = Math.max(60, streamZ + 185 + (i % 7) * 18);
            if (!isIslandCorridor && ped.sideSign > 0 && nextZ >= 1970 && nextZ <= 2215) {
              nextZ = ped.walkDirZ > 0 ? 1962 : 2225;
            }
            pos.z = nextZ;
            pos.x = ped.sidewalkX;
            pos.y = this.getWalkSurfaceHeightAt(pos.x, pos.z);
            ped.isCrossing = false;
            ped.bridgeMode = 'NONE';
            ped.panicTimer = 0;
          } else if (pos.z > streamZ + 260) {
            let nextZ = Math.max(60, streamZ + 50 + (i % 6) * 20);
            if (!isIslandCorridor && ped.sideSign > 0 && nextZ >= 1970 && nextZ <= 2215) {
              nextZ = 1960;
            }
            pos.z = nextZ;
            pos.x = ped.sidewalkX;
            pos.y = this.getWalkSurfaceHeightAt(pos.x, pos.z);
            ped.isCrossing = false;
            ped.bridgeMode = 'NONE';
            ped.panicTimer = 0;
          }

          // Route passing sidewalk walkers onto a nearby Pedestrian High Bridge to cross safely overhead
          if (
            ped.bridgeMode === 'NONE' &&
            (!ped.bridgeCooldown || ped.bridgeCooldown <= 0) &&
            ped.panicTimer <= 0 &&
            this._nearbyBridgeIdxScratch.length > 0
          ) {
            for (let k = 0; k < this._nearbyBridgeIdxScratch.length; k++) {
              const bIdx = this._nearbyBridgeIdxScratch[k];
              const hb = this.pedestrianHighBridges[bIdx];
              const forceOshodiOverpass = hb.id === 'ped-bridge-oshodi' && ped.sideSign > 0 && pos.z >= hb.stairFootZ - 2;
              if (forceOshodiOverpass || Math.abs(pos.z - (hb.stairFootZ + 0.8)) < 3.6) {
                ped.bridgeMode = 'TO_FOOT';
                ped.bridgeIdx = bIdx;
                break;
              }
            }
          }
        }
      }

      const prevPedX = pos.x;
      const prevPedZ = pos.z;

      // Active Pedestrian High Bridge traversal (TO_FOOT -> STAIR_UP -> DECK_CROSS -> STAIR_DOWN)
      if (ped.bridgeMode && ped.bridgeMode !== 'NONE' && ped.bridgeIdx !== undefined && ped.bridgeIdx >= 0) {
        const hb = this.pedestrianHighBridges[ped.bridgeIdx];
        if (!hb) {
          ped.bridgeMode = 'NONE';
          ped.bridgeIdx = -1;
        } else {
          const laneZ = ped.bridgeLaneOffsetZ ?? 0;
          const entryX = hb.centerX + ped.sideSign * hb.sideOffsetX;
          const exitX = hb.centerX - ped.sideSign * hb.sideOffsetX;
          const walkSpd = Math.max(1.75, ped.baseSpeed * 1.15);

          if (ped.bridgeMode === 'TO_FOOT') {
            const targetFootZ = hb.stairFootZ + 0.15;
            const dxF = entryX - pos.x;
            const dzF = targetFootZ - pos.z;
            const dF = Math.hypot(dxF, dzF);
            if (dF < 0.35) {
              pos.x = entryX;
              pos.z = targetFootZ;
              pos.y = 0.22;
              ped.bridgeMode = 'STAIR_UP';
            } else {
              const step = Math.min(dF, walkSpd * dt);
              pos.x += (dxF / dF) * step;
              pos.z += (dzF / dF) * step;
              pos.y = 0.22;
              ped.group.rotation.y = Math.atan2(dxF, dzF);
            }
          } else if (ped.bridgeMode === 'STAIR_UP') {
            const targetTopZ = hb.z + laneZ;
            pos.x = THREE.MathUtils.lerp(pos.x, entryX, Math.min(1, dt * 8));
            if (pos.z <= targetTopZ + 0.12) {
              pos.z = targetTopZ;
              pos.y = hb.deckY;
              ped.bridgeMode = 'DECK_CROSS';
            } else {
              pos.z -= walkSpd * dt;
              pos.y = this.getBridgeStairY(hb.z, pos.z, hb.deckY);
              ped.group.rotation.y = Math.PI;
            }
          } else if (ped.bridgeMode === 'DECK_CROSS') {
            pos.z = THREE.MathUtils.lerp(pos.z, hb.z + laneZ, Math.min(1, dt * 8));
            pos.y = hb.deckY;
            const dxDeck = exitX - pos.x;
            if (Math.abs(dxDeck) < 0.22) {
              pos.x = exitX;
              ped.bridgeMode = 'STAIR_DOWN';
            } else {
              pos.x += Math.sign(dxDeck) * (walkSpd * 1.18) * dt;
              ped.group.rotation.y = dxDeck > 0 ? Math.PI / 2 : -Math.PI / 2;
            }
          } else if (ped.bridgeMode === 'STAIR_DOWN') {
            const targetFootZ = hb.stairFootZ + 0.4;
            pos.x = THREE.MathUtils.lerp(pos.x, exitX, Math.min(1, dt * 8));
            if (pos.z >= targetFootZ - 0.12) {
              pos.z = targetFootZ;
              pos.y = 0.22;
              ped.sideSign = -ped.sideSign;
              ped.sidewalkX = hb.centerX + ped.sideSign * (ped.isDedicatedBridgeCrosser ? hb.sideOffsetX : 15.4 + (i % 4) * 0.42);
              ped.crossTargetX = ped.sidewalkX;
              ped.bridgeCooldown = 14.0;
              if (ped.isDedicatedBridgeCrosser) {
                // Loop back smoothly across the bridge from the opposite sidewalk
                ped.bridgeMode = 'TO_FOOT';
              } else {
                ped.bridgeMode = 'NONE';
                ped.bridgeIdx = -1;
              }
            } else {
              pos.z += walkSpd * dt;
              pos.y = this.getBridgeStairY(hb.z, pos.z, hb.deckY);
              ped.group.rotation.y = 0;
            }
          }

          const stepDist = Math.hypot(pos.x - prevPedX, pos.z - prevPedZ);
          if (stepDist > 0.002) {
            ped.phase += stepDist * 3.2;
            const walkSwing = Math.sin(ped.phase) * 0.44;
            ped.legL.rotation.x = walkSwing;
            ped.legR.rotation.x = -walkSwing;
            ped.armL.rotation.x = -walkSwing * 0.7;
            ped.armR.rotation.x = walkSwing * 0.7;
          }
          ped.armL.rotation.z = 0;
          ped.armR.rotation.z = 0;
          continue;
        }
      }

      // Evaluate nearest traffic danger (player bus + all visible NPC vehicles) for ground sidewalk walkers
      let closestThreatDist = Infinity;
      let threatX = corridorCenterX;
      let threatSpeed = 0;

      const dzPlayer = pos.z - vehicleZ;
      const dxPlayer = pos.x - busX;
      const distPlayer = Math.hypot(dxPlayer, dzPlayer);
      if (distPlayer < closestThreatDist) {
        closestThreatDist = distPlayer;
        threatX = busX;
        threatSpeed = speedMps;
      }

      const isVehicleApproachingFast =
        Math.abs(dzPlayer) < Math.max(24, speedMps * 2.4) && Math.abs(dxPlayer) < 6.5 && speedMps > 2.5;

      for (let t = 0; t < this.trafficMeshes.length; t++) {
        const veh = this.trafficMeshes[t];
        if (!veh.visible) continue;
        const vDz = pos.z - veh.position.z;
        if (Math.abs(vDz) > 42) continue;
        const vDx = pos.x - veh.position.x;
        if (Math.abs(vDx) > 22) continue;
        const d = Math.hypot(vDx, vDz);
        if (d < closestThreatDist) {
          closestThreatDist = d;
          threatX = veh.position.x;
          threatSpeed = veh.userData?.currentSpeed || 10;
        }
      }

      // Horn blasts within 18m scare pedestrians back; sidewalk walkers ignore distant lanes
      const hornScare = this.hornPanicTimer > 0 && distPlayer < 18;
      const onRoadAsphalt = Math.abs(pos.x - corridorCenterX) < 14.3;
      const threatNearSidewalk = Math.abs(pos.x - threatX) < 4.5 && closestThreatDist < 9.2 && threatSpeed > 3.5;

      if (hornScare || isVehicleApproachingFast || onRoadAsphalt || threatNearSidewalk) {
        ped.panicTimer = Math.max(ped.panicTimer, onRoadAsphalt ? 1.4 : 0.9);
        ped.isCrossing = false;
      }

      if (ped.panicTimer > 0) {
        ped.panicTimer = Math.max(0, ped.panicTimer - dt);
        const relX = pos.x - corridorCenterX;
        const escapeSign = relX !== 0 ? Math.sign(relX) : ped.sideSign;
        const safeSidewalkX = corridorCenterX + escapeSign * 16.4;
        const dxToSafe = safeSidewalkX - pos.x;
        if (Math.abs(dxToSafe) > 0.08) {
          const escapeStep = Math.sign(dxToSafe) * Math.min(Math.abs(dxToSafe), 5.6 * dt);
          pos.x += escapeStep;
          ped.group.rotation.y = escapeSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        } else {
          pos.z += ped.walkDirZ * (ped.baseSpeed * 1.4) * dt;
          ped.group.rotation.y = ped.walkDirZ > 0 ? 0 : Math.PI;
          if (!hornScare && !threatNearSidewalk) {
            ped.panicTimer = 0;
          }
        }

        if (closestThreatDist < 3.8 && Math.abs(pos.x - threatX) < 3.4) {
          pos.x = corridorCenterX + escapeSign * 15.8;
        }
        pos.y = this.getWalkSurfaceHeightAt(pos.x, pos.z);

        const stepDist = Math.hypot(pos.x - prevPedX, pos.z - prevPedZ);
        if (stepDist > 0.002) {
          ped.phase += stepDist * 3.6;
          const sprintSwing = Math.sin(ped.phase) * 0.58;
          ped.legL.rotation.x = sprintSwing;
          ped.legR.rotation.x = -sprintSwing;
          ped.armL.rotation.x = -sprintSwing * 0.75;
          ped.armR.rotation.x = sprintSwing * 0.75;
        } else {
          ped.legL.rotation.x = THREE.MathUtils.lerp(ped.legL.rotation.x, 0, Math.min(1, dt * 12));
          ped.legR.rotation.x = THREE.MathUtils.lerp(ped.legR.rotation.x, 0, Math.min(1, dt * 12));
          ped.armL.rotation.x = THREE.MathUtils.lerp(ped.armL.rotation.x, 0, Math.min(1, dt * 12));
          ped.armR.rotation.x = THREE.MathUtils.lerp(ped.armR.rotation.x, 0, Math.min(1, dt * 12));
        }
        ped.armL.rotation.z = 0.08;
        ped.armR.rotation.z = -0.08;
      } else {
        pos.x = THREE.MathUtils.lerp(pos.x, ped.sidewalkX, Math.min(1, dt * 4));
        pos.z += ped.walkDirZ * ped.baseSpeed * dt;
        pos.y = this.getWalkSurfaceHeightAt(pos.x, pos.z);
        ped.group.rotation.y = ped.walkDirZ > 0 ? 0 : Math.PI;

        const stepDist = Math.hypot(pos.x - prevPedX, pos.z - prevPedZ);
        if (stepDist > 0.002) {
          ped.phase += stepDist * 3.1;
          const walkSwing = Math.sin(ped.phase) * 0.42;
          ped.legL.rotation.x = walkSwing;
          ped.legR.rotation.x = -walkSwing;
          ped.armL.rotation.x = -walkSwing * 0.7;
          ped.armR.rotation.x = walkSwing * 0.7;
        } else {
          ped.legL.rotation.x = THREE.MathUtils.lerp(ped.legL.rotation.x, 0, Math.min(1, dt * 10));
          ped.legR.rotation.x = THREE.MathUtils.lerp(ped.legR.rotation.x, 0, Math.min(1, dt * 10));
          ped.armL.rotation.x = THREE.MathUtils.lerp(ped.armL.rotation.x, 0, Math.min(1, dt * 10));
          ped.armR.rotation.x = THREE.MathUtils.lerp(ped.armR.rotation.x, 0, Math.min(1, dt * 10));
        }
        ped.armL.rotation.z = 0;
        ped.armR.rotation.z = 0;
      }
    }
  }

  private createExhaustSystem() {
    const pCount = 35;
    const geometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(pCount * 3);

    for (let i = 0; i < pCount * 3; i += 3) {
      posArray[i] = -0.95;
      posArray[i + 1] = 0.4;
      posArray[i + 2] = -2.6;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const material = new THREE.PointsMaterial({
      color: 0x3f3f46,
      size: 0.45,
      transparent: true,
      opacity: 0.6,
    });

    const points = new THREE.Points(geometry, material);
    return { points, posArray };
  }

  private createEngineSmokePool() {
    this.engineSmokeGroup = new THREE.Group();
    this.engineSmokeGeo = new THREE.SphereGeometry(0.24, 8, 8);
    this.engineSmokeMat = new THREE.MeshBasicMaterial({
      color: 0x52525b,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.engineSmokeMeshes = [];
    this.engineSmokeSeeds = [];
    for (let i = 0; i < 18; i++) {
      const puff = new THREE.Mesh(this.engineSmokeGeo, this.engineSmokeMat);
      puff.visible = false;
      this.engineSmokeGroup.add(puff);
      this.engineSmokeMeshes.push(puff);
      this.engineSmokeSeeds.push({
        age: (i / 18) * 1.4,
        life: 1.1 + (i % 5) * 0.14,
        vx: ((i % 3) - 1) * 0.35,
        vy: 1.45 + (i % 4) * 0.25,
        vz: -0.35 - (i % 3) * 0.18,
      });
    }
    this.scene.add(this.engineSmokeGroup);
  }

  private setupRain() {
    const rainCount = this.isAndroid || this.isSoftwareGl ? 220 : 560;
    const rainGeo = new THREE.BufferGeometry();
    // 2 vertices per falling rain streak (top and bottom of diagonal drop)
    const rainPos = new Float32Array(rainCount * 6);
    const rainSpeeds = new Float32Array(rainCount);

    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 44;
      const ry = Math.random() * 24;
      const rz = (Math.random() - 0.5) * 58;
      const streakLen = 0.7 + Math.random() * 0.45;
      const base = i * 6;
      rainPos[base] = rx;
      rainPos[base + 1] = ry + streakLen;
      rainPos[base + 2] = rz;
      rainPos[base + 3] = rx - 0.08;
      rainPos[base + 4] = ry;
      rainPos[base + 5] = rz + 0.04;
      rainSpeeds[i] = 24 + Math.random() * 11;
    }

    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    this.rainPositions = rainPos;
    this.rainSpeeds = rainSpeeds;
    this.rainParticles = new THREE.LineSegments(rainGeo, rainMat);
    this.rainParticles.frustumCulled = false;
    this.rainParticles.visible = false;
    this.scene.add(this.rainParticles);
  }

  /**
   * Main 60 FPS Render Tick
   */
  public update(params: SceneUpdateParams, rawDt: number) {
    if (this.isDisposed || this.isContextLost) return;
    const dt = Math.min(0.05, Math.max(0.001, Number.isFinite(rawDt) ? rawDt : 0.016));
    const expAlpha = (k: number) => 1 - Math.exp(-k * dt);
    const speedKmH = Number.isFinite(params.speedKmH) ? params.speedKmH : 0;
    const steeringWheelAngleDeg = Number.isFinite(params.steeringWheelAngleDeg) ? params.steeringWheelAngleDeg : 0;
    const laneOffsetMeters = Number.isFinite(params.laneOffsetMeters) ? params.laneOffsetMeters : 0;
    const roadDistanceTraveled = Number.isFinite(params.roadDistanceTraveled) ? params.roadDistanceTraveled : 0;
    const {
      gear,
      isBraking,
      turnSignal,
      hazardLights,
      wipersActive,
      isEngineRunning,
      upgrades,
      doorState,
      hasConductor,
      isSteppedDown,
      junctions,
      isBoardingPassengers,
      fuelPercent,
      throttle,
    } = params;

    const speedMps = (speedKmH * 1000) / 3600;

    // Sync Day/Night Atmosphere & Headlights
    this.setNightMode(!!params.isNightTrip);

    // Occasional Lagos Rain Atmosphere & Wet Asphalt Sheen
    const targetRain = params.isRaining ? Math.max(0.15, Math.min(1, params.rainIntensity ?? 0.85)) : 0;
    this.currentRainIntensity = THREE.MathUtils.lerp(this.currentRainIntensity, targetRain, Math.min(1, dt * 1.8));
    if (this.currentRainIntensity < 0.01 && targetRain === 0) {
      this.currentRainIntensity = 0;
    }
    if (Math.abs(this.currentRainIntensity - this.lastAtmosphereRain) > 0.015) {
      this.lastAtmosphereRain = this.currentRainIntensity;
      this.applyAtmosphereColors(this.isNightMode, this.currentRainIntensity);
      if (this.roadManager) {
        this.roadManager.setRainWetness(this.currentRainIntensity);
      }
    }
    if (this.rainParticles && this.rainPositions && this.rainSpeeds) {
      const showRain = this.currentRainIntensity > 0.03;
      this.rainParticles.visible = showRain;
      if (showRain) {
        const focusX = isSteppedDown ? this.driverWalkPos.x : this.busRoot.position.x;
        const focusZ = isSteppedDown ? this.driverWalkPos.z : this.busRoot.position.z;
        const focusGroundY = this.getSurfaceHeightAt(focusX, focusZ);
        this.rainParticles.position.set(focusX, focusGroundY, focusZ + (isSteppedDown ? 0 : 8));
        const rMat = this.rainParticles.material as THREE.LineBasicMaterial;
        rMat.opacity = 0.12 + this.currentRainIntensity * 0.42;
        const totalDrops = this.rainSpeeds.length;
        const activeDrops = Math.max(40, Math.floor(totalDrops * (0.35 + this.currentRainIntensity * 0.65)));
        const posAttr = this.rainParticles.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < totalDrops; i++) {
          const base = i * 6;
          if (i >= activeDrops) {
            this.rainPositions[base + 1] = -20;
            this.rainPositions[base + 4] = -20;
            continue;
          }
          const fall = this.rainSpeeds[i] * dt;
          const windX = -2.2 * dt;
          let yBot = this.rainPositions[base + 4] - fall;
          let xBot = this.rainPositions[base + 3] + windX;
          let zBot = this.rainPositions[base + 5];
          if (yBot < -0.5) {
            yBot = 20 + Math.random() * 5;
            xBot = (Math.random() - 0.5) * 44;
            zBot = (Math.random() - 0.5) * 58;
          }
          const streakLen = 0.65 + this.currentRainIntensity * 0.5;
          this.rainPositions[base + 3] = xBot;
          this.rainPositions[base + 4] = yBot;
          this.rainPositions[base + 5] = zBot;
          this.rainPositions[base] = xBot + 0.09;
          this.rainPositions[base + 1] = yBot + streakLen;
          this.rainPositions[base + 2] = zBot - 0.04;
        }
        posAttr.needsUpdate = true;
      }
    }

    // Animate Police Station & Night Checkpoint Flashing Patrol Bars
    const strobeOn = Math.floor(Date.now() / 220) % 2 === 0;
    for (let i = 0; i < this.jailStationStrobes.length; i++) {
      const sb = this.jailStationStrobes[i];
      (sb.blue.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x3b82f6 : 0x1e293b);
      (sb.red.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x1e293b : 0xef4444);
    }
    for (let i = 0; i < this.policeCheckpoints.length; i++) {
      const cp = this.policeCheckpoints[i];
      (cp.lightBarL.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x3b82f6 : 0x1e293b);
      (cp.lightBarR.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x1e293b : 0xef4444);
    }
    if (this.lastmaPursuitActive && this.lastmaPursuitCar) {
      const lbL = this.lastmaPursuitCar.userData?.lightBarL as THREE.Mesh | undefined;
      const lbR = this.lastmaPursuitCar.userData?.lightBarR as THREE.Mesh | undefined;
      if (lbL) (lbL.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x3b82f6 : 0x1e3a8a);
      if (lbR) (lbR.material as THREE.MeshBasicMaterial).color.setHex(strobeOn ? 0x7f1d1d : 0xef4444);
    }

    // 1. Synchronize Junction Stop Models
    if (junctions && junctions.length > 0) {
      this.syncJunctionShelters(junctions);
    }

    // ========================================================
    // 2. SMOOTH DETERMINISTIC VEHICLE KINEMATICS & SUSPENSION
    // ========================================================
    const steerNorm = Math.max(-1.0, Math.min(1.0, (steeringWheelAngleDeg || 0) / 90));

    // Obstacle and curb collision detection along Lagos corridor
    const collisionCheck = this.resolveVehicleObstacleCollisions(
      laneOffsetMeters,
      roadDistanceTraveled,
      speedMps,
      dt
    );
    const targetX = collisionCheck.x;
    const targetZ = collisionCheck.z;

    if (collisionCheck.collided && collisionCheck.message) {
      const now = performance.now();
      if (now - this.lastCollisionAlertTime > 1200) {
        this.lastCollisionAlertTime = now;
        if (this.lastCollisionWasHard || speedMps > 8.5) {
          this.bumpImpulse = 0.75;
          this.bumpTimer = 0;
          soundEngine.playCrash();
        } else {
          this.bumpImpulse = 0.25;
          this.bumpTimer = 0;
          soundEngine.playPotholeThud();
        }
        this.pendingCollisionMessage = collisionCheck.message;
      }
    }

    this.isStoryModeActive = Boolean(params.isStoryMode);

    const safeX = Number.isFinite(targetX) ? targetX : 0;
    const safeZ = Number.isFinite(targetZ) ? targetZ : 0;
    const rawGroundY = this.getSurfaceHeightAt(safeX, safeZ);
    const groundOffsetY = Number.isFinite(rawGroundY) ? rawGroundY : 0;
    this.busRoot.position.x = safeX;
    this.busRoot.position.z = safeZ;
    this.busRoot.position.y = 0.85 + groundOffsetY;

    // 2b. Animate LASTMA Pursuit Car behind player during active chase
    if (this.lastmaPursuitActive && this.lastmaPursuitCar) {
      this.lastmaPursuitCar.visible = true;
      const followOffset = 11.2 + Math.sin(performance.now() * 0.0024) * 2.0;
      const targetPursuitZ = safeZ - Math.max(6.8, followOffset);
      const targetPursuitX =
        safeZ >= 2000
          ? safeX
          : THREE.MathUtils.clamp(safeX, -11.5, 11.5);
      if (!Number.isFinite(this.lastmaPursuitPosX) || !Number.isFinite(this.lastmaPursuitPosZ)) {
        this.lastmaPursuitPosX = targetPursuitX;
        this.lastmaPursuitPosZ = targetPursuitZ;
      }
      this.lastmaPursuitPosX = THREE.MathUtils.lerp(this.lastmaPursuitPosX, targetPursuitX, expAlpha(3.6));
      this.lastmaPursuitPosZ = THREE.MathUtils.lerp(this.lastmaPursuitPosZ, targetPursuitZ, expAlpha(5.2));
      const pGroundY = this.getSurfaceHeightAt(this.lastmaPursuitPosX, this.lastmaPursuitPosZ);
      this.lastmaPursuitCar.position.set(
        this.lastmaPursuitPosX,
        Number.isFinite(pGroundY) ? pGroundY : 0,
        this.lastmaPursuitPosZ
      );
      const desiredYaw = Math.atan2(safeX - this.lastmaPursuitPosX, Math.max(2.5, safeZ - this.lastmaPursuitPosZ));
      this.lastmaPursuitYaw = THREE.MathUtils.lerp(this.lastmaPursuitYaw, desiredYaw, expAlpha(6.0));
      this.lastmaPursuitCar.rotation.set(0, this.lastmaPursuitYaw, 0);
      this.lastmaPursuitWheelRad = (this.lastmaPursuitWheelRad + Math.max(6, speedMps) * dt * 2.6) % (Math.PI * 200);
      const pWheels = this.lastmaPursuitCar.userData?.wheels as THREE.Group[] | undefined;
      if (pWheels) {
        for (let i = 0; i < pWheels.length; i++) {
          pWheels[i].rotation.x = this.lastmaPursuitWheelRad;
        }
      }
    }

    this.smoothedSteerNorm = THREE.MathUtils.lerp(
      this.smoothedSteerNorm,
      steerNorm,
      expAlpha(26.0)
    );

    if (params.headingYaw !== undefined && Number.isFinite(params.headingYaw)) {
      const twoPi = Math.PI * 2;
      const yawDiff = (((params.headingYaw - this.busHeadingYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
      this.busHeadingYaw = (((this.busHeadingYaw + yawDiff * expAlpha(30.0) + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
    }

    const speedRatioRoll = Math.min(1.0, speedMps / 22);
    const targetBodyRoll = -this.smoothedSteerNorm * speedRatioRoll * (gear === 'R' ? -0.025 : 0.048);
    const targetBodyPitch = isBraking ? 0.03 : throttle > 0.1 ? (gear === 'R' ? 0.018 : -0.022) : 0;

    this.smoothedBodyRoll = THREE.MathUtils.lerp(this.smoothedBodyRoll, targetBodyRoll, expAlpha(16.0));
    this.smoothedBodyPitch = THREE.MathUtils.lerp(this.smoothedBodyPitch, targetBodyPitch, expAlpha(16.0));

    this.busRoot.rotation.order = 'YXZ';
    this.busRoot.rotation.y = this.busHeadingYaw;
    this.busRoot.rotation.z = this.smoothedBodyRoll;
    this.busRoot.rotation.x = this.smoothedBodyPitch;

    // Outer knuckle strictly handles Y-axis steering yaw: Turning left steers toward +X (left of road)
    const frontSteerAngle = -this.smoothedSteerNorm * 0.48;
    this.leftFrontWheel.rotation.set(0, frontSteerAngle, 0);
    this.rightFrontWheel.rotation.set(0, frontSteerAngle, 0);

    // Inner spinHub strictly handles concentric X-axis rolling spin (v / r where r = 0.4m => * 2.5 rad/m)
    this.wheelRotationRad = (this.wheelRotationRad + (gear === 'R' ? -1 : 1) * speedMps * dt * 2.5) % (Math.PI * 200);

    const lfSpinHub = this.leftFrontWheel.userData?.spinHub as THREE.Group | undefined;
    const rfSpinHub = this.rightFrontWheel.userData?.spinHub as THREE.Group | undefined;
    if (lfSpinHub) lfSpinHub.rotation.set(this.wheelRotationRad, 0, 0);
    if (rfSpinHub) rfSpinHub.rotation.set(this.wheelRotationRad, 0, 0);

    this.rearWheels.forEach((w) => {
      w.rotation.set(0, 0, 0);
      const rSpinHub = w.userData?.spinHub as THREE.Group | undefined;
      if (rSpinHub) {
        rSpinHub.rotation.set(this.wheelRotationRad, 0, 0);
      } else {
        w.rotation.x = this.wheelRotationRad;
      }
    });

    const isKekeVehicle = this.isKekeId(this.currentBusId);
    const isCompactVehicle = this.isCompactCarId(this.currentBusId);

    // 3. Cockpit 3D Steering Wheel / Keke Handlebar
    const show3DCockpitWheel = params.cameraMode !== 'FIRST_PERSON' || isSteppedDown;
    this.steeringWheelMesh.visible = show3DCockpitWheel;
    this.speedNeedle.visible = show3DCockpitWheel;
    this.tachNeedle.visible = show3DCockpitWheel;
    this.fuelNeedle.visible = show3DCockpitWheel;
    this.accelNeedle.visible = show3DCockpitWheel;
    if (isKekeVehicle) {
      this.steeringWheelMesh.rotation.y = -this.smoothedSteerNorm * 0.42;
      this.steeringWheelMesh.rotation.z = 0;
    } else {
      this.steeringWheelMesh.rotation.z = -THREE.MathUtils.degToRad(steeringWheelAngleDeg);
    }

    // 4. Working Dashboard Needles (All 4 Working Gauges)
    const dashSpeedRatio = Math.min(1.0, speedKmH / 140);
    this.speedNeedle.rotation.z = -Math.PI * 0.75 + dashSpeedRatio * (Math.PI * 1.5);

    const rpm = isEngineRunning ? 800 + (speedKmH / 85) * 3500 + (throttle > 0 ? 1200 : 0) : 0;
    const rpmRatio = Math.min(1.0, rpm / 5500);
    this.tachNeedle.rotation.z = -Math.PI * 0.75 + rpmRatio * (Math.PI * 1.5);

    const fuelRatio = Math.min(1.0, Math.max(0, fuelPercent / 100));
    this.fuelNeedle.rotation.z = -Math.PI * 0.75 + fuelRatio * (Math.PI * 1.4);

    const accelRatio = isEngineRunning ? (throttle > 0 ? Math.min(1.0, 0.25 + throttle * 0.75) : 0.04) : 0;
    this.accelNeedle.rotation.z = -Math.PI * 0.75 + accelRatio * (Math.PI * 1.4);

    // Smooth Collision Impulse Damping + Idle/Crank/Rev Engine Vibration (Visual feedback for silent iOS/mobile)
    if (this.bumpImpulse > 0.01) {
      this.bumpTimer += dt * 14;
      const decay = Math.exp(-this.bumpTimer * 0.55);
      const bounceY = Math.abs(Math.sin(this.bumpTimer)) * this.bumpImpulse * 0.14 * decay;
      const pitchWobble = Math.sin(this.bumpTimer * 1.2) * this.bumpImpulse * 0.04 * decay;
      const rollWobble = Math.cos(this.bumpTimer * 0.9) * this.bumpImpulse * 0.025 * decay;

      this.busBody.position.y = -0.85 + bounceY;
      this.busBody.rotation.x = pitchWobble;
      this.busBody.rotation.z = rollWobble;

      this.bumpImpulse *= Math.pow(0.08, dt);
    } else if (isEngineRunning || params.isCranking) {
      const nowSec = performance.now() * 0.001;
      const cranking = Boolean(params.isCranking);
      const vibFreq = cranking
        ? (isKekeVehicle ? 26 : 17)
        : isKekeVehicle
        ? 44 + speedKmH * 0.35 + (throttle > 0 ? 18 : 0)
        : 26 + speedKmH * 0.22 + (throttle > 0 ? 11 : 0);
      const vibAmpY = cranking
        ? (isKekeVehicle ? 0.014 : 0.011)
        : isKekeVehicle
        ? (throttle > 0 ? 0.011 : 0.0065)
        : (throttle > 0 ? 0.0065 : 0.0038);
      const vibAmpRoll = cranking
        ? 0.0075
        : isKekeVehicle
        ? (throttle > 0 ? 0.0065 : 0.0035)
        : (throttle > 0 ? 0.0032 : 0.0018);
      this.busBody.position.y = -0.85 + Math.sin(nowSec * vibFreq) * vibAmpY;
      this.busBody.rotation.x = Math.cos(nowSec * vibFreq * 0.5) * (vibAmpY * 0.35);
      this.busBody.rotation.z = Math.sin(nowSec * vibFreq * 0.85) * vibAmpRoll;
    } else {
      this.busBody.position.y = -0.85;
      this.busBody.rotation.x = 0;
      this.busBody.rotation.z = 0;
    }

    // 5. Blinker flashers
    this.blinkerTimer += dt * 4;
    const isBlinkerOn = Math.floor(this.blinkerTimer) % 2 === 0;

    const lBlinkMat = this.leftBlinker.material as THREE.MeshBasicMaterial;
    const rBlinkMat = this.rightBlinker.material as THREE.MeshBasicMaterial;
    const dashLMat = this.dashLeftBlinker.material as THREE.MeshBasicMaterial;
    const dashRMat = this.dashRightBlinker.material as THREE.MeshBasicMaterial;

    if (hazardLights) {
      lBlinkMat.color.setHex(isBlinkerOn ? 0xf59e0b : 0x291804);
      rBlinkMat.color.setHex(isBlinkerOn ? 0xf59e0b : 0x291804);
      dashLMat.color.setHex(isBlinkerOn ? 0x22c55e : 0x14532d);
      dashRMat.color.setHex(isBlinkerOn ? 0x22c55e : 0x14532d);
    } else if (turnSignal === 'LEFT') {
      lBlinkMat.color.setHex(isBlinkerOn ? 0xf59e0b : 0x291804);
      rBlinkMat.color.setHex(0x291804);
      dashLMat.color.setHex(isBlinkerOn ? 0x22c55e : 0x14532d);
      dashRMat.color.setHex(0x14532d);
    } else if (turnSignal === 'RIGHT') {
      lBlinkMat.color.setHex(0x291804);
      rBlinkMat.color.setHex(isBlinkerOn ? 0xf59e0b : 0x291804);
      dashLMat.color.setHex(0x14532d);
      dashRMat.color.setHex(isBlinkerOn ? 0x22c55e : 0x14532d);
    } else {
      lBlinkMat.color.setHex(0x291804);
      rBlinkMat.color.setHex(0x291804);
      dashLMat.color.setHex(0x14532d);
      dashRMat.color.setHex(0x14532d);
    }

    // Brake lights
    const lBrakeMat = this.leftBrakeLight.material as THREE.MeshBasicMaterial;
    const rBrakeMat = this.rightBrakeLight.material as THREE.MeshBasicMaterial;
    if (isBraking) {
      lBrakeMat.color.setHex(0xff0000);
      rBrakeMat.color.setHex(0xff0000);
    } else {
      lBrakeMat.color.setHex(0x500707);
      rBrakeMat.color.setHex(0x500707);
    }

    // Reverse backup lights
    const isReversingGear = gear === 'R';
    const lRevMat = this.leftReverseLight.material as THREE.MeshStandardMaterial;
    const rRevMat = this.rightReverseLight.material as THREE.MeshStandardMaterial;
    if (isReversingGear) {
      lRevMat.color.setHex(0xffffff);
      lRevMat.emissive.setHex(0xffffff);
      lRevMat.emissiveIntensity = 2.5;
      rRevMat.color.setHex(0xffffff);
      rRevMat.emissive.setHex(0xffffff);
      rRevMat.emissiveIntensity = 2.5;
    } else {
      lRevMat.color.setHex(0x27272a);
      lRevMat.emissive.setHex(0x000000);
      lRevMat.emissiveIntensity = 0;
      rRevMat.color.setHex(0x27272a);
      rRevMat.emissive.setHex(0x000000);
      rRevMat.emissiveIntensity = 0;
    }

    // 6. Sliding Passenger Door Animation (Keke is open-sided with no doors)
    if (isKekeVehicle) {
      this.doorSlidePos = 1.0;
      if (this.doorStepLight) {
        this.doorStepLight.intensity = 0;
      }
    } else {
      const targetDoorPos = doorState === 'OPEN' ? 1.0 : 0.0;
      this.doorSlidePos = THREE.MathUtils.lerp(this.doorSlidePos, targetDoorPos, dt * 8.5);
      if (isCompactVehicle) {
        const baseDoorX =
          this.currentBusId === 'ARMY_JEEP' ||
          this.currentBusId === 'TOKUNBO_CRV' ||
          this.currentBusId === 'TOYOTA_FORTUNER' ||
          this.currentBusId === 'KIA_CARNIVAL'
            ? 1.06
            : this.currentBusId === 'BENZ_E'
            ? 1.02
            : 0.98;
        this.slidingDoorGroup.position.x = -baseDoorX - this.doorSlidePos * 0.18;
        this.slidingDoorGroup.position.z = -this.doorSlidePos * 0.72;
      } else {
        this.slidingDoorGroup.position.z = -this.doorSlidePos * 1.35;
        this.slidingDoorGroup.position.x = -1.18 - Math.sin(this.doorSlidePos * Math.PI * 0.5) * 0.14;
      }
      if (this.doorStepLight) {
        this.doorStepLight.intensity = this.doorSlidePos * 2.8;
      }
    }

    // 6a. Dynamically show/hide 3D Seated Passengers inside the Danfo cabin matching exact passengerCount!
    const currentPaxCount = params.passengerCount || 0;
    this.cabinPassengerMeshes.forEach((pMesh, idx) => {
      pMesh.visible = idx < currentPaxCount;
    });

    // 6b. Rear Boot (Trunk) Door Animation & Load Check (Disabled on open Keke)
    if (isKekeVehicle) {
      this.bootDoorAngle = 0;
      this.bootDoorGroup.rotation.x = 0;
      if (this.bootLuggageGroup) this.bootLuggageGroup.visible = false;
      if (this.bootInteriorLight) this.bootInteriorLight.intensity = 0;
    } else {
      const targetBootAngle = params.bootState === 'OPEN' ? Math.PI * 0.58 : 0.0;
      this.bootDoorAngle = THREE.MathUtils.lerp(this.bootDoorAngle, targetBootAngle, dt * 6.5);
      this.bootDoorGroup.rotation.x = this.bootDoorAngle;
      const hasCargoLoad = Boolean(params.activeDelivery) || Boolean(params.hasBootCargo) || currentPaxCount > 0;
      if (this.bootLuggageGroup) {
        this.bootLuggageGroup.visible = this.bootDoorAngle > 0.12 && hasCargoLoad;
      }
      if (this.bootInteriorLight) {
        this.bootInteriorLight.intensity = Math.max(0, this.bootDoorAngle) * 2.4;
      }
    }

    // 6c. Sync Player Gender & Equipped Outfit live (for instant Boutique preview & ownership switching)
    if (params.playerGender && params.playerGender !== this.playerGender) {
      this.setPlayerGender(params.playerGender);
    }
    if (params.equippedOutfitId && params.equippedOutfitId !== this.equippedOutfitId) {
      this.setPlayerOutfit(params.equippedOutfitId);
    }

    // 7. Conductor Character Positioning:
    // - On foot when player steps out;
    // - Mounted firmly on the RIGHT (-X) step-well holding the yellow grab pole whenever door is open;
    // - Seated inside on curbside jump seat whenever sliding door is closed!
    const condArmL = this.conductorMesh.userData?.leftArm as THREE.Object3D | undefined;
    const condArmR = this.conductorMesh.userData?.rightArm as THREE.Object3D | undefined;
    const condElbowL = this.conductorMesh.userData?.leftElbow as THREE.Object3D | undefined;
    const condElbowR = this.conductorMesh.userData?.rightElbow as THREE.Object3D | undefined;

    if (condArmL) condArmL.rotation.set(0, 0, 0.045);
    if (condArmR) condArmR.rotation.set(0, 0, -0.045);
    if (condElbowL) condElbowL.rotation.set(0, 0, 0);
    if (condElbowR) condElbowR.rotation.set(0, 0, 0);

    if (hasConductor) {
      if (isSteppedDown) {
        if (this.conductorSeatedMesh) this.conductorSeatedMesh.visible = false;
        this.conductorMesh.visible = true;
        const cosYaw = Math.cos(this.busHeadingYaw);
        const sinYaw = Math.sin(this.busHeadingYaw);
        const condWorldX = this.busRoot.position.x - 2.05 * cosYaw + 0.45 * sinYaw;
        const condWorldZ = this.busRoot.position.z + 2.05 * sinYaw + 0.45 * cosYaw;
        const condWorldY = this.getWalkSurfaceHeightAt(condWorldX, condWorldZ, params.tutorialSafehouseZ);
        const busFloorWorldY = this.busRoot.position.y - 0.85;
        this.conductorMesh.position.set(-2.05, Math.max(0.02, condWorldY - busFloorWorldY), 0.45);
        this.conductorMesh.rotation.set(0, -Math.PI * 0.25, 0);
        this.conductorClapTimer += dt * 5;
        const waveSwing = Math.sin(this.conductorClapTimer) * 0.35;
        if (condArmR) {
          condArmR.rotation.z = -1.6 + waveSwing;
        } else if (this.conductorMesh.children.length >= 5) {
          this.conductorMesh.children[4].rotation.z = waveSwing;
        }
      } else if (this.doorSlidePos > 0.25) {
        if (this.conductorSeatedMesh) this.conductorSeatedMesh.visible = false;
        this.conductorMesh.visible = true;
        // Feet planted firmly on stepPlate (-1.06, 0.77, 0.38); leans slightly out holding grabPole (-1.09, 1.48, 0.98)
        this.conductorMesh.position.set(-1.04, 0.77, 0.56);
        this.conductorMesh.rotation.set(0, -Math.PI * 0.22, 0.08);
        this.conductorClapTimer += dt * (speedKmH > 12 ? 4.5 : 6.2);

        // Right arm (bus-side) always holds the yellow grab pole securely
        if (condArmR) {
          condArmR.rotation.set(-1.25, 0, -0.24);
        }
        if (condElbowR) {
          condElbowR.rotation.x = -0.62;
        }

        // Left arm (curb-side) calls/slaps bus side when slow, or braces upper door frame at speed
        if (speedKmH < 18) {
          const slapSwing = Math.sin(this.conductorClapTimer) * 0.32;
          if (condArmL) {
            condArmL.rotation.set(-0.32, 0, -1.15 + slapSwing);
          }
          if (condElbowL) {
            condElbowL.rotation.x = -0.35;
          }
        } else {
          if (condArmL) {
            condArmL.rotation.set(-0.95, 0, -0.2);
          }
          if (condElbowL) {
            condElbowL.rotation.x = -0.48;
          }
        }
      } else {
        this.conductorMesh.visible = false;
        if (this.conductorSeatedMesh) {
          this.conductorSeatedMesh.visible = true;
        }
      }
    } else {
      this.conductorMesh.visible = false;
      if (this.conductorSeatedMesh) {
        this.conductorSeatedMesh.visible = false;
      }
    }

    // 8. Dangling Rosary Physics Swing
    const targetRosary = -steerNorm * 0.45 + (isBraking ? 0.35 : 0);
    const rosaryDiff = targetRosary - this.rosarySwingAngle;
    this.rosaryVel += rosaryDiff * 25 * dt;
    this.rosaryVel *= Math.pow(0.2, dt);
    this.rosarySwingAngle += this.rosaryVel * dt;
    this.danglingRosary.rotation.z = this.rosarySwingAngle;

    // 9. Wipers
    if (wipersActive) {
      this.wiperAngle += this.wiperDirection * dt * 4.5;
      if (this.wiperAngle > 0.8) this.wiperDirection = -1;
      if (this.wiperAngle < -0.2) this.wiperDirection = 1;
      this.wipersGroup.children.forEach((w) => {
        w.rotation.z = this.wiperAngle;
      });
    }

    // 10. Upgrades Visibility
    this.bullBarMesh.visible = upgrades.heavyBullBar;
    this.roofSpeakersMesh.visible = upgrades.roofMegaSpeakers;
    if (this.underglowLight) {
      this.underglowLight.intensity = upgrades.customUnderglow ? 3.5 : 0;
    }
    if (this.underglowMeshGroup) {
      this.underglowMeshGroup.visible = upgrades.customUnderglow;
    }

    // ========================================================
    // 11. STRICT CAMERA MODES & ON-FOOT WALK MODE LOGIC
    // ========================================================
    const walkCam: WalkCameraMode =
      params.walkCameraMode || (params.walkThirdPerson === false ? 'EYES' : 'THIRD_PERSON');
    const modeKey = isSteppedDown ? `WALK_${walkCam}` : params.cameraMode;
    const modeJustChanged = modeKey !== this.lastCameraModeKey;
    this.lastCameraModeKey = modeKey;

    if (this.playerDriverMesh) {
      this.playerDriverMesh.visible = !isSteppedDown && params.cameraMode !== 'FIRST_PERSON';
    }

    if (isSteppedDown) {
      this.camera.up.set(0, 1, 0);
      const busX = this.busRoot.position.x;
      const busZ = this.busRoot.position.z;

      if (!this.wasSteppedDown) {
        const isInParkBay = busX <= -17.5 && Math.abs(busZ) <= 10;
        const spawnX = isInParkBay ? busX + 2.3 : busX + (busX > 3.5 ? -1 : 1) * 3.6;
        const spawnZ = isInParkBay ? busZ + 1.4 : busZ + 1.8;
        this.driverWalkPos.set(
          spawnX,
          this.getWalkSurfaceHeightAt(spawnX, spawnZ, params.tutorialSafehouseZ),
          spawnZ
        );
        this.walkBaseYaw = Math.atan2(
          this.driverWalkPos.x - busX,
          this.driverWalkPos.z - busZ
        );
        this.driverFacingYaw = this.walkBaseYaw + Math.PI;
        this.walkVelX = 0;
        this.walkVelZ = 0;
        this.walkGaitBlend = 0;
        this.driverWalkAnimTimer = 0;
      }
      this.wasSteppedDown = true;

      const yaw = this.walkBaseYaw + (params.cameraLookYaw || 0);
      const pitch = Math.max(-0.55, Math.min(0.55, params.cameraLookPitch || 0));

      const joyX = params.walkMoveX || 0;
      const joyZ = params.walkMoveZ || 0;
      const joyMag = Math.hypot(joyX, joyZ);

      const walkMaxSpeed = 3.55;
      let targetVelX = 0;
      let targetVelZ = 0;
      if (joyMag > 0.04) {
        const scaledMag = Math.min(1.0, (joyMag - 0.04) / 0.96);
        const dirX = joyX / joyMag;
        const dirZ = joyZ / joyMag;
        const fwdX = -Math.sin(yaw);
        const fwdZ = -Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        const moveDirX = fwdX * (-dirZ) + rightX * dirX;
        const moveDirZ = fwdZ * (-dirZ) + rightZ * dirX;
        const moveNorm = Math.hypot(moveDirX, moveDirZ) || 1;
        targetVelX = (moveDirX / moveNorm) * walkMaxSpeed * scaledMag;
        targetVelZ = (moveDirZ / moveNorm) * walkMaxSpeed * scaledMag;
      }

      const velAlpha = Math.min(1.0, dt * (joyMag > 0.04 ? 11.5 : 14.0));
      this.walkVelX = THREE.MathUtils.lerp(this.walkVelX, targetVelX, velAlpha);
      this.walkVelZ = THREE.MathUtils.lerp(this.walkVelZ, targetVelZ, velAlpha);

      const prevWalkX = this.driverWalkPos.x;
      const prevWalkZ = this.driverWalkPos.z;
      this.driverWalkPos.x += this.walkVelX * dt;
      this.driverWalkPos.z += this.walkVelZ * dt;

      // Solid collision with the parked vehicle so the player walks around it instead of inside it
      const dxBus = this.driverWalkPos.x - busX;
      const dzBus = this.driverWalkPos.z - busZ;
      const minBusX = isKekeVehicle ? 0.98 : isCompactVehicle ? 1.35 : 1.68;
      const minBusZ = isKekeVehicle ? 1.55 : isCompactVehicle ? 2.65 : 3.25;
      if (Math.abs(dxBus) < minBusX && Math.abs(dzBus) < minBusZ) {
        const overlapX = minBusX - Math.abs(dxBus);
        const overlapZ = minBusZ - Math.abs(dzBus);
        if (overlapX < overlapZ) {
          this.driverWalkPos.x = busX + (dxBus >= 0 ? minBusX : -minBusX);
        } else {
          this.driverWalkPos.z = busZ + (dzBus >= 0 ? minBusZ : -minBusZ);
        }
      }

      // Solid collision against active player house building core (front veranda & door remain freely walkable)
      for (const h of PLAYER_HOUSE_LOCATIONS) {
        if (h.tierIndex !== this.activeHomeTierIndex) continue;
        if (Math.abs(this.driverWalkPos.z - h.z) > 8.0) continue;
        const coreX = h.side === 'RIGHT' ? h.houseCenterX - 1.2 : h.houseCenterX + 1.2;
        const dxH = this.driverWalkPos.x - coreX;
        const dzH = this.driverWalkPos.z - h.z;
        const minHX = 3.4;
        const minHZ = 5.4;
        if (Math.abs(dxH) < minHX && Math.abs(dzH) < minHZ) {
          const overlapX = minHX - Math.abs(dxH);
          const overlapZ = minHZ - Math.abs(dzH);
          if (overlapX < overlapZ) {
            this.driverWalkPos.x = coreX + (dxH >= 0 ? minHX : -minHX);
          } else {
            this.driverWalkPos.z = h.z + (dzH >= 0 ? minHZ : -minHZ);
          }
        }
      }

      // Eko Housing Agency desk collision inside reception lobby
      if (this.housingAgencyZone) {
        const az = HOUSING_AGENCY_LOCATION.z;
        if (Math.abs(this.driverWalkPos.z - az) < 13 && this.driverWalkPos.x < -16.8) {
          this.driverWalkPos.x = Math.max(-26.4, this.driverWalkPos.x);
          this.driverWalkPos.z = Math.max(az - 11.4, Math.min(az + 11.4, this.driverWalkPos.z));
        }
      }

      // Zone 2 Police & LASTMA station building & wall collision (porch & reception doorway z=617..623 remain open)
      if (this.policeLastmaCompoundZone) {
        const cz = this.policeLastmaCompoundZone.compoundZ;
        if (this.driverWalkPos.x > 13.4 && this.driverWalkPos.z >= cz - 31.5 && this.driverWalkPos.z <= cz + 31.5) {
          this.driverWalkPos.z = Math.max(cz - 30.2, Math.min(cz + 30.2, this.driverWalkPos.z));
          this.driverWalkPos.x = Math.min(33.2, this.driverWalkPos.x);
          const inPorchDoorway = Math.abs(this.driverWalkPos.z - cz) <= 3.2;
          const solidWallMinX = inPorchDoorway ? 28.4 : 25.0;
          if (this.driverWalkPos.x > solidWallMinX && this.driverWalkPos.z >= cz - 16.5 && this.driverWalkPos.z <= cz + 16.5) {
            this.driverWalkPos.x = solidWallMinX;
          }
        }
      }

      // Unrestricted Lagos-wide free roam bounds (Mainland + Airport Spur + TMB + Marina + VI + Lekki + Ajah)
      this.driverWalkPos.x = Math.max(-155, Math.min(176, this.driverWalkPos.x));
      this.driverWalkPos.z = Math.max(-22, Math.min(9480, this.driverWalkPos.z));

      const actualDx = this.driverWalkPos.x - prevWalkX;
      const actualDz = this.driverWalkPos.z - prevWalkZ;
      const actualStepDist = Math.hypot(actualDx, actualDz);
      const actualSpeed = dt > 0 ? actualStepDist / dt : 0;

      if (actualSpeed > 0.18) {
        const moveYaw = Math.atan2(actualDx, actualDz);
        const twoPi = Math.PI * 2;
        const targetYawDiff = (((moveYaw - this.driverFacingYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
        this.driverFacingYaw += targetYawDiff * Math.min(1.0, dt * 10.5);
        // Tie stride phase directly to actual distance moved so shoes plant cleanly on asphalt without ice-skating
        this.driverWalkAnimTimer += actualStepDist * 3.1;
      }

      const targetGaitBlend = Math.min(1.0, actualSpeed / (walkMaxSpeed * 0.65));
      this.walkGaitBlend = THREE.MathUtils.lerp(
        this.walkGaitBlend,
        targetGaitBlend,
        Math.min(1.0, dt * (targetGaitBlend > this.walkGaitBlend ? 11.0 : 13.0))
      );

      const walkGroundY = this.getWalkSurfaceHeightAt(
        this.driverWalkPos.x,
        this.driverWalkPos.z,
        params.tutorialSafehouseZ
      );
      const gaitAmp = this.walkGaitBlend;
      const phase = this.driverWalkAnimTimer;
      const stepBounce = gaitAmp > 0.02 ? Math.abs(Math.sin(phase)) * 0.024 * gaitAmp : 0;
      this.driverWalkPos.y = walkGroundY;

      // Update 3D Stylized Player Character position, smooth turn & articulated limb kinematics
      if (this.driverCharacterGroup) {
        this.driverCharacterGroup.visible = walkCam !== 'EYES';
        this.driverCharacterGroup.position.set(
          this.driverWalkPos.x,
          walkGroundY + stepBounce,
          this.driverWalkPos.z
        );

        const twoPi = Math.PI * 2;
        const yawDiff = (((this.driverFacingYaw - this.driverCharacterGroup.rotation.y + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
        this.driverCharacterGroup.rotation.y += yawDiff * Math.min(1.0, dt * 12);

        const {
          leftLeg,
          rightLeg,
          leftKnee,
          rightKnee,
          leftArm,
          rightArm,
          leftElbow,
          rightElbow,
          torso,
          head,
        } = this.driverCharacterGroup.userData as {
          leftLeg?: THREE.Object3D;
          rightLeg?: THREE.Object3D;
          leftKnee?: THREE.Object3D;
          rightKnee?: THREE.Object3D;
          leftArm?: THREE.Object3D;
          rightArm?: THREE.Object3D;
          leftElbow?: THREE.Object3D;
          rightElbow?: THREE.Object3D;
          torso?: THREE.Object3D;
          head?: THREE.Object3D;
        };

        const hipSwing = Math.sin(phase) * 0.48 * gaitAmp;
        if (leftLeg) leftLeg.rotation.x = hipSwing;
        if (rightLeg) rightLeg.rotation.x = -hipSwing;

        // Knees flex strictly backward (>= 0 in Three.js +X rotation) during leg swing-through
        if (leftKnee) {
          leftKnee.rotation.x = (0.04 + Math.max(0, -Math.cos(phase + 0.35)) * 0.62) * gaitAmp;
        }
        if (rightKnee) {
          rightKnee.rotation.x = (0.04 + Math.max(0, Math.cos(phase + 0.35)) * 0.62) * gaitAmp;
        }

        // Natural counter-swinging shoulders & forward-flexing forearms
        if (leftArm) {
          leftArm.rotation.x = -hipSwing * 0.72;
          leftArm.rotation.z = 0.045;
        }
        if (rightArm) {
          rightArm.rotation.x = hipSwing * 0.72;
          rightArm.rotation.z = -0.045;
        }
        if (leftElbow) {
          leftElbow.rotation.x = -0.14 - Math.max(0, Math.sin(phase)) * 0.32 * gaitAmp;
        }
        if (rightElbow) {
          rightElbow.rotation.x = -0.14 - Math.max(0, -Math.sin(phase)) * 0.32 * gaitAmp;
        }
        if (torso) {
          torso.rotation.y = Math.sin(phase) * 0.055 * gaitAmp;
          torso.rotation.x = 0.035 * gaitAmp;
        }
        if (head) {
          head.rotation.y = -Math.sin(phase) * 0.03 * gaitAmp;
        }
      }

      const aspect = this.camera.aspect || 1;
      const portraitFovBoost = aspect < 1 ? Math.min(16, (1 - aspect) * 24) : 0;
      const insideCozyVenue = Boolean(
        this.boutiqueZone?.interiorBox.containsPoint(this.driverWalkPos) ||
          this.loungeZone?.interiorBox.containsPoint(this.driverWalkPos) ||
          this.roadsideShopZones.some((sz) => sz.interiorBox.containsPoint(this.driverWalkPos))
      );

      if (walkCam === 'EYES') {
        const headBob = gaitAmp > 0.05 ? Math.abs(Math.sin(phase)) * 0.032 * gaitAmp : 0;
        this.camera.position.set(this.driverWalkPos.x, walkGroundY + 1.66 + headBob, this.driverWalkPos.z);
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = yaw;
        this.camera.rotation.x = pitch;
        this.camera.rotation.z = 0;
        this.camera.fov = 70 + portraitFovBoost;
      } else if (walkCam === 'ABOVE') {
        const dist = 5.4;
        const camX = this.driverWalkPos.x + Math.sin(yaw) * dist;
        const camZ = this.driverWalkPos.z + Math.cos(yaw) * dist;
        this.camera.position.set(camX, walkGroundY + 5.8 + pitch * 1.6, camZ);
        this._tmpVecB.set(this.driverWalkPos.x, walkGroundY + 1.05, this.driverWalkPos.z);
        this.camera.lookAt(this._tmpVecB);
        this.camera.fov = 60 + portraitFovBoost;
      } else {
        // THIRD_PERSON ("Inside" / 3rd-person orbit shoulder view matching Boutique & Lounge look)
        const dist = insideCozyVenue ? 3.15 : 3.75;
        const camX = this.driverWalkPos.x + Math.sin(yaw) * dist;
        const camZ = this.driverWalkPos.z + Math.cos(yaw) * dist;
        const camY = Math.max(walkGroundY + 0.85, walkGroundY + 1.85 + pitch * 1.9);
        this.camera.position.set(camX, camY, camZ);
        this._tmpVecB.set(this.driverWalkPos.x, walkGroundY + 1.18, this.driverWalkPos.z);
        this.camera.lookAt(this._tmpVecB);
        this.camera.fov = (insideCozyVenue ? 62 : 66) + portraitFovBoost;
      }
      this.updateCameraProjectionIfNeeded();
    } else {
      this.wasSteppedDown = false;
      this.walkVelX = 0;
      this.walkVelZ = 0;
      this.walkGaitBlend = 0;
      if (this.driverCharacterGroup) {
        this.driverCharacterGroup.visible = false;
      }

      const aspect = this.camera.aspect || 1;
      const isPortrait = aspect < 1;
      const portraitFovBoost = isPortrait ? Math.min(18, (1 - aspect) * 30) : 0;

      if (params.cameraMode === 'TOP_DOWN' || (params.cameraMode as any) === 'BIRD') {
        const targetX = this.busRoot.position.x;
        const targetZ = this.busRoot.position.z;
        this._tmpVecA.set(targetX, this.busRoot.position.y + (isPortrait ? 27 : 23), targetZ - 1.8);
        if (modeJustChanged) {
          this.camera.position.copy(this._tmpVecA);
        } else {
          this.camera.position.lerp(this._tmpVecA, expAlpha(12.0));
        }
        this._tmpVecB.set(targetX, this.busRoot.position.y + 0.8, targetZ + 2.0);
        this.camera.up.set(0, 0, 1);
        this.camera.lookAt(this._tmpVecB);
        this.camera.fov = 52 + portraitFovBoost * 0.6;
        this.updateCameraProjectionIfNeeded();
      } else if (params.cameraMode === 'THIRD_PERSON') {
        this.camera.up.set(0, 1, 0);
        const isReversing = gear === 'R';
        const speedRatio = Math.min(1.0, speedKmH / 95);

        const targetFov = THREE.MathUtils.lerp(62, 71, speedRatio) + portraitFovBoost;
        this.dynamicFov = THREE.MathUtils.lerp(this.dynamicFov, targetFov, expAlpha(8.0));
        this.camera.fov = this.dynamicFov;

        const accelOffsetZ = throttle > 0.1 ? throttle * 0.55 : 0;
        const brakeOffsetZ = isBraking ? 0.55 : 0;
        const portraitDistPull = isPortrait ? 0.9 : 0;
        const portraitHeightBoost = isPortrait ? 0.95 : 0;
        const baseFollow3P = isKekeVehicle ? 5.6 : isCompactVehicle ? 7.4 : 8.6;
        const baseHeight3P = isKekeVehicle ? 2.3 : isCompactVehicle ? 2.85 : 3.55;
        const desiredFollowDist = (isReversing ? baseFollow3P + 1.1 : (baseFollow3P + accelOffsetZ - brakeOffsetZ)) + portraitDistPull;
        const baseHeightY = (isReversing ? baseHeight3P + 1.1 : (baseHeight3P - accelOffsetZ * 0.12 + (isBraking ? 0.18 : 0))) + portraitHeightBoost;

        const userYaw = params.cameraLookYaw || 0;
        const userPitch = params.cameraLookPitch || 0;
        const desiredCamAngle = this.busHeadingYaw - userYaw;

        if (modeJustChanged) {
          this.smoothedCamYaw = desiredCamAngle;
          this.smoothedLookYaw = this.busHeadingYaw;
          this.smoothedCamX = this.busRoot.position.x;
          this.smoothedCamZ = this.busRoot.position.z;
          this.smoothedFollowDist = desiredFollowDist;
        } else {
          const twoPi = Math.PI * 2;
          const camDiff = (((desiredCamAngle - this.smoothedCamYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
          this.smoothedCamYaw += camDiff * expAlpha(9.5);
          const lookDiff = (((this.busHeadingYaw - this.smoothedLookYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
          this.smoothedLookYaw += lookDiff * expAlpha(11.0);
          this.smoothedCamX = THREE.MathUtils.lerp(this.smoothedCamX, this.busRoot.position.x, expAlpha(15.0));
          this.smoothedCamZ = THREE.MathUtils.lerp(this.smoothedCamZ, this.busRoot.position.z, expAlpha(18.0));
          this.smoothedFollowDist = THREE.MathUtils.lerp(this.smoothedFollowDist, desiredFollowDist, expAlpha(10.0));
        }

        const safeCamX = Number.isFinite(this.smoothedCamX) ? this.smoothedCamX : this.busRoot.position.x;
        const safeCamZ = Number.isFinite(this.smoothedCamZ) ? this.smoothedCamZ : this.busRoot.position.z;
        const safeFollowDist = Number.isFinite(this.smoothedFollowDist) ? this.smoothedFollowDist : desiredFollowDist;
        const safeBusY = Number.isFinite(this.busRoot.position.y) ? this.busRoot.position.y : 0.85;
        this.camera.position.set(
          safeCamX - Math.sin(this.smoothedCamYaw) * safeFollowDist,
          Math.max(1.2, safeBusY + baseHeightY + userPitch * 3.0),
          safeCamZ - Math.cos(this.smoothedCamYaw) * safeFollowDist
        );

        const lookAheadDist = isReversing ? -1.4 : ((isPortrait ? 7.2 : 5.5) + speedRatio * 4.0);
        const lookAheadY = isKekeVehicle ? 0.65 : isReversing ? 1.05 : (isPortrait ? 0.95 : 1.45);
        this.camera.lookAt(
          this.smoothedCamX + Math.sin(this.smoothedLookYaw) * lookAheadDist,
          this.busRoot.position.y + lookAheadY - (isBraking ? 0.1 : 0),
          this.smoothedCamZ + Math.cos(this.smoothedLookYaw) * lookAheadDist
        );
        this.updateCameraProjectionIfNeeded();
      } else if (params.cameraMode === 'CABIN_VIEW' || (params.cameraMode as any) === 'CABIN_1ST') {
        this.camera.up.set(0, 1, 0);
        const headBob = speedKmH > 10 ? Math.sin(Date.now() * 0.02) * 0.005 : 0;
        const cabX = isKekeVehicle ? 0.0 : isCompactVehicle ? 0.38 : 0.48;
        const cabY = isKekeVehicle ? 0.56 : isCompactVehicle ? 0.65 : 1.72;
        const cabZ = isKekeVehicle ? -0.02 : isCompactVehicle ? 0.1 : 1.85;
        this._tmpVecA.set(cabX, cabY + headBob, cabZ).applyQuaternion(this.busRoot.quaternion).add(this.busRoot.position);
        this.camera.position.copy(this._tmpVecA);

        const userYaw = params.cameraLookYaw || 0;
        const userPitch = Math.max(-0.45, Math.min(0.45, params.cameraLookPitch || 0));

        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.busHeadingYaw + userYaw;
        this.camera.rotation.x = userPitch;
        this.camera.rotation.z = 0;
        this.camera.fov = 78 + portraitFovBoost * 0.5;
        this.updateCameraProjectionIfNeeded();
      } else if (params.cameraMode === 'ORBIT') {
        this.camera.up.set(0, 1, 0);
        const orbitDist = (isKekeVehicle ? 5.2 : isCompactVehicle ? 7.2 : 8.6) + (isPortrait ? 1.4 : 0);
        const orbitHeight = (isKekeVehicle ? 2.0 : isCompactVehicle ? 2.6 : 3.2) + (isPortrait ? 0.5 : 0);
        const yaw = -(params.cameraLookYaw || 0) + Math.PI + this.busHeadingYaw;
        const pitch = Math.max(-0.55, Math.min(0.55, params.cameraLookPitch || 0));
        const cx = this.busRoot.position.x + Math.sin(yaw) * orbitDist;
        const cy = this.busRoot.position.y + orbitHeight + Math.sin(pitch) * 3.8;
        const cz = this.busRoot.position.z - Math.cos(yaw) * orbitDist;
        this.camera.position.set(cx, Math.max(1.1, cy), cz);
        this._tmpVecB.set(this.busRoot.position.x, this.busRoot.position.y + (isKekeVehicle ? 0.55 : 1.35), this.busRoot.position.z);
        this.camera.lookAt(this._tmpVecB);
        this.camera.fov = 62 + portraitFovBoost * 0.7;
        this.updateCameraProjectionIfNeeded();
      } else {
        this.camera.up.set(0, 1, 0);
        const headBob = speedKmH > 10 ? Math.sin(Date.now() * 0.02) * 0.005 : 0;

        const cx = 0.0;
        const targetCz = isKekeVehicle ? (params.isDashHidden ? 0.58 : 0.35) : isCompactVehicle ? (params.isDashHidden ? 1.15 : 0.8) : (params.isDashHidden ? 2.75 : 2.35);
        const targetCy = isKekeVehicle ? 0.62 : isCompactVehicle ? 0.78 : (params.isDashHidden ? 2.08 : 2.02);
        const targetFov = (params.isDashHidden ? 74 : 68) + portraitFovBoost * 0.75;

        this.smoothedFirstPersonZ = THREE.MathUtils.lerp(this.smoothedFirstPersonZ, targetCz, expAlpha(10.0));
        this.smoothedFirstPersonY = THREE.MathUtils.lerp(this.smoothedFirstPersonY, targetCy, expAlpha(10.0));
        this.smoothedFirstPersonFov = THREE.MathUtils.lerp(this.smoothedFirstPersonFov, targetFov, expAlpha(10.0));

        this._tmpVecA.set(cx, this.smoothedFirstPersonY + headBob, this.smoothedFirstPersonZ).applyQuaternion(this.busRoot.quaternion).add(this.busRoot.position);
        this.camera.position.copy(this._tmpVecA);

        const baseYaw = Math.PI;
        const pitchG = isBraking ? 0.018 : (speedKmH > 20 ? -0.006 : 0);

        const clampedLookYaw = Math.max(-Math.PI, Math.min(Math.PI, params.cameraLookYaw || 0));
        const clampedLookPitch = Math.max(-0.45, Math.min(0.35, params.cameraLookPitch || 0));

        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = baseYaw + this.busHeadingYaw + clampedLookYaw;
        this.camera.rotation.x = -0.035 + pitchG + clampedLookPitch;
        this.camera.rotation.z = 0;
        this.camera.fov = this.smoothedFirstPersonFov;
        this.updateCameraProjectionIfNeeded();
      }
    }

    // ========================================================
    // 12. 4-PART MODULAR ROAD MANAGER & 150M REAR MIRROR BUFFER
    // [ FRONT SPAWNER (+250m) ] ➔ [ Active Driving Zone ] ➔ [ 150m Mirror Buffer ] ➔ [ Safe Despawn ]
    // ========================================================
    const busZ = this.busRoot.position.z;
    const streamX = isSteppedDown ? this.driverWalkPos.x : this.busRoot.position.x;
    const streamZ = isSteppedDown ? this.driverWalkPos.z : busZ;
    if (this.roadManager) {
      this.roadManager.update(streamX, streamZ, dt);
    }

    // Retain road & building segments up to 220m behind center (160m behind front edge!) so Side Mirrors never lose reflections!
    if (Number.isFinite(streamZ)) {
      this.roadSegments.forEach((seg) => {
        if (seg.position.z < streamZ - 220) {
          const steps = Math.ceil((streamZ - 220 - seg.position.z) / 960);
          seg.position.z += steps * 960;
        } else if (seg.position.z > streamZ + 740) {
          const steps = Math.ceil((seg.position.z - (streamZ + 740)) / 960);
          seg.position.z -= steps * 960;
        }
      const sz = seg.position.z;
      seg.visible = sz <= 5410;
      if (seg.userData?.gantryGroup) {
        const gantryWorldZ = sz - 24;
        const nearCustomGantry =
          (gantryWorldZ >= -35 && gantryWorldZ <= 55) ||
          Math.abs(gantryWorldZ - 584) <= 42 ||
          Math.abs(gantryWorldZ - 1582) <= 38 ||
          Math.abs(gantryWorldZ - 1990) <= 45 ||
          gantryWorldZ >= 5300 ||
          (this.roadManager
            ? ['ROUNDABOUT', 'EXPRESSWAY_INTERCHANGE', 'FOUR_WAY_INTERSECTION'].includes(
                this.roadManager.getTileTypeAtZ(gantryWorldZ).type
              )
            : false);
        seg.userData.gantryGroup.visible = !nearCustomGantry;
      }
      if (seg.userData && seg.userData.rightSideProps) {
        seg.userData.rightSideProps.visible = true;
      }
      if (seg.userData && seg.userData.leftSideProps) {
        seg.userData.leftSideProps.visible = true;
      }
      if (seg.userData && Array.isArray(seg.userData.roadPropsToCull)) {
        const safehouseZ = typeof params.tutorialSafehouseZ === 'number' && params.tutorialSafehouseZ > 0
          ? params.tutorialSafehouseZ
          : null;
        if (
          seg.userData.lastCullZ !== sz ||
          seg.userData.lastHomeTier !== this.activeHomeTierIndex ||
          seg.userData.lastSafehouseZ !== safehouseZ
        ) {
          seg.userData.lastCullZ = sz;
          seg.userData.lastHomeTier = this.activeHomeTierIndex;
          seg.userData.lastSafehouseZ = safehouseZ;

          const activeJuncs = this.junctionMeshes.length > 0
            ? this.junctionMeshes.map((jm) => jm.junction)
            : DEFAULT_JUNCTIONS;

          for (const item of seg.userData.roadPropsToCull) {
            const wz = sz + item.localZ;
            const occ = getDistrictPropsOcclusion(wz, item.side);
            const blockedByStation =
              (item.side === 'R' && wz >= 170 && wz <= 250) ||
              (item.side === 'L' && ((wz >= 480 && wz <= 560) || (wz >= 1710 && wz <= 1790)));
            const blockedByMarket = item.side === 'R' && wz >= 1712 && wz <= 2148;
            const blockedByAirportSpur =
              item.side === 'R' &&
              (item.kind === 'BUILDING' ? (wz >= 1550 && wz <= 1715) : (wz >= 1588 && wz <= 1702));
            const blockedByYabaShortcut = item.side === 'R' && wz >= 2948 && wz <= 3472;
            const blockedByPark = item.side === 'R' && wz >= -35 && wz <= 55;
            const blockedByJail = item.side === 'L' && wz >= -28 && wz <= 44;
            const blockedByBrtTerminal =
              (item.side === 'R' && (Math.abs(wz - 96) <= 48 || Math.abs(wz - 1830) <= 50)) ||
              (item.side === 'L' && (Math.abs(wz - 1830) <= 50 || (wz >= 46 && wz <= 70)));
            const blockedByMechanic =
              (item.side === 'L' && Math.abs(wz - 95) <= 26) ||
              (item.side === 'R' && Math.abs(wz - 1160) <= 26) ||
              (item.side === 'R' && Math.abs(wz - 2295) <= 26);
            const blockedByBank = item.side === 'L' && Math.abs(wz - 950) <= 26;
            const blockedByCustomShop = item.side === 'L' && Math.abs(wz - 1460) <= 24;
            const blockedByPoliceLastma = item.side === 'L' && Math.abs(wz - 620) <= 33;
            const blockedByBridgeRamp =
              (item.side === 'R' && Math.abs(wz - 600) <= 16) ||
              (item.side === 'L' && wz >= 2002 && wz <= 2044);
            const blockedByThirdMainlandLagoon = item.side === 'L' && wz >= 1995;
            const blockedByMainlandTerminus = wz >= 5375;
            const blockedByBoutique =
              item.side === 'L' && Math.abs(wz - BOUTIQUE_LOCATION_METERS) <= 22;
            const blockedByLounge =
              item.side === 'L' && Math.abs(wz - LOUNGE_LOCATION_METERS) <= 21;
            const blockedByHousingAgency =
              item.side === 'R' && Math.abs(wz - HOUSING_AGENCY_LOCATION.z) <= 22;
            const blockedByApapaPort =
              item.side === 'R' && Math.abs(wz - APAPA_PORT_TERMINAL.z) <= 44;
            const blockedByHotels =
              item.side === 'R' &&
              LAGOS_HOTELS.some((h) => h.corridor === 'MAINLAND' && Math.abs(wz - h.z) <= 24);
            const blockedByRoadsideShop = DEFAULT_ROADSIDE_SHOPS.some(
              (s) =>
                s.distanceMarkerMeters <= 5400 &&
                (((s.side ?? 'RIGHT') === 'RIGHT' && item.side === 'R') || ((s.side ?? 'RIGHT') === 'LEFT' && item.side === 'L')) &&
                (item.kind === 'BUILDING'
                  ? Math.abs(wz - s.distanceMarkerMeters) <= 20
                  : Math.abs(wz - s.distanceMarkerMeters) <= 13)
            );
            const blockedByToilet = MOBILE_TOILET_SPOTS.some(
              (wc) =>
                ((wc.side === 'RIGHT' && item.side === 'R') || (wc.side === 'LEFT' && item.side === 'L')) &&
                Math.abs(wz - wc.distanceMarkerMeters) <= 7
            );
            const blockedByPlayerHouses = PLAYER_HOUSE_LOCATIONS.some(
              (h) =>
                h.tierIndex === this.activeHomeTierIndex &&
                ((h.side === 'RIGHT' && item.side === 'R') || (h.side === 'LEFT' && item.side === 'L')) &&
                (item.kind === 'BUILDING' ? Math.abs(wz - h.z) <= 22 : Math.abs(wz - h.z) <= 13)
            );
            const blockedBySafehouse =
              safehouseZ !== null &&
              item.side === 'R' &&
              (item.kind === 'BUILDING'
                ? Math.abs(wz - safehouseZ) <= 22
                : Math.abs(wz - safehouseZ) <= 10);

            const blockedByJunctionCurb =
              item.kind === 'CURB' &&
              activeJuncs.some((j) => {
                if (j.isOffCorridor) return false;
                const jSide = j.distanceMarkerMeters >= 1980 ? 'RIGHT' : (j.side || 'BOTH');
                const sideMatch =
                  jSide === 'BOTH' ||
                  (jSide === 'LEFT' && item.side === 'L') ||
                  (jSide === 'RIGHT' && item.side === 'R');
                return sideMatch && Math.abs(wz - j.distanceMarkerMeters) <= 13;
              });

            let blockedByRoadTile = false;
            if (this.roadManager) {
              const { type, centerZ } = this.roadManager.getTileTypeAtZ(wz);
              const dz = Math.abs(wz - centerZ);
              if (item.kind !== 'BUILDING' && type === 'BUS_STOP_BAY' && item.side === (wz >= 1980 ? 'R' : 'L') && dz <= 25) {
                blockedByRoadTile = true;
              } else if (
                (type === 'T_JUNCTION_RIGHT' && item.side === 'R' && dz <= 13) ||
                (type === 'T_JUNCTION_LEFT' && item.side === 'L' && wz < 1980 && dz <= 13) ||
                (type === 'FOUR_WAY_INTERSECTION' && dz <= 13) ||
                (type === 'EXPRESSWAY_INTERCHANGE' && dz <= 14) ||
                (type === 'ROUNDABOUT' && dz <= 19)
              ) {
                blockedByRoadTile = true;
              }
            }

            const blockedByShortcutMouth =
              item.side === 'R' &&
              item.kind === 'CURB' &&
              ThreeDrivingEngine.SHORTCUT_CORRIDORS.some(
                (sc) =>
                  Math.abs(wz - sc.startZ) <= 15 ||
                  Math.abs(wz - sc.crossroadZ) <= 15 ||
                  Math.abs(wz - sc.endZ) <= 15
              );

            const blockedByCompound =
              blockedByStation ||
              blockedByPark ||
              blockedByJail ||
              blockedByBrtTerminal ||
              blockedByMechanic ||
              blockedByBank ||
              blockedByCustomShop ||
              blockedByPoliceLastma ||
              blockedByBridgeRamp ||
              blockedByThirdMainlandLagoon ||
              blockedByMainlandTerminus ||
              blockedByBoutique ||
              blockedByLounge ||
              blockedByHousingAgency ||
              blockedByApapaPort ||
              blockedByHotels ||
              blockedByRoadsideShop ||
              blockedByToilet ||
              blockedByPlayerHouses ||
              blockedBySafehouse ||
              blockedByMarket ||
              blockedByAirportSpur ||
              blockedByYabaShortcut ||
              blockedByShortcutMouth ||
              blockedByRoadTile;

            const hidden =
              blockedByCompound ||
              blockedByJunctionCurb ||
              (item.kind === 'BUILDING' ? occ.hideBackBuildings : occ.hideMouth);
            item.obj.visible = !hidden;
          }
        }
      }
    });
    }

    // 12b. Animate Oshodi BRT Station Shuttle Blue Long Buses & Queuing Commuter NPCs
    this.brtStationShuttleBuses.forEach((shuttle) => {
      if (shuttle.waitTimer > 0) {
        shuttle.waitTimer -= dt;
      } else {
        shuttle.group.position.z += shuttle.speed * dt;
        if (Math.abs(shuttle.group.position.z - shuttle.stopZ) < 0.45) {
          shuttle.group.position.z = shuttle.stopZ + 0.5;
          shuttle.waitTimer = 3.2; // Pause at Oshodi BRT bay to board passengers!
        }
        if (shuttle.group.position.z > shuttle.maxZ) {
          shuttle.group.position.z = shuttle.minZ;
        }
      }
    });

    const brtAnimTime = Date.now() * 0.003;
    this.brtStationCommuterSwarms.forEach((c) => {
      c.group.position.x = c.baseX + Math.sin(brtAnimTime + c.phase) * 0.18;
    });

    // 12c. Animate Moving Traffic Inside Oshodi Central Market Shortcut (Danfos & Keke Napeps creeping slowly through market)
    if (this.oshodiMarketTraffic && this.oshodiMarketTraffic.length > 0) {
      const isPlayerInMarket = this.busRoot.position.x < -16.5 && busZ >= 1710 && busZ <= 2150;
      this.oshodiMarketTraffic.forEach((veh, vIdx) => {
        // Slow crawl speed ~3.6 to 4.4 m/s (~13 - 16 km/h) through market crowds
        veh.group.position.z += veh.speed * dt;
        veh.group.position.x = veh.laneX + Math.sin(Date.now() * 0.002 + vIdx * 1.5) * 0.18;
        if (veh.group.position.z > veh.maxZ) {
          veh.group.position.z = veh.minZ;
        }

        // Anti-phasing collision with player if player is inside the market street:
        if (isPlayerInMarket) {
          const dx = this.busRoot.position.x - veh.group.position.x;
          const dz = this.busRoot.position.z - veh.group.position.z;
          const minSafeZ = 4.8;
          if (Math.abs(dx) < 2.2 && Math.abs(dz) < minSafeZ) {
            if (dz < 0) {
              this.busRoot.position.z = veh.group.position.z - minSafeZ;
            } else {
              veh.group.position.z = this.busRoot.position.z - minSafeZ;
            }
          }
        }
      });
    }

    // 12d. Animate MMIA Ikeja Airport Radar, Aviation Beacon & Background Takeoff/Landing Planes
    if (this.airportSpurGroup) {
      const nearIkejaOshodiAirport = (busZ >= -140 && busZ <= 2750) || this.busRoot.position.x < -20;
      this.airportSpurGroup.visible = nearIkejaOshodiAirport;
      if (nearIkejaOshodiAirport) {
        if (this.airportTowerRadar) {
          this.airportTowerRadar.rotation.y += dt * 1.35;
        }
        const tSec = Date.now() * 0.001;
        if (this.airportBeaconLight) {
          const mat = this.airportBeaconLight.material as THREE.MeshBasicMaterial;
          mat.color.setHex(Math.sin(tSec * 4.5) > 0 ? 0x4ade80 : 0x065f46);
        }
        const strobeFlash = Math.floor(tSec * 2.4) % 3 === 0;
        this.airportPlanes.forEach((plane) => {
          const cycleT = ((tSec + plane.phaseOffset) % plane.cycleLen) / plane.cycleLen;
          plane.strobeMats[0].color.setHex(strobeFlash ? 0xff4444 : 0x450a0a);
          plane.strobeMats[1].color.setHex(strobeFlash ? 0x4ade80 : 0x052e16);

          if (plane.mode === 'TAKEOFF') {
            plane.group.rotation.y = 0.24; // North-east-ish climb angled toward Oshodi-Ikeja sky
            if (cycleT < 0.26) {
              // Ground acceleration roll along Runway 18R
              const u = cycleT / 0.26;
              const eased = u * u;
              plane.group.rotation.y = 0;
              plane.group.position.set(plane.runwayX, 0.05, 420 + eased * 680);
              plane.pitchNode.rotation.x = 0;
              plane.group.rotation.z = 0;
              plane.group.visible = true;
            } else if (cycleT < 0.42) {
              // Nose rotation & liftoff clearly visible above hangars
              const u = (cycleT - 0.26) / 0.16;
              plane.group.rotation.y = 0.20 * u;
              plane.group.position.set(plane.runwayX + u * 28, 0.05 + u * u * 36, 1100 + u * 440);
              plane.pitchNode.rotation.x = -0.22 * u;
              plane.group.rotation.z = -0.08 * u;
              plane.group.visible = true;
            } else if (cycleT < 0.94) {
              // Low-medium scenic climb across Oshodi/Ikeja western horizon (visible both directions!)
              const u = (cycleT - 0.42) / 0.52;
              plane.group.rotation.y = 0.24;
              plane.group.position.set(plane.runwayX + 28 + u * 115, 36.05 + u * 115, 1540 + u * 980);
              plane.pitchNode.rotation.x = -0.17 * (1 - u * 0.2);
              plane.group.rotation.z = -0.12 * Math.sin(u * Math.PI);
              plane.group.visible = true;
            } else {
              plane.group.visible = false;
            }
          } else {
            // LANDING Southbound (-Z) glideslope right across the Oshodi -> Ikeja windscreen view
            plane.group.rotation.y = Math.PI + 0.18;
            if (cycleT < 0.48) {
              const u = cycleT / 0.48;
              plane.group.position.set(plane.runwayX + (1 - u) * 125, 125 * (1 - u) + 14 * u, 2260 - u * 860);
              plane.pitchNode.rotation.x = 0.07;
              plane.group.rotation.z = Math.sin(tSec * 1.4) * 0.03;
              plane.group.visible = true;
            } else if (cycleT < 0.62) {
              // Flare & touchdown onto runway
              const u = (cycleT - 0.48) / 0.14;
              plane.group.rotation.y = Math.PI + 0.18 * (1 - u);
              plane.group.position.set(plane.runwayX, 14 * (1 - u) * (1 - u) + 0.05, 1400 - u * 300);
              plane.pitchNode.rotation.x = -0.06 * Math.sin(u * Math.PI);
              plane.group.rotation.z = 0;
              plane.group.visible = true;
            } else if (cycleT < 0.92) {
              // Rollout deceleration & taxi toward apron
              const u = (cycleT - 0.62) / 0.30;
              const decel = 1 - (1 - u) * (1 - u);
              plane.group.rotation.y = Math.PI;
              plane.group.position.set(plane.runwayX + Math.max(0, u - 0.5) * 44, 0.05, 1100 - decel * 560);
              plane.pitchNode.rotation.x = 0;
              plane.group.rotation.z = 0;
              plane.group.visible = true;
            } else {
              plane.group.visible = false;
            }
          }
        });
      }
    }

    // 13. Junction Bus Stops Positioning & Fearful / Boarding Commuter Animation (Curb-Only + Waybill Beacon + 60-Stop Distance Culling)
    this.junctionMeshes.forEach((jMesh) => {
      const liveJunc = junctions?.find((j) => j.uid === jMesh.junction.uid);
      if (liveJunc) {
        jMesh.junction = liveJunc;
      }
      const jXOffset = jMesh.junction.xOffsetMeters || 0;
      const jYOffset = jMesh.junction.isOffCorridor && jXOffset > 50 ? 0.03 : 0;
      jMesh.group.position.set(jXOffset, jYOffset, jMesh.junction.distanceMarkerMeters);
      const relZ = jMesh.junction.distanceMarkerMeters - busZ;
      const dist2D = Math.hypot(this.busRoot.position.x - jXOffset, relZ);

      // Cull distant shelters beyond 240m to keep FPS locked at 60 with 62 real-life Lagos stops
      const isVisibleStop = Math.abs(relZ) <= 240 || dist2D <= 240 || Boolean(
        params.activeDelivery && (
          params.activeDelivery.destinationJunctionUid === jMesh.junction.uid ||
          params.activeDelivery.destinationName.toLowerCase().includes(jMesh.junction.name.toLowerCase())
        )
      );
      jMesh.group.visible = isVisibleStop;
      if (!isVisibleStop) return;

      const isAtThisStop = jMesh.junction.isOffCorridor ? dist2D <= 45 : Math.abs(relZ) <= 45 && Math.abs(this.busRoot.position.x) <= 28;
      const waitingCount = Math.max(0, jMesh.junction.waitingPassengersCount || 0);
      const isCleared = jMesh.junction.cleared || waitingCount <= 0;

      const isDeliveryTarget = params.activeDelivery && (
        params.activeDelivery.destinationJunctionUid === jMesh.junction.uid ||
        params.activeDelivery.destinationName.toLowerCase().includes(jMesh.junction.name.toLowerCase())
      );
      if ((jMesh as any).waybillBeacon) {
        const beacon = (jMesh as any).waybillBeacon as THREE.Group;
        beacon.visible = !!isDeliveryTarget;
        if (beacon.visible) {
          beacon.rotation.y += dt * 3.0;
          beacon.position.y = 5.8 + Math.sin(Date.now() * 0.005) * 0.4;
        }
      }

      if (isCleared || params.isStoryMode) {
        jMesh.passengers.forEach((p) => {
          p.visible = false;
        });
      } else if (isAtThisStop && isBoardingPassengers && (isKekeVehicle || doorState === 'OPEN') && speedKmH <= 24) {
        const cosY = Math.cos(this.busHeadingYaw);
        const sinY = Math.sin(this.busHeadingYaw);
        const doorAbsX = isKekeVehicle ? 0.72 : 1.18;
        const doorLocalZOffset = isKekeVehicle ? -0.45 : 0.42;

        jMesh.passengers.forEach((p, idx) => {
          if (p.userData && p.userData.boarded) {
            p.visible = false;
            return;
          }
          p.visible = true;
          // Target whichever side of the vehicle faces the waiting commuter so commuters never clip across traffic
          const relWorldX = jXOffset + p.position.x - this.busRoot.position.x;
          const relWorldZ = jMesh.junction.distanceMarkerMeters + p.position.z - this.busRoot.position.z;
          const localSideX = relWorldX * cosY - relWorldZ * sinY;
          const doorLocalX = (localSideX >= 0 ? 1 : -1) * doorAbsX;

          const doorWorldX = this.busRoot.position.x + doorLocalX * cosY + doorLocalZOffset * sinY - jXOffset;
          const doorLocalZ =
            this.busRoot.position.z -
            jMesh.junction.distanceMarkerMeters -
            doorLocalX * sinY +
            doorLocalZOffset * cosY;

          const dx = doorWorldX - p.position.x;
          const dz = doorLocalZ - p.position.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 1.05) {
            p.visible = false;
            if (p.userData) p.userData.boarded = true;
          } else {
            const walkSpeed = 4.4 + (idx % 3) * 0.35;
            const step = Math.min(dist, walkSpeed * dt);
            p.position.x += (dx / dist) * step;
            p.position.z += (dz / dist) * step;
            // Smooth curb step-down and final step-up onto vehicle floor without clipping
            const baseGroundY = this.getWalkSurfaceHeightAt(
              jXOffset + p.position.x,
              jMesh.junction.distanceMarkerMeters + p.position.z
            );
            const stepUp = dist < 1.85 ? THREE.MathUtils.clamp((1.85 - dist) / 0.9, 0, 1) * 0.34 : 0;
            p.position.y = baseGroundY + stepUp;
            const targetRot = Math.atan2(dx, dz);
            const twoPi = Math.PI * 2;
            const rotDiff = (((targetRot - p.rotation.y + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
            p.rotation.y += rotDiff * Math.min(1, dt * 10);

            if (p.userData) {
              p.userData.walkPhase = (p.userData.walkPhase || 0) + dt * 14;
              const swing = Math.sin(p.userData.walkPhase) * 0.56;
              if (p.userData.legL) p.userData.legL.rotation.x = swing;
              if (p.userData.legR) p.userData.legR.rotation.x = -swing;
              if (p.userData.armL) p.userData.armL.rotation.x = -swing * 0.65;
              if (p.userData.armR) {
                p.userData.armR.rotation.x = swing * 0.65;
                p.userData.armR.rotation.z = 0;
              }
            }
          }
        });
      } else {
        // Keep visible commuters synced with live waitingPassengersCount (handles fresh shifts & Conductor Shout +2)
        const targetVisible = Math.min(jMesh.passengers.length, waitingCount);
        let unboardedNow = 0;
        jMesh.passengers.forEach((p) => {
          if (p.userData && !p.userData.boarded) unboardedNow++;
        });
        if (unboardedNow < targetVisible) {
          for (let i = 0; i < jMesh.passengers.length && unboardedNow < targetVisible; i++) {
            const p = jMesh.passengers[i];
            if (p.userData?.boarded) {
              p.userData.boarded = false;
              const ox = p.userData.origX ?? -14.8;
              const oz = p.userData.origZ ?? 0;
              p.position.set(ox, this.getWalkSurfaceHeightAt(jXOffset + ox, jMesh.junction.distanceMarkerMeters + oz), oz);
              unboardedNow++;
            }
          }
        }
        // Commuters wait, step forward waving eagerly on Shout, or recoil onto shelter if bus blasts horn fast
        const isShoutAttracted =
          this.shoutAttractTimer > 0 &&
          (Math.abs(relZ) < 85 || jMesh.junction.uid === this.shoutAttractStopUid);
        const recoil = isShoutAttracted
          ? -1.1
          : Math.abs(relZ) < 26 && (speedKmH > 28 || this.hornPanicTimer > 0)
            ? 0.75
            : 0;
        const isStopAngsty = Boolean(params.angstyStopUids?.includes(jMesh.junction.uid));
        const angstNow = isStopAngsty || isShoutAttracted ? Date.now() * 0.011 : 0;
        jMesh.passengers.forEach((p, idx) => {
          if (p.userData && !p.userData.boarded) {
            const sideSign = p.userData.sideMult ?? (p.userData.isLeft ? 1 : -1);
            const baseX = p.userData.origX ?? 14.8 * sideSign;
            const safeTargetX = baseX + sideSign * recoil;
            const prevPx = p.position.x;
            const prevPz = p.position.z;
            p.position.x = THREE.MathUtils.lerp(p.position.x, safeTargetX, Math.min(1, dt * 6.5));
            p.position.z = THREE.MathUtils.lerp(p.position.z, p.userData.origZ ?? 0, Math.min(1, dt * 5.0));
            const waitStep = Math.hypot(p.position.x - prevPx, p.position.z - prevPz);
            const standGroundY = this.getWalkSurfaceHeightAt(
              jXOffset + p.position.x,
              jMesh.junction.distanceMarkerMeters + p.position.z
            );
            p.position.y = standGroundY;
            p.rotation.y = sideSign < 0 ? Math.PI / 2 : -Math.PI / 2;
            if (waitStep > 0.004) {
              p.userData.waitPhase = (p.userData.waitPhase || 0) + waitStep * 3.4;
              const waitSwing = Math.sin(p.userData.waitPhase) * 0.28;
              if (p.userData.legL) p.userData.legL.rotation.x = waitSwing;
              if (p.userData.legR) p.userData.legR.rotation.x = -waitSwing;
            } else {
              if (p.userData.legL) p.userData.legL.rotation.x = THREE.MathUtils.lerp(p.userData.legL.rotation.x, 0, Math.min(1, dt * 10));
              if (p.userData.legR) p.userData.legR.rotation.x = THREE.MathUtils.lerp(p.userData.legR.rotation.x, 0, Math.min(1, dt * 10));
            }
            if (p.userData.armL) {
              p.userData.armL.rotation.x = isShoutAttracted
                ? -1.6 + Math.sin(angstNow * 1.4 + idx) * 0.45
                : isStopAngsty
                  ? -1.45 + Math.sin(angstNow * 1.2 + idx) * 0.38
                  : 0;
            }
            if (p.userData.armR) {
              if (isShoutAttracted || isStopAngsty) {
                p.userData.armR.rotation.x = -1.7 + Math.cos(angstNow * 1.3 + idx) * 0.45;
                p.userData.armR.rotation.z = -0.35;
              } else if (idx % 2 === 0) {
                p.userData.armR.rotation.x = -0.3;
                p.userData.armR.rotation.z = -2.15;
              } else {
                p.userData.armR.rotation.x = 0;
                p.userData.armR.rotation.z = 0.07;
              }
            }
            p.visible = true;
          }
        });
      }
    });

    // 13b. Fearful Sidewalk Pedestrian Avoidance & Traffic Fear Updates
    this.updatePedestrianAvoidance(streamZ, speedMps, dt, busZ);

    // 14. Gas Station Positioning, Attendant Animation, Tutorial Safehouse Beacon & Player House Markers
    const gasDistances = [210, 520, 1750];
    this.gasStationMeshes.forEach((gMesh, idx) => {
      if (gasDistances[idx] !== undefined) {
        gMesh.position.z = gasDistances[idx];
      }
    });
    const attNow = Date.now() * 0.0025;
    this.gasAttendants.forEach((att) => {
      if (att.armR) {
        att.armR.rotation.x = -0.35 + Math.sin(attNow + att.phase) * 0.28;
      }
    });

    if (typeof params.homeTierIndex === 'number') {
      this.activeHomeTierIndex = params.homeTierIndex;
    }
    if (this.playerHouseZones.length > 0) {
      const hPulse = Date.now() * 0.004;
      for (const hz of this.playerHouseZones) {
        const isActiveHome = hz.loc.tierIndex === this.activeHomeTierIndex;
        hz.group.visible = isActiveHome;
        hz.activeMarker.visible = isActiveHome;
        if (isActiveHome) {
          hz.activeMarker.position.y = 7.4 + Math.sin(hPulse + hz.loc.tierIndex) * 0.45;
          hz.activeMarker.rotation.y += dt * 1.4;
        }
      }
    }

    if (this.tutorialSafehouseGroup) {
      const hasSafehouseTarget = typeof params.tutorialSafehouseZ === 'number' && params.tutorialSafehouseZ > 0;
      this.tutorialSafehouseGroup.visible = hasSafehouseTarget;
      if (hasSafehouseTarget) {
        this.tutorialSafehouseGroup.position.z = params.tutorialSafehouseZ as number;
        const pulseT = Date.now() * 0.005;
        if (this.tutorialSafehouseRing) {
          const s = 1 + Math.sin(pulseT) * 0.1;
          this.tutorialSafehouseRing.scale.set(s, s, 1);
        }
        if (this.tutorialSafehouseOuterRing) {
          const s2 = 1 + Math.cos(pulseT * 1.2) * 0.12;
          this.tutorialSafehouseOuterRing.scale.set(s2, s2, 1);
        }
        if (this.tutorialSafehouseArrow) {
          this.tutorialSafehouseArrow.position.y = 10.8 + Math.sin(pulseT * 1.3) * 1.25;
          this.tutorialSafehouseArrow.rotation.y += dt * 1.8;
        }
        if (this.tutorialSafehouseBeam) {
          const bMat = this.tutorialSafehouseBeam.material as THREE.MeshBasicMaterial;
          bMat.opacity = 0.2 + Math.sin(pulseT) * 0.07;
        }
      }
    }

    if (this.jerrycanPourMesh && this.busRoot) {
      if (params.isPouringJerrycan && isSteppedDown) {
        const localCapX = isKekeVehicle ? -0.62 : -1.12;
        const localCapZ = isKekeVehicle ? -0.68 : -1.25;
        const cosY = Math.cos(this.busHeadingYaw);
        const sinY = Math.sin(this.busHeadingYaw);
        const worldCapX = this.busRoot.position.x + localCapX * cosY + localCapZ * sinY;
        const worldCapZ = this.busRoot.position.z - localCapX * sinY + localCapZ * cosY;
        this.jerrycanPourMesh.visible = true;
        this.jerrycanPourMesh.position.set(worldCapX, 0.92 + Math.sin(Date.now() * 0.025) * 0.04, worldCapZ);
        this.jerrycanPourMesh.rotation.z = 0.25;
      } else {
        this.jerrycanPourMesh.visible = false;
      }
    }

    // 14b. Overhead Highway Billboards Positioning
    this.billboardMeshes.forEach((bMesh) => {
      bMesh.group.position.z = bMesh.ad.distanceMarkerMeters;
    });

    // ========================================================
    // 15. SOLID 6-LANE BIDIRECTIONAL TRAFFIC AI, THIRD MAINLAND BRIDGE TRAFFIC & RUSH HOUR FLOW
    if (this.thirdMainlandWaterTex) {
      this.thirdMainlandWaterTex.offset.y = (this.thirdMainlandWaterTex.offset.y + dt * 0.035) % 1;
      this.thirdMainlandWaterTex.offset.x = Math.sin(Date.now() * 0.0005) * 0.02;
    }

    const outboundLanes = [-10.5, -7.0, -3.5];
    const oncomingLanes = [3.5, 7.0, 10.5];
    const bridgeSouthLanes = [77.5, 81.2, 84.8];
    const bridgeNorthLanes = [91.2, 94.8, 98.2];
    const rushMode = params.rushHourMode || 'NONE';
    const playerFwdZ = Math.cos(this.busHeadingYaw) >= 0 ? 1 : -1;
    const playerHalfW = isKekeVehicle ? 0.72 : isCompactVehicle ? 1.05 : 1.25;
    const playerHalfL = isKekeVehicle ? 1.32 : isCompactVehicle ? 2.35 : 2.95;

    const isLaneSpotClear = (laneX: number, targetZ: number, selfIdx: number, clearanceZ: number = 15): boolean => {
      if (Math.abs(laneX - this.busRoot.position.x) < 2.3 && Math.abs(targetZ - busZ) < clearanceZ) {
        return false;
      }
      for (let k = 0; k < this.trafficMeshes.length; k++) {
        if (k === selfIdx) continue;
        const other = this.trafficMeshes[k];
        if (!other.visible) continue;
        if (Math.abs(other.position.x - laneX) < 2.2 && Math.abs(other.position.z - targetZ) < clearanceZ) {
          return false;
        }
      }
      return true;
    };

    const recycleTrafficAhead = (
      t: THREE.Group,
      u: Record<string, any>,
      lanes: number[],
      idx: number,
      minZ: number,
      maxZ: number,
      yLevel: number
    ) => {
      const spanAhead = 115 + (idx % 7) * 34;
      let spawnZ = THREE.MathUtils.clamp(streamZ + playerFwdZ * spanAhead, minZ, maxZ);
      if (playerFwdZ === 1 && streamZ > maxZ - 140) {
        spawnZ = Math.max(minZ, maxZ - 35 - (idx % 7) * 42);
      } else if (playerFwdZ === -1 && streamZ < minZ + 140) {
        spawnZ = Math.min(maxZ, minZ + 35 + (idx % 7) * 42);
      }
      let chosenLane = lanes[idx % lanes.length];
      for (let attempt = 0; attempt < 6; attempt++) {
        const testLane = lanes[(idx + attempt) % lanes.length];
        const testZ = THREE.MathUtils.clamp(spawnZ + playerFwdZ * attempt * 18, minZ, maxZ);
        if (isLaneSpotClear(testLane, testZ, idx, 18)) {
          chosenLane = testLane;
          spawnZ = testZ;
          break;
        }
      }
      t.position.set(chosenLane, yLevel, spawnZ);
      u.targetLaneX = chosenLane;
      u.lateralVelX = 0;
      t.rotation.y = u.baseRotY || 0;
      u.currentSpeed = u.baseSpeed || 14.5;
      u.laneChangeCooldown = 3.5;
      u.waitTimer = 0;
      u.lastServicedStopUid = '';
      u.streetRoute = null;
      u.streetWpIdx = 0;
      u.streetId = '';
    };

    const sideStreetPaths: Array<{
      id: string;
      side: 'RIGHT' | 'LEFT';
      dir: 1 | -1;
      entryZ: number;
      waypoints: Array<{ x: number; z: number }>;
    }> = [
      {
        id: 'dist-allen',
        side: 'RIGHT',
        dir: 1,
        entryZ: 342,
        waypoints: [
          { x: -10.5, z: 342 },
          { x: -49, z: 342 },
          { x: -49, z: 439 },
          { x: -87, z: 439 },
          { x: -87, z: 552 },
          { x: -10.5, z: 552 },
        ],
      },
      {
        id: 'dist-alausa',
        side: 'LEFT',
        dir: -1,
        entryZ: 892,
        waypoints: [
          { x: 10.5, z: 892 },
          { x: 89, z: 892 },
          { x: 89, z: 787 },
          { x: 53, z: 787 },
          { x: 53, z: 686 },
          { x: 10.5, z: 686 },
        ],
      },
      {
        id: 'dist-ladipo',
        side: 'RIGHT',
        dir: 1,
        entryZ: 1226,
        waypoints: [
          { x: -10.5, z: 1226 },
          { x: -53, z: 1226 },
          { x: -53, z: 1331 },
          { x: -97, z: 1331 },
          { x: -97, z: 1441 },
          { x: -57, z: 1441 },
          { x: -57, z: 1532 },
          { x: -10.5, z: 1532 },
        ],
      },
      {
        id: 'dist-surulere',
        side: 'RIGHT',
        dir: 1,
        entryZ: 2465,
        waypoints: [
          { x: -10.5, z: 2465 },
          { x: -53, z: 2465 },
          { x: -53, z: 2597 },
          { x: -97, z: 2597 },
          { x: -97, z: 2737 },
          { x: -55, z: 2737 },
          { x: -55, z: 2875 },
          { x: -10.5, z: 2875 },
        ],
      },
    ];
    const streetEligibleTypes = new Set([
      'LUXURY_CAR',
      'SUV',
      'KEKE',
      'DANFO',
      'DISPATCH_BIKE',
      'MILUX_PICKUP',
      'EV_CAR',
      'SUPERCAR',
    ]);

    for (let i = 0; i < this.trafficMeshes.length; i++) {
      const t = this.trafficMeshes[i];
      const u = t.userData;
      if (!u) continue;

      // Police cars only patrol at night during 50-50 active patrol nights
      const showVehicle = u.isPoliceTraffic
        ? this.isNightMode && this.nightPoliceActive
        : !this.isNightMode || Boolean(u.nightActive);
      t.visible = showVehicle;
      if (!showVehicle) continue;

      const dir: 1 | -1 = u.dir === -1 ? -1 : 1;
      const isBridgeVeh = Boolean(u.isBridgeTraffic);
      const isIslandVeh = Boolean(u.isIslandTraffic);
      const lanes = (isBridgeVeh || isIslandVeh)
        ? (dir === 1 ? bridgeSouthLanes : bridgeNorthLanes)
        : (dir === 1 ? outboundLanes : oncomingLanes);
      const relToStreamFwd = playerFwdZ * (t.position.z - streamZ);

      if ((this.isAndroid || this.isSoftwareGl) && !isBridgeVeh && !isIslandVeh && !u.streetRoute && Math.abs(t.position.z - streamZ) > 250) {
        t.visible = false;
        if (relToStreamFwd < -130 || relToStreamFwd > 440 || t.position.z < 40 || t.position.z > 5355) {
          recycleTrafficAhead(t, u, lanes, i, 55, 5330, 0);
        }
        continue;
      }

      const halfW = u.halfW || 1.15;
      const halfL = u.halfL || 2.4;

      u.laneChangeCooldown = Math.max(0, (u.laneChangeCooldown || 0) - dt);
      u.streetCooldown = Math.max(0, (u.streetCooldown || 0) - dt);

      // 0a. SIDE-STREET ENTRY & WAYPOINT NAVIGATION FOR MAINLAND NPCs (Orient pointer before moving!)
      if (!isBridgeVeh && !isIslandVeh && !u.isRivalBus && !u.isPoliceTraffic && streetEligibleTypes.has(u.type)) {
        if (!u.streetRoute && u.streetCooldown <= 0 && !u.isWaitingAtRedLight) {
          for (let spIdx = 0; spIdx < sideStreetPaths.length; spIdx++) {
            const sp = sideStreetPaths[spIdx];
            if (sp.dir !== dir) continue;
            const approachDz = dir * (sp.entryZ - t.position.z);
            const laneOk = dir === 1 ? t.position.x <= -6.2 : t.position.x >= 6.2;
            if (laneOk && approachDz > 4 && approachDz < 28 && (i + Math.floor(sp.entryZ)) % 3 !== 0) {
              u.streetRoute = sp.waypoints;
              u.streetWpIdx = 0;
              u.streetId = sp.id;
              break;
            }
          }
        }
      }

      if (u.streetRoute && Array.isArray(u.streetRoute)) {
        const route = u.streetRoute as Array<{ x: number; z: number }>;
        const wp = route[u.streetWpIdx] || route[route.length - 1];
        const dx = wp.x - t.position.x;
        const dz = wp.z - t.position.z;
        const distToWp = Math.hypot(dx, dz);

        const desiredYaw = Math.atan2(dx, dz);
        const twoPi = Math.PI * 2;
        const yawDiff = (((desiredYaw - t.rotation.y + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;
        const maxTurn = 4.6 * dt;
        t.rotation.y += THREE.MathUtils.clamp(yawDiff, -maxTurn, maxTurn);

        // Check forward clearance along current nose heading
        const fwdX = Math.sin(t.rotation.y);
        const fwdZ = Math.cos(t.rotation.y);
        let streetSpeed = Math.min(u.baseSpeed || 13.5, 13.5);
        if (Math.hypot(this.busRoot.position.x - t.position.x, this.busRoot.position.z - t.position.z) < 11) {
          const dotP = (this.busRoot.position.x - t.position.x) * fwdX + (this.busRoot.position.z - t.position.z) * fwdZ;
          if (dotP > 0 && dotP < halfL + playerHalfL + 4.0) {
            streetSpeed = 0;
          }
        }
        for (let k = 0; k < this.trafficMeshes.length; k++) {
          if (k === i) continue;
          const other = this.trafficMeshes[k];
          if (!other.visible) continue;
          const odx = other.position.x - t.position.x;
          const odz = other.position.z - t.position.z;
          const distO = Math.hypot(odx, odz);
          if (distO < 12) {
            const dotO = odx * fwdX + odz * fwdZ;
            const latO = Math.abs(-odx * fwdZ + odz * fwdX);
            if (dotO > 0 && dotO < halfL + (other.userData?.halfL || 2.3) + 3.2 && latO < halfW + (other.userData?.halfW || 1.15) + 0.6) {
              streetSpeed = Math.min(streetSpeed, Math.max(0, (other.userData?.currentSpeed || 0) * 0.8));
            }
          }
        }

        // Rotate/orient pointer toward waypoint BEFORE accelerating forward!
        const absYaw = Math.abs(yawDiff);
        const alignMoveFactor = absYaw > 0.36 ? 0.04 : Math.max(0.18, Math.cos(absYaw));
        const targetStreetSpd = streetSpeed * alignMoveFactor;
        u.currentSpeed = THREE.MathUtils.lerp(u.currentSpeed || 0, targetStreetSpd, Math.min(1, dt * (targetStreetSpd < (u.currentSpeed || 0) ? 9.0 : 3.4)));

        const moveStep = Math.min(distToWp, u.currentSpeed * dt);
        t.position.x += fwdX * moveStep;
        t.position.z += fwdZ * moveStep;
        t.position.y = 0;

        if (distToWp < 2.4) {
          u.streetWpIdx += 1;
          if (u.streetWpIdx >= route.length) {
            u.streetRoute = null;
            u.streetId = '';
            u.streetWpIdx = 0;
            u.streetCooldown = 20.0;
            u.targetLaneX = dir === 1 ? -10.5 : 10.5;
            u.lateralVelX = 0;
          }
        }

        if (Math.abs(t.position.z - streamZ) > 460) {
          recycleTrafficAhead(t, u, lanes, i, 55, 5330, 0);
        }
        continue;
      }

      let desiredSpeed = u.baseSpeed || 13.5;
      if (rushMode === 'MORNING_ISLAND' && dir === 1) {
        desiredSpeed *= 0.68; // Heavy Island-bound morning rush congestion
      } else if (rushMode === 'EVENING_MAINLAND' && dir === -1) {
        desiredSpeed *= 0.68; // Heavy Mainland-bound evening rush congestion
      }

      // 0. RIVAL NPC BUS DRIVER POACHING AI (Disabled during Story Mode; pulls into curb -10.5 at uncleared stops)
      if (!isBridgeVeh && !isIslandVeh && !params.isStoryMode && u.isRivalBus && dir === 1 && junctions && junctions.length > 0) {
        if ((u.waitTimer || 0) > 0) {
          u.waitTimer = Math.max(0, u.waitTimer - dt);
          desiredSpeed = 0;
          u.currentSpeed = 0;
          if (u.waitTimer <= 0) {
            u.targetLaneX = u.baseLaneX ?? -7.0;
            u.laneChangeCooldown = 3.0;
          }
        } else {
          for (let jIdx = 0; jIdx < junctions.length; jIdx++) {
            const junc = junctions[jIdx];
            if (junc.cleared || junc.waitingPassengersCount <= 0 || u.lastServicedStopUid === junc.uid) continue;
            const dzStop = junc.distanceMarkerMeters - t.position.z;
            if (dzStop > -3.5 && dzStop < 42) {
              u.targetLaneX = -10.5;
              if (dzStop < 18 && dzStop > 2.5) {
                desiredSpeed = Math.min(desiredSpeed, Math.max(2.0, dzStop * 0.55));
              }
              if (Math.abs(dzStop) <= 4.2 && Math.abs(t.position.x - (-10.5)) < 2.4) {
                u.waitTimer = 2.6;
                u.currentSpeed = 0;
                desiredSpeed = 0;
                u.lastServicedStopUid = junc.uid;
                const taken = Math.min(junc.waitingPassengersCount, 1 + Math.floor(Math.random() * 3));
                if (taken > 0) {
                  this.rivalBoardingEvents.push({
                    stopUid: junc.uid,
                    stopName: junc.name,
                    driverName: u.driverName || 'Rival Danfo',
                    slogan: u.slogan || '',
                    count: taken,
                  });
                  const jMesh = this.junctionMeshMap.get(junc.uid);
                  if (jMesh) {
                    let hidden = 0;
                    for (let p = 0; p < jMesh.passengers.length && hidden < taken; p++) {
                      const pm = jMesh.passengers[p];
                      if (pm.userData && !pm.userData.boarded) {
                        pm.userData.boarded = true;
                        pm.visible = false;
                        hidden++;
                      }
                    }
                  }
                }
              }
              break;
            }
          }
        }
      }

      // 1. TRAFFIC LIGHT ENFORCEMENT (Main Expressway Only — elevated bridge & Island have free-flow highway lanes)
      if (this.roadManager && !isBridgeVeh && !isIslandVeh && !(u.isRivalBus && (u.waitTimer || 0) > 0)) {
        const lightInstruction = this.roadManager
          .getTrafficLightSystem()
          .getStoppingInstruction(t.position.z, dir === 1);

        if (lightInstruction.mustStop) {
          const distToStop = dir === 1
            ? lightInstruction.targetStopZ - t.position.z
            : t.position.z - lightInstruction.targetStopZ;
          if (distToStop > -2.5 && distToStop < 48) {
            u.isWaitingAtRedLight = true;
            u.laneChangeCooldown = 4.0;
            if (distToStop <= 0.6) {
              desiredSpeed = 0;
              u.currentSpeed = 0;
              t.position.z = dir === 1
                ? Math.min(t.position.z, lightInstruction.targetStopZ)
                : Math.max(t.position.z, lightInstruction.targetStopZ);
            } else {
              const approachTargetSpeed = Math.min(desiredSpeed, Math.max(0, (distToStop - 0.4) * 0.42));
              desiredSpeed = approachTargetSpeed;
            }
          }
        } else {
          u.isWaitingAtRedLight = false;
        }
      }

      // 2. Check Player Ahead Along Vehicle Travel Direction
      const distToPlayerAhead = dir * (busZ - t.position.z);
      const latDistToPlayer = Math.abs(t.position.x - this.busRoot.position.x);
      const minSafePlayerGap = halfL + playerHalfL + 3.2;

      if (latDistToPlayer < halfW + playerHalfW + 0.5 && distToPlayerAhead > 0 && distToPlayerAhead < 30) {
        if (u.laneChangeCooldown <= 0 && (u.currentSpeed || 0) >= 3.2 && !u.isWaitingAtRedLight && distToPlayerAhead > minSafePlayerGap + 3.5) {
          const currLaneIdx = lanes.reduce((best, l, idx) => (Math.abs(l - u.targetLaneX) < Math.abs(lanes[best] - u.targetLaneX) ? idx : best), 0);
          const candidateIndices = [currLaneIdx - 1, currLaneIdx + 1].filter((idx) => idx >= 0 && idx < lanes.length);
          for (const cIdx of candidateIndices) {
            if (isLaneSpotClear(lanes[cIdx], t.position.z + dir * 2, i, 18)) {
              u.targetLaneX = lanes[cIdx];
              u.laneChangeCooldown = 5.0 + (i % 3) * 0.6;
              break;
            }
          }
        }
        const playerDirFwd = Math.cos(this.busHeadingYaw) >= 0 ? 1 : -1;
        const playerVelAlongDir = playerDirFwd === dir ? speedMps : 0;
        const safeFollowSpeed = distToPlayerAhead < minSafePlayerGap + 3.5 ? Math.max(0, playerVelAlongDir - 4.0) : Math.max(0, playerVelAlongDir * 0.92);
        desiredSpeed = Math.min(desiredSpeed, safeFollowSpeed);
      }

      // 3. Check Other Visible NPC Vehicles Ahead in Same Direction
      let closestLeader: THREE.Group | null = null;
      let closestLeaderDz = Infinity;

      for (let j = 0; j < this.trafficMeshes.length; j++) {
        if (i === j) continue;
        const other = this.trafficMeshes[j];
        if (!other.visible || other.userData?.streetRoute) continue;
        const otherU = other.userData;
        const dz = dir * (other.position.z - t.position.z);
        const latGap = Math.abs(t.position.x - other.position.x);
        const targetLatGap = Math.abs((u.targetLaneX ?? t.position.x) - (otherU?.targetLaneX ?? other.position.x));
        const combinedHalfW = halfW + (otherU?.halfW || 1.15) + 0.55;

        if (dz > 0 && dz < 32 && (latGap < combinedHalfW || targetLatGap < combinedHalfW)) {
          if (dz < closestLeaderDz) {
            closestLeaderDz = dz;
            closestLeader = other;
          }
        }
      }

      if (closestLeader) {
        const leaderU = closestLeader.userData;
        const minSafeGap = halfL + (leaderU?.halfL || 2.4) + 3.5;

        if (leaderU?.isWaitingAtRedLight) {
          u.isWaitingAtRedLight = true;
          u.laneChangeCooldown = 4.0;
          const distToLeader = closestLeaderDz - minSafeGap;
          if (distToLeader <= 0.8) {
            desiredSpeed = 0;
            u.currentSpeed = 0;
            t.position.z = closestLeader.position.z - dir * minSafeGap;
          } else {
            desiredSpeed = Math.min(desiredSpeed, Math.max(0, distToLeader * 0.45));
          }
        } else {
          u.isWaitingAtRedLight = false;
          if (
            u.laneChangeCooldown <= 0 &&
            (u.currentSpeed || 0) >= 3.2 &&
            closestLeaderDz > minSafeGap + 3.5 &&
            !(u.isRivalBus && (u.waitTimer || 0) > 0)
          ) {
            const currLaneIdx = lanes.reduce((best, l, idx) => (Math.abs(l - u.targetLaneX) < Math.abs(lanes[best] - u.targetLaneX) ? idx : best), 0);
            const candidateIndices = [currLaneIdx - 1, currLaneIdx + 1].filter((idx) => idx >= 0 && idx < lanes.length);
            for (const cIdx of candidateIndices) {
              if (isLaneSpotClear(lanes[cIdx], t.position.z + dir * 2, i, 18)) {
                u.targetLaneX = lanes[cIdx];
                u.laneChangeCooldown = 5.2 + (i % 3) * 0.7;
                break;
              }
            }
          }

          const leaderSpeed = (leaderU?.dir || 1) === dir ? (leaderU?.currentSpeed ?? 11.5) : 0;
          if (closestLeaderDz < minSafeGap + 2.0) {
            desiredSpeed = 0;
          } else if (closestLeaderDz < minSafeGap + 8.0) {
            desiredSpeed = Math.min(desiredSpeed, leaderSpeed * 0.75);
          } else {
            desiredSpeed = Math.min(desiredSpeed, leaderSpeed * 0.95);
          }
        }
      }

      // Smooth Speed Lerp + Pointer Orientation BEFORE Moving on Turns/Lane Changes
      const targetLaneX = u.targetLaneX !== undefined ? u.targetLaneX : t.position.x;
      const laneDiff = targetLaneX - t.position.x;
      const lookAheadZ = Math.max(9.0, Math.min(18.0, (u.currentSpeed || 10) * 0.85));
      const steerYaw = Math.abs(laneDiff) > 0.08
        ? Math.atan2(laneDiff, dir * lookAheadZ)
        : (u.baseRotY || 0);
      const twoPiYaw = Math.PI * 2;
      const yawDiff = (((steerYaw - t.rotation.y + Math.PI) % twoPiYaw + twoPiYaw) % twoPiYaw) - Math.PI;
      t.rotation.y += THREE.MathUtils.clamp(yawDiff, -4.8 * dt, 4.8 * dt);

      const absYawDiff = Math.abs(yawDiff);
      const orientAlignFactor = absYawDiff > 0.34 ? 0.08 : Math.max(0.25, Math.cos(absYawDiff));
      const alignedDesiredSpeed = desiredSpeed * orientAlignFactor;

      const accelRate = alignedDesiredSpeed < (u.currentSpeed || 0) ? 8.5 : 3.1;
      u.currentSpeed = THREE.MathUtils.lerp(u.currentSpeed || alignedDesiredSpeed, alignedDesiredSpeed, Math.min(1.0, dt * accelRate));
      if ((u.isWaitingAtRedLight || (u.isRivalBus && (u.waitTimer || 0) > 0)) && desiredSpeed === 0) {
        u.currentSpeed = 0;
      }

      // Advance along oriented nose vector when lane-changing, smoothly clamping at targetLaneX
      if (Math.abs(laneDiff) > 0.04) {
        const fwdRef = Math.max(0.5, u.currentSpeed);
        const stepX = Math.sin(t.rotation.y) * fwdRef * dt;
        const maxStepX = Math.min(3.2 * dt, Math.abs(laneDiff));
        const clampedStepX = Math.sign(laneDiff) * Math.min(maxStepX, Math.abs(stepX) > 0.001 ? Math.abs(stepX) : 2.1 * dt);
        u.lateralVelX = dt > 0 ? clampedStepX / dt : 0;
        t.position.x += clampedStepX;
        if (Math.sign(targetLaneX - t.position.x) !== Math.sign(laneDiff) || Math.abs(targetLaneX - t.position.x) < 0.04) {
          t.position.x = targetLaneX;
        }
      } else {
        t.position.x = targetLaneX;
        u.lateralVelX = THREE.MathUtils.lerp(u.lateralVelX || 0, 0, Math.min(1.0, dt * 8.0));
      }

      // Advance vehicle in its corridor direction (+Z outbound or -Z oncoming)
      t.position.z += dir * u.currentSpeed * dt;
      t.position.y = isBridgeVeh ? 6.5 : isIslandVeh ? 0.03 : 0;

      // Hard clamp behind closest leader
      if (closestLeader) {
        const minAllowedGap = halfL + (closestLeader.userData?.halfL || 2.4) + 1.8;
        const gapNow = dir * (closestLeader.position.z - t.position.z);
        if (gapNow < minAllowedGap) {
          t.position.z = closestLeader.position.z - dir * minAllowedGap;
          u.currentSpeed = Math.min(u.currentSpeed, closestLeader.userData?.currentSpeed || 0);
        }
      }

      // Symmetric Direction-Aware Horizon Recycling (Works identically driving Southbound +Z OR turning around Northbound -Z!)
      if (isBridgeVeh) {
        const onBridgeZone = this.busRoot.position.x > 40 && streamZ >= 2100 && streamZ <= 5580;
        if (onBridgeZone && (relToStreamFwd < -150 || relToStreamFwd > 520 || t.position.z > 5480 || t.position.z < 2170)) {
          recycleTrafficAhead(t, u, lanes, i, 2185, 5465, 6.5);
        } else if (t.position.z > 5480) {
          t.position.z = 2180 + (i % 5) * 35;
          u.currentSpeed = u.baseSpeed || 19.0;
        } else if (t.position.z < 2170) {
          t.position.z = 5460 - (i % 5) * 35;
          u.currentSpeed = u.baseSpeed || 19.0;
        }
      } else if (isIslandVeh) {
        const onIslandZone = streamZ >= 5750;
        if (onIslandZone && (relToStreamFwd < -145 || relToStreamFwd > 480 || t.position.z > 9325 || t.position.z < 5880)) {
          recycleTrafficAhead(t, u, lanes, i, 5900, 9310, 0.03);
        } else if (t.position.z > 9325) {
          t.position.z = 5900 + (i % 6) * 40;
          u.currentSpeed = u.baseSpeed || 19.0;
        } else if (t.position.z < 5880) {
          t.position.z = 9300 - (i % 6) * 40;
          u.currentSpeed = u.baseSpeed || 19.0;
        }
      } else {
        if (relToStreamFwd < -130 || relToStreamFwd > 440 || t.position.z > 5355 || t.position.z < 40) {
          recycleTrafficAhead(t, u, lanes, i, 55, 5330, 0);
        }
      }
    }

    // 15b. Pairwise Solid NPC-vs-NPC Anti-Phasing Separation Pass
    for (let i = 0; i < this.trafficMeshes.length; i++) {
      const a = this.trafficMeshes[i];
      if (!a.visible) continue;
      const ua = a.userData;
      const aHalfW = ua?.halfW || 1.15;
      const aHalfL = ua?.halfL || 2.4;

      for (let j = i + 1; j < this.trafficMeshes.length; j++) {
        const b = this.trafficMeshes[j];
        if (!b.visible) continue;
        const dz = a.position.z - b.position.z;
        if (Math.abs(dz) > 12) continue;
        const ub = b.userData;
        const bHalfW = ub?.halfW || 1.15;
        const bHalfL = ub?.halfL || 2.4;

        const minX = aHalfW + bHalfW + 0.35;
        const minZ = aHalfL + bHalfL + 1.2;
        const dx = a.position.x - b.position.x;

        if (Math.abs(dx) < minX && Math.abs(dz) < minZ) {
          const dirA = ua?.dir === -1 ? -1 : 1;
          const dirB = ub?.dir === -1 ? -1 : 1;
          if (dirA === dirB) {
            if (dirA * dz >= 0) {
              b.position.z = a.position.z - dirA * minZ;
              if (ub) ub.currentSpeed = Math.min(ub.currentSpeed || 8, (ua?.currentSpeed || 8) * 0.85);
            } else {
              a.position.z = b.position.z - dirA * minZ;
              if (ua) ua.currentSpeed = Math.min(ua.currentSpeed || 8, (ub?.currentSpeed || 8) * 0.85);
            }
          } else {
            const sepSign = dx >= 0 ? 1 : -1;
            const push = (minX - Math.abs(dx)) * 0.55;
            a.position.x += sepSign * push;
            b.position.x -= sepSign * push;
          }
        }
      }
    }

    // 15c. Solid Player-vs-NPC Anti-Phasing Collision Resolution (with true relative impact speed)
    for (let i = 0; i < this.trafficMeshes.length; i++) {
      const npc = this.trafficMeshes[i];
      if (!npc.visible) continue;
      if (Math.abs((this.busRoot.position.y - 0.85) - npc.position.y) >= 3.0) continue;
      const un = npc.userData;
      const npcHalfW = un?.halfW || 1.15;
      const npcHalfL = un?.halfL || 2.4;

      const minX = playerHalfW + npcHalfW + 0.15;
      const minZ = playerHalfL + npcHalfL + 0.25;

      const dx = this.busRoot.position.x - npc.position.x;
      const dz = this.busRoot.position.z - npc.position.z;
      const overlapX = minX - Math.abs(dx);
      const overlapZ = minZ - Math.abs(dz);

      if (overlapX > 0 && overlapZ > 0) {
        if (overlapX < overlapZ * 0.85) {
          const pushSign = dx >= 0 ? 1 : -1;
          const playerPushX = pushSign * (overlapX * 0.7 + 0.08);
          const npcPushX = -pushSign * (overlapX * 0.3 + 0.05);
          const playerBounds = this.getAllowedRoadBounds(this.busRoot.position.z);
          this.busRoot.position.x = Math.max(
            playerBounds.minX,
            Math.min(playerBounds.maxX, this.busRoot.position.x + playerPushX)
          );
          if (un?.isBridgeTraffic || un?.isIslandTraffic) {
            const bMin = un.dir === 1 ? 75.5 : 89.8;
            const bMax = un.dir === 1 ? 86.4 : 100.4;
            npc.position.x = Math.max(bMin, Math.min(bMax, npc.position.x + npcPushX));
          } else {
            npc.position.x = Math.max(-11.8, Math.min(11.8, npc.position.x + npcPushX));
          }
        } else {
          if (dz < 0) {
            this.busRoot.position.z = npc.position.z - minZ;
            if (un && (un.dir || 1) === 1) {
              un.currentSpeed = Math.max(un.currentSpeed || 8, speedMps * 0.85 + 2.0);
            }
          } else {
            this.busRoot.position.z = npc.position.z + minZ;
            if (un && (un.dir || 1) === -1) {
              un.currentSpeed = Math.max(un.currentSpeed || 8, speedMps * 0.85 + 2.0);
            }
          }
        }

        const playerFwdZ = Math.cos(this.busHeadingYaw) >= 0 ? 1 : -1;
        const playerVz = playerFwdZ * speedMps * (gear === 'R' ? -1 : 1);
        const npcVz = (un?.dir === -1 ? -1 : 1) * (un?.currentSpeed || 0);
        const isSideRub = overlapX < overlapZ * 0.85;
        const closingMps = Math.max(
          Math.abs(playerVz - npcVz) * (isSideRub ? 0.45 : 1.0),
          Math.abs(speedMps) * (isSideRub ? 0.4 : 0.75)
        );
        const impactKmH = closingMps * 3.6;

        this.isVehicleCollidingWithObstacle = true;
        this.lastCollisionWasHard = closingMps > 7.5;
        this.lastCollisionImpactSpeedKmH = Math.max(this.lastCollisionImpactSpeedKmH, impactKmH);
        this.lastCollisionKind = 'TRAFFIC';

        const now = performance.now();
        if (now - this.lastCollisionAlertTime > 1200) {
          this.lastCollisionAlertTime = now;
          this.bumpImpulse = THREE.MathUtils.clamp(closingMps / 15, 0.14, 0.82);
          this.bumpTimer = 0;
          if (closingMps > 7.5) {
            soundEngine.playCrash();
            this.pendingCollisionMessage = `💥 GBOSA! Heavy traffic crash at ${Math.round(impactKmH)} km/h!`;
          } else {
            soundEngine.playPotholeThud();
            this.pendingCollisionMessage = impactKmH >= 8
              ? '💥 Traffic bumper tap! Keep your lane clear!'
              : '';
          }
        }
      }
    }

    // 15c. Dynamic Night PointLight Pool Update (8 forward-biased streetlamps + 2 nearest NPC headlights)
    if (this.isNightMode) {
      const focusX = this.camera ? this.camera.position.x : this.busRoot.position.x;
      const focusZ = this.camera ? this.camera.position.z : busZ;
      this.camera.getWorldDirection(this._tmpVecA);
      const fwdX = this._tmpVecA.x;
      const fwdZ = this._tmpVecA.z;
      const maxLampDistSq = 120 * 120;
      this._lampCandidateScratch.length = 0;

      const pushLampCand = (lx: number, ly: number, lz: number) => {
        const dx = lx - focusX;
        const dz = lz - focusZ;
        const d2 = dx * dx + dz * dz;
        if (d2 <= maxLampDistSq) {
          const forwardDot = dx * fwdX + dz * fwdZ;
          // Strongly prioritize streetlamps visible ahead of the camera rather than behind it
          const score = forwardDot < -4 ? d2 + 3600 : d2 * 0.85;
          this._lampCandidateScratch.push({ x: lx, y: ly, z: lz, distSq: score });
        }
      };

      for (let i = 0; i < this.staticStreetLampPositions.length; i++) {
        const lp = this.staticStreetLampPositions[i];
        pushLampCand(lp.x, lp.y, lp.z);
      }
      if (this.roadManager) {
        const prevLen = this._lampCandidateScratch.length;
        this.roadManager.collectNearbyLampPositions(focusX, focusZ, maxLampDistSq, this._lampCandidateScratch);
        for (let i = prevLen; i < this._lampCandidateScratch.length; i++) {
          const c = this._lampCandidateScratch[i];
          const forwardDot = (c.x - focusX) * fwdX + (c.z - focusZ) * fwdZ;
          c.distSq = forwardDot < -4 ? c.distSq + 3600 : c.distSq * 0.85;
        }
      }
      for (let i = 0; i < this.roadSegments.length; i++) {
        const seg = this.roadSegments[i];
        const specs = seg.userData?.expresswayLampSpecs as Array<{ obj: THREE.Object3D; x: number; localZ: number }> | undefined;
        if (!specs) continue;
        const segZ = seg.position.z;
        if (Math.abs(segZ - focusZ) > 160) continue;
        for (let j = 0; j < specs.length; j++) {
          const sp = specs[j];
          if (!sp.obj.visible) continue;
          pushLampCand(sp.x, 11.0, segZ + sp.localZ);
        }
      }
      this._lampCandidateScratch.sort((a, b) => a.distSq - b.distSq);
      for (let i = 0; i < this.streetLampPointLights.length; i++) {
        const pl = this.streetLampPointLights[i];
        const cand = this._lampCandidateScratch[i];
        if (cand) {
          pl.position.set(cand.x, Math.max(4.5, cand.y - 1.4), cand.z);
          pl.intensity = 48;
        } else {
          pl.intensity = 0;
        }
      }

      this._npcLightCandidateScratch.length = 0;
      const maxNpcDistSq = 110 * 110;
      for (let i = 0; i < this.trafficMeshes.length; i++) {
        const v = this.trafficMeshes[i];
        if (!v.visible) continue;
        const u = v.userData;
        const dirSign = u?.dir === -1 ? -1 : 1;
        const halfL = u?.halfL || 2.4;
        const hx = v.position.x;
        const hz = v.position.z + dirSign * (halfL + 4.8);
        const hy = v.position.y + 1.1;
        const dx = hx - focusX;
        const dz = hz - focusZ;
        const d2 = dx * dx + dz * dz;
        if (d2 <= maxNpcDistSq) {
          const forwardDot = dx * fwdX + dz * fwdZ;
          const score = forwardDot < -6 ? d2 + 2400 : d2 * 0.82;
          this._npcLightCandidateScratch.push({ x: hx, y: hy, z: hz, distSq: score });
        }
      }
      for (let i = 0; i < this.oshodiMarketTraffic.length; i++) {
        const mv = this.oshodiMarketTraffic[i].group;
        const hx = mv.position.x;
        const hz = mv.position.z + 5.6;
        const dx = hx - focusX;
        const dz = hz - focusZ;
        const d2 = dx * dx + dz * dz;
        if (d2 <= maxNpcDistSq) {
          this._npcLightCandidateScratch.push({ x: hx, y: 1.05, z: hz, distSq: d2 });
        }
      }
      this._npcLightCandidateScratch.sort((a, b) => a.distSq - b.distSq);
      for (let i = 0; i < this.npcHeadPointLights.length; i++) {
        const nl = this.npcHeadPointLights[i];
        const cand = this._npcLightCandidateScratch[i];
        if (cand) {
          nl.position.set(cand.x, cand.y, cand.z);
          nl.intensity = 10.5;
        } else {
          nl.intensity = 0;
        }
      }
    }

    // 15d. Uniformed NURTW Union Enforcer Animation (Jogs up to driver window during active encounter)
    if (this.nurtwEnforcers.length > 0 && this.busRoot) {
      let chasingIdx = -1;
      if (this.nurtwEncounterState.active) {
        let bestDist = Infinity;
        for (let i = 0; i < this.nurtwEnforcers.length; i++) {
          const e = this.nurtwEnforcers[i];
          if (e.isParkSupervisor) continue;
          const d = Math.abs(e.baseZ - this.busRoot.position.z);
          if (d < bestDist) {
            bestDist = d;
            chasingIdx = i;
          }
        }
      }
      const busPosX = this.busRoot.position.x;
      const busPosZ = this.busRoot.position.z;
      for (let i = 0; i < this.nurtwEnforcers.length; i++) {
        const e = this.nurtwEnforcers[i];
        const isChasing = i === chasingIdx;
        const targetX = isChasing ? Math.min(-4.0, busPosX + (busPosX < 0 ? -1.85 : 1.85)) : e.baseX;
        const targetZ = isChasing ? busPosZ + 0.45 : e.baseZ;
        const dx = targetX - e.group.position.x;
        const dz = targetZ - e.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.12) {
          const moveSpeed = isChasing ? Math.min(dist / Math.max(dt, 0.008), 5.2) : Math.min(dist / Math.max(dt, 0.008), 3.4);
          e.group.position.x += (dx / dist) * moveSpeed * dt;
          e.group.position.z += (dz / dist) * moveSpeed * dt;
          e.group.rotation.y = Math.atan2(dx, dz);
          e.phase += dt * 11;
          const legSwing = Math.sin(e.phase) * 0.48;
          const ud = e.group.userData as { leftLeg?: THREE.Object3D; rightLeg?: THREE.Object3D; leftArm?: THREE.Object3D; rightArm?: THREE.Object3D };
          if (ud.leftLeg) ud.leftLeg.rotation.x = legSwing;
          if (ud.rightLeg) ud.rightLeg.rotation.x = -legSwing;
          if (ud.leftArm) ud.leftArm.rotation.x = -legSwing * 0.65;
          if (ud.rightArm) ud.rightArm.rotation.x = legSwing * 0.65;
        } else {
          const faceYaw = isChasing ? Math.atan2(busPosX - e.group.position.x, busPosZ - e.group.position.z) : e.baseRotY;
          e.group.rotation.y = faceYaw;
          e.phase += dt * 4.5;
          const ud = e.group.userData as { leftLeg?: THREE.Object3D; rightLeg?: THREE.Object3D; leftArm?: THREE.Object3D; rightArm?: THREE.Object3D };
          if (ud.leftLeg) ud.leftLeg.rotation.x = 0;
          if (ud.rightLeg) ud.rightLeg.rotation.x = 0;
          if (ud.rightArm) ud.rightArm.rotation.z = isChasing || e.isParkSupervisor ? -1.45 + Math.sin(e.phase) * 0.25 : 0;
        }
      }
    }

    // 16. Dynamic Lagos Danfo & Keke Exhaust Puffs (Visible crank/idle/rev feedback on all devices)
    if (isEngineRunning || params.isCranking) {
      this.exhaustParticles.visible = true;
      const exhaustMat = this.exhaustParticles.material as THREE.PointsMaterial;
      exhaustMat.opacity = params.isCranking || throttle > 0 ? 0.72 : 0.48;
      const maxTrailMeters = throttle > 0 || params.isCranking ? 6.5 : 4.0;
      const smokeFlow = (speedMps * 0.45 + (params.isCranking ? 2.6 : throttle > 0 ? 3.8 : 1.35)) * dt;
      this._tmpVecA
        .set(isKekeVehicle ? -0.36 : -0.95, isKekeVehicle ? -0.62 : 0.38, isKekeVehicle ? -1.24 : -2.6)
        .applyQuaternion(this.busRoot.quaternion)
        .add(this.busRoot.position);
      const sinH = Math.sin(this.busRoot.rotation.y);
      const cosH = Math.cos(this.busRoot.rotation.y);
      for (let i = 0; i < this.exhaustPositions.length; i += 3) {
        this.exhaustPositions[i] -= sinH * smokeFlow + (Math.random() - 0.5) * 0.035;
        this.exhaustPositions[i + 2] -= cosH * smokeFlow;
        this.exhaustPositions[i + 1] += dt * (throttle > 0 || params.isCranking ? 0.58 : 0.34);
        const dxPipe = this.exhaustPositions[i] - this._tmpVecA.x;
        const dzPipe = this.exhaustPositions[i + 2] - this._tmpVecA.z;
        if (dxPipe * dxPipe + dzPipe * dzPipe > maxTrailMeters * maxTrailMeters) {
          this.exhaustPositions[i] = this._tmpVecA.x + (Math.random() - 0.5) * 0.16;
          this.exhaustPositions[i + 1] = this._tmpVecA.y + Math.random() * 0.12;
          this.exhaustPositions[i + 2] = this._tmpVecA.z + (Math.random() - 0.5) * 0.16;
        }
      }
      this.exhaustParticles.geometry.attributes.position.needsUpdate = true;
    } else {
      this.exhaustParticles.visible = false;
    }

    // 16a. Pooled Hood Smoke when Vehicle Health <= 30%
    if (this.engineSmokeGroup) {
      const vehHealth = params.vehicleHealth ?? 100;
      const shouldSmoke = vehHealth <= 30;
      this.engineSmokeGroup.visible = shouldSmoke;
      if (shouldSmoke) {
        this._tmpVecA.set(0, 0.55, 2.55).applyQuaternion(this.busRoot.quaternion).add(this.busRoot.position);
        const severityScale = vehHealth <= 10 ? 1.35 : 1.0;
        for (let i = 0; i < this.engineSmokeMeshes.length; i++) {
          const puff = this.engineSmokeMeshes[i];
          const seed = this.engineSmokeSeeds[i];
          seed.age += dt * (isEngineRunning ? 1.25 : 0.85);
          if (seed.age >= seed.life) {
            seed.age = 0;
          }
          const tNorm = seed.age / seed.life;
          puff.visible = true;
          puff.position.set(
            this._tmpVecA.x + seed.vx * seed.age,
            this._tmpVecA.y + seed.vy * seed.age,
            this._tmpVecA.z + (seed.vz - speedMps * 0.35) * seed.age
          );
          const s = (0.45 + tNorm * 1.45) * severityScale;
          puff.scale.setScalar(s);
        }
      }
    }

    // 16b. Update Glowing Road Navigation Chevrons Ahead of Bus (Bright Emerald Green in Story Mode!)
    if (this.navChevronsGroup) {
      const showNavPath = !isSteppedDown && params.cameraMode !== 'CABIN_VIEW' && (params.cameraMode as any) !== 'CABIN_1ST';
      this.navChevronsGroup.visible = showNavPath;
      if (showNavPath) {
        const nowSec = performance.now() * 0.005;
        const hasSafehouseTarget = typeof params.tutorialSafehouseZ === 'number' && params.tutorialSafehouseZ > 0;
        const safehouseZ = hasSafehouseTarget ? (params.tutorialSafehouseZ as number) : 0;
        const activeJ = params.junctions?.[params.activeJunctionIndex];
        const distToStop = activeJ ? activeJ.distanceMarkerMeters - this.busRoot.position.z : 999;

        let targetLaneX = -7.0;
        if (hasSafehouseTarget) {
          const distToHome = safehouseZ - this.busRoot.position.z;
          if (this.busRoot.position.z < 26 && this.busRoot.position.x > 12.5) {
            targetLaneX = 12.5; // Guide cleanly out Kirikiri Station gate
          } else if (distToHome > 0 && distToHome < 95) {
            targetLaneX = -12.2; // Pull left straight into the Mushin Safehouse green zone
          } else {
            targetLaneX = -10.5;
          }
        } else if (this.busRoot.position.z < 36) {
          targetLaneX = -10.5;
        } else if (distToStop > 0 && distToStop < 75) {
          targetLaneX = -10.5;
        } else {
          targetLaneX = THREE.MathUtils.clamp(this.busRoot.position.x, -10.5, 10.5);
        }

        const startX = this.busRoot.position.x;
        const startZ = this.busRoot.position.z;
        for (let i = 0; i < this.navChevrons.length; i++) {
          const chev = this.navChevrons[i];
          const t = (i + 1) / this.navChevrons.length;
          const worldZ = startZ + 4.8 + i * 2.9;
          const curvedX = THREE.MathUtils.lerp(startX, targetLaneX, Math.min(1, t * 1.15));
          chev.position.set(curvedX, 0.095, worldZ);
          chev.scale.setScalar(hasSafehouseTarget ? 1.55 : 1.0);
          if (hasSafehouseTarget && worldZ > safehouseZ + 2) {
            chev.visible = false;
          } else {
            chev.visible = true;
          }

          // Animate forward wave glow across chevrons
          const wave = Math.sin(nowSec * 2.2 - i * 0.65) * 0.5 + 0.5;
          const distFade = 1.0 - t * 0.45;
          const mat = chev.material as THREE.MeshBasicMaterial;
          mat.opacity = (hasSafehouseTarget ? 0.52 + wave * 0.45 : 0.35 + wave * 0.55) * distFade;
          if (hasSafehouseTarget) {
            mat.color.setHex(wave > 0.68 ? 0x86efac : 0x22c55e);
          } else {
            mat.color.setHex(wave > 0.72 ? 0x93c5fd : 0x38bdf8);
          }
        }
      }
    }

    // ========================================================
    // 17. LIVE REAR-VIEW SIDE MIRRORS, ORTHOGRAPHIC MINI-MAP & MAIN VIEWPORT RENDER
    // ========================================================
    const fullW = this.container.clientWidth || window.innerWidth;
    const fullH = this.container.clientHeight || window.innerHeight;

    // 17a. Update Top-Down Orthographic Mini-Map Camera to track Danfo's exact X and Z position!
    this.miniMapCamera.position.x = this.busRoot.position.x;
    this.miniMapCamera.position.y = 200;
    this.miniMapCamera.position.z = this.busRoot.position.z;
    this.miniMapCamera.up.set(0, 0, 1);
    this.miniMapCamera.lookAt(this.busRoot.position.x, 0, this.busRoot.position.z);

    // 17. THROTTLED REAR MIRRORS & SATELLITE HUD PASS
    const mirrorMod = 30;
    this.mirrorRenderTick = (this.mirrorRenderTick + 1) % mirrorMod;
    const renderSideMirrorsOnThisFrame = !this.isAndroid && !this.isSoftwareGl;
    const canRenderMirrorWebGL =
      !this.isDisposed &&
      !this.isContextLost &&
      !isSteppedDown &&
      fullW > 200 &&
      fullH > 180 &&
      this.renderer.domElement.width > 0 &&
      this.renderer.domElement.height > 0;

    if (canRenderMirrorWebGL && this.rearMirrorCanvas) {
      const rearCadence = this.isAndroid || this.isSoftwareGl ? 6 : 2;
      if (this.mirrorRenderTick % rearCadence === 0) {
        const rmW = 210;
        const rmH = 74;
        const dpr = this.renderer.getPixelRatio();
        const glW = this.renderer.domElement.width;
        const glH = this.renderer.domElement.height;
        const srcW = Math.min(glW, Math.max(1, Math.round(rmW * dpr)));
        const srcH = Math.min(glH, Math.max(1, Math.round(rmH * dpr)));
        const srcY = Math.max(0, glH - srcH);

        const rearCamY = isKekeVehicle ? 1.55 : isCompactVehicle ? 1.52 : 2.65;
        const rearCamZ = isKekeVehicle ? -1.45 : isCompactVehicle ? -2.35 : -3.15;
        this._tmpVecA
          .set(0, rearCamY, rearCamZ)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this._tmpVecB
          .set(0, 1.35, -55.0)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this.rearMirrorCamera.position.copy(this._tmpVecA);
        this.rearMirrorCamera.up.set(0, 1, 0);
        this.rearMirrorCamera.lookAt(this._tmpVecB);

        try {
          this.renderer.setScissorTest(true);
          this.renderer.setViewport(0, 0, Math.min(fullW, rmW), Math.min(fullH, rmH));
          this.renderer.setScissor(0, 0, Math.min(fullW, rmW), Math.min(fullH, rmH));
          this.renderer.render(this.scene, this.rearMirrorCamera);
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);

          const ctxRear = this.rearMirrorCanvas.getContext('2d');
          if (ctxRear && this.rearMirrorCanvas.width > 0 && this.rearMirrorCanvas.height > 0) {
            ctxRear.save();
            ctxRear.scale(-1, 1);
            ctxRear.drawImage(
              this.renderer.domElement,
              0,
              srcY,
              srcW,
              srcH,
              -this.rearMirrorCanvas.width,
              0,
              this.rearMirrorCanvas.width,
              this.rearMirrorCanvas.height
            );
            ctxRear.restore();
          }
        } catch {
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);
        }
      }
    }

    if (
      canRenderMirrorWebGL &&
      renderSideMirrorsOnThisFrame &&
      (this.leftMirrorCanvas || this.rightMirrorCanvas)
    ) {
      const mW = 220;
      const mH = 130;
      const dpr = this.renderer.getPixelRatio();
      const glW = this.renderer.domElement.width;
      const glH = this.renderer.domElement.height;
      const srcW = Math.min(glW, Math.max(1, Math.round(mW * dpr)));
      const srcH = Math.min(glH, Math.max(1, Math.round(mH * dpr)));
      const srcY = Math.max(0, glH - srcH);

      const mirrorCamX = isKekeVehicle ? 0.68 : isCompactVehicle ? 1.08 : 1.28;
      const mirrorCamY = isKekeVehicle ? 0.42 : isCompactVehicle ? 0.85 : 2.15;
      const mirrorCamZ = isKekeVehicle ? 0.65 : isCompactVehicle ? 0.75 : 2.05;
      const mirrorLookX = isKekeVehicle ? 0.95 : 1.65;
      const mirrorLookY = isKekeVehicle ? 0.35 : isCompactVehicle ? 0.75 : 1.85;

      if (this.leftMirrorCanvas && this.mirrorRenderTick === 0) {
        this._tmpVecA.set(mirrorCamX, mirrorCamY, mirrorCamZ)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this._tmpVecB.set(mirrorLookX, mirrorLookY, -35.0)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this.leftMirrorCamera.position.copy(this._tmpVecA);
        this.leftMirrorCamera.up.set(0, 1, 0);
        this.leftMirrorCamera.lookAt(this._tmpVecB);

        try {
          this.renderer.setScissorTest(true);
          this.renderer.setViewport(0, 0, Math.min(fullW, mW), Math.min(fullH, mH));
          this.renderer.setScissor(0, 0, Math.min(fullW, mW), Math.min(fullH, mH));
          this.renderer.render(this.scene, this.leftMirrorCamera);
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);

          const ctxL = this.leftMirrorCanvas.getContext('2d');
          if (ctxL && this.leftMirrorCanvas.width > 0 && this.leftMirrorCanvas.height > 0) {
            ctxL.save();
            ctxL.scale(-1, 1);
            ctxL.drawImage(
              this.renderer.domElement,
              0,
              srcY,
              srcW,
              srcH,
              -this.leftMirrorCanvas.width,
              0,
              this.leftMirrorCanvas.width,
              this.leftMirrorCanvas.height
            );
            ctxL.restore();
          }
        } catch {
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);
        }
      }

      const rightTick = this.isAndroid ? 22 : 15;
      if (this.rightMirrorCanvas && this.mirrorRenderTick === rightTick) {
        this._tmpVecA.set(-mirrorCamX, mirrorCamY, mirrorCamZ)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this._tmpVecB.set(-mirrorLookX, mirrorLookY, -35.0)
          .applyQuaternion(this.busRoot.quaternion)
          .add(this.busRoot.position);
        this.rightMirrorCamera.position.copy(this._tmpVecA);
        this.rightMirrorCamera.up.set(0, 1, 0);
        this.rightMirrorCamera.lookAt(this._tmpVecB);

        try {
          this.renderer.setScissorTest(true);
          this.renderer.setViewport(0, 0, Math.min(fullW, mW), Math.min(fullH, mH));
          this.renderer.setScissor(0, 0, Math.min(fullW, mW), Math.min(fullH, mH));
          this.renderer.render(this.scene, this.rightMirrorCamera);
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);

          const ctxR = this.rightMirrorCanvas.getContext('2d');
          if (ctxR && this.rightMirrorCanvas.width > 0 && this.rightMirrorCanvas.height > 0) {
            ctxR.save();
            ctxR.scale(-1, 1);
            ctxR.drawImage(
              this.renderer.domElement,
              0,
              srcY,
              srcW,
              srcH,
              -this.rightMirrorCanvas.width,
              0,
              this.rightMirrorCanvas.width,
              this.rightMirrorCanvas.height
            );
            ctxR.restore();
          }
        } catch {
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, fullW, fullH);
        }
      }
    }

    // 17b. Ultra-fast 2D Vector Mini-Map Pass (ZERO WebGL GPU-to-CPU readback stalls!)
    if (this.miniMapCanvas && this.mirrorRenderTick % (this.isAndroid ? 6 : 4) === 0) {
      this.drawVectorMiniMap(
        junctions || [],
        params.isNightTrip,
        params.activePassengerDestUids,
        params.tutorialSafehouseZ,
        params.activeDelivery,
        params.isStoryMode,
        isSteppedDown,
        params.homeTierIndex ?? this.activeHomeTierIndex,
        params.unlockedHouses,
        params.activeGpsTarget
      );
    }

    // 17c. Render main camera scene across full window cleanly
    if (this.isDisposed || this.isContextLost) return;
    if (
      !Number.isFinite(this.camera.position.x) ||
      !Number.isFinite(this.camera.position.y) ||
      !Number.isFinite(this.camera.position.z)
    ) {
      this.camera.position.set(0, 6, -12);
    }
    if (this.skyDomeMesh) {
      this.skyDomeMesh.position.set(
        this.camera.position.x,
        Math.max(0, this.camera.position.y * 0.25),
        this.camera.position.z
      );
    }
    this.updateSkyCelestials(params.worldMinutes);
    this.busBody.visible = true;
    try {
      this.renderer.setViewport(0, 0, fullW, fullH);
      this.renderer.render(this.scene, this.camera);
    } catch (err) {
      console.warn('WebGL render skipped due to transient context state:', err);
    }
  }

  private drawVectorMiniMap(
    junctions: JunctionStop[],
    isNight?: boolean,
    activePassengerDestUids?: string[],
    tutorialSafehouseZ?: number | null,
    activeDelivery?: DeliveryJob | null,
    isStoryMode?: boolean,
    isSteppedDown?: boolean,
    homeTierIndex?: number,
    unlockedHouses?: string[],
    activeGpsTarget?: { id: string; name: string; x: number; z: number } | null
  ) {
    if (!this.miniMapCanvas || !this.busRoot) return;
    const ctx = this.miniMapCanvas.getContext('2d');
    if (!ctx) return;

    const w = this.miniMapCanvas.width;
    const h = this.miniMapCanvas.height;
    const cx = w / 2;
    const cy = h * 0.66;
    const busX = this.busRoot.position.x;
    const busZ = this.busRoot.position.z;
    const mapX = isSteppedDown ? this.driverWalkPos.x : busX;
    const mapZ = isSteppedDown ? this.driverWalkPos.z : busZ;
    const pxPerMeter = isSteppedDown ? 1.35 : Math.abs(mapX) > 14 ? 0.85 : 1.18;

    // Map Background
    ctx.fillStyle = isNight ? '#070b18' : '#e5e0d4';
    ctx.fillRect(0, 0, w, h);

    // Adjacent Side City Blocks & Cross-Streets
    ctx.fillStyle = isNight ? '#0f172a' : '#d2ccbc';
    for (let zGrid = Math.floor((mapZ - 70) / 36) * 36; zGrid < mapZ + 150; zGrid += 36) {
      const sy = cy - (zGrid - mapZ) * pxPerMeter;
      const leftEdge = cx - (14.5 - mapX) * pxPerMeter;
      const rightStart = cx - (-14.5 - mapX) * pxPerMeter;
      if (leftEdge > 4) {
        ctx.fillRect(2, sy - 20, Math.max(0, leftEdge - 6), 24);
      }
      if (rightStart < w - 4) {
        ctx.fillRect(rightStart + 4, sy - 20, Math.max(0, w - rightStart - 6), 24);
      }
    }

    // 28m Bidirectional Expressway Asphalt Strip (world X in [-14..14]; +X is LEFT on screen, -X is RIGHT)
    const roadLeftX = cx - (14 - mapX) * pxPerMeter;
    const roadRightX = cx - (-14 - mapX) * pxPerMeter;
    const roadW = Math.max(20, roadRightX - roadLeftX);
    ctx.fillStyle = isNight ? '#1e293b' : '#475569';
    ctx.fillRect(roadLeftX, 0, roadW, h);

    // Curbs
    ctx.fillStyle = isNight ? '#334155' : '#cbd5e1';
    ctx.fillRect(roadLeftX - 2, 0, 2, h);
    ctx.fillRect(roadRightX, 0, 2, h);

    // 2D Branching Small-Street Neighborhood Districts
    SMALL_STREET_DISTRICTS.forEach((d) => {
      if (d.maxZ < mapZ - 90 || d.minZ > mapZ + 160) return;

      d.rects.forEach((r) => {
        const sx1 = cx - (r.maxX - mapX) * pxPerMeter;
        const sx2 = cx - (r.minX - mapX) * pxPerMeter;
        const sy1 = cy - (r.maxZ - mapZ) * pxPerMeter;
        const sy2 = cy - (r.minZ - mapZ) * pxPerMeter;
        const rw = Math.max(3, sx2 - sx1);
        const rh = Math.max(3, sy2 - sy1);

        ctx.fillStyle =
          r.kind === 'DEAD_END'
            ? 'rgba(239, 68, 68, 0.35)'
            : r.kind === 'EXIT'
            ? 'rgba(34, 197, 94, 0.5)'
            : isNight
            ? '#334155'
            : '#64748b';
        ctx.fillRect(sx1, sy1, rw, rh);

        ctx.strokeStyle =
          r.kind === 'DEAD_END' ? '#f87171' : r.kind === 'EXIT' ? '#4ade80' : '#38bdf8';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(sx1, sy1, rw, rh);
      });

      // Red Dead-End Barricade Bars
      d.deadEnds.forEach((de) => {
        const dx = cx - (de.x - mapX) * pxPerMeter;
        const dy = cy - (de.z - mapZ) * pxPerMeter;
        ctx.fillStyle = '#ef4444';
        if (de.axis === 'X') {
          ctx.fillRect(dx - 1.5, dy - 5, 3, 10);
        } else {
          ctx.fillRect(dx - 5, dy - 1.5, 10, 3);
        }
      });

      // Entry (Cyan) and Exit Back to Expressway (Bright Green) Beacons
      const edgeX = d.side === 'RIGHT' ? -14 : 14;
      const inX = cx - (edgeX - mapX) * pxPerMeter;
      const inY = cy - (d.entryZ - mapZ) * pxPerMeter;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(inX, inY, 3.8, 0, Math.PI * 2);
      ctx.fill();

      const exX = cx - (edgeX - mapX) * pxPerMeter;
      const exY = cy - (d.exitZ - mapZ) * pxPerMeter;
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(exX, exY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Oshodi & Yaba Parallel Market Corridors
    ThreeDrivingEngine.SHORTCUT_CORRIDORS.forEach((sc) => {
      if (sc.endZ < mapZ - 55 || sc.startZ > mapZ + 135) return;
      const laneW = 10.5 * pxPerMeter;
      const scScreenX = cx - (sc.laneCenterX - mapX) * pxPerMeter;
      const yTop = cy - (sc.endZ - mapZ) * pxPerMeter;
      const yBot = cy - (sc.startZ - mapZ) * pxPerMeter;
      const segH = Math.max(4, yBot - yTop);

      ctx.fillStyle = sc.corridorType === 'MARKET_ALLEY' ? 'rgba(245, 158, 11, 0.38)' : 'rgba(16, 185, 129, 0.42)';
      ctx.fillRect(scScreenX - laneW / 2, yTop, laneW, segH);

      ctx.strokeStyle = sc.corridorType === 'MARKET_ALLEY' ? '#f59e0b' : '#10b981';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(scScreenX, yTop);
      ctx.lineTo(scScreenX, yBot);
      ctx.stroke();

      const expressEdgeX = cx - ((sc.side === 'RIGHT' ? -13.5 : 13.5) - mapX) * pxPerMeter;
      [sc.startZ, sc.crossroadZ, sc.endZ].forEach((cz, idx) => {
        const dz = cz - mapZ;
        if (dz < -50 || dz > 130) return;
        const sy = cy - dz * pxPerMeter;
        ctx.strokeStyle = idx === 1 ? '#38bdf8' : '#22c55e';
        ctx.lineWidth = idx === 1 ? 2.5 : 3.5;
        ctx.beginPath();
        ctx.moveTo(expressEdgeX, sy);
        ctx.lineTo(scScreenX, sy);
        ctx.stroke();
      });
    });

    // Double Yellow Center Divider (x = 0)
    const centerDivX = cx + mapX * pxPerMeter;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(centerDivX - 1.5, 0, 1, h);
    ctx.fillRect(centerDivX + 0.5, 0, 1, h);

    // Dashed Lane Dividers
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    [-8.75, -5.25, 5.25, 8.75].forEach((lx) => {
      const sx = cx - (lx - mapX) * pxPerMeter;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, h);
      ctx.stroke();
    });
    ctx.restore();

    // Outbound Commuter Route Corridor Highlight (-10.5 lane)
    const routeScreenX = cx - (-10.5 - mapX) * pxPerMeter;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(routeScreenX - 2, 0, 4, h);

    // Kirikiri Jail House Compound on Mini-Map (visible near start z < 65)
    if (mapZ < 65) {
      const jx1 = cx - (28 - mapX) * pxPerMeter;
      const jx2 = cx - (14.5 - mapX) * pxPerMeter;
      const jy1 = cy - (34 - mapZ) * pxPerMeter;
      const jy2 = cy - (-20 - mapZ) * pxPerMeter;
      ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
      ctx.fillRect(jx1, jy1, Math.max(8, jx2 - jx1), Math.max(10, jy2 - jy1));
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(jx1, jy1, Math.max(8, jx2 - jx1), Math.max(10, jy2 - jy1));
    }

    // MMIA Ikeja Airport Spur & Runway on Mini-Map (z = 1520..1760)
    if (mapZ >= 1430 && mapZ <= 1830) {
      const spX1 = cx - (-14 - mapX) * pxPerMeter;
      const spX2 = cx - (-144 - mapX) * pxPerMeter;
      const spYTop = cy - (1695 - mapZ) * pxPerMeter;
      const spYBot = cy - (1595 - mapZ) * pxPerMeter;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.32)';
      ctx.fillRect(spX1, spYTop, Math.max(12, spX2 - spX1), Math.max(8, spYBot - spYTop));
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(spX1, spYTop, Math.max(12, spX2 - spX1), Math.max(8, spYBot - spYTop));

      const termX = cx - (-146 - mapX) * pxPerMeter;
      const termY = cy - (1645 - mapZ) * pxPerMeter;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(termX, termY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✈', termX, termY);
    }

    // Third Mainland Bridge, Lagos Lagoon, Makoko Waterfront, Marina, VI, Lekki & Ajah on Mini-Map
    if (mapZ >= 1900 && mapZ <= 9520) {
      // Lagos Lagoon & Atlantic Water (+X side, left on screen)
      const lagRightEdge = cx - (32 - mapX) * pxPerMeter;
      if (lagRightEdge > 0) {
        const lagTop = cy - (9520 - mapZ) * pxPerMeter;
        const lagBot = cy - (2050 - mapZ) * pxPerMeter;
        ctx.fillStyle = isNight ? '#082f49' : '#0e7490';
        ctx.fillRect(0, Math.max(0, lagTop), Math.min(w, lagRightEdge), Math.min(h, lagBot) - Math.max(0, lagTop));
      }
      // Makoko Stilt Waterfront Village
      if (mapZ >= 3250 && mapZ <= 4600) {
        const mkX1 = cx - (68 - mapX) * pxPerMeter;
        const mkX2 = cx - (36 - mapX) * pxPerMeter;
        const mkY1 = cy - (4500 - mapZ) * pxPerMeter;
        const mkY2 = cy - (3350 - mapZ) * pxPerMeter;
        ctx.fillStyle = 'rgba(217, 119, 6, 0.45)';
        ctx.fillRect(mkX1, mkY1, Math.max(8, mkX2 - mkX1), Math.max(12, mkY2 - mkY1));
      }
      // Oworonshoki Curved Entry Ramp (2020m -> 2160m)
      if (mapZ >= 1940 && mapZ <= 2280) {
        const rx1 = cx - (14 - mapX) * pxPerMeter;
        const ry1 = cy - (2020 - mapZ) * pxPerMeter;
        const rx2 = cx - (88 - mapX) * pxPerMeter;
        const ry2 = cy - (2160 - mapZ) * pxPerMeter;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = Math.max(8, 22 * pxPerMeter);
        ctx.beginPath();
        ctx.moveTo(rx1, ry1);
        ctx.lineTo(rx2, ry2);
        ctx.stroke();
      }
      // Elevated Over-Water Bridge Deck & VI–Lekki–Ajah Island Expressway (z=2140..9460, x=74..102)
      const brX1 = cx - (102 - mapX) * pxPerMeter;
      const brX2 = cx - (74 - mapX) * pxPerMeter;
      const brYTop = cy - (9460 - mapZ) * pxPerMeter;
      const brYBot = cy - (2140 - mapZ) * pxPerMeter;
      if (brYBot > 0 && brYTop < h) {
        ctx.fillStyle = isNight ? '#334155' : '#475569';
        ctx.fillRect(brX1, brYTop, Math.max(14, brX2 - brX1), brYBot - brYTop);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo((brX1 + brX2) * 0.5, brYTop);
        ctx.lineTo((brX1 + brX2) * 0.5, brYBot);
        ctx.stroke();
      }
      // Lagos Island Adeniji Adele & Marina–TBS–Onikan East Loop (z=5500..6382)
      if (mapZ >= 5420 && mapZ <= 6480) {
        const cmsX1 = cx - (164 - mapX) * pxPerMeter;
        const cmsX2 = cx - (120 - mapX) * pxPerMeter;
        const cmsY1 = cy - (6382 - mapZ) * pxPerMeter;
        const cmsY2 = cy - (5620 - mapZ) * pxPerMeter;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(cmsX1, cmsY1, Math.max(10, cmsX2 - cmsX1), Math.max(10, cmsY2 - cmsY1));
      }
    }

    // Bus Stop Markers with Numbered Badges (Hidden in Story Mode so no passengers/stops distract)
    const destSet = new Set(activePassengerDestUids || []);
    if (!isStoryMode) {
      junctions.forEach((j, idx) => {
        const dz = j.distanceMarkerMeters - mapZ;
        const curbOffset = j.isOffCorridor && j.side === 'LEFT' ? 14.8 : -14.8;
        const jStopX = cx - (((j.xOffsetMeters || 0) + curbOffset) - mapX) * pxPerMeter;
        const isPaxDropDest = destSet.has(j.uid);
        const isDelivDest =
          activeDelivery &&
          (activeDelivery.destinationJunctionUid === j.uid ||
            activeDelivery.destinationName.toLowerCase().includes(j.name.toLowerCase()));

        if (dz < -45 || dz > 125) {
          if ((isPaxDropDest || isDelivDest) && dz > 125) {
            const pinX = Math.min(w - 14, Math.max(14, jStopX));
            ctx.fillStyle = isPaxDropDest ? '#10b981' : '#a855f7';
            ctx.beginPath();
            ctx.moveTo(pinX, 4);
            ctx.lineTo(pinX - 5, 13);
            ctx.lineTo(pinX + 5, 13);
            ctx.closePath();
            ctx.fill();
          }
          return;
        }

        const sy = cy - dz * pxPerMeter;
        const pinX = Math.min(w - 8, Math.max(8, jStopX));
        if (isPaxDropDest) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(pinX, sy, 8.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isPaxDropDest ? '#10b981' : isDelivDest ? '#a855f7' : j.isOffCorridor ? '#0ea5e9' : j.cleared ? '#22c55e' : '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pinX, sy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isPaxDropDest || isDelivDest || j.isOffCorridor ? '#ffffff' : '#09090b';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isPaxDropDest ? '★' : j.isOffCorridor ? (j.uid.includes('airport') ? '✈' : '🌉') : j.cleared ? '✓' : String(idx + 1), pinX, sy + 0.5);
      });
    }

    // Active Player Residential House GPS Marker ("H" strictly for the player's currently rented/active house)
    const activeTier = typeof homeTierIndex === 'number' ? homeTierIndex : 0;
    void unlockedHouses;
    PLAYER_HOUSE_LOCATIONS.forEach((loc) => {
      if (loc.tierIndex !== activeTier) return;
      const dz = loc.z - mapZ;
      const hx = Math.min(w - 12, Math.max(12, cx - (loc.houseCenterX - mapX) * pxPerMeter));

      if (dz > 125) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(hx, 4);
        ctx.lineTo(hx - 6, 15);
        ctx.lineTo(hx + 6, 15);
        ctx.closePath();
        ctx.fill();
        return;
      }
      if (dz < -45) return;

      const sy = cy - dz * pxPerMeter;
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(hx, sy, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#052e16';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', hx, sy + 0.5);
    });

    // Eko Homes & Tenancy Agency GPS Marker
    if (this.housingAgencyZone) {
      const dz = this.housingAgencyZone.agencyZ - mapZ;
      if (dz >= -45 && dz <= 125) {
        const ax = Math.min(w - 14, Math.max(14, cx - (this.housingAgencyZone.agencyX - mapX) * pxPerMeter));
        const ay = cy - dz * pxPerMeter;
        ctx.fillStyle = '#6366f1';
        ctx.strokeStyle = '#e0e7ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ax, ay, 7.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏢', ax, ay + 0.5);
      }
    }

    // Apapa Wharf & Customs Port GPS Marker
    if (this.apapaPortZone) {
      const dz = this.apapaPortZone.z - mapZ;
      if (dz >= -50 && dz <= 130) {
        const px = Math.min(w - 14, Math.max(14, cx - (this.apapaPortZone.x - mapX) * pxPerMeter));
        const py = cy - dz * pxPerMeter;
        ctx.fillStyle = '#06b6d4';
        ctx.strokeStyle = '#cffafe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#083344';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚓', px, py + 0.5);
      }
    }

    // 5 Lagos Hotels & Rooftop Pool Short-Lets GPS Markers
    this.hotelZones.forEach((hz) => {
      const dz = hz.z - mapZ;
      if (dz < -45 || dz > 125) return;
      const hx = Math.min(w - 14, Math.max(14, cx - (hz.x - mapX) * pxPerMeter));
      const hy = cy - dz * pxPerMeter;
      ctx.fillStyle = hz.hotel.hasRooftopPool ? '#ec4899' : '#f43f5e';
      ctx.strokeStyle = '#fce7f3';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏨', hx, hy + 0.5);
    });

    // Eko Drip 3D Boutique GPS Marker ("DRIP")
    if (this.boutiqueZone) {
      const dz = this.boutiqueZone.shopZ - mapZ;
      if (dz >= -45 && dz <= 125) {
        const bx = Math.min(w - 14, Math.max(14, cx - (this.boutiqueZone.shopX - mapX) * pxPerMeter));
        const by = cy - dz * pxPerMeter;
        ctx.fillStyle = '#c084fc';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e1b4b';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👕', bx, by + 0.5);
      }
    }

    // Eko Palm Wine & Chill Lounge GPS Marker
    if (this.loungeZone) {
      const dz = this.loungeZone.loungeZ - mapZ;
      if (dz >= -45 && dz <= 125) {
        const lx = Math.min(w - 14, Math.max(14, cx - (this.loungeZone.loungeX - mapX) * pxPerMeter));
        const ly = cy - dz * pxPerMeter;
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1c1917';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🌴', lx, ly + 0.5);
      }
    }

    // Roadside Mobile Toilets GPS Markers ("WC")
    this.mobileToiletZones.forEach((wc) => {
      const dz = wc.z - mapZ;
      if (dz < -45 || dz > 125) return;
      const wx = Math.min(w - 12, Math.max(12, cx - (wc.x - mapX) * pxPerMeter));
      const wy = cy - dz * pxPerMeter;
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(wx, wy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WC', wx, wy + 0.5);
    });

    // Police Checkpoints (Visible strictly on active 50-50 night patrol shifts)
    if (isNight && this.nightPoliceActive) {
      this.policeCheckpoints.forEach((cp) => {
        if (!cp.activeThisNight || !cp.group.visible) return;
        const dz = cp.z - mapZ;
        if (dz < -45 || dz > 125) return;
        const sy = cy - dz * pxPerMeter;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(routeScreenX - 5, sy - 2, 5, 4);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(routeScreenX, sy - 2, 5, 4);
      });
    }

    // Visible Traffic Vehicles & Rival NPC Buses
    this.trafficMeshes.forEach((tMesh) => {
      if (!tMesh.visible) return;
      const dz = tMesh.position.z - mapZ;
      if (dz < -40 || dz > 110) return;
      const sx = cx - (tMesh.position.x - mapX) * pxPerMeter;
      const sy = cy - dz * pxPerMeter;
      const u = tMesh.userData;
      if (u?.isRivalBus) {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(sx - 2.5, sy - 3.5, 5, 7);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(sx - 2.5, sy - 3.5, 5, 7);
      } else if (u?.dir === -1) {
        ctx.fillStyle = isNight ? '#fca5a5' : '#f87171';
        ctx.fillRect(sx - 1.8, sy - 2.5, 3.6, 5);
      } else {
        ctx.fillStyle = isNight ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(sx - 1.8, sy - 2.5, 3.6, 5);
      }
    });

    // Live Remote Multiplayer Players (Cyan/Emerald Beacons + Off-Radar Directional Arrows)
    for (const rp of this.remotePlayersList) {
      const dz = rp.z - mapZ;
      const rx = Math.min(w - 10, Math.max(10, cx - (rp.x - mapX) * pxPerMeter));
      if (dz > 115) {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx, 4);
        ctx.lineTo(rx - 5.5, 13);
        ctx.lineTo(rx + 5.5, 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (dz < -42) {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx, h - 4);
        ctx.lineTo(rx - 5.5, h - 13);
        ctx.lineTo(rx + 5.5, h - 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        const ry = cy - dz * pxPerMeter;
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rx, ry, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#042f2e';
        ctx.font = 'bold 7.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((rp.name || 'P').slice(0, 1).toUpperCase(), rx, ry + 0.5);
      }
    }

    // Locked GPS Route Guidance Line & Destination Beacon from Lagos Life Map
    if (activeGpsTarget) {
      const gx = cx - (activeGpsTarget.x - mapX) * pxPerMeter;
      const gy = cy - (activeGpsTarget.z - mapZ) * pxPerMeter;
      const clampedX = Math.min(w - 10, Math.max(10, gx));
      const clampedY = Math.min(h - 10, Math.max(10, gy));

      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(clampedX, clampedY);
      ctx.stroke();
      ctx.restore();

      const dzGps = activeGpsTarget.z - mapZ;
      if (dzGps > 120) {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(clampedX, 4);
        ctx.lineTo(clampedX - 6, 14);
        ctx.lineTo(clampedX + 6, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (dzGps < -42) {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(clampedX, h - 4);
        ctx.lineTo(clampedX - 6, h - 14);
        ctx.lineTo(clampedX + 6, h - 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // When on foot, always draw the parked player vehicle beacon (or off-radar edge pointer) so you can find your ride
    if (isSteppedDown) {
      const dzBus = busZ - mapZ;
      const vx = Math.min(w - 10, Math.max(10, cx - (busX - mapX) * pxPerMeter));
      if (dzBus > 115) {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(vx, 4);
        ctx.lineTo(vx - 5, 13);
        ctx.lineTo(vx + 5, 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (dzBus < -42) {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(vx, h - 4);
        ctx.lineTo(vx - 5, h - 13);
        ctx.lineTo(vx + 5, h - 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        const vy = cy - dzBus * pxPerMeter;
        ctx.save();
        ctx.translate(vx, vy);
        ctx.rotate(-this.busHeadingYaw);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-3.5, -5.5, 7, 11);
        ctx.strokeRect(-3.5, -5.5, 7, 11);
        ctx.restore();
      }

      // Walking Player Arrow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-this.driverFacingYaw);
      ctx.fillStyle = '#34d399';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 6);
      ctx.lineTo(0, 3);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Player Bus Arrow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-this.busHeadingYaw);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 7);
      ctx.lineTo(0, 4);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * Physics getters for HUD telemetry and simulation synchronization
   */
  public getPhysicalSpeedKmH(): number {
    return 0;
  }

  public getPhysicsChassis(): { position: THREE.Vector3; speedKmH: number } {
    this._chassisPos.set(
      this.busRoot ? this.busRoot.position.x : 0,
      0.85,
      this.busRoot ? this.busRoot.position.z : 0
    );
    return {
      position: this._chassisPos,
      speedKmH: 0,
    };
  }

  public getTrafficLightTelemetry() {
    if (!this.roadManager) return null;
    return this.roadManager.getTelemetry().trafficLightAhead || null;
  }

  public getTrafficLightJunctions() {
    if (!this.roadManager) return [];
    return this.roadManager.getTrafficLightSystem().getJunctions();
  }

  public rerollLastmaPresence() {
    if (!this.roadManager) return;
    this.roadManager.getTrafficLightSystem().rerollLastmaOfficers();
  }

  public getStreetTelemetry() {
    if (!this.roadManager) return null;
    const base = this.roadManager.getTelemetry();
    const tmbZone = this.getThirdMainlandBridgeZone();
    if (tmbZone.onBridge) {
      if (tmbZone.zone === 'OWORONSHOKI_RAMP') {
        return {
          ...base,
          currentStreetName: 'Third Mainland Bridge — Oworonshoki Ramp',
          upcomingTurnDirection: tmbZone.isSouthbound ? ('STRAIGHT' as const) : ('MERGE_MAIN' as const),
          upcomingTurnLabel: tmbZone.isSouthbound
            ? 'Merge onto Third Mainland Bridge • Max 80 km/h'
            : 'Rejoin Lagos Mainland Expressway (Oworonshoki)',
          upcomingTurnDistanceM: tmbZone.distToExitM,
        };
      }
      if (tmbZone.zone === 'ADENIJI_EXIT') {
        return {
          ...base,
          currentStreetName: 'Adeniji Adele Interchange (Lagos Island)',
          upcomingTurnDirection: 'LEFT' as const,
          upcomingTurnLabel: 'Continue South to CMS Marina Waterfront Terminal or West to Obalende',
          upcomingTurnDistanceM: tmbZone.distToExitM,
        };
      }
      if (tmbZone.zone === 'CMS_MARINA') {
        return {
          ...base,
          currentStreetName: 'CMS Marina Waterfront Terminal (Lagos Island)',
          upcomingTurnDirection: 'LEFT' as const,
          upcomingTurnLabel: 'CMS Marina Stop (Left) • Connect South to Victoria Island',
          upcomingTurnDistanceM: tmbZone.distToExitM,
        };
      }
      if (tmbZone.zone === 'BRIDGE_SPAN') {
        const z = this.busRoot?.position.z || 2200;
        const prompt = tmbZone.isSouthbound
          ? z < 3500
            ? 'Third Mainland Bridge Southbound • 8.5 km to Island'
            : z < 4600
            ? 'Pass Makoko Waterfront (Right) • Lagos Lagoon Span'
            : 'Keep Left for Obalende / VI • Exit Right for Adeniji / CMS'
          : 'Third Mainland Northbound ➔ Oworonshoki / Ikeja Mainland';
        return {
          ...base,
          currentStreetName: 'Third Mainland Bridge (Lagos Lagoon)',
          upcomingTurnDirection:
            tmbZone.isSouthbound && z >= 5150
              ? ('LEFT' as const)
              : !tmbZone.isSouthbound && z <= 2400
              ? ('RIGHT' as const)
              : ('STRAIGHT' as const),
          upcomingTurnLabel: prompt,
          upcomingTurnDistanceM: tmbZone.distToExitM,
        };
      }
      if (tmbZone.zone === 'OBALENDE') {
        return {
          ...base,
          currentStreetName: 'Obalende Island Exit Plaza',
          upcomingTurnDirection: 'LEFT' as const,
          upcomingTurnLabel: 'Obalende Bus Stop (Left) • Continue over Falomo Bridge to VI',
          upcomingTurnDistanceM: Math.max(0, tmbZone.distToExitM),
        };
      }
      if (tmbZone.zone === 'FALOMO_BRIDGE') {
        return {
          ...base,
          currentStreetName: 'Falomo Canal Bridge (Ikoyi / VI Link)',
          upcomingTurnDirection: 'LEFT' as const,
          upcomingTurnLabel: 'Victoria Island (Falomo / Eko Hotel) Ahead',
          upcomingTurnDistanceM: Math.max(0, tmbZone.distToExitM),
        };
      }
      return {
        ...base,
        currentStreetName: 'Victoria Island (Adetokunbo Ademola / Eko Hotel)',
        upcomingTurnDirection: tmbZone.zone === 'RETURN_LOOP' ? ('MERGE_MAIN' as const) : ('LEFT' as const),
        upcomingTurnLabel:
          tmbZone.zone === 'RETURN_LOOP'
            ? '↩ Swing Around Return Loop ➔ Northbound Third Mainland'
            : 'Eko Hotel & Suites Bus Stop (Left) • Return Loop 60m',
        upcomingTurnDistanceM: Math.max(0, tmbZone.distToExitM),
      };
    }

    if (this.busRoot && this.busRoot.position.x < -14.5 && this.busRoot.position.z >= 1560 && this.busRoot.position.z <= 1705) {
      return {
        ...base,
        currentStreetName: 'MMIA Airport Road (Ikeja)',
      };
    }
    return base;
  }

  public getBusPosition(): { x: number; y: number; z: number } {
    return {
      x: this.busRoot ? this.busRoot.position.x : 0,
      y: this.busRoot ? this.busRoot.position.y : 0,
      z: this.busRoot ? this.busRoot.position.z : 0,
    };
  }

  public getDriverWalkPos(): { x: number; y: number; z: number } {
    return {
      x: this.driverWalkPos.x,
      y: this.driverWalkPos.y,
      z: this.driverWalkPos.z,
    };
  }

  public getNearbyServiceEntities(): {
    nearbyGasAttendant: { id: string; name: string; brand: string; x: number; z: number; dist: number } | null;
    nearbyFuelPump: { stationId: string; stationName: string; brand: string; pricePerLiter: number; dist: number } | null;
    nearbyBlackMarketFuel: { id: string; name: string; locationName: string; dist: number } | null;
    nearbyVehicleFuelCap: { dist: number; capX: number; capZ: number } | null;
    nearbyMechanic: { id: string; name: string; mechanicName: string; specialty: string; x: number; z: number; dist: number } | null;
    nearbyBank: { id: string; name: string; branch: string; x: number; z: number; dist: number; insideHall: boolean } | null;
    nearbyPosLady: { id: string; name: string; junctionName: string; x: number; z: number; dist: number } | null;
    nearbyCustomCarShop: { id: string; name: string; x: number; z: number; dist: number } | null;
    nearbyMarketVendor: { id: string; name: string; specialty: string; kind?: SmallStreetSpotKind; x: number; z: number; dist: number } | null;
    nearbyPoliceStation: { id: string; name: string; dist: number; insideOffice: boolean } | null;
    nearbyBoutique: { id: string; name: string; x: number; z: number; dist: number; insideShop: boolean } | null;
    nearbyLounge: { id: string; name: string; x: number; z: number; dist: number; insideLounge: boolean } | null;
    nearbyMobileToilet: { id: string; name: string; locationName: string; feeNaira: number; x: number; z: number; dist: number } | null;
    nearbyHouse: { tierIndex: number; houseId: string; name: string; title: string; locationName: string; z: number; dist: number; insideYard: boolean } | null;
    nearbyHousingAgency: { id: string; name: string; locationName: string; x: number; z: number; dist: number; insideOffice: boolean } | null;
    nearbyShop: { shop: RoadsideShop; dist: number; insideShop: boolean } | null;
    nearbySpawnedDanfo: { dist: number } | null;
    nearbyNamedNpc: { npc: NamedMapNpc; dist: number } | null;
    nearbyDealership: { id: string; name: string; dist: number } | null;
    nearbyApapaPort: { id: string; name: string; x: number; z: number; dist: number; insideDock: boolean } | null;
    nearbyHotel: { id: string; name: string; floors: number; hasRooftopPool: boolean; nightlyRateNaira: number; x: number; z: number; dist: number; insideLobby: boolean } | null;
    busDistance: number;
  } {
    const p = this.driverWalkPos;
    const busPos = this.busRoot ? this.busRoot.position : this._originZero;
    const busDist = Math.hypot(p.x - busPos.x, p.z - busPos.z);

    // Check fuel pump nozzle proximity on foot (for filling jerrycans at pump)
    let nearbyFuelPump: { stationId: string; stationName: string; brand: string; pricePerLiter: number; dist: number } | null = null;
    for (const fp of this.fuelPumpPositions) {
      const dist = Math.hypot(p.x - fp.x, p.z - fp.z);
      if (dist < 4.5) {
        nearbyFuelPump = {
          stationId: fp.stationId,
          stationName: fp.stationName,
          brand: fp.brand,
          pricePerLiter: fp.pricePerLiter,
          dist,
        };
        break;
      }
    }

    // Check roadside Black-Market Fuel Hawkers
    let nearbyBlackMarketFuel: { id: string; name: string; locationName: string; dist: number } | null = null;
    for (const bm of this.blackMarketFuelSpots) {
      const dist = Math.hypot(p.x - bm.x, p.z - bm.z);
      if (dist < 5.5) {
        nearbyBlackMarketFuel = {
          id: bm.id,
          name: bm.name,
          locationName: bm.locationName,
          dist,
        };
        break;
      }
    }

    // Check vehicle's fuel tank cap world proximity on foot (for pouring filled jerrycan into vehicle)
    const isKeke = this.isKekeId(this.currentBusId);
    const localCapX = isKeke ? -0.62 : -1.12;
    const localCapZ = isKeke ? -0.68 : -1.25;
    const cosY = Math.cos(this.busHeadingYaw);
    const sinY = Math.sin(this.busHeadingYaw);
    const capWorldX = busPos.x + localCapX * cosY + localCapZ * sinY;
    const capWorldZ = busPos.z - localCapX * sinY + localCapZ * cosY;
    const capDist = Math.hypot(p.x - capWorldX, p.z - capWorldZ);
    const nearbyVehicleFuelCap = capDist < 2.9 ? { dist: capDist, capX: capWorldX, capZ: capWorldZ } : null;

    let nearbyGas: { id: string; name: string; brand: string; x: number; z: number; dist: number } | null = null;
    const gasStations = [
      { id: 'gas-0', name: 'Conoil Express Service Bay', brand: 'CONOIL', z: 210, x: -18.5 },
      { id: 'gas-1', name: 'Total Energies Express Plaza', brand: 'TOTAL', z: 520, x: 18.5 },
      { id: 'gas-2', name: 'Oando Mega Petrol Station', brand: 'OANDO', z: 1750, x: 18.5 },
    ];
    for (const st of gasStations) {
      // Attendant is at (st.x, 0, st.z + 1.8)
      const dist = Math.hypot(p.x - st.x, p.z - (st.z + 1.8));
      if (dist < 26) {
        nearbyGas = { id: st.id, name: st.name, brand: st.brand, x: st.x, z: st.z + 1.8, dist };
        break;
      }
    }

    let nearbyMech: { id: string; name: string; mechanicName: string; specialty: string; x: number; z: number; dist: number } | null = null;
    const mechanicCompounds = [
      { id: 'mech-0', mechanicName: 'Baba Suwe', name: 'Baba Suwe Drive-In Mechanic Compound', specialty: 'Engine Overhaul & Radiator', z: 95, x: 20.5 },
      { id: 'mech-1', mechanicName: 'Baba Kazeem', name: 'Ladipo Auto Parts & Mechanic Village', specialty: 'Chassis & Suspension Repair', z: 1160, x: -20.5 },
      { id: 'mech-2', mechanicName: 'Master Kabiru', name: 'Surulere / Costain Express Mechanic Yard', specialty: 'Heavy Duty Shocks & Body Work', z: 2295, x: -20.5 },
    ];
    for (const mc of mechanicCompounds) {
      const isLeft = mc.x > 0;
      const roadEdgeSign = isLeft ? -1 : 1;
      const mechX = mc.x - roadEdgeSign * 2.2;
      const mechZ = mc.z + 5.8;
      const dist = Math.hypot(p.x - mechX, p.z - mechZ);
      if (dist < 30) {
        nearbyMech = {
          id: mc.id,
          name: mc.name,
          mechanicName: mc.mechanicName,
          specialty: mc.specialty,
          x: mechX,
          z: mechZ,
          dist,
        };
        break;
      }
    }

    // 🏛️ Commercial Bank Walk-In Branch check
    let nearbyBank: { id: string; name: string; branch: string; x: number; z: number; dist: number; insideHall: boolean } | null = null;
    if (this.bankBranchZone) {
      const bX = this.bankBranchZone.bankX;
      const bZ = this.bankBranchZone.bankZ;
      const dist = Math.hypot(p.x - bX, p.z - bZ);
      const isInside = p.x >= 14.0 && p.x <= 28.0 && p.z >= 932 && p.z <= 968;
      if (dist < 32 || isInside) {
        nearbyBank = {
          id: this.bankBranchZone.id,
          name: this.bankBranchZone.name,
          branch: 'Ikeja Commercial Branch',
          x: bX,
          z: bZ,
          dist,
          insideHall: isInside,
        };
      }
    }

    // 💳 POS Umbrella Lady check
    let nearbyPos: { id: string; name: string; junctionName: string; x: number; z: number; dist: number } | null = null;
    for (const lady of this.posUmbrellaLadies) {
      const dist = Math.hypot(p.x - lady.x, p.z - lady.z);
      if (dist < 7.0) {
        nearbyPos = {
          id: lady.id,
          name: lady.name,
          junctionName: lady.junctionName,
          x: lady.x,
          z: lady.z,
          dist,
        };
        break;
      }
    }

    // 🎨 Custom Car & Slogan Signwriter compound check
    let nearbyCustom: { id: string; name: string; x: number; z: number; dist: number } | null = null;
    if (this.customCarShopZone) {
      const cX = this.customCarShopZone.shopX;
      const cZ = this.customCarShopZone.shopZ;
      const dist = Math.hypot(p.x - cX, p.z - cZ);
      if (dist < 28) {
        nearbyCustom = {
          id: this.customCarShopZone.id,
          name: this.customCarShopZone.name,
          x: cX,
          z: cZ,
          dist,
        };
      }
    }

    // 🛍️ Oshodi Central Market & Shortcut Suya/Shop Vendor check
    let nearbyVendor: {
      id: string;
      name: string;
      specialty: string;
      kind?: SmallStreetSpotKind;
      x: number;
      z: number;
      dist: number;
    } | null = null;
    if (this.oshodiMarketVendors) {
      for (const v of this.oshodiMarketVendors) {
        const dist = Math.hypot(p.x - v.x, p.z - v.z);
        if (dist < 8.5) {
          nearbyVendor = {
            id: v.id,
            name: v.name,
            specialty: v.specialty,
            kind: v.kind,
            x: v.x,
            z: v.z,
            dist,
          };
          break;
        }
      }
    }

    // 🚔 Joint Nigeria Police Force & LASTMA Compound check
    let nearbyPolice: { id: string; name: string; dist: number; insideOffice: boolean } | null = null;
    if (this.policeLastmaCompoundZone) {
      const cX = this.policeLastmaCompoundZone.compoundX;
      const cZ = this.policeLastmaCompoundZone.compoundZ;
      const dist = Math.hypot(p.x - cX, p.z - cZ);
      const isInside = this.policeLastmaCompoundZone.officeBox.containsPoint(p);
      if (dist < 32 || isInside) {
        nearbyPolice = {
          id: this.policeLastmaCompoundZone.id,
          name: 'LASTMA Marshal Balogun & Officer Adebayo',
          dist,
          insideOffice: isInside || dist < 12.0,
        };
      }
    }

    // 👕 Eko Drip 3D Boutique check
    let nearbyBoutique: { id: string; name: string; x: number; z: number; dist: number; insideShop: boolean } | null = null;
    if (this.boutiqueZone) {
      const bX = this.boutiqueZone.shopX;
      const bZ = this.boutiqueZone.shopZ;
      const dist = Math.hypot(p.x - bX, p.z - bZ);
      const insideShop = this.boutiqueZone.interiorBox.containsPoint(p);
      if (dist < 28 || insideShop) {
        nearbyBoutique = {
          id: this.boutiqueZone.id,
          name: this.boutiqueZone.name,
          x: bX,
          z: bZ,
          dist,
          insideShop,
        };
      }
    }

    // 🌴 Eko Palm Wine & Chill 3D Lounge check
    let nearbyLounge: { id: string; name: string; x: number; z: number; dist: number; insideLounge: boolean } | null = null;
    if (this.loungeZone) {
      const lX = this.loungeZone.loungeX;
      const lZ = this.loungeZone.loungeZ;
      const dist = Math.hypot(p.x - lX, p.z - lZ);
      const insideLounge = this.loungeZone.interiorBox.containsPoint(p);
      if (dist < 26 || insideLounge) {
        nearbyLounge = {
          id: this.loungeZone.id,
          name: this.loungeZone.name,
          x: lX,
          z: lZ,
          dist,
          insideLounge,
        };
      }
    }

    // 🚽 Roadside Mobile Toilet check
    let nearbyMobileToilet: { id: string; name: string; locationName: string; feeNaira: number; x: number; z: number; dist: number } | null = null;
    for (const wc of this.mobileToiletZones) {
      const dist = Math.hypot(p.x - wc.x, p.z - wc.z);
      if (dist < 6.0) {
        nearbyMobileToilet = {
          id: wc.id,
          name: wc.name,
          locationName: wc.locationName,
          feeNaira: wc.feeNaira,
          x: wc.x,
          z: wc.z,
          dist,
        };
        break;
      }
    }

    // 🏠 Active Player Residential House Door & Front Porch check
    let nearbyHouse: {
      tierIndex: number;
      houseId: string;
      name: string;
      title: string;
      locationName: string;
      z: number;
      dist: number;
      insideYard: boolean;
    } | null = null;
    for (const hz of this.playerHouseZones) {
      if (hz.loc.tierIndex !== this.activeHomeTierIndex) continue;
      const dist = Math.hypot(p.x - hz.doorTriggerX, p.z - hz.doorTriggerZ);
      const isRight = hz.loc.side === 'RIGHT';
      const insideYard =
        Math.abs(p.z - hz.loc.z) <= 10.5 &&
        ((isRight && p.x <= -15.6 && p.x >= -29.8) || (!isRight && p.x >= 15.6 && p.x <= 30.8));
      if (dist < 4.8 || (insideYard && dist < 8.5)) {
        nearbyHouse = {
          tierIndex: hz.loc.tierIndex,
          houseId: hz.loc.houseId,
          name: hz.loc.name,
          title: hz.loc.title,
          locationName: hz.loc.locationName,
          z: hz.loc.z,
          dist,
          insideYard,
        };
        break;
      }
    }

    // 🏢 Eko Homes & Tenancy Agency walk-in reception check
    let nearbyHousingAgency: {
      id: string;
      name: string;
      locationName: string;
      x: number;
      z: number;
      dist: number;
      insideOffice: boolean;
    } | null = null;
    if (this.housingAgencyZone) {
      const aX = this.housingAgencyZone.agencyX;
      const aZ = this.housingAgencyZone.agencyZ;
      const dist = Math.hypot(p.x - aX, p.z - aZ);
      const insideOffice = this.housingAgencyZone.interiorBox.containsPoint(p);
      if (dist < 14 || insideOffice) {
        nearbyHousingAgency = {
          id: this.housingAgencyZone.id,
          name: this.housingAgencyZone.name,
          locationName: HOUSING_AGENCY_LOCATION.locationName,
          x: aX,
          z: aZ,
          dist,
          insideOffice,
        };
      }
    }

    // 🛒 Bokuaa Supermarkets & Roadside Shops walk-in check
    let nearbyShop: { shop: RoadsideShop; dist: number; insideShop: boolean } | null = null;
    for (const sz of this.roadsideShopZones) {
      const dist = Math.hypot(p.x - sz.doorX, p.z - sz.doorZ);
      const insideShop = sz.interiorBox.containsPoint(p);
      if (dist < 10.5 || insideShop) {
        nearbyShop = {
          shop: sz.shop,
          dist,
          insideShop,
        };
        break;
      }
    }

    // 🚐 Spawned Rustic Danfo at Ikeja Departure Bay 02
    let nearbySpawnedDanfo: { dist: number } | null = null;
    if (this.spawnedRusticDanfoGroup && this.spawnedRusticDanfoGroup.visible) {
      const dfDist = Math.hypot(p.x - (-19.5), p.z - 5.2);
      if (dfDist < 4.5) {
        nearbySpawnedDanfo = { dist: dfDist };
      }
    }

    // 🤝 20 Named Lagos Map NPCs proximity check
    let nearbyNamedNpc: { npc: NamedMapNpc; dist: number } | null = null;
    let bestNpcDist = 6.2;
    for (const entry of this.namedNpcEntries) {
      const nDist = Math.hypot(p.x - entry.npc.x, p.z - entry.npc.z);
      if (nDist < bestNpcDist) {
        bestNpcDist = nDist;
        nearbyNamedNpc = { npc: entry.npc, dist: nDist };
      }
    }

    // 🚘 Dealership Showrooms walk-in check
    let nearbyDealership: { id: string; name: string; dist: number } | null = null;
    for (const dz of this.dealershipShowroomZones) {
      const dDist = Math.hypot(p.x - dz.x, p.z - dz.z);
      if (dDist < 12.0 || dz.box.containsPoint(p)) {
        nearbyDealership = { id: dz.id, name: dz.name, dist: dDist };
        break;
      }
    }

    // ⚓ Apapa Wharf & Tin Can Customs Port check
    let nearbyApapaPort: { id: string; name: string; x: number; z: number; dist: number; insideDock: boolean } | null = null;
    if (this.apapaPortZone) {
      const portDist = Math.hypot(p.x - this.apapaPortZone.x, p.z - this.apapaPortZone.z);
      const insideDock = this.apapaPortZone.dockBox.containsPoint(p);
      if (portDist < 36 || insideDock) {
        nearbyApapaPort = {
          id: this.apapaPortZone.id,
          name: this.apapaPortZone.name,
          x: this.apapaPortZone.x,
          z: this.apapaPortZone.z,
          dist: portDist,
          insideDock,
        };
      }
    }

    // 🏨 Hotels & Short-Let check
    let nearbyHotel: { id: string; name: string; floors: number; hasRooftopPool: boolean; nightlyRateNaira: number; x: number; z: number; dist: number; insideLobby: boolean } | null = null;
    for (const hz of this.hotelZones) {
      const hDist = Math.hypot(p.x - hz.x, p.z - hz.z);
      const insideLobby = hz.lobbyBox.containsPoint(p);
      if (hDist < 18 || insideLobby) {
        nearbyHotel = {
          id: hz.hotel.id,
          name: hz.hotel.name,
          floors: hz.hotel.floors,
          hasRooftopPool: hz.hotel.hasRooftopPool,
          nightlyRateNaira: hz.hotel.nightlyRateNaira,
          x: hz.x,
          z: hz.z,
          dist: hDist,
          insideLobby,
        };
        break;
      }
    }

    return {
      nearbyGasAttendant: nearbyGas,
      nearbyFuelPump,
      nearbyBlackMarketFuel,
      nearbyVehicleFuelCap,
      nearbyMechanic: nearbyMech,
      nearbyBank: nearbyBank,
      nearbyPosLady: nearbyPos,
      nearbyCustomCarShop: nearbyCustom,
      nearbyMarketVendor: nearbyVendor,
      nearbyPoliceStation: nearbyPolice,
      nearbyBoutique,
      nearbyLounge,
      nearbyMobileToilet,
      nearbyHouse,
      nearbyHousingAgency,
      nearbyShop,
      nearbySpawnedDanfo,
      nearbyNamedNpc,
      nearbyDealership,
      nearbyApapaPort,
      nearbyHotel,
      busDistance: busDist,
    };
  }

  public getIntersectingHouseZone(): {
    tierIndex: number;
    houseId: string;
    name: string;
    locationName: string;
    z: number;
  } | null {
    if (!this.busRoot) return null;
    for (const hz of this.playerHouseZones) {
      if (hz.loc.tierIndex !== this.activeHomeTierIndex) continue;
      if (hz.apronBox.containsPoint(this.busRoot.position)) {
        return {
          tierIndex: hz.loc.tierIndex,
          houseId: hz.loc.houseId,
          name: hz.loc.name,
          locationName: hz.loc.locationName,
          z: hz.loc.z,
        };
      }
    }
    return null;
  }

  public getIntersectingHousingAgencyZone(): {
    id: string;
    name: string;
    locationName: string;
    z: number;
  } | null {
    if (!this.housingAgencyZone || !this.busRoot) return null;
    if (this.housingAgencyZone.box.containsPoint(this.busRoot.position)) {
      return {
        id: this.housingAgencyZone.id,
        name: this.housingAgencyZone.name,
        locationName: HOUSING_AGENCY_LOCATION.locationName,
        z: this.housingAgencyZone.agencyZ,
      };
    }
    return null;
  }

  public getIntersectingApapaPort(): { id: string; name: string } | null {
    if (!this.apapaPortZone || !this.busRoot) return null;
    if (this.apapaPortZone.apronBox.containsPoint(this.busRoot.position)) {
      return { id: this.apapaPortZone.id, name: this.apapaPortZone.name };
    }
    return null;
  }

  public getIntersectingHotelZone(): {
    id: string;
    name: string;
    floors: number;
    hasRooftopPool: boolean;
    nightlyRateNaira: number;
  } | null {
    if (!this.busRoot) return null;
    for (const hz of this.hotelZones) {
      if (hz.apronBox.containsPoint(this.busRoot.position)) {
        return {
          id: hz.hotel.id,
          name: hz.hotel.name,
          floors: hz.hotel.floors,
          hasRooftopPool: hz.hotel.hasRooftopPool,
          nightlyRateNaira: hz.hotel.nightlyRateNaira,
        };
      }
    }
    return null;
  }

  public getIntersectingBoutiqueZone(): { id: string; name: string } | null {
    if (!this.boutiqueZone || !this.busRoot) return null;
    if (this.boutiqueZone.box.containsPoint(this.busRoot.position)) {
      return { id: this.boutiqueZone.id, name: this.boutiqueZone.name };
    }
    return null;
  }

  public getIntersectingLoungeZone(): { id: string; name: string } | null {
    if (!this.loungeZone || !this.busRoot) return null;
    if (this.loungeZone.box.containsPoint(this.busRoot.position)) {
      return { id: this.loungeZone.id, name: this.loungeZone.name };
    }
    return null;
  }

  public getIntersectingMobileToiletZone(): { id: string; name: string; locationName: string; feeNaira: number } | null {
    if (!this.busRoot) return null;
    for (const wc of this.mobileToiletZones) {
      if (wc.box.containsPoint(this.busRoot.position)) {
        return { id: wc.id, name: wc.name, locationName: wc.locationName, feeNaira: wc.feeNaira };
      }
    }
    return null;
  }

  /**
   * 👕 Builds the Eko Drip 3D Walk-In Clothing Boutique at z = 360m (+X Left side).
   * Styled with rich hardwood plank floor, circular green-and-yellow emblem rug, sleek charcoal gallery walls,
   * glowing glass entrance & window alcoves, potted plants, stylist counter, mirror, and featured outfit mannequins.
   */
  private setupClothingBoutique() {
    const shopZ = BOUTIQUE_LOCATION_METERS;
    const shopX = 21.5;
    const group = new THREE.Group();
    group.position.set(shopX, 0, shopZ);

    const apronMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    const floorMat = new THREE.MeshStandardMaterial({
      map: createHardwoodFloorTexture(),
      roughness: 0.48,
      metalness: 0.06,
    });
    const rugMat = new THREE.MeshStandardMaterial({
      map: createBoutiqueRugTexture(),
      transparent: true,
      roughness: 0.82,
    });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.65 });
    const tealCounterMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.38, metalness: 0.1 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.35, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const potMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });

    // 1. Roadside Parking Apron (-7.8 to -5.0 local X => 13.7 to 16.5 world X)
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 40), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-6.6, 0.025, 0);
    group.add(apron);

    [-10, 0, 10].forEach((bz) => {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 0.18),
        new THREE.MeshBasicMaterial({ color: 0xc084fc })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(-6.2, 0.032, bz);
      group.add(stripe);
    });

    // Overhead Roadside Boutique Signboard facing Expressway
    const signTex = createBoutiqueSignTexture(
      'EKO DRIP 3D BOUTIQUE',
      'WALK IN • RED SUITS • AGBADA • STREETWEAR'
    );
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.85, 18),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.28 })
    );
    gantrySign.position.set(-5.6, 4.9, 0);
    group.add(gantrySign);

    // 2. Hardwood Boutique Hall Floor (12m wide x 26m deep)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 26), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0.8, 0.04, 0);
    group.add(floor);

    // 3. Signature Circular Green & Yellow Emblem Rug in Center
    const centerRug = new THREE.Mesh(new THREE.CircleGeometry(3.4, 36), rugMat);
    centerRug.rotation.x = -Math.PI / 2;
    centerRug.position.set(-0.2, 0.052, 0);
    group.add(centerRug);

    // 4. Charcoal Gallery Perimeter Walls + Illuminated Glass Alcoves + Open Portal
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 26), wallMat);
    backWall.position.set(6.8, 2.6, 0);
    group.add(backWall);

    [-13, 13].forEach((wz) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 5.2, 0.5), wallMat);
      sideWall.position.set(0.8, 2.6, wz);
      group.add(sideWall);
    });

    // Front Facade Wings leaving a wide 7m central walk-in glass portal (-3.5..3.5 local Z)
    [-8.2, 8.2].forEach((wz) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 9.6), wallMat);
      wing.position.set(-5.2, 2.6, wz);
      group.add(wing);

      const displayWindow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.3, 6.4), glassMat);
      displayWindow.position.set(-5.28, 2.2, wz);
      group.add(displayWindow);
    });

    // Roof + Warm Interior Showroom Lighting
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.3, 26.4), trimMat);
    roof.position.set(0.8, 5.25, 0);
    group.add(roof);

    // Threshold Zebra Welcome Strips & Interior Back Doorway Arch (matches IMG_7392_d22a862c.png)
    const archGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
    );
    archGlass.rotation.y = -Math.PI / 2;
    archGlass.position.set(6.48, 1.85, 0);
    group.add(archGlass);

    for (let s = -1.2; s <= 1.2; s += 0.48) {
      const zebra = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      zebra.rotation.x = -Math.PI / 2;
      zebra.position.set(-4.6, 0.052, s);
      group.add(zebra);
    }

    // 5. Full-Length Illuminated Fitting Mirror on South Wing
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 2.4), goldMat);
    mirrorFrame.position.set(6.45, 1.65, -7.2);
    const mirrorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.95),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.08 })
    );
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.position.set(6.35, 1.65, -7.2);
    group.add(mirrorFrame, mirrorGlass);

    // 6. Teal Checkout Counter & Stylish Boutique Host NPC
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 4.4), tealCounterMat);
    counter.position.set(4.1, 0.525, 5.8);
    group.add(counter);

    const stylist = buildStylizedHuman({
      outfit: PLAYER_OUTFITS.find((o) => o.id === 'midnight_exec') || PLAYER_OUTFITS[1],
      isWoman: true,
      hairStyle: 'LONG_SLEEK',
      lightweight: true,
    });
    stylist.position.set(5.2, 0.04, 5.8);
    stylist.rotation.y = -Math.PI / 2;
    group.add(stylist);

    // 7. Featured 3D Outfit Mannequins on Pedestals + Potted Plants + Stanchions
    const showcaseIds = ['crimson_tailored', 'eko_agbada', 'ankara_royale', 'emerald_track'];
    const pedestalCoords: Array<[number, number, number]> = [
      [2.8, -9.2, -Math.PI * 0.35],
      [4.5, -3.5, -Math.PI * 0.5],
      [4.5, 2.2, -Math.PI * 0.5],
      [2.4, 9.5, -Math.PI * 0.65],
    ];
    showcaseIds.forEach((oid, idx) => {
      const outfit = PLAYER_OUTFITS.find((o) => o.id === oid) || PLAYER_OUTFITS[idx % PLAYER_OUTFITS.length];
      const [mx, mz, rot] = pedestalCoords[idx];

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.22, 16), trimMat);
      plinth.position.set(mx, 0.15, mz);
      const plinthRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 24), tealCounterMat);
      plinthRing.rotation.x = -Math.PI / 2;
      plinthRing.position.set(mx, 0.265, mz);
      group.add(plinth, plinthRing);

      const mannequin = buildStylizedHuman({ outfit, lightweight: true });
      mannequin.position.set(mx, 0.26, mz);
      mannequin.rotation.y = rot;
      group.add(mannequin);
    });

    // Potted Tropical Plants + Sleek Stanchion Poles
    [
      [-2.8, -6.5],
      [-2.8, 6.5],
      [5.4, -10.5],
    ].forEach(([px, pz]) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 12), potMat);
      pot.position.set(px, 0.3, pz);
      const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), foliageMat);
      leaves.position.set(px, 0.92, pz);
      group.add(pot, leaves);
    });

    [
      [-1.8, -4.2],
      [-1.8, 4.2],
    ].forEach(([sx, sz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8), trimMat);
      post.position.set(sx, 0.82, sz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 12), trimMat);
      base.position.set(sx, 0.06, sz);
      group.add(post, base);
    });

    // 8. Mini-Map Layer-1 Purple Beacon
    const miniBeacon = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 24),
      new THREE.MeshBasicMaterial({ color: 0xc084fc })
    );
    miniBeacon.rotation.x = -Math.PI / 2;
    miniBeacon.position.set(0, 6.4, 0);
    miniBeacon.layers.set(1);
    group.add(miniBeacon);

    this.scene.add(group);

    this.boutiqueZone = {
      id: 'boutique-eko-drip',
      name: 'Eko Drip 3D Boutique',
      box: new THREE.Box3(
        new THREE.Vector3(13.2, -1.0, shopZ - 21),
        new THREE.Vector3(29.0, 6.5, shopZ + 21)
      ),
      interiorBox: new THREE.Box3(
        new THREE.Vector3(16.0, -1.0, shopZ - 13.5),
        new THREE.Vector3(28.8, 6.5, shopZ + 13.5)
      ),
      shopX,
      shopZ,
    };
  }

  /**
   * 🌴 Builds the 3D Eko Palm Wine & Chill Lounge at z = LOUNGE_LOCATION_METERS (435m, +X Left side).
   * Features an open wooden deck, bamboo/timber pergola canopy with festive string lights, wooden bar counter,
   * palm wine gourds/calabashes, chilled beer bottle crates, bartender & seated patrons, speaker stacks & parking apron.
   */
  private setupRoadsideLounge() {
    const loungeZ = LOUNGE_LOCATION_METERS;
    const loungeX = 21.8;
    const group = new THREE.Group();
    group.position.set(loungeX, 0, loungeZ);

    const apronMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    const deckMat = new THREE.MeshStandardMaterial({
      map: createHardwoodFloorTexture(),
      roughness: 0.58,
      metalness: 0.05,
    });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.82 });
    const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.68 });
    const canopyRoofMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88 });
    const stringBulbMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const greenBottleMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.14,
      metalness: 0.2,
    });
    const calabashMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
    const foamMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.45 });
    const plasticChairMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    const redPlasticMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const potMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });

    // 1. Pull-In Roadside Parking Apron
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 36), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-6.6, 0.025, 0);
    group.add(apron);

    [-8, 0, 8].forEach((bz) => {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 0.2),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(-6.2, 0.032, bz);
      group.add(stripe);
    });

    // Illuminated Overhead Gantry Signboard facing Expressway
    const signTex = createLoungeSignTexture(
      "OBA'S PALM WINE & BEER LOUNGE",
      'FRESH PALM WINE • ICE COLD BEER • PEPPER SOUP'
    );
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.85, 16.5),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.26, emissive: 0x3b1d04, emissiveIntensity: 0.35 })
    );
    gantrySign.position.set(-5.5, 4.75, 0);
    group.add(gantrySign);

    // 2. Raised Wooden Chill Deck (12m wide x 22m deep)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.08, 22), deckMat);
    deck.position.set(0.8, 0.02, 0);
    group.add(deck);

    // Low perimeter bamboo railings leaving wide 8m open entrance in center (-4..+4 Z)
    [-7.4, 7.4].forEach((rz) => {
      const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 7.2), bambooMat);
      frontRail.position.set(-4.8, 0.52, rz);
      group.add(frontRail);
    });

    // Timber Pergola Posts & Slatted Shade Canopy
    [-4.6, 0.8, 6.2].forEach((px) => {
      [-9.8, -3.5, 3.5, 9.8].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.3, 8), timberMat);
        post.position.set(px, 2.2, pz);
        group.add(post);
      });
    });

    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.18, 22.4), canopyRoofMat);
    mainRoof.position.set(0.8, 4.38, 0);
    group.add(mainRoof);

    // Warm draped string lights under pergola beams
    for (let lz = -9; lz <= 9; lz += 2.25) {
      [-3.8, 0.2, 4.2].forEach((lx) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), stringBulbMat);
        bulb.position.set(lx, 4.18, lz);
        group.add(bulb);
      });
    }

    // 3. L-Shaped Palm Wine & Beer Bar Counter + Bartender NPC + Gourds & Crates
    const barCounter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 7.6), warmWoodMat);
    barCounter.position.set(4.1, 0.62, -2.2);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 7.8), bambooMat);
    barTop.position.set(4.1, 1.22, -2.2);
    group.add(barCounter, barTop);

    // Illuminated Cooler / Fridge behind bar
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.2, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.25, emissive: 0x064e3b, emissiveIntensity: 0.45 })
    );
    fridge.position.set(6.0, 1.15, -4.4);
    const fridgeGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.75),
      new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
    );
    fridgeGlass.rotation.y = -Math.PI / 2;
    fridgeGlass.position.set(5.51, 1.2, -4.4);
    group.add(fridge, fridgeGlass);

    // Palm Wine Calabashes & Frothing Gourds on Bar Top
    [-4.6, -3.5, -2.4].forEach((gz) => {
      const gourd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), calabashMat);
      gourd.scale.set(1, 0.78, 1);
      gourd.position.set(4.0, 1.38, gz);
      const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), foamMat);
      foam.position.set(4.0, 1.54, gz);
      group.add(gourd, foam);
    });

    // Green & Amber Beer Bottles lined up on Bar
    [-0.9, -0.5, -0.1, 0.3, 0.7].forEach((bz) => {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.26, 8), greenBottleMat);
      bottle.position.set(3.95, 1.39, bz);
      group.add(bottle);
    });

    // Friendly Bartender behind counter
    const bartender = buildStylizedHuman({
      topColor: 0xf59e0b,
      accentColor: 0x09090b,
      pantsColor: 0x1c1917,
      hairStyle: 'SHORT_FADE',
      isWoman: false,
      lightweight: true,
    });
    bartender.position.set(5.2, 0.06, -2.0);
    bartender.rotation.y = -Math.PI / 2;
    group.add(bartender);

    // Afrobeat Speaker Stacks in corner
    [4.4, 7.2].forEach((sz) => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.9), new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 }));
      cab.position.set(5.6, 1.0, sz);
      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      woofer.rotation.z = Math.PI / 2;
      woofer.position.set(5.12, 1.25, sz);
      group.add(cab, woofer);
    });

    // 4. Lounge Tables, Chairs, Drinks & Patrons hanging out
    const tableSpots: Array<[number, number, boolean]> = [
      [-0.6, -5.8, true],
      [-0.6, 0.8, false],
      [-0.6, 6.6, true],
      [2.2, 4.8, false],
    ];
    tableSpots.forEach(([tx, tz, withPatron], idx) => {
      const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 14), warmWoodMat);
      tblTop.position.set(tx, 0.78, tz);
      const tblPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.74, 8), timberMat);
      tblPost.position.set(tx, 0.4, tz);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8), stringBulbMat);
      lantern.position.set(tx, 0.88, tz);
      const tableBeer = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 8), greenBottleMat);
      tableBeer.position.set(tx + 0.22, 0.92, tz + 0.15);
      group.add(tblTop, tblPost, lantern, tableBeer);

      // Chairs around table
      [-0.95, 0.95].forEach((cz, cIdx) => {
        const cMat = (idx + cIdx) % 2 === 0 ? plasticChairMat : redPlasticMat;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), cMat);
        seat.position.set(tx, 0.46, tz + cz);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.07), cMat);
        back.position.set(tx, 0.72, tz + cz + (cz > 0 ? 0.2 : -0.2));
        group.add(seat, back);
      });

      if (withPatron) {
        const patron = buildStylizedHuman({
          topColor: idx === 0 ? 0x3b82f6 : 0xec4899,
          accentColor: 0xfacc15,
          pantsColor: 0x0f172a,
          hairStyle: idx === 2 ? 'GELE' : 'CAP',
          isWoman: idx === 2,
          seated: true,
          scale: 0.88,
          lightweight: true,
        });
        patron.position.set(tx, 0.24, tz - 0.95);
        group.add(patron);
      }
    });

    // Potted Entrance Palms flanking Walk-In Gate
    [-4.8, 4.8].forEach((pz) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.56, 12), potMat);
      pot.position.set(-4.6, 0.34, pz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), leafMat);
      crown.position.set(-4.6, 1.35, pz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.75, 8), timberMat);
      trunk.position.set(-4.6, 0.85, pz);
      group.add(pot, trunk, crown);
    });

    // Layer-1 Minimap Beacon
    const miniBeacon = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 22),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    miniBeacon.rotation.x = -Math.PI / 2;
    miniBeacon.position.set(0, 6.4, 0);
    miniBeacon.layers.set(1);
    group.add(miniBeacon);

    this.scene.add(group);

    this.loungeZone = {
      id: 'lounge-oba-palmwine',
      name: "Oba's Palm Wine & Chill Lounge",
      box: new THREE.Box3(
        new THREE.Vector3(13.0, -1.0, loungeZ - 20),
        new THREE.Vector3(29.0, 6.5, loungeZ + 20)
      ),
      interiorBox: new THREE.Box3(
        new THREE.Vector3(15.6, -1.0, loungeZ - 12.5),
        new THREE.Vector3(28.8, 6.5, loungeZ + 12.5)
      ),
      loungeX,
      loungeZ,
    };
  }

  /**
   * 🚽 Builds Roadside Mobile Toilet Stations along the Lagos corridor for on-the-go bladder relief.
   */
  private setupRoadsideMobileToilets() {
    this.mobileToiletZones = [];
    const wcSignTex = createMobileToiletSignTexture();

    const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const cabinBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.34,
      metalness: 0.12,
    });
    const whiteRoofMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const yellowTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 });
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    MOBILE_TOILET_SPOTS.forEach((wc) => {
      const facingSign = wc.side === 'RIGHT' ? 1 : -1;
      const g = new THREE.Group();
      g.position.set(wc.x, 0, wc.distanceMarkerMeters);
      g.rotation.y = facingSign > 0 ? Math.PI / 2 : -Math.PI / 2;

      // Curbside Concrete Base Pad & Caution Stripes
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 4.6), padMat);
      pad.position.set(0, 0.04, 0.2);
      g.add(pad);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 4.4), yellowTrimMat);
      stripe.position.set(0, 0.045, 2.35);
      g.add(stripe);

      // Molded Blue HDPE Portable Toilet Cabin (Main Shell)
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.24, 1.38), cabinBlueMat);
      cabin.position.set(0, 1.20, 0);
      g.add(cabin);

      // Translucent White Sloped Roof + PVC Vent Pipe
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 1.48), whiteRoofMat);
      roof.position.set(0, 2.38, 0);
      const ventPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.55, 8), whiteRoofMat);
      ventPipe.position.set(-0.42, 2.66, -0.42);
      g.add(roof, ventPipe);

      // Lockable Door Facing Roadside (+Z local) with Chrome Handle & Indicator Plate
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.94, 0.06), cabinBlueMat);
      door.position.set(0, 1.10, 0.70);
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.02, 0.03), darkTrimMat);
      doorFrame.position.set(0, 1.10, 0.685);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), chromeMat);
      handle.position.set(0.32, 1.08, 0.75);
      const vacPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      vacPlate.position.set(0, 1.56, 0.745);
      g.add(doorFrame, door, handle, vacPlate);

      // Bright Overhead "WC • MOBILE TOILET" Signboard + Porch Bulb
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.65, 0.12),
        new THREE.MeshStandardMaterial({ map: wcSignTex, roughness: 0.28, emissive: 0x075985, emissiveIntensity: 0.35 })
      );
      signBoard.position.set(0, 2.86, 0.1);
      const signPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), darkTrimMat);
      signPostL.position.set(-0.68, 2.55, 0.1);
      const signPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), darkTrimMat);
      signPostR.position.set(0.68, 2.55, 0.1);
      const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      porchBulb.position.set(0, 2.25, 0.80);
      g.add(signBoard, signPostL, signPostR, porchBulb);

      // Hand-Wash Water Drum & Sink Stand right beside cabin
      const waterDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.82, 12), drumMat);
      waterDrum.position.set(-1.12, 0.49, 0.1);
      const sinkBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.16, 10), whiteRoofMat);
      sinkBasin.position.set(-1.12, 0.96, 0.1);
      const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), chromeMat);
      tap.position.set(-1.12, 1.08, 0.0);
      g.add(waterDrum, sinkBasin, tap);

      // Layer-1 Minimap Cyan Marker
      const miniDot = new THREE.Mesh(new THREE.CircleGeometry(2.6, 12), beaconMat);
      miniDot.rotation.x = -Math.PI / 2;
      miniDot.position.set(0, 5.8, 0);
      miniDot.layers.set(1);
      g.add(miniDot);

      this.scene.add(g);

      this.mobileToiletZones.push({
        id: wc.id,
        name: wc.name,
        locationName: wc.locationName,
        feeNaira: wc.feeNaira,
        x: wc.x,
        z: wc.distanceMarkerMeters,
        box: new THREE.Box3(
          new THREE.Vector3(wc.x - 4.5, -1.0, wc.distanceMarkerMeters - 9.0),
          new THREE.Vector3(wc.x + 5.5, 5.0, wc.distanceMarkerMeters + 9.0)
        ),
      });
    });
  }

  /**
   * 🏠 Persistent 3D Lagos Player Houses across Mushin (380m), Gbagada (1345m),
   * Surulere (2360m), and Lekki Phase 1 (3680m). Always present in the 3D world so
   * players can pull over, walk through their open gate onto the porch, and step inside.
   */
  private setupPlayerHouses() {
    this.playerHouseZones = [];

    const yardConcreteMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85 });
    const porchMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.78 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.72 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.12,
      metalness: 0.25,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.22,
    });
    const warmLightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const welcomePadMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.78,
    });
    const markerMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const beaconLayerMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    PLAYER_HOUSE_LOCATIONS.forEach((loc) => {
      const group = new THREE.Group();
      const isRight = loc.side === 'RIGHT';
      const roadFaceSign = isRight ? 1 : -1; // +1 faces +X (toward highway); -1 faces -X (toward highway)
      group.position.set(loc.houseCenterX, 0, loc.z);

      // 1. Roadside Pull-up Driveway Apron beside expressway
      const apronLocalX = loc.apronX - loc.houseCenterX;
      const apron = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 22), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(apronLocalX, 0.025, 0);
      group.add(apron);

      const stripeMat = new THREE.MeshBasicMaterial({ color: loc.accentColor });
      [-6.5, 0, 6.5].forEach((sz) => {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.22), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(apronLocalX, 0.032, sz);
        group.add(stripe);
      });

      // 2. Concrete Compound Courtyard Slab (top Y = 0.08 matching getWalkSurfaceHeightAt)
      const yardMinX = isRight ? -29.8 - loc.houseCenterX : 15.6 - loc.houseCenterX;
      const yardMaxX = isRight ? -15.6 - loc.houseCenterX : 30.8 - loc.houseCenterX;
      const yardW = yardMaxX - yardMinX;
      const yardMidX = (yardMinX + yardMaxX) * 0.5;
      const yardFloor = new THREE.Mesh(new THREE.BoxGeometry(yardW, 0.08, 21), yardConcreteMat);
      yardFloor.position.set(yardMidX, 0.04, 0);
      group.add(yardFloor);

      // Front Perimeter Fence Wings leaving wide 7m open gate centered at z = 0
      const gateFenceX = yardMidX + roadFaceSign * (yardW * 0.5 - 0.28);
      [-7.25, 7.25].forEach((fz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.9, 6.5), fenceMat);
        wing.position.set(gateFenceX, 1.03, fz);
        group.add(wing);
      });
      // Open Gate Pillars
      [-3.9, 3.9].forEach((pz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.35, 0.55), fenceMat);
        pillar.position.set(gateFenceX, 1.24, pz);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.16, 0.68),
          new THREE.MeshStandardMaterial({ color: loc.accentColor, roughness: 0.45 })
        );
        cap.position.set(gateFenceX, 2.48, pz);
        group.add(pillar, cap);
      });
      // Side & Rear Compound Walls
      [-10.35, 10.35].forEach((wz) => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(yardW, 2.1, 0.32), fenceMat);
        sideWall.position.set(yardMidX, 1.12, wz);
        group.add(sideWall);
      });
      const rearWallX = yardMidX - roadFaceSign * (yardW * 0.5 - 0.18);
      const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.1, 21), fenceMat);
      rearWall.position.set(rearWallX, 1.12, 0);
      group.add(rearWall);

      // 3. Raised Front Veranda / Porch Slab (top Y = 0.16 matching getWalkSurfaceHeightAt)
      const doorLocalX = loc.doorX - loc.houseCenterX;
      const porchSlab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 12.4), porchMat);
      porchSlab.position.set(doorLocalX, 0.08, 0);
      group.add(porchSlab);

      // 4. House Architecture (Distinct by Upgrade Tier 0..3)
      const coreLocalX = isRight ? -1.2 : 1.2;
      const facadeX = coreLocalX + roadFaceSign * 3.42;
      const wallMat = new THREE.MeshStandardMaterial({ color: loc.wallColor, roughness: 0.78 });
      const roofMat = new THREE.MeshStandardMaterial({ color: loc.roofColor, roughness: 0.68, metalness: 0.25 });
      const trimMat = new THREE.MeshStandardMaterial({ color: loc.accentColor, roughness: 0.5 });

      if (loc.tierIndex <= 1) {
        // Starter Bungalow (Mushin) or Self-Contain Room & Parlour (Surulere)
        const hHeight = loc.tierIndex === 0 ? 3.5 : 3.9;
        const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, hHeight, 10.8), wallMat);
        body.position.set(coreLocalX, 0.08 + hHeight * 0.5, 0);
        group.add(body);

        // Pitched Corrugated Roof + Veranda Overhang
        const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.0, 4), roofMat);
        roof.position.set(coreLocalX, 0.08 + hHeight + 0.95, 0);
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        const awning = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 11.4), roofMat);
        awning.position.set(facadeX + roadFaceSign * 1.0, 2.95, 0);
        awning.rotation.z = -roadFaceSign * 0.14;
        group.add(awning);

        [-4.8, -1.6, 1.6, 4.8].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.85, 8), trimMat);
          post.position.set(facadeX + roadFaceSign * 1.85, 1.5, pz);
          group.add(post);
        });

        // Tier 1 Surulere "I-Better-Pass-My-Neighbor" Standby Generator Set
        if (loc.tierIndex === 1) {
          const genBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.1), trimMat);
          genBase.position.set(facadeX + roadFaceSign * 0.9, 0.53, -7.2);
          const genFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.95, 1.18), darkMetalMat);
          genFrame.position.set(facadeX + roadFaceSign * 0.9, 0.53, -7.2);
          genFrame.scale.set(0.9, 0.5, 0.9);
          group.add(genBase, genFrame);
        }
      } else if (loc.tierIndex === 2) {
        // Tier 2: Gbagada Modern 2-Storey 3-Bedroom Flat with Balcony & Solar Inverter Panels
        const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 6.6, 11.0), wallMat);
        body.position.set(coreLocalX, 3.38, 0);
        const bellyBand = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.28, 11.2), trimMat);
        bellyBand.position.set(coreLocalX, 3.45, 0);
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 8.2), porchMat);
        balcony.position.set(facadeX + roadFaceSign * 0.85, 3.55, 0);
        const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 8.2), darkMetalMat);
        balconyRail.position.set(facadeX + roadFaceSign * 1.7, 4.1, 0);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(7.3, 1.8, 4), roofMat);
        roof.position.set(coreLocalX, 7.5, 0);
        roof.rotation.y = Math.PI / 4;
        const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.18, metalness: 0.7 });
        const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 4.2), solarMat);
        solarPanel.position.set(coreLocalX + roadFaceSign * 1.4, 7.15, 0);
        solarPanel.rotation.z = -roadFaceSign * 0.28;
        group.add(body, bellyBand, balcony, balconyRail, roof, solarPanel);
      } else {
        // Tier 3: Lekki Waterfront Luxury Duplex + Glass Facade + Plunge Pool & Palm Trees
        const body = new THREE.Mesh(new THREE.BoxGeometry(7.0, 7.2, 11.4), wallMat);
        body.position.set(coreLocalX, 3.68, 0);
        const flatRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.42, 12.6), roofMat);
        flatRoof.position.set(coreLocalX + roadFaceSign * 0.35, 7.45, 0);
        const midTerrace = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 10.6), trimMat);
        midTerrace.position.set(facadeX + roadFaceSign * 1.0, 3.7, 0);
        const glassCurtain = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 5.4), glassMat);
        glassCurtain.position.set(facadeX + 0.05 * roadFaceSign, 4.2, -1.8);
        // Side Plunge Pool Deck
        const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 4.8), porchMat);
        poolBorder.position.set(facadeX + roadFaceSign * 2.2, 0.15, -7.2);
        const poolWater = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 4.0),
          new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.12, metalness: 0.3, emissive: 0x0891b2, emissiveIntensity: 0.3 })
        );
        poolWater.rotation.x = -Math.PI / 2;
        poolWater.position.set(facadeX + roadFaceSign * 2.2, 0.27, -7.2);
        group.add(body, flatRoof, midTerrace, glassCurtain, poolBorder, poolWater);

        // Two Compound Palm Trees
        [-7.5, 7.5].forEach((tz) => {
          const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.24, 4.6, 8),
            new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
          );
          trunk.position.set(gateFenceX - roadFaceSign * 1.2, 2.38, tz);
          const crown = new THREE.Mesh(
            new THREE.SphereGeometry(1.35, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 })
          );
          crown.scale.set(1.3, 0.55, 1.3);
          crown.position.set(gateFenceX - roadFaceSign * 1.2, 4.85, tz);
          group.add(trunk, crown);
        });
      }

      // 5. Front Entrance Door, Windows, Warm Porch Bulb & Glowing Welcome Doormat
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 1.48), darkMetalMat);
      doorFrame.position.set(facadeX, 1.38, 0);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.28, 1.24), doorWoodMat);
      doorLeaf.position.set(facadeX + roadFaceSign * 0.04, 1.32, 0);
      const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), warmLightMat);
      porchBulb.position.set(facadeX + roadFaceSign * 0.28, 2.75, 0);
      group.add(doorFrame, doorLeaf, porchBulb);

      [-3.1, 3.1].forEach((wz) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 1.55), glassMat);
        win.position.set(facadeX + roadFaceSign * 0.02, 1.75, wz);
        group.add(win);
      });

      const welcomePad = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), welcomePadMat);
      welcomePad.rotation.x = -Math.PI / 2;
      welcomePad.position.set(doorLocalX + roadFaceSign * 0.15, 0.168, 0);
      group.add(welcomePad);

      // 6. House Compound Signboard above Gate Facing Highway
      const signTex = createSignboardTexture(
        `🏠 ${loc.name.toUpperCase()}`,
        `${loc.locationName.toUpperCase()} · WALK IN`,
        loc.tierIndex === 0 ? '#15803d' : loc.tierIndex === 1 ? '#0f766e' : loc.tierIndex === 2 ? '#b45309' : '#0369a1'
      );
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.15, 5.4),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: 0xffffff,
          emissiveMap: signTex,
          emissiveIntensity: 0.28,
          roughness: 0.35,
        })
      );
      signMesh.position.set(gateFenceX, 3.35, 0);
      group.add(signMesh);

      // 7. Floating Active Home Beacon (Animated in update() when tierIndex === activeHomeTierIndex)
      const activeMarker = new THREE.Group();
      activeMarker.position.set(coreLocalX, 7.4, 0);
      const markerDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), markerMat);
      const markerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 18),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
      );
      markerRing.rotation.x = -Math.PI / 2;
      activeMarker.add(markerDiamond, markerRing);
      activeMarker.visible = loc.tierIndex === 0;
      group.add(activeMarker);

      // Layer-1 Mini-Map House Footprint
      const miniPad = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 11.2), beaconLayerMat);
      miniPad.rotation.x = -Math.PI / 2;
      miniPad.position.set(coreLocalX, 0.4, 0);
      miniPad.layers.set(1);
      group.add(miniPad);

      this.scene.add(group);

      const minApronX = Math.min(loc.apronX - 2.6, loc.doorX - 1.5);
      const maxApronX = Math.max(loc.apronX + 2.6, loc.doorX + 1.5);
      group.visible = loc.tierIndex === this.activeHomeTierIndex;
      this.playerHouseZones.push({
        loc,
        group,
        activeMarker,
        doorTriggerX: loc.doorX,
        doorTriggerZ: loc.z,
        apronBox: new THREE.Box3(
          new THREE.Vector3(minApronX, -1.0, loc.z - 11.5),
          new THREE.Vector3(maxApronX, 5.0, loc.z + 11.5)
        ),
      });
    });
  }

  /**
   * 🏢 Builds the 3D Eko Homes & Tenancy Agency office at z = HOUSING_AGENCY_LOCATION.z (855m, Right -X side).
   * Players drive up, step out, walk inside the glass reception, and pay ₦10,000 agency fee to rent another house.
   */
  private setupHousingAgency() {
    const az = HOUSING_AGENCY_LOCATION.z;
    const ax = HOUSING_AGENCY_LOCATION.centerX;
    const group = new THREE.Group();
    group.position.set(ax, 0, az);

    const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45, metalness: 0.35 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.65,
    });

    // Roadside Pull-Up Parking Apron facing +X expressway (localX = +6.7 -> worldX = -15.5)
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 34), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(6.7, 0.025, 0);
    group.add(apron);

    // Interior Polished Tile Floor (worldX = -27.2 .. -16.8)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.08, 24), floorMat);
    floor.position.set(0.2, 0.0, 0);
    group.add(floor);

    // Back wall (-X local = -4.9) & Side walls (-12, +12 localZ)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 24), wallMat);
    backWall.position.set(-4.9, 2.4, 0);
    group.add(backWall);

    [-12, 12].forEach((wz) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(10.2, 4.8, 0.45), wallMat);
      sideWall.position.set(0.2, 2.4, wz);
      group.add(sideWall);
    });

    // Front Facade Wings leaving 7m central walk-in portal (-3.5..3.5 localZ) at localX = +5.1 (worldX = -17.1)
    [-7.8, 7.8].forEach((wz) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, 8.4), wallMat);
      wing.position.set(5.1, 2.4, wz);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 5.6), glassMat);
      win.position.set(5.2, 2.1, wz);
      group.add(wing, win);
    });

    // Flat Architectural Canopy Roof & Fascia
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.35, 24.8), trimMat);
    roof.position.set(0.4, 4.9, 0);
    group.add(roof);

    // Exterior & Interior Overhead Signboard ("EKO HOUSING AGENCY · ₦10K FEE")
    const signTex = createSignboardTexture(
      '🏢 EKO HOUSING AGENCY',
      'RENT / MOVE HOUSE · ₦10,000 FEE',
      '#312e81'
    );
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 1.35, 11.5),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: 0xffffff,
        emissiveMap: signTex,
        emissiveIntensity: 0.32,
        roughness: 0.32,
      })
    );
    signMesh.position.set(5.4, 4.35, 0);
    group.add(signMesh);

    // Reception Desk & Agent NPC inside Lobby
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 4.4), deskMat);
    desk.position.set(-1.6, 0.54, 0);
    group.add(desk);

    const agentNpc = buildStylizedHuman({
      topColor: 0x312e81,
      accentColor: 0xfacc15,
      pantsColor: 0x0f172a,
      hairStyle: 'SHORT_FADE',
      isWoman: false,
      waving: true,
      lightweight: true,
    });
    agentNpc.position.set(-2.6, 0.04, 0);
    agentNpc.rotation.y = Math.PI / 2;
    group.add(agentNpc);

    // Glowing Door Threshold Pad
    const doorPad = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 3.4),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.65 })
    );
    doorPad.rotation.x = -Math.PI / 2;
    doorPad.position.set(4.5, 0.048, 0);
    group.add(doorPad);

    // Layer-1 Mini-Map Beacon
    const miniPad = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 22),
      new THREE.MeshBasicMaterial({ color: 0x6366f1 })
    );
    miniPad.rotation.x = -Math.PI / 2;
    miniPad.position.set(0, 6.2, 0);
    miniPad.layers.set(1);
    group.add(miniPad);

    this.scene.add(group);

    this.housingAgencyZone = {
      id: HOUSING_AGENCY_LOCATION.id,
      name: HOUSING_AGENCY_LOCATION.name,
      box: new THREE.Box3(
        new THREE.Vector3(-17.4, -1.0, az - 20),
        new THREE.Vector3(-13.0, 5.5, az + 20)
      ),
      interiorBox: new THREE.Box3(
        new THREE.Vector3(-27.4, -1.0, az - 12.5),
        new THREE.Vector3(-16.8, 5.5, az + 12.5)
      ),
      agencyX: ax,
      agencyZ: az,
    };
  }

  /**
   * ⚓ Builds the 3D Apapa Wharf & Tin Can Customs Port Western Spur at z = 4850m (-X side).
   * Features customs archway gantry, concrete quay pad, stacked shipping containers, blue gantry cranes,
   * moored cargo ship, customs clearing kiosk & officer NPC.
   */
  private setupApapaPortTerminal() {
    const portZ = APAPA_PORT_TERMINAL.z;
    const portX = APAPA_PORT_TERMINAL.x;
    const group = new THREE.Group();
    group.position.set(0, 0, portZ);

    const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
    const seaMat = new THREE.MeshStandardMaterial({ color: 0x0b3b60, roughness: 0.25, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
    const craneBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.4 });
    const craneYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const containerColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xd97706, 0x475569];

    // Asphalt Quay Pad connecting expressway (-13.5m) all the way west (-122m)
    const quayPad = new THREE.Mesh(new THREE.BoxGeometry(110, 0.06, 84), tarmacMat);
    quayPad.position.set(-68, 0.0, 0);
    group.add(quayPad);

    // Apapa Harbour Channel Water West of Quay Wall
    const harborWater = new THREE.Mesh(new THREE.PlaneGeometry(75, 130), seaMat);
    harborWater.rotation.x = -Math.PI / 2;
    harborWater.position.set(-160, -0.35, 0);
    group.add(harborWater);

    // Customs Gatehouse Archway & Illuminated Overhead Signboard at x = -19
    [-10, 10].forEach((gz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.9), craneYellowMat);
      post.position.set(-19, 3.1, gz);
      group.add(post);
    });
    const signTex = createSignboardTexture('APAPA WHARF & CUSTOMS PORT', 'CLEAR IMPORTED CARS, PARTS & CARGO', '#083344');
    const gantrySign = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 2.2, 21.5),
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    gantrySign.position.set(-19, 5.4, 0);
    group.add(gantrySign);

    // Customs Clearing Booth & Officer at (portX, 0, 14)
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.4, 7.0), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    kiosk.position.set(portX, 1.7, 18);
    const kioskRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 7.8), craneBlueMat);
    kioskRoof.position.set(portX, 3.55, 18);
    group.add(kiosk, kioskRoof);

    const customsOfficer = buildStylizedHuman({
      topColor: 0x0891b2,
      accentColor: 0xfacc15,
      pantsColor: 0x0f172a,
      hairStyle: 'CAP',
      waving: true,
      lightweight: true,
    });
    customsOfficer.position.set(portX + 3.2, 0.04, 15.5);
    customsOfficer.rotation.y = Math.PI / 2;
    group.add(customsOfficer);

    // Stacked 40ft Shipping Containers along North & South Yard Edges
    [-31, -25, 29, 35].forEach((cz, rowIdx) => {
      [-48, -68, -88].forEach((cx, colIdx) => {
        const cMat = new THREE.MeshStandardMaterial({
          color: containerColors[(rowIdx + colIdx) % containerColors.length],
          roughness: 0.55,
        });
        const box = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.8, 2.6), cMat);
        box.position.set(cx, 1.43, cz);
        group.add(box);
        if ((rowIdx + colIdx) % 2 === 0) {
          const topBox = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.8, 2.6), new THREE.MeshStandardMaterial({
            color: containerColors[(rowIdx + colIdx + 2) % containerColors.length],
            roughness: 0.55,
          }));
          topBox.position.set(cx, 4.23, cz);
          group.add(topBox);
        }
      });
    });

    // 2 Towering Blue Wharf Gantry Cranes on Western Quay Edge (x = -114)
    [-22, 22].forEach((kz) => {
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 16, 0.9), craneBlueMat);
      leg1.position.set(-114, 8, kz - 4);
      const leg2 = leg1.clone();
      leg2.position.set(-114, 8, kz + 4);
      const boom = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 1.6), craneYellowMat);
      boom.position.set(-118, 15.5, kz);
      group.add(leg1, leg2, boom);
    });

    // Moored Container Freighter Ship in Harbour (x = -138)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(18, 6.5, 68), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 }));
    hull.position.set(-138, 2.4, 0);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 11), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    bridge.position.set(-138, 8.2, -22);
    group.add(hull, bridge);

    // Glowing Clear-Goods Pad on Apron (portX, 0, 0)
    const clearPad = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.2, 24),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    clearPad.rotation.x = -Math.PI / 2;
    clearPad.position.set(portX, 0.05, 0);
    group.add(clearPad);

    // Layer-1 Minimap Beacon
    const miniPad = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
    miniPad.rotation.x = -Math.PI / 2;
    miniPad.position.set(portX, 6.2, 0);
    miniPad.layers.set(1);
    group.add(miniPad);

    this.scene.add(group);
    this.apapaPortZone = {
      id: APAPA_PORT_TERMINAL.id,
      name: APAPA_PORT_TERMINAL.name,
      x: portX,
      z: portZ,
      apronBox: new THREE.Box3(
        new THREE.Vector3(-96, -1.0, portZ - 26),
        new THREE.Vector3(-22, 6.0, portZ + 26)
      ),
      dockBox: new THREE.Box3(
        new THREE.Vector3(-114, -1.0, portZ - 38),
        new THREE.Vector3(-16, 6.0, portZ + 38)
      ),
    };
  }

  /**
   * 🏨 Builds 5 3D Multi-Story Lagos Hotels & Short-Let Resorts across Mainland & Island.
   * Tall luxury hotels feature glowing lit windows, multi-floor setbacks, and blue rooftop swimming pools!
   */
  private setupHotelsAcrossLagos() {
    this.hotelZones = [];
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.72 });
    const poolWaterMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.08 });
    const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });

    LAGOS_HOTELS.forEach((hotel) => {
      const isIsland = hotel.corridor === 'ISLAND';
      const roadFaceSign = isIsland ? -1 : 1;
      const group = new THREE.Group();
      group.position.set(hotel.x, 0, hotel.z);

      const accentHex = this.parseCatalogHex(hotel.accentHex, 0xec4899);
      const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.3 });

      // Pull-up Drive-In Hotel Forecourt Apron facing road
      const apronOffsetLocalX = isIsland ? -7.2 : 10.2;
      const apron = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 32), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(apronOffsetLocalX, 0.028, 0);
      group.add(apron);

      // Multi-Floor Tower Shell (each floor = 3.2m tall)
      const floorH = 3.2;
      const totalH = hotel.floors * floorH;
      const bldgW = 14.0;
      const bldgL = 22.0;
      const body = new THREE.Mesh(new THREE.BoxGeometry(bldgW, totalH, bldgL), concreteMat);
      body.position.set(roadFaceSign * -2.2, totalH / 2 + 0.04, 0);
      group.add(body);

      // Floor Horizontal Banding & Illuminated Hotel Window Rows
      for (let f = 0; f < hotel.floors; f++) {
        const fy = 0.04 + f * floorH + floorH * 0.55;
        const winBand = new THREE.Mesh(new THREE.BoxGeometry(bldgW + 0.14, 1.45, bldgL * 0.84), glassMat);
        winBand.position.set(roadFaceSign * -2.2, fy, 0);
        const slabBand = new THREE.Mesh(new THREE.BoxGeometry(bldgW + 0.25, 0.24, bldgL + 0.2), accentMat);
        slabBand.position.set(roadFaceSign * -2.2, 0.04 + (f + 1) * floorH, 0);
        group.add(winBand, slabBand);
      }

      // Grand Entrance Porte-Cochere Canopy & Roadside Hotel Signboard
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.35, 8.5), accentMat);
      canopy.position.set(roadFaceSign * 5.8, 3.3, 0);
      group.add(canopy);

      const signTex = createSignboardTexture(
        hotel.name.toUpperCase(),
        `${hotel.floors} FLOORS${hotel.hasRooftopPool ? ' • ROOFTOP POOL' : ''} • ₦${hotel.nightlyRateNaira.toLocaleString()}/NT`,
        hotel.accentHex
      );
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.4, 11.5),
        new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35, roughness: 0.3 })
      );
      signMesh.position.set(roadFaceSign * 5.9, 4.4, 0);
      group.add(signMesh);

      // Rooftop Swimming Pool & Sun Deck for luxury hotels!
      if (hotel.hasRooftopPool) {
        const roofY = totalH + 0.16;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(bldgW * 0.88, 0.18, bldgL * 0.86), deckWoodMat);
        deck.position.set(roadFaceSign * -2.2, roofY, 0);
        const poolRim = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 13.5), concreteMat);
        poolRim.position.set(roadFaceSign * -2.2, roofY + 0.16, 0);
        const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 12.2), poolWaterMat);
        poolWater.rotation.x = -Math.PI / 2;
        poolWater.position.set(roadFaceSign * -2.2, roofY + 0.36, 0);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(bldgW + 0.1, 0.9, bldgL + 0.1), glassMat);
        rail.position.set(roadFaceSign * -2.2, roofY + 0.45, 0);
        group.add(deck, poolRim, poolWater, rail);
      }

      // Layer-1 Minimap Beacon
      const miniPad = new THREE.Mesh(new THREE.PlaneGeometry(14, 22), new THREE.MeshBasicMaterial({ color: accentHex }));
      miniPad.rotation.x = -Math.PI / 2;
      miniPad.position.set(0, 6.2, 0);
      miniPad.layers.set(1);
      group.add(miniPad);

      this.scene.add(group);

      const apronCenterX = isIsland ? 104.2 : -16.8;
      this.hotelZones.push({
        hotel,
        x: hotel.x,
        z: hotel.z,
        apronBox: new THREE.Box3(
          new THREE.Vector3(apronCenterX - 4.2, -1.0, hotel.z - 20),
          new THREE.Vector3(apronCenterX + 4.2, 6.0, hotel.z + 20)
        ),
        lobbyBox: new THREE.Box3(
          new THREE.Vector3(hotel.x - 10, -1.0, hotel.z - 14),
          new THREE.Vector3(hotel.x + 10, 6.0, hotel.z + 14)
        ),
      });
    });
  }

  /**
   * 🛒 Builds all 8 Yellow & Blue "Bokuaa" Supermarkets + 5 1-2 Story "Yokoya" Bukka Canteens + Roadside Shops
   * with authentic colors, walk-in swallow dining interiors, bread/food displays, pull-up aprons & minimap beacons.
   */
  private setupBokuaaAndRoadsideShops() {
    this.roadsideShopZones = [];
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const bokuaaYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
    const bokuaaBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 });
    const yokoyaCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.52 });
    const yokoyaOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.38 });
    const yokoyaGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
    const yokoyaYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const diningTileMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    const woodTableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
    const potDarkMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.5, metalness: 0.5 });
    const stewOrangeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.55,
    });
    const crateWoodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
    const breadMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });

    DEFAULT_ROADSIDE_SHOPS.forEach((shop) => {
      const isBokuaa = shop.brand === 'BOKUAA';
      const isYokoya = shop.brand === 'YOKOYA' || shop.category === 'BUKKA';
      const isTwoStory = isYokoya && shop.stories === 2;
      const isIsland = shop.distanceMarkerMeters > 5400;
      const isLeft = (shop.side ?? 'RIGHT') === 'LEFT';
      const baseZ = shop.distanceMarkerMeters;
      const baseX = isYokoya && isIsland ? (shop.xOffsetMeters ?? 110.5) : isIsland ? 117.5 : isLeft ? 21.8 : -21.8;
      const roadFaceSign = isIsland ? -1 : isLeft ? -1 : 1; // points toward road

      const group = new THREE.Group();
      group.position.set(baseX, 0, baseZ);

      // 1. Concrete Parking Apron
      const apron = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 24), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(roadFaceSign * 5.8, 0.025, 0);
      group.add(apron);

      const stripeMat = new THREE.MeshBasicMaterial({
        color: isYokoya ? 0xea580c : isBokuaa ? 0xfacc15 : 0xf59e0b,
      });
      [-7.0, 7.0].forEach((sz) => {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.24), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(roadFaceSign * 5.4, 0.032, sz);
        group.add(stripe);
      });

      // 2. Storefront / Dining Hall Floor Slab
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 0.08, 17.5),
        isYokoya ? diningTileMat : new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
      );
      floor.position.set(0, 0.02, 0);
      group.add(floor);

      // 3. Main Building Shell (Bokuaa = Yellow + Blue; Yokoya = Cream + Terracotta Orange + Saffron + Emerald; Roadside = Accent)
      const mainMat = isYokoya
        ? yokoyaCreamMat
        : isBokuaa
        ? bokuaaYellowMat
        : new THREE.MeshStandardMaterial({
            color: shop.category === 'GROCERY' ? 0x0f766e : shop.category === 'FOOD' ? 0x9a3412 : 0x334155,
            roughness: 0.55,
          });
      const trimMat = isYokoya
        ? yokoyaOrangeMat
        : isBokuaa
        ? bokuaaBlueMat
        : new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
      const wallH = isTwoStory ? 8.4 : 4.5;

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, wallH, 17.0), mainMat);
      backWall.position.set(-roadFaceSign * 4.1, wallH * 0.5 + 0.02, 0);
      group.add(backWall);

      [-8.3, 8.3].forEach((wz) => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, wallH, 0.45), mainMat);
        sideWall.position.set(0, wallH * 0.5 + 0.02, wz);
        group.add(sideWall);
      });

      // Front Ground-Floor Wings Flanking Wide Walk-In Entrance + Glass Windows
      [-5.7, 5.7].forEach((wz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.5, 5.2), mainMat);
        wing.position.set(roadFaceSign * 4.1, 2.27, wz);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.5, 4.0), glassMat);
        win.position.set(roadFaceSign * 4.22, 2.0, wz);
        group.add(wing, win);
      });

      // Vertical Branded Columns Flanking Open Entrance
      [-2.8, 2.8].forEach((cz) => {
        const col = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, wallH + 0.1, 0.58),
          isYokoya ? yokoyaGreenMat : trimMat
        );
        col.position.set(roadFaceSign * 4.2, wallH * 0.5, cz);
        group.add(col);
      });

      if (isYokoya) {
        // Terracotta Orange Base Dado Band & Saffron Yellow Trim Strip
        const dadoBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.25, 17.2), yokoyaOrangeMat);
        dadoBack.position.set(-roadFaceSign * 4.1, 0.65, 0);
        group.add(dadoBack);
        [-5.7, 5.7].forEach((wz) => {
          const dadoFront = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.2, 5.3), yokoyaOrangeMat);
          dadoFront.position.set(roadFaceSign * 4.12, 0.62, wz);
          group.add(dadoFront);
        });
        const midYellow = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.24, 17.4), yokoyaYellowMat);
        midYellow.position.set(0, 4.35, 0);
        const canopyOrange = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 16.4), yokoyaOrangeMat);
        canopyOrange.position.set(roadFaceSign * 4.8, 3.65, 0);
        group.add(midYellow, canopyOrange);

        if (isTwoStory) {
          // 2nd Story Dining Terrace Walls, Balcony Windows & Green Railings
          const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.35, 17.2), yokoyaCreamMat);
          upperSlab.position.set(0, 4.65, 0);
          const upperFront = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 16.8), yokoyaOrangeMat);
          upperFront.position.set(roadFaceSign * 3.85, 6.5, 0);
          const upperWindows = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.1, 14.5), glassMat);
          upperWindows.position.set(roadFaceSign * 3.9, 6.7, 0);
          const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 16.6), yokoyaGreenMat);
          balconyRail.position.set(roadFaceSign * 4.7, 5.2, 0);
          group.add(upperSlab, upperFront, upperWindows, balconyRail);
        }

        // Open Walk-In Swallow Dining Tables, Benches, Serving Counter, Pots & Attendant Cook!
        [-4.2, 4.2].forEach((tz) => {
          const table = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.78, 2.4), woodTableMat);
          table.position.set(roadFaceSign * 0.6, 0.42, tz);
          const benchL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.44, 2.2), yokoyaOrangeMat);
          benchL.position.set(roadFaceSign * 1.7, 0.24, tz);
          const benchR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.44, 2.2), yokoyaOrangeMat);
          benchR.position.set(-roadFaceSign * 0.5, 0.24, tz);
          group.add(table, benchL, benchR);
        });
        const serveCounter = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.08, 6.5), yokoyaGreenMat);
        serveCounter.position.set(-roadFaceSign * 2.2, 0.56, 0);
        group.add(serveCounter);
        [-2.0, 0, 2.0].forEach((pz) => {
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.42, 12), potDarkMat);
          pot.position.set(-roadFaceSign * 2.2, 1.3, pz);
          const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), stewOrangeMat);
          soup.position.set(-roadFaceSign * 2.2, 1.49, pz);
          group.add(pot, soup);
        });
        const chef = buildStylizedHuman({
          topColor: 0xea580c,
          accentColor: 0xfacc15,
          pantsColor: 0x15803d,
          hairStyle: 'GELE',
          hairColor: 0xfff7ed,
          isWoman: true,
          lightweight: true,
        });
        chef.position.set(-roadFaceSign * 3.15, 0.08, 0);
        chef.rotation.y = roadFaceSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(chef);
      }

      // Roof + Branded Fascia Crown
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(9.4, 0.48, 17.8),
        isYokoya ? yokoyaGreenMat : trimMat
      );
      roof.position.set(0, wallH + 0.25, 0);
      group.add(roof);

      if (isBokuaa) {
        const yellowTrim = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.18, 16.55), bokuaaYellowMat);
        yellowTrim.position.set(0, 4.32, 0);
        group.add(yellowTrim);
      }

      // 4. Illuminated Signboard Facing Expressway
      const signTex = createSignboardTexture(
        isYokoya
          ? `🍲 YOKOYA BUKKA (${isTwoStory ? '2-STORY' : '1-STORY'})`
          : isBokuaa
          ? '🛒 BOKUAA SUPERMARKET'
          : `🛍️ ${shop.name.toUpperCase()}`,
        isYokoya
          ? 'HOT AMALA & EWEDU • POUNDED YAM • EBA • ZOBO'
          : isBokuaa
          ? 'FRESH BREAD • GROCERIES • DRINKS'
          : shop.locationName.toUpperCase(),
        isYokoya ? '#ea580c' : isBokuaa ? '#1d4ed8' : '#1e293b'
      );
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1.55, 13.0),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: 0xffffff,
          emissiveMap: signTex,
          emissiveIntensity: 0.42,
          roughness: 0.22,
        })
      );
      signMesh.position.set(roadFaceSign * 4.55, isTwoStory ? 8.35 : 4.25, 0);
      group.add(signMesh);

      if (!isYokoya) {
        // 5. Outdoor Bread & Grocery Display Rack + Checkout Counter + 3D Supermarket Interior
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 3.2), crateWoodMat);
        rack.position.set(roadFaceSign * 4.9, 0.58, 3.9);
        group.add(rack);
        if (isBokuaa) {
          [-0.9, 0, 0.9].forEach((bz) => {
            const loaf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.68), breadMat);
            loaf.position.set(roadFaceSign * 4.9, 1.26, 3.9 + bz);
            group.add(loaf);
          });

          // Supermarket Tiled Interior Aisles, Product Cartons (Indomie/Groceries), Chilled Beverage Coolers & Cashier
          const aisleSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.45 });
          const shelfBoardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
          const cartonColors = [0xf59e0b, 0xef4444, 0x22c55e, 0x3b82f6, 0xfacc15];
          const cartonMats = cartonColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));

          // Two interior shelving aisles
          [-1.3, 1.3].forEach((aisleX) => {
            const gondola = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.05, 5.4), aisleSteelMat);
            gondola.position.set(aisleX, 1.04, 1.8);
            group.add(gondola);
            [0.65, 1.3, 1.95].forEach((sy, sIdx) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 5.5), shelfBoardMat);
              board.position.set(aisleX, sy, 1.8);
              group.add(board);
              for (let cz = -0.3; cz <= 3.9; cz += 0.95) {
                const pack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.52), cartonMats[(sIdx + Math.round(cz + 2)) % cartonMats.length]);
                pack.position.set(aisleX, sy + 0.2, cz);
                group.add(pack);
              }
            });
          });

          // Back-wall chilled glass beverage coolers
          [-4.2, -1.5, 1.5, 4.2].forEach((fz) => {
            const coolerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 2.2), aisleSteelMat);
            coolerFrame.position.set(-roadFaceSign * 3.25, 1.24, fz);
            const coolerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 1.9), glassMat);
            coolerGlass.position.set(-roadFaceSign * 2.8, 1.32, fz);
            group.add(coolerFrame, coolerGlass);
          });

          // Bright ceiling LED panels inside supermarket
          const ledMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
          [-3.8, 0, 3.8].forEach((lz) => {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 2.6), ledMat);
            panel.position.set(0, 4.25, lz);
            group.add(panel);
          });

          // Uniformed Bokuaa Supermarket Cashier NPC behind counter
          const cashier = buildStylizedHuman({
            topColor: 0xfacc15,
            accentColor: 0x1d4ed8,
            pantsColor: 0x1e3a8a,
            hairStyle: 'SHORT_FADE',
            hairColor: 0x18181b,
            isWoman: true,
            lightweight: true,
          });
          cashier.position.set(-roadFaceSign * 2.45, 0.06, -3.5);
          cashier.rotation.y = roadFaceSign > 0 ? Math.PI / 2 : -Math.PI / 2;
          group.add(cashier);
        }
        const counter = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.05, 4.2), trimMat);
        counter.position.set(-roadFaceSign * 1.6, 0.55, -2.5);
        group.add(counter);
      }

      // 6. Layer-1 Mini-Map Beacon
      const miniPad = new THREE.Mesh(
        new THREE.PlaneGeometry(9.5, 16),
        new THREE.MeshBasicMaterial({ color: isYokoya ? 0xea580c : isBokuaa ? 0x2563eb : 0xf59e0b })
      );
      miniPad.rotation.x = -Math.PI / 2;
      miniPad.position.set(0, wallH + 1.5, 0);
      miniPad.layers.set(1);
      group.add(miniPad);

      this.scene.add(group);

      const minBoxX = isYokoya && isIsland ? 95.0 : isIsland ? 105.0 : isLeft ? 13.0 : -26.8;
      const maxBoxX = isYokoya && isIsland ? 116.5 : isIsland ? 123.5 : isLeft ? 26.8 : -13.0;
      const minIntX = isYokoya && isIsland ? 105.8 : isIsland ? 112.5 : isLeft ? 16.8 : -26.6;
      const maxIntX = isYokoya && isIsland ? 116.0 : isIsland ? 123.0 : isLeft ? 26.6 : -16.8;

      this.roadsideShopZones.push({
        shop,
        x: baseX,
        z: baseZ,
        doorX: baseX + roadFaceSign * 4.2,
        doorZ: baseZ,
        box: new THREE.Box3(
          new THREE.Vector3(minBoxX, -1.0, baseZ - 14.0),
          new THREE.Vector3(maxBoxX, 10.5, baseZ + 14.0)
        ),
        interiorBox: new THREE.Box3(
          new THREE.Vector3(minIntX, -1.0, baseZ - 8.5),
          new THREE.Vector3(maxIntX, 10.5, baseZ + 8.5)
        ),
      });
    });
  }

  /**
   * 🚘 Builds all 5 Vehicle Dealership Showrooms (Ladipo, Eko Exotic Supercars, Apapa Heavy Haulage, Berger Pickups, VI Volt Electric)
   */
  private setupDealershipShowrooms() {
    this.dealershipShowroomZones = [];
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });

    DEALERSHIP_SHOWROOMS.forEach((dealer) => {
      const z = dealer.z;
      const x = dealer.x;
      const isRightSide = x < 0 || (x > 60 && x < 90);
      const roadFaceSign = isRightSide ? 1 : -1;
      const accentInt = parseInt(dealer.accentColor.replace('#', ''), 16) || 0xfacc15;
      const accentMat = new THREE.MeshStandardMaterial({ color: accentInt, roughness: 0.28, metalness: 0.45 });
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.6 });

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const apron = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 24), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(roadFaceSign * 3.8, 0.025, 0);
      group.add(apron);

      const showroomFloor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 18.0), plinthMat);
      showroomFloor.position.set(0, 0.07, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.45, 18.6), accentMat);
      roof.position.set(0, 4.9, 0);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 18.0), plinthMat);
      backWall.position.set(-roadFaceSign * 5.0, 2.45, 0);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.2, 16.0), glassMat);
      frontGlass.position.set(roadFaceSign * 4.8, 2.15, 0);
      group.add(showroomFloor, roof, backWall, frontGlass);

      const signTex = createSignboardTexture(
        `${dealer.icon} ${dealer.name.toUpperCase()}`,
        dealer.tagline.toUpperCase(),
        dealer.accentColor
      );
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.85, 15.5),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: accentInt,
          emissiveIntensity: 0.28,
          roughness: 0.22,
        })
      );
      signBoard.position.set(roadFaceSign * 5.35, 5.2, 0);
      group.add(signBoard);

      // Display Showcase Vehicle right in the showroom glass bay
      let displayVeh: THREE.Group;
      if (dealer.id === 'SUPERCARS') {
        displayVeh = this.createProceduralSupercar(0xfacc15, true);
      } else if (dealer.id === 'HEAVY_TRUCKS') {
        displayVeh = this.createProceduralSandTipper(0xb91c1c);
      } else if (dealer.id === 'PICKUPS') {
        displayVeh = this.createProceduralPickup(0xf8fafc);
      } else if (dealer.id === 'ELECTRIC') {
        displayVeh = this.createProceduralEVCar(0x0ea5e9);
      } else {
        displayVeh = this.createProceduralDanfo(0xfacc15, 'LADIPO MOTORS');
      }
      displayVeh.scale.setScalar(dealer.id === 'HEAVY_TRUCKS' ? 0.72 : 0.92);
      displayVeh.position.set(0, 0.16, 0);
      displayVeh.rotation.y = roadFaceSign * 0.48;
      group.add(displayVeh);

      const miniPad = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 18),
        new THREE.MeshBasicMaterial({ color: accentInt })
      );
      miniPad.rotation.x = -Math.PI / 2;
      miniPad.position.set(0, 6.2, 0);
      miniPad.layers.set(1);
      group.add(miniPad);

      this.scene.add(group);
      this.dealershipShowroomZones.push({
        id: dealer.id,
        name: dealer.name,
        x: x + roadFaceSign * 5.2,
        z,
        box: new THREE.Box3(
          new THREE.Vector3(x - 10, -1, z - 12),
          new THREE.Vector3(x + 10, 8, z + 12)
        ),
      });
    });
  }

  /**
   * 🤝 Spawns all 20 Named Interactive Lagos Map NPCs across Mainland, Bridge & Island
   */
  private setupNamedMapNpcs() {
    this.namedNpcEntries = [];
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 });
    const hairStyles = ['SHORT_FADE', 'AFRO_PUFF', 'CAP', 'GELE', 'DREADS'] as const;

    NAMED_MAP_NPCS.forEach((npc, idx) => {
      const shirtHex = parseInt(npc.topColor.replace('#', ''), 16) || 0xf59e0b;
      const accentHex = parseInt(npc.accentColor.replace('#', ''), 16) || 0xfacc15;
      const isWoman = Boolean(
        npc.isFemale ||
          npc.avatar === '👩🏾‍💼' ||
          npc.avatar === '👩🏾‍🍳' ||
          npc.avatar === '🧕🏾' ||
          npc.avatar === '👩🏾‍🔧' ||
          npc.avatar === '👩🏾‍🌾' ||
          npc.name.includes('Mama') ||
          npc.name.includes('Aunty') ||
          npc.name.includes('Sister') ||
          npc.name.includes('Madam') ||
          npc.name.includes('Sade') ||
          npc.name.includes('Zainab')
      );

      const npcGroup = new THREE.Group();
      const groundY = this.getSurfaceHeightAt(npc.x, npc.z);
      npcGroup.position.set(npc.x, groundY, npc.z);

      const human = buildStylizedHuman({
        topColor: shirtHex,
        accentColor: accentHex,
        pantsColor: 0x0f172a,
        hairStyle: isWoman ? (idx % 2 === 0 ? 'GELE' : 'AFRO_PUFF') : hairStyles[idx % hairStyles.length],
        isWoman,
        waving: true,
        lightweight: true,
      });
      human.rotation.y = npc.x < 0 ? Math.PI / 2 : -Math.PI / 2;
      npcGroup.add(human);

      const pad = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.92, 18), ringMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(0, 0.04, 0);
      npcGroup.add(pad);

      // Floating Nameplate Sprite
      const c = document.createElement('canvas');
      c.width = 360;
      c.height = 88;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(12, 10, 9, 0.86)';
        ctx.beginPath();
        ctx.roundRect(6, 6, 348, 76, 14);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#10b981';
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 23px sans-serif';
        ctx.fillText(`${npc.avatar} ${npc.name}`.slice(0, 26), 180, 38);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(npc.role.slice(0, 30), 180, 66);
      }
      const tex = new THREE.CanvasTexture(c);
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
      );
      sprite.position.set(0, 2.38, 0);
      sprite.scale.set(3.2, 0.78, 1);
      npcGroup.add(sprite);

      this.scene.add(npcGroup);
      this.namedNpcEntries.push({ npc, group: npcGroup });
    });
  }

  public getIntersectingShopZone(): RoadsideShop | null {
    if (!this.busRoot) return null;
    for (const sz of this.roadsideShopZones) {
      if (sz.box.containsPoint(this.busRoot.position)) {
        return sz.shop;
      }
    }
    return null;
  }

  public isInOshodiMarket(): boolean {
    if (!this.busRoot) return false;
    const z = this.busRoot.position.z;
    const x = this.busRoot.position.x;
    return z >= 1715 && z <= 2145 && x <= -16.5;
  }

  public getIntersectingCustomCarShopZone(): { id: string; name: string } | null {
    if (!this.customCarShopZone || !this.busRoot) return null;
    const busPos = this.busRoot.position;
    if (this.customCarShopZone.box.containsPoint(busPos)) {
      return { id: this.customCarShopZone.id, name: this.customCarShopZone.name };
    }
    return null;
  }

  public getIntersectingPoliceLastmaCompound(): {
    id: string;
    name: string;
    insideOffice: boolean;
    isInsideCompound: boolean;
  } | null {
    if (!this.policeLastmaCompoundZone) return null;
    const pos = this.wasSteppedDown ? this.driverWalkPos : (this.busRoot ? this.busRoot.position : null);
    if (!pos) return null;

    const isInsideCompound = this.policeLastmaCompoundZone.box.containsPoint(pos);
    const insideOffice = this.policeLastmaCompoundZone.officeBox.containsPoint(pos);

    if (isInsideCompound || insideOffice) {
      return {
        id: this.policeLastmaCompoundZone.id,
        name: this.policeLastmaCompoundZone.name,
        insideOffice,
        isInsideCompound,
      };
    }
    return null;
  }

  public towPlayerVehicleToStation(reason: string = 'TRAFFIC VIOLATION', fineNaira: number = 12000): {
    success: boolean;
    message: string;
    fineNaira: number;
    bayX?: number;
    bayZ?: number;
    headingYaw?: number;
  } {
    if (!this.policeLastmaCompoundZone || !this.busRoot) {
      return { success: false, message: 'Compound not ready', fineNaira };
    }

    // Clear holding bay near compound center-front (free of parked patrol/tow/impound vehicles)
    const bayX = this.policeLastmaCompoundZone.compoundX - 4.2;
    const bayZ = this.policeLastmaCompoundZone.compoundZ + 5.0;
    const bayY = 0.85 + this.getSurfaceHeightAt(bayX, bayZ);

    this.busRoot.position.set(bayX, bayY, bayZ);
    this.busRoot.rotation.set(0, 0, 0);
    this.busHeadingYaw = 0;

    const walkX = bayX - 2.1;
    const walkY = this.getWalkSurfaceHeightAt(walkX, bayZ);
    this.driverWalkPos.set(walkX, walkY, bayZ);
    if (this.driverCharacterGroup) {
      this.driverCharacterGroup.position.set(walkX, walkY, bayZ);
    }

    this.lastBusPosX = bayX;
    this.lastBusPosZ = bayZ;
    this.roadManager?.update(bayX, bayZ, 0.016);
    soundEngine.playSiren(true);
    return {
      success: true,
      message: `🚨 VEHICLE IMPOUNDED: Your vehicle was towed to Zone 2 Police & LASTMA Compound for ${reason}! Fine: ₦${fineNaira.toLocaleString()}`,
      fineNaira,
      bayX,
      bayZ,
      headingYaw: 0,
    };
  }

  public setVehicleAppearance(bodyColorHex?: string, stripeColorHex?: string) {
    const isServiceVehicle =
      this.currentBusId === 'POLICE_CAR' || this.currentBusId === 'ARMY_JEEP';
    if (bodyColorHex && this.playerBodyMat) {
      // Preserve Police/Army tactical liveries when default #facc15 is passed; apply any custom mechanic respray directly
      const shouldApply = !isServiceVehicle || bodyColorHex.toLowerCase() !== '#facc15';
      if (shouldApply) {
        try {
          this.playerBodyMat.color.set(bodyColorHex);
        } catch {}
      }
    }
    if (stripeColorHex && this.playerStripeMat) {
      try {
        this.playerStripeMat.color.set(stripeColorHex);
      } catch {}
    }
  }

  public getIntersectingBankZone(): { id: string; name: string } | null {
    if (!this.bankBranchZone || !this.busRoot) return null;
    const busPos = this.busRoot.position;
    if (this.bankBranchZone.box.containsPoint(busPos)) {
      return { id: this.bankBranchZone.id, name: this.bankBranchZone.name };
    }
    return null;
  }

  public getIntersectingPosZone(): { id: string; name: string; junctionName: string } | null {
    if (!this.busRoot) return null;
    const busPos = this.busRoot.position;
    for (const lady of this.posUmbrellaLadies) {
      const dist = Math.hypot(busPos.x - lady.x, busPos.z - lady.z);
      if (dist < 18.0) {
        return { id: lady.id, name: lady.name, junctionName: lady.junctionName };
      }
    }
    return null;
  }

  public getYawOffsetToBus(): number {
    if (!this.busRoot) return 0;
    const targetYaw = Math.atan2(
      this.driverWalkPos.x - this.busRoot.position.x,
      this.driverWalkPos.z - this.busRoot.position.z
    );
    return targetYaw - this.walkBaseYaw;
  }

  public teleportDanfo(targetX: number, targetZ: number) {
    if (!this.busRoot) return;
    const groundY = 0.85 + this.getSurfaceHeightAt(targetX, targetZ);
    this.busRoot.position.set(targetX, groundY, targetZ);
    this.busRoot.rotation.set(0, 0, 0);
    this.busHeadingYaw = 0;
    this.lastBusPosX = targetX;
    this.lastBusPosZ = targetZ;
    const walkY = this.getWalkSurfaceHeightAt(targetX - 2.0, targetZ);
    this.driverWalkPos.set(targetX - 2.0, walkY, targetZ);
    if (this.driverCharacterGroup) {
      this.driverCharacterGroup.position.set(targetX - 2.0, walkY, targetZ);
    }
    if (this.roadManager) {
      this.roadManager.update(targetX, targetZ, 0.016);
    }
  }

  public towPlayerVehicleToDestination(destType: 'GAS' | 'MECHANIC'): {
    success: boolean;
    name: string;
    x: number;
    z: number;
    distanceMeters: number;
  } {
    const curZ = this.busRoot ? this.busRoot.position.z : 0;
    const gasTargets = [
      { name: 'Conoil Express Service Bay', x: -17.5, z: 210 },
      { name: 'Total Energies Express Plaza', x: 17.5, z: 520 },
      { name: 'Oando Mega Petrol Station', x: 17.5, z: 1750 },
    ];
    const mechTargets = [
      { name: 'Baba Suwe Mechanic Compound', x: 18.8, z: 95 },
      { name: 'Ladipo Auto Mechanic Village', x: -18.8, z: 1160 },
      { name: 'Surulere / Costain Mechanic Yard', x: -18.8, z: 2295 },
    ];

    const list = destType === 'GAS' ? gasTargets : mechTargets;
    let best = list[0];
    let bestDist = Math.abs(list[0].z - curZ);
    for (let i = 1; i < list.length; i++) {
      const d = Math.abs(list[i].z - curZ);
      if (d < bestDist) {
        bestDist = d;
        best = list[i];
      }
    }

    this.teleportDanfo(best.x, best.z);
    soundEngine.playHorn();
    return {
      success: true,
      name: best.name,
      x: best.x,
      z: best.z,
      distanceMeters: Math.round(bestDist),
    };
  }

  private updateCameraProjectionIfNeeded() {
    if (
      Math.abs(this.camera.fov - this._lastCamFov) > 0.02 ||
      Math.abs(this.camera.aspect - this._lastCamAspect) > 0.0005
    ) {
      this._lastCamFov = this.camera.fov;
      this._lastCamAspect = this.camera.aspect;
      this.camera.updateProjectionMatrix();
    }
  }

  public getPlayerTransform(): { x: number; z: number; headingYaw: number } {
    return {
      x: this.busRoot ? this.busRoot.position.x : -10.5,
      z: this.busRoot ? this.busRoot.position.z : 0,
      headingYaw: this.busHeadingYaw || 0,
    };
  }

  private buildRemoteVehicleMesh(busId: string, colorHex: string, playerName: string): THREE.Group {
    const parsedColor = parseInt(colorHex.replace('#', ''), 16);
    const safeColor = Number.isFinite(parsedColor) ? parsedColor : 0xfacc15;
    if (this.isKekeId(busId)) {
      return this.createProceduralKeke(playerName);
    }
    if (busId === 'HIGH_RISER_COASTER' || busId === 'OSHODI_BEAST') {
      return this.createProceduralBRTLongBus(playerName);
    }
    if (
      busId === 'TOYOTA_FORTUNER' ||
      busId === 'ARMY_JEEP' ||
      busId === 'KIA_CARNIVAL' ||
      busId === 'TOKUNBO_CRV'
    ) {
      return this.createProceduralLuxurySUV(safeColor);
    }
    if (busId === 'HONDA_CIVIC' || busId === 'BENZ_E' || busId === 'COROLLA_2007') {
      return this.createProceduralLuxuryCar(safeColor);
    }
    if (busId === 'POLICE_CAR') {
      return this.createProceduralPoliceCar();
    }
    return this.createProceduralDanfo(safeColor, playerName);
  }

  private updateRemoteLabelCanvas(
    entry: {
      labelCanvas: HTMLCanvasElement;
      labelCtx: CanvasRenderingContext2D;
      labelTex: THREE.CanvasTexture;
      lastLabelKey: string;
    },
    name: string,
    fares: number,
    trips: number
  ) {
    const key = `${name}|${fares}|${trips}`;
    if (entry.lastLabelKey === key) return;
    entry.lastLabelKey = key;

    const ctx = entry.labelCtx;
    const w = entry.labelCanvas.width;
    const h = entry.labelCanvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(12, 10, 9, 0.85)';
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 16);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#34d399';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(name.slice(0, 18), w / 2, 40);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 21px monospace';
    ctx.fillText(`₦${fares.toLocaleString()} · ${trips} trips`, w / 2, 72);

    entry.labelTex.needsUpdate = true;
  }

  public syncRemotePlayers(
    remotePlayers: MultiplayerPlayerState[],
    localPlayerId: string | null,
    dt: number
  ) {
    if (this.isDisposed) return;
    const activeOthers = remotePlayers.filter((p) => Boolean(p.playerId) && p.playerId !== localPlayerId);
    this.remotePlayersList = activeOthers;
    if (activeOthers.length === 0 && this.remotePlayersMap.size === 0) return;

    const activeIds = new Set<string>();
    const clampedDt = Math.min(0.1, Math.max(0.008, dt));
    const lerpAlpha = 1 - Math.exp(-clampedDt * 10);

    for (const p of activeOthers) {
      activeIds.add(p.playerId);

      let entry = this.remotePlayersMap.get(p.playerId);
      if (!entry || entry.busId !== p.busId) {
        if (entry) {
          this.scene.remove(entry.group);
          entry.labelTex.dispose();
        }

        const group = new THREE.Group();
        const vehicleMesh = this.buildRemoteVehicleMesh(p.busId, p.colorHex || '#facc15', p.name);
        group.add(vehicleMesh);

        // Distinct cyan rooftop multiplayer beacon so real drivers stand out from NPC traffic
        const beaconMesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee })
        );
        beaconMesh.position.set(0, 2.72, 0);
        group.add(beaconMesh);

        const labelCanvas = document.createElement('canvas');
        labelCanvas.width = 360;
        labelCanvas.height = 92;
        const labelCtx = labelCanvas.getContext('2d')!;
        const labelTex = new THREE.CanvasTexture(labelCanvas);
        labelTex.minFilter = THREE.LinearFilter;
        const spriteMat = new THREE.SpriteMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
        });
        const labelSprite = new THREE.Sprite(spriteMat);
        labelSprite.position.set(0, 3.65, 0);
        labelSprite.scale.set(4.6, 1.18, 1);
        labelSprite.renderOrder = 12;
        group.add(labelSprite);

        const groundY = this.getSurfaceHeightAt(p.x, p.z);
        group.position.set(p.x, groundY, p.z);
        group.rotation.y = p.headingYaw || 0;
        this.scene.add(group);

        entry = {
          group,
          labelSprite,
          labelCanvas,
          labelCtx,
          labelTex,
          lastLabelKey: '',
          targetX: p.x,
          targetZ: p.z,
          targetYaw: p.headingYaw || 0,
          busId: p.busId,
        };
        this.remotePlayersMap.set(p.playerId, entry);
      }

      entry.targetX = p.x;
      entry.targetZ = p.z;
      entry.targetYaw = p.headingYaw || 0;

      const targetY = this.getSurfaceHeightAt(entry.targetX, entry.targetZ);
      entry.group.position.x += (entry.targetX - entry.group.position.x) * lerpAlpha;
      entry.group.position.z += (entry.targetZ - entry.group.position.z) * lerpAlpha;
      entry.group.position.y = targetY;

      let dyaw = entry.targetYaw - entry.group.rotation.y;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      entry.group.rotation.y += dyaw * lerpAlpha;

      this.updateRemoteLabelCanvas(entry, p.name, p.faresCollected, p.tripsCompleted);
    }

    // Remove disconnected players
    for (const [pid, entry] of this.remotePlayersMap.entries()) {
      if (!activeIds.has(pid)) {
        this.scene.remove(entry.group);
        entry.group.traverse((obj: any) => {
          if (obj.geometry) obj.geometry.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m) {
              if (m.map && !isSharedCachedTexture(m.map)) m.map.dispose?.();
              m.dispose?.();
            }
          }
        });
        entry.labelTex.dispose();
        this.remotePlayersMap.delete(pid);
      }
    }
  }

  public dispose() {
    if (this.isDisposed) return;
    this.isDisposed = true;
    window.removeEventListener('resize', this.onResize);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.onWebglContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.onWebglContextRestored);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.roadManager) {
      this.roadManager.dispose();
    }
    this.remotePlayersMap.clear();
    this.remotePlayersList = [];
    try {
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      this.scene.traverse((obj: any) => {
        if (obj.isMesh || obj.isPoints || obj.isLine || obj.isSprite) {
          if (obj.geometry && !disposedGeos.has(obj.geometry) && !isSharedHumanResource(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose?.();
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m) && !isSharedHumanResource(m)) {
              disposedMats.add(m);
              if (m.map && !isSharedCachedTexture(m.map)) {
                m.map.dispose?.();
              }
              if (m.emissiveMap && !isSharedCachedTexture(m.emissiveMap)) {
                m.emissiveMap.dispose?.();
              }
              m.dispose?.();
            }
          }
        }
      });
      this.scene.clear();
    } catch {}
    try {
      this.headLightBeamTex?.dispose();
      this.headLightPoolTex?.dispose();
      this.npcBeamTex?.dispose();
      this.npcHeadPoolTex?.dispose();
      this.npcHeadGlareTex?.dispose();
      this.npcTailGlareTex?.dispose();
      this.roadLampPoolTex?.dispose();
    } catch {}
    this.headLightBeamTex = null;
    this.headLightPoolTex = null;
    this.npcBeamTex = null;
    this.npcHeadPoolTex = null;
    this.npcHeadGlareTex = null;
    this.npcTailGlareTex = null;
    this.roadLampPoolTex = null;
    this.npcHeadGlareMat = null;
    this.npcTailGlareMat = null;
    this.npcBeamGeo = null;
    this.npcBeamMat = null;
    this.npcPoolGeo = null;
    this.npcPoolMat = null;
    this.npcBulbGeo = null;
    this.npcBulbMat = null;
    this.npcTailGeo = null;
    this.npcTailMat = null;
    this.roadLampPoolMat = null;
    this.roadLampPoolGeoWide = null;
    this.roadLampPoolGeoNarrow = null;
    this.roadLampHaloGeo = null;
    this.sharedStreetPoleGeo = null;
    this.sharedStreetArmGeo = null;
    this.sharedStreetHeadGeo = null;
    this.sharedStreetPoleMat = null;
    this.skyDomeMesh = null;
    this.skyDomeMat = null;
    this.sunGroup = null;
    this.moonGroup = null;
    this.nightRoadPoolMeshes = [];
    this.nightRoadLampBulbMats = [];
    this.staticStreetLampPositions = [];
    this.streetLampPointLights = [];
    this.npcHeadPointLights = [];
    this._lampCandidateScratch = [];
    this._npcLightCandidateScratch = [];
    this.trafficMeshes = [];
    this.trafficNightGroups = [];
    this.junctionMeshes = [];
    this.junctionMeshMap.clear();
    this.conductorSeatedMesh = null;
    this.gasStationMeshes = [];
    this.billboardMeshes = [];
    this.shopMeshes = [];
    this.ambientPedestrians = [];
    this.pedestrianHighBridges = [];
    this._nearbyBridgeIdxScratch = [];
    this.brtStationShuttleBuses = [];
    this.brtStationCommuterSwarms = [];
    this.oshodiBrtAmberGlassMats = [];
    this.oshodiBrtNeonPurpleMats = [];
    this.oshodiBrtNightGlowMats = [];
    for (const tex of this.oshodiBrtTextures) {
      try {
        tex.dispose();
      } catch {}
    }
    this.oshodiBrtTextures = [];
    this.oshodiMarketTraffic = [];
    this.roadSegments = [];
    this.cabinPassengerMeshes = [];
    this.policeCheckpoints = [];
    this.policeGuardMeshes = [];
    this.nurtwEnforcers = [];
    this.bankQueueCustomers = [];
    this.mobileToiletZones = [];
    this.loungeZone = null;
    this.housingAgencyZone = null;
    this.apapaPortZone = null;
    this.hotelZones = [];
    this.namedNpcEntries = [];
    this.dealershipShowroomZones = [];
    this.spawnedRusticDanfoGroup = null;
    this.thirdMainlandGroup = null;
    this.thirdMainlandWaterTex = null;
    this.bridgeMedianLightBulbMat = null;
    this.makokoLanternMat = null;
    this.lastmaPursuitCar = null;
    this.lastmaPursuitActive = false;
    this.rearMirrorCanvas = null;
    this.leftMirrorCanvas = null;
    this.rightMirrorCanvas = null;
    this.miniMapCanvas = null;
    for (const p of this.gasStationPylons) {
      try {
        p.tex.dispose();
        p.signTex.dispose();
      } catch {}
    }
    this.gasStationPylons = [];
    try {
      if (this.envMapTarget) {
        this.envMapTarget.dispose();
        this.envMapTarget = null;
      }
      this.scene.environment = null;
      this.renderer.dispose();
    } catch {}
    if (this.container && this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
