import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { ThreeDrivingEngine } from '../game/three/ThreeDrivingEngine';
import { StreetNavigationTelemetry } from '../game/three/RoadManager';
import { GameState, CameraViewMode, GearPosition, DoorState, JunctionStop, GasStationBay, RoadsideShop, Passenger, PassengerArchetype, DeliveryJob, DrivingControlMode } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { howlerAudio } from '../audio/howlerAudio';
import { useDanfoStore } from '../game/store/useDanfoStore';
import { NippleJoystick } from './NippleJoystick';
import { LAGOS_NPCS, LagosNpc } from '../game/npcData';
import { NpcInteractionModal } from './NpcInteractionModal';
import { GasStationServiceModal } from './GasStationServiceModal';
import { MechanicServiceModal } from './MechanicServiceModal';
import { PoliceLastmaModal } from './PoliceLastmaModal';
import { PASSENGER_NAMES, SAMPLE_DELIVERY_JOBS } from '../game/config';
import { 
  Fuel, 
  DoorOpen, 
  DoorClosed, 
  Smartphone, 
  Package, 
  Users, 
  MapPin, 
  Footprints, 
  Car, 
  AlertTriangle,
  UserCheck,
  UserPlus,
  Coins,
  Store,
  Gauge,
  Luggage,
  LogOut,
  Sparkles,
  Wrench,
  Home,
  Building2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sun,
  Navigation,
  Flag,
  Camera,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Megaphone,
  Zap,
  X,
  Moon,
  KeyRound,
  Activity
} from 'lucide-react';
import { NeedsPanel } from './NeedsPanel';
import { formatWorldClock, isNightWorldMinutes } from '../hooks/useGameSave';

export interface ShiftLedgerSummary {
  faresCollected: number;
  waybillEarnings: number;
  passengersDelivered: number;
  passengersLost?: number;
  fuelAndRepairsCost: number;
  bribesSettled: number;
}

const getVehicleTankCapacityLiters = (busId?: string): number => {
  switch (busId) {
    case 'RUSTIC_VAN':
      return 50;
    case 'TOYOTA_TOWNACE':
      return 55;
    case 'TURBO_SPRINTER':
      return 65;
    case 'HIGH_RISER_COASTER':
      return 80;
    case 'KEKE_NAPEP':
      return 15;
    case 'HONDA_CIVIC':
      return 45;
    case 'POLICE_CAR':
      return 60;
    case 'ARMY_JEEP':
      return 75;
    default:
      return 50;
  }
};

interface ThreeDrivingSimulatorProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onFinishShift: (terminalReached?: boolean, summary?: ShiftLedgerSummary) => void;
  onConductorAction: (action: 'CALLING' | 'COLLECTING' | 'SLAPPING_VAN' | 'SETTLING' | 'GIVE_CHANGE') => void;
  onHireConductor: () => void;
  onOpenPhone: () => void;
  isPhoneOpen?: boolean;
  isOverlayOpen?: boolean;
  busColorHex?: string;
  busStripeColorHex?: string;
  drivingControlMode?: DrivingControlMode;
  onChangeDrivingControlMode?: (mode: DrivingControlMode) => void;
  onOpenInventory: () => void;
  onOpenMap?: () => void;
  onGoHome?: () => void;
  onUpdateSave?: (updates: any) => void;
  onOpenPosOrBank?: (mode: 'POS_KIOSK' | 'BANK_HALL') => void;
  actionFeed: string[];
  addFeedMessage: (msg: string) => void;
}

export const ThreeDrivingSimulator: React.FC<ThreeDrivingSimulatorProps> = ({
  gameState,
  setGameState,
  onFinishShift,
  onConductorAction,
  onHireConductor,
  onOpenPhone,
  isPhoneOpen = false,
  isOverlayOpen = false,
  busColorHex = '#facc15',
  busStripeColorHex = '#111317',
  drivingControlMode = 'STEERING_WHEEL',
  onChangeDrivingControlMode,
  onOpenInventory,
  onOpenMap,
  onGoHome,
  onUpdateSave,
  onOpenPosOrBank,
  actionFeed,
  addFeedMessage,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ThreeDrivingEngine | null>(null);
  const miniMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglInitError, setWebglInitError] = useState<string | null>(null);
  const lookRef = useRef({ yaw: 0, pitch: 0, isDragging: false, startX: 0, startY: 0, startYaw: 0, startPitch: 0 });
  const wheelDragRef = useRef({ startPointerAngle: 0, startSteeringAngle: 0 });

  // UI Interactive States (Vehicle spawns with engine OFF at Bus Park!)
  const [gear, setGear] = useState<GearPosition>('P');
  const [isEngineRunning, setIsEngineRunning] = useState<boolean>(false);
  const [doorState, setDoorState] = useState<DoorState>(gameState.bus.doorState || 'CLOSED');
  const [bootState, setBootState] = useState<'OPEN' | 'CLOSED'>('CLOSED');
  const [isSteppedDown, setIsSteppedDown] = useState<boolean>(false);
  const [walkThirdPerson, setWalkThirdPerson] = useState<boolean>(false);
  const walkThirdPersonRef = useRef<boolean>(false);
  const [turnSignal, setTurnSignal] = useState<'OFF' | 'LEFT' | 'RIGHT'>('OFF');
  const [hazardLights, setHazardLights] = useState<boolean>(false);
  const [wipersActive, setWipersActive] = useState<boolean>(false);
  const [gyroEnabled, setGyroEnabled] = useState<boolean>(false);
  const [wheelVisualAngle, setWheelVisualAngle] = useState<number>(0);
  const [isGasPressed, setIsGasPressed] = useState<boolean>(false);
  const [isBrakePressed, setIsBrakePressed] = useState<boolean>(false);
  const [isBoarding, setIsBoarding] = useState<boolean>(false);
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('THIRD_PERSON');
  const cameraModeRef = useRef<CameraViewMode>('THIRD_PERSON');
  const [isDashHidden, setIsDashHidden] = useState<boolean>(false);
  const isDashHiddenRef = useRef<boolean>(false);

  // Portrait HUD Interactive Drawers & Audio States
  const [showAlertsDrawer, setShowAlertsDrawer] = useState<boolean>(false);
  const [showPassengersDrawer, setShowPassengersDrawer] = useState<boolean>(false);
  const [showNeedsDrawer, setShowNeedsDrawer] = useState<boolean>(false);
  const [bootCargoPrompt, setBootCargoPrompt] = useState<{
    stopUid: string;
    stopName: string;
    passengerName: string;
    itemName: string;
    cargoFee: number;
  } | null>(null);
  const pendingBootCargoRef = useRef<{
    stopUid: string;
    passengerName: string;
    archetype: PassengerArchetype;
    archLabel: string;
    itemName: string;
    cargoFee: number;
  } | null>(null);
  const waybillOfferedStopsRef = useRef<Set<string>>(new Set());
  const terminalNotifiedRef = useRef<boolean>(false);
  const collisionDamageCooldownRef = useRef<number>(0);
  const smokeWarnedRef = useRef<boolean>(false);
  const worldMinutesRef = useRef<number>(gameState.worldMinutes ?? 480);
  const lastSyncedMinuteRef = useRef<number>(Math.floor(gameState.worldMinutes ?? 480));
  const lastSavedClockMinuteRef = useRef<number>(Math.floor(gameState.worldMinutes ?? 480));
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(() => soundEngine.getIsMuted());
  const steerPadRef = useRef<{ isDragging: boolean; startX: number; startAngle: number }>({ isDragging: false, startX: 0, startAngle: 0 });
  const steerKnobRef = useRef<HTMLDivElement | null>(null);
  const redReverseModeRef = useRef<boolean>(false);

  useEffect(() => {
    isDashHiddenRef.current = isDashHidden;
  }, [isDashHidden]);

  // Zuuks Gas Station Continuous Refueling, Shortcut Bypass, & Danfo Core Loop States
  const [isRefueling, setIsRefueling] = useState<boolean>(false);
  const [refuelLitersPumped, setRefuelLitersPumped] = useState<number>(0);
  const [refuelCostNaira, setRefuelCostNaira] = useState<number>(0);
  const refuelStatsRef = useRef<{ liters: number; cost: number }>({ liters: 0, cost: 0 });
  const [isOnShortcut, setIsOnShortcut] = useState<boolean>(false);
  const wasOnShortcutRef = useRef<boolean>(false);
  const [activeShortcutMeta, setActiveShortcutMeta] = useState<{
    name: string;
    corridorType: 'EXPRESS_BYPASS' | 'MARKET_ALLEY' | 'COMMERCIAL_LINK';
    speedMultiplier: number;
    bonusNaira: number;
    bypassesCheckpoint: boolean;
    remainingMeters: number;
  } | null>(null);
  const activeShortcutMetaRef = useRef<{ bonusNaira: number; name: string } | null>(null);
  const streetHailCooldownRef = useRef<number>(4);
  const [fareBargainMode, setFareBargainMode] = useState<'STANDARD' | 'SURGE_BARGAIN'>('STANDARD');
  const fareBargainModeRef = useRef<'STANDARD' | 'SURGE_BARGAIN'>('STANDARD');
  const [activeCheckpointBribe, setActiveCheckpointBribe] = useState<{
    id: string;
    locationName: string;
    bribeAmount: number;
  } | null>(null);
  const activeCheckpointBribeRef = useRef<boolean>(false);
  const triggeredCheckpointsRef = useRef<Set<string>>(new Set());
  const overrunProcessedRef = useRef<Set<string>>(new Set());
  const alightedProcessedIdsRef = useRef<Set<string>>(new Set());
  const credDropBufferRef = useRef<number>(0);
  const faresCollectedRef = useRef<number>(0);
  const waybillEarningsRef = useRef<number>(0);
  const passengersDeliveredRef = useRef<number>(0);
  const passengersLostRef = useRef<number>(0);
  const fuelAndRepairsCostRef = useRef<number>(0);
  const bribesSettledRef = useRef<number>(0);
  const getShiftSummary = useCallback(
    (): ShiftLedgerSummary => ({
      faresCollected: Math.round(faresCollectedRef.current),
      waybillEarnings: Math.round(waybillEarningsRef.current),
      passengersDelivered: passengersDeliveredRef.current,
      passengersLost: passengersLostRef.current,
      fuelAndRepairsCost: Math.round(fuelAndRepairsCostRef.current),
      bribesSettled: Math.round(bribesSettledRef.current),
    }),
    []
  );
  const [conductorShoutText, setConductorShoutText] = useState<string>('');
  const [isBoosting, setIsBoosting] = useState<boolean>(false);
  const boostTimerRef = useRef<number>(0);
  const [touchControlMode, setTouchControlMode] = useState<DrivingControlMode>(drivingControlMode);

  useEffect(() => {
    setTouchControlMode(drivingControlMode);
  }, [drivingControlMode]);

  const handleToggleControlMode = useCallback(() => {
    setTouchControlMode((prev) => {
      const next: DrivingControlMode = prev === 'STEERING_WHEEL' ? 'BUTTONS' : 'STEERING_WHEEL';
      onChangeDrivingControlMode?.(next);
      addFeedMessage(
        next === 'STEERING_WHEEL'
          ? '🛞 CONTROLS: Switched to Rotary Steering Wheel!'
          : '🎮 CONTROLS: Switched to Left / Right Steering Buttons!'
      );
      return next;
    });
  }, [onChangeDrivingControlMode, addFeedMessage]);

  useEffect(() => {
    fareBargainModeRef.current = fareBargainMode;
  }, [fareBargainMode]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    walkThirdPersonRef.current = walkThirdPerson;
  }, [walkThirdPerson]);

  // NPC Interaction State
  const [activeNpc, setActiveNpc] = useState<LagosNpc | null>(null);
  const [cashToast, setCashToast] = useState<{ amount: number; text: string; id: number } | null>(null);
  const cashToastTimerRef = useRef<number | null>(null);

  const triggerCashToast = useCallback((amount: number, text: string) => {
    if (cashToastTimerRef.current !== null) {
      window.clearTimeout(cashToastTimerRef.current);
    }
    setCashToast({ amount, text, id: Date.now() });
    cashToastTimerRef.current = window.setTimeout(() => {
      setCashToast(null);
      cashToastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (cashToastTimerRef.current !== null) {
        window.clearTimeout(cashToastTimerRef.current);
      }
    };
  }, []);

  // Physical Drive-In Parking Bay & On-Foot Walk Service States
  const [parkedBay, setParkedBay] = useState<{
    type: 'GAS' | 'MECHANIC';
    id: string;
    name: string;
    brand?: string;
    specialty?: string;
  } | null>(null);
  const parkedBayRef = useRef<{
    type: 'GAS' | 'MECHANIC';
    id: string;
    name: string;
    brand?: string;
    specialty?: string;
  } | null>(null);

  const [walkInteractTarget, setWalkInteractTarget] = useState<{
    type: 'GAS' | 'MECHANIC' | 'BUS' | 'BANK' | 'POS_LADY' | 'CUSTOM_CAR' | 'MARKET_VENDOR' | 'POLICE_LASTMA';
    name: string;
    data?: any;
  } | null>(null);
  const walkInteractTargetRef = useRef<{
    type: 'GAS' | 'MECHANIC' | 'BUS' | 'BANK' | 'POS_LADY' | 'CUSTOM_CAR' | 'MARKET_VENDOR' | 'POLICE_LASTMA';
    name: string;
    data?: any;
  } | null>(null);

  const [isGasModalOpen, setIsGasModalOpen] = useState<boolean>(false);
  const [isMechanicModalOpen, setIsMechanicModalOpen] = useState<boolean>(false);
  const [isPoliceModalOpen, setIsPoliceModalOpen] = useState<boolean>(false);
  const [activePoliceCompound, setActivePoliceCompound] = useState<{
    id: string;
    name: string;
    insideOffice: boolean;
  } | null>(null);
  const [impoundFineDue, setImpoundFineDue] = useState<number>(0);
  const [impoundReason, setImpoundReason] = useState<string>('');
  const [hasRoadClearancePass, setHasRoadClearancePass] = useState<boolean>(false);
  const [activeMarketVendor, setActiveMarketVendor] = useState<{
    id: string;
    name: string;
    specialty: string;
  } | null>(null);

  const hideDrivingHud = Boolean(
    isPhoneOpen ||
      isOverlayOpen ||
      isGasModalOpen ||
      isMechanicModalOpen ||
      isPoliceModalOpen ||
      activeNpc ||
      activeCheckpointBribe ||
      activeMarketVendor
  );
  const hideDrivingHudRef = useRef<boolean>(false);

  useEffect(() => {
    hideDrivingHudRef.current = hideDrivingHud;
    if (hideDrivingHud) {
      setShowAlertsDrawer(false);
      setShowPassengersDrawer(false);
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      inputsRef.current.steerLeft = false;
      inputsRef.current.steerRight = false;
      inputsRef.current.isDraggingWheel = false;
      redReverseModeRef.current = false;
      setIsGasPressed(false);
      setIsBrakePressed(false);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
    }
  }, [hideDrivingHud]);

  // Gas Station, Mechanic Drive-In Compound & Roadside Shop Drive-In States
  const [activeGasStation, setActiveGasStation] = useState<GasStationBay | null>(null);
  const [activeMechanicCompound, setActiveMechanicCompound] = useState<{
    id: string;
    name: string;
    specialty: string;
    compoundZ: number;
  } | null>(null);
  const [activeShop, setActiveShop] = useState<RoadsideShop | null>(null);
  const [walkJoyVisual, setWalkJoyVisual] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const walkJoyRef = useRef<{ x: number; y: number; isDragging: boolean; startX: number; startY: number }>({
    x: 0,
    y: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
  });
  const activeGasStationRef = useRef<GasStationBay | null>(null);
  const activeMechanicCompoundRef = useRef<{
    id: string;
    name: string;
    specialty: string;
    compoundZ: number;
  } | null>(null);
  const [activeBrtStation, setActiveBrtStation] = useState<{
    id: string;
    name: string;
    subtitle: string;
    stationZ: number;
    activeBusCount: number;
  } | null>(null);
  const activeBrtStationRef = useRef<{
    id: string;
    name: string;
    subtitle: string;
    stationZ: number;
    activeBusCount: number;
  } | null>(null);
  const activeShopRef = useRef<RoadsideShop | null>(null);

  // HUD Telemetry
  const [hudSpeed, setHudSpeed] = useState<number>(0);
  const [hudRPM, setHudRPM] = useState<number>(0);
  const [hudHeat, setHudHeat] = useState<number>(gameState.bus.heat);
  const [hudFuel, setHudFuel] = useState<number>(gameState.bus.fuelPercent);
  const [hudHealth, setHudHealth] = useState<number>(Math.round(gameState.bus.durability ?? 100));
  const [hudComfort, setHudComfort] = useState<number>(gameState.bus.comfortMeter);
  const [currentDist, setCurrentDist] = useState<number>(0);
  const [activeJuncIndex, setActiveJuncIndex] = useState<number>(gameState.activeJunctionIndex || 0);
  const [streetTelemetry, setStreetTelemetry] = useState<StreetNavigationTelemetry | null>(null);
  const lastHudRef = useRef({
    speed: -1,
    rpm: -1,
    heat: -1,
    fuel: -1,
    health: -1,
    comfort: -1,
    dist: -1,
    juncIdx: -1,
    boarding: false,
  });

  // Start parked inside the Oshodi Danfo Bus Park (-19.5m Bay 02 center) when beginning a shift
  const initialLaneOffset = (gameState.distanceTraveledMeters || 0) < 10 ? -19.5 : 0;

  // Mutable Simulation & Physics References
  const simRef = useRef({
    speed: 0,
    heat: gameState.bus.heat,
    fuel: gameState.bus.fuelPercent,
    health: gameState.bus.durability ?? 100,
    comfort: gameState.bus.comfortMeter,
    laneOffset: initialLaneOffset,
    headingYaw: 0,
    distanceTraveled: gameState.distanceTraveledMeters || 0,
    targetDistance: gameState.targetDistanceMeters,
    steeringAngle: 0,
    doorState: (gameState.bus.doorState || 'CLOSED') as DoorState,
    isSteppedDown: false,
    activeJunctionIndex: gameState.activeJunctionIndex || 0,
    isBoarding: false,
    finished: false,
    busUpgrades: gameState.bus.upgrades,
  });

  const inputsRef = useRef({
    gas: false,
    brake: false,
    steerLeft: false,
    steerRight: false,
    gear: 'P' as GearPosition,
    isEngineRunning: false,
    turnSignal: 'OFF' as 'OFF' | 'LEFT' | 'RIGHT',
    hazardLights: false,
    wipersActive: false,
    gyroEnabled: false,
    isDraggingWheel: false,
  });

  const wheelCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const wheelElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    simRef.current.busUpgrades = gameState.bus.upgrades;
    simRef.current.targetDistance = gameState.targetDistanceMeters || 15000;
    simRef.current.distanceTraveled = gameState.distanceTraveledMeters || 0;
    if ((gameState.distanceTraveledMeters || 0) < 10) {
      simRef.current.laneOffset = -19.5;
      simRef.current.health = gameState.bus.durability ?? 100;
      setHudHealth(Math.round(simRef.current.health));
      inputsRef.current.isEngineRunning = false;
      inputsRef.current.gear = 'P';
      setIsEngineRunning(false);
      setGear('P');
      faresCollectedRef.current = 0;
      waybillEarningsRef.current = 0;
      passengersDeliveredRef.current = 0;
      fuelAndRepairsCostRef.current = 0;
      bribesSettledRef.current = 0;
      triggeredCheckpointsRef.current.clear();
      waybillOfferedStopsRef.current.clear();
      overrunProcessedRef.current.clear();
      alightedProcessedIdsRef.current.clear();
      credDropBufferRef.current = 0;
      pendingBootCargoRef.current = null;
      setBootCargoPrompt(null);
      terminalNotifiedRef.current = false;
      smokeWarnedRef.current = (simRef.current.health ?? 100) <= 30;
      activeCheckpointBribeRef.current = false;
      setActiveCheckpointBribe(null);
    }
    simRef.current.finished = false;
  }, [gameState.bus.upgrades, gameState.targetDistanceMeters]);

  useEffect(() => {
    if (
      typeof gameState.worldMinutes === 'number' &&
      Math.abs(gameState.worldMinutes - lastSyncedMinuteRef.current) > 2
    ) {
      worldMinutesRef.current = gameState.worldMinutes;
      lastSyncedMinuteRef.current = Math.floor(gameState.worldMinutes);
      lastSavedClockMinuteRef.current = Math.floor(gameState.worldMinutes);
    }
  }, [gameState.worldMinutes]);

  useEffect(() => {
    inputsRef.current.gear = gear;
    inputsRef.current.isEngineRunning = isEngineRunning;
    inputsRef.current.turnSignal = turnSignal;
    inputsRef.current.hazardLights = hazardLights;
    inputsRef.current.wipersActive = wipersActive;
    inputsRef.current.gyroEnabled = gyroEnabled;
    simRef.current.doorState = doorState;
    simRef.current.isSteppedDown = isSteppedDown;
  }, [gear, isEngineRunning, turnSignal, hazardLights, wipersActive, gyroEnabled, doorState, isSteppedDown]);

  const passengersCountRef = useRef<number>(gameState.bus.passengers?.length || 0);
  const luggageClaimedStopsRef = useRef<Record<string, boolean>>({});
  const gameStateRef = useRef<GameState>(gameState);
  const bootStateRef = useRef<'OPEN' | 'CLOSED'>(bootState);
  const pendingRefuelCostRef = useRef<number>(0);

  useEffect(() => {
    gameStateRef.current = gameState;
    passengersCountRef.current = gameState.bus.passengers?.length || 0;
  }, [gameState]);

  useEffect(() => {
    bootStateRef.current = bootState;
  }, [bootState]);

  // Initialize Three.js Engine on mount & connect live rear-view mirror + orthographic mini-map canvases
  useEffect(() => {
    if (!mountRef.current) return;
    let engine: ThreeDrivingEngine | null = null;
    try {
      engine = new ThreeDrivingEngine(mountRef.current, gameState.bus.id);
      engineRef.current = engine;
      engine.setMirrorCanvases(null, null, miniMapCanvasRef.current);
      engine.setVehicleAppearance(busColorHex, busStripeColorHex);
      setWebglInitError(null);
    } catch (err) {
      console.error('Failed to initialize 3D engine:', err);
      setWebglInitError('3D graphics could not start on this device. Tap Retry or reload.');
    }

    return () => {
      if (engine) {
        engine.dispose();
      }
      engineRef.current = null;
    };
  }, [gameState.bus.id]);

  // Keep custom paint synced cleanly
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setVehicleAppearance(busColorHex, busStripeColorHex);
    }
  }, [busColorHex, busStripeColorHex]);

  // Keep mini-map canvas synced if camera mode or step-down state changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMirrorCanvases(null, null, miniMapCanvasRef.current);
    }
  }, [cameraMode, isSteppedDown]);

  const toggleEngine = useCallback(() => {
    const nextState = !inputsRef.current.isEngineRunning;
    if (nextState && simRef.current.fuel <= 0) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      soundEngine.playEngineIgnition(false);
      addFeedMessage('⛽ OUT OF FUEL! Tank is empty (0%). Walk to a Fuel Station to refuel before starting!');
      return;
    }
    if (nextState && simRef.current.health <= 0) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      soundEngine.playEngineIgnition(false);
      addFeedMessage('🔧 ENGINE DAMAGED (0% HEALTH)! Tow or walk to a Mechanic Yard to overhaul engine before starting!');
      return;
    }
    setIsEngineRunning(nextState);
    inputsRef.current.isEngineRunning = nextState;
    soundEngine.playEngineIgnition(nextState);
    if (nextState) {
      setIsRefueling(false);
      if (gear === 'N' || gear === 'P' || inputsRef.current.gear === 'N' || inputsRef.current.gear === 'P') {
        setGear('D');
        inputsRef.current.gear = 'D';
      }
      addFeedMessage('🔑 ENGINE STARTED: Diesel engine cranked and idling smoothly!');
    } else {
      simRef.current.speed = 0;
      addFeedMessage('🛑 ENGINE OFF: Ignition cut. Vehicle locked until you crank the starter again.');
    }
  }, [gear, addFeedMessage]);

  const handleUseInventorySnack = useCallback(
    (itemId: string) => {
      const item = gameStateRef.current.inventory.find((i) => i.id === itemId && i.quantity > 0);
      if (!item) return;
      soundEngine.playCoin();
      setGameState((prev) => {
        const updatedInv = prev.inventory
          .map((i) => (i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i))
          .filter((i) => i.quantity > 0);
        const n = prev.needs;
        const isDrink = item.name.toLowerCase().includes('water') || item.name.toLowerCase().includes('drink');
        const nextNeeds = {
          ...n,
          hunger: Math.min(100, n.hunger + (isDrink ? 12 : 35)),
          energy: Math.min(100, n.energy + (isDrink ? 24 : 18)),
          fun: Math.min(100, n.fun + 10),
          hygiene: Math.min(100, n.hygiene + (isDrink ? 12 : 4)),
        };
        onUpdateSave?.({ needs: nextNeeds });
        return { ...prev, inventory: updatedInv, needs: nextNeeds };
      });
      triggerCashToast(0, `${item.icon} Enjoyed ${item.name}!`);
      addFeedMessage(`${item.icon} CONSUMED ${item.name}: Refreshed Hunger & Energy mid-shift!`);
    },
    [onUpdateSave, setGameState, triggerCashToast, addFeedMessage]
  );

  // AI Conductor Shouting Destinations Out the Door ("Maryland, next stop Idiroko & Anthony, enter!")
  const triggerConductorShout = useCallback(() => {
    const nextStop = gameState.junctions[simRef.current.activeJunctionIndex];
    const isOnOppositeSide = simRef.current.laneOffset > 1.5;
    const stopName = nextStop ? nextStop.name : 'CMS Marina';
    const followingStopName = nextStop
      ? isOnOppositeSide
        ? nextStop.oppositeNextStopName
        : nextStop.nextStopName
      : 'CMS Marina Waterfront';
    const pidginShouts = [
      `📢 "${stopName}! Next stop: ${followingStopName}! Enter with your change o!"`,
      `📢 "${stopName} straight ➔ ${followingStopName}! Smart people enter fast!"`,
      `📢 "Oya ${stopName} dey go ${followingStopName}! Hold your ₦200 change o!"`,
    ];
    const chosen = pidginShouts[Math.floor(Math.random() * pidginShouts.length)];
    setConductorShoutText(chosen);
    soundEngine.playHorn(false);
    addFeedMessage(`🗣️ CONDUCTOR SHOUTING: ${chosen}`);
    // Boost waiting commuters at upcoming stop when conductor shouts!
    setGameState((prev) => {
      const updated = prev.junctions.map((j, idx) =>
        idx === simRef.current.activeJunctionIndex && !j.cleared
          ? { ...j, waitingPassengersCount: Math.min(14, j.waitingPassengersCount + 2) }
          : j
      );
      return { ...prev, junctions: updated };
    });
    setTimeout(() => {
      setConductorShoutText('');
    }, 4200);
  }, [gameState.junctions, addFeedMessage, setGameState]);

  // Consumable Nitro Boost Canister Purchase (₦500 per canister)
  const handleBuyBoost = useCallback((count: number = 1) => {
    const costPer = 500;
    const totalCost = count * costPer;
    if (gameState.walletNaira < totalCost) {
      addFeedMessage(`⚠️ INSUFFICIENT NAIRA: Need ₦${totalCost.toLocaleString()} to purchase ${count} Nitro Boost Canister(s)!`);
      return false;
    }
    soundEngine.playCoin();
    triggerCashToast(-totalCost, `-₦${totalCost.toLocaleString()} Bought +${count} Boost Canister(s)`);
    setGameState((prev) => {
      const nextWallet = prev.walletNaira - totalCost;
      const nextBoosts = (prev.boostCanisters ?? 0) + count;
      onUpdateSave?.({ walletNaira: nextWallet, boostCanisters: nextBoosts });
      useDanfoStore.getState().buyBoostCanisters(count, costPer);
      return {
        ...prev,
        walletNaira: nextWallet,
        boostCanisters: nextBoosts,
      };
    });
    addFeedMessage(`⚡ BOUGHT +${count} NITRO BOOST CANISTER(S)! Total inventory: ${(gameState.boostCanisters ?? 0) + count}`);
    return true;
  }, [gameState.walletNaira, gameState.boostCanisters, onUpdateSave, addFeedMessage, triggerCashToast]);

  // Overtake / Nitro Boost Move (Consumes 1 Canister per activation)
  const triggerOvertakeBoost = useCallback(() => {
    if (boostTimerRef.current > 0.2) {
      return;
    }
    if (simRef.current.fuel < 3) {
      addFeedMessage('⛽ Fuel too low for Overtake Boost!');
      return;
    }
    if (simRef.current.health <= 0) {
      addFeedMessage('🔧 Engine broken (0% Health)! Visit a Mechanic Yard!');
      return;
    }
    if (!inputsRef.current.isEngineRunning) {
      addFeedMessage('🔑 Engine is OFF! Tap START ENGINE (or press K) before firing Boost!');
      return;
    }

    const curState = gameStateRef.current;
    const availableBoosts = curState.boostCanisters ?? 0;
    let remainingAfterFire = Math.max(0, availableBoosts - 1);

    if (availableBoosts <= 0) {
      if (curState.walletNaira >= 500) {
        addFeedMessage('⚡ 0 BOOSTS REMAINING: Auto-purchasing 1 Boost Canister for ₦500...');
        const bought = handleBuyBoost(1);
        if (!bought) return;
        // Consume the newly purchased canister immediately
        setGameState((prev) => {
          const next = Math.max(0, (prev.boostCanisters ?? 1) - 1);
          onUpdateSave?.({ boostCanisters: next });
          return { ...prev, boostCanisters: next };
        });
        useDanfoStore.getState().useBoostCanister();
        remainingAfterFire = 0;
      } else {
        addFeedMessage('⚠️ NO NITRO BOOST CANISTERS LEFT! Buy more for ₦500 at shops or tap +₦500 on HUD.');
        return;
      }
    } else {
      setGameState((prev) => {
        const next = Math.max(0, (prev.boostCanisters ?? 1) - 1);
        onUpdateSave?.({ boostCanisters: next });
        return { ...prev, boostCanisters: next };
      });
      useDanfoStore.getState().useBoostCanister();
    }

    if (inputsRef.current.gear === 'P' || inputsRef.current.gear === 'N' || inputsRef.current.gear === 'R') {
      setGear('D');
      inputsRef.current.gear = 'D';
    }
    inputsRef.current.brake = false;
    setIsBrakePressed(false);

    // Immediate Nitro surge launch so boost feels responsive from any speed
    simRef.current.speed = Math.max(simRef.current.speed + 24, 58);

    boostTimerRef.current = 4.0;
    setIsBoosting(true);
    howlerAudio.playBoostIgnite();
    soundEngine.playHorn(true);

    const pidginBoostQuotes = [
      `⚡ AGBAARA NITRO FIRED (${remainingAfterFire} left): "Comot for road! Danfo wan fly!" 🚌💨`,
      `⚡ AGBAARA NITRO FIRED (${remainingAfterFire} left): "No Condition Is Permanent! Hold your seat o!" 🔥`,
      `⚡ AGBAARA NITRO FIRED (${remainingAfterFire} left): "Clear road for Lagos King! Waka fast!" 🚀`,
    ];
    addFeedMessage(pidginBoostQuotes[Math.floor(Math.random() * pidginBoostQuotes.length)]);
  }, [onUpdateSave, addFeedMessage, handleBuyBoost]);

  const toggleDoor = () => {
    const nextDoor: DoorState = doorState === 'CLOSED' ? 'OPEN' : 'CLOSED';
    setDoorState(nextDoor); simRef.current.doorState = nextDoor;
    soundEngine.playDoorSlide(nextDoor === 'OPEN');
    if (nextDoor === 'OPEN') {
      addFeedMessage('🚪 PASSENGER DOOR OPENED: Sliding door rolled back for commuters!');
      if (simRef.current.speed > 15) {
        addFeedMessage('⚠️ WARNING: Close door before driving at high speed!');
      }
    } else {
      addFeedMessage('🚪 PASSENGER DOOR CLOSED: Latched securely! (CH-KLUNK)');
    }
  };

  const [isLookingBack, setIsLookingBack] = useState<boolean>(false);
  const isLookingBackRef = useRef<boolean>(false);

  const toggleLookBack = useCallback(() => {
    const next = !isLookingBackRef.current;
    isLookingBackRef.current = next;
    setIsLookingBack(next);
    if (next) {
      lookRef.current.yaw = Math.PI; // Look 180 degrees backwards into the passenger cabin
      addFeedMessage('👀 GLANCING BACK: Checking all seated commuters in the cabin!');
    } else {
      lookRef.current.yaw = 0; // Return to windshield view
      addFeedMessage('👀 LOOKING AHEAD: Eyes back on the road!');
    }
  }, [addFeedMessage]);

  // Strict camera mode switcher (Works both while Driving and in On-Foot Walk Mode!)
  const cycleCameraMode = useCallback(() => {
    if (isLookingBackRef.current) {
      isLookingBackRef.current = false;
      setIsLookingBack(false);
    }

    if (simRef.current.isSteppedDown) {
      addFeedMessage('👁️ Walk Mode: Immersive First-Person eye view active.');
      return;
    }

    const prev = cameraModeRef.current;
    let next: CameraViewMode = 'FIRST_PERSON';
    if (prev === 'FIRST_PERSON') next = 'CABIN_VIEW';
    else if (prev === 'CABIN_VIEW') next = 'THIRD_PERSON';
    else if (prev === 'THIRD_PERSON') next = 'TOP_DOWN';
    else if (prev === 'TOP_DOWN') next = 'ORBIT';
    else next = 'FIRST_PERSON';

    cameraModeRef.current = next;
    setCameraMode(next);

    // Reset look yaw/pitch so camera transitions cleanly without carry-over angles
    lookRef.current.yaw = 0;
    lookRef.current.pitch = 0;

    const labels: Record<string, string> = {
      FIRST_PERSON: '🎥 1ST PERSON (DR. DRIVING BUS DASH)',
      CABIN_VIEW: '🚌 CABIN INTERIOR (PASSENGER SEATS VIEW)',
      THIRD_PERSON: '🚗 3RD PERSON (CHASE CAM)',
      TOP_DOWN: '🦅 TOP-DOWN (BIRD EYE)',
      ORBIT: '🔄 360 FREE ORBIT',
    };
    addFeedMessage(`📷 CAMERA VIEW: ${labels[next] || next}`);
  }, [addFeedMessage]);

  const toggleStepDown = useCallback(() => {
    if (!simRef.current.isSteppedDown && simRef.current.speed > 14) {
      addFeedMessage('⚠️ Slow down before stepping out of the Danfo bus!');
      return;
    }
    const nextStep = !simRef.current.isSteppedDown;
    simRef.current.isSteppedDown = nextStep;
    setIsSteppedDown(nextStep);
    soundEngine.playDoorOpenClose();
    if (nextStep) {
      // Bring bus to a complete parked stop so it stays right beside the player
      simRef.current.speed = 0;
      setHudSpeed(0);
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      inputsRef.current.steerLeft = false;
      inputsRef.current.steerRight = false;
      setIsGasPressed(false);
      setIsBrakePressed(false);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      walkThirdPersonRef.current = false;
      setWalkThirdPerson(false);

      if (simRef.current.doorState === 'CLOSED') {
        setDoorState('OPEN');
        simRef.current.doorState = 'OPEN';
        soundEngine.playDoorSlide(true);
      }
      // Reset walk look angles so camera points ahead from eye level
      lookRef.current.yaw = 0;
      lookRef.current.pitch = -0.04;

      const currentDist = simRef.current.distanceTraveled;
      const nearJunction = gameState.junctions.find(
        (j) => Math.abs(j.distanceMarkerMeters - currentDist) <= 18
      );
      const nearGas = (gameState.gasStations || []).find(
        (g) => Math.abs(g.distanceMarkerMeters - currentDist) <= 22
      );
      const nearShop = (gameState.roadsideShops || []).find(
        (s) => Math.abs(s.distanceMarkerMeters - currentDist) <= 22
      );

      setActiveNpc(null);
      if (nearGas) {
        addFeedMessage(`🚶 ON FOOT AT ${nearGas.name.toUpperCase()}: Walk over to the fuel pumps to see the attendant!`);
      } else if (nearJunction) {
        addFeedMessage(`🚶 ON FOOT AT ${nearJunction.name.toUpperCase()}: Walk over to the shelter to talk to commuters!`);
      } else {
        addFeedMessage('🚶 ON FOOT: Stepped out into compound! Use WASD or joystick to walk up to NPCs or back to your bus.');
      }
    } else {
      // RE-ENTERING DRIVER SEAT: driver turns on ignition to roll out!
      setActiveNpc(null);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      setDoorState('CLOSED');
      simRef.current.doorState = 'CLOSED';
      soundEngine.playDoorSlide(false);
      const hasFuel = simRef.current.fuel > 0;
      const isHealthy = simRef.current.health > 0;
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      lookRef.current.yaw = 0;
      lookRef.current.pitch = 0;
      addFeedMessage(
        !hasFuel
          ? '⛽ OUT OF FUEL: Back in driver seat, but tank is empty (0%)! Refuel before driving.'
          : !isHealthy
          ? '🔧 ENGINE DEAD (0% Health): Back in seat, repair engine at Mechanic before starting.'
          : inputsRef.current.isEngineRunning
          ? '🚌 BACK IN DRIVER SEAT: Engine idling, ready to roll!'
          : '🚌 BACK IN DRIVER SEAT: Tap 🔑 START ENGINE (or press K) to crank the engine!'
      );
    }
  }, [gameState.junctions, gameState.gasStations, gameState.roadsideShops, addFeedMessage]);

  // Walk Mode Virtual Analog Joystick Handlers (Uses pad center so tapping arrows OR dragging works!)
  const updateWalkJoystickFromClient = (clientX: number, clientY: number, centerX: number, centerY: number) => {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const maxRadius = 38;
    const dist = Math.hypot(dx, dy);
    if (dist < 2) {
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      return;
    }
    const clampedDist = Math.min(maxRadius, Math.max(16, dist));
    const angle = Math.atan2(dy, dx);
    const clampedX = Math.cos(angle) * clampedDist;
    const clampedY = Math.sin(angle) * clampedDist;

    walkJoyRef.current.x = clampedX / maxRadius;
    walkJoyRef.current.y = clampedY / maxRadius;
    setWalkJoyVisual({ x: clampedX, y: clampedY });
  };

  const handleWalkJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    walkJoyRef.current.isDragging = true;
    walkJoyRef.current.startX = cx;
    walkJoyRef.current.startY = cy;
    updateWalkJoystickFromClient(e.clientX, e.clientY, cx, cy);
  };

  const handleWalkJoyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!walkJoyRef.current.isDragging) return;
    e.stopPropagation();
    updateWalkJoystickFromClient(e.clientX, e.clientY, walkJoyRef.current.startX, walkJoyRef.current.startY);
  };

  const handleWalkJoyPointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e) {
      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
    walkJoyRef.current.isDragging = false;
    walkJoyRef.current.x = 0;
    walkJoyRef.current.y = 0;
    setWalkJoyVisual({ x: 0, y: 0 });
  };

  // Rear Boot (Luggage Trunk) Door Toggle — Opens outwards!
  const toggleBoot = () => {
    const nextBoot = bootState === 'CLOSED' ? 'OPEN' : 'CLOSED';
    setBootState(nextBoot);
    soundEngine.playBootDoorSound(nextBoot === 'OPEN');
    if (nextBoot === 'OPEN') {
      const currentDist = simRef.current.distanceTraveled;
      const nearJ = gameState.junctions.find((j) => Math.abs(j.distanceMarkerMeters - currentDist) <= 28);
      if (nearJ && !luggageClaimedStopsRef.current[nearJ.uid] && (gameState.bus.passengers?.length || 0) > 0) {
        luggageClaimedStopsRef.current[nearJ.uid] = true;
        const luggageFee = 300;
        soundEngine.playCoin();
        triggerCashToast(luggageFee, `+₦${luggageFee} Market Load Fee!`);
        setGameState((prev) => {
          const nextWallet = prev.walletNaira + luggageFee;
          onUpdateSave?.({ walletNaira: nextWallet });
          return {
            ...prev,
            walletNaira: nextWallet,
            conductor: {
              ...prev.conductor,
              collectedCash: prev.conductor.collectedCash + luggageFee,
            },
          };
        });
        addFeedMessage(`🧳 BOOT SWUNG OUTWARDS: Loaded passenger market bags at ${nearJ.name} (+₦${luggageFee} luggage fee).`);
      } else {
        addFeedMessage('🧳 BOOT OPENED OUTWARDS: Rear trunk lid swung open!');
      }
    } else {
      addFeedMessage('🧳 BOOT CLOSED: Rear trunk lid latched shut securely! (KPA-CHUCK)');
    }
  };

  // Absolute Change Settlement for a passenger who handed a big note
  const handleGivePassengerChange = useCallback(
    (passengerId: string) => {
      const currentPassengers = gameStateRef.current.bus.passengers || [];
      const target = currentPassengers.find((p) => p.id === passengerId && !p.paid);
      if (!target) return;

      const changeNeeded = Math.round(target.changeNeeded || 0);
      const amountTendered = Math.round(target.amountTendered || target.fare);
      const fare = Math.round(target.fare);

      if (gameStateRef.current.walletNaira < changeNeeded) {
        addFeedMessage(
          `⚠️ SHORT CHANGE FLOAT: Need ₦${changeNeeded.toLocaleString()} cash in wallet to break ${target.name}'s ₦${amountTendered.toLocaleString()} note!`
        );
        return;
      }

      soundEngine.playCoin();
      faresCollectedRef.current += fare;
      triggerCashToast(
        fare,
        `+₦${fare.toLocaleString()} Settled (₦${amountTendered.toLocaleString()} - ₦${changeNeeded.toLocaleString()} chg)`
      );

      setGameState((prev) => {
        const nextWallet = prev.walletNaira + amountTendered - changeNeeded;
        onUpdateSave?.({ walletNaira: nextWallet });
        return {
          ...prev,
          walletNaira: nextWallet,
          bus: {
            ...prev.bus,
            passengers: (prev.bus.passengers || []).map((p) =>
              p.id === passengerId ? { ...p, paid: true, changeGiven: changeNeeded } : p
            ),
          },
          conductor: {
            ...prev.conductor,
            collectedCash: prev.conductor.collectedCash + fare,
          },
        };
      });
      addFeedMessage(
        `🪙 EXACT CHANGE GIVEN: Took ₦${amountTendered.toLocaleString()} from ${target.name}, returned ₦${changeNeeded.toLocaleString()} change (+₦${fare.toLocaleString()} net fare)!`
      );
    },
    [onUpdateSave, addFeedMessage, triggerCashToast, setGameState]
  );

  // Absolute Fare Collection for all unpaid passengers on board (exact fares + affordable change)
  const handleCollectFares = useCallback(() => {
    const currentPassengers = gameStateRef.current.bus.passengers || [];
    if (currentPassengers.length === 0) {
      addFeedMessage('🚌 BUS IS EMPTY (0/14): Drive to a bus stop and open the sliding door (O) to load passengers first!');
      return;
    }
    const unpaidPassengers = currentPassengers.filter((p) => !p.paid);
    if (unpaidPassengers.length === 0) {
      addFeedMessage(`✅ ALL FARES PAID: All ${currentPassengers.length}/${gameStateRef.current.bus.capacity || 14} passengers have paid!`);
      return;
    }

    let runningWallet = gameStateRef.current.walletNaira;
    let totalFareCollected = 0;
    let settledCount = 0;
    let skippedForFloat = 0;
    const settledIds = new Set<string>();

    for (const p of unpaidPassengers) {
      const chg = Math.round(p.changeNeeded || 0);
      const tendered = Math.round(p.amountTendered || p.fare);
      const fare = Math.round(p.fare);
      if (chg === 0 || runningWallet >= chg) {
        runningWallet = runningWallet + tendered - chg;
        totalFareCollected += fare;
        settledCount++;
        settledIds.add(p.id);
      } else {
        skippedForFloat++;
      }
    }

    if (settledCount === 0) {
      addFeedMessage(`⚠️ SHORT FLOAT: Need more pocket cash to balance big notes for ${skippedForFloat} passenger(s)!`);
      return;
    }

    soundEngine.playCoin();
    faresCollectedRef.current += totalFareCollected;
    triggerCashToast(totalFareCollected, `+₦${totalFareCollected.toLocaleString()} Fares Settled!`);
    setGameState((prev) => {
      const nextWallet = prev.walletNaira + totalFareCollected;
      onUpdateSave?.({ walletNaira: nextWallet });
      return {
        ...prev,
        walletNaira: nextWallet,
        bus: {
          ...prev.bus,
          passengers: (prev.bus.passengers || []).map((p) =>
            settledIds.has(p.id) ? { ...p, paid: true, changeGiven: p.changeNeeded } : p
          ),
        },
        conductor: {
          ...prev.conductor,
          collectedCash: prev.conductor.collectedCash + totalFareCollected,
        },
      };
    });
    addFeedMessage(
      skippedForFloat > 0
        ? `💵 COLLECTED ₦${totalFareCollected.toLocaleString()} from ${settledCount} passenger(s) (${skippedForFloat} awaiting bigger change float).`
        : `💵 COLLECTED ₦${totalFareCollected.toLocaleString()} from ${settledCount} passenger(s)! Exact cash balanced.`
    );
  }, [onUpdateSave, addFeedMessage, triggerCashToast, setGameState]);

  // Gas Station Drive-In Fill Up
  const handleFillGas = (full: boolean = true) => {
    const litersNeeded = full ? Math.round((100 - simRef.current.fuel) * 0.7) : 15;
    const pricePerLiter = activeGasStation?.fuelPricePerLiter || 950;
    const totalCost = litersNeeded * pricePerLiter;

    if (gameState.walletNaira < totalCost) {
      addFeedMessage(`⚠️ Need ₦${totalCost.toLocaleString()} to fill ${litersNeeded}L diesel!`);
      return;
    }

    soundEngine.playCoin();
    soundEngine.playSplash();
    fuelAndRepairsCostRef.current += totalCost;
    simRef.current.fuel = full ? 100 : Math.min(100, simRef.current.fuel + 35);
    setHudFuel(simRef.current.fuel);

    setGameState((prev) => {
      const nextWallet = prev.walletNaira - totalCost;
      onUpdateSave?.({ walletNaira: nextWallet });
      return {
        ...prev,
        walletNaira: nextWallet,
        bus: {
          ...prev.bus,
          fuelPercent: simRef.current.fuel,
        },
      };
    });

    addFeedMessage(`⛽ PUMP DISPENSED: +${litersNeeded}L diesel filled! Paid ₦${totalCost.toLocaleString()}. Tank is full!`);
    setActiveGasStation(null);
  };

  // Roadside Shop Purchase
  const handleBuyShopItem = (item: { id: string; name: string; price: number; icon: string; description: string; category: any }) => {
    if (gameState.walletNaira < item.price) {
      addFeedMessage(`⚠️ Need ₦${item.price.toLocaleString()} to purchase ${item.name}!`);
      return;
    }
    soundEngine.playCoin();
    setGameState((prev) => {
      const existing = prev.inventory.find((i) => i.id === item.id);
      let updatedInv;
      if (existing) {
        updatedInv = prev.inventory.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        updatedInv = [...prev.inventory, {
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: 1,
          icon: item.icon,
          description: item.description,
          effect: item.category === 'MEAL' ? '+40 Stamina' : item.category === 'GROCERY' ? 'Cook at home' : 'Vehicle part',
        }];
      }
      const nextWallet = prev.walletNaira - item.price;
      const nextBoosts = item.id === 'item-boost-canister' ? (prev.boostCanisters ?? 0) + 1 : prev.boostCanisters;
      onUpdateSave?.({ walletNaira: nextWallet, boostCanisters: nextBoosts });
      if (item.id === 'item-boost-canister') {
        useDanfoStore.getState().buyBoostCanisters(1, item.price);
      }
      return {
        ...prev,
        walletNaira: nextWallet,
        boostCanisters: nextBoosts,
        inventory: updatedInv,
      };
    });
    addFeedMessage(`🛍️ BOUGHT ${item.name}: ₦${item.price.toLocaleString()} paid! Stashed in Inventory.`);
  };

  const handleHorn = useCallback(() => {
    const isMusical = gameState.bus.upgrades.musicalHorn;
    soundEngine.playHorn(isMusical);
    engineRef.current?.triggerHornPanic();
    addFeedMessage(isMusical ? '🎶 3-TONE FANFARE: Pon-Pon-Pon!' : '📯 HORN: PON-PON!');
  }, [gameState.bus.upgrades.musicalHorn, addFeedMessage]);

  const toggleHazards = () => {
    const next = !hazardLights;
    setHazardLights(next);
    addFeedMessage(next ? '🚨 HAZARDS ON: Dual blinkers flashing' : 'Hazards off');
  };

  const triggerTurnSignal = (dir: 'LEFT' | 'RIGHT') => {
    setTurnSignal((prev) => (prev === dir ? 'OFF' : dir));
  };

  const toggleWipers = () => {
    const next = !wipersActive;
    setWipersActive(next);
    addFeedMessage(next ? '🌧️ WIPERS ON: Windshield cleared' : 'Wipers off');
  };

  // Gyroscope tilt
  useEffect(() => {
    if (!gyroEnabled || isSteppedDown) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null) {
        const clampedGamma = Math.max(-45, Math.min(45, e.gamma));
        const wheelEquivalent = (clampedGamma / 45) * 115;
        simRef.current.steeringAngle = wheelEquivalent;
        setWheelVisualAngle(wheelEquivalent);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [gyroEnabled, isSteppedDown]);

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gyroEnabled || isSteppedDown) return;
    e.stopPropagation();
    inputsRef.current.isDraggingWheel = true;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}

    const el = e.currentTarget as HTMLDivElement;
    if (el) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      wheelCenterRef.current = { x: cx, y: cy };
      const ptrAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      wheelDragRef.current = {
        startPointerAngle: ptrAngle,
        startSteeringAngle: simRef.current.steeringAngle,
      };
      steerPadRef.current = {
        isDragging: true,
        startX: e.clientX,
        startAngle: simRef.current.steeringAngle,
      };
    }
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!inputsRef.current.isDraggingWheel || gyroEnabled || isSteppedDown) return;
    e.stopPropagation();
    const dx = e.clientX - wheelCenterRef.current.x;
    const dy = e.clientY - wheelCenterRef.current.y;
    const distFromCenter = Math.hypot(dx, dy);

    let clamped = simRef.current.steeringAngle;
    if (distFromCenter > 16) {
      const ptrAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      let deltaAngle = ptrAngle - wheelDragRef.current.startPointerAngle;
      while (deltaAngle > 180) deltaAngle -= 360;
      while (deltaAngle < -180) deltaAngle += 360;
      clamped = Math.max(-135, Math.min(135, wheelDragRef.current.startSteeringAngle + deltaAngle * 0.78));
    } else {
      const horizDelta = e.clientX - steerPadRef.current.startX;
      clamped = Math.max(-135, Math.min(135, steerPadRef.current.startAngle + horizDelta * 1.1));
    }

    simRef.current.steeringAngle = clamped;
    if (wheelElementRef.current) {
      wheelElementRef.current.style.transform = `rotate(${clamped.toFixed(1)}deg)`;
    }
  };

  const handleWheelPointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e) {
      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
    inputsRef.current.isDraggingWheel = false;
    steerPadRef.current.isDragging = false;
  };

  // Keyboard controls (Supports Driving Mode, Zuuks Engine Toggle 'E'/'K', Overtake Boost 'Shift', and Walk Mode 'F')
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Key 'E' interacts with nearby NPCs when in Walk Mode, or toggles Engine / Walk Mode when driving
      if (e.key === 'e' || e.key === 'E') {
        if (simRef.current.isSteppedDown) {
          const target = walkInteractTargetRef.current;
          if (target?.type === 'BANK') {
            onOpenPosOrBank?.('BANK_HALL');
            return;
          } else if (target?.type === 'POS_LADY') {
            onOpenPosOrBank?.('POS_KIOSK');
            return;
          } else if (target?.type === 'GAS') {
            setIsGasModalOpen(true);
            return;
          } else if (target?.type === 'MECHANIC') {
            setIsMechanicModalOpen(true);
            return;
          } else if (target?.type === 'MARKET_VENDOR') {
            setActiveMarketVendor(target.data);
            return;
          } else if (target?.type === 'POLICE_LASTMA') {
            setIsPoliceModalOpen(true);
            return;
          } else if (target?.type === 'BUS') {
            toggleStepDown();
            return;
          }
          toggleStepDown();
          return;
        }

        if (!inputsRef.current.isEngineRunning && !simRef.current.isSteppedDown) {
          toggleEngine();
        } else {
          toggleStepDown();
        }
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        toggleStepDown();
        return;
      }

      // ON-FOOT WALKING KEYBOARD CONTROLS (WASD / Arrow Keys)
      if (simRef.current.isSteppedDown) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          walkJoyRef.current.y = -1;
          setWalkJoyVisual((v) => ({ ...v, y: -28 }));
        }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          walkJoyRef.current.y = 1;
          setWalkJoyVisual((v) => ({ ...v, y: 28 }));
        }
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          walkJoyRef.current.x = -1;
          setWalkJoyVisual((v) => ({ ...v, x: -28 }));
        }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          walkJoyRef.current.x = 1;
          setWalkJoyVisual((v) => ({ ...v, x: 28 }));
        }
        if (e.key === 'v' || e.key === 'V') cycleCameraMode();
        if (e.key === 'o' || e.key === 'O') toggleDoor();
        if (e.key === 'b' || e.key === 'B') toggleBoot();
        if (e.key === 'p' || e.key === 'P') onOpenPhone();
        if (e.key === 'i' || e.key === 'I') onOpenInventory();
        return;
      }

      // Toggle / Start Engine Ignition (Key K or X)
      if (e.key === 'k' || e.key === 'K' || e.key === 'x' || e.key === 'X') {
        toggleEngine();
        return;
      }

      // Overtake / Boost Move (Shift Key)
      if (e.key === 'Shift') {
        triggerOvertakeBoost();
        return;
      }

      // NATURAL DRIVING ACCELERATOR, BRAKE & RESPONSIVE REVERSE INPUTS
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (simRef.current.fuel <= 0) {
          inputsRef.current.gas = false;
          setIsGasPressed(false);
          addFeedMessage('⛽ OUT OF FUEL! Vehicle stalled at 0% — refuel at a Gas Station!');
          return;
        }
        if (simRef.current.health <= 0) {
          inputsRef.current.gas = false;
          setIsGasPressed(false);
          addFeedMessage('🔧 ENGINE DEAD (0% Health)! Visit a Mechanic Yard to repair!');
          return;
        }
        if (!inputsRef.current.isEngineRunning) {
          inputsRef.current.gas = false;
          setIsGasPressed(false);
          soundEngine.playEngineIgnition(false);
          addFeedMessage('🔑 ENGINE IS OFF! Tap START ENGINE (or press K) first before pressing Gas!');
          return;
        }
        redReverseModeRef.current = false;
        if (inputsRef.current.gear === 'R' || inputsRef.current.gear === 'N' || inputsRef.current.gear === 'P') {
          setGear('D');
          inputsRef.current.gear = 'D';
        }
        inputsRef.current.gas = true;
        setIsGasPressed(true);
        inputsRef.current.brake = false;
        setIsBrakePressed(false);
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (!inputsRef.current.isEngineRunning || simRef.current.fuel <= 0) {
          inputsRef.current.brake = true;
          setIsBrakePressed(true);
          addFeedMessage(
            simRef.current.fuel <= 0
              ? '⛽ OUT OF FUEL! Tank is empty (0%)!'
              : '🔑 ENGINE IS OFF! Turn on the engine (K / E) before driving.'
          );
          return;
        }
        if (inputsRef.current.gear === 'R') {
          inputsRef.current.brake = false;
          setIsBrakePressed(false);
          inputsRef.current.gas = true;
          setIsGasPressed(true);
        } else if (simRef.current.speed <= 2.5) {
          setGear('R');
          inputsRef.current.gear = 'R';
          inputsRef.current.brake = false;
          setIsBrakePressed(false);
          inputsRef.current.gas = true;
          setIsGasPressed(true);
          soundEngine.playReverseGearEngaged();
          soundEngine.playReverseBeep();
        } else {
          redReverseModeRef.current = true;
          inputsRef.current.brake = true;
          setIsBrakePressed(true);
          inputsRef.current.gas = false;
          setIsGasPressed(false);
          soundEngine.playAirBrakeHiss();
        }
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputsRef.current.steerLeft = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputsRef.current.steerRight = true;
      }
      if (e.key === 'g' || e.key === 'G') {
        if (!inputsRef.current.isEngineRunning) {
          addFeedMessage('🔑 Engine is OFF! Start the engine (E / K) to engage gear and move.');
        }
        setGear((prev) => (prev === 'D' ? 'R' : prev === 'R' ? 'N' : 'D'));
      }
      if (e.key === 'r' || e.key === 'R') {
        setGear('R');
        inputsRef.current.gear = 'R';
        soundEngine.playReverseGearEngaged();
        soundEngine.playReverseBeep();
        addFeedMessage('🔄 REVERSE ENGAGED: Smooth mechanical gear whine active.');
      }
      if (e.key === 'n' || e.key === 'N') {
        setGear('N');
        inputsRef.current.gear = 'N';
      }
      if (e.key === ' ') handleHorn();
      if (e.key === 'h' || e.key === 'H' || e.key === 'u' || e.key === 'U') {
        setIsDashHidden((prev) => {
          const nextVal = !prev;
          isDashHiddenRef.current = nextVal;
          addFeedMessage(nextVal ? '👁️ HUD MODE: Clean Windshield View' : '🎛️ DASHBOARD RESTORED');
          return nextVal;
        });
      }
      if (e.key === 'o' || e.key === 'O') toggleDoor();
      if (e.key === 'b' || e.key === 'B') toggleBoot();
      if (e.key === 'p' || e.key === 'P') onOpenPhone();
      if (e.key === 'i' || e.key === 'I') onOpenInventory();
      if (e.key === 'q' || e.key === 'Q') {
        triggerConductorShout();
        onConductorAction('CALLING');
      }
      if (e.key === 'c' || e.key === 'C') {
        if (cameraModeRef.current === 'FIRST_PERSON') {
          toggleLookBack();
        } else {
          handleCollectFares();
        }
      }
      if (e.key === 'l' || e.key === 'L') toggleLookBack();
      if (e.key === 'v' || e.key === 'V') cycleCameraMode();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputsRef.current.gas = false;
        setIsGasPressed(false);
        if (walkJoyRef.current.y < 0) {
          walkJoyRef.current.y = 0;
          setWalkJoyVisual((v) => ({ ...v, y: 0 }));
        }
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        redReverseModeRef.current = false;
        inputsRef.current.brake = false;
        setIsBrakePressed(false);
        if (inputsRef.current.gear === 'R') {
          inputsRef.current.gas = false;
          setIsGasPressed(false);
        }
        if (walkJoyRef.current.y > 0) {
          walkJoyRef.current.y = 0;
          setWalkJoyVisual((v) => ({ ...v, y: 0 }));
        }
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputsRef.current.steerLeft = false;
        if (walkJoyRef.current.x < 0) {
          walkJoyRef.current.x = 0;
          setWalkJoyVisual((v) => ({ ...v, x: 0 }));
        }
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputsRef.current.steerRight = false;
        if (walkJoyRef.current.x > 0) {
          walkJoyRef.current.x = 0;
          setWalkJoyVisual((v) => ({ ...v, x: 0 }));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleHorn, onConductorAction, onOpenPhone, onOpenInventory, cycleCameraMode, toggleEngine, toggleDoor, toggleBoot, toggleStepDown, handleCollectFares, triggerOvertakeBoost]);

  // Main 60 FPS RequestAnimationFrame Physics Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    let telemetryAcc = 0;
    let boardingTimer = 0;
    let reverseBeepTimer = 0;

    const loop = (currTime: number) => {
      if (hideDrivingHudRef.current) {
        lastTime = currTime;
        animId = requestAnimationFrame(loop);
        return;
      }
      const rawDt = (currTime - lastTime) / 1000;
      const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.1) : 0.016;
      lastTime = currTime;
      telemetryAcc += dt;
      if (collisionDamageCooldownRef.current > 0) {
        collisionDamageCooldownRef.current = Math.max(0, collisionDamageCooldownRef.current - dt);
      }

      // Advance live Lagos world clock (~1.5 in-game mins per real second so driver can drive morning till night!)
      worldMinutesRef.current += dt * 1.5;
      if (worldMinutesRef.current >= 1440) {
        worldMinutesRef.current -= 1440;
      }

      const sim = simRef.current;
      const inp = inputsRef.current;
      const currentGameState = gameStateRef.current;

      // NaN safety guards to prevent physics blowups or crashes over long sessions
      if (!Number.isFinite(sim.speed)) sim.speed = 0;
      if (!Number.isFinite(sim.distanceTraveled)) sim.distanceTraveled = 0;
      if (!Number.isFinite(sim.laneOffset)) sim.laneOffset = 0;
      if (!Number.isFinite(sim.headingYaw)) sim.headingYaw = 0;
      if (!Number.isFinite(sim.fuel)) sim.fuel = 0;
      if (!Number.isFinite(sim.health)) sim.health = 100;

      // 1. Smooth Damped Steering Wheel Input & Natural Self-Centering Spring
      const steerSpeed = sim.speed > 55 ? 115 : (sim.speed < 18 ? 165 : 135);
      if (inp.steerLeft) {
        sim.steeringAngle = Math.max(-135, sim.steeringAngle - steerSpeed * dt);
      } else if (inp.steerRight) {
        sim.steeringAngle = Math.min(135, sim.steeringAngle + steerSpeed * dt);
      } else if (!inp.isDraggingWheel && !inp.gyroEnabled) {
        sim.steeringAngle = THREE.MathUtils.damp(sim.steeringAngle, 0, 6.5, dt);
        if (Math.abs(sim.steeringAngle) < 0.25) sim.steeringAngle = 0;
      }
      // Update Steering Wheel & Portrait Steering Knob DOM directly at 60 FPS
      if (wheelElementRef.current) {
        wheelElementRef.current.style.transform = `rotate(${sim.steeringAngle.toFixed(1)}deg)`;
      }
      if (steerKnobRef.current) {
        const offsetPx = Math.max(-28, Math.min(28, (sim.steeringAngle / 135) * 28));
        steerKnobRef.current.style.transform = `translateX(${offsetPx.toFixed(1)}px)`;
      }
      const steerFactor = sim.steeringAngle / 100;

      // 2. Acceleration, Overtake Boost & Strict Engine-Off / Fuel / Health Lockout Physics
      if (boostTimerRef.current > 0) {
        boostTimerRef.current = Math.max(0, boostTimerRef.current - dt);
        if (boostTimerRef.current === 0) {
          setIsBoosting(false);
        }
      }
      const needsFatigued =
        (currentGameState.needs?.energy ?? 100) <= 10 ||
        (currentGameState.needs?.hunger ?? 100) <= 10;
      const fatigueMult = needsFatigued ? 0.72 : 1.0;
      const boostAddSpeed = boostTimerRef.current > 0 && !needsFatigued ? 38 : 0;
      const boostAccelMult = boostTimerRef.current > 0 && !needsFatigued ? 2.6 : 1.0;
      const inOshodiMarket = engineRef.current ? engineRef.current.isInOshodiMarket() : false;
      const busTopSpeed = Math.max(70, currentGameState.bus.maxSpeed || 85) * fatigueMult;
      const busBaseAccel = Math.max(20, (currentGameState.bus.acceleration || 18) * 1.45);
      const effectiveMaxForwardSpeed = inOshodiMarket ? 26 : (busTopSpeed + boostAddSpeed);

      if (!inp.isEngineRunning || sim.fuel <= 0 || sim.health <= 0 || sim.isSteppedDown || activeCheckpointBribeRef.current) {
        // STRICT ENGINE-OFF / ZERO-FUEL / DEAD-ENGINE / CHECKPOINT / STEPPED-DOWN LOCKOUT
        if (sim.fuel <= 0 && inp.isEngineRunning) {
          sim.fuel = 0;
          inp.isEngineRunning = false;
          inp.gas = false;
          boostTimerRef.current = 0;
          setIsEngineRunning(false);
          setIsGasPressed(false);
          setIsBoosting(false);
          setHudFuel(0);
          soundEngine.playEngineIgnition(false);
          triggerCashToast(0, '⛽ OUT OF FUEL! Vehicle Stalled!');
          addFeedMessage('⛽ OUT OF FUEL! Your fuel finished and the vehicle has stopped!');
        }
        if (sim.health <= 0 && inp.isEngineRunning) {
          sim.health = 0;
          inp.isEngineRunning = false;
          inp.gas = false;
          boostTimerRef.current = 0;
          setIsEngineRunning(false);
          setIsGasPressed(false);
          setIsBoosting(false);
          setHudHealth(0);
          soundEngine.playEngineIgnition(false);
          triggerCashToast(0, '🔧 ENGINE DEAD (0% HEALTH)!');
          addFeedMessage('🔧 VEHICLE HEALTH 0%! Engine died from heavy damage — repair at a Mechanic!');
        }
        sim.speed = Math.max(0, sim.speed - 85 * dt);
        if (sim.speed < 0.3) sim.speed = 0;
      } else {
        // Idle fuel consumption whenever diesel engine is running
        sim.fuel = Math.max(0, sim.fuel - 0.035 * dt);

        // Smart Portrait Red Pedal / Down Key: brake smoothly while rolling forward, auto-engage Reverse once nearly stopped
        if (redReverseModeRef.current && sim.speed <= 3.0 && inp.gear !== 'R') {
          inp.brake = false;
          inp.gear = 'R';
          inp.gas = true;
          setGear('R');
          setIsBrakePressed(false);
          setIsGasPressed(true);
          soundEngine.playReverseGearEngaged();
          soundEngine.playReverseBeep();
        }

        if (inp.brake) {
          // Responsive braking brings bus to an immediate, clean stop without sliding
          sim.speed = Math.max(0, sim.speed - 115 * dt);
          if (sim.speed < 0.2) sim.speed = 0;
          sim.comfort = Math.max(20, sim.comfort - 4 * dt);
        } else if (inp.gear === 'D') {
          if (inp.gas || boostTimerRef.current > 0) {
            const lowEndTorque = sim.speed < 24 ? 1.5 : 1.0;
            sim.speed = Math.min(
              effectiveMaxForwardSpeed,
              sim.speed + busBaseAccel * lowEndTorque * boostAccelMult * dt
            );
            sim.heat = Math.min(100, sim.heat + (boostTimerRef.current > 0 ? 5.2 : 2.3) * dt);
            sim.fuel = Math.max(0, sim.fuel - (boostTimerRef.current > 0 ? 0.62 : 0.32) * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 8.5 * dt);
          }
        } else if (inp.gear === 'R') {
          if (inp.gas) {
            const reverseLowEndTorque = sim.speed < 12 ? 1.45 : 1.0;
            sim.speed = Math.min(36, sim.speed + 42 * reverseLowEndTorque * dt);
            sim.fuel = Math.max(0, sim.fuel - 0.25 * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 28 * dt);
          }
        } else if (inp.gear === 'L') {
          if (inp.gas) {
            sim.speed = Math.min(48, sim.speed + 38 * dt);
            sim.heat = Math.min(100, sim.heat + 4.5 * dt);
            sim.fuel = Math.max(0, sim.fuel - 0.38 * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 18 * dt);
          }
        } else if (inp.gear === 'N') {
          sim.speed = Math.max(0, sim.speed - 10 * dt);
        } else if (inp.gear === 'P') {
          sim.speed = 0;
        }

        if (sim.fuel <= 0) {
          sim.fuel = 0;
          inp.isEngineRunning = false;
          inp.gas = false;
          boostTimerRef.current = 0;
          setIsEngineRunning(false);
          setIsGasPressed(false);
          setIsBoosting(false);
          setHudFuel(0);
          soundEngine.playEngineIgnition(false);
          triggerCashToast(0, '⛽ OUT OF FUEL! Vehicle Stalled!');
          addFeedMessage('⛽ OUT OF FUEL! Your fuel finished and the vehicle has stopped!');
        }
      }

      // Radiator cooling
      const fanMult = sim.busUpgrades.dualRadiatorFan ? 1.6 : 1.0;
      if (sim.speed < 8) {
        if (inp.isEngineRunning) sim.heat = Math.min(100, sim.heat + 1.8 * dt);
      } else {
        sim.heat = Math.max(10, sim.heat - 4.5 * fanMult * dt);
      }

      // Smooth Arcade Driving Kinematics + Lateral Responsiveness
      if (sim.isSteppedDown) {
        sim.speed = 0;
      } else if (sim.speed > 0.05) {
        const speedMps = (sim.speed * 1000) / 3600;
        const isReversing = inp.gear === 'R';
        const wheelbase = 3.5;
        const handlingMult = 0.85 + (currentGameState.bus.handling || 0.65) * 0.45;

        if (isReversing) {
          const steerAngleRad = steerFactor * 0.44;
          if (speedMps > 0.05) {
            const yawRate = (speedMps / wheelbase) * Math.sin(steerAngleRad) * 1.45 * handlingMult;
            sim.headingYaw += yawRate * dt;
          }
          if (Math.abs(steerFactor) < 0.04) {
            if (Math.abs(sim.headingYaw) < 0.14) {
              sim.headingYaw = THREE.MathUtils.damp(sim.headingYaw, 0, 1.2, dt);
              if (Math.abs(sim.headingYaw) < 0.002) sim.headingYaw = 0;
            }
          }
          while (sim.headingYaw > Math.PI) sim.headingYaw -= Math.PI * 2;
          while (sim.headingYaw < -Math.PI) sim.headingYaw += Math.PI * 2;

          sim.laneOffset -= Math.sin(sim.headingYaw) * speedMps * dt;
          sim.distanceTraveled = Math.max(0, sim.distanceTraveled - Math.cos(sim.headingYaw) * speedMps * dt);
        } else {
          // Composed turning that supports both subtle lane changes & full 180-degree U-turns onto oncoming lanes
          const speedRatio = Math.min(1.0, sim.speed / 75);
          const maxSteerAngle = THREE.MathUtils.lerp(0.46, 0.16, speedRatio);
          const steerAngleRad = steerFactor * maxSteerAngle;

          if (speedMps > 0.04) {
            const yawRate = -(speedMps / wheelbase) * Math.sin(steerAngleRad) * 1.45 * handlingMult;
            sim.headingYaw += yawRate * dt;
          }

          // Gentle self-alignment only when aligned forward (~0) or aligned backward (~PI) at cruise speed
          if (Math.abs(steerFactor) < 0.04 && sim.speed > 22) {
            if (Math.abs(sim.headingYaw) < 0.16) {
              sim.headingYaw = THREE.MathUtils.damp(sim.headingYaw, 0, 1.5, dt);
              if (Math.abs(sim.headingYaw) < 0.002) sim.headingYaw = 0;
            } else if (Math.abs(Math.PI - Math.abs(sim.headingYaw)) < 0.16) {
              const targetBack = sim.headingYaw >= 0 ? Math.PI : -Math.PI;
              sim.headingYaw = THREE.MathUtils.damp(sim.headingYaw, targetBack, 1.5, dt);
              if (Math.abs(targetBack - sim.headingYaw) < 0.002) sim.headingYaw = targetBack;
            }
          }
          while (sim.headingYaw > Math.PI) sim.headingYaw -= Math.PI * 2;
          while (sim.headingYaw < -Math.PI) sim.headingYaw += Math.PI * 2;

          sim.laneOffset += Math.sin(sim.headingYaw) * speedMps * dt;
          const shortcutInfo = engineRef.current ? engineRef.current.getActiveShortcutInfo() : null;
          const shortcutMult = shortcutInfo ? shortcutInfo.speedMultiplier : 1.0;
          sim.distanceTraveled = Math.max(0, sim.distanceTraveled + Math.cos(sim.headingYaw) * speedMps * shortcutMult * dt);
        }

        const allowedBounds = engineRef.current
          ? engineRef.current.getAllowedRoadBounds(sim.distanceTraveled)
          : { minX: sim.distanceTraveled < 40 ? -26.5 : -12.8, maxX: 12.8 };

        if (sim.laneOffset <= allowedBounds.minX) {
          sim.laneOffset = allowedBounds.minX;
          if (Math.sin(sim.headingYaw) < 0) {
            sim.headingYaw = Math.cos(sim.headingYaw) >= 0 ? 0 : Math.PI;
          }
        } else if (sim.laneOffset >= allowedBounds.maxX) {
          sim.laneOffset = allowedBounds.maxX;
          if (Math.sin(sim.headingYaw) > 0) {
            sim.headingYaw = Math.cos(sim.headingYaw) >= 0 ? 0 : Math.PI;
          }
        }

        // Check if driving on a branching Shortcut / Market Side Street
        const shortcutInfo = engineRef.current ? engineRef.current.getActiveShortcutInfo() : null;
        const currentlyOnShortcut = Boolean(shortcutInfo);
        if (currentlyOnShortcut !== wasOnShortcutRef.current) {
          wasOnShortcutRef.current = currentlyOnShortcut;
          setIsOnShortcut(currentlyOnShortcut);
          if (currentlyOnShortcut && shortcutInfo) {
            activeShortcutMetaRef.current = { bonusNaira: shortcutInfo.bonusNaira, name: shortcutInfo.name };
            setActiveShortcutMeta(shortcutInfo);
            soundEngine.playHorn(false);
            addFeedMessage(
              `🛣️ ${shortcutInfo.name.toUpperCase()}: Side street entered! (${shortcutInfo.speedMultiplier.toFixed(2)}x route progress${shortcutInfo.bypassesCheckpoint ? ' · Evades Highway Patrol' : ''})`
            );
          } else {
            const exitBonus = activeShortcutMetaRef.current?.bonusNaira ?? 350;
            const exitedName = activeShortcutMetaRef.current?.name ?? 'Side Street';
            activeShortcutMetaRef.current = null;
            setActiveShortcutMeta(null);
            soundEngine.playCoin();
            faresCollectedRef.current += exitBonus;
            setGameState((prev) => {
              const nextWallet = prev.walletNaira + exitBonus;
              onUpdateSave?.({ walletNaira: nextWallet });
              return {
                ...prev,
                walletNaira: nextWallet,
                conductor: {
                  ...prev.conductor,
                  collectedCash: prev.conductor.collectedCash + exitBonus,
                },
              };
            });
            triggerCashToast(exitBonus, `+₦${exitBonus.toLocaleString()} ${exitedName} Bonus!`);
            addFeedMessage(`↩ REJOINED MAIN EXPRESSWAY from ${exitedName}: +₦${exitBonus.toLocaleString()} Shortcut Bonus earned!`);
          }
        } else if (currentlyOnShortcut && shortcutInfo) {
          if (telemetryAcc >= 0.25) {
            setActiveShortcutMeta(shortcutInfo);
          }
          // Side-Street Commuter Street-Hail Pickups when cruising on side streets with open seats
          streetHailCooldownRef.current = Math.max(0, streetHailCooldownRef.current - dt);
          if (
            streetHailCooldownRef.current <= 0 &&
            sim.speed > 2 &&
            sim.speed <= 45 &&
            (currentGameState.bus.passengers?.length || 0) < (currentGameState.bus.capacity || 14)
          ) {
            streetHailCooldownRef.current = 11;
            const downstreamStops = (currentGameState.junctions || []).filter(
              (j) => j.distanceMarkerMeters > sim.distanceTraveled + 120
            );
            const targetStop =
              downstreamStops.length > 0
                ? downstreamStops[Math.floor(Math.random() * Math.min(3, downstreamStops.length))]
                : currentGameState.junctions[currentGameState.junctions.length - 1];
            if (targetStop) {
              const hailFare = shortcutInfo.corridorType === 'MARKET_ALLEY' ? 450 : 400;
              const hailName = PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)];
              const newHailPax: Passenger = {
                id: `p-hail-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                name: hailName,
                archetype: shortcutInfo.corridorType === 'MARKET_ALLEY' ? 'MARKET_WOMAN' : 'CORPORATE',
                archetypeLabel: shortcutInfo.corridorType === 'MARKET_ALLEY' ? '🧺 Street Hail' : '💼 Side-St Hail',
                destination: targetStop.destinationTag,
                destinationUid: targetStop.uid,
                fare: hailFare,
                amountTendered: hailFare,
                changeNeeded: 0,
                changeGiven: 0,
                seatsTaken: 1,
                paid: true,
                patience: 95,
                maxPatience: 100,
                hasBigBill: false,
                hasBootCargo: false,
                cargoFee: 0,
                seatedAt: currentGameState.bus.passengers?.length || 0,
                satisfaction: 'HAPPY',
              };
              soundEngine.playPassengerBoarding();
              soundEngine.playCoin();
              faresCollectedRef.current += hailFare;
              triggerCashToast(hailFare, `+₦${hailFare} Side-Street Hail (${hailName})`);
              addFeedMessage(
                `🙋 STREET HAIL (${shortcutInfo.name}): ${hailName} jumped aboard → ${targetStop.name} (+₦${hailFare})!`
              );
              setGameState((prev) => {
                const cap = prev.bus.capacity || 14;
                const currPax = prev.bus.passengers || [];
                if (currPax.length >= cap) return prev;
                const nextWallet = prev.walletNaira + hailFare;
                onUpdateSave?.({ walletNaira: nextWallet });
                return {
                  ...prev,
                  walletNaira: nextWallet,
                  conductor: {
                    ...prev.conductor,
                    collectedCash: prev.conductor.collectedCash + hailFare,
                  },
                  bus: {
                    ...prev.bus,
                    passengers: [...currPax, newHailPax],
                  },
                };
              });
            }
          }
        }
      }

      // 3. PHYSICAL DRIVE-IN PARKING BAY DETECTION (Drive into forecourt/compound and slow down)
      const boxGasZone = engineRef.current ? engineRef.current.getIntersectingGasStationZone() : null;
      const boxMechZone = engineRef.current ? engineRef.current.getIntersectingMechanicCompoundZone() : null;
      const isCompletelyParked = sim.speed < 2.2;

      if (boxGasZone && isCompletelyParked && !sim.isSteppedDown) {
        if (!parkedBayRef.current || parkedBayRef.current.id !== boxGasZone.id) {
          const newBay = {
            type: 'GAS' as const,
            id: boxGasZone.id,
            name: boxGasZone.name,
            brand: boxGasZone.brand,
          };
          parkedBayRef.current = newBay;
          setParkedBay(newBay);
          addFeedMessage(`⛽ PARKED AT ${boxGasZone.name.toUpperCase()}: Ask the pump attendant to pump fuel or auto-mark full tank!`);
        }
      } else if (boxMechZone && isCompletelyParked && !sim.isSteppedDown) {
        if (!parkedBayRef.current || parkedBayRef.current.id !== boxMechZone.id) {
          const newBay = {
            type: 'MECHANIC' as const,
            id: boxMechZone.id,
            name: boxMechZone.name,
            specialty: boxMechZone.specialty,
          };
          parkedBayRef.current = newBay;
          setParkedBay(newBay);
          addFeedMessage(`🔧 PARKED AT ${boxMechZone.name.toUpperCase()}: Step out in Walk Mode (F / E) to talk to the mechanic!`);
        }
      } else if (parkedBayRef.current && (!isCompletelyParked || (!boxGasZone && !boxMechZone))) {
        parkedBayRef.current = null;
        setParkedBay(null);
      }

      // Proximity check in Walk Mode for Bank, POS Umbrella Lady, Gas, Mechanic and parked Danfo bus
      if (sim.isSteppedDown && engineRef.current) {
        const entities = engineRef.current.getNearbyServiceEntities();
        if (entities.nearbyBank && (entities.nearbyBank.dist < 8.5 || entities.nearbyBank.insideHall)) {
          const newTarget = {
            type: 'BANK' as const,
            name: entities.nearbyBank.name,
            data: entities.nearbyBank,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.nearbyPosLady && entities.nearbyPosLady.dist < 4.5) {
          const newTarget = {
            type: 'POS_LADY' as const,
            name: entities.nearbyPosLady.name,
            data: entities.nearbyPosLady,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.nearbyGasAttendant && entities.nearbyGasAttendant.dist < 3.8) {
          const newTarget = {
            type: 'GAS' as const,
            name: entities.nearbyGasAttendant.brand,
            data: entities.nearbyGasAttendant,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.nearbyMechanic && entities.nearbyMechanic.dist < 4.0) {
          const newTarget = {
            type: 'MECHANIC' as const,
            name: entities.nearbyMechanic.name,
            data: entities.nearbyMechanic,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.nearbyMarketVendor && entities.nearbyMarketVendor.dist < 5.2) {
          const newTarget = {
            type: 'MARKET_VENDOR' as const,
            name: entities.nearbyMarketVendor.name,
            data: entities.nearbyMarketVendor,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.nearbyPoliceStation && (entities.nearbyPoliceStation.dist < 18 || entities.nearbyPoliceStation.insideOffice)) {
          const newTarget = {
            type: 'POLICE_LASTMA' as const,
            name: 'Police & LASTMA Command Desk',
            data: entities.nearbyPoliceStation,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (entities.busDistance < 4.5) {
          const newTarget = {
            type: 'BUS' as const,
            name: 'Danfo Bus',
            data: null,
          };
          walkInteractTargetRef.current = newTarget;
          setWalkInteractTarget(newTarget);
        } else if (walkInteractTargetRef.current) {
          walkInteractTargetRef.current = null;
          setWalkInteractTarget(null);
        }
      } else if (walkInteractTargetRef.current) {
        walkInteractTargetRef.current = null;
        setWalkInteractTarget(null);
      }

      // 3C. OSHODI NPC BRT STATION DETECTION (THREE.Box3 Zone Intersection)
      const boxBrtZone = engineRef.current ? engineRef.current.getIntersectingOshodiBRTStation() : null;
      if (boxBrtZone) {
        if (!activeBrtStationRef.current || activeBrtStationRef.current.id !== boxBrtZone.id) {
          activeBrtStationRef.current = boxBrtZone;
          setActiveBrtStation(boxBrtZone);
          addFeedMessage(`🚌 ${boxBrtZone.name}: ${boxBrtZone.activeBusCount} Blue Long BRT Buses active in terminal bays!`);
        }
      } else if (activeBrtStationRef.current) {
        activeBrtStationRef.current = null;
        setActiveBrtStation(null);
      }

      // 4. Roadside Shop Detection (Pulling up near shop curb)
      const shops = currentGameState.roadsideShops || [];
      const nearShop = shops.find((s) => Math.abs(s.distanceMarkerMeters - sim.distanceTraveled) < 18 && Math.abs(sim.laneOffset) > 2.5);
      if (nearShop && sim.speed < 6) {
        if (!activeShopRef.current) { activeShopRef.current = nearShop; setActiveShop(nearShop); }
      } else if (activeShopRef.current && (!nearShop || sim.speed >= 6)) {
        activeShopRef.current = null;
        setActiveShop(null);
      }

      // 4B. Joint Police & LASTMA Compound Detection (Driving into compound or approaching gate)
      const policeZone = engineRef.current ? engineRef.current.getIntersectingPoliceLastmaCompound() : null;
      if (policeZone) {
        if (!activePoliceCompound || activePoliceCompound.id !== policeZone.id) {
          setActivePoliceCompound(policeZone);
        }
      } else if (activePoliceCompound) {
        setActivePoliceCompound(null);
      }

      // Reverse Safety Beep & Mechanical Engine Sound (Clean 1.25s cadence, stops high forward revs)
      if (inp.gear === 'R' && inp.isEngineRunning && !sim.isSteppedDown) {
        reverseBeepTimer += dt;
        if (reverseBeepTimer >= 1.25) {
          reverseBeepTimer = 0;
          soundEngine.playReverseBeep();
        }
      } else {
        reverseBeepTimer = 0;
      }

      // Continuous dynamic engine audio loop: forward revs in D/L, smooth mechanical whine in R, resting idle in N/P
      if (inp.isEngineRunning && !sim.isSteppedDown) {
        soundEngine.updateEngine(sim.speed, inp.gear);
      }

      // NPC honk when player is blocking their lane
      if (Math.random() < 0.0015) {
        const hornMessages = [
          '📢 "Driver move na! You dey block road!" 🚗💨',
          '🚕 "Oga park well! Area boys go vex!" 😤',
          '📯 "PAMPAMPAM! Werey driver!" 🤦',
          '🚌 "Driver! Comot for my lane abeg!" 🙏',
          '😡 "You go pay for this traffic!" 💸',
        ];
        addFeedMessage(hornMessages[Math.floor(Math.random() * hornMessages.length)]);
        soundEngine.playHorn(false);
      }

      // 5. Junction Bus Stop Detection, Bus-Stop-Only Waybills, Boot Cargo Gate, Immediate Alighting & Boarding
      const juncs = currentGameState.junctions || [];
      let nearJunc: JunctionStop | undefined = undefined;
      let closestAbsDist = Infinity;
      for (const j of juncs) {
        const d = Math.abs(j.distanceMarkerMeters - sim.distanceTraveled);
        if (d <= 55 && d < closestAbsDist) {
          closestAbsDist = d;
          nearJunc = j;
        }
      }

      const upcomingIdx = juncs.findIndex((j) => j.distanceMarkerMeters > sim.distanceTraveled - 16);
      if (upcomingIdx !== -1 && upcomingIdx !== sim.activeJunctionIndex) {
        sim.activeJunctionIndex = upcomingIdx;
      }

      // 5A-0. DIRECT DESTINATION BUS-STOP ALIGHTING CHECK
      // Runs independently of nearJunc/boardingTimer/cleared state so passengers ALWAYS drop off cleanly at their stop!
      if (!sim.finished && !sim.isSteppedDown && (currentGameState.bus.passengers || []).length > 0) {
        const matchedDrops: Array<{ p: Passenger; stop: JunctionStop }> = [];
        for (const p of currentGameState.bus.passengers || []) {
          if (alightedProcessedIdsRef.current.has(p.id) || overrunProcessedRef.current.has(p.id)) continue;
          const destJ = juncs.find((j) =>
            p.destinationUid
              ? j.uid === p.destinationUid
              : p.destination === j.destinationTag ||
                (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
          );
          if (!destJ) continue;
          const distToStop = Math.abs(destJ.distanceMarkerMeters - sim.distanceTraveled);
          if (distToStop <= 48 && (sim.speed <= 32 || sim.doorState === 'OPEN')) {
            matchedDrops.push({ p, stop: destJ });
          }
        }

        if (matchedDrops.length > 0) {
          if (sim.doorState === 'CLOSED') {
            sim.doorState = 'OPEN';
            setDoorState('OPEN');
          }
          soundEngine.playDoorSlide(true);

          const droppedIds = new Set(matchedDrops.map((m) => m.p.id));
          matchedDrops.forEach((m) => alightedProcessedIdsRef.current.add(m.p.id));
          const touchedStopUids = new Set(matchedDrops.map((m) => m.stop.uid));
          const stopNameByPaxId = new Map(matchedDrops.map((m) => [m.p.id, m.stop.name]));

          let cashCollected = 0;
          const alightedLogs: string[] = [];
          for (const { p, stop } of matchedDrops) {
            passengersDeliveredRef.current += 1;
            let tipBonus = 0;
            if (p.archetype === 'CORPORATE' && p.patience >= 55 && p.paid) {
              tipBonus = 50;
              alightedLogs.push(`💼 FAST DROP TIP: Office Worker ${p.name} tipped +₦50 for arriving on time!`);
            } else if (p.archetype === 'PREACHER' && sim.comfort >= 70 && p.paid) {
              tipBonus = 100;
              alightedLogs.push(`🤰 SMOOTH RIDE BONUS: VIP Mama ${p.name} tipped +₦100 for a smooth ride!`);
            }
            cashCollected += tipBonus;
            alightedLogs.push(
              tipBonus > 0
                ? `🚶 ALIGHTED: ${p.name} dropped at ${stop.name}! (+₦${tipBonus} tip)`
                : `🚶 ALIGHTED: ${p.name} dropped off at ${stop.name}.`
            );
          }

          credDropBufferRef.current += matchedDrops.length;
          const credEarnedNow = Math.floor(credDropBufferRef.current / 5);
          credDropBufferRef.current %= 5;

          if (cashCollected > 0) {
            faresCollectedRef.current += cashCollected;
            triggerCashToast(cashCollected, `+₦${cashCollected.toLocaleString()} Drop-Off Tip`);
          }
          if (credEarnedNow > 0) {
            alightedLogs.push(`⭐ STREET CRED +${credEarnedNow} (${matchedDrops.length > 1 ? '5+ passengers dropped!' : '5th passenger dropped!'})`);
          }
          alightedLogs.slice(0, 4).forEach((msg) => addFeedMessage(msg));

          setGameState((prev) => {
            const remainingPassengers = (prev.bus.passengers || []).filter((p) => !droppedIds.has(p.id));
            const nextWallet = prev.walletNaira + cashCollected;
            const nextCred = prev.streetCred + credEarnedNow;
            onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });
            const updatedJuncs = prev.junctions.map((j) =>
              touchedStopUids.has(j.uid) ? { ...j, stopReached: true } : j
            );
            return {
              ...prev,
              bus: { ...prev.bus, passengers: remainingPassengers },
              conductor: {
                ...prev.conductor,
                collectedCash: prev.conductor.collectedCash + cashCollected,
              },
              walletNaira: nextWallet,
              streetCred: nextCred,
              junctions: updatedJuncs,
            };
          });
          void stopNameByPaxId;
        }
      }

      if (nearJunc) {
        const distToJunc = nearJunc.distanceMarkerMeters - sim.distanceTraveled;
        const isAtStop = Math.abs(distToJunc) <= 40 && sim.speed <= 22;

        // Bus-Stop-Only Waybill Offers (strictly offered at stops, never mid-highway!)
        if (
          isAtStop &&
          !currentGameState.activeDelivery &&
          !currentGameState.availableDelivery &&
          !waybillOfferedStopsRef.current.has(nearJunc.uid)
        ) {
          waybillOfferedStopsRef.current.add(nearJunc.uid);
          const downstreamJobs = SAMPLE_DELIVERY_JOBS.filter(
            (j) => j.destinationMarkerMeters > sim.distanceTraveled + 250
          );
          if (downstreamJobs.length > 0 && Math.random() < 0.65) {
            const randomJob = downstreamJobs[Math.floor(Math.random() * downstreamJobs.length)];
            setGameState((prev) => {
              if (prev.activeDelivery || prev.availableDelivery) return prev;
              return {
                ...prev,
                availableDelivery: { ...randomJob, accepted: false, completed: false },
              };
            });
            soundEngine.playHorn(false);
            addFeedMessage(
              `📦 BUS STOP WAYBILL (${nearJunc.name}): ${randomJob.senderName} wants parcel sent to ${randomJob.destinationName} (+₦${randomJob.rewardNaira.toLocaleString()})!`
            );
          }
        }

        // Check if this stop has an active Waybill Delivery destination!
        if (isAtStop && (sim.doorState === 'OPEN' || bootStateRef.current === 'OPEN') && currentGameState.activeDelivery) {
          const delJob = currentGameState.activeDelivery;
          const isDeliveryMatch =
            delJob.destinationJunctionUid === nearJunc.uid ||
            delJob.destinationName.toLowerCase().includes(nearJunc.name.toLowerCase());
          if (isDeliveryMatch) {
            soundEngine.playCoin();
            soundEngine.playHorn(true);
            waybillEarningsRef.current += Math.round(delJob.rewardNaira);
            triggerCashToast(delJob.rewardNaira, `+₦${delJob.rewardNaira.toLocaleString()} Waybill Delivered!`);
            addFeedMessage(`🎉 WAYBILL DELIVERED: ${delJob.itemName} handed over safely at ${nearJunc.name}! (+₦${delJob.rewardNaira.toLocaleString()} Cash Reward!)`);
            setGameState((prev) => {
              const nextWallet = prev.walletNaira + delJob.rewardNaira;
              onUpdateSave?.({ walletNaira: nextWallet });
              return {
                ...prev,
                walletNaira: nextWallet,
                activeDelivery: null,
              };
            });
          }
        }

        if (!isAtStop && pendingBootCargoRef.current) {
          pendingBootCargoRef.current = null;
          setBootCargoPrompt(null);
        }

        // Faster boarding when AI Conductor is hired!
        const boardingInterval = currentGameState.conductor.hasConductor ? 0.38 : 0.58;

        if (isAtStop && sim.doorState === 'OPEN' && !nearJunc.cleared) {
          boardingTimer += dt;
          sim.isBoarding = true;

          if (boardingTimer >= boardingInterval) {
            boardingTimer = 0;

            setGameState((prev) => {
              const updatedJuncs = [...prev.junctions];
              const activeJ = updatedJuncs.find((j) => j.uid === nearJunc!.uid);
              if (!activeJ || activeJ.cleared) return prev;

              const currentPassengers = [...(prev.bus.passengers || [])];
              let cashCollected = 0;
              let alightedCount = 0;

              // Safety net alighting pass in case any passenger was queued right before boarding tick
              const remainingPassengers: Passenger[] = [];
              for (const p of currentPassengers) {
                const isDropOffHere =
                  !alightedProcessedIdsRef.current.has(p.id) &&
                  (p.destinationUid
                    ? p.destinationUid === activeJ.uid
                    : p.destination === activeJ.destinationTag);

                if (isDropOffHere) {
                  alightedProcessedIdsRef.current.add(p.id);
                  alightedCount++;
                  passengersDeliveredRef.current += 1;
                  let tipBonus = 0;
                  if (p.archetype === 'CORPORATE' && p.patience >= 55 && p.paid) {
                    tipBonus = 50;
                    addFeedMessage(`💼 FAST DROP TIP: Office Worker ${p.name} tipped +₦50 for arriving on time!`);
                  } else if (p.archetype === 'PREACHER' && sim.comfort >= 70 && p.paid) {
                    tipBonus = 100;
                    addFeedMessage(`🤰 SMOOTH RIDE BONUS: VIP Mama ${p.name} tipped +₦100 for a smooth ride!`);
                  }
                  cashCollected += tipBonus;
                  addFeedMessage(
                    tipBonus > 0
                      ? `🚶 ALIGHTED: ${p.name} dropped at ${activeJ.name}! (+₦${tipBonus} tip)`
                      : `🚶 ALIGHTED: ${p.name} dropped off at ${activeJ.name}.`
                  );
                } else {
                  remainingPassengers.push(p);
                }
              }

              let credEarnedNow = 0;
              if (alightedCount > 0) {
                soundEngine.playDoorSlide(true);
                credDropBufferRef.current += alightedCount;
                credEarnedNow = Math.floor(credDropBufferRef.current / 5);
                credDropBufferRef.current %= 5;
              }

              // 2. NPC BOARDING: Luggage Boot Gate + Absolute Integer Fare + Cash Denomination
              const busCapacity = prev.bus.capacity || 14;
              const seatsUsed = remainingPassengers.length;
              let remainingWaiting = activeJ.waitingPassengersCount;

              if (seatsUsed < busCapacity && remainingWaiting > 0) {
                const pendingCargo =
                  pendingBootCargoRef.current && pendingBootCargoRef.current.stopUid === activeJ.uid
                    ? pendingBootCargoRef.current
                    : null;

                let chosenArch: PassengerArchetype;
                let archLabel = 'Commuter';
                let randomName: string;
                let hasBootCargo = false;
                let luggageItem = '';
                let cargoFee = 0;

                if (pendingCargo) {
                  chosenArch = pendingCargo.archetype;
                  archLabel = pendingCargo.archLabel;
                  randomName = pendingCargo.passengerName;
                  hasBootCargo = true;
                  luggageItem = pendingCargo.itemName;
                  cargoFee = pendingCargo.cargoFee;
                } else {
                  const archetypes: PassengerArchetype[] = ['CORPORATE', 'MARKET_WOMAN', 'STUDENT', 'AGBERO_TOUT', 'PREACHER'];
                  chosenArch = archetypes[Math.floor(Math.random() * archetypes.length)];
                  randomName = PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)];
                  if (chosenArch === 'CORPORATE') archLabel = '💼 Office Worker';
                  else if (chosenArch === 'MARKET_WOMAN') archLabel = '🧺 Market Woman';
                  else if (chosenArch === 'STUDENT') archLabel = '🎒 Student';
                  else if (chosenArch === 'AGBERO_TOUT') archLabel = '🗣️ Hustler';
                  else if (chosenArch === 'PREACHER') archLabel = '🤰 VIP Mama';

                  const luggageChance = chosenArch === 'MARKET_WOMAN' ? 0.7 : 0.3;
                  if (Math.random() < luggageChance) {
                    const luggageItems = ['Ghana-Must-Go Bag', 'Sack of Garri', 'Market Yam Basket', 'Carton of Goods', 'Travel Suitcase'];
                    const feeChoices = [250, 300, 350, 400, 500];
                    hasBootCargo = true;
                    luggageItem = luggageItems[Math.floor(Math.random() * luggageItems.length)];
                    cargoFee = feeChoices[Math.floor(Math.random() * feeChoices.length)];
                  }
                }

                // Require driver to OPEN BOOT before heavy-luggage passenger boards!
                if (hasBootCargo && bootStateRef.current !== 'OPEN') {
                  if (!pendingBootCargoRef.current) {
                    pendingBootCargoRef.current = {
                      stopUid: activeJ.uid,
                      passengerName: randomName,
                      archetype: chosenArch,
                      archLabel,
                      itemName: luggageItem,
                      cargoFee,
                    };
                    setBootCargoPrompt({
                      stopUid: activeJ.uid,
                      stopName: activeJ.name,
                      passengerName: randomName,
                      itemName: luggageItem,
                      cargoFee,
                    });
                    soundEngine.playDoorSlap();
                    addFeedMessage(
                      `🧳 BOOT REQUIRED: ${randomName} has ${luggageItem}! Open the boot to load cargo (+₦${cargoFee} extra load fee).`
                    );
                  }
                  if (alightedCount > 0 || cashCollected > 0 || credEarnedNow > 0) {
                    const nextWallet = prev.walletNaira + cashCollected;
                    const nextCred = prev.streetCred + credEarnedNow;
                    onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });
                    return {
                      ...prev,
                      walletNaira: nextWallet,
                      streetCred: nextCred,
                      bus: { ...prev.bus, passengers: remainingPassengers },
                      junctions: updatedJuncs,
                    };
                  }
                  return prev;
                }

                if (pendingBootCargoRef.current) {
                  pendingBootCargoRef.current = null;
                  setBootCargoPrompt(null);
                }

                const currIndexInList = updatedJuncs.findIndex((j) => j.uid === activeJ.uid);
                const downstreamStops = updatedJuncs.slice(currIndexInList + 1);
                const targetStop = downstreamStops.length > 0
                  ? downstreamStops[Math.floor(Math.random() * Math.min(3, downstreamStops.length))]
                  : updatedJuncs[updatedJuncs.length - 1];

                const stopBaseFare = Math.max(300, activeJ.averageFare || 300);
                const tripFareMult = prev.activeShift.fareMultiplier || 1.0;
                const bargainMult = fareBargainModeRef.current === 'SURGE_BARGAIN' ? 1.2 : 1.0;

                let archMult = 1.0;
                if (chosenArch === 'CORPORATE') archMult = 1.15;
                else if (chosenArch === 'MARKET_WOMAN') archMult = 1.25;
                else if (chosenArch === 'STUDENT') archMult = 0.85;
                else if (chosenArch === 'PREACHER') archMult = 1.15;

                const seatFare = Math.max(300, Math.round((stopBaseFare * tripFareMult * bargainMult * archMult) / 50) * 50);
                const fareToCharge = seatFare + cargoFee;

                // Realistic Nigerian currency rule: ₦1,000 is the highest single banknote
                // Fares <= ₦1,000 cap at ₦500 or ₦1,000; fares > ₦1,000 allow ₦2,000 (2×₦1,000, e.g. ₦400 change on ₦1,600)
                const noteRoll = Math.random();
                let amountTendered = fareToCharge;
                if (fareToCharge <= 500) {
                  if (noteRoll >= 0.5 && noteRoll < 0.82) {
                    amountTendered = 500;
                  } else if (noteRoll >= 0.82) {
                    amountTendered = 1000;
                  }
                } else if (fareToCharge <= 1000) {
                  if (noteRoll >= 0.65) {
                    amountTendered = 1000;
                  }
                } else if (noteRoll >= 0.65 && fareToCharge <= 2000) {
                  amountTendered = 2000;
                }

                const changeNeeded = Math.max(0, amountTendered - fareToCharge);
                const needsChange = changeNeeded > 0;

                const newPassenger: Passenger = {
                  id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  name: randomName,
                  archetype: chosenArch,
                  archetypeLabel: archLabel,
                  destination: targetStop.destinationTag,
                  destinationUid: targetStop.uid,
                  fare: fareToCharge,
                  amountTendered,
                  changeNeeded,
                  changeGiven: 0,
                  seatsTaken: 1,
                  paid: !needsChange,
                  patience: chosenArch === 'CORPORATE' ? 80 : 100,
                  maxPatience: 100,
                  hasBigBill: needsChange,
                  hasBootCargo,
                  luggageItem: hasBootCargo ? luggageItem : undefined,
                  cargoFee: hasBootCargo ? cargoFee : 0,
                  seatedAt: remainingPassengers.length,
                  satisfaction: 'HAPPY',
                };

                remainingPassengers.push(newPassenger);
                remainingWaiting = Math.max(0, remainingWaiting - 1);

                if (!needsChange) {
                  cashCollected += fareToCharge;
                  addFeedMessage(
                    hasBootCargo
                      ? `🧳 [${remainingPassengers.length}/${busCapacity}] ${newPassenger.name} loaded ${luggageItem} in boot → ${targetStop.name} (₦${seatFare} + ₦${cargoFee} load = ₦${fareToCharge})`
                      : `🎟️ [${remainingPassengers.length}/${busCapacity}] ${archLabel} ${newPassenger.name} boarded → ${targetStop.name} (Exact ₦${fareToCharge})`
                  );
                } else {
                  addFeedMessage(
                    hasBootCargo
                      ? `🧳💵 [${remainingPassengers.length}/${busCapacity}] ${newPassenger.name} loaded ${luggageItem} & gave ₦${amountTendered.toLocaleString()} for ₦${fareToCharge} (Change: ₦${changeNeeded.toLocaleString()})`
                      : `💵 [${remainingPassengers.length}/${busCapacity}] ${newPassenger.name} gave ₦${amountTendered.toLocaleString()} for ₦${fareToCharge} fare (Change due: ₦${changeNeeded.toLocaleString()})!`
                  );
                }
                soundEngine.playPassengerBoarding();
                soundEngine.playCoin();
              }

              const newSeatsUsed = remainingPassengers.length;
              activeJ.waitingPassengersCount = remainingWaiting;
              const isCleared = remainingWaiting === 0 || newSeatsUsed >= busCapacity;
              activeJ.cleared = isCleared;
              activeJ.stopReached = true;

              if (cashCollected > 0) {
                faresCollectedRef.current += cashCollected;
              }
              const nextWallet = prev.walletNaira + cashCollected;
              const nextCred = prev.streetCred + credEarnedNow;
              if (cashCollected > 0 || alightedCount > 0 || credEarnedNow > 0) {
                onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });
                if (cashCollected > 0) {
                  triggerCashToast(cashCollected, `+₦${cashCollected.toLocaleString()} Fare Settled`);
                }
              }

              return {
                ...prev,
                bus: {
                  ...prev.bus,
                  passengers: remainingPassengers,
                },
                conductor: {
                  ...prev.conductor,
                  collectedCash: prev.conductor.collectedCash + cashCollected,
                },
                walletNaira: nextWallet,
                streetCred: nextCred,
                junctions: updatedJuncs,
              };
            });
          }
        } else {
          sim.isBoarding = false;
        }
      } else {
        if (pendingBootCargoRef.current) {
          pendingBootCargoRef.current = null;
          setBootCargoPrompt(null);
        }
        sim.isBoarding = false;
      }

      // 5A-2. STRICT BUS STOP OVERRUN PENALTY: Carrying a passenger past their assigned stop insults driver & deducts -1 Cred!
      if (!sim.finished && !sim.isSteppedDown && (currentGameState.bus.passengers || []).length > 0 && telemetryAcc >= 0.2) {
        const missedTargets = (currentGameState.bus.passengers || []).filter((p) => {
          if (overrunProcessedRef.current.has(p.id) || alightedProcessedIdsRef.current.has(p.id)) return false;
          const destJ = juncs.find((j) =>
            p.destinationUid
              ? j.uid === p.destinationUid
              : j.destinationTag === p.destination ||
                (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
          );
          if (!destJ) return false;
          if ((sim.doorState === 'OPEN' || sim.speed <= 32) && Math.abs(sim.distanceTraveled - destJ.distanceMarkerMeters) <= 62) {
            return false;
          }
          return sim.distanceTraveled > destJ.distanceMarkerMeters + 62;
        });

        if (missedTargets.length > 0) {
          missedTargets.forEach((p) => overrunProcessedRef.current.add(p.id));
          const lostCount = missedTargets.length;
          passengersLostRef.current += lostCount;
          soundEngine.playHorn(false);
          sim.comfort = Math.max(10, sim.comfort - 8 * lostCount);

          const samplePax = missedTargets[0];
          const missedStopObj = juncs.find((j) =>
            samplePax.destinationUid ? j.uid === samplePax.destinationUid : j.destinationTag === samplePax.destination
          );
          const missedStopName = missedStopObj ? missedStopObj.name : samplePax.destination;
          const insults = [
            `🤬 ${samplePax.name} (Missed ${missedStopName}): "Werey driver! You carry me pass ${missedStopName}! (-1 Cred)"`,
            `😡 ${samplePax.name} (Passed ${missedStopName}): "Oloshi! Which kind mumu driving be dis? You pass my bus stop! (-1 Cred)"`,
            `😤 ${samplePax.name} (Overrun ${missedStopName}): "Driver na craze dey worry you?! Drop me right now! (-1 Cred)"`,
          ];
          addFeedMessage(insults[Math.floor(Math.random() * insults.length)]);
          triggerCashToast(-lostCount, `😡 Passed Bus Stop! -${lostCount} Street Cred`);

          setGameState((prev) => {
            const keptPassengers = (prev.bus.passengers || []).filter(
              (p) => !missedTargets.some((m) => m.id === p.id)
            );
            const nextCred = Math.max(0, prev.streetCred - lostCount);
            onUpdateSave?.({ streetCred: nextCred });
            return {
              ...prev,
              streetCred: nextCred,
              bus: {
                ...prev.bus,
                passengers: keptPassengers,
              },
            };
          });
        }
      }

      // 5B. Police Checkpoint Rules: NO money collected in Daytime; Side Streets evade highway patrol; Night Patrol 50-50 settlement
      if (!sim.isSteppedDown && !activeCheckpointBribeRef.current && engineRef.current) {
        const nearbyCp = engineRef.current.getNearbyPoliceCheckpoint(sim.distanceTraveled);
        if (nearbyCp && !triggeredCheckpointsRef.current.has(nearbyCp.id)) {
          triggeredCheckpointsRef.current.add(nearbyCp.id);
          const evadedViaSideStreet = engineRef.current.isOnShortcutBranch();

          if (evadedViaSideStreet) {
            addFeedMessage(
              `🕵️ CHECKPOINT EVADED: Bypassed ${nearbyCp.locationName} via parallel side street — zero delay!`
            );
          } else if (!currentGameState.isNightTrip) {
            addFeedMessage(
              `🚔 DAYTIME CHECKPOINT (${nearbyCp.locationName}): Officers inspected papers & waved you through — no money collected in daytime!`
            );
          } else {
            const demandsBribe = Math.random() < 0.5;
            if (!demandsBribe) {
              addFeedMessage(
                `🚔 NIGHT PATROL CLEAR (${nearbyCp.locationName}): Officer checked headlamps & waved you past — carry go!`
              );
            } else {
              const bribeChoices = [1500, 2000, 2500];
              const bribeAmount = bribeChoices[Math.floor(Math.random() * bribeChoices.length)];
              sim.speed = 0;
              inputsRef.current.gas = false;
              inputsRef.current.brake = false;
              redReverseModeRef.current = false;
              setIsGasPressed(false);
              setIsBrakePressed(false);
              activeCheckpointBribeRef.current = true;
              setActiveCheckpointBribe({
                id: nearbyCp.id,
                locationName: nearbyCp.locationName,
                bribeAmount,
              });
              soundEngine.playSiren(false);
              addFeedMessage(
                `🚨 NIGHT CHECKPOINT STOP (${nearbyCp.locationName}): Police asking for ₦${bribeAmount.toLocaleString()} settlement!`
              );
            }
          }
        }
      }

      // Terminal check: finish only on dedicated Mission shifts; career route lets you drive Morning-to-Night!
      if (sim.targetDistance && sim.targetDistance > 100 && sim.distanceTraveled >= sim.targetDistance && !sim.finished) {
        if (currentGameState.activeShift.id.startsWith('mission')) {
          sim.finished = true;
          onFinishShift(true, getShiftSummary());
        } else if (!terminalNotifiedRef.current) {
          terminalNotifiedRef.current = true;
          triggerCashToast(0, '🏁 CMS Terminal Reached! Keep hustling or End Day in Feed.');
          addFeedMessage('🏁 CMS MARINA TERMINAL REACHED! Keep driving morning-to-night, turn around for return fares, or open Feed ➔ End Day!');
        }
      }

      // 5. Update 3D Three.js Engine (Only decay look yaw in 3rd-person driving, NEVER in Walk Mode!)
      if (!sim.isSteppedDown && cameraModeRef.current === 'THIRD_PERSON' && !lookRef.current.isDragging) {
        const decay = Math.max(0, 1 - dt * 5.0);
        lookRef.current.yaw *= decay;
        lookRef.current.pitch *= decay;
      }

      const hasPassengerBootCargo =
        (currentGameState.bus.passengers || []).some((p) => Boolean(p.hasBootCargo)) ||
        Boolean(currentGameState.activeDelivery);

      if (engineRef.current) {
        try {
          engineRef.current.update(
            {
              speedKmH: sim.speed,
              steeringWheelAngleDeg: sim.steeringAngle,
              laneOffsetMeters: sim.laneOffset,
              headingYaw: sim.headingYaw,
              walkThirdPerson: walkThirdPersonRef.current,
              gear: inp.gear,
              isBraking: inp.brake,
              cameraMode: cameraModeRef.current,
              cameraLookYaw: lookRef.current.yaw,
              cameraLookPitch: lookRef.current.pitch,
              turnSignal: inp.turnSignal,
              hazardLights: inp.hazardLights,
              wipersActive: inp.wipersActive,
              isEngineRunning: inp.isEngineRunning,
              upgrades: sim.busUpgrades,
              isNightTrip: currentGameState.isNightTrip,
              roadDistanceTraveled: sim.distanceTraveled,
              fuelPercent: Math.round(sim.fuel),
              vehicleHealth: Math.round(sim.health),
              hasBootCargo: hasPassengerBootCargo,
              throttle: inp.gas ? 1.0 : 0.0,
              doorState: sim.doorState,
              bootState: bootStateRef.current,
              hasConductor: currentGameState.conductor.hasConductor,
              isSteppedDown: sim.isSteppedDown,
              junctions: currentGameState.junctions || [],
              activeJunctionIndex: sim.activeJunctionIndex,
              isBoardingPassengers: sim.isBoarding,
              activeDelivery: currentGameState.activeDelivery,
              walkMoveX: walkJoyRef.current.x,
              walkMoveZ: walkJoyRef.current.y,
              passengerCount: passengersCountRef.current,
              isDashHidden: isDashHiddenRef.current,
            },
            dt
          );

          const phys = engineRef.current.getPhysicsChassis();
          if (phys && Number.isFinite(phys.position.x) && Number.isFinite(phys.position.z)) {
            sim.laneOffset = phys.position.x;
            sim.distanceTraveled = Math.max(0, phys.position.z);
          }

          const isCollidingNow = engineRef.current.isColliding();
          const isHardCollision = engineRef.current.isHardCollision ? engineRef.current.isHardCollision() : false;
          const collisionMsg = engineRef.current.consumeCollisionMessage();
          if (isCollidingNow) {
            if (isHardCollision) {
              sim.speed = 0;
            } else {
              // Gentle curb/wall deflection instead of frustrating full stop
              sim.speed = Math.max(0, sim.speed * 0.9);
            }
            if (collisionDamageCooldownRef.current <= 0) {
              collisionDamageCooldownRef.current = 0.9;
              const bullBarMult = sim.busUpgrades.heavyBullBar ? 0.45 : 1.0;
              const healthDmg = (isHardCollision ? 10 : 3) * bullBarMult;
              sim.health = Math.max(0, sim.health - healthDmg);
              const nextRoundedHealth = Math.round(sim.health);
              setHudHealth(nextRoundedHealth);
              onUpdateSave?.({ busDurability: nextRoundedHealth });
              setGameState((prev) => ({
                ...prev,
                bus: { ...prev.bus, durability: nextRoundedHealth },
              }));
              if (nextRoundedHealth <= 30 && !smokeWarnedRef.current) {
                smokeWarnedRef.current = true;
                triggerCashToast(0, `💨 Engine Smoking (${nextRoundedHealth}% Health)!`);
                addFeedMessage(
                  `💨 BONNET SMOKING (${nextRoundedHealth}% Health)! Too many collisions — visit a Mechanic Yard before engine fails!`
                );
              }
            }
            if (collisionMsg) {
              sim.comfort = Math.max(10, sim.comfort - (isHardCollision ? 8 : 2));
              addFeedMessage(collisionMsg);
            }
          }
          const rivalEvents = engineRef.current.consumeRivalBoardingEvents();
          if (rivalEvents.length > 0) {
            rivalEvents.forEach((ev) => {
              addFeedMessage(`🚌 RIVAL DANFO "${ev.driverName}" picked up ${ev.count} passenger(s) at ${ev.stopName}!`);
            });
            setGameState((prev) => ({
              ...prev,
              junctions: prev.junctions.map((j) => {
                const takenTotal = rivalEvents
                  .filter((ev) => ev.stopUid === j.uid)
                  .reduce((acc, ev) => acc + ev.count, 0);
                if (takenTotal <= 0) return j;
                const nextWaiting = Math.max(0, j.waitingPassengersCount - takenTotal);
                return {
                  ...j,
                  waitingPassengersCount: nextWaiting,
                  cleared: nextWaiting === 0 ? true : j.cleared,
                };
              }),
            }));
          }
        } catch (err) {
          console.error('3D Engine update error:', err);
        }
      }

      // 6. Decoupled UI Telemetry at 4.5 Hz & Clock Sync (Only update React states that changed!)
      if (telemetryAcc >= 0.22) {
        telemetryAcc = 0;
        const rSpeed = Math.round(sim.speed);
        const calcRPM = inp.isEngineRunning ? Math.round(800 + (sim.speed / 85) * 3500) : 0;
        const rHeat = Math.round(sim.heat);
        const rFuel = Math.round(sim.fuel);
        const rHealth = Math.round(sim.health);
        const rComfort = Math.round(sim.comfort);
        const rDist = Math.round(sim.distanceTraveled);

        if (lastHudRef.current.speed !== rSpeed) {
          lastHudRef.current.speed = rSpeed;
          setHudSpeed(rSpeed);
        }
        if (lastHudRef.current.rpm !== calcRPM) {
          lastHudRef.current.rpm = calcRPM;
          setHudRPM(calcRPM);
        }
        if (lastHudRef.current.heat !== rHeat) {
          lastHudRef.current.heat = rHeat;
          setHudHeat(rHeat);
        }
        if (lastHudRef.current.fuel !== rFuel) {
          lastHudRef.current.fuel = rFuel;
          setHudFuel(rFuel);
        }
        if (lastHudRef.current.health !== rHealth) {
          lastHudRef.current.health = rHealth;
          setHudHealth(rHealth);
        }
        if (lastHudRef.current.comfort !== rComfort) {
          lastHudRef.current.comfort = rComfort;
          setHudComfort(rComfort);
        }
        if (lastHudRef.current.dist !== rDist) {
          lastHudRef.current.dist = rDist;
          setCurrentDist(sim.distanceTraveled);
        }
        if (lastHudRef.current.juncIdx !== sim.activeJunctionIndex) {
          lastHudRef.current.juncIdx = sim.activeJunctionIndex;
          setActiveJuncIndex(sim.activeJunctionIndex);
        }
        if (lastHudRef.current.boarding !== sim.isBoarding) {
          lastHudRef.current.boarding = sim.isBoarding;
          setIsBoarding(sim.isBoarding);
        }

        // Sync live world clock (ticks continuously morning to night + auto-toggles day/night lighting)
        const wrappedMin = ((Math.floor(worldMinutesRef.current) % 1440) + 1440) % 1440;
        if (wrappedMin !== lastSyncedMinuteRef.current) {
          const prevMin = lastSyncedMinuteRef.current;
          const rolledDay = wrappedMin < prevMin;
          lastSyncedMinuteRef.current = wrappedMin;
          const nextClock = formatWorldClock(wrappedMin);
          const nextIsNight = isNightWorldMinutes(wrappedMin);
          const prevIsNight = currentGameState.isNightTrip;

          setGameState((prev) => ({
            ...prev,
            worldMinutes: wrappedMin,
            shiftClockDisplay: nextClock,
            isNightTrip: nextIsNight,
            dayNumber: prev.dayNumber + (rolledDay ? 1 : 0),
          }));

          if (Math.abs(wrappedMin - lastSavedClockMinuteRef.current) >= 5 || rolledDay || nextIsNight !== prevIsNight) {
            lastSavedClockMinuteRef.current = wrappedMin;
            onUpdateSave?.({
              worldMinutes: wrappedMin,
              ...(rolledDay ? { dayNumber: currentGameState.dayNumber + 1 } : {}),
            });
          }

          if (nextIsNight !== prevIsNight) {
            addFeedMessage(
              nextIsNight
                ? `🌙 DUSK IN LAGOS (${nextClock}): Nightfall! Headlights active & +60% Night Shift fares enabled!`
                : `☀️ DAWN OVER LAGOS (${nextClock}): Morning light is out — watch out for rush hour commuters!`
            );
          }
        }

        // Sync high-performance telemetry to Zustand store (Zero React re-render overhead!)
        useDanfoStore.getState().updateTelemetry({
          speedKmH: rSpeed,
          fuelPercent: rFuel,
          engineHeat: rHeat,
          comfortMeter: rComfort,
          distanceTraveledMeters: rDist,
          passengersCount: passengersCountRef.current,
        });

        if (engineRef.current) {
          setStreetTelemetry(engineRef.current.getStreetNavigationTelemetry());
        }
        if (activeGasStationRef.current) {
          setRefuelLitersPumped(Number(refuelStatsRef.current.liters.toFixed(1)));
          setRefuelCostNaira(Math.round(refuelStatsRef.current.cost));
          if (pendingRefuelCostRef.current >= 1) {
            const costToDeduct = Math.round(pendingRefuelCostRef.current);
            pendingRefuelCostRef.current -= costToDeduct;
            fuelAndRepairsCostRef.current += costToDeduct;
            setGameState((prev) => {
              const nextWallet = Math.max(0, prev.walletNaira - costToDeduct);
              onUpdateSave?.({ walletNaira: nextWallet });
              return {
                ...prev,
                walletNaira: nextWallet,
                bus: {
                  ...prev.bus,
                  fuelPercent: rFuel,
                },
              };
            });
          }
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [onFinishShift, getShiftSummary, setGameState, addFeedMessage, onUpdateSave, triggerCashToast]);

  const currentJunction = gameState.junctions[activeJuncIndex];
  const distToJunc = currentJunction ? Math.round(currentJunction.distanceMarkerMeters - currentDist) : 0;
  const isAtCurrentJunction = Math.abs(distToJunc) <= 14;
  const unreadMessagesCount = gameState.messages?.filter((m) => m.unread).length || 0;


  // ── Retractable panel & Portrait HUD Helpers ──────────────────────────────────────
  const [showTopHUD, setShowTopHUD] = React.useState(true);
  const passengersList = gameState.bus.passengers || [];
  const busCapacity = gameState.bus.capacity || 14;
  const distDisplay =
    distToJunc >= 1000
      ? `${(distToJunc / 1000).toFixed(1)} km`
      : `${Math.max(0, distToJunc)} m`;
  const etaMinutes = Math.max(1, Math.round(Math.max(0, distToJunc) / 450));
  const roadLabel =
    streetTelemetry?.currentCorridor && streetTelemetry.currentCorridor !== 'MAIN_EXPRESSWAY'
      ? 'Side Street Bypass'
      : currentJunction
      ? `Ikorodu / ${currentJunction.name}`
      : 'Lagos Expressway';

  const formatNairaCompact = (amount: number) => {
    if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (amount >= 10_000) return `₦${(amount / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return `₦${amount.toLocaleString()}`;
  };

  const toggleAudioMute = useCallback(() => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    howlerAudio.setMuted(nextMuted);
    addFeedMessage(nextMuted ? '🔇 Audio muted' : '🔊 Audio enabled');
  }, [isAudioMuted, addFeedMessage]);

  const cycleGear = useCallback(() => {
    const order: GearPosition[] = ['D', 'R', 'N', 'P'];
    const idx = order.indexOf(gear);
    const next = order[(idx + 1) % order.length];
    setGear(next);
    inputsRef.current.gear = next;
    soundEngine.playGearShift();
    if (next === 'R') {
      soundEngine.playReverseBeep();
      addFeedMessage('🔄 REVERSE (R) engaged');
    } else if (next === 'P') {
      addFeedMessage('🅿️ PARK (P) engaged — safe to step out at bays');
    } else {
      addFeedMessage(`⚙️ Gear shifted to ${next}`);
    }
  }, [gear, addFeedMessage]);

  return (
    <div className="relative w-full h-[100dvh] max-h-[100dvh] bg-stone-950 overflow-hidden select-none pointer-events-none" style={{ position: "relative", width: "100%", height: "100dvh" }}>
      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          lookRef.current.isDragging = true;
          lookRef.current.startX = e.clientX;
          lookRef.current.startY = e.clientY;
          lookRef.current.startYaw = lookRef.current.yaw;
          lookRef.current.startPitch = lookRef.current.pitch;
        }}
        onPointerMove={(e) => {
          if (!lookRef.current.isDragging) return;
          const dx = e.clientX - lookRef.current.startX;
          const dy = e.clientY - lookRef.current.startY;

          if (isSteppedDown) {
            lookRef.current.yaw = lookRef.current.startYaw - dx * 0.005;
            lookRef.current.pitch = Math.max(-0.6, Math.min(0.6, lookRef.current.startPitch - dy * 0.004));
          } else if (cameraMode === 'FIRST_PERSON') {
            lookRef.current.yaw = Math.max(-0.75, Math.min(0.75, lookRef.current.startYaw + dx * 0.003));
            lookRef.current.pitch = Math.max(-0.35, Math.min(0.25, lookRef.current.startPitch - dy * 0.003));
          } else if (cameraMode === 'THIRD_PERSON') {
            lookRef.current.yaw = Math.max(-1.1, Math.min(1.1, lookRef.current.startYaw + dx * 0.004));
            lookRef.current.pitch = Math.max(-0.35, Math.min(0.35, lookRef.current.startPitch - dy * 0.003));
          } else if (cameraMode === 'ORBIT') {
            lookRef.current.yaw = lookRef.current.startYaw + dx * 0.006;
            lookRef.current.pitch = Math.max(-0.6, Math.min(0.6, lookRef.current.startPitch - dy * 0.005));
          }
        }}
        onPointerUp={() => { lookRef.current.isDragging = false; }}
        onPointerCancel={() => { lookRef.current.isDragging = false; }}
        className="absolute inset-0 w-full h-full pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
      />

      {webglInitError && (
        <div className="fixed inset-0 z-[100] bg-stone-950 flex flex-col items-center justify-center p-6 text-center pointer-events-auto space-y-3">
          <div className="text-3xl">🚌</div>
          <p className="text-sm text-stone-200 max-w-xs">{webglInitError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 rounded-xl bg-amber-400 text-stone-950 font-['Bungee'] text-xs"
          >
            RELOAD SIMULATOR
          </button>
        </div>
      )}

      {/* ═══════ PORTRAIT TOP HUD CLUSTER (HIDDEN CLEANLY WHEN ANY BUILDING, BANK, PHONE OR MODAL IS OPEN) ═══════ */}
      {!hideDrivingHud && !isDashHidden && (
        <div
          className={`absolute top-0 inset-x-0 z-[60] pointer-events-none px-3 pt-[max(10px,env(safe-area-inset-top,10px))] transition-all duration-300 ${
            showTopHUD ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
          }`}
        >
          <div className="max-w-[520px] mx-auto w-full flex flex-col gap-2">
            {/* Row 1: Shift Clock Pill · Center Alerts Dropdown · Wallet Cash Pill */}
            <div className="flex items-center justify-between gap-2 pointer-events-auto">
              {/* Top-Left: Live Lagos Time Pill */}
              <button
                onClick={() => setShowAlertsDrawer((v) => !v)}
                className="h-9 px-3 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center gap-1.5 text-xs font-semibold text-white active:scale-95 transition-transform"
                title="Live Clock & Street Feed"
              >
                {gameState.isNightTrip ? (
                  <Moon className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
                <span className="tabular-nums whitespace-nowrap">{gameState.shiftClockDisplay || '08:00 AM'}</span>
              </button>

              {/* Top-Center: Collapsible Notification / Feed Pill */}
              <button
                onClick={() => setShowAlertsDrawer((v) => !v)}
                className="relative h-9 px-4 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center justify-center text-stone-200 hover:text-white active:scale-95 transition-transform"
                title="Toggle Street Alerts & Feed"
              >
                {showAlertsDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {(actionFeed.length > 0 || unreadMessagesCount > 0) && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-violet-300 text-stone-950 text-[10px] font-black flex items-center justify-center shadow">
                    {Math.min(9, actionFeed.length + unreadMessagesCount)}
                  </span>
                )}
              </button>

              {/* Top-Right: Wallet Pill + Quick Add/Bank Button */}
              <div className="h-9 pl-3 pr-1 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center gap-2">
                <span className="text-xs font-bold text-white tabular-nums whitespace-nowrap">
                  {formatNairaCompact(gameState.walletNaira)}
                </span>
                <button
                  onClick={() => (onOpenPosOrBank ? onOpenPosOrBank('POS_KIOSK') : onOpenPhone())}
                  className="w-7 h-7 rounded-full bg-violet-300 hover:bg-violet-200 text-stone-950 flex items-center justify-center shadow active:scale-95 transition-transform"
                  title="POS / Bank & Wallet"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Expandable Street Alerts & Feed Drawer */}
            {showAlertsDrawer && (
              <div className="pointer-events-auto bg-stone-950/95 border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between text-[11px] font-bold text-stone-300">
                  <span>Day {gameState.dayNumber} · {Math.round(currentDist)}m driven</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={onOpenInventory}
                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-semibold"
                    >
                      Bag
                    </button>
                    <button
                      onClick={() => onFinishShift(false, getShiftSummary())}
                      className="px-2 py-1 rounded-lg bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[10px] font-semibold flex items-center gap-1"
                    >
                      <LogOut className="w-3 h-3" />
                      End Day
                    </button>
                    <button
                      onClick={() => setShowAlertsDrawer(false)}
                      className="p-1 rounded-lg text-stone-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {actionFeed.slice(0, 4).map((msg, idx) => (
                    <div key={idx} className="text-[11px] text-amber-200/95 bg-stone-900/80 rounded-xl px-2.5 py-1.5 border border-white/5 leading-snug">
                      {msg}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Row 2: Home Icon Button + Active Destination Pill + Needs Check Pill */}
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {onGoHome && (
                <button
                  onClick={onGoHome}
                  className="w-9 h-9 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center justify-center text-white hover:bg-stone-900 active:scale-95 transition-transform shrink-0"
                  title="Go Home (2D Apartment)"
                >
                  <Home className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onOpenMap}
                className="h-9 px-3 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center gap-1.5 text-xs font-semibold text-white hover:bg-stone-900 active:scale-95 transition-transform max-w-[180px]"
                title="Open Lagos Corridor Map"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">
                  {currentJunction ? currentJunction.name : 'CMS Marina Terminal'}
                </span>
              </button>
              {(() => {
                const n = gameState.needs;
                const minNeed = Math.min(n.hunger, n.energy, n.hygiene, n.bladder, n.fun, n.social);
                const low = minNeed <= 30;
                return (
                  <button
                    onClick={() => setShowNeedsDrawer((v) => !v)}
                    className={`h-9 px-2.5 rounded-full border shadow-lg flex items-center gap-1 text-[11px] font-bold active:scale-95 transition-transform shrink-0 ${
                      low
                        ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                        : showNeedsDrawer
                        ? 'bg-amber-400 text-stone-950 border-amber-200'
                        : 'bg-stone-950/90 border-white/15 text-stone-200 hover:bg-stone-900'
                    }`}
                    title="Check Driver Needs (Energy, Hunger, Hygiene)"
                  >
                    <Activity className="w-3.5 h-3.5 shrink-0" />
                    <span>Needs</span>
                    {low && <span className="text-[10px] font-black">!</span>}
                  </button>
                );
              })()}
            </div>

            {/* Expandable Driver Needs & Mid-Shift Snacks Drawer */}
            {showNeedsDrawer && (
              <div className="pointer-events-auto bg-stone-950/95 border border-amber-400/50 rounded-2xl p-3 shadow-2xl space-y-2.5 max-w-xs animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-black text-amber-300 uppercase">
                    Driver Needs & Snacks
                  </span>
                  <button
                    onClick={() => setShowNeedsDrawer(false)}
                    className="p-1 rounded-lg bg-stone-800 text-stone-300 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <NeedsPanel needs={gameState.needs} />
                {(() => {
                  const snacks = gameState.inventory.filter(
                    (i) => (i.category === 'MEAL' || i.category === 'GROCERY') && i.quantity > 0
                  );
                  if (snacks.length === 0) {
                    return (
                      <div className="text-[10px] font-mono text-stone-400">
                        No snacks in bag — buy Gala/water at roadside shops or rest at Home!
                      </div>
                    );
                  }
                  return (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
                      {snacks.slice(0, 4).map((s) => (
                        <button
                          key={s.id}
                          onClick={() => handleUseInventorySnack(s.id)}
                          className="px-2 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold hover:bg-emerald-500/30 active:scale-95"
                        >
                          {s.icon} Use {s.name} ({s.quantity})
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Row 3: Split Navigation Banner (Left) + Rounded-Square Live Mini-Map (Right) */}
            <div className="flex items-start justify-between gap-3">
              {/* Left Column: Compact Green Navigation Card + Stacked Quick Action Pills */}
              <div className="flex flex-col items-start gap-1.5 min-w-0 flex-1 pointer-events-auto">
                {/* Green Navigation Banner Card */}
                <button
                  onClick={onOpenMap}
                  className="w-full max-w-[225px] rounded-xl bg-emerald-950/90 border border-emerald-400/30 shadow-xl px-2.5 py-1.5 flex items-center gap-2 text-left active:scale-[0.98] transition-transform"
                >
                  <div className="w-7 h-7 rounded-full bg-emerald-900/90 border border-emerald-400/40 flex items-center justify-center shrink-0">
                    <Flag className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
                      {currentJunction ? `${currentJunction.name} in ${distDisplay}` : 'Terminal Reached'}
                    </div>
                    <div className="text-[10px] text-emerald-200/85 truncate tabular-nums mt-0.5">
                      {streetTelemetry &&
                      streetTelemetry.upcomingTurnDirection !== 'STRAIGHT' &&
                      streetTelemetry.upcomingTurnDistanceM <= 110
                        ? `${streetTelemetry.upcomingTurnLabel} (${streetTelemetry.upcomingTurnDistanceM}m)`
                        : `${distDisplay} to go · about ${etaMinutes} min`}
                    </div>
                  </div>
                </button>

                {/* Stacked Pill 1: Passengers / Conductor ("Who's riding?") */}
                <button
                  onClick={() => setShowPassengersDrawer((v) => !v)}
                  className="h-6 px-2.5 rounded-full bg-stone-950/90 border border-white/15 shadow-lg flex items-center gap-1.5 text-[10px] font-semibold text-white hover:bg-stone-900 active:scale-95 transition-transform"
                >
                  <Car className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>Passengers ({passengersList.length}/{busCapacity})</span>
                </button>

                {/* Stacked Pill 2: Nitro Boost / Overtake */}
                {!isSteppedDown && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={triggerOvertakeBoost}
                      className={`h-6 px-2.5 rounded-full bg-stone-950/90 border shadow-lg flex items-center gap-1 text-[10px] font-semibold active:scale-95 transition-transform ${
                        isBoosting
                          ? 'bg-emerald-500 text-stone-950 border-emerald-300 animate-pulse'
                          : 'bg-stone-950/75 border-white/15 text-white hover:bg-stone-900'
                      }`}
                      title="Fire Nitro Boost (Shift)"
                    >
                      <Zap className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span>Boost ({gameState.boostCanisters ?? 0})</span>
                    </button>
                    {(gameState.boostCanisters ?? 0) === 0 && (
                      <button
                        onClick={() => handleBuyBoost(1)}
                        className="h-6 px-2 rounded-full bg-amber-400 text-stone-950 text-[10px] font-black shadow active:scale-95"
                      >
                        +₦500
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Rounded-Square Live Mini-Map */}
              <div
                onClick={onOpenMap}
                className="relative w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] rounded-2xl overflow-hidden bg-stone-900 border-2 border-white/25 shadow-[0_10px_28px_rgba(0,0,0,0.8)] cursor-pointer pointer-events-auto shrink-0 active:scale-95 transition-transform"
                title="Live Lagos Mini-Map (Tap for Full Map)"
              >
                <canvas
                  ref={miniMapCanvasRef}
                  width={180}
                  height={180}
                  className="w-full h-full object-cover block"
                />
                <div className="absolute bottom-0 inset-x-0 bg-stone-950/80 px-1.5 py-0.5 flex items-center justify-between text-[8px] font-mono text-stone-200">
                  <span className="text-emerald-300 font-bold">
                    {streetTelemetry?.currentCorridor && streetTelemetry.currentCorridor !== 'MAIN_EXPRESSWAY'
                      ? 'SIDE ST'
                      : 'EXP'}
                  </span>
                  <span className="tabular-nums font-bold">{Math.round(currentDist)}m</span>
                </div>
              </div>
            </div>

            {/* Expandable Passengers & Conductor Quick Sheet */}
            {showPassengersDrawer && (
              <div className="pointer-events-auto bg-stone-950/95 border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2.5 max-w-sm animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">
                      Onboard Cabin · {passengersList.length}/{busCapacity} Seats
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Conductor: {gameState.conductor.hasConductor ? gameState.conductor.name : 'Solo Driver'} · Collected ₦{gameState.conductor.collectedCash.toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPassengersDrawer(false)}
                    className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => {
                      handleCollectFares();
                    }}
                    className="py-2 px-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold active:scale-95"
                  >
                    Collect Fares
                  </button>
                  <button
                    onClick={() => {
                      triggerConductorShout();
                      onConductorAction('CALLING');
                    }}
                    className="py-2 px-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold active:scale-95"
                  >
                    Shout Stop
                  </button>
                  <button
                    onClick={toggleBoot}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-bold active:scale-95 ${
                      bootState === 'OPEN'
                        ? 'bg-amber-400 text-stone-950 border-amber-200'
                        : 'bg-stone-900 border-stone-700 text-stone-200'
                    }`}
                  >
                    Boot: {bootState}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <button
                    onClick={() => {
                      setShowPassengersDrawer(false);
                      onHireConductor();
                    }}
                    className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 underline"
                  >
                    {gameState.conductor.hasConductor ? 'Change Conductor' : 'Hire Conductor'}
                  </button>
                  <button
                    onClick={handleToggleControlMode}
                    className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                  >
                    Steer: {touchControlMode === 'STEERING_WHEEL' ? 'Steering Wheel' : 'Left / Right Buttons'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ DYNAMIC BANNERS (Cleared when Phone is Open) ═══════ */}
      {!hideDrivingHud && cashToast && (
        <div
          key={cashToast.id}
          className={`absolute top-[236px] left-1/2 -translate-x-1/2 z-[55] pointer-events-none px-3.5 py-1.5 rounded-full bg-stone-950/90 border shadow-xl text-xs font-bold tracking-tight animate-in fade-in zoom-in-95 ${
            cashToast.amount >= 0
              ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-300'
              : 'bg-amber-950/90 border-amber-400/70 text-amber-300'
          }`}
        >
          {cashToast.text}
        </div>
      )}

      {/* 📦 Active Waybill Delivery HUD Banner */}
      {!hideDrivingHud && gameState.activeDelivery && (
        <div className="absolute top-[242px] left-3 z-40 bg-stone-950/88 border border-emerald-400/50 rounded-2xl px-3 py-1.5 shadow-xl flex items-center gap-2 pointer-events-auto bg-stone-950/90 max-w-[235px]">
          <span className="text-sm">{gameState.activeDelivery.itemIcon || '📦'}</span>
          <div className="min-w-0 flex-1">
            <div className="text-[8px] font-mono uppercase text-emerald-400 font-black">ACTIVE WAYBILL</div>
            <div className="text-[10px] font-bold text-white leading-tight truncate">
              {gameState.activeDelivery.itemName} ➔ <span className="text-amber-300">{gameState.activeDelivery.destinationName}</span>
            </div>
          </div>
          <div className="text-right pl-1.5 border-l border-stone-800 shrink-0">
            <div className="text-[10px] font-mono font-black text-emerald-300 tabular-nums">₦{gameState.activeDelivery.rewardNaira.toLocaleString()}</div>
            <div className="text-[8px] font-mono text-stone-400 tabular-nums">
              {Math.max(0, Math.round(gameState.activeDelivery.destinationMarkerMeters - currentDist))}m
            </div>
          </div>
        </div>
      )}

      {/* 📦 NPC Waybill Offer Dialog */}
      {!hideDrivingHud && gameState.availableDelivery && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-50 bg-stone-950/95 border-2 border-emerald-400 rounded-2xl p-3.5 shadow-2xl flex flex-col gap-2 pointer-events-auto max-w-sm w-[90vw] bg-stone-950/90 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{gameState.availableDelivery.itemIcon || '📦'}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-mono font-black text-emerald-400 uppercase">
                WAYBILL DELIVERY REQUEST • {gameState.availableDelivery.senderRole}
              </div>
              <div className="text-xs font-bold text-white truncate">{gameState.availableDelivery.senderName}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono font-black text-emerald-400">
                +₦{gameState.availableDelivery.rewardNaira.toLocaleString()}
              </div>
              <div className="text-[8px] font-mono text-stone-400">Cash on Delivery</div>
            </div>
          </div>
          <p className="text-[10px] text-stone-300 leading-snug">
            "{gameState.availableDelivery.description}"
          </p>
          <div className="flex items-center justify-between text-[9px] font-mono text-amber-300 bg-stone-900/80 px-2 py-1 rounded-lg border border-stone-800">
            <span>📍 Destination: <strong>{gameState.availableDelivery.destinationName}</strong></span>
            <span>🎯 {Math.max(0, Math.round(gameState.availableDelivery.destinationMarkerMeters - currentDist))}m down expressway</span>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => {
                const job = gameState.availableDelivery!;
                soundEngine.playCoin();
                setGameState((prev) => ({
                  ...prev,
                  activeDelivery: { ...job, accepted: true },
                  availableDelivery: null,
                }));
                addFeedMessage(`📦 WAYBILL ACCEPTED: Loaded ${job.itemName}! Deliver to ${job.destinationName} for ₦${job.rewardNaira.toLocaleString()}.`);
              }}
              className="flex-1 py-1.5 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-xl transition-all shadow-md text-center"
            >
              ACCEPT & LOAD (₦{gameState.availableDelivery.rewardNaira.toLocaleString()})
            </button>
            <button
              onClick={() => {
                setGameState((prev) => ({ ...prev, availableDelivery: null }));
                addFeedMessage('Waybill declined.');
              }}
              className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-300 font-bold text-[10px] rounded-xl transition-all"
            >
              DECLINE
            </button>
          </div>
        </div>
      )}

      {/* 🅿️ SLEEK PARKED IN SERVICE BAY PROMPT */}
      {!hideDrivingHud && parkedBay && !isSteppedDown && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 pointer-events-auto max-w-md w-[92vw] bg-stone-950/95 border-2 border-amber-400 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-2.5 animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-xl shrink-0">
              {parkedBay.type === 'GAS' ? '⛽' : '🔧'}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wide truncate">
                🅿️ PARKED • {parkedBay.name}
              </div>
              <div className="text-xs text-white font-bold truncate">
                {parkedBay.type === 'GAS' ? 'Ask Fuel Attendant or Step Out' : 'Step out to see the Mechanic'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {parkedBay.type === 'GAS' && (
              <button
                onClick={() => setIsGasModalOpen(true)}
                className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-xl shadow-lg flex items-center gap-1 transition cursor-pointer"
              >
                <span>⛽ REFUEL</span>
              </button>
            )}
            <button
              onClick={toggleStepDown}
              className="px-3 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-xl shadow-lg flex items-center gap-1 transition cursor-pointer"
            >
              <span>🚶 STEP OUT</span>
            </button>
          </div>
        </div>
      )}

      {/* 💬 ON-FOOT SERVICE INTERACTION PROMPT */}
      {!hideDrivingHud && isSteppedDown && walkInteractTarget && (
        <div className="absolute bottom-[206px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150 flex flex-col items-center gap-2 w-[90vw] max-w-sm">
          {walkInteractTarget.type === 'BANK' && (
            <button
              onClick={() => onOpenPosOrBank?.('BANK_HALL')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_30px_rgba(37,99,235,0.7)] border-2 border-amber-300 flex items-center gap-2.5 animate-bounce tracking-wide"
            >
              <span>🏛️ ENTER BANKING COUNTER QUEUE (TICKET B-044)</span>
              <span className="px-2 py-0.5 rounded bg-black/40 text-[10px] font-mono text-amber-300">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'POS_LADY' && (
            <button
              onClick={() => onOpenPosOrBank?.('POS_KIOSK')}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_30px_rgba(16,185,129,0.7)] border-2 border-emerald-300 flex items-center gap-2.5 animate-bounce tracking-wide"
            >
              <span>💳 TALK TO {walkInteractTarget.name.toUpperCase()} (POS CASH OUT ₦)</span>
              <span className="px-2 py-0.5 rounded bg-black/40 text-[10px] font-mono text-white">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'GAS' && (
            <button
              onClick={() => setIsGasModalOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_25px_rgba(16,185,129,0.5)] border-2 border-emerald-300 flex items-center gap-2 animate-bounce"
            >
              <span>⛽ TALK TO FUEL ATTENDANT ({walkInteractTarget.name})</span>
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[9px] font-mono text-white">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'MECHANIC' && (
            <button
              onClick={() => setIsMechanicModalOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_25px_rgba(14,165,233,0.5)] border-2 border-sky-300 flex items-center gap-2 animate-bounce"
            >
              <span>🔧 TALK TO MECHANIC BABA KAZEEM</span>
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[9px] font-mono text-white">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'MARKET_VENDOR' && (
            <button
              onClick={() => {
                const vendorData = walkInteractTarget.data;
                const vendorNpc = {
                  id: `vendor-${walkInteractTarget.name.toLowerCase().replace(/\s+/g, '-')}`,
                  name: walkInteractTarget.name,
                  role: `Oshodi Central Market Vendor (${vendorData?.specialty || 'General Goods'})`,
                  avatar: '🛍️',
                  category: 'MARKET_WOMAN' as const,
                  location: 'Oshodi Central Market Shortcut',
                  personality: 'Energetic Lagos trader calling out special wholesale prices to Danfo drivers',
                  dialogue: [
                    `"Danfo master! Come buy fresh ${vendorData?.specialty || 'goods'} direct from wholesale importer!"`,
                    `"Pure Oshodi market quality o! Best prices on this entire corridor!"`,
                    `"Buy chilled minerals and fresh Gala for your passengers make their journey sweet!"`
                  ],
                  wares: [
                    { id: 'oshodi-water', name: 'Cold Pure Water Pack (10s)', price: 300, icon: '💧', effect: 'Quenches thirst' },
                    { id: 'oshodi-gala', name: 'Sausage Roll (Gala) + Drink', price: 350, icon: '🥖', effect: 'Restores energy' },
                    { id: 'oshodi-dodo', name: 'Fried Sweet Plantain (Dodo)', price: 400, icon: '🍌', effect: '+15 Driver Comfort' },
                    { id: 'oshodi-radio', name: 'Alaba Bluetooth Stereo Radio', price: 2500, icon: '📻', effect: 'Upgrades bus afrobeat radio' },
                  ]
                };
                setActiveNpc(vendorNpc as any);
              }}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_30px_rgba(245,158,11,0.7)] border-2 border-amber-200 flex items-center gap-2.5 animate-bounce tracking-wide"
            >
              <span>🛍️ BUY FROM {walkInteractTarget.name.toUpperCase()} ({walkInteractTarget.data?.specialty || 'GOODS'})</span>
              <span className="px-2 py-0.5 rounded bg-black/40 text-[10px] font-mono text-white">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'POLICE_LASTMA' && (
            <button
              onClick={() => setIsPoliceModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-rose-700 via-stone-900 to-blue-800 hover:from-rose-600 hover:to-blue-700 active:scale-95 text-white font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_30px_rgba(225,29,72,0.7)] border-2 border-amber-300 flex items-center gap-2.5 animate-bounce tracking-wide"
            >
              <span>🚨 ENTER POLICE & LASTMA DESK (OFFICER ADEBAYO & MARSHAL BALOGUN)</span>
              <span className="px-2 py-0.5 rounded bg-black/40 text-[10px] font-mono text-amber-300">[E]</span>
            </button>
          )}
          {walkInteractTarget.type === 'BUS' && (
            <button
              onClick={toggleStepDown}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-[0_8px_25px_rgba(245,158,11,0.5)] border-2 border-amber-300 flex items-center gap-2 animate-bounce"
            >
              <span>🚌 GET IN DANFO BUS</span>
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[9px] font-mono text-stone-900">[E / F]</span>
            </button>
          )}
        </div>
      )}

      {/* 🚔 Joint Police & LASTMA Compound Drive-in Prompt (When driving into compound or approaching gate) */}
      {!hideDrivingHud && activePoliceCompound && !isSteppedDown && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 bg-stone-950/95 border-2 border-rose-500 rounded-2xl px-4 py-2 shadow-2xl flex items-center justify-between gap-3 pointer-events-auto max-w-sm w-[90vw] bg-stone-950/90 animate-in fade-in">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl">🚔</span>
            <div className="min-w-0 flex-1">
              <div className="text-[9.5px] font-mono font-black text-rose-400 truncate">
                ZONE 2 POLICE & LASTMA COMPOUND
              </div>
              <div className="text-[8px] text-stone-300 font-mono truncate">
                Inside Joint Command Yard · Impound Bay & Charge Office
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsPoliceModalOpen(true)}
            className="px-2.5 py-1 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-mono font-black text-[9px] rounded-xl shadow active:scale-95 shrink-0"
          >
            ENTER OFFICE
          </button>
        </div>
      )}

      {/* ⛽ GAS STATION FUEL SERVICE MODAL */}
      {(() => {
        const tankCapacityLiters = getVehicleTankCapacityLiters(gameState.bus.id);
        return (
          <GasStationServiceModal
            station={{
              id: parkedBay?.id || 'gas-station',
              name: parkedBay?.name || 'Conoil Express Service Bay',
              brand: parkedBay?.brand || 'CONOIL',
              pricePerLiter: 500,
            }}
            currentFuel={hudFuel}
            tankCapacityLiters={tankCapacityLiters}
            vehicleName={gameState.bus.name}
            walletNaira={gameState.walletNaira}
            isOpen={isGasModalOpen}
            onClose={() => setIsGasModalOpen(false)}
            onRefuelSuccess={(liters, cost) => {
              const pctAdded = (liters / tankCapacityLiters) * 100;
              const nextFuel = Math.min(100, simRef.current.fuel + pctAdded);
              fuelAndRepairsCostRef.current += cost;
              simRef.current.fuel = nextFuel;
              setHudFuel(Math.round(nextFuel));
              setGameState((prev) => {
                const nextWallet = Math.max(0, prev.walletNaira - cost);
                onUpdateSave?.({ walletNaira: nextWallet });
                return {
                  ...prev,
                  walletNaira: nextWallet,
                  bus: {
                    ...prev.bus,
                    fuelPercent: Math.round(nextFuel),
                  },
                };
              });
              triggerCashToast(-cost, `-₦${cost.toLocaleString()} Refueled ${liters.toFixed(1)}L`);
              addFeedMessage(`⛽ REFUEL COMPLETE: Added +${liters.toFixed(1)}L of fuel for ₦${cost.toLocaleString()}!`);
            }}
          />
        );
      })()}

      {/* 🔧 MECHANIC REPAIR & UPGRADE MODAL */}
      <MechanicServiceModal
        workshop={{
          id: parkedBay?.id || 'mechanic-workshop',
          name: parkedBay?.name || 'Baba Suwe Mechanic Yard',
          specialty: parkedBay?.specialty || 'Engine Overhaul & Suspension',
        }}
        engineHeat={hudHeat}
        busComfort={hudComfort}
        busCondition={gameState.bus.durability}
        upgrades={gameState.bus.upgrades}
        walletNaira={gameState.walletNaira}
        isOpen={isMechanicModalOpen}
        onClose={() => setIsMechanicModalOpen(false)}
        onServiceApplied={({ newHeat, newComfort, newCondition, newUpgrades, costNaira, serviceName }) => {
          if (newHeat !== undefined) {
            simRef.current.heat = newHeat;
            setHudHeat(newHeat);
          }
          if (newComfort !== undefined) {
            simRef.current.comfort = newComfort;
            setHudComfort(newComfort);
          }
          if (newCondition !== undefined) {
            simRef.current.health = newCondition;
            setHudHealth(Math.round(newCondition));
            smokeWarnedRef.current = newCondition <= 30;
          }
          if (newUpgrades) {
            simRef.current.busUpgrades = {
              ...simRef.current.busUpgrades,
              ...newUpgrades,
            };
          }
          fuelAndRepairsCostRef.current += costNaira;
          setGameState((prev) => {
            const nextWallet = Math.max(0, prev.walletNaira - costNaira);
            const nextUpgrades = newUpgrades ? { ...prev.bus.upgrades, ...newUpgrades } : prev.bus.upgrades;
            const nextDurability = newCondition !== undefined ? Math.round(newCondition) : prev.bus.durability;
            onUpdateSave?.({
              walletNaira: nextWallet,
              busUpgrades: nextUpgrades,
              busDurability: nextDurability,
            });
            return {
              ...prev,
              walletNaira: nextWallet,
              bus: {
                ...prev.bus,
                heat: newHeat !== undefined ? newHeat : prev.bus.heat,
                comfortMeter: newComfort !== undefined ? newComfort : prev.bus.comfortMeter,
                durability: nextDurability,
                upgrades: nextUpgrades,
              },
            };
          });
          triggerCashToast(-costNaira, `-₦${costNaira.toLocaleString()} ${serviceName}`);
          addFeedMessage(`🔧 ${serviceName.toUpperCase()} COMPLETE for ₦${costNaira.toLocaleString()}!`);
        }}
      />

      {/* 🚌 OSHODI NPC BRT MEGA TERMINAL HUD BANNER */}
      {!hideDrivingHud && activeBrtStation && !activeGasStation && !activeMechanicCompound && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 pointer-events-auto w-[90vw] max-w-sm bg-sky-950/95 border-2 border-sky-400 rounded-2xl p-2 shadow-2xl bg-stone-950/90">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-sky-500/25 border border-sky-400 flex items-center justify-center text-sm shrink-0">
                🚌
              </div>
              <div className="min-w-0">
                <div className="text-[8px] font-mono font-black text-sky-300 uppercase tracking-widest truncate">
                  LAMATA BRT • {activeBrtStation.activeBusCount} BLUE BUSES
                </div>
                <div className="text-[11px] font-black text-white font-['Bungee'] leading-tight truncate">
                  {activeBrtStation.name}
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                const cap = gameState.bus.capacity || 14;
                const curr = passengersCountRef.current;
                if (curr >= cap) {
                  addFeedMessage('🚌 FULL LOAD (14/14)! Drive to the next stop to drop passengers!');
                  return;
                }
                const seatsLeft = cap - curr;
                const poachedCount = Math.min(3, seatsLeft);
                const brtFare = Math.max(300, Math.round((350 * (gameState.activeShift.fareMultiplier || 1.0)) / 50) * 50);
                const newPax: Passenger[] = Array.from({ length: poachedCount }, (_, idx) => ({
                  id: `brt-poach-${Date.now()}-${idx}`,
                  name: ['Tunde', 'Ngozi', 'Kunle', 'Bisi'][idx % 4],
                  archetype: 'CORPORATE',
                  archetypeLabel: '💼 BRT Commuter',
                  destination: 'CMS Marina Terminal',
                  destinationUid: 'bustop-20-costain-cms',
                  fare: brtFare,
                  amountTendered: brtFare,
                  seatsTaken: 1,
                  paid: true,
                  patience: 90,
                  maxPatience: 100,
                  hasBigBill: false,
                  changeNeeded: 0,
                  changeGiven: 0,
                  seatedAt: curr + idx,
                  satisfaction: 'HAPPY',
                }));
                const totalEarned = poachedCount * brtFare;
                faresCollectedRef.current += totalEarned;
                passengersCountRef.current = curr + poachedCount;
                soundEngine.playHorn(false);
                soundEngine.playCoin();
                triggerCashToast(totalEarned, `+₦${totalEarned.toLocaleString()} BRT Queue Fares!`);
                setGameState((prev) => {
                  const nextWallet = prev.walletNaira + totalEarned;
                  onUpdateSave?.({ walletNaira: nextWallet });
                  return {
                    ...prev,
                    walletNaira: nextWallet,
                    bus: {
                      ...prev.bus,
                      passengers: [...(prev.bus.passengers || []), ...newPax],
                    },
                  };
                });
                addFeedMessage(
                  `📢 "NO QUEUE FOR BRT, ENTER DANFO!" Poached +${poachedCount} commuters from Oshodi BRT Station (${curr + poachedCount}/${cap} seats, +₦${totalEarned})!`
                );
              }}
              className="px-2.5 py-1.5 bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-stone-950 font-black text-[9px] font-['Bungee'] rounded-xl shadow shrink-0"
            >
              📢 POACH QUEUE (+3)
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-sky-200 bg-sky-900/50 rounded-lg px-2 py-1 border border-sky-700/50">
            <span>🔵 BAYS 01–06: TBS/CMS • ABULE-EGBA • IKORODU</span>
            <span className="text-emerald-300 font-bold">COWRY CARD ACTIVE</span>
          </div>
        </div>
      )}

      {/* 🛣️ ACTIVE SHORTCUT BYPASS BANNER */}
      {!hideDrivingHud && isOnShortcut && !activeGasStation && (
        <div
          className="absolute z-40 pointer-events-none bg-emerald-950/92 border border-emerald-400/90 rounded-2xl px-3 py-1 shadow-lg flex items-center gap-2 transition-all duration-300 max-w-[90vw]"
          style={{ top: showTopHUD && !isDashHidden ? 242 : 12, left: '50%', transform: 'translateX(-50%)' }}
        >
          <span className="text-xs shrink-0">
            {activeShortcutMeta?.corridorType === 'MARKET_ALLEY' ? '🛍️' : '🛣️'}
          </span>
          <span className="text-[9px] font-mono font-black text-emerald-300 truncate">
            {(activeShortcutMeta?.name || 'SIDE STREET BYPASS').toUpperCase()} ·{' '}
            {(activeShortcutMeta?.speedMultiplier || 1.35).toFixed(2)}x
            {activeShortcutMeta?.remainingMeters !== undefined ? ` · ${activeShortcutMeta.remainingMeters}m` : ''}
          </span>
        </div>
      )}

      {/* 🧳 HEAVY LUGGAGE BOOT GATE PROMPT (Passenger waits until Boot is OPEN & pays extra load fee!) */}
      {!hideDrivingHud && bootCargoPrompt && bootState === 'CLOSED' && !isSteppedDown && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto bg-stone-950/95 border-2 border-amber-400 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center gap-3 max-w-sm w-[92vw]">
          <span className="text-xl shrink-0">🧳</span>
          <div className="flex-1 min-w-0">
            <div className="text-[9px] font-mono font-black text-amber-400 uppercase truncate">
              {bootCargoPrompt.passengerName} · {bootCargoPrompt.itemName}
            </div>
            <div className="text-[11px] text-white font-bold leading-snug">
              Open rear boot to load cargo (+₦{bootCargoPrompt.cargoFee.toLocaleString()} extra)
            </div>
          </div>
          <button
            onClick={toggleBoot}
            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-xl shadow shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            OPEN BOOT
          </button>
        </div>
      )}

      {/* 📢 AI CONDUCTOR SHOUTING BUBBLE ("Oshodi, Oshodi, enter!") */}
      {!hideDrivingHud && conductorShoutText && !activeGasStation && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 pointer-events-none bg-amber-400 text-stone-950 border-2 border-stone-950 rounded-2xl px-3.5 py-1 shadow-xl font-mono font-black text-[10px] max-w-[88vw] text-center animate-bounce">
          {conductorShoutText}
        </div>
      )}

      {/* 🪙 EXACT PASSENGER CHANGE QUEUE (Real Naira Denominations: Note - Fare = Change) */}
      {!hideDrivingHud && !activeCheckpointBribe && (() => {
        const pendingChangeList = (gameState.bus.passengers || []).filter((p) => !p.paid && p.changeNeeded > 0);
        if (pendingChangeList.length === 0) return null;
        const firstPending = pendingChangeList[0];
        const canGiveChange = gameState.walletNaira >= firstPending.changeNeeded;
        return (
          <div className="absolute top-[248px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto bg-stone-950/95 border-2 border-amber-400 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center gap-3 max-w-sm w-[92vw] bg-stone-950/90">
            <span className="text-xl shrink-0">🪙</span>
            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-mono font-black text-amber-400 uppercase flex items-center justify-between gap-2">
                <span className="truncate">{firstPending.name} · ₦{firstPending.amountTendered.toLocaleString()} Note</span>
                {pendingChangeList.length > 1 && (
                  <span className="text-stone-400 shrink-0">+{pendingChangeList.length - 1} waiting</span>
                )}
              </div>
              <div className="text-[11px] text-white font-bold leading-snug">
                Fare ₦{firstPending.fare.toLocaleString()} · Give ₦{firstPending.changeNeeded.toLocaleString()} change
              </div>
            </div>
            <button
              onClick={() => handleGivePassengerChange(firstPending.id)}
              className={`px-3 py-1.5 font-black text-[10px] font-['Bungee'] rounded-xl shadow shrink-0 active:scale-95 transition-transform ${
                canGiveChange
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                  : 'bg-rose-900/80 border border-rose-400/70 text-rose-200'
              }`}
            >
              {canGiveChange ? `GIVE ₦${firstPending.changeNeeded.toLocaleString()}` : 'LOW FLOAT'}
            </button>
          </div>
        );
      })()}

      {/* 🚧 3RD MAINLAND BRIDGE INTERCHANGE LOCKED ROADBLOCK BANNER (Around 760m - 805m) */}
      {!hideDrivingHud && Math.abs(currentDist - 778) < 32 && !activeGasStation && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 pointer-events-none bg-emerald-950/95 border border-amber-400 rounded-xl px-3 py-1 shadow-2xl flex items-center gap-2 max-w-xs w-[88vw] bg-stone-950/90">
          <span className="text-sm">🚧</span>
          <div className="flex-1 min-w-0">
            <div className="text-[8px] font-mono font-black text-amber-400 uppercase tracking-wider truncate">
              3RD MAINLAND BRIDGE INTERCHANGE
            </div>
            <div className="text-[8.5px] text-white font-bold leading-tight truncate">
              Roadblock on turn-off · Stay on Main Expressway!
            </div>
          </div>
        </div>
      )}

      {!hideDrivingHud && activeShop && (
        <div className="absolute top-[244px] left-1/2 -translate-x-1/2 z-40 bg-stone-950/95 border-2 border-amber-400 rounded-2xl px-3 py-2 shadow-2xl flex items-center gap-3 pointer-events-auto max-w-xs w-[90vw]">
          <Store className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[9px] font-mono font-black text-amber-400 truncate">{activeShop.name}</div>
            <div className="flex flex-wrap gap-1 mt-0.5">
              {activeShop.items.map((item) => (
                <button key={item.id} onClick={() => handleBuyShopItem(item)} className="px-1.5 py-0.5 bg-stone-900 border border-stone-700 rounded-lg text-[9px] text-white active:scale-95">
                  {item.icon} <span className="text-amber-400">₦{item.price.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 🚏 At Bus Stop: Compact Non-Intrusive Streamlined Indicator (Top-Left under top bar, ZERO Windshield Obstruction!) */}
      {!hideDrivingHud && (() => {
        const nearJ = gameState.junctions.find((j) => Math.abs(j.distanceMarkerMeters - currentDist) <= 28);
        if (!nearJ || activeGasStation || activeShop || isSteppedDown) return null;

        const dropOffsCount = (gameState.bus.passengers || []).filter((p) =>
          p.destinationUid ? p.destinationUid === nearJ.uid : p.destination === nearJ.destinationTag
        ).length;

        const isDeliveryDropOff =
          gameState.activeDelivery &&
          (gameState.activeDelivery.destinationJunctionUid === nearJ.uid ||
            gameState.activeDelivery.destinationName.toLowerCase().includes(nearJ.name.toLowerCase()));

        const seatsUsedCount = (gameState.bus.passengers || []).length;

        return (
          <div className="absolute top-[244px] left-3 z-40 bg-stone-950/92 border border-amber-400/80 rounded-2xl px-2.5 py-1.5 shadow-xl flex items-center gap-2 pointer-events-auto max-w-[260px] bg-stone-950/90">
            <MapPin className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="text-[9.5px] font-mono font-black text-amber-400 truncate">🚏 {nearJ.name}</span>
                <span className="text-[8px] font-mono text-emerald-400 shrink-0">({nearJ.waitingPassengersCount})</span>
              </div>
              <div className="text-[8px] text-stone-300 font-mono truncate">
                Next: {nearJ.nextStopName} {dropOffsCount > 0 ? `· 🎯 ${dropOffsCount} drop` : ''}
              </div>
            </div>
            {['bustop-02-ikeja-along', 'bustop-06-maryland', 'bustop-10-oshodi', 'bustop-18-ojuelegba'].includes(nearJ.uid) && (
              <button
                onClick={() => onOpenPosOrBank?.('POS_KIOSK')}
                className="px-1.5 py-1 font-black text-[8px] font-['Bungee'] rounded-lg transition-transform active:scale-95 shadow shrink-0 bg-emerald-500 hover:bg-emerald-400 text-stone-950 flex items-center gap-0.5"
                title="Aunty POS Agent (Max ₦100,000)"
              >
                <span>💳 POS</span>
              </button>
            )}
            <button
              onClick={toggleDoor}
              className={`px-2 py-1 font-black text-[8px] font-['Bungee'] rounded-lg transition-transform active:scale-95 shadow shrink-0 ${
                doorState === 'CLOSED'
                  ? 'bg-amber-400 text-stone-950 hover:bg-amber-300'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {doorState === 'CLOSED' ? 'DOOR' : 'CLOSE'}
            </button>
          </div>
        );
      })()}

      {/* 🏛️ EKO ZENITH BANK PULL-OVER NOTIFICATION (At z = 950m) */}
      {!hideDrivingHud && (() => {
        const nearBank = Math.abs(currentDist - 950) <= 32 && !isSteppedDown;
        if (!nearBank) return null;
        return (
          <div className="absolute top-[244px] left-3 right-14 z-40 bg-stone-950/92 border border-blue-400/80 rounded-2xl px-3 py-1.5 shadow-xl flex items-center gap-2.5 pointer-events-auto max-w-xs bg-stone-950/90">
            <Building2 className="w-4 h-4 text-blue-400 animate-pulse shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-black text-blue-300 truncate">🏛️ EKO ZENITH BANK</span>
              </div>
              <div className="text-[8px] text-stone-300 font-mono truncate">
                Customer Danfo Parking · Step out or enter
              </div>
            </div>
            <button
              onClick={() => onOpenPosOrBank?.('BANK_HALL')}
              className="px-2 py-1 font-black text-[8px] font-['Bungee'] rounded-lg transition-transform active:scale-95 shadow shrink-0 bg-blue-600 hover:bg-blue-500 text-white"
            >
              ENTER
            </button>
          </div>
        );
      })()}

      {/* On-Foot Interaction Prompt (Positioned cleanly above Walk Action Bar, never overlapping Top HUD/Waybill) */}
      {!hideDrivingHud && isSteppedDown && !activeNpc && !walkInteractTarget && (() => {
        const nearJ = gameState.junctions.find((j) => Math.abs(j.distanceMarkerMeters - currentDist) <= 18);
        const nearG = (gameState.gasStations || []).find((g) => Math.abs(g.distanceMarkerMeters - currentDist) <= 22);
        if (nearJ) {
          return (
            <div className="absolute bottom-[206px] left-1/2 -translate-x-1/2 z-40 bg-stone-950/95 border-2 border-amber-400 rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-3 pointer-events-auto max-w-[90vw]">
              <span className="text-xl">🗣️</span>
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-black text-amber-400 truncate">BUS STOP: {nearJ.name}</div>
                <div className="text-[11px] text-white font-semibold">Commuters waiting on roadside</div>
              </div>
              <button
                onClick={() => {
                  const relevantNpc = LAGOS_NPCS.find(n => n.category === 'COMMUTER' || n.category === 'MARKET_WOMAN' || n.category === 'AREA_BOY') || LAGOS_NPCS[0];
                  setActiveNpc(relevantNpc);
                }}
                className="px-3 py-1.5 bg-amber-400 text-stone-950 font-black text-xs font-['Bungee'] rounded-xl active:scale-95 shadow-md shrink-0 cursor-pointer"
              >
                TALK
              </button>
            </div>
          );
        }
        if (nearG) {
          return (
            <div className="absolute bottom-[206px] left-1/2 -translate-x-1/2 z-40 bg-stone-950/95 border-2 border-emerald-400 rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-3 pointer-events-auto max-w-[90vw]">
              <span className="text-xl">⛽</span>
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-black text-emerald-400 truncate">FILLING STATION: {nearG.name}</div>
                <div className="text-[11px] text-white font-semibold">Ask attendant to pump fuel</div>
              </div>
              <button
                onClick={() => setIsGasModalOpen(true)}
                className="px-3 py-1.5 bg-emerald-400 text-stone-950 font-black text-xs font-['Bungee'] rounded-xl active:scale-95 shadow-md shrink-0 cursor-pointer"
              >
                REFUEL
              </button>
            </div>
          );
        }
        return null;
      })()}

      {/* ═══════ PORTRAIT MODE: SIDE MIRRORS & TOP-RIGHT MINI-MAP HANDLED IN PORTRAIT TOP HUD ═══════ */}





      {/* ═══════ PORTRAIT RIGHT VERTICAL ACTION RAIL ═══════ */}
      {!hideDrivingHud && !isSteppedDown && !isDashHidden && (
        <div className="absolute inset-x-0 bottom-[228px] z-50 pointer-events-none px-2.5">
          <div className="max-w-[520px] mx-auto flex justify-end">
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto w-11 rounded-full bg-stone-950/90 border border-white/15 shadow-2xl py-1.5 flex flex-col items-center gap-1 max-h-[44dvh] overflow-y-auto"
            >
              {/* 0. Engine Ignition Toggle */}
              <button
                type="button"
                onClick={toggleEngine}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
                  isEngineRunning
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                    : 'bg-amber-400 text-stone-950 animate-pulse shadow-md'
                }`}
                title={isEngineRunning ? 'Turn Off Engine (K)' : 'Start Engine (K)'}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="text-[7px] font-black leading-none mt-0.5">{isEngineRunning ? 'ON' : 'START'}</span>
              </button>

              {/* 1. Passenger Door Toggle */}
              <button
                type="button"
                onClick={toggleDoor}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
                  doorState === 'OPEN'
                    ? 'bg-amber-400 text-stone-950 shadow-md'
                    : 'text-stone-200 hover:bg-white/10'
                }`}
                title="Toggle Passenger Door (O)"
              >
                {doorState === 'OPEN' ? <DoorOpen className="w-4 h-4" /> : <DoorClosed className="w-4 h-4" />}
                <span className="text-[7px] font-bold leading-none mt-0.5">{doorState === 'OPEN' ? 'Open' : 'Door'}</span>
              </button>

              {/* 2. Gear Cycle (D / R / N / P) */}
              <button
                type="button"
                onClick={cycleGear}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
                  gear === 'R'
                    ? 'bg-rose-500/80 text-white'
                    : gear === 'P'
                    ? 'bg-sky-400 text-stone-950'
                    : 'text-stone-200 hover:bg-white/10'
                }`}
                title="Cycle Gear (D / R / N / P)"
              >
                <Gauge className="w-3.5 h-3.5" />
                <span className="text-[8px] font-black leading-none mt-0.5">{gear}</span>
              </button>

              {/* 3. Shout / Horn */}
              <button
                type="button"
                onClick={() => {
                  handleHorn();
                  triggerConductorShout();
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-stone-200 hover:bg-white/10 flex items-center justify-center transition-all active:scale-90"
                title="Danfo Horn & Conductor Callout (Space)"
              >
                <Megaphone className="w-4 h-4" />
              </button>

              {/* 4. Highlighted Lavender Dispatch / Phone Button */}
              <button
                type="button"
                onClick={onOpenPhone}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-violet-300 hover:bg-violet-200 text-stone-950 shadow-[0_0_16px_rgba(196,181,253,0.55)] flex items-center justify-center transition-all active:scale-90 my-0.5"
                title="Open Lagos Smartphone & Bank App (P)"
              >
                <Smartphone className="w-4 h-4 stroke-[2.25]" />
                {unreadMessagesCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>

              {/* 5. Camera Mode Switcher */}
              <button
                type="button"
                onClick={cycleCameraMode}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-stone-200 hover:bg-white/10 flex items-center justify-center transition-all active:scale-90"
                title="Switch Camera Angle (V)"
              >
                <Camera className="w-4 h-4" />
              </button>

              {/* 6. Audio Mute Toggle */}
              <button
                type="button"
                onClick={toggleAudioMute}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                  isAudioMuted ? 'text-rose-400 bg-rose-950/50' : 'text-stone-200 hover:bg-white/10'
                }`}
                title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════ PORTRAIT BOTTOM CONTROL DOCK (STEERING LEFT · TELEMETRY & PEDALS RIGHT) ═══════ */}
      {!hideDrivingHud && (
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-50 pointer-events-none px-2.5 pb-[max(10px,env(safe-area-inset-bottom,10px))]"
      >
        <div className="max-w-[520px] mx-auto w-full flex items-end justify-between gap-2">
          {/* ── BOTTOM-LEFT: Eye HUD Toggle, Control Mode Switch + Wipers Pills, Steering Wheel OR Buttons ── */}
          {!isSteppedDown ? (
            <div className="flex flex-col items-start gap-2 pointer-events-auto">
              {/* HUD Hide/Show Eye Button */}
              <button
                type="button"
                onClick={() => setIsDashHidden((v) => !v)}
                className="w-10 h-10 rounded-full bg-stone-950/90 border border-white/15 text-stone-300 hover:text-white shadow-lg flex items-center justify-center active:scale-90 transition-all"
                title={isDashHidden ? 'Show Portrait HUD' : 'Minimal Driving View'}
              >
                {isDashHidden ? <Eye className="w-4 h-4 text-amber-300" /> : <EyeOff className="w-4 h-4" />}
              </button>

              {!isDashHidden && (
                <>
                  {/* Compact Steering Mode Switcher & Wipers Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">

                    <button
                      type="button"
                      onClick={handleToggleControlMode}
                      className={`h-8 px-2.5 rounded-full bg-stone-950/90 border shadow-lg flex items-center gap-1 text-[11px] font-semibold active:scale-95 transition-all ${
                        touchControlMode === 'STEERING_WHEEL'
                          ? 'bg-amber-400/25 border-amber-400/60 text-amber-200'
                          : 'bg-sky-400/25 border-sky-400/60 text-sky-200'
                      }`}
                      title="Switch between Steering Wheel & Left/Right Buttons"
                    >
                      <span>{touchControlMode === 'STEERING_WHEEL' ? '🛞 Wheel' : '◀▶ Btns'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleWipers}
                      className={`h-8 px-2.5 rounded-full bg-stone-950/90 border shadow-lg flex items-center justify-center text-[11px] font-semibold active:scale-95 transition-all ${
                        wipersActive
                          ? 'bg-sky-400 text-stone-950 border-sky-200'
                          : 'bg-stone-950/70 border-white/15 text-stone-200'
                      }`}
                      title="Toggle Wipers / Weather Clear"
                    >
                      {wipersActive ? 'Wipers' : 'Off'}
                    </button>
                  </div>

                  {/* Choice 1: Sport 3-Spoke Leather & Brushed Aluminum Steering Wheel OR Choice 2: Steering Buttons */}
                  {touchControlMode === 'STEERING_WHEEL' ? (
                    <div
                      onPointerDown={handleWheelPointerDown}
                      onPointerMove={handleWheelPointerMove}
                      onPointerUp={handleWheelPointerUp}
                      onPointerCancel={handleWheelPointerUp}
                      className="relative w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] rounded-full bg-stone-950/85 border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.65)] flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
                      title="Drag around wheel to steer"
                    >
                      <div
                        ref={wheelElementRef}
                        className="w-[122px] h-[122px] sm:w-[134px] sm:h-[134px] flex items-center justify-center pointer-events-none will-change-transform"
                      >
                        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.88)]">
                          <defs>
                            <radialGradient id="rimDarkGrad" cx="35%" cy="28%" r="72%">
                              <stop offset="0%" stopColor="#3f3f46" />
                              <stop offset="55%" stopColor="#1c1917" />
                              <stop offset="100%" stopColor="#09090b" />
                            </radialGradient>
                            <linearGradient id="spokeMetalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#e2e8f0" />
                              <stop offset="45%" stopColor="#94a3b8" />
                              <stop offset="100%" stopColor="#475569" />
                            </linearGradient>
                            <radialGradient id="hornHubGrad" cx="40%" cy="32%" r="70%">
                              <stop offset="0%" stopColor="#27272a" />
                              <stop offset="100%" stopColor="#09090b" />
                            </radialGradient>
                            <linearGradient id="goldCenterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#fde047" />
                              <stop offset="100%" stopColor="#ca8a04" />
                            </linearGradient>
                          </defs>

                          {/* Brushed Metal 3-Spoke Subframe */}
                          <path
                            d="M 19 64 L 52 60 L 52 75 L 22 77 Z"
                            fill="url(#spokeMetalGrad)"
                            stroke="#0f172a"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M 121 64 L 88 60 L 88 75 L 118 77 Z"
                            fill="url(#spokeMetalGrad)"
                            stroke="#0f172a"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M 61 84 L 79 84 L 76 123 L 64 123 Z"
                            fill="url(#spokeMetalGrad)"
                            stroke="#0f172a"
                            strokeWidth="1.2"
                          />

                          {/* Outer Sculpted Leather Steering Rim */}
                          <circle cx="70" cy="70" r="55" fill="none" stroke="url(#rimDarkGrad)" strokeWidth="14" />
                          {/* Inner Specular Rim Highlight */}
                          <circle cx="70" cy="70" r="59.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
                          <circle cx="70" cy="70" r="49.5" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="1.2" />
                          {/* Perforated Side Grip Accents at 9 & 3 o'clock */}
                          <path d="M 18 52 A 55 55 0 0 0 18 88" fill="none" stroke="#27272a" strokeWidth="16" strokeLinecap="round" />
                          <path d="M 18 53 A 55 55 0 0 0 18 87" fill="none" stroke="#52525b" strokeWidth="10" strokeDasharray="2 3.5" opacity="0.55" />
                          <path d="M 122 52 A 55 55 0 0 1 122 88" fill="none" stroke="#27272a" strokeWidth="16" strokeLinecap="round" />
                          <path d="M 122 53 A 55 55 0 0 1 122 87" fill="none" stroke="#52525b" strokeWidth="10" strokeDasharray="2 3.5" opacity="0.55" />

                          {/* Top 12 o'clock Danfo Gold Centering Band */}
                          <path d="M 63 15.5 A 55 55 0 0 1 77 15.5" fill="none" stroke="url(#goldCenterGrad)" strokeWidth="14.5" strokeLinecap="butt" />

                          {/* Sculpted Center Airbag Hub & Emblem */}
                          <circle cx="70" cy="70" r="24" fill="url(#hornHubGrad)" stroke="#64748b" strokeWidth="2.2" />
                          <circle cx="70" cy="70" r="19" fill="none" stroke="rgba(250,204,21,0.4)" strokeWidth="1" />
                          <circle cx="70" cy="70" r="13.5" fill="url(#goldCenterGrad)" stroke="#09090b" strokeWidth="1.5" />
                          <text x="70" y="73" textAnchor="middle" fontSize="8" fontWeight="900" letterSpacing="0.5" fill="#09090b" fontFamily="sans-serif">
                            DANFO
                          </text>
                        </svg>
                      </div>
                    </div>
                  ) : (
                    <div className="relative w-[166px] sm:w-[182px] h-[78px] rounded-2xl bg-stone-950/90 border border-white/25 shadow-2xl flex items-center justify-between gap-3 px-2.5 select-none touch-none">
                      {/* Steer Left Button */}
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                          inputsRef.current.steerLeft = true;
                          inputsRef.current.steerRight = false;
                        }}
                        onPointerUp={(e) => {
                          e.stopPropagation();
                          inputsRef.current.steerLeft = false;
                        }}
                        onPointerCancel={() => {
                          inputsRef.current.steerLeft = false;
                        }}
                        onPointerLeave={() => {
                          inputsRef.current.steerLeft = false;
                        }}
                        className="flex-1 h-[60px] rounded-xl bg-slate-200/90 hover:bg-white active:scale-95 active:bg-sky-300 text-stone-900 shadow-lg flex items-center justify-center transition-transform touch-none cursor-pointer"
                        title="Steer Left (A / ◀)"
                      >
                        <ChevronLeft className="w-8 h-8 stroke-[3]" />
                      </button>

                      {/* Steer Right Button */}
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                          inputsRef.current.steerRight = true;
                          inputsRef.current.steerLeft = false;
                        }}
                        onPointerUp={(e) => {
                          e.stopPropagation();
                          inputsRef.current.steerRight = false;
                        }}
                        onPointerCancel={() => {
                          inputsRef.current.steerRight = false;
                        }}
                        onPointerLeave={() => {
                          inputsRef.current.steerRight = false;
                        }}
                        className="flex-1 h-[60px] rounded-xl bg-slate-200/90 hover:bg-white active:scale-95 active:bg-sky-300 text-stone-900 shadow-lg flex items-center justify-center transition-transform touch-none cursor-pointer"
                        title="Steer Right (D / ▶)"
                      >
                        <ChevronRight className="w-8 h-8 stroke-[3]" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* ── ON-FOOT WALK MODE JOYSTICK (BOTTOM-LEFT) ── */
            <div className="flex flex-col items-center pointer-events-auto">
              <div
                onPointerDown={handleWalkJoyPointerDown}
                onPointerMove={handleWalkJoyPointerMove}
                onPointerUp={handleWalkJoyPointerUp}
                onPointerCancel={handleWalkJoyPointerUp}
                className="relative w-28 h-28 rounded-full bg-stone-950/90 border-2 border-amber-400/80 shadow-2xl touch-none select-none flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <div className="absolute top-1 text-[8px] font-black text-amber-400/90 font-mono pointer-events-none">▲ W</div>
                <div className="absolute bottom-1 text-[8px] font-black text-amber-400/90 font-mono pointer-events-none">▼ S</div>
                <div className="absolute left-1.5 text-[8px] font-black text-amber-400/90 font-mono pointer-events-none">◀ A</div>
                <div className="absolute right-1.5 text-[8px] font-black text-amber-400/90 font-mono pointer-events-none">D ▶</div>
                <div
                  className="w-12 h-12 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-stone-950 font-black text-[9px] shadow-xl border-2 border-amber-200 flex items-center justify-center pointer-events-none transition-transform duration-75"
                  style={{
                    transform: `translate(${walkJoyVisual.x}px, ${walkJoyVisual.y}px)`,
                  }}
                >
                  WALK
                </div>
              </div>
              <div className="mt-1 text-[8px] font-mono font-bold text-amber-400 bg-stone-950/90 px-2 py-0.5 rounded-full border border-amber-500/40">
                DRAG TO WALK
              </div>
            </div>
          )}

          {/* ── BOTTOM-RIGHT: Start Engine / Get Out / Telemetry / REVERSE + GAS Pedals ── */}
          {!isSteppedDown ? (
            <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
              {!isDashHidden && (
                <>
                  {/* Prominent Engine Start Pill when Engine is OFF */}
                  {!isEngineRunning && hudFuel > 0 && hudHealth > 0 && (
                    <button
                      type="button"
                      onClick={toggleEngine}
                      className="h-9 px-3.5 mr-12 rounded-full bg-amber-400 hover:bg-amber-300 border-2 border-amber-200 text-stone-950 text-xs font-black font-['Bungee'] shadow-xl flex items-center gap-1.5 active:scale-95 transition-transform animate-pulse cursor-pointer"
                      title="Crank Ignition & Start Engine (K)"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>START ENGINE</span>
                    </button>
                  )}

                  {/* Get Out Pill */}
                  <button
                    type="button"
                    onClick={toggleStepDown}
                    className="h-9 px-3.5 mr-12 rounded-full bg-stone-950/90 border border-white/15 text-white hover:bg-stone-900 text-xs font-semibold shadow-xl flex items-center gap-2 active:scale-95 transition-transform"
                    title="Step Out of Bus (F)"
                  >
                    <span>🚪</span>
                    <span>Get out</span>
                  </button>

                  {/* Digital Speedometer + Road Name + Fuel/Health/Gear Strip */}
                  <div className="flex flex-col items-end pr-12 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-white tabular-nums leading-none">
                        {hudSpeed}
                      </span>
                      <span className="text-xs font-bold text-stone-200">km/h</span>
                    </div>
                    <div className="text-[11px] font-semibold text-stone-200 truncate max-w-[140px]">
                      {roadLabel}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold mt-0.5">
                      <span className={hudFuel < 20 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'}>⛽ {hudFuel}%</span>
                      <span className="text-stone-400">·</span>
                      <span
                        className={
                          hudHealth <= 30
                            ? 'text-rose-400 animate-pulse'
                            : hudHealth <= 65
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                        }
                        title="Vehicle Health (Smokes at <=30%)"
                      >
                        🛠️ {hudHealth}%
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className={gear === 'R' ? 'text-rose-300' : 'text-amber-300'}>{gear}</span>
                    </div>
                  </div>

                  {/* Side-by-Side Tall Red REVERSE & Taller Green GAS Pedals */}
                  <div className="flex items-end gap-2">
                    {/* Red REVERSE / BRAKE Pedal */}
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                        inputsRef.current.gas = false;
                        setIsGasPressed(false);
                        redReverseModeRef.current = true;
                        if (simRef.current.speed <= 2.5 || inputsRef.current.gear === 'R') {
                          if (!inputsRef.current.isEngineRunning) {
                            addFeedMessage('🔑 ENGINE IS OFF! Tap START ENGINE (or press K) first!');
                            soundEngine.playEngineIgnition(false);
                            return;
                          }
                          if (simRef.current.fuel <= 0 || simRef.current.health <= 0) {
                            return;
                          }
                          if (inputsRef.current.gear !== 'R') {
                            setGear('R');
                            inputsRef.current.gear = 'R';
                            soundEngine.playReverseGearEngaged();
                            soundEngine.playReverseBeep();
                          }
                          inputsRef.current.brake = false;
                          setIsBrakePressed(false);
                          inputsRef.current.gas = true;
                          setIsGasPressed(true);
                        } else {
                          inputsRef.current.brake = true;
                          setIsBrakePressed(true);
                          soundEngine.playAirBrakeHiss();
                        }
                      }}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                        redReverseModeRef.current = false;
                        inputsRef.current.brake = false;
                        inputsRef.current.gas = false;
                        setIsBrakePressed(false);
                        setIsGasPressed(false);
                      }}
                      onPointerCancel={(e) => {
                        e.stopPropagation();
                        redReverseModeRef.current = false;
                        inputsRef.current.brake = false;
                        inputsRef.current.gas = false;
                        setIsBrakePressed(false);
                        setIsGasPressed(false);
                      }}
                      className={`w-[60px] sm:w-[68px] h-[84px] sm:h-[94px] rounded-2xl flex flex-col items-center justify-end pb-2.5 px-1 select-none touch-none transition-all cursor-pointer bg-stone-950/90 border-2 shadow-2xl ${
                        isBrakePressed || (gear === 'R' && isGasPressed)
                          ? 'bg-rose-600/90 border-rose-200 scale-95 shadow-[0_0_24px_rgba(244,63,94,0.85)]'
                          : 'bg-rose-900/70 border-rose-400/75 hover:bg-rose-800/80'
                      }`}
                    >
                      <span className="text-[9px] sm:text-[10px] font-black tracking-wider text-white pointer-events-none">
                        REVERSE
                      </span>
                    </button>

                    {/* Green GAS Pedal */}
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                        if (simRef.current.fuel <= 0) {
                          addFeedMessage('⛽ OUT OF FUEL! Tank is empty (0%). Walk to a Fuel Station to refuel!');
                          return;
                        }
                        if (simRef.current.health <= 0) {
                          addFeedMessage('🔧 ENGINE DEAD (0% Health)! Visit a Mechanic Yard to repair!');
                          return;
                        }
                        if (!inputsRef.current.isEngineRunning) {
                          soundEngine.playEngineIgnition(false);
                          addFeedMessage('🔑 ENGINE IS OFF! Tap START ENGINE (or press K) first!');
                          return;
                        }
                        redReverseModeRef.current = false;
                        if (inputsRef.current.gear === 'R' || inputsRef.current.gear === 'N' || inputsRef.current.gear === 'P') {
                          setGear('D');
                          inputsRef.current.gear = 'D';
                        }
                        inputsRef.current.brake = false;
                        setIsBrakePressed(false);
                        inputsRef.current.gas = true;
                        setIsGasPressed(true);
                      }}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                        inputsRef.current.gas = false;
                        setIsGasPressed(false);
                      }}
                      onPointerCancel={(e) => {
                        e.stopPropagation();
                        inputsRef.current.gas = false;
                        setIsGasPressed(false);
                      }}
                      className={`w-[60px] sm:w-[68px] h-[112px] sm:h-[124px] rounded-2xl flex flex-col items-center justify-end pb-2.5 px-1 select-none touch-none transition-all cursor-pointer bg-stone-950/90 border-2 shadow-2xl ${
                        isGasPressed && gear !== 'R'
                          ? 'bg-emerald-500/95 border-emerald-200 scale-95 shadow-[0_0_26px_rgba(16,185,129,0.9)]'
                          : 'bg-emerald-900/70 border-emerald-400/75 hover:bg-emerald-800/80'
                      }`}
                    >
                      <span className="text-[10px] sm:text-[11px] font-black tracking-wider text-white pointer-events-none">
                        GAS
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* ── ON-FOOT WALK MODE BUTTONS (BOTTOM-RIGHT) ── */
            <div className="flex flex-col gap-2 items-end mb-1 pointer-events-auto">
              <button
                type="button"
                onClick={onOpenPhone}
                className="relative px-4 py-2.5 bg-violet-300 hover:bg-violet-200 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-2xl border-2 border-violet-100 active:scale-95 flex items-center gap-2 cursor-pointer"
                title="Open Smartphone & Bank App"
              >
                <Smartphone className="w-4 h-4" />
                <span>PHONE</span>
                {unreadMessagesCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>
              {onGoHome && (
                <button
                  onClick={onGoHome}
                  className="px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-2xl border-2 border-emerald-200 active:scale-95 flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>GO HOME</span>
                </button>
              )}
              <button
                onClick={toggleStepDown}
                className="px-4 py-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs font-['Bungee'] rounded-2xl shadow-2xl border-2 border-amber-200 active:scale-95 flex items-center gap-2"
              >
                <span>🚌</span>
                <span>GET IN BUS</span>
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* ═══════ ON-FOOT WALK MODE ACTION BAR (Cleanly positioned above bottom controls, never overlapping Waybill or Top HUD) ═══════ */}
      {!hideDrivingHud && isSteppedDown && (
        <div className="absolute bottom-[152px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 bg-stone-950/92 border border-amber-400/70 rounded-2xl px-2.5 py-1.5 shadow-2xl w-[94vw] max-w-md">
          <button
            onClick={() => {
              if (engineRef.current) {
                lookRef.current.yaw = engineRef.current.getYawOffsetToBus();
                lookRef.current.pitch = -0.04;
              } else {
                lookRef.current.yaw = 0;
                lookRef.current.pitch = -0.04;
              }
              addFeedMessage('🎯 Facing your parked yellow Danfo bus!');
            }}
            className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-400/50 rounded-full text-[10px] font-mono font-bold active:scale-95 cursor-pointer"
          >
            🎯 FACE BUS
          </button>
          <button
            onClick={toggleDoor}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border active:scale-95 cursor-pointer ${
              doorState === 'OPEN'
                ? 'bg-amber-400 text-stone-950 border-amber-200'
                : 'bg-stone-800 text-stone-200 border-stone-600'
            }`}
          >
            🚪 DOOR: {doorState}
          </button>
          <button
            onClick={toggleBoot}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border active:scale-95 cursor-pointer ${
              bootState === 'OPEN'
                ? 'bg-emerald-400 text-stone-950 border-emerald-200'
                : 'bg-stone-800 text-stone-200 border-stone-600'
            }`}
          >
            🧳 BOOT: {bootState}
          </button>
          <button
            onClick={onOpenPhone}
            className="px-2.5 py-1 bg-violet-400/25 hover:bg-violet-400/35 text-violet-200 border border-violet-400/60 rounded-full text-[10px] font-mono font-bold active:scale-95 cursor-pointer flex items-center gap-1"
          >
            <Smartphone className="w-3 h-3" />
            <span>PHONE</span>
          </button>
          <button
            onClick={() => {
              const randomNpc = LAGOS_NPCS[Math.floor(Math.random() * LAGOS_NPCS.length)];
              setActiveNpc(randomNpc);
            }}
            className="px-2.5 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/50 rounded-full text-[10px] font-mono font-bold active:scale-95 cursor-pointer"
          >
            🗣️ TALK NPC
          </button>
        </div>
      )}

      {/* NPC Modal */}
      {activeNpc && (
        <NpcInteractionModal
          npc={activeNpc}
          isOpen={true}
          walletNaira={gameState.walletNaira}
          onClose={() => setActiveNpc(null)}
          onSettleOrBuy={(cost, reward, msg) => {
            setGameState((prev) => {
              const nextWallet = Math.max(0, prev.walletNaira - cost + (reward?.cashNaira || 0));
              onUpdateSave?.({ walletNaira: nextWallet });
              return {
                ...prev,
                walletNaira: nextWallet,
              };
            });
            addFeedMessage(msg);
            setActiveNpc(null);
          }}
        />
      )}

      {/* 🚔 Joint Police & LASTMA Enforcement Command Modal */}
      <PoliceLastmaModal
        isOpen={isPoliceModalOpen}
        onClose={() => setIsPoliceModalOpen(false)}
        walletNaira={gameState.walletNaira}
        impoundFineDue={impoundFineDue}
        impoundReason={impoundReason || 'BLOCKING EXTENDED BUS STOP CURB'}
        hasRoadClearancePass={hasRoadClearancePass}
        onPayImpoundFine={(amount) => {
          if (gameState.walletNaira < amount) {
            addFeedMessage('⚠️ Insufficient cash to pay impound fine! Visit POS Lady or Bank.');
            return;
          }
          soundEngine.playCoin();
          setGameState((prev) => {
            const nextWallet = prev.walletNaira - amount;
            onUpdateSave?.({ walletNaira: nextWallet });
            return { ...prev, walletNaira: nextWallet };
          });
          setImpoundFineDue(0);
          setImpoundReason('');
          addFeedMessage(`✅ IMPOUND RELEASED: Paid ₦${amount.toLocaleString()} fine to LASTMA! Vehicle cleared.`);
        }}
        onBuyRoadClearancePass={() => {
          const cost = 25000;
          if (gameState.walletNaira < cost) {
            addFeedMessage('⚠️ Insufficient funds for Road Clearance Pass! Need ₦25,000.');
            return;
          }
          soundEngine.playCoin();
          setGameState((prev) => {
            const nextWallet = prev.walletNaira - cost;
            onUpdateSave?.({ walletNaira: nextWallet });
            return { ...prev, walletNaira: nextWallet };
          });
          setHasRoadClearancePass(true);
          addFeedMessage('🛡️ OFFICIAL ROAD CLEARANCE PASS ISSUED: Immune to LASTMA towing & fines for today!');
        }}
        onTriggerTestTow={() => {
          if (!engineRef.current) return;
          const res = engineRef.current.towPlayerVehicleToStation('ILLEGAL PARKING OUTSIDE EXTENDED BUS STOP', 12000);
          if (res.success) {
            soundEngine.playSiren(false);
            setImpoundFineDue(res.fineNaira);
            setImpoundReason('OBSTRUCTION & ILLEGAL CURB PARKING');
            addFeedMessage('🚨 LASTMA HEAVY TOW TRUCK DISPATCHED: Your Danfo was towed to Zone 2 Impound Yard! Pay fine to release.');
            setIsPoliceModalOpen(true);
          }
        }}
        addFeedMessage={addFeedMessage}
      />

      {/* 🚔 50-50 POLICE CHECKPOINT BRIBE / CITATION ENCOUNTER MODAL */}
      {activeCheckpointBribe && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[90] bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm bg-stone-900 border-2 border-blue-500/80 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-950 border border-blue-400 flex items-center justify-center text-2xl shrink-0">
                🚔
              </div>
              <div>
                <div className="text-[10px] font-mono font-black text-blue-300 uppercase tracking-wider">
                  {gameState.isNightTrip ? '🌙 Night Patrol Checkpoint' : '☀️ Highway Patrol Stop'}
                </div>
                <h3 className="text-base font-black font-['Bungee'] text-white leading-tight">
                  {activeCheckpointBribe.locationName}
                </h3>
              </div>
            </div>

            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 text-xs text-stone-200 leading-relaxed">
              "Oga driver, stop there! Your papers and headlamps need settling right now — drop <strong className="text-amber-300">₦{activeCheckpointBribe.bribeAmount.toLocaleString()}</strong> and carry go!"
            </div>

            <div className="flex items-center justify-between text-xs font-mono bg-stone-950/70 px-3 py-2 rounded-xl border border-stone-800">
              <span className="text-stone-400">Wallet Cash</span>
              <span className="font-bold text-emerald-400">₦{gameState.walletNaira.toLocaleString()}</span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={gameState.walletNaira < activeCheckpointBribe.bribeAmount}
                onClick={() => {
                  const bribe = activeCheckpointBribe.bribeAmount;
                  if (gameState.walletNaira < bribe) return;
                  soundEngine.playCoin();
                  bribesSettledRef.current += bribe;
                  triggerCashToast(-bribe, `-₦${bribe.toLocaleString()} Checkpoint Settled`);
                  setGameState((prev) => {
                    const nextWallet = Math.max(0, prev.walletNaira - bribe);
                    onUpdateSave?.({ walletNaira: nextWallet });
                    return { ...prev, walletNaira: nextWallet };
                  });
                  addFeedMessage(`💸 SETTLED CHECKPOINT: Paid ₦${bribe.toLocaleString()} at ${activeCheckpointBribe.locationName}. Road clear!`);
                  activeCheckpointBribeRef.current = false;
                  setActiveCheckpointBribe(null);
                }}
                className={`w-full py-3 rounded-xl font-black font-['Bungee'] text-xs transition-all cursor-pointer ${
                  gameState.walletNaira >= activeCheckpointBribe.bribeAmount
                    ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 shadow-lg active:scale-95'
                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                PAY ₦{activeCheckpointBribe.bribeAmount.toLocaleString()} SETTLEMENT
              </button>

              <button
                type="button"
                onClick={() => {
                  if (gameState.streetCred >= 180 && Math.random() < 0.5) {
                    soundEngine.playHorn(false);
                    addFeedMessage(`🛡️ CHECKPOINT ARGUED DOWN: Officer backed off at ${activeCheckpointBribe.locationName}! ₦0 paid.`);
                  } else {
                    const ticketCost = Math.min(gameState.walletNaira, 2500);
                    bribesSettledRef.current += ticketCost;
                    soundEngine.playSiren(false);
                    if (ticketCost > 0) {
                      triggerCashToast(-ticketCost, `-₦${ticketCost.toLocaleString()} Official Fine`);
                    }
                    setGameState((prev) => {
                      const nextWallet = Math.max(0, prev.walletNaira - ticketCost);
                      onUpdateSave?.({ walletNaira: nextWallet });
                      return { ...prev, walletNaira: nextWallet };
                    });
                    if (ticketCost < 2500) {
                      setImpoundFineDue((d) => d + (2500 - ticketCost));
                      setImpoundReason(`UNPAID CHECKPOINT TICKET AT ${activeCheckpointBribe.locationName.toUpperCase()}`);
                    }
                    addFeedMessage(`📄 CITATION ISSUED: Official checkpoint fine ₦2,500 at ${activeCheckpointBribe.locationName}!`);
                  }
                  activeCheckpointBribeRef.current = false;
                  setActiveCheckpointBribe(null);
                }}
                className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs transition-colors cursor-pointer"
              >
                REFUSE BRIBE (RISK ₦2,500 FINE)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
