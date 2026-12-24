import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { ThreeDrivingEngine, SceneUpdateParams, EngineDiagnosticsSnapshot } from '../game/three/ThreeDrivingEngine';
import { StreetNavigationTelemetry } from '../game/three/RoadManager';
import { SmallStreetSpotKind, RoadTier, getRoadTierAt, getSmallStreetStatus } from '../game/three/smallStreets';
import { evaluateBillboardCampaignsForDay } from '../game/billboards';
import {
  GameState,
  CameraViewMode,
  WalkCameraMode,
  GearPosition,
  DoorState,
  JunctionStop,
  GasStationBay,
  RoadsideShop,
  Passenger,
  PassengerArchetype,
  LagosDestination,
  DeliveryJob,
  PlayerOutfit,
  FinanceLogEntry,
  VehicleMaintenanceState,
  DrugItemId,
  ImportOrderRecord,
  BookedHotelRecord,
  LagosHotelSpec,
  BusModelId,
  OutDriveTier,
  OwnedBusinessRecord,
  RentedCommercialProperty,
  ExportBusinessCatalogItem,
  OwnedExportBusinessRecord,
  ExportShipmentRecord,
  CrimePathChoice,
  SupplierErrandState,
  SupplierDropPin,
  DarkwebCustomerOrder,
  CivilRegistryDocType,
  CivilRegistryState,
  DocumentValidityYears,
  ActiveNamedNpcTask,
  GraphicsQualityPreset,
  ApartmentUnitType,
  OwnedPropertyRecord,
  HouseTierId,
  WireIntroStatus,
  NdleaCheckpointEvent,
  MissionGoal,
  OshodiCourierRunState,
  RamazonBuyerHubId,
  RamazonItemId,
  AlabaGoodsId,
  AlabaWholesaleHubId,
  ExportPayoutTicket,
  HomeStorageBox,
  StoredItemRecord,
  UnilagDegreeId,
  UnilagEnrollmentState,
  LeasedOfficeRecord,
  OfficeSpaceSpec,
  OfficeNpcEmployeeRecord,
  CbcCompanyRecord,
  ImportedResaleVehicleUnit,
  InventoryItem,
  PhoneHardwareHealth,
  PhoneHardwareIssues,
  PhoneHardwarePartKey,
  DiyRepairSupplyId,
  CryptoPaymentSource,
  CryptoSymbol,
  LaptopTier,
  NaijaVestPortfolio,
  RamazonShipmentRecord,
  PortStoredVehicle,
  AccidentRepairTask,
  MechanicRepairJob,
  IslandDealershipState,
  BusinessAdTargetType,
  BusinessWeeklyAdCampaign,
  CbcBusinessCategory,
  FreightShipTierId,
  OwnedFreightShip,
  FreightVoyageOrder,
  ActiveOutDriveJob,
} from '../types/game';
import {
  BAG_MAX_ITEMS,
  VEHICLE_STORAGE_MAX_ITEMS,
  StorageLocationTarget,
  depositIntoHomeBoxes,
  getBagTotalItems,
  getTotalHomeStorageFree,
  getVehicleStorageUsed,
} from '../game/storageSystem';
import {
  getFoodFreshnessInfo,
  isShelfStableDrinkOrPackaged,
  stampCookedFoodFields,
  STOVE_INGREDIENTS,
} from '../game/cookingData';
import {
  checkNdleaCorridorZone,
  WIRE_NPC_INFO,
  MuiloxVipTableSpec,
  MuiloxLoungeNpc,
  RAMAZON_BUYER_HUBS,
  ALABA_WHOLESALE_BUYER_HUBS,
  HACKED_RIG_DAILY_LIMIT,
  HACKED_RIG_MONTHLY_LIMIT,
  HACKED_RIG_PRICE_USD,
  MARKET_ASSET_MAP,
  NAIJAVEST_CRYPTO,
  WIRE_COLE_HACKED_RIG_MILESTONE_USD,
  btcToUsd,
  getLiveUsdNgnRate,
} from '../game/naijaVestAndUnderground';
import { RamazonOffloadModal } from './RamazonAndPayoutViews';
import { AlabaMarketModal } from './AlabaMarketModal';
import { CustomCarShopModal } from './CustomCarShopModal';
import {
  LagosGarageSpec,
  OFFICE_SPACES_FOR_RENT,
  AHMEDA_KINGPIN_INFO,
  DRUG_MAP,
} from '../game/economyData';
import { soundEngine } from '../audio/soundEngine';
import { howlerAudio } from '../audio/howlerAudio';
import { afrobeatRadio } from '../audio/afrobeatRadio';
import { useDanfoStore } from '../game/store/useDanfoStore';
import { computeLagosRoutePath, LAGOS_DISCOVERY_ZONES, LagosDiscoveryZone } from '../game/worldMapData';
import { LagosNpc, NamedMapNpc } from '../game/npcData';
import {
  DEALERSHIP_VEHICLE_MAP,
  isElectricVehicleId,
  isThreeWheelerId,
  isCommercialPassengerVehicleId,
  getOutDriveEligibility,
  computeOutDriveTripFare,
  getVehicleTankCapacityLiters,
  litersToGallons,
  AC_COMPRESSOR_FAIL_THRESHOLD,
} from '../game/dealershipData';
import { ErrorBoundary } from './ErrorBoundary';
import { NpcInteractionModal } from './NpcInteractionModal';
import { GasStationServiceModal } from './GasStationServiceModal';
import { MechanicServiceModal } from './MechanicServiceModal';
import { PoliceLastwaModal } from './PoliceLastwaModal';
import type { DutyAgencyId, EnforcementThresholdInput } from '../game/enforcementData';
import { BoutiqueWardrobeModal } from './BoutiqueWardrobeModal';
import { EyeFitnessGymModal } from './EyeFitnessGymModal';
import { LoungeModal, LoungeMenuItem } from './LoungeModal';
import { HousingAgencyModal } from './HousingAgencyModal';
import { CivilRegistryModal } from './CivilRegistryModal';
import { ApapaPortModal } from './ApapaPortModal';
import { NachoExportModal } from './NachoExportModal';
import { HotelShortLet2D } from './HotelShortLet2D';
import { NdleaCheckpointModal } from './NdleaCheckpointModal';
import { UnilagCampusModal } from './UnilagCampusModal';
import { ComputerVillageRepairModal } from './ComputerVillageRepairModal';
import { CommercialInterior2D, CommercialInteriorTarget, WalkableBusinessSpec } from './CommercialInterior2D';
import { MultiplayerLiveHud } from './MultiplayerLiveHud';
import { CoopRaceHud } from './CoopRaceHud';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import {
  useCoopMatchStore,
  COOP_CORRIDOR_STOPS,
} from '../game/multiplayer/coopMatchEngine';
import {
  BUS_PRESETS,
  PASSENGER_NAMES,
  SAMPLE_DELIVERY_JOBS,
  BASE_FUEL_PRICE_PER_LITER,
  MIN_FUEL_PRICE_PER_LITER,
  NORMAL_MAX_FUEL_PRICE_PER_LITER,
  SCARCITY_MAX_FUEL_PRICE_PER_LITER,
  JERRYCAN_CAPACITY_LITERS,
  JERRYCAN_EMPTY_STATION_PRICE,
  JERRYCAN_BLACKMARKET_FILLED_PRICE,
  JERRYCAN_BLACKMARKET_REFILL_PER_LITER,
  BOUTIQUE_LOCATION_METERS,
  LOUNGE_LOCATION_METERS,
  HOUSING_AGENCY_LOCATION,
  HOUSING_AGENCY_FEE_NAIRA,
  CIVIL_REGISTRY_LOCATION,
  PLAYER_OUTFITS,
  CONDUCTOR_ROSTER,
  REPAIR_KIT_ITEM_ID,
  REPAIR_KIT_REPAIR_PERCENT,
  REPAIR_KIT_INVENTORY_TEMPLATE,
  NURTW_MAJOR_PARK_UIDS,
  NURTW_ENFORCER_STOP_Z_LIST,
  getDailyNurtwTicketCost,
  getAssociationStopFare,
  getParkBayLoadingFee,
  isIslandLocationStop,
  evaluateFuelPricesForDay,
  getLagosWeather,
  LagosWeatherState,
  getMotorParkById,
  getParkSpawnCoords,
  MOTOR_PARK_SPAWN_LOCATIONS,
  getBusStopByUid,
  getBusStopSpawnCoords,
  DEFAULT_JUNCTIONS,
  DEFAULT_ROADSIDE_SHOPS,
  BLUE_LINE_STATIONS,
  BlueLineStation,
  PORTABLE_SOLAR_GEN_PRICE,
  GRAPHICS_QUALITY_PRESETS,
  getHomeParkingSlotIds,
  getSolarTierFromPackageId,
} from '../game/config';
import { getStoryQuestMeta } from '../game/storyline5Acts';
import { GRAPHICS_QUALITY_MENU_OPTIONS } from '../game/graphicsSettings';
import { 
  Fuel, 
  DoorOpen, 
  DoorClosed, 
  Smartphone, 
  Package, 
  MapPin, 
  Footprints, 
  Car, 
  AlertTriangle,
  UserCheck,
  UserPlus,
  Coins,
  Store,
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
  Activity,
  CloudRain,
  Trophy,
  Shirt,
  User,
  Radio,
  Music,
  Snowflake,
  Anchor,
  Hotel,
  PlaneTakeoff,
  Waves,
  ClipboardList,
  CheckCircle2,
  Signal,
  Backpack,
  GraduationCap,
  MoreVertical,
  Laptop,
  Tablet as TabletIcon,
  Lock,
  Unlock,
  Wallet,
} from 'lucide-react';
import { NeedsPanel } from './NeedsPanel';
import { formatWorldClock, isNightWorldMinutes, formatGameDate, WORLD_MINUTES_PER_REAL_SECOND } from '../hooks/useGameSave';
import {
  HomeBroadbandState,
  MOBILE_CARRIERS,
  MobileCarrierId,
} from '../game/digitalEcosystem';
import { formatMbCompact } from './PhoneEcosystemApps';

export interface ShiftLedgerSummary {
  faresCollected: number;
  waybillEarnings: number;
  passengersDelivered: number;
  passengersLost?: number;
  fuelAndRepairsCost: number;
  bribesSettled: number;
}


// Determine bus-stop pickup direction based on which part/side of the stop the driver pulled into:
// true = Left/Northbound (-Z toward Mainland/Oshodi), false = Right/Southbound (+Z toward CMS/Island/Ajah/Epe)
const resolveStopPickupSideDirection = (
  stop: JunctionStop,
  playerX: number,
  headingYaw: number
): boolean => {
  if (stop.side === 'LEFT') return true;
  if (stop.side === 'RIGHT') return false;
  const roadCenterX = stop.isOffCorridor ? (stop.xOffsetMeters || 0) : 0;
  const lateralOffset = playerX - roadCenterX;
  if (lateralOffset >= 0.8) return true;
  if (lateralOffset <= -0.8) return false;
  return Math.cos(headingYaw) < -0.15;
};

// Passengers may only board when pulled into the last lane close to a bus stop and stopped completely.
const BOARDING_FULL_STOP_KMH = 1.0;

const getBusStopCurbLaneCheck = (
  stop: JunctionStop,
  playerX: number
): { inCurbLane: boolean; hint: string } => {
  if (stop.isOffCorridor) {
    const centerX = stop.xOffsetMeters || 0;
    if (Math.abs(centerX - 88) < 1) {
      // Island Expressway (76m deck: outer express lanes + service lanes near curbs)
      const inRightOuter = playerX >= 44 && playerX <= 62;
      const inLeftOuter = playerX >= 114 && playerX <= 132;
      const effectiveSide = stop.side || 'BOTH';
      const ok =
        effectiveSide === 'LEFT'
          ? inLeftOuter
          : effectiveSide === 'RIGHT'
          ? inRightOuter
          : inRightOuter || inLeftOuter;
      return {
        inCurbLane: ok,
        hint:
          effectiveSide === 'LEFT'
            ? 'Pull into the last left lane close to the bus stop first.'
            : effectiveSide === 'RIGHT'
            ? 'Pull into the last right lane close to the bus stop first.'
            : 'Pull into the last lane close to the bus stop first.',
      };
    }
    return {
      inCurbLane: Math.abs(playerX - centerX) <= 22,
      hint: 'Pull close to the bus stop curb lane first.',
    };
  }

  // Main 48m Lagos Expressway (centerX = 0, lane dashes up to ±20.3, curbs at ±24.2, bay center ±21.4)
  const isLagoonEast = stop.distanceMarkerMeters >= 1980;
  const effectiveSide = isLagoonEast ? 'RIGHT' : stop.side || 'BOTH';
  const absX = Math.abs(playerX);
  const inOuterBand = absX >= 19.2 && absX <= 28.0;
  if (effectiveSide === 'RIGHT') {
    return {
      inCurbLane: inOuterBand && playerX < 0,
      hint: 'Pull into the last right lane close to the bus stop first.',
    };
  }
  if (effectiveSide === 'LEFT') {
    return {
      inCurbLane: inOuterBand && playerX > 0,
      hint: 'Pull into the last left lane close to the bus stop first.',
    };
  }
  return {
    inCurbLane: inOuterBand,
    hint: 'Pull into the last lane close to the bus stop first.',
  };
};

// Keep Island pickups Island-bound in the stop's travel direction (Mainland returns only on Left/Northbound gateway stops)
const getDirectionalTargetStops = (
  allStops: JunctionStop[],
  fromStop: JunctionStop,
  goingLeftNorth: boolean,
  isKeke: boolean
): JunctionStop[] => {
  const fromIsIsland = isIslandLocationStop(fromStop);
  if (fromIsIsland) {
    const directionalIsland = allStops
      .filter(
        (j) =>
          j.uid !== fromStop.uid &&
          isIslandLocationStop(j) &&
          (goingLeftNorth
            ? j.distanceMarkerMeters < fromStop.distanceMarkerMeters - 25
            : j.distanceMarkerMeters > fromStop.distanceMarkerMeters + 25)
      )
      .sort((a, b) =>
        goingLeftNorth
          ? b.distanceMarkerMeters - a.distanceMarkerMeters
          : a.distanceMarkerMeters - b.distanceMarkerMeters
      );

    if (!goingLeftNorth) {
      return directionalIsland.length > 0
        ? directionalIsland
        : allStops.filter((j) => j.uid !== fromStop.uid && isIslandLocationStop(j));
    }

    const canBridgeReturnMainland =
      !isKeke && (fromStop.distanceMarkerMeters <= 5960 || directionalIsland.length === 0);
    const mainlandReturnStops = canBridgeReturnMainland
      ? allStops
          .filter(
            (j) =>
              !j.isOffCorridor &&
              !isIslandLocationStop(j) &&
              j.distanceMarkerMeters >= 380 &&
              j.distanceMarkerMeters <= 5400
          )
          .sort((a, b) => b.distanceMarkerMeters - a.distanceMarkerMeters)
      : [];

    const combined = [...directionalIsland, ...mainlandReturnStops];
    return combined.length > 0
      ? combined
      : allStops.filter((j) => j.uid !== fromStop.uid && isIslandLocationStop(j));
  }

  const mainlandDirectional = allStops
    .filter(
      (j) =>
        j.uid !== fromStop.uid &&
        !j.isOffCorridor &&
        !isIslandLocationStop(j) &&
        (goingLeftNorth
          ? j.distanceMarkerMeters < fromStop.distanceMarkerMeters - 25
          : j.distanceMarkerMeters > fromStop.distanceMarkerMeters + 25)
    )
    .sort((a, b) =>
      goingLeftNorth
        ? b.distanceMarkerMeters - a.distanceMarkerMeters
        : a.distanceMarkerMeters - b.distanceMarkerMeters
    );

  if (!goingLeftNorth && !isKeke) {
    const islandAhead = allStops
      .filter((j) => j.uid !== fromStop.uid && isIslandLocationStop(j))
      .sort((a, b) => a.distanceMarkerMeters - b.distanceMarkerMeters);
    return [...mainlandDirectional, ...islandAhead];
  }

  if (mainlandDirectional.length > 0) return mainlandDirectional;
  return allStops.filter(
    (j) => !j.isOffCorridor && !isIslandLocationStop(j) && j.uid !== fromStop.uid
  );
};

type RadioStationId = 'WAZOBIA_95' | 'EKO_FUJI' | 'HIGHLIFE';
type RushHourMode = 'MORNING_ISLAND' | 'EVENING_MAINLAND' | 'NONE';
const computeRushHourMode = (minutes: number): RushHourMode => {
  const wrapped = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  if (wrapped >= 390 && wrapped < 630) return 'MORNING_ISLAND';
  if (wrapped >= 990 && wrapped < 1230) return 'EVENING_MAINLAND';
  return 'NONE';
};

interface ThreeDrivingSimulatorProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onFinishShift: (terminalReached?: boolean, summary?: ShiftLedgerSummary) => void;
  onConductorAction: (action: 'CALLING' | 'COLLECTING' | 'SLAPPING_VAN' | 'SETTLING' | 'GIVE_CHANGE') => void;
  onHireConductor: () => void;
  onOpenPhone: () => void;
  onOpenLeaderboard?: () => void;
  isPhoneOpen?: boolean;
  isOverlayOpen?: boolean;
  busColorHex?: string;
  busStripeColorHex?: string;
  onOpenInventory: () => void;
  onOpenWallet?: () => void;
  walletCardCount?: number;
  onOpenMap?: () => void;
  onGoHome?: (summary?: ShiftLedgerSummary, visitedTierIndex?: number) => void;
  onUpdateSave?: (updates: any) => void;
  onOpenPosOrBank?: (mode: 'POS_KIOSK' | 'BANK_HALL', allowBankHall?: boolean) => void;
  onOpenAtmOs?: (bankLabel: string) => void;
  actionFeed: string[];
  addFeedMessage: (msg: string) => void;
  onCompleteTutorialDrive?: () => void;
  towRequest?: { id: number; destType: 'GAS' | 'MECHANIC'; destName: string; feeNaira: number } | null;
  onTowComplete?: () => void;
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  ownedOutfitIds?: string[];
  onEquipOutfit?: (outfitId: string) => void;
  onBuyOutfit?: (outfit: PlayerOutfit) => boolean;
  homeTierIndex?: number;
  unlockedHouses?: string[];
  ikoyiUnlocked?: boolean;
  onCreatePikpokPost?: (caption: string, compressedImageDataUrl?: string) => void;
  onSprayCash?: (amountNaira: number, contextLabel?: string) => boolean;
  onRentHouseViaAgency?: (houseId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  isUberRegistered?: boolean;
  onRecordUberTrip?: (fareNaira: number) => void;
  pendingOutDriveStop?: {
    uid: string;
    name: string;
    targetX?: number;
    targetZ?: number;
    isOffCorridor?: boolean;
  } | null;
  onConsumeOutDriveStop?: () => void;
  danfoSpawnedAtBusStop?: boolean;
  onBoardSpawnedDanfo?: () => void;
  onOpenDealership?: (dealershipId?: string) => void;
  encounteredNpcIds?: string[];
  npcRapport?: Record<string, number>;
  completedNpcTaskIds?: string[];
  onEncounterNpc?: (npcId: string) => void;
  onChatWithNamedNpc?: (npcId: string, rapportGain?: number) => void;
  onCompleteNamedNpcTask?: (npc: NamedMapNpc) => void;
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  acActive?: boolean;
  onToggleAc?: () => void;
  onSetAcActive?: (active: boolean) => void;
  onEngineStateChange?: (running: boolean) => void;
  drugInventory?: Partial<Record<DrugItemId, number>>;
  streetHeat?: number;
  importOrders?: ImportOrderRecord[];
  bookedHotel?: BookedHotelRecord | null;
  activeOutDriveJob?: ActiveOutDriveJob | null;
  onPickupOutDriveCustomer?: () => void;
  onCompleteOutDriveJob?: (fareNaira: number, acWasOn: boolean) => void;
  onBookHotel?: (hotel: LagosHotelSpec, nights: number, payFrom: 'WALLET' | 'BANK') => boolean;
  onUpdateHotelFloor?: (floor: number) => void;
  onCheckOutHotel?: () => void;
  onClearImportOrder?: (orderId: string, payFrom: 'WALLET' | 'BANK', expedite?: boolean) => boolean;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  onBuyBusiness?: (bizId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onRentCommercial?: (propId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onRepairAccidentPart?: (partId: string, costNaira: number) => void;
  onRepairAC?: (costNaira: number, mode?: 'RECHARGE' | 'REPLACE_COMPRESSOR') => void;
  onBuyLadipoAcCompressor?: (targetBusId?: string, payFrom?: 'WALLET' | 'BANK') => boolean;
  onUpdateAcCompressorHealth?: (busId: string, nextHealth: number, failedNow?: boolean) => void;
  onMonthlyEngineService?: (costNaira: number) => void;
  onReplaceEngineLocal?: (costNaira: number) => void;
  onDegradeEngineHealth?: (delta: number, knockOut: boolean) => void;
  onRecordVehicleMileage?: (busId: string, deltaKm: number) => void;
  onWashVehicle?: (busId: string, costNaira: number) => boolean;
  onConfiscateAndSettle?: (fineNaira: number) => void;
  activeDutyRole?: 'NONE' | 'LASTWA' | 'POLICE';
  purchasedDutyForms?: DutyAgencyId[];
  enrolledDutyRoles?: DutyAgencyId[];
  dutyDailyEarnedNaira?: number;
  dutyDailyShiftsPlayed?: number;
  dutyRankXp?: Partial<Record<DutyAgencyId, number>>;
  dutyLastSalaryPaidDay?: Partial<Record<DutyAgencyId, number>>;
  enforcementThresholdStats?: EnforcementThresholdInput;
  onBuyDutyForm?: (agency: DutyAgencyId) => { ok: boolean; msg: string };
  onEnrollDutyAgency?: (agency: DutyAgencyId) => { ok: boolean; msg: string };
  onOpenDutyMiniGame?: (agency?: DutyAgencyId) => void;
  playerNetWorthNaira?: number;
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  exportShipments?: ExportShipmentRecord[];
  exportPayoutTickets?: ExportPayoutTicket[];
  onStartExportBusiness?: (item: ExportBusinessCatalogItem, payFrom: 'WALLET' | 'BANK') => boolean;
  onDispatchExportShipment?: (businessId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onCollectExportPayout?: (shipmentId: string) => boolean;
  ownedGarageIds?: string[];
  garageStoredVehicles?: Record<string, BusModelId | null>;
  onBuyGarage?: (garage: LagosGarageSpec, payFrom: 'WALLET' | 'BANK') => boolean;
  onParkVehicleInGarage?: (garage: LagosGarageSpec, vehicleId: BusModelId) => boolean;
  onRetrieveGarageVehicle?: (
    garage: LagosGarageSpec,
    storedVehicleId: BusModelId,
    swapCurrentVehicleId: BusModelId | null
  ) => boolean;
  crimeChoice?: CrimePathChoice;
  supplierUnlocked?: boolean;
  supplierTrust?: number;
  supplierErrand?: SupplierErrandState | null;
  activeSupplierDrop?: SupplierDropPin | null;
  vehicleHiddenStorage?: Record<string, Partial<Record<DrugItemId, number>>>;
  darkwebUnlocked?: boolean;
  darkwebDownloaded?: boolean;
  activeDarkwebOrder?: DarkwebCustomerOrder | null;
  onChooseLawAbiding?: () => void;
  onAskBartenderForSupplier?: () => void;
  onDownloadDarkweb?: () => void;
  onPickupSupplierErrandOshodi?: () => void;
  onCompleteSupplierErrand?: () => void;
  onRetrieveSupplierDrop?: (busId: BusModelId | string) => boolean;
  onCompleteDarkwebDelivery?: (orderId: string, busId: BusModelId | string) => boolean;
  isDrugMissionActive?: boolean;
  oshodiCourierRun?: OshodiCourierRunState | null;
  kushGrams?: number;
  cornerDistrictRep?: Record<string, number>;
  cornerDistrictHeat?: Record<string, number>;
  wireColeTotalUsdTraded?: number;
  muilox10kInviteUnlocked?: boolean;
  onPickupOshodiCourier?: () => void;
  onCompleteOshodiCourier?: () => void;
  onOrderMuiloxVipTable?: (table: MuiloxVipTableSpec) => boolean;
  onTalkMuiloxNpc?: (npc: MuiloxLoungeNpc) => void;
  onMeetMuiloxForbeesCeleb?: (celebName: string, celebTitle: string) => void;
  onSpotVipConvoy?: (celebName: string, pickupCount: number, celebId: string) => void;
  onOpenChurch?: () => void;
  ownedPoloHorseIds?: string[];
  bronzeCrossEquipped?: boolean;
  storyQuestStep?: string;
  mainlandPassengersUnlocked?: boolean;
  passengerTutorialSeen?: boolean;
  rasakiDeferredAtIslandPark?: boolean;
  mainlandParkTicketExpiryDay?: number;
  islandParkTicketExpiryDay?: number;
  wireColeRideStage?: 'NONE' | 'WAITING_PICKUP' | 'ONBOARD';
  onSetWireColeRideStage?: (stage: 'NONE' | 'WAITING_PICKUP' | 'ONBOARD') => void;
  onTriggerWireBagEvent?: () => void;
  onAdvanceStoryQuest?: (actionId: string, payload?: Record<string, any>) => { ok: boolean; msg: string };
  ownedMjiDroneId?: string | null;
  requestedDroneLaunchNonce?: number;
  requestedCivilRegistryNonce?: number;
  hasPortableSolarPanel?: boolean;
  portableSolarGenCharges?: number;
  onConsumePortableSolarGenCharge?: () => boolean;
  onWorkSideStreetCorner?: (
    districtId: string,
    districtName: string,
    hours: 1 | 3,
    roadTier?: number
  ) => { ok: boolean; busted?: boolean; gramsSold: number; earnedNaira: number; msg: string };
  pourJerrycanSignal?: { id: string; nonce: number } | null;
  civilRegistry?: CivilRegistryState;
  onRegisterCivilDocument?: (
    docType: CivilRegistryDocType,
    validityYears: DocumentValidityYears | null,
    feeNaira: number,
    payFrom: 'WALLET' | 'BANK'
  ) => boolean;
  hasValidIslandWorkPass?: boolean;
  onQuickBuyIslandWorkPass?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  ownedFreightShips?: OwnedFreightShip[];
  freightVoyages?: FreightVoyageOrder[];
  apapaFreightRevenueNaira?: number;
  apapaVoyagesCompleted?: number;
  onBuyFreightShip?: (
    tierId: FreightShipTierId,
    customName?: string,
    payFrom?: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onLaunchFreightVoyage?: (params: {
    shipId: string;
    cargoType: 'BULK_CARS' | 'BULK_CARGO' | 'MEGA_CHARTER';
    containersUsed: number;
    targetVehicleIds?: BusModelId[];
    bulkCargoTierId?: string;
    payFrom: 'BANK' | 'WALLET';
  }) => { ok: boolean; msg: string };
  onClaimFreightVoyage?: (
    voyageId: string,
    carDisposition?: 'INSTANT_WHOLESALE' | 'PORT_YARD',
    payoutTarget?: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  activeMissionMeta?: MissionGoal | null;
  activeNamedNpcTask?: ActiveNamedNpcTask | null;
  onStartNamedNpcTask?: (npc: NamedMapNpc, alreadyAtNpc?: boolean) => boolean;
  onAdvanceNamedNpcTask?: () => void;
  onCancelNamedNpcTask?: () => void;
  discoveredLandmarks?: string[];
  onDiscoverLandmark?: (zone: LagosDiscoveryZone) => void;
  solarPackageId?: string | null;
  hasPortableSolarGen?: boolean;
  solarBatteryPercent?: number;
  solarBatteryCount?: number;
  graphicsQuality?: GraphicsQualityPreset;
  apartmentUnitType?: ApartmentUnitType;
  ownedProperties?: OwnedPropertyRecord[];
  activePropertyId?: string;
  onBuyOrRentProperty?: (opts: {
    houseId: HouseTierId;
    unitType?: ApartmentUnitType;
    tenure: 'RENTED' | 'OWNED';
    payFrom: 'WALLET' | 'BANK';
  }) => boolean;
  onMoveIntoProperty?: (propertyId: string) => void;
  onParkVehicleInHomeSlot?: (slotId: string, vehicleId: BusModelId) => boolean;
  onRetrieveHomeSlotVehicle?: (
    slotId: string,
    storedVehicleId: BusModelId,
    swapCurrentVehicleId: BusModelId | null
  ) => boolean;
  onBuyPortableSolarGen?: () => boolean;
  onChargeEvWithSolar?: (nextFuelPct: number) => void;
  wireStatus?: WireIntroStatus;
  laptopOwned?: boolean;
  hasDeskAndChair?: boolean;
  onAcceptWire?: () => void;
  onDeclineWire?: () => void;
  onBuyLaptop?: (cryptoSource?: CryptoPaymentSource) => boolean;
  onBuyHackedPcRig?: (
    cryptoSource: CryptoPaymentSource,
    qty: number
  ) => { ok: boolean; msg: string };
  laptopTier?: LaptopTier;
  hackedRigReserveCount?: number;
  wireCole100kRigUnlocked?: boolean;
  wireColeHackedRigMonthlyCount?: number;
  wireColeHackedRigDailyCount?: number;
  naijaVest?: NaijaVestPortfolio;
  usdtNairaPrice?: number;
  onNdleaOutcome?: (outcome: {
    action: 'SEARCH' | 'SETTLE' | 'FLEE';
    caught: boolean;
    corridorName: string;
    contrabandCount: number;
    fineNaira: number;
  }) => void;
  stepOutHouseDoorNonce?: number;
  spawnVehicleAtHouseApron?: boolean;
  heatFatigue?: boolean;
  sleepBuffUntilDay?: number;
  phoneBatteryPercent?: number;
  hasPowerBank?: boolean;
  powerBankPercent?: number;
  onUsePowerBank?: () => boolean;
  onChargePhone?: () => boolean;
  powerOnline?: boolean;
  onToggleHomeGenerator?: () => boolean;
  onRefuelGeneratorWithJerrycan?: () => boolean;
  onServiceGenerator?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  onChangeGraphicsQuality?: (preset: GraphicsQualityPreset) => void;
  hasMoonlinkDish?: boolean;
  onWorldDayRolloverTick?: (nextDayNum: number, nextClock: string) => void;
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales?: Record<string, number>;
  lastRamazonOfficeSaleDay?: number;
  onClearRamazonAtPort?: (
    shipmentId: string,
    payFrom?: 'WALLET' | 'BANK',
    expedite?: boolean
  ) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (
    shipmentId: string,
    destination?: 'VEHICLE' | 'BAG'
  ) => { ok: boolean; msg: string };
  onSellRamazonCargo?: (
    itemId: RamazonItemId,
    qty: number,
    targetAccount: 'BANK' | 'WALLET',
    source?: 'VEHICLE' | 'BAG' | 'AUTO'
  ) => { ok: boolean; earnedNaira: number; traceCooled: number; msg: string };
  onSellRamazonAtOwnOffice?: (
    companyId: string,
    boxId: string,
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; earnedNaira: number; msg: string };
  alabaCargoInventory?: Partial<Record<AlabaGoodsId, number>>;
  alabaHomeElectronicsCargo?: string[];
  ownedFurniture?: string[];
  onBuyAlabaHomeElectronic?: (
    itemId: string,
    payFrom: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onBuyAlabaGoodsToVehicle?: (
    itemId: AlabaGoodsId,
    qty: number,
    payFrom: 'WALLET' | 'BANK',
    pinDestination?: boolean
  ) => { ok: boolean; msg: string };
  onSellAlabaCargoAtHub?: (
    itemId: AlabaGoodsId,
    qty: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; earnedNaira: number; msg: string };
  onNavigateToAlabaBuyer?: (hubId: AlabaWholesaleHubId) => void;
  onSendAlabaToHomeStorage?: (itemId: AlabaGoodsId, qty: number) => { ok: boolean; msg: string };
  onReduceStreetHeat?: (amount: number, reason?: string) => void;
  onResprayVehicleClearHeat?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onClearRecordAtRegistry?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onClearHeatAtLounge?: () => { ok: boolean; msg: string };
  installedHiddenStorageVehicles?: Record<string, boolean>;
  vehicleStorageItems?: Record<string, StoredItemRecord[]>;
  homeStorageBoxes?: HomeStorageBox[];
  onInstallVehicleHiddenStorage?: (targetBusId?: string) => { ok: boolean; msg: string };
  onTransferStorageItem?: (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  mobileCarrierId?: MobileCarrierId;
  mobileDataMb?: number;
  homeBroadband?: HomeBroadbandState;
  onOpenDataTopUp?: () => void;
  laptopBroken?: boolean;
  laptopHealth?: number;
  laptopInBag?: boolean;
  onToggleLaptopInBag?: () => { ok: boolean; msg: string };
  onRepairLaptopAtComputerVillage?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  unilagEnrollment?: UnilagEnrollmentState;
  onEnrollUnilagDegree?: (
    degreeId: UnilagDegreeId,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onStudyUnilagSession?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  onWorkUnilagCareerShift?: (degreeId: UnilagDegreeId) => { ok: boolean; msg: string };
  leasedOffices?: LeasedOfficeRecord[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  cbcCompanies?: CbcCompanyRecord[];
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  onLeaseOfficeSpace?: (officeId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onRegisterCbcCompany?: (
    name: string,
    category: CbcBusinessCategory,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onRequestCompanyBankAccount?: (
    companyId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onDepositCompanyBank?: (
    companyId: string,
    amountNaira: number,
    fromAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onWithdrawCompanyBank?: (
    companyId: string,
    amountNaira: number
  ) => { ok: boolean; msg: string };
  onAssignCompanyOffice?: (
    companyId: string,
    officeId: string | null
  ) => { ok: boolean; msg: string };
  onHireOfficeNpc?: (
    candidateId: string,
    officeId: string,
    companyId: string | null
  ) => { ok: boolean; msg: string };
  onManageOfficeNpc?: (
    employeeId: string,
    action: 'FIRE' | 'ASSIGN',
    officeId?: string,
    companyId?: string | null
  ) => { ok: boolean; msg: string };
  onLaunchBusinessWeeklyAd?: (
    businessId: string,
    businessName: string,
    businessType: BusinessAdTargetType,
    packageId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  phoneRooted?: boolean;
  onRootPhone?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  importedResaleUnits?: ImportedResaleVehicleUnit[];
  onSellImportedVehicle?: (unitId: string, payoutTarget?: 'BANK' | 'WALLET') => boolean;
  onSellProperty?: (propertyId: string) => boolean;
  onSellBulkToAhmeda?: (payoutTarget?: 'BANK' | 'WALLET') => boolean;
  ahmedaTotalBulkSoldNaira?: number;
  onOpenMyBiz?: () => void;
  businessMonthlyWashes?: Record<string, { monthKey: number; count: number }>;
  laptopBtcBalance?: number;
  dayNumber?: number;
  onBuyWholesaleStoreStock?: (
    companyId: string,
    productId: string,
    qty: number,
    payFrom: 'PERSONAL_BANK' | 'COMPANY_BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onResellStoreStock?: (
    companyId: string,
    productId: string,
    qty: number,
    useStolenBtcWash: boolean
  ) => { ok: boolean; msg: string };
  onRunAgencyBusinessSale?: (
    businessId: string,
    businessName: string,
    estimatedSaleProfitNaira: number,
    useStolenBtcWash: boolean
  ) => { ok: boolean; msg: string };
  requestedOffice2DId?: string | null;
  onConsumeRequestedOffice2D?: () => void;
  phoneLeftAtHome?: boolean;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  phoneRepairTrained?: boolean;
  laptopRepairTrained?: boolean;
  phoneRepairTrainingCompleteDay?: number;
  laptopRepairTrainingCompleteDay?: number;
  bagInventory?: InventoryItem[];
  tabletOwned?: boolean;
  tabletInBag?: boolean;
  onDamagePhonePart?: (part: PhoneHardwarePartKey, damage: number) => void;
  onTrainRepairSkill?: (skill: 'PHONE' | 'LAPTOP', payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onBuyRepairSupply?: (supplyId: DiyRepairSupplyId, payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onDiyRepairPhonePart?: (part: PhoneHardwarePartKey) => { ok: boolean; msg: string };
  onDiyRepairLaptop?: () => { ok: boolean; msg: string };
  onTechRepairPhonePart?: (part: PhoneHardwarePartKey, payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onBuyTablet?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  phoneModel?: 'BONKIA_3310' | 'EYEFON_15';
  onBuyEyefon15?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onToggleTabletInBag?: () => { ok: boolean; inBag: boolean; msg: string };
  onOpenLaptop?: () => void;
  onOpenTablet?: () => void;
  onOpenPhoneRepairShop?: () => void;
  portStoredVehicles?: PortStoredVehicle[];
  ownedAutoParts?: Record<string, number>;
  accidentRepairTasks?: AccidentRepairTask[];
  mechanicRepairJobs?: MechanicRepairJob[];
  islandDealership?: IslandDealershipState;
  onDrivePortVehicle?: (portVehicleId: string) => { ok: boolean; msg: string };
  onTowPortVehicle?: (
    portVehicleId: string,
    destination: 'GARAGE' | 'MECHANIC' | 'ISLAND_DEALERSHIP',
    payFrom: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onSellPortVehicle?: (
    portVehicleId: string,
    payoutTarget: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onBuyAutoPartLocal?: (partId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onStartMechanicWeekRepair?: (taskId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onClaimMechanicVehicle?: (
    jobId: string,
    destination: 'EQUIP' | 'GARAGE' | 'ISLAND_DEALERSHIP'
  ) => { ok: boolean; msg: string };
}

export const ThreeDrivingSimulator: React.FC<ThreeDrivingSimulatorProps> = ({
  gameState,
  setGameState,
  onFinishShift,
  onConductorAction,
  onHireConductor,
  onOpenPhone,
  onOpenLeaderboard,
  isPhoneOpen = false,
  isOverlayOpen = false,
  busColorHex = '#facc15',
  busStripeColorHex = '#111317',
  onOpenInventory,
  onOpenWallet,
  walletCardCount = 0,
  onOpenMap,
  onGoHome,
  onUpdateSave,
  onOpenPosOrBank,
  onOpenAtmOs,
  actionFeed,
  addFeedMessage,
  onCompleteTutorialDrive,
  towRequest,
  onTowComplete,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_hustler',
  ownedOutfitIds = ['lagos_hustler'],
  onEquipOutfit,
  onBuyOutfit,
  homeTierIndex = 0,
  unlockedHouses = ['FACE_ME_I_SLAP_YOU'],
  ikoyiUnlocked = false,
  onCreatePikpokPost,
  onSprayCash,
  onRentHouseViaAgency,
  isUberRegistered = false,
  onRecordUberTrip,
  pendingOutDriveStop = null,
  onConsumeOutDriveStop,
  danfoSpawnedAtBusStop = false,
  onBoardSpawnedDanfo,
  onOpenDealership,
  npcRapport = {},
  completedNpcTaskIds = [],
  onEncounterNpc,
  vehicleMaintenance = {},
  acActive = false,
  onToggleAc,
  onSetAcActive,
  onEngineStateChange,
  drugInventory = {},
  streetHeat = 0,
  importOrders = [],
  bookedHotel = null,
  activeOutDriveJob = null,
  onPickupOutDriveCustomer,
  onCompleteOutDriveJob,
  onBookHotel,
  onUpdateHotelFloor,
  onCheckOutHotel,
  onClearImportOrder,
  ownedBusinesses = [],
  rentedCommercial = [],
  onBuyBusiness,
  onRentCommercial,
  onRepairAccidentPart,
  onRepairAC,
  onBuyLadipoAcCompressor,
  onUpdateAcCompressorHealth,
  onMonthlyEngineService,
  onReplaceEngineLocal,
  onDegradeEngineHealth,
  onRecordVehicleMileage,
  onWashVehicle,
  onConfiscateAndSettle,
  activeDutyRole = 'NONE',
  purchasedDutyForms = [],
  enrolledDutyRoles = [],
  dutyDailyEarnedNaira = 0,
  dutyDailyShiftsPlayed = 0,
  dutyRankXp = {},
  dutyLastSalaryPaidDay = {},
  enforcementThresholdStats,
  onBuyDutyForm,
  onEnrollDutyAgency,
  onOpenDutyMiniGame,
  playerNetWorthNaira = 0,
  ownedExportBusinesses = [],
  exportShipments = [],
  exportPayoutTickets = [],
  onStartExportBusiness,
  onDispatchExportShipment,
  onCollectExportPayout,
  ownedGarageIds = [],
  garageStoredVehicles = {},
  onBuyGarage,
  onParkVehicleInGarage,
  onRetrieveGarageVehicle,
  crimeChoice = 'UNDECIDED',
  supplierUnlocked = false,
  supplierTrust = 0,
  supplierErrand = null,
  activeSupplierDrop = null,
  vehicleHiddenStorage = {},
  darkwebUnlocked = false,
  darkwebDownloaded = false,
  activeDarkwebOrder = null,
  onChooseLawAbiding,
  onAskBartenderForSupplier,
  onDownloadDarkweb,
  onPickupSupplierErrandOshodi,
  onCompleteSupplierErrand,
  onRetrieveSupplierDrop,
  onCompleteDarkwebDelivery,
  isDrugMissionActive = false,
  onOpenChurch,
  ownedPoloHorseIds = [],
  bronzeCrossEquipped = false,
  storyQuestStep = 'SIM_UMBRELLA',
  mainlandPassengersUnlocked = true,
  passengerTutorialSeen = true,
  rasakiDeferredAtIslandPark = false,
  mainlandParkTicketExpiryDay = 0,
  islandParkTicketExpiryDay = 0,
  wireColeRideStage = 'NONE',
  onSetWireColeRideStage,
  onTriggerWireBagEvent,
  onAdvanceStoryQuest,
  oshodiCourierRun = null,
  kushGrams = 0,
  cornerDistrictRep = {},
  cornerDistrictHeat = {},
  wireColeTotalUsdTraded = 0,
  muilox10kInviteUnlocked = false,
  onPickupOshodiCourier,
  onCompleteOshodiCourier,
  onOrderMuiloxVipTable,
  onTalkMuiloxNpc,
  onMeetMuiloxForbeesCeleb,
  onSpotVipConvoy,
  onWorkSideStreetCorner,
  pourJerrycanSignal = null,
  civilRegistry,
  onRegisterCivilDocument,
  hasValidIslandWorkPass = false,
  onQuickBuyIslandWorkPass,
  activeMissionMeta = null,
  activeNamedNpcTask = null,
  onStartNamedNpcTask,
  onAdvanceNamedNpcTask,
  onCancelNamedNpcTask,
  discoveredLandmarks = [],
  onDiscoverLandmark,
  solarPackageId = null,
  hasPortableSolarGen = false,
  ownedMjiDroneId = null,
  requestedDroneLaunchNonce = 0,
  requestedCivilRegistryNonce = 0,
  hasPortableSolarPanel = false,
  portableSolarGenCharges = 0,
  onConsumePortableSolarGenCharge,
  solarBatteryPercent = 100,
  solarBatteryCount = 0,
  graphicsQuality = 'MEDIUM_30FPS',
  apartmentUnitType = '1BED',
  ownedProperties = [],
  activePropertyId,
  onBuyOrRentProperty,
  onMoveIntoProperty,
  onParkVehicleInHomeSlot,
  onRetrieveHomeSlotVehicle,
  onBuyPortableSolarGen,
  onChargeEvWithSolar,
  wireStatus = 'UNMET',
  laptopOwned = false,
  hasDeskAndChair = false,
  onAcceptWire,
  onDeclineWire,
  onBuyLaptop,
  onBuyHackedPcRig,
  laptopTier = 'STANDARD',
  hackedRigReserveCount = 0,
  wireCole100kRigUnlocked = false,
  wireColeHackedRigMonthlyCount = 0,
  wireColeHackedRigDailyCount = 0,
  naijaVest,
  usdtNairaPrice,
  onNdleaOutcome,
  stepOutHouseDoorNonce = 0,
  spawnVehicleAtHouseApron = false,
  heatFatigue = false,
  sleepBuffUntilDay = 0,
  phoneBatteryPercent,
  hasPowerBank,
  powerBankPercent,
  onUsePowerBank,
  onChargePhone,
  powerOnline = true,
  onToggleHomeGenerator,
  onRefuelGeneratorWithJerrycan,
  onServiceGenerator,
  onChangeGraphicsQuality,
  hasMoonlinkDish = false,
  onWorldDayRolloverTick,
  ramazonShipments = [],
  ramazonCargoInventory = {},
  ramazonMonthlySales = {},
  lastRamazonOfficeSaleDay = 0,
  onClearRamazonAtPort,
  onClaimRamazonShipment,
  onSellRamazonCargo,
  onSellRamazonAtOwnOffice,
  alabaCargoInventory = {},
  alabaHomeElectronicsCargo = [],
  ownedFurniture = [],
  onBuyAlabaHomeElectronic,
  onBuyAlabaGoodsToVehicle,
  onSellAlabaCargoAtHub,
  onNavigateToAlabaBuyer,
  onSendAlabaToHomeStorage,
  onReduceStreetHeat,
  onResprayVehicleClearHeat,
  onClearRecordAtRegistry,
  onClearHeatAtLounge,
  installedHiddenStorageVehicles = {},
  vehicleStorageItems = {},
  homeStorageBoxes = [],
  onInstallVehicleHiddenStorage,
  onTransferStorageItem: _onTransferStorageItem,
  mobileCarrierId = 'NTM',
  mobileDataMb = 0,
  homeBroadband: _homeBroadband,
  onOpenDataTopUp,
  laptopBroken = false,
  laptopHealth = 100,
  laptopInBag = false,
  onToggleLaptopInBag: _onToggleLaptopInBag,
  onRepairLaptopAtComputerVillage,
  unilagEnrollment = {
    activeDegreeId: null,
    progressByDegree: {},
    completedDegrees: [],
    activeCareerId: null,
    careerShiftsCompleted: 0,
    lastCareerSalaryDay: 0,
  },
  onEnrollUnilagDegree,
  onStudyUnilagSession,
  onWorkUnilagCareerShift,
  leasedOffices = [],
  officeEmployees = [],
  cbcCompanies = [],
  businessWeeklyAds = [],
  onLeaseOfficeSpace,
  onRegisterCbcCompany,
  onRequestCompanyBankAccount,
  onDepositCompanyBank,
  onWithdrawCompanyBank,
  onAssignCompanyOffice,
  onHireOfficeNpc,
  onManageOfficeNpc,
  onLaunchBusinessWeeklyAd,
  phoneRooted = false,
  onRootPhone,
  importedResaleUnits: _importedResaleUnits = [],
  onSellImportedVehicle: _onSellImportedVehicle,
  onSellProperty,
  onSellBulkToAhmeda,
  ahmedaTotalBulkSoldNaira = 0,
  onOpenMyBiz,
  businessMonthlyWashes = {},
  laptopBtcBalance = 0,
  dayNumber = 1,
  onBuyWholesaleStoreStock,
  onResellStoreStock,
  onRunAgencyBusinessSale,
  requestedOffice2DId = null,
  onConsumeRequestedOffice2D,
  phoneLeftAtHome = false,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  phoneRepairTrained = false,
  laptopRepairTrained = false,
  phoneRepairTrainingCompleteDay = 0,
  laptopRepairTrainingCompleteDay = 0,
  bagInventory = [],
  tabletOwned = false,
  tabletInBag = false,
  onDamagePhonePart,
  onTrainRepairSkill,
  onBuyRepairSupply,
  onDiyRepairPhonePart,
  onDiyRepairLaptop,
  onTechRepairPhonePart,
  onBuyTablet,
  phoneModel = 'BONKIA_3310',
  onBuyEyefon15,
  onToggleTabletInBag: _onToggleTabletInBag,
  onOpenLaptop,
  onOpenTablet,
  onOpenPhoneRepairShop,
  portStoredVehicles = [],
  ownedAutoParts = {},
  accidentRepairTasks = [],
  mechanicRepairJobs = [],
  islandDealership,
  onDrivePortVehicle,
  onTowPortVehicle,
  onSellPortVehicle,
  onBuyAutoPartLocal,
  onStartMechanicWeekRepair,
  onClaimMechanicVehicle,
  hasImportLicense = false,
  onBuyImportLicense,
  ownedFreightShips = [],
  freightVoyages = [],
  apapaFreightRevenueNaira = 0,
  apapaVoyagesCompleted = 0,
  onBuyFreightShip,
  onLaunchFreightVoyage,
  onClaimFreightVoyage,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ThreeDrivingEngine | null>(null);
  const miniMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rearMirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePassengerDestUidsScratchRef = useRef<string[]>([]);
  const outDrivePickupScratchRef = useRef<{ x: number; z: number; riderCount?: number; status?: 'PICKING_UP' | 'EN_ROUTE' }>({
    x: 0,
    z: 0,
  });
  const sceneUpdateParamsScratchRef = useRef<SceneUpdateParams>({} as SceneUpdateParams);
  const [webglInitError, setWebglInitError] = useState<string | null>(null);
  const [engineRetryNonce, setEngineRetryNonce] = useState<number>(0);
  const [isEngineReady, setIsEngineReady] = useState<boolean>(false);
  const [engineLoadSlow, setEngineLoadSlow] = useState<boolean>(false);
  const [showDevDiagnostics, setShowDevDiagnostics] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('lagos_dev_diagnostics') === '1';
    } catch {
      return false;
    }
  });
  const [devDiagSnapshot, setDevDiagSnapshot] = useState<EngineDiagnosticsSnapshot | null>(null);
  const [liteMode, setLiteMode] = useState<boolean>(() => {
    try {
      const stored = typeof window !== 'undefined' ? window.localStorage.getItem('lagos_lite_mode_v2') : null;
      if (stored === '1') return true;
      if (stored === '0') return false;
      return typeof navigator !== 'undefined' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
    } catch {
      return false;
    }
  });
  const liteModeRef = useRef<boolean>(liteMode);
  const [isRecoveringGraphics, setIsRecoveringGraphics] = useState<boolean>(false);
  const [liteNotice, setLiteNotice] = useState<string | null>(null);

  useEffect(() => {
    liteModeRef.current = liteMode;
    try {
      window.localStorage.setItem('lagos_lite_mode_v2', liteMode ? '1' : '0');
    } catch {}
    engineRef.current?.setLiteMode(liteMode);
  }, [liteMode]);

  useEffect(() => {
    if (!liteNotice) return;
    const id = window.setTimeout(() => setLiteNotice(null), 4500);
    return () => window.clearTimeout(id);
  }, [liteNotice]);

  useEffect(() => {
    const toggleDiag = (forced?: boolean) => {
      setShowDevDiagnostics((prev) => {
        const next = typeof forced === 'boolean' ? forced : !prev;
        try {
          if (next) {
            window.localStorage.setItem('lagos_dev_diagnostics', '1');
          } else {
            window.localStorage.removeItem('lagos_dev_diagnostics');
          }
        } catch {}
        return next;
      });
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        toggleDiag();
      }
    };
    const onCustomToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ enabled?: boolean }>).detail;
      toggleDiag(typeof detail?.enabled === 'boolean' ? detail.enabled : undefined);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('lagos-toggle-dev-diagnostics', onCustomToggle as EventListener);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('lagos-toggle-dev-diagnostics', onCustomToggle as EventListener);
    };
  }, []);

  useEffect(() => {
    if (!showDevDiagnostics) {
      setDevDiagSnapshot(null);
      return;
    }
    const sample = () => {
      if (engineRef.current) {
        try {
          setDevDiagSnapshot(engineRef.current.getDiagnosticsSnapshot());
        } catch {}
      }
    };
    sample();
    const id = window.setInterval(sample, 500);
    return () => window.clearInterval(id);
  }, [showDevDiagnostics, isEngineReady]);
  const lookRef = useRef({ yaw: 0, pitch: 0, isDragging: false, startX: 0, startY: 0, startYaw: 0, startPitch: 0 });

  // Start on foot inside Departure Bay 02 of the chosen Motor Park or Bus Stop (Career Mode) or inside vehicle in Story Mode
  const initialStoryMode = Boolean(gameState.tutorialSafehouse?.active);
  const initialSpawnStop = !initialStoryMode && gameState.selectedSpawnStopUid
    ? getBusStopByUid(gameState.selectedSpawnStopUid)
    : null;
  const initialSpawnPark = !initialStoryMode && !initialSpawnStop && gameState.selectedSpawnParkId
    ? getMotorParkById(gameState.selectedSpawnParkId)
    : null;
  const initialParkCoords = initialSpawnStop
    ? getBusStopSpawnCoords(initialSpawnStop)
    : initialSpawnPark
    ? getParkSpawnCoords(initialSpawnPark)
    : null;
  const isFreshShiftStart =
    (gameState.distanceTraveledMeters || 0) < 10 ||
    (initialParkCoords !== null && Math.abs((gameState.distanceTraveledMeters || 0) - initialParkCoords.z) < 2.5);
  const startOnFootInPark = !initialStoryMode && isFreshShiftStart;

  // UI Interactive States (Vehicle spawns with engine OFF at Bus Park!)
  const [gear, setGear] = useState<GearPosition>('P');
  const [isEngineRunning, setIsEngineRunning] = useState<boolean>(false);
  const [doorState, setDoorState] = useState<DoorState>(gameState.bus.doorState || 'CLOSED');
  const [doorLocked, setDoorLocked] = useState<boolean>(
    () => !isThreeWheelerId(gameState.bus.id) && (gameState.bus.doorLocked ?? true)
  );
  const lastDoorLockWarnAtRef = useRef<number>(0);
  const lastBoardingRuleWarnAtRef = useRef<number>(0);
  const outDriveDoorWarnAtRef = useRef<number>(0);
  const [bootState, setBootState] = useState<'OPEN' | 'CLOSED'>('CLOSED');
  const [isSteppedDown, setIsSteppedDown] = useState<boolean>(startOnFootInPark);
  const [miniMapZoom, setMiniMapZoom] = useState<'CLOSE' | 'WIDE'>('CLOSE');
  const [showObjectivesModal, setShowObjectivesModal] = useState<boolean>(false);
  const [wireNpcCryptoSource, setWireNpcCryptoSource] = useState<CryptoPaymentSource>('USDT');
  const [wireNpcRigQty, setWireNpcRigQty] = useState<number>(1);
  const [wireNpcFeedback, setWireNpcFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isWalkSprinting, setIsWalkSprinting] = useState<boolean>(false);
  const walkSprintRef = useRef<boolean>(false);
  const walkEnergyAccRef = useRef<number>(0);
  const sprintExhaustWarnAtRef = useRef<number>(0);
  const [walkCameraMode, setWalkCameraMode] = useState<WalkCameraMode>('THIRD_PERSON');
  const walkCameraModeRef = useRef<WalkCameraMode>('THIRD_PERSON');
  const [isBoutiqueOpen, setIsBoutiqueOpen] = useState<boolean>(false);
  const isBoutiqueOpenRef = useRef<boolean>(false);
  const [previewOutfitId, setPreviewOutfitId] = useState<string | null>(null);
  const previewOutfitIdRef = useRef<string | null>(null);
  const [parkedBoutique, setParkedBoutique] = useState<{ id: string; name: string } | null>(null);
  const parkedBoutiqueRef = useRef<{ id: string; name: string } | null>(null);
  const [isLoungeOpen, setIsLoungeOpen] = useState<boolean>(false);
  const [activeLoungeName, setActiveLoungeName] = useState<string>("Oba's Palm Wine & Chill Lounge");
  const [parkedLounge, setParkedLounge] = useState<{ id: string; name: string } | null>(null);
  const parkedLoungeRef = useRef<{ id: string; name: string } | null>(null);
  const [parkedMobileToilet, setParkedMobileToilet] = useState<{
    id: string;
    name: string;
    locationName: string;
    feeNaira: number;
  } | null>(null);
  const parkedMobileToiletRef = useRef<{
    id: string;
    name: string;
    locationName: string;
    feeNaira: number;
  } | null>(null);
  const [parkedHouse, setParkedHouse] = useState<{
    tierIndex: number;
    houseId: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const parkedHouseRef = useRef<{
    tierIndex: number;
    houseId: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const [parkedHousingAgency, setParkedHousingAgency] = useState<{
    id: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const parkedHousingAgencyRef = useRef<{
    id: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const [isHousingAgencyOpen, setIsHousingAgencyOpen] = useState<boolean>(false);
  const [nearLekkiTollGate, setNearLekkiTollGate] = useState<boolean>(false);
  const nearLekkiTollGateRef = useRef<boolean>(false);
  const [nearCmsChurch, setNearCmsChurch] = useState<boolean>(false);
  const nearCmsChurchRef = useRef<boolean>(false);
  const [parkedCivilRegistry, setParkedCivilRegistry] = useState<{
    id: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const parkedCivilRegistryRef = useRef<{
    id: string;
    name: string;
    locationName: string;
    z: number;
  } | null>(null);
  const [isCivilRegistryOpen, setIsCivilRegistryOpen] = useState<boolean>(false);
  const [isApapaPortOpen, setIsApapaPortOpen] = useState<boolean>(false);
  const [isNachoExportOpen, setIsNachoExportOpen] = useState<boolean>(false);
  const [activeRamazonOffloadHub, setActiveRamazonOffloadHub] = useState<RamazonBuyerHubId | null>(null);
  const [isAlabaMarketOpen, setIsAlabaMarketOpen] = useState<boolean>(false);
  const [activeAlabaBuyerHub, setActiveAlabaBuyerHub] = useState<AlabaWholesaleHubId | null>(null);
  const [isCustomCarShopOpen, setIsCustomCarShopOpen] = useState<boolean>(false);
  const [isUnilagModalOpen, setIsUnilagModalOpen] = useState<boolean>(false);
  const [isComputerVillageRepairOpen, setIsComputerVillageRepairOpen] = useState<boolean>(false);
  const [parkedRamazonHub, setParkedRamazonHub] = useState<RamazonBuyerHubId | null>(null);
  const parkedRamazonHubRef = useRef<RamazonBuyerHubId | null>(null);
  const [parkedUnilagZone, setParkedUnilagZone] = useState<{ id: string; name: string; z: number } | null>(null);
  const parkedUnilagZoneRef = useRef<{ id: string; name: string; z: number } | null>(null);
  const [parkedOfficeZone, setParkedOfficeZone] = useState<{
    id: string;
    name: string;
    district: string;
    corridor: 'ISLAND' | 'MAINLAND';
    monthlyRentNaira: number;
  } | null>(null);
  const parkedOfficeZoneRef = useRef<{
    id: string;
    name: string;
    district: string;
    corridor: 'ISLAND' | 'MAINLAND';
    monthlyRentNaira: number;
  } | null>(null);
  const [activeHotel2DId, setActiveHotel2DId] = useState<string | null>(null);
  const [parkedApapaPort, setParkedApapaPort] = useState<{ id: string; name: string } | null>(null);
  const parkedApapaPortRef = useRef<{ id: string; name: string } | null>(null);
  const [parkedNachoExport, setParkedNachoExport] = useState<{ id: string; name: string } | null>(null);
  const parkedNachoExportRef = useRef<{ id: string; name: string } | null>(null);
  const parkedBangoteRefineryRef = useRef<{ id: string; name: string } | null>(null);
  const [parkedIslandBeach, setParkedIslandBeach] = useState<{
    id: string;
    name: string;
    shortName: string;
    theme: 'BAR_BEACH' | 'ONIRU' | 'ELEGUSHI' | 'ATICAN';
    onSand: boolean;
  } | null>(null);
  const parkedIslandBeachRef = useRef<{
    id: string;
    name: string;
    shortName: string;
    theme: 'BAR_BEACH' | 'ONIRU' | 'ELEGUSHI' | 'ATICAN';
    onSand: boolean;
  } | null>(null);
  const [parkedHotelZone, setParkedHotelZone] = useState<{
    id: string;
    name: string;
    floors: number;
    hasRooftopPool: boolean;
    nightlyRateNaira: number;
  } | null>(null);
  const parkedHotelZoneRef = useRef<{
    id: string;
    name: string;
    floors: number;
    hasRooftopPool: boolean;
    nightlyRateNaira: number;
  } | null>(null);
  const [parkedGarage, setParkedGarage] = useState<LagosGarageSpec | null>(null);
  const parkedGarageRef = useRef<LagosGarageSpec | null>(null);
  const [activeGarageModal, setActiveGarageModal] = useState<LagosGarageSpec | null>(null);
  const [isActiveVehicleParkedInGarage, setIsActiveVehicleParkedInGarage] = useState<boolean>(false);
  const isActiveVehicleParkedInGarageRef = useRef<boolean>(false);
  const pendingGarageSpawnRef = useRef<{ x: number; z: number; yaw: number } | null>(null);
  const ownedGarageIdsRef = useRef<string[]>(ownedGarageIds);
  const garageStoredVehiclesRef = useRef<Record<string, BusModelId | null>>(garageStoredVehicles);
  const danfoSpawnedAtBusStopRef = useRef<boolean>(Boolean(danfoSpawnedAtBusStop));
  useEffect(() => {
    ownedGarageIdsRef.current = ownedGarageIds;
    garageStoredVehiclesRef.current = garageStoredVehicles;
    engineRef.current?.setGaragesState(ownedGarageIds, garageStoredVehicles);
  }, [ownedGarageIds, garageStoredVehicles]);
  const [owaCalloutBanner, setOwaCalloutBanner] = useState<{
    id: number;
    stopNames: string[];
    speakerNames: string[];
  } | null>(null);
  const owaCalloutTimerRef = useRef<number | null>(null);
  const announcedOwaStopsRef = useRef<Set<string>>(new Set());
  const houseAutoEnterCooldownRef = useRef<number>(0);
  const agencyAutoEnterCooldownRef = useRef<number>(0);
  const civilRegistryAutoEnterCooldownRef = useRef<number>(0);
  const homeTierIndexRef = useRef<number>(homeTierIndex);
  const unlockedHousesRef = useRef<string[]>(unlockedHouses);
  const ikoyiUnlockedRef = useRef<boolean>(ikoyiUnlocked);
  const heatFatigueRef = useRef<boolean>(heatFatigue);
  const drunkUntilRef = useRef<number>(0);
  const [isDrunk, setIsDrunk] = useState<boolean>(false);
  const spawnVehicleAtHouseApronRef = useRef<boolean>(spawnVehicleAtHouseApron);
  const lastHandledStepOutNonceRef = useRef<number>(0);
  const [isHomeParkingOpen, setIsHomeParkingOpen] = useState<boolean>(false);
  const graphicsQualityRef = useRef<GraphicsQualityPreset>(graphicsQuality);
  useEffect(() => {
    homeTierIndexRef.current = homeTierIndex;
  }, [homeTierIndex]);
  useEffect(() => {
    unlockedHousesRef.current = unlockedHouses;
  }, [unlockedHouses]);
  useEffect(() => {
    ikoyiUnlockedRef.current = ikoyiUnlocked;
  }, [ikoyiUnlocked]);
  useEffect(() => {
    heatFatigueRef.current = heatFatigue;
  }, [heatFatigue]);
  useEffect(() => {
    spawnVehicleAtHouseApronRef.current = spawnVehicleAtHouseApron;
  }, [spawnVehicleAtHouseApron]);
  useEffect(() => {
    graphicsQualityRef.current = graphicsQuality;
    engineRef.current?.setGraphicsQuality(graphicsQuality);
  }, [graphicsQuality]);
  useEffect(() => {
    const activeSolarId = solarPackageId || gameState.solarPackageId || null;
    const solarTier = getSolarTierFromPackageId(activeSolarId);
    engineRef.current?.setHomePowerEquipment({
      hasGenerator: Boolean(gameState.house?.hasGenerator),
      generatorModel: gameState.house?.generatorModel ?? null,
      generatorRunning: Boolean(gameState.house?.generatorOn),
      hasSolar: Boolean(activeSolarId),
      solarTier,
      hasCommercialSolar: solarTier >= 3,
      hasMoonlinkDish: Boolean(hasMoonlinkDish),
      powerOnline: Boolean(powerOnline),
      batteryCount: solarBatteryCount,
      apartmentUnitType,
    });
  }, [
    gameState.house?.hasGenerator,
    gameState.house?.generatorModel,
    gameState.house?.generatorOn,
    solarPackageId,
    gameState.solarPackageId,
    solarBatteryCount,
    apartmentUnitType,
    powerOnline,
    hasMoonlinkDish,
  ]);
  useEffect(() => {
    if (!isEngineReady || !engineRef.current) return;
    if (stepOutHouseDoorNonce > 0 && stepOutHouseDoorNonce !== lastHandledStepOutNonceRef.current) {
      lastHandledStepOutNonceRef.current = stepOutHouseDoorNonce;
      houseAutoEnterCooldownRef.current = Date.now() + 6500;
      const spawned = engineRef.current.resetPlayerOnFootAtHouseDoor(
        homeTierIndexRef.current,
        Boolean(spawnVehicleAtHouseApronRef.current)
      );
      if (spawned) {
        simRef.current.laneOffset = spawned.vehicleX;
        simRef.current.distanceTraveled = spawned.vehicleZ;
        simRef.current.headingYaw = 0;
        simRef.current.speed = 0;
        simRef.current.isSteppedDown = true;
        setIsSteppedDown(true);
        lookRef.current.yaw = 0;
        lookRef.current.pitch = -0.04;
        setCurrentDist(spawned.playerZ);
        addFeedMessage('🚪 Stepped out onto your compound pavement — ride parked outside in House Park!');
      }
    }
  }, [stepOutHouseDoorNonce, isEngineReady, addFeedMessage]);
  useEffect(() => {
    if (!isOverlayOpen) {
      houseAutoEnterCooldownRef.current = Date.now() + 5000;
    }
  }, [isOverlayOpen]);
  const [activeCurseBubble, setActiveCurseBubble] = useState<{
    id: number;
    speaker: string;
    destination: string;
    quote: string;
    level: 'ANGSTY' | 'FURIOUS';
  } | null>(null);
  const curseBubbleTimerRef = useRef<number | null>(null);
  const lastCurseBubbleAtRef = useRef<number>(0);
  const paxDelayAccRef = useRef<Record<string, number>>({});
  const stopWasteAccRef = useRef<Record<string, number>>({});
  const angstyStopUidsRef = useRef<string[]>([]);
  const angstSyncAccRef = useRef<number>(0);
  const [turnSignal, setTurnSignal] = useState<'OFF' | 'LEFT' | 'RIGHT'>('OFF');
  const [hazardLights, setHazardLights] = useState<boolean>(false);
  const [wipersActive, setWipersActive] = useState<boolean>(false);
  const [isGasPressed, setIsGasPressed] = useState<boolean>(false);
  const [isBrakePressed, setIsBrakePressed] = useState<boolean>(false);
  const [steerBtnActive, setSteerBtnActive] = useState<'LEFT' | 'RIGHT' | null>(null);
  const [isBoarding, setIsBoarding] = useState<boolean>(false);
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('THIRD_PERSON');
  const cameraModeRef = useRef<CameraViewMode>('THIRD_PERSON');
  const droneKeysRef = useRef<{
    fwd: boolean;
    back: boolean;
    yawL: boolean;
    yawR: boolean;
    up: boolean;
    down: boolean;
    strafeL: boolean;
    strafeR: boolean;
  }>({
    fwd: false,
    back: false,
    yawL: false,
    yawR: false,
    up: false,
    down: false,
    strafeL: false,
    strafeR: false,
  });
  const droneMoveStickRef = useRef<{
    x: number;
    y: number;
    active: boolean;
    pointerId: number | null;
    cx: number;
    cy: number;
    maxR: number;
  }>({ x: 0, y: 0, active: false, pointerId: null, cx: 0, cy: 0, maxR: 36 });
  const droneCtrlStickRef = useRef<{
    x: number;
    y: number;
    active: boolean;
    pointerId: number | null;
    cx: number;
    cy: number;
    maxR: number;
  }>({ x: 0, y: 0, active: false, pointerId: null, cx: 0, cy: 0, maxR: 36 });
  const [droneMoveVisual, setDroneMoveVisual] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [droneCtrlVisual, setDroneCtrlVisual] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const syncDroneInputFromKeys = useCallback(() => {
    const k = droneKeysRef.current;
    const m = droneMoveStickRef.current;
    const c = droneCtrlStickRef.current;
    const clampAxis = (v: number) => Math.max(-1, Math.min(1, v));
    const deadzone = (v: number) => (Math.abs(v) < 0.12 ? 0 : (v - Math.sign(v) * 0.12) / 0.88);
    const keyFwd = (k.fwd ? 1 : 0) - (k.back ? 1 : 0);
    const keyRight = (k.strafeR ? 1 : 0) - (k.strafeL ? 1 : 0);
    const keyUp = (k.up ? 1 : 0) - (k.down ? 1 : 0);
    const keyYaw = (k.yawL ? 1 : 0) - (k.yawR ? 1 : 0);
    engineRef.current?.setDroneControlInput({
      forward: clampAxis(keyFwd + deadzone(-m.y)),
      right: clampAxis(keyRight + deadzone(m.x)),
      up: clampAxis(keyUp + deadzone(-c.y)),
      yawRate: clampAxis(keyYaw + deadzone(-c.x)),
    });
  }, []);

  const resetDroneControls = useCallback(() => {
    droneKeysRef.current = {
      fwd: false,
      back: false,
      yawL: false,
      yawR: false,
      up: false,
      down: false,
      strafeL: false,
      strafeR: false,
    };
    droneMoveStickRef.current = { ...droneMoveStickRef.current, x: 0, y: 0, active: false, pointerId: null };
    droneCtrlStickRef.current = { ...droneCtrlStickRef.current, x: 0, y: 0, active: false, pointerId: null };
    setDroneMoveVisual({ x: 0, y: 0 });
    setDroneCtrlVisual({ x: 0, y: 0 });
    engineRef.current?.setDroneControlInput({ forward: 0, right: 0, up: 0, yawRate: 0 });
  }, []);

  const handleDroneStickPointerDown = useCallback(
    (which: 'MOVE' | 'CONTROL', e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      const rect = e.currentTarget.getBoundingClientRect();
      const maxR = Math.max(24, rect.width * 0.34);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const scale = dist > maxR ? maxR / dist : 1;
      const vx = dx * scale;
      const vy = dy * scale;
      const nx = vx / maxR;
      const ny = vy / maxR;
      if (which === 'MOVE') {
        droneMoveStickRef.current = { x: nx, y: ny, active: true, pointerId: e.pointerId, cx, cy, maxR };
        setDroneMoveVisual({ x: vx, y: vy });
      } else {
        droneCtrlStickRef.current = { x: nx, y: ny, active: true, pointerId: e.pointerId, cx, cy, maxR };
        setDroneCtrlVisual({ x: vx, y: vy });
      }
      syncDroneInputFromKeys();
    },
    [syncDroneInputFromKeys]
  );

  const handleDroneStickPointerMove = useCallback(
    (which: 'MOVE' | 'CONTROL', e: React.PointerEvent<HTMLDivElement>) => {
      const ref = which === 'MOVE' ? droneMoveStickRef : droneCtrlStickRef;
      if (!ref.current.active || ref.current.pointerId !== e.pointerId) return;
      e.stopPropagation();
      const dx = e.clientX - ref.current.cx;
      const dy = e.clientY - ref.current.cy;
      const dist = Math.hypot(dx, dy);
      const maxR = ref.current.maxR || 36;
      const scale = dist > maxR ? maxR / dist : 1;
      const vx = dx * scale;
      const vy = dy * scale;
      ref.current.x = vx / maxR;
      ref.current.y = vy / maxR;
      if (which === 'MOVE') {
        setDroneMoveVisual({ x: vx, y: vy });
      } else {
        setDroneCtrlVisual({ x: vx, y: vy });
      }
      syncDroneInputFromKeys();
    },
    [syncDroneInputFromKeys]
  );

  const handleDroneStickPointerUp = useCallback(
    (which: 'MOVE' | 'CONTROL', e: React.PointerEvent<HTMLDivElement>) => {
      const ref = which === 'MOVE' ? droneMoveStickRef : droneCtrlStickRef;
      if (ref.current.pointerId !== null && ref.current.pointerId !== e.pointerId) return;
      e.stopPropagation();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      ref.current.active = false;
      ref.current.pointerId = null;
      ref.current.x = 0;
      ref.current.y = 0;
      if (which === 'MOVE') {
        setDroneMoveVisual({ x: 0, y: 0 });
      } else {
        setDroneCtrlVisual({ x: 0, y: 0 });
      }
      syncDroneInputFromKeys();
    },
    [syncDroneInputFromKeys]
  );

  useEffect(() => {
    const onPhoneDroneMode = (ev: Event) => {
      const active = Boolean((ev as CustomEvent<{ active?: boolean }>).detail?.active);
      if (active) {
        cameraModeRef.current = 'DRONE';
        setCameraMode('DRONE');
      } else if (cameraModeRef.current === 'DRONE') {
        cameraModeRef.current = 'THIRD_PERSON';
        setCameraMode('THIRD_PERSON');
        resetDroneControls();
      }
    };
    const onPhoneDroneInput = (ev: Event) => {
      const detail = (ev as CustomEvent<{ forward?: number; right?: number; up?: number; yawRate?: number }>).detail || {};
      engineRef.current?.setDroneControlInput(detail);
    };
    window.addEventListener('lagos-mji-drone-mode', onPhoneDroneMode);
    window.addEventListener('lagos-mji-drone-input', onPhoneDroneInput);
    return () => {
      window.removeEventListener('lagos-mji-drone-mode', onPhoneDroneMode);
      window.removeEventListener('lagos-mji-drone-input', onPhoneDroneInput);
    };
  }, [resetDroneControls]);

  useEffect(() => {
    if (requestedDroneLaunchNonce > 0) {
      if (!ownedMjiDroneId) {
        addFeedMessage('🚁 Buy an MJI Drone (from ₦5M) in the MJI App on your phone first!');
        return;
      }
      resetDroneControls();
      cameraModeRef.current = 'DRONE';
      setCameraMode('DRONE');
      addFeedMessage(`🚁 ${ownedMjiDroneId} launched! Left stick moves, Right stick turns & changes altitude.`);
    }
  }, [requestedDroneLaunchNonce, ownedMjiDroneId, resetDroneControls, addFeedMessage]);

  useEffect(() => {
    if (requestedCivilRegistryNonce > 0) {
      setIsCivilRegistryOpen(true);
    }
  }, [requestedCivilRegistryNonce]);
  const [isDashHidden, setIsDashHidden] = useState<boolean>(false);
  const isDashHiddenRef = useRef<boolean>(false);

  // Portrait HUD Interactive Drawers & Audio States
  const [showAlertsDrawer, setShowAlertsDrawer] = useState<boolean>(false);
  const [showPassengersDrawer, setShowPassengersDrawer] = useState<boolean>(false);
  const [showNeedsDrawer, setShowNeedsDrawer] = useState<boolean>(false);
  const [showEmoteBar, setShowEmoteBar] = useState<boolean>(false);
  const [floatingViralFx, setFloatingViralFx] = useState<{ id: number; text: string; isCash?: boolean } | null>(null);
  const [showCarActionsMenu, setShowCarActionsMenu] = useState<boolean>(false);
  const [showRearMirrorToggle, setShowRearMirrorToggle] = useState<boolean>(false);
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
  const [pendingPassengerOffer, setPendingPassengerOffer] = useState<{
    id: string;
    stopUid: string;
    stopName: string;
    passengerName: string;
    archetype: PassengerArchetype;
    archLabel: string;
    destinationTag: LagosDestination;
    destinationUid: string;
    destinationStopName: string;
    fareToCharge: number;
    seatFare: number;
    cargoFee: number;
    hasBootCargo: boolean;
    luggageItem: string;
    isReturnTripPax: boolean;
  } | null>(null);
  const pendingPassengerOfferRef = useRef<typeof pendingPassengerOffer>(null);
  const waybillOfferedStopsRef = useRef<Set<string>>(new Set());
  const terminalNotifiedRef = useRef<boolean>(false);
  const cmsCathedralNoticeRef = useRef<boolean>(false);
  const collisionDamageCooldownRef = useRef<number>(0);
  const smokeWarnedRef = useRef<boolean>(false);
  const worldMinutesRef = useRef<number>(gameState.worldMinutes ?? 480);
  const lastSyncedMinuteRef = useRef<number>(Math.floor(gameState.worldMinutes ?? 480));
  const lastSavedClockMinuteRef = useRef<number>(Math.floor(gameState.worldMinutes ?? 480));
  const [rushHourMode, setRushHourMode] = useState<RushHourMode>(() =>
    computeRushHourMode(gameState.worldMinutes ?? 480)
  );
  const rushHourModeRef = useRef<RushHourMode>(computeRushHourMode(gameState.worldMinutes ?? 480));
  const kekeBridgeFineCooldownRef = useRef<number>(0);
  const [isKekeBridgeWarning, setIsKekeBridgeWarning] = useState<boolean>(false);
  const lastKekeBridgeWarnRef = useRef<boolean>(false);
  const [weatherState, setWeatherState] = useState<LagosWeatherState>(() =>
    getLagosWeather(gameState.dayNumber || 1, gameState.worldMinutes ?? 480)
  );
  const weatherStateRef = useRef<LagosWeatherState>(weatherState);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(() => soundEngine.getIsMuted());
  const [isRadioOn, setIsRadioOn] = useState<boolean>(() => afrobeatRadio.isRadioPlaying());
  const [radioStation, setRadioStation] = useState<RadioStationId>(() => afrobeatRadio.getStation());
  const [needsNoodleQty, setNeedsNoodleQty] = useState<number>(1);
  const funRegenAccRef = useRef<number>(0);
  const hungerEnergyDrainAccRef = useRef<number>(0);
  const lowEnergyWarnAtRef = useRef<number>(0);
  const needsDirtyRef = useRef<boolean>(false);
  const lastNeedsSaveAtRef = useRef<number>(Date.now());
  const lastRefuelSaveAtRef = useRef<number>(0);
  const lastLastwaHudKeyRef = useRef<string>('');
  const funQuickBoostCooldownRef = useRef<number>(0);
  const crankUntilRef = useRef<number>(0);

  useEffect(() => {
    const muted = soundEngine.getIsMuted();
    setIsAudioMuted(muted);
    afrobeatRadio.setMuted(muted);
    return soundEngine.subscribeMute((nextMuted) => {
      setIsAudioMuted(nextMuted);
      afrobeatRadio.setMuted(nextMuted);
    });
  }, []);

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
    streetName?: string;
    isDeadEnd?: boolean;
    corridorType: 'EXPRESS_BYPASS' | 'MARKET_ALLEY' | 'COMMERCIAL_LINK' | 'RESIDENTIAL_CLOSE';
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
  const [activeNdleaEvent, setActiveNdleaEvent] = useState<NdleaCheckpointEvent | null>(null);
  const activeNdleaEventRef = useRef<boolean>(false);
  const ndleaCooldownUntilRef = useRef<number>(0);
  const [activeNurtwEncounter, setActiveNurtwEncounter] = useState<{
    stopName: string;
    stopZ: number;
    dailyCost: number;
    isKeke: boolean;
  } | null>(null);
  const activeNurtwEncounterRef = useRef<boolean>(false);
  const nurtwCooldownUntilRef = useRef<number>(0);
  const roadsideDwellSecRef = useRef<number>(0);
  const parkTicketPromptedStopsRef = useRef<Set<string>>(new Set());
  const stopLevyChargedUidsRef = useRef<Set<string>>(new Set());
  const overrunProcessedRef = useRef<Set<string>>(new Set());
  const alightedProcessedIdsRef = useRef<Set<string>>(new Set());
  const credDropBufferRef = useRef<number>(0);
  const faresCollectedRef = useRef<number>(0);
  const waybillEarningsRef = useRef<number>(0);
  const waybillCredBufferRef = useRef<number>(0);
  const missedStopCredBufferRef = useRef<number>(0);
  const passengersDeliveredRef = useRef<number>(0);
  const tripsCompletedRef = useRef<number>(0);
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
  const [conductorShoutEffect, setConductorShoutEffect] = useState<string>('');
  const [isBoosting, setIsBoosting] = useState<boolean>(false);
  const boostTimerRef = useRef<number>(0);
  const shoutAttractBoostRef = useRef<number>(0);
  const lastShoutAtRef = useRef<number>(0);
  const shoutHailCooldownRef = useRef<number>(0);
  const conductorAutoShoutTimerRef = useRef<number>(0);
  const conductorAutoCollectTimerRef = useRef<number>(0);
  const mainlandLockToastAtRef = useRef<number>(0);
  const handleCollectFaresRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    fareBargainModeRef.current = fareBargainMode;
  }, [fareBargainMode]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    walkCameraModeRef.current = walkCameraMode;
  }, [walkCameraMode]);

  useEffect(() => {
    isBoutiqueOpenRef.current = isBoutiqueOpen;
  }, [isBoutiqueOpen]);

  useEffect(() => {
    previewOutfitIdRef.current = previewOutfitId;
  }, [previewOutfitId]);

  // NPC Interaction State
  const [activeNpc, setActiveNpc] = useState<LagosNpc | null>(null);
  const [activeNamedNpc, setActiveNamedNpc] = useState<NamedMapNpc | null>(null);
  const [cashToast, setCashToast] = useState<{ amount: number; text: string; id: number } | null>(null);
  const cashToastTimerRef = useRef<number | null>(null);
  const [landmarkBanner, setLandmarkBanner] = useState<LagosDiscoveryZone | null>(null);
  const landmarkBannerTimerRef = useRef<number | null>(null);
  const discoveredLandmarksSetRef = useRef<Set<string>>(new Set(discoveredLandmarks));
  const onDiscoverLandmarkRef = useRef(onDiscoverLandmark);
  const onSpotVipConvoyRef = useRef(onSpotVipConvoy);
  onSpotVipConvoyRef.current = onSpotVipConvoy;
  useEffect(() => {
    discoveredLandmarks.forEach((id) => discoveredLandmarksSetRef.current.add(id));
  }, [discoveredLandmarks]);
  useEffect(() => {
    onDiscoverLandmarkRef.current = onDiscoverLandmark;
  }, [onDiscoverLandmark]);
  const conductorShoutTimerRef = useRef<number | null>(null);
  const jerrycanPourIntervalRef = useRef<number | null>(null);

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

  const appendFinanceLog = useCallback(
    (entry: Omit<FinanceLogEntry, 'id' | 'time' | 'dayNumber'> & { time?: string; dayNumber?: number }) => {
      const snap = gameStateRef.current;
      const newEntry: FinanceLogEntry = {
        id: `fin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: entry.title,
        amount: Math.max(0, Math.round(entry.amount)),
        kind: entry.kind,
        category: entry.category,
        time: entry.time || snap.shiftClockDisplay || formatWorldClock(worldMinutesRef.current),
        dayNumber: entry.dayNumber ?? (snap.dayNumber || 1),
      };
      const nextLogs = [newEntry, ...(snap.financeLogs || [])].slice(0, 40);
      gameStateRef.current = { ...snap, financeLogs: nextLogs };
      onUpdateSave?.({ financeLogs: nextLogs });
      setGameState((prev) => ({
        ...prev,
        financeLogs: [newEntry, ...(prev.financeLogs || [])].slice(0, 40),
      }));
    },
    [onUpdateSave, setGameState]
  );

  const onFinishShiftRef = useRef(onFinishShift);
  const onGoHomeRef = useRef(onGoHome);
  const getShiftSummaryRef = useRef(getShiftSummary);
  const setGameStateRef = useRef(setGameState);
  const addFeedMessageRef = useRef(addFeedMessage);
  const onUpdateSaveRef = useRef(onUpdateSave);
  const onWorldDayRolloverTickRef = useRef(onWorldDayRolloverTick);
  const triggerCashToastRef = useRef(triggerCashToast);
  const appendFinanceLogRef = useRef(appendFinanceLog);
  const isUberRegisteredRef = useRef(isUberRegistered);
  const onRecordUberTripRef = useRef(onRecordUberTrip);
  const vehicleMaintenanceRef = useRef(vehicleMaintenance);
  const acActiveRef = useRef(acActive);
  const onSetAcActiveRef = useRef(onSetAcActive);
  const onEngineStateChangeRef = useRef(onEngineStateChange);
  const drugInventoryRef = useRef(drugInventory);
  const streetHeatRef = useRef(streetHeat);
  const activeOutDriveJobRef = useRef(activeOutDriveJob);
  const onPickupOutDriveCustomerRef = useRef(onPickupOutDriveCustomer);
  const onCompleteOutDriveJobRef = useRef(onCompleteOutDriveJob);
  const onDegradeEngineHealthRef = useRef(onDegradeEngineHealth);
  const onRecordVehicleMileageRef = useRef(onRecordVehicleMileage);
  const engineWearAccumRef = useRef<number>(0);
  const mileageAccumRef = useRef<number>(0);
  const [hudMileageKm, setHudMileageKm] = useState<number>(() => {
    const m = vehicleMaintenance?.[gameState.bus.id]?.mileageKm;
    return typeof m === 'number' && Number.isFinite(m) ? Math.max(0, m) : 0;
  });
  useEffect(() => {
    const m = vehicleMaintenance?.[gameState.bus.id]?.mileageKm;
    const savedKm = typeof m === 'number' && Number.isFinite(m) ? Math.max(0, m) : 0;
    setHudMileageKm(Number((savedKm + mileageAccumRef.current).toFixed(1)));
  }, [gameState.bus.id, vehicleMaintenance]);
  const onUpdateAcCompressorHealthRef = useRef(onUpdateAcCompressorHealth);
  const onDamagePhonePartRef = useRef(onDamagePhonePart);
  const phoneLeftAtHomeRef = useRef(phoneLeftAtHome);
  const acWearAccumRef = useRef<number>(0);
  const acLiveHealthRef = useRef<Record<string, number>>({});

  const vehicleHiddenStorageRef = useRef(vehicleHiddenStorage);
  const installedHiddenStorageVehiclesRef = useRef(installedHiddenStorageVehicles);
  const vehicleStorageItemsRef = useRef(vehicleStorageItems);
  const homeStorageBoxesRef = useRef(homeStorageBoxes);
  const onPickupSupplierErrandOshodiRef = useRef(onPickupSupplierErrandOshodi);
  const onCompleteSupplierErrandRef = useRef(onCompleteSupplierErrand);
  const onRetrieveSupplierDropRef = useRef(onRetrieveSupplierDrop);
  const onCompleteDarkwebDeliveryRef = useRef(onCompleteDarkwebDelivery);
  const isDrugMissionActiveRef = useRef(isDrugMissionActive);
  const oshodiCourierRunRef = useRef(oshodiCourierRun);
  const kushGramsRef = useRef(kushGrams);
  const onPickupOshodiCourierRef = useRef(onPickupOshodiCourier);
  const onCompleteOshodiCourierRef = useRef(onCompleteOshodiCourier);

  type CrimeTargetSubType =
    | 'ERRAND_PICKUP_OSHODI'
    | 'ERRAND_DELIVER'
    | 'SUPPLIER_DROP'
    | 'DARKWEB_CUSTOMER'
    | 'OSHODI_COURIER_PICKUP'
    | 'OSHODI_COURIER_DELIVER';

  type ExtendedCrimeTarget = {
    id: string;
    kind: 'ERRAND' | 'SUPPLIER_DROP' | 'DARKWEB_CUSTOMER';
    subType: CrimeTargetSubType;
    label: string;
    x: number;
    z: number;
  };

  const activeCrimeTarget: ExtendedCrimeTarget | null =
    oshodiCourierRun && oshodiCourierRun.active && !oshodiCourierRun.completed
      ? oshodiCourierRun.phase === 'PICKUP_OSHODI'
        ? {
            id: `${oshodiCourierRun.id}-pickup`,
            kind: 'SUPPLIER_DROP',
            subType: 'OSHODI_COURIER_PICKUP',
            label: `Oshodi Courier Pickup · ${oshodiCourierRun.pickupName}`,
            x: oshodiCourierRun.pickupX,
            z: oshodiCourierRun.pickupZ,
          }
        : {
            id: `${oshodiCourierRun.id}-drop`,
            kind: 'SUPPLIER_DROP',
            subType: 'OSHODI_COURIER_DELIVER',
            label: `Courier Drop · ${oshodiCourierRun.destName}`,
            x: oshodiCourierRun.destX,
            z: oshodiCourierRun.destZ,
          }
      : activeSupplierDrop && !activeSupplierDrop.retrieved
      ? {
          id: activeSupplierDrop.id,
          kind: 'SUPPLIER_DROP',
          subType: 'SUPPLIER_DROP',
          label: `Dead Drop · ${activeSupplierDrop.locationName}`,
          x: activeSupplierDrop.x,
          z: activeSupplierDrop.z,
        }
      : activeDarkwebOrder && !activeDarkwebOrder.completed
      ? {
          id: activeDarkwebOrder.id,
          kind: 'DARKWEB_CUSTOMER',
          subType: 'DARKWEB_CUSTOMER',
          label: `${activeDarkwebOrder.customerAlias} · ${activeDarkwebOrder.stopName}`,
          x: activeDarkwebOrder.x,
          z: activeDarkwebOrder.z,
        }
      : supplierErrand && supplierErrand.active && !supplierErrand.completed
      ? (supplierErrand.phase || 'DELIVER') === 'PICKUP_OSHODI'
        ? {
            id: 'errand-oshodi-pickup',
            kind: 'ERRAND',
            subType: 'ERRAND_PICKUP_OSHODI',
            label: `Oshodi Test Pickup · ${supplierErrand.pickupName || 'Oshodi Market Alley'}`,
            x: supplierErrand.pickupX ?? -15.5,
            z: supplierErrand.pickupZ ?? 1940,
          }
        : {
            id: supplierErrand.stopUid || 'errand-drop',
            kind: 'ERRAND',
            subType: 'ERRAND_DELIVER',
            label: `Supplier Errand · ${supplierErrand.stopName}`,
            x: supplierErrand.x,
            z: supplierErrand.z,
          }
      : null;
  const activeCrimeTargetRef = useRef<ExtendedCrimeTarget | null>(activeCrimeTarget);
  const [nearbyDrivingCrimeDrop, setNearbyDrivingCrimeDrop] = useState<ExtendedCrimeTarget | null>(null);
  const nearbyDrivingCrimeDropKeyRef = useRef<string>('');
  const [sideStreetCornerSpot, setSideStreetCornerSpot] = useState<{
    districtId: string;
    districtName: string;
    streetName: string;
    roadTier: RoadTier;
    canDealCorner: boolean;
  } | null>(null);
  const lastSideStreetCornerKeyRef = useRef<string>('');
  const [cornerFlipFeedback, setCornerFlipFeedback] = useState<string | null>(null);
  const lastPourSignalNonceRef = useRef<number>(0);
  const hasValidIslandWorkPassRef = useRef<boolean>(hasValidIslandWorkPass);
  const activeNamedNpcTaskRef = useRef<ActiveNamedNpcTask | null>(activeNamedNpcTask);
  const onAdvanceNamedNpcTaskRef = useRef(onAdvanceNamedNpcTask);
  const islandPassWarnAtRef = useRef<number>(0);
  const slowDropWarnAtRef = useRef<number>(0);
  const npcTaskAdvanceAtRef = useRef<number>(0);
  const [islandPassPromptStop, setIslandPassPromptStop] = useState<string | null>(null);
  const [activeBoatJetty, setActiveBoatJetty] = useState<{
    id: string;
    name: string;
    dockName: string;
    destId: string;
    destName: string;
    fareNaira: number;
  } | null>(null);
  const activeBoatJettyRef = useRef<{
    id: string;
    name: string;
    dockName: string;
    destId: string;
    destName: string;
    fareNaira: number;
  } | null>(null);

  useEffect(() => {
    onFinishShiftRef.current = onFinishShift;
    onGoHomeRef.current = onGoHome;
    getShiftSummaryRef.current = getShiftSummary;
    setGameStateRef.current = setGameState;
    addFeedMessageRef.current = addFeedMessage;
    onUpdateSaveRef.current = onUpdateSave;
    onWorldDayRolloverTickRef.current = onWorldDayRolloverTick;
    triggerCashToastRef.current = triggerCashToast;
    appendFinanceLogRef.current = appendFinanceLog;
    isUberRegisteredRef.current = isUberRegistered;
    onRecordUberTripRef.current = onRecordUberTrip;
    vehicleMaintenanceRef.current = vehicleMaintenance;
    acActiveRef.current = acActive;
    onSetAcActiveRef.current = onSetAcActive;
    onEngineStateChangeRef.current = onEngineStateChange;
    drugInventoryRef.current = drugInventory;
    streetHeatRef.current = streetHeat;
    activeOutDriveJobRef.current = activeOutDriveJob;
    onPickupOutDriveCustomerRef.current = onPickupOutDriveCustomer;
    onCompleteOutDriveJobRef.current = onCompleteOutDriveJob;
    onDegradeEngineHealthRef.current = onDegradeEngineHealth;
    onRecordVehicleMileageRef.current = onRecordVehicleMileage;
    onUpdateAcCompressorHealthRef.current = onUpdateAcCompressorHealth;
    onDamagePhonePartRef.current = onDamagePhonePart;
    phoneLeftAtHomeRef.current = phoneLeftAtHome;
    vehicleHiddenStorageRef.current = vehicleHiddenStorage;
    installedHiddenStorageVehiclesRef.current = installedHiddenStorageVehicles;
    vehicleStorageItemsRef.current = vehicleStorageItems;
    homeStorageBoxesRef.current = homeStorageBoxes;
    onPickupSupplierErrandOshodiRef.current = onPickupSupplierErrandOshodi;
    onCompleteSupplierErrandRef.current = onCompleteSupplierErrand;
    onRetrieveSupplierDropRef.current = onRetrieveSupplierDrop;
    onCompleteDarkwebDeliveryRef.current = onCompleteDarkwebDelivery;
    isDrugMissionActiveRef.current = isDrugMissionActive;
    oshodiCourierRunRef.current = oshodiCourierRun;
    kushGramsRef.current = kushGrams;
    onPickupOshodiCourierRef.current = onPickupOshodiCourier;
    onCompleteOshodiCourierRef.current = onCompleteOshodiCourier;
    activeCrimeTargetRef.current = activeCrimeTarget;
    engineRef.current?.setActiveCrimeDropBeacon(
      activeCrimeTarget
        ? {
            id: activeCrimeTarget.id,
            kind: activeCrimeTarget.kind,
            label: activeCrimeTarget.label,
            x: activeCrimeTarget.x,
            z: activeCrimeTarget.z,
          }
        : null
    );
    hasValidIslandWorkPassRef.current = hasValidIslandWorkPass;
    activeNamedNpcTaskRef.current = activeNamedNpcTask;
    onAdvanceNamedNpcTaskRef.current = onAdvanceNamedNpcTask;
  }, [
    onFinishShift,
    onGoHome,
    getShiftSummary,
    setGameState,
    addFeedMessage,
    onUpdateSave,
    triggerCashToast,
    appendFinanceLog,
    isUberRegistered,
    onRecordUberTrip,
    vehicleMaintenance,
    acActive,
    drugInventory,
    streetHeat,
    activeOutDriveJob,
    onPickupOutDriveCustomer,
    onCompleteOutDriveJob,
    onDegradeEngineHealth,
    vehicleHiddenStorage,
    installedHiddenStorageVehicles,
    vehicleStorageItems,
    homeStorageBoxes,
    onPickupSupplierErrandOshodi,
    onCompleteSupplierErrand,
    onRetrieveSupplierDrop,
    onCompleteDarkwebDelivery,
    isDrugMissionActive,
    oshodiCourierRun,
    kushGrams,
    onPickupOshodiCourier,
    onCompleteOshodiCourier,
    activeCrimeTarget?.id,
    activeCrimeTarget?.kind,
    activeCrimeTarget?.subType,
    activeCrimeTarget?.x,
    activeCrimeTarget?.z,
    hasValidIslandWorkPass,
    activeNamedNpcTask,
    onAdvanceNamedNpcTask,
  ]);

  useEffect(() => {
    return () => {
      if (cashToastTimerRef.current !== null) {
        window.clearTimeout(cashToastTimerRef.current);
        cashToastTimerRef.current = null;
      }
      if (conductorShoutTimerRef.current !== null) {
        window.clearTimeout(conductorShoutTimerRef.current);
        conductorShoutTimerRef.current = null;
      }
      if (jerrycanPourIntervalRef.current !== null) {
        window.clearInterval(jerrycanPourIntervalRef.current);
        jerrycanPourIntervalRef.current = null;
      }
      if (curseBubbleTimerRef.current !== null) {
        window.clearTimeout(curseBubbleTimerRef.current);
        curseBubbleTimerRef.current = null;
      }
      if (owaCalloutTimerRef.current !== null) {
        window.clearTimeout(owaCalloutTimerRef.current);
        owaCalloutTimerRef.current = null;
      }
      if (landmarkBannerTimerRef.current !== null) {
        window.clearTimeout(landmarkBannerTimerRef.current);
        landmarkBannerTimerRef.current = null;
      }
      soundEngine.stopChaseSiren();
      soundEngine.stopEngine();
      afrobeatRadio.stop();
    };
  }, []);

  const handleBoardFerryCrossing = useCallback(() => {
    const jetty = activeBoatJettyRef.current;
    if (!jetty || !engineRef.current) return;
    const snap = gameStateRef.current;
    const fare = jetty.fareNaira || 1500;
    const curWallet = snap.walletNaira || 0;
    const curBank = snap.bankBalanceNaira || 0;
    let nextWallet = curWallet;
    let nextBank = curBank;
    if (curWallet >= fare) {
      nextWallet -= fare;
    } else if (curBank >= fare) {
      nextBank -= fare;
    } else {
      addFeedMessage(`⚠️ Need ₦${fare.toLocaleString()} cash or bank balance to board the lagoon ferry!`);
      return;
    }
    const crossed = engineRef.current.boardFerryCrossing(jetty.id);
    if (!crossed?.success) return;
    const sim = simRef.current;
    sim.speed = 0;
    sim.isSteppedDown = false;
    sim.laneOffset = crossed.destX;
    sim.distanceTraveled = crossed.destZ;
    sim.headingYaw = Math.PI;
    setIsSteppedDown(false);
    setCurrentDist(Math.round(crossed.destZ));
    bribesSettledRef.current += fare;
    gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
    onUpdateSaveRef.current?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
    setGameStateRef.current((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
    }));
    appendFinanceLogRef.current({
      title: `Lagoon Ferry (${jetty.name} ➔ ${crossed.arrivedAtName})`,
      amount: fare,
      kind: 'DEBIT',
      category: 'TRANSPORT',
    });
    activeBoatJettyRef.current = null;
    setActiveBoatJetty(null);
    soundEngine.playHorn(false);
    soundEngine.playCoin();
    triggerCashToast(-fare, `⛴️ Ferry to ${crossed.arrivedAtName} (-₦${fare.toLocaleString()})`);
    addFeedMessage(
      `⛴️ FERRY LANDED AT ${crossed.arrivedAtName.toUpperCase()}: Crossed the lagoon (-₦${fare.toLocaleString()})!`
    );
  }, [addFeedMessage, triggerCashToast]);

  // Physical Drive-In Parking Bay & On-Foot Walk Service States
  const [parkedBay, setParkedBay] = useState<{
    type: 'GAS' | 'MECHANIC' | 'DEALERSHIP';
    id: string;
    name: string;
    brand?: string;
    specialty?: string;
    mechanicName?: string;
    hasGasRefill?: boolean;
    hasSupermarket?: boolean;
    hasCarWash?: boolean;
  } | null>(null);
  const parkedBayRef = useRef<{
    type: 'GAS' | 'MECHANIC' | 'DEALERSHIP';
    id: string;
    name: string;
    brand?: string;
    specialty?: string;
    mechanicName?: string;
    hasGasRefill?: boolean;
    hasSupermarket?: boolean;
    hasCarWash?: boolean;
  } | null>(null);

  const [walkInteractTarget, setWalkInteractTarget] = useState<{
    type:
      | 'GAS'
      | 'MECHANIC'
      | 'BUS'
      | 'BANK'
      | 'POS_LADY'
      | 'CUSTOM_CAR'
      | 'MARKET_VENDOR'
      | 'POLICE_LASTWA'
      | 'FUEL_PUMP'
      | 'BLACK_MARKET_FUEL'
      | 'FUEL_CAP'
      | 'EV_SOLAR_CHARGE'
      | 'BOUTIQUE'
      | 'LOUNGE'
      | 'MOBILE_TOILET'
      | 'HOUSE'
      | 'HOUSE_GEN'
      | 'HOUSING_AGENCY'
      | 'CIVIL_REGISTRY'
      | 'ROADSIDE_SHOP'
      | 'OFFICE'
      | 'COMPUTER_VILLAGE'
      | 'NAMED_NPC'
      | 'SPAWNED_DANFO'
      | 'DEALERSHIP'
      | 'APAPA_PORT'
      | 'NACHO_EXPORT'
      | 'HOTEL'
      | 'GARAGE'
      | 'CRIME_DROP'
      | 'BEACH_HORSE'
      | 'BLUE_TRAIN_STATION'
      | 'EYE_FITNESS_GYM'
      | 'ATM'
      | 'AI_TRANSIT';
    name: string;
    data?: any;
  } | null>(null);
  const walkInteractTargetRef = useRef<{
    type:
      | 'GAS'
      | 'MECHANIC'
      | 'BUS'
      | 'BANK'
      | 'POS_LADY'
      | 'CUSTOM_CAR'
      | 'MARKET_VENDOR'
      | 'POLICE_LASTWA'
      | 'FUEL_PUMP'
      | 'BLACK_MARKET_FUEL'
      | 'FUEL_CAP'
      | 'EV_SOLAR_CHARGE'
      | 'BOUTIQUE'
      | 'LOUNGE'
      | 'MOBILE_TOILET'
      | 'HOUSE'
      | 'HOUSE_GEN'
      | 'HOUSING_AGENCY'
      | 'CIVIL_REGISTRY'
      | 'ROADSIDE_SHOP'
      | 'OFFICE'
      | 'COMPUTER_VILLAGE'
      | 'NAMED_NPC'
      | 'SPAWNED_DANFO'
      | 'DEALERSHIP'
      | 'APAPA_PORT'
      | 'NACHO_EXPORT'
      | 'HOTEL'
      | 'GARAGE'
      | 'CRIME_DROP'
      | 'BEACH_HORSE'
      | 'BLUE_TRAIN_STATION'
      | 'EYE_FITNESS_GYM'
      | 'ATM'
      | 'AI_TRANSIT';
    name: string;
    data?: any;
  } | null>(null);
  const lastWalkTargetKeyRef = useRef<string>('');
  const lastAutoEnterBuildingAtRef = useRef<number>(0);

  const [isGasModalOpen, setIsGasModalOpen] = useState<boolean>(false);
  const [isMechanicModalOpen, setIsMechanicModalOpen] = useState<boolean>(false);
  const [isSimRegModalOpen, setIsSimRegModalOpen] = useState<boolean>(false);
  const [selectedSimCarrier, setSelectedSimCarrier] = useState<MobileCarrierId>('NTM');
  const [nearbyPosUmbrella, setNearbyPosUmbrella] = useState<{ id: string; name: string; junctionName: string } | null>(null);
  const nearbyPosUmbrellaRef = useRef<{ id: string; name: string; junctionName: string } | null>(null);
  const [nearbyStoryPark, setNearbyStoryPark] = useState<{ id: string; name: string; corridor: 'MAINLAND' | 'ISLAND' } | null>(null);
  const nearbyStoryParkRef = useRef<{ id: string; name: string; corridor: 'MAINLAND' | 'ISLAND' } | null>(null);
  const [nearIslandParkForRasaki, setNearIslandParkForRasaki] = useState<{ id: string; name: string } | null>(null);
  const nearIslandParkForRasakiRef = useRef<{ id: string; name: string } | null>(null);
  const [showPassengerTutorialModal, setShowPassengerTutorialModal] = useState<boolean>(false);
  const [showRasakiOfferModal, setShowRasakiOfferModal] = useState<boolean>(false);
  const [isPoliceModalOpen, setIsPoliceModalOpen] = useState<boolean>(false);
  const isPoliceModalOpenRef = useRef<boolean>(false);
  useEffect(() => {
    isPoliceModalOpenRef.current = isPoliceModalOpen;
  }, [isPoliceModalOpen]);
  const [selectedShopModal, setSelectedShopModal] = useState<RoadsideShop | null>(null);
  const [activeOffice2DModal, setActiveOffice2DModal] = useState<OfficeSpaceSpec | null>(null);
  const [activeBusiness2DModal, setActiveBusiness2DModal] = useState<WalkableBusinessSpec | null>(null);
  const [activeTrainStation, setActiveTrainStation] = useState<{
    id: string;
    name: string;
    shortName: string;
    stopName: string;
    stopUid: string;
    z: number;
    fareNaira: number;
  } | null>(null);
  const [trainRideHud, setTrainRideHud] = useState<{
    active: boolean;
    fromStationId: string;
    toStationId: string;
    fromName: string;
    toName: string;
    elapsedSec: number;
    durationSec: number;
    remainingSec: number;
    progress: number;
    cameraMode: 'WINDOW' | 'AERIAL';
  } | null>(null);
  const trainHudSyncMsRef = useRef<number>(0);
  const [activeAiTransitBoard, setActiveAiTransitBoard] = useState<{
    vehicleIdx: number;
    vehicleType: 'KEKE' | 'DANFO' | 'BRT';
    label: string;
    driverName: string;
    slogan: string;
    x: number;
    z: number;
  } | null>(null);
  const [nearbyAiTransitPrompt, setNearbyAiTransitPrompt] = useState<{
    vehicleIdx: number;
    vehicleType: 'KEKE' | 'DANFO' | 'BRT';
    label: string;
    driverName: string;
    slogan: string;
    x: number;
    z: number;
  } | null>(null);
  const nearbyAiTransitPromptRef = useRef<{
    vehicleIdx: number;
    vehicleType: 'KEKE' | 'DANFO' | 'BRT';
    label: string;
    driverName: string;
    slogan: string;
    x: number;
    z: number;
  } | null>(null);
  const lastAiTransitPromptKeyRef = useRef<string>('');
  const [aiTransitStopSearch, setAiTransitStopSearch] = useState<string>('');
  const [aiTransitCorridorFilter, setAiTransitCorridorFilter] = useState<'ALL' | 'MAINLAND' | 'ISLAND'>('ALL');
  const [aiTransitRideHud, setAiTransitRideHud] = useState<{
    active: boolean;
    vehicleType: 'KEKE' | 'DANFO' | 'BRT';
    driverName: string;
    slogan: string;
    fromLabel: string;
    destStopUid: string;
    destStopName: string;
    elapsedSec: number;
    durationSec: number;
    remainingSec: number;
    progress: number;
    cameraMode: 'PASSENGER' | 'CHASE';
  } | null>(null);
  const aiTransitHudSyncMsRef = useRef<number>(0);
  const [activeEyeGym, setActiveEyeGym] = useState<{
    id: string;
    name: string;
    district: string;
    corridor: 'MAINLAND' | 'ISLAND';
    accentColor: string;
  } | null>(null);
  const [walkBrtStation, setWalkBrtStation] = useState<{
    id: string;
    name: string;
    subtitle: string;
    stationZ: number;
  } | null>(null);
  const walkBrtStationRef = useRef<{
    id: string;
    name: string;
    subtitle: string;
    stationZ: number;
  } | null>(null);
  const [isCowryCardModalOpen, setIsCowryCardModalOpen] = useState<boolean>(false);
  const brtPoachTrackerRef = useRef<{ lastTime: number; stationUses: Record<string, number> }>({ lastTime: 0, stationUses: {} });
  const [autoBoardRoute, setAutoBoardRoute] = useState<boolean>(true);
  const autoBoardRouteRef = useRef<boolean>(true);
  autoBoardRouteRef.current = autoBoardRoute;

  const COWRY_CARD_PRICE_NAIRA = 500;
  const COWRY_TOPUP_OPTIONS = [500, 1000, 2000, 5000] as const;

  const handleBuyCowryCard = useCallback(
    (starterCreditNaira: number = 0) => {
      const station = walkBrtStationRef.current || activeBrtStationRef.current;
      if (!station) {
        addFeedMessage('⚠️ Visit an Oshodi or CMS BRT Station to buy a Lagos Cowry Card!');
        return;
      }
      const snap = gameStateRef.current;
      if (snap.hasCowryCard) {
        addFeedMessage('🎫 You already own a Lagos Cowry Card — tap Top Up below to load credit!');
        return;
      }
      const safeCredit = Math.max(0, Math.round(starterCreditNaira));
      const totalCost = COWRY_CARD_PRICE_NAIRA + safeCredit;
      const curWallet = snap.walletNaira || 0;
      const curBank = snap.bankBalanceNaira || 0;
      if (curWallet + curBank < totalCost) {
        addFeedMessage(`⚠️ Need ₦${totalCost.toLocaleString()} (cash or bank) to buy a Cowry Card!`);
        return;
      }
      let nextWallet = curWallet;
      let nextBank = curBank;
      if (nextWallet >= totalCost) {
        nextWallet -= totalCost;
      } else {
        const rem = totalCost - nextWallet;
        nextWallet = 0;
        nextBank -= rem;
      }
      const nextCardBalance = (snap.cowryCardBalanceNaira || 0) + safeCredit;
      gameStateRef.current = {
        ...snap,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      };
      onUpdateSaveRef.current?.({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      });
      setGameStateRef.current((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      }));
      appendFinanceLogRef.current({
        title:
          safeCredit > 0
            ? `Cowry Card + ₦${safeCredit.toLocaleString()} Load (${station.name})`
            : `Cowry Card Registration (${station.name})`,
        amount: totalCost,
        kind: 'DEBIT',
        category: 'TRANSPORT',
      });
      try {
        soundEngine.playCoin();
      } catch {}
      triggerCashToast(
        -totalCost,
        safeCredit > 0
          ? `🎫 Cowry Card Active (₦${nextCardBalance.toLocaleString()} bal)`
          : '🎫 Cowry Card Purchased!'
      );
      addFeedMessage(
        `🎫 COWRY CARD ISSUED AT ${station.name.toUpperCase()}: Balance ₦${nextCardBalance.toLocaleString()} — tap to board any BRT bus!`
      );
    },
    [addFeedMessage, triggerCashToast]
  );

  const handleTopUpCowryCard = useCallback(
    (amountNaira: number) => {
      const station = walkBrtStationRef.current || activeBrtStationRef.current;
      if (!station) {
        addFeedMessage('⚠️ Cowry Cards can only be topped up at a BRT Station kiosk!');
        return;
      }
      const snap = gameStateRef.current;
      if (!snap.hasCowryCard) {
        addFeedMessage('🎫 Buy a Cowry Card (₦500) at the station kiosk first before topping up!');
        return;
      }
      const safeAmt = Math.max(100, Math.round(amountNaira));
      const curWallet = snap.walletNaira || 0;
      const curBank = snap.bankBalanceNaira || 0;
      if (curWallet + curBank < safeAmt) {
        addFeedMessage(`⚠️ Need ₦${safeAmt.toLocaleString()} cash or bank balance to top up your Cowry Card!`);
        return;
      }
      let nextWallet = curWallet;
      let nextBank = curBank;
      if (nextWallet >= safeAmt) {
        nextWallet -= safeAmt;
      } else {
        const rem = safeAmt - nextWallet;
        nextWallet = 0;
        nextBank -= rem;
      }
      const nextCardBalance = (snap.cowryCardBalanceNaira || 0) + safeAmt;
      gameStateRef.current = {
        ...snap,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      };
      onUpdateSaveRef.current?.({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      });
      setGameStateRef.current((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasCowryCard: true,
        cowryCardBalanceNaira: nextCardBalance,
      }));
      appendFinanceLogRef.current({
        title: `Cowry Card Top-Up (${station.name})`,
        amount: safeAmt,
        kind: 'DEBIT',
        category: 'TRANSPORT',
      });
      try {
        soundEngine.playCoin();
      } catch {}
      triggerCashToast(-safeAmt, `🎫 Cowry +₦${safeAmt.toLocaleString()} (Bal ₦${nextCardBalance.toLocaleString()})`);
      addFeedMessage(
        `🎫 COWRY CARD TOPPED UP +₦${safeAmt.toLocaleString()} AT ${station.name.toUpperCase()} (New Balance: ₦${nextCardBalance.toLocaleString()})!`
      );
    },
    [addFeedMessage, triggerCashToast]
  );

  const handleBoardBlueTrain = useCallback(
    (destStation: BlueLineStation) => {
      if (!activeTrainStation || !engineRef.current) return;
      if (destStation.id === activeTrainStation.id) return;
      const fare = activeTrainStation.fareNaira || destStation.fareNaira || 600;
      const snap = gameStateRef.current;
      const curWallet = snap.walletNaira || 0;
      const curBank = snap.bankBalanceNaira || 0;
      let nextWallet = curWallet;
      let nextBank = curBank;
      if (curWallet >= fare) {
        nextWallet -= fare;
      } else if (curBank >= fare) {
        nextBank -= fare;
      } else {
        addFeedMessage(`⚠️ Need ₦${fare.toLocaleString()} cash or bank balance for Lagos Blue Line rail ticket!`);
        return;
      }
      const started = engineRef.current.startTrainRide(activeTrainStation.id, destStation.id);
      if (!started) return;

      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
      onUpdateSaveRef.current?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
      setGameStateRef.current((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
      }));
      appendFinanceLogRef.current({
        title: `Blue Line Rail (${activeTrainStation.shortName} ➔ ${destStation.shortName})`,
        amount: fare,
        kind: 'DEBIT',
        category: 'TRANSPORT',
      });
      setActiveTrainStation(null);
      setTrainRideHud(engineRef.current.getTrainRideState());
      soundEngine.playHorn(false);
      soundEngine.playCoin();
      triggerCashToast(-fare, `🚆 Blue Line Ticket (-₦${fare.toLocaleString()})`);
      addFeedMessage(
        `🚆 BOARDED LAGOS BLUE LINE: Express rail from ${activeTrainStation.shortName} to ${destStation.shortName} (30s ride or Skip Trip)!`
      );
    },
    [activeTrainStation, addFeedMessage, triggerCashToast]
  );

  const handleSkipBlueTrainRide = useCallback(() => {
    const res = engineRef.current?.skipTrainRide();
    setTrainRideHud(null);
    if (res?.completed && res.station) {
      soundEngine.playHorn(false);
      triggerCashToast(0, `🚆 Arrived at ${res.station.shortName}!`);
      addFeedMessage(
        `🚆 BLUE LINE ARRIVAL: Stepped off the train at ${res.station.stopName} (${res.station.shortName})!`
      );
    }
  }, [addFeedMessage, triggerCashToast]);

  const handleToggleTrainCamera = useCallback(() => {
    const cur = engineRef.current?.getTrainRideState();
    if (!cur) return;
    const nextMode = cur.cameraMode === 'WINDOW' ? 'AERIAL' : 'WINDOW';
    engineRef.current?.setTrainRideCameraMode(nextMode);
    setTrainRideHud(engineRef.current?.getTrainRideState() || null);
  }, []);

  const handleBoardAiTransit = useCallback(
    (destStop: JunctionStop, fareNaira: number) => {
      try {
        if (!activeAiTransitBoard || !destStop || !engineRef.current) return;
        const safeFare = Number.isFinite(fareNaira) ? Math.max(0, Math.round(fareNaira)) : 300;
        const snap = gameStateRef.current;
        const isBrt = activeAiTransitBoard.vehicleType === 'BRT';

        let nextWallet = snap.walletNaira || 0;
        let nextBank = snap.bankBalanceNaira || 0;
        let nextCowryBalance = snap.cowryCardBalanceNaira || 0;

        if (isBrt) {
          const atStation = walkBrtStationRef.current;
          if (!atStation) {
            addFeedMessage('⚠️ BRT buses can only be boarded from a BRT Station (Oshodi Terminals or CMS Marina)!');
            return;
          }
          if (!snap.hasCowryCard) {
            addFeedMessage('🎫 COWRY CARD REQUIRED: Buy a Lagos Cowry Card (₦500) at the BRT Station kiosk first!');
            return;
          }
          if (nextCowryBalance < safeFare) {
            addFeedMessage(
              `🎫 LOW COWRY BALANCE: Need ₦${safeFare.toLocaleString()} on your Cowry Card (have ₦${nextCowryBalance.toLocaleString()}). Top up at the station!`
            );
            return;
          }
          nextCowryBalance -= safeFare;
        } else {
          if (nextWallet >= safeFare) {
            nextWallet -= safeFare;
          } else if (nextBank >= safeFare) {
            nextBank -= safeFare;
          } else {
            addFeedMessage(`⚠️ Need ₦${safeFare.toLocaleString()} cash or bank balance to board this ${activeAiTransitBoard.label || 'transit vehicle'}!`);
            return;
          }
        }

        const started = engineRef.current.startAiTransitRide({
          vehicleIdx: activeAiTransitBoard.vehicleIdx,
          vehicleType: activeAiTransitBoard.vehicleType,
          driverName: activeAiTransitBoard.driverName || 'Lagos Driver',
          slogan: activeAiTransitBoard.slogan || '',
          destStopUid: destStop.uid,
        });
        if (!started) {
          addFeedMessage(
            isBrt
              ? '⚠️ Step onto the BRT Station platform to board this BRT bus.'
              : '⚠️ Could not lock route to that bus stop right now — try another stop.'
          );
          return;
        }

        const boardLabel = activeAiTransitBoard.label || 'AI Transit';
        const stopName = destStop.name || 'Destination Stop';
        const isKekeRide = activeAiTransitBoard.vehicleType === 'KEKE';

        walkJoyRef.current.x = 0;
        walkJoyRef.current.y = 0;
        setWalkJoyVisual({ x: 0, y: 0 });
        gameStateRef.current = {
          ...snap,
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          cowryCardBalanceNaira: nextCowryBalance,
        };
        onUpdateSaveRef.current?.({
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          cowryCardBalanceNaira: nextCowryBalance,
        });
        setGameStateRef.current((prev) => ({
          ...prev,
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          cowryCardBalanceNaira: nextCowryBalance,
        }));
        appendFinanceLogRef.current({
          title: isBrt ? `Cowry Tap • ${boardLabel} ➔ ${stopName}` : `${boardLabel} ➔ ${stopName}`,
          amount: safeFare,
          kind: 'DEBIT',
          category: 'TRANSPORT',
        });
        const startedState = engineRef.current.getAiTransitRideState();
        setActiveAiTransitBoard(null);
        setAiTransitStopSearch('');
        setAiTransitRideHud(startedState);
        try {
          soundEngine.playHorn(isKekeRide);
          soundEngine.playCoin();
        } catch {}
        triggerCashToast(
          -safeFare,
          isBrt
            ? `🎫 Cowry Tap -₦${safeFare.toLocaleString()} (Bal ₦${nextCowryBalance.toLocaleString()})`
            : `🚌 ${boardLabel} (-₦${safeFare.toLocaleString()})`
        );
        addFeedMessage(
          isBrt
            ? `🎫 COWRY TAPPED (-₦${safeFare.toLocaleString()}): Boarded ${boardLabel.toUpperCase()} to ${stopName} (Cowry Bal: ₦${nextCowryBalance.toLocaleString()})!`
            : `🚌 BOARDED ${boardLabel.toUpperCase()}: Heading to ${stopName} (${Math.ceil(
                startedState?.durationSec || 20
              )}s ride — tap Skip Ride anytime)!`
        );
      } catch (err) {
        console.error('handleBoardAiTransit error:', err);
        engineRef.current?.cancelAiTransitRide();
        setActiveAiTransitBoard(null);
        setAiTransitRideHud(null);
        addFeedMessage('⚠️ Transit boarding hit a temporary snag — please try boarding again.');
      }
    },
    [activeAiTransitBoard, addFeedMessage, triggerCashToast]
  );

  const handleSkipAiTransitRide = useCallback(() => {
    const res = engineRef.current?.skipAiTransitRide();
    setAiTransitRideHud(null);
    if (res?.completed && res.stop) {
      soundEngine.playHorn(false);
      triggerCashToast(0, `🚌 Dropped off at ${res.stop.name}!`);
      addFeedMessage(`🚌 ALIGHTED: Stepped down at ${res.stop.name} bus stop!`);
    }
  }, [addFeedMessage, triggerCashToast]);

  const handleToggleAiTransitCamera = useCallback(() => {
    const cur = engineRef.current?.getAiTransitRideState();
    if (!cur) return;
    const nextMode = cur.cameraMode === 'PASSENGER' ? 'CHASE' : 'PASSENGER';
    engineRef.current?.setAiTransitRideCameraMode(nextMode);
    setAiTransitRideHud(engineRef.current?.getAiTransitRideState() || null);
  }, []);

  const handleGymWorkoutModeChange = useCallback(
    (
      gymId: string | null,
      mode: 'IDLE' | 'TREADMILL' | 'WEIGHTS',
      speedFactor?: number,
      liftingPhase?: number
    ) => {
      engineRef.current?.setGymWorkoutMode(gymId, mode, speedFactor, liftingPhase);
    },
    []
  );

  const handleApplyTrainingGain = useCallback(
    (deltas: { strength?: number; stamina?: number; speed?: number; label: string }) => {
      const snap = gameStateRef.current;
      const cur = snap.fitnessStats || { strength: 15, stamina: 15, speed: 15 };
      const nextStats = {
        strength: Math.max(1, Math.min(100, cur.strength + (deltas.strength || 0))),
        stamina: Math.max(1, Math.min(100, cur.stamina + (deltas.stamina || 0))),
        speed: Math.max(1, Math.min(100, cur.speed + (deltas.speed || 0))),
      };
      gameStateRef.current = { ...snap, fitnessStats: nextStats };
      onUpdateSaveRef.current?.({ fitnessStats: nextStats });
      setGameStateRef.current((prev) => ({
        ...prev,
        fitnessStats: nextStats,
      }));
      triggerCashToast(0, deltas.label);
      addFeedMessage(`🏋️ EYE-FITNESS: ${deltas.label}`);
    },
    [addFeedMessage, triggerCashToast]
  );
  const [activePoliceCompound, setActivePoliceCompound] = useState<{
    id: string;
    name: string;
    insideOffice: boolean;
  } | null>(null);
  const activePoliceCompoundRef = useRef<{
    id: string;
    name: string;
    insideOffice: boolean;
  } | null>(null);
  const [impoundFineDue, setImpoundFineDue] = useState<number>(0);
  const impoundFineDueRef = useRef<number>(0);
  useEffect(() => {
    impoundFineDueRef.current = impoundFineDue;
  }, [impoundFineDue]);
  const [impoundReason, setImpoundReason] = useState<string>('');
  const [ridingHorseInfo, setRidingHorseInfo] = useState<{ id: string; name: string; beachName: string } | null>(null);
  const ridingHorseInfoRef = useRef<{ id: string; name: string; beachName: string } | null>(null);
  useEffect(() => {
    if (!ridingHorseInfo || ownedPoloHorseIds.length > 0) return;
    const id = window.setInterval(() => {
      const snap = gameStateRef.current;
      const cash = snap.walletNaira || 0;
      const bank = snap.bankBalanceNaira || 0;
      if (cash + bank < 2500) {
        engineRef.current?.dismountBeachHorse();
        ridingHorseInfoRef.current = null;
        setRidingHorseInfo(null);
        addFeedMessage('🐎 Beach Horse rental ended — need ₦2,500/min!');
        return;
      }
      const nextWallet = cash >= 2500 ? cash - 2500 : 0;
      const nextBank = cash >= 2500 ? bank : Math.max(0, bank - (2500 - cash));
      gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
      onUpdateSaveRef.current?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank }));
      triggerCashToast(-2500, '-₦2,500 Beach Horse (1 min)');
    }, 60000);
    return () => window.clearInterval(id);
  }, [ridingHorseInfo, ownedPoloHorseIds.length, addFeedMessage, triggerCashToast]);
  const [hasRoadClearancePass, setHasRoadClearancePass] = useState<boolean>(false);
  const hasRoadClearancePassRef = useRef<boolean>(false);
  useEffect(() => {
    hasRoadClearancePassRef.current = hasRoadClearancePass;
  }, [hasRoadClearancePass]);
  const [activeMarketVendor, setActiveMarketVendor] = useState<{
    id: string;
    name: string;
    specialty: string;
    goodsType?: string;
    kind?: SmallStreetSpotKind;
  } | null>(null);
  const [activeBlackMarketVendor, setActiveBlackMarketVendor] = useState<{
    id: string;
    name: string;
    locationName: string;
  } | null>(null);
  const [jerrycanPourProgress, setJerrycanPourProgress] = useState<number | null>(null);
  const isPouringJerrycanRef = useRef<boolean>(false);
  const [towOverlayText, setTowOverlayText] = useState<string | null>(null);
  const tutorialSafehouseDoneRef = useRef<boolean>(false);
  const onCompleteTutorialDriveRef = useRef(onCompleteTutorialDrive);
  useEffect(() => {
    onCompleteTutorialDriveRef.current = onCompleteTutorialDrive;
  }, [onCompleteTutorialDrive]);
  const storyQuestStepRef = useRef(storyQuestStep);
  const wireColeRideStageRef = useRef(wireColeRideStage);
  wireColeRideStageRef.current = wireColeRideStage;
  const onSetWireColeRideStageRef = useRef(onSetWireColeRideStage);
  onSetWireColeRideStageRef.current = onSetWireColeRideStage;
  const onTriggerWireBagEventRef = useRef(onTriggerWireBagEvent);
  onTriggerWireBagEventRef.current = onTriggerWireBagEvent;
  storyQuestStepRef.current = storyQuestStep;
  const mainlandPassengersUnlockedRef = useRef(mainlandPassengersUnlocked);
  mainlandPassengersUnlockedRef.current = mainlandPassengersUnlocked;
  const rasakiDeferredRef = useRef(rasakiDeferredAtIslandPark);
  rasakiDeferredRef.current = rasakiDeferredAtIslandPark;
  const islandParkTicketExpiryDayRef = useRef(islandParkTicketExpiryDay);
  islandParkTicketExpiryDayRef.current = islandParkTicketExpiryDay;
  const onAdvanceStoryQuestRef = useRef(onAdvanceStoryQuest);
  onAdvanceStoryQuestRef.current = onAdvanceStoryQuest;

  useEffect(() => {
    if (storyQuestStep === 'GRIND_200K' && mainlandPassengersUnlocked && !passengerTutorialSeen) {
      setShowPassengerTutorialModal(true);
    }
  }, [storyQuestStep, mainlandPassengersUnlocked, passengerTutorialSeen]);

  // LASTWA 70-30 Red-Light Pursuit States
  const prevZForLightsRef = useRef<number>(0);
  const lastwaChaseCooldownRef = useRef<number>(0);
  const cmsBrtViolationCooldownRef = useRef<number>(0);
  const redLightOffenseCountRef = useRef<number>(0);
  const lastwaChaseRef = useRef<{
    junctionName: string;
    timeLeftSec: number;
    originX: number;
    originZ: number;
    escapeRadius: number;
    lastEscapeRemMeters: number;
    stopDurationSec: number;
    bailAmount: number;
  } | null>(null);
  const [lastwaChase, setLastwaChase] = useState<{
    junctionName: string;
    timeLeftSec: number;
    originX: number;
    originZ: number;
    escapeRadius: number;
    lastEscapeRemMeters: number;
    stopDurationSec: number;
    bailAmount: number;
  } | null>(null);

  const hideDrivingHud = Boolean(
    isPhoneOpen ||
      isOverlayOpen ||
      isGasModalOpen ||
      isMechanicModalOpen ||
      isPoliceModalOpen ||
      isLoungeOpen ||
      isHousingAgencyOpen ||
      isCivilRegistryOpen ||
      isApapaPortOpen ||
      isNachoExportOpen ||
      Boolean(activeRamazonOffloadHub) ||
      isAlabaMarketOpen ||
      isCustomCarShopOpen ||
      Boolean(activeHotel2DId) ||
      Boolean(activeTrainStation) ||
      Boolean(activeAiTransitBoard) ||
      isCowryCardModalOpen ||
      isUnilagModalOpen ||
      isComputerVillageRepairOpen ||
      selectedShopModal ||
      activeOffice2DModal ||
      activeBusiness2DModal ||
      activeNpc ||
      activeNamedNpc ||
      activeCheckpointBribe ||
      activeNdleaEvent ||
      activeMarketVendor ||
      activeBlackMarketVendor ||
      showPassengerTutorialModal ||
      showRasakiOfferModal ||
      towOverlayText
  );
  const hideDrivingHudRef = useRef<boolean>(false);
  const mpConnected = useMultiplayerStore((s) => s.connected);
  const mpActiveServerId = useMultiplayerStore((s) => s.activeServerId);
  const mpRoomSnapshot = useMultiplayerStore((s) => s.roomSnapshot);
  const latestStopClaimed = useMultiplayerStore((s) => s.latestStopClaimed);
  const latestMpInteraction = useMultiplayerStore((s) => s.latestInteraction);
  const coopActive = useCoopMatchStore((s) => s.active);
  const coopRole = useCoopMatchStore((s) => s.role);
  const coopSmoothStopTriggeredRef = useRef<Set<string>>(new Set());
  const coopLastHealthRef = useRef<number>(100);
  const coopAiStopHoldUntilRef = useRef<number>(0);
  const coopAiVisitedStopsRef = useRef<Set<string>>(new Set());
  const coopSyncAccRef = useRef<number>(0);

  useEffect(() => {
    if (!coopActive) {
      coopSmoothStopTriggeredRef.current.clear();
      coopAiVisitedStopsRef.current.clear();
      coopAiStopHoldUntilRef.current = 0;
      return;
    }
    coopSmoothStopTriggeredRef.current.clear();
    coopAiVisitedStopsRef.current.clear();
    coopAiStopHoldUntilRef.current = 0;
    coopLastHealthRef.current = simRef.current.health;
    simRef.current.distanceTraveled = 0;
    simRef.current.laneOffset = -10.5;
    simRef.current.headingYaw = 0;
    simRef.current.speed = 0;
    const coopStartChassis = engineRef.current?.getPhysicsChassis();
    if (coopStartChassis) {
      coopStartChassis.position.set(-10.5, 0, 0);
    }
    inputsRef.current.isEngineRunning = true;
    inputsRef.current.gear = 'D';
    setIsEngineRunning(true);
    setGear('D');
    simRef.current.doorLocked = false;
    setDoorLocked(false);
    simRef.current.doorState = 'OPEN';
    setDoorState('OPEN');
    simRef.current.isSteppedDown = false;
    setIsSteppedDown(false);
    if (coopRole === 'CONDUCTOR') {
      cameraModeRef.current = 'CONDUCTOR_HYBRID';
      setCameraMode('CONDUCTOR_HYBRID');
      lookRef.current.yaw = 0;
      lookRef.current.pitch = 0;
      addFeedMessage(
        '🧑🏾‍🦱 CONDUCTOR CO-OP: Tap 3D passengers in the cabin to collect fares or use the Side Door action bar!'
      );
    } else {
      addFeedMessage(
        '🚌 DRIVER CO-OP: Stop smoothly inside bus bays for +2x boarding speed! First crew to ₦15,000 wins!'
      );
    }
  }, [coopActive, coopRole, addFeedMessage]);

  const lastHandledInteractionIdRef = useRef<string | null>(null);
  const lastHandledStopClaimRef = useRef<typeof latestStopClaimed>(null);
  const activeGpsTarget = useDanfoStore((s) => s.activeGpsTarget);
  const clearActiveGpsTarget = useDanfoStore((s) => s.clearActiveGpsTarget);
  const [showTopHUD, setShowTopHUD] = useState(true);

  useEffect(() => {
    if (!mpConnected || !mpActiveServerId || !mpRoomSnapshot?.stops?.length) return;
    const stopMap = new Map(mpRoomSnapshot.stops.map((s) => [s.uid, s]));
    const applyServerStops = (junctions: JunctionStop[]) =>
      junctions.map((j) => {
        const srv = stopMap.get(j.uid);
        if (!srv) return j;
        return {
          ...j,
          waitingPassengersCount: srv.waitingCount,
          cleared: srv.waitingCount === 0,
        };
      });
    gameStateRef.current = {
      ...gameStateRef.current,
      junctions: applyServerStops(gameStateRef.current.junctions || []),
    };
    setGameState((prev) => ({
      ...prev,
      junctions: applyServerStops(prev.junctions || []),
    }));
  }, [mpConnected, mpActiveServerId, mpRoomSnapshot?.stops, setGameState]);

  useEffect(() => {
    if (!latestStopClaimed) return;
    if (lastHandledStopClaimRef.current === latestStopClaimed) return;
    lastHandledStopClaimRef.current = latestStopClaimed;

    const mp = useMultiplayerStore.getState();
    if (latestStopClaimed.claimedByPlayerId !== mp.localPlayerId) {
      soundEngine.playHorn(false);
      addFeedMessage(
        `🏃 ${latestStopClaimed.claimedByName} picked ${latestStopClaimed.countTaken} commuter(s) at ${latestStopClaimed.stopName} (${latestStopClaimed.remainingCount} left)!`
      );
    }
    mp.dismissStopClaimed();
  }, [latestStopClaimed, addFeedMessage]);

  useEffect(() => {
    if (!latestMpInteraction) return;
    if (lastHandledInteractionIdRef.current === latestMpInteraction.id) return;
    lastHandledInteractionIdRef.current = latestMpInteraction.id;

    const mp = useMultiplayerStore.getState();
    const isTargetingMe = latestMpInteraction.toPlayerId === mp.localPlayerId;
    const isFromMe = latestMpInteraction.fromPlayerId === mp.localPlayerId;

    if (!isFromMe) {
      if (latestMpInteraction.kind === 'WAVE_HONK') {
        soundEngine.playHorn(false);
        addFeedMessage(
          `📯 ${latestMpInteraction.fromName} honked & waved at ${
            isTargetingMe ? 'you' : latestMpInteraction.toName
          } (${latestMpInteraction.placeName})!`
        );
      } else if (latestMpInteraction.kind === 'CHALLENGE_SPRINT') {
        soundEngine.playHorn(true);
        addFeedMessage(
          `🏁 SPRINT CHALLENGE: ${latestMpInteraction.fromName} challenged ${
            isTargetingMe ? 'YOU' : latestMpInteraction.toName
          } at ${latestMpInteraction.placeName}!`
        );
      } else if (latestMpInteraction.kind === 'CHALLENGE_FARES') {
        soundEngine.playCoin();
        addFeedMessage(
          `💼 FARE HUSTLE DUEL: ${latestMpInteraction.fromName} challenged ${
            isTargetingMe ? 'YOU' : latestMpInteraction.toName
          } to beat their daily fares!`
        );
      } else if (latestMpInteraction.kind === 'CHEER') {
        addFeedMessage(
          `🙌 ${latestMpInteraction.fromName} cheered on ${
            isTargetingMe ? 'your hustle' : latestMpInteraction.toName
          }!`
        );
      } else if (latestMpInteraction.kind === 'TIP_NAIRA') {
        const amt = Math.max(0, Math.round(latestMpInteraction.amountNaira || 0));
        if (isTargetingMe && amt > 0) {
          soundEngine.playCoin();
          const nextBank = (gameStateRef.current.bankBalanceNaira || 0) + amt;
          gameStateRef.current = { ...gameStateRef.current, bankBalanceNaira: nextBank };
          onUpdateSave?.({ bankBalanceNaira: nextBank });
          setGameState((prev) => ({
            ...prev,
            bankBalanceNaira: (prev.bankBalanceNaira || 0) + amt,
          }));
          triggerCashToast(amt, `+₦${amt.toLocaleString()} Dash from ${latestMpInteraction.fromName}`);
          addFeedMessage(
            `💵 RECEIVED DASH: ${latestMpInteraction.fromName} sent ₦${amt.toLocaleString()} to your Bank Account!`
          );
        } else if (amt > 0) {
          addFeedMessage(
            `💵 ${latestMpInteraction.fromName} dashed ${latestMpInteraction.toName} ₦${amt.toLocaleString()}!`
          );
        }
      }
    }

    mp.dismissLatestInteraction();
  }, [latestMpInteraction, addFeedMessage, onUpdateSave, setGameState, triggerCashToast]);

  useEffect(() => {
    hideDrivingHudRef.current = hideDrivingHud;
    engineRef.current?.setOverlayPaused(hideDrivingHud);
    if (hideDrivingHud) {
      setShowAlertsDrawer(false);
      setShowPassengersDrawer(false);
      setShowCarActionsMenu(false);
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      inputsRef.current.steerLeft = false;
      inputsRef.current.steerRight = false;
      setSteerBtnActive(null);
      setIsGasPressed(false);
      setIsBrakePressed(false);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      resetDroneControls();
    }
  }, [hideDrivingHud, resetDroneControls]);

  // Gas Station, Mechanic Drive-In Compound & Roadside Shop Drive-In States
  const [activeGasStation, setActiveGasStation] = useState<GasStationBay | null>(null);
  const [activeMechanicCompound, setActiveMechanicCompound] = useState<{
    id: string;
    name: string;
    specialty: string;
    mechanicName?: string;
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
    mechanicName?: string;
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
  const [speedLimiterOn, setSpeedLimiterOn] = useState<boolean>(false);
  const speedLimiterRef = useRef<boolean>(false);
  speedLimiterRef.current = speedLimiterOn;
  const [hudRPM, setHudRPM] = useState<number>(0);
  const [hudHeat, setHudHeat] = useState<number>(gameState.bus.heat);
  const [hudFuel, setHudFuel] = useState<number>(gameState.bus.fuelPercent);
  const [hudHealth, setHudHealth] = useState<number>(Math.round(gameState.bus.durability ?? 100));
  const [hudComfort, setHudComfort] = useState<number>(gameState.bus.comfortMeter);
  const [currentDist, setCurrentDist] = useState<number>(
    Math.round(initialStoryMode ? 2 : (initialParkCoords ? initialParkCoords.z : (gameState.distanceTraveledMeters || 0)))
  );
  const [activeJuncIndex, setActiveJuncIndex] = useState<number>(gameState.activeJunctionIndex || 0);
  const [streetTelemetry, setStreetTelemetry] = useState<StreetNavigationTelemetry | null>(null);
  const lastStreetTelemetryKeyRef = useRef<string>('');
  const autoOpenedStopRef = useRef<string>('');
  const fullBusWarnedStopRef = useRef<string>('');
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

  // Resolve resumed lateral coordinate safely on Mainland, CMS Cathedral Marina apron, or Island corridor
  const resolveResumedVehicleCoords = (
    distMeters: number,
    parkCoords: { x: number; z: number; yaw: number } | null,
    spawnStop: { uid?: string; xOffsetMeters?: number; distanceMarkerMeters?: number } | null
  ): { laneOffset: number; headingYaw: number } => {
    if (
      spawnStop?.uid === 'bustop-20-costain-cms' ||
      (distMeters >= 5740 && distMeters <= 6340 && spawnStop?.xOffsetMeters === 150)
    ) {
      return { laneOffset: 161.2, headingYaw: Math.PI };
    }
    if (parkCoords && Math.abs(distMeters - parkCoords.z) <= 600) {
      return { laneOffset: parkCoords.x, headingYaw: parkCoords.yaw };
    }
    if (distMeters >= 2150) {
      return { laneOffset: 80.0, headingYaw: 0 };
    }
    return { laneOffset: 0, headingYaw: 0 };
  };

  // Start parked inside Kirikiri Jail Yard (31.5, 2.0) in Story Mode or chosen Motor Park Departure Bay 02
  const resumedCoords = resolveResumedVehicleCoords(
    gameState.distanceTraveledMeters || 0,
    initialParkCoords,
    initialSpawnStop
  );
  const initialLaneOffset = isFreshShiftStart
    ? (initialStoryMode ? 31.5 : (initialParkCoords ? initialParkCoords.x : -20.4))
    : resumedCoords.laneOffset;
  const initialHeadingYaw = isFreshShiftStart
    ? (initialStoryMode ? -0.16 : (initialParkCoords ? initialParkCoords.yaw : 0))
    : resumedCoords.headingYaw;
  const initialDistance = initialStoryMode
    ? 2.0
    : (initialParkCoords && isFreshShiftStart ? initialParkCoords.z : (gameState.distanceTraveledMeters || 0));

  // Mutable Simulation & Physics References
  const simRef = useRef({
    speed: 0,
    heat: gameState.bus.heat,
    fuel: ['SIM_UMBRELLA', 'MECHANIC_INTRO', 'GAS_FILL'].includes(storyQuestStep) && gameState.bus.fuelPercent >= 95 ? 44 : gameState.bus.fuelPercent,
    health: gameState.bus.durability ?? 100,
    comfort: gameState.bus.comfortMeter,
    laneOffset: initialLaneOffset,
    headingYaw: initialHeadingYaw,
    distanceTraveled: initialDistance,
    targetDistance: gameState.targetDistanceMeters,
    steeringAngle: 0,
    doorState: (gameState.bus.doorState || 'CLOSED') as DoorState,
    doorLocked: !isThreeWheelerId(gameState.bus.id) && (gameState.bus.doorLocked ?? true),
    isSteppedDown: startOnFootInPark,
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
  });

  useEffect(() => {
    simRef.current.busUpgrades = gameState.bus.upgrades;
  }, [gameState.bus.upgrades]);

  useEffect(() => {
    const storyActive = Boolean(gameState.tutorialSafehouse?.active);
    const spawnStop = !storyActive && gameState.selectedSpawnStopUid
      ? getBusStopByUid(gameState.selectedSpawnStopUid)
      : null;
    const spawnPark = !storyActive && !spawnStop && gameState.selectedSpawnParkId
      ? getMotorParkById(gameState.selectedSpawnParkId)
      : null;
    const parkCoords = spawnStop
      ? getBusStopSpawnCoords(spawnStop)
      : spawnPark
      ? getParkSpawnCoords(spawnPark)
      : null;
    const savedDist = Math.max(
      gameState.distanceTraveledMeters || 0,
      simRef.current.distanceTraveled || 0
    );
    const isFreshReset =
      savedDist < 10 ||
      (parkCoords !== null && Math.abs(savedDist - parkCoords.z) < 2.5);
    simRef.current.targetDistance = gameState.targetDistanceMeters || 5800;
    simRef.current.distanceTraveled = storyActive
      ? 2.0
      : (parkCoords && isFreshReset ? parkCoords.z : savedDist);
    if (isFreshReset) {
      simRef.current.laneOffset = storyActive ? 31.5 : (parkCoords ? parkCoords.x : -20.4);
      simRef.current.headingYaw = storyActive ? -0.16 : (parkCoords ? parkCoords.yaw : 0);
      simRef.current.distanceTraveled = storyActive ? 2.0 : (parkCoords ? parkCoords.z : 0);
      prevZForLightsRef.current = simRef.current.distanceTraveled;
      setCurrentDist(Math.round(simRef.current.distanceTraveled));
      simRef.current.health = gameState.bus.durability ?? 100;
      setHudHealth(Math.round(simRef.current.health));
      inputsRef.current.isEngineRunning = false;
      inputsRef.current.gear = 'P';
      setIsEngineRunning(false);
      setGear('P');
      faresCollectedRef.current = 0;
      waybillEarningsRef.current = 0;
      passengersDeliveredRef.current = 0;
      tripsCompletedRef.current = 0;
      fuelAndRepairsCostRef.current = 0;
      bribesSettledRef.current = 0;
      triggeredCheckpointsRef.current.clear();
      parkTicketPromptedStopsRef.current.clear();
      stopLevyChargedUidsRef.current.clear();
      roadsideDwellSecRef.current = 0;
      activeNurtwEncounterRef.current = false;
      setActiveNurtwEncounter(null);
      engineRef.current?.setNurtwEncounterActive(false);
      waybillOfferedStopsRef.current.clear();
      overrunProcessedRef.current.clear();
      alightedProcessedIdsRef.current.clear();
      autoOpenedStopRef.current = '';
      fullBusWarnedStopRef.current = '';
      credDropBufferRef.current = 0;
      pendingBootCargoRef.current = null;
      setBootCargoPrompt(null);
      pendingPassengerOfferRef.current = null;
      setPendingPassengerOffer(null);
      terminalNotifiedRef.current = false;
      cmsCathedralNoticeRef.current = false;
      cmsBrtViolationCooldownRef.current = 0;
      smokeWarnedRef.current = (simRef.current.health ?? 100) <= 30;
      activeCheckpointBribeRef.current = false;
      setActiveCheckpointBribe(null);
      lastwaChaseRef.current = null;
      setLastwaChase(null);
      soundEngine.stopChaseSiren();
      engineRef.current?.setLastwaChaseActive(false);

      const mpState = useMultiplayerStore.getState();
      const myMpPlayer = mpState.activeServerId
        ? mpState.roomSnapshot?.players.find((p) => p.playerId === mpState.localPlayerId)
        : null;
      const shouldWalkInPark = !storyActive && !myMpPlayer;
      simRef.current.isSteppedDown = shouldWalkInPark;
      setIsSteppedDown(shouldWalkInPark);
      const nextLockedReset = !isThreeWheelerId(gameStateRef.current.bus.id) && (gameStateRef.current.bus.doorLocked ?? true);
      simRef.current.doorLocked = nextLockedReset;
      setDoorLocked(nextLockedReset);
      simRef.current.doorState = 'CLOSED';
      setDoorState('CLOSED');

      if (engineRef.current) {
        engineRef.current.rerollLastwaPresence();
        if (myMpPlayer && !storyActive) {
          simRef.current.laneOffset = myMpPlayer.x;
          simRef.current.distanceTraveled = Math.max(0, myMpPlayer.z);
          simRef.current.headingYaw = myMpPlayer.headingYaw || 0;
          engineRef.current.resetPlayerAt(myMpPlayer.x, myMpPlayer.z, myMpPlayer.headingYaw || 0);
        } else {
          engineRef.current.resetPlayerSpawnAtPark(
            storyActive,
            gameState.selectedSpawnParkId,
            gameState.selectedSpawnStopUid
          );
        }
      }
    } else if (
      !storyActive &&
      simRef.current.distanceTraveled >= 2150 &&
      Math.abs(simRef.current.laneOffset) < 25 &&
      Math.abs(simRef.current.laneOffset - (initialLaneOffset || 0)) < 0.01
    ) {
      const resumed = resolveResumedVehicleCoords(simRef.current.distanceTraveled, parkCoords, spawnStop);
      simRef.current.laneOffset = resumed.laneOffset;
      simRef.current.headingYaw = resumed.headingYaw;
      if (engineRef.current) {
        engineRef.current.resetPlayerAt(resumed.laneOffset, simRef.current.distanceTraveled, resumed.headingYaw);
      }
    }
    simRef.current.finished = false;
  }, [
    gameState.targetDistanceMeters,
    gameState.tutorialSafehouse?.active,
    gameState.selectedSpawnParkId,
    gameState.selectedSpawnStopUid,
  ]);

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
    simRef.current.doorState = doorState;
    simRef.current.doorLocked = doorLocked;
    useDanfoStore.getState().setDoorLocked(doorLocked);
    simRef.current.isSteppedDown = isSteppedDown;
  }, [gear, isEngineRunning, turnSignal, hazardLights, wipersActive, doorState, doorLocked, isSteppedDown]);

  useEffect(() => {
    onEngineStateChangeRef.current?.(isEngineRunning);
    if (!isEngineRunning && acActiveRef.current) {
      acActiveRef.current = false;
      onSetAcActiveRef.current?.(false);
    }
  }, [isEngineRunning]);

  useEffect(() => {
    return () => {
      onEngineStateChangeRef.current?.(false);
    };
  }, []);

  useEffect(() => {
    const nextLocked = !isThreeWheelerId(gameState.bus.id) && (gameStateRef.current.bus.doorLocked ?? true);
    simRef.current.doorLocked = nextLocked;
    setDoorLocked(nextLocked);
    useDanfoStore.getState().setDoorLocked(nextLocked);
    simRef.current.doorState = 'CLOSED';
    setDoorState('CLOSED');
  }, [gameState.bus.id]);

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

  useEffect(() => {
    const targetDurability = Math.round(gameState.bus.durability ?? 100);
    if (Math.abs(targetDurability - Math.round(simRef.current.health)) >= 1) {
      simRef.current.health = targetDurability;
      setHudHealth(targetDurability);
      smokeWarnedRef.current = targetDurability <= 30;
    }
  }, [gameState.bus.durability]);

  // Initialize Three.js Engine on mount & connect live rear-view mirror + orthographic mini-map canvases
  useEffect(() => {
    let cancelled = false;
    let initStarted = false;
    let initCompleted = false;
    let rafWaitId: number | null = null;
    let rafWaitId2: number | null = null;
    let startupTimeoutId: number | null = null;
    let fallbackStartId: number | null = null;
    let mountRetryTimeoutId: number | null = null;
    let watchdogTimeoutId: number | null = null;
    let contextLostTimerId: number | null = null;
    let engine: ThreeDrivingEngine | null = null;
    let readyRafId: number | null = null;
    let readyFallbackTimerId: number | null = null;
    let slowNoticeTimerId: number | null = null;
    let readyCommitted = false;
    let layoutWaitFrames = 0;

    setIsEngineReady(false);
    setEngineLoadSlow(false);

    const clearWatchdog = () => {
      if (watchdogTimeoutId !== null) {
        window.clearTimeout(watchdogTimeoutId);
        watchdogTimeoutId = null;
      }
      if (slowNoticeTimerId !== null) {
        window.clearTimeout(slowNoticeTimerId);
        slowNoticeTimerId = null;
      }
    };

    const markEngineReady = () => {
      if (cancelled || readyCommitted) return;
      readyCommitted = true;
      if (readyRafId !== null) {
        window.cancelAnimationFrame(readyRafId);
        readyRafId = null;
      }
      if (readyFallbackTimerId !== null) {
        window.clearTimeout(readyFallbackTimerId);
        readyFallbackTimerId = null;
      }
      clearWatchdog();
      setEngineLoadSlow(false);
      setWebglInitError(null);
      setIsEngineReady(true);
    };

    const initEngine = () => {
      if (cancelled || initCompleted) return;
      initStarted = true;
      if (fallbackStartId !== null) {
        window.clearTimeout(fallbackStartId);
        fallbackStartId = null;
      }
      if (mountRetryTimeoutId !== null) {
        window.clearTimeout(mountRetryTimeoutId);
        mountRetryTimeoutId = null;
      }
      if (rafWaitId !== null) {
        window.cancelAnimationFrame(rafWaitId);
        rafWaitId = null;
      }

      const mountEl = mountRef.current;
      if (!mountEl) {
        if (layoutWaitFrames < 30) {
          layoutWaitFrames += 1;
          mountRetryTimeoutId = window.setTimeout(initEngine, 50);
          return;
        }
        clearWatchdog();
        setWebglInitError('3D viewport did not mount in time. Tap Retry below without losing your trip.');
        return;
      }

      if ((mountEl.clientWidth < 16 || mountEl.clientHeight < 16) && layoutWaitFrames < 20) {
        layoutWaitFrames += 1;
        rafWaitId = window.requestAnimationFrame(initEngine);
        mountRetryTimeoutId = window.setTimeout(initEngine, 80);
        return;
      }

      try {
        initCompleted = true;
        engine = new ThreeDrivingEngine(
          mountEl,
          gameState.bus.id,
          playerGender,
          previewOutfitId || equippedOutfitId,
          graphicsQualityRef.current
        );
        if (cancelled) {
          engine.dispose();
          engine = null;
          return;
        }
        engineRef.current = engine;
        engine.setSpotVipConvoyCallback((celebName, pickupCount, celebId) => {
          triggerCashToast(0, `🚘 VIP CONVOY: ${celebName} (${pickupCount} Security)!`);
          onSpotVipConvoyRef.current?.(celebName, pickupCount, celebId);
        });
        engine.setContextStatusCallback((lost) => {
          if (cancelled) return;
          if (lost) {
            setIsRecoveringGraphics(true);
            setLiteMode(true);
            if (contextLostTimerId !== null) window.clearTimeout(contextLostTimerId);
            contextLostTimerId = window.setTimeout(() => {
              contextLostTimerId = null;
              if (!cancelled) {
                setIsRecoveringGraphics(false);
                setWebglInitError(
                  'Graphics context paused due to device memory pressure. Tap Retry below without losing your trip.'
                );
              }
            }, 5500);
          } else {
            if (contextLostTimerId !== null) {
              window.clearTimeout(contextLostTimerId);
              contextLostTimerId = null;
            }
            setIsRecoveringGraphics(false);
            setWebglInitError(null);
          }
        });
        engine.setOverlayPaused(hideDrivingHudRef.current);
        engine.setMirrorCanvases(null, null, miniMapCanvasRef.current, rearMirrorCanvasRef.current);
        engine.setMiniMapZoom(miniMapZoom === 'WIDE' ? 0.58 : 1.0);
        engine.setVehicleAppearance(busColorHex, busStripeColorHex);
        engine.setPlayerOutfit(previewOutfitId || equippedOutfitId);
        engine.setGaragesState(ownedGarageIdsRef.current, garageStoredVehiclesRef.current);
        engine.setLiteMode(liteModeRef.current);
        engine.setGraphicsQuality(graphicsQualityRef.current);
        const initSolarId = solarPackageId || gameStateRef.current.solarPackageId || null;
        const initSolarTier = getSolarTierFromPackageId(initSolarId);
        engine.setHomePowerEquipment({
          hasGenerator: Boolean(gameStateRef.current.house?.hasGenerator),
          generatorModel: gameStateRef.current.house?.generatorModel ?? null,
          generatorRunning: Boolean(gameStateRef.current.house?.generatorOn),
          hasSolar: Boolean(initSolarId),
          solarTier: initSolarTier,
          hasCommercialSolar: initSolarTier >= 3,
          hasMoonlinkDish: Boolean(hasMoonlinkDish),
          powerOnline: Boolean(powerOnline),
          batteryCount: solarBatteryCount,
          apartmentUnitType,
        });
        engine.setActiveCrimeDropBeacon(activeCrimeTargetRef.current);
        engine.setDanfoSpawnedAtBusStop(Boolean(danfoSpawnedAtBusStopRef.current));
        const storyActiveMount = Boolean(gameStateRef.current.tutorialSafehouse?.active);
        const mountStop = !storyActiveMount && gameStateRef.current.selectedSpawnStopUid
          ? getBusStopByUid(gameStateRef.current.selectedSpawnStopUid)
          : null;
        const mountPark = !storyActiveMount && !mountStop && gameStateRef.current.selectedSpawnParkId
          ? getMotorParkById(gameStateRef.current.selectedSpawnParkId)
          : null;
        const mountParkCoords = mountStop
          ? getBusStopSpawnCoords(mountStop)
          : mountPark
          ? getParkSpawnCoords(mountPark)
          : null;
        const savedMountDist = Math.max(
          gameStateRef.current.distanceTraveledMeters || 0,
          simRef.current.distanceTraveled || 0
        );
        const isFreshMountSpawn =
          savedMountDist < 10 ||
          (mountParkCoords !== null && Math.abs(savedMountDist - mountParkCoords.z) < 2.5);
        simRef.current.fuel = Number.isFinite(gameStateRef.current.bus.fuelPercent)
          ? gameStateRef.current.bus.fuelPercent
          : 100;
        setHudFuel(Math.round(simRef.current.fuel));
        if (stepOutHouseDoorNonce > 0 && stepOutHouseDoorNonce !== lastHandledStepOutNonceRef.current) {
          lastHandledStepOutNonceRef.current = stepOutHouseDoorNonce;
          houseAutoEnterCooldownRef.current = Date.now() + 6500;
          const doorSpawn = engine.resetPlayerOnFootAtHouseDoor(
            homeTierIndexRef.current,
            Boolean(spawnVehicleAtHouseApronRef.current)
          );
          if (doorSpawn) {
            simRef.current.laneOffset = doorSpawn.vehicleX;
            simRef.current.distanceTraveled = doorSpawn.vehicleZ;
            simRef.current.headingYaw = 0;
            simRef.current.speed = 0;
            simRef.current.isSteppedDown = true;
            setIsSteppedDown(true);
            lookRef.current.yaw = 0;
            lookRef.current.pitch = -0.04;
            prevZForLightsRef.current = doorSpawn.playerZ;
            setCurrentDist(doorSpawn.playerZ);
          }
        } else if (pendingGarageSpawnRef.current) {
          const gSpawn = pendingGarageSpawnRef.current;
          pendingGarageSpawnRef.current = null;
          simRef.current.laneOffset = gSpawn.x;
          simRef.current.distanceTraveled = gSpawn.z;
          simRef.current.headingYaw = gSpawn.yaw;
          simRef.current.speed = 0;
          simRef.current.isSteppedDown = false;
          setIsSteppedDown(false);
          isActiveVehicleParkedInGarageRef.current = false;
          setIsActiveVehicleParkedInGarage(false);
          prevZForLightsRef.current = gSpawn.z;
          setCurrentDist(gSpawn.z);
          engine.resetPlayerAt(gSpawn.x, gSpawn.z, gSpawn.yaw);
        } else if (isFreshMountSpawn) {
          const mpState = useMultiplayerStore.getState();
          const myMpPlayer = mpState.activeServerId
            ? mpState.roomSnapshot?.players.find((p) => p.playerId === mpState.localPlayerId)
            : null;
          if (myMpPlayer && !storyActiveMount) {
            simRef.current.isSteppedDown = false;
            setIsSteppedDown(false);
            simRef.current.laneOffset = myMpPlayer.x;
            simRef.current.distanceTraveled = Math.max(0, myMpPlayer.z);
            simRef.current.headingYaw = myMpPlayer.headingYaw || 0;
            engine.resetPlayerAt(myMpPlayer.x, myMpPlayer.z, myMpPlayer.headingYaw || 0);
          } else {
            engine.resetPlayerSpawnAtPark(
              storyActiveMount,
              gameStateRef.current.selectedSpawnParkId,
              gameStateRef.current.selectedSpawnStopUid
            );
          }
        } else {
          if (
            !storyActiveMount &&
            simRef.current.distanceTraveled >= 2150 &&
            Math.abs(simRef.current.laneOffset) < 25 &&
            Math.abs(simRef.current.laneOffset) < 0.01
          ) {
            const mountResumed = resolveResumedVehicleCoords(
              simRef.current.distanceTraveled,
              mountParkCoords,
              mountStop
            );
            simRef.current.laneOffset = mountResumed.laneOffset;
            simRef.current.headingYaw = mountResumed.headingYaw;
          }
          engine.resetPlayerAt(
            simRef.current.laneOffset,
            simRef.current.distanceTraveled,
            simRef.current.headingYaw
          );
        }
        const initialPrices: Record<string, number> = {};
        (gameStateRef.current.gasStations || []).forEach((st) => {
          initialPrices[st.id] = st.fuelPricePerLiter || BASE_FUEL_PRICE_PER_LITER;
        });
        engine.updateFuelStationPrices(initialPrices);
        setWebglInitError(null);
        // Fire on next rAF AND via setTimeout fallback so throttled/iframe rAF never traps the user on the load screen.
        readyRafId = window.requestAnimationFrame(markEngineReady);
        readyFallbackTimerId = window.setTimeout(markEngineReady, 60);
      } catch (err) {
        clearWatchdog();
        console.error('Failed to initialize 3D engine:', err);
        const rawMsg = err instanceof Error ? err.message : String(err || '');
        const shortMsg = rawMsg.replace(/\s+/g, ' ').trim().slice(0, 90);
        setWebglInitError(
          shortMsg
            ? `3D road engine could not start (${shortMsg}). Tap Retry below without losing your trip.`
            : '3D road engine could not start right now. Tap Retry below without losing your trip.'
        );
      }
    };

    slowNoticeTimerId = window.setTimeout(() => {
      slowNoticeTimerId = null;
      if (!cancelled && !readyCommitted) {
        setEngineLoadSlow(true);
      }
    }, 5000);

    watchdogTimeoutId = window.setTimeout(() => {
      watchdogTimeoutId = null;
      if (!cancelled && !readyCommitted) {
        if (engineRef.current) {
          markEngineReady();
        } else {
          setWebglInitError('3D road engine took too long to start on this device. Tap Retry below without losing your trip.');
        }
      }
    }, 15000);

    // Fallback in case requestAnimationFrame is throttled during transition
    fallbackStartId = window.setTimeout(() => {
      fallbackStartId = null;
      if (!cancelled && !initStarted) {
        initEngine();
      }
    }, 180);

    // Let the loading state paint one frame before synchronous Three.js world construction runs.
    rafWaitId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      startupTimeoutId = window.setTimeout(() => {
        startupTimeoutId = null;
        if (!initStarted) {
          initEngine();
        }
      }, 30);
    });

    return () => {
      cancelled = true;
      clearWatchdog();
      if (rafWaitId !== null) {
        window.cancelAnimationFrame(rafWaitId);
      }
      if (rafWaitId2 !== null) {
        window.cancelAnimationFrame(rafWaitId2);
      }
      if (readyRafId !== null) {
        window.cancelAnimationFrame(readyRafId);
      }
      if (readyFallbackTimerId !== null) {
        window.clearTimeout(readyFallbackTimerId);
      }
      if (startupTimeoutId !== null) {
        window.clearTimeout(startupTimeoutId);
      }
      if (fallbackStartId !== null) {
        window.clearTimeout(fallbackStartId);
      }
      if (mountRetryTimeoutId !== null) {
        window.clearTimeout(mountRetryTimeoutId);
      }
      if (contextLostTimerId !== null) {
        window.clearTimeout(contextLostTimerId);
        contextLostTimerId = null;
      }
      if (engine) {
        engine.setContextStatusCallback(undefined);
        engine.dispose();
        engine = null;
      }
      engineRef.current = null;
    };
  }, [gameState.bus.id, engineRetryNonce]);

  // Execute Out Drive Corolla Drop-Off (leaves player's own vehicle parked where they left it!)
  useEffect(() => {
    if (!pendingOutDriveStop || !engineRef.current) return;
    const stop = (gameStateRef.current.junctions || []).find((j) => j.uid === pendingOutDriveStop.uid);
    const hasCustomCoords =
      typeof pendingOutDriveStop.targetX === 'number' && typeof pendingOutDriveStop.targetZ === 'number';
    if (!stop && !hasCustomCoords) {
      onConsumeOutDriveStop?.();
      return;
    }
    const targetX = hasCustomCoords
      ? pendingOutDriveStop.targetX!
      : stop!.isOffCorridor
        ? (stop!.xOffsetMeters ?? 0)
        : 0;
    const targetZ = Math.max(0, hasCustomCoords ? pendingOutDriveStop.targetZ! : stop!.distanceMarkerMeters);
    const isOffCorridor = Boolean(
      hasCustomCoords ? pendingOutDriveStop.isOffCorridor ?? true : stop!.isOffCorridor
    );
    const roadCenter = targetX >= 40 || targetZ >= 5420 ? 88 : 0;
    const stopSide: 'LEFT' | 'RIGHT' | 'BOTH' = stop?.side ?? (targetX >= roadCenter ? 'LEFT' : 'RIGHT');
    const destName = pendingOutDriveStop.name || stop?.name || 'GPS Pin';

    engineRef.current.dispatchOutDriveDropOff(targetX, targetZ, stopSide, isOffCorridor);
    walkSprintRef.current = false;
    setIsWalkSprinting(false);
    simRef.current.speed = 0;
    simRef.current.isSteppedDown = true;
    setIsSteppedDown(true);
    inputsRef.current.gas = false;
    inputsRef.current.brake = false;
    inputsRef.current.steerLeft = false;
    inputsRef.current.steerRight = false;
    setIsGasPressed(false);
    setIsBrakePressed(false);
    triggerCashToast(0, `🚘 OutDrive Corolla dropped you at ${destName}!`);
    addFeedMessage(
      `🚘 OUTDRIVE COROLLA DROP-OFF: Dropped you on foot at ${destName} (${Math.round(targetZ)}m). Your own vehicle stays parked where you left it!`
    );
    onConsumeOutDriveStop?.();
  }, [pendingOutDriveStop, onConsumeOutDriveStop, triggerCashToast, addFeedMessage]);

  useEffect(() => {
    if (!requestedOffice2DId) return;
    const spec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === requestedOffice2DId);
    if (spec) {
      setSelectedShopModal(null);
      setActiveBusiness2DModal(null);
      setActiveOffice2DModal(spec);
    }
    onConsumeRequestedOffice2D?.();
  }, [requestedOffice2DId, onConsumeRequestedOffice2D]);

  // Keep custom paint & equipped outfit synced cleanly
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setVehicleAppearance(busColorHex, busStripeColorHex);
    }
  }, [busColorHex, busStripeColorHex]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPlayerGender(playerGender);
    }
  }, [playerGender]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPlayerOutfit(previewOutfitId || equippedOutfitId);
    }
  }, [previewOutfitId, equippedOutfitId]);

  useEffect(() => {
    danfoSpawnedAtBusStopRef.current = Boolean(danfoSpawnedAtBusStop);
    engineRef.current?.setDanfoSpawnedAtBusStop(Boolean(danfoSpawnedAtBusStop));
  }, [danfoSpawnedAtBusStop, gameState.bus.id, isEngineReady]);

  // Keep mini-map & rear-view mirror canvases synced if camera mode, step-down, or HUD overlay state changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMirrorCanvases(null, null, miniMapCanvasRef.current, rearMirrorCanvasRef.current);
    }
  }, [cameraMode, isSteppedDown, hideDrivingHud, isDashHidden, isBoutiqueOpen, showTopHUD]);

  useEffect(() => {
    engineRef.current?.setMiniMapZoom(miniMapZoom === 'WIDE' ? 0.58 : 1.0);
  }, [miniMapZoom]);

  // Sync 3D LASTWA pursuit interceptor car and repeating siren audio with active chase
  const isLastwaChaseActive = Boolean(lastwaChase) && !isSteppedDown;
  useEffect(() => {
    engineRef.current?.setLastwaChaseActive(isLastwaChaseActive);
    if (isLastwaChaseActive) {
      soundEngine.startChaseSiren();
    } else {
      soundEngine.stopChaseSiren();
    }
  }, [isLastwaChaseActive]);

  // Fuel prices change on in-game day cadence (1, 2, or 5-7 days) handled at day rollover & shift start

  const toggleEngine = useCallback(() => {
    soundEngine.unlockAudio();
    const vehicleId = gameStateRef.current.bus.id;
    const fuelPercent = simRef.current.fuel;
    const healthPercent = simRef.current.health;
    const nextState = !inputsRef.current.isEngineRunning;
    if (nextState && impoundFineDueRef.current > 0) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      soundEngine.playStarterDeadClick();
      addFeedMessage(
        `🔒 VEHICLE CLAMPED IN ZONE 2 IMPOUND: Pay ₦${impoundFineDueRef.current.toLocaleString()} LASTWA bail to release your vehicle!`
      );
      setIsPoliceModalOpen(true);
      return;
    }
    if (nextState && fuelPercent <= 0) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      crankUntilRef.current = performance.now() + 960;
      soundEngine.playEngineIgnition(true, { vehicleId, fuelPercent: 0, healthPercent });
      addFeedMessage(
        isElectricVehicleId(vehicleId)
          ? '🔋 BATTERY 0%! Charge your EV with Portable Solar Gen or pull into an EV Solar Bay!'
          : '⛽ OUT OF FUEL! Starter cranking with dry tank (0%) — refuel at a Gas Station!'
      );
      return;
    }
    const activeMaint = vehicleMaintenanceRef.current?.[vehicleId];
    if (nextState && activeMaint?.engineKnocked) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      soundEngine.playStarterDeadClick();
      addFeedMessage('💥 ENGINE KNOCKED OUT! Visit Mechanic or import a replacement engine via Car Import app & clear at Apapa Port!');
      return;
    }
    if (nextState && healthPercent <= 0) {
      inputsRef.current.isEngineRunning = false;
      setIsEngineRunning(false);
      soundEngine.playStarterDeadClick();
      addFeedMessage('🔧 ENGINE DAMAGED (0% HEALTH)! Tow or walk to a Mechanic Yard to overhaul engine before starting!');
      return;
    }
    setIsEngineRunning(nextState);
    inputsRef.current.isEngineRunning = nextState;
    if (nextState) {
      const crankMs = healthPercent < 30 ? 1080 : 680;
      crankUntilRef.current = performance.now() + crankMs;
      soundEngine.playEngineIgnition(true, { vehicleId, fuelPercent, healthPercent });
      setIsRefueling(false);
      if (inputsRef.current.gear === 'N' || inputsRef.current.gear === 'P') {
        setGear('D');
        inputsRef.current.gear = 'D';
      }
      addFeedMessage(
        healthPercent < 30
          ? '⚠️ ENGINE WEAK (<30%): Extended crank before catching — visit a Mechanic soon!'
          : isElectricVehicleId(vehicleId)
          ? '⚡ EV MOTOR ENGAGED: Whisper-quiet electric drive ready! (Braking regenerates charge)'
          : isThreeWheelerId(vehicleId)
          ? '🔑 ENGINE STARTED: Keke Napep single-cylinder idling smoothly!'
          : '🔑 ENGINE STARTED: Danfo diesel engine cranked and idling smoothly!'
      );
    } else {
      crankUntilRef.current = 0;
      soundEngine.playEngineIgnition(false, { vehicleId });
      simRef.current.speed = 0;
      addFeedMessage('🛑 ENGINE OFF: Ignition cut. Vehicle locked until you crank the starter again.');
    }
  }, [addFeedMessage]);

  const handleUseInventorySnack = useCallback(
    (itemId: string, requestedPieces: number = 1) => {
      const snap = gameStateRef.current;
      const item = snap.inventory.find((i) => i.id === itemId && i.quantity > 0);
      if (!item) return;
      const currentDay = Math.max(1, snap.dayNumber || 1);
      const freshness = getFoodFreshnessInfo(item, currentDay);
      if (freshness.isCooked && freshness.expired) {
        const cleanedInv = snap.inventory.filter((i) => i.id !== itemId);
        gameStateRef.current = { ...snap, inventory: cleanedInv };
        onUpdateSave?.({ bagInventory: cleanedInv });
        setGameState((prev) => ({
          ...prev,
          inventory: prev.inventory.filter((i) => i.id !== itemId),
        }));
        addFeedMessage(`🗑️ SPOILED FOOD: ${item.name} expired after 3 days and was tossed out.`);
        return;
      }
      const pieces = Math.max(1, Math.min(item.quantity, Math.floor(requestedPieces || 1)));
      soundEngine.playCoin();
      const n = snap.needs;
      const lowerName = item.name.toLowerCase();
      const isIndomie = item.id === 'item-indomie' || lowerName.includes('indomie');
      const isRawCookable =
        !item.name.toLowerCase().includes('cooked') &&
        (item.category === 'GROCERY' ||
          isIndomie ||
          ['rice', 'beans', 'beef', 'chicken', 'meat', 'fish', 'egg', 'pasta', 'spaghetti', 'yam', 'plantain', 'semo', 'flour'].some((k) => lowerName.includes(k)));
      if (isRawCookable) {
        const nextNeeds = {
          ...n,
          hunger: Math.min(100, n.hunger + 3 * pieces),
          energy: Math.max(0, n.energy - 16 * pieces),
          hygiene: Math.max(0, n.hygiene - 10 * pieces),
          fun: Math.max(0, n.fun - 10 * pieces),
        };
        const updatedInv = snap.inventory
          .map((i) => (i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity - pieces) } : i))
          .filter((i) => i.quantity > 0);
        gameStateRef.current = { ...snap, inventory: updatedInv, needs: nextNeeds };
        onUpdateSave?.({ needs: nextNeeds, bagInventory: updatedInv });
        setGameState((prev) => ({ ...prev, inventory: updatedInv, needs: nextNeeds }));
        addFeedMessage(`🤢 STOMACH UPSET: Ate raw ${item.name} without cooking! (-${16 * pieces} Health/Energy) — Cook on a stove first!`);
        return;
      }
      const isDrink = item.name.toLowerCase().includes('water') || item.name.toLowerCase().includes('drink');
      const hungerGain =
        typeof item.hungerGain === 'number'
          ? item.hungerGain * pieces
          : isIndomie
          ? 12 * pieces
          : (isDrink ? 12 : 35) * pieces;
      const energyGain =
        typeof item.energyGain === 'number'
          ? item.energyGain * pieces
          : isIndomie
          ? 15 * pieces
          : (isDrink ? 24 : 18) * pieces;
      const funGain =
        typeof item.funGain === 'number'
          ? item.funGain * pieces
          : isIndomie
          ? 5 * pieces
          : 10 * pieces;
      const hygieneGain = isIndomie ? 0 : (isDrink ? 12 : 4) * pieces;

      const nextNeeds = {
        ...n,
        hunger: Math.min(100, n.hunger + hungerGain),
        energy: Math.min(100, n.energy + energyGain),
        fun: Math.min(100, n.fun + funGain),
        hygiene: Math.min(100, n.hygiene + hygieneGain),
      };
      const updatedInv = snap.inventory
        .map((i) => (i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity - pieces) } : i))
        .filter((i) => i.quantity > 0);
      gameStateRef.current = { ...snap, inventory: updatedInv, needs: nextNeeds };
      onUpdateSave?.({ needs: nextNeeds, bagInventory: updatedInv });
      setGameState((prev) => {
        const prevUpdatedInv = prev.inventory
          .map((i) => (i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity - pieces) } : i))
          .filter((i) => i.quantity > 0);
        const pn = prev.needs;
        return {
          ...prev,
          inventory: prevUpdatedInv,
          needs: {
            ...pn,
            hunger: Math.min(100, pn.hunger + hungerGain),
            energy: Math.min(100, pn.energy + energyGain),
            fun: Math.min(100, pn.fun + funGain),
            hygiene: Math.min(100, pn.hygiene + hygieneGain),
          },
        };
      });
      if (isIndomie) {
        setNeedsNoodleQty(1);
        triggerCashToast(0, `🍜 Ate ${pieces}pc Indomie (+${energyGain} Energy · +${hungerGain} Hunger)`);
        addFeedMessage(`🍜 ATE ${pieces} PC${pieces > 1 ? 'S' : ''} INDOMIE: +${energyGain} Energy & +${hungerGain} Hunger (${Math.max(0, item.quantity - pieces)} pcs left).`);
      } else {
        triggerCashToast(0, `${item.icon} Enjoyed ${pieces > 1 ? `${pieces}x ` : ''}${item.name}!`);
        addFeedMessage(`${item.icon} CONSUMED ${pieces > 1 ? `${pieces}x ` : ''}${item.name}: Refreshed Hunger & Energy mid-shift!`);
      }
    },
    [onUpdateSave, setGameState, triggerCashToast, addFeedMessage]
  );

  const handleToggleRadio = useCallback(() => {
    soundEngine.unlockAudio();
    afrobeatRadio.setMuted(soundEngine.getIsMuted());
    const nextOn = afrobeatRadio.togglePlay();
    setIsRadioOn(nextOn);
    if (nextOn) {
      const stationLabel =
        radioStation === 'WAZOBIA_95'
          ? 'Wazobia 95.1 FM'
          : radioStation === 'EKO_FUJI'
          ? 'Eko Fuji Wave'
          : 'Highlife Groove';
      triggerCashToast(0, `📻 ${stationLabel} ON (+Fun while cruising)`);
      addFeedMessage(`📻 AFROBEAT RADIO ON (${stationLabel}): Vibing behind the wheel boosts Fun steadily!`);
    } else {
      addFeedMessage('📻 Afrobeat Radio switched off');
    }
  }, [radioStation, addFeedMessage, triggerCashToast]);

  const handleCycleRadioStation = useCallback(() => {
    soundEngine.unlockAudio();
    const stations: RadioStationId[] = ['WAZOBIA_95', 'EKO_FUJI', 'HIGHLIFE'];
    const next = stations[(stations.indexOf(radioStation) + 1) % stations.length];
    afrobeatRadio.setStation(next);
    setRadioStation(next);
    if (afrobeatRadio.isRadioPlaying()) {
      afrobeatRadio.stop();
      afrobeatRadio.start();
    }
    const label = next === 'WAZOBIA_95' ? 'Wazobia 95.1 FM' : next === 'EKO_FUJI' ? 'Eko Fuji Wave' : 'Highlife Groove';
    triggerCashToast(0, `🎶 Tuned to ${label}`);
    addFeedMessage(`📻 Tuned Afrobeat FM to ${label}!`);
  }, [radioStation, addFeedMessage, triggerCashToast]);

  const handleQuickFunBoost = useCallback(
    (kind: 'VIBE' | 'BANTER') => {
      const now = Date.now();
      if (now < funQuickBoostCooldownRef.current) {
        const waitSec = Math.ceil((funQuickBoostCooldownRef.current - now) / 1000);
        triggerCashToast(0, `⏳ Catch breath (${waitSec}s)`);
        return;
      }
      funQuickBoostCooldownRef.current = now + 4000;
      const snap = gameStateRef.current;
      const funAdd = kind === 'VIBE' ? 14 : 12;
      const socialAdd = kind === 'BANTER' ? 10 : 4;
      const nextNeeds = {
        ...snap.needs,
        fun: Math.min(100, (snap.needs?.fun ?? 70) + funAdd),
        social: Math.min(100, (snap.needs?.social ?? 70) + socialAdd),
      };
      gameStateRef.current = { ...snap, needs: nextNeeds };
      onUpdateSave?.({ needs: nextNeeds });
      setGameState((prev) => ({
        ...prev,
        needs: {
          ...prev.needs,
          fun: Math.min(100, (prev.needs?.fun ?? 70) + funAdd),
          social: Math.min(100, (prev.needs?.social ?? 70) + socialAdd),
        },
      }));
      soundEngine.playHorn(kind === 'VIBE', snap.bus.id);
      const msg =
        kind === 'VIBE'
          ? `🎶 Nodding to Lagos beat (+${funAdd} Fun)`
          : `😂 Street banter with conductor & riders (+${funAdd} Fun · +${socialAdd} Social)`;
      triggerCashToast(0, msg);
      addFeedMessage(msg);
    },
    [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]
  );

  const repairKitCount =
    gameState.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0;

  const handleBuyRepairKit = useCallback(
    (quantity: number, costNaira: number) => {
      const snap = gameStateRef.current;
      if (snap.walletNaira < costNaira) {
        addFeedMessage(`⚠️ Need ₦${costNaira.toLocaleString()} cash to buy a Repair Kit!`);
        return;
      }
      const curBagUsed = getBagTotalItems(
        snap.inventory,
        drugInventoryRef.current || {},
        kushGramsRef.current ?? 0
      );
      if (curBagUsed + quantity > BAG_MAX_ITEMS) {
        addFeedMessage(
          `🎒 BAG FULL (${curBagUsed}/${BAG_MAX_ITEMS}): Stash items in Vehicle (${VEHICLE_STORAGE_MAX_ITEMS} max) or Home 3D Boxes before buying ${quantity} Repair Kit!`
        );
        triggerCashToast(0, `Bag full (${curBagUsed}/${BAG_MAX_ITEMS})`);
        return;
      }
      const nextWallet = Math.max(0, snap.walletNaira - costNaira);
      const existing = snap.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      const nextInventory = existing
        ? snap.inventory.map((i) =>
            i.id === REPAIR_KIT_ITEM_ID ? { ...i, quantity: i.quantity + quantity } : i
          )
        : [...snap.inventory, { ...REPAIR_KIT_INVENTORY_TEMPLATE, quantity }];
      fuelAndRepairsCostRef.current += costNaira;
      gameStateRef.current = {
        ...snap,
        walletNaira: nextWallet,
        inventory: nextInventory,
      };
      onUpdateSave?.({
        walletNaira: nextWallet,
        repairKits: nextQty,
        bagInventory: nextInventory,
      });
      setGameState((prev) => {
        const prevExisting = prev.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID);
        const updatedInv = prevExisting
          ? prev.inventory.map((i) =>
              i.id === REPAIR_KIT_ITEM_ID ? { ...i, quantity: i.quantity + quantity } : i
            )
          : [...prev.inventory, { ...REPAIR_KIT_INVENTORY_TEMPLATE, quantity }];
        return {
          ...prev,
          walletNaira: Math.max(0, prev.walletNaira - costNaira),
          inventory: updatedInv,
        };
      });
      triggerCashToast(-costNaira, `-₦${costNaira.toLocaleString()} +${quantity} Repair Kit`);
      addFeedMessage(
        `🧰 BOUGHT ROADSIDE REPAIR KIT: +${quantity} kit in bag (each kit repairs +${REPAIR_KIT_REPAIR_PERCENT}% health).`
      );
    },
    [onUpdateSave, setGameState, triggerCashToast, addFeedMessage]
  );

  const handleUseRepairKit = useCallback(() => {
    const snap = gameStateRef.current;
    const kitItem = snap.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID && i.quantity > 0);
    if (!kitItem) {
      addFeedMessage('🧰 No Repair Kits in bag! Buy one at any Mechanic Yard.');
      return;
    }
    const currentHealth = Math.round(simRef.current.health);
    if (currentHealth >= 100) {
      addFeedMessage('🔧 Vehicle health is already at 100%!');
      return;
    }
    const nextHealth = Math.min(100, currentHealth + REPAIR_KIT_REPAIR_PERCENT);
    const nextKitQty = Math.max(0, kitItem.quantity - 1);
    simRef.current.health = nextHealth;
    setHudHealth(nextHealth);
    smokeWarnedRef.current = nextHealth <= 30;
    soundEngine.playUpgradeChime();

    const nextInventory = snap.inventory
      .map((i) => (i.id === REPAIR_KIT_ITEM_ID ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i))
      .filter((i) => i.quantity > 0);
    gameStateRef.current = {
      ...snap,
      inventory: nextInventory,
      bus: { ...snap.bus, durability: nextHealth },
    };
    onUpdateSave?.({
      busDurability: nextHealth,
      repairKits: nextKitQty,
      bagInventory: nextInventory,
    });
    setGameState((prev) => ({
      ...prev,
      inventory: prev.inventory
        .map((i) => (i.id === REPAIR_KIT_ITEM_ID ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i))
        .filter((i) => i.quantity > 0),
      bus: {
        ...prev.bus,
        durability: nextHealth,
      },
    }));
    triggerCashToast(0, `🧰 +${REPAIR_KIT_REPAIR_PERCENT}% Health (${nextHealth}%)`);
    addFeedMessage(
      `🧰 REPAIR KIT APPLIED (+${REPAIR_KIT_REPAIR_PERCENT}%): Vehicle health restored to ${nextHealth}% (${nextKitQty} left).`
    );
  }, [onUpdateSave, setGameState, triggerCashToast, addFeedMessage]);

  // AI Conductor / Driver Shouting Destinations Out the Door ("Oshodi, Ikeja, CMS — enter with your change!")
  const triggerConductorShout = useCallback(() => {
    const now = Date.now();
    if (now - lastShoutAtRef.current < 1200) {
      return;
    }
    lastShoutAtRef.current = now;

    const snap = gameStateRef.current;
    const sim = simRef.current;
    const isStoryMode = Boolean(snap.tutorialSafehouse?.active);

    soundEngine.playConductorShout();
    soundEngine.playDoorSlap();

    if (isStoryMode || !mainlandPassengersUnlockedRef.current) {
      const needsChairman = !mainlandPassengersUnlockedRef.current;
      const storyShout = needsChairman
        ? '📢 "Heading to Mainland Park Chairman (₦5,000/wk) to unlock passengers!"'
        : '📢 "Coming out of Kirikiri! Headed straight to Mushin Compound!"';
      setConductorShoutText(storyShout);
      setConductorShoutEffect(
        needsChairman
          ? 'Pay Mainland Park Chairman (₦5,000/wk) to unlock passenger pickups'
          : 'Story Mode: Reach your Mushin room (380m) to unlock passengers'
      );
      addFeedMessage(
        needsChairman
          ? '🪪 PASSENGERS LOCKED: Pay the Mainland Park Chairman (₦5,000/wk) first!'
          : '🗣️ STORY DRIVE: Reach your Mushin compound before picking up commuters!'
      );
      if (conductorShoutTimerRef.current !== null) window.clearTimeout(conductorShoutTimerRef.current);
      conductorShoutTimerRef.current = window.setTimeout(() => {
        setConductorShoutText('');
        setConductorShoutEffect('');
        conductorShoutTimerRef.current = null;
      }, 3600);
      return;
    }

    const walkPosNow = sim.isSteppedDown && engineRef.current ? engineRef.current.getDriverWalkPos() : null;
    const refX = walkPosNow ? walkPosNow.x : sim.laneOffset;
    const refZ = walkPosNow ? walkPosNow.z : sim.distanceTraveled;
    const distToVeh = Math.hypot(refX - sim.laneOffset, refZ - sim.distanceTraveled);

    const juncs = snap.junctions || [];
    const matchesStopXZ = (j: JunctionStop, maxDist: number) => {
      if (j.isOffCorridor) {
        return Math.hypot(refX - (j.xOffsetMeters || 0), j.distanceMarkerMeters - refZ) <= maxDist;
      }
      return Math.abs(refX) <= 28 && Math.abs(j.distanceMarkerMeters - refZ) <= maxDist;
    };
    const nearStop = juncs.find((j) => matchesStopXZ(j, 65));
    const upcomingStop =
      juncs.find((j) =>
        j.isOffCorridor
          ? refX < -22 && Math.abs(j.distanceMarkerMeters - refZ) <= 130
          : j.distanceMarkerMeters > refZ - 16
      ) ||
      juncs[sim.activeJunctionIndex] ||
      juncs[juncs.length - 1];
    const targetStop = nearStop || upcomingStop;
    const isOnOppositeSide = targetStop
      ? resolveStopPickupSideDirection(targetStop, refX, sim.headingYaw)
      : refX > 1.5;
    const hasDownstreamStops = targetStop
      ? getDirectionalTargetStops(
          juncs,
          targetStop,
          isOnOppositeSide,
          isThreeWheelerId(snap.bus.id)
        ).length > 0
      : false;
    const stopName = targetStop ? targetStop.name : 'CMS Marina';
    const followingStopName = targetStop
      ? isOnOppositeSide
        ? targetStop.oppositeNextStopName
        : targetStop.nextStopName
      : 'CMS Marina Waterfront';

    const pidginShouts = [
      `📢 "${stopName}! Next stop: ${followingStopName}! Enter with your change o!"`,
      `📢 "${stopName} straight ➔ ${followingStopName}! Smart people enter fast!"`,
      `📢 "Oya ${stopName} dey go ${followingStopName}! Hold your ₦200 change o!"`,
    ];
    const chosen = pidginShouts[Math.floor(Math.random() * pidginShouts.length)];

    const rosterMatch = CONDUCTOR_ROSTER.find((c) => c.id === snap.conductor.id);
    const rawShoutGain = snap.conductor.hasConductor ? rosterMatch?.shoutBonus || 2 : 2;
    const shoutGain = Math.max(1, rawShoutGain - (heatFatigueRef.current ? 1 : 0));
    const curPax = snap.bus.passengers || [];
    const cap = snap.bus.capacity || 14;
    const seatsFree = curPax.length < cap;
    const isKekeVehicle = isThreeWheelerId(snap.bus.id);
    const mpStateNow = useMultiplayerStore.getState();
    const isOnlineNow = Boolean(mpStateNow.connected && mpStateNow.activeServerId);
    const onlineFareMult = isOnlineNow ? 1.15 : 1.0;

    let effectSummary = '';

    const isCommercialPaxRide = isCommercialPassengerVehicleId(snap.bus.id);

    if (!isCommercialPaxRide) {
      soundEngine.playHorn(false);
      addFeedMessage(`🚗 PRIVATE RIDE: Commuters wave as you cruise past — switch to Keke or Danfo for street pickups!`);
      return;
    } else if (!seatsFree) {
      // Bus is full: alert passengers approaching next drop-off & boost patience slightly
      const boostedPax = curPax.map((p) =>
        targetStop && (p.destinationUid === targetStop.uid || p.destination === targetStop.destinationTag)
          ? { ...p, patience: Math.min(100, p.patience + 4) }
          : p
      );
      gameStateRef.current = {
        ...snap,
        bus: { ...snap.bus, passengers: boostedPax },
      };
      setGameState((prev) => ({
        ...prev,
        bus: {
          ...prev.bus,
          passengers: (prev.bus.passengers || []).map((p) =>
            targetStop && (p.destinationUid === targetStop.uid || p.destination === targetStop.destinationTag)
              ? { ...p, patience: Math.min(100, p.patience + 4) }
              : p
          ),
        },
      }));
      effectSummary = `🚌 Bus Full (${curPax.length}/${cap}) · Alerted ${stopName} drop-offs!`;
      addFeedMessage(`🗣️ SHOUTED NEXT STOP: ${chosen} (${effectSummary})`);
    } else if (nearStop && hasDownstreamStops) {
      // Case A: At or pulling up to a bus stop (driving or on foot) -> luck-based shout roll!
      const luckChance = snap.conductor.hasConductor
        ? Math.min(0.78, 0.58 + ((rosterMatch?.shoutBonus || 2) - 2) * 0.08)
        : 0.45;
      const gotLucky = Math.random() <= luckChance;

      if (!gotLucky) {
        effectSummary = `🤷 Nobody came over at ${nearStop.name} — try shouting again or check the next stop!`;
        addFeedMessage(`🗣️ ${chosen} → ${effectSummary}`);
        triggerCashToast(0, `🤷 No commuters answered at ${nearStop.name}`);
      } else {
        const luckyGain = 1 + Math.floor(Math.random() * Math.max(1, shoutGain));
        const nextCount = Math.min(14, (nearStop.waitingPassengersCount || 0) + luckyGain);
        const updatedJunctions = juncs.map((j) =>
          j.uid === nearStop.uid
            ? { ...j, cleared: false, waitingPassengersCount: nextCount }
            : j
        );
        gameStateRef.current = {
          ...snap,
          junctions: updatedJunctions,
          hustleMeter: Math.min(100, (snap.hustleMeter || 0) + 4),
          needs: { ...snap.needs, social: Math.min(100, (snap.needs?.social ?? 80) + 2) },
        };
        setGameState((prev) => ({
          ...prev,
          junctions: prev.junctions.map((j) =>
            j.uid === nearStop.uid
              ? { ...j, cleared: false, waitingPassengersCount: Math.min(14, (j.waitingPassengersCount || 0) + luckyGain) }
              : j
          ),
          hustleMeter: Math.min(100, (prev.hustleMeter || 0) + 4),
          needs: { ...prev.needs, social: Math.min(100, (prev.needs?.social ?? 80) + 2) },
        }));

        engineRef.current?.triggerShoutAttract(nearStop.uid);
        shoutAttractBoostRef.current = 4.0;

        if (sim.isSteppedDown) {
          effectSummary =
            distToVeh <= 18
              ? `🍀 Tout Shout! +${luckyGain} Commuters gathered at ${nearStop.name} (${nextCount} waiting — hop in & open door to board!)`
              : `🍀 Tout Shout! +${luckyGain} Commuters gathered at ${nearStop.name} (${nextCount} waiting — bring your ride over!)`;
        } else if (sim.speed <= 24 && (isKekeVehicle || (!sim.doorLocked && sim.doorState === 'OPEN'))) {
          effectSummary = `🍀 Lucky Shout! +${luckyGain} Commuters Rushed Over at ${nearStop.name} (${nextCount} waiting — tap Accept when offered!)`;
        } else if (!isKekeVehicle && sim.doorLocked) {
          effectSummary = `🍀 Lucky Shout! +${luckyGain} Commuters Waving at ${nearStop.name} — Unlock [L] & open door [O] to board!`;
        } else {
          effectSummary = `🍀 Lucky Shout! +${luckyGain} Commuters Waving at ${nearStop.name} (${nextCount} waiting — Slow down & open door!)`;
        }
        addFeedMessage(`🗣️ ${chosen} → ${effectSummary}`);
        triggerCashToast(0, `📢 +${luckyGain} Commuters Summoned at ${nearStop.name}!`);
      }
    } else {
      // Case B: Between stops -> luck-based roadside hail when rolling slowly (<35 km/h) or shouting on foot
      const goingLeftNorthHail = Math.cos(sim.headingYaw) < -0.15;
      const inIslandCorridor = refZ >= 5400 && refX > 22;
      const downstreamStops = juncs.filter((j) => {
        if (j.isOffCorridor) return false;
        if (inIslandCorridor && !isIslandLocationStop(j)) return false;
        if (!inIslandCorridor && isIslandLocationStop(j) && goingLeftNorthHail) return false;
        return goingLeftNorthHail
          ? j.distanceMarkerMeters < refZ - 90
          : j.distanceMarkerMeters > refZ + 90;
      });
      const canHailRoadsideNow =
        (sim.isSteppedDown || sim.speed <= 35) &&
        downstreamStops.length > 0 &&
        now - shoutHailCooldownRef.current > 4500;
      const hailLuck = snap.conductor.hasConductor ? 0.44 : 0.30;
      const luckyHail = canHailRoadsideNow && Math.random() <= hailLuck;

      if (luckyHail) {
        shoutHailCooldownRef.current = now;
        const destStop = downstreamStops[Math.floor(Math.random() * Math.min(6, downstreamStops.length))];
        if (sim.isSteppedDown && distToVeh > 25) {
          const summonStop = targetStop && hasDownstreamStops ? targetStop : downstreamStops[0];
          const updatedJunctions = juncs.map((j) =>
            j.uid === summonStop.uid
              ? { ...j, cleared: false, waitingPassengersCount: Math.min(14, (j.waitingPassengersCount || 0) + 1) }
              : j
          );
          engineRef.current?.triggerShoutAttract(summonStop.uid);
          gameStateRef.current = {
            ...snap,
            junctions: updatedJunctions,
            hustleMeter: Math.min(100, (snap.hustleMeter || 0) + 4),
            needs: { ...snap.needs, social: Math.min(100, (snap.needs?.social ?? 80) + 2) },
          };
          setGameState((prev) => ({
            ...prev,
            junctions: updatedJunctions,
            hustleMeter: Math.min(100, (prev.hustleMeter || 0) + 4),
            needs: { ...prev.needs, social: Math.min(100, (prev.needs?.social ?? 80) + 2) },
          }));
          effectSummary = `🍀 Roadside Hail on foot! +1 commuter walking to wait at ${summonStop.name} (get your ride over!)`;
          triggerCashToast(0, `📢 +1 Hailed at ${summonStop.name}!`);
          addFeedMessage(`🗣️ ${chosen} → ${effectSummary}`);
        } else {
          // Do not allow boarding between stops: direct commuters to the nearest downstream bus stop instead.
          const summonStop = targetStop && hasDownstreamStops ? targetStop : downstreamStops[0];
          const updatedJunctions = juncs.map((j) =>
            j.uid === summonStop.uid
              ? { ...j, cleared: false, waitingPassengersCount: Math.min(14, (j.waitingPassengersCount || 0) + 1) }
              : j
          );
          engineRef.current?.triggerShoutAttract(summonStop.uid);
          gameStateRef.current = {
            ...snap,
            junctions: updatedJunctions,
            hustleMeter: Math.min(100, (snap.hustleMeter || 0) + 4),
            needs: { ...snap.needs, social: Math.min(100, (snap.needs?.social ?? 80) + 2) },
          };
          setGameState((prev) => ({
            ...prev,
            junctions: updatedJunctions,
            hustleMeter: Math.min(100, (prev.hustleMeter || 0) + 4),
            needs: { ...prev.needs, social: Math.min(100, (prev.needs?.social ?? 80) + 2) },
          }));
          effectSummary = `Commuter waiting at ${summonStop.name} — pull into the last lane at the bus stop and stop completely to board.`;
          triggerCashToast(0, `Pull over & stop at ${summonStop.name}`);
          addFeedMessage(`🗣️ ${chosen} → ${effectSummary}`);
        }
      } else {
        if (canHailRoadsideNow) {
          shoutHailCooldownRef.current = now;
        }
        const luckyQueueAdd = targetStop && hasDownstreamStops && Math.random() < 0.45 ? 1 : 0;
        const updatedJunctions =
          luckyQueueAdd > 0 && targetStop
            ? juncs.map((j) =>
                j.uid === targetStop.uid
                  ? {
                      ...j,
                      cleared: false,
                      waitingPassengersCount: Math.min(14, (j.waitingPassengersCount || 0) + luckyQueueAdd),
                    }
                  : j
              )
            : juncs;

        if (luckyQueueAdd > 0 && targetStop) {
          engineRef.current?.triggerShoutAttract(targetStop.uid);
        }

        gameStateRef.current = {
          ...snap,
          junctions: updatedJunctions,
          hustleMeter: Math.min(100, (snap.hustleMeter || 0) + 2),
          needs: { ...snap.needs, social: Math.min(100, (snap.needs?.social ?? 80) + 1) },
        };
        setGameState((prev) => ({
          ...prev,
          junctions: updatedJunctions,
          hustleMeter: Math.min(100, (prev.hustleMeter || 0) + 2),
          needs: { ...prev.needs, social: Math.min(100, (prev.needs?.social ?? 80) + 1) },
        }));

        const distAhead = targetStop ? Math.max(0, Math.round(targetStop.distanceMarkerMeters - refZ)) : 0;
        if (luckyQueueAdd > 0) {
          effectSummary = `🍀 +1 commuter heard you at ${stopName} (${distAhead}m ahead)!`;
          triggerCashToast(0, `📢 +1 Waiting at ${stopName}!`);
        } else {
          effectSummary = sim.isSteppedDown
            ? `🤷 Nobody around responded to your touting (${distAhead}m to ${stopName})!`
            : `🤷 No commuters responded to your shout — keep rolling (${distAhead}m to ${stopName})!`;
          triggerCashToast(0, `🤷 No shout bite this time`);
        }
        addFeedMessage(`🗣️ ${chosen} → ${effectSummary}`);
      }
    }

    setConductorShoutText(chosen);
    setConductorShoutEffect(effectSummary);
    if (conductorShoutTimerRef.current !== null) {
      window.clearTimeout(conductorShoutTimerRef.current);
    }
    conductorShoutTimerRef.current = window.setTimeout(() => {
      setConductorShoutText('');
      setConductorShoutEffect('');
      conductorShoutTimerRef.current = null;
    }, 4200);
  }, [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]);

  // Consumable Nitro Boost Canister Purchase (₦500 per canister)
  const handleBuyBoost = useCallback((count: number = 1) => {
    const costPer = 500;
    const totalCost = count * costPer;
    const snap = gameStateRef.current;
    if (snap.walletNaira < totalCost) {
      addFeedMessage(`⚠️ INSUFFICIENT NAIRA: Need ₦${totalCost.toLocaleString()} to purchase ${count} Nitro Boost Canister(s)!`);
      return false;
    }
    const nextWallet = snap.walletNaira - totalCost;
    const nextBoosts = (snap.boostCanisters ?? 0) + count;
    gameStateRef.current = { ...snap, walletNaira: nextWallet, boostCanisters: nextBoosts };
    soundEngine.playCoin();
    triggerCashToast(-totalCost, `-₦${totalCost.toLocaleString()} Bought +${count} Boost Canister(s)`);
    onUpdateSave?.({ walletNaira: nextWallet, boostCanisters: nextBoosts });
    useDanfoStore.getState().buyBoostCanisters(count, costPer);
    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - totalCost,
      boostCanisters: (prev.boostCanisters ?? 0) + count,
    }));
    addFeedMessage(`⚡ BOUGHT +${count} NITRO BOOST CANISTER(S)! Total inventory: ${nextBoosts}`);
    return true;
  }, [onUpdateSave, addFeedMessage, triggerCashToast, setGameState]);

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
    if ((gameStateRef.current.needs?.energy ?? 100) < 20) {
      triggerCashToast(0, '😫 Low energy — eat or rest!');
      addFeedMessage('😫 LOW ENERGY: Too exhausted for Overtake Boost! Eat food or rest to recover.');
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
        const postBuy = gameStateRef.current;
        const nextAfterFire = Math.max(0, (postBuy.boostCanisters ?? 1) - 1);
        gameStateRef.current = { ...postBuy, boostCanisters: nextAfterFire };
        onUpdateSave?.({ boostCanisters: nextAfterFire });
        useDanfoStore.getState().useBoostCanister();
        setGameState((prev) => ({
          ...prev,
          boostCanisters: Math.max(0, (prev.boostCanisters ?? 1) - 1),
        }));
        remainingAfterFire = 0;
      } else {
        addFeedMessage('⚠️ NO NITRO BOOST CANISTERS LEFT! Buy more for ₦500 at shops or tap +₦500 on HUD.');
        return;
      }
    } else {
      const nextAfterFire = Math.max(0, availableBoosts - 1);
      gameStateRef.current = { ...curState, boostCanisters: nextAfterFire };
      onUpdateSave?.({ boostCanisters: nextAfterFire });
      useDanfoStore.getState().useBoostCanister();
      setGameState((prev) => ({
        ...prev,
        boostCanisters: Math.max(0, (prev.boostCanisters ?? 1) - 1),
      }));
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
  }, [onUpdateSave, addFeedMessage, handleBuyBoost, setGameState]);

  const toggleDoorLock = useCallback(() => {
    if (isThreeWheelerId(gameStateRef.current.bus.id)) return;
    const nextLocked = !simRef.current.doorLocked;
    simRef.current.doorLocked = nextLocked;
    setDoorLocked(nextLocked);
    useDanfoStore.getState().setDoorLocked(nextLocked);
    gameStateRef.current.bus = { ...gameStateRef.current.bus, doorLocked: nextLocked };
    if (nextLocked && simRef.current.doorState === 'OPEN') {
      simRef.current.doorState = 'CLOSED';
      setDoorState('CLOSED');
      soundEngine.playDoorSlide(false);
    } else {
      soundEngine.playDoorSlap();
    }
    triggerCashToast(0, nextLocked ? '🔒 Door Locked' : '🔓 Door Unlocked');
    addFeedMessage(
      nextLocked
        ? '🔒 DOOR LOCKED: Closed & locked — nobody can enter until unlocked ([L] or 🔓 UNLOCK)!'
        : '🔓 DOOR UNLOCKED: You can now open the door [O] or enter the vehicle!'
    );
  }, [addFeedMessage, triggerCashToast]);

  const toggleDoor = () => {
    if (isThreeWheelerId(gameStateRef.current.bus.id)) return;
    if (simRef.current.doorLocked && simRef.current.doorState === 'CLOSED') {
      soundEngine.playDoorSlap();
      triggerCashToast(0, '🔒 Unlock door first ([L])!');
      addFeedMessage('🔒 DOOR IS LOCKED: Unlock the vehicle door first ([L] or tap 🔓 UNLOCK) before opening it!');
      return;
    }
    const nextDoor: DoorState = simRef.current.doorState === 'CLOSED' ? 'OPEN' : 'CLOSED';
    setDoorState(nextDoor);
    simRef.current.doorState = nextDoor;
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

    if (cameraModeRef.current === 'DRONE') {
      resetDroneControls();
      cameraModeRef.current = 'THIRD_PERSON';
      setCameraMode('THIRD_PERSON');
      addFeedMessage('📷 CAMERA VIEW: Landed / Exited Drone Cam');
      return;
    }

    if (simRef.current.isSteppedDown) {
      const order: WalkCameraMode[] = ['THIRD_PERSON', 'ABOVE', 'EYES'];
      const cur = walkCameraModeRef.current;
      const nextWalk = order[(order.indexOf(cur) + 1) % order.length];
      walkCameraModeRef.current = nextWalk;
      setWalkCameraMode(nextWalk);
      const walkLabels: Record<WalkCameraMode, string> = {
        THIRD_PERSON: '🧍 Walk View: Inside / 3rd-Person Orbit',
        ABOVE: '🦅 Walk View: Above Overhead',
        EYES: '👁️ Walk View: First-Person Eyes',
      };
      addFeedMessage(walkLabels[nextWalk]);
      return;
    }

    const prev = cameraModeRef.current;
    let next: CameraViewMode = 'FIRST_PERSON';
    if (useCoopMatchStore.getState().active) {
      if (prev === 'FIRST_PERSON') next = 'CONDUCTOR_HYBRID';
      else if (prev === 'CONDUCTOR_HYBRID') next = 'CABIN_VIEW';
      else if (prev === 'CABIN_VIEW') next = 'THIRD_PERSON';
      else if (prev === 'THIRD_PERSON') next = 'TOP_DOWN';
      else if (prev === 'TOP_DOWN') next = 'ORBIT';
      else next = 'FIRST_PERSON';
    } else {
      if (prev === 'FIRST_PERSON') next = 'CABIN_VIEW';
      else if (prev === 'CABIN_VIEW') next = 'THIRD_PERSON';
      else if (prev === 'THIRD_PERSON') next = 'TOP_DOWN';
      else if (prev === 'TOP_DOWN') next = 'ORBIT';
      else next = 'FIRST_PERSON';
    }

    cameraModeRef.current = next;
    setCameraMode(next);

    // Reset look yaw/pitch so camera transitions cleanly without carry-over angles
    lookRef.current.yaw = 0;
    lookRef.current.pitch = 0;

    const labels: Record<string, string> = {
      FIRST_PERSON: '🎥 1ST PERSON (DR. DRIVING BUS DASH)',
      CONDUCTOR_HYBRID: '🚪 CONDUCTOR HYBRID (CABIN + OPEN DOOR)',
      CABIN_VIEW: '🚌 CABIN INTERIOR (PASSENGER SEATS VIEW)',
      THIRD_PERSON: '🚗 3RD PERSON (CHASE CAM)',
      TOP_DOWN: '🦅 TOP-DOWN (BIRD EYE)',
      ORBIT: '🔄 360 FREE ORBIT',
      DRONE: '🚁 DRONE CAM (FREE FLIGHT)',
    };
    addFeedMessage(`📷 CAMERA VIEW: ${labels[next] || next}`);
  }, [addFeedMessage]);

  const toggleStepDown = useCallback(() => {
    if (simRef.current.isSteppedDown && impoundFineDueRef.current > 0) {
      soundEngine.playHorn(false);
      addFeedMessage(
        `🔒 VEHICLE IMPOUNDED: Pay ₦${impoundFineDueRef.current.toLocaleString()} bail at the Zone 2 LASTWA Desk before driving!`
      );
      setIsPoliceModalOpen(true);
      return;
    }
    if (simRef.current.isSteppedDown && isActiveVehicleParkedInGarageRef.current) {
      addFeedMessage('🏠 Your vehicle is parked inside a garage! Walk up to the garage door to drive it out.');
      return;
    }
    if (simRef.current.isSteppedDown) {
      const walkPos = engineRef.current?.getDriverWalkPos();
      if (walkPos) {
        const distFromVeh = Math.hypot(
          walkPos.x - simRef.current.laneOffset,
          walkPos.z - simRef.current.distanceTraveled
        );
        if (distFromVeh > 25) {
          addFeedMessage(`🚶 Too far from your vehicle (${Math.round(distFromVeh)}m)! Walk within 25m or call OutDrive / Tow.`);
          return;
        }
      }
    }
    if (simRef.current.isSteppedDown && engineRef.current?.isRidingBeachHorse()) {
      engineRef.current.dismountBeachHorse();
      ridingHorseInfoRef.current = null;
      setRidingHorseInfo(null);
    }
    const isKeke = isThreeWheelerId(gameStateRef.current.bus.id);
    if (!isKeke && simRef.current.doorLocked) {
      soundEngine.playDoorSlap();
      triggerCashToast(0, '🔒 Door Locked! Unlock first ([L])');
      addFeedMessage(
        simRef.current.isSteppedDown
          ? '🔒 DOOR LOCKED: Unlock the vehicle door first ([L] or tap 🔓 UNLOCK) before getting in!'
          : '🔒 DOOR LOCKED: Unlock the door first ([L] or tap 🔓 UNLOCK) before stepping out!'
      );
      return;
    }
    if (!simRef.current.isSteppedDown && simRef.current.speed > 14) {
      addFeedMessage(
        isKeke
          ? '⚠️ Slow down before stepping out of the Keke!'
          : '⚠️ Slow down before stepping out of the Danfo bus!'
      );
      return;
    }
    const nextStep = !simRef.current.isSteppedDown;
    simRef.current.isSteppedDown = nextStep;
    setIsSteppedDown(nextStep);
    setShowCarActionsMenu(false);
    walkSprintRef.current = false;
    setIsWalkSprinting(false);
    if (!nextStep) {
      setIsBoutiqueOpen(false);
      setPreviewOutfitId(null);
      ridingHorseInfoRef.current = null;
      setRidingHorseInfo(null);
    }
    if (!isKeke) {
      try {
        soundEngine.playDoorOpenClose();
      } catch {}
    }
    if (nextStep) {
      // Bring vehicle to a complete parked stop so it stays right beside the player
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
      walkCameraModeRef.current = 'THIRD_PERSON';
      setWalkCameraMode('THIRD_PERSON');

      if (!isKeke && simRef.current.doorState === 'CLOSED') {
        setDoorState('OPEN');
        simRef.current.doorState = 'OPEN';
        try {
          soundEngine.playDoorSlide(true);
        } catch {}
      }
      // Reset walk look angles so camera points cleanly in 3rd-person orbit
      lookRef.current.yaw = 0;
      lookRef.current.pitch = -0.04;

      const currentDist = simRef.current.distanceTraveled;
      const currentX = simRef.current.laneOffset;
      const nearJunction = gameState.junctions.find((j) =>
        j.isOffCorridor
          ? Math.hypot(currentX - (j.xOffsetMeters || 0), j.distanceMarkerMeters - currentDist) <= 22
          : Math.abs(currentX) <= 28 && Math.abs(j.distanceMarkerMeters - currentDist) <= 18
      );
      const nearGas = (gameState.gasStations || []).find(
        (g) => Math.abs(g.distanceMarkerMeters - currentDist) <= 22
      );

      setActiveNpc(null);
      if (nearGas) {
        addFeedMessage(`🚶 ON FOOT AT ${nearGas.name.toUpperCase()}: Walk over to the fuel pumps to see the attendant!`);
      } else if (nearJunction) {
        addFeedMessage(`🚶 ON FOOT AT ${nearJunction.name.toUpperCase()}: Walk over to the shelter to talk to commuters!`);
      } else {
        addFeedMessage(
          isKeke
            ? '🚶 ON FOOT: Stepped off your Keke! Walk around or hop back on when ready.'
            : '🚶 ON FOOT: Stepped out into compound! Use WASD or joystick to walk up to NPCs or back to your bus.'
        );
      }
    } else {
      // RE-ENTERING DRIVER SEAT: driver turns on ignition to roll out!
      setActiveNpc(null);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      if (!isKeke) {
        setDoorState('CLOSED');
        simRef.current.doorState = 'CLOSED';
        try {
          soundEngine.playDoorSlide(false);
        } catch {}
      }
      const hasFuel = simRef.current.fuel > 0;
      const isHealthy = simRef.current.health > 0;
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      lookRef.current.yaw = 0;
      lookRef.current.pitch = 0;
      const rideLabel = isKeke ? 'KEKE SADDLE' : 'DRIVER SEAT';
      const isEvRideNow = isElectricVehicleId(gameStateRef.current.bus.id);
      addFeedMessage(
        !hasFuel
          ? isEvRideNow
            ? `🔋 BATTERY 0%: Back in ${rideLabel.toLowerCase()}, charge via Solar Gen or EV Solar Bay!`
            : `⛽ OUT OF FUEL: Back in ${rideLabel.toLowerCase()}, but tank is empty (0%)! Refuel before driving.`
          : !isHealthy
          ? '🔧 ENGINE DEAD (0% Health): Back in seat, repair engine at Mechanic before starting.'
          : inputsRef.current.isEngineRunning
          ? `${isKeke ? '🛺' : isEvRideNow ? '⚡' : '🚌'} BACK IN ${rideLabel}: Ready to roll!`
          : `${isKeke ? '🛺' : isEvRideNow ? '⚡' : '🚌'} BACK IN ${rideLabel}: Tap 🔑 START ENGINE (or press K) to power up!`
      );
    }
  }, [gameState.junctions, gameState.gasStations, addFeedMessage]);

  const handleAcceptPassengerOfferRef = useRef<(() => void) | null>(null);
  const handleAcceptPassengerOffer = useCallback(() => {
    const offer = pendingPassengerOfferRef.current;
    if (!offer) return;

    const curGs = gameStateRef.current;
    const isKekeNow = isThreeWheelerId(curGs.bus.id);
    const offerStop = (curGs.junctions || []).find((j) => j.uid === offer.stopUid);
    if (!offerStop) {
      pendingPassengerOfferRef.current = null;
      setPendingPassengerOffer(null);
      return;
    }
    const stopDistNow = offerStop.isOffCorridor
      ? Math.hypot(
          simRef.current.laneOffset - (offerStop.xOffsetMeters || 0),
          offerStop.distanceMarkerMeters - simRef.current.distanceTraveled
        )
      : Math.abs(offerStop.distanceMarkerMeters - simRef.current.distanceTraveled);
    const stopRadiusNow = !offerStop.isOffCorridor && offerStop.distanceMarkerMeters <= 5400 ? 36 : 45;
    if (stopDistNow > stopRadiusNow) {
      triggerCashToast(0, 'Pull up beside the bus stop first!');
      addFeedMessage(`🚏 Stop closer to ${offerStop.name} in the last lane before passengers can board.`);
      return;
    }
    const curbCheckNow = getBusStopCurbLaneCheck(offerStop, simRef.current.laneOffset);
    if (!curbCheckNow.inCurbLane) {
      triggerCashToast(0, 'Pull into the last lane beside the bus stop!');
      addFeedMessage(`🚏 ${curbCheckNow.hint}`);
      return;
    }
    if (Math.abs(simRef.current.speed) > BOARDING_FULL_STOP_KMH) {
      triggerCashToast(0, 'Stop completely before boarding!');
      addFeedMessage('🛑 Come to a complete stop in the last lane before passengers can board.');
      return;
    }
    if (!isKekeNow && (simRef.current.doorLocked || simRef.current.doorState === 'CLOSED')) {
      soundEngine.playDoorSlap();
      triggerCashToast(0, simRef.current.doorLocked ? '🔒 Unlock & open door first!' : '🚪 Open door first!');
      addFeedMessage(
        simRef.current.doorLocked
          ? '🔒 DOOR LOCKED: Unlock ([L]) and open your door ([O]) before boarding this commuter!'
          : '🚪 DOOR CLOSED: Open your passenger door ([O]) before boarding this commuter!'
      );
      return;
    }

    pendingPassengerOfferRef.current = null;
    setPendingPassengerOffer(null);

    const curPax = curGs.bus.passengers || [];
    const busCap = curGs.bus.capacity || 14;
    if (curPax.length >= busCap) {
      addFeedMessage(`🚌 BUS FULL (${busCap}/${busCap})! Drop off a passenger first.`);
      return;
    }

    if (!isKekeNow && offer.hasBootCargo && bootStateRef.current !== 'OPEN') {
      setBootState('OPEN');
      bootStateRef.current = 'OPEN';
      soundEngine.playDoorSlap();
    }

    const newlyBoarded: Passenger = {
      id: offer.id,
      name: offer.passengerName,
      archetype: offer.archetype,
      archetypeLabel: offer.archLabel,
      destination: offer.destinationTag,
      destinationUid: offer.destinationUid,
      fare: offer.fareToCharge,
      amountTendered: offer.fareToCharge,
      changeNeeded: 0,
      changeGiven: 0,
      seatsTaken: 1,
      paid: false,
      patience: offer.archetype === 'CORPORATE' ? 80 : 100,
      maxPatience: 100,
      hasBigBill: false,
      hasBootCargo: offer.hasBootCargo,
      luggageItem: offer.hasBootCargo ? offer.luggageItem : undefined,
      cargoFee: offer.hasBootCargo ? offer.cargoFee : 0,
      seatedAt: curPax.length,
      satisfaction: 'HAPPY',
    };

    const nextPax = [...curPax, newlyBoarded];
    if (newlyBoarded.id.startsWith('wire-cole-pax-') || newlyBoarded.name === 'Mr. Cole') {
      wireColeRideStageRef.current = 'ONBOARD';
      onSetWireColeRideStageRef.current?.('ONBOARD');
      triggerCashToast(0, '💼 Mr. Cole boarded! Drop him off to continue.');
      addFeedMessage(`🧳 Mr. Cole (Leather Bag) is onboard heading to ${offer.destinationStopName}! Drop him off to trigger the mission.`);
    }
    curGs.bus = { ...curGs.bus, passengers: nextPax };
    curGs.junctions = curGs.junctions.map((j) => {
      if (j.uid !== offer.stopUid) return j;
      const nextW = Math.max(0, j.waitingPassengersCount - 1);
      return { ...j, waitingPassengersCount: nextW, cleared: nextW === 0, stopReached: true };
    });
    passengersCountRef.current = nextPax.length;

    const mpNowStop = useMultiplayerStore.getState();
    if (mpNowStop.connected && mpNowStop.activeServerId) {
      mpNowStop.claimStopPassengers(offer.stopUid, 1);
    }

    setGameState((prev) => {
      const prevPax = prev.bus.passengers || [];
      const pCap = prev.bus.capacity || 14;
      if (prevPax.length >= pCap || prevPax.some((p) => p.id === newlyBoarded.id)) return prev;
      const updatedPax = [...prevPax, newlyBoarded];
      passengersCountRef.current = updatedPax.length;
      return {
        ...prev,
        bus: { ...prev.bus, passengers: updatedPax },
        junctions: prev.junctions.map((j) => {
          if (j.uid !== offer.stopUid) return j;
          const nextW = Math.max(0, j.waitingPassengersCount - 1);
          return { ...j, waitingPassengersCount: nextW, cleared: nextW === 0, stopReached: true };
        }),
      };
    });

    soundEngine.playPassengerBoarding();
    addFeedMessage(
      offer.hasBootCargo
        ? `🧳 [${nextPax.length}/${busCap}] ${offer.passengerName} loaded ${offer.luggageItem} → ${offer.destinationStopName} (₦${offer.fareToCharge.toLocaleString()})`
        : `🎟️ [${nextPax.length}/${busCap}] ${offer.archLabel} ${offer.passengerName} boarded → ${offer.destinationStopName} (₦${offer.fareToCharge.toLocaleString()})`
    );
  }, [addFeedMessage, setGameState]);

  handleAcceptPassengerOfferRef.current = handleAcceptPassengerOffer;
  const handleRejectPassengerOffer = useCallback(() => {
    const offer = pendingPassengerOfferRef.current;
    if (!offer) return;
    if (offer.id.startsWith('wire-cole-pax-') || offer.passengerName === 'Mr. Cole') {
      triggerCashToast(0, '💼 Story passenger required — you must board Mr. Cole!');
      addFeedMessage('💼 STORY REQUIREMENT: You must pick up Mr. Cole (Leather Bag) to continue the story!');
      return;
    }
    pendingPassengerOfferRef.current = null;
    setPendingPassengerOffer(null);

    const curGs = gameStateRef.current;
    curGs.junctions = curGs.junctions.map((j) => {
      if (j.uid !== offer.stopUid) return j;
      const nextW = Math.max(0, j.waitingPassengersCount - 1);
      return { ...j, waitingPassengersCount: nextW, cleared: nextW === 0, stopReached: true };
    });
    setGameState((prev) => ({
      ...prev,
      junctions: prev.junctions.map((j) => {
        if (j.uid !== offer.stopUid) return j;
        const nextW = Math.max(0, j.waitingPassengersCount - 1);
        return { ...j, waitingPassengersCount: nextW, cleared: nextW === 0, stopReached: true };
      }),
    }));

    soundEngine.playDoorSlap();
    addFeedMessage(
      `✋ Declined ${offer.passengerName} going to ${offer.destinationStopName} (₦${offer.fareToCharge.toLocaleString()}).`
    );
  }, [addFeedMessage, setGameState]);

  // Walk Mode Virtual Analog Joystick Handlers (Uses pad center so tapping arrows OR dragging works!)
  const updateWalkJoystickFromClient = (clientX: number, clientY: number, centerX: number, centerY: number) => {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const maxRadius = 30;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      setWalkJoyVisual({ x: 0, y: 0 });
      return;
    }
    const clampedDist = Math.min(maxRadius, dist);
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
    if (isThreeWheelerId(gameStateRef.current.bus.id)) return;
    const nextBoot = bootState === 'CLOSED' ? 'OPEN' : 'CLOSED';
    setBootState(nextBoot);
    soundEngine.playBootDoorSound(nextBoot === 'OPEN');
    if (nextBoot === 'OPEN') {
      const currentDist = simRef.current.distanceTraveled;
      const currentX = simRef.current.laneOffset;
      const snap = gameStateRef.current;
      const nearJ = snap.junctions.find((j) =>
        j.isOffCorridor
          ? Math.hypot(currentX - (j.xOffsetMeters || 0), j.distanceMarkerMeters - currentDist) <= 32
          : Math.abs(currentX) <= 28 && Math.abs(j.distanceMarkerMeters - currentDist) <= 28
      );
      if (nearJ && !luggageClaimedStopsRef.current[nearJ.uid] && (snap.bus.passengers?.length || 0) > 0) {
        luggageClaimedStopsRef.current[nearJ.uid] = true;
        const luggageFee = 300;
        const nextWallet = snap.walletNaira + luggageFee;
        gameStateRef.current = { ...snap, walletNaira: nextWallet };
        soundEngine.playCoin();
        triggerCashToast(luggageFee, `+₦${luggageFee} Market Load Fee!`);
        onUpdateSave?.({ walletNaira: nextWallet });
        setGameState((prev) => ({
          ...prev,
          walletNaira: prev.walletNaira + luggageFee,
          conductor: {
            ...prev.conductor,
            collectedCash: prev.conductor.collectedCash + luggageFee,
          },
        }));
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
      const snap = gameStateRef.current;
      const currentPassengers = snap.bus.passengers || [];
      const target = currentPassengers.find((p) => p.id === passengerId && !p.paid);
      if (!target) return;

      const changeNeeded = Math.round(target.changeNeeded || 0);
      const amountTendered = Math.round(target.amountTendered || target.fare);
      const fare = Math.round(target.fare);

      if (snap.walletNaira < changeNeeded) {
        addFeedMessage(
          `⚠️ SHORT CHANGE FLOAT: Need ₦${changeNeeded.toLocaleString()} cash in wallet to break ${target.name}'s ₦${amountTendered.toLocaleString()} note!`
        );
        return;
      }

      const deltaWallet = amountTendered - changeNeeded;
      const nextWallet = snap.walletNaira + deltaWallet;
      gameStateRef.current = { ...snap, walletNaira: nextWallet };
      soundEngine.playCoin();
      faresCollectedRef.current += fare;
      triggerCashToast(
        fare,
        `+₦${fare.toLocaleString()} Settled (₦${amountTendered.toLocaleString()} - ₦${changeNeeded.toLocaleString()} chg)`
      );
      onUpdateSave?.({ walletNaira: nextWallet });
      setGameState((prev) => ({
        ...prev,
        walletNaira: prev.walletNaira + deltaWallet,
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
      }));
      addFeedMessage(
        `🪙 EXACT CHANGE GIVEN: Took ₦${amountTendered.toLocaleString()} from ${target.name}, returned ₦${changeNeeded.toLocaleString()} change (+₦${fare.toLocaleString()} net fare)!`
      );
    },
    [onUpdateSave, addFeedMessage, triggerCashToast, setGameState]
  );

  // Absolute Fare Collection for all unpaid passengers on board (exact fares + affordable change)
  const handleCollectFares = useCallback(() => {
    const snap = gameStateRef.current;
    const currentPassengers = snap.bus.passengers || [];
    if (currentPassengers.length === 0) {
      const cap = snap.bus.capacity || 3;
      const isKeke = isThreeWheelerId(snap.bus.id);
      addFeedMessage(
        isKeke
          ? `🛺 KEKE IS EMPTY (0/${cap}): Pull up to a bus stop to load passengers!`
          : `🚌 VEHICLE IS EMPTY (0/${cap}): Drive to a bus stop and open the door (O) to load passengers first!`
      );
      return;
    }
    const unpaidPassengers = currentPassengers.filter((p) => !p.paid);
    if (unpaidPassengers.length === 0) {
      addFeedMessage(`✅ ALL FARES PAID: All ${currentPassengers.length}/${snap.bus.capacity || 14} passengers have paid!`);
      return;
    }

    let runningWallet = snap.walletNaira;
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

    const nextWallet = snap.walletNaira + totalFareCollected;
    const nextPassengersRef = currentPassengers.map((p) =>
      settledIds.has(p.id) ? { ...p, paid: true, changeGiven: p.changeNeeded } : p
    );
    gameStateRef.current = {
      ...snap,
      walletNaira: nextWallet,
      bus: { ...snap.bus, passengers: nextPassengersRef },
      conductor: { ...snap.conductor, collectedCash: snap.conductor.collectedCash + totalFareCollected },
    };
    soundEngine.playCoin();
    faresCollectedRef.current += totalFareCollected;
    triggerCashToast(totalFareCollected, `+₦${totalFareCollected.toLocaleString()} Fares Settled!`);
    onUpdateSave?.({ walletNaira: nextWallet });
    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira + totalFareCollected,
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
    }));
    addFeedMessage(
      skippedForFloat > 0
        ? `💵 COLLECTED ₦${totalFareCollected.toLocaleString()} from ${settledCount} passenger(s) (${skippedForFloat} awaiting bigger change float).`
        : `💵 COLLECTED ₦${totalFareCollected.toLocaleString()} from ${settledCount} passenger(s)! Exact cash balanced.`
    );
  }, [onUpdateSave, addFeedMessage, triggerCashToast, setGameState]);

  handleCollectFaresRef.current = handleCollectFares;

  // Conductor Auto-Collect Fares (Rasaki & hired conductors automatically collect affordable unpaid fares)
  useEffect(() => {
    const id = window.setInterval(() => {
      const snap = gameStateRef.current;
      if (!snap.conductor?.hasConductor) {
        conductorAutoCollectTimerRef.current = 0;
        return;
      }
      const pax = snap.bus?.passengers || [];
      const hasAffordableUnpaid = pax.some((p) => {
        if (p.paid) return false;
        const chg = Math.round(p.changeNeeded || 0);
        return chg === 0 || snap.walletNaira >= chg;
      });
      if (!hasAffordableUnpaid) {
        conductorAutoCollectTimerRef.current = 0;
        return;
      }
      conductorAutoCollectTimerRef.current += 1;
      if (conductorAutoCollectTimerRef.current >= 3) {
        conductorAutoCollectTimerRef.current = 0;
        handleCollectFaresRef.current?.();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Major Motor Park "Load & Pay": Pay 1-passenger park loading fee to instantly fill seats from the bay
  const handleParkBayLoadAndPay = useCallback(
    (parkStop: JunctionStop) => {
      const snap = gameStateRef.current;
      const isKeke = isThreeWheelerId(snap.bus.id);
      const bayDist = parkStop.isOffCorridor
        ? Math.hypot(
            simRef.current.laneOffset - (parkStop.xOffsetMeters || 0),
            parkStop.distanceMarkerMeters - simRef.current.distanceTraveled
          )
        : Math.abs(parkStop.distanceMarkerMeters - simRef.current.distanceTraveled);
      if (bayDist > 55) {
        triggerCashToast(0, 'Pull up beside the bus stop first!');
        addFeedMessage(`🚏 Move closer to ${parkStop.name} before loading passengers.`);
        return;
      }
      const bayCurbCheck = getBusStopCurbLaneCheck(parkStop, simRef.current.laneOffset);
      if (!bayCurbCheck.inCurbLane) {
        triggerCashToast(0, 'Pull into the last lane beside the bus stop!');
        addFeedMessage(`🚏 ${bayCurbCheck.hint}`);
        return;
      }
      if (Math.abs(simRef.current.speed) > BOARDING_FULL_STOP_KMH) {
        triggerCashToast(0, 'Stop completely before boarding!');
        addFeedMessage('🛑 Come to a complete stop before passengers can enter.');
        return;
      }
      if (!isKeke && (simRef.current.doorLocked || simRef.current.doorState === 'CLOSED')) {
        soundEngine.playDoorSlap();
        triggerCashToast(
          0,
          simRef.current.doorLocked ? '🔒 Unlock & open door first!' : '🚪 Open door [O] first!'
        );
        addFeedMessage(
          simRef.current.doorLocked
            ? '🔒 DOOR LOCKED: Unlock ([L]) and open the door ([O]) before loading bay passengers!'
            : '🚪 DOOR CLOSED: Open the door ([O]) before loading bay passengers!'
        );
        return;
      }
      const cap = snap.bus.capacity || (isKeke ? 3 : 14);
      const currentPax = snap.bus.passengers || [];
      const openSeats = Math.max(0, cap - currentPax.length);
      if (openSeats <= 0) {
        addFeedMessage(`🚌 Vehicle already full (${currentPax.length}/${cap})!`);
        return;
      }
      if (parkStop.waitingPassengersCount <= 0) {
        addFeedMessage(`🚏 No commuters queued in ${parkStop.name} bay right now.`);
        return;
      }
      if (!mainlandPassengersUnlockedRef.current) {
        addFeedMessage('🪪 PASSENGERS LOCKED: Physically drive to Mainland Motor Park, meet the Park Chairman, and pay ₦5,000/week first!');
        return;
      }
      if (isIslandLocationStop(parkStop) && !hasValidIslandWorkPassRef.current) {
        setIslandPassPromptStop(parkStop.name);
        triggerCashToast(0, '🪪 Island Work Pass Required (₦15k)');
        addFeedMessage(`🪪 ISLAND WORK PASS REQUIRED: Buy your Lagos Island Work Pass (₦15,000) to pick up passengers at ${parkStop.name}!`);
        return;
      }
      const bayFee = getParkBayLoadingFee(parkStop, snap.bus.id);
      if (snap.walletNaira < bayFee) {
        addFeedMessage(`⚠️ Need ₦${bayFee.toLocaleString()} cash to pay NURTW Load & Pay bay fee!`);
        return;
      }

      const goingLeftNorthBay = resolveStopPickupSideDirection(
        parkStop,
        simRef.current.laneOffset,
        simRef.current.headingYaw
      );
      const fallbackStops = getDirectionalTargetStops(
        snap.junctions || [],
        parkStop,
        goingLeftNorthBay,
        isKeke
      );
      if (fallbackStops.length === 0) return;

      const boardCount = Math.min(openSeats, Math.max(1, parkStop.waitingPassengersCount));
      const addedPassengers: Passenger[] = [];
      let totalExpectedFares = 0;

      for (let i = 0; i < boardCount; i++) {
        const destStop = fallbackStops[Math.floor(Math.random() * Math.min(8, fallbackStops.length))];
        const liveBayFuel = getLiveFuelPricePerLiter(snap.gasStations?.[0]?.id) || 950;
        const minBayFare = liveBayFuel >= 1600 ? 400 : 200;
        const stdFare = getAssociationStopFare(parkStop, destStop, liveBayFuel);
        const rushMult = rushHourModeRef.current !== 'NONE' ? 1.35 : 1.0;
        const nightMult = snap.isNightTrip ? 1.2 : 1.0;
        const parkOnIsland = isIslandLocationStop(parkStop) || isIslandLocationStop(destStop);
        const rawBayFare = Math.round((stdFare * rushMult * nightMult) / 50) * 50;
        const fare = parkOnIsland
          ? Math.max(600, Math.min(4000, rawBayFare))
          : Math.max(minBayFare, Math.min(2500, rawBayFare));
        const name = PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)];
        addedPassengers.push({
          id: `p-bay-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          name,
          archetype: i % 2 === 0 ? 'CORPORATE' : 'MARKET_WOMAN',
          archetypeLabel: i % 2 === 0 ? '💼 Bay Commuter' : '🧺 Park Passenger',
          destination: destStop.destinationTag,
          destinationUid: destStop.uid,
          fare,
          amountTendered: fare,
          changeNeeded: 0,
          changeGiven: 0,
          seatsTaken: 1,
          paid: false,
          patience: 96,
          maxPatience: 100,
          hasBigBill: false,
          hasBootCargo: false,
          cargoFee: 0,
          seatedAt: currentPax.length + i,
          satisfaction: 'HAPPY',
        });
        totalExpectedFares += fare;
      }

      const nextPaxList = [...currentPax, ...addedPassengers];
      const nextWaiting = Math.max(0, parkStop.waitingPassengersCount - boardCount);
      const nextWallet = snap.walletNaira - bayFee;
      const curDay = snap.dayNumber || 1;

      soundEngine.playPassengerBoarding();

      bribesSettledRef.current += bayFee;
      passengersCountRef.current = nextPaxList.length;

      const updatedJuncs = snap.junctions.map((j) =>
        j.uid === parkStop.uid
          ? { ...j, waitingPassengersCount: nextWaiting, cleared: nextWaiting === 0, stopReached: true }
          : j
      );

      gameStateRef.current = {
        ...snap,
        walletNaira: nextWallet,
        dailyTicketPaid: true,
        dailyTicketPaidDay: curDay,
        bus: { ...snap.bus, passengers: nextPaxList },
        junctions: updatedJuncs,
      };

      onUpdateSave?.({
        walletNaira: nextWallet,
        dailyTicketPaid: true,
        dailyTicketPaidDay: curDay,
      });

      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        dailyTicketPaid: true,
        dailyTicketPaidDay: curDay,
        bus: { ...prev.bus, passengers: nextPaxList },
        junctions: updatedJuncs,
      }));

      appendFinanceLog({
        title: `Load & Pay Bay Fee (${parkStop.name})`,
        amount: bayFee,
        kind: 'DEBIT',
        category: 'NURTW',
      });
      triggerCashToast(
        -bayFee,
        `🟩 Load & Pay (-₦${bayFee} fee): +${boardCount} Pax (₦${totalExpectedFares.toLocaleString()} paid at stops)`
      );
      addFeedMessage(
        `🟩 PARK LOAD & PAY (${parkStop.name}): Paid ₦${bayFee.toLocaleString()} bay fee ➔ Boarded ${boardCount} passengers (₦${totalExpectedFares.toLocaleString()} fares paid at drop-off)!`
      );
    },
    [onUpdateSave, setGameState, appendFinanceLog, triggerCashToast, addFeedMessage]
  );

  const getLiveFuelPricePerLiter = useCallback((stationId?: string): number => {
    const stations = gameStateRef.current.gasStations || [];
    const target =
      (stationId ? stations.find((s) => s.id === stationId) : null) ||
      (parkedBayRef.current?.type === 'GAS'
        ? stations.find((s) => s.id === parkedBayRef.current?.id)
        : null) ||
      (activeGasStationRef.current
        ? stations.find((s) => s.id === activeGasStationRef.current?.id)
        : null) ||
      stations[0];
    return target?.fuelPricePerLiter || BASE_FUEL_PRICE_PER_LITER;
  }, []);

  // Gas Station Drive-In Fill Up (Live Fluctuating Pricing ₦900–₦3,000/L)
  const handleFillGas = (full: boolean = true) => {
    const snap = gameStateRef.current;
    const litersNeeded = full ? Math.round((100 - simRef.current.fuel) * 0.7) : 15;
    const pricePerLiter = getLiveFuelPricePerLiter(activeGasStation?.id);
    const totalCost = litersNeeded * pricePerLiter;

    if (snap.walletNaira < totalCost) {
      addFeedMessage(`⚠️ Need ₦${totalCost.toLocaleString()} to fill ${litersNeeded}L petrol!`);
      return;
    }

    soundEngine.playCoin();
    soundEngine.playSplash();
    fuelAndRepairsCostRef.current += totalCost;
    simRef.current.fuel = full ? 100 : Math.min(100, simRef.current.fuel + 35);
    setHudFuel(simRef.current.fuel);

    const nextWallet = snap.walletNaira - totalCost;
    gameStateRef.current = { ...snap, walletNaira: nextWallet };
    onUpdateSave?.({ walletNaira: nextWallet });
    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - totalCost,
      bus: {
        ...prev.bus,
        fuelPercent: simRef.current.fuel,
      },
    }));

    appendFinanceLog({
      title: `Petrol Refill (${litersNeeded}L @ Pump)`,
      amount: totalCost,
      kind: 'DEBIT',
      category: 'FUEL',
    });
    addFeedMessage(`⛽ PUMP DISPENSED: +${litersNeeded}L petrol filled! Paid ₦${totalCost.toLocaleString()}.`);
    setActiveGasStation(null);
  };

  // Jerrycan Trunk Management (Buy Empty, Fill at Pump/Black Market, Pour Into Vehicle Cap)
  const handleBuyEmptyJerrycan = useCallback(() => {
    const snap = gameStateRef.current;
    const existing = snap.jerrycans || [];
    if (existing.length >= 3) {
      addFeedMessage('🛢️ Trunk full! You can carry up to 3 Jerrycans / Fuel Kegs.');
      return;
    }
    const walletBal = snap.walletNaira || 0;
    const bankBal = snap.bankBalanceNaira || 0;
    if (walletBal + bankBal < JERRYCAN_EMPTY_STATION_PRICE) {
      addFeedMessage(`⚠️ Need ₦${JERRYCAN_EMPTY_STATION_PRICE.toLocaleString()} (Wallet or Bank POS) to buy an empty 10L Jerrycan.`);
      return;
    }
    soundEngine.playCoin();
    const walletDebit = Math.min(walletBal, JERRYCAN_EMPTY_STATION_PRICE);
    const bankDebit = JERRYCAN_EMPTY_STATION_PRICE - walletDebit;
    const newCan = {
      id: `jc-${Date.now()}`,
      label: `10L Jerrycan #${existing.length + 1}`,
      capacityLiters: JERRYCAN_CAPACITY_LITERS,
      filledLiters: 0,
      source: 'STATION' as const,
    };
    const nextJcs = [...existing, newCan];
    const nextWallet = walletBal - walletDebit;
    const nextBank = bankBal - bankDebit;
    gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank, jerrycans: nextJcs };
    onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank, jerrycans: nextJcs });
    setGameState((prev) => ({
      ...prev,
      walletNaira: Math.max(0, (prev.walletNaira || 0) - walletDebit),
      bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - bankDebit),
      jerrycans: nextJcs,
      selectedJerrycanId: newCan.id,
    }));
    addFeedMessage(
      `🛢️ Bought Empty 10L Jerrycan (₦${JERRYCAN_EMPTY_STATION_PRICE.toLocaleString()}${bankDebit > 0 ? ' via Bank POS' : ''}). Fill it at any fuel pump!`
    );
  }, [addFeedMessage, onUpdateSave, setGameState]);

  const handleFillJerrycan = useCallback(
    (jerrycanId: string, litersToAdd: number, costNaira: number) => {
      const snap = gameStateRef.current;
      const walletBal = snap.walletNaira || 0;
      const bankBal = snap.bankBalanceNaira || 0;
      if (walletBal + bankBal < costNaira) {
        addFeedMessage(`⚠️ Need ₦${costNaira.toLocaleString()} (Wallet or Bank POS) to fill Jerrycan!`);
        return;
      }
      soundEngine.playSplash();
      soundEngine.playCoin();
      fuelAndRepairsCostRef.current += costNaira;
      const walletDebit = Math.min(walletBal, costNaira);
      const bankDebit = costNaira - walletDebit;
      const nextWallet = walletBal - walletDebit;
      const nextBank = bankBal - bankDebit;
      const safeAdd = Math.max(0, Number(litersToAdd) || 0);
      const nextJcs = (snap.jerrycans || []).map((jc) => {
        if (jc.id !== jerrycanId) return jc;
        const cap = Math.max(1, Number(jc.capacityLiters) || JERRYCAN_CAPACITY_LITERS);
        const cur = Math.max(0, Number(jc.filledLiters) || 0);
        return { ...jc, capacityLiters: cap, filledLiters: Math.min(cap, Number((cur + safeAdd).toFixed(1))) };
      });
      gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank, jerrycans: nextJcs };
      onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank, jerrycans: nextJcs });
      setGameState((prev) => ({
        ...prev,
        walletNaira: Math.max(0, (prev.walletNaira || 0) - walletDebit),
        bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - bankDebit),
        jerrycans: nextJcs,
        selectedJerrycanId: jerrycanId,
      }));
      triggerCashToast(-costNaira, `-₦${costNaira.toLocaleString()} Jerrycan Filled${bankDebit > 0 ? ' (POS)' : ''}`);
      addFeedMessage(`⛽ JERRYCAN FILLED: +${litersToAdd.toFixed(1)}L PMS stored in your trunk!`);
    },
    [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]
  );

  const handleBuyBlackMarketJerrycan = useCallback(
    (mode: 'BUY_FILLED' | 'REFILL_CAN', existingCanId?: string) => {
      const snap = gameStateRef.current;
      const cost =
        mode === 'BUY_FILLED'
          ? JERRYCAN_BLACKMARKET_FILLED_PRICE
          : Math.round(JERRYCAN_CAPACITY_LITERS * JERRYCAN_BLACKMARKET_REFILL_PER_LITER);
      if (snap.walletNaira < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} cash for black-market fuel!`);
        return;
      }
      if (mode === 'BUY_FILLED') {
        const existing = snap.jerrycans || [];
        if (existing.length >= 3) {
          addFeedMessage('🛢️ Trunk already has 3 Jerrycans / Fuel Kegs! Refill an empty one instead.');
          return;
        }
        soundEngine.playCoin();
        const newCan = {
          id: `jc-bm-${Date.now()}`,
          label: `10L Keg #${existing.length + 1} (Black Mkt)`,
          capacityLiters: JERRYCAN_CAPACITY_LITERS,
          filledLiters: JERRYCAN_CAPACITY_LITERS,
          source: 'BLACK_MARKET' as const,
        };
        const nextJcs = [...existing, newCan];
        const nextWallet = snap.walletNaira - cost;
        gameStateRef.current = { ...snap, walletNaira: nextWallet, jerrycans: nextJcs };
        onUpdateSave?.({ walletNaira: nextWallet, jerrycans: nextJcs });
        setGameState((prev) => ({
          ...prev,
          walletNaira: prev.walletNaira - cost,
          jerrycans: nextJcs,
          selectedJerrycanId: newCan.id,
        }));
        triggerCashToast(-cost, `-₦${cost.toLocaleString()} Black-Market 10L Keg`);
        addFeedMessage(`🛢️ BLACK MARKET: Bought filled 10L petrol jerrycan for ₦${cost.toLocaleString()}!`);
        setActiveBlackMarketVendor(null);
      } else if (existingCanId) {
        const target = (snap.jerrycans || []).find((j) => j.id === existingCanId);
        if (!target) return;
        const needed = Math.max(0, Number((target.capacityLiters - target.filledLiters).toFixed(1)));
        const refillCost = Math.round(needed * JERRYCAN_BLACKMARKET_REFILL_PER_LITER);
        if (needed <= 0.1) return;
        handleFillJerrycan(existingCanId, needed, refillCost);
        setActiveBlackMarketVendor(null);
      }
    },
    [addFeedMessage, handleFillJerrycan, onUpdateSave, setGameState, triggerCashToast]
  );

  const handleChargeEvWithSolarGen = useCallback(
    (mode: 'SOLAR_GEN' | 'BUY_AND_CHARGE' | 'GRID_BOOST' = 'SOLAR_GEN'): boolean => {
      const snap = gameStateRef.current;
      if (!isElectricVehicleId(snap.bus.id)) {
        addFeedMessage('⛽ Petrol vehicle uses fuel pumps or jerrycans, not EV Solar Gen.');
        return false;
      }
      if (simRef.current.fuel >= 99) {
        addFeedMessage('🔋 EV battery is already 100% charged!');
        return false;
      }

      const hasSolar = Boolean(solarPackageId || hasPortableSolarGen);
      if (!hasSolar && mode === 'SOLAR_GEN') {
        if (onBuyPortableSolarGen && (snap.walletNaira + (snap.bankBalanceNaira ?? 0)) >= PORTABLE_SOLAR_GEN_PRICE) {
          const ok = onBuyPortableSolarGen();
          if (!ok) return false;
        } else {
          addFeedMessage(
            `☀️ Need Portable EV Solar Gen Kit (₦${PORTABLE_SOLAR_GEN_PRICE.toLocaleString()}) or Home SolarFirst package to solar-charge anywhere!`
          );
          return false;
        }
      } else if (!hasSolar && mode === 'BUY_AND_CHARGE') {
        const ok = onBuyPortableSolarGen?.();
        if (!ok) return false;
      } else if (mode === 'GRID_BOOST') {
        const boostCost = 1500;
        if (snap.walletNaira < boostCost) {
          addFeedMessage(`⚠️ Need ₦${boostCost.toLocaleString()} cash for roadside EV boost!`);
          return false;
        }
        const nextW = snap.walletNaira - boostCost;
        fuelAndRepairsCostRef.current += boostCost;
        gameStateRef.current = { ...snap, walletNaira: nextW };
        onUpdateSave?.({ walletNaira: nextW });
        setGameState((prev) => ({ ...prev, walletNaira: Math.max(0, prev.walletNaira - boostCost) }));
      }

      const gain = mode === 'GRID_BOOST' ? 28 : solarPackageId ? 85 : 65;
      const nextCharge = Math.min(100, Math.round(simRef.current.fuel + gain));
      simRef.current.fuel = nextCharge;
      setHudFuel(nextCharge);
      soundEngine.playUpgradeChime();
      onChargeEvWithSolar?.(nextCharge);
      gameStateRef.current = {
        ...gameStateRef.current,
        bus: { ...gameStateRef.current.bus, fuelPercent: nextCharge },
      };
      setGameState((prev) => ({
        ...prev,
        bus: { ...prev.bus, fuelPercent: nextCharge },
      }));
      triggerCashToast(
        0,
        mode === 'GRID_BOOST'
          ? `⚡ +${gain}% Fast Boost (${nextCharge}%)`
          : `☀️ Solar Charged EV to ${nextCharge}% (₦0 FREE)`
      );
      addFeedMessage(
        mode === 'GRID_BOOST'
          ? `⚡ ROADSIDE FAST BOOST: EV battery charged to ${nextCharge}% (-₦1,500)!`
          : `☀️ SOLAR GEN CHARGED EV: ${solarPackageId ? 'Home SolarFirst Inverter' : 'Portable EV Solar Gen'} topped battery up to ${nextCharge}% (₦0 fuel cost)!`
      );
      return true;
    },
    [
      solarPackageId,
      hasPortableSolarGen,
      onBuyPortableSolarGen,
      onChargeEvWithSolar,
      onUpdateSave,
      setGameState,
      addFeedMessage,
      triggerCashToast,
    ]
  );

  const syncLivePositionToGameStateBeforeDealer = useCallback(() => {
    const liveDist = Math.max(0, simRef.current.distanceTraveled || 0);
    gameStateRef.current = {
      ...gameStateRef.current,
      distanceTraveledMeters: liveDist,
    };
    setGameState((prev) => ({
      ...prev,
      distanceTraveledMeters: liveDist,
    }));
  }, [setGameState]);

  const handleStartPourJerrycan = useCallback(
    (jerrycanId?: string): boolean => {
      if (isElectricVehicleId(gameStateRef.current.bus.id)) {
        triggerCashToast(0, '🔋 EV uses Solar Charge, not petrol!');
        addFeedMessage('⚡ ELECTRIC VEHICLE: Never pour petrol into an EV! Use your EV Solar Gen or pull into an EV Solar Bay.');
        return false;
      }
      if (isPouringJerrycanRef.current) return false;
      let justSteppedOut = false;
      if (!simRef.current.isSteppedDown) {
        if (simRef.current.speed > 12) {
          triggerCashToast(0, '🛑 Stop vehicle first to pour fuel!');
          addFeedMessage('⚠️ SLOW DOWN FIRST: Pull over and brake below 12 km/h to step out and pour your Jerrycan.');
          return false;
        }
        toggleStepDown();
        justSteppedOut = true;
      }
      if (!justSteppedOut) {
        const entities = engineRef.current?.getNearbyServiceEntities();
        if (entities && !entities.nearbyVehicleFuelCap) {
          triggerCashToast(0, '⛽ Walk to the red Fuel Cap on your vehicle!');
          addFeedMessage(
            '⚠️ STAND BY FUEL CAP: Walk up to the red physical Fuel Cap on the right/curb side of your vehicle to pour your jerrycan.'
          );
          return false;
        }
      }
      const jcs = gameStateRef.current.jerrycans || [];
      const chosen =
        (jerrycanId ? jcs.find((j) => j.id === jerrycanId && j.filledLiters > 0.1) : null) ||
        jcs.find((j) => j.id === gameStateRef.current.selectedJerrycanId && j.filledLiters > 0.1) ||
        jcs.find((j) => j.filledLiters > 0.1);
      if (!chosen) {
        triggerCashToast(0, '⚠️ Need a filled Jerrycan!');
        addFeedMessage('⚠️ No filled Jerrycan carried! Buy/fill one at a Petrol Station pump or roadside black-market hawker.');
        return false;
      }
      const tankCap = getVehicleTankCapacityLiters(gameStateRef.current.bus.id);
      const currentTankLiters = (Math.max(0, Math.min(100, simRef.current.fuel)) / 100) * tankCap;
      const spaceLiters = Math.max(0, tankCap - currentTankLiters);
      if (spaceLiters <= 0.2) {
        addFeedMessage('⛽ Fuel tank is already full!');
        return false;
      }
      const pourLiters = Math.min(chosen.filledLiters, spaceLiters);
      isPouringJerrycanRef.current = true;
      setJerrycanPourProgress(5);
      soundEngine.playSplash();

      if (jerrycanPourIntervalRef.current !== null) {
        window.clearInterval(jerrycanPourIntervalRef.current);
      }
      let progress = 5;
      const iv = window.setInterval(() => {
        progress += 15;
        setJerrycanPourProgress(Math.min(100, progress));
        if (progress >= 100) {
          window.clearInterval(iv);
          if (jerrycanPourIntervalRef.current === iv) {
            jerrycanPourIntervalRef.current = null;
          }
          isPouringJerrycanRef.current = false;
          setJerrycanPourProgress(null);

          const pctAdded = (pourLiters / tankCap) * 100;
          const nextFuel = Math.min(100, simRef.current.fuel + pctAdded);
          simRef.current.fuel = nextFuel;
          setHudFuel(Math.round(nextFuel));

          const snap = gameStateRef.current;
          const nextJcs = (snap.jerrycans || []).map((jc) =>
            jc.id === chosen.id
              ? { ...jc, filledLiters: Math.max(0, Number((jc.filledLiters - pourLiters).toFixed(1))) }
              : jc
          );
          const roundedFuel = Math.round(nextFuel);
          gameStateRef.current = {
            ...snap,
            jerrycans: nextJcs,
            bus: { ...snap.bus, fuelPercent: roundedFuel },
          };
          onUpdateSave?.({ jerrycans: nextJcs });
          setGameState((prev) => ({
            ...prev,
            jerrycans: (prev.jerrycans || []).map((jc) =>
              jc.id === chosen.id
                ? { ...jc, filledLiters: Math.max(0, Number((jc.filledLiters - pourLiters).toFixed(1))) }
                : jc
            ),
            bus: { ...prev.bus, fuelPercent: roundedFuel },
          }));
          soundEngine.playCoin();
          triggerCashToast(
            0,
            `⛽ Poured +${pourLiters.toFixed(1)}L (${litersToGallons(pourLiters).toFixed(2)} gal) into tank!`
          );
          addFeedMessage(
            `⛽ POURED FROM JERRYCAN: Transferred +${pourLiters.toFixed(1)}L (${litersToGallons(pourLiters).toFixed(2)} gal) into ${gameStateRef.current.bus.name}!`
          );
        }
      }, 220);
      jerrycanPourIntervalRef.current = iv;
      return true;
    },
    [addFeedMessage, onUpdateSave, setGameState, triggerCashToast, toggleStepDown]
  );

  useEffect(() => {
    if (!pourJerrycanSignal || pourJerrycanSignal.nonce <= 0) return;
    if (lastPourSignalNonceRef.current === pourJerrycanSignal.nonce) return;
    lastPourSignalNonceRef.current = pourJerrycanSignal.nonce;
    handleStartPourJerrycan(pourJerrycanSignal.id);
  }, [pourJerrycanSignal, handleStartPourJerrycan]);

  const executeCrimeDropAction = useCallback(
    (drop: {
      id: string;
      kind: 'ERRAND' | 'SUPPLIER_DROP' | 'DARKWEB_CUSTOMER';
      subType?: CrimeTargetSubType;
      label: string;
    }) => {
      const activeBusId = gameStateRef.current.bus.id;
      const resolvedSubType =
        drop.subType ||
        (activeCrimeTargetRef.current?.id === drop.id ? activeCrimeTargetRef.current.subType : undefined);

      if (resolvedSubType === 'OSHODI_COURIER_PICKUP') {
        onPickupOshodiCourierRef.current?.();
        soundEngine.playUpgradeChime();
      } else if (resolvedSubType === 'OSHODI_COURIER_DELIVER') {
        onCompleteOshodiCourierRef.current?.();
        soundEngine.playCoin();
      } else if (resolvedSubType === 'ERRAND_PICKUP_OSHODI') {
        onPickupSupplierErrandOshodiRef.current?.();
        soundEngine.playUpgradeChime();
      } else if (drop.kind === 'ERRAND') {
        onCompleteSupplierErrandRef.current?.();
        soundEngine.playCoin();
      } else if (drop.kind === 'SUPPLIER_DROP') {
        const ok = onRetrieveSupplierDropRef.current?.(activeBusId);
        if (ok) soundEngine.playUpgradeChime();
      } else if (drop.kind === 'DARKWEB_CUSTOMER') {
        const ok = onCompleteDarkwebDeliveryRef.current?.(drop.id, activeBusId);
        if (ok) soundEngine.playCoin();
      }
    },
    []
  );

  // Roadside Tow Service Execution
  useEffect(() => {
    if (!towRequest) return;
    setTowOverlayText(`🚛 Dispatching Flatbed Tow Truck to ${towRequest.destName}...`);
    const timer = window.setTimeout(() => {
      if (engineRef.current) {
        const res = engineRef.current.towPlayerVehicleToDestination(towRequest.destType);
        simRef.current.distanceTraveled = res.z;
        simRef.current.laneOffset = res.x;
        simRef.current.speed = 0;
        simRef.current.headingYaw = 0;
        simRef.current.isSteppedDown = false;
        setIsSteppedDown(false);
        setCurrentDist(res.z);
      }

      const snap = gameStateRef.current;
      const payFromWallet = snap.walletNaira >= towRequest.feeNaira;
      const nextWallet = payFromWallet ? snap.walletNaira - towRequest.feeNaira : snap.walletNaira;
      const nextBank = payFromWallet
        ? snap.bankBalanceNaira
        : Math.max(0, (snap.bankBalanceNaira || 0) - towRequest.feeNaira);
      gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
      onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
      setGameState((prev) => {
        const payW = prev.walletNaira >= towRequest.feeNaira;
        return {
          ...prev,
          walletNaira: payW ? prev.walletNaira - towRequest.feeNaira : prev.walletNaira,
          bankBalanceNaira: payW
            ? prev.bankBalanceNaira
            : Math.max(0, (prev.bankBalanceNaira || 0) - towRequest.feeNaira),
        };
      });

      triggerCashToast(-towRequest.feeNaira, `🚛 Towed to ${towRequest.destName}`);
      addFeedMessage(`🚛 TOW COMPLETE: Safely dropped at ${towRequest.destName} (Fee: ₦${towRequest.feeNaira.toLocaleString()}).`);
      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: `roadside-tow-${towRequest.destType}`,
          category: 'CRIME & TRAFFIC',
          statusBadge: 'SPOTTED',
          location: towRequest.destName,
          title: `Flatbed tow truck hauls stranded ${gameStateRef.current.bus.name} into ${towRequest.destName}!`,
          content: `Commuters stared as an emergency flatbed towed a Lagos commercial ride straight to ${towRequest.destName}. Owner reportedly coughed out ₦${towRequest.feeNaira.toLocaleString()} on the spot to get back on the road.`,
          comments: [
            { user: '@lagos_tow_watch', text: '₦' + towRequest.feeNaira.toLocaleString() + ' tow bill no be beans! Check fuel & health early!' },
          ],
          baseLikes: 1490,
        },
        60000
      );
      setTowOverlayText(null);
      onTowComplete?.();
    }, 1150);

    return () => window.clearTimeout(timer);
  }, [towRequest, addFeedMessage, onTowComplete, onUpdateSave, setGameState, triggerCashToast]);

  // Bokuaa, Yokoya Bukka & Roadside Shop Purchase (supports Pocket Cash + Bank Balance fallback, Eat Now or Bag, & Multi-Piece Packs)
  const handleBuyShopItem = (
    item: {
      id: string;
      inventoryItemId?: string;
      packQuantity?: number;
      name: string;
      price: number;
      icon: string;
      description: string;
      category: any;
      hunger?: number;
      energy?: number;
      fun?: number;
    },
    consumeImmediately: boolean = false
  ) => {
    const snap = gameStateRef.current;
    const bankBal = snap.bankBalanceNaira ?? 0;
    const totalAvailable = snap.walletNaira + bankBal;
    if (totalAvailable < item.price) {
      addFeedMessage(`⚠️ Need ₦${item.price.toLocaleString()} (Cash + Bank) to buy ${item.name}!`);
      triggerCashToast(0, `Need ₦${item.price.toLocaleString()} to buy ${item.name}`);
      return;
    }
    const fromWallet = Math.min(snap.walletNaira, item.price);
    const fromBank = item.price - fromWallet;
    const nextWallet = snap.walletNaira - fromWallet;
    const nextBank = bankBal - fromBank;
    const targetInvId = item.inventoryItemId || item.id;
    const unitsAdded = Math.max(1, item.packQuantity ?? 1);
    const nextBoosts = targetInvId === 'item-boost-canister' ? (snap.boostCanisters ?? 0) + unitsAdded : snap.boostCanisters;

    const currNeeds = snap.needs || { hunger: 100, energy: 100, fun: 100, social: 100, hygiene: 100, bladder: 100 };
    const shouldEatNow = consumeImmediately && (item.category === 'MEAL' || item.category === 'GROCERY');
    const hungerGain = item.hunger ?? (item.category === 'MEAL' ? 42 : 35);
    const energyGain = item.energy ?? (item.category === 'MEAL' ? 22 : 14);
    const funGain = item.fun ?? 10;
    const nextNeeds = shouldEatNow
      ? {
          ...currNeeds,
          hunger: Math.min(100, currNeeds.hunger + hungerGain),
          energy: Math.min(100, currNeeds.energy + energyGain),
          fun: Math.min(100, currNeeds.fun + funGain),
        }
      : currNeeds;

    const isDirectAcInstall = consumeImmediately && targetInvId === 'item-ac-compressor';
    if (isDirectAcInstall) {
      const busIdNow = snap.bus.id;
      const specNow = DEALERSHIP_VEHICLE_MAP[busIdNow];
      if (specNow && specNow.hasAC === false) {
        addFeedMessage(`🌡️ ${snap.bus.name} has no factory AC system for an AC compressor.`);
        return;
      }
      gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
      soundEngine.playUpgradeChime();
      onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank }));
      acLiveHealthRef.current[busIdNow] = 100;
      onUpdateAcCompressorHealthRef.current?.(busIdNow, 100, false);
      appendFinanceLog({
        title: `Ladipo AC Compressor (${snap.bus.name})`,
        amount: item.price,
        kind: 'DEBIT',
        category: 'VEHICLE',
      });
      triggerCashToast(-item.price, `❄️ AC Compressor 100% (-₦${item.price.toLocaleString()})`);
      addFeedMessage(`❄️✅ BRAND-NEW AC COMPRESSOR INSTALLED: ${snap.bus.name} AC restored to 100%!`);
      return;
    }

    const isDirectPowerBank = targetInvId === 'item-power-bank';
    if (isDirectPowerBank) {
      gameStateRef.current = {
        ...snap,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasPowerBank: true,
        powerBankPercent: 100,
      };
      soundEngine.playUpgradeChime();
      onUpdateSave?.({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasPowerBank: true,
        powerBankPercent: 100,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasPowerBank: true,
        powerBankPercent: 100,
      }));
      appendFinanceLog({
        title: `20,000mAh Power Bank`,
        amount: item.price,
        kind: 'DEBIT',
        category: 'SHOP',
      });
      triggerCashToast(-item.price, `🔋 Power Bank 100% (-₦${item.price.toLocaleString()})`);
      addFeedMessage(`🔋 BOUGHT 20,000mAh POWER BANK! Open Phone anytime during NEPA blackouts to recharge.`);
      return;
    }

    const bagQtyToAdd = shouldEatNow ? Math.max(0, unitsAdded - 1) : unitsAdded;
    const isIndomieTarget = targetInvId === 'item-indomie';
    const canonicalIng = STOVE_INGREDIENTS[targetInvId];
    const currentDay = Math.max(1, snap.dayNumber || 1);
    const isCookedMealItem =
      item.category === 'MEAL' && !isShelfStableDrinkOrPackaged(targetInvId, item.name);

    const invItemName = isIndomieTarget
      ? 'Indomie Noodles'
      : canonicalIng
      ? canonicalIng.name
      : item.name;
    const invItemIcon = isIndomieTarget ? '🍜' : canonicalIng ? canonicalIng.icon : item.icon;
    const invItemDesc = isIndomieTarget
      ? 'Pick how many pieces to eat or cook anytime. 1 piece gives +15 Energy & +12 Hunger.'
      : item.description;
    const invItemEffect = isIndomieTarget
      ? '+15 Energy · +12 Hunger per pc'
      : item.category === 'MEAL'
      ? `+${hungerGain} Hunger · +${energyGain} Energy${isCookedMealItem ? ' · Spoils in 3d' : ''}`
      : item.category === 'GROCERY'
      ? canonicalIng
        ? 'Stove cooking ingredient (Store in Cupboard/Fridge)'
        : '+35 Hunger (Eat or Store)'
      : 'Vehicle part';

    const baseTemplate = {
      id: targetInvId,
      name: invItemName,
      category: item.category,
      icon: invItemIcon,
      description: invItemDesc,
      effect: invItemEffect,
      ...(item.category === 'MEAL' || item.category === 'GROCERY'
        ? { hungerGain, energyGain, funGain }
        : {}),
    };
    const finalTemplate = isCookedMealItem
      ? stampCookedFoodFields(baseTemplate, currentDay)
      : baseTemplate;
    const storedItemId = finalTemplate.id;

    const curBagUsed = getBagTotalItems(
      snap.inventory,
      drugInventoryRef.current || {},
      kushGramsRef.current ?? 0
    );
    const bagFree = Math.max(0, BAG_MAX_ITEMS - curBagUsed);
    const putInBagQty = Math.min(bagQtyToAdd, bagFree);
    const overflowToHomeQty = Math.max(0, bagQtyToAdd - putInBagQty);
    let updatedHomeBoxes = homeStorageBoxesRef.current || [];
    if (overflowToHomeQty > 0) {
      const homeFree = getTotalHomeStorageFree(updatedHomeBoxes);
      if (homeFree < overflowToHomeQty) {
        addFeedMessage(
          `🎒 BAG FULL (${curBagUsed}/${BAG_MAX_ITEMS}): Need ${bagQtyToAdd} slots for ${item.name}. Buy a ₦500k Home 3D Storage Box (100 cap) or clear Bag items!`
        );
        triggerCashToast(0, `Bag full (${curBagUsed}/${BAG_MAX_ITEMS})`);
        return;
      }
      updatedHomeBoxes = depositIntoHomeBoxes(
        updatedHomeBoxes,
        {
          ...finalTemplate,
          quantity: overflowToHomeQty,
        },
        overflowToHomeQty
      ).updatedBoxes;
      homeStorageBoxesRef.current = updatedHomeBoxes;
    }

    const applyInventoryAdd = (inv: typeof snap.inventory) => {
      if (putInBagQty <= 0) return inv;
      const existing = inv.find((i) => i.id === storedItemId);
      if (existing) {
        return inv.map((i) => (i.id === storedItemId ? { ...i, quantity: i.quantity + putInBagQty } : i));
      }
      return [
        ...inv,
        {
          ...finalTemplate,
          quantity: putInBagQty,
        },
      ];
    };

    const nextInv = applyInventoryAdd(snap.inventory);

    gameStateRef.current = {
      ...snap,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      boostCanisters: nextBoosts,
      needs: nextNeeds,
      inventory: nextInv,
    };
    soundEngine.playCoin();
    triggerCashToast(-item.price, `-₦${item.price.toLocaleString()} ${item.name}`);
    onUpdateSave?.({
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      boostCanisters: nextBoosts,
      bagInventory: nextInv,
      ...(overflowToHomeQty > 0 ? { homeStorageBoxes: updatedHomeBoxes } : {}),
      ...(shouldEatNow ? { needs: nextNeeds } : {}),
    });
    if (targetInvId === 'item-boost-canister') {
      useDanfoStore.getState().buyBoostCanisters(unitsAdded, item.price);
    }
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      boostCanisters: nextBoosts,
      needs: nextNeeds,
      inventory: applyInventoryAdd(prev.inventory),
    }));
    appendFinanceLog({
      title: `Shop Purchase: ${item.name}`,
      amount: item.price,
      kind: 'DEBIT',
      category: 'SHOP',
    });
    triggerCashToast(
      -item.price,
      shouldEatNow
        ? `${item.icon} Ate ${item.name} (-₦${item.price.toLocaleString()})`
        : `${invItemIcon} +${bagQtyToAdd}pc ${invItemName} (-₦${item.price.toLocaleString()})`
    );
    addFeedMessage(
      shouldEatNow
        ? `🍞 BOUGHT & ATE ${item.name} (-₦${item.price.toLocaleString()}${fromBank > 0 ? ' via POS/Bank' : ''})! Hunger & Energy boosted!`
        : overflowToHomeQty > 0
        ? `🛍️ BOUGHT ${item.name}: +${putInBagQty} in Bag & +${overflowToHomeQty} sent to Home 3D Storage Box (-₦${item.price.toLocaleString()})!`
        : `🛍️ BOUGHT ${item.name} (+${putInBagQty} pcs ${invItemName} in Bag): ₦${item.price.toLocaleString()} paid${fromBank > 0 ? ' (Cash + Bank POS)' : ''}!`
    );
  };

  const handleHorn = useCallback(() => {
    soundEngine.unlockAudio();
    const vehicleId = gameStateRef.current.bus.id;
    const isMusical = gameState.bus.upgrades.musicalHorn;
    soundEngine.playHorn(isMusical, vehicleId);
    engineRef.current?.triggerHornPanic();
    addFeedMessage(
      isMusical
        ? '🎶 3-TONE FANFARE: Pon-Pon-Pon!'
        : isElectricVehicleId(vehicleId)
        ? '🔔 EV CHIME: Soft electric horn!'
        : isThreeWheelerId(vehicleId)
        ? '🛵 KEKE HORN: Peep-Peep!'
        : '📯 HORN: PON-PON!'
    );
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

  const handleUseMobileToilet = useCallback(
    (wc: { name: string; feeNaira: number }, isFreeLoungeRestroom: boolean = false) => {
      const snap = gameStateRef.current;
      const actualFee = isFreeLoungeRestroom || snap.walletNaira < wc.feeNaira ? 0 : wc.feeNaira;
      const nextWallet = Math.max(0, snap.walletNaira - actualFee);
      const nextNeeds = {
        ...snap.needs,
        bladder: 100,
        hygiene: Math.min(100, (snap.needs?.hygiene ?? 75) + (isFreeLoungeRestroom ? 12 : 15)),
      };
      gameStateRef.current = { ...snap, walletNaira: nextWallet, needs: nextNeeds };
      onUpdateSave?.({ walletNaira: nextWallet, needs: nextNeeds });
      setGameState((prev) => ({
        ...prev,
        walletNaira: Math.max(0, prev.walletNaira - actualFee),
        needs: {
          ...prev.needs,
          bladder: 100,
          hygiene: Math.min(100, (prev.needs?.hygiene ?? 75) + (isFreeLoungeRestroom ? 12 : 15)),
        },
      }));
      soundEngine.playSplash();
      if (actualFee > 0) {
        soundEngine.playCoin();
        triggerCashToast(-actualFee, `🚽 ${wc.name} · Bladder 100%`);
        addFeedMessage(`🚽 ${wc.name}: Relieved bladder (100%) & washed hands (+15% Hygiene, -₦${actualFee}).`);
      } else {
        triggerCashToast(0, `🚽 ${isFreeLoungeRestroom ? 'Lounge Restroom' : 'Emergency Relief'} · Bladder 100%`);
        addFeedMessage(`🚽 ${wc.name}: Bladder restored to 100% & hands washed!`);
      }
    },
    [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]
  );

  const handleUseMobileToiletRef = useRef(handleUseMobileToilet);
  useEffect(() => {
    handleUseMobileToiletRef.current = handleUseMobileToilet;
  }, [handleUseMobileToilet]);

  const handleLoungeOrder = useCallback(
    (item: LoungeMenuItem) => {
      const snap = gameStateRef.current;
      if (snap.walletNaira < item.priceNaira) {
        addFeedMessage(`⚠️ Need ₦${item.priceNaira.toLocaleString()} pocket cash for ${item.name}!`);
        return;
      }
      const nextWallet = snap.walletNaira - item.priceNaira;
      const curr = snap.needs;
      const nextNeeds = {
        ...curr,
        hunger: Math.max(0, Math.min(100, curr.hunger + (item.effects.hunger || 0))),
        energy: Math.max(0, Math.min(100, curr.energy + (item.effects.energy || 0))),
        fun: Math.max(0, Math.min(100, curr.fun + (item.effects.fun || 0))),
        social: Math.max(0, Math.min(100, curr.social + (item.effects.social || 0))),
        hygiene: Math.max(0, Math.min(100, curr.hygiene + (item.effects.hygiene || 0))),
        bladder:
          typeof item.effects.setBladderTo === 'number'
            ? item.effects.setBladderTo
            : Math.max(0, Math.min(100, curr.bladder + (item.effects.bladder || 0))),
      };
      gameStateRef.current = { ...snap, walletNaira: nextWallet, needs: nextNeeds };
      onUpdateSave?.({ walletNaira: nextWallet, needs: nextNeeds });
      setGameState((prev) => ({
        ...prev,
        walletNaira: Math.max(0, prev.walletNaira - item.priceNaira),
        needs: nextNeeds,
      }));
      soundEngine.playCoin();
      if (item.category === 'PALM_WINE' || item.category === 'BEER') {
        soundEngine.playSplash();
        const nowMs = Date.now();
        const baseUntil = Math.max(nowMs, drunkUntilRef.current);
        drunkUntilRef.current = Math.min(nowMs + 120_000, baseUntil + 45_000);
        setIsDrunk(true);
        addFeedMessage('🍺 DRUNK! Steering inverted (Left ↔ Right) & +40% speed until it wears off!');
      }
      triggerCashToast(-item.priceNaira, `${item.icon} ${item.name}`);
      addFeedMessage(`🌴 LOUNGE BAR: Enjoyed ${item.name} (-₦${item.priceNaira.toLocaleString()}) · ${item.effectSummary}`);
    },
    [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]
  );

  const handleLoungeHangoutFree = useCallback(() => {
    const snap = gameStateRef.current;
    const curr = snap.needs;
    const nextNeeds = {
      ...curr,
      fun: Math.min(100, curr.fun + 18),
      social: Math.min(100, curr.social + 22),
    };
    gameStateRef.current = { ...snap, needs: nextNeeds };
    onUpdateSave?.({ needs: nextNeeds });
    setGameState((prev) => ({ ...prev, needs: nextNeeds }));
    soundEngine.playCoin();
    triggerCashToast(0, '🎶 Vibing at Lounge (+18 Fun · +22 Social)');
    addFeedMessage("🌴 OBA'S LOUNGE: Chilled to Afrobeat tunes & shared street stories with crew (+18 Fun, +22 Social)!");
  }, [addFeedMessage, onUpdateSave, setGameState, triggerCashToast]);

  const closeAllVenueModals = useCallback(() => {
    agencyAutoEnterCooldownRef.current = Date.now() + 8000;
    houseAutoEnterCooldownRef.current = Date.now() + 6000;
    walkJoyRef.current.x = 0;
    walkJoyRef.current.y = 0;
    setWalkJoyVisual({ x: 0, y: 0 });
    inputsRef.current.gas = false;
    inputsRef.current.brake = false;
    inputsRef.current.steerLeft = false;
    inputsRef.current.steerRight = false;
    setIsGasPressed(false);
    setIsBrakePressed(false);
    setSelectedShopModal(null);
    setActiveOffice2DModal(null);
    setActiveBusiness2DModal(null);
    setActiveMarketVendor(null);
    setActiveBlackMarketVendor(null);
    setActiveNpc(null);
    setActiveNamedNpc(null);
    setIsGasModalOpen(false);
    setIsMechanicModalOpen(false);
    setIsPoliceModalOpen(false);
    setIsLoungeOpen(false);
    setIsHousingAgencyOpen(false);
    setIsCivilRegistryOpen(false);
    setIsApapaPortOpen(false);
    setIsNachoExportOpen(false);
    setActiveRamazonOffloadHub(null);
    setIsAlabaMarketOpen(false);
    setActiveAlabaBuyerHub(null);
    setIsCustomCarShopOpen(false);
    setIsUnilagModalOpen(false);
    setIsComputerVillageRepairOpen(false);
    setActiveHotel2DId(null);
    setActiveGarageModal(null);
    setIsHomeParkingOpen(false);
    setActiveTrainStation(null);
    setActiveAiTransitBoard(null);
    setIsCowryCardModalOpen(false);
    setAiTransitStopSearch('');
    setActiveEyeGym(null);
    engineRef.current?.setGymWorkoutMode(null);
    if (isBoutiqueOpenRef.current) {
      setIsBoutiqueOpen(false);
      setPreviewOutfitId(null);
      previewOutfitIdRef.current = null;
      engineRef.current?.setPlayerOutfit(equippedOutfitId);
    }
    engineRef.current?.stepClearOfVenue();
  }, [equippedOutfitId]);

  // Keyboard controls (Supports Driving Mode, Engine Toggle 'E'/'K', Overtake Boost 'Shift', and Walk Mode 'F')
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllVenueModals();
        return;
      }
      const activeTarget = e.target as HTMLElement | null;
      const activeTag = activeTarget?.tagName;
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        activeTarget?.isContentEditable ||
        hideDrivingHudRef.current
      ) {
        return;
      }
      // Key 'E' interacts with nearby NPCs when in Walk Mode, or toggles Engine / Walk Mode when driving
      if (e.key === 'e' || e.key === 'E') {
        if (simRef.current.isSteppedDown) {
          const target = walkInteractTargetRef.current;
          if (target?.type === 'BANK') {
            onOpenPosOrBank?.('BANK_HALL', true);
            return;
          } else if (target?.type === 'POS_LADY') {
            if (storyQuestStepRef.current === 'SIM_UMBRELLA') {
              setIsSimRegModalOpen(true);
            } else {
              onOpenPosOrBank?.('POS_KIOSK', false);
            }
            return;
          } else if (target?.type === 'GAS') {
            onEncounterNpc?.('attendant_' + (target.data?.id || 'gas'));
            setIsGasModalOpen(true);
            return;
          } else if (target?.type === 'MECHANIC') {
            onEncounterNpc?.('mechanic_' + (target.data?.id || 'baba'));
            setIsMechanicModalOpen(true);
            return;
          } else if (target?.type === 'MARKET_VENDOR') {
            onEncounterNpc?.(target.data?.id || 'vendor_street');
            setActiveMarketVendor(target.data);
            return;
          } else if (target?.type === 'NAMED_NPC' && target.data) {
            onEncounterNpc?.(target.data.id);
            setActiveNamedNpc(target.data);
            return;
          } else if (target?.type === 'SPAWNED_DANFO') {
            onBoardSpawnedDanfo?.();
            return;
          } else if (target?.type === 'DEALERSHIP') {
            syncLivePositionToGameStateBeforeDealer();
            onOpenDealership?.(target.data?.id);
            return;
          } else if (target?.type === 'APAPA_PORT') {
            setIsApapaPortOpen(true);
            return;
          } else if (target?.type === 'NACHO_EXPORT') {
            setIsNachoExportOpen(true);
            return;
          } else if (target?.type === 'HOTEL' && target.data?.id) {
            setActiveHotel2DId(target.data.id);
            return;
          } else if (target?.type === 'GARAGE' && target.data) {
            setActiveGarageModal(target.data);
            return;
          } else if (target?.type === 'EV_SOLAR_CHARGE') {
            handleChargeEvWithSolarGen('SOLAR_GEN');
            return;
          } else if (target?.type === 'FUEL_CAP') {
            const nearbyPump = engineRef.current?.getNearbyServiceEntities()?.nearbyFuelPump;
            const canPourReady = target.data?.fuelStatus === 'READY';
            if (!canPourReady && nearbyPump) {
              const emptyCan = (gameStateRef.current.jerrycans || []).find((j) => j.filledLiters < j.capacityLiters - 0.1);
              if (emptyCan) {
                const needed = Number((emptyCan.capacityLiters - emptyCan.filledLiters).toFixed(1));
                const livePrice = getLiveFuelPricePerLiter(nearbyPump.stationId);
                handleFillJerrycan(emptyCan.id, needed, Math.round(needed * livePrice));
              } else {
                setIsGasModalOpen(true);
              }
              return;
            }
            handleStartPourJerrycan();
            return;
          } else if (target?.type === 'FUEL_PUMP') {
            const emptyCan = (gameStateRef.current.jerrycans || []).find((j) => j.filledLiters < j.capacityLiters - 0.1);
            if (emptyCan) {
              const needed = Number((emptyCan.capacityLiters - emptyCan.filledLiters).toFixed(1));
              const livePrice = getLiveFuelPricePerLiter(target.data?.stationId);
              handleFillJerrycan(emptyCan.id, needed, Math.round(needed * livePrice));
            } else {
              setIsGasModalOpen(true);
            }
            return;
          } else if (target?.type === 'BLACK_MARKET_FUEL') {
            setActiveBlackMarketVendor(target.data);
            return;
          } else if (target?.type === 'POLICE_LASTWA') {
            inputsRef.current.gas = false;
            inputsRef.current.brake = false;
            inputsRef.current.steerLeft = false;
            inputsRef.current.steerRight = false;
            setIsGasPressed(false);
            setIsBrakePressed(false);
            setIsPoliceModalOpen(true);
            return;
          } else if (target?.type === 'ROADSIDE_SHOP') {
            setSelectedShopModal(target.data);
            return;
          } else if (target?.type === 'OFFICE') {
            setActiveOffice2DModal(target.data);
            return;
          } else if (target?.type === 'COMPUTER_VILLAGE') {
            const techShop = DEFAULT_ROADSIDE_SHOPS.find((s) => s.id === 'shop-ikeja');
            if (techShop) setSelectedShopModal(techShop);
            return;
          } else if (target?.type === 'BOUTIQUE') {
            setWalkCameraMode('THIRD_PERSON');
            walkCameraModeRef.current = 'THIRD_PERSON';
            setIsBoutiqueOpen(true);
            return;
          } else if (target?.type === 'LOUNGE') {
            setActiveLoungeName(target.name || "Oba's Palm Wine & Chill Lounge");
            setIsLoungeOpen(true);
            return;
          } else if (target?.type === 'MOBILE_TOILET') {
            handleUseMobileToiletRef.current(target.data);
            return;
          } else if (target?.type === 'HOUSE_GEN') {
            onToggleHomeGenerator?.();
            return;
          } else if (target?.type === 'HOUSE') {
            onGoHomeRef.current?.(getShiftSummaryRef.current(), typeof target.data?.tierIndex === 'number' ? target.data.tierIndex : undefined);
            return;
          } else if (target?.type === 'HOUSING_AGENCY') {
            setIsHousingAgencyOpen(true);
            return;
          } else if (target?.type === 'CIVIL_REGISTRY') {
            setIsCivilRegistryOpen(true);
            return;
          } else if (target?.type === 'CRIME_DROP' && target.data) {
            executeCrimeDropAction(target.data);
            return;
          } else if (engineRef.current?.isRidingBeachHorse()) {
            engineRef.current.dismountBeachHorse();
            ridingHorseInfoRef.current = null;
            setRidingHorseInfo(null);
            addFeedMessage('🐎 Dismounted horse on the beach sand.');
            return;
          } else if (target?.type === 'BEACH_HORSE' && target.data) {
            const mounted = engineRef.current?.mountBeachHorse(target.data.id);
            if (mounted) {
              const info = { id: target.data.id, name: target.name, beachName: target.data.beachName };
              ridingHorseInfoRef.current = info;
              setRidingHorseInfo(info);
              addFeedMessage(
                `🐎 Mounted ${target.name} at ${target.data.beachName}! Use WASD/Joystick + Shift/Sprint to gallop — press [E] or [F] to dismount.`
              );
            }
            return;
          } else if (target?.type === 'BLUE_TRAIN_STATION' && target.data) {
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            setActiveTrainStation(target.data);
            return;
          } else if (target?.type === 'AI_TRANSIT' && target.data) {
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            setAiTransitStopSearch('');
            setActiveAiTransitBoard(target.data);
            return;
          } else if (target?.type === 'ATM' && target.data) {
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            onOpenAtmOs?.(target.data.bankLabel || target.name || 'Lagos ATM');
            return;
          } else if (target?.type === 'EYE_FITNESS_GYM' && target.data) {
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            setWalkCameraMode('THIRD_PERSON');
            walkCameraModeRef.current = 'THIRD_PERSON';
            setActiveEyeGym(target.data);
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
      if (e.key === 'h' || e.key === 'H') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && simRef.current.isSteppedDown && nearbyAiTransitPromptRef.current) {
          e.preventDefault();
          walkJoyRef.current.x = 0;
          walkJoyRef.current.y = 0;
          setWalkJoyVisual({ x: 0, y: 0 });
          setAiTransitStopSearch('');
          setActiveAiTransitBoard(nearbyAiTransitPromptRef.current);
          return;
        }
      }
      if (e.key === 'f' || e.key === 'F') {
        if (simRef.current.isSteppedDown && engineRef.current?.isRidingBeachHorse()) {
          engineRef.current.dismountBeachHorse();
          ridingHorseInfoRef.current = null;
          setRidingHorseInfo(null);
          addFeedMessage('🐎 Dismounted horse on the beach sand.');
          return;
        }
        toggleStepDown();
        return;
      }

      if (cameraModeRef.current === 'DRONE') {
        const keyLower = e.key.toLowerCase();
        if (keyLower === 'w' || e.key === 'ArrowUp') {
          e.preventDefault();
          droneKeysRef.current.fwd = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 's' || e.key === 'ArrowDown') {
          e.preventDefault();
          droneKeysRef.current.back = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 'a' || e.key === 'ArrowLeft') {
          e.preventDefault();
          droneKeysRef.current.yawL = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 'd' || e.key === 'ArrowRight') {
          e.preventDefault();
          droneKeysRef.current.yawR = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 'e' || e.key === ' ') {
          e.preventDefault();
          droneKeysRef.current.up = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 'q' || keyLower === 'c') {
          e.preventDefault();
          droneKeysRef.current.down = true;
          syncDroneInputFromKeys();
          return;
        }
        if (keyLower === 'v' || e.key === 'Escape') {
          e.preventDefault();
          cycleCameraMode();
          return;
        }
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
        if (e.key === 'Shift') {
          if ((gameStateRef.current.needs?.energy ?? 100) >= 20) {
            walkSprintRef.current = true;
            setIsWalkSprinting(true);
          } else if (Date.now() - sprintExhaustWarnAtRef.current > 12000) {
            sprintExhaustWarnAtRef.current = Date.now();
            addFeedMessage('😫 LOW ENERGY: Energy is below 20% — eat or rest before sprinting!');
          }
        }
        if (e.key === 'q' || e.key === 'Q') {
          triggerConductorShout();
          onConductorAction('CALLING');
        }
        if (e.key === 'v' || e.key === 'V') cycleCameraMode();
        if (e.key === 'o' || e.key === 'O') toggleDoor();
        if (e.key === 'l' || e.key === 'L') toggleDoorLock();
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
          addFeedMessage(
            isElectricVehicleId(gameStateRef.current.bus.id)
              ? '🔋 BATTERY 0%! Charge your EV with Solar Gen or EV Solar Bay!'
              : '⛽ OUT OF FUEL! Vehicle stalled at 0% — refuel at a Gas Station!'
          );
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
          soundEngine.playStarterDeadClick();
          addFeedMessage('🔑 ENGINE IS OFF! Tap START ENGINE (or press K) first before pressing Gas!');
          return;
        }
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
              ? isElectricVehicleId(gameStateRef.current.bus.id)
                ? '🔋 BATTERY 0%! Charge via Solar Gen!'
                : '⛽ OUT OF FUEL! Tank is empty (0%)!'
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
          inputsRef.current.brake = true;
          setIsBrakePressed(true);
          inputsRef.current.gas = false;
          setIsGasPressed(false);
          if (!e.repeat && simRef.current.speed > 5) {
            soundEngine.playAirBrakeHiss();
          }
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
        const nextVal = !isDashHiddenRef.current;
        isDashHiddenRef.current = nextVal;
        setIsDashHidden(nextVal);
        addFeedMessage(nextVal ? '👁️ HUD MODE: Clean Windshield View' : '🎛️ DASHBOARD RESTORED');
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
      if (e.key === 'l' || e.key === 'L') toggleDoorLock();
      if (e.key === 'v' || e.key === 'V') cycleCameraMode();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (cameraModeRef.current === 'DRONE') {
        const keyLower = e.key.toLowerCase();
        let droneChanged = false;
        if (keyLower === 'w' || e.key === 'ArrowUp') { droneKeysRef.current.fwd = false; droneChanged = true; }
        if (keyLower === 's' || e.key === 'ArrowDown') { droneKeysRef.current.back = false; droneChanged = true; }
        if (keyLower === 'a' || e.key === 'ArrowLeft') { droneKeysRef.current.yawL = false; droneChanged = true; }
        if (keyLower === 'd' || e.key === 'ArrowRight') { droneKeysRef.current.yawR = false; droneChanged = true; }
        if (keyLower === 'e' || e.key === ' ') { droneKeysRef.current.up = false; droneChanged = true; }
        if (keyLower === 'q' || keyLower === 'c') { droneKeysRef.current.down = false; droneChanged = true; }
        if (droneChanged) syncDroneInputFromKeys();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputsRef.current.gas = false;
        setIsGasPressed(false);
        if (walkJoyRef.current.y < 0) {
          walkJoyRef.current.y = 0;
          setWalkJoyVisual((v) => ({ ...v, y: 0 }));
        }
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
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
      if (e.key === 'Shift' && simRef.current.isSteppedDown) {
        walkSprintRef.current = false;
        setIsWalkSprinting(false);
      }
    };

    const onWindowBlur = () => {
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      inputsRef.current.steerLeft = false;
      inputsRef.current.steerRight = false;
      setIsGasPressed(false);
      setIsBrakePressed(false);
      setSteerBtnActive(null);
      walkJoyRef.current.x = 0;
      walkJoyRef.current.y = 0;
      walkJoyRef.current.isDragging = false;
      setWalkJoyVisual({ x: 0, y: 0 });
      walkSprintRef.current = false;
      setIsWalkSprinting(false);
      resetDroneControls();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [handleHorn, triggerConductorShout, onConductorAction, onOpenPhone, onOpenInventory, cycleCameraMode, toggleEngine, toggleDoor, toggleBoot, toggleStepDown, handleCollectFares, triggerOvertakeBoost, resetDroneControls]);

  // Main 60 FPS RequestAnimationFrame Physics Loop
  useEffect(() => {
    let animId: number;
    let isUnmounted = false;
    let lastTime = performance.now();
    let telemetryAcc = 0;
    let zoneCheckAcc = 0.15;
    let boardingTimer = 0;
    let reverseBeepTimer = 0;
    const isAndroidDevice = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

    let loopErrCount = 0;
    let consecutiveLoopErrs = 0;
    let nextRenderDueMs = 0;
    let consecutiveSlowFrames = 0;

    const loop = (currTime: number) => {
      if (isUnmounted) return;
      if (hideDrivingHudRef.current) {
        lastTime = currTime;
        nextRenderDueMs = 0;
        animId = requestAnimationFrame(loop);
        return;
      }
      const targetFps = (GRAPHICS_QUALITY_PRESETS[graphicsQualityRef.current] || GRAPHICS_QUALITY_PRESETS.ULTRA_60FPS).targetFps;
      if (targetFps > 0 && targetFps < 55) {
        const frameBudgetMs = 1000 / targetFps;
        if (nextRenderDueMs === 0 || Math.abs(currTime - nextRenderDueMs) > 250) {
          nextRenderDueMs = currTime;
        }
        if (currTime + 0.75 < nextRenderDueMs) {
          animId = requestAnimationFrame(loop);
          return;
        }
        nextRenderDueMs += frameBudgetMs;
        if (currTime - nextRenderDueMs > frameBudgetMs * 2) {
          nextRenderDueMs = currTime + frameBudgetMs;
        }
      } else {
        nextRenderDueMs = 0;
      }
      try {
      const rawDt = (currTime - lastTime) / 1000;
      const rawFrameMs = rawDt * 1000;
      if (!liteModeRef.current && Number.isFinite(rawFrameMs) && rawFrameMs > 110 && rawFrameMs < 1500) {
        consecutiveSlowFrames++;
        if (consecutiveSlowFrames >= 12) {
          consecutiveSlowFrames = 0;
          setLiteMode(true);
          setLiteNotice('Auto-enabled Lite Mode (Ultra Save) for smoother driving.');
        }
      } else if (rawFrameMs <= 80) {
        consecutiveSlowFrames = 0;
      }
      const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.09) : 0.016;
      lastTime = currTime;
      telemetryAcc += dt;
      zoneCheckAcc += dt;
      if (collisionDamageCooldownRef.current > 0) {
        collisionDamageCooldownRef.current = Math.max(0, collisionDamageCooldownRef.current - dt);
      }
      if (shoutAttractBoostRef.current > 0) {
        shoutAttractBoostRef.current = Math.max(0, shoutAttractBoostRef.current - dt);
      }

      // Passive Fun regeneration while Afrobeat FM Radio is playing and unmuted
      if (afrobeatRadio.isRadioPlaying() && !soundEngine.getIsMuted()) {
        funRegenAccRef.current += dt;
        if (funRegenAccRef.current >= 3.5) {
          funRegenAccRef.current = 0;
          const curNeeds = gameStateRef.current.needs;
          if (curNeeds && curNeeds.fun < 100) {
            const nextNeeds = { ...curNeeds, fun: Math.min(100, curNeeds.fun + 2) };
            gameStateRef.current = { ...gameStateRef.current, needs: nextNeeds };
            needsDirtyRef.current = true;
            setGameStateRef.current((prev) => ({
              ...prev,
              needs: { ...prev.needs, fun: Math.min(100, prev.needs.fun + 2) },
            }));
            const nowSaveMs = Date.now();
            if (nowSaveMs - lastNeedsSaveAtRef.current >= 30000) {
              lastNeedsSaveAtRef.current = nowSaveMs;
              needsDirtyRef.current = false;
              onUpdateSaveRef.current?.({ needs: nextNeeds });
            }
          }
        }
      } else {
        funRegenAccRef.current = 0;
      }

      // Starvation penalty: when Hunger hits 0, steadily drain Energy until player eats!
      const liveNeedsCheck = gameStateRef.current.needs;
      if (liveNeedsCheck && liveNeedsCheck.hunger <= 0 && liveNeedsCheck.energy > 0) {
        hungerEnergyDrainAccRef.current += dt;
        if (hungerEnergyDrainAccRef.current >= 2.5) {
          hungerEnergyDrainAccRef.current = 0;
          const nextEnergy = Math.max(0, liveNeedsCheck.energy - 2);
          const nextNeeds = { ...liveNeedsCheck, energy: nextEnergy };
          gameStateRef.current = { ...gameStateRef.current, needs: nextNeeds };
          needsDirtyRef.current = true;
          setGameStateRef.current((prev) => ({
            ...prev,
            needs: { ...prev.needs, energy: Math.max(0, (prev.needs?.energy ?? 100) - 2) },
          }));
          if (Date.now() - lowEnergyWarnAtRef.current > 15000) {
            lowEnergyWarnAtRef.current = Date.now();
            triggerCashToast(0, '🍽️ Starving! Losing Energy!');
            addFeedMessageRef.current(
              '🍽️ STARVING: Hunger hit 0%! You are losing Energy — eat immediately or you won’t be able to drive properly!'
            );
          }
          const nowSaveMs = Date.now();
          if (nowSaveMs - lastNeedsSaveAtRef.current >= 15000) {
            lastNeedsSaveAtRef.current = nowSaveMs;
            needsDirtyRef.current = false;
            onUpdateSaveRef.current?.({ needs: nextNeeds });
          }
        }
      } else {
        hungerEnergyDrainAccRef.current = 0;
      }

      // Advance live Lagos world clock (+15% faster via shared WORLD_MINUTES_PER_REAL_SECOND)
      worldMinutesRef.current += dt * WORLD_MINUTES_PER_REAL_SECOND;
      if (worldMinutesRef.current >= 1440) {
        worldMinutesRef.current -= 1440;
      }

      const sim = simRef.current;
      const inp = inputsRef.current;
      const currentGameState = gameStateRef.current;
      const isStoryDriveActive = Boolean(currentGameState.tutorialSafehouse?.active);
      const isKekeVehicle = isThreeWheelerId(currentGameState.bus.id);
      const liveWeather = getLagosWeather(currentGameState.dayNumber || 1, worldMinutesRef.current);
      if (
        liveWeather.isRaining !== weatherStateRef.current.isRaining ||
        liveWeather.label !== weatherStateRef.current.label
      ) {
        const wasRaining = weatherStateRef.current.isRaining;
        weatherStateRef.current = liveWeather;
        setWeatherState(liveWeather);
        if (liveWeather.isRaining && !wasRaining) {
          addFeedMessageRef.current(
            liveWeather.label === 'TROPICAL DOWNPOUR'
              ? '⛈️ TROPICAL DOWNPOUR: Heavy rain over Lagos — switch on wipers & allow longer braking distance!'
              : '🌧️ LAGOS SHOWER: Light rain falling — roads are getting slick, mind your braking distance.'
          );
        } else if (!liveWeather.isRaining && wasRaining) {
          addFeedMessageRef.current('🌤️ RAIN CLEARED: Showers stopped and Lagos roads are drying out.');
        }
      } else {
        weatherStateRef.current = liveWeather;
      }
      const activeRainIntensity = liveWeather.isRaining ? liveWeather.rainIntensity : 0;

      // NaN safety guards to prevent physics blowups or crashes over long sessions
      if (!Number.isFinite(sim.speed)) sim.speed = 0;
      if (!Number.isFinite(sim.distanceTraveled)) sim.distanceTraveled = 0;
      if (!Number.isFinite(sim.laneOffset)) {
        sim.laneOffset = sim.distanceTraveled >= 2150 ? 80.0 : 0;
      }
      if (!Number.isFinite(sim.headingYaw)) sim.headingYaw = 0;
      if (!Number.isFinite(sim.fuel)) sim.fuel = 0;
      if (!Number.isFinite(sim.health)) sim.health = 100;

      // 0B. Driver & Conductor Co-Op AI Driver Autopilot (when player is Conductor)
      const coopStateForPilot = useCoopMatchStore.getState();
      const myCoopCrewForPilot =
        coopStateForPilot.snapshot?.crews.find((c) => c.crewId === coopStateForPilot.crewId) ||
        coopStateForPilot.snapshot?.crews[0] ||
        null;
      const isCoopAiDriverActive = Boolean(
        coopStateForPilot.active &&
          coopStateForPilot.snapshot?.matchStatus === 'ACTIVE' &&
          coopStateForPilot.role === 'CONDUCTOR' &&
          (coopStateForPilot.source === 'OFFLINE_AI' || myCoopCrewForPilot?.driverIsAi !== false)
      );

      if (isCoopAiDriverActive) {
        const nowPilotMs = Date.now();
        sim.isSteppedDown = false;
        sim.doorLocked = false;
        sim.doorState = 'OPEN';
        sim.fuel = Math.max(45, sim.fuel);
        sim.health = Math.max(75, sim.health);
        inp.isEngineRunning = true;
        inp.gear = 'D';
        inp.steerLeft = false;
        inp.steerRight = false;

        if (sim.distanceTraveled > 5720) {
          sim.distanceTraveled = 80;
          sim.laneOffset = -10.5;
          coopAiVisitedStopsRef.current.clear();
          const pChassis = engineRef.current?.getPhysicsChassis();
          if (pChassis) {
            pChassis.position.z = 80;
            pChassis.position.x = -10.5;
          }
        }

        const nextCoopStop = COOP_CORRIDOR_STOPS.find(
          (st) =>
            !coopAiVisitedStopsRef.current.has(st.uid) &&
            st.z >= sim.distanceTraveled - 10 &&
            st.z <= sim.distanceTraveled + 62
        );

        if (nowPilotMs < coopAiStopHoldUntilRef.current) {
          inp.gas = false;
          inp.brake = true;
          sim.speed = Math.max(0, sim.speed - 95 * dt);
        } else if (nextCoopStop) {
          const distToBay = nextCoopStop.z - sim.distanceTraveled;
          if (distToBay <= 26) {
            inp.gas = false;
            inp.brake = true;
            if (sim.speed < 4) {
              sim.speed = 0;
              coopAiStopHoldUntilRef.current = nowPilotMs + 4200;
              coopAiVisitedStopsRef.current.add(nextCoopStop.uid);
            }
          } else {
            inp.brake = false;
            inp.gas = sim.speed < 34;
          }
        } else {
          inp.brake = false;
          inp.gas = sim.speed < 54;
        }

        const laneErr = -10.5 - sim.laneOffset;
        const targetSteer = THREE.MathUtils.clamp(laneErr * 12 - sim.headingYaw * 95, -52, 52);
        sim.steeringAngle = THREE.MathUtils.damp(sim.steeringAngle, targetSteer, 7.5, dt);
      } else if (
        coopStateForPilot.active &&
        coopStateForPilot.role === 'CONDUCTOR' &&
        coopStateForPilot.source === 'ONLINE_SOCKET' &&
        myCoopCrewForPilot &&
        !myCoopCrewForPilot.driverIsAi
      ) {
        // Remote human Driver controls the Danfo: mirror their live transform cleanly
        sim.isSteppedDown = false;
        sim.speed = myCoopCrewForPilot.speedKmH;
        sim.laneOffset = THREE.MathUtils.damp(sim.laneOffset, myCoopCrewForPilot.x, 10, dt);
        sim.distanceTraveled = THREE.MathUtils.damp(sim.distanceTraveled, myCoopCrewForPilot.z, 10, dt);
        sim.headingYaw = myCoopCrewForPilot.headingYaw;
        sim.doorLocked = false;
        sim.doorState = myCoopCrewForPilot.doorOpen ? 'OPEN' : 'CLOSED';
        inp.isEngineRunning = true;
        inp.gas = false;
        inp.brake = false;
      }

      // 1. Speed-Adaptive Steering Input & High-Speed Return-to-Center Stability ([-100, 100])
      const steerRate = sim.speed > 140 ? 125 : sim.speed > 95 ? 165 : sim.speed > 55 ? 215 : sim.speed > 25 ? 280 : 340;
      const centerDamp = sim.speed > 110 ? 22.0 : 16.5;
      const isDrunkNow = Date.now() < drunkUntilRef.current;
      if (isDrunkNow !== isDrunk) { setIsDrunk(isDrunkNow); }
      const effSteerLeft = isDrunkNow ? inp.steerRight : inp.steerLeft;
      const effSteerRight = isDrunkNow ? inp.steerLeft : inp.steerRight;
      if (!isCoopAiDriverActive) {
        if (effSteerLeft) {
          sim.steeringAngle = Math.max(-100, sim.steeringAngle - steerRate * dt);
        } else if (effSteerRight) {
          sim.steeringAngle = Math.min(100, sim.steeringAngle + steerRate * dt);
        } else {
          sim.steeringAngle = THREE.MathUtils.damp(sim.steeringAngle, 0, centerDamp, dt);
          if (Math.abs(sim.steeringAngle) < 0.25) sim.steeringAngle = 0;
        }
      }
      const rawSteer = sim.steeringAngle / 100;
      const steerFactor = Math.sign(rawSteer) * Math.pow(Math.abs(rawSteer), 1.05);

      // 2. Acceleration, Overtake Boost & Strict Engine-Off / Fuel / Health Lockout Physics
      if (boostTimerRef.current > 0) {
        boostTimerRef.current = Math.max(0, boostTimerRef.current - dt);
        if (boostTimerRef.current === 0) {
          setIsBoosting(false);
        }
      }
      const curEnergyLvl = currentGameState.needs?.energy ?? 100;
      const curHungerLvl = currentGameState.needs?.hunger ?? 100;
      const lowEnergyRestricted = curEnergyLvl < 20;
      const needsFatigued = lowEnergyRestricted || curHungerLvl <= 10;
      const fatigueMult = curEnergyLvl <= 5 ? 0.14 : curEnergyLvl < 20 ? 0.24 : curHungerLvl <= 10 ? 0.72 : 1.0;
      if (lowEnergyRestricted && inp.gas && Math.abs(sim.speed) > 2 && Date.now() - lowEnergyWarnAtRef.current > 14000) {
        lowEnergyWarnAtRef.current = Date.now();
        triggerCashToast(0, '😫 Too tired to drive fast!');
        addFeedMessageRef.current(
          '😫 LOW ENERGY: Driving is severely restricted until you eat or rest!'
        );
      }
      const boostAddSpeed = boostTimerRef.current > 0 && !needsFatigued ? 38 : 0;
      const boostAccelMult = boostTimerRef.current > 0 && !needsFatigued ? 2.6 : 1.0;
      const inOshodiMarket = engineRef.current ? engineRef.current.isInOshodiMarket() : false;
      const activeShortcutNow = engineRef.current ? engineRef.current.getActiveShortcutInfo() : null;
      const tmbZoneSpeed = engineRef.current ? engineRef.current.getThirdMainlandBridgeZone() : null;
      const curRoadSpeedLimit =
        inOshodiMarket ? 26
        : activeShortcutNow ? 45
        : tmbZoneSpeed?.zone === 'IKOYI_LINK_BRIDGE' ? 65
        : tmbZoneSpeed?.zone === 'BRIDGE_SPAN' || tmbZoneSpeed?.zone === 'OWORONSHOKI_RAMP' ? 80
        : sim.laneOffset >= 45 && sim.distanceTraveled >= 5620 && sim.distanceTraveled <= 7600 ? 70
        : sim.distanceTraveled >= 7600 ? 120
        : 100;
      const isSickSlowCap = Boolean((currentGameState as any).sickness || (currentGameState as any).isSick || (currentGameState.needs?.energy ?? 100) < 30);
      const busTopSpeed = (lowEnergyRestricted || isSickSlowCap || curEnergyLvl < 25) ? Math.min(25, curEnergyLvl <= 8 ? 12 : 25)
        // stricter exhaustion cap applied above
        : Math.max(70, currentGameState.bus.maxSpeed || 85) * fatigueMult * (Date.now() < drunkUntilRef.current ? 1.4 : 1.0);
      const busBaseAccel = Math.max(8, (currentGameState.bus.acceleration || 18) * ((lowEnergyRestricted || curEnergyLvl < 25) ? 0.38 : 1.45));
      const rawMaxForwardSpeed = inOshodiMarket ? Math.min(26, busTopSpeed) : (busTopSpeed + boostAddSpeed);
      const effectiveMaxForwardSpeed = speedLimiterRef.current
        ? Math.min(rawMaxForwardSpeed, curRoadSpeedLimit)
        : activeShortcutNow
        ? Math.min(rawMaxForwardSpeed, 65)
        : rawMaxForwardSpeed;

      const activeVehSpec = DEALERSHIP_VEHICLE_MAP[currentGameState.bus.id];
      const activeVehMaint = vehicleMaintenanceRef.current?.[currentGameState.bus.id];
      const isEvVehicleNow = Boolean(activeVehSpec?.isElectric || isElectricVehicleId(currentGameState.bus.id));
      const engineKnockedNow = Boolean(activeVehMaint?.engineKnocked);
      const lPer100 = isEvVehicleNow ? 4.8 : (activeVehSpec?.fuelLitersPer100km ?? 11);
      const acFuelMult =
        inp.isEngineRunning && sim.fuel > 0 && acActiveRef.current && activeVehSpec?.hasAC !== false && activeVehMaint?.acWorking !== false
          ? 1.18
          : 1.0;
      const fuelConsumeMult = (lPer100 / 11) * acFuelMult;

      if (!inp.isEngineRunning || sim.fuel <= 0 || sim.health <= 0 || engineKnockedNow || sim.isSteppedDown || impoundFineDueRef.current > 0 || activeCheckpointBribeRef.current || activeNdleaEventRef.current || activeNurtwEncounterRef.current) {
        // STRICT ENGINE-OFF / ZERO-FUEL / DEAD-ENGINE / KNOCKED-ENGINE / CHECKPOINT / STEPPED-DOWN LOCKOUT
        if (engineKnockedNow && inp.isEngineRunning) {
          inp.isEngineRunning = false;
          inp.gas = false;
          boostTimerRef.current = 0;
          setIsEngineRunning(false);
          setIsGasPressed(false);
          setIsBoosting(false);
          soundEngine.playStarterDeadClick();
          addFeedMessage('💥 ENGINE KNOCKED OUT! Replace engine at Mechanic or via Car Import → Apapa Port!');
        }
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
          triggerCashToast(
            0,
            isEvVehicleNow ? '🔋 BATTERY 0%! EV Stopped!' : '⛽ OUT OF FUEL! Vehicle Stalled!'
          );
          addFeedMessage(
            isEvVehicleNow
              ? '🔋 BATTERY DEPLETED (0%)! Use your Solar Gen or pull into an EV Solar Bay to recharge!'
              : '⛽ OUT OF FUEL! Your fuel finished and the vehicle has stopped!'
          );
          const stallStreet = engineRef.current?.getStreetTelemetry()?.currentStreetName || 'Lagos Expressway';
          useDanfoStore.getState().pushTundaPost(
            {
              eventKey: 'fuel-stall',
              category: isEvVehicleNow ? 'STREET GIST' : 'FUEL WATCH',
              statusBadge: 'SPOTTED',
              location: stallStreet,
              title: isEvVehicleNow
                ? `Electric ${currentGameState.bus.name} hits 0% battery on ${stallStreet} — deploying solar charger!`
                : `Commercial ${currentGameState.bus.name} dries out on ${stallStreet} — passengers stranded!`,
              content: isEvVehicleNow
                ? `Commuters watched an electric ${currentGameState.bus.name} coast to a quiet stop on ${stallStreet} after battery hit 0%.`
                : `Traffic slowed behind a dead-stopped ${currentGameState.bus.name} after its tank hit 0% along ${stallStreet}. Driver is scrambling for a jerrycan or roadside tow.`,
              comments: [
                {
                  user: isEvVehicleNow ? '@lagos_ev_club' : '@jerrycan_king',
                  text: isEvVehicleNow
                    ? 'Always keep Portable Solar Gen in the frunk for emergency Lagos hold-ups!'
                    : 'Always keep spare fuel for trunk before expressway hold-up catch you!',
                },
              ],
              baseLikes: 1120,
            },
            90000
          );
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
        // Idle fuel consumption (EV barely sips standby battery at idle)
        sim.fuel = Math.max(0, sim.fuel - (isEvVehicleNow ? 0.006 : 0.035) * fuelConsumeMult * dt);

        if (inp.brake) {
          // Responsive braking (EV harvests gentle regenerative charge!)
          const wetBrakeMult = 1 - 0.25 * activeRainIntensity;
          if (isEvVehicleNow && sim.speed > 12) {
            sim.fuel = Math.min(100, sim.fuel + 0.16 * dt);
          }
          sim.speed = Math.max(0, sim.speed - 125 * wetBrakeMult * dt);
          if (sim.speed < 0.2) sim.speed = 0;
          sim.comfort = Math.max(20, sim.comfort - 4 * dt);
        } else if (inp.gear === 'D') {
          if (inp.gas || boostTimerRef.current > 0) {
            const lowEndTorque = sim.speed < 28 ? 1.6 : 1.0;
            sim.speed = Math.min(
              effectiveMaxForwardSpeed,
              sim.speed + busBaseAccel * lowEndTorque * boostAccelMult * dt
            );
            sim.heat = Math.min(100, sim.heat + (boostTimerRef.current > 0 ? 5.2 : 2.3) * dt);
            sim.fuel = Math.max(0, sim.fuel - (boostTimerRef.current > 0 ? 0.62 : 0.32) * fuelConsumeMult * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 8.5 * dt);
          }
        } else if (inp.gear === 'R') {
          if (inp.gas) {
            const reverseLowEndTorque = sim.speed < 12 ? 1.45 : 1.0;
            sim.speed = Math.min(36, sim.speed + 42 * reverseLowEndTorque * dt);
            sim.fuel = Math.max(0, sim.fuel - 0.25 * fuelConsumeMult * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 28 * dt);
          }
        } else if (inp.gear === 'L') {
          if (inp.gas) {
            sim.speed = Math.min(48, sim.speed + 38 * dt);
            sim.heat = Math.min(100, sim.heat + 4.5 * dt);
            sim.fuel = Math.max(0, sim.fuel - 0.38 * fuelConsumeMult * dt);
          } else {
            sim.speed = Math.max(0, sim.speed - 18 * dt);
          }
        } else if (inp.gear === 'N') {
          sim.speed = Math.max(0, sim.speed - 10 * dt);
        } else if (inp.gear === 'P') {
          sim.speed = 0;
        }

        // Vehicle Odometer (mileageKm) tracking & 6-Month (180-day) engine service wear
        if (!sim.isSteppedDown && sim.speed > 0.3) {
          mileageAccumRef.current += (sim.speed / 3600) * dt;
          if (mileageAccumRef.current >= 0.08) {
            const flushKm = mileageAccumRef.current;
            mileageAccumRef.current = 0;
            const curSaved = vehicleMaintenanceRef.current?.[currentGameState.bus.id]?.mileageKm ?? 0;
            setHudMileageKm(Number((curSaved + flushKm).toFixed(1)));
            onRecordVehicleMileageRef.current?.(currentGameState.bus.id, flushKm);
          }
        } else if (mileageAccumRef.current >= 0.02) {
          const flushKm = mileageAccumRef.current;
          mileageAccumRef.current = 0;
          const curSaved = vehicleMaintenanceRef.current?.[currentGameState.bus.id]?.mileageKm ?? 0;
          setHudMileageKm(Number((curSaved + flushKm).toFixed(1)));
          onRecordVehicleMileageRef.current?.(currentGameState.bus.id, flushKm);
        }

        // 6-Month (180-day) overdue engine servicing wear & gradual knock-out risk below 15%
        if (sim.speed > 4) {
          const daysSinceSvc = (currentGameState.dayNumber || 1) - (activeVehMaint?.lastServicedDay ?? 1);
          if (daysSinceSvc >= 180 && !engineKnockedNow) {
            engineWearAccumRef.current += dt;
            if (engineWearAccumRef.current >= 14.0) {
              engineWearAccumRef.current = 0;
              const nextEh = Math.max(12, (activeVehMaint?.engineHealth ?? 100) - 0.5);
              const knocked = nextEh <= 15 && Math.random() < 0.12;
              onDegradeEngineHealthRef.current?.(0.5, knocked);
              if (knocked) {
                inp.isEngineRunning = false;
                inp.gas = false;
                setIsEngineRunning(false);
                soundEngine.playStarterDeadClick();
                triggerCashToast(0, '💥 ENGINE KNOCKED OUT!');
              }
            }
          }
        }

        // AC Compressor progressive wear while AC runs (accelerated when radiator overheats >= 82°C)
        const busIdAc = currentGameState.bus.id;
        if (acActiveRef.current && activeVehSpec?.hasAC !== false && activeVehMaint?.acWorking !== false) {
          if (acLiveHealthRef.current[busIdAc] === undefined) {
            acLiveHealthRef.current[busIdAc] = activeVehMaint?.acCompressorHealth ?? 100;
          }
          const heatWearMult = sim.heat >= 82 ? 3.5 : 1.0;
          acWearAccumRef.current += dt * heatWearMult;
          if (acWearAccumRef.current >= 3.5) {
            acWearAccumRef.current = 0;
            const prevComp = acLiveHealthRef.current[busIdAc] ?? 100;
            // +40% AC compressor durability (wear reduced by dividing by 1.4 -> 0.5 per tick)
            const nextComp = Math.max(0, Number((prevComp - (0.7 / 1.4)).toFixed(2)));
            acLiveHealthRef.current[busIdAc] = nextComp;
            const failedNow = nextComp <= AC_COMPRESSOR_FAIL_THRESHOLD;
            onUpdateAcCompressorHealthRef.current?.(busIdAc, nextComp, failedNow);
            if (failedNow) {
              acActiveRef.current = false;
              onSetAcActiveRef.current?.(false);
              triggerCashToast(0, '❄️💥 AC COMPRESSOR BLOWN! Visit Ladipo!');
            }
          }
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
          triggerCashToast(
            0,
            isEvVehicleNow ? '🔋 BATTERY 0%! EV Stopped!' : '⛽ OUT OF FUEL! Vehicle Stalled!'
          );
          addFeedMessage(
            isEvVehicleNow
              ? '🔋 BATTERY DEPLETED (0%)! Charge via Portable Solar Gen or pull into an EV Solar Bay!'
              : '⛽ OUT OF FUEL! Your fuel finished and the vehicle has stopped!'
          );
          const stallStreet = engineRef.current?.getStreetTelemetry()?.currentStreetName || 'Lagos Expressway';
          useDanfoStore.getState().pushTundaPost(
            {
              eventKey: 'fuel-stall',
              category: isEvVehicleNow ? 'STREET GIST' : 'FUEL WATCH',
              statusBadge: 'SPOTTED',
              location: stallStreet,
              title: isEvVehicleNow
                ? `Electric ${currentGameState.bus.name} hits 0% battery on ${stallStreet} — deploying solar charger!`
                : `Commercial ${currentGameState.bus.name} dries out on ${stallStreet} — passengers stranded!`,
              content: isEvVehicleNow
                ? `Commuters watched an electric ${currentGameState.bus.name} coast to a quiet stop on ${stallStreet} after battery hit 0%.`
                : `Traffic slowed behind a dead-stopped ${currentGameState.bus.name} after its tank hit 0% along ${stallStreet}. Driver is scrambling for a jerrycan or roadside tow.`,
              comments: [
                {
                  user: isEvVehicleNow ? '@lagos_ev_club' : '@jerrycan_king',
                  text: isEvVehicleNow
                    ? 'Always keep Portable Solar Gen in the frunk for emergency Lagos hold-ups!'
                    : 'Always keep spare fuel for trunk before expressway hold-up catch you!',
                },
              ],
              baseLikes: 1120,
            },
            90000
          );
        }
      }

      // Radiator cooling
      const fanMult = sim.busUpgrades.dualRadiatorFan ? 1.6 : 1.0;
      if (sim.speed < 8) {
        if (inp.isEngineRunning) sim.heat = Math.min(100, sim.heat + 1.8 * dt);
      } else {
        sim.heat = Math.max(10, sim.heat - 4.5 * fanMult * dt);
      }

      // Smooth Ackermann Driving & Reverse Kinematics (Zero artificial spin floors or yaw snapping)
      if (sim.isSteppedDown) {
        sim.speed = 0;
      } else if (sim.speed > 0.05) {
        const speedMps = (sim.speed * 1000) / 3600;
        const isReversing = inp.gear === 'R';
        const wheelbase =
          isThreeWheelerId(currentGameState.bus.id)
            ? 1.85
            : currentGameState.bus.id === 'HIGH_RISER_COASTER'
            ? 3.25
            : 2.72;
        const handlingMult = 1.0 + (currentGameState.bus.handling || 0.65) * 0.42;

        const shortcutInfo = engineRef.current ? engineRef.current.getActiveShortcutInfo() : null;
        if (isReversing) {
          const steerAngleRad = steerFactor * 0.62;
          const yawRate = sim.speed > 0.35 ? (speedMps / wheelbase) * Math.tan(steerAngleRad) * 1.24 * handlingMult : 0;
          sim.headingYaw += yawRate * dt;

          const twoPi = Math.PI * 2;
          sim.headingYaw = (((sim.headingYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;

          sim.laneOffset -= Math.sin(sim.headingYaw) * speedMps * dt;
          const onOpenTmbRev = sim.laneOffset >= 44.5 && sim.laneOffset <= 131.5 && sim.distanceTraveled >= 2165 && sim.distanceTraveled <= 5440;
          const tmbRevMult = onOpenTmbRev ? 3.6 : (sim.laneOffset < 44.5 && sim.distanceTraveled < 5400) ? 1.35 : 1.0;
          sim.distanceTraveled = Math.max(0, sim.distanceTraveled - Math.cos(sim.headingYaw) * speedMps * tmbRevMult * dt);
        } else {
          // Speed-stabilized Ackermann steer: agile at city speeds, rock-solid at 160-240 km/h
          const speedRatio = Math.min(1.0, sim.speed / 230);
          const maxSteerAngle = THREE.MathUtils.lerp(0.72, 0.068, Math.pow(speedRatio, 0.72));
          const steerAngleRad = steerFactor * maxSteerAngle;
          const rawYawRate = sim.speed > 0.35 ? -(speedMps / wheelbase) * Math.tan(steerAngleRad) * 1.18 * handlingMult : 0;
          const maxYawAtSpeed = THREE.MathUtils.lerp(2.4, 0.68, Math.min(1.0, sim.speed / 200));
          const yawRate = THREE.MathUtils.clamp(rawYawRate, -maxYawAtSpeed, maxYawAtSpeed);
          sim.headingYaw += yawRate * dt;

          const twoPi = Math.PI * 2;
          sim.headingYaw = (((sim.headingYaw + Math.PI) % twoPi + twoPi) % twoPi) - Math.PI;

          sim.laneOffset += Math.sin(sim.headingYaw) * speedMps * dt;
          const onOpenTmbFwd = sim.laneOffset >= 44.5 && sim.laneOffset <= 131.5 && sim.distanceTraveled >= 2165 && sim.distanceTraveled <= 5440;
          const shortcutMult = shortcutInfo ? shortcutInfo.speedMultiplier : onOpenTmbFwd ? 3.6 : (sim.laneOffset < 44.5 && sim.distanceTraveled < 5400) ? 1.35 : 1.0;
          sim.distanceTraveled = Math.max(0, sim.distanceTraveled + Math.cos(sim.headingYaw) * speedMps * shortcutMult * dt);
        }

        // Check if driving on a branching Shortcut / Market Side Street
        const currentlyOnShortcut = Boolean(shortcutInfo);
        if (currentlyOnShortcut !== wasOnShortcutRef.current) {
          wasOnShortcutRef.current = currentlyOnShortcut;
          setIsOnShortcut(currentlyOnShortcut);
          if (currentlyOnShortcut && shortcutInfo) {
            activeShortcutMetaRef.current = { bonusNaira: 0, name: shortcutInfo.name };
            setActiveShortcutMeta(shortcutInfo);
            soundEngine.playHorn(false);
            addFeedMessage(
              `🛣️ ${shortcutInfo.name.toUpperCase()}: Side street entered! (${shortcutInfo.speedMultiplier.toFixed(2)}x route progress${shortcutInfo.bypassesCheckpoint ? ' · Evades Highway Patrol' : ''})`
            );
          } else {
            activeShortcutMetaRef.current = null;
            setActiveShortcutMeta(null);
          }
        } else if (currentlyOnShortcut && shortcutInfo && !currentGameState.tutorialSafehouse?.active) {
          // Side-Street Commuter Street-Hail Pickups when cruising on side streets with open seats (unlocked after Story Mode)
          streetHailCooldownRef.current = Math.max(0, streetHailCooldownRef.current - dt);
          // Random mid-street rolling pickups disabled: passengers only board in the last lane at a bus stop when fully stopped.
        }
      }

      // 3. PHYSICAL DRIVE-IN PARKING & PROXIMITY BAY DETECTION (Throttled to ~8.3Hz cleanly)
      if (zoneCheckAcc >= 0.12) {
        zoneCheckAcc = 0;
        const boxGasZone = engineRef.current ? engineRef.current.getIntersectingGasStationZone() : null;
        const boxMechZone = engineRef.current ? engineRef.current.getIntersectingMechanicCompoundZone() : null;
        const boxDealerZone = engineRef.current ? engineRef.current.getIntersectingDealershipZone() : null;
        const boxPosZone = engineRef.current ? engineRef.current.getIntersectingPosZone() : null;
        const isCompletelyParked = sim.speed < 2.2;

        const nextPosUmbrella =
          boxPosZone && sim.speed < 8
            ? boxPosZone
            : sim.isSteppedDown && walkInteractTargetRef.current?.type === 'POS_LADY'
            ? {
                id: walkInteractTargetRef.current.data?.id || 'pos-umbrella',
                name: walkInteractTargetRef.current.name || 'Umbrella Lady',
                junctionName: walkInteractTargetRef.current.data?.junctionName || 'Roadside',
              }
            : null;
        if ((nextPosUmbrella?.id || '') !== (nearbyPosUmbrellaRef.current?.id || '')) {
          nearbyPosUmbrellaRef.current = nextPosUmbrella;
          setNearbyPosUmbrella(nextPosUmbrella);
          if (nextPosUmbrella && storyQuestStepRef.current === 'SIM_UMBRELLA') {
            addFeedMessage(`📲 ${nextPosUmbrella.name}: Tap "Register SIM Here" on your HUD to get your SIM & Bonkia 3310!`);
          }
        }

        const activeStepNow = storyQuestStepRef.current;
        let nextStoryPark: { id: string; name: string; corridor: 'MAINLAND' | 'ISLAND' } | null = null;
        if ((activeStepNow === 'MAINLAND_PARK' || activeStepNow === 'ISLAND_PARK') && sim.speed < 12) {
          const wantCorridor = activeStepNow === 'MAINLAND_PARK' ? 'MAINLAND' : 'ISLAND';
          const matchPark = MOTOR_PARK_SPAWN_LOCATIONS.find((p) => {
            if (p.corridor !== wantCorridor) return false;
            const pc = getParkSpawnCoords(p);
            const dist = Math.hypot(sim.laneOffset - pc.x, sim.distanceTraveled - p.anchorZ);
            return dist <= 95;
          });
          if (matchPark) {
            nextStoryPark = { id: matchPark.id, name: matchPark.name, corridor: matchPark.corridor };
          }
        }
        if ((nextStoryPark?.id || '') !== (nearbyStoryParkRef.current?.id || '')) {
          nearbyStoryParkRef.current = nextStoryPark;
          setNearbyStoryPark(nextStoryPark);
          if (nextStoryPark) {
            addFeedMessage(
              `🪪 ARRIVED AT ${nextStoryPark.name.toUpperCase()}: Meet the ${
                nextStoryPark.corridor === 'ISLAND' ? 'Island Park Chairman (₦15k/wk)' : 'Mainland Park Chairman (₦5k/wk)'
              } on the HUD!`
            );
          }
        }

        let nextRasakiPark: { id: string; name: string } | null = null;
        if (
          islandParkTicketExpiryDayRef.current > 0 &&
          rasakiDeferredRef.current &&
          !gameStateRef.current.conductor?.hasConductor &&
          sim.speed < 12
        ) {
          const matchIsland = MOTOR_PARK_SPAWN_LOCATIONS.find((p) => {
            if (p.corridor !== 'ISLAND') return false;
            const pc = getParkSpawnCoords(p);
            const dist = Math.hypot(sim.laneOffset - pc.x, sim.distanceTraveled - p.anchorZ);
            return dist <= 95;
          });
          if (matchIsland) {
            nextRasakiPark = { id: matchIsland.id, name: matchIsland.name };
          }
        }
        if ((nextRasakiPark?.id || '') !== (nearIslandParkForRasakiRef.current?.id || '')) {
          nearIslandParkForRasakiRef.current = nextRasakiPark;
          setNearIslandParkForRasaki(nextRasakiPark);
        }

      if (boxGasZone && isCompletelyParked && !sim.isSteppedDown) {
        if (!parkedBayRef.current || parkedBayRef.current.id !== boxGasZone.id) {
          const newBay = {
            type: 'GAS' as const,
            id: boxGasZone.id,
            name: boxGasZone.name,
            brand: boxGasZone.brand,
            hasGasRefill: Boolean(boxGasZone.hasGasRefill),
            hasSupermarket: Boolean(boxGasZone.hasSupermarket),
            hasCarWash: Boolean(boxGasZone.hasCarWash),
          };
          parkedBayRef.current = newBay;
          setParkedBay(newBay);
          const extraNotes: string[] = [];
          if (newBay.hasGasRefill) extraNotes.push('LPG Gas');
          if (newBay.hasSupermarket) extraNotes.push('Supermarket');
          if (newBay.hasCarWash) extraNotes.push('Car Wash');
          const extrasTag = extraNotes.length > 0 ? ` [${extraNotes.join(' · ')}]` : '';
          addFeedMessage(
            isEvVehicleNow
              ? `⚡ PARKED AT ${boxGasZone.name.toUpperCase()} EV SOLAR BAY${extrasTag}: Charge with Solar Gen or grid fast-charger!`
              : `⛽ PARKED AT ${boxGasZone.name.toUpperCase()}${extrasTag}: Pump fuel, auto-mark full tank, or use station amenities!`
          );
        }
      } else if (boxMechZone && isCompletelyParked && !sim.isSteppedDown) {
        if (!parkedBayRef.current || parkedBayRef.current.id !== boxMechZone.id) {
          const newBay = {
            type: 'MECHANIC' as const,
            id: boxMechZone.id,
            name: boxMechZone.name,
            specialty: boxMechZone.specialty,
            mechanicName: boxMechZone.mechanicName,
          };
          parkedBayRef.current = newBay;
          setParkedBay(newBay);
          addFeedMessage(
            `🔧 PARKED AT ${boxMechZone.name.toUpperCase()}: Step out (F / E) to talk to ${boxMechZone.mechanicName || 'the Mechanic'} at the kiosk!`
          );
        }
      } else if (boxDealerZone && isCompletelyParked && !sim.isSteppedDown) {
        if (!parkedBayRef.current || parkedBayRef.current.id !== boxDealerZone.id) {
          const newBay = {
            type: 'DEALERSHIP' as const,
            id: boxDealerZone.id,
            name: boxDealerZone.name,
          };
          parkedBayRef.current = newBay;
          setParkedBay(newBay);
          addFeedMessage(
            `🚘 PARKED AT ${boxDealerZone.name.toUpperCase()}: Open Showroom to browse, buy, or equip vehicles!`
          );
        }
      } else if (parkedBayRef.current && (!isCompletelyParked || (!boxGasZone && !boxMechZone && !boxDealerZone))) {
        parkedBayRef.current = null;
        setParkedBay(null);
      }

      // Proximity check in Walk Mode for Fuel/EV Solar Charge, Pump, Black Market, Bank, POS, Gas, Mechanic and parked vehicle
      if (sim.isSteppedDown && engineRef.current) {
        const activeHorse = engineRef.current.getActiveBeachHorseInfo();
        if (activeHorse?.id !== ridingHorseInfoRef.current?.id) {
          ridingHorseInfoRef.current = activeHorse;
          setRidingHorseInfo(activeHorse);
        }
        const entities = engineRef.current.getNearbyServiceEntities();
        const allJcs = currentGameState.jerrycans || [];
        const hasAnyCan = allJcs.length > 0;
        const hasFilledCan = allJcs.some((j) => j.filledLiters > 0.1);
        const hasRefillableCan = allJcs.some((j) => j.filledLiters < j.capacityLiters - 0.1);

        let nextWalkTarget: typeof walkInteractTargetRef.current = null;
        let nextWalkKey = '';

        if (entities.nearbyCrimeDrop) {
          nextWalkTarget = {
            type: 'CRIME_DROP' as const,
            name: entities.nearbyCrimeDrop.label,
            data: entities.nearbyCrimeDrop,
          };
          nextWalkKey = `CRIME_DROP|${entities.nearbyCrimeDrop.kind}|${entities.nearbyCrimeDrop.id}`;
        } else if (isEvVehicleNow && (entities.nearbyVehicleFuelCap || entities.busDistance <= 6.8) && sim.fuel < 99) {
          nextWalkTarget = {
            type: 'EV_SOLAR_CHARGE' as const,
            name: 'EV Solar Charge Port',
            data: { busId: currentGameState.bus.id },
          };
          nextWalkKey = 'EV_SOLAR_CHARGE';
        } else if (
          !isEvVehicleNow &&
          entities.nearbyFuelPump &&
          (hasRefillableCan || !(entities.nearbyVehicleFuelCap && hasFilledCan && sim.fuel < 99.5))
        ) {
          nextWalkTarget = {
            type: 'FUEL_PUMP' as const,
            name: entities.nearbyFuelPump.brand,
            data: entities.nearbyFuelPump,
          };
          nextWalkKey = `FUEL_PUMP|${entities.nearbyFuelPump.stationId}|${entities.nearbyFuelPump.brand}`;
        } else if (!isEvVehicleNow && entities.nearbyVehicleFuelCap) {
          const fuelStatus =
            sim.fuel >= 99.5
              ? 'FULL'
              : hasFilledCan
              ? 'READY'
              : hasAnyCan
              ? 'EMPTY_CAN'
              : 'NO_CAN';
          nextWalkTarget = {
            type: 'FUEL_CAP' as const,
            name: 'Vehicle Fuel Cap',
            data: { ...entities.nearbyVehicleFuelCap, fuelStatus },
          };
          nextWalkKey = `FUEL_CAP|${fuelStatus}`;
        } else if (!isEvVehicleNow && entities.nearbyBlackMarketFuel) {
          nextWalkTarget = {
            type: 'BLACK_MARKET_FUEL' as const,
            name: entities.nearbyBlackMarketFuel.name,
            data: entities.nearbyBlackMarketFuel,
          };
          nextWalkKey = `BLACK_MARKET_FUEL|${entities.nearbyBlackMarketFuel.id}`;
        } else if (entities.nearbyBank && entities.nearbyBank.insideHall) {
          nextWalkTarget = {
            type: 'BANK' as const,
            name: entities.nearbyBank.name,
            data: entities.nearbyBank,
          };
          nextWalkKey = `BANK|${entities.nearbyBank.id}|true`;
        } else if (entities.nearbyPosLady && entities.nearbyPosLady.dist < 4.5) {
          nextWalkTarget = {
            type: 'POS_LADY' as const,
            name: entities.nearbyPosLady.name,
            data: entities.nearbyPosLady,
          };
          nextWalkKey = `POS_LADY|${entities.nearbyPosLady.id}`;
        } else if (entities.nearbyGasAttendant && entities.nearbyGasAttendant.dist < 3.8) {
          nextWalkTarget = {
            type: 'GAS' as const,
            name: entities.nearbyGasAttendant.brand,
            data: entities.nearbyGasAttendant,
          };
          nextWalkKey = `GAS|${entities.nearbyGasAttendant.id}|${entities.nearbyGasAttendant.brand}`;
        } else if (entities.nearbyMechanic && entities.nearbyMechanic.dist < 5.8) {
          nextWalkTarget = {
            type: 'MECHANIC' as const,
            name: entities.nearbyMechanic.name,
            data: entities.nearbyMechanic,
          };
          nextWalkKey = `MECHANIC|${entities.nearbyMechanic.id}`;
        } else if (entities.nearbyMarketVendor && entities.nearbyMarketVendor.dist < 5.2) {
          nextWalkTarget = {
            type: 'MARKET_VENDOR' as const,
            name: entities.nearbyMarketVendor.name,
            data: entities.nearbyMarketVendor,
          };
          nextWalkKey = `MARKET_VENDOR|${entities.nearbyMarketVendor.id}`;
        } else if (entities.nearbyPoliceStation && (entities.nearbyPoliceStation.dist < 18 || entities.nearbyPoliceStation.insideOffice)) {
          nextWalkTarget = {
            type: 'POLICE_LASTWA' as const,
            name: 'Police & LASTWA Command Desk',
            data: entities.nearbyPoliceStation,
          };
          nextWalkKey = `POLICE_LASTWA|${entities.nearbyPoliceStation.id}|${Boolean(entities.nearbyPoliceStation.insideOffice)}`;
        } else if (
          entities.nearbyShop &&
          (entities.nearbyShop.insideShop || entities.nearbyShop.dist < 10.5)
        ) {
          nextWalkTarget = {
            type: 'ROADSIDE_SHOP' as const,
            name: entities.nearbyShop.shop.name,
            data: entities.nearbyShop.shop,
          };
          nextWalkKey = `ROADSIDE_SHOP|${entities.nearbyShop.shop.id}|${Boolean(entities.nearbyShop.insideShop)}`;
        } else if (entities.nearbyBoutique && (entities.nearbyBoutique.insideShop || entities.nearbyBoutique.dist < 11.5)) {
          nextWalkTarget = {
            type: 'BOUTIQUE' as const,
            name: entities.nearbyBoutique.name,
            data: entities.nearbyBoutique,
          };
          nextWalkKey = `BOUTIQUE|${entities.nearbyBoutique.id}|${Boolean(entities.nearbyBoutique.insideShop)}`;
        } else if (entities.nearbyMobileToilet && entities.nearbyMobileToilet.dist < 4.6) {
          nextWalkTarget = {
            type: 'MOBILE_TOILET' as const,
            name: entities.nearbyMobileToilet.name,
            data: entities.nearbyMobileToilet,
          };
          nextWalkKey = `MOBILE_TOILET|${entities.nearbyMobileToilet.id}`;
        } else if (entities.nearbyLounge && (entities.nearbyLounge.insideLounge || entities.nearbyLounge.dist < 11.5)) {
          nextWalkTarget = {
            type: 'LOUNGE' as const,
            name: entities.nearbyLounge.name,
            data: entities.nearbyLounge,
          };
          nextWalkKey = `LOUNGE|${entities.nearbyLounge.id}|${Boolean(entities.nearbyLounge.insideLounge)}`;
        } else if (entities.nearbyHousingAgency && (entities.nearbyHousingAgency.insideOffice || entities.nearbyHousingAgency.dist < 11)) {
          const ag = entities.nearbyHousingAgency;
          nextWalkTarget = {
            type: 'HOUSING_AGENCY' as const,
            name: ag.name,
            data: ag,
          };
          nextWalkKey = `HOUSING_AGENCY|${ag.id}|${Boolean(ag.insideOffice)}`;
          if (ag.insideOffice && Date.now() > agencyAutoEnterCooldownRef.current) {
            agencyAutoEnterCooldownRef.current = Date.now() + 8000;
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            setIsHousingAgencyOpen(true);
          }
        } else if (entities.nearbyCivilRegistry && (entities.nearbyCivilRegistry.insideOffice || entities.nearbyCivilRegistry.dist < 11)) {
          const cr = entities.nearbyCivilRegistry;
          nextWalkTarget = {
            type: 'CIVIL_REGISTRY' as const,
            name: cr.name,
            data: cr,
          };
          nextWalkKey = `CIVIL_REGISTRY|${cr.id}|${Boolean(cr.insideOffice)}`;
          if (cr.insideOffice && Date.now() > civilRegistryAutoEnterCooldownRef.current) {
            civilRegistryAutoEnterCooldownRef.current = Date.now() + 8000;
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            setIsCivilRegistryOpen(true);
          }
        } else if (entities.nearbyHouseGenerator) {
          const hg = entities.nearbyHouseGenerator;
          nextWalkTarget = {
            type: 'HOUSE_GEN' as const,
            name: `${hg.name} Generator`,
            data: hg,
          };
          nextWalkKey = `HOUSE_GEN|${hg.houseId}`;
        } else if (entities.nearbyHouse) {
          const h = entities.nearbyHouse;
          nextWalkTarget = {
            type: 'HOUSE' as const,
            name: h.name,
            data: { ...h, isOwned: true },
          };
          nextWalkKey = `HOUSE|${h.houseId}`;
          if (h.dist < 1.85 && Date.now() > houseAutoEnterCooldownRef.current && onGoHomeRef.current) {
            houseAutoEnterCooldownRef.current = Date.now() + 6000;
            walkJoyRef.current.x = 0;
            walkJoyRef.current.y = 0;
            setWalkJoyVisual({ x: 0, y: 0 });
            onGoHomeRef.current(getShiftSummaryRef.current(), typeof h.tierIndex === 'number' ? h.tierIndex : undefined);
          }
        } else if (entities.nearbySpawnedDanfo) {
          nextWalkTarget = {
            type: 'SPAWNED_DANFO' as const,
            name: 'Rustic Danfo (Ready at Park)',
            data: entities.nearbySpawnedDanfo,
          };
          nextWalkKey = 'SPAWNED_DANFO';
        } else if (entities.nearbyNamedNpc) {
          const npc = entities.nearbyNamedNpc.npc;
          nextWalkTarget = {
            type: 'NAMED_NPC' as const,
            name: npc.name,
            data: npc,
          };
          nextWalkKey = `NAMED_NPC|${npc.id}`;
        } else if (entities.nearbyDealership) {
          nextWalkTarget = {
            type: 'DEALERSHIP' as const,
            name: entities.nearbyDealership.name,
            data: entities.nearbyDealership,
          };
          nextWalkKey = `DEALERSHIP|${entities.nearbyDealership.id}`;
        } else if (entities.nearbyApapaPort) {
          nextWalkTarget = {
            type: 'APAPA_PORT' as const,
            name: entities.nearbyApapaPort.name,
            data: entities.nearbyApapaPort,
          };
          nextWalkKey = `APAPA_PORT|${entities.nearbyApapaPort.id}`;
        } else if (entities.nearbyNachoExport) {
          nextWalkTarget = {
            type: 'NACHO_EXPORT' as const,
            name: entities.nearbyNachoExport.name,
            data: entities.nearbyNachoExport,
          };
          nextWalkKey = `NACHO_EXPORT|${entities.nearbyNachoExport.id}`;
        } else if (entities.nearbyHotel) {
          nextWalkTarget = {
            type: 'HOTEL' as const,
            name: entities.nearbyHotel.name,
            data: entities.nearbyHotel,
          };
          nextWalkKey = `HOTEL|${entities.nearbyHotel.id}`;
        } else if (entities.nearbyOffice) {
          nextWalkTarget = {
            type: 'OFFICE' as const,
            name: entities.nearbyOffice.office.name,
            data: entities.nearbyOffice.office,
          };
          nextWalkKey = `OFFICE|${entities.nearbyOffice.office.id}`;
        } else if (entities.nearbyComputerVillage) {
          nextWalkTarget = {
            type: 'COMPUTER_VILLAGE' as const,
            name: entities.nearbyComputerVillage.name,
            data: entities.nearbyComputerVillage,
          };
          nextWalkKey = `COMPUTER_VILLAGE|${entities.nearbyComputerVillage.id}`;
        } else if (entities.nearbyGarage) {
          nextWalkTarget = {
            type: 'GARAGE' as const,
            name: entities.nearbyGarage.garage.name,
            data: entities.nearbyGarage.garage,
          };
          nextWalkKey = `GARAGE|${entities.nearbyGarage.garage.id}`;
        } else if (entities.nearbyBeachHorse) {
          nextWalkTarget = {
            type: 'BEACH_HORSE' as const,
            name: entities.nearbyBeachHorse.name,
            data: entities.nearbyBeachHorse,
          };
          nextWalkKey = `BEACH_HORSE|${entities.nearbyBeachHorse.id}`;
        } else if (entities.nearbyTrainStation) {
          nextWalkTarget = {
            type: 'BLUE_TRAIN_STATION' as const,
            name: entities.nearbyTrainStation.name,
            data: entities.nearbyTrainStation,
          };
          nextWalkKey = `BLUE_TRAIN_STATION|${entities.nearbyTrainStation.id}`;
        } else if (entities.nearbyAtm) {
          nextWalkTarget = {
            type: 'ATM' as const,
            name: entities.nearbyAtm.bankLabel,
            data: entities.nearbyAtm,
          };
          nextWalkKey = `ATM|${entities.nearbyAtm.id}`;
        } else if (entities.nearbyGym) {
          nextWalkTarget = {
            type: 'EYE_FITNESS_GYM' as const,
            name: entities.nearbyGym.name,
            data: entities.nearbyGym,
          };
          nextWalkKey = `EYE_FITNESS_GYM|${entities.nearbyGym.id}|${Boolean(entities.nearbyGym.insideGym)}`;
        } else if (entities.nearbyAiTransit) {
          nextWalkTarget = {
            type: 'AI_TRANSIT' as const,
            name: entities.nearbyAiTransit.label,
            data: entities.nearbyAiTransit,
          };
          nextWalkKey = `AI_TRANSIT|${entities.nearbyAiTransit.vehicleIdx}|${entities.nearbyAiTransit.vehicleType}`;
        } else if (entities.busDistance < 4.5) {
          nextWalkTarget = {
            type: 'BUS' as const,
            name: 'Danfo Bus',
            data: null,
          };
          nextWalkKey = 'BUS';
        }

        const liveRideState = engineRef.current.getTrainRideState();
        const arrivedStation = engineRef.current.consumeCompletedTrainArrival();
        if (arrivedStation) {
          setTrainRideHud(null);
          soundEngine.playHorn(false);
          triggerCashToast(0, `🚆 Arrived at ${arrivedStation.shortName}!`);
          addFeedMessage(
            `🚆 BLUE LINE ARRIVAL: Stepped off the train at ${arrivedStation.stopName} (${arrivedStation.shortName})!`
          );
        } else if (liveRideState) {
          const nowSync = performance.now();
          if (nowSync - trainHudSyncMsRef.current >= 140) {
            trainHudSyncMsRef.current = nowSync;
            setTrainRideHud(liveRideState);
          }
          nextWalkTarget = null;
          nextWalkKey = '';
        } else if (trainHudSyncMsRef.current > 0) {
          trainHudSyncMsRef.current = 0;
          setTrainRideHud(null);
        }

        const liveAiTransitState = engineRef.current.getAiTransitRideState();
        const arrivedAiTransitStop = engineRef.current.consumeCompletedAiTransitArrival();
        if (arrivedAiTransitStop) {
          setAiTransitRideHud(null);
          soundEngine.playHorn(false);
          triggerCashToast(0, `🚌 Arrived at ${arrivedAiTransitStop.name}!`);
          addFeedMessage(`🚌 ALIGHTED: Stepped off at ${arrivedAiTransitStop.name} bus stop!`);
        } else if (liveAiTransitState) {
          const nowSync = performance.now();
          if (nowSync - aiTransitHudSyncMsRef.current >= 140) {
            aiTransitHudSyncMsRef.current = nowSync;
            setAiTransitRideHud(liveAiTransitState);
          }
          nextWalkTarget = null;
          nextWalkKey = '';
        } else if (aiTransitHudSyncMsRef.current > 0) {
          aiTransitHudSyncMsRef.current = 0;
          setAiTransitRideHud(null);
        }

        const nextAiTransit =
          !liveRideState && !liveAiTransitState && entities.nearbyAiTransit
            ? entities.nearbyAiTransit
            : null;
        const nextAiTransitKey = nextAiTransit
          ? `${nextAiTransit.vehicleIdx}|${nextAiTransit.vehicleType}|${nextAiTransit.driverName}`
          : '';
        if (nextAiTransitKey !== lastAiTransitPromptKeyRef.current) {
          lastAiTransitPromptKeyRef.current = nextAiTransitKey;
          nearbyAiTransitPromptRef.current = nextAiTransit;
          setNearbyAiTransitPrompt(nextAiTransit);
        }

        const nextWalkBrt = entities.walkBrtStation || null;
        if ((nextWalkBrt?.id || '') !== (walkBrtStationRef.current?.id || '')) {
          walkBrtStationRef.current = nextWalkBrt;
          setWalkBrtStation(nextWalkBrt);
        }

        if (nextWalkKey !== lastWalkTargetKeyRef.current) {
          const prevTargetKey = lastWalkTargetKeyRef.current;
          lastWalkTargetKeyRef.current = nextWalkKey;
          walkInteractTargetRef.current = nextWalkTarget;
          setWalkInteractTarget(nextWalkTarget);
          // Auto-enter Bank Hall directly on walk-in without intermediate popup
          if (nextWalkTarget?.type === 'BANK' && !prevTargetKey.startsWith('BANK') && Date.now() - lastAutoEnterBuildingAtRef.current > 6000) {
            lastAutoEnterBuildingAtRef.current = Date.now();
            onOpenPosOrBank?.('BANK_HALL', true);
          }
        }
      } else {
        if (walkBrtStationRef.current) {
          walkBrtStationRef.current = null;
          setWalkBrtStation(null);
        }
        if (ridingHorseInfoRef.current) {
          ridingHorseInfoRef.current = null;
          setRidingHorseInfo(null);
        }
        if (nearbyAiTransitPromptRef.current || lastAiTransitPromptKeyRef.current !== '') {
          lastAiTransitPromptKeyRef.current = '';
          nearbyAiTransitPromptRef.current = null;
          setNearbyAiTransitPrompt(null);
        }
        if (walkInteractTargetRef.current || lastWalkTargetKeyRef.current !== '') {
          lastWalkTargetKeyRef.current = '';
          walkInteractTargetRef.current = null;
          setWalkInteractTarget(null);
        }
      }

      // 3B. Eko Drip 3D Boutique Apron Pull-Up Detection (z ≈ 360m)
      const boutiqueZone = engineRef.current ? engineRef.current.getIntersectingBoutiqueZone() : null;
      if (boutiqueZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedBoutiqueRef.current || parkedBoutiqueRef.current.id !== boutiqueZone.id) {
          parkedBoutiqueRef.current = boutiqueZone;
          setParkedBoutique(boutiqueZone);
          addFeedMessage(`👕 ${boutiqueZone.name.toUpperCase()}: Step out & walk inside the boutique to try on outfits in 3D!`);
        }
      } else if (parkedBoutiqueRef.current && (!boutiqueZone || sim.isSteppedDown || sim.speed >= 8)) {
        parkedBoutiqueRef.current = null;
        setParkedBoutique(null);
      }

      // 3B-2. 3D Palm Wine & Beer Lounge + Club Muilox VIP Nightclub Pull-Up Detection
      const loungeZone = engineRef.current ? engineRef.current.getIntersectingLoungeZone() : null;
      if (loungeZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedLoungeRef.current || parkedLoungeRef.current.id !== loungeZone.id) {
          parkedLoungeRef.current = loungeZone;
          setParkedLounge(loungeZone);
          setActiveLoungeName(loungeZone.name);
          const isMuilox = loungeZone.name.toLowerCase().includes('muilox');
          addFeedMessage(
            isMuilox
              ? `🪩 ${loungeZone.name.toUpperCase()}: Valet car park open by Lekki Toll Gate! Step out or tap Enter Club!`
              : `🌴 ${loungeZone.name.toUpperCase()}: Fresh palm wine & cold beer ready! Step out or tap Enter Lounge!`
          );
        }
      } else if (parkedLoungeRef.current && (!loungeZone || sim.isSteppedDown || sim.speed >= 8)) {
        parkedLoungeRef.current = null;
        setParkedLounge(null);
      }

      // 3B-3. Roadside Mobile Toilet Curbside Pull-Up Detection
      const wcZone = engineRef.current ? engineRef.current.getIntersectingMobileToiletZone() : null;
      if (wcZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedMobileToiletRef.current || parkedMobileToiletRef.current.id !== wcZone.id) {
          parkedMobileToiletRef.current = wcZone;
          setParkedMobileToilet(wcZone);
          addFeedMessage(`🚽 ${wcZone.name}: Clean Roadside Mobile Toilet (₦${wcZone.feeNaira}) right at the curb!`);
        }
      } else if (parkedMobileToiletRef.current && (!wcZone || sim.isSteppedDown || sim.speed >= 8)) {
        parkedMobileToiletRef.current = null;
        setParkedMobileToilet(null);
      }

      // 3B-4. Active Player House Compound Pull-Up Detection
      const houseZone = engineRef.current ? engineRef.current.getIntersectingHouseZone() : null;
      if (houseZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedHouseRef.current || parkedHouseRef.current.houseId !== houseZone.houseId) {
          parkedHouseRef.current = houseZone;
          setParkedHouse(houseZone);
          addFeedMessage(`🏠 OUTSIDE ${houseZone.name.toUpperCase()} (${houseZone.locationName}): Step out & walk right inside your house!`);
        }
      } else if (parkedHouseRef.current && (!houseZone || (!sim.isSteppedDown && sim.speed >= 8))) {
        parkedHouseRef.current = null;
        setParkedHouse(null);
      }

      // 3B-4B. Lekki Toll Plaza Barrier & CMS Cathedral Church Detection
      const isAtToll =
        !sim.isSteppedDown &&
        sim.laneOffset >= 50 &&
        sim.laneOffset <= 126 &&
        Math.abs(sim.distanceTraveled - 7350) <= 16 &&
        !(engineRef.current?.lekkiTollPaidForPass);
      if (isAtToll !== nearLekkiTollGateRef.current) {
        nearLekkiTollGateRef.current = isAtToll;
        setNearLekkiTollGate(isAtToll);
      }
      const isAtChurch =
        sim.laneOffset >= 112 &&
        sim.laneOffset <= 216 &&
        sim.distanceTraveled >= 5835 &&
        sim.distanceTraveled <= 5945 &&
        sim.speed < 10;
      if (isAtChurch !== nearCmsChurchRef.current) {
        nearCmsChurchRef.current = isAtChurch;
        setNearCmsChurch(isAtChurch);
      }

      // 3B-5. Eko Homes & Tenancy Agency Pull-Up Detection (z = 855m, Right Side -X)
      const agencyZone = engineRef.current ? engineRef.current.getIntersectingHousingAgencyZone() : null;
      if (agencyZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedHousingAgencyRef.current || parkedHousingAgencyRef.current.id !== agencyZone.id) {
          parkedHousingAgencyRef.current = agencyZone;
          setParkedHousingAgency(agencyZone);
          addFeedMessage(`🏢 ${agencyZone.name.toUpperCase()} (${agencyZone.z}m): Step out & walk inside to rent another house (₦${HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} agency fee)!`);
        }
      } else if (parkedHousingAgencyRef.current && (!agencyZone || sim.isSteppedDown || sim.speed >= 8)) {
        parkedHousingAgencyRef.current = null;
        setParkedHousingAgency(null);
      }

      // 3B-5B. Lagos State Civil Registry, License & Passport Office Pull-Up Detection (z = 800m, Right Side -X)
      const civilZone = engineRef.current ? engineRef.current.getIntersectingCivilRegistryZone() : null;
      if (civilZone && !sim.isSteppedDown && sim.speed < 8) {
        if (!parkedCivilRegistryRef.current || parkedCivilRegistryRef.current.id !== civilZone.id) {
          parkedCivilRegistryRef.current = civilZone;
          setParkedCivilRegistry(civilZone);
          addFeedMessage(`🪪 ${civilZone.name.toUpperCase()} (${civilZone.z}m): Park & walk inside for Birth Cert, NIN, Driver's License & Passport!`);
        }
      } else if (parkedCivilRegistryRef.current && (!civilZone || sim.isSteppedDown || sim.speed >= 8)) {
        parkedCivilRegistryRef.current = null;
        setParkedCivilRegistry(null);
      }

      // 3B-6. Apapa Port Terminal Detection (z = 5270m, Left -X past Mile 2)
      const portZone = engineRef.current ? engineRef.current.getIntersectingApapaPort() : null;
      if (portZone && !sim.isSteppedDown && sim.speed < 10) {
        if (!parkedApapaPortRef.current || parkedApapaPortRef.current.id !== portZone.id) {
          parkedApapaPortRef.current = portZone;
          setParkedApapaPort(portZone);
          addFeedMessage(`⚓ ${portZone.name}: Pull up or step out to clear imported cars, goods & engines!`);
        }
      } else if (parkedApapaPortRef.current && (!portZone || sim.isSteppedDown || sim.speed >= 10)) {
        parkedApapaPortRef.current = null;
        setParkedApapaPort(null);
      }

      // 3B-6B. Ikeja Nacho Bus Stop (NAHCO Export Cargo Hub, z = 1650m, +X)
      const nachoZone = engineRef.current ? engineRef.current.getIntersectingNachoExportZone() : null;
      if (nachoZone && !sim.isSteppedDown && sim.speed < 10) {
        if (!parkedNachoExportRef.current || parkedNachoExportRef.current.id !== nachoZone.id) {
          parkedNachoExportRef.current = nachoZone;
          setParkedNachoExport(nachoZone);
          addFeedMessage(`✈️ ${nachoZone.name}: Launch international export firms & ship goods abroad!`);
        }
      } else if (parkedNachoExportRef.current && (!nachoZone || sim.isSteppedDown || sim.speed >= 10)) {
        parkedNachoExportRef.current = null;
        setParkedNachoExport(null);
      }

      // 3B-6B2. Ramazon Wholesale Buyer Hub Pull-Up Detection (Computer Village Ikeja, Purple Maryland, Alaba, Lekki Phase 1)
      const ramazonHubZone = engineRef.current ? engineRef.current.getIntersectingRamazonBuyerHub() : null;
      if (ramazonHubZone && (sim.isSteppedDown || sim.speed < 10)) {
        if (parkedRamazonHubRef.current !== ramazonHubZone) {
          parkedRamazonHubRef.current = ramazonHubZone;
          setParkedRamazonHub(ramazonHubZone);
          const hubMeta = RAMAZON_BUYER_HUBS[ramazonHubZone];
          addFeedMessage(`💻 ${hubMeta.name}: Wholesale gadget/cargo buyer open! Offload Ramazon trunk cargo for clean Naira.`);
        }
      } else if (parkedRamazonHubRef.current && (!ramazonHubZone || (!sim.isSteppedDown && sim.speed >= 10))) {
        parkedRamazonHubRef.current = null;
        setParkedRamazonHub(null);
      }

      // 3B-6B3. UNILAG Akoka Campus Pull-Up Detection
      const unilagZone = engineRef.current ? engineRef.current.getIntersectingUnilagZone() : null;
      if (unilagZone && (sim.isSteppedDown || sim.speed < 12)) {
        if (parkedUnilagZoneRef.current?.id !== unilagZone.id) {
          parkedUnilagZoneRef.current = unilagZone;
          setParkedUnilagZone(unilagZone);
          addFeedMessage('🎓 UNIVERSITY OF LAGOS (UNILAG): Enroll in Computer Science, Finance, Law, Pilot, or Medicine!');
        }
      } else if (parkedUnilagZoneRef.current && (!unilagZone || (!sim.isSteppedDown && sim.speed >= 12))) {
        parkedUnilagZoneRef.current = null;
        setParkedUnilagZone(null);
      }

      // 3B-6B4. 5 Rentable Office Spaces (3 Island, 2 Mainland) Pull-Up Detection
      const officeZone = engineRef.current ? engineRef.current.getIntersectingOfficeZone() : null;
      if (officeZone && (sim.isSteppedDown || sim.speed < 12)) {
        if (parkedOfficeZoneRef.current?.id !== officeZone.id) {
          parkedOfficeZoneRef.current = officeZone;
          setParkedOfficeZone(officeZone);
          addFeedMessage(`🏢 ${officeZone.name} (${officeZone.corridor}): Open MyBiz on your Phone to rent or assign NPC staff!`);
        }
      } else if (parkedOfficeZoneRef.current && (!officeZone || (!sim.isSteppedDown && sim.speed >= 12))) {
        parkedOfficeZoneRef.current = null;
        setParkedOfficeZone(null);
      }

      // 3B-6C. Bangote Refinery Complex (Epe Industrial Corridor, z = 11135..11385m)
      const refineryZone = engineRef.current ? engineRef.current.getIntersectingBangoteRefineryZone() : null;
      if (refineryZone && !sim.isSteppedDown) {
        if (!parkedBangoteRefineryRef.current || parkedBangoteRefineryRef.current.id !== refineryZone.id) {
          parkedBangoteRefineryRef.current = refineryZone;
          addFeedMessage(`🏭 ${refineryZone.name.toUpperCase()}: #1 Baliko Bangote Petrochemical Complex • Epe!`);
        }
      } else if (parkedBangoteRefineryRef.current && !refineryZone) {
        parkedBangoteRefineryRef.current = null;
      }

      // 3B-6D. Lagos Island Beaches (Bar Beach, Oniru, Elegushi, Atican)
      const beachZone = engineRef.current ? engineRef.current.getIntersectingIslandBeach() : null;
      if (beachZone && sim.isSteppedDown) {
        if (
          !parkedIslandBeachRef.current ||
          parkedIslandBeachRef.current.id !== beachZone.id ||
          parkedIslandBeachRef.current.onSand !== beachZone.onSand
        ) {
          if (!parkedIslandBeachRef.current || parkedIslandBeachRef.current.id !== beachZone.id) {
            addFeedMessage(
              `🏖️ ${beachZone.name.toUpperCase()}: ${
                beachZone.onSand
                  ? 'Enjoying the Atlantic shoreline!'
                  : 'Stroll onto the sand or cool off in the ocean!'
              }`
            );
          }
          parkedIslandBeachRef.current = beachZone;
          setParkedIslandBeach(beachZone);
        }
      } else if (parkedIslandBeachRef.current && (!beachZone || !sim.isSteppedDown)) {
        parkedIslandBeachRef.current = null;
        setParkedIslandBeach(null);
      }

      // 3B-7. Hotel & Short-Let Zone Pull-Up Detection
      const hotelZone = engineRef.current ? engineRef.current.getIntersectingHotelZone() : null;
      if (hotelZone && !sim.isSteppedDown && sim.speed < 10) {
        if (!parkedHotelZoneRef.current || parkedHotelZoneRef.current.id !== hotelZone.id) {
          parkedHotelZoneRef.current = hotelZone;
          setParkedHotelZone(hotelZone);
          addFeedMessage(
            `🏨 ${hotelZone.name} (${hotelZone.floors}F${hotelZone.hasRooftopPool ? ' · Rooftop Pool' : ''}): Check in or tour suites!`
          );
        }
      } else if (parkedHotelZoneRef.current && (!hotelZone || sim.isSteppedDown || sim.speed >= 10)) {
        parkedHotelZoneRef.current = null;
        setParkedHotelZone(null);
      }

      // 3B-7B. Private Drive-In Garage Pull-Up Detection (6 garages across Mainland & Island)
      const garageZone = engineRef.current ? engineRef.current.getIntersectingGarageZone() : null;
      if (garageZone && !sim.isSteppedDown && sim.speed < 10) {
        if (!parkedGarageRef.current || parkedGarageRef.current.id !== garageZone.garage.id) {
          parkedGarageRef.current = garageZone.garage;
          setParkedGarage(garageZone.garage);
          const isOwnedG = ownedGarageIdsRef.current.includes(garageZone.garage.id);
          addFeedMessage(
            isOwnedG
              ? `🏠 ${garageZone.garage.name}: Owned Private Garage! Park & save your vehicle or retrieve a stored car.`
              : `🏠 ${garageZone.garage.name}: Private 1-Car Garage for sale (₦${garageZone.garage.priceNaira.toLocaleString()}).`
          );
        }
      } else if (parkedGarageRef.current && (!garageZone || sim.isSteppedDown || sim.speed >= 10)) {
        parkedGarageRef.current = null;
        setParkedGarage(null);
      }

      // 3B-8. OutDrive / OutDrive X Two-Stage Driver Dispatch: Pickup Rider -> Drop Off at Destination
      const activeJobNow = activeOutDriveJobRef.current;
      if (activeJobNow && !sim.isSteppedDown && sim.speed < 12) {
        const nowOdMs = Date.now();
        if (activeJobNow.status === 'PICKING_UP') {
          const pickupStop = activeJobNow.pickupStopUid
            ? (currentGameState.junctions || []).find((j) => j.uid === activeJobNow.pickupStopUid)
            : undefined;
          const px =
            typeof activeJobNow.pickupX === 'number'
              ? activeJobNow.pickupX
              : pickupStop
                ? (pickupStop.isOffCorridor ? (pickupStop.xOffsetMeters || 0) : 0)
                : 0;
          const pz =
            typeof activeJobNow.pickupZ === 'number'
              ? activeJobNow.pickupZ
              : pickupStop?.distanceMarkerMeters ?? 0;
          const distPickup = activeJobNow.pickupIsOffCorridor || pickupStop?.isOffCorridor
            ? Math.hypot(sim.laneOffset - px, sim.distanceTraveled - pz)
            : Math.abs(sim.laneOffset) <= 32
              ? Math.abs(sim.distanceTraveled - pz)
              : Infinity;

          if (distPickup <= 42) {
            const pickupCurbCheck = pickupStop
              ? getBusStopCurbLaneCheck(pickupStop, sim.laneOffset)
              : {
                  inCurbLane:
                    activeJobNow.pickupIsOffCorridor ||
                    (Math.abs(sim.laneOffset) >= 19.2 && Math.abs(sim.laneOffset) <= 28.0),
                  hint: 'Pull into the last lane close to the bus stop first.',
                };
            if (!pickupCurbCheck.inCurbLane) {
              if (nowOdMs - outDriveDoorWarnAtRef.current > 3500) {
                outDriveDoorWarnAtRef.current = nowOdMs;
                triggerCashToast(0, 'Pull into the last lane beside the stop!');
                addFeedMessage(`🚏 OUTDRIVE PICKUP: ${pickupCurbCheck.hint}`);
              }
            } else if (Math.abs(sim.speed) > BOARDING_FULL_STOP_KMH) {
              if (nowOdMs - outDriveDoorWarnAtRef.current > 3500) {
                outDriveDoorWarnAtRef.current = nowOdMs;
                triggerCashToast(0, 'Stop completely for OutDrive pickup!');
                addFeedMessage('🛑 OUTDRIVE PICKUP: Come to a complete stop before your rider can board!');
              }
            } else if (!isKekeVehicle && (sim.doorLocked || sim.doorState !== 'OPEN')) {
              if (nowOdMs - outDriveDoorWarnAtRef.current > 3500) {
                outDriveDoorWarnAtRef.current = nowOdMs;
                triggerCashToast(
                  0,
                  sim.doorLocked ? '🔒 Unlock & open door for OutDrive pickup!' : '🚪 Open door [O] for OutDrive pickup!'
                );
                addFeedMessage(
                  sim.doorLocked
                    ? `🔒 OUTDRIVE PICKUP: Unlock ([L]) & open your door ([O]) so ${activeJobNow.passengerLabel || 'the rider'} can board at ${activeJobNow.pickupStopName || 'curb'}!`
                    : `🚪 OUTDRIVE PICKUP: Open your door ([O]) so ${activeJobNow.passengerLabel || 'the rider'} can board!`
                );
              }
            } else {
              const curPax = currentGameState.bus.passengers || [];
              const cap = currentGameState.bus.capacity || 4;
              if (curPax.length >= cap) {
                if (nowOdMs - outDriveDoorWarnAtRef.current > 4000) {
                  outDriveDoorWarnAtRef.current = nowOdMs;
                  addFeedMessage(`🚌 VEHICLE FULL (${curPax.length}/${cap}): Drop off a passenger before picking up your OutDrive rider!`);
                }
              } else {
                const odDestStop = (currentGameState.junctions || []).find((j) => j.uid === activeJobNow.stopUid);
                const riderPax: Passenger = {
                  id: `outdrive-pax-${Date.now()}`,
                  name: activeJobNow.passengerLabel || 'OutDrive VIP',
                  archetype: 'CORPORATE',
                  archetypeLabel: activeJobNow.tier === 'OUTDRIVE_X' ? '👑 OutDrive X VIP' : '🚘 Out Drive VIP',
                  destination: (odDestStop?.destinationTag || activeJobNow.stopName) as LagosDestination,
                  destinationUid: activeJobNow.stopUid,
                  fare: activeJobNow.fareNaira,
                  amountTendered: activeJobNow.fareNaira,
                  changeNeeded: 0,
                  changeGiven: 0,
                  seatsTaken: 1,
                  paid: true,
                  patience: 100,
                  maxPatience: 100,
                  hasBigBill: false,
                  hasBootCargo: false,
                  cargoFee: 0,
                  seatedAt: curPax.length,
                  satisfaction: 'HAPPY',
                };
                const nextPax = [...curPax, riderPax];
                currentGameState.bus = { ...currentGameState.bus, passengers: nextPax };
                passengersCountRef.current = nextPax.length;
                setGameState((prev) => ({
                  ...prev,
                  bus: { ...prev.bus, passengers: [...(prev.bus.passengers || []), riderPax] },
                }));
                soundEngine.playPassengerBoarding();
                soundEngine.playCoin();
                triggerCashToast(
                  0,
                  `🙋 Picked up ${activeJobNow.passengerLabel || 'Rider'} → ${activeJobNow.stopName}`
                );
                onPickupOutDriveCustomerRef.current?.();
              }
            }
          }
        } else {
          const destStop = (currentGameState.junctions || []).find((j) => j.uid === activeJobNow.stopUid);
          const reachedByCoords =
            typeof activeJobNow.targetX === 'number' &&
            typeof activeJobNow.targetZ === 'number' &&
            Math.hypot(sim.laneOffset - activeJobNow.targetX, sim.distanceTraveled - activeJobNow.targetZ) <= 45;
          const reachedByStop =
            Boolean(destStop) && Math.abs(sim.distanceTraveled - destStop!.distanceMarkerMeters) <= 45;
          if (reachedByCoords || reachedByStop) {
            if (!isKekeVehicle && sim.doorLocked) {
              if (nowOdMs - outDriveDoorWarnAtRef.current > 3500) {
                outDriveDoorWarnAtRef.current = nowOdMs;
                triggerCashToast(0, '🔒 Unlock door ([L]) for OutDrive drop-off!');
                addFeedMessage(
                  `🔒 OUTDRIVE ARRIVAL: Unlock your door ([L]) at ${activeJobNow.stopName} so your client can alight and pay!`
                );
              }
            } else {
              if (!isKekeVehicle && sim.doorState === 'CLOSED') {
                sim.doorState = 'OPEN';
                setDoorState('OPEN');
                soundEngine.playDoorSlide(true);
              }
              const keptPax = (currentGameState.bus.passengers || []).filter(
                (p) => !p.id.startsWith('outdrive-pax-')
              );
              currentGameState.bus = { ...currentGameState.bus, passengers: keptPax };
              passengersCountRef.current = keptPax.length;
              setGameState((prev) => ({
                ...prev,
                bus: {
                  ...prev.bus,
                  passengers: (prev.bus.passengers || []).filter((p) => !p.id.startsWith('outdrive-pax-')),
                },
              }));
              const acOk = Boolean(acActiveRef.current);
              onCompleteOutDriveJobRef.current?.(activeJobNow.fareNaira, acOk);
              if (acOk) {
                faresCollectedRef.current += activeJobNow.fareNaira;
                triggerCashToast(
                  activeJobNow.fareNaira,
                  `+${activeJobNow.fareNaira.toLocaleString()} ${activeJobNow.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive'}`
                );
              }
            }
          }
        }
      }

      // 3B-9. Active Crime Drop / Supplier Errand / Darkweb Buyer Proximity while Driving/Parked
      const ct = activeCrimeTargetRef.current;
      const hitCrimeDrop =
        ct && !sim.isSteppedDown && sim.speed < 28 && Math.abs(sim.distanceTraveled - ct.z) < 42 && Math.abs(sim.laneOffset - ct.x) < 68
          ? ct
          : null;
      const nextCrimeKey = hitCrimeDrop ? `${hitCrimeDrop.kind}|${hitCrimeDrop.id}` : '';
      if (nextCrimeKey !== nearbyDrivingCrimeDropKeyRef.current) {
        nearbyDrivingCrimeDropKeyRef.current = nextCrimeKey;
        setNearbyDrivingCrimeDrop(hitCrimeDrop);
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

      // 3C-2. Ajah Waterside & Ikorodu Lagoon Boat Jetty Ferry Crossing Detection
      const jettyZone = engineRef.current ? engineRef.current.getIntersectingBoatJettyZone() : null;
      if (jettyZone) {
        if (!activeBoatJettyRef.current || activeBoatJettyRef.current.id !== jettyZone.id) {
          activeBoatJettyRef.current = jettyZone;
          setActiveBoatJetty(jettyZone);
        }
      } else if (activeBoatJettyRef.current) {
        activeBoatJettyRef.current = null;
        setActiveBoatJetty(null);
      }

      // 4. Bokuaa Supermarket & Roadside Shop Detection (Pulling up near shop curb)
      const shops = currentGameState.roadsideShops || [];
      const zoneShop = engineRef.current ? engineRef.current.getIntersectingShopZone() : null;
      const nearShop =
        zoneShop ||
        shops.find((s) => {
          const sx = s.xOffsetMeters ?? (s.side === 'LEFT' ? 20.5 : -20.5);
          return Math.abs(s.distanceMarkerMeters - sim.distanceTraveled) < 24 && Math.hypot(sx - sim.laneOffset) < 22;
        });
      if (nearShop && sim.speed < 8) {
        if (!activeShopRef.current || activeShopRef.current.id !== nearShop.id) {
          activeShopRef.current = nearShop;
          setActiveShop(nearShop);
        }
      } else if (activeShopRef.current && (!nearShop || sim.speed >= 8)) {
        activeShopRef.current = null;
        setActiveShop(null);
      }

      // 4B. Joint Police & LASTWA Compound Detection (Driving into compound or approaching gate)
      const policeZone = engineRef.current ? engineRef.current.getIntersectingPoliceLastwaCompound() : null;
      if (policeZone) {
        if (
          !activePoliceCompoundRef.current ||
          activePoliceCompoundRef.current.id !== policeZone.id ||
          activePoliceCompoundRef.current.insideOffice !== policeZone.insideOffice
        ) {
          activePoliceCompoundRef.current = policeZone;
          setActivePoliceCompound(policeZone);
        }
      } else if (activePoliceCompoundRef.current) {
        activePoliceCompoundRef.current = null;
        setActivePoliceCompound(null);
      }
      }

      // Reverse Safety Beep & Mechanical Engine Sound (Only beeps while reversing, not while sitting stationary)
      if (inp.gear === 'R' && inp.isEngineRunning && !sim.isSteppedDown && sim.speed > 1.2) {
        reverseBeepTimer += dt;
        if (reverseBeepTimer >= 1.15) {
          reverseBeepTimer = 0;
          soundEngine.playReverseBeep();
        }
      } else {
        reverseBeepTimer = 0;
      }

      // Continuous dynamic engine audio loop: updates pitch/volume smoothly only when RPM/speed/gear/rev changes
      if (inp.isEngineRunning && !sim.isSteppedDown) {
        soundEngine.updateEngine(sim.speed, inp.gear, currentGameState.bus.id, Boolean(inp.gas));
      } else if (sim.isSteppedDown && inp.isEngineRunning) {
        soundEngine.updateEngine(0, 'P', currentGameState.bus.id, false);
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
        if (j.isOffCorridor) {
          const d = Math.hypot(sim.laneOffset - (j.xOffsetMeters || 0), j.distanceMarkerMeters - sim.distanceTraveled);
          if (d <= 55 && d < closestAbsDist) {
            closestAbsDist = d;
            nearJunc = j;
          }
        } else if (Math.abs(sim.laneOffset) <= 28) {
          const d = Math.abs(j.distanceMarkerMeters - sim.distanceTraveled);
          const detectRadius = j.distanceMarkerMeters <= 5400 ? 40 : 55;
          if (d <= detectRadius && d < closestAbsDist) {
            closestAbsDist = d;
            nearJunc = j;
          }
        }
      }

      const onTmbCorridor = sim.laneOffset > 22 && sim.distanceTraveled >= 2000 && sim.distanceTraveled <= 9600;
      const isHeadingNorthboundNow = Math.cos(sim.headingYaw) < -0.15;
      let upcomingIdx = -1;
      if (nearJunc) {
        upcomingIdx = juncs.findIndex((j) => j.uid === nearJunc!.uid);
      } else {
        let bestStopDist = Infinity;
        for (let ji = 0; ji < juncs.length; ji++) {
          const j = juncs[ji];
          if (j.isOffCorridor) {
            const isBridgeOrIsland = (j.xOffsetMeters || 0) > 22;
            if (isBridgeOrIsland) {
              if (!onTmbCorridor) continue;
              const dz = isHeadingNorthboundNow
                ? sim.distanceTraveled - j.distanceMarkerMeters
                : j.distanceMarkerMeters - sim.distanceTraveled;
              if (dz > -20 && dz < bestStopDist) {
                bestStopDist = dz;
                upcomingIdx = ji;
              }
            } else if (sim.laneOffset < -22 && Math.abs(j.distanceMarkerMeters - sim.distanceTraveled) <= 130) {
              upcomingIdx = ji;
              break;
            }
          } else if (!onTmbCorridor) {
            const dz = isHeadingNorthboundNow
              ? sim.distanceTraveled - j.distanceMarkerMeters
              : j.distanceMarkerMeters - sim.distanceTraveled;
            if (dz > -16 && dz < bestStopDist) {
              bestStopDist = dz;
              upcomingIdx = ji;
            }
          }
        }
      }
      if (upcomingIdx !== -1 && upcomingIdx !== sim.activeJunctionIndex) {
        sim.activeJunctionIndex = upcomingIdx;
      }

      // 5A-0. DIRECT DESTINATION BUS-STOP ALIGHTING CHECK (Disabled in Story Mode)
      // Runs independently of nearJunc/boardingTimer/cleared state so passengers ALWAYS drop off cleanly at their stop!
      const isImpoundedNow = isPoliceModalOpenRef.current || impoundFineDueRef.current > 0;
      if (!isStoryDriveActive && !sim.finished && !isImpoundedNow && (currentGameState.bus.passengers || []).length > 0) {
        const matchedDrops: Array<{ p: Passenger; stop: JunctionStop }> = [];
        let sawTooFastDropStop: string | null = null;
        for (const p of currentGameState.bus.passengers || []) {
          if (
            p.id.startsWith('outdrive-pax-') ||
            alightedProcessedIdsRef.current.has(p.id) ||
            overrunProcessedRef.current.has(p.id)
          ) {
            continue;
          }
          const destJ = juncs.find((j) =>
            p.destinationUid
              ? j.uid === p.destinationUid
              : p.destination === j.destinationTag ||
                (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
          );
          if (!destJ) continue;
          const distToStop = destJ.isOffCorridor
            ? Math.hypot(sim.laneOffset - (destJ.xOffsetMeters || 0), destJ.distanceMarkerMeters - sim.distanceTraveled)
            : Math.abs(sim.laneOffset) <= 32
            ? Math.abs(destJ.distanceMarkerMeters - sim.distanceTraveled)
            : Infinity;
          const alightRadius = !destJ.isOffCorridor && destJ.distanceMarkerMeters <= 5400 ? 40 : 55;
          if (distToStop <= alightRadius) {
            if (sim.speed < 15 || sim.isSteppedDown) {
              matchedDrops.push({ p, stop: destJ });
            } else {
              sawTooFastDropStop = destJ.name;
            }
          }
        }

        if (sawTooFastDropStop && matchedDrops.length === 0 && Date.now() - slowDropWarnAtRef.current > 3500) {
          slowDropWarnAtRef.current = Date.now();
          triggerCashToast(0, `⚠️ Slow under 15 km/h to drop at ${sawTooFastDropStop}!`);
        }

        if (matchedDrops.length > 0) {
          if (!isKekeVehicle && sim.doorLocked) {
            if (Date.now() - lastDoorLockWarnAtRef.current > 3500) {
              lastDoorLockWarnAtRef.current = Date.now();
              triggerCashToast(0, `🔒 Unlock door ([L]) to drop at ${matchedDrops[0].stop.name}!`);
              addFeedMessage(
                `🔒 DOOR LOCKED: Unlock the door ([L] or 🔓 UNLOCK) so ${matchedDrops.length} passenger(s) can alight at ${matchedDrops[0].stop.name}!`
              );
            }
          } else {
          if (!isKekeVehicle) {
            if (sim.doorState === 'CLOSED') {
              sim.doorState = 'OPEN';
              setDoorState('OPEN');
            }
            soundEngine.playDoorSlide(true);
          }

          const droppedIds = new Set(matchedDrops.map((m) => m.p.id));
          const droppedWireCole = matchedDrops.some((m) => m.p.id.startsWith('wire-cole-pax-') || m.p.name === 'Mr. Cole');
          if (droppedWireCole && wireColeRideStageRef.current === 'ONBOARD') {
            wireColeRideStageRef.current = 'NONE';
            onTriggerWireBagEventRef.current?.();
          }
          matchedDrops.forEach((m) => alightedProcessedIdsRef.current.add(m.p.id));
          const touchedStopUids = new Set(matchedDrops.map((m) => m.stop.uid));
          const stopNameByPaxId = new Map(matchedDrops.map((m) => [m.p.id, m.stop.name]));

          let cashCollected = 0;
          let baseFareCollected = 0;
          const alightedLogs: string[] = [];
          for (const { p, stop } of matchedDrops) {
            passengersDeliveredRef.current += 1;
            tripsCompletedRef.current += 1;
            if (p.archetypeLabel === '🚘 Out Drive VIP') {
              onRecordUberTripRef.current?.(p.fare);
            }
            const baseFareDue = !p.paid ? Math.max(200, Math.round(p.fare)) : 0;
            let tipBonus = 0;
            if (p.archetypeLabel?.includes('Flight Rush') && p.patience >= 45) {
              tipBonus = 300;
              alightedLogs.push(`✈️ FLIGHT RUSH TIP: ${p.name} tipped +₦300 for catching their flight on time!`);
            } else if (p.patience >= 75) {
              tipBonus = p.archetype === 'PREACHER' ? 100 : 50;
              alightedLogs.push(`😊 SATISFACTION TIP: ${p.name} tipped +₦${tipBonus} for a smooth, safe trip!`);
            } else if (p.patience < 30) {
              tipBonus = -Math.min(50, Math.round(p.fare * 0.25));
              alightedLogs.push(`😤 ROUGH RIDE DEDUCTION: ${p.name} complained about reckless driving (-₦${Math.abs(tipBonus)}).`);
            }
            const dropTotal = Math.max(0, baseFareDue + tipBonus);
            baseFareCollected += baseFareDue;
            cashCollected += dropTotal;
            alightedLogs.push(
              baseFareDue > 0
                ? `💵 ALIGHTED & PAID: ${p.name} dropped at ${stop.name} (+₦${dropTotal.toLocaleString()})!`
                : dropTotal > 0
                  ? `😊 ALIGHTED (Fare Paid): ${p.name} dropped at ${stop.name} (+₦${dropTotal.toLocaleString()} tip)!`
                  : `🚶 ALIGHTED: ${p.name} dropped off at ${stop.name}.`
            );
          }

          credDropBufferRef.current += matchedDrops.length;
          const credEarnedNow = Math.floor(credDropBufferRef.current / 30);
          credDropBufferRef.current %= 30;

          if (bronzeCrossEquipped && cashCollected > 0) {
            cashCollected = Math.round(cashCollected * 1.12);
          }
          if (cashCollected > 0) {
            soundEngine.playCoin();
            faresCollectedRef.current += cashCollected;
            const toastLabel =
              baseFareCollected > 0
                ? `+₦${cashCollected.toLocaleString()} Drop-Off Fare!`
                : `+₦${cashCollected.toLocaleString()} Tip (Fare Already Paid)`;
            triggerCashToast(cashCollected, toastLabel);
          }
          if (credEarnedNow > 0) {
            alightedLogs.push(`⭐ STREET CRED +${credEarnedNow} (30 passenger drop-offs!)`);
          }
          alightedLogs.slice(0, 4).forEach((msg) => addFeedMessage(msg));

          const nextWallet = currentGameState.walletNaira + cashCollected;
          const nextCred = currentGameState.streetCred + credEarnedNow;
          const remainingAfterDrop = (currentGameState.bus.passengers || []).filter((p) => !droppedIds.has(p.id));
          currentGameState.walletNaira = nextWallet;
          currentGameState.streetCred = nextCred;
          currentGameState.bus = { ...currentGameState.bus, passengers: remainingAfterDrop };
          passengersCountRef.current = remainingAfterDrop.length;
          onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });

          setGameState((prev) => {
            const remainingPassengers = (prev.bus.passengers || []).filter((p) => !droppedIds.has(p.id));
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
              walletNaira: prev.walletNaira + cashCollected,
              streetCred: prev.streetCred + credEarnedNow,
              junctions: updatedJuncs,
            };
          });
          void stopNameByPaxId;
          }
        }
      }

      // 5A-0B. "DRIVER OWA OO!" PASSENGER APPROACH CALLOUT
      if (!isStoryDriveActive && !sim.finished && !sim.isSteppedDown && sim.speed > 2) {
        const onboardForOwa = currentGameState.bus.passengers || [];
        const activeDestUids = new Set<string>();
        const newlyApproachingStops = new Map<string, { stopName: string; speakers: string[] }>();

        for (const p of onboardForOwa) {
          if (alightedProcessedIdsRef.current.has(p.id) || overrunProcessedRef.current.has(p.id)) continue;
          const destJ = juncs.find((j) =>
            p.destinationUid
              ? j.uid === p.destinationUid
              : p.destination === j.destinationTag ||
                (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
          );
          if (!destJ) continue;
          activeDestUids.add(destJ.uid);
          if (announcedOwaStopsRef.current.has(destJ.uid)) continue;

          let isApproachingStop = false;
          const minApproach = !destJ.isOffCorridor && destJ.distanceMarkerMeters <= 5400 ? 41 : 56;
          const maxApproach = !destJ.isOffCorridor && destJ.distanceMarkerMeters <= 5400 ? 150 : 185;
          if (destJ.isOffCorridor) {
            const euclid = Math.hypot(
              sim.laneOffset - (destJ.xOffsetMeters || 0),
              destJ.distanceMarkerMeters - sim.distanceTraveled
            );
            isApproachingStop = euclid > 56 && euclid <= 190;
          } else if (Math.abs(sim.laneOffset) <= 32) {
            const signedAhead = isHeadingNorthboundNow
              ? sim.distanceTraveled - destJ.distanceMarkerMeters
              : destJ.distanceMarkerMeters - sim.distanceTraveled;
            isApproachingStop = signedAhead > minApproach && signedAhead <= maxApproach;
          }

          if (isApproachingStop) {
            const existing = newlyApproachingStops.get(destJ.uid);
            if (existing) {
              existing.speakers.push(p.name);
            } else {
              newlyApproachingStops.set(destJ.uid, { stopName: destJ.name, speakers: [p.name] });
            }
          }
        }

        // Clear stops that no longer have onboard passengers
        Array.from(announcedOwaStopsRef.current).forEach((uid) => {
          if (!activeDestUids.has(uid)) {
            announcedOwaStopsRef.current.delete(uid);
          }
        });

        if (newlyApproachingStops.size > 0) {
          const stopNames: string[] = [];
          const speakerNames: string[] = [];
          newlyApproachingStops.forEach((info, uid) => {
            announcedOwaStopsRef.current.add(uid);
            stopNames.push(info.stopName);
            speakerNames.push(info.speakers[0]);
          });
          setOwaCalloutBanner({ id: Date.now(), stopNames, speakerNames });
          if (owaCalloutTimerRef.current !== null) window.clearTimeout(owaCalloutTimerRef.current);
          owaCalloutTimerRef.current = window.setTimeout(() => {
            setOwaCalloutBanner(null);
            owaCalloutTimerRef.current = null;
          }, 5000);
          soundEngine.playDoorSlap();
          addFeedMessage(
            `🗣️ ${speakerNames[0]}: "Driver owa oo! ${stopNames.join(' / ')} bus stop!"`
          );
        }
      } else if (announcedOwaStopsRef.current.size > 0 && (currentGameState.bus.passengers || []).length === 0) {
        announcedOwaStopsRef.current.clear();
      }

      if (nearJunc && !isStoryDriveActive) {
        const distToJunc = nearJunc.isOffCorridor
          ? Math.hypot(sim.laneOffset - (nearJunc.xOffsetMeters || 0), nearJunc.distanceMarkerMeters - sim.distanceTraveled)
          : nearJunc.distanceMarkerMeters - sim.distanceTraveled;
        const isCommercialPaxVehicle = isCommercialPassengerVehicleId(currentGameState.bus.id);
        const stopThreshold = !nearJunc.isOffCorridor && nearJunc.distanceMarkerMeters <= 5400 ? 36 : 45;
        const isAtStop = Math.abs(distToJunc) <= stopThreshold && sim.speed <= 24;
        const curbLaneCheck = getBusStopCurbLaneCheck(nearJunc, sim.laneOffset);
        const isStoppedForBoarding = Math.abs(sim.speed) <= BOARDING_FULL_STOP_KMH;
        const isReadyToBoardAtStop = isAtStop && curbLaneCheck.inCurbLane && isStoppedForBoarding;
        const goingLeftNorthStop = resolveStopPickupSideDirection(nearJunc, sim.laneOffset, sim.headingYaw);
        const hasDownstreamStops =
          getDirectionalTargetStops(juncs, nearJunc, goingLeftNorthStop, isKekeVehicle).length > 0;
        const seatsFree = (currentGameState.bus.passengers?.length || 0) < (currentGameState.bus.capacity || 14);
        const waitingBootOpen =
          !isKekeVehicle &&
          pendingBootCargoRef.current?.stopUid === nearJunc.uid &&
          bootStateRef.current !== 'OPEN';

        if (isCommercialPaxVehicle && isAtStop && !seatsFree && nearJunc.waitingPassengersCount > 0 && !nearJunc.cleared && fullBusWarnedStopRef.current !== nearJunc.uid) {
          fullBusWarnedStopRef.current = nearJunc.uid;
          addFeedMessage(`🚌 BUS FULL (${currentGameState.bus.passengers?.length}/${currentGameState.bus.capacity}): Drop off passengers at their stops first!`);
        }

        const doorReady =
          isCommercialPaxVehicle &&
          (isKekeVehicle ? sim.speed <= 16 : !sim.doorLocked && sim.doorState === 'OPEN');
        if (
          isCommercialPaxVehicle &&
          isAtStop &&
          !isKekeVehicle &&
          sim.doorLocked &&
          !nearJunc.cleared &&
          nearJunc.waitingPassengersCount > 0 &&
          seatsFree &&
          Date.now() - lastDoorLockWarnAtRef.current > 4500
        ) {
          lastDoorLockWarnAtRef.current = Date.now();
          addFeedMessage(
            `🔒 DOOR LOCKED AT ${nearJunc.name}: Unlock ([L]) & open door ([O]) so waiting commuters can board!`
          );
        }
        const activeDayNum = currentGameState.dayNumber || 1;
        const hasValidDailyTicket = Boolean(
          currentGameState.dailyTicketPaid &&
            (currentGameState.dailyTicketPaidDay ?? activeDayNum) === activeDayNum
        );

        const isPickingUpPassengersNow = isCommercialPaxVehicle && !nearJunc.cleared && nearJunc.waitingPassengersCount > 0 && seatsFree;

        // NURTW Daily Park Ticket auto-issue ONLY when picking up at a Major Motor Park (never on drop-off only!)
        if (isAtStop && isPickingUpPassengersNow && NURTW_MAJOR_PARK_UIDS.has(nearJunc.uid) && !hasValidDailyTicket) {
          const promptKey = `${nearJunc.uid}-day-${activeDayNum}`;
          if (!parkTicketPromptedStopsRef.current.has(promptKey)) {
            parkTicketPromptedStopsRef.current.add(promptKey);
            const ticketFee = getDailyNurtwTicketCost(currentGameState.bus.id, nearJunc.uid);
            if (currentGameState.walletNaira >= ticketFee) {
              const nextWallet = currentGameState.walletNaira - ticketFee;
              bribesSettledRef.current += ticketFee;
              currentGameState.walletNaira = nextWallet;
              currentGameState.dailyTicketPaid = true;
              currentGameState.dailyTicketPaidDay = activeDayNum;
              onUpdateSaveRef.current?.({
                walletNaira: nextWallet,
                dailyTicketPaid: true,
                dailyTicketPaidDay: activeDayNum,
              });
              setGameStateRef.current((prev) => ({
                ...prev,
                walletNaira: Math.max(0, prev.walletNaira - ticketFee),
                dailyTicketPaid: true,
                dailyTicketPaidDay: activeDayNum,
              }));
              appendFinanceLogRef.current({
                title: `NURTW Daily Park Ticket (${nearJunc.name})`,
                amount: ticketFee,
                kind: 'DEBIT',
                category: 'NURTW',
              });
              soundEngine.playCoin();
              triggerCashToastRef.current(-ticketFee, `-₦${ticketFee} NURTW Daily Ticket Paid`);
              addFeedMessageRef.current(
                `🟩 NURTW PARK TICKET PAID (${nearJunc.name}): ₦${ticketFee.toLocaleString()} daily union ticket valid until midnight!`
              );
            } else {
              addFeedMessageRef.current(
                `⚠️ NURTW UNPAID (${nearJunc.name}): Need ₦${ticketFee.toLocaleString()} cash for today's park ticket — watch out for Agberos!`
              );
            }
          }
        }

        // Occasional Bus-Stop NURTW Union Dispatch Levy ONLY when picking up passengers (never on drop-off only!)
        if (
          isAtStop &&
          doorReady &&
          isPickingUpPassengersNow &&
          !NURTW_MAJOR_PARK_UIDS.has(nearJunc.uid) &&
          !stopLevyChargedUidsRef.current.has(nearJunc.uid)
        ) {
          stopLevyChargedUidsRef.current.add(nearJunc.uid);
          if (Math.random() < (hasValidDailyTicket ? 0.22 : 0.36)) {
            const levyAmt = isKekeVehicle ? 100 : 200;
            if (currentGameState.walletNaira >= levyAmt) {
              const nextWallet = currentGameState.walletNaira - levyAmt;
              bribesSettledRef.current += levyAmt;
              currentGameState.walletNaira = nextWallet;
              onUpdateSaveRef.current?.({ walletNaira: nextWallet });
              setGameStateRef.current((prev) => ({
                ...prev,
                walletNaira: Math.max(0, prev.walletNaira - levyAmt),
              }));
              appendFinanceLogRef.current({
                title: `Bus Stop Dispatch Levy (${nearJunc.name})`,
                amount: levyAmt,
                kind: 'DEBIT',
                category: 'NURTW',
              });
              soundEngine.playCoin();
              triggerCashToastRef.current(-levyAmt, `-₦${levyAmt} Park Agbero Stop Levy`);
              addFeedMessageRef.current(
                `🟩 UNION STOP LEVY (${nearJunc.name}): Dropped ₦${levyAmt} dispatch ticket to local NURTW boys.`
              );
            }
          }
        }

        // Bus-Stop-Only Waybill Offers (strictly offered ONLY while parked at a designated bus stop!)
        if (
          isAtStop &&
          Math.abs(sim.speed) < 3.0 &&
          !currentGameState.activeDelivery &&
          !currentGameState.availableDelivery &&
          !waybillOfferedStopsRef.current.has(nearJunc.uid)
        ) {
          waybillOfferedStopsRef.current.add(nearJunc.uid);
          const downstreamJobs = SAMPLE_DELIVERY_JOBS.filter((j) => {
            if (j.destinationMarkerMeters <= sim.distanceTraveled + 250) return false;
            if (isKekeVehicle) {
              const dLower = (j.destinationName || '').toLowerCase();
              const isIslandOrCms =
                dLower.includes('cms') ||
                dLower.includes('island') ||
                dLower.includes('lekki') ||
                dLower.includes('victoria') ||
                dLower.includes('vi') ||
                dLower.includes('ikoyi') ||
                dLower.includes('ajah') ||
                dLower.includes('epe') ||
                j.destinationMarkerMeters >= 5400;
              if (isIslandOrCms) return false;
            }
            return true;
          });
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
        if (isAtStop && (isKekeVehicle || sim.doorState === 'OPEN' || bootStateRef.current === 'OPEN') && currentGameState.activeDelivery) {
          const delJob = currentGameState.activeDelivery;
          const isDeliveryMatch =
            delJob.destinationJunctionUid === nearJunc.uid ||
            delJob.destinationName.toLowerCase().includes(nearJunc.name.toLowerCase());
          if (isDeliveryMatch) {
            soundEngine.playCoin();
            soundEngine.playHorn(true);
            waybillEarningsRef.current += Math.round(delJob.rewardNaira);
            tripsCompletedRef.current += 1;
            waybillCredBufferRef.current += 1;
            const waybillCredGain = Math.floor(waybillCredBufferRef.current / 10);
            waybillCredBufferRef.current %= 10;
            const finalWaybillReward = bronzeCrossEquipped ? Math.round(delJob.rewardNaira * 1.12) : delJob.rewardNaira;
            const nextWallet = currentGameState.walletNaira + finalWaybillReward;
            const nextCred = currentGameState.streetCred + waybillCredGain;
            currentGameState.walletNaira = nextWallet;
            currentGameState.streetCred = nextCred;
            currentGameState.activeDelivery = null;
            onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });
            triggerCashToast(delJob.rewardNaira, `+₦${delJob.rewardNaira.toLocaleString()} Waybill Delivered!${waybillCredGain > 0 ? ` (+${waybillCredGain} Cred)` : ''}`);
            addFeedMessage(`🎉 WAYBILL DELIVERED: ${delJob.itemName} handed over safely at ${nearJunc.name}! (+₦${delJob.rewardNaira.toLocaleString()}${waybillCredGain > 0 ? `, +${waybillCredGain} Street Cred` : ''})`);
            setGameState((prev) => ({
              ...prev,
              walletNaira: prev.walletNaira + delJob.rewardNaira,
              streetCred: prev.streetCred + waybillCredGain,
              activeDelivery: null,
            }));
          }
        }

        if (!isAtStop && pendingBootCargoRef.current) {
          pendingBootCargoRef.current = null;
          setBootCargoPrompt(null);
        }
        if (
          pendingPassengerOfferRef.current &&
          (!isReadyToBoardAtStop ||
            !doorReady ||
            pendingPassengerOfferRef.current.stopUid !== nearJunc.uid ||
            nearJunc.cleared ||
            nearJunc.waitingPassengersCount <= 0 ||
            !seatsFree)
        ) {
          pendingPassengerOfferRef.current = null;
          setPendingPassengerOffer(null);
        }

        // Faster boarding when AI Conductor is hired or when actively Shouting for passengers!
        const rawBoardingInterval = currentGameState.conductor.hasConductor ? 0.38 : 0.58;
        const baseBoardingInterval = heatFatigueRef.current ? rawBoardingInterval * 1.35 : rawBoardingInterval;
        const boardingInterval = shoutAttractBoostRef.current > 0 ? Math.max(0.18, baseBoardingInterval * 0.5) : baseBoardingInterval;
        const canBoardNow =
          mainlandPassengersUnlockedRef.current &&
          isCommercialPaxVehicle &&
          !parkedHouseRef.current &&
          isReadyToBoardAtStop &&
          doorReady &&
          !nearJunc.cleared &&
          nearJunc.waitingPassengersCount > 0 &&
          seatsFree &&
          hasDownstreamStops &&
          !waitingBootOpen &&
          !pendingPassengerOfferRef.current;

        if (
          mainlandPassengersUnlockedRef.current &&
          isCommercialPaxVehicle &&
          !parkedHouseRef.current &&
          isAtStop &&
          !isReadyToBoardAtStop &&
          !nearJunc.cleared &&
          nearJunc.waitingPassengersCount > 0 &&
          seatsFree &&
          hasDownstreamStops
        ) {
          const nowRuleMs = Date.now();
          if (nowRuleMs - lastBoardingRuleWarnAtRef.current > 4500) {
            lastBoardingRuleWarnAtRef.current = nowRuleMs;
            addFeedMessage(
              !curbLaneCheck.inCurbLane
                ? `🚏 ${nearJunc.name}: ${curbLaneCheck.hint}`
                : `🛑 ${nearJunc.name}: Come to a complete stop before passengers can board.`
            );
          }
        }

        if (
          !mainlandPassengersUnlockedRef.current &&
          isCommercialPaxVehicle &&
          isReadyToBoardAtStop &&
          doorReady &&
          !nearJunc.cleared &&
          nearJunc.waitingPassengersCount > 0 &&
          seatsFree
        ) {
          const nowMs = Date.now();
          if (nowMs - mainlandLockToastAtRef.current > 7000) {
            mainlandLockToastAtRef.current = nowMs;
            addFeedMessage('🪪 PASSENGERS LOCKED: Meet the Mainland Park Chairman & pay ₦5,000/week first to unlock passenger pickups!');
          }
        }

        if (canBoardNow) {
          // Conductor auto-shout when hired (solo drivers must shout manually!)
          if (currentGameState.conductor.hasConductor) {
            conductorAutoShoutTimerRef.current += dt;
            if (conductorAutoShoutTimerRef.current >= 5.5) {
              conductorAutoShoutTimerRef.current = 0;
              triggerConductorShout();
            }
          } else {
            conductorAutoShoutTimerRef.current = 0;
          }
          boardingTimer += dt * (shoutAttractBoostRef.current > 0 ? 1.8 : 1.0);
          sim.isBoarding = true;

          if (boardingTimer >= boardingInterval) {
            boardingTimer = 0;

            const isKekeNow = isThreeWheelerId(currentGameState.bus.id);
            const activeJ = currentGameState.junctions.find((j) => j.uid === nearJunc!.uid);
            if (activeJ && !activeJ.cleared) {
              const currentPassengers = [...(currentGameState.bus.passengers || [])];
              let cashCollected = 0;
              let alightedCount = 0;
              const feedMsgs: string[] = [];

              // Safety net alighting pass in case any passenger was queued right before boarding tick
              const remainingPassengers: Passenger[] = [];
              const alightedIdsHere = new Set<string>();
              for (const p of currentPassengers) {
                const isDropOffHere =
                  !p.id.startsWith('outdrive-pax-') &&
                  !alightedProcessedIdsRef.current.has(p.id) &&
                  (p.destinationUid
                    ? p.destinationUid === activeJ.uid
                    : p.destination === activeJ.destinationTag);

                if (isDropOffHere && !isImpoundedNow && (isKekeNow || !sim.doorLocked) && (sim.speed < 15 || sim.isSteppedDown)) {
                  alightedProcessedIdsRef.current.add(p.id);
                  alightedIdsHere.add(p.id);
                  alightedCount++;
                  passengersDeliveredRef.current += 1;
                  tripsCompletedRef.current += 1;
                  if (p.archetypeLabel === '🚘 Out Drive VIP') {
                    onRecordUberTripRef.current?.(p.fare);
                  }
                  const baseFareDue = !p.paid ? Math.max(200, Math.round(p.fare)) : 0;
                  let tipBonus = 0;
                  if (p.archetypeLabel?.includes('Flight Rush') && p.patience >= 45) {
                    tipBonus = 300;
                    feedMsgs.push(`✈️ FLIGHT RUSH TIP: ${p.name} tipped +₦300 for catching their flight on time!`);
                  } else if (p.archetype === 'CORPORATE' && p.patience >= 55) {
                    tipBonus = 50;
                    feedMsgs.push(`💼 FAST DROP TIP: Office Worker ${p.name} tipped +₦50 for arriving on time!`);
                  } else if (p.archetype === 'PREACHER' && sim.comfort >= 70) {
                    tipBonus = 100;
                    feedMsgs.push(`🤰 SMOOTH RIDE BONUS: VIP Mama ${p.name} tipped +₦100 for a smooth ride!`);
                  }
                  const dropTotal = Math.max(0, baseFareDue + tipBonus);
                  cashCollected += dropTotal;
                  feedMsgs.push(
                    baseFareDue > 0
                      ? `💵 ALIGHTED & PAID: ${p.name} dropped at ${activeJ.name} (+₦${dropTotal.toLocaleString()})!`
                      : dropTotal > 0
                        ? `😊 ALIGHTED (Fare Paid): ${p.name} dropped at ${activeJ.name} (+₦${dropTotal.toLocaleString()} tip)!`
                        : `🚶 ALIGHTED: ${p.name} dropped off at ${activeJ.name}.`
                  );
                } else {
                  remainingPassengers.push(p);
                }
              }

              let credEarnedNow = 0;
              if (alightedCount > 0) {
                if (!isKekeNow) soundEngine.playDoorSlide(true);
                credDropBufferRef.current += alightedCount;
                credEarnedNow = Math.floor(credDropBufferRef.current / 5);
                credDropBufferRef.current %= 5;
              }

              const busCapacity = currentGameState.bus.capacity || 14;
              const seatsUsed = remainingPassengers.length;
              const remainingWaiting = activeJ.waitingPassengersCount;
              const goingLeftNorthNow = resolveStopPickupSideDirection(activeJ, sim.laneOffset, sim.headingYaw);
              const allStops = currentGameState.junctions || [];
              const islandBridgeStops = allStops.filter((j) => isIslandLocationStop(j));
              const isIslandStop = isIslandLocationStop(activeJ);
              const downstreamStops = getDirectionalTargetStops(
                allStops,
                activeJ,
                goingLeftNorthNow,
                isKekeNow
              );

              const blockedByIslandPass = isIslandLocationStop(activeJ) && !hasValidIslandWorkPassRef.current;
              if (blockedByIslandPass && Date.now() - islandPassWarnAtRef.current > 6000) {
                islandPassWarnAtRef.current = Date.now();
                setIslandPassPromptStop(activeJ.name);
                triggerCashToast(0, '🪪 Buy Island Work Pass (₦15k)');
                feedMsgs.push(
                  `🪪 ISLAND WORK PASS REQUIRED: Buy your Lagos Island Work Pass (₦15,000) to pick up commuters at ${activeJ.name}!`
                );
              }

              const blockedByOutDrive = Boolean(activeOutDriveJobRef.current);
              if (blockedByOutDrive && Date.now() - islandPassWarnAtRef.current > 6000) {
                islandPassWarnAtRef.current = Date.now();
                feedMsgs.push('🚘 OUTDRIVE PRO ACTIVE: Complete your ride-hail trip before picking up roadside commuters!');
              }
              if (!blockedByOutDrive && !blockedByIslandPass && seatsUsed < busCapacity && remainingWaiting > 0 && downstreamStops.length > 0) {
                const pendingCargo =
                  !isKekeNow && pendingBootCargoRef.current && pendingBootCargoRef.current.stopUid === activeJ.uid
                    ? pendingBootCargoRef.current
                    : null;

                let chosenArch: PassengerArchetype;
                let archLabel = 'Commuter';
                let randomName: string;
                let hasBootCargo = false;
                let luggageItem = '';
                let cargoFee = 0;

                const isAirportStop = activeJ.uid.includes('airport');

                if (pendingCargo) {
                  chosenArch = pendingCargo.archetype;
                  archLabel = pendingCargo.archLabel;
                  randomName = pendingCargo.passengerName;
                  hasBootCargo = true;
                  luggageItem = pendingCargo.itemName;
                  cargoFee = pendingCargo.cargoFee;
                } else {
                  const archetypes: PassengerArchetype[] = isAirportStop
                    ? ['CORPORATE', 'CORPORATE', 'PREACHER']
                    : ['CORPORATE', 'MARKET_WOMAN', 'STUDENT', 'AGBERO_TOUT', 'PREACHER'];
                  chosenArch = archetypes[Math.floor(Math.random() * archetypes.length)];
                  randomName = PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)];
                  if (isAirportStop) archLabel = '✈️ Flight Rush VIP';
                  else if (chosenArch === 'CORPORATE') archLabel = '💼 Office Worker';
                  else if (chosenArch === 'MARKET_WOMAN') archLabel = '🧺 Market Woman';
                  else if (chosenArch === 'STUDENT') archLabel = '🎒 Student';
                  else if (chosenArch === 'AGBERO_TOUT') archLabel = '🗣️ Hustler';
                  else if (chosenArch === 'PREACHER') archLabel = '🤰 VIP Mama';

                  const luggageChance = isKekeNow ? 0 : isAirportStop ? 0.45 : chosenArch === 'MARKET_WOMAN' ? 0.7 : 0.3;
                  if (Math.random() < luggageChance) {
                    const luggageItems = isAirportStop
                      ? ['Flight Carry-On Case', 'International Box', 'Travel Suitcase']
                      : ['Ghana-Must-Go Bag', 'Sack of Garri', 'Market Yam Basket', 'Carton of Goods', 'Travel Suitcase'];
                    const feeChoices = [250, 300, 350, 400, 500];
                    hasBootCargo = true;
                    luggageItem = luggageItems[Math.floor(Math.random() * luggageItems.length)];
                    cargoFee = feeChoices[Math.floor(Math.random() * feeChoices.length)];
                  }
                }

                if (!isKekeNow && hasBootCargo && bootStateRef.current !== 'OPEN') {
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
                    feedMsgs.push(
                      `🧳 BOOT REQUIRED: ${randomName} has ${luggageItem}! Open the boot to load cargo (+₦${cargoFee} extra load fee).`
                    );
                  }
                } else {
                  if (pendingBootCargoRef.current) {
                    pendingBootCargoRef.current = null;
                    setBootCargoPrompt(null);
                  }

                  let targetStop = downstreamStops.length > 0
                    ? downstreamStops[Math.floor(Math.random() * Math.min(6, downstreamStops.length))]
                    : allStops[0];
                  // Mainland southbound stops also attract high-fare Island commuters across Third Mainland Bridge
                  const islandChance = rushHourModeRef.current === 'MORNING_ISLAND' ? 0.45 : 0.32;
                  if (
                    isAirportStop &&
                    !goingLeftNorthNow &&
                    islandBridgeStops.length > 0 &&
                    Math.random() < 0.6
                  ) {
                    targetStop = islandBridgeStops[Math.floor(Math.random() * islandBridgeStops.length)];
                  } else if (
                    !isKekeNow &&
                    !isIslandStop &&
                    !goingLeftNorthNow &&
                    activeJ.distanceMarkerMeters <= 5250 &&
                    islandBridgeStops.length > 0 &&
                    Math.random() < islandChance
                  ) {
                    targetStop = islandBridgeStops[Math.floor(Math.random() * islandBridgeStops.length)];
                  } else if (activeJ.uid === 'bustop-20-costain-cms') {
                    const cmsPool = downstreamStops;
                    if (cmsPool.length > 0) {
                      targetStop = cmsPool[Math.floor(Math.random() * cmsPool.length)];
                    }
                  } else if (isIslandStop) {
                    targetStop = downstreamStops[Math.floor(Math.random() * Math.min(8, downstreamStops.length))];
                  }

                  if (isAirportStop) {
                    const flightLines = [
                      `"Oga hurry, my flight to Accra dey board! Drop me at ${targetStop.name}!"`,
                      `"Abeg rush me to ${targetStop.name}, my Port Harcourt flight just land!"`,
                      `"Kumasi / Tema flight check-in closing soon, carry me go ${targetStop.name} sharp!"`,
                    ];
                    feedMsgs.push(`✈️ ${randomName}: ${flightLines[Math.floor(Math.random() * flightLines.length)]}`);
                  }

                  const isCrossBridgeRoute = Boolean(
                    (targetStop.isOffCorridor && (targetStop.xOffsetMeters || 0) > 22) ||
                    targetStop.uid.startsWith('bustop-tmb-') ||
                    isIslandStop ||
                    isIslandLocationStop(activeJ) ||
                    isIslandLocationStop(targetStop)
                  );
                  const distGapMeters = Math.abs(targetStop.distanceMarkerMeters - activeJ.distanceMarkerMeters);
                  const liveFuelNow = getLiveFuelPricePerLiter(currentGameState.gasStations?.[0]?.id) || 950;
                  const minPaxFareNow = liveFuelNow >= 1600 ? 400 : 200;
                  const associationBase = getAssociationStopFare(activeJ, targetStop, liveFuelNow);
                  const longHaulBase = isCrossBridgeRoute
                    ? Math.min(3500, Math.round((600 + distGapMeters * 0.22) / 50) * 50)
                    : associationBase;
                  const stopBaseFare = Math.max(associationBase, longHaulBase);
                  const tripFareMult = currentGameState.isNightTrip ? 1.2 : (currentGameState.activeShift.fareMultiplier || 1.0);
                  const bargainMult = fareBargainModeRef.current === 'SURGE_BARGAIN' ? 1.2 : 1.0;
                  const rushHourMult = rushHourModeRef.current !== 'NONE' ? 1.35 : 1.0;
                  const mpNowStop = useMultiplayerStore.getState();
                  const onlineFareMult = mpNowStop.connected && mpNowStop.activeServerId ? 1.15 : 1.0;

                  let archMult = 1.0;
                  if (isAirportStop) archMult = 1.3;
                  else if (chosenArch === 'CORPORATE') archMult = 1.15;
                  else if (chosenArch === 'MARKET_WOMAN') archMult = 1.25;
                  else if (chosenArch === 'STUDENT') archMult = 0.85;
                  else if (chosenArch === 'PREACHER') archMult = 1.15;

                  const outElig = getOutDriveEligibility(
                    currentGameState.bus.id,
                    vehicleMaintenanceRef.current?.[currentGameState.bus.id]
                  );
                  const isUberProCorolla =
                    isUberRegisteredRef.current &&
                    outElig.eligible &&
                    acActiveRef.current &&
                    (currentGameState.bus.id === 'COROLLA_2007' || outElig.tier === 'OUTDRIVE_X');
                  if (isUberProCorolla) {
                    archLabel = outElig.tier === 'OUTDRIVE_X' ? '👑 OutDrive X VIP' : '🚘 Out Drive VIP';
                  }

                  const curWorldMin = currentGameState.worldMinutes ?? 480;
                  const curHourOfDay = Math.floor(((curWorldMin % 1440) + 1440) % 1440 / 60);
                  const isLateNight3to6 = curHourOfDay >= 3 && curHourOfDay < 6;
                  const rawSeatFare = Math.round((stopBaseFare * tripFareMult * bargainMult * rushHourMult * archMult * onlineFareMult) / 50) * 50;
                  const seatFare = isUberProCorolla
                    ? outElig.tier === 'OUTDRIVE_X'
                      ? computeOutDriveTripFare(currentGameState.bus.id)
                      : Math.min(
                          5500,
                          Math.max(
                            1800,
                            Math.round(((1800 + distGapMeters * 0.45) * tripFareMult * onlineFareMult) / 100) * 100
                          )
                        )
                    : isLateNight3to6
                    ? 600 + Math.floor(Math.random() * 13) * 50
                    : isAirportStop
                    ? Math.max(1200, Math.min(3800, rawSeatFare))
                    : isCrossBridgeRoute
                    ? Math.max(600, Math.min(3500, rawSeatFare))
                    : Math.max(minPaxFareNow, Math.min(2500, rawSeatFare));
                  const fareToCharge = seatFare + cargoFee;

                  const isReturnTripPax = targetStop.distanceMarkerMeters < activeJ.distanceMarkerMeters;
                  const isWireColeBoarding = wireColeRideStageRef.current === 'WAITING_PICKUP';
                  if (isWireColeBoarding) {
                    const sortedAhead = [...downstreamStops].sort(
                      (a, b) =>
                        Math.abs(a.distanceMarkerMeters - activeJ.distanceMarkerMeters) -
                        Math.abs(b.distanceMarkerMeters - activeJ.distanceMarkerMeters)
                    );
                    const fallbackSorted = [...allStops]
                      .filter((s) => s.uid !== activeJ.uid)
                      .sort(
                        (a, b) =>
                          Math.abs(a.distanceMarkerMeters - activeJ.distanceMarkerMeters) -
                          Math.abs(b.distanceMarkerMeters - activeJ.distanceMarkerMeters)
                      );
                    const sixStopCandidates = sortedAhead.length >= 6 ? sortedAhead : fallbackSorted;
                    if (sixStopCandidates.length > 0) {
                      targetStop = sixStopCandidates[Math.min(5, sixStopCandidates.length - 1)];
                    }
                    chosenArch = 'CORPORATE';
                    archLabel = '💼 Sharp VIP (Leather Bag)';
                    randomName = 'Mr. Cole';
                    // Transition to ONBOARD only when accepted in handleAcceptPassengerOffer
                    // Set via handleAcceptPassengerOffer after boarding
                    feedMsgs.push(`🧳 Mr. Cole (Leather Bag) wants a ride 6 stops away to ${targetStop.name}! Accept & drop him off.`);
                  }
                  const offer = {
                    id: `${isWireColeBoarding ? 'wire-cole-pax-' : isReturnTripPax ? 'p-ret-' : 'p-'}${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    stopUid: activeJ.uid,
                    stopName: activeJ.name,
                    passengerName: randomName,
                    archetype: chosenArch,
                    archLabel,
                    destinationTag: targetStop.destinationTag,
                    destinationUid: targetStop.uid,
                    destinationStopName: targetStop.name,
                    fareToCharge,
                    seatFare,
                    cargoFee,
                    hasBootCargo,
                    luggageItem,
                    isReturnTripPax,
                  };
                  pendingPassengerOfferRef.current = offer;
                  if (autoBoardRouteRef.current) {
                    handleAcceptPassengerOfferRef.current?.();
                    soundEngine.playPassengerBoarding();
                    feedMsgs.push(`🙋 +${1} Boarded: ${randomName} → ${targetStop.name} (₦${fareToCharge.toLocaleString()})`);
                  } else {
                    setPendingPassengerOffer(offer);
                    soundEngine.playCoin();
                    feedMsgs.push(
                      hasBootCargo
                        ? `🙋 ${randomName} (${archLabel}) going to ${targetStop.name} with ${luggageItem} · ₦${fareToCharge.toLocaleString()} — Accept or Reject?`
                        : `🙋 ${randomName} (${archLabel}) going to ${targetStop.name} · ₦${fareToCharge.toLocaleString()} — Accept or Reject?`
                    );
                  }
                }
              }

              feedMsgs.forEach((m) => addFeedMessage(m));

              if (alightedCount > 0 || cashCollected > 0 || credEarnedNow > 0) {
                if (cashCollected > 0) {
                  faresCollectedRef.current += cashCollected;
                  triggerCashToast(cashCollected, `+₦${cashCollected.toLocaleString()} Fare Settled`);
                }
                const nextWallet = currentGameState.walletNaira + cashCollected;
                const nextCred = currentGameState.streetCred + credEarnedNow;
                currentGameState.walletNaira = nextWallet;
                currentGameState.streetCred = nextCred;
                currentGameState.bus = { ...currentGameState.bus, passengers: remainingPassengers };
                passengersCountRef.current = remainingPassengers.length;
                onUpdateSave?.({ walletNaira: nextWallet, streetCred: nextCred });
                setGameState((prev) => {
                  const nextPax = (prev.bus.passengers || []).filter((p) => !alightedIdsHere.has(p.id));
                  passengersCountRef.current = nextPax.length;
                  return {
                    ...prev,
                    bus: {
                      ...prev.bus,
                      passengers: nextPax,
                    },
                    conductor: {
                      ...prev.conductor,
                      collectedCash: prev.conductor.collectedCash + cashCollected,
                    },
                    walletNaira: prev.walletNaira + cashCollected,
                    streetCred: prev.streetCred + credEarnedNow,
                  };
                });
              }
            }
          }
        } else {
          sim.isBoarding = false;
        }
      } else {
        if (pendingBootCargoRef.current) {
          pendingBootCargoRef.current = null;
          setBootCargoPrompt(null);
        }
        if (pendingPassengerOfferRef.current) {
          pendingPassengerOfferRef.current = null;
          setPendingPassengerOffer(null);
        }
        sim.isBoarding = false;
      }

      // 5A-2. STRICT BUS STOP OVERRUN PENALTY: Carrying a passenger past their assigned stop insults driver & deducts -1 Cred!
      if (!sim.finished && !sim.isSteppedDown && sim.laneOffset <= 22 && (currentGameState.bus.passengers || []).length > 0 && telemetryAcc >= 0.2) {
        const missedTargets = (currentGameState.bus.passengers || []).filter((p) => {
          if (
            p.id.startsWith('p-ret-') ||
            p.id.startsWith('outdrive-pax-') ||
            overrunProcessedRef.current.has(p.id) ||
            alightedProcessedIdsRef.current.has(p.id)
          ) {
            return false;
          }
          const destJ = juncs.find((j) =>
            p.destinationUid
              ? j.uid === p.destinationUid
              : j.destinationTag === p.destination ||
                (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
          );
          if (!destJ) return false;
          if (destJ.isOffCorridor) return false;
          if ((sim.doorState === 'OPEN' || sim.speed <= 48 || sim.isSteppedDown) && Math.abs(sim.distanceTraveled - destJ.distanceMarkerMeters) <= 70) {
            return false;
          }
          return sim.distanceTraveled > destJ.distanceMarkerMeters + 70;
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
          missedStopCredBufferRef.current += 1;
          const missedCredLoss = Math.floor(missedStopCredBufferRef.current / 2);
          missedStopCredBufferRef.current %= 2;
          addFeedMessage(insults[Math.floor(Math.random() * insults.length)]);
          if (missedCredLoss > 0) {
            triggerCashToast(-missedCredLoss, `😡 Passed 2 Bus Stops! -${missedCredLoss} Street Cred`);
          } else {
            triggerCashToast(0, '😡 Passed Bus Stop! (1/2 warning)');
          }

          const nextCred = Math.max(0, currentGameState.streetCred - missedCredLoss);
          const keptNow = (currentGameState.bus.passengers || []).filter(
            (p) => !missedTargets.some((m) => m.id === p.id)
          );
          currentGameState.streetCred = nextCred;
          currentGameState.bus = { ...currentGameState.bus, passengers: keptNow };
          passengersCountRef.current = keptNow.length;
          onUpdateSave?.({ streetCred: nextCred });

          setGameState((prev) => {
            const keptPassengers = (prev.bus.passengers || []).filter(
              (p) => !missedTargets.some((m) => m.id === p.id)
            );
            return {
              ...prev,
              streetCred: Math.max(0, prev.streetCred - missedCredLoss),
              bus: {
                ...prev.bus,
                passengers: keptPassengers,
              },
            };
          });
        }
      }

      // 5A-3. PASSENGER BUS-STOP DELAY -> ANGST & PIDGIN CURSING (Onboard + Waiting Commuters)
      if (!isStoryDriveActive && !sim.finished && !isImpoundedNow) {
        const onboardList = currentGameState.bus.passengers || [];
        const tlAhead = engineRef.current?.getStreetNavigationTelemetry()?.trafficLightAhead;
        const waitingAtTrafficLight = Boolean(
          tlAhead &&
            tlAhead.hasLightAhead &&
            (tlAhead.state === 'RED' || tlAhead.state === 'YELLOW') &&
            tlAhead.distanceToStopLineM <= 28 &&
            tlAhead.distanceToStopLineM >= -6 &&
            !sim.isSteppedDown
        );
        const isStalling = !waitingAtTrafficLight && !sim.isBoarding && (sim.isSteppedDown || sim.speed < 8);
        if (onboardList.length > 0) {
          onboardList.forEach((p) => {
            if (alightedProcessedIdsRef.current.has(p.id) || overrunProcessedRef.current.has(p.id)) return;
            const destJ = juncs.find((j) =>
              p.destinationUid
                ? j.uid === p.destinationUid
                : p.destination === j.destinationTag ||
                  (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
            );
            const distToDest = destJ ? Math.max(0, destJ.distanceMarkerMeters - sim.distanceTraveled) : 999;
            if (distToDest > 45 && !waitingAtTrafficLight && !sim.isBoarding) {
              const prevElapsed = paxDelayAccRef.current[p.id] ?? (p.rideElapsedSec || 0);
              const mult = sim.isSteppedDown ? 1.0 : sim.speed < 4 ? 0.85 : sim.speed < 10 ? 0.45 : 0.16;
              paxDelayAccRef.current[p.id] = prevElapsed + dt * mult;
            }
          });
        }

        // Track if driver wastes too much time approaching an uncleared bus stop with waiting commuters
        const upcomingStop = juncs[sim.activeJunctionIndex];
        const nextAngstyUids: string[] = [];
        if (upcomingStop && !upcomingStop.cleared && upcomingStop.waitingPassengersCount > 0) {
          const distToStop = upcomingStop.distanceMarkerMeters - sim.distanceTraveled;
          if (!waitingAtTrafficLight && distToStop > 24 && distToStop < 165 && (sim.speed < 6 || sim.isSteppedDown)) {
            const wasted = (stopWasteAccRef.current[upcomingStop.uid] || 0) + dt;
            stopWasteAccRef.current[upcomingStop.uid] = wasted;
            if (wasted >= 18.0) {
              nextAngstyUids.push(upcomingStop.uid);
            }
          } else {
            stopWasteAccRef.current[upcomingStop.uid] = 0;
          }
        }
        angstyStopUidsRef.current = nextAngstyUids;

        // Sync angst / patience drain / curses at ~1 Hz so React stays silky smooth
        angstSyncAccRef.current += dt;
        if (angstSyncAccRef.current >= 1.0) {
          const stepSec = angstSyncAccRef.current;
          angstSyncAccRef.current = 0;
          const nowMs = performance.now();

          if (onboardList.length > 0) {
            let anyPatienceOrMoodChanged = false;
            const bailedIds = new Set<string>();
            let newlyCursedSample: {
              speaker: string;
              destination: string;
              quote: string;
              level: 'ANGSTY' | 'FURIOUS';
            } | null = null;
            const speakerComfortMult = currentGameState.bus.upgrades.roofMegaSpeakers ? 0.65 : 1.0;
            const isCoolingAcActive = Boolean(
              inp.isEngineRunning &&
                sim.fuel > 0 &&
                acActiveRef.current &&
                activeVehSpec?.hasAC !== false &&
                activeVehMaint?.acWorking !== false
            );
            const acDrainMult = isCoolingAcActive ? 0.32 : 1.0;

            const updatedPax = onboardList.map((p) => {
              const elapsed = paxDelayAccRef.current[p.id] ?? (p.rideElapsedSec || 0);
              const destJ = juncs.find((j) =>
                p.destinationUid
                  ? j.uid === p.destinationUid
                  : p.destination === j.destinationTag ||
                    (p.destination && j.name.toLowerCase().includes(p.destination.toLowerCase()))
              );
              const distToDest = destJ ? Math.max(0, destJ.distanceMarkerMeters - sim.distanceTraveled) : 999;
              const stallingTooLong = distToDest > 45 && isStalling && elapsed > (isCoolingAcActive ? 105 : 45);
              const rideOvertime = distToDest > 45 && elapsed > (isCoolingAcActive ? 250 : 140);

              if (!stallingTooLong && !rideOvertime) {
                if (
                  isCoolingAcActive &&
                  (p.patience < 100 || p.angstLevel !== 'CALM' || p.satisfaction !== 'HAPPY')
                ) {
                  anyPatienceOrMoodChanged = true;
                  const nextPat = Math.min(100, p.patience + 2.0 * stepSec);
                  const nextLevel: 'CALM' | 'ANGSTY' | 'FURIOUS' =
                    nextPat < 32 ? 'FURIOUS' : nextPat < 65 ? 'ANGSTY' : 'CALM';
                  const nextSat: Passenger['satisfaction'] =
                    nextPat >= 65 ? 'HAPPY' : nextPat >= 32 ? 'NEUTRAL' : 'ANGRY';
                  return {
                    ...p,
                    patience: nextPat,
                    satisfaction: nextSat,
                    rideElapsedSec: elapsed,
                    angstLevel: nextLevel,
                  };
                }
                return p;
              }

              const baseDrain = stallingTooLong
                ? sim.isSteppedDown
                  ? 1.1
                  : sim.speed < 4
                  ? 0.85
                  : 0.45
                : 0.28;
              const drainPerSec = baseDrain * speakerComfortMult * acDrainMult;
              if (drainPerSec <= 0) return p;

              anyPatienceOrMoodChanged = true;
              const nextPat = Math.max(0, p.patience - drainPerSec * stepSec);
              const nextLevel: 'CALM' | 'ANGSTY' | 'FURIOUS' =
                nextPat < 32 ? 'FURIOUS' : nextPat < 65 ? 'ANGSTY' : 'CALM';
              const nextSat: Passenger['satisfaction'] = nextPat >= 65 ? 'HAPPY' : nextPat >= 32 ? 'NEUTRAL' : 'ANGRY';

              if (nextPat <= 0) {
                bailedIds.add(p.id);
              }

              let nextSpeech = p.lastSpeech;
              let nextLastAngst = p.lastAngstAtSec ?? -99;
              if (nextLevel !== 'CALM' && elapsed - nextLastAngst >= 18 && !bailedIds.has(p.id)) {
                nextLastAngst = elapsed;
                const stopLabel = destJ ? destJ.name : p.destination;
                const angstyQuotes = [
                  `Oga driver, move dis bus na! ${stopLabel} don far!`,
                  `Why you dey waste time for road?! Time dey go o!`,
                  `Abeg step on gas! My Oga go query me for work!`,
                ];
                const furiousQuotes = [
                  `Werey driver! Which kind mumu delay be dis?! Drop us for ${stopLabel}!`,
                  `Oloshi! Are we sleeping inside bus?! Move dis motor now!`,
                  `Na craze dey worry you?! Person dey rush you dey crawl!`,
                ];
                const pool = nextLevel === 'FURIOUS' ? furiousQuotes : angstyQuotes;
                nextSpeech = pool[Math.floor(Math.random() * pool.length)];
                if (!newlyCursedSample && nowMs - lastCurseBubbleAtRef.current > 12000) {
                  newlyCursedSample = {
                    speaker: p.name,
                    destination: stopLabel,
                    quote: nextSpeech,
                    level: nextLevel,
                  };
                }
              }

              return {
                ...p,
                patience: nextPat,
                satisfaction: nextSat,
                rideElapsedSec: elapsed,
                angstLevel: nextLevel,
                lastAngstAtSec: nextLastAngst,
                lastSpeech: nextSpeech,
              };
            });

            if (newlyCursedSample) {
              lastCurseBubbleAtRef.current = nowMs;
              const sample = newlyCursedSample as {
                speaker: string;
                destination: string;
                quote: string;
                level: 'ANGSTY' | 'FURIOUS';
              };
              setActiveCurseBubble({ id: Date.now(), ...sample });
              if (curseBubbleTimerRef.current !== null) window.clearTimeout(curseBubbleTimerRef.current);
              curseBubbleTimerRef.current = window.setTimeout(() => {
                setActiveCurseBubble(null);
                curseBubbleTimerRef.current = null;
              }, 4400);
              soundEngine.playDoorSlap();
              addFeedMessage(
                `${sample.level === 'FURIOUS' ? '🤬' : '😤'} ${sample.speaker} (→ ${sample.destination}): "${sample.quote}"`
              );
            }

            if (bailedIds.size > 0) {
              const bailedCount = bailedIds.size;
              const keptAfterBail = updatedPax.filter((p) => !bailedIds.has(p.id));
              bailedIds.forEach((id) => delete paxDelayAccRef.current[id]);
              passengersLostRef.current += bailedCount;
              sim.comfort = Math.max(10, sim.comfort - 7 * bailedCount);
              const nextCred = Math.max(0, currentGameState.streetCred - bailedCount);
              currentGameState.streetCred = nextCred;
              currentGameState.bus = { ...currentGameState.bus, passengers: keptAfterBail };
              passengersCountRef.current = keptAfterBail.length;
              onUpdateSave?.({ streetCred: nextCred });
              soundEngine.playHorn(false);
              triggerCashToast(-bailedCount, `🤬 ${bailedCount} Passenger Bailed! (-${bailedCount} Cred)`);
              addFeedMessage(
                `🤬 DELAY BAILOUT: "Mumu driver, I dey waka go!" ${bailedCount} passenger(s) cursed out & walked off (-${bailedCount} Street Cred).`
              );
              setGameState((prev) => ({
                ...prev,
                streetCred: Math.max(0, prev.streetCred - bailedCount),
                bus: {
                  ...prev.bus,
                  passengers: keptAfterBail,
                },
              }));
            } else if (anyPatienceOrMoodChanged) {
              sim.comfort = Math.max(15, sim.comfort - 0.35);
              currentGameState.bus = { ...currentGameState.bus, passengers: updatedPax };
              setGameState((prev) => ({
                ...prev,
                bus: {
                  ...prev.bus,
                  passengers: updatedPax,
                },
              }));
            }
          }

          // Waiting stop frustration if stalling outside an upcoming stop > 30s
          if (nextAngstyUids.length > 0 && upcomingStop) {
            const wastedSec = stopWasteAccRef.current[upcomingStop.uid] || 0;
            if (wastedSec >= 30.0) {
              stopWasteAccRef.current[upcomingStop.uid] = 14.0; // Keep angsty & repeat every ~16s
              if (nowMs - lastCurseBubbleAtRef.current > 12000) {
                lastCurseBubbleAtRef.current = nowMs;
                const stopQuote = 'Oga come pick us na! Sun dey burn us for bus stop, you dey dull!';
                setActiveCurseBubble({
                  id: Date.now(),
                  speaker: `${upcomingStop.name} Commuters`,
                  destination: 'Bus Stop Queue',
                  quote: stopQuote,
                  level: 'ANGSTY',
                });
                if (curseBubbleTimerRef.current !== null) window.clearTimeout(curseBubbleTimerRef.current);
                curseBubbleTimerRef.current = window.setTimeout(() => {
                  setActiveCurseBubble(null);
                  curseBubbleTimerRef.current = null;
                }, 4200);
                addFeedMessage(`😤 ${upcomingStop.name}: "${stopQuote}" (1 commuter left the stop!)`);
              }
              setGameState((prev) => ({
                ...prev,
                junctions: prev.junctions.map((j) => {
                  if (j.uid !== upcomingStop.uid || j.waitingPassengersCount <= 1) return j;
                  return { ...j, waitingPassengersCount: j.waitingPassengersCount - 1 };
                }),
              }));
            }
          }
        }
      }

      // 5B. Police Checkpoint Rules: STRICTLY NIGHT-ONLY with 50/50 night spawn presence, avoidable via side streets
      if (
        !sim.isSteppedDown &&
        !activeCheckpointBribeRef.current &&
        currentGameState.isNightTrip &&
        engineRef.current
      ) {
        const nearbyCp = engineRef.current.getNearbyPoliceCheckpoint(sim.distanceTraveled);
        if (nearbyCp && !triggeredCheckpointsRef.current.has(nearbyCp.id)) {
          triggeredCheckpointsRef.current.add(nearbyCp.id);
          const evadedViaSideStreet = engineRef.current.isOnShortcutBranch();

          if (evadedViaSideStreet) {
            addFeedMessageRef.current(
              `🕵️ NIGHT PATROL EVADED: Bypassed ${nearbyCp.locationName} by cutting through a side street — zero delay!`
            );
          } else if (hasRoadClearancePassRef.current) {
            addFeedMessageRef.current(
              `🛡️ PRIORITY CLEARANCE PASS (${nearbyCp.locationName}): Night patrol spotted your official sticker & waved you past!`
            );
          } else {
            const activeBusStash = vehicleHiddenStorageRef.current?.[currentGameState.bus.id] || {};
            const hasHiddenCompartment = Boolean(
              installedHiddenStorageVehiclesRef.current?.[currentGameState.bus.id]
            );
            const bagDrugCount = Object.values(drugInventoryRef.current || {}).reduce((s, n) => s + (n || 0), 0);
            const vehDrugCount = Object.values(activeBusStash).reduce((s, n) => s + (n || 0), 0);
            const exposedDrugCount = bagDrugCount + (hasHiddenCompartment ? 0 : vehDrugCount);
            const carriedDrugCount = bagDrugCount + vehDrugCount;
            const curHeat = streetHeatRef.current || 0;
            const patrolStopChance =
              exposedDrugCount > 0 || curHeat > 0
                ? Math.min(0.95, 0.5 + curHeat / 120 + exposedDrugCount * 0.04)
                : hasHiddenCompartment && carriedDrugCount > 0
                ? 0.25
                : 0.5;
            const demandsBribe = Math.random() < patrolStopChance;
            if (!demandsBribe) {
              addFeedMessageRef.current(
                `🚔 NIGHT PATROL CLEAR (${nearbyCp.locationName}): Officers inspected your papers & waved you go!`
              );
            } else {
              const bribeChoices = [1500, 2000, 2500];
              const baseBribe = bribeChoices[Math.floor(Math.random() * bribeChoices.length)];
              const bribeAmount =
                carriedDrugCount > 0 || curHeat > 15
                  ? Math.max(baseBribe, 8000 + curHeat * 220 + carriedDrugCount * 3500)
                  : baseBribe;
              sim.speed = 0;
              inputsRef.current.gas = false;
              inputsRef.current.brake = false;
              setIsGasPressed(false);
              setIsBrakePressed(false);
              activeCheckpointBribeRef.current = true;
              setActiveCheckpointBribe({
                id: nearbyCp.id,
                locationName: nearbyCp.locationName,
                bribeAmount,
              });
              soundEngine.playSiren(false);
              addFeedMessageRef.current(
                carriedDrugCount > 0
                  ? `🚨 NDLAE / NIGHT PATROL STOP (${nearbyCp.locationName}): Contraband suspicion! Settle ₦${bribeAmount.toLocaleString()}!`
                  : `🚨 NIGHT POLICE CHECKPOINT (${nearbyCp.locationName}): Officers demanding ₦${bribeAmount.toLocaleString()} settlement!`
              );
            }
          }
        }
      }

      // 5B-2. NURTW Agbero Enforcer Roadside Pickup Check (triggers when dwelling near stops/enforcer zones with UNPAID daily ticket)
      const ticketDayNow = currentGameState.dayNumber || 1;
      const ticketValidNow = Boolean(
        currentGameState.dailyTicketPaid &&
          (currentGameState.dailyTicketPaidDay ?? ticketDayNow) === ticketDayNow
      );
      if (
        !useCoopMatchStore.getState().active &&
        !isStoryDriveActive &&
        !sim.isSteppedDown &&
        !activeCheckpointBribeRef.current &&
        !activeNurtwEncounterRef.current &&
        !ticketValidNow &&
        Date.now() > nurtwCooldownUntilRef.current &&
        sim.speed < 6 &&
        Math.abs(sim.laneOffset) <= 28
      ) {
        const nearEnforcerZ = NURTW_ENFORCER_STOP_Z_LIST.find(
          (z) => Math.abs(sim.distanceTraveled - z) <= 38
        );
        const insideMajorBay = Boolean(nearJunc && NURTW_MAJOR_PARK_UIDS.has(nearJunc.uid));
        const hasPickupActivity = Boolean(
          nearJunc &&
            !nearJunc.cleared &&
            nearJunc.waitingPassengersCount > 0 &&
            (currentGameState.bus.passengers?.length || 0) < (currentGameState.bus.capacity || 14)
        );
        if (nearEnforcerZ !== undefined && !insideMajorBay && hasPickupActivity) {
          roadsideDwellSecRef.current += dt;
          if (roadsideDwellSecRef.current >= 4.5) {
            roadsideDwellSecRef.current = 0;
            nurtwCooldownUntilRef.current = Date.now() + 65000;
            sim.speed = 0;
            inputsRef.current.gas = false;
            inputsRef.current.brake = false;
            setIsGasPressed(false);
            setIsBrakePressed(false);
            activeNurtwEncounterRef.current = true;
            engineRef.current?.setNurtwEncounterActive(true, nearEnforcerZ);
            const dailyCost = getDailyNurtwTicketCost(currentGameState.bus.id, nearJunc?.uid);
            const stopLabel = nearJunc?.name || `Km ${(nearEnforcerZ / 1000).toFixed(1)} Enforcer Zone`;
            setActiveNurtwEncounter({
              stopName: stopLabel,
              stopZ: nearEnforcerZ,
              dailyCost,
              isKeke: isThreeWheelerId(currentGameState.bus.id),
            });
            soundEngine.playHorn(false);
            addFeedMessageRef.current(
              `🟩 NURTW AGBERO ENFORCER (${stopLabel}): No daily ticket! Pay ₦${dailyCost.toLocaleString()} or speed off at your own risk!`
            );
          }
        } else {
          roadsideDwellSecRef.current = Math.max(0, roadsideDwellSecRef.current - dt);
        }
      } else {
        roadsideDwellSecRef.current = 0;
      }

      // 5C. Third Mainland Bridge Keke Napep Restriction (LASTWA Checkpoint Enforcement)
      if (
        !sim.isSteppedDown &&
        !isStoryDriveActive &&
        isThreeWheelerId(currentGameState.bus.id) &&
        engineRef.current
      ) {
        const tmbZone = engineRef.current.getThirdMainlandBridgeZone();
        if (
          tmbZone.onBridge &&
          (tmbZone.zone === 'OWORONSHOKI_RAMP' || tmbZone.zone === 'BRIDGE_SPAN') &&
          Date.now() > kekeBridgeFineCooldownRef.current
        ) {
          kekeBridgeFineCooldownRef.current = Date.now() + 45000;
          if (hasRoadClearancePassRef.current) {
            addFeedMessage(
              '⚠️ LASTWA WARNING: Keke Napep is restricted on Third Mainland Bridge — Clearance Pass exempted this patrol.'
            );
          } else {
            const fineAmount = Math.min(currentGameState.walletNaira, 3500);
            bribesSettledRef.current += fineAmount;
            const nextWallet = Math.max(0, currentGameState.walletNaira - fineAmount);
            currentGameState.walletNaira = nextWallet;
            onUpdateSave?.({ walletNaira: nextWallet });
            setGameState((prev) => ({
              ...prev,
              walletNaira: Math.max(0, prev.walletNaira - fineAmount),
            }));
            soundEngine.playSiren(false);
            triggerCashToast(
              -fineAmount,
              fineAmount > 0 ? `-₦${fineAmount.toLocaleString()} LASTWA Keke Ban` : '🚨 LASTWA Bridge Warning!'
            );
            addFeedMessage(
              '🚨 LASTWA THIRD MAINLAND BAN: Keke Napep is banned on Third Mainland Bridge! ₦3,500 fine issued — exit or upgrade to a Danfo bus!'
            );
            useDanfoStore.getState().pushTundaPost(
              {
                eventKey: 'keke-tmb-ban',
                category: 'CRIME & TRAFFIC',
                statusBadge: 'BREAKING • LIVE',
                location: 'Third Mainland Bridge',
                title: 'LASTWA officers nab Keke Napep rider attempting to cross Third Mainland Bridge!',
                content:
                  'Commuters burst into laughter along the Lagoon expressway as LASTWA patrol vans flagged down a yellow Keke Napep at the Oworonshoki incline for violating the bridge ban.',
                comments: [
                  { user: '@eko_commuter', text: 'Which kind boldness make Keke enter 3rd Mainland bridge?! 😂' },
                  { user: '@lastwa_watcher', text: '₦3,500 instant fine! Upgrade to Danfo before dem impound am.' },
                ],
                baseLikes: 3180,
              },
              90000
            );
          }
        }
      }

      // 5C-2. CMS Marina Red BRT Express Lane Restriction (₦5,000 Instant Fine + LASTWA Pursuit)
      if (
        !sim.isSteppedDown &&
        !isStoryDriveActive &&
        engineRef.current &&
        engineRef.current.isOnCmsBrtExpressLane() &&
        Date.now() > cmsBrtViolationCooldownRef.current
      ) {
        cmsBrtViolationCooldownRef.current = Date.now() + 25000;
        if (hasRoadClearancePassRef.current) {
          addFeedMessage(
            '⚠️ LASTWA WARNING: CMS Red BRT Express Lane is restricted — Road Clearance Pass exempted this patrol.'
          );
        } else {
          const brtFine = Math.min(currentGameState.walletNaira, 5000);
          bribesSettledRef.current += brtFine;
          const nextWallet = Math.max(0, currentGameState.walletNaira - brtFine);
          currentGameState.walletNaira = nextWallet;
          onUpdateSave?.({ walletNaira: nextWallet });
          setGameState((prev) => ({
            ...prev,
            walletNaira: Math.max(0, prev.walletNaira - brtFine),
          }));
          appendFinanceLog({
            title: 'CMS Red BRT Express Lane Fine',
            amount: brtFine,
            kind: 'DEBIT',
            category: 'FINE',
          });
          soundEngine.playSiren(false);
          triggerCashToast(
            -brtFine,
            brtFine > 0 ? `-₦${brtFine.toLocaleString()} BRT Express Lane Fine!` : '🚨 CMS Red BRT Lane Alert!'
          );
          addFeedMessage(
            '🚨 CMS BRT LANE VIOLATION: Commercial buses & Kekes are banned from the Red BRT Express Lane! ₦5,000 LASTWA fine issued!'
          );
          if (!lastwaChaseRef.current && Date.now() > lastwaChaseCooldownRef.current) {
            const chaseState = {
              junctionName: 'CMS Marina BRT Lane',
              timeLeftSec: 15,
              originX: sim.laneOffset,
              originZ: sim.distanceTraveled,
              escapeRadius: 185,
              lastEscapeRemMeters: 185,
              stopDurationSec: 0,
              bailAmount: 15000,
            };
            lastwaChaseRef.current = chaseState;
            setLastwaChase(chaseState);
            engineRef.current.setLastwaChaseActive(true);
            soundEngine.startChaseSiren();
          }
          useDanfoStore.getState().pushTundaPost(
            {
              eventKey: 'cms-red-brt-violation',
              category: 'CRIME & TRAFFIC',
              statusBadge: 'BREAKING • LIVE',
              location: 'CMS / Marina Terminal',
              title: `LASTWA Task Force flags down ${currentGameState.bus.name} inside CMS Red BRT Express Lane!`,
              content:
                'Commuters on the CMS covered overpass filmed LASTWA patrol officers issuing an instant ₦5,000 BRT corridor fine beside Marina Waterfront.',
              comments: [
                { user: '@marina_commuter', text: 'Red lane no be for Danfo o! ₦5,000 sharp!' },
                { user: '@island_hustler', text: 'Use the yellow CMS Terminal pull-in bay, leave BRT lane for blue bus!' },
              ],
              baseLikes: 2640,
            },
            75000
          );
        }
      }

      // 5C-3. NDLEA Highway Stop-and-Search Checkpoints (ONLY stops players carrying contraband)
      if (
        !sim.isSteppedDown &&
        !isStoryDriveActive &&
        !activeCheckpointBribeRef.current &&
        !activeNdleaEventRef.current &&
        !activeNurtwEncounterRef.current &&
        Date.now() > ndleaCooldownUntilRef.current &&
        sim.speed > 5
      ) {
        const activeBusStash = vehicleHiddenStorageRef.current?.[currentGameState.bus.id] || {};
        const hasHiddenCompartment = Boolean(
          installedHiddenStorageVehiclesRef.current?.[currentGameState.bus.id]
        );
        const isCourierDeliverActive = Boolean(
          oshodiCourierRunRef.current?.active && oshodiCourierRunRef.current?.phase === 'DELIVER'
        );
        const bagContrabandCount =
          Object.values(drugInventoryRef.current || {}).reduce((s, n) => s + (n || 0), 0) +
          (kushGramsRef.current || 0);
        const vehContrabandCount = Object.values(activeBusStash).reduce((s, n) => s + (n || 0), 0);
        const carriedContrabandCount =
          bagContrabandCount + vehContrabandCount + (isCourierDeliverActive ? 25 : 0);
        if (carriedContrabandCount > 0) {
          const corridorHit = checkNdleaCorridorZone(sim.laneOffset, sim.distanceTraveled);
          if (corridorHit) {
            ndleaCooldownUntilRef.current = Date.now() + (isCourierDeliverActive ? 50000 : 75000);
            const curHeat = streetHeatRef.current || 0;
            const allSafelyConcealedInVehicle =
              hasHiddenCompartment && bagContrabandCount === 0 && !isCourierDeliverActive;
            const stopRollChance = isCourierDeliverActive
              ? Math.min(0.92, 0.75 + curHeat / 250)
              : allSafelyConcealedInVehicle
              ? Math.min(0.38, 0.18 + curHeat / 450)
              : Math.min(0.9, 0.55 + curHeat / 200);
            if (Math.random() < stopRollChance) {
              const bribeQuote = Math.max(
                isCourierDeliverActive ? 120000 : 45000,
                45000 + carriedContrabandCount * 15000 + curHeat * 500
              );
              sim.speed = 0;
              inputsRef.current.gas = false;
              inputsRef.current.brake = false;
              setIsGasPressed(false);
              setIsBrakePressed(false);
              activeNdleaEventRef.current = true;
              setActiveNdleaEvent({
                id: `ndlea-${corridorHit.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now()}`,
                corridorName: corridorHit,
                contrabandCount: carriedContrabandCount,
                vehicleName: currentGameState.bus.name,
                bribeQuoteNaira: bribeQuote,
              });
              soundEngine.playSiren(false);
              addFeedMessageRef.current(
                `🚨 NDLAE CHECKPOINT (${corridorHit}): Tactical squad waved down your ${currentGameState.bus.name} for Stop-and-Search!`
              );
            }
          }
        }
      }

      // 5D. LASTWA Traffic Light Enforcement (70-30 in favor of Player, Chase, Escape & ₦10k–₦100k Impound Bail)
      if (engineRef.current && !sim.isSteppedDown && !isStoryDriveActive) {
        const prevZ = prevZForLightsRef.current;
        const currZ = sim.distanceTraveled;
        prevZForLightsRef.current = currZ;

        if (!lastwaChaseRef.current && Date.now() > lastwaChaseCooldownRef.current) {
          const lightJunctions = engineRef.current.getTrafficLightJunctions();
          const blownLight = lightJunctions.find((j) => {
            if (sim.speed <= 5) return false;
            const centerX = j.roadCenterX ?? 0;
            const halfSpan = (j.roadWidth ?? 28) * 0.55;
            if (Math.abs(sim.laneOffset - centerX) > halfSpan) return false;
            if (currZ > prevZ) {
              return j.state === 'RED' && prevZ <= j.stopLineZ && currZ > j.stopLineZ;
            }
            const oppStop = j.oppStopLineZ ?? j.worldZ + 13.5;
            return (j.oppState ?? j.state) === 'RED' && prevZ >= oppStop && currZ < oppStop;
          });
          if (blownLight) {
            if (blownLight.hasLastwaOfficer && !hasRoadClearancePassRef.current) {
              redLightOffenseCountRef.current += 1;
              const speedSurcharge = sim.speed > 65 ? 25000 : sim.speed > 40 ? 15000 : 5000;
              const repeatSurcharge = (redLightOffenseCountRef.current - 1) * 15000;
              const bailAmount = Math.min(
                100000,
                Math.max(10000, Math.round((10000 + speedSurcharge + repeatSurcharge) / 5000) * 5000)
              );
              const chaseState = {
                junctionName: blownLight.name,
                timeLeftSec: 16,
                originX: sim.laneOffset,
                originZ: currZ,
                escapeRadius: 190,
                lastEscapeRemMeters: 190,
                stopDurationSec: 0,
                bailAmount,
              };
              lastwaChaseRef.current = chaseState;
              setLastwaChase(chaseState);
              engineRef.current.setLastwaChaseActive(true);
              soundEngine.startChaseSiren();
              triggerCashToast(0, `🚨 LASTWA PURSUIT! Outrun 190m in ANY direction! Bail: ₦${bailAmount.toLocaleString()}`);
              addFeedMessage(
                `🚨 LASTWA RED-LIGHT CHASE (${blownLight.name}): Officers spotted your plate! Outrun 190m in ANY direction or turn onto a side street (₦${bailAmount.toLocaleString()} bail risk)!`
              );
              useDanfoStore.getState().pushTundaPost(
                {
                  eventKey: 'lastwa-red-light-chase',
                  category: 'TASK FORCE RAID',
                  statusBadge: 'BREAKING • LIVE',
                  location: blownLight.name,
                  title: `LASTWA officers launch hot pursuit after ${currentGameState.bus.name} beats red light at ${blownLight.name}!`,
                  content: `Commuters gasped as LASTWA patrol marshals in cream-and-wine uniforms blew whistles and chased a speeding ${currentGameState.bus.name} straight past the red signal.`,
                  comments: [
                    { user: '@lastwa_watcher', text: '70-30 luck fail am today! If dem catch am na ₦10k–₦100k bail straight!' },
                  ],
                  baseLikes: 2940,
                },
                60000
              );
            } else if (!blownLight.hasLastwaOfficer) {
              lastwaChaseCooldownRef.current = Date.now() + 6000;
              addFeedMessage(`😅 LUCKY ESCAPE: Ran red light at ${blownLight.name} — no LASTWA officer was on post!`);
            }
          }
        } else if (lastwaChaseRef.current) {
          const chase = lastwaChaseRef.current;
          chase.timeLeftSec = Math.max(0, chase.timeLeftSec - dt);
          if (sim.speed < 5 || sim.isSteppedDown) {
            chase.stopDurationSec += dt;
          } else {
            chase.stopDurationSec = 0;
          }

          const distFromOrigin = Math.hypot(sim.laneOffset - chase.originX, currZ - chase.originZ);
          const pursuitGap = engineRef.current?.getLastwaPursuitDistance() ?? 0;
          chase.lastEscapeRemMeters = Math.max(0, Math.round(chase.escapeRadius - distFromOrigin));

          if (
            distFromOrigin >= chase.escapeRadius ||
            pursuitGap >= 145 ||
            activeShortcutMetaRef.current !== null
          ) {
            lastwaChaseRef.current = null;
            setLastwaChase(null);
            engineRef.current.setLastwaChaseActive(false);
            soundEngine.stopChaseSiren();
            lastwaChaseCooldownRef.current = Date.now() + 25000;
            soundEngine.playCoin();
            triggerCashToast(0, '💨 ESCAPED LASTWA PURSUIT!');
            addFeedMessage(
              `💨 CLEAN GETAWAY: Outran the LASTWA patrol after ${chase.junctionName}! Vehicle safe.`
            );
          } else if (chase.timeLeftSec <= 0 || chase.stopDurationSec >= 2.2) {
            const bail = Math.min(100000, Math.max(10000, chase.bailAmount));
            const jName = chase.junctionName;
            lastwaChaseRef.current = null;
            setLastwaChase(null);
            engineRef.current.setLastwaChaseActive(false);
            soundEngine.stopChaseSiren();
            lastwaChaseCooldownRef.current = Date.now() + 30000;
            const res = engineRef.current.towPlayerVehicleToStation(
              `RED LIGHT VIOLATION AT ${jName.toUpperCase()}`,
              bail
            );
            if (res.success) {
              if (typeof res.bayX === 'number') simRef.current.laneOffset = res.bayX;
              if (typeof res.bayZ === 'number') {
                simRef.current.distanceTraveled = res.bayZ;
                prevZForLightsRef.current = res.bayZ;
              }
              simRef.current.headingYaw = res.headingYaw ?? 0;
              simRef.current.speed = 0;
              setHudSpeed(0);
              simRef.current.isSteppedDown = true;
              setIsSteppedDown(true);
              inputsRef.current.isEngineRunning = false;
              setIsEngineRunning(false);
              inputsRef.current.gas = false;
              inputsRef.current.brake = false;
              inputsRef.current.steerLeft = false;
              inputsRef.current.steerRight = false;
              setIsGasPressed(false);
              setIsBrakePressed(false);
              soundEngine.playSiren(false);
              impoundFineDueRef.current = bail;
              setImpoundFineDue(bail);
              setImpoundReason(`CAUGHT BY LASTWA: RED LIGHT OFFENSE AT ${jName.toUpperCase()}`);
              isPoliceModalOpenRef.current = true;
              setIsPoliceModalOpen(true);
              addFeedMessage(
                `🚔 VEHICLE TOWED TO ZONE 2 IMPOUND: Caught after running red light at ${jName}! Pay ₦${bail.toLocaleString()} bail to release.`
              );
            }
          }
        }
      } else {
        prevZForLightsRef.current = sim.distanceTraveled;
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

      // Burn player energy when sprinting on foot (mounted beach/park horses gallop without draining driver stamina!)
      const isRidingHorseNow = Boolean(engineRef.current?.isRidingBeachHorse());
      const curWalkEnergy = currentGameState.needs?.energy ?? 100;
      const isWalkMoving = sim.isSteppedDown && Math.hypot(walkJoyRef.current.x, walkJoyRef.current.y) > 0.08;
      if (sim.isSteppedDown && walkSprintRef.current && !isRidingHorseNow) {
        if (curWalkEnergy < 20) {
          walkSprintRef.current = false;
          setIsWalkSprinting(false);
          if (Date.now() - sprintExhaustWarnAtRef.current > 12000) {
            sprintExhaustWarnAtRef.current = Date.now();
            triggerCashToast(0, '😫 Low energy — too tired to run!');
            addFeedMessageRef.current(
              '😫 LOW ENERGY: Energy dropped below 20% — eat or rest before sprinting again!'
            );
          }
        } else if (isWalkMoving) {
          const curStamina = Math.max(15, Math.min(100, currentGameState.fitnessStats?.stamina ?? 15));
          const staminaDrainMult = Math.max(0.2, 1 - ((curStamina - 15) / 85) * 0.8);
          walkEnergyAccRef.current += 4.8 * staminaDrainMult * dt;
          if (walkEnergyAccRef.current >= 1) {
            const drainPts = Math.floor(walkEnergyAccRef.current);
            walkEnergyAccRef.current -= drainPts;
            const nextEnergy = Math.max(0, curWalkEnergy - drainPts);
            if (currentGameState.needs) {
              const nextNeeds = { ...currentGameState.needs, energy: nextEnergy };
              gameStateRef.current = { ...currentGameState, needs: nextNeeds };
              onUpdateSaveRef.current?.({ needs: nextNeeds });
              setGameStateRef.current((prev) => ({
                ...prev,
                needs: { ...prev.needs, energy: Math.max(0, (prev.needs?.energy ?? 100) - drainPts) },
              }));
            }
            if (nextEnergy < 20) {
              walkSprintRef.current = false;
              setIsWalkSprinting(false);
              if (Date.now() - sprintExhaustWarnAtRef.current > 12000) {
                sprintExhaustWarnAtRef.current = Date.now();
                triggerCashToast(0, '😫 Low energy — slowing to a walk!');
                addFeedMessageRef.current(
                  '😫 EXHAUSTED: Running drained your energy below 20%. Eat or rest to sprint again!'
                );
              }
            }
          }
        }
      } else {
        walkEnergyAccRef.current = 0;
      }

      const activeWalkSprint = Boolean(
        sim.isSteppedDown && walkSprintRef.current && (isRidingHorseNow || (gameStateRef.current.needs?.energy ?? 100) >= 20)
      );

      const coopLoopState = useCoopMatchStore.getState();
      const myCoopLoopCrew =
        coopLoopState.snapshot?.crews.find((c) => c.crewId === coopLoopState.crewId) ||
        coopLoopState.snapshot?.crews[0] ||
        null;

      if (engineRef.current) {
        try {
          const destUidsScratch = activePassengerDestUidsScratchRef.current;
          destUidsScratch.length = 0;
          const paxList = currentGameState.bus.passengers;
          if (paxList && paxList.length > 0) {
            for (let pi = 0; pi < paxList.length; pi++) {
              const duid = paxList[pi].destinationUid;
              if (duid) destUidsScratch.push(duid);
            }
          }
          const odJob = activeOutDriveJobRef.current;
          let odPickup: typeof outDrivePickupScratchRef.current | null = null;
          if (odJob) {
            odPickup = outDrivePickupScratchRef.current;
            odPickup.x = odJob.pickupX ?? 0;
            odPickup.z = odJob.pickupZ ?? 0;
            odPickup.riderCount = odJob.riderCount ?? 1;
            odPickup.status = odJob.status;
          }
          const suParams = sceneUpdateParamsScratchRef.current;
          suParams.speedKmH = sim.speed;
          suParams.steeringWheelAngleDeg = sim.steeringAngle;
          suParams.laneOffsetMeters = sim.laneOffset;
          suParams.headingYaw = sim.headingYaw;
          suParams.walkThirdPerson = walkCameraModeRef.current !== 'EYES';
          suParams.walkCameraMode = walkCameraModeRef.current;
          suParams.playerGender = playerGender;
          suParams.equippedOutfitId = previewOutfitIdRef.current || equippedOutfitId;
          suParams.angstyStopUids = angstyStopUidsRef.current;
          suParams.gear = inp.gear;
          suParams.isBraking = inp.brake;
          suParams.cameraMode = cameraModeRef.current;
          suParams.cameraLookYaw = lookRef.current.yaw;
          suParams.cameraLookPitch = lookRef.current.pitch;
          suParams.turnSignal = inp.turnSignal;
          suParams.hazardLights = inp.hazardLights;
          suParams.wipersActive = inp.wipersActive;
          suParams.isEngineRunning = inp.isEngineRunning;
          suParams.isCranking = performance.now() < crankUntilRef.current;
          suParams.upgrades = sim.busUpgrades;
          suParams.isNightTrip = currentGameState.isNightTrip;
          suParams.roadDistanceTraveled = sim.distanceTraveled;
          suParams.fuelPercent = Math.round(sim.fuel);
          suParams.vehicleHealth = Math.round(sim.health);
          suParams.hasBootCargo = hasPassengerBootCargo;
          suParams.throttle = inp.gas ? 1.0 : 0.0;
          suParams.doorState = sim.doorState;
          suParams.bootState = bootStateRef.current;
          suParams.hasConductor = currentGameState.conductor.hasConductor;
          suParams.isSteppedDown = sim.isSteppedDown;
          suParams.junctions = currentGameState.junctions || [];
          suParams.activeJunctionIndex = sim.activeJunctionIndex;
          suParams.isBoardingPassengers = sim.isBoarding;
          suParams.activeDelivery = currentGameState.activeDelivery;
          suParams.walkMoveX = walkJoyRef.current.x;
          suParams.walkMoveZ = walkJoyRef.current.y;
          suParams.walkSprint = activeWalkSprint;
          suParams.walkSpeedMultiplier =
            1 + (Math.max(0, Math.min(100, currentGameState.fitnessStats?.speed ?? 15) - 15) / 85) * 0.55;
          suParams.passengerCount = passengersCountRef.current;
          suParams.isDashHidden = isDashHiddenRef.current;
          suParams.activePassengerDestUids = destUidsScratch;
          const activeStoryStep = storyQuestStepRef.current;
          const isSafehouseDriveStep = activeStoryStep === 'SAFEHOUSE_DRIVE';
          const activeStoryMeta = getStoryQuestMeta(activeStoryStep);
          suParams.tutorialSafehouseZ =
            currentGameState.tutorialSafehouse?.active && isSafehouseDriveStep
              ? currentGameState.tutorialSafehouse.targetMeters
              : null;
          suParams.ownedMjiDroneId = ownedMjiDroneId;
          suParams.storyTargetCoords =
            activeStoryMeta.target && !isSafehouseDriveStep
              ? { x: activeStoryMeta.target.x, z: activeStoryMeta.target.z }
              : null;
          suParams.homeTierIndex = homeTierIndexRef.current;
          suParams.unlockedHouses = unlockedHousesRef.current;
          suParams.ikoyiUnlocked = ikoyiUnlockedRef.current;
          suParams.isPouringJerrycan = isPouringJerrycanRef.current;
          suParams.isStoryMode = Boolean(currentGameState.tutorialSafehouse?.active);
          suParams.rushHourMode = computeRushHourMode(worldMinutesRef.current);
          suParams.worldMinutes = worldMinutesRef.current;
          suParams.dayNumber = currentGameState.dayNumber || 1;
          suParams.activeGpsTarget = useDanfoStore.getState().activeGpsTarget;
          suParams.activeOutDrivePickup = odPickup;
          suParams.isRaining = weatherStateRef.current.isRaining;
          suParams.rainIntensity = weatherStateRef.current.rainIntensity;
          suParams.coopActive = Boolean(coopLoopState.active);
          suParams.coopRole = coopLoopState.role;
          suParams.coopConductorSpot = myCoopLoopCrew?.conductorSpot ?? 'DOORWAY';
          suParams.coopPassengers = myCoopLoopCrew?.passengers ?? [];
          suParams.coopAisleCargoCleared = myCoopLoopCrew?.aisleCargoCleared ?? true;
          suParams.coopNurtwAlertActive = Boolean(myCoopLoopCrew?.nurtwAlertActive);

          engineRef.current.update(suParams, dt);

          // Driver & Conductor Co-Op Simulation & Socket Sync
          if (coopLoopState.active && coopLoopState.snapshot?.matchStatus === 'ACTIVE') {
            const nearCoopStop =
              COOP_CORRIDOR_STOPS.find((s) => Math.abs(sim.distanceTraveled - s.z) <= 34) || null;
            for (const visitedUid of Array.from(coopSmoothStopTriggeredRef.current)) {
              const sObj = COOP_CORRIDOR_STOPS.find((s) => s.uid === visitedUid);
              if (sObj && Math.abs(sim.distanceTraveled - sObj.z) > 120) {
                coopSmoothStopTriggeredRef.current.delete(visitedUid);
              }
            }
            const smoothStopBonusActive = Boolean(nearCoopStop && sim.speed < 8);
            let smoothStopDelta = 0;
            if (smoothStopBonusActive && nearCoopStop && !coopSmoothStopTriggeredRef.current.has(nearCoopStop.uid)) {
              coopSmoothStopTriggeredRef.current.add(nearCoopStop.uid);
              smoothStopDelta = 1;
              if (coopLoopState.role === 'DRIVER') {
                triggerCashToast(0, `⭐ Smooth Stop @ ${nearCoopStop.shortName}! (+2x Boarding)`);
              }
            }
            let harshIncidentDelta = 0;
            if (sim.health < coopLastHealthRef.current - 2.5) {
              harshIncidentDelta = 1;
            }
            coopLastHealthRef.current = sim.health;

            if (coopLoopState.source === 'OFFLINE_AI') {
              coopLoopState.tickOfflineSimulation(dt, {
                x: sim.laneOffset,
                z: sim.distanceTraveled,
                headingYaw: sim.headingYaw,
                speedKmH: sim.speed,
                doorOpen: sim.doorState === 'OPEN',
                nearStopUid: nearCoopStop?.uid ?? null,
                nearStopName: nearCoopStop?.shortName ?? null,
                smoothStopBonusActive,
                smoothStopDelta,
                harshIncidentDelta,
                nurtwAlertStopName: null,
              });
            } else if (
              myCoopLoopCrew &&
              (coopLoopState.role === 'DRIVER' || myCoopLoopCrew.driverIsAi)
            ) {
              coopSyncAccRef.current += dt;
              if (coopSyncAccRef.current >= 0.085 || smoothStopDelta > 0 || harshIncidentDelta > 0) {
                coopSyncAccRef.current = 0;
                useMultiplayerStore.getState().sendCoopDriverSync({
                  crewId: myCoopLoopCrew.crewId,
                  x: sim.laneOffset,
                  z: sim.distanceTraveled,
                  headingYaw: sim.headingYaw,
                  speedKmH: sim.speed,
                  doorOpen: sim.doorState === 'OPEN',
                  nearStopUid: nearCoopStop?.uid ?? null,
                  nearStopName: nearCoopStop?.shortName ?? null,
                  smoothStopBonusActive,
                  smoothStopDelta,
                  harshIncidentDelta,
                });
              }
            }

            engineRef.current.syncCoopRivals(coopLoopState.snapshot?.rivals || [], dt);
          } else {
            engineRef.current.syncCoopRivals([], dt);
          }

          const mpState = useMultiplayerStore.getState();
          if (mpState.activeServerId && !coopLoopState.active) {
            const tx = engineRef.current.getPlayerTransform();
            const liveNav = engineRef.current.getStreetNavigationTelemetry();
            const activeJ = (currentGameState.junctions || [])[sim.activeJunctionIndex];
            const livePlaceName =
              activeShortcutMetaRef.current?.name ||
              liveNav?.currentStreetName ||
              (activeJ ? `Ikorodu / ${activeJ.name}` : 'Lagos Expressway');
            mpState.sendTelemetry({
              x: tx.x,
              z: tx.z,
              headingYaw: tx.headingYaw,
              speedKmH: sim.speed,
              distanceMeters: Math.round(sim.distanceTraveled),
              faresCollected: Math.round(faresCollectedRef.current + waybillEarningsRef.current),
              tripsCompleted: tripsCompletedRef.current,
              passengersDelivered: passengersDeliveredRef.current,
              placeName: livePlaceName,
            });
            engineRef.current.syncRemotePlayers(
              mpState.roomSnapshot?.players || [],
              mpState.localPlayerId,
              dt
            );
          } else {
            engineRef.current.syncRemotePlayers([], null, dt);
          }

          // Mission "Drive to Mushin Home" does NOT auto-complete just from passing near the street.
          // Player must drive into Mushin Street, step out of their vehicle, and enter Room 3.

          const phys = engineRef.current.getPhysicsChassis();
          if (phys && Number.isFinite(phys.position.x) && Number.isFinite(phys.position.z)) {
            sim.laneOffset = phys.position.x;
            sim.distanceTraveled = Math.max(0, phys.position.z);
          }

          const isCollidingNow = engineRef.current.isColliding();
          const isHardCollision = engineRef.current.isHardCollision ? engineRef.current.isHardCollision() : false;
          const collisionMsg = engineRef.current.consumeCollisionMessage();
          const impactSpeedKmH = engineRef.current.getLastCollisionImpactSpeedKmH
            ? engineRef.current.getLastCollisionImpactSpeedKmH()
            : sim.speed;
          const collisionKind = engineRef.current.getLastCollisionKind
            ? engineRef.current.getLastCollisionKind()
            : 'NONE';
          const preImpactSpeed = Math.max(sim.speed, impactSpeedKmH);
          if (isCollidingNow) {
            // Speed-proportional speed deflection instead of jarring full stop on light scrapes
            if (isHardCollision && collisionKind === 'TRAFFIC' && impactSpeedKmH >= 38) {
              sim.speed = Math.max(0, sim.speed * 0.25);
            } else if (impactSpeedKmH >= 32) {
              sim.speed = Math.max(0, sim.speed * 0.65);
            } else if (impactSpeedKmH >= 16) {
              sim.speed = Math.max(0, sim.speed * 0.84);
            } else {
              sim.speed = Math.max(0, sim.speed * 0.93);
            }

            const isMinorCurbScrape = collisionKind === 'CURB' && impactSpeedKmH < 48;
            if (!isMinorCurbScrape && impactSpeedKmH >= 8 && collisionDamageCooldownRef.current <= 0) {
              collisionDamageCooldownRef.current = 0.85;
              const bullBarMult = sim.busUpgrades.heavyBullBar ? 0.45 : 1.0;
              const kindMult = collisionKind === 'CURB' ? 0.45 : 1.0;
              let baseHealthDmg = 0;
              if (impactSpeedKmH < 20) {
                baseHealthDmg = 0.4 + ((impactSpeedKmH - 8) / 12) * 1.1;
              } else if (impactSpeedKmH < 50) {
                baseHealthDmg = 1.5 + ((impactSpeedKmH - 20) / 30) * 5.0;
              } else {
                baseHealthDmg = Math.min(16, 6.5 + (impactSpeedKmH - 50) * 0.25);
              }
              const healthDmg = Math.max(0.2, Number((baseHealthDmg * kindMult * bullBarMult).toFixed(2)));
              const patienceDrop =
                impactSpeedKmH < 12 ? 0 : Math.min(12, Math.max(1, Math.round((impactSpeedKmH - 8) * 0.18)));

              sim.health = Math.max(0, sim.health - healthDmg);
              const nextRoundedHealth = Math.round(sim.health);
              setHudHealth(nextRoundedHealth);
              onUpdateSave?.({ busDurability: nextRoundedHealth });

              // Front/body impact can also shake/damage the AC condenser & compressor (curb scrapes < 28 km/h excluded)
              const crashBusId = currentGameState.bus.id;
              const crashSpec = DEALERSHIP_VEHICLE_MAP[crashBusId];
              const crashMaint = vehicleMaintenanceRef.current?.[crashBusId];
              if (
                collisionKind !== 'CURB' &&
                impactSpeedKmH >= 24 &&
                crashSpec?.hasAC !== false &&
                crashMaint?.acWorking !== false
              ) {
                const curComp = acLiveHealthRef.current[crashBusId] ?? crashMaint?.acCompressorHealth ?? 100;
                // +40% AC compressor durability against crash damage
                const compDmg = (impactSpeedKmH >= 48 ? 9 : impactSpeedKmH >= 34 ? 5 : 2.5) / 1.4;
                const nextComp = Math.max(0, Number((curComp - compDmg).toFixed(2)));
                acLiveHealthRef.current[crashBusId] = nextComp;
                const failedNow = nextComp <= AC_COMPRESSOR_FAIL_THRESHOLD;
                onUpdateAcCompressorHealthRef.current?.(crashBusId, nextComp, failedNow);
                if (failedNow) {
                  acActiveRef.current = false;
                  onSetAcActiveRef.current?.(false);
                  triggerCashToast(0, '❄️💥 CRASH DAMAGED AC COMPRESSOR! Buy at Ladipo!');
                }
              }

              // Hard vehicle crashes can crack your carried phone screen (charging port is reinforced to last 6-9 months)
              if (collisionKind !== 'CURB' && impactSpeedKmH >= 24 && !phoneLeftAtHomeRef.current) {
                const crackChance = impactSpeedKmH >= 46 ? 0.52 : impactSpeedKmH >= 34 ? 0.28 : 0.14;
                if (Math.random() < crackChance) {
                  const targetPart: PhoneHardwarePartKey =
                    impactSpeedKmH >= 48 && Math.random() < 0.05 ? 'chargingPort' : 'screen';
                  const partDmg = targetPart === 'chargingPort' ? 1 : impactSpeedKmH >= 46 ? 34 : 20;
                  onDamagePhonePartRef.current?.(targetPart, partDmg);
                }
              }

              setGameState((prev) => ({
                ...prev,
                bus: {
                  ...prev.bus,
                  durability: nextRoundedHealth,
                  passengers: (prev.bus.passengers || []).map((p) => {
                    const nextPat = Math.max(0, p.patience - patienceDrop);
                    return {
                      ...p,
                      patience: nextPat,
                      satisfaction: nextPat >= 70 ? 'HAPPY' : nextPat >= 35 ? 'NEUTRAL' : 'ANGRY',
                    };
                  }),
                },
              }));
              const crashStreet = engineRef.current?.getStreetTelemetry()?.currentStreetName || 'Lagos Expressway';
              if (nextRoundedHealth <= 30 && !smokeWarnedRef.current) {
                smokeWarnedRef.current = true;
                triggerCashToast(0, `💨 Engine Smoking (${nextRoundedHealth}% Health)!`);
                addFeedMessage(
                  `💨 BONNET SMOKING (${nextRoundedHealth}% Health)! Too many collisions — visit a Mechanic Yard before engine fails!`
                );
                useDanfoStore.getState().pushTundaPost(
                  {
                    eventKey: 'bonnet-smoking',
                    category: 'CRIME & TRAFFIC',
                    statusBadge: 'BREAKING • LIVE',
                    location: crashStreet,
                    title: `Reckless ${currentGameState.bus.name} spotted billowing thick smoke along ${crashStreet}!`,
                    content: `Passengers screamed for mercy as a battered ${currentGameState.bus.name} dropped to ${nextRoundedHealth}% condition after repeated impacts. Mechanics warn the engine could seize anytime.`,
                    comments: [
                      { user: '@mechanic_ladipo', text: 'Come Ladipo sharp-sharp before gasket blow completely!' },
                      { user: '@eko_sharp_guy', text: 'Driver dey drive like Formula 1 for expressway!' },
                    ],
                    baseLikes: 2140,
                  },
                  90000
                );
              } else if (isHardCollision && preImpactSpeed >= 38) {
                useDanfoStore.getState().pushTundaPost(
                  {
                    eventKey: 'reckless-crash',
                    category: 'CRIME & TRAFFIC',
                    statusBadge: 'SPOTTED',
                    location: crashStreet,
                    title: `High-speed fender bender rocks ${crashStreet} as ${currentGameState.bus.name} slams barrier!`,
                    content: `Eyewitnesses ducked as a speeding ${currentGameState.bus.name} clipped traffic at ${Math.round(preImpactSpeed)} km/h. Passengers inside immediately lost patience over the rough driving.`,
                    comments: [
                      { user: '@lastwa_watcher', text: 'Slow down o! LASTWA no dey smile with reckless drivers.' },
                    ],
                    baseLikes: 1620,
                  },
                  90000
                );
              }
            }
            if (collisionMsg && impactSpeedKmH >= 8) {
              const comfortLoss = impactSpeedKmH >= 35 ? 6 : impactSpeedKmH >= 15 ? 2 : 0.5;
              sim.comfort = Math.max(10, sim.comfort - comfortLoss);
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

      // 6. Decoupled UI Telemetry (throttled further on LOW_24FPS & Android for lag-free FPS)
      const telemetryInterval =
        graphicsQualityRef.current === 'LOW_24FPS' ? 0.38 : isAndroidDevice ? 0.34 : 0.22;
      if (telemetryAcc >= telemetryInterval) {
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
          const prevFuelSynced = lastHudRef.current.fuel;
          lastHudRef.current.fuel = rFuel;
          setHudFuel(rFuel);
          if (Math.abs(rFuel - prevFuelSynced) >= 5 || rFuel <= 15) {
            setGameStateRef.current?.((prev) =>
              Math.abs(prev.bus.fuelPercent - rFuel) < 2 && rFuel > 15
                ? prev
                : {
                    ...prev,
                    bus: {
                      ...prev.bus,
                      fuelPercent: rFuel,
                    },
                  }
            );
          }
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
        if (lastwaChaseRef.current) {
          const ch = lastwaChaseRef.current;
          const chaseKey = `${ch.junctionName}|${Math.ceil(ch.timeLeftSec)}|${Math.round(ch.lastEscapeRemMeters)}|${Math.round(ch.stopDurationSec * 10)}|${ch.bailAmount}`;
          if (lastLastwaHudKeyRef.current !== chaseKey) {
            lastLastwaHudKeyRef.current = chaseKey;
            setLastwaChase({ ...ch });
          }
        } else if (lastLastwaHudKeyRef.current !== '') {
          lastLastwaHudKeyRef.current = '';
          setLastwaChase(null);
        }
        const kekeBridgeWarnNow =
          isThreeWheelerId(currentGameState.bus.id) &&
          !sim.isSteppedDown &&
          ((sim.laneOffset >= 16 && sim.distanceTraveled >= 1985 && sim.distanceTraveled <= 5610) ||
            (sim.laneOffset > 6 && sim.distanceTraveled >= 1980 && sim.distanceTraveled <= 2120));
        if (kekeBridgeWarnNow !== lastKekeBridgeWarnRef.current) {
          lastKekeBridgeWarnRef.current = kekeBridgeWarnNow;
          setIsKekeBridgeWarning(kekeBridgeWarnNow);
        }

        // Sync live world clock (throttled to 5-in-game-min intervals so React & localStorage never thrash at 60fps)
        const wrappedMin = ((Math.floor(worldMinutesRef.current) % 1440) + 1440) % 1440;
        if (wrappedMin !== lastSyncedMinuteRef.current) {
          const prevMin = lastSyncedMinuteRef.current;
          const rolledDay = wrappedMin < prevMin;
          const nextIsNight = isNightWorldMinutes(wrappedMin);
          const prevIsNight = currentGameState.isNightTrip;

          if (wrappedMin % 5 === 0 || rolledDay || nextIsNight !== prevIsNight) {
            lastSyncedMinuteRef.current = wrappedMin;
            const nextClock = formatWorldClock(wrappedMin);
            const nextDayNum = (currentGameState.dayNumber || 1) + (rolledDay ? 1 : 0);

            if (rolledDay) {
              parkTicketPromptedStopsRef.current.clear();
              stopLevyChargedUidsRef.current.clear();
              triggeredCheckpointsRef.current.clear();

              const fuelEval = evaluateFuelPricesForDay(
                nextDayNum,
                currentGameState.gasStations || [],
                currentGameState.nextFuelPriceChangeDay
              );
              const priceMap: Record<string, number> = {};
              fuelEval.stations.forEach((st) => {
                priceMap[st.id] = st.fuelPricePerLiter;
              });
              if (fuelEval.changed) {
                engineRef.current?.updateFuelStationPrices(priceMap);
                addFeedMessageRef.current(
                  fuelEval.isScarcity
                    ? `⛽ FUEL SCARCITY ALERT (Day ${nextDayNum}): Pump prices jumped to ~₦${fuelEval.avgPrice.toLocaleString()}/L! Next review in ${fuelEval.nextChangeDay - nextDayNum} day(s).`
                    : `⛽ FUEL PRICE UPDATE (Day ${nextDayNum}): Station pumps adjusted to ~₦${fuelEval.avgPrice.toLocaleString()}/L.`
                );
              }
              const adEval = evaluateBillboardCampaignsForDay(nextDayNum);
              if (adEval.dailyPayoutNaira > 0) {
                addFeedMessageRef.current(
                  `📺 MY ADS PAYOUT: +₦${adEval.dailyPayoutNaira.toLocaleString()} & +${adEval.dailyCred} Cred credited from ${adEval.activeCustomCount} active 7-day campaign(s)!`
                );
              }
              if (adEval.expiredBrands.length > 0) {
                addFeedMessageRef.current(
                  `⏳ 7-DAY AD CAMPAIGN ENDED: ${adEval.expiredBrands.join(', ')} finished its 7-day Lagos run.`
                );
              }
              addFeedMessageRef.current(
                `🌅 NEW DAY (${formatGameDate(nextDayNum, 'short')}): Daily NURTW Park Ticket reset — grab a fresh ticket at any motor park!`
              );
              const nextAdBank =
                (currentGameState.bankBalanceNaira || 0) + (adEval.dailyPayoutNaira || 0);
              const nextAdCred = (currentGameState.streetCred || 0) + (adEval.dailyCred || 0);
              const nextAdLogs =
                adEval.dailyPayoutNaira > 0
                  ? [
                      {
                        id: `fin-ads-sim-${Date.now()}`,
                        title: `7-Day Billboard & Mall LED Ad Revenue (${adEval.activeCustomCount} active)`,
                        amount: adEval.dailyPayoutNaira,
                        kind: 'CREDIT' as const,
                        category: 'BUSINESS' as const,
                        time: nextClock,
                        dayNumber: nextDayNum,
                      },
                      ...(currentGameState.financeLogs || []),
                    ].slice(0, 40)
                  : undefined;

              setGameStateRef.current((prev) => ({
                ...prev,
                worldMinutes: wrappedMin,
                shiftClockDisplay: nextClock,
                isNightTrip: nextIsNight,
                dayNumber: nextDayNum,
                dailyTicketPaid: false,
                dailyTicketPaidDay: 0,
                gasStations: fuelEval.stations,
                nextFuelPriceChangeDay: fuelEval.nextChangeDay,
                ...(adEval.dailyPayoutNaira > 0 || adEval.dailyCred > 0
                  ? {
                      bankBalanceNaira: prev.bankBalanceNaira + adEval.dailyPayoutNaira,
                      streetCred: prev.streetCred + adEval.dailyCred,
                    }
                  : {}),
                ...(nextAdLogs ? { financeLogs: nextAdLogs } : {}),
              }));
              lastSavedClockMinuteRef.current = wrappedMin;
              onUpdateSaveRef.current?.({
                worldMinutes: wrappedMin,
                dayNumber: nextDayNum,
                dailyTicketPaid: false,
                dailyTicketPaidDay: 0,
                fuelStationPrices: priceMap,
                nextFuelPriceChangeDay: fuelEval.nextChangeDay,
                ...(adEval.dailyPayoutNaira > 0 || adEval.dailyCred > 0
                  ? {
                      bankBalanceNaira: nextAdBank,
                      streetCred: nextAdCred,
                    }
                  : {}),
                ...(nextAdLogs ? { financeLogs: nextAdLogs } : {}),
              });
              onWorldDayRolloverTickRef.current?.(nextDayNum, nextClock);
            } else {
              setGameStateRef.current((prev) => ({
                ...prev,
                worldMinutes: wrappedMin,
                shiftClockDisplay: nextClock,
                isNightTrip: nextIsNight,
              }));

              if (
                Math.abs(wrappedMin - lastSavedClockMinuteRef.current) >= 60 ||
                nextIsNight !== prevIsNight
              ) {
                lastSavedClockMinuteRef.current = wrappedMin;
                onUpdateSaveRef.current?.({
                  worldMinutes: wrappedMin,
                });
              }
            }

            const nextRush = computeRushHourMode(wrappedMin);
            const prevRush = rushHourModeRef.current;
            if (nextRush !== prevRush) {
              rushHourModeRef.current = nextRush;
              setRushHourMode(nextRush);
              if (nextRush === 'MORNING_ISLAND') {
                addFeedMessageRef.current('🌅 MORNING RUSH HOUR (06:30–10:30): Heavy Island-bound traffic on Third Mainland Bridge & +35% passenger fares!');
              } else if (nextRush === 'EVENING_MAINLAND') {
                addFeedMessageRef.current('🌆 EVENING RUSH HOUR (16:30–20:30): Heavy Mainland-bound traffic on Third Mainland Bridge & +35% passenger fares!');
              } else {
                addFeedMessageRef.current('🚦 RUSH HOUR EASED: Third Mainland Bridge highway lanes flowing smoothly again.');
              }
            }

            if (nextIsNight !== prevIsNight) {
              addFeedMessageRef.current(
                nextIsNight
                  ? `🌙 DUSK IN LAGOS (${nextClock}): Nightfall! Headlights active, +20% Night Shift fares & watch for night patrols!`
                  : `☀️ DAWN OVER LAGOS (${nextClock}): Morning light is out — night police patrols have cleared off the expressway!`
              );
            }
          }
        }

        // Sync high-performance telemetry to Zustand store (Zero React re-render overhead!)
        const nextStreetTel = engineRef.current ? engineRef.current.getStreetNavigationTelemetry() : null;
        const activeJForStore = (currentGameState.junctions || [])[sim.activeJunctionIndex];
        const livePlaceForStore =
          activeShortcutMetaRef.current?.name ||
          nextStreetTel?.currentStreetName ||
          (activeJForStore ? `Ikorodu / ${activeJForStore.name}` : 'Lagos Expressway');

        const walkPosNow = sim.isSteppedDown && engineRef.current ? engineRef.current.getDriverWalkPos() : null;
        const livePlayerX = walkPosNow ? walkPosNow.x : sim.laneOffset;
        const livePlayerZ = walkPosNow ? walkPosNow.z : sim.distanceTraveled;

        useDanfoStore.getState().updateTelemetry({
          speedKmH: rSpeed,
          fuelPercent: rFuel,
          engineHeat: rHeat,
          comfortMeter: rComfort,
          distanceTraveledMeters: rDist,
          playerX: Number(livePlayerX.toFixed(2)),
          playerZ: Number(livePlayerZ.toFixed(2)),
          playerHeadingYaw: sim.headingYaw,
          vehicleX: Number(sim.laneOffset.toFixed(2)),
          vehicleZ: Number(sim.distanceTraveled.toFixed(2)),
          vehicleHeadingYaw: sim.headingYaw,
          vehicleId: currentGameState.bus.id,
          isPlayerOnFoot: sim.isSteppedDown,
          passengersCount: passengersCountRef.current,
          currentStreetName: livePlaceForStore,
        });

        // Auto-clear locked GPS route on arrival within 35m (using active player position)
        const lockedGps = useDanfoStore.getState().activeGpsTarget;
        if (lockedGps) {
          const distToLocked = Math.hypot(livePlayerX - lockedGps.x, livePlayerZ - lockedGps.z);
          if (distToLocked <= 35) {
            useDanfoStore.getState().clearActiveGpsTarget();
            soundEngine.playCoin();
            triggerCashToastRef.current(0, `🎯 Arrived: ${lockedGps.name}`);
            addFeedMessageRef.current(`🎯 GPS ARRIVED: You have reached ${lockedGps.name}!`);
          }
        }

        // 2-Phase Real Driving Tracker for Active Named NPC Task
        const npcTaskNow = activeNamedNpcTaskRef.current;
        if (npcTaskNow && Date.now() - npcTaskAdvanceAtRef.current > 1800) {
          if (npcTaskNow.phase === 'GO_TO_NPC') {
            if (Math.hypot(livePlayerX - npcTaskNow.npcX, livePlayerZ - npcTaskNow.npcZ) <= 28) {
              npcTaskAdvanceAtRef.current = Date.now();
              onAdvanceNamedNpcTaskRef.current?.();
            }
          } else if (npcTaskNow.phase === 'GO_TO_DEST') {
            if (
              Math.hypot(livePlayerX - npcTaskNow.destX, livePlayerZ - npcTaskNow.destZ) <= 30 &&
              (sim.speed < 20 || sim.isSteppedDown)
            ) {
              npcTaskAdvanceAtRef.current = Date.now();
              onAdvanceNamedNpcTaskRef.current?.();
            }
          }
        }

        // First-time Landmark Discovery Banner + Exploration XP / Cash Bonus
        if (!currentGameState.tutorialSafehouse?.active) {
          for (let li = 0; li < LAGOS_DISCOVERY_ZONES.length; li++) {
            const zone = LAGOS_DISCOVERY_ZONES[li];
            if (discoveredLandmarksSetRef.current.has(zone.id)) continue;
            if (
              livePlayerX >= zone.minX &&
              livePlayerX <= zone.maxX &&
              livePlayerZ >= zone.minZ &&
              livePlayerZ <= zone.maxZ
            ) {
              discoveredLandmarksSetRef.current.add(zone.id);
              onDiscoverLandmarkRef.current?.(zone);
              if (landmarkBannerTimerRef.current !== null) {
                window.clearTimeout(landmarkBannerTimerRef.current);
              }
              setLandmarkBanner(zone);
              landmarkBannerTimerRef.current = window.setTimeout(() => {
                setLandmarkBanner(null);
                landmarkBannerTimerRef.current = null;
              }, 3000);
              break;
            }
          }
        }

        // CMS Marina Cathedral Sunday Rush / Hold-Up street callout (once per shift)
        if (
          !currentGameState.tutorialSafehouse?.active &&
          !cmsCathedralNoticeRef.current &&
          livePlayerX >= 118 &&
          livePlayerZ >= 5820 &&
          livePlayerZ <= 5945
        ) {
          cmsCathedralNoticeRef.current = true;
          const wrappedMinNow = ((Math.floor(worldMinutesRef.current) % 1440) + 1440) % 1440;
          const isMorningService = wrappedMinNow >= 450 && wrappedMinNow <= 720;
          addFeedMessageRef.current(
            isMorningService
              ? '⛪ CATHEDRAL CHURCH OF CHRIST (CMS): Morning service rush along Marina! Mind churchgoers by the terracotta courtyard and pull into CMS Bus Stop!'
              : '⛪ CATHEDRAL CHURCH OF CHRIST (CMS): Passing historic CMS Marina Cathedral — check the 4-sided Gothic clock tower synced to Lagos time!'
          );
        }

        if (engineRef.current) {
          const tlNow = nextStreetTel?.trafficLightAhead;
          const streetKey = nextStreetTel
            ? `${nextStreetTel.currentTileKey}|${nextStreetTel.roadTier ?? ''}|${nextStreetTel.upcomingTurnDirection}|${nextStreetTel.upcomingTurnLabel}|${Math.round(nextStreetTel.upcomingTurnDistanceM / 5)}|${tlNow?.junctionId || ''}|${tlNow?.state || ''}|${tlNow?.timeRemainingSec ?? ''}|${tlNow ? Math.round(tlNow.distanceToStopLineM / 5) : ''}`
            : 'none';
          if (lastStreetTelemetryKeyRef.current !== streetKey) {
            lastStreetTelemetryKeyRef.current = streetKey;
            setStreetTelemetry(nextStreetTel);
          }
          const liveSc = engineRef.current.getActiveShortcutInfo();
          if (liveSc && activeShortcutMetaRef.current?.name !== liveSc.name) {
            activeShortcutMetaRef.current = { bonusNaira: liveSc.bonusNaira, name: liveSc.name };
            setActiveShortcutMeta(liveSc);
          } else if (!liveSc && activeShortcutMetaRef.current !== null) {
            activeShortcutMetaRef.current = null;
            setActiveShortcutMeta(null);
          }
          const cornerStatus = getSmallStreetStatus(livePlayerX, livePlayerZ);
          const roadTierInfo = getRoadTierAt(livePlayerX, livePlayerZ);
          const nextCornerKey = cornerStatus && cornerStatus.canDealCorner
            ? `${cornerStatus.district.id}|${cornerStatus.streetName}|T${cornerStatus.roadTier}`
            : `blocked|T${roadTierInfo.tier}`;
          if (nextCornerKey !== lastSideStreetCornerKeyRef.current) {
            lastSideStreetCornerKeyRef.current = nextCornerKey;
            setSideStreetCornerSpot(
              cornerStatus && cornerStatus.canDealCorner
                ? {
                    districtId: cornerStatus.district.id,
                    districtName: cornerStatus.district.name,
                    streetName: cornerStatus.streetName,
                    roadTier: cornerStatus.roadTier,
                    canDealCorner: true,
                  }
                : null
            );
          }
        }
        if (activeGasStationRef.current) {
          setRefuelLitersPumped(Number(refuelStatsRef.current.liters.toFixed(1)));
          setRefuelCostNaira(Math.round(refuelStatsRef.current.cost));
          if (pendingRefuelCostRef.current >= 1) {
            const costToDeduct = Math.round(pendingRefuelCostRef.current);
            pendingRefuelCostRef.current -= costToDeduct;
            fuelAndRepairsCostRef.current += costToDeduct;
            const nextWallet = Math.max(0, currentGameState.walletNaira - costToDeduct);
            currentGameState.walletNaira = nextWallet;
            const nowMs = Date.now();
            if (nowMs - lastRefuelSaveAtRef.current >= 2000) {
              lastRefuelSaveAtRef.current = nowMs;
              onUpdateSaveRef.current?.({ walletNaira: nextWallet });
            }
            setGameState((prev) => ({
              ...prev,
              walletNaira: Math.max(0, prev.walletNaira - costToDeduct),
              bus: {
                ...prev.bus,
                fuelPercent: rFuel,
              },
            }));
          }
        } else if (lastRefuelSaveAtRef.current > 0) {
          lastRefuelSaveAtRef.current = 0;
          onUpdateSaveRef.current?.({ walletNaira: currentGameState.walletNaira });
        }
      }
      consecutiveLoopErrs = 0;
      } catch (loopErr) {
        consecutiveLoopErrs += 1;
        const rawLoopMsg = loopErr instanceof Error ? loopErr.message : String(loopErr || '');
        const shortLoopMsg = rawLoopMsg.replace(/\s+/g, ' ').trim().slice(0, 90);
        if (typeof window !== 'undefined') {
          (window as unknown as { __lagosLastSimError?: string }).__lagosLastSimError = shortLoopMsg;
        }
        if (loopErrCount < 6) {
          loopErrCount += 1;
          console.warn('[LagosExpress SimLoop Guard]', loopErr);
        }
        if (consecutiveLoopErrs >= 15) {
          setWebglInitError(
            shortLoopMsg
              ? `Driving loop stopped (${shortLoopMsg}). Tap Retry below without losing your trip.`
              : 'Driving loop stopped due to a graphics error. Tap Retry below without losing your trip.'
          );
          return;
        }
      }

      if (!isUnmounted) {
        animId = requestAnimationFrame(loop);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => {
      isUnmounted = true;
      cancelAnimationFrame(animId);
      if (needsDirtyRef.current && gameStateRef.current.needs) {
        needsDirtyRef.current = false;
        onUpdateSaveRef.current?.({ needs: gameStateRef.current.needs });
      }
    };
  }, []);

  const currentJunction = gameState.junctions[activeJuncIndex];
  const distToJunc = currentJunction ? Math.round(currentJunction.distanceMarkerMeters - currentDist) : 0;
  const isAtCurrentJunction = Math.abs(distToJunc) <= 14;
  const unreadMessagesCount =
    gameState.messages?.filter((m) => (m.isRead !== undefined ? !m.isRead : m.unread)).length || 0;


  // ── Retractable panel & Portrait HUD Helpers ──────────────────────────────────────
  const isKekeRide = isThreeWheelerId(gameState.bus.id);
  const isElectricRide = isElectricVehicleId(gameState.bus.id);
  const passengersList = gameState.bus.passengers || [];
  const busCapacity = gameState.bus.capacity || 14;
  const distDisplay =
    distToJunc >= 1000
      ? `${(distToJunc / 1000).toFixed(1)} km`
      : `${Math.max(0, distToJunc)} m`;
  const etaMinutes = Math.max(1, Math.round(Math.max(0, distToJunc) / 450));
  const roadLabel =
    activeShortcutMeta?.streetName ||
    streetTelemetry?.currentStreetName ||
    (streetTelemetry?.currentCorridor && streetTelemetry.currentCorridor !== 'MAIN_EXPRESSWAY'
      ? 'Small Street Network'
      : currentJunction
      ? `Ikorodu / ${currentJunction.name}`
      : 'Lagos Expressway');
  const currentRoadSpeedLimit =
    activeShortcutMeta ? 45
    : roadLabel.includes('Ikoyi Link') ? 65
    : roadLabel.includes('Third Mainland') ? 80
    : currentDist >= 5620 && currentDist <= 7600 && (streetTelemetry?.currentStreetName?.includes('Victoria Island') || streetTelemetry?.currentStreetName?.includes('Obalende') || streetTelemetry?.currentStreetName?.includes('CMS')) ? 70
    : currentDist >= 7600 ? 120
    : 100;

  const formatNairaCompact = (amount: number) => {
    if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (amount >= 10_000) return `₦${(amount / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return `₦${amount.toLocaleString()}`;
  };

  const toggleAudioMute = useCallback(() => {
    soundEngine.unlockAudio();
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    howlerAudio.setMuted(nextMuted);
    afrobeatRadio.setMuted(nextMuted);
    addFeedMessage(nextMuted ? '🔇 Audio muted' : '🔊 Audio enabled');
  }, [isAudioMuted, addFeedMessage]);

  const selectDriveOrReverseGear = useCallback(
    (nextGear: 'D' | 'R') => {
      if (inputsRef.current.gear === nextGear) return;
      if (simRef.current.speed > 3) {
        simRef.current.speed = 0;
        setHudSpeed(0);
      }
      inputsRef.current.gas = false;
      inputsRef.current.brake = false;
      setIsGasPressed(false);
      setIsBrakePressed(false);
      setGear(nextGear);
      inputsRef.current.gear = nextGear;
      if (nextGear === 'R') {
        soundEngine.playReverseGearEngaged();
        addFeedMessage('🔄 REVERSE (R) engaged — hold REV pedal to back up');
      } else {
        soundEngine.playGearShift();
        addFeedMessage('⚙️ DRIVE (D) engaged');
      }
    },
    [addFeedMessage]
  );

  return (
    <div className="relative w-full h-[100dvh] max-h-[100dvh] bg-stone-950 overflow-hidden select-none pointer-events-none" style={{ position: "relative", width: "100%", height: "100dvh" }}>
      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          if (hideDrivingHudRef.current) return;
          soundEngine.unlockAudio();
          lookRef.current.isDragging = true;
          lookRef.current.startX = e.clientX;
          lookRef.current.startY = e.clientY;
          lookRef.current.startYaw = lookRef.current.yaw;
          lookRef.current.startPitch = lookRef.current.pitch;
        }}
        onPointerMove={(e) => {
          if (hideDrivingHudRef.current || !lookRef.current.isDragging) return;
          const dx = e.clientX - lookRef.current.startX;
          const dy = e.clientY - lookRef.current.startY;

          if (isSteppedDown) {
            lookRef.current.yaw = lookRef.current.startYaw - dx * 0.005;
            lookRef.current.pitch = Math.max(-0.6, Math.min(0.6, lookRef.current.startPitch - dy * 0.004));
          } else if (cameraMode === 'FIRST_PERSON') {
            lookRef.current.yaw = Math.max(-0.75, Math.min(0.75, lookRef.current.startYaw + dx * 0.003));
            lookRef.current.pitch = Math.max(-0.35, Math.min(0.25, lookRef.current.startPitch - dy * 0.003));
          } else if (cameraMode === 'CONDUCTOR_HYBRID' || cameraMode === 'CABIN_VIEW') {
            lookRef.current.yaw = Math.max(-1.05, Math.min(1.05, lookRef.current.startYaw + dx * 0.0035));
            lookRef.current.pitch = Math.max(-0.38, Math.min(0.35, lookRef.current.startPitch - dy * 0.003));
          } else if (cameraMode === 'THIRD_PERSON') {
            lookRef.current.yaw = Math.max(-1.1, Math.min(1.1, lookRef.current.startYaw + dx * 0.004));
            lookRef.current.pitch = Math.max(-0.35, Math.min(0.35, lookRef.current.startPitch - dy * 0.003));
          } else if (cameraMode === 'ORBIT') {
            lookRef.current.yaw = lookRef.current.startYaw + dx * 0.006;
            lookRef.current.pitch = Math.max(-0.6, Math.min(0.6, lookRef.current.startPitch - dy * 0.005));
          }
        }}
        onPointerUp={(e) => {
          lookRef.current.isDragging = false;
          if (hideDrivingHudRef.current) return;
          const moveDist = Math.hypot(e.clientX - lookRef.current.startX, e.clientY - lookRef.current.startY);
          const coop = useCoopMatchStore.getState();
          if (
            moveDist < 10 &&
            coop.active &&
            coop.role === 'CONDUCTOR' &&
            coop.snapshot?.matchStatus === 'ACTIVE' &&
            mountRef.current &&
            engineRef.current
          ) {
            const rect = mountRef.current.getBoundingClientRect();
            const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
            const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
            const hit = engineRef.current.pickConductorTargetAtNdc(ndcX, ndcY);
            const crew =
              coop.snapshot.crews.find((c) => c.crewId === coop.crewId) || coop.snapshot.crews[0];
            if (!hit || !crew) return;

            if (hit.kind === 'CARGO') {
              soundEngine.playDoorSlap();
              if (coop.source === 'ONLINE_SOCKET') {
                useMultiplayerStore.getState().sendCoopConductorAction({
                  crewId: crew.crewId,
                  kind: 'CLEAR_CARGO',
                });
                addFeedMessage(`📦 Cleared ${crew.aisleCargoTitle} from the aisle! (+₦200)`);
                triggerCashToast(200, '📦 Aisle Cleared!');
              } else {
                const res = coop.clearAisleCargo();
                addFeedMessage(res.msg);
                if (res.ok) triggerCashToast(200, '📦 Aisle Cleared!');
              }
              return;
            }

            if (hit.kind === 'PASSENGER') {
              const pax = crew.passengers.find((p) => p.id === hit.passengerId);
              if (!pax || pax.paid) return;
              if (pax.blockedByCargo && !crew.aisleCargoCleared) {
                soundEngine.playPotholeThud();
                addFeedMessage('📦 Clear the aisle cargo bundle first to reach that passenger!');
                triggerCashToast(0, '📦 Clear Aisle Cargo First!');
                return;
              }
              if (pax.needsChangeDrama) {
                soundEngine.playCoin();
                if (coop.source === 'ONLINE_SOCKET') {
                  useCoopMatchStore.setState({ activeChangeModalPassengerId: pax.id });
                } else {
                  coop.collectPassengerFare(pax.id);
                }
                return;
              }
              soundEngine.playCoin();
              if (coop.source === 'ONLINE_SOCKET') {
                useMultiplayerStore.getState().sendCoopConductorAction({
                  crewId: crew.crewId,
                  kind: 'COLLECT_FARE',
                  passengerId: pax.id,
                });
                addFeedMessage(`💵 Collected ₦${pax.fareNaira} from ${pax.name}!`);
                triggerCashToast(pax.fareNaira, `💵 ${pax.name}`);
              } else {
                const res = coop.collectPassengerFare(pax.id);
                if (res.status === 'COLLECTED') {
                  const amt = res.amount ?? pax.fareNaira;
                  addFeedMessage(`💵 Collected ₦${amt} from ${pax.name}!`);
                  triggerCashToast(amt, `💵 ${pax.name}`);
                }
              }
            }
          }
        }}
        onPointerCancel={() => { lookRef.current.isDragging = false; }}
        className="absolute inset-0 w-full h-full pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
      />

      {!isEngineReady && !webglInitError && (
        <div
          style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
          className="fixed inset-0 z-[95] bg-stone-950 flex flex-col items-center justify-center p-6 text-center pointer-events-auto space-y-3"
        >
          <div className="w-10 h-10 rounded-full border-4 border-amber-400/25 border-t-amber-400 animate-spin" />
          <div className="font-['Bungee'] text-sm tracking-wider text-amber-400">
            DEPLOYING TO LAGOS CORRIDOR...
          </div>
          <p className="text-xs text-stone-400 max-w-xs">
            Loading vehicles, bustops, and Lagos expressway traffic.
          </p>
          {engineLoadSlow && (
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setEngineLoadSlow(false);
                  setWebglInitError(null);
                  setEngineRetryNonce((n) => n + 1);
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-xs cursor-pointer"
              >
                RETRY 3D ENGINE
              </button>
              {onGoHome && (
                <button
                  type="button"
                  onClick={() => onGoHome(getShiftSummary())}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer border border-stone-700"
                >
                  RETURN TO ROOM
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {webglInitError && (
        <div
          style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
          className="fixed inset-0 z-[100] bg-stone-950 flex flex-col items-center justify-center p-6 text-center pointer-events-auto space-y-3"
        >
          <div className="text-3xl">🚌</div>
          <p className="text-sm text-stone-200 max-w-xs">{webglInitError}</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                setWebglInitError(null);
                setEngineRetryNonce((n) => n + 1);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-xs cursor-pointer"
            >
              RETRY 3D ENGINE
            </button>
            {onGoHome && (
              <button
                type="button"
                onClick={() => onGoHome(getShiftSummary())}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer border border-stone-700"
              >
                RETURN TO ROOM
              </button>
            )}
          </div>
        </div>
      )}

      {/* ═══════ TOP-CENTER LANDMARK DISCOVERY BANNER (3-SECOND CLIP-FRIENDLY POPUP) ═══════ */}
      {!hideDrivingHud && landmarkBanner && (
        <div
          key={landmarkBanner.id}
          className={`fixed left-1/2 -translate-x-1/2 z-[65] pointer-events-none w-[min(92vw,390px)] animate-in fade-in slide-in-from-top-3 duration-200 ${
            !isDashHidden && showTopHUD
              ? 'top-[max(56px,calc(env(safe-area-inset-top,8px)+48px))]'
              : 'top-[max(14px,env(safe-area-inset-top,14px))]'
          }`}
        >
          <div className="rounded-xl bg-stone-950/95 border border-amber-400/75 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-emerald-950 border border-emerald-400/60 flex items-center justify-center text-lg shrink-0">
                {landmarkBanner.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[9px] font-mono font-black uppercase tracking-widest text-emerald-300 truncate">
                  Landmark Discovered · {landmarkBanner.corridorLabel}
                </div>
                <div className="text-xs sm:text-sm font-black text-white leading-tight truncate">
                  {landmarkBanner.name}
                </div>
                <div className="text-[10px] text-stone-300 leading-tight truncate">
                  {landmarkBanner.subtitle}
                </div>
              </div>
            </div>
            <div className="shrink-0 flex flex-col items-end gap-0.5 rounded-lg bg-amber-400/15 border border-amber-400/50 px-2 py-1 text-right">
              <span className="text-[11px] font-mono font-black text-amber-300 tabular-nums">
                +₦{landmarkBanner.bonusNaira.toLocaleString()}
              </span>
              <span className="text-[9px] font-mono font-bold text-emerald-300 tabular-nums">
                +{landmarkBanner.bonusXp} XP
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Rear-View Mirror (Always visible while driving, including Minimal Eye View) */}
      {!hideDrivingHud && !isSteppedDown && !isBoutiqueOpen && (gear === 'R' || (showRearMirrorToggle && !liteMode)) && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-[62] pointer-events-none transition-all duration-200 ${
            !isDashHidden && showTopHUD ? 'top-[44px]' : 'top-[max(6px,env(safe-area-inset-top,6px))]'
          }`}
        >
              <div className="flex justify-center pointer-events-none">
                <div
                  className={`relative w-[136px] sm:w-[164px] h-[30px] sm:h-[36px] rounded-full overflow-hidden bg-stone-950/70 backdrop-blur-sm border shadow-lg pointer-events-auto ${
                    lastwaChase
                      ? 'border-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.85)]'
                      : 'border-stone-500/80'
                  }`}
                  title="Rear-View Mirror (Live traffic & LASTWA behind)"
                >
                  <canvas
                    ref={rearMirrorCanvasRef}
                    width={256}
                    height={76}
                    className="w-full h-full object-cover block"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/25" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-1.5 py-0.5 bg-gradient-to-b from-black/80 to-transparent">
                    <span className="inline-flex items-center gap-1 text-[6.5px] font-mono font-bold tracking-widest text-stone-200 uppercase">
                      <span className={`w-1 h-1 rounded-full ${lastwaChase ? 'bg-rose-500 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
                      REAR VIEW
                    </span>
                    {lastwaChase && (
                      <span className="text-[6.5px] font-mono font-black text-rose-400 animate-pulse">
                        SIREN
                      </span>
                    )}
                  </div>
                </div>
              </div>
        </div>
      )}
      {/* ═══════ PORTRAIT TOP HUD CLUSTER (CLEAN SINGLE TOP BAR + COMPACT LEFT NAV STACK) ═══════ */}
      {!hideDrivingHud && !isDashHidden && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className={`absolute top-0 inset-x-0 z-[60] pointer-events-none px-2 pt-[max(4px,env(safe-area-inset-top,4px))] transition-all duration-300 ${
            showTopHUD ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
          }`}
        >
          <div className="max-w-[520px] md:max-w-[960px] mx-auto w-full flex flex-col gap-1">
            {/* 1. Clean Translucent Floating Top Pills (No heavy dark bar, no duplicate Phone) */}
            <div className="pointer-events-auto h-8 px-0.5 flex items-center justify-between gap-1 overflow-hidden">
              <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
                {onGoHome && (
                  <button
                    onClick={() => onGoHome(getShiftSummary())}
                    className="w-7 h-7 rounded-full bg-stone-950/60 backdrop-blur-sm hover:bg-stone-900/80 border border-white/15 flex items-center justify-center text-white active:scale-95 transition-transform shrink-0 shadow"
                    title="Go Home (Accumulate Shift Totals & End)"
                  >
                    <Home className="w-3.5 h-3.5" />
                  </button>
                )}
                {(() => {
                  const n = gameState.needs;
                  const minNeed = Math.min(n.hunger, n.energy, n.hygiene, n.bladder, n.fun, n.social);
                  const low = minNeed <= 30;
                  return (
                    <button
                      onClick={() => setShowNeedsDrawer((v) => !v)}
                      className={`h-7 px-1.5 sm:px-2 rounded-xl border flex items-center gap-1 text-[10.5px] font-bold active:scale-95 transition-transform shrink-0 ${
                        low
                          ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                          : showNeedsDrawer
                          ? 'bg-amber-400 text-stone-950 border-amber-200'
                          : 'bg-stone-950/60 backdrop-blur-sm border-white/15 text-stone-200 hover:bg-stone-900/80 shadow'
                      }`}
                      title="Check Driver Needs (Energy, Hunger, Hygiene)"
                    >
                      <Activity className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden min-[440px]:inline whitespace-nowrap">Needs</span>
                      {low && <span className="text-[10px] font-black">!</span>}
                    </button>
                  );
                })()}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {laptopOwned && laptopInBag && onOpenLaptop && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLaptop();
                    }}
                    className={`h-7 px-1.5 rounded-xl border flex items-center gap-1 text-[10px] font-bold active:scale-95 transition-transform shrink-0 cursor-pointer ${
                      laptopBroken
                        ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                        : 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/50 text-sky-200'
                    }`}
                    title="Open EkoBook Pro Laptop (Requires Phone Hotspot)"
                  >
                    <Laptop className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}

                {tabletOwned && tabletInBag && onOpenTablet && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTablet();
                    }}
                    className="h-7 px-1.5 rounded-xl border bg-indigo-500/20 hover:bg-indigo-500/35 border-indigo-400/50 text-indigo-200 flex items-center gap-1 text-[10px] font-bold active:scale-95 transition-transform shrink-0 cursor-pointer"
                    title="Open EyePed Pro Tablet (Requires Phone Hotspot)"
                  >
                    <TabletIcon className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}

                {onOpenWallet && (
                  <button
                    type="button"
                    onClick={onOpenWallet}
                    className="relative h-7 px-1.5 sm:px-2 rounded-xl border bg-amber-500/15 hover:bg-amber-500/30 border-amber-400/45 text-amber-200 flex items-center gap-1 text-[10.5px] font-bold active:scale-95 transition-transform shrink-0 cursor-pointer"
                    title="Driver Wallet (NIN, Driver's License, Bank Debit Cards & Car Docs)"
                  >
                    <Wallet className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Wallet</span>
                    {walletCardCount > 0 && (
                      <span className="px-1 rounded-full bg-amber-400 text-stone-950 text-[8.5px] font-black leading-tight">
                        {walletCardCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenInventory}
                  className={`relative h-7 px-1.5 sm:px-2 rounded-xl border flex items-center gap-1 text-[10.5px] font-bold active:scale-95 transition-transform shrink-0 cursor-pointer ${
                    laptopBroken
                      ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-400/50 text-amber-200'
                  }`}
                  title="Open Driver Bag & Laptop Carry"
                >
                  <Backpack className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline whitespace-nowrap">Bag</span>
                  <span className="px-1 rounded bg-black/35 text-[9px] font-mono tabular-nums">
                    {getBagTotalItems(gameState.inventory, drugInventory, kushGrams) +
                      (laptopInBag ? 1 : 0) +
                      (tabletInBag ? 1 : 0)}
                  </span>
                </button>

                <div className="h-7 pl-1.5 pr-0.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-1 shrink-0">
                  <span className="text-[10.5px] font-bold text-white tabular-nums whitespace-nowrap">
                    {formatNairaCompact(gameState.walletNaira)}
                  </span>
                  <button
                    onClick={() =>
                      addFeedMessage(
                        '🏦 Physically drive to a Bank branch (walk inside) or stop by a roadside POS Umbrella Stand to deposit or withdraw cash.'
                      )
                    }
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-violet-300 hover:bg-violet-200 text-stone-950 flex items-center justify-center shadow active:scale-95 transition-transform"
                    title="Visit a physical Bank Hall or roadside POS Stand"
                  >
                    <Plus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Street Alerts & Feed Drawer */}
            {showAlertsDrawer && (
              <div className="pointer-events-auto bg-stone-950/95 border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between text-[11px] font-bold text-stone-300 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate">{formatGameDate(gameState.dayNumber || 1, 'short')} · {Math.round(currentDist)}m</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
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
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider shrink-0">
                    Afrobeat FM & Audio
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleToggleRadio}
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black border flex items-center gap-1 cursor-pointer ${
                        isRadioOn
                          ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                          : 'bg-stone-900 text-stone-300 border-stone-700'
                      }`}
                    >
                      <Radio className="w-3 h-3" />
                      <span>{isRadioOn ? 'FM ON' : 'FM OFF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleAudioMute}
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black border flex items-center gap-1 cursor-pointer ${
                        isAudioMuted
                          ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                          : 'bg-stone-900 text-stone-200 border-stone-700'
                      }`}
                    >
                      {isAudioMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      <span>{isAudioMuted ? 'Muted' : 'Sound'}</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider shrink-0">
                    FPS / Quality
                  </span>
                  <div className="flex items-center gap-1">
                    {GRAPHICS_QUALITY_MENU_OPTIONS.map((opt) => {
                      const active = graphicsQuality === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (onChangeGraphicsQuality) {
                              onChangeGraphicsQuality(opt.id);
                            } else {
                              graphicsQualityRef.current = opt.id;
                              engineRef.current?.setGraphicsQuality(opt.id);
                            }
                            soundEngine.playCoin();
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black border transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-stone-950 border-amber-300 shadow'
                              : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-stone-500'
                          }`}
                          title={opt.description}
                        >
                          {opt.tierLabel === 'Ultra High' ? 'Ultra' : opt.tierLabel} · {opt.fpsLabel.replace(' FPS', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider shrink-0">
                    Lite Mode (Ultra Save)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLiteMode((prev) => {
                        const next = !prev;
                        setLiteNotice(
                          next
                            ? 'Lite Mode ON: trimmed caches, lower draw distance & bridge weight.'
                            : 'Lite Mode OFF: standard graphics restored.'
                        );
                        return next;
                      });
                      soundEngine.playCoin();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black border transition-colors cursor-pointer ${
                      liteMode
                        ? 'bg-emerald-400 text-stone-950 border-emerald-300 shadow'
                        : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-stone-500'
                    }`}
                    title="Reduces texture cache, traffic/pedestrian counts, bridge lights, shadows & draw distance to prevent crashes on long drives"
                  >
                    {liteMode ? 'ON · ULTRA SAVE' : 'OFF'}
                  </button>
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

            {/* Expandable Driver Needs, Fun Boosts & Mid-Shift Snacks Drawer */}
            {showNeedsDrawer && (
              <div className="pointer-events-auto bg-stone-950/95 border border-amber-400/50 rounded-2xl p-3 shadow-2xl space-y-2.5 max-w-xs animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-black text-amber-300 uppercase">
                    Driver Needs & Vibes
                  </span>
                  <button
                    onClick={() => setShowNeedsDrawer(false)}
                    className="p-1 rounded-lg bg-stone-800 text-stone-300 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <NeedsPanel needs={gameState.needs} />

                {/* Afrobeat FM Radio & Fun Boost Actions */}
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5 bg-stone-900/90 border border-stone-800 rounded-xl p-1.5">
                    <button
                      type="button"
                      onClick={handleToggleRadio}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer active:scale-95 ${
                        isRadioOn
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-200 hover:bg-stone-700'
                      }`}
                    >
                      <Radio className="w-3 h-3" />
                      <span>{isRadioOn ? 'FM ON' : 'FM OFF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCycleRadioStation}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-mono font-bold truncate cursor-pointer text-left"
                      title="Switch Afrobeat Radio Station"
                    >
                      <Music className="w-3 h-3 inline mr-1" />
                      {radioStation === 'WAZOBIA_95'
                        ? 'Wazobia 95.1'
                        : radioStation === 'EKO_FUJI'
                        ? 'Eko Fuji Wave'
                        : 'Highlife Groove'}
                    </button>
                    <span className="text-[9px] font-mono text-emerald-300 shrink-0">+Fun</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickFunBoost('BANTER')}
                      className="py-1 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[10px] font-bold cursor-pointer active:scale-95"
                    >
                      😂 Street Banter (+12 Fun)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickFunBoost('VIBE')}
                      className="py-1 px-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/50 text-violet-200 text-[10px] font-bold cursor-pointer active:scale-95"
                    >
                      🎶 Bus Vibe (+14 Fun)
                    </button>
                  </div>
                </div>

                {(() => {
                  const snacks = gameState.inventory.filter(
                    (i) => (i.category === 'MEAL' || i.category === 'GROCERY') && i.quantity > 0
                  );
                  if (snacks.length === 0) {
                    return (
                      <div className="text-[10px] font-mono text-stone-400 pt-1 border-t border-white/10">
                        No snacks in bag — step into 3D Bokuaa or roadside shops!
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                      <div className="flex flex-wrap gap-1.5">
                        {snacks.slice(0, 4).map((s) => {
                          const isIndomie = s.id === 'item-indomie' || s.name.toLowerCase().includes('indomie');
                          if (isIndomie) {
                            const clampedQty = Math.max(1, Math.min(s.quantity, needsNoodleQty));
                            return (
                              <div
                                key={s.id}
                                className="w-full flex items-center justify-between gap-1.5 p-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40"
                              >
                                <div className="flex items-center gap-1 bg-stone-900/90 rounded-lg px-1 py-0.5 border border-stone-700">
                                  <button
                                    type="button"
                                    onClick={() => setNeedsNoodleQty(Math.max(1, clampedQty - 1))}
                                    className="w-5 h-5 rounded bg-stone-800 hover:bg-stone-700 text-white text-[11px] font-black cursor-pointer"
                                  >
                                    -
                                  </button>
                                  <span className="text-[10px] font-mono font-bold text-amber-300 px-1 tabular-nums">
                                    {clampedQty}/{s.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setNeedsNoodleQty(Math.min(s.quantity, clampedQty + 1))}
                                    className="w-5 h-5 rounded bg-stone-800 hover:bg-stone-700 text-white text-[11px] font-black cursor-pointer"
                                  >
                                    +
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUseInventorySnack(s.id, clampedQty)}
                                  className="flex-1 py-1 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-[10px] font-black cursor-pointer active:scale-95"
                                >
                                  🍜 Eat {clampedQty}pc (+{clampedQty * 15}⚡)
                                </button>
                              </div>
                            );
                          }
                          return (
                            <button
                              key={s.id}
                              onClick={() => handleUseInventorySnack(s.id, 1)}
                              className="px-2 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold hover:bg-emerald-500/30 active:scale-95"
                            >
                              {s.icon} Use {s.name} ({s.quantity})
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 2. Compact Top-Left Navigation & Active Run Cluster (clear below Rear-View Mirror) */}
            <div className="flex items-start justify-between gap-2 mt-0.5">
              <div className="flex flex-col items-start gap-1 min-w-0 flex-1 max-w-[58%] sm:max-w-[248px] pointer-events-auto">
                {/* Unified Compact Navigation Card: Destination · Turn/Side-St · At-Stop */}
                {(() => {
                  const currentX = Number.isFinite(simRef.current.laneOffset) ? simRef.current.laneOffset : 0;
                  const safeDist = Number.isFinite(currentDist) ? currentDist : 0;
                  const nearJ =
                    !gameState.tutorialSafehouse?.active && !activeGasStation && !activeShop && !isSteppedDown
                      ? (gameState.junctions || []).find((j) =>
                          j.isOffCorridor
                            ? Math.hypot(currentX - (j.xOffsetMeters || 0), j.distanceMarkerMeters - safeDist) <= 32
                            : Math.abs(currentX) <= 28 && Math.abs(j.distanceMarkerMeters - safeDist) <= 28
                        )
                      : undefined;
                  const dropOffsCount = nearJ
                    ? (gameState.bus?.passengers || []).filter((p) =>
                        p.destinationUid ? p.destinationUid === nearJ.uid : p.destination === nearJ.destinationTag
                      ).length
                    : 0;
                  const activeGps =
                    activeGpsTarget && Number.isFinite(activeGpsTarget.x) && Number.isFinite(activeGpsTarget.z)
                      ? activeGpsTarget
                      : null;
                  const clearActiveGps = clearActiveGpsTarget;
                  let gpsRouteInfo: ReturnType<typeof computeLagosRoutePath> | null = null;
                  if (activeGps) {
                    try {
                      gpsRouteInfo = computeLagosRoutePath(currentX, safeDist, activeGps.x, activeGps.z);
                    } catch {
                      gpsRouteInfo = null;
                    }
                  }
                  const gpsDistMeters =
                    gpsRouteInfo && Number.isFinite(gpsRouteInfo.routeDistanceMeters)
                      ? gpsRouteInfo.routeDistanceMeters
                      : activeGps
                        ? Math.round(Math.hypot(activeGps.x - currentX, activeGps.z - safeDist))
                        : 0;
                  const gpsDistText =
                    gpsDistMeters >= 1000
                      ? `${(gpsDistMeters / 1000).toFixed(1)} km`
                      : `${Math.max(0, gpsDistMeters)} m`;
                  const gpsEtaMin = Math.max(1, Math.round(Math.max(0, gpsDistMeters) / 450));

                  return (
                    <div className="w-full rounded-xl bg-stone-950/75 backdrop-blur-sm border border-emerald-400/35 shadow-lg overflow-hidden">
                      <div className="flex items-stretch">
                        <button
                          onClick={onOpenMap}
                          className="flex-1 min-w-0 px-2 py-1.5 flex items-start gap-1.5 text-left hover:bg-white/5 active:scale-[0.99] transition-all cursor-pointer"
                          title="Open Lagos Life Map"
                        >
                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                            activeGps
                              ? 'bg-cyan-500/20 border-cyan-400/60'
                              : 'bg-emerald-500/20 border-emerald-400/40'
                          }`}>
                            <Navigation className={`w-3 h-3 ${activeGps ? 'text-cyan-300' : 'text-emerald-400'}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] sm:text-[12px] font-bold text-white leading-tight truncate">
                                {activeGps
                                  ? `GPS: ${activeGps.name}`
                                  : currentJunction
                                    ? currentJunction.name
                                    : 'CMS Marina Terminal'}
                              </span>
                              <span className={`px-1 py-0.5 rounded border text-[9px] font-mono font-bold tabular-nums whitespace-nowrap shrink-0 ${
                                activeGps
                                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                                  : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                              }`}>
                                {activeGps
                                  ? `${gpsDistText} · ${gpsEtaMin}m`
                                  : currentJunction
                                    ? `${distDisplay} · ${etaMinutes}m`
                                    : '0 m'}
                              </span>
                            </div>
                            <div className="text-[10px] text-emerald-200/85 leading-tight mt-0.5 truncate">
                              {(() => {
                                const px = simRef.current.laneOffset;
                                if (activeGps) {
                                  if (activeGps.x > 30 && activeGps.z >= 2000 && px <= 30) {
                                    const toRamp = Math.round(2020 - currentDist);
                                    return toRamp > 0
                                      ? `🌉 ${toRamp}m to Oworonshoki Ramp ➔ 3MB`
                                      : '🌉 Turn Left onto Oworonshoki Ramp ➔ 3MB';
                                  }
                                  if (activeGps.x < -35 && Math.abs(activeGps.z - 1645) < 120 && px >= -35) {
                                    return `✈️ Opebi Link (1645m) ➔ Airport Spur`;
                                  }
                                  const dz = Math.round(activeGps.z - currentDist);
                                  if (dz < -40) {
                                    return `↩ ${activeGps.district} · ${Math.abs(dz)}m behind`;
                                  }
                                  return `📍 ${activeGps.district} · ${gpsDistText}`;
                                }
                                if (px > 22 && currentDist >= 2000 && currentDist < 2165) {
                                  return '🌉 Oworonshoki Ramp ➔ 3rd Mainland Bridge';
                                }
                                if (px > 22 && currentDist >= 2165 && currentDist < 5400) {
                                  return '🌉 Third Mainland Bridge (80 km/h)';
                                }
                                if (px > 22 && currentDist >= 5400 && currentDist < 5535) {
                                  return '↘ Exit Right: Adeniji/CMS · Left: VI';
                                }
                                if (px > 22 && currentDist >= 5535 && currentDist < 5720) {
                                  return '🏛️ Obalende Plaza ➔ Falomo Bridge';
                                }
                                if (px > 22 && currentDist >= 5720 && currentDist <= 5960) {
                                  return '🏢 Victoria Island · U-Turn Loop ahead';
                                }
                                if (
                                  streetTelemetry &&
                                  streetTelemetry.upcomingTurnDirection !== 'STRAIGHT' &&
                                  streetTelemetry.upcomingTurnDistanceM <= 140
                                ) {
                                  return `${streetTelemetry.upcomingTurnLabel} (${streetTelemetry.upcomingTurnDistanceM}m)`;
                                }
                                return `Next: ${currentJunction?.nextStopName || 'Lagos Corridor'} · ${distDisplay}`;
                              })()}
                            </div>
                          </div>
                        </button>
                        {activeGps && (
                          <button
                            type="button"
                            onClick={clearActiveGps}
                            className="px-1.5 border-l border-white/10 text-stone-400 hover:text-white hover:bg-white/5 flex items-center justify-center shrink-0 cursor-pointer"
                            title="Clear Locked GPS Route"
                            aria-label="Clear GPS Route"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Inline 1-Line Story Mission Strip inside GPS Card (Clears Center Horizon) */}
                      {storyQuestStep && storyQuestStep !== 'DONE' && onAdvanceStoryQuest && (() => {
                        const meta = getStoryQuestMeta(storyQuestStep);
                        const liveX = simRef.current.laneOffset;
                        const liveZ = simRef.current.distanceTraveled;
                        const distToTarget = meta.target ? Math.round(Math.hypot(liveX - meta.target.x, liveZ - meta.target.z)) : null;
                        const bankBal = gameState.bankBalanceNaira ?? 0;
                        const atPosStand = Boolean(nearbyPosUmbrella || walkInteractTarget?.type === 'POS_LADY');
                        const atBeachMeet = parkedIslandBeach?.id === 'beach-oniru' || Math.hypot(liveX - 132, liveZ - 6740) <= 75;
                        const atMuiloxClub = Boolean(parkedLounge && parkedLounge.name.toLowerCase().includes('muilox')) || Math.hypot(liveX - 129, liveZ - 7435) <= 65;
                        const atCmsChurch = nearCmsChurch || Math.hypot(liveX - 178, liveZ - 5890) <= 75;
                        return (
                          <div className="px-2 py-0.5 bg-amber-950/55 border-t border-amber-400/30 flex items-center justify-between gap-1 text-[9px]">
                            <span className="font-bold text-amber-200 truncate">
                              {storyQuestStep === 'GRIND_200K'
                                ? `Save ₦${bankBal.toLocaleString()} / ₦200k`
                                : storyQuestStep === 'GRIND_300K'
                                ? wireColeRideStage === 'ONBOARD' ? '🧳 Drop off Mr. Cole (Leather Bag)' : wireColeRideStage === 'WAITING_PICKUP' ? '💼 Pick up Mr. Cole at ANY bus stop!' : `Save ₦${bankBal.toLocaleString()} / ₦300k`
                                : `${meta.title}${distToTarget !== null ? ` · ${distToTarget}m` : ''}`}
                            </span>
                            {storyQuestStep === 'SIM_UMBRELLA' && atPosStand && (
                              <button type="button" onClick={() => setIsSimRegModalOpen(true)} className="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">SIM</button>
                            )}
                            {storyQuestStep === 'MECHANIC_INTRO' && (parkedBay?.type === 'MECHANIC' || walkInteractTarget?.type === 'MECHANIC') && (
                              <button type="button" onClick={() => setIsMechanicModalOpen(true)} className="px-1.5 py-0.5 rounded bg-sky-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Check</button>
                            )}
                            {storyQuestStep === 'GAS_FILL' && (parkedBay?.type === 'GAS' || walkInteractTarget?.type === 'GAS' || walkInteractTarget?.type === 'FUEL_PUMP') && (
                              <button type="button" onClick={() => setIsGasModalOpen(true)} className="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Fuel</button>
                            )}
                            {storyQuestStep === 'TONY_BANK' && walkInteractTarget?.type === 'BANK' && (
                              <button type="button" onClick={() => onOpenPosOrBank?.('BANK_HALL', true)} className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Bank</button>
                            )}
                            {storyQuestStep === 'MAINLAND_PARK' && nearbyStoryPark?.corridor === 'MAINLAND' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onAdvanceStoryQuest('COMPLETE_MAINLAND_PARK');
                                  addFeedMessage(r.msg);
                                  if (r.ok) {
                                    soundEngine.playCoin();
                                    nearbyStoryParkRef.current = null;
                                    setNearbyStoryPark(null);
                                    setShowPassengerTutorialModal(true);
                                  }
                                }}
                                className="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer"
                              >
                                Pay ₦5k
                              </button>
                            )}
                            {storyQuestStep === 'ISLAND_PARK' && nearbyStoryPark?.corridor === 'ISLAND' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onAdvanceStoryQuest('COMPLETE_ISLAND_PARK');
                                  addFeedMessage(r.msg);
                                  if (r.ok) {
                                    soundEngine.playCoin();
                                    nearbyStoryParkRef.current = null;
                                    setNearbyStoryPark(null);
                                    setShowRasakiOfferModal(true);
                                  }
                                }}
                                className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer"
                              >
                                Pay ₦15k
                              </button>
                            )}
                            {storyQuestStep === 'WIRE_BEACH_MEET' && atBeachMeet && (
                              <button type="button" onClick={() => { const r = onAdvanceStoryQuest('WIRE_LEARN_MONEY'); addFeedMessage(r.msg); }} className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Meet</button>
                            )}
                            {storyQuestStep === 'MUILOX_BARTENDER' && atMuiloxClub && (
                              <button type="button" onClick={() => { const r = onAdvanceStoryQuest('BARTENDER_TAKE_HIT'); addFeedMessage(r.msg); }} className="px-1.5 py-0.5 rounded bg-fuchsia-400 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Enter</button>
                            )}
                            {storyQuestStep === 'FATHER_JOSH' && atCmsChurch && (
                              <button type="button" onClick={() => { const r = onAdvanceStoryQuest('FATHER_JOSH_DROP'); addFeedMessage(r.msg); }} className="px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 font-black text-[8.5px] shrink-0 cursor-pointer">Drop</button>
                            )}
                          </div>
                        );
                      })()}
                      {/* Inline Traffic Signal Strip for U-Turns, Street Turns & Intersections */}
                      {streetTelemetry?.trafficLightAhead?.hasLightAhead &&
                        streetTelemetry.trafficLightAhead.distanceToStopLineM <= 65 &&
                        streetTelemetry.trafficLightAhead.distanceToStopLineM >= -6 && (
                          <div
                            className={`px-2 py-0.5 border-t flex items-center justify-between gap-1 text-[9.5px] font-mono font-bold ${
                              streetTelemetry.trafficLightAhead.state === 'RED'
                                ? 'bg-rose-950/80 border-rose-400/40 text-rose-200'
                                : streetTelemetry.trafficLightAhead.state === 'YELLOW'
                                ? 'bg-amber-950/80 border-amber-400/40 text-amber-200'
                                : 'bg-emerald-950/65 border-emerald-400/30 text-emerald-200'
                            }`}
                          >
                            <span className="truncate">
                              {streetTelemetry.trafficLightAhead.junctionKind === 'UTURN'
                                ? '↩🚦'
                                : streetTelemetry.trafficLightAhead.junctionKind === 'STREET_TURN'
                                ? '↪🚦'
                                : '🚦'}{' '}
                              {streetTelemetry.trafficLightAhead.junctionName}
                            </span>
                            <span className="shrink-0 tabular-nums">
                              {streetTelemetry.trafficLightAhead.state}{' '}
                              {streetTelemetry.trafficLightAhead.timeRemainingSec}s ·{' '}
                              {Math.max(0, streetTelemetry.trafficLightAhead.distanceToStopLineM)}m
                            </span>
                          </div>
                        )}

                      {/* Inline Side-Street / Dead-End Strip */}
                      {isOnShortcut && !activeGasStation && (
                        <div
                          className={`px-2 py-0.5 border-t flex items-center justify-between gap-1 text-[9.5px] font-mono font-bold ${
                            activeShortcutMeta?.isDeadEnd
                              ? 'bg-rose-950/75 border-rose-400/35 text-rose-200'
                              : 'bg-emerald-950/60 border-emerald-400/25 text-emerald-200'
                          }`}
                        >
                          <span className="truncate">
                            {activeShortcutMeta?.isDeadEnd
                              ? `⛔ ${activeShortcutMeta.streetName || 'Dead End'} · Reverse!`
                              : `${activeShortcutMeta?.corridorType === 'MARKET_ALLEY' ? '🛍️' : '🛣️'} ${activeShortcutMeta?.streetName || activeShortcutMeta?.name || 'Side Street'}`}
                          </span>
                          {!activeShortcutMeta?.isDeadEnd && (
                            <span className="text-emerald-300 shrink-0 tabular-nums">
                              {activeShortcutMeta?.remainingMeters ?? 0}m
                            </span>
                          )}
                        </div>
                      )}

                      {/* Inline At-Bus-Stop Bay Info + Quick Actions */}
                      {nearJ && (
                        <div className="px-2 py-1 bg-amber-950/45 border-t border-amber-400/30 flex items-center justify-between gap-1.5">
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-bold text-amber-300 leading-tight truncate">
                              🚏 {nearJ.name} <span className="text-emerald-300 font-mono">({nearJ.waitingPassengersCount})</span>
                            </div>
                            <div className="text-[9.5px] text-stone-300 leading-tight truncate">
                              Next: {nearJ.nextStopName}{dropOffsCount > 0 ? ` · 🎯${dropOffsCount}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {NURTW_MAJOR_PARK_UIDS.has(nearJ.uid) &&
                              nearJ.waitingPassengersCount > 0 &&
                              passengersList.length < busCapacity && (
                                <button
                                  onClick={() => handleParkBayLoadAndPay(nearJ)}
                                  className="px-1.5 py-0.5 font-black text-[8px] font-['Bungee'] rounded-md active:scale-95 bg-emerald-400 hover:bg-emerald-300 text-stone-950 whitespace-nowrap"
                                  title={`NURTW Load & Pay: Pay ₦${getParkBayLoadingFee(nearJ, gameState.bus.id)} bay fee to board full bus instantly!`}
                                >
                                  🟩 ₦{getParkBayLoadingFee(nearJ, gameState.bus.id)}
                                </button>
                              )}
                            {['bustop-02-ikeja-along', 'bustop-06-maryland', 'bustop-10-oshodi', 'bustop-18-ojuelegba'].includes(nearJ.uid) && (
                              <button
                                onClick={() => onOpenPosOrBank?.('POS_KIOSK', false)}
                                className="px-1.5 py-0.5 font-black text-[8px] font-['Bungee'] rounded-md active:scale-95 bg-emerald-500 hover:bg-emerald-400 text-stone-950"
                                title="Aunty POS Agent (Withdraw or Min ₦20,000 Deposit)"
                              >
                                💳 POS
                              </button>
                            )}
                            {!isKekeRide && (
                              <>
                                <button
                                  onClick={toggleDoorLock}
                                  className={`px-1.5 py-0.5 font-black text-[8px] font-['Bungee'] rounded-md active:scale-95 ${
                                    doorLocked
                                      ? 'bg-rose-500 text-white'
                                      : 'bg-emerald-400 text-stone-950 hover:bg-emerald-300'
                                  }`}
                                  title="Lock / Unlock Vehicle Door (L)"
                                >
                                  {doorLocked ? '🔒' : '🔓'}
                                </button>
                                <button
                                  onClick={toggleDoor}
                                  className={`px-1.5 py-0.5 font-black text-[8px] font-['Bungee'] rounded-md active:scale-95 ${
                                    doorLocked
                                      ? 'bg-stone-700 text-stone-400'
                                      : doorState === 'CLOSED'
                                        ? 'bg-amber-400 text-stone-950 hover:bg-amber-300'
                                        : 'bg-rose-500 text-white'
                                  }`}
                                >
                                  {doorState === 'CLOSED' ? 'DOOR' : 'CLOSE'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Compact Modifier Badges Row */}
                {(rushHourMode !== 'NONE' || isKekeBridgeWarning || (mpConnected && mpActiveServerId) || weatherState?.isRaining) && (
                  <div className="flex items-center flex-wrap gap-1">
                    {rushHourMode !== 'NONE' && (
                      <div
                        className={`min-h-[20px] px-1.5 py-0.5 rounded-md border shadow-sm inline-flex items-center gap-1 text-[9px] font-black leading-none whitespace-nowrap overflow-hidden ${
                          rushHourMode === 'MORNING_ISLAND'
                            ? 'bg-amber-950/95 border-amber-400/65 text-amber-300'
                            : 'bg-orange-950/95 border-orange-400/65 text-orange-300'
                        }`}
                        title="Third Mainland Bridge Rush Hour Surge: +35% passenger fares & heavier directional highway traffic!"
                      >
                        <span className="shrink-0 leading-none">{rushHourMode === 'MORNING_ISLAND' ? '🌅' : '🌆'}</span>
                        <span>{rushHourMode === 'MORNING_ISLAND' ? 'RUSH ➔ ISLAND +35%' : 'RUSH ➔ MAINLAND +35%'}</span>
                      </div>
                    )}
                    {isKekeBridgeWarning && (
                      <div
                        className="min-h-[20px] px-1.5 py-0.5 rounded-md bg-rose-950/95 border border-rose-400/75 shadow-sm inline-flex items-center gap-1 text-[9px] font-black leading-none text-rose-200 whitespace-nowrap overflow-hidden"
                        title="LASTWA strictly bans Keke Napep on Third Mainland Bridge (₦3,500 fine)"
                      >
                        <span className="shrink-0 leading-none">🚫</span>
                        <span>KEKE BANNED ON BRIDGE</span>
                      </div>
                    )}
                    {mpConnected && mpActiveServerId && (
                      <div
                        className="min-h-[20px] px-1.5 py-0.5 rounded-md bg-emerald-950/95 border border-emerald-400/60 shadow-sm inline-flex items-center gap-1 text-[9px] font-black leading-none text-emerald-300 whitespace-nowrap overflow-hidden"
                        title="Connected Online: +15% fares & shared stops!"
                      >
                        <span className="shrink-0 leading-none">🌐</span>
                        <span>ONLINE +15%</span>
                      </div>
                    )}
                    {weatherState?.isRaining && (
                      <div
                        className="min-h-[20px] px-1.5 py-0.5 rounded-md bg-sky-950/95 border border-sky-400/65 shadow-sm inline-flex items-center gap-1 text-[9px] font-black leading-none text-sky-200 whitespace-nowrap overflow-hidden"
                        title="Lagos Rain Shower active — slick tarmac & longer braking distance"
                      >
                        <span className="shrink-0 leading-none">🌧️</span>
                        <span>{weatherState.label === 'TROPICAL DOWNPOUR' ? 'DOWNPOUR' : 'RAIN'}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Single Ultra-Compact Status Chip under GPS (Passengers · AC; Boost/Cam/ODO inside Car Menu) */}
                <div className="flex items-center flex-wrap gap-1">
                  {(!gameState.tutorialSafehouse?.active || mainlandPassengersUnlocked) && (
                    <button
                      type="button"
                      onClick={() => setShowPassengersDrawer((v) => !v)}
                      className="min-h-[20px] px-1.5 py-0.5 rounded-full bg-stone-950/70 backdrop-blur-sm border border-white/15 text-white text-[9.5px] font-bold inline-flex items-center gap-1 leading-none whitespace-nowrap cursor-pointer active:scale-95"
                    >
                      <Car className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                      <span className="tabular-nums">{passengersList.length}/{busCapacity}</span>
                    </button>
                  )}
                  {!isSteppedDown && DEALERSHIP_VEHICLE_MAP[gameState.bus.id]?.hasAC !== false && onToggleAc && (() => {
                    const isAcRunning = acActive && isEngineRunning && hudFuel > 0;
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          if (!inputsRef.current.isEngineRunning || simRef.current.fuel <= 0) {
                            triggerCashToast(0, '🔑 Start engine first!');
                            return;
                          }
                          onToggleAc();
                        }}
                        className={`min-h-[20px] px-1.5 py-0.5 rounded-full border text-[9.5px] font-bold inline-flex items-center gap-1 leading-none whitespace-nowrap cursor-pointer active:scale-95 ${
                          isAcRunning ? 'bg-sky-500/85 border-sky-300 text-stone-950' : 'bg-stone-950/70 backdrop-blur-sm border-white/15 text-stone-300'
                        }`}
                      >
                        <Snowflake className="w-2.5 h-2.5 shrink-0" />
                        <span>{isAcRunning ? 'AC ON' : 'AC Off'}</span>
                      </button>
                    );
                  })()}
                  {repairKitCount > 0 && hudHealth < 100 && (
                    <button
                      type="button"
                      onClick={handleUseRepairKit}
                      className="min-h-[20px] px-1.5 py-0.5 rounded-full bg-sky-950/85 border border-sky-400/50 text-sky-200 text-[9.5px] font-bold inline-flex items-center gap-1 leading-none whitespace-nowrap overflow-hidden cursor-pointer active:scale-95"
                    >
                      <span className="shrink-0 leading-none">🧰</span>
                      <span>Fix</span>
                    </button>
                  )}
                </div>

                {activeOutDriveJob && (
                  <div className="w-full bg-purple-950/95 border border-purple-400/60 rounded-lg px-2 py-1 shadow-md flex items-center justify-between gap-1.5">
                    <div className="text-[10px] font-semibold text-white truncate">
                      {activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive Pro'}
                      {activeOutDriveJob.status === 'PICKING_UP' ? (
                        <>
                          {' · '}
                          <span className="text-emerald-300">
                            Pick up @ {activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pin'}
                          </span>
                          {' → '}
                          <span className="text-amber-300">{activeOutDriveJob.stopName}</span>
                        </>
                      ) : (
                        <>
                          {activeOutDriveJob.passengerLabel ? ` · ${activeOutDriveJob.passengerLabel}` : ''}
                          {' → Drop: '}
                          <span className="text-amber-300">{activeOutDriveJob.stopName}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {mobileDataMb <= 0 && (
                        <button
                          type="button"
                          onClick={() => (onOpenDataTopUp ? onOpenDataTopUp() : onOpenPhone())}
                          className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[9px] font-black cursor-pointer animate-pulse"
                        >
                          No Data · Top Up
                        </button>
                      )}
                      <span className="text-[10px] font-mono font-black text-emerald-300">
                        ₦{activeOutDriveJob.fareNaira.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Compact Active Waybill Delivery Row (Fitted cleanly inside narrower left column) */}
                {gameState.activeDelivery && (
                  <div className="w-full bg-stone-950/92 border border-emerald-400/40 rounded-lg px-2 py-1 shadow-md flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1 min-w-0 flex-1">
                      <span className="text-[11px] shrink-0">{gameState.activeDelivery.itemIcon || '📦'}</span>
                      <div className="text-[10px] font-semibold text-white leading-tight line-clamp-2">
                        {gameState.activeDelivery.itemName}{' '}
                        <span className="text-amber-300">→ {gameState.activeDelivery.destinationName}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-black text-emerald-300 shrink-0 tabular-nums">
                      {Math.max(0, Math.round(gameState.activeDelivery.destinationMarkerMeters - currentDist))}m
                    </span>
                  </div>
                )}

                {/* Conductor Shout Call-out Toast cleanly anchored directly below Top-Left HUD Stack (Zero Overlap!) */}
                {conductorShoutText && !activeGasStation && (
                  <div className="w-full bg-amber-400 text-stone-950 border border-amber-200 rounded-lg px-2 py-1 shadow-xl space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
                    <div className="font-mono font-black text-[10px] leading-tight">
                      {conductorShoutText}
                    </div>
                    {conductorShoutEffect && (
                      <div className="font-mono font-bold text-[9.5px] text-emerald-950 leading-tight">
                        {conductorShoutEffect}
                      </div>
                    )}
                  </div>
                )}

                {cashToast && (
                  <div
                    key={cashToast.id}
                    className={`px-2 py-0.5 rounded-lg bg-stone-950/92 border shadow-lg text-[10px] font-bold tracking-tight leading-tight animate-in fade-in zoom-in-95 ${
                      cashToast.amount >= 0
                        ? 'border-emerald-400/70 text-emerald-300'
                        : 'border-amber-400/70 text-amber-300'
                    }`}
                  >
                    {cashToast.text}
                  </div>
                )}
              </div>
            </div>

            {/* Expandable Passengers & Conductor Quick Sheet */}
            {showPassengersDrawer && (!gameState.tutorialSafehouse?.active || mainlandPassengersUnlocked) && (
              <div className="pointer-events-auto bg-stone-950/95 border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2.5 max-w-sm animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white flex items-center gap-2 flex-wrap">
                      <span>Onboard Cabin · {passengersList.length}/{busCapacity} Seats</span>
                      {(() => {
                        const ticketPaid = Boolean(
                          gameState.dailyTicketPaid &&
                            (gameState.dailyTicketPaidDay ?? (gameState.dayNumber || 1)) === (gameState.dayNumber || 1)
                        );
                        return (
                          <span
                            className={`px-1.5 py-0.5 rounded-md border text-[9px] font-mono font-black ${
                              ticketPaid
                                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                : 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                            }`}
                          >
                            {ticketPaid ? 'TICKET: PAID' : 'TICKET: UNPAID'}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Conductor: {gameState.conductor.hasConductor ? gameState.conductor.name : 'Solo Driver'} · Collected ₦{gameState.conductor.collectedCash.toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPassengersDrawer(false)}
                    className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className={`grid ${isKekeRide ? 'grid-cols-2' : 'grid-cols-3'} gap-1.5`}>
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
                  {!isKekeRide && (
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
                  )}
                </div>

                {passengersList.length > 0 ? (
                  <div className="space-y-1.5">
                    {(() => {
                      const avgPatience = Math.round(
                        passengersList.reduce((acc, p) => acc + p.patience, 0) / passengersList.length
                      );
                      return (
                        <div className="px-2 py-1.5 rounded-lg bg-stone-900 border border-white/10 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-stone-400">Cabin Satisfaction / Patience</span>
                            <span
                              className={`font-black ${
                                avgPatience >= 70
                                  ? 'text-emerald-400'
                                  : avgPatience >= 35
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {avgPatience}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-950 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                avgPatience >= 70
                                  ? 'bg-emerald-400'
                                  : avgPatience >= 35
                                  ? 'bg-amber-400'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${Math.max(4, avgPatience)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-0.5">
                      {passengersList.map((pax) => {
                        const destStop = gameState.junctions.find((j) =>
                          pax.destinationUid ? j.uid === pax.destinationUid : j.destinationTag === pax.destination
                        );
                        return (
                          <div
                            key={pax.id}
                            className="flex flex-col gap-1 px-2 py-1.5 rounded-lg bg-stone-900/90 border border-white/10 text-[10px]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-white font-semibold truncate flex items-center gap-1.5">
                                <span>{pax.name}</span>
                                {pax.angstLevel === 'FURIOUS' && (
                                  <span className="px-1 py-0.5 rounded bg-rose-500/25 text-rose-300 text-[8px] font-mono font-black">
                                    🤬 FURIOUS
                                  </span>
                                )}
                                {pax.angstLevel === 'ANGSTY' && (
                                  <span className="px-1 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[8px] font-mono font-black">
                                    😤 ANGSTY
                                  </span>
                                )}
                              </span>
                              <span className="text-amber-300 font-mono truncate">
                                → {destStop?.name || pax.destination}
                              </span>
                            </div>
                            {pax.lastSpeech && pax.angstLevel && pax.angstLevel !== 'CALM' && (
                              <div className="text-[9px] italic text-rose-200/90 leading-tight truncate">
                                &ldquo;{pax.lastSpeech}&rdquo;
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1 bg-stone-950 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    pax.patience >= 70
                                      ? 'bg-emerald-400'
                                      : pax.patience >= 35
                                      ? 'bg-amber-400'
                                      : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${Math.max(4, pax.patience)}%` }}
                                />
                              </div>
                              <span className="text-[9px] font-mono text-stone-400 tabular-nums">
                                {Math.round(pax.patience)}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] font-mono text-stone-400 text-center py-1">
                    No passengers onboard — pull up to a bus stop to load!
                  </div>
                )}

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
                  <span className="text-[10px] font-mono text-stone-400">
                    {passengersList.filter((p) => !p.paid).length} unpaid
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ CONTEXTUAL ALERTS & ACTION PROMPTS (CLEAR OF RIGHT RAIL & TOP-LEFT STACK) ═══════ */}
      {!hideDrivingHud && (
        <div
          className="absolute left-2.5 sm:left-1/2 sm:-translate-x-1/2 md:left-3 md:translate-x-0 z-50 pointer-events-none flex flex-col items-start sm:items-center md:items-start gap-1 w-[min(210px,calc(100vw-118px))] sm:w-[235px] md:w-[255px]"
          style={{
            top:
              showTopHUD && !isDashHidden
                ? !isSteppedDown
                  ? 'clamp(234px, 34dvh, 286px)'
                  : 'clamp(198px, 30dvh, 248px)'
                : 12,
          }}
        >
          {/* LASTWA Red-Light Pursuit Countdown HUD */}
          {lastwaChase && !isSteppedDown && (
            <div className="w-full rounded-xl px-2.5 py-1.5 shadow-xl border border-rose-500 bg-rose-950/95 text-white animate-pulse flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[9.5px] font-mono font-black text-amber-300 uppercase tracking-wider truncate">
                  🚨 LASTWA · {lastwaChase.junctionName}
                </div>
                <div className="text-[10px] font-bold truncate">
                  Escape {lastwaChase.lastEscapeRemMeters}m or turn off! Bail ₦{lastwaChase.bailAmount.toLocaleString()}
                </div>
              </div>
              <div className="px-2 py-0.5 rounded-lg bg-black/50 border border-rose-400 font-mono font-black text-xs text-amber-300 shrink-0 tabular-nums">
                {Math.ceil(lastwaChase.timeLeftSec)}s
              </div>
            </div>
          )}

          {/* Commuter Destination & Fare Offer (Accept / Reject before boarding) */}
          {pendingPassengerOffer && !isSteppedDown && (
            <div className="w-full pointer-events-auto rounded-xl px-2.5 py-2 shadow-2xl border border-amber-400/85 bg-stone-950/95 text-white flex flex-col gap-1.5 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-mono font-black text-amber-300 uppercase tracking-wider truncate">
                    {pendingPassengerOffer.archLabel} · {pendingPassengerOffer.passengerName}
                  </div>
                  <div className="text-[11px] font-bold text-white leading-tight truncate">
                    Going to: <span className="text-emerald-300">{pendingPassengerOffer.destinationStopName}</span>
                  </div>
                  {pendingPassengerOffer.hasBootCargo && (
                    <div className="text-[9.5px] text-amber-200/90 truncate">
                      🧳 {pendingPassengerOffer.luggageItem} (+₦{pendingPassengerOffer.cargoFee.toLocaleString()} cargo)
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-black text-emerald-300 tabular-nums">
                    ₦{pendingPassengerOffer.fareToCharge.toLocaleString()}
                  </div>
                  <div className="text-[8.5px] font-mono text-stone-400">at drop-off</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {!pendingPassengerOffer.id.startsWith('wire-cole-pax-') && (
                  <button
                    type="button"
                    onClick={handleRejectPassengerOffer}
                    className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-[10px] font-bold active:scale-95 transition cursor-pointer"
                  >
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAcceptPassengerOffer}
                  className="flex-1 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10.5px] font-black active:scale-95 transition cursor-pointer"
                >
                  {pendingPassengerOffer.id.startsWith('wire-cole-pax-') ? 'Board Mr. Cole (Required)' : `Accept (+₦${pendingPassengerOffer.fareToCharge.toLocaleString()})`}
                </button>
              </div>
            </div>
          )}

          {/* Active Named NPC Intro or Driving Task Tracker */}
          {activeNamedNpcTask && (
            <div
              onClick={() => setShowObjectivesModal(true)}
              className="w-full rounded-2xl px-3 py-2 shadow-xl flex items-center justify-between gap-2 bg-teal-950/95 border border-teal-400/80 text-white pointer-events-auto cursor-pointer hover:border-cyan-300"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg shrink-0">{activeNamedNpcTask.npcAvatar}</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-black uppercase tracking-wider text-teal-300 truncate">
                    {activeNamedNpcTask.mode === 'INTRO'
                      ? `INTRO MISSION · MEET ${activeNamedNpcTask.npcName.toUpperCase()} AT ${(activeNamedNpcTask.npcDistrict || activeNamedNpcTask.destName).toUpperCase()}`
                      : activeNamedNpcTask.phase === 'GO_TO_NPC'
                        ? `STEP 1/2 · PICK UP JOB FROM ${activeNamedNpcTask.npcName.toUpperCase()}`
                        : `STEP 2/2 · DELIVER TO ${activeNamedNpcTask.destName.toUpperCase()}`}
                  </div>
                  <div className="text-[11px] font-bold truncate">
                    {activeNamedNpcTask.mode === 'INTRO'
                      ? `${activeNamedNpcTask.taskTitle} (+20 Rapport)`
                      : `${activeNamedNpcTask.taskTitle} (+₦${activeNamedNpcTask.rewardNaira.toLocaleString()})`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowObjectivesModal(true);
                  }}
                  className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-[9px] font-mono font-bold text-cyan-200 cursor-pointer"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCancelNamedNpcTask?.();
                  }}
                  className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[9px] font-mono font-bold text-stone-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Island Work Pass Required Prompt */}
          {islandPassPromptStop && !hasValidIslandWorkPass && (
            <div className="w-full rounded-2xl px-3 py-2 shadow-2xl flex items-center justify-between gap-2 bg-cyan-950/95 border-2 border-cyan-400 text-white pointer-events-auto">
              <div className="min-w-0 flex-1">
                <div className="text-[9.5px] font-mono font-black text-cyan-300 uppercase truncate">
                  🪪 ISLAND WORK PASS NEEDED ({islandPassPromptStop})
                </div>
                <div className="text-[10px] text-stone-200 truncate">
                  You can drop passengers, but need an Island Pass (₦15,000) to pick up here.
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onQuickBuyIslandWorkPass && (
                  <button
                    onClick={() => {
                      const ok = onQuickBuyIslandWorkPass(
                        gameState.walletNaira >= 15000 ? 'WALLET' : 'BANK'
                      );
                      if (ok) setIslandPassPromptStop(null);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-[9px] font-['Bungee'] cursor-pointer"
                  >
                    BUY PASS ₦15k
                  </button>
                )}
                <button
                  onClick={() => setIslandPassPromptStop(null)}
                  className="p-1 rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
                  aria-label="Dismiss Island Pass prompt"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Fallback Toast/Shout placement only when Top HUD is hidden */}
          {(!showTopHUD || isDashHidden) && cashToast && (
            <div
              key={cashToast.id}
              className={`px-3 py-1 rounded-full bg-stone-950/92 border shadow-xl text-[11px] font-bold tracking-tight animate-in fade-in zoom-in-95 ${
                cashToast.amount >= 0
                  ? 'border-emerald-400/70 text-emerald-300'
                  : 'border-amber-400/70 text-amber-300'
              }`}
            >
              {cashToast.text}
            </div>
          )}

          {(!showTopHUD || isDashHidden) && conductorShoutText && !activeGasStation && (
            <div className="w-full bg-amber-400 text-stone-950 border border-amber-200 rounded-xl px-3 py-1.5 shadow-2xl text-center space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
              <div className="font-mono font-black text-[11px] leading-tight">
                {conductorShoutText}
              </div>
              {conductorShoutEffect && (
                <div className="font-mono font-bold text-[10px] text-emerald-950 leading-tight">
                  {conductorShoutEffect}
                </div>
              )}
            </div>
          )}

          {/* NPC Waybill Offer Dialog (Compact) */}
          {gameState.availableDelivery && (
            <div className="w-full max-w-[270px] bg-stone-950/92 border border-emerald-400/80 rounded-xl p-2 shadow-xl flex flex-col gap-1.5 pointer-events-auto animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-base shrink-0">{gameState.availableDelivery.itemIcon || '📦'}</span>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-black text-emerald-400 truncate">
                      WAYBILL → {gameState.availableDelivery.destinationName}
                    </div>
                    <div className="text-[10px] font-bold text-white truncate">
                      {gameState.availableDelivery.itemName} · {Math.max(0, Math.round(gameState.availableDelivery.destinationMarkerMeters - currentDist))}m
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-black text-emerald-300 shrink-0">
                  +₦{gameState.availableDelivery.rewardNaira.toLocaleString()}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    const job = gameState.availableDelivery!;
                    soundEngine.playCoin();
                    const destJ = (gameState.junctions || []).find((j) => j.uid === job.destinationJunctionUid);
                    useDanfoStore.getState().setActiveGpsTarget({
                      id: `waybill-${job.id}`,
                      uid: `waybill-${job.id}`,
                      name: `Waybill: ${job.destinationName}`,
                      district: job.destinationName,
                      category: 'WAYBILL',
                      x: destJ?.xOffsetMeters ?? 0,
                      z: destJ?.distanceMarkerMeters ?? job.destinationMarkerMeters,
                    });
                    setGameState((prev) => ({
                      ...prev,
                      activeDelivery: { ...job, accepted: true },
                      availableDelivery: null,
                    }));
                    addFeedMessage(`📦 WAYBILL ACCEPTED: Loaded ${job.itemName}! GPS way-marker locked to ${job.destinationName} (+₦${job.rewardNaira.toLocaleString()}).`);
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

          {/* "Driver owa oo!" Compact Pill */}
          {owaCalloutBanner && !isBoutiqueOpen && !isSteppedDown && (
            <div
              key={owaCalloutBanner.id}
              className="max-w-[235px] rounded-full px-2.5 py-1 shadow-lg border border-emerald-400/75 bg-emerald-950/90 text-white flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150"
            >
              <span className="text-xs shrink-0 leading-none">🗣️</span>
              <span className="text-[10px] font-bold text-emerald-100 truncate">
                Owa oo! {owaCalloutBanner.stopNames.join(' / ')}
              </span>
            </div>
          )}

          {/* Passenger Delay Curse Bubble */}
          {activeCurseBubble && !isBoutiqueOpen && (
            <div
              key={activeCurseBubble.id}
              className={`w-full rounded-2xl px-3 py-2 shadow-2xl border flex items-start gap-2 ${
                activeCurseBubble.level === 'FURIOUS'
                  ? 'bg-rose-950/96 border-rose-400 text-rose-100'
                  : 'bg-amber-950/95 border-amber-400 text-amber-100'
              }`}
            >
              <span className="text-lg shrink-0 leading-none mt-0.5">
                {activeCurseBubble.level === 'FURIOUS' ? '🤬' : '😤'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-mono font-black uppercase tracking-wider opacity-90 truncate">
                  {activeCurseBubble.speaker} · {activeCurseBubble.destination}
                </div>
                <div className="text-[11px] font-bold leading-snug">
                  &ldquo;{activeCurseBubble.quote}&rdquo;
                </div>
              </div>
            </div>
          )}

          {/* Parked outside Eko Drip 3D Boutique Prompt */}
          {parkedBoutique && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-slate-950/88 backdrop-blur-md border border-emerald-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">👕</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-emerald-400 uppercase truncate">
                    {parkedBoutique.name} ({BOUTIQUE_LOCATION_METERS}m)
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Step out &amp; walk inside for 3D outfits
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-1.5 py-0.5 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[9px] rounded-md flex items-center gap-0.5 transition cursor-pointer shrink-0"
              >
                <span>🚶 Step Out</span>
              </button>
            </div>
          )}

          {/* Parked outside Eko Homes & Tenancy Agency Prompt */}
          {parkedHousingAgency && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-slate-950/88 backdrop-blur-md border border-amber-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">🏢</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-amber-400 uppercase truncate">
                    {parkedHousingAgency.name} ({HOUSING_AGENCY_LOCATION.z}m)
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Rent house inside (₦{HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} fee)
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-1.5 py-0.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[9px] rounded-md flex items-center gap-0.5 transition cursor-pointer shrink-0"
              >
                <span>🚶 Step Out</span>
              </button>
            </div>
          )}

          {/* Parked outside Lagos Civil Registry, License & Passport Office Prompt (Walk-In Required) */}
          {parkedCivilRegistry && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-slate-950/88 backdrop-blur-md border border-emerald-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">🪪</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-emerald-400 uppercase truncate">
                    {parkedCivilRegistry.name} ({CIVIL_REGISTRY_LOCATION.z}m)
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Step out &amp; walk inside for Birth Cert, NIN, License &amp; Passport
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-2 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg flex items-center gap-1 transition cursor-pointer shrink-0"
              >
                <span>🚶 Step Out</span>
              </button>
            </div>
          )}

          {/* Parked outside Apapa Wharf Port Prompt (Walk-In Required) */}
          {parkedApapaPort && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-cyan-400/70 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Anchor className="w-4 h-4 text-cyan-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-cyan-300 uppercase truncate">
                    ⚓ {parkedApapaPort.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Step out &amp; walk inside for Customs &amp; cargo
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-2 py-1 bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
              >
                🚶 Step Out
              </button>
            </div>
          )}

          {/* Parked outside Ikeja Nacho Bus Stop / NAHCO Export Hub Prompt (Walk-In Required) */}
          {parkedNachoExport && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-slate-950/88 backdrop-blur-md border border-amber-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <PlaneTakeoff className="w-4 h-4 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-amber-300 uppercase truncate">
                    ✈️ {parkedNachoExport.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Step out &amp; walk inside Export Hub
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-2 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
              >
                🚶 Step Out
              </button>
            </div>
          )}

          {/* Pulled up at Alaba Market & Wholesale Buyer Hubs (Computer Village Ikeja, Purple Maryland, Alaba, Lekki Phase 1) */}
          {parkedRamazonHub && (() => {
            const hubSpec = RAMAZON_BUYER_HUBS[parkedRamazonHub];
            const alabaHubSpec =
              parkedRamazonHub !== 'ALABA_HUB'
                ? ALABA_WHOLESALE_BUYER_HUBS[parkedRamazonHub as AlabaWholesaleHubId]
                : null;
            const ramazonCarried = Object.values(ramazonCargoInventory).reduce((s, n) => s + (n || 0), 0);
            const alabaCarried = Object.values(alabaCargoInventory).reduce((s, n) => s + (n || 0), 0);
            return (
              <div className="w-full pointer-events-auto bg-stone-950/92 border border-cyan-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <span className="text-sm shrink-0">{parkedRamazonHub === 'ALABA_HUB' ? '🏪' : '💻'}</span>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-bold text-cyan-300 uppercase truncate">
                      {parkedRamazonHub === 'ALABA_HUB'
                        ? 'Alaba International Market · Wholesale & Custom Yard'
                        : alabaHubSpec?.name || hubSpec.name}
                    </div>
                    <div className="text-[10.5px] text-white font-semibold truncate">
                      {parkedRamazonHub === 'ALABA_HUB'
                        ? 'Load wholesale goods · Custom spray & clean plates'
                        : `Buyer: ${hubSpec.npcDealerName}${alabaCarried > 0 ? ` · ${alabaCarried} Alaba cargo ready` : ''}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {parkedRamazonHub === 'ALABA_HUB' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveAlabaBuyerHub(null);
                          setIsAlabaMarketOpen(true);
                        }}
                        className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                      >
                        Wholesale Goods
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCustomCarShopOpen(true)}
                        className="px-2.5 py-1 bg-rose-500 hover:bg-rose-400 text-white font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                      >
                        Spray &amp; Plates
                      </button>

                    </>
                  ) : (
                    <>
                      {alabaCarried > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAlabaBuyerHub(parkedRamazonHub as AlabaWholesaleHubId);
                            setIsAlabaMarketOpen(true);
                          }}
                          className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                        >
                          Offload Alaba ({alabaCarried})
                        </button>
                      )}
                      {parkedRamazonHub === 'COMPUTER_VILLAGE_IKEJA' && ramazonCarried > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const dayKey = `danfo_ramazon_sold_d${gameStateRef.current.dayNumber || 1}`;
                            let soldToday = 0;
                            try { soldToday = Number(localStorage.getItem(dayKey) || '0'); } catch {}
                            if (soldToday >= 10) {
                              addFeedMessage('⛔ Ramazon daily Computer Village cap reached (10/day). Come back tomorrow!');
                              return;
                            }
                            setActiveRamazonOffloadHub(parkedRamazonHub);
                          }}
                          className="px-2.5 py-1 bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                        >
                          Sell Ramazon (Cap 10/day)
                        </button>
                      )}
                      {parkedRamazonHub === 'COMPUTER_VILLAGE_IKEJA' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const techShop = DEFAULT_ROADSIDE_SHOPS.find((s) => s.id === 'shop-ikeja');
                              if (techShop) setSelectedShopModal(techShop);
                            }}
                            className="px-2.5 py-1 bg-cyan-300 hover:bg-cyan-200 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                          >
                            💻 Enter 2D Tech Hub
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsComputerVillageRepairOpen(true)}
                            className={`px-2.5 py-1 font-black text-[10px] rounded-lg cursor-pointer shrink-0 ${
                              laptopBroken || phoneIssues.battery || phoneIssues.chargingPort || phoneIssues.screen
                                ? 'bg-rose-500 hover:bg-rose-400 text-white animate-pulse'
                                : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                            }`}
                          >
                            🔧 Clinic, Training &amp; Kits
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {/* UNILAG Akoka Campus Pull-Up Prompt */}
          {parkedUnilagZone && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-emerald-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <GraduationCap className="w-4 h-4 text-emerald-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-emerald-300 uppercase truncate">
                    🎓 {parkedUnilagZone.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Study CompSci, Finance, Law, Pilot, or Doctor ({unilagEnrollment.completedDegrees.length}/5 done)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsUnilagModalOpen(true)}
                className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
              >
                Open UNILAG
              </button>
            </div>
          )}

          {/* 5 Rentable Office Spaces Pull-Up Prompt */}
          {parkedOfficeZone && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-indigo-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Building2 className="w-4 h-4 text-indigo-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-indigo-300 uppercase truncate">
                    🏢 {parkedOfficeZone.name} · {parkedOfficeZone.corridor}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    {leasedOffices.some((o) => o.officeId === parkedOfficeZone.id)
                      ? 'Leased Branch · Manage NPC staff in MyBiz'
                      : `Available for rent · ₦${parkedOfficeZone.monthlyRentNaira.toLocaleString()}/mo`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const spec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === parkedOfficeZone.id);
                    if (spec) setActiveOffice2DModal(spec);
                  }}
                  className="px-2.5 py-1 bg-indigo-400 hover:bg-indigo-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                >
                  🏢 Enter 2D Office
                </button>
                {onOpenMyBiz && (
                  <button
                    type="button"
                    onClick={onOpenMyBiz}
                    className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-indigo-200 border border-indigo-400/40 font-bold text-[10px] rounded-lg cursor-pointer shrink-0"
                  >
                    MyBiz
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Island Beach Shoreline Banner (only when on foot after exiting vehicle) */}
          {parkedIslandBeach && isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-sky-400/70 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Waves className="w-4 h-4 text-sky-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-sky-300 uppercase truncate">
                    🏖️ {parkedIslandBeach.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    {parkedIslandBeach.onSand
                      ? 'Atlantic coastal shoreline — horses & ocean ahead'
                      : 'Walk out onto the beach sand'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pulled into Private Drive-In Garage Prompt */}
          {parkedGarage && !isSteppedDown && (() => {
            const isOwned = ownedGarageIds.includes(parkedGarage.id);
            const storedId = garageStoredVehicles[parkedGarage.id] || null;
            const storedName = storedId ? (BUS_PRESETS[storedId]?.name || storedId) : null;
            return (
              <div className="w-full pointer-events-auto bg-slate-950/88 backdrop-blur-md border border-emerald-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <Car className="w-4 h-4 text-emerald-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-bold text-emerald-300 uppercase truncate">
                      🏠 {parkedGarage.name} · {isOwned ? 'OWNED' : `₦${parkedGarage.priceNaira.toLocaleString()}`}
                    </div>
                    <div className="text-[10.5px] text-white font-semibold truncate">
                      {isOwned
                        ? storedName
                          ? `Stored: ${storedName}`
                          : 'Empty 1-Car Garage'
                        : `${parkedGarage.district} · Private Garage`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveGarageModal(parkedGarage)}
                  className="px-2 py-1 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                >
                  {isOwned ? 'Garage' : 'Buy / View'}
                </button>
              </div>
            );
          })()}

          {/* Active Supplier Errand / Oshodi Courier / Dead Drop Pin / Darkweb Delivery Prompt */}
          {nearbyDrivingCrimeDrop && !isSteppedDown && (() => {
            const sub = nearbyDrivingCrimeDrop.subType;
            const title =
              sub === 'OSHODI_COURIER_PICKUP'
                ? 'Oshodi Courier Pickup'
                : sub === 'OSHODI_COURIER_DELIVER'
                ? 'Oshodi Courier Drop'
                : sub === 'ERRAND_PICKUP_OSHODI'
                ? 'Oshodi Test Pickup'
                : sub === 'ERRAND_DELIVER'
                ? 'Supplier Test Errand'
                : sub === 'SUPPLIER_DROP'
                ? 'Alhaji Musa Drop'
                : 'Darkweb Drop Zone';
            const btnLabel =
              sub === 'OSHODI_COURIER_PICKUP'
                ? 'Load Crate'
                : sub === 'OSHODI_COURIER_DELIVER'
                ? 'Deliver Crate'
                : sub === 'ERRAND_PICKUP_OSHODI'
                ? 'Pick Up Parcel'
                : sub === 'ERRAND_DELIVER'
                ? 'Deliver Parcel'
                : sub === 'SUPPLIER_DROP'
                ? 'Stash'
                : 'Deliver';
            return (
              <div className="w-full pointer-events-auto bg-stone-950/92 border border-purple-400/70 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <span className="text-sm shrink-0">
                    {nearbyDrivingCrimeDrop.kind === 'ERRAND'
                      ? '📦'
                      : nearbyDrivingCrimeDrop.kind === 'SUPPLIER_DROP'
                      ? '🕶️'
                      : '📲'}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-bold text-purple-300 uppercase truncate">
                      {title}
                    </div>
                    <div className="text-[10.5px] text-white font-semibold truncate">
                      {nearbyDrivingCrimeDrop.label}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => executeCrimeDropAction(nearbyDrivingCrimeDrop)}
                  className="px-2 py-1 bg-purple-400 hover:bg-purple-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
                >
                  {btnLabel}
                </button>
              </div>
            );
          })()}

          {/* Side-Street Corner Drug Flipping Panel (Residential Streets & Closes — blocked on Tier 3/4 expressways) */}
          {(kushGrams > 0 || Object.values(drugInventory || {}).reduce((s, n) => s + (n || 0), 0) > 0) && !activeNdleaEvent && (
            sideStreetCornerSpot && sideStreetCornerSpot.canDealCorner && (hudSpeed < 6 || isSteppedDown) ? (
              <div className="w-full pointer-events-auto bg-stone-950/92 border border-emerald-400/75 rounded-xl px-2.5 py-2 shadow-lg space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-black text-emerald-300 uppercase truncate">
                      🌿 TIER 2 SIDE-STREET CORNER · {sideStreetCornerSpot.districtName}
                    </div>
                    <div className="text-[10px] text-stone-300 truncate">
                      {sideStreetCornerSpot.streetName} · {kushGrams + Object.values(drugInventory || {}).reduce((s, n) => s + (n || 0), 0)} units · Rep{' '}
                      {cornerDistrictRep[sideStreetCornerSpot.districtId] ?? 0}% · Heat{' '}
                      {cornerDistrictHeat[sideStreetCornerSpot.districtId] ?? 0}%
                    </div>
                  </div>
                </div>
                {cornerFlipFeedback && (
                  <div className="text-[9.5px] font-mono text-amber-200 bg-stone-900 rounded px-2 py-1">
                    {cornerFlipFeedback}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!onWorkSideStreetCorner) return;
                      const res = onWorkSideStreetCorner(
                        sideStreetCornerSpot.districtId,
                        sideStreetCornerSpot.districtName,
                        1,
                        sideStreetCornerSpot.roadTier
                      );
                      setCornerFlipFeedback(res.msg);
                    }}
                    className="py-1.5 px-2 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer"
                  >
                    Work Corner · 1 Hr
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!onWorkSideStreetCorner) return;
                      const res = onWorkSideStreetCorner(
                        sideStreetCornerSpot.districtId,
                        sideStreetCornerSpot.districtName,
                        3,
                        sideStreetCornerSpot.roadTier
                      );
                      setCornerFlipFeedback(res.msg);
                    }}
                    className="py-1.5 px-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer"
                  >
                    Work Corner · 3 Hrs
                  </button>
                </div>
              </div>
            ) : null
          )}

          {/* Parked outside Lagos Hotel Prompt (Walk-In Required) */}
          {parkedHotelZone && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-fuchsia-400/70 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Hotel className="w-4 h-4 text-fuchsia-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-fuchsia-300 uppercase truncate">
                    🏨 {parkedHotelZone.name} ({parkedHotelZone.floors}F{parkedHotelZone.hasRooftopPool ? ' · Pool' : ''})
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Step out &amp; walk inside (₦{parkedHotelZone.nightlyRateNaira.toLocaleString()}/night)
                  </div>
                </div>
              </div>
              <button
                onClick={toggleStepDown}
                className="px-2 py-1 bg-fuchsia-400 hover:bg-fuchsia-300 text-stone-950 font-black text-[10px] rounded-lg cursor-pointer shrink-0"
              >
                🚶 Step Out
              </button>
            </div>
          )}

          {/* Portable Solar Panel (Day) & Solar Generator (Night 4-charge) EV Quick Charge */}
          {!isSteppedDown && isElectricVehicleId(gameState.bus.id) && gameState.bus.fuelPercent < 90 && (hasPortableSolarPanel || hasPortableSolarGen) && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-amber-400/60 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-amber-200 truncate">⚡ Portable EV Charge ({Math.round(gameState.bus.fuelPercent)}%)</span>
              <div className="flex items-center gap-1 shrink-0">
                {hasPortableSolarPanel && (
                  <button
                    type="button"
                    onClick={() => {
                      const mins = worldMinutesRef.current ?? 480;
                      const isDay = mins >= 360 && mins <= 1110;
                      if (!isDay) {
                        addFeedMessage('🌙 Too dark for Solar Panel! Use your Portable Solar Generator at night.');
                        return;
                      }
                      simRef.current.fuel = Math.min(100, simRef.current.fuel + 35);
                      setGameState((prev) => ({ ...prev, bus: { ...prev.bus, fuelPercent: Math.min(100, prev.bus.fuelPercent + 35) } }));
                      addFeedMessage('☀️ Dropped Solar Panel + pole on ground — charged EV +35%!');
                    }}
                    className="px-2 py-1 rounded-lg bg-amber-400 text-stone-950 font-black text-[9px] cursor-pointer"
                  >
                    ☀️ Panel (Day)
                  </button>
                )}
                {hasPortableSolarGen && (
                  <button
                    type="button"
                    onClick={() => {
                      if (portableSolarGenCharges <= 0) {
                        addFeedMessage('🔋 Portable Solar Generator empty (0/4)! Recharge it at home.');
                        return;
                      }
                      if (onConsumePortableSolarGenCharge?.()) {
                        simRef.current.fuel = Math.min(100, simRef.current.fuel + 45);
                        setGameState((prev) => ({ ...prev, bus: { ...prev.bus, fuelPercent: Math.min(100, prev.bus.fuelPercent + 45) } }));
                        addFeedMessage(`🔋 Solar Gen charged car +45% (${Math.max(0, portableSolarGenCharges - 1)}/4 charges left)!`);
                      }
                    }}
                    className="px-2 py-1 rounded-lg bg-emerald-400 text-stone-950 font-black text-[9px] cursor-pointer"
                  >
                    🔋 Gen ({portableSolarGenCharges}/4)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Duplicate middle story mission tracker removed — shown solely in the top GPS bar */}

          {/* Player-Controlled Drone Flight Top Banner */}
          {cameraMode === 'DRONE' && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-cyan-400/80 rounded-xl px-3 py-1.5 shadow-xl flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-black text-cyan-300 uppercase truncate">
                  🚁 DRONE CAM • FREE FLIGHT
                </div>
                <div className="text-[9px] text-stone-300 truncate">
                  Left Stick: Move · Right Stick: Turn &amp; Altitude
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  cameraModeRef.current = 'THIRD_PERSON';
                  setCameraMode('THIRD_PERSON');
                  resetDroneControls();
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500/85 hover:bg-rose-400 text-white text-[9.5px] font-black cursor-pointer shrink-0"
              >
                Exit Drone
              </button>
            </div>
          )}

          {/* Lekki Toll Plaza Boom Barrier Prompt */}
          {nearLekkiTollGate && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/95 border border-amber-400 rounded-xl px-2.5 py-1.5 shadow-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-base shrink-0">🚧</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-black text-amber-400 uppercase truncate">LEKKI TOLL PLAZA</div>
                  <div className="text-[10.5px] text-white font-semibold truncate">Boom barrier down • Pay ₦500 to pass</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const snap = gameStateRef.current;
                  const cash = snap.walletNaira || 0;
                  const bank = snap.bankBalanceNaira || 0;
                  if (cash + bank < 500) {
                    addFeedMessage('❌ Need ₦500 cash or bank balance to pay Lekki Toll!');
                    return;
                  }
                  const nextWallet = cash >= 500 ? cash - 500 : 0;
                  const bankDebit = cash >= 500 ? 0 : 500 - cash;
                  const nextBank = Math.max(0, bank - bankDebit);
                  gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
                  onUpdateSaveRef.current?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
                  setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank }));
                  engineRef.current?.payLekkiToll();
                  nearLekkiTollGateRef.current = false;
                  setNearLekkiTollGate(false);
                  addFeedMessage('🚧 Toll paid (₦500)! Boom barrier raising — drive through!');
                }}
                className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg shrink-0 cursor-pointer"
              >
                Pay ₦500 Toll
              </button>
            </div>
          )}

          {/* CMS Cathedral Church Prompt */}
          {nearCmsChurch && (
            <div className="w-full pointer-events-auto bg-stone-950/95 border border-indigo-400 rounded-xl px-2.5 py-1.5 shadow-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-base shrink-0">⛪</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-black text-indigo-300 uppercase truncate">CMS CATHEDRAL CHURCH</div>
                  <div className="text-[10.5px] text-white font-semibold truncate">Step inside for Sunday Service & Prayer (+Karma)</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChurch?.()}
                className="px-2.5 py-1 bg-indigo-400 hover:bg-indigo-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg shrink-0 cursor-pointer"
              >
                ⛪ Enter Church
              </button>
            </div>
          )}

          {/* Parked outside 3D Palm Wine Lounge, Club Muilox VIP, or Lufaso Park Hangout */}
          {parkedLounge && !isSteppedDown && (() => {
            const isMuilox = parkedLounge.name.toLowerCase().includes('muilox');
            const isLufaso = parkedLounge.id === 'lounge-lufaso-park' || parkedLounge.name.toLowerCase().includes('lufaso');
            return (
              <div
                className={`w-full pointer-events-auto bg-stone-950/92 border rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2 ${
                  isMuilox ? 'border-fuchsia-400/75' : isLufaso ? 'border-emerald-400/75' : 'border-amber-400/75'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <span className="text-sm shrink-0">
                    {isMuilox ? '🪩' : isLufaso ? '🐊' : '🌴'}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-[9px] font-mono font-bold uppercase truncate ${
                        isMuilox ? 'text-fuchsia-300' : isLufaso ? 'text-emerald-300' : 'text-amber-400'
                      }`}
                    >
                      {parkedLounge.name} ({isMuilox ? 'Lekki Island' : isLufaso ? 'Sangotedo' : `${LOUNGE_LOCATION_METERS}m`})
                    </div>
                    <div className="text-[10.5px] text-white font-semibold truncate">
                      {isMuilox
                        ? 'VIP Nightclub & Lounge'
                        : isLufaso
                        ? 'Lufaso Nature Park & Gazebos'
                        : 'Palm Wine & Chill Lounge'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={toggleStepDown}
                  className={`px-2 py-1 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg flex items-center gap-1 transition cursor-pointer shrink-0 ${
                    isMuilox ? 'bg-fuchsia-400 hover:bg-fuchsia-300' : isLufaso ? 'bg-emerald-400 hover:bg-emerald-300' : 'bg-amber-400 hover:bg-amber-300'
                  }`}
                >
                  <span>🚶 Step Out</span>
                </button>
              </div>
            );
          })()}

          {/* Pulled up beside Roadside Mobile Toilet Prompt */}
          {parkedMobileToilet && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-sky-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">🚽</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-sky-400 uppercase truncate">
                    {parkedMobileToilet.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    Bladder {Math.round(gameState.needs?.bladder ?? 100)}% · ₦{parkedMobileToilet.feeNaira}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleUseMobileToilet(parkedMobileToilet)}
                  className="px-2 py-1 bg-sky-400 hover:bg-sky-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <span>Use WC</span>
                </button>
                <button
                  onClick={toggleStepDown}
                  className="px-2 py-1 bg-stone-800 hover:bg-stone-700 active:scale-95 text-sky-300 border border-sky-400/40 font-black text-[10px] rounded-lg transition cursor-pointer"
                >
                  <span>🚶</span>
                </button>
              </div>
            </div>
          )}

          {/* Parked in Service Bay / Dealership Prompt */}
          {parkedBay && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/92 border border-amber-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">
                  {parkedBay.type === 'GAS' ? (isElectricRide ? '⚡' : '⛽') : parkedBay.type === 'DEALERSHIP' ? '🚘' : '🔧'}
                </span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-amber-400 uppercase truncate">
                    🅿️ {parkedBay.name}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    {parkedBay.type === 'GAS'
                      ? [
                          isElectricRide ? 'EV Solar Bay' : 'Fuel Bay',
                          parkedBay.hasGasRefill ? '🔥 Gas' : '',
                          parkedBay.hasSupermarket ? '🛒 Market' : '',
                          parkedBay.hasCarWash ? '🚿 Wash' : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : parkedBay.type === 'DEALERSHIP'
                      ? 'Showroom & vehicle swap'
                      : `Step out for ${parkedBay.mechanicName || 'Mechanic'}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {parkedBay.type === 'GAS' && (
                  <button
                    onClick={() => setIsGasModalOpen(true)}
                    className="px-2 py-1 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>{isElectricRide ? '⚡ Bay' : '⛽ Bay'}</span>
                  </button>
                )}
                {parkedBay.type === 'MECHANIC' && (
                  <button
                    onClick={() => setIsMechanicModalOpen(true)}
                    className="px-2 py-1 bg-sky-400 hover:bg-sky-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>🔧 Workshop</span>
                  </button>
                )}
                {parkedBay.type === 'DEALERSHIP' && (
                  <button
                    onClick={() => {
                      syncLivePositionToGameStateBeforeDealer();
                      onOpenDealership?.(parkedBay.id);
                    }}
                    className="px-1.5 py-0.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[9px] rounded-md flex items-center gap-0.5 transition cursor-pointer"
                  >
                    <span>Showroom</span>
                  </button>
                )}
                <button
                  onClick={toggleStepDown}
                  className="px-1.5 py-0.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[9px] rounded-md flex items-center gap-0.5 transition cursor-pointer"
                >
                  <span>🚶 Step Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Portable EV Solar Gen Quick-Charge Banner when pulled over in an EV */}
          {!isSteppedDown && isElectricRide && hudSpeed < 5 && hudFuel < 85 && (!parkedBay || parkedBay.type !== 'GAS') && (
            <div className="w-full pointer-events-auto bg-emerald-950/92 border border-emerald-400/75 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2 animate-in fade-in">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm shrink-0">☀️</span>
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-bold text-emerald-300 uppercase truncate">
                    🔋 EV {hudFuel}% · {(solarPackageId || hasPortableSolarGen) ? 'Solar Ready' : 'Portable Solar'}
                  </div>
                  <div className="text-[10.5px] text-white font-semibold truncate">
                    {solarPackageId
                      ? 'Home Solar Link · Free'
                      : hasPortableSolarGen
                      ? 'Portable Solar Gen · Free'
                      : `Solar Gen (₦${PORTABLE_SOLAR_GEN_PRICE.toLocaleString()}) or Boost`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleChargeEvWithSolarGen(solarPackageId || hasPortableSolarGen ? 'SOLAR_GEN' : 'BUY_AND_CHARGE')}
                  className="px-2 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[10px] rounded-lg transition cursor-pointer"
                >
                  {solarPackageId || hasPortableSolarGen
                    ? '☀️ Charge'
                    : `☀️ Buy ₦${(PORTABLE_SOLAR_GEN_PRICE / 1000).toFixed(0)}K`}
                </button>
                {!solarPackageId && !hasPortableSolarGen && (
                  <button
                    onClick={() => handleChargeEvWithSolarGen('GRID_BOOST')}
                    className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-400/40 font-black text-[9.5px] font-mono rounded-lg transition cursor-pointer"
                  >
                    +28% ₦1.5k
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Joint Police & LASTWA Compound Drive-in Prompt */}
          {activePoliceCompound && !isSteppedDown && (
            <div className="w-full bg-stone-950/92 border border-rose-500/80 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center justify-between gap-2 pointer-events-auto animate-in fade-in">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm">🚔</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-mono font-bold text-rose-400 truncate">
                    ZONE 2 POLICE &amp; LASTWA
                  </div>
                  <div className="text-[9.5px] text-stone-300 truncate">
                    Impound Bay &amp; Charge Office
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputsRef.current.gas = false;
                  inputsRef.current.brake = false;
                  inputsRef.current.steerLeft = false;
                  inputsRef.current.steerRight = false;
                  setIsGasPressed(false);
                  setIsBrakePressed(false);
                  setIsPoliceModalOpen(true);
                }}
                className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] rounded-lg active:scale-95 shrink-0 cursor-pointer"
              >
                Enter Office
              </button>
            </div>
          )}

          {/* Compact LAMATA BRT Terminal Pill */}
          {!gameState.tutorialSafehouse?.active && activeBrtStation && !activeGasStation && !activeMechanicCompound && (
            <div className="w-full max-w-sm pointer-events-auto bg-sky-950/92 border border-sky-400/75 rounded-xl px-2.5 py-1.5 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs shrink-0">🚌</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white leading-tight truncate">
                      {activeBrtStation.name}
                    </div>
                    <div className="text-[8.5px] font-mono text-sky-300 truncate">
                      {gameState.hasCowryCard
                        ? `Cowry: ₦${(gameState.cowryCardBalanceNaira || 0).toLocaleString()}`
                        : 'Cowry Card Required'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                {isCommercialPassengerVehicleId(gameState.bus.id) && (
                <button
                  onClick={() => {
                    const nowMs = Date.now();
                    const stId = activeBrtStation.id;
                    const used = brtPoachTrackerRef.current.stationUses[stId] || 0;
                    if (nowMs - brtPoachTrackerRef.current.lastTime < 45_000) {
                      const waitSec = Math.ceil((45_000 - (nowMs - brtPoachTrackerRef.current.lastTime)) / 1000);
                      triggerCashToast(0, `⏳ LASTWA watching! Wait ${waitSec}s`);
                      return;
                    }
                    if (used >= 2) {
                      addFeedMessage('🚨 BRT Queue cleared by LASTWA patrol — move to another stop!');
                      return;
                    }
                    if (Math.abs(simRef.current.speed) > BOARDING_FULL_STOP_KMH) {
                      triggerCashToast(0, 'Stop completely before boarding!');
                      addFeedMessage('🛑 Come to a complete stop in the bus-stop lane before boarding BRT commuters.');
                      return;
                    }
                    if (!isKekeRide && (simRef.current.doorLocked || simRef.current.doorState === 'CLOSED')) {
                      soundEngine.playDoorSlap();
                      triggerCashToast(
                        0,
                        simRef.current.doorLocked ? '🔒 Unlock & open door first!' : '🚪 Open door [O] first!'
                      );
                      addFeedMessage(
                        simRef.current.doorLocked
                          ? '🔒 DOOR LOCKED: Unlock ([L]) & open door ([O]) before boarding BRT queue commuters!'
                          : '🚪 DOOR CLOSED: Open door ([O]) before boarding BRT queue commuters!'
                      );
                      return;
                    }
                    const cap = gameState.bus.capacity || 14;
                    const currList = gameState.bus.passengers || [];
                    const curr = Math.max(passengersCountRef.current, currList.length);
                    if (curr >= cap) {
                      addFeedMessage(`🚌 FULL LOAD (${cap}/${cap})! Drive to the next stop to drop passengers!`);
                      return;
                    }
                    const seatsLeft = Math.max(0, cap - curr);
                    const poachedCount = Math.min(3, seatsLeft);
                    if (poachedCount <= 0) return;
                    const onlineBrtMult = mpConnected && mpActiveServerId ? 1.15 : 1.0;
                    const brtNightMult = gameState.isNightTrip ? 1.2 : (gameState.activeShift.fareMultiplier || 1.0);
                    const brtFare = Math.max(
                      300,
                      Math.round((350 * brtNightMult * onlineBrtMult) / 50) * 50
                    );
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
                      paid: false,
                      patience: 90,
                      maxPatience: 100,
                      hasBigBill: false,
                      changeNeeded: 0,
                      changeGiven: 0,
                      seatedAt: curr + idx,
                      satisfaction: 'HAPPY',
                    }));
                    const totalExpected = poachedCount * brtFare;
                    passengersCountRef.current = Math.min(cap, curr + poachedCount);
                    soundEngine.playHorn(false);
                    soundEngine.playPassengerBoarding();
                    triggerCashToast(0, `📢 +${poachedCount} BRT Queue Boarded (₦${totalExpected.toLocaleString()} at CMS)!`);
                    setGameState((prev) => {
                      const pCap = prev.bus.capacity || 14;
                      const prevPax = prev.bus.passengers || [];
                      const slots = Math.max(0, pCap - prevPax.length);
                      const clipped = newPax.slice(0, slots);
                      const nextPax = [...prevPax, ...clipped];
                      passengersCountRef.current = nextPax.length;
                      return {
                        ...prev,
                        bus: {
                          ...prev.bus,
                          passengers: nextPax,
                        },
                      };
                    });
                    brtPoachTrackerRef.current.lastTime = Date.now();
                    brtPoachTrackerRef.current.stationUses[activeBrtStation.id] = (brtPoachTrackerRef.current.stationUses[activeBrtStation.id] || 0) + 1;
                    addFeedMessage(
                      `📢 Poached +${poachedCount} BRT commuters (${Math.min(cap, curr + poachedCount)}/${cap} seats, ₦${totalExpected} at CMS)!`
                    );
                  }}
                  className="px-2 py-1 bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-stone-950 font-black text-[9px] rounded-lg shadow shrink-0 cursor-pointer"
                >
                  +Poach
                </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCowryCardModalOpen(true)}
                  className="px-2 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[9px] cursor-pointer shrink-0"
                >
                  {gameState.hasCowryCard ? '🎫 Top Up' : '🎫 Cowry'}
                </button>
                </div>
              </div>
            </div>
          )}

          {/* Heavy Luggage Boot Gate Prompt */}
          {!isKekeRide && bootCargoPrompt && bootState === 'CLOSED' && !isSteppedDown && (
            <div className="w-full pointer-events-auto bg-stone-950/95 border border-amber-400 rounded-2xl px-3 py-2 shadow-2xl flex items-center gap-2.5">
              <span className="text-lg shrink-0">🧳</span>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-mono font-black text-amber-400 uppercase truncate">
                  {bootCargoPrompt.passengerName} · {bootCargoPrompt.itemName}
                </div>
                <div className="text-[11px] text-white font-bold leading-snug">
                  Open rear boot (+₦{bootCargoPrompt.cargoFee.toLocaleString()} extra)
                </div>
              </div>
              <button
                onClick={toggleBoot}
                className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-xl shadow shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                OPEN BOOT
              </button>
            </div>
          )}

          {/* Exact Passenger Change Queue */}
          {!activeCheckpointBribe && (() => {
            const pendingChangeList = (gameState.bus.passengers || []).filter((p) => !p.paid && p.changeNeeded > 0);
            if (pendingChangeList.length === 0) return null;
            const firstPending = pendingChangeList[0];
            const canGiveChange = gameState.walletNaira >= firstPending.changeNeeded;
            return (
              <div className="w-full pointer-events-auto bg-stone-950/95 border border-amber-400 rounded-2xl px-3 py-2 shadow-2xl flex items-center gap-2.5">
                <span className="text-lg shrink-0">🪙</span>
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
                  className={`px-2.5 py-1.5 font-black text-[10px] font-['Bungee'] rounded-xl shadow shrink-0 active:scale-95 transition-transform ${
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

          {/* Bokuaa Supermarket (3D Walk-In Only), Yokoya Bukka & Roadside Shop Pull-over */}
          {activeShop && (() => {
            const isBokuaaBanner = activeShop.brand === 'BOKUAA';
            const isYokoyaBanner = activeShop.brand === 'YOKOYA' || activeShop.category === 'BUKKA';
            return (
              <div
                className={`w-full rounded-2xl px-3 py-2 shadow-2xl flex items-center gap-2.5 pointer-events-auto border-2 ${
                  isBokuaaBanner
                    ? 'bg-blue-950/95 border-yellow-400'
                    : isYokoyaBanner
                    ? 'bg-orange-950/95 border-orange-400'
                    : 'bg-stone-950/95 border-amber-400'
                }`}
              >
                <Store
                  className={`w-5 h-5 shrink-0 ${
                    isBokuaaBanner ? 'text-yellow-400' : isYokoyaBanner ? 'text-orange-300' : 'text-amber-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[9px] font-mono font-black truncate ${
                      isBokuaaBanner ? 'text-yellow-300' : isYokoyaBanner ? 'text-orange-200' : 'text-amber-400'
                    }`}
                  >
                    {isBokuaaBanner ? '🛒 ' : isYokoyaBanner ? '🍲 ' : ''}
                    {activeShop.name}
                  </div>
                  {isBokuaaBanner ? (
                    <div className="text-[10px] font-mono text-blue-100 mt-0.5 leading-snug">
                      Step inside Bokuaa 2D Supermarket to browse aisles &amp; stock up
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(activeShop.items || []).slice(0, 3).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleBuyShopItem(item, (item.packQuantity ?? 1) <= 1 && (item.category === 'MEAL' || item.category === 'GROCERY'))}
                          className="px-1.5 py-0.5 bg-stone-900/90 hover:bg-stone-800 border border-stone-700 rounded-lg text-[9px] text-white active:scale-95 cursor-pointer"
                          title={(item.packQuantity ?? 1) > 1 ? `Buy ${item.name}` : `Buy & Eat ${item.name}`}
                        >
                          {item.icon} <span className="text-amber-400">₦{item.price.toLocaleString()}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSelectedShopModal(activeShop)}
                  className={`px-2 py-1 font-bold text-[8.5px] font-['Bungee'] rounded-lg shadow shrink-0 active:scale-95 cursor-pointer ${
                    isBokuaaBanner
                      ? 'bg-yellow-400 hover:bg-yellow-300 text-blue-950'
                      : isYokoyaBanner
                      ? 'bg-orange-400 hover:bg-orange-300 text-stone-950'
                      : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                  }`}
                >
                  {isBokuaaBanner ? 'Store' : isYokoyaBanner ? 'Dine In' : 'Shop'}
                </button>
              </div>
            );
          })()}

          {/* Ajah Waterside & Ikorodu Lagoon Boat Jetty Ferry Crossing Banner */}
          {activeBoatJetty && (
            <div className="w-full bg-cyan-950/95 border-2 border-cyan-400 rounded-2xl px-3 py-2 shadow-2xl flex items-center justify-between gap-2.5 pointer-events-auto">
              <div className="flex items-center gap-2 min-w-0">
                <Waves className="w-5 h-5 text-cyan-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9.5px] font-mono font-black text-cyan-300 uppercase truncate">
                    ⛴️ {activeBoatJetty.name}
                  </div>
                  <div className="text-[10px] text-stone-200 truncate">
                    Lagoon Crossing ➔ {activeBoatJetty.destName} (₦{activeBoatJetty.fareNaira.toLocaleString()})
                  </div>
                </div>
              </div>
              <button
                onClick={handleBoardFerryCrossing}
                className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-stone-950 font-black text-[10px] font-['Bungee'] shadow shrink-0 cursor-pointer"
              >
                BOARD FERRY
              </button>
            </div>
          )}

          {/* Eko Crest Bank Notification (Walk-In Hall Only, Min ₦60k Deposit; Use POS in Vehicle) */}
          {Math.abs(currentDist - 950) <= 32 && !isSteppedDown && (
            <div className="w-full bg-slate-950/88 backdrop-blur-md border border-sky-300/65 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2 py-1 shadow-lg flex items-center gap-2 pointer-events-auto">
              <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-mono font-black text-blue-300 truncate">🏛️ EKO CREST BANK</div>
                <div className="text-[9px] text-stone-300 font-mono truncate">
                  Park, step out [F] &amp; walk inside for Banking Hall (min ₦60k dep)
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 🛺🚐 DEDICATED AI KEKE / DANFO / BRT HAIL BUTTON */}
      {!hideDrivingHud &&
        !isBoutiqueOpen &&
        !activeEyeGym &&
        !trainRideHud &&
        !aiTransitRideHud &&
        !activeAiTransitBoard &&
        isSteppedDown &&
        nearbyAiTransitPrompt &&
        walkInteractTarget?.type !== 'AI_TRANSIT' && (
          <div
            className={`fixed left-1/2 -translate-x-1/2 z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150 ${
              walkInteractTarget ? 'bottom-[154px] md:bottom-[58px]' : 'bottom-[112px] md:bottom-5'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                walkJoyRef.current.x = 0;
                walkJoyRef.current.y = 0;
                setWalkJoyVisual({ x: 0, y: 0 });
                setAiTransitStopSearch('');
                setActiveAiTransitBoard(nearbyAiTransitPrompt);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {nearbyAiTransitPrompt.vehicleType === 'KEKE'
                  ? '🛺 Hail AI Keke'
                  : nearbyAiTransitPrompt.vehicleType === 'BRT'
                  ? '🎫 Board Station BRT'
                  : '🚐 Hail AI Danfo'}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">H</span>
            </button>
          </div>
        )}

      {/* 🎫 ON-FOOT BRT STATION COWRY CARD KIOSK BUTTON */}
      {!hideDrivingHud &&
        !isBoutiqueOpen &&
        !activeEyeGym &&
        !trainRideHud &&
        !aiTransitRideHud &&
        !activeAiTransitBoard &&
        !isCowryCardModalOpen &&
        isSteppedDown &&
        walkBrtStation && (
          <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => {
                walkJoyRef.current.x = 0;
                walkJoyRef.current.y = 0;
                setWalkJoyVisual({ x: 0, y: 0 });
                setIsCowryCardModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>🎫</span>
              <span>
                {gameState.hasCowryCard
                  ? `Cowry Card: ₦${(gameState.cowryCardBalanceNaira || 0).toLocaleString()} • Top Up`
                  : 'Buy Cowry Card (₦500)'}
              </span>
            </button>
          </div>
        )}

      {/* 💬 COMPACT ON-FOOT SERVICE INTERACTION PROMPT */}
      {!hideDrivingHud && !isBoutiqueOpen && !activeEyeGym && !trainRideHud && !aiTransitRideHud && isSteppedDown && walkInteractTarget && (
        <div className="absolute bottom-[112px] md:bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150 flex flex-col items-center gap-1.5 max-w-[92vw]">
          {walkInteractTarget.type === 'BOUTIQUE' && (
            <button
              onClick={() => {
                setWalkCameraMode('THIRD_PERSON');
                walkCameraModeRef.current = 'THIRD_PERSON';
                setIsBoutiqueOpen(true);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-amber-400 hover:from-emerald-400 hover:to-amber-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Shirt className="w-3.5 h-3.5 shrink-0" />
              <span>3D Wardrobe</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'LOUNGE' && (() => {
            const isMuilox = (walkInteractTarget.name || '').toLowerCase().includes('muilox');
            const isLufaso = (walkInteractTarget.name || '').toLowerCase().includes('lufaso');
            return (
              <button
                onClick={() => {
                  setActiveLoungeName(walkInteractTarget.name || "Oba's Palm Wine & Chill Lounge");
                  setIsLoungeOpen(true);
                }}
                className={`px-3.5 py-1.5 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl border border-white/80 shadow-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isMuilox
                    ? 'bg-gradient-to-r from-fuchsia-400 to-amber-400'
                    : isLufaso
                    ? 'bg-gradient-to-r from-emerald-400 to-lime-400'
                    : 'bg-gradient-to-r from-amber-400 to-orange-400'
                }`}
              >
                <span>
                  {isMuilox
                    ? '🪩 Club Muilox VIP'
                    : isLufaso
                    ? '🐊 Lufaso Park'
                    : '🌴 Palm Wine Lounge'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
              </button>
            );
          })()}
          {walkInteractTarget.type === 'MOBILE_TOILET' && (
            <button
              onClick={() => handleUseMobileToilet(walkInteractTarget.data)}
              className="px-2.5 py-1 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                🚽 Mobile Toilet ({gameState.walletNaira >= (walkInteractTarget.data?.feeNaira ?? 100) ? `₦${walkInteractTarget.data?.feeNaira ?? 100}` : 'Free'})
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'ATM' && walkInteractTarget.data && (
            <button
              onClick={() => onOpenAtmOs?.(walkInteractTarget.data.bankLabel || walkInteractTarget.name || 'Lagos ATM')}
              className="px-3.5 py-1.5 bg-sky-400 hover:bg-sky-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-sky-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏧 Use ATM · {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'BANK' && (
            <button
              onClick={() => onOpenPosOrBank?.('BANK_HALL', true)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-[9.5px] rounded-lg shadow border border-amber-300/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏛️ Banking Counter</span>
              <span className="px-1.5 py-0.5 rounded bg-black/35 text-[9px] font-mono text-amber-300">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'POS_LADY' && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-full">
              {storyQuestStep === 'SIM_UMBRELLA' && (
                <button
                  onClick={() => setIsSimRegModalOpen(true)}
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[10px] leading-tight rounded-lg shadow border border-amber-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>📲 Register SIM</span>
                  <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
                </button>
              )}
              <button
                onClick={() => onOpenPosOrBank?.('POS_KIOSK', false)}
                className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[10px] leading-tight rounded-lg shadow border border-emerald-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>💳 POS Kiosk</span>
              </button>
            </div>
          )}
          {walkInteractTarget.type === 'GAS' && (
            <button
              onClick={() => setIsGasModalOpen(true)}
              className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-emerald-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>⛽ {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'MECHANIC' && (
            <button
              onClick={() => setIsMechanicModalOpen(true)}
              className="px-2.5 py-1 bg-sky-400 hover:bg-sky-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-sky-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🔧 {walkInteractTarget.data?.mechanicName || 'Mechanic'}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'MARKET_VENDOR' && (
            <button
              onClick={() => {
                const vendorData = walkInteractTarget.data;
                setActiveMarketVendor(
                  vendorData || {
                    id: `vendor-${walkInteractTarget.name.toLowerCase().replace(/\s+/g, '-')}`,
                    name: walkInteractTarget.name,
                    specialty: 'Roadside Suya & Shortcut Goods',
                    kind: 'SUYA',
                  }
                );
              }}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-amber-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {walkInteractTarget.data?.kind === 'SUYA'
                  ? '🔥'
                  : walkInteractTarget.data?.kind === 'BUKKA'
                  ? '🍲'
                  : walkInteractTarget.data?.kind === 'SPARES'
                  ? '🔧'
                  : '🛍️'}{' '}
                {walkInteractTarget.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'POLICE_LASTWA' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                inputsRef.current.gas = false;
                inputsRef.current.brake = false;
                inputsRef.current.steerLeft = false;
                inputsRef.current.steerRight = false;
                setIsGasPressed(false);
                setIsBrakePressed(false);
                setIsPoliceModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-600 active:scale-95 text-white font-black text-[11px] rounded-xl shadow-lg border border-amber-300/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🚨 Police &amp; LASTWA Desk</span>
              <span className="px-1.5 py-0.5 rounded bg-black/35 text-[9px] font-mono text-amber-300">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'EV_SOLAR_CHARGE' && (
            <button
              onClick={() => handleChargeEvWithSolarGen(solarPackageId || hasPortableSolarGen ? 'SOLAR_GEN' : 'BUY_AND_CHARGE')}
              className="px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {solarPackageId || hasPortableSolarGen
                  ? '☀️ Solar Charge EV (Free)'
                  : `☀️ Buy Solar Gen (₦${(PORTABLE_SOLAR_GEN_PRICE / 1000).toFixed(0)}k)`}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'FUEL_CAP' && (() => {
            const capStatus = walkInteractTarget.data?.fuelStatus || 'READY';
            const canPour = capStatus === 'READY';
            const nearbyPump = engineRef.current?.getNearbyServiceEntities()?.nearbyFuelPump;
            const label =
              capStatus === 'FULL'
                ? '⛽ Tank Full (100%)'
                : capStatus === 'EMPTY_CAN'
                ? '⛽ Fill Jerrycan at Pump'
                : capStatus === 'NO_CAN'
                ? '🛢️ Need Jerrycan (Fuel Mart)'
                : '🛢️ Pour Jerrycan Fuel';
            return (
              <button
                onClick={() => {
                  if (!canPour && nearbyPump) {
                    const emptyCan = (gameState.jerrycans || []).find((j) => j.filledLiters < j.capacityLiters - 0.1);
                    if (emptyCan) {
                      const needed = Number((emptyCan.capacityLiters - emptyCan.filledLiters).toFixed(1));
                      const livePumpPrice = getLiveFuelPricePerLiter(nearbyPump.stationId);
                      handleFillJerrycan(emptyCan.id, needed, Math.round(needed * livePumpPrice));
                    } else {
                      setIsGasModalOpen(true);
                    }
                    return;
                  }
                  handleStartPourJerrycan();
                }}
                className={`px-3.5 py-1.5 active:scale-95 font-black text-[11px] rounded-xl border shadow-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  canPour
                    ? 'bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-stone-950 border-white/80'
                    : 'bg-stone-900/95 hover:bg-stone-800 text-amber-200 border-amber-400/70'
                }`}
              >
                <span>{label}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
              </button>
            );
          })()}
          {walkInteractTarget.type === 'FUEL_PUMP' && (() => {
            const livePumpPrice = getLiveFuelPricePerLiter(walkInteractTarget.data?.stationId);
            return (
              <button
                onClick={() => {
                  const emptyCan = (gameState.jerrycans || []).find((j) => j.filledLiters < j.capacityLiters - 0.1);
                  if (emptyCan) {
                    const needed = Number((emptyCan.capacityLiters - emptyCan.filledLiters).toFixed(1));
                    handleFillJerrycan(emptyCan.id, needed, Math.round(needed * livePumpPrice));
                  } else {
                    setIsGasModalOpen(true);
                  }
                }}
                className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-emerald-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>⛽ Fill Jerrycan (₦{livePumpPrice.toLocaleString()}/L)</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
              </button>
            );
          })()}
          {walkInteractTarget.type === 'BLACK_MARKET_FUEL' && (
            <button
              onClick={() => setActiveBlackMarketVendor(walkInteractTarget.data)}
              className="px-3.5 py-1.5 bg-orange-400 hover:bg-orange-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-amber-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🛢️ Black-Market Fuel</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'HOUSING_AGENCY' && (
            <button
              onClick={() => setIsHousingAgencyOpen(true)}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-amber-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏢 Housing Agent (₦{(HOUSING_AGENCY_FEE_NAIRA / 1000).toFixed(0)}k)</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'CIVIL_REGISTRY' && (
            <button
              onClick={() => setIsCivilRegistryOpen(true)}
              className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-emerald-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🪪 Civil Registry Counter</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'ROADSIDE_SHOP' && (
            <button
              onClick={() => setSelectedShopModal(walkInteractTarget.data)}
              className={`px-3.5 py-1.5 active:scale-95 font-black text-[11px] rounded-xl shadow-lg border flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                walkInteractTarget.data?.brand === 'BOKUAA'
                  ? 'bg-yellow-400 text-stone-950 border-yellow-200'
                  : walkInteractTarget.data?.brand === 'YOKOYA' || walkInteractTarget.data?.category === 'BUKKA'
                  ? 'bg-orange-400 text-stone-950 border-orange-200'
                  : 'bg-amber-400 text-stone-950 border-amber-200'
              }`}
            >
              <Store className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[160px]">
                {walkInteractTarget.data?.brand === 'YOKOYA' || walkInteractTarget.data?.category === 'BUKKA'
                  ? `🍲 ${walkInteractTarget.name}`
                  : walkInteractTarget.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'OFFICE' && walkInteractTarget.data && (
            <button
              onClick={() => setActiveOffice2DModal(walkInteractTarget.data)}
              className="px-3.5 py-1.5 bg-indigo-400 hover:bg-indigo-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-indigo-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[165px]">🏢 {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'COMPUTER_VILLAGE' && (
            <button
              onClick={() => {
                const techShop = DEFAULT_ROADSIDE_SHOPS.find((s) => s.id === 'shop-ikeja');
                if (techShop) setSelectedShopModal(techShop);
              }}
              className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-cyan-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>💻 Enter 2D Tech Hub</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'HOUSE_GEN' && (() => {
            const genOn = Boolean(gameState.house?.generatorOn);
            const genFuel = gameState.house?.generatorFuelLiters ?? 0;
            const genCap = gameState.house?.generatorFuelCapacityLiters ?? 12;
            const genHealth = Math.round(gameState.generatorHealth ?? gameState.house?.generatorHealth ?? 100);
            const hasFilledCan = (gameState.jerrycans || []).some((j) => j.filledLiters > 0.1);
            return (
              <div className="bg-slate-950/88 backdrop-blur-md border border-amber-300/60 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] p-2 shadow-xl flex flex-col gap-1.5 min-w-[215px]">
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-black text-amber-300 flex items-center gap-1">
                    <Fuel className="w-3 h-3 shrink-0" />
                    <span>Generator</span>
                  </span>
                  <span className="font-mono text-[9.5px] text-stone-300">
                    {genFuel.toFixed(1)}/{genCap}L · {genHealth}%
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${genOn ? 'bg-emerald-500/25 text-emerald-300' : 'bg-rose-500/25 text-rose-300'}`}>
                    {genOn ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleHomeGenerator?.()}
                    className={`flex-1 px-2.5 py-1 rounded-lg font-black text-[10.5px] flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                      genOn
                        ? 'bg-rose-500 hover:bg-rose-400 text-white'
                        : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                    }`}
                  >
                    <span>{genOn ? '🔌 Turn Off' : '🔌 Start'}</span>
                    <span className="px-1 py-0.5 rounded bg-black/25 text-[8.5px] font-mono">E</span>
                  </button>
                  {hasFilledCan && genFuel < genCap - 0.1 && onRefuelGeneratorWithJerrycan && (
                    <button
                      type="button"
                      onClick={() => onRefuelGeneratorWithJerrycan()}
                      className="px-2 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[10px] cursor-pointer active:scale-95"
                      title="Pour Petrol Jerrycan into Generator"
                    >
                      🛢️ Fill
                    </button>
                  )}
                  {genHealth < 95 && onServiceGenerator && (
                    <button
                      type="button"
                      onClick={() => onServiceGenerator('WALLET')}
                      className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] cursor-pointer active:scale-95"
                      title="Service Generator (₦12,000)"
                    >
                      🔧 Fix
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
          {walkInteractTarget.type === 'HOUSE' && onGoHome && (
            <button
              onClick={() => onGoHome(getShiftSummary(), typeof walkInteractTarget?.data?.tierIndex === 'number' ? walkInteractTarget.data.tierIndex : undefined)}
              className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[9.5px] rounded-lg shadow border border-emerald-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏠 Enter {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'SPAWNED_DANFO' && (
            <button
              onClick={() => onBoardSpawnedDanfo?.()}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🚐 Board New Danfo</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'NAMED_NPC' && walkInteractTarget.data && (
            <button
              onClick={() => {
                onEncounterNpc?.(walkInteractTarget.data.id);
                setActiveNamedNpc(walkInteractTarget.data);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-400 to-amber-300 hover:from-emerald-300 hover:to-amber-200 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {walkInteractTarget.data.avatar} Talk · {walkInteractTarget.data.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'DEALERSHIP' && (
            <button
              onClick={() => {
                syncLivePositionToGameStateBeforeDealer();
                onOpenDealership?.(walkInteractTarget.data?.id);
              }}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🚘 {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'APAPA_PORT' && (
            <button
              onClick={() => setIsApapaPortOpen(true)}
              className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>⚓ {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'NACHO_EXPORT' && (
            <button
              onClick={() => setIsNachoExportOpen(true)}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>✈️ NAHCO Export Hub</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'HOTEL' && (
            <button
              onClick={() => setActiveHotel2DId(walkInteractTarget.data?.id || 'hotel-vi-lagoon')}
              className="px-3.5 py-1.5 bg-fuchsia-400 hover:bg-fuchsia-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏨 Check In · {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'GARAGE' && (
            <button
              onClick={() => setActiveGarageModal(walkInteractTarget.data)}
              className="px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏠 {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'CRIME_DROP' && walkInteractTarget.data && (() => {
            const sub =
              activeCrimeTarget && activeCrimeTarget.id === walkInteractTarget.data.id
                ? activeCrimeTarget.subType
                : undefined;
            const walkLabel =
              sub === 'OSHODI_COURIER_PICKUP'
                ? '📦 Load Courier Crate'
                : sub === 'OSHODI_COURIER_DELIVER'
                ? '💰 Deliver Courier Crate'
                : sub === 'ERRAND_PICKUP_OSHODI'
                ? '📦 Pick Up Test Parcel'
                : walkInteractTarget.data.kind === 'ERRAND'
                ? '📦 Deliver Errand'
                : walkInteractTarget.data.kind === 'SUPPLIER_DROP'
                ? '🕶️ Stash Package'
                : '📲 Deliver Order';
            return (
              <button
                onClick={() => executeCrimeDropAction(walkInteractTarget.data)}
                className="px-3.5 py-1.5 bg-purple-400 hover:bg-purple-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{walkLabel}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
              </button>
            );
          })()}
          {walkInteractTarget.type === 'BEACH_HORSE' && walkInteractTarget.data && (
            <button
              onClick={() => {
                const mounted = engineRef.current?.mountBeachHorse(walkInteractTarget.data.id);
                if (mounted) {
                  const info = {
                    id: walkInteractTarget.data.id,
                    name: walkInteractTarget.name,
                    beachName: walkInteractTarget.data.beachName,
                  };
                  ridingHorseInfoRef.current = info;
                  setRidingHorseInfo(info);
                  addFeedMessage(
                    `🐎 Mounted ${walkInteractTarget.name} at ${walkInteractTarget.data.beachName}! Ride along the Atlantic beach — tap Dismount or press [E] / [F].`
                  );
                }
              }}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🐎 Ride {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'BLUE_TRAIN_STATION' && walkInteractTarget.data && (
            <button
              onClick={() => {
                walkJoyRef.current.x = 0;
                walkJoyRef.current.y = 0;
                setWalkJoyVisual({ x: 0, y: 0 });
                setActiveTrainStation(walkInteractTarget.data);
              }}
              className="px-3.5 py-1.5 bg-sky-400 hover:bg-sky-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🚆 Blue Train ({walkInteractTarget.data.shortName})</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'AI_TRANSIT' && walkInteractTarget.data && (
            <button
              onClick={() => {
                walkJoyRef.current.x = 0;
                walkJoyRef.current.y = 0;
                setWalkJoyVisual({ x: 0, y: 0 });
                setAiTransitStopSearch('');
                setActiveAiTransitBoard(walkInteractTarget.data);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {walkInteractTarget.data.vehicleType === 'KEKE'
                  ? '🛺 Board AI Keke'
                  : walkInteractTarget.data.vehicleType === 'BRT'
                  ? '🎫 Board BRT (Cowry)'
                  : '🚐 Board AI Danfo'}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'EYE_FITNESS_GYM' && walkInteractTarget.data && (
            <button
              onClick={() => {
                walkJoyRef.current.x = 0;
                walkJoyRef.current.y = 0;
                setWalkJoyVisual({ x: 0, y: 0 });
                setWalkCameraMode('THIRD_PERSON');
                walkCameraModeRef.current = 'THIRD_PERSON';
                setActiveEyeGym(walkInteractTarget.data);
              }}
              className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-stone-950 font-black text-[11px] rounded-xl shadow-lg border border-white/80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🏋️ {walkInteractTarget.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
          {walkInteractTarget.type === 'BUS' && (
            <button
              onClick={toggleStepDown}
              className={`px-3.5 py-1.5 active:scale-95 font-black text-[11px] rounded-xl border shadow-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                impoundFineDue > 0
                  ? 'bg-rose-600 text-white border-amber-300'
                  : 'bg-amber-400 hover:bg-amber-300 text-stone-950 border-amber-200'
              }`}
            >
              <span>
                {impoundFineDue > 0
                  ? `🔒 Impounded (₦${impoundFineDue.toLocaleString()})`
                  : isKekeRide
                  ? '🛺 Get On Keke'
                  : '🚌 Get In Vehicle'}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-white">E</span>
            </button>
          )}
        </div>
      )}

      {/* 🐎 BEACH HORSE RIDING STATUS, GALLOP TOGGLE & DISMOUNT PROMPT */}
      {!hideDrivingHud && !isBoutiqueOpen && isSteppedDown && ridingHorseInfo && (
        <div className="absolute bottom-[112px] left-1/2 -translate-x-1/2 z-50 pointer-events-auto flex flex-col items-center gap-1">
          <div className="px-2.5 py-0.5 rounded-full bg-stone-950/90 border border-amber-400/60 text-[9.5px] font-mono font-bold text-amber-300 shadow">
            🐎 {ridingHorseInfo.name} · {ridingHorseInfo.beachName}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const nextRun = !walkSprintRef.current;
                walkSprintRef.current = nextRun;
                setIsWalkSprinting(nextRun);
              }}
              className={`px-3 py-1 font-black text-[10.5px] rounded-xl shadow border flex items-center gap-1 cursor-pointer active:scale-95 transition-all ${
                isWalkSprinting
                  ? 'bg-emerald-400 hover:bg-emerald-300 border-white text-stone-950'
                  : 'bg-stone-900 hover:bg-stone-800 border-amber-400/70 text-amber-300'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>{isWalkSprinting ? 'Gallop On' : 'Gallop'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                engineRef.current?.dismountBeachHorse();
                ridingHorseInfoRef.current = null;
                setRidingHorseInfo(null);
                walkSprintRef.current = false;
                setIsWalkSprinting(false);
                addFeedMessage('🐎 Dismounted horse on the beach sand.');
              }}
              className="px-3 py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-[10.5px] rounded-xl shadow border border-white/80 flex items-center gap-1 cursor-pointer"
            >
              <span>🚶 Dismount</span>
            </button>
          </div>
        </div>
      )}

      {/* 🛢️ JERRYCAN POURING PROGRESS BAR */}
      {jerrycanPourProgress !== null && (
        <div className="fixed inset-x-0 bottom-28 z-[95] flex justify-center pointer-events-none px-4">
          <div className="w-48 bg-stone-950/92 border border-amber-400/80 rounded-xl px-2.5 py-1.5 shadow-xl space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-amber-300 font-mono">
              <span>⛽ Pouring...</span>
              <span>{jerrycanPourProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-stone-900 rounded-full overflow-hidden border border-stone-700">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${jerrycanPourProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 🛢️ BLACK MARKET FUEL HAWKER MODAL */}
      {activeBlackMarketVendor && (
        <div className="fixed inset-0 z-[95] bg-black/90 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm bg-stone-950 border-2 border-orange-500 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <div className="text-[10px] font-mono font-black uppercase text-orange-400">
                  Roadside Black Market · {activeBlackMarketVendor.locationName}
                </div>
                <h3 className="text-base font-black text-white">{activeBlackMarketVendor.name}</h3>
              </div>
              <button
                onClick={() => setActiveBlackMarketVendor(null)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              &ldquo;Oga, filling station far from here o! I get clean 10-litre PMS inside yellow keg, emergency price na{' '}
              <span className="text-amber-300 font-bold">₦{JERRYCAN_BLACKMARKET_FILLED_PRICE.toLocaleString()}</span>.&rdquo;
            </p>
            <div className="space-y-2">
              <button
                disabled={(gameState.jerrycans || []).length >= 3 || gameState.walletNaira < JERRYCAN_BLACKMARKET_FILLED_PRICE}
                onClick={() => handleBuyBlackMarketJerrycan('BUY_FILLED')}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs flex items-center justify-between cursor-pointer"
              >
                <span>🛢️ Buy Filled 10L Jerrycan</span>
                <span className="font-mono">₦{JERRYCAN_BLACKMARKET_FILLED_PRICE.toLocaleString()}</span>
              </button>

              {(gameState.jerrycans || []).map((jc) => {
                const needed = Math.max(0, Number((jc.capacityLiters - jc.filledLiters).toFixed(1)));
                if (needed <= 0.1) return null;
                const cost = Math.round(needed * JERRYCAN_BLACKMARKET_REFILL_PER_LITER);
                return (
                  <button
                    key={jc.id}
                    disabled={gameState.walletNaira < cost}
                    onClick={() => handleBuyBlackMarketJerrycan('REFILL_CAN', jc.id)}
                    className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-orange-500/50 text-orange-300 font-bold text-xs flex items-center justify-between cursor-pointer"
                  >
                    <span>Refill {jc.label} (+{needed}L)</span>
                    <span className="font-mono">₦{cost.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🚛 TOW TRUCK TRANSITION FADE OVERLAY */}
      {towOverlayText && (
        <div className="fixed inset-0 z-[140] bg-black/95 flex flex-col items-center justify-center gap-3 p-6 text-center pointer-events-auto">
          <div className="text-4xl">🚛</div>
          <div className="text-lg font-black text-amber-400 tracking-wide">{towOverlayText}</div>
          <div className="text-xs text-stone-400 font-mono">Securing vehicle on flatbed carrier...</div>
        </div>
      )}

      {/* ⛽ GAS STATION FUEL SERVICE MODAL */}
      <ErrorBoundary fallbackTitle="Fuel station bay hiccup" onRecover={() => setIsGasModalOpen(false)}>
        {(() => {
          const tankCapacityLiters = getVehicleTankCapacityLiters(gameState.bus.id);
          const liveStation =
            (gameState.gasStations || []).find((s) => s.id === (parkedBay?.id || activeGasStation?.id)) ||
            gameState.gasStations?.[0];
          return (
              <GasStationServiceModal
              station={{
                id: parkedBay?.id || liveStation?.id || 'gas-station',
                name: parkedBay?.name || liveStation?.name || 'KonOil Express Service Bay',
                brand: parkedBay?.brand || liveStation?.brand || 'KONOIL',
                pricePerLiter: liveStation?.fuelPricePerLiter || BASE_FUEL_PRICE_PER_LITER,
                hasGasRefill: Boolean(liveStation?.hasGasRefill || parkedBay?.hasGasRefill),
                hasSupermarket: Boolean(liveStation?.hasSupermarket || parkedBay?.hasSupermarket),
                hasCarWash: Boolean(liveStation?.hasCarWash || parkedBay?.hasCarWash),
              }}
              currentFuel={hudFuel}
              tankCapacityLiters={tankCapacityLiters}
              vehicleName={gameState.bus.name}
              walletNaira={gameState.walletNaira}
              bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
              jerrycans={gameState.jerrycans || []}
              isOpen={isGasModalOpen}
              isElectric={isElectricRide}
              hasSolarPackage={Boolean(solarPackageId)}
              hasPortableSolarGen={Boolean(hasPortableSolarGen)}
              onBuyPortableSolarGen={onBuyPortableSolarGen}
              washShinePercent={vehicleMaintenance?.[gameState.bus.id]?.washShinePercent ?? 100}
              onWashVehicle={(cost) => {
                const ok = onWashVehicle?.(gameState.bus.id, cost) ?? false;
                if (ok) {
                  simRef.current.comfort = Math.min(100, (simRef.current.comfort ?? 80) + 12);
                  setHudComfort(Math.round(simRef.current.comfort));
                  triggerCashToast(-cost, `🚿 Car Wash 100% Shine (-₦${cost.toLocaleString()})`);
                }
                return ok;
              }}
              hasGasCylinder={(gameState.inventory || []).some((i) => i.id === 'item-lpg-cylinder-empty' || i.id === 'item-lpg-gas')}
              onBuyGasCylinder={(kg, cost) => {
                const snap = gameStateRef.current;
                if ((snap.walletNaira ?? 0) < cost) {
                  addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} cash to buy ${kg}kg LPG Gas Cylinder!`);
                  return false;
                }
                const nextWallet = Math.max(0, snap.walletNaira - cost);
                const cylItem = {
                  id: 'item-lpg-cylinder-empty',
                  name: `Empty ${kg}kg LPG Gas Cylinder`,
                  category: 'GROCERY' as const,
                  quantity: 1,
                  icon: '🛢️',
                  description: `${kg}kg empty LPG cylinder. Fill with cooking gas at any fuel station skid.`,
                  effect: 'Required for Gas Refill',
                };
                const nextInv = [...(snap.inventory || []), cylItem];
                gameStateRef.current = { ...snap, walletNaira: nextWallet, inventory: nextInv };
                onUpdateSave?.({ walletNaira: nextWallet, inventory: nextInv });
                setGameState((prev) => ({ ...prev, walletNaira: nextWallet, inventory: nextInv }));
                appendFinanceLog({ title: `Purchased ${kg}kg LPG Cylinder`, amount: cost, kind: 'DEBIT', category: 'SHOP' });
                soundEngine.playCoin();
                triggerCashToast(-cost, `🛢️ Bought ${kg}kg Gas Cylinder`);
                addFeedMessage(`🛢️ Bought ${kg}kg LPG Gas Cylinder (-₦${cost.toLocaleString()}). You can now fill it with cooking gas!`);
                return true;
              }}
              onRefillCookingGas={(kg, cost) => {
                const snap = gameStateRef.current;
                if ((snap.walletNaira ?? 0) < cost) {
                  addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} cash to refill ${kg}kg LPG cylinder!`);
                  return false;
                }
                const nextWallet = Math.max(0, snap.walletNaira - cost);
                const curNeeds = snap.needs || { hunger: 100, energy: 100, fun: 100, social: 100, hygiene: 100, bladder: 100 };
                const nextNeeds = {
                  ...curNeeds,
                  energy: Math.min(100, curNeeds.energy + 8),
                  fun: Math.min(100, curNeeds.fun + 6),
                };
                const existingLpg = (snap.inventory || []).find((i) => i.id === 'item-lpg-gas');
                const nextInv = existingLpg
                  ? snap.inventory.map((i) =>
                      i.id === 'item-lpg-gas' ? { ...i, quantity: i.quantity + 1 } : i
                    )
                  : [
                      ...(snap.inventory || []),
                      {
                        id: 'item-lpg-gas',
                        name: `Refilled LPG Gas Cylinder (${kg}kg)`,
                        category: 'GROCERY' as const,
                        quantity: 1,
                        icon: '🔥',
                        description: 'Full home cooking gas cylinder refilled at fuel station skid.',
                        effect: '+Home Cooking Ready',
                      },
                    ];
                gameStateRef.current = {
                  ...snap,
                  walletNaira: nextWallet,
                  needs: nextNeeds,
                  inventory: nextInv,
                };
                onUpdateSave?.({
                  walletNaira: nextWallet,
                  inventory: nextInv,
                  needs: nextNeeds,
                });
                setGameState((prev) => ({
                  ...prev,
                  walletNaira: Math.max(0, prev.walletNaira - cost),
                  needs: nextNeeds,
                  inventory: nextInv,
                }));
                appendFinanceLog({
                  title: `LPG Cooking Gas (${kg}kg @ ${liveStation?.brand || 'Station'})`,
                  amount: cost,
                  kind: 'DEBIT',
                  category: 'SHOP',
                });
                soundEngine.playCoin();
                triggerCashToast(-cost, `🔥 ${kg}kg LPG Refilled (-₦${cost.toLocaleString()})`);
                addFeedMessage(
                  `🔥 LPG COOKING GAS REFILLED: Filled ${kg}kg home cylinder at ${liveStation?.name || 'Station'} (-₦${cost.toLocaleString()})!`
                );
                return true;
              }}
              onBuyStationGrocery={(item, eatNow) => handleBuyShopItem(item, eatNow)}
              onClose={() => setIsGasModalOpen(false)}
              onBuyEmptyJerrycan={handleBuyEmptyJerrycan}
              onFillJerrycan={handleFillJerrycan}
              isStoryFuelMission={storyQuestStep === 'GAS_FILL'}
              onRefuelSuccess={(liters, cost) => {
                const pctAdded = (liters / tankCapacityLiters) * 100;
                const nextFuel = Math.min(100, simRef.current.fuel + pctAdded);
                fuelAndRepairsCostRef.current += cost;
                simRef.current.fuel = nextFuel;
                setHudFuel(Math.round(nextFuel));
                const walletBal = gameStateRef.current.walletNaira || 0;
                const bankBal = gameStateRef.current.bankBalanceNaira || 0;
                const walletDebit = Math.min(walletBal, cost);
                const bankDebit = Math.max(0, cost - walletDebit);
                const nextWallet = Math.max(0, walletBal - walletDebit);
                const nextBank = Math.max(0, bankBal - bankDebit);
                gameStateRef.current = { ...gameStateRef.current, walletNaira: nextWallet, bankBalanceNaira: nextBank };
                onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
                setGameState((prev) => ({
                  ...prev,
                  walletNaira: Math.max(0, (prev.walletNaira || 0) - walletDebit),
                  bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - bankDebit),
                  bus: {
                    ...prev.bus,
                    fuelPercent: Math.round(nextFuel),
                  },
                }));
                if (isElectricRide) {
                  onChargeEvWithSolar?.(Math.round(nextFuel));
                  triggerCashToast(-cost, cost > 0 ? `-₦${cost.toLocaleString()} EV Fast Charge` : `☀️ Solar Charged +${liters.toFixed(1)} kWh`);
                  if (cost > 0) {
                    appendFinanceLog({
                      title: `EV Solar Bay Charge (${liters.toFixed(1)} kWh @ ${liveStation?.brand || 'Solar Bay'})`,
                      amount: cost,
                      kind: 'DEBIT',
                      category: 'FUEL',
                    });
                  }
                  addFeedMessage(`⚡ EV CHARGE COMPLETE: Added +${liters.toFixed(1)} kWh (${Math.round(nextFuel)}%)${cost > 0 ? ` for ₦${cost.toLocaleString()}` : ' FREE via Solar Gen'}!`);
                } else {
                  triggerCashToast(-cost, `-₦${cost.toLocaleString()} Refueled ${liters.toFixed(1)}L`);
                  appendFinanceLog({
                    title: `Petrol Fill (${liters.toFixed(1)}L @ ${liveStation?.brand || 'Station'})`,
                    amount: cost,
                    kind: 'DEBIT',
                    category: 'FUEL',
                  });
                  addFeedMessage(`⛽ REFUEL COMPLETE: Added +${liters.toFixed(1)}L of fuel for ₦${cost.toLocaleString()}!`);
                }
                if (storyQuestStepRef.current === 'GAS_FILL' && onAdvanceStoryQuestRef.current) {
                  const res = onAdvanceStoryQuestRef.current('COMPLETE_GAS_FILL');
                  if (res.msg) addFeedMessage(res.msg);
                }
              }}
            />
          );
        })()}
      </ErrorBoundary>

      {/* 🔧 MECHANIC REPAIR & UPGRADE MODAL */}
      <ErrorBoundary fallbackTitle="Mechanic workshop hiccup" onRecover={() => setIsMechanicModalOpen(false)}>
        <MechanicServiceModal
          workshop={{
            id: parkedBay?.id || activeMechanicCompound?.id || 'mechanic-workshop',
            name:
              (walkInteractTarget?.type === 'MECHANIC' ? walkInteractTarget.name : undefined) ||
              parkedBay?.name ||
              activeMechanicCompound?.name ||
              'Baba Suwe Mechanic Yard',
            specialty:
              (walkInteractTarget?.type === 'MECHANIC' ? walkInteractTarget.data?.specialty : undefined) ||
              parkedBay?.specialty ||
              activeMechanicCompound?.specialty ||
              'Engine Overhaul & Custom Bodywork',
            mechanicName:
              (walkInteractTarget?.type === 'MECHANIC' ? walkInteractTarget.data?.mechanicName : undefined) ||
              parkedBay?.mechanicName ||
              activeMechanicCompound?.mechanicName,
          }}
          busId={gameState.bus?.id || 'KEKE_NAPEP'}
          busName={gameState.bus?.name || 'Vehicle'}
          bodyColorHex={busColorHex}
          stripeColorHex={busStripeColorHex}
          engineHeat={hudHeat}
          busComfort={hudComfort}
          busCondition={gameState.bus?.durability ?? 100}
          upgrades={
            gameState.bus?.upgrades || {
              dualRadiatorFan: false,
              offroadSuspension: false,
              roofMegaSpeakers: false,
              heavyBullBar: false,
              customUnderglow: false,
              musicalHorn: false,
            }
          }
          walletNaira={gameState.walletNaira}
          repairKitCount={repairKitCount}
          dayNumber={gameState.dayNumber || 1}
          maintenance={vehicleMaintenance[gameState.bus?.id || 'KEKE_NAPEP']}
          isOpen={isMechanicModalOpen}
          onClose={() => setIsMechanicModalOpen(false)}
          onBuyRepairKit={handleBuyRepairKit}
          onRepairAccidentPart={onRepairAccidentPart}
          onRepairAC={onRepairAC}
          onMonthlyService={onMonthlyEngineService}
          onReplaceEngine={onReplaceEngineLocal}
          hasHiddenStorageInstalled={Boolean(
            installedHiddenStorageVehicles[gameState.bus?.id || 'KEKE_NAPEP']
          )}
          vehicleStorageUsed={getVehicleStorageUsed(
            gameState.bus?.id || 'KEKE_NAPEP',
            vehicleHiddenStorage,
            vehicleStorageItems
          )}
          onInstallHiddenStorage={() =>
            onInstallVehicleHiddenStorage
              ? onInstallVehicleHiddenStorage(gameState.bus?.id || 'KEKE_NAPEP')
              : { ok: false, msg: 'Unavailable' }
          }
          streetHeat={streetHeat}
          onResprayVehicleClearHeat={onResprayVehicleClearHeat}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          ownedAutoParts={ownedAutoParts}
          accidentRepairTasks={accidentRepairTasks}
          mechanicRepairJobs={mechanicRepairJobs}
          portStoredVehicles={portStoredVehicles}
          hasIslandDealership={Boolean(islandDealership && islandDealership.ownership !== 'NONE')}
          onBuyAutoPartLocal={onBuyAutoPartLocal}
          onStartMechanicWeekRepair={onStartMechanicWeekRepair}
          onClaimMechanicVehicle={onClaimMechanicVehicle}
          onServiceApplied={({
            newHeat,
            newComfort,
            newCondition,
            newUpgrades,
            newBodyColorHex,
            newStripeColorHex,
            costNaira,
            serviceName,
          }) => {
            const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 0;
            const safeNewHeat =
              newHeat !== undefined && Number.isFinite(newHeat) ? Math.max(0, Math.min(120, newHeat)) : undefined;
            const safeNewComfort =
              newComfort !== undefined && Number.isFinite(newComfort)
                ? Math.max(0, Math.min(100, newComfort))
                : undefined;
            const safeNewCondition =
              newCondition !== undefined && Number.isFinite(newCondition)
                ? Math.max(0, Math.round(newCondition))
                : undefined;

            if (safeNewHeat !== undefined) {
              simRef.current.heat = safeNewHeat;
              setHudHeat(safeNewHeat);
            }
            if (safeNewComfort !== undefined) {
              simRef.current.comfort = safeNewComfort;
              setHudComfort(safeNewComfort);
            }
            if (safeNewCondition !== undefined) {
              simRef.current.health = safeNewCondition;
              setHudHealth(safeNewCondition);
              smokeWarnedRef.current = safeNewCondition <= 30;
            }
            const defaultUpgrades = {
              dualRadiatorFan: false,
              offroadSuspension: false,
              roofMegaSpeakers: false,
              heavyBullBar: false,
              customUnderglow: false,
              musicalHorn: false,
            };
            if (newUpgrades) {
              simRef.current.busUpgrades = {
                ...defaultUpgrades,
                ...(simRef.current.busUpgrades || {}),
                ...newUpgrades,
              };
            }
            const nextBodyColor = newBodyColorHex || busColorHex;
            const nextStripeColor = newStripeColorHex || busStripeColorHex;
            if (newBodyColorHex !== undefined || newStripeColorHex !== undefined) {
              engineRef.current?.setVehicleAppearance(nextBodyColor, nextStripeColor);
            }
            fuelAndRepairsCostRef.current += safeCost;
            const snap = gameStateRef.current;
            const currentWallet = Number.isFinite(snap.walletNaira) ? snap.walletNaira : 0;
            const nextWallet = Math.max(0, currentWallet - safeCost);
            const snapUpgrades = { ...defaultUpgrades, ...(snap.bus?.upgrades || {}) };
            const nextUpgrades = newUpgrades ? { ...snapUpgrades, ...newUpgrades } : snapUpgrades;
            const nextDurability =
              safeNewCondition !== undefined
                ? safeNewCondition
                : Number.isFinite(snap.bus?.durability)
                ? snap.bus.durability
                : 100;
            gameStateRef.current = {
              ...snap,
              walletNaira: nextWallet,
              bus: {
                ...snap.bus,
                heat: safeNewHeat !== undefined ? safeNewHeat : snap.bus.heat,
                comfortMeter: safeNewComfort !== undefined ? safeNewComfort : snap.bus.comfortMeter,
                durability: nextDurability,
                upgrades: nextUpgrades,
              },
            };
            onUpdateSave?.({
              walletNaira: nextWallet,
              busUpgrades: nextUpgrades,
              busDurability: nextDurability,
              ...(newBodyColorHex !== undefined ? { busColorHex: newBodyColorHex } : {}),
              ...(newStripeColorHex !== undefined ? { busStripeColorHex: newStripeColorHex } : {}),
            });
            setGameState((prev) => {
              const prevWallet = Number.isFinite(prev.walletNaira) ? prev.walletNaira : 0;
              const pUpgrades = newUpgrades
                ? { ...defaultUpgrades, ...(prev.bus?.upgrades || {}), ...newUpgrades }
                : { ...defaultUpgrades, ...(prev.bus?.upgrades || {}) };
              const pDurability =
                safeNewCondition !== undefined
                  ? safeNewCondition
                  : Number.isFinite(prev.bus?.durability)
                  ? prev.bus.durability
                  : 100;
              return {
                ...prev,
                walletNaira: Math.max(0, prevWallet - safeCost),
                bus: {
                  ...prev.bus,
                  heat: safeNewHeat !== undefined ? safeNewHeat : prev.bus.heat,
                  comfortMeter: safeNewComfort !== undefined ? safeNewComfort : prev.bus.comfortMeter,
                  durability: pDurability,
                  upgrades: pUpgrades,
                },
              };
            });
            triggerCashToast(-safeCost, `-₦${safeCost.toLocaleString()} ${serviceName}`);
            addFeedMessage(`🔧 ${serviceName.toUpperCase()} COMPLETE for ₦${safeCost.toLocaleString()}!`);
          }}
          isStoryMechanicIntro={storyQuestStep === 'MECHANIC_INTRO'}
          onCompleteStoryMechanicIntro={() => {
            if (storyQuestStepRef.current === 'MECHANIC_INTRO' && onAdvanceStoryQuestRef.current) {
              const res = onAdvanceStoryQuestRef.current('COMPLETE_MECHANIC');
              if (res.msg) addFeedMessage(res.msg);
            }
          }}
        />
      </ErrorBoundary>

      {/* 📲 UMBRELLA LADY SIM REGISTRATION MODAL */}
      {isSimRegModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 pointer-events-auto">
          <div className="w-full max-w-md bg-stone-950 border-2 border-amber-400 rounded-2xl p-5 shadow-2xl space-y-4 text-stone-100">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <div className="text-[10px] font-mono font-black uppercase text-amber-400">
                  {nearbyPosUmbrella?.name || 'Aunty Nkechi SIM & POS Kiosk'}
                </div>
                <h3 className="text-base font-black font-['Bungee'] text-white">
                  📲 REGISTER NEW LAGOS SIM
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSimRegModalOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              &ldquo;Welcome back! Your old SIM deactivated while inside Kirikiri. Pick your carrier below to link your NIN, activate your{' '}
              <span className="text-amber-300 font-bold">Bonkia 3310</span>, and receive Brother Chinedu&apos;s{' '}
              <span className="text-emerald-400 font-bold">₦10,000 transfer</span> for fuel!&rdquo;
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(MOBILE_CARRIERS) as MobileCarrierId[]).map((cid) => {
                const c = MOBILE_CARRIERS[cid];
                const active = selectedSimCarrier === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setSelectedSimCarrier(cid)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      active
                        ? 'bg-amber-400/20 border-amber-400 text-white'
                        : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    <div className="text-xs font-black">{c.name}</div>
                    <div className="text-[10px] font-mono text-stone-400">{c.tagline}</div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoin();
                setIsSimRegModalOpen(false);
                if (onAdvanceStoryQuestRef.current) {
                  const res = onAdvanceStoryQuestRef.current('COMPLETE_SIM_UMBRELLA', {
                    carrierId: selectedSimCarrier,
                  });
                  if (res.msg) addFeedMessage(res.msg);
                }
              }}
              className="w-full py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-['Bungee'] text-xs shadow cursor-pointer"
            >
              ACTIVATE {MOBILE_CARRIERS[selectedSimCarrier].name.toUpperCase()} SIM + COLLECT ₦10,000
            </button>
          </div>
        </div>
      )}

      {/* Prominent Park Chairman Action Banner (Mainland ₦5k/wk & Island ₦15k/wk) */}
      {!hideDrivingHud && nearbyStoryPark && onAdvanceStoryQuest && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[155] w-[92vw] max-w-md bg-stone-950/95 border-2 border-amber-400/80 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3 pointer-events-auto">
          <div className="min-w-0">
            <div className="text-[10px] font-['Bungee'] text-amber-300 uppercase">
              {nearbyStoryPark.corridor === 'ISLAND' ? 'ISLAND PARK CHAIRMAN' : 'MAINLAND PARK CHAIRMAN'}
            </div>
            <div className="text-xs font-bold text-white truncate">{nearbyStoryPark.name}</div>
            <div className="text-[10.5px] text-stone-300">
              {nearbyStoryPark.corridor === 'ISLAND'
                ? 'Pay ₦15,000/week Island dues & meet Rasaki.'
                : 'Pay ₦5,000/week dues to unlock passengers.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const corridor = nearbyStoryPark.corridor;
              const action = corridor === 'ISLAND' ? 'COMPLETE_ISLAND_PARK' : 'COMPLETE_MAINLAND_PARK';
              const r = onAdvanceStoryQuest(action);
              addFeedMessage(r.msg);
              if (r.ok) {
                soundEngine.playCoin();
                nearbyStoryParkRef.current = null;
                setNearbyStoryPark(null);
                if (corridor === 'MAINLAND') {
                  setShowPassengerTutorialModal(true);
                } else {
                  setShowRasakiOfferModal(true);
                }
              }
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-['Bungee'] text-[10px] shrink-0 cursor-pointer"
          >
            {nearbyStoryPark.corridor === 'ISLAND' ? 'PAY ₦15,000/WK' : 'PAY ₦5,000/WK'}
          </button>
        </div>
      )}

      {/* Revisit Island Park to Hire Rasaki Later */}
      {!hideDrivingHud && !nearbyStoryPark && islandParkTicketExpiryDay > 0 && nearIslandParkForRasaki && !gameState.conductor.hasConductor && !showRasakiOfferModal && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[155] w-[92vw] max-w-md bg-stone-950/95 border-2 border-emerald-400/80 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3 pointer-events-auto">
          <div className="min-w-0">
            <div className="text-[10px] font-['Bungee'] text-emerald-300 uppercase">RASAKI IS WAITING</div>
            <div className="text-xs font-bold text-white truncate">{nearIslandParkForRasaki.name}</div>
            <div className="text-[10.5px] text-stone-300">Auto-shouts &amp; auto-collects fares (₦20,000/week).</div>
          </div>
          <button
            type="button"
            onClick={() => setShowRasakiOfferModal(true)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-['Bungee'] text-[10px] shrink-0 cursor-pointer"
          >
            MEET RASAKI
          </button>
        </div>
      )}

      {/* Passenger Unlock Tutorial Pop-up Guide */}
      {showPassengerTutorialModal && (
        <div className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-stone-950 border-2 border-emerald-400/80 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="text-[10px] font-mono font-black uppercase text-emerald-300">
                  MAINLAND PASSENGERS UNLOCKED!
                </div>
                <h2 className="text-lg font-['Bungee'] text-white">HOW TO PICK UP PASSENGERS</h2>
                <p className="text-xs text-stone-300">
                  {mainlandParkTicketExpiryDay > 0
                    ? `You paid the Mainland Park Chairman (₦5,000/wk · valid until Day ${mainlandParkTicketExpiryDay}). Follow these steps to start earning:`
                    : 'You paid the Mainland Park Chairman (₦5,000/week). Follow these steps to start earning:'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPassengerTutorialModal(false);
                  onAdvanceStoryQuest?.('DISMISS_PASSENGER_TUTORIAL');
                }}
                aria-label="Close passenger guide"
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-stone-200 bg-stone-900/90 border border-stone-800 rounded-2xl p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-black text-emerald-400">1.</span>
                <span>Pull up smoothly to any Mainland bus stop. Keke loads automatically; on buses, open the door (<strong>O</strong>).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-black text-amber-400">2.</span>
                <span>Tap <strong>Shout</strong> to call passengers faster and fill seats quicker.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-black text-sky-400">3.</span>
                <span>Tap <strong>Collect Fares</strong> (or key <strong>C</strong>) to collect money and balance change float.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-black text-rose-400">4.</span>
                <span>
                  Hustle to save <strong>₦200,000</strong> for your Danfo bus down payment — or visit your <strong>Bank Hall</strong> for a <strong>₦75,000 starter loan</strong> (repay ₦200,000 due to bad credit).
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowPassengerTutorialModal(false);
                onAdvanceStoryQuest?.('DISMISS_PASSENGER_TUTORIAL');
              }}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-[0.99] text-stone-950 font-['Bungee'] text-xs shadow cursor-pointer"
            >
              GOT IT — START HUSTLING!
            </button>
          </div>
        </div>
      )}

      {/* Rasaki Conductor Offer Modal (Island Park) */}
      {showRasakiOfferModal && (
        <div className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-stone-950 border-2 border-amber-400/85 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/60 flex items-center justify-center text-2xl shrink-0">
                🧑🏾‍🦱
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-mono font-black uppercase text-amber-300">
                  ISLAND MOTOR PARK · CONDUCTOR
                </div>
                <h2 className="text-lg font-['Bungee'] text-white">MEET RASAKI</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  const r = onAdvanceStoryQuest?.('DEFER_RASAKI');
                  if (r) addFeedMessage(r.msg);
                  setShowRasakiOfferModal(false);
                }}
                aria-label="Meet Rasaki later"
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed bg-stone-900 border border-stone-800 rounded-2xl p-3.5">
              &ldquo;Oga boss, abeg give me work! Make me your conductor for <strong className="text-emerald-300">₦20,000/week</strong>.
              I go <strong className="text-amber-300">auto-shout</strong> every stop to pull passengers fast and{' '}
              <strong className="text-sky-300">auto-collect all fares</strong> for you while you focus on driving!&rdquo;
            </p>
            <div className="text-[11px] font-mono text-stone-400">
              {islandParkTicketExpiryDay > 0
                ? `Island Park permit active until Day ${islandParkTicketExpiryDay} (₦15,000/week).`
                : 'You can hire Rasaki now or meet him back at Island Park anytime.'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const r = onAdvanceStoryQuest?.('ACCEPT_RASAKI');
                  if (r) {
                    addFeedMessage(r.msg);
                    if (r.ok) {
                      setShowRasakiOfferModal(false);
                    }
                  }
                }}
                className="min-h-[46px] py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-[0.99] text-stone-950 font-['Bungee'] text-xs shadow cursor-pointer"
              >
                HIRE RASAKI (₦20K/WK)
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = onAdvanceStoryQuest?.('DEFER_RASAKI');
                  if (r) addFeedMessage(r.msg);
                  setShowRasakiOfferModal(false);
                }}
                className="min-h-[46px] py-3 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 font-['Bungee'] text-xs cursor-pointer"
              >
                MEET HIM LATER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* On-Foot Interaction Prompt (Positioned cleanly above Walk Action Bar, never overlapping Top HUD/Waybill) */}
      {!hideDrivingHud && isSteppedDown && !activeNpc && !walkInteractTarget && (() => {
        const nearG = (gameState.gasStations || []).find((g) => Math.abs(g.distanceMarkerMeters - currentDist) <= 22);
        if (nearG) {
          return (
            <div className="absolute bottom-[112px] left-1/2 -translate-x-1/2 z-40 bg-stone-950/92 border border-emerald-400/80 rounded-xl px-2.5 py-1.5 shadow-xl flex items-center gap-2 pointer-events-auto max-w-[84vw]">
              <span className="text-sm">{isElectricRide ? '⚡' : '⛽'}</span>
              <div className="min-w-0">
                <div className="text-[9px] font-mono font-black text-emerald-400 truncate">
                  {isElectricRide ? 'EV BAY' : 'STATION'}: {nearG.name}
                </div>
                <div className="text-[10px] text-white font-semibold truncate">
                  {[
                    isElectricRide ? 'Charge Solar / grid' : 'Fuel Bay',
                    nearG.hasGasRefill ? '🔥 Gas' : '',
                    nearG.hasSupermarket ? '🛒 Supermarket' : '',
                    nearG.hasCarWash ? '🚿 Car Wash' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
              <button
                onClick={() => setIsGasModalOpen(true)}
                className="px-2.5 py-1 bg-emerald-400 text-stone-950 font-black text-[10px] rounded-lg active:scale-95 shadow-md shrink-0 cursor-pointer"
              >
                {isElectricRide ? 'OPEN BAY' : 'STATION BAY'}
              </button>
            </div>
          );
        }
        return null;
      })()}

      {/* ═══════ PORTRAIT MODE: SIDE MIRRORS & TOP-RIGHT MINI-MAP HANDLED IN PORTRAIT TOP HUD ═══════ */}





        {showEmoteBar && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-50 pointer-events-auto bg-slate-950/92 border border-amber-400/50 rounded-2xl px-2.5 py-1.5 shadow-2xl flex items-center gap-1.5 flex-wrap justify-center max-w-[94vw]"
          >
            <button
              type="button"
              onClick={() => {
                const ok = onSprayCash ? onSprayCash(5000, streetTelemetry?.currentStreetName || 'Lagos Street') : false;
                if (ok) {
                  soundEngine.playCoin();
                  setFloatingViralFx({ id: Date.now(), text: '💸💸 SPRAYED ₦5,000! OMO!! 💸💸', isCash: true });
                  window.setTimeout(() => setFloatingViralFx(null), 2600);
                }
              }}
              className="px-2.5 py-1 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[10px] cursor-pointer shadow"
            >
              💸 Spray ₦5k
            </button>
            {[
              { emoji: '💃', label: 'Shaku Dance' },
              { emoji: '🙌', label: 'Omo!!' },
              { emoji: '🙏', label: 'Beg Officer' },
              { emoji: '🔥', label: 'Flex' },
            ].map((em) => (
              <button
                key={em.label}
                type="button"
                onClick={() => {
                  soundEngine.playHorn(false);
                  setFloatingViralFx({ id: Date.now(), text: `${em.emoji} ${em.label.toUpperCase()}!` });
                  window.setTimeout(() => setFloatingViralFx(null), 2200);
                }}
                className="px-2 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] cursor-pointer"
              >
                {em.emoji} {em.label}
              </button>
            ))}
          </div>
        )}

        {floatingViralFx && (
          <div className="pointer-events-none fixed inset-x-0 top-24 z-[120] flex flex-col items-center gap-1 animate-bounce">
            <div
              className={`px-4 py-1.5 rounded-full font-black text-xs shadow-2xl border ${
                floatingViralFx.isCash
                  ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                  : 'bg-fuchsia-600 text-white border-fuchsia-300'
              }`}
            >
              {floatingViralFx.text}
            </div>
            {floatingViralFx.isCash && (
              <div className="text-lg tracking-widest">💵 💸 💵 💸 💵</div>
            )}
          </div>
        )}

      {/* ═══════ PORTRAIT RIGHT-HAND COLUMN (MINI-MAP TOP + ACTION RAIL + TELEMETRY + PEDALS) ═══════ */}
      {!hideDrivingHud && !isSteppedDown && !isBoutiqueOpen && cameraMode !== 'DRONE' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="absolute inset-x-0 top-[max(44px,calc(env(safe-area-inset-top,4px)+42px))] bottom-[max(10px,env(safe-area-inset-bottom,10px))] z-50 pointer-events-none px-2"
        >
          <div className="max-w-[520px] mx-auto w-full h-full flex flex-col items-end justify-between gap-2">
            {/* Top-Right: Compact Circular Tactical Lagos GPS Radar Mini-Map */}
            {!isDashHidden ? (
              <div className="relative shrink-0 pointer-events-auto">
                <div
                  onClick={onOpenMap}
                  className={`relative w-[80px] h-[80px] sm:w-[90px] sm:h-[90px] rounded-full overflow-hidden bg-stone-950/95 border-2 shadow-[0_8px_20px_rgba(0,0,0,0.85)] cursor-pointer active:scale-[0.97] transition-all ${
                    lastwaChase
                      ? 'border-rose-500/90 ring-1 ring-rose-400/50'
                      : activeGpsTarget
                      ? 'border-cyan-400/80 ring-1 ring-cyan-400/35'
                      : 'border-amber-400/55 ring-1 ring-white/10'
                  }`}
                  title="Lagos GPS Radar (Tap for Full Map)"
                >
                  <canvas
                    ref={miniMapCanvasRef}
                    width={240}
                    height={240}
                    className="w-full h-full object-cover block"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_12px_rgba(0,0,0,0.45)]" />
                  <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 rounded-full bg-stone-950/85 text-[7px] font-mono font-black text-amber-300 tabular-nums">
                    {Math.round(currentDist)}m
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMiniMapZoom((z) => (z === 'CLOSE' ? 'WIDE' : 'CLOSE'));
                  }}
                  className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-stone-900 border border-white/20 hover:bg-stone-800 text-[7px] font-mono font-black text-cyan-300 leading-none shadow cursor-pointer"
                  title="Toggle Radar Range (1x / 0.6x)"
                >
                  {miniMapZoom === 'WIDE' ? '0.6x' : '1x'}
                </button>
              </div>
            ) : (
              <div />
            )}

            {/* Bottom-Right Aligned Cluster: Vertical Action Rail + Telemetry Card + D/R + BRAKE/GAS */}
            {!(coopActive && coopRole === 'CONDUCTOR') && (
              <div className="flex flex-col items-end gap-1.5 min-h-0 flex-1 justify-end">
                {!isDashHidden && (
                <>
                {/* Compact Driving Rail (Shout, Horn, Exit + Collapsible Car Actions Menu) */}
                <div className="relative flex items-end gap-1.5">
                  {showCarActionsMenu && (
                    <div className="pointer-events-auto w-44 rounded-2xl bg-stone-950/95 border border-white/15 shadow-2xl p-2 space-y-1.5 animate-in fade-in slide-in-from-right-2 duration-150">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[9.5px] font-mono font-black uppercase tracking-wider text-amber-300">
                          Vehicle Controls
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowCarActionsMenu(false)}
                          className="p-0.5 rounded text-stone-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            toggleEngine();
                            setShowCarActionsMenu(false);
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            isEngineRunning
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-amber-400 text-stone-950'
                          }`}
                        >
                          <KeyRound className="w-3 h-3 shrink-0" />
                          <span>{isEngineRunning ? 'Engine ON' : 'Start'}</span>
                        </button>
                        {!isKekeRide && (
                          <>
                            <button
                              type="button"
                              onClick={toggleDoorLock}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                doorLocked
                                  ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              }`}
                            >
                              {doorLocked ? <Lock className="w-3 h-3 shrink-0" /> : <Unlock className="w-3 h-3 shrink-0" />}
                              <span>{doorLocked ? 'Unlock' : 'Lock'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={toggleDoor}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                doorLocked
                                  ? 'bg-white/5 text-stone-500 cursor-not-allowed'
                                  : doorState === 'OPEN'
                                    ? 'bg-amber-400 text-stone-950'
                                    : 'bg-white/5 text-stone-200 hover:bg-white/10'
                              }`}
                            >
                              {doorState === 'OPEN' ? <DoorOpen className="w-3 h-3 shrink-0" /> : <DoorClosed className="w-3 h-3 shrink-0" />}
                              <span>{doorState === 'OPEN' ? 'Close Door' : 'Door'}</span>
                            </button>
                          </>
                        )}
                        {!isKekeRide && (
                          <button
                            type="button"
                            onClick={toggleBoot}
                            className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                              bootState === 'OPEN'
                                ? 'bg-emerald-400 text-stone-950'
                                : 'bg-white/5 text-stone-200 hover:bg-white/10'
                            }`}
                          >
                            <Luggage className="w-3 h-3 shrink-0" />
                            <span>{bootState === 'OPEN' ? 'Close Boot' : 'Boot'}</span>
                          </button>
                        )}
                        <button type="button" onClick={() => { triggerConductorShout(); onConductorAction('CALLING'); }} className="px-2 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                          <Megaphone className="w-3 h-3 shrink-0" /><span>Shout</span>
                        </button>
                        <button type="button" onClick={triggerOvertakeBoost} className="px-2 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                          <Zap className="w-3 h-3 shrink-0" /><span>Boost ({gameState.boostCanisters ?? 0})</span>
                        </button>
                        <button type="button" onClick={() => setShowRearMirrorToggle((v) => !v)} className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${showRearMirrorToggle ? 'bg-sky-400 text-stone-950' : 'bg-white/5 hover:bg-white/10 text-stone-200'}`}>
                          <span>🪞</span><span>{showRearMirrorToggle ? 'Mirror ON' : 'Mirror (R)'}</span>
                        </button>
                        {onCreatePikpokPost && (
                          <button type="button" onClick={() => { const snapUrl = engineRef.current?.captureSnapshotDataUrl?.() || undefined; onCreatePikpokPost(`Cruising ${roadLabel || 'Lagos'} #LagosExpress`, snapUrl); soundEngine.playCoin(); addFeedMessage('📸 PikPok Snap posted!'); }} className="px-2 py-1.5 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-500/25 text-fuchsia-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                            <span>📸</span><span>Snap</span>
                          </button>
                        )}
                        <button type="button" onClick={() => { setShowCarActionsMenu(false); setShowEmoteBar((v) => !v); }} className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                          <span>💃</span><span>Emote</span>
                        </button>
                        <button
                          type="button"
                          onClick={cycleCameraMode}
                          className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Camera className="w-3 h-3 shrink-0" />
                          <span>Cam</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleRadio}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            isRadioOn
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-white/5 text-stone-200 hover:bg-white/10'
                          }`}
                        >
                          <Radio className="w-3 h-3 shrink-0" />
                          <span>{isRadioOn ? 'FM ON' : 'Radio'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={toggleAudioMute}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            isAudioMuted
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                              : 'bg-white/5 text-stone-200 hover:bg-white/10'
                          }`}
                        >
                          {isAudioMuted ? <VolumeX className="w-3 h-3 shrink-0" /> : <Volume2 className="w-3 h-3 shrink-0" />}
                          <span>{isAudioMuted ? 'Muted' : 'Audio'}</span>
                        </button>
                      </div>
                      <div className="pt-1 mt-1 border-t border-white/10 text-[9px] font-mono text-stone-400 flex items-center justify-between gap-1 px-1">
                        <span className="truncate">{roadLabel}</span>
                        <span className="shrink-0 tabular-nums">ODO {hudMileageKm.toFixed(1)}km</span>
                      </div>
                    </div>
                  )}

                  <div className="pointer-events-auto w-9 rounded-xl bg-stone-950/75 backdrop-blur-sm border border-white/15 shadow-xl py-1 flex flex-col items-center gap-0.5 shrink-0">
                    {/* 1. Vehicle Horn */}
                    <button
                      type="button"
                      onClick={handleHorn}
                      className="w-7 h-7 rounded-lg text-amber-300 hover:bg-amber-400/20 active:bg-amber-400 active:text-stone-950 flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer"
                      title={isKekeRide ? 'Keke Horn (Space)' : 'Danfo Air Horn (Space)'}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                        <path d="M3 10v4a1 1 0 0 0 1 1h3l7 4V5L7 9H4a1 1 0 0 0-1 1z" />
                        <path d="M17.5 8.5a5 5 0 0 1 0 7" />
                      </svg>
                      <span className="text-[6.5px] font-bold leading-none mt-0.5">Horn</span>
                    </button>

                    {/* 2. Step Out / Exit */}
                    <button
                      type="button"
                      onClick={toggleStepDown}
                      className="w-7 h-7 rounded-lg text-stone-200 hover:bg-white/10 flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer"
                      title="Step Out of Vehicle (F)"
                    >
                      <Footprints className="w-3 h-3" />
                      <span className="text-[6.5px] font-bold leading-none mt-0.5">Exit</span>
                    </button>

                    {/* 3. Phone (EyeOS) */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onOpenPhone(); }}
                      className="relative w-7 h-7 rounded-lg text-violet-300 hover:bg-white/10 flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer"
                      title="Open EyeOS Smartphone (P)"
                    >
                      <Smartphone className="w-3 h-3" />
                      <span className="text-[6.5px] font-bold leading-none mt-0.5">Phone</span>
                      {unreadMessagesCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-rose-500 text-white text-[7px] font-black flex items-center justify-center">{unreadMessagesCount}</span>
                      )}
                    </button>

                    {/* 4. More / Car Controls */}
                    <button
                      type="button"
                      onClick={() => setShowCarActionsMenu((v) => !v)}
                      className={`w-7 h-7 rounded-lg flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer ${
                        showCarActionsMenu ? 'bg-amber-400 text-stone-950' : 'text-stone-200 hover:bg-white/10'
                      }`}
                      title="More (Shout, Boost, Cam, Rear Mirror, Doors, ODO)"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                      <span className="text-[6.5px] font-bold leading-none mt-0.5">More</span>
                    </button>
                  </div>
                </div>

                {/* Prominent Engine Start Pill when Engine is OFF */}
                {!isEngineRunning && hudFuel > 0 && hudHealth > 0 && (
                  <button
                    type="button"
                    onClick={toggleEngine}
                    className="pointer-events-auto h-7 px-2.5 rounded-full bg-amber-400 hover:bg-amber-300 border border-amber-200 text-stone-950 text-[10px] font-black shadow-lg flex items-center gap-1 active:scale-95 transition-transform animate-pulse cursor-pointer shrink-0"
                    title="Crank Ignition & Start Engine (K)"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>START ENGINE</span>
                  </button>
                )}

                {hudHealth <= 0 && repairKitCount > 0 && (
                  <button
                    type="button"
                    onClick={handleUseRepairKit}
                    className="pointer-events-auto h-7 px-2.5 rounded-full bg-sky-400 hover:bg-sky-300 border border-sky-200 text-stone-950 text-[10px] font-black shadow-lg flex items-center gap-1 active:scale-95 transition-transform animate-pulse cursor-pointer shrink-0"
                    title={`Use 1 Roadside Repair Kit (+${REPAIR_KIT_REPAIR_PERCENT}% Health)`}
                  >
                    <span>🧰 REPAIR +{REPAIR_KIT_REPAIR_PERCENT}% ({repairKitCount})</span>
                  </button>
                )}

                {/* Minimalist Translucent Speedometer Strip */}
                <div className="pointer-events-auto rounded-full bg-stone-950/65 backdrop-blur-sm border border-white/15 px-2.5 py-1 shadow-lg flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSpeedLimiterOn((v) => !v)}
                    title={`Speed Limiter (${speedLimiterOn ? 'ON' : 'OFF'}): ${currentRoadSpeedLimit} km/h`}
                    className={`px-1.5 py-0.5 rounded-full border text-[8px] font-black tabular-nums cursor-pointer ${
                      hudSpeed > currentRoadSpeedLimit ? 'bg-rose-500/30 border-rose-400 text-rose-200 animate-pulse' : speedLimiterOn ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-white/10 border-white/20 text-stone-200'
                    }`}
                  >
                    {currentRoadSpeedLimit}{speedLimiterOn ? 'L' : ''}
                  </button>
                  <span className={`text-xs font-black tabular-nums ${hudSpeed > currentRoadSpeedLimit ? 'text-rose-400' : 'text-white'}`}>
                    {hudSpeed} <span className="text-[8px] font-semibold text-stone-300">km/h</span>
                  </span>
                  <span className={`text-[9px] font-mono font-bold tabular-nums ${hudFuel < 20 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'}`}>
                    {isElectricRide ? '🔋' : '⛽'}{hudFuel}%
                  </span>
                  <span className={`text-[9px] font-mono font-bold tabular-nums ${hudHealth <= 30 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'}`}>
                    🛠️{hudHealth}%
                  </span>
                </div>

                </>
                )}
                {/* Clean Drive (D) / Reverse (R) Gear Toggle above Pedals */}
                <div className="pointer-events-auto bg-stone-950/90 border border-white/20 rounded-full p-0.5 flex items-center gap-0.5 shadow-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => selectDriveOrReverseGear('D')}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider transition-all cursor-pointer ${
                      gear !== 'R'
                        ? 'bg-emerald-400 text-stone-950 shadow'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    D
                  </button>
                  <button
                    type="button"
                    onClick={() => selectDriveOrReverseGear('R')}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider transition-all cursor-pointer ${
                      gear === 'R'
                        ? 'bg-rose-500 text-white shadow'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    R
                  </button>
                </div>

                {/* Separate BRAKE and GAS (or REV in R) Pedals */}
                <div className="pointer-events-auto flex items-end gap-2 shrink-0">
                  {/* BRAKE Pedal */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                      inputsRef.current.gas = false;
                      setIsGasPressed(false);
                      inputsRef.current.brake = true;
                      setIsBrakePressed(true);
                      if (simRef.current.speed > 5) {
                        soundEngine.playAirBrakeHiss();
                      }
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                      inputsRef.current.brake = false;
                      setIsBrakePressed(false);
                    }}
                    onPointerCancel={(e) => {
                      e.stopPropagation();
                      inputsRef.current.brake = false;
                      setIsBrakePressed(false);
                    }}
                    className={`w-[56px] min-[400px]:w-[64px] sm:w-[74px] h-[72px] sm:h-[86px] rounded-xl flex flex-col items-center justify-end pb-2 px-1 select-none touch-none transition-all cursor-pointer border-2 shadow-xl ${
                      isBrakePressed
                        ? 'bg-rose-600/95 border-rose-200 scale-95 shadow-[0_0_20px_rgba(244,63,94,0.85)]'
                        : 'bg-rose-950/70 backdrop-blur-xs border-rose-400/75 hover:bg-rose-900/90'
                    }`}
                  >
                    <span className="text-[11px] font-black tracking-wider text-white pointer-events-none">
                      BRAKE
                    </span>
                  </button>

                  {/* GAS / REV Pedal */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      soundEngine.unlockAudio();
                      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                      if (simRef.current.fuel <= 0) {
                        soundEngine.playStarterDeadClick();
                        addFeedMessage(
                          isElectricRide
                            ? '🔋 BATTERY 0%! Charge via EV Solar Gen or pull into an EV Solar Bay!'
                            : '⛽ OUT OF FUEL! Tank is empty (0%). Walk to a Fuel Station to refuel!'
                        );
                        return;
                      }
                      if (simRef.current.health <= 0) {
                        soundEngine.playStarterDeadClick();
                        addFeedMessage('🔧 ENGINE DEAD (0% Health)! Visit a Mechanic Yard to repair!');
                        return;
                      }
                      if (!inputsRef.current.isEngineRunning) {
                        soundEngine.playStarterDeadClick();
                        addFeedMessage('🔑 ENGINE IS OFF! Tap START ENGINE (or press K) first!');
                        return;
                      }
                      if (inputsRef.current.gear === 'N' || inputsRef.current.gear === 'P') {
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
                    className={`w-[56px] min-[400px]:w-[64px] sm:w-[74px] h-[90px] sm:h-[104px] rounded-xl flex flex-col items-center justify-end pb-2 px-1 select-none touch-none transition-all cursor-pointer border-2 shadow-xl ${
                      gear === 'R'
                        ? isGasPressed
                          ? 'bg-amber-500 border-amber-200 scale-95 shadow-[0_0_20px_rgba(245,158,11,0.9)]'
                          : 'bg-amber-950/88 border-amber-400/80 hover:bg-amber-900/85'
                        : isGasPressed
                        ? 'bg-emerald-500/95 border-emerald-200 scale-95 shadow-[0_0_20px_rgba(16,185,129,0.9)]'
                        : 'bg-emerald-950/70 backdrop-blur-xs border-emerald-400/75 hover:bg-emerald-900/85'
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs font-black tracking-wider text-white pointer-events-none">
                      {gear === 'R' ? 'REV' : 'GAS'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Slim Camera + Audio Pill + AI Pilot Badge in Conductor Co-Op Mode */}
            {!isDashHidden && coopActive && coopRole === 'CONDUCTOR' && (
              <div className="pointer-events-auto flex flex-col items-end gap-1.5 mb-auto">
                <div className="flex items-center gap-1.5 rounded-xl bg-stone-950/92 border border-white/15 px-2 py-1 shadow-xl">
                  <button
                    type="button"
                    onClick={cycleCameraMode}
                    className="w-7 h-7 rounded-lg text-stone-200 hover:bg-white/10 flex items-center justify-center cursor-pointer"
                    title="Switch Camera Angle (V)"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPhone();
                    }}
                    className="relative w-7 h-7 rounded-lg bg-violet-300 hover:bg-violet-200 text-stone-950 flex items-center justify-center cursor-pointer"
                    title="Open Lagos Smartphone & Bank App (P)"
                  >
                    <Smartphone className="w-4 h-4" />
                    {unreadMessagesCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] font-black flex items-center justify-center">
                        {unreadMessagesCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleAudioMute}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                      isAudioMuted ? 'text-rose-400 bg-rose-950/50' : 'text-stone-200 hover:bg-white/10'
                    }`}
                    title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
                  >
                    {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <div className="px-2.5 py-1 rounded-xl bg-stone-950/92 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-300 shadow-lg">
                  AI Driver Pilot · {hudSpeed} km/h
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ UNIFIED WALK MODE RIGHT-HAND COLUMN (MINI-MAP + SLIM ACTION RAIL + GET IN BUTTON) ═══════ */}
      {!hideDrivingHud && isSteppedDown && !isBoutiqueOpen && !activeEyeGym && !trainRideHud && !aiTransitRideHud && cameraMode !== 'DRONE' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="absolute inset-x-0 top-[max(44px,calc(env(safe-area-inset-top,4px)+42px))] bottom-[max(10px,env(safe-area-inset-bottom,10px))] z-50 pointer-events-none px-2"
        >
          <div className="max-w-[520px] mx-auto w-full h-full flex flex-col items-end justify-between gap-2">
            {/* Top-Right: Compact Circular Walk Mode GPS Radar Mini-Map */}
            {!isDashHidden ? (
              <div className="relative shrink-0 pointer-events-auto">
                <div
                  onClick={onOpenMap}
                  className={`relative w-[80px] h-[80px] sm:w-[90px] sm:h-[90px] rounded-full overflow-hidden bg-stone-950/95 border-2 shadow-[0_8px_20px_rgba(0,0,0,0.85)] cursor-pointer active:scale-[0.97] transition-all ${
                    activeGpsTarget
                      ? 'border-cyan-400/85 ring-1 ring-cyan-400/35'
                      : 'border-emerald-400/60 ring-1 ring-white/10'
                  }`}
                  title="Lagos GPS Radar (Tap for Full Map)"
                >
                  <canvas
                    ref={miniMapCanvasRef}
                    width={240}
                    height={240}
                    className="w-full h-full object-cover block"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_12px_rgba(0,0,0,0.45)]" />
                  <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 rounded-full bg-stone-950/85 text-[7px] font-mono font-black text-emerald-300 tabular-nums">
                    {Math.round(currentDist)}m
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMiniMapZoom((z) => (z === 'CLOSE' ? 'WIDE' : 'CLOSE'));
                  }}
                  className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-stone-900 border border-white/20 hover:bg-stone-800 text-[7px] font-mono font-black text-emerald-300 leading-none shadow cursor-pointer"
                  title="Toggle Radar Range (1x / 0.6x)"
                >
                  {miniMapZoom === 'WIDE' ? '0.6x' : '1x'}
                </button>
              </div>
            ) : (
              <div />
            )}

            {/* Bottom-Right: Compact Walk Action Rail (Shout, Phone, Car Actions Menu) + Primary Enter CTA */}
            {!isDashHidden && (
              <div className="flex flex-col items-end gap-1.5 min-h-0 flex-1 justify-end">
                <div className="relative flex items-end gap-1.5">
                  {showCarActionsMenu && (
                    <div className="pointer-events-auto w-44 rounded-2xl bg-stone-950/95 border border-white/15 shadow-2xl p-2 space-y-1.5 animate-in fade-in slide-in-from-right-2 duration-150">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[9.5px] font-mono font-black uppercase tracking-wider text-amber-300">
                          {isKekeRide ? 'Keke Actions' : 'Car Actions'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowCarActionsMenu(false)}
                          className="p-0.5 rounded text-stone-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (engineRef.current) {
                              lookRef.current.yaw = engineRef.current.getYawOffsetToBus();
                              lookRef.current.pitch = -0.04;
                            } else {
                              lookRef.current.yaw = 0;
                              lookRef.current.pitch = -0.04;
                            }
                            addFeedMessage(
                              isKekeRide ? '🎯 Facing your parked Keke!' : '🎯 Facing your parked vehicle!'
                            );
                            setShowCarActionsMenu(false);
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Car className="w-3 h-3 shrink-0" />
                          <span>Face {isKekeRide ? 'Keke' : 'Bus'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={cycleCameraMode}
                          className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Camera className="w-3 h-3 shrink-0" />
                          <span>{walkCameraMode === 'EYES' ? 'Eyes' : walkCameraMode === 'ABOVE' ? 'Top' : 'Cam'}</span>
                        </button>
                        {!isKekeRide && (
                          <>
                            <button
                              type="button"
                              onClick={toggleDoorLock}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                doorLocked
                                  ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              }`}
                            >
                              {doorLocked ? <Lock className="w-3 h-3 shrink-0" /> : <Unlock className="w-3 h-3 shrink-0" />}
                              <span>{doorLocked ? 'Unlock' : 'Lock'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={toggleDoor}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                doorLocked
                                  ? 'bg-white/5 text-stone-500 cursor-not-allowed'
                                  : doorState === 'OPEN'
                                    ? 'bg-amber-400 text-stone-950'
                                    : 'bg-white/5 text-stone-200 hover:bg-white/10'
                              }`}
                            >
                              {doorState === 'OPEN' ? <DoorOpen className="w-3 h-3 shrink-0" /> : <DoorClosed className="w-3 h-3 shrink-0" />}
                              <span>{doorState === 'OPEN' ? 'Close Door' : 'Door'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={toggleBoot}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                bootState === 'OPEN'
                                  ? 'bg-emerald-400 text-stone-950'
                                  : 'bg-white/5 text-stone-200 hover:bg-white/10'
                              }`}
                            >
                              <Luggage className="w-3 h-3 shrink-0" />
                              <span>{bootState === 'OPEN' ? 'Close Boot' : 'Boot'}</span>
                            </button>
                          </>
                        )}
                        {repairKitCount > 0 && hudHealth < 100 && (
                          <button
                            type="button"
                            onClick={() => {
                              handleUseRepairKit();
                              setShowCarActionsMenu(false);
                            }}
                            className="col-span-2 px-2 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Wrench className="w-3 h-3 shrink-0" />
                            <span>Repair +{REPAIR_KIT_REPAIR_PERCENT}% ({repairKitCount})</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleToggleRadio}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            isRadioOn
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-white/5 text-stone-200 hover:bg-white/10'
                          }`}
                        >
                          <Radio className="w-3 h-3 shrink-0" />
                          <span>{isRadioOn ? 'FM ON' : 'Radio'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={toggleAudioMute}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            isAudioMuted
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                              : 'bg-white/5 text-stone-200 hover:bg-white/10'
                          }`}
                        >
                          {isAudioMuted ? <VolumeX className="w-3 h-3 shrink-0" /> : <Volume2 className="w-3 h-3 shrink-0" />}
                          <span>{isAudioMuted ? 'Muted' : 'Audio'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pointer-events-auto w-9 rounded-xl bg-stone-950/92 border border-white/15 shadow-2xl py-1 flex flex-col items-center gap-0.5 shrink-0">
                    {/* Shout for Passengers on Foot */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerConductorShout();
                        onConductorAction('CALLING');
                      }}
                      className="w-7 h-7 rounded-lg bg-amber-400/90 hover:bg-amber-300 text-stone-950 flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer shadow"
                      title="Shout for Passengers (Q)"
                    >
                      <Megaphone className="w-3 h-3" />
                      <span className="text-[6.5px] font-black leading-none mt-0.5">Shout</span>
                    </button>

                    {/* Open Smartphone on Foot */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPhone();
                      }}
                      className="relative w-7 h-7 rounded-lg bg-violet-300/95 hover:bg-violet-200 text-stone-950 flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer shadow"
                      title="Open Lagos Smartphone & Bank App (P)"
                    >
                      <Smartphone className="w-3 h-3 stroke-[2.25]" />
                      <span className="text-[6.5px] font-black leading-none mt-0.5">Phone</span>
                      {unreadMessagesCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] font-black flex items-center justify-center">
                          {unreadMessagesCount}
                        </span>
                      )}
                    </button>

                    {/* Collapsible Car Actions Menu */}
                    <button
                      type="button"
                      onClick={() => setShowCarActionsMenu((v) => !v)}
                      className={`w-7 h-7 rounded-lg flex flex-col items-center justify-center transition-all active:scale-90 shrink-0 cursor-pointer ${
                        showCarActionsMenu
                          ? 'bg-amber-400 text-stone-950'
                          : 'text-stone-200 hover:bg-white/10'
                      }`}
                      title="Vehicle Actions (Door, Boot, Cam, Repair, Audio)"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                      <span className="text-[6.5px] font-bold leading-none mt-0.5">Car</span>
                    </button>
                  </div>
                </div>

                {/* Single Primary Enter Vehicle / Dismount Horse / Pay Impound Action */}
                {ridingHorseInfo ? (
                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.dismountBeachHorse();
                      ridingHorseInfoRef.current = null;
                      setRidingHorseInfo(null);
                      addFeedMessage('🐎 Dismounted horse on the beach sand.');
                    }}
                    className="pointer-events-auto h-9 px-3 bg-orange-400 hover:bg-orange-300 text-stone-950 font-black text-[10px] rounded-xl shadow-xl border border-amber-100 active:scale-95 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>🐎</span>
                    <span>DISMOUNT</span>
                  </button>
                ) : impoundFineDue > 0 ? (
                  <button
                    type="button"
                    onClick={() => setIsPoliceModalOpen(true)}
                    className="pointer-events-auto h-9 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] rounded-xl shadow-xl border border-amber-300 active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 animate-pulse"
                  >
                    <span>🔒</span>
                    <span>PAY ₦{impoundFineDue.toLocaleString()} BAIL</span>
                  </button>
                ) : (
                  <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                    {!isKekeRide && (
                      <button
                        type="button"
                        onClick={toggleDoorLock}
                        className={`h-9 px-2.5 font-black text-[10px] rounded-xl shadow-xl border active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                          doorLocked
                            ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-300'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 border-emerald-200'
                        }`}
                        title="Unlock or Lock Vehicle Door (L)"
                      >
                        {doorLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        <span>{doorLocked ? 'UNLOCK' : 'LOCK'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleStepDown}
                      className={`h-9 px-3 font-black text-[10px] rounded-xl shadow-xl border active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                        !isKekeRide && doorLocked
                          ? 'bg-stone-800 text-stone-400 border-stone-600'
                          : 'bg-amber-400 hover:bg-amber-300 text-stone-950 border-amber-200'
                      }`}
                    >
                      <span>{isKekeRide ? '🛺' : !isKekeRide && doorLocked ? '🔒' : '🚌'}</span>
                      <span>{isKekeRide ? 'GET ON KEKE' : 'GET IN BUS'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ DRONE DUAL ANALOG STICK HUD (LEFT: MOVEMENT • RIGHT: CONTROL) ═══════ */}
      {!hideDrivingHud && !isBoutiqueOpen && !activeEyeGym && !trainRideHud && !aiTransitRideHud && cameraMode === 'DRONE' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 z-50 pointer-events-none px-4 pb-[max(18px,env(safe-area-inset-bottom,18px))]"
        >
          <div className="max-w-[540px] mx-auto w-full flex items-end justify-between gap-4">
            {/* Left Analog Stick: Movement (Forward/Back + Strafe Left/Right) */}
            <div className="pointer-events-auto flex flex-col items-center gap-1.5">
              <div
                onPointerDown={(e) => handleDroneStickPointerDown('MOVE', e)}
                onPointerMove={(e) => handleDroneStickPointerMove('MOVE', e)}
                onPointerUp={(e) => handleDroneStickPointerUp('MOVE', e)}
                onPointerCancel={(e) => handleDroneStickPointerUp('MOVE', e)}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-stone-950/85 border-2 border-cyan-400/55 shadow-[0_8px_24px_rgba(0,0,0,0.85)] touch-none select-none flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <div className="absolute inset-3 rounded-full border border-cyan-400/20 pointer-events-none" />
                <span className="absolute top-1.5 text-[8px] font-mono font-black text-cyan-300/80 pointer-events-none">FWD</span>
                <span className="absolute bottom-1.5 text-[8px] font-mono font-black text-cyan-300/80 pointer-events-none">BACK</span>
                <span className="absolute left-2 text-[9px] font-mono font-black text-cyan-300/80 pointer-events-none">◀</span>
                <span className="absolute right-2 text-[9px] font-mono font-black text-cyan-300/80 pointer-events-none">▶</span>
                <div
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-cyan-300 to-cyan-500 text-slate-950 font-black text-[9px] shadow-xl border-2 border-cyan-100 flex items-center justify-center pointer-events-none"
                  style={{
                    transform: `translate(${droneMoveVisual.x}px, ${droneMoveVisual.y}px)`,
                  }}
                >
                  MOVE
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-stone-950/90 border border-cyan-400/40 text-[9px] font-mono font-black text-cyan-300 tracking-wider">
                MOVEMENT
              </span>
            </div>

            {/* Right Analog Stick: Control (Yaw Left/Right + Altitude Up/Down) */}
            <div className="pointer-events-auto flex flex-col items-center gap-1.5">
              <div
                onPointerDown={(e) => handleDroneStickPointerDown('CONTROL', e)}
                onPointerMove={(e) => handleDroneStickPointerMove('CONTROL', e)}
                onPointerUp={(e) => handleDroneStickPointerUp('CONTROL', e)}
                onPointerCancel={(e) => handleDroneStickPointerUp('CONTROL', e)}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-stone-950/85 border-2 border-amber-400/55 shadow-[0_8px_24px_rgba(0,0,0,0.85)] touch-none select-none flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <div className="absolute inset-3 rounded-full border border-amber-400/20 pointer-events-none" />
                <span className="absolute top-1.5 text-[8px] font-mono font-black text-amber-300/85 pointer-events-none">▲ UP</span>
                <span className="absolute bottom-1.5 text-[8px] font-mono font-black text-amber-300/85 pointer-events-none">▼ DN</span>
                <span className="absolute left-2 text-[9px] font-mono font-black text-amber-300/85 pointer-events-none">↺</span>
                <span className="absolute right-2 text-[9px] font-mono font-black text-amber-300/85 pointer-events-none">↻</span>
                <div
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 font-black text-[9px] shadow-xl border-2 border-amber-100 flex items-center justify-center pointer-events-none"
                  style={{
                    transform: `translate(${droneCtrlVisual.x}px, ${droneCtrlVisual.y}px)`,
                  }}
                >
                  CTRL
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-stone-950/90 border border-amber-400/40 text-[9px] font-mono font-black text-amber-300 tracking-wider">
                TURN &amp; ALT
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ═══════ PORTRAIT BOTTOM-LEFT CONTROL DOCK (STEERING OR WALK JOYSTICK) ═══════ */}
      {!hideDrivingHud && !isBoutiqueOpen && !activeEyeGym && !trainRideHud && !aiTransitRideHud && !(coopActive && coopRole === 'CONDUCTOR') && cameraMode !== 'DRONE' && (
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-50 pointer-events-none px-2.5 pb-[max(10px,env(safe-area-inset-bottom,10px))]"
      >
        <div className="max-w-[520px] mx-auto w-full flex items-end justify-between gap-2">
          {/* ── BOTTOM-LEFT: Eye HUD Toggle, Wipers Pill, Left/Right Steering Buttons OR Walk Joystick ── */}
          {!isSteppedDown ? (
          <div className="flex flex-col items-start gap-1.5 pointer-events-auto">
            {/* Contextual Home / Garage Park & Switch Car Pill (Tucked at Bottom-Left, Clear of Horizon) */}
            {(parkedHouse || parkedGarage) && hudSpeed < 5 && (
              <div className="flex items-center gap-1 rounded-full bg-stone-950/85 backdrop-blur-sm border border-emerald-400/60 px-2 py-1 shadow-lg">
                {parkedHouse && (() => {
                  const homeSlotIds = getHomeParkingSlotIds(parkedHouse.houseId as HouseTierId, apartmentUnitType);
                  const usedHomeSlots = homeSlotIds.filter((sid) => Boolean(garageStoredVehicles[sid])).length;
                  return (
                    <>
                      {homeSlotIds.length > 0 && (
                        <button type="button" onClick={() => setIsHomeParkingOpen(true)} className="px-2 py-0.5 rounded-full bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[9.5px] cursor-pointer">
                          🅿️ {usedHomeSlots}/{homeSlotIds.length} · Switch
                        </button>
                      )}
                      {onGoHome && (
                        <button type="button" onClick={() => onGoHome(getShiftSummary(), typeof parkedHouse?.tierIndex === 'number' ? parkedHouse.tierIndex : undefined)} className="px-2 py-0.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[9.5px] cursor-pointer">
                          🏠 Enter
                        </button>
                      )}
                    </>
                  );
                })()}
                {parkedGarage && (() => {
                  const isOwned = ownedGarageIds.includes(parkedGarage.id);
                  const storedId = garageStoredVehicles[parkedGarage.id] || null;
                  return (
                    <button type="button" onClick={() => { if (!isOwned) onBuyGarage?.(parkedGarage, (gameStateRef.current?.bankBalanceNaira || 0) >= parkedGarage.priceNaira ? 'BANK' : 'WALLET'); else if (storedId) onRetrieveGarageVehicle?.(parkedGarage, storedId, null); else addFeedMessage(`🅿️ Parked at ${parkedGarage.name}`); }} className="px-2 py-0.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[9.5px] cursor-pointer">
                      {!isOwned ? `Buy ₦${(parkedGarage.priceNaira / 1e6).toFixed(1)}M` : storedId ? '🔄 Switch Car' : '🅿️ Parked'}
                    </button>
                  );
                })()}
              </div>
            )}

              {/* HUD Hide/Show Eye & Compact Wipers Row */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsDashHidden((v) => !v)}
                  className="w-8 h-8 rounded-full bg-stone-950/90 border border-white/15 text-stone-300 hover:text-white shadow-lg flex items-center justify-center active:scale-90 transition-all"
                  title={isDashHidden ? 'Show HUD' : 'Minimal View'}
                >
                  {isDashHidden ? <Eye className="w-3.5 h-3.5 text-amber-300" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>

                <div className="relative w-[168px] min-[400px]:w-[188px] sm:w-[216px] h-[72px] sm:h-[82px] rounded-xl bg-stone-950/65 backdrop-blur-xs border border-white/15 shadow-xl flex items-center justify-between gap-2.5 p-1.5 select-none touch-none">
                  {/* Steer Left Button */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                      inputsRef.current.steerLeft = true;
                      inputsRef.current.steerRight = false;
                      setSteerBtnActive('LEFT');
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                      inputsRef.current.steerLeft = false;
                      setSteerBtnActive(null);
                    }}
                    onPointerCancel={() => {
                      inputsRef.current.steerLeft = false;
                      setSteerBtnActive(null);
                    }}
                    className={`flex-1 h-full rounded-lg shadow-md flex items-center justify-center transition-all touch-none cursor-pointer border ${
                      steerBtnActive === 'LEFT'
                        ? 'bg-amber-400 border-amber-200 text-stone-950 scale-95'
                        : 'bg-stone-800/90 hover:bg-stone-700 border-white/15 text-white'
                    }`}
                    title="Steer Left (A / ◀)"
                  >
                    <ChevronLeft className="w-8 h-8 stroke-[2.75]" />
                  </button>

                  {/* Steer Right Button */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
                      inputsRef.current.steerRight = true;
                      inputsRef.current.steerLeft = false;
                      setSteerBtnActive('RIGHT');
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                      inputsRef.current.steerRight = false;
                      setSteerBtnActive(null);
                    }}
                    onPointerCancel={() => {
                      inputsRef.current.steerRight = false;
                      setSteerBtnActive(null);
                    }}
                    className={`flex-1 h-full rounded-lg shadow-md flex items-center justify-center transition-all touch-none cursor-pointer border ${
                      steerBtnActive === 'RIGHT'
                        ? 'bg-amber-400 border-amber-200 text-stone-950 scale-95'
                        : 'bg-stone-800/90 hover:bg-stone-700 border-white/15 text-white'
                    }`}
                    title="Steer Right (D / ▶)"
                  >
                    <ChevronRight className="w-8 h-8 stroke-[2.75]" />
                  </button>
                </div>
            </div>
          ) : (
            /* ── ON-FOOT WALK MODE JOYSTICK, SPRINT TOGGLE & HUD TOGGLE (BOTTOM-LEFT) ── */
            <div className="flex flex-col items-start gap-1.5 pointer-events-auto">
              {(parkedHouse || parkedGarage) && (
                <div className="flex items-center gap-1 rounded-full bg-stone-950/85 backdrop-blur-sm border border-emerald-400/60 px-2 py-1 shadow-lg">
                  {parkedHouse && (() => {
                    const homeSlotIds = getHomeParkingSlotIds(parkedHouse.houseId as HouseTierId, apartmentUnitType);
                    const usedHomeSlots = homeSlotIds.filter((sid) => Boolean(garageStoredVehicles[sid])).length;
                    return (
                      <>
                        {homeSlotIds.length > 0 && (
                          <button type="button" onClick={() => setIsHomeParkingOpen(true)} className="px-2 py-0.5 rounded-full bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[9.5px] cursor-pointer">
                            🅿️ {usedHomeSlots}/{homeSlotIds.length} · Switch
                          </button>
                        )}
                        {onGoHome && (
                          <button type="button" onClick={() => onGoHome(getShiftSummary(), typeof parkedHouse?.tierIndex === 'number' ? parkedHouse.tierIndex : undefined)} className="px-2 py-0.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[9.5px] cursor-pointer">
                            🏠 Enter
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsDashHidden((v) => !v)}
                  className="w-8 h-8 rounded-full bg-stone-950/90 border border-white/15 text-stone-300 hover:text-white shadow-lg flex items-center justify-center active:scale-90 transition-all"
                  title={isDashHidden ? 'Show HUD' : 'Minimal View'}
                >
                  {isDashHidden ? <Eye className="w-3.5 h-3.5 text-amber-300" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                {!isDashHidden && (
                  <button
                    type="button"
                    onClick={() => {
                      const isMounted = Boolean(ridingHorseInfoRef.current || engineRef.current?.isRidingBeachHorse());
                      const energyNow = gameStateRef.current.needs?.energy ?? 100;
                      if (!isMounted && !walkSprintRef.current && energyNow < 20) {
                        triggerCashToast(0, '😫 Low energy — too tired to run!');
                        addFeedMessage('😫 LOW ENERGY: Eat or rest to get above 20% energy before sprinting!');
                        return;
                      }
                      const nextRun = !walkSprintRef.current;
                      walkSprintRef.current = nextRun;
                      setIsWalkSprinting(nextRun);
                    }}
                    className={`h-6 px-2 rounded-full border text-[8.5px] font-black tracking-wide shadow flex items-center gap-0.5 active:scale-95 transition-all cursor-pointer ${
                      isWalkSprinting
                        ? 'bg-emerald-400 border-emerald-200 text-stone-950 shadow-[0_0_12px_rgba(52,211,153,0.55)]'
                        : !ridingHorseInfo && (gameState.needs?.energy ?? 100) < 20
                        ? 'bg-rose-950/90 border-rose-500/40 text-rose-300 opacity-75'
                        : 'bg-stone-950/90 border-white/15 text-stone-200 hover:bg-stone-800'
                    }`}
                    title={ridingHorseInfo ? 'Toggle Horse Walk / Gallop (Hold Shift)' : 'Toggle Run / Walk (Hold Shift)'}
                  >
                    <Zap className="w-2.5 h-2.5" />
                    <span>{ridingHorseInfo ? (isWalkSprinting ? 'GALLOP' : 'TROT') : isWalkSprinting ? 'RUN' : 'WALK'}</span>
                    {!ridingHorseInfo && (
                      <span className="text-[8.5px] font-mono opacity-80">
                        {Math.round(gameState.needs?.energy ?? 100)}%
                      </span>
                    )}
                  </button>
                )}
                {!isDashHidden && heatFatigue && (
                  <div
                    className="fixed top-[46px] left-1/2 -translate-x-1/2 z-40 h-5 px-2.5 rounded-full bg-slate-950/88 backdrop-blur-md border border-amber-400/55 text-amber-200 text-[9px] font-bold flex items-center gap-1 shadow pointer-events-none"
                    title="Poor rest from sleeping without fan/AC — rest with power to clear"
                  >
                    <span>🥵</span>
                    <span>Heat Fatigue</span>
                  </div>
                )}
                {!isDashHidden && isDrunk && (
                  <div className="fixed top-[70px] left-1/2 -translate-x-1/2 z-40 h-5 px-2.5 rounded-full bg-rose-950/92 backdrop-blur-md border border-rose-400/70 text-rose-200 text-[9px] font-black flex items-center gap-1 shadow pointer-events-none animate-pulse">
                    <span>🍺</span>
                    <span>DRUNK (L↔R · +40%)</span>
                  </div>
                )}
              </div>
              {!isDashHidden && (
                <div
                  onPointerDown={handleWalkJoyPointerDown}
                  onPointerMove={handleWalkJoyPointerMove}
                  onPointerUp={handleWalkJoyPointerUp}
                  onPointerCancel={handleWalkJoyPointerUp}
                  className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-stone-950/90 border border-white/20 shadow-xl touch-none select-none flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <div className="absolute top-1 text-[7.5px] font-black text-amber-300/80 font-mono pointer-events-none">▲</div>
                  <div className="absolute bottom-1 text-[7.5px] font-black text-amber-300/80 font-mono pointer-events-none">▼</div>
                  <div className="absolute left-1.5 text-[7.5px] font-black text-amber-300/80 font-mono pointer-events-none">◀</div>
                  <div className="absolute right-1.5 text-[7.5px] font-black text-amber-300/80 font-mono pointer-events-none">▶</div>
                  <div
                    className={`w-9 h-9 rounded-full font-black text-[8.5px] shadow-xl border flex items-center justify-center pointer-events-none transition-transform duration-75 ${
                      isWalkSprinting
                        ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-stone-950 border-emerald-200'
                        : 'bg-gradient-to-b from-amber-300 to-amber-500 text-stone-950 border-amber-200'
                    }`}
                    style={{
                      transform: `translate(${walkJoyVisual.x}px, ${walkJoyVisual.y}px)`,
                    }}
                  >
                    {ridingHorseInfo ? (isWalkSprinting ? 'GALLOP' : 'TROT') : isWalkSprinting ? 'RUN' : 'WALK'}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      )}

      {/* 👕 EKO DRIP 3D BOUTIQUE WARDROBE DOCK (Wrapped in ErrorBoundary for Safe Exit) */}
      <ErrorBoundary fallbackTitle="Boutique view hiccup" onRecover={closeAllVenueModals}>
        <BoutiqueWardrobeModal
          isOpen={isBoutiqueOpen}
          walletNaira={gameState.walletNaira}
          ownedOutfitIds={ownedOutfitIds}
          equippedOutfitId={equippedOutfitId}
          previewOutfitId={previewOutfitId}
          onPreviewOutfit={(id) => {
            setPreviewOutfitId(id);
            previewOutfitIdRef.current = id;
            engineRef.current?.setPlayerOutfit(id);
          }}
          onEquipOutfit={(id) => {
            setPreviewOutfitId(null);
            previewOutfitIdRef.current = null;
            onEquipOutfit?.(id);
            engineRef.current?.setPlayerOutfit(id);
            soundEngine.playCoin();
            const chosen = PLAYER_OUTFITS.find((o) => o.id === id);
            triggerCashToast(0, `👕 Equipped ${chosen?.name || 'Outfit'}!`);
            addFeedMessage(`👕 WARDROBE UPDATED: Now rocking ${chosen?.name || id} on street & in vehicle!`);
          }}
          onBuyOutfit={(outfit) => {
            const ok = onBuyOutfit ? onBuyOutfit(outfit) : false;
            if (ok) {
              setPreviewOutfitId(null);
              previewOutfitIdRef.current = null;
              engineRef.current?.setPlayerOutfit(outfit.id);
              soundEngine.playUpgradeChime();
              soundEngine.playCoin();
              triggerCashToast(-outfit.priceNaira, `👕 Bought ${outfit.name}!`);
              addFeedMessage(`🛍️ EKO DRIP BOUTIQUE: Purchased & equipped ${outfit.name} (-₦${outfit.priceNaira.toLocaleString()})!`);
            }
            return ok;
          }}
          onClose={closeAllVenueModals}
        />
      </ErrorBoundary>

      {/* 🏋️ 3D EYE-FITNESS GYM WORKOUT MODAL (Treadmill + Weights Mini-Games) */}
      <ErrorBoundary fallbackTitle="Eye-Fitness Gym hiccup" onRecover={closeAllVenueModals}>
        <EyeFitnessGymModal
          isOpen={Boolean(activeEyeGym)}
          gym={activeEyeGym}
          stats={gameState.fitnessStats || { strength: 15, stamina: 15, speed: 15 }}
          onWorkoutModeChange={handleGymWorkoutModeChange}
          onApplyTrainingGain={handleApplyTrainingGain}
          onClose={closeAllVenueModals}
        />
      </ErrorBoundary>

      {/* 🚆 LAGOS BLUE LINE RAIL STATION DESTINATION SELECTOR */}
      {activeTrainStation && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) closeAllVenueModals();
          }}
          onPointerMove={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[92] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-md bg-stone-950 border-2 border-sky-400/80 rounded-3xl shadow-[0_24px_70px_rgba(2,132,199,0.45)] overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-sky-950 via-stone-950 to-blue-950 border-b border-sky-500/30 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-black font-['Bungee'] text-sky-300">
                  🚆 LAGOS BLUE LINE RAIL
                </div>
                <div className="text-[11px] font-mono text-stone-300">
                  Boarding at <span className="text-amber-300 font-bold">{activeTrainStation.stopName}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllVenueModals}
                className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-2.5 max-h-[68vh] overflow-y-auto">
              <div className="text-[11px] font-mono text-stone-300 bg-stone-900/80 border border-stone-800 rounded-xl px-3 py-2">
                Select destination bus stop along the elevated Lagos Lagoon viaduct (30s scenic 3D train trip or instant Skip Trip):
              </div>
              {BLUE_LINE_STATIONS.filter((st) => st.id !== activeTrainStation.id).map((dest) => {
                const ticketFare = activeTrainStation.fareNaira || dest.fareNaira;
                const canPay =
                  (gameState.walletNaira || 0) >= ticketFare ||
                  (gameState.bankBalanceNaira || 0) >= ticketFare;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    disabled={!canPay}
                    onClick={() => handleBoardBlueTrain(dest)}
                    className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                      canPay
                        ? 'bg-stone-900 hover:bg-sky-950/60 border-sky-500/40 hover:border-sky-300 cursor-pointer active:scale-[0.98]'
                        : 'bg-stone-900/40 border-stone-800 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black font-['Bungee'] text-white truncate">
                        ➔ {dest.stopName.toUpperCase()}
                      </div>
                      <div className="text-[10px] font-mono text-sky-300">
                        {dest.corridor} • {dest.shortName} Station ({dest.z}m)
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-sky-400 text-stone-950 font-black font-mono text-xs shrink-0">
                      ₦{ticketFare.toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🚆 LIVE 30-SECOND ELEVATED BLUE TRAIN RIDE HUD */}
      {trainRideHud && trainRideHud.active && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="fixed inset-x-0 bottom-4 z-[88] pointer-events-none flex justify-center px-3"
        >
          <div className="pointer-events-auto w-full max-w-md bg-stone-950/92 border-2 border-sky-400/80 rounded-3xl p-4 shadow-[0_18px_50px_rgba(2,132,199,0.55)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-black font-['Bungee'] text-sky-300 truncate">
                  🚆 {trainRideHud.fromName.toUpperCase()} ➔ {trainRideHud.toName.toUpperCase()}
                </div>
                <div className="text-[10px] font-mono text-stone-300">
                  Lagos Blue Line Express • Drag screen to look around
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sm font-black font-mono text-sky-200 tabular-nums shrink-0">
                {Math.ceil(trainRideHud.remainingSec)}s
              </div>
            </div>

            <div className="h-2.5 rounded-full bg-stone-800 overflow-hidden border border-stone-700">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-150"
                style={{ width: `${Math.round(trainRideHud.progress * 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleToggleTrainCamera}
                className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-sky-500/40 text-sky-200 font-black text-[11px] font-['Bungee'] cursor-pointer active:scale-95"
              >
                {trainRideHud.cameraMode === 'WINDOW' ? '📷 AERIAL DRONE' : '🪟 WINDOW VIEW'}
              </button>
              <button
                type="button"
                onClick={handleSkipBlueTrainRide}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-stone-950 font-black text-[11px] font-['Bungee'] shadow-lg cursor-pointer active:scale-95"
              >
                ⚡ SKIP TRIP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🎫 LAMATA BRT COWRY CARD KIOSK MODAL (STATION-ONLY PURCHASE & TOP-UP) */}
      <ErrorBoundary fallbackTitle="Cowry kiosk hiccup" onRecover={closeAllVenueModals}>
        {isCowryCardModalOpen && (walkBrtStation || activeBrtStation) && (
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) closeAllVenueModals();
            }}
            onPointerMove={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[94] bg-black/80 flex items-center justify-center p-4 pointer-events-auto"
          >
          <div className="w-full max-w-xs bg-stone-950 border border-sky-400/80 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-3.5 py-2.5 bg-gradient-to-r from-sky-950 via-stone-950 to-cyan-950 border-b border-sky-500/30 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-black font-['Bungee'] text-sky-300 truncate">
                  🎫 LAMATA COWRY CARD KIOSK
                </div>
                <div className="text-[11px] font-mono text-stone-300 truncate">
                  {(walkBrtStation || activeBrtStation)?.name}
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllVenueModals}
                className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-900/60 to-blue-950/80 border border-sky-400/40 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-sky-300">
                    {gameState.hasCowryCard ? 'Active Cowry Smart Card' : 'No Cowry Card Registered'}
                  </div>
                  <div className="text-xl font-black font-mono text-white tabular-nums">
                    {gameState.hasCowryCard
                      ? `₦${(gameState.cowryCardBalanceNaira || 0).toLocaleString()}`
                      : 'Required for BRT'}
                  </div>
                </div>
                <div className="text-right text-[10px] font-mono text-stone-300">
                  <div>Cash: ₦{(gameState.walletNaira || 0).toLocaleString()}</div>
                  <div>Bank: ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}</div>
                </div>
              </div>

              {!gameState.hasCowryCard ? (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-stone-300 bg-stone-900/90 border border-stone-800 rounded-xl px-3 py-2">
                    Lagos BRT buses only accept Cowry Cards at BRT stations. Buy your card here first, then top up credit anytime at any BRT station.
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBuyCowryCard(0)}
                    className="w-full py-2.5 px-4 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer active:scale-95"
                  >
                    🎫 BUY COWRY CARD ONLY (₦{COWRY_CARD_PRICE_NAIRA.toLocaleString()})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBuyCowryCard(500)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer active:scale-95"
                  >
                    ⚡ BUY CARD + ₦500 RIDE CREDIT (₦{(COWRY_CARD_PRICE_NAIRA + 500).toLocaleString()})
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-stone-300">
                    Top up your Cowry Card at this station:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {COWRY_TOPUP_OPTIONS.map((amt) => {
                      const canAfford = (gameState.walletNaira || 0) + (gameState.bankBalanceNaira || 0) >= amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleTopUpCowryCard(amt)}
                          className={`py-2.5 px-3 rounded-xl font-black font-mono text-xs border transition-all ${
                            canAfford
                              ? 'bg-stone-900 hover:bg-sky-950/70 border-sky-400/50 text-sky-200 cursor-pointer active:scale-95'
                              : 'bg-stone-900/40 border-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          + Top Up ₦{amt.toLocaleString()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        )}
      </ErrorBoundary>

      {/* 🛺🚐 AI KEKE / AI DANFO / AI BRT BUS STOP DESTINATION SELECTOR */}
      <ErrorBoundary fallbackTitle="Transit boarding hiccup" onRecover={closeAllVenueModals}>
        {activeAiTransitBoard && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) closeAllVenueModals();
          }}
          onPointerMove={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[92] bg-black/80 flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-lg bg-stone-950 border-2 border-amber-400/80 rounded-3xl shadow-[0_24px_70px_rgba(245,158,11,0.35)] overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-amber-950 via-stone-950 to-emerald-950 border-b border-amber-500/30 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-black font-['Bungee'] text-amber-300 truncate">
                  {activeAiTransitBoard.vehicleType === 'KEKE'
                    ? '🛺 BOARD AI KEKE MARUWA'
                    : activeAiTransitBoard.vehicleType === 'BRT'
                    ? '🚌 BOARD AI LAGOS BRT BUS'
                    : '🚐 BOARD AI DANFO BUS'}
                </div>
                <div className="text-[11px] font-mono text-stone-300 truncate">
                  Driver: <span className="text-white font-bold">{activeAiTransitBoard.driverName || 'Lagos Driver'}</span>
                  {activeAiTransitBoard.slogan ? ` • "${activeAiTransitBoard.slogan}"` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllVenueModals}
                className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-3">
              {activeAiTransitBoard.vehicleType === 'BRT' ? (
                <div className="p-3 rounded-2xl bg-sky-950/65 border border-sky-400/45 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono text-sky-200 font-bold">
                      🎫 COWRY CARD: {gameState.hasCowryCard ? `₦${(gameState.cowryCardBalanceNaira || 0).toLocaleString()}` : 'NOT OWNED'}
                    </div>
                    <div className="text-[10px] font-mono text-stone-300 truncate">
                      {walkBrtStation?.name || 'BRT Station Boarding Only'}
                    </div>
                  </div>
                  {!gameState.hasCowryCard ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleBuyCowryCard(0)}
                        className="px-3 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                      >
                        🎫 Buy Card (₦500)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuyCowryCard(500)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                      >
                        ⚡ Card + ₦500 Load (₦1,000)
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono text-sky-300 mr-1">Station Top Up:</span>
                      {COWRY_TOPUP_OPTIONS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handleTopUpCowryCard(amt)}
                          className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-sky-900 border border-sky-400/40 text-sky-200 font-mono font-bold text-[10px] cursor-pointer"
                        >
                          +₦{amt.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-[11px] font-mono text-stone-300 bg-stone-900/90 border border-stone-800 rounded-xl px-3 py-2">
                  Pick any Lagos bus stop below. Real-time AI ride takes max 30 seconds — stay for the ride or tap Skip Ride anytime.
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aiTransitStopSearch}
                  onChange={(e) => setAiTransitStopSearch(e.target.value)}
                  placeholder="Search bus stop (e.g. Oshodi, CMS, Lekki, Ajah)..."
                  className="flex-1 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                />
                <div className="flex gap-1 shrink-0">
                  {(['ALL', 'MAINLAND', 'ISLAND'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setAiTransitCorridorFilter(tab)}
                      className={`px-2.5 py-2 rounded-xl text-[10px] font-black font-mono cursor-pointer border ${
                        aiTransitCorridorFilter === tab
                          ? 'bg-amber-400 text-stone-950 border-amber-300'
                          : 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 max-h-[52vh] overflow-y-auto pr-1">
                {DEFAULT_JUNCTIONS.filter((j) => {
                  const isIsl = isIslandLocationStop(j);
                  if (aiTransitCorridorFilter === 'MAINLAND' && isIsl) return false;
                  if (aiTransitCorridorFilter === 'ISLAND' && !isIsl) return false;
                  const q = aiTransitStopSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (j.name || '').toLowerCase().includes(q) ||
                    (j.landmark || '').toLowerCase().includes(q) ||
                    (j.destinationTag || '').toLowerCase().includes(q)
                  );
                }).map((stop) => {
                  const rawDist = Math.hypot(
                    (stop.xOffsetMeters || 0) - (Number.isFinite(activeAiTransitBoard.x) ? activeAiTransitBoard.x : 0),
                    (stop.distanceMarkerMeters || 0) - (Number.isFinite(activeAiTransitBoard.z) ? activeAiTransitBoard.z : 0)
                  );
                  const approxDist = Number.isFinite(rawDist) ? rawDist : 0;
                  const estSec = Math.min(30, Math.max(8, Math.round(approxDist / 85)));
                  const rawFare =
                    activeAiTransitBoard.vehicleType === 'KEKE'
                      ? Math.min(800, Math.max(200, Math.round((stop.averageFare || 300) * 0.75)))
                      : Math.min(1200, Math.max(250, stop.averageFare || 400));
                  const fareNaira = Number.isFinite(rawFare) ? rawFare : 300;
                  const isBrtBoard = activeAiTransitBoard.vehicleType === 'BRT';
                  const canPay = isBrtBoard
                    ? Boolean(
                        walkBrtStation &&
                          gameState.hasCowryCard &&
                          (gameState.cowryCardBalanceNaira || 0) >= fareNaira
                      )
                    : (gameState.walletNaira || 0) >= fareNaira ||
                      (gameState.bankBalanceNaira || 0) >= fareNaira;
                  const isIsl = isIslandLocationStop(stop);
                  return (
                    <button
                      key={stop.uid}
                      type="button"
                      disabled={!canPay}
                      onClick={() => handleBoardAiTransit(stop, fareNaira)}
                      className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                        canPay
                          ? 'bg-stone-900 hover:bg-amber-950/50 border-amber-500/35 hover:border-amber-300 cursor-pointer active:scale-[0.99]'
                          : 'bg-stone-900/40 border-stone-800 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black font-['Bungee'] text-white truncate">
                          ➔ {(stop.name || 'Bus Stop').toUpperCase()}
                        </div>
                        <div className="text-[10px] font-mono text-stone-300 truncate">
                          {isIsl ? 'Island / Lekki-Epe' : 'Mainland'} • ~{Math.round(approxDist)}m • {estSec}s ride
                        </div>
                      </div>
                      <div
                        className={`px-3 py-1.5 rounded-xl font-black font-mono text-xs shrink-0 ${
                          isBrtBoard ? 'bg-sky-400 text-stone-950' : 'bg-amber-400 text-stone-950'
                        }`}
                      >
                        {isBrtBoard ? `🎫 ₦${fareNaira.toLocaleString()}` : `₦${fareNaira.toLocaleString()}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        )}
      </ErrorBoundary>

      {/* 🛺🚐 LIVE AI KEKE / AI BUS PASSENGER RIDE HUD (MAX 30s + OPTIONAL SKIP) */}
      <ErrorBoundary
        fallbackTitle="Transit ride hiccup"
        onRecover={() => {
          engineRef.current?.cancelAiTransitRide();
          setAiTransitRideHud(null);
        }}
      >
        {aiTransitRideHud && aiTransitRideHud.active && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onPointerMove={(e) => e.stopPropagation()}
            className="fixed inset-x-0 bottom-4 z-[88] pointer-events-none flex justify-center px-3"
          >
            <div className="pointer-events-auto w-full max-w-md bg-stone-950/95 border-2 border-amber-400/80 rounded-3xl p-4 shadow-[0_18px_50px_rgba(245,158,11,0.45)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-black font-['Bungee'] text-amber-300 truncate">
                    {aiTransitRideHud.vehicleType === 'KEKE'
                      ? '🛺'
                      : aiTransitRideHud.vehicleType === 'BRT'
                      ? '🚌'
                      : '🚐'}{' '}
                    {(aiTransitRideHud.fromLabel || 'Pickup').toUpperCase()} ➔ {(aiTransitRideHud.destStopName || 'Bus Stop').toUpperCase()}
                  </div>
                  <div className="text-[10px] font-mono text-stone-300 truncate">
                    {aiTransitRideHud.driverName || 'Lagos Driver'} • Drag screen to look around
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-sm font-black font-mono text-amber-200 tabular-nums shrink-0">
                  {Math.ceil(Number.isFinite(aiTransitRideHud.remainingSec) ? aiTransitRideHud.remainingSec : 0)}s
                </div>
              </div>

              <div className="h-2.5 rounded-full bg-stone-800 overflow-hidden border border-stone-700">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-150"
                  style={{ width: `${Math.round((Number.isFinite(aiTransitRideHud.progress) ? aiTransitRideHud.progress : 0) * 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleToggleAiTransitCamera}
                  className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-amber-500/40 text-amber-200 font-black text-[11px] font-['Bungee'] cursor-pointer active:scale-95"
                >
                  {aiTransitRideHud.cameraMode === 'PASSENGER' ? '📷 CHASE VIEW' : '🪑 PASSENGER SEAT'}
                </button>
                <button
                  type="button"
                  onClick={handleSkipAiTransitRide}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-stone-950 font-black text-[11px] font-['Bungee'] shadow-lg cursor-pointer active:scale-95"
                >
                  ⚡ SKIP RIDE
                </button>
              </div>
            </div>
          </div>
        )}
      </ErrorBoundary>

      {/* 🌴 3D ROADSIDE PALM WINE & BEER LOUNGE MODAL */}
      <ErrorBoundary fallbackTitle="Lounge view hiccup" onRecover={closeAllVenueModals}>
        <LoungeModal
          isOpen={isLoungeOpen}
          loungeName={activeLoungeName}
          walletNaira={gameState.walletNaira}
          needs={gameState.needs}
          onOrderItem={handleLoungeOrder}
          onUseRestroom={() =>
            handleUseMobileToilet(
              { name: `${activeLoungeName} Restroom`, feeNaira: 0 },
              true
            )
          }
          onHangoutFree={handleLoungeHangoutFree}
          onClose={closeAllVenueModals}
          crimeChoice={crimeChoice}
          supplierUnlocked={supplierUnlocked}
          supplierTrust={supplierTrust}
          supplierErrand={supplierErrand}
          darkwebUnlocked={darkwebUnlocked}
          darkwebDownloaded={darkwebDownloaded}
          onChooseLawAbiding={onChooseLawAbiding}
          onAskBartenderForSupplier={onAskBartenderForSupplier}
          onDownloadDarkweb={onDownloadDarkweb}
          wireStatus={wireStatus}
          laptopOwned={laptopOwned}
          hasDeskAndChair={hasDeskAndChair}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          homeTierIndex={homeTierIndex}
          onAcceptWire={onAcceptWire}
          onDeclineWire={onDeclineWire}
          onBuyLaptop={onBuyLaptop}
          onBuyHackedPcRig={onBuyHackedPcRig}
          laptopTier={laptopTier}
          hackedRigReserveCount={hackedRigReserveCount}
          wireCole100kRigUnlocked={wireCole100kRigUnlocked}
          wireColeHackedRigMonthlyCount={wireColeHackedRigMonthlyCount}
          wireColeHackedRigDailyCount={wireColeHackedRigDailyCount}
          naijaVest={naijaVest}
          laptopBtcBalance={laptopBtcBalance}
          usdtNairaPrice={usdtNairaPrice}
          wireColeTotalUsdTraded={wireColeTotalUsdTraded}
          muilox10kInviteUnlocked={muilox10kInviteUnlocked}
          onOrderMuiloxVipTable={onOrderMuiloxVipTable}
          onTalkMuiloxNpc={onTalkMuiloxNpc}
          onMeetMuiloxForbeesCeleb={onMeetMuiloxForbeesCeleb}
          streetHeat={streetHeat}
          onClearHeatAtLounge={onClearHeatAtLounge}
        />
      </ErrorBoundary>

      {/* 🏢 EKO HOMES & TENANCY AGENCY MODAL */}
      <ErrorBoundary fallbackTitle="Housing Agency hiccup" onRecover={closeAllVenueModals}>
        <HousingAgencyModal
          isOpen={isHousingAgencyOpen}
          onClose={closeAllVenueModals}
          currentHomeTierIndex={homeTierIndex}
          apartmentUnitType={apartmentUnitType}
          ownedProperties={ownedProperties}
          activePropertyId={activePropertyId}
          ikoyiUnlocked={ikoyiUnlocked}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          onRentHouse={(houseId, payFrom) =>
            onRentHouseViaAgency ? onRentHouseViaAgency(houseId, payFrom) : false
          }
          onBuyOrRentProperty={onBuyOrRentProperty}
          onMoveIntoProperty={onMoveIntoProperty}
          onSellProperty={onSellProperty}
          ownedBusinesses={ownedBusinesses}
          rentedCommercial={rentedCommercial}
          onBuyBusiness={onBuyBusiness}
          onRentCommercial={onRentCommercial}
          onEnterBusiness2D={(biz) => {
            closeAllVenueModals();
            setActiveBusiness2DModal(biz);
          }}
        />
      </ErrorBoundary>

      {/* 🪪 LAGOS STATE CIVIL REGISTRY, LICENSING & PASSPORT OFFICE MODAL */}
      <ErrorBoundary fallbackTitle="Civil Registry Office hiccup" onRecover={closeAllVenueModals}>
        <CivilRegistryModal
          isOpen={isCivilRegistryOpen}
          onClose={closeAllVenueModals}
          playerName={gameState.conductor?.name || 'Captain'}
          playerGender={playerGender}
          dayNumber={gameState.dayNumber || 1}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          civilRegistry={
            civilRegistry || {
              birthCertificate: null,
              nin: null,
              driverLicense: null,
              internationalPassport: null,
              islandWorkPass: null,
            }
          }
          onRegisterDocument={(docType, validityYears, feeNaira, payFrom) =>
            onRegisterCivilDocument
              ? onRegisterCivilDocument(docType, validityYears, feeNaira, payFrom)
              : false
          }
          streetHeat={streetHeat}
          onClearRecordAtRegistry={onClearRecordAtRegistry}
          hasImportLicense={hasImportLicense}
          onBuyImportLicense={onBuyImportLicense}
        />
      </ErrorBoundary>

      {/* ⚓ APAPA WHARF CUSTOMS CLEARING MODAL */}
      <ApapaPortModal
        isOpen={isApapaPortOpen}
        onClose={closeAllVenueModals}
        dayNumber={gameState.dayNumber || 1}
        walletNaira={gameState.walletNaira}
        bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
        selectedBusId={gameState.bus.id}
        importOrders={importOrders}
        ramazonShipments={ramazonShipments}
        ramazonCargoInventory={ramazonCargoInventory}
        alabaCargoInventory={alabaCargoInventory}
        bagInventory={bagInventory}
        drugInventory={drugInventory}
        kushGrams={kushGrams}
        usdtNairaPrice={naijaVest?.marketPricesNaira?.USDT ?? usdtNairaPrice}
        onClearImportOrder={(orderId, payFrom, expedite) =>
          onClearImportOrder ? onClearImportOrder(orderId, payFrom, expedite) : false
        }
        onClearRamazonAtPort={onClearRamazonAtPort}
        onClaimRamazonShipment={onClaimRamazonShipment}
        portStoredVehicles={portStoredVehicles}
        ownedAutoParts={ownedAutoParts}
        hasIslandDealership={Boolean(islandDealership && islandDealership.ownership !== 'NONE')}
        onDrivePortVehicle={onDrivePortVehicle}
        onTowPortVehicle={onTowPortVehicle}
        onSellPortVehicle={onSellPortVehicle}
        hasImportLicense={hasImportLicense}
        onBuyImportLicense={onBuyImportLicense}
        ownedFreightShips={ownedFreightShips}
        freightVoyages={freightVoyages}
        apapaFreightRevenueNaira={apapaFreightRevenueNaira}
        apapaVoyagesCompleted={apapaVoyagesCompleted}
        onBuyFreightShip={onBuyFreightShip}
        onLaunchFreightVoyage={onLaunchFreightVoyage}
        onClaimFreightVoyage={onClaimFreightVoyage}
      />

      {/* ✈️ IKEJA NACHO BUS STOP — NAHCO EXPORT BUSINESS TERMINAL */}
      <ErrorBoundary fallbackTitle="NAHCO Export Terminal hiccup" onRecover={closeAllVenueModals}>
        <NachoExportModal
          isOpen={isNachoExportOpen}
          onClose={closeAllVenueModals}
          dayNumber={gameState.dayNumber || 1}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          playerNetWorthNaira={playerNetWorthNaira}
          ownedExportBusinesses={ownedExportBusinesses}
          exportShipments={exportShipments}
          exportPayoutTickets={exportPayoutTickets}
          onStartExportBusiness={(item, payFrom) =>
            onStartExportBusiness ? onStartExportBusiness(item, payFrom) : false
          }
          onDispatchShipment={(businessId, payFrom) =>
            onDispatchExportShipment ? onDispatchExportShipment(businessId, payFrom) : false
          }
          onCollectShipmentPayout={(shipmentId) =>
            onCollectExportPayout ? onCollectExportPayout(shipmentId) : false
          }
        />
      </ErrorBoundary>

      {/* 💻 RAMAZON NICHE BUYER OFFLOAD MODAL (Computer Village / Purple Maryland / Alaba / Lekki) */}
      <RamazonOffloadModal
        hubId={activeRamazonOffloadHub}
        onClose={closeAllVenueModals}
        dayNumber={gameState.dayNumber || 1}
        ramazonCargoInventory={ramazonCargoInventory}
        bagInventory={bagInventory}
        ramazonMonthlySales={ramazonMonthlySales}
        onSellRamazonCargo={(itemId, qty, targetAccount) =>
          onSellRamazonCargo
            ? onSellRamazonCargo(itemId, qty, targetAccount, 'AUTO')
            : { ok: false, earnedNaira: 0, traceCooled: 0, msg: 'Offload desk unavailable.' }
        }
      />

      {/* 🎓 UNILAG AKOKA CAMPUS DEGREES & LEGIT CAREERS MODAL */}
      <ErrorBoundary fallbackTitle="UNILAG campus hiccup" onRecover={closeAllVenueModals}>
        <UnilagCampusModal
          isOpen={isUnilagModalOpen}
          onClose={closeAllVenueModals}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          unilagEnrollment={unilagEnrollment}
          onEnrollUnilagDegree={
            onEnrollUnilagDegree || (() => ({ ok: false, msg: 'Admissions closed.' }))
          }
          onStudyUnilagSession={
            onStudyUnilagSession || (() => ({ ok: false, msg: 'Lecture hall closed.' }))
          }
          onWorkUnilagCareerShift={
            onWorkUnilagCareerShift || (() => ({ ok: false, msg: 'Career desk closed.' }))
          }
        />
      </ErrorBoundary>

      {/* 🔧 COMPUTER VILLAGE IKEJA HARDWARE CLINIC (REPAIRS, TRAINING, KITS & TABLET) */}
      <ErrorBoundary fallbackTitle="Hardware clinic hiccup" onRecover={closeAllVenueModals}>
        <ComputerVillageRepairModal
          isOpen={isComputerVillageRepairOpen}
          onClose={closeAllVenueModals}
          laptopOwned={Boolean(laptopOwned)}
          laptopHealth={laptopHealth}
          laptopBroken={Boolean(laptopBroken)}
          laptopInBag={Boolean(laptopInBag)}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          onRepairLaptop={
            onRepairLaptopAtComputerVillage || (() => ({ ok: false, msg: 'Technician unavailable.' }))
          }
          phoneLeftAtHome={phoneLeftAtHome}
          phoneHealth={phoneHealth}
          phoneIssues={phoneIssues}
          phoneRepairTrained={phoneRepairTrained}
          laptopRepairTrained={laptopRepairTrained}
          dayNumber={gameState.dayNumber || 1}
          phoneRepairTrainingCompleteDay={phoneRepairTrainingCompleteDay}
          laptopRepairTrainingCompleteDay={laptopRepairTrainingCompleteDay}
          bagInventory={bagInventory.length > 0 ? bagInventory : gameState.inventory}
          tabletOwned={tabletOwned}
          onTrainRepairSkill={onTrainRepairSkill}
          onBuyRepairSupply={onBuyRepairSupply}
          onDiyRepairPhonePart={onDiyRepairPhonePart}
          onDiyRepairLaptop={onDiyRepairLaptop}
          onTechRepairPhonePart={onTechRepairPhonePart}
          onBuyTablet={onBuyTablet}
          phoneModel={phoneModel}
          onBuyEyefon15={onBuyEyefon15}
        />
      </ErrorBoundary>

      {/* 🏪 ALABA MARKET WHOLESALE LOADING & BUYER HUB OFFLOAD MODAL */}
      <AlabaMarketModal
        isOpen={isAlabaMarketOpen}
        onClose={closeAllVenueModals}
        activeBuyerHubId={activeAlabaBuyerHub}
        selectedBusId={gameState.bus?.id || 'KEKE_NAPEP'}
        walletNaira={gameState.walletNaira}
        bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
        ramazonCargoInventory={ramazonCargoInventory}
        alabaCargoInventory={alabaCargoInventory}
        alabaHomeElectronicsCargo={alabaHomeElectronicsCargo}
        ownedFurniture={ownedFurniture}
        onBuyAlabaHomeElectronic={onBuyAlabaHomeElectronic}
        onBuyAlabaGoodsToVehicle={(itemId, qty, payFrom, pinDestination) =>
          onBuyAlabaGoodsToVehicle
            ? onBuyAlabaGoodsToVehicle(itemId, qty, payFrom, pinDestination)
            : { ok: false, msg: 'Alaba market desk unavailable.' }
        }
        onSellAlabaCargoAtHub={(itemId, qty, targetAccount) =>
          onSellAlabaCargoAtHub
            ? onSellAlabaCargoAtHub(itemId, qty, targetAccount)
            : { ok: false, earnedNaira: 0, msg: 'Alaba buyer hub unavailable.' }
        }
        onNavigateToAlabaBuyer={(hubId) => {
          onNavigateToAlabaBuyer?.(hubId);
          closeAllVenueModals();
        }}
        onSendAlabaToHomeStorage={onSendAlabaToHomeStorage}
      />

      {/* 🎨 ALABA CUSTOM SPRAY, HORNS & CLEAN PLATES YARD */}
      <CustomCarShopModal
        isOpen={isCustomCarShopOpen}
        onClose={closeAllVenueModals}
        currentColorHex={busColorHex}
        walletNaira={gameState.walletNaira}
        busName={gameState.bus?.name || 'Vehicle'}
        hasHiddenStorageInstalled={Boolean(installedHiddenStorageVehicles[gameState.bus?.id || 'KEKE_NAPEP'])}
        vehicleStorageUsed={getVehicleStorageUsed(
          gameState.bus?.id || 'KEKE_NAPEP',
          vehicleHiddenStorage,
          vehicleStorageItems
        )}
        onInstallHiddenStorage={() =>
          onInstallVehicleHiddenStorage
            ? onInstallVehicleHiddenStorage(gameState.bus?.id || 'KEKE_NAPEP')
            : { ok: false, msg: 'Unavailable' }
        }
        onDeductCash={(amount) => {
          const snap = gameStateRef.current;
          const nextW = Math.max(0, snap.walletNaira - amount);
          gameStateRef.current = { ...snap, walletNaira: nextW };
          onUpdateSave?.({ walletNaira: nextW });
          setGameState((prev) => ({ ...prev, walletNaira: nextW }));
        }}
        addFeedMessage={addFeedMessage}
        streetHeat={streetHeat}
        onResprayVehicleClearHeat={onResprayVehicleClearHeat}
      />

      {/* 🏠 PRIVATE DRIVE-IN GARAGE MODAL (1 CAR SLOT PER GARAGE) */}
      {activeGarageModal && (() => {
        const g = activeGarageModal;
        const isOwned = ownedGarageIds.includes(g.id);
        const storedId = garageStoredVehicles[g.id] || null;
        const storedPreset = storedId ? (BUS_PRESETS[storedId] || null) : null;
        const activeId = gameState.bus.id;
        const activePreset = BUS_PRESETS[activeId] || gameState.bus;
        const totalAvail = gameState.walletNaira + (gameState.bankBalanceNaira ?? 0);
        const driveOutX = g.side === 'LEFT' ? g.x - 10.5 : g.x + 10.5;
        const driveOutYaw = g.side === 'LEFT' ? -Math.PI * 0.5 : Math.PI * 0.5;
        const hasParkedCarOutside = !isActiveVehicleParkedInGarage;

        return (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeAllVenueModals();
            }}
            className="fixed inset-0 z-[95] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
          >
            <div className="w-full max-w-md bg-stone-900 border-2 border-emerald-400/80 rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
                    <Car className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-black text-emerald-300 uppercase tracking-wider">
                      {isOwned ? 'OWNED PRIVATE GARAGE · 1-CAR SLOT' : 'FOR SALE · PRIVATE GARAGE'}
                    </div>
                    <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                      {g.name}
                    </h3>
                    <div className="text-[11px] text-stone-400 truncate">
                      {g.district} ({g.z}m)
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeAllVenueModals}
                  className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-stone-950/80 px-3 py-2 rounded-xl border border-stone-800 flex items-center justify-between">
                  <span className="text-stone-400">Cash</span>
                  <span className="font-black text-emerald-400">₦{gameState.walletNaira.toLocaleString()}</span>
                </div>
                <div className="bg-stone-950/80 px-3 py-2 rounded-xl border border-stone-800 flex items-center justify-between">
                  <span className="text-stone-400">Bank</span>
                  <span className="font-black text-sky-400">₦{(gameState.bankBalanceNaira ?? 0).toLocaleString()}</span>
                </div>
              </div>

              {!isOwned ? (
                <div className="space-y-3">
                  <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 text-xs text-stone-300 leading-relaxed">
                    Buy this private drive-in garage to store <strong className="text-emerald-300">1 vehicle</strong> safely on the map. Drive straight inside anytime to park or swap rides.
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={gameState.walletNaira < g.priceNaira}
                      onClick={() => {
                        if (onBuyGarage?.(g, 'WALLET')) {
                          soundEngine.playUpgradeChime();
                          triggerCashToast(-g.priceNaira, `🏠 Bought ${g.name}!`);
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl font-black font-['Bungee'] text-[11px] cursor-pointer ${
                        gameState.walletNaira >= g.priceNaira
                          ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                          : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      BUY CASH (₦{g.priceNaira.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      disabled={(gameState.bankBalanceNaira ?? 0) < g.priceNaira}
                      onClick={() => {
                        if (onBuyGarage?.(g, 'BANK')) {
                          soundEngine.playUpgradeChime();
                          triggerCashToast(0, `🏠 Bought ${g.name} via Bank!`);
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl font-black font-['Bungee'] text-[11px] cursor-pointer ${
                        (gameState.bankBalanceNaira ?? 0) >= g.priceNaira
                          ? 'bg-sky-400 hover:bg-sky-300 text-stone-950'
                          : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      BUY BANK (₦{g.priceNaira.toLocaleString()})
                    </button>
                  </div>
                  {totalAvail < g.priceNaira && (
                    <div className="text-[11px] font-mono text-amber-300 text-center">
                      Need ₦{g.priceNaira.toLocaleString()} in Cash or Bank to purchase this garage.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                      <span className="text-stone-400">Garage Slot (1/1)</span>
                      <span className={storedId ? 'text-emerald-400 font-black' : 'text-amber-300 font-bold'}>
                        {storedId ? 'OCCUPIED' : 'EMPTY'}
                      </span>
                    </div>
                    <div className="text-sm font-black text-white">
                      {storedPreset ? storedPreset.name : 'No vehicle parked inside yet'}
                    </div>
                    {hasParkedCarOutside && (
                      <div className="text-[11px] text-stone-400 font-mono">
                        Outside / Active Ride: <span className="text-amber-300">{activePreset.name}</span>
                      </div>
                    )}
                  </div>

                  {!storedId && hasParkedCarOutside && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onParkVehicleInGarage?.(g, activeId)) {
                          soundEngine.playDoorSlide(false);
                          isActiveVehicleParkedInGarageRef.current = true;
                          setIsActiveVehicleParkedInGarage(true);
                          engineRef.current?.setActiveVehicleParkedInGarage(true);
                          simRef.current.speed = 0;
                          simRef.current.isSteppedDown = true;
                          setIsSteppedDown(true);
                          setActiveGarageModal(null);
                          triggerCashToast(0, `🏠 Saved ${activePreset.name} inside garage!`);
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer active:scale-95"
                    >
                      PARK &amp; SAVE {activePreset.name.toUpperCase()} INSIDE
                    </button>
                  )}

                  {storedId && storedPreset && (
                    <button
                      type="button"
                      onClick={() => {
                        const swapId = hasParkedCarOutside && activeId !== storedId ? activeId : null;
                        pendingGarageSpawnRef.current = { x: driveOutX, z: g.z, yaw: driveOutYaw };
                        const ok = onRetrieveGarageVehicle?.(g, storedId, swapId);
                        if (ok) {
                          soundEngine.playHorn(false);
                          isActiveVehicleParkedInGarageRef.current = false;
                          setIsActiveVehicleParkedInGarage(false);
                          if (activeId === storedId) {
                            pendingGarageSpawnRef.current = null;
                            simRef.current.laneOffset = driveOutX;
                            simRef.current.distanceTraveled = g.z;
                            simRef.current.headingYaw = driveOutYaw;
                            simRef.current.speed = 0;
                            simRef.current.isSteppedDown = false;
                            setIsSteppedDown(false);
                            engineRef.current?.resetPlayerAt(driveOutX, g.z, driveOutYaw);
                          }
                          setActiveGarageModal(null);
                          triggerCashToast(0, `🔑 Driving out ${storedPreset.name}!`);
                        } else {
                          pendingGarageSpawnRef.current = null;
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer active:scale-95"
                    >
                      {hasParkedCarOutside && activeId !== storedId
                        ? `DRIVE OUT ${storedPreset.name.toUpperCase()} (SWAP WITH ${activePreset.name.toUpperCase()})`
                        : `DRIVE OUT ${storedPreset.name.toUpperCase()}`}
                    </button>
                  )}

                  {!storedId && !hasParkedCarOutside && (
                    <div className="text-[11px] font-mono text-stone-400 text-center py-1">
                      Drive any vehicle into this garage bay to park &amp; save it here.
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={closeAllVenueModals}
                className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs cursor-pointer"
              >
                🚪 Close Garage Menu
              </button>
            </div>
          </div>
        );
      })()}

      {/* 🅿️ FREE RESIDENTIAL PARKING MODAL (1 SLOT FOR 3-BED / 3 SLOTS FOR LEKKI & IKOYI DUPLEXES) */}
      {isHomeParkingOpen && parkedHouse && (() => {
        const slotIds = getHomeParkingSlotIds(parkedHouse.houseId as HouseTierId, apartmentUnitType);
        const activeId = gameState.bus.id;
        const activePreset = BUS_PRESETS[activeId] || gameState.bus;
        const hasParkedCarOutside = !isActiveVehicleParkedInGarage;

        return (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsHomeParkingOpen(false);
            }}
            className="fixed inset-0 z-[95] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
          >
            <div className="w-full max-w-md bg-stone-900 border-2 border-sky-400/80 rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-sky-300 shrink-0 text-xl font-black">
                    🅿️
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-black text-sky-300 uppercase tracking-wider">
                      FREE HOME PARKING · {slotIds.length} {slotIds.length === 1 ? 'BAY' : 'BAYS'}
                    </div>
                    <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                      {parkedHouse.name}
                    </h3>
                    <div className="text-[11px] text-stone-400 truncate">
                      {parkedHouse.locationName} ({parkedHouse.z}m)
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHomeParkingOpen(false)}
                  className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {slotIds.map((slotId, idx) => {
                  const storedId = garageStoredVehicles[slotId] || null;
                  const storedPreset = storedId ? (BUS_PRESETS[storedId] || null) : null;
                  return (
                    <div key={slotId} className="bg-stone-950 border border-stone-800 rounded-2xl p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                        <span className="text-stone-400">Free Bay #{idx + 1}</span>
                        <span className={storedId ? 'text-emerald-400 font-black' : 'text-amber-300 font-bold'}>
                          {storedId ? 'OCCUPIED' : 'OPEN BAY'}
                        </span>
                      </div>
                      <div className="text-sm font-black text-white">
                        {storedPreset ? storedPreset.name : 'No vehicle parked in this bay'}
                      </div>
                      {!storedId && hasParkedCarOutside && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onParkVehicleInHomeSlot?.(slotId, activeId)) {
                              soundEngine.playDoorSlide(false);
                              isActiveVehicleParkedInGarageRef.current = true;
                              setIsActiveVehicleParkedInGarage(true);
                              engineRef.current?.setActiveVehicleParkedInGarage(true);
                              simRef.current.speed = 0;
                              simRef.current.isSteppedDown = true;
                              setIsSteppedDown(true);
                              setIsHomeParkingOpen(false);
                              triggerCashToast(0, `🅿️ Parked ${activePreset.name} in Bay #${idx + 1}!`);
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-[11px] cursor-pointer active:scale-95"
                        >
                          PARK {activePreset.name.toUpperCase()} IN BAY #{idx + 1} (FREE)
                        </button>
                      )}
                      {storedId && storedPreset && (
                        <button
                          type="button"
                          onClick={() => {
                            const swapId = hasParkedCarOutside && activeId !== storedId ? activeId : null;
                            const ok = onRetrieveHomeSlotVehicle?.(slotId, storedId, swapId);
                            if (ok) {
                              soundEngine.playHorn(false);
                              isActiveVehicleParkedInGarageRef.current = false;
                              setIsActiveVehicleParkedInGarage(false);
                              engineRef.current?.setActiveVehicleParkedInGarage(false);
                              setIsHomeParkingOpen(false);
                              triggerCashToast(0, `🔑 Driving out ${storedPreset.name}!`);
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-[11px] cursor-pointer active:scale-95"
                        >
                          {hasParkedCarOutside && activeId !== storedId
                            ? `DRIVE OUT ${storedPreset.name.toUpperCase()} (SWAP WITH ${activePreset.name.toUpperCase()})`
                            : `DRIVE OUT ${storedPreset.name.toUpperCase()}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsHomeParkingOpen(false)}
                className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs cursor-pointer"
              >
                Close Home Parking
              </button>
            </div>
          </div>
        );
      })()}

      {/* 🏨 2D SHORT-LET HOTEL & ROOFTOP POOL INTERIOR */}
      {activeHotel2DId && (
        <ErrorBoundary fallbackTitle="Hotel suite hiccup" onRecover={() => setActiveHotel2DId(null)}>
          <HotelShortLet2D
            isOpen={true}
            hotelId={activeHotel2DId}
            gameState={gameState}
            bookedHotel={bookedHotel}
            playerGender={playerGender}
            equippedOutfitId={equippedOutfitId}
            graphicsQuality={graphicsQuality}
            laptopOwned={Boolean(laptopOwned)}
            laptopInBag={Boolean(laptopInBag)}
            laptopBroken={Boolean(laptopBroken)}
            onOpenLaptop={onOpenLaptop}
            onToggleLaptopInBag={_onToggleLaptopInBag}
            onBookHotel={(hotel, nights, payFrom) =>
              onBookHotel ? onBookHotel(hotel, nights, payFrom) : false
            }
            onUpdateFloor={(floor) => onUpdateHotelFloor?.(floor)}
            onCheckOut={() => {
              onCheckOutHotel?.();
              setActiveHotel2DId(null);
            }}
            onUpdateNeeds={(updates) => {
              setGameState((prev) => ({
                ...prev,
                needs: { ...prev.needs, ...updates },
              }));
            }}
            onSpendCash={(amount, reason) => {
              const snap = gameStateRef.current;
              if (snap.walletNaira < amount) {
                addFeedMessage(`⚠️ Need ₦${amount.toLocaleString()} cash for ${reason}!`);
                return false;
              }
              const nextW = snap.walletNaira - amount;
              gameStateRef.current = { ...snap, walletNaira: nextW };
              onUpdateSave?.({ walletNaira: nextW });
              setGameState((prev) => ({ ...prev, walletNaira: nextW }));
              return true;
            }}
            onOpenPhone={() => {
              setActiveHotel2DId(null);
              onOpenPhone();
            }}
            onOpenMap={onOpenMap}
            streetHeat={streetHeat}
            onReduceStreetHeat={onReduceStreetHeat}
            onExitToStreet={closeAllVenueModals}
            addFeedMessage={addFeedMessage}
          />
        </ErrorBoundary>
      )}

      {/* NPC Modal */}
      {activeNpc && (
        <ErrorBoundary fallbackTitle="NPC chat hiccup" onRecover={closeAllVenueModals}>
          <NpcInteractionModal
            npc={activeNpc}
            isOpen={true}
            walletNaira={gameState.walletNaira}
            onClose={() => {
              setActiveNpc(null);
              engineRef.current?.stepClearOfVenue();
            }}
            onSettleOrBuy={(cost, reward, msg) => {
              const nextWallet = Math.max(0, gameStateRef.current.walletNaira - cost + (reward?.cashNaira || 0));
              gameStateRef.current = { ...gameStateRef.current, walletNaira: nextWallet };
              onUpdateSave?.({ walletNaira: nextWallet });
              setGameState((prev) => ({
                ...prev,
                walletNaira: Math.max(0, prev.walletNaira - cost + (reward?.cashNaira || 0)),
              }));
              addFeedMessage(msg);
              setActiveNpc(null);
            }}
          />
        </ErrorBoundary>
      )}

      {/* 🤝 20 NAMED MAP NPC RAPPORT & STREET TASK MODAL */}
      {activeNamedNpc && (() => {
        const currentRapport = npcRapport[activeNamedNpc.id] ?? 0;
        const isFriend = currentRapport >= 40;
        const taskDone = completedNpcTaskIds.includes(activeNamedNpc.task.id);
        return (
          <ErrorBoundary fallbackTitle="Street contact hiccup" onRecover={closeAllVenueModals}>
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeAllVenueModals();
              }}
              className="fixed inset-0 z-[95] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
            >
              <div className="w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden bg-stone-900 border-2 border-emerald-400/80 rounded-3xl shadow-2xl">
                <div className="p-5 pb-3 flex items-start justify-between gap-3 border-b border-stone-800 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-2xl shrink-0">
                      {activeNamedNpc.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono font-black text-emerald-300 uppercase">
                          {activeNamedNpc.role}
                        </span>
                        {isFriend && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-400/60 text-emerald-300 text-[9px] font-mono font-black">
                            ★ FRIEND
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                        {activeNamedNpc.name}
                      </h3>
                      <div className="text-[11px] text-stone-400 truncate">
                        {activeNamedNpc.district} ({Math.round(activeNamedNpc.z)}m)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeAllVenueModals}
                    className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-4">
                  <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 text-xs text-stone-200 italic leading-relaxed">
                    &ldquo;{activeNamedNpc.greeting}&rdquo;
                  </div>

                  {activeNamedNpc.id === 'npc-alhaji-bangote' && (
                    <div className="bg-emerald-950/60 border border-emerald-400/50 rounded-2xl p-3.5 space-y-1">
                      <div className="text-[11px] font-mono font-black text-emerald-300 uppercase">
                        🏰 IKOYI BOURDILLON ESTATE UNLOCKED!
                      </div>
                      <p className="text-xs text-emerald-100 leading-relaxed">
                        Alhaji Balinko Bangote has cleared your security dossier! Bourdillon Gated Close, Eko Homes Agency, rareBnB, and Ikoyi Waterfront Mansion listings are now open.
                      </p>
                    </div>
                  )}

                  {/* Tunde "Wire" Cole Optional Clean-vs-Underground Pitch */}
                  {activeNamedNpc.id === WIRE_NPC_INFO.id && (
                    <div className="bg-stone-950 border border-purple-500/60 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-black uppercase text-purple-300">
                          OPTIONAL PATH · CLEAN VS. UNDERGROUND
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">100% Optional</span>
                      </div>
                      {(homeTierIndex ?? 0) < 1 &&
                      gameState.walletNaira + (gameState.bankBalanceNaira ?? 0) < 50000 ? (
                        <p className="text-xs text-stone-300 leading-relaxed">
                          &ldquo;Get at least a basic apartment or ₦50,000 bank cash first, then check me at any Lounge or right here if you want laptop setups.&rdquo;
                        </p>
                      ) : wireStatus === 'UNMET' ? (
                        <>
                          <p className="text-xs text-stone-200 leading-relaxed">
                            &ldquo;You sabi drive, boss, but real boys run laptops indoor. Accept my tech link or stay 100% legit — your choice, zero pressure.&rdquo;
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onAcceptWire?.();
                                soundEngine.playUpgradeChime();
                              }}
                              className="py-2 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-[11px] cursor-pointer"
                            >
                              💻 Accept Laptop Link
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeclineWire?.();
                                soundEngine.playCoin();
                              }}
                              className="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] cursor-pointer"
                            >
                              🛡️ I dey do my legit hustle
                            </button>
                          </div>
                        </>
                      ) : wireStatus === 'DECLINED' ? (
                        <div className="space-y-2">
                          <div className="text-xs text-emerald-300 font-bold">
                            ✅ Clean Hustle Respected — Zero LFCC / Underground Exposure
                          </div>
                          <button
                            type="button"
                            onClick={() => onAcceptWire?.()}
                            className="w-full py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] font-mono cursor-pointer"
                          >
                            Change mind &amp; link up with Wire
                          </button>
                        </div>
                      ) : (() => {
                        const liveUsdRate = getLiveUsdNgnRate(naijaVest?.marketPricesNaira?.USDT ?? usdtNairaPrice);
                        const getWireCryptoUsd = (src: CryptoPaymentSource): number => {
                          if (src === 'LAPTOP_BTC') return btcToUsd(laptopBtcBalance);
                          const units = naijaVest?.cryptoHoldings?.[src] || 0;
                          const priceNgn =
                            naijaVest?.marketPricesNaira?.[src] || MARKET_ASSET_MAP[src]?.basePriceNaira || 0;
                          return (units * priceNgn) / Math.max(1, liveUsdRate);
                        };
                        const starterUsdCost =
                          Math.round((WIRE_NPC_INFO.laptopPriceNaira / Math.max(1, liveUsdRate)) * 100) / 100;
                        const selectedBalUsd = getWireCryptoUsd(wireNpcCryptoSource);
                        const rigUnlocked =
                          wireCole100kRigUnlocked ||
                          wireColeTotalUsdTraded >= WIRE_COLE_HACKED_RIG_MILESTONE_USD;

                        return (
                          <div className="space-y-2.5">
                            {/* Crypto-Only Wallet Selector */}
                            <div className="p-2 rounded-xl bg-stone-900 border border-purple-500/35 space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] font-mono">
                                <span className="font-bold text-purple-300 uppercase">Crypto-Only Payment</span>
                                <span className="text-amber-300 font-bold">
                                  ${selectedBalUsd.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {(
                                  ['LAPTOP_BTC', ...NAIJAVEST_CRYPTO.map((c) => c.id as CryptoSymbol)] as CryptoPaymentSource[]
                                ).map((src) => {
                                  const bal = getWireCryptoUsd(src);
                                  return (
                                    <button
                                      key={src}
                                      type="button"
                                      onClick={() => setWireNpcCryptoSource(src)}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                                        wireNpcCryptoSource === src
                                          ? 'bg-purple-500 text-white border-purple-300'
                                          : bal > 0
                                            ? 'bg-stone-950 text-emerald-300 border-emerald-500/35'
                                            : 'bg-stone-950 text-stone-500 border-stone-800'
                                      }`}
                                    >
                                      {src === 'LAPTOP_BTC' ? 'PC BTC' : src} ${Math.floor(bal).toLocaleString()}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {laptopOwned ? (
                              <div className="text-xs text-purple-200 font-bold">
                                💻 {laptopTier === 'HACKED_RIG' ? 'Hacked PC Rig' : 'Starter EkoBook'} active on desk! Open indoors with power ON.
                              </div>
                            ) : (
                              <div className="flex flex-col gap-1.5">
                                <div className="text-xs text-stone-200">
                                  Starter Workstation Laptop (Crypto only ·{' '}
                                  <strong className="text-amber-300">
                                    ~${starterUsdCost.toLocaleString()} / ₦{WIRE_NPC_INFO.laptopPriceNaira.toLocaleString()}
                                  </strong>
                                  · Fraud $50–$220)
                                </div>
                                {!hasDeskAndChair && (
                                  <div className="px-2.5 py-1.5 rounded-lg bg-amber-950/60 border border-amber-400/50 text-[11px] text-amber-200 font-semibold">
                                    🪑 Desk &amp; Chair Set required first: Buy it in your house Room Furniture shop before buying a Laptop.
                                  </div>
                                )}
                                <button
                                  type="button"
                                  disabled={!hasDeskAndChair || selectedBalUsd + 0.5 < starterUsdCost}
                                  onClick={() => {
                                    const ok = onBuyLaptop?.(wireNpcCryptoSource);
                                    setWireNpcFeedback({
                                      ok: Boolean(ok),
                                      text: ok
                                        ? `Starter EkoBook purchased with ${wireNpcCryptoSource === 'LAPTOP_BTC' ? 'PC BTC' : wireNpcCryptoSource}!`
                                        : `Need ~$${starterUsdCost.toLocaleString()} in ${wireNpcCryptoSource === 'LAPTOP_BTC' ? 'PC BTC' : wireNpcCryptoSource} (Crypto only).`,
                                    });
                                  }}
                                  className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] cursor-pointer"
                                >
                                  {hasDeskAndChair
                                    ? `Buy Starter PC (~$${starterUsdCost.toLocaleString()} Crypto)`
                                    : 'Need Desk Set'}
                                </button>
                              </div>
                            )}

                            {/* Hacked PC Rig ($100k OTC Milestone) */}
                            <div className="p-2.5 rounded-xl bg-fuchsia-950/35 border border-fuchsia-500/40 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] font-black text-fuchsia-300">
                                <span>⚡ Hacked PC Rig (${HACKED_RIG_PRICE_USD.toLocaleString()} Crypto)</span>
                                {hackedRigReserveCount > 0 && (
                                  <span className="text-[10px] font-mono text-emerald-300">
                                    Reserve: {hackedRigReserveCount}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-stone-300">
                                $180–$750 fraud · 20–40mo lifespan · Heavy internet data &amp; electricity load.
                              </div>
                              {!rigUnlocked ? (
                                <div className="text-[10px] font-mono text-amber-300">
                                  Trade ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $
                                  {WIRE_COLE_HACKED_RIG_MILESTONE_USD.toLocaleString()} with Wire Cole to unlock.
                                </div>
                              ) : (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-300">
                                    <span>
                                      {wireColeHackedRigDailyCount}/{HACKED_RIG_DAILY_LIMIT}/day ·{' '}
                                      {wireColeHackedRigMonthlyCount}/{HACKED_RIG_MONTHLY_LIMIT}/mo
                                    </span>
                                    <div className="flex gap-1">
                                      {[1, 2, 3].map((q) => (
                                        <button
                                          key={q}
                                          type="button"
                                          onClick={() => setWireNpcRigQty(q)}
                                          className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                                            wireNpcRigQty === q
                                              ? 'bg-fuchsia-500 text-white'
                                              : 'bg-stone-900 text-stone-400 border border-stone-700'
                                          }`}
                                        >
                                          ×{q}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={
                                      !hasDeskAndChair ||
                                      !onBuyHackedPcRig ||
                                      selectedBalUsd + 0.5 < HACKED_RIG_PRICE_USD * wireNpcRigQty ||
                                      wireColeHackedRigDailyCount + wireNpcRigQty > HACKED_RIG_DAILY_LIMIT ||
                                      wireColeHackedRigMonthlyCount + wireNpcRigQty > HACKED_RIG_MONTHLY_LIMIT
                                    }
                                    onClick={() => {
                                      if (!onBuyHackedPcRig) return;
                                      const res = onBuyHackedPcRig(wireNpcCryptoSource, wireNpcRigQty);
                                      setWireNpcFeedback({ ok: res.ok, text: res.msg });
                                    }}
                                    className="w-full py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] cursor-pointer"
                                  >
                                    Buy {wireNpcRigQty} Hacked Rig{wireNpcRigQty > 1 ? 's' : ''} ($
                                    {(HACKED_RIG_PRICE_USD * wireNpcRigQty).toLocaleString()} Crypto)
                                  </button>
                                </div>
                              )}
                            </div>

                            {wireNpcFeedback && (
                              <div
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono border ${
                                  wireNpcFeedback.ok
                                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                                    : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                                }`}
                              >
                                {wireNpcFeedback.text}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Ahmeda (Island Drug Kingpin) Bulk Wholesale Offload */}
                  {activeNamedNpc.id === AHMEDA_KINGPIN_INFO.id && (() => {
                    let unitsCount = 0;
                    let wholesaleValue = 0;
                    const countStashMap = (map?: Partial<Record<DrugItemId, number>>) => {
                      if (!map) return;
                      (Object.entries(map) as [DrugItemId, number][]).forEach(([itemId, qty]) => {
                        const q = Math.max(0, Math.floor(qty || 0));
                        if (q <= 0) return;
                        const spec = DRUG_MAP[itemId];
                        if (!spec) return;
                        unitsCount += q;
                        wholesaleValue += Math.round(spec.sellPriceNaira * AHMEDA_KINGPIN_INFO.wholesaleMultiplier) * q;
                      });
                    };
                    countStashMap(drugInventory);
                    Object.values(vehicleHiddenStorage || {}).forEach((vMap) => countStashMap(vMap));
                    const kushAvail = Math.max(0, Math.floor(kushGrams || 0));
                    const kushValue = kushAvail * AHMEDA_KINGPIN_INFO.kushBulkRatePerGramNaira;
                    const totalWholesalePayout = wholesaleValue + kushValue;
                    const hasBulkStock = unitsCount > 0 || kushAvail > 0;

                    return (
                      <div className="bg-stone-950 border-2 border-emerald-500/60 rounded-2xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-black uppercase text-emerald-300">
                            👑 ISLAND BULK WHOLESALE · 0% STREET HEAT
                          </span>
                          <span className="text-[10px] font-mono text-amber-300 font-bold">
                            ~62% Wholesale · Instant Clear
                          </span>
                        </div>
                        <p className="text-xs text-stone-200 leading-relaxed">
                          &ldquo;No need risking patrol stops or small corners if you carry heavy weight. Drop your entire stash with me at once — lower margin, zero police heat. Want full street profits? Run corners or check Darkweb hotspots.&rdquo;
                        </p>
                        <div className="grid grid-cols-3 gap-2 text-center bg-stone-900 rounded-xl p-2 font-mono text-[10.5px]">
                          <div>
                            <div className="text-stone-400 text-[9px]">Pack Stash</div>
                            <div className="font-black text-white">{unitsCount} units</div>
                          </div>
                          <div>
                            <div className="text-stone-400 text-[9px]">Kush Bulk</div>
                            <div className="font-black text-emerald-300">{kushAvail}g</div>
                          </div>
                          <div>
                            <div className="text-stone-400 text-[9px]">Bulk Quote</div>
                            <div className="font-black text-amber-300">₦{totalWholesalePayout.toLocaleString()}</div>
                          </div>
                        </div>
                        {ahmedaTotalBulkSoldNaira > 0 && (
                          <div className="text-[10px] font-mono text-stone-400 text-center">
                            Lifetime Bulk Sold to Ahmeda: <strong className="text-emerald-300">₦{ahmedaTotalBulkSoldNaira.toLocaleString()}</strong>
                          </div>
                        )}
                        {hasBulkStock ? (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (onSellBulkToAhmeda?.('WALLET')) {
                                  soundEngine.playCoin();
                                }
                              }}
                              className="py-2.5 px-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-[10.5px] cursor-pointer"
                            >
                              💵 SELL ALL (CASH)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (onSellBulkToAhmeda?.('BANK')) {
                                  soundEngine.playCoin();
                                }
                              }}
                              className="py-2.5 px-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-[10.5px] cursor-pointer"
                            >
                              🏦 SELL ALL (BANK)
                            </button>
                          </div>
                        ) : (
                          <div className="px-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-[11px] font-mono text-stone-400 text-center">
                            Carry Drugs or Kush in your stash/trunk to offload in bulk to Ahmeda.
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Rapport Meter (Real tasks only — no instant greet cheese) */}
                  <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-stone-400">Street Rapport</span>
                      <span className="font-black text-emerald-400">
                        {currentRapport} / 100 {isFriend ? '· Friends List ✓' : '(40+ for Friend)'}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-stone-900 rounded-full overflow-hidden border border-stone-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                        style={{ width: `${Math.min(100, currentRapport)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug">
                      Complete real driving &amp; delivery tasks for {activeNamedNpc.name} to build your rapport up to 100/100.
                    </div>
                  </div>

                  {/* Street Task */}
                  <div className="bg-stone-950 border border-amber-500/40 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-black text-amber-400 uppercase">
                        STREET HUSTLE TASK
                      </span>
                      <span className="text-[11px] font-mono font-black text-emerald-400">
                        +₦{activeNamedNpc.task.rewardNaira.toLocaleString()} · +{taskDone ? 20 : activeNamedNpc.task.rapportGain} Rapport
                      </span>
                    </div>
                    <div className="text-sm font-black text-white">{activeNamedNpc.task.title}</div>
                    <p className="text-xs text-stone-300 leading-relaxed">{activeNamedNpc.task.description}</p>
                    <div className="text-[11px] font-mono text-cyan-300">
                      📍 Route: {activeNamedNpc.district} ➔ {activeNamedNpc.task.destName}
                    </div>
                    {taskDone && activeNamedNpcTask?.taskId !== activeNamedNpc.task.id && (
                      <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono font-bold text-[10.5px]">
                        ✅ Completed before · Repeatable (+₦{activeNamedNpc.task.rewardNaira.toLocaleString()} &amp; +20 real Rapport)
                      </div>
                    )}
                    {activeNamedNpcTask?.taskId === activeNamedNpc.task.id ? (
                      <div className="w-full py-2.5 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-200 text-center font-mono font-bold text-xs">
                        🚗 ACTIVE: Drive to {activeNamedNpcTask.destName} to finish this job!
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const ok = onStartNamedNpcTask ? onStartNamedNpcTask(activeNamedNpc, true) : false;
                          if (ok) {
                            closeAllVenueModals();
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer active:scale-95"
                      >
                        🚗 {taskDone ? 'REPEAT' : 'ACCEPT'} &amp; DRIVE TO {activeNamedNpc.task.destName.toUpperCase()} (+₦{activeNamedNpc.task.rewardNaira.toLocaleString()})
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-stone-800 shrink-0 bg-stone-900">
                  <button
                    type="button"
                    onClick={closeAllVenueModals}
                    className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs cursor-pointer"
                  >
                    🚪 Leave &amp; Return to Street
                  </button>
                </div>
              </div>
            </div>
          </ErrorBoundary>
        );
      })()}

      {/* 🔥 Roadside Suya & Shortcut Street Shop Modal */}
      {activeMarketVendor && (() => {
        const kind = activeMarketVendor.kind;
        const goodsType = activeMarketVendor.goodsType;
        type VendorItem = {
          id: string;
          name: string;
          icon: string;
          price: number;
          effectLabel: string;
          bagItemId?: string;
          bagDesc?: string;
          isRawFood?: boolean;
          hunger?: number;
          energy?: number;
          fun?: number;
          coolHeat?: boolean;
          healthBoost?: number;
        };
        const OSHODI_RAW_FOOD_BY_GOODS_TYPE: Record<string, VendorItem[]> = {
          PEPPER_PRODUCE: [
            { id: 'osh-tom', bagItemId: 'item-tomato-pepper', name: 'Basket of Fresh Tomatoes', icon: '🍅', price: 900, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Fresh vine-ripened Oshodi tomatoes for stew & jollof.', isRawFood: true },
            { id: 'osh-rodo', bagItemId: 'item-tomato-pepper', name: 'Ata Rodo (Scotch Bonnet)', icon: '🌶️', price: 500, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Fiery red Scotch bonnet peppers for stews & sauces.', isRawFood: true },
            { id: 'osh-tatashe', bagItemId: 'item-tomato-pepper', name: 'Red Tatashe Bell Peppers', icon: '🫑', price: 700, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Sweet red tatashe peppers for smoky party jollof.', isRawFood: true },
            { id: 'osh-shombo', bagItemId: 'osh-raw-shombo', name: 'Long Shombo Chili Pack', icon: '🌶️', price: 450, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Slim red shombo peppers for rich pepper sauce.', isRawFood: true },
            { id: 'osh-habanero', bagItemId: 'osh-raw-yellow-pepper', name: 'Yellow Nsukka Pepper', icon: '💛', price: 650, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Aromatic yellow pepper for peppersoup & beans.', isRawFood: true },
          ],
          GRAINS_TUBERS: [
            { id: 'osh-yam', bagItemId: 'item-yam', name: 'Big Tuber of Abuja Yam', icon: '🍠', price: 1800, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Starchy white yam tuber for boiling, frying or pounding.', isRawFood: true },
            { id: 'osh-sweet-pot', bagItemId: 'osh-raw-sweet-potato', name: 'Sweet Potato Heap (2kg)', icon: '🥔', price: 1000, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Fresh Nigerian sweet potatoes ready to fry or boil.', isRawFood: true },
            { id: 'osh-irish-pot', bagItemId: 'osh-raw-irish-potato', name: 'Jos Irish Potatoes (2kg)', icon: '🥔', price: 1400, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Firm raw Jos potatoes for chips & porridge.', isRawFood: true },
            { id: 'osh-water-yam', bagItemId: 'osh-raw-water-yam', name: 'Raw Water Yam (Ikokore)', icon: '🍠', price: 1300, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Fresh water yam for grating into ikokore porridge.', isRawFood: true },
          ],
          RICE_BEANS: [
            { id: 'osh-rice', bagItemId: 'item-rice', name: 'Long-Grain Raw Rice (2kg)', icon: '🍚', price: 2400, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Uncooked parboiled long-grain rice.', isRawFood: true },
            { id: 'osh-garri', bagItemId: 'item-garri', name: 'Ijebu Yellow Garri (Mudu)', icon: '🥣', price: 1100, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Dry crunchy Ijebu yellow garri.', isRawFood: true },
            { id: 'osh-oloyin', bagItemId: 'osh-raw-oloyin-beans', name: 'Raw Oloyin Honey Beans', icon: '🫘', price: 1600, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Sweet brown honey beans for porridge or akara.', isRawFood: true },
            { id: 'osh-ofada', bagItemId: 'osh-raw-ofada-rice', name: 'Local Ofada Brown Rice', icon: '🌾', price: 2600, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Aromatic unpolished Ogun Ofada rice.', isRawFood: true },
            { id: 'osh-blackeye', bagItemId: 'osh-raw-white-beans', name: 'Black-Eyed White Beans', icon: '🫘', price: 1350, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Clean raw white beans ideal for moi-moi.', isRawFood: true },
          ],
          MEAT_POULTRY: [
            { id: 'osh-beef', bagItemId: 'item-beef-chicken', name: 'Fresh Raw Beef Cut (1kg)', icon: '🥩', price: 3200, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Butcher-fresh raw cow beef for stew & soup.', isRawFood: true },
            { id: 'osh-chicken', bagItemId: 'item-beef-chicken', name: 'Raw Whole Dressed Chicken', icon: '🍗', price: 3800, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Cleaned raw whole chicken ready to season & cook.', isRawFood: true },
            { id: 'osh-goat', bagItemId: 'osh-raw-goat-meat', name: 'Fresh Goat Meat Pack (1kg)', icon: '🍖', price: 3600, effectLabel: 'Raw Protein · Goes to Bag', bagDesc: 'Fresh raw goat meat cuts for peppersoup & asun.', isRawFood: true },
            { id: 'osh-turkey', bagItemId: 'osh-raw-turkey', name: 'Raw Turkey Wings (1kg)', icon: '🦃', price: 3400, effectLabel: 'Raw Protein · Goes to Bag', bagDesc: 'Meaty raw turkey wings for grilling or stew.', isRawFood: true },
            { id: 'osh-ponmo', bagItemId: 'osh-raw-ponmo', name: 'Raw Cow Skin (Ponmo)', icon: '🥩', price: 1200, effectLabel: 'Raw Protein · Goes to Bag', bagDesc: 'Washed raw cow skin for rich Nigerian soups.', isRawFood: true },
          ],
          PLANTAIN_FRUITS: [
            { id: 'osh-ripe-pl', bagItemId: 'item-plantain', name: 'Ripe Plantain Bunch (Dodo)', icon: '🍌', price: 1200, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Fresh yellow plantains ready to slice and fry.', isRawFood: true },
            { id: 'osh-unripe-pl', bagItemId: 'osh-raw-unripe-plantain', name: 'Unripe Green Plantain', icon: '🍌', price: 1000, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Green plantain bunch for boiling or chips.', isRawFood: true },
            { id: 'osh-banana', bagItemId: 'osh-raw-banana', name: 'Fresh Sweet Banana Hand', icon: '🍌', price: 700, effectLabel: 'Fresh Fruit · Goes to Bag', bagDesc: 'Sweet local bananas straight from the farm.', isRawFood: true },
            { id: 'osh-avocado', bagItemId: 'osh-raw-avocado', name: 'Fresh Pear / Avocado (3pcs)', icon: '🥑', price: 900, effectLabel: 'Fresh Fruit · Goes to Bag', bagDesc: 'Creamy raw avocados.', isRawFood: true },
            { id: 'osh-pineapple', bagItemId: 'osh-raw-pineapple', name: 'Whole Sweet Pineapple', icon: '🍍', price: 1100, effectLabel: 'Fresh Fruit · Goes to Bag', bagDesc: 'Ripe whole juicy pineapple.', isRawFood: true },
          ],
          FISH_SEAFOOD: [
            { id: 'osh-titus', bagItemId: 'osh-raw-titus-fish', name: 'Raw Titus Mackerel (2pcs)', icon: '🐟', price: 2200, effectLabel: 'Raw Seafood · Goes to Bag', bagDesc: 'Fresh frozen Titus mackerel ready to clean & stew.', isRawFood: true },
            { id: 'osh-catfish', bagItemId: 'osh-raw-catfish', name: 'Live Point & Kill Catfish', icon: '🐠', price: 2800, effectLabel: 'Raw Seafood · Goes to Bag', bagDesc: 'Fresh raw catfish for peppersoup.', isRawFood: true },
            { id: 'osh-stockfish', bagItemId: 'osh-raw-stockfish', name: 'Dry Stockfish Head (Okporoko)', icon: '🐟', price: 1900, effectLabel: 'Raw Seafood · Goes to Bag', bagDesc: 'Dried stockfish cuts for egusi & ogbono soups.', isRawFood: true },
            { id: 'osh-crayfish', bagItemId: 'osh-raw-crayfish', name: 'Whole Dry Crayfish Cup', icon: '🦐', price: 1100, effectLabel: 'Raw Seafood · Goes to Bag', bagDesc: 'Sun-dried crayfish for deep soup flavor.', isRawFood: true },
            { id: 'osh-periwinkle', bagItemId: 'osh-raw-periwinkle', name: 'Fresh Periwinkle (Isam)', icon: '🐚', price: 850, effectLabel: 'Raw Seafood · Goes to Bag', bagDesc: 'Washed raw periwinkles for afang & edikang ikong.', isRawFood: true },
          ],
          LEAVES_VEGGIES: [
            { id: 'osh-ugu', bagItemId: 'osh-raw-ugu', name: 'Fresh Ugu Pumpkin Leaves', icon: '🥬', price: 600, effectLabel: 'Raw Greens · Goes to Bag', bagDesc: 'Crisp fluted pumpkin leaves for soups & porridge.', isRawFood: true },
            { id: 'osh-ewedu', bagItemId: 'osh-raw-ewedu', name: 'Fresh Ewedu Jute Bunch', icon: '🌿', price: 400, effectLabel: 'Raw Greens · Goes to Bag', bagDesc: 'Tender raw ewedu leaves for amala.', isRawFood: true },
            { id: 'osh-efo', bagItemId: 'osh-raw-efo', name: 'Fresh Efo Shoko Greens', icon: '🥬', price: 500, effectLabel: 'Raw Greens · Goes to Bag', bagDesc: 'Leafy Nigerian spinach for efo riro.', isRawFood: true },
            { id: 'osh-okro', bagItemId: 'osh-raw-okro', name: 'Fresh Green Okro Basket', icon: '🥒', price: 650, effectLabel: 'Raw Veggie · Goes to Bag', bagDesc: 'Young tender okro pods for draw soup.', isRawFood: true },
            { id: 'osh-carrot', bagItemId: 'osh-raw-carrot-cabbage', name: 'Carrots & Green Cabbage', icon: '🥕', price: 850, effectLabel: 'Raw Veggie · Goes to Bag', bagDesc: 'Crisp raw carrots and green cabbage head.', isRawFood: true },
          ],
          ONIONS_SPICES: [
            { id: 'osh-onions', bagItemId: 'item-seasoning-oil', name: 'Red Kano Onions Mesh', icon: '🧅', price: 900, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Strong aromatic red onions.', isRawFood: true },
            { id: 'osh-ginger', bagItemId: 'osh-raw-ginger', name: 'Fresh Raw Ginger Roots', icon: '🫚', price: 550, effectLabel: 'Raw Spice · Goes to Bag', bagDesc: 'Spicy raw ginger bulbs for stews & zobo.', isRawFood: true },
            { id: 'osh-garlic', bagItemId: 'osh-raw-garlic', name: 'Raw Garlic Bulbs Pack', icon: '🧄', price: 600, effectLabel: 'Raw Spice · Goes to Bag', bagDesc: 'Fresh raw garlic cloves.', isRawFood: true },
            { id: 'osh-iru', bagItemId: 'osh-raw-iru', name: 'Locust Beans (Iru Woro)', icon: '🫘', price: 450, effectLabel: 'Raw Spice · Goes to Bag', bagDesc: 'Fermented locust beans for authentic soup aroma.', isRawFood: true },
            { id: 'osh-curry', bagItemId: 'item-seasoning-oil', name: 'Thyme, Curry & Seasoning', icon: '🧂', price: 750, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Raw dried herbs and kitchen seasoning.', isRawFood: true },
          ],
          OILS_STAPLES: [
            { id: 'osh-palm-oil', bagItemId: 'item-seasoning-oil', name: 'Red Palm Oil (1L Bottle)', icon: '🫙', price: 1800, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Unrefined Edo red palm oil.', isRawFood: true },
            { id: 'osh-gnut-oil', bagItemId: 'item-seasoning-oil', name: 'Groundnut Oil (1L Bottle)', icon: '🛢️', price: 2100, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Pure raw vegetable/groundnut cooking oil.', isRawFood: true },
            { id: 'osh-egusi', bagItemId: 'osh-raw-egusi', name: 'Raw Egusi Melon Seeds', icon: '🥜', price: 1500, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Shelled raw melon seeds ready to blend.', isRawFood: true },
            { id: 'osh-ogbono', bagItemId: 'osh-raw-ogbono', name: 'Raw Ogbono Mango Seeds', icon: '🌰', price: 1950, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Premium drawing ogbono seeds.', isRawFood: true },
            { id: 'osh-groundnut', bagItemId: 'osh-raw-groundnut', name: 'Raw Shelled Groundnuts', icon: '🥜', price: 950, effectLabel: 'Raw Staple · Goes to Bag', bagDesc: 'Dry raw groundnuts for roasting or soup.', isRawFood: true },
          ],
          EGGS_ROOTS: [
            { id: 'osh-eggs', bagItemId: 'item-eggs', name: 'Raw Farm Egg Crate (30)', icon: '🥚', price: 3200, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: 'Fresh raw poultry eggs straight from the farm.', isRawFood: true },
            { id: 'osh-half-eggs', bagItemId: 'item-eggs', name: 'Raw Farm Eggs (Half Crate)', icon: '🥚', price: 1700, effectLabel: 'Raw Ingredient · Goes to Bag', bagDesc: '15 fresh raw eggs packed carefully.', isRawFood: true },
            { id: 'osh-corn', bagItemId: 'osh-raw-fresh-corn', name: 'Fresh Raw Corn Cobs (6pcs)', icon: '🌽', price: 800, effectLabel: 'Raw Produce · Goes to Bag', bagDesc: 'Sweet uncooked maize on the cob.', isRawFood: true },
            { id: 'osh-cassava', bagItemId: 'osh-raw-cassava', name: 'Raw Cassava Tubers', icon: '🥔', price: 950, effectLabel: 'Raw Root · Goes to Bag', bagDesc: 'Harvest-fresh raw cassava roots.', isRawFood: true },
            { id: 'osh-cocoyam', bagItemId: 'osh-raw-cocoyam', name: 'Fresh Cocoyam (Ede)', icon: '🥔', price: 1100, effectLabel: 'Raw Root · Goes to Bag', bagDesc: 'Raw cocoyam for thickening soups.', isRawFood: true },
          ],
        };
        const catalog: VendorItem[] =
          kind === 'SUYA'
            ? [
                { id: 'suya-beef', name: 'Hot Charcoal Beef Suya + Yaji', icon: '🥩', price: 800, effectLabel: '+45 Hunger · +15 Energy · +15 Fun', hunger: 45, energy: 15, fun: 15 },
                { id: 'suya-tozo', name: 'Tozo Suya & Grilled Masa', icon: '🔥', price: 1200, effectLabel: '+55 Hunger · +25 Fun', hunger: 55, energy: 10, fun: 25 },
                { id: 'suya-malt', name: 'Chilled Malt & Onions Pack', icon: '🥤', price: 500, effectLabel: '+25 Energy · +15 Fun', hunger: 10, energy: 25, fun: 15 },
              ]
            : kind === 'BUKKA'
            ? [
                { id: 'bukka-jollof', name: 'Party Jollof & Fried Plantain', icon: '🍛', price: 1200, effectLabel: '+55 Hunger · +20 Energy', hunger: 55, energy: 20, fun: 12 },
                { id: 'bukka-amala', name: 'Amala, Ewedu & Assorted', icon: '🍲', price: 1500, effectLabel: '+65 Hunger · +25 Energy', hunger: 65, energy: 25, fun: 15 },
                { id: 'bukka-peppersoup', name: 'Hot Goat Meat Peppersoup', icon: '🥣', price: 1000, effectLabel: '+35 Hunger · +30 Energy', hunger: 35, energy: 30, fun: 18 },
              ]
            : kind === 'PROVISIONS'
            ? [
                { id: 'prov-gala', name: 'Gala Sausage Roll + Lacasera', icon: '🥐', price: 600, effectLabel: '+28 Hunger · +18 Energy', hunger: 28, energy: 18, fun: 10 },
                { id: 'prov-water', name: 'Cold Bottled Water Pack', icon: '💧', price: 400, effectLabel: '+22 Energy · +8 Fun', hunger: 8, energy: 22, fun: 8 },
                { id: 'prov-coolant', name: 'Bottled Radiator Water', icon: '❄️', price: 900, effectLabel: 'Cools Engine +10% Health', coolHeat: true, healthBoost: 10 },
              ]
            : kind === 'SPARES'
            ? [
                { id: 'spares-coolant', name: 'Express Coolant Flush', icon: '🧊', price: 1200, effectLabel: 'Cools Engine to 20°C · +15% Health', coolHeat: true, healthBoost: 15 },
                { id: 'spares-oil', name: 'Engine Oil Top-Up & Belt', icon: '🛢️', price: 1500, effectLabel: '+20% Vehicle Health', healthBoost: 20 },
                { id: 'spares-plugs', name: 'Spark Plugs & Brake Pad Patch', icon: '🔧', price: 2200, effectLabel: '+30% Vehicle Health', healthBoost: 30 },
              ]
            : OSHODI_RAW_FOOD_BY_GOODS_TYPE[goodsType || 'PEPPER_PRODUCE'] ||
              OSHODI_RAW_FOOD_BY_GOODS_TYPE.PEPPER_PRODUCE;

        const badgeIcon =
          kind === 'SUYA'
            ? '🔥'
            : kind === 'BUKKA'
            ? '🍲'
            : kind === 'PROVISIONS'
            ? '🏪'
            : kind === 'SPARES'
            ? '🔧'
            : goodsType === 'FISH_SEAFOOD'
            ? '🐟'
            : goodsType === 'MEAT_POULTRY'
            ? '🥩'
            : goodsType === 'LEAVES_VEGGIES'
            ? '🥬'
            : goodsType === 'RICE_BEANS'
            ? '🍚'
            : goodsType === 'GRAINS_TUBERS'
            ? '🍠'
            : goodsType === 'PLANTAIN_FRUITS'
            ? '🍌'
            : goodsType === 'ONIONS_SPICES'
            ? '🧅'
            : goodsType === 'OILS_STAPLES'
            ? '🫙'
            : goodsType === 'EGGS_ROOTS'
            ? '🥚'
            : '🍅';
        const kindLabel =
          kind === 'SUYA'
            ? 'Roadside Charcoal Suya Stand'
            : kind === 'BUKKA'
            ? 'Shortcut Street Bukka Kitchen'
            : kind === 'PROVISIONS'
            ? 'Shortcut Provisions Kiosk'
            : kind === 'SPARES'
            ? 'Ladipo Shortcut Auto Spares'
            : 'Oshodi Raw Food Stall';

        return (
          <ErrorBoundary fallbackTitle="Street stall hiccup" onRecover={closeAllVenueModals}>
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeAllVenueModals();
              }}
              className="fixed inset-0 z-[90] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
            >
              <div className="w-full max-w-sm max-h-[90dvh] flex flex-col overflow-hidden bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="flex items-start justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-2xl shrink-0">
                      {badgeIcon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider truncate">
                        {kindLabel}
                      </div>
                      <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                        {activeMarketVendor.name || 'Street Vendor'}
                      </h3>
                      <div className="text-[11px] text-stone-400 truncate">{activeMarketVendor.specialty || 'Lagos Raw Food Stall'}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeAllVenueModals}
                    className="px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer shrink-0"
                  >
                    Close
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs font-mono bg-stone-950/80 px-3 py-2 rounded-xl border border-stone-800 shrink-0">
                  <span className="text-stone-400">Pocket Cash</span>
                  <span className="font-black text-emerald-400 tabular-nums">
                    ₦{gameState.walletNaira.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2 overflow-y-auto pr-0.5 flex-1 min-h-0">
                  {catalog.map((item) => {
                    const canAfford = gameState.walletNaira >= item.price;
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-stone-950 border border-stone-800 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{item.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{item.name}</div>
                            <div className="text-[10px] font-mono text-amber-300 truncate">{item.effectLabel}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            if (gameStateRef.current.walletNaira < item.price) {
                              addFeedMessage(`⚠️ Need ₦${item.price.toLocaleString()} pocket cash for ${item.name}.`);
                              return;
                            }
                            soundEngine.playCoin();
                            const nextWallet = gameStateRef.current.walletNaira - item.price;
                            if (item.isRawFood) {
                              const targetId = item.bagItemId || item.id;
                              const currInv = [...(gameStateRef.current.inventory || [])];
                              const existingIdx = currInv.findIndex((it) => it.id === targetId);
                              if (existingIdx >= 0) {
                                currInv[existingIdx] = {
                                  ...currInv[existingIdx],
                                  quantity: currInv[existingIdx].quantity + 1,
                                };
                              } else {
                                currInv.push({
                                  id: targetId,
                                  name: item.name,
                                  category: 'GROCERY',
                                  quantity: 1,
                                  icon: item.icon,
                                  description: item.bagDesc || `Raw food from ${activeMarketVendor.name} at Oshodi Market.`,
                                  effect: 'Raw food ingredient · Cook at home',
                                });
                              }
                              gameStateRef.current = {
                                ...gameStateRef.current,
                                walletNaira: nextWallet,
                                inventory: currInv,
                              };
                              onUpdateSave?.({
                                walletNaira: nextWallet,
                                bagInventory: currInv,
                              });
                              setGameState((prev) => ({
                                ...prev,
                                walletNaira: nextWallet,
                                inventory: currInv,
                              }));
                              triggerCashToast(-item.price, `${item.icon} ${item.name}`);
                              addFeedMessage(
                                `${badgeIcon} ${activeMarketVendor.name}: Bought raw ${item.name} (-₦${item.price.toLocaleString()}) · Added to Bag!`
                              );
                              return;
                            }
                            const currNeeds = gameStateRef.current.needs;
                            const nextNeeds = {
                              ...currNeeds,
                              hunger: Math.min(100, currNeeds.hunger + (item.hunger || 0)),
                              energy: Math.min(100, currNeeds.energy + (item.energy || 0)),
                              fun: Math.min(100, currNeeds.fun + (item.fun || 0)),
                            };
                            let nextHeat = simRef.current.heat;
                            let nextHealth = simRef.current.health;
                            if (item.coolHeat) {
                              nextHeat = 20;
                              simRef.current.heat = 20;
                              setHudHeat(20);
                            }
                            if (item.healthBoost) {
                              nextHealth = Math.min(100, nextHealth + item.healthBoost);
                              simRef.current.health = nextHealth;
                              setHudHealth(Math.round(nextHealth));
                            }

                            gameStateRef.current = {
                              ...gameStateRef.current,
                              walletNaira: nextWallet,
                              needs: nextNeeds,
                              bus: {
                                ...gameStateRef.current.bus,
                                heat: nextHeat,
                                durability: nextHealth,
                              },
                            };

                            onUpdateSave?.({
                              walletNaira: nextWallet,
                              needs: nextNeeds,
                              engineHeat: nextHeat,
                              busDurability: nextHealth,
                            });

                            setGameState((prev) => ({
                              ...prev,
                              walletNaira: nextWallet,
                              needs: nextNeeds,
                              bus: {
                                ...prev.bus,
                                heat: nextHeat,
                                durability: nextHealth,
                              },
                            }));
                            triggerCashToast(-item.price, `${item.icon} ${item.name}`);
                            addFeedMessage(
                              `${badgeIcon} ${activeMarketVendor.name}: Bought ${item.name} (-₦${item.price.toLocaleString()}) · ${item.effectLabel}`
                            );
                          }}
                          className={`px-3 py-2 rounded-xl font-mono font-black text-xs shrink-0 tabular-nums transition-all cursor-pointer ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 active:scale-95'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          ₦{item.price.toLocaleString()}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={closeAllVenueModals}
                  className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs cursor-pointer shrink-0"
                >
                  🚪 Leave Stall &amp; Return Outside
                </button>
              </div>
            </div>
          </ErrorBoundary>
        );
      })()}

      {/* 🛒 & 🏢 Walkable 2D Commercial Interiors (Bokuaa, Yokoya, Shops, Computer Village Tech Hub, Businesses & Offices) */}
      {(selectedShopModal || activeOffice2DModal || activeBusiness2DModal) && (() => {
        const interiorTarget: CommercialInteriorTarget | null = selectedShopModal
          ? { kind: 'STORE', shop: selectedShopModal }
          : activeOffice2DModal
          ? { kind: 'OFFICE', office: activeOffice2DModal }
          : activeBusiness2DModal
          ? { kind: 'BUSINESS', biz: activeBusiness2DModal }
          : null;
        return (
          <ErrorBoundary fallbackTitle="Interior view hiccup" onRecover={closeAllVenueModals}>
            <CommercialInterior2D
              target={interiorTarget}
              walletNaira={gameState.walletNaira}
              bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
              playerName={gameState.conductor?.name || 'Driver'}
              playerGender={playerGender}
              equippedOutfitId={equippedOutfitId}
              graphicsQuality={graphicsQuality}
              hygienePercent={gameState.needs?.hygiene ?? 100}
              dayNumber={dayNumber || gameState.dayNumber || 1}
              laptopBtcBalance={laptopBtcBalance}
              businessMonthlyWashes={businessMonthlyWashes}
              ownedBusinesses={ownedBusinesses}
              rentedCommercial={rentedCommercial}
              ownedExportBusinesses={ownedExportBusinesses}
              islandDealership={islandDealership}
              businessWeeklyAds={businessWeeklyAds}
              homeStorageBoxes={homeStorageBoxes}
              lastRamazonOfficeSaleDay={lastRamazonOfficeSaleDay}
              onSellRamazonAtOwnOffice={onSellRamazonAtOwnOffice}
              onClose={closeAllVenueModals}
              onBuyShopItem={(item, eatNow) => handleBuyShopItem(item, eatNow)}
              onWashHandsFree={() => {
                const nextHygiene = Math.min(100, (gameStateRef.current.needs?.hygiene ?? 80) + 15);
                const nextNeeds = { ...gameStateRef.current.needs, hygiene: nextHygiene };
                gameStateRef.current = { ...gameStateRef.current, needs: nextNeeds };
                onUpdateSave?.({ needs: nextNeeds });
                setGameState((prev) => ({ ...prev, needs: { ...prev.needs, hygiene: nextHygiene } }));
                soundEngine.playCoin();
              }}
              phoneRooted={phoneRooted}
              onRootPhone={
                onRootPhone
                  ? (payFrom) => {
                      const ok = onRootPhone(payFrom);
                      return {
                        ok,
                        msg: ok
                          ? '🔓 Phone rooted with EkoRoot SuperUser! You can now install EkoDarkNet.'
                          : 'Need ₦20,000 in selected account to root phone.',
                      };
                    }
                  : undefined
              }
              laptopOwned={laptopOwned}
              laptopInBag={Boolean(laptopInBag)}
              laptopBroken={laptopBroken}
              onOpenLaptop={onOpenLaptop}
              onOpenLaptopRepair={() => {
                setSelectedShopModal(null);
                setIsComputerVillageRepairOpen(true);
              }}
              onOpenPhoneRepairShop={
                onOpenPhoneRepairShop &&
                (activeBusiness2DModal?.id === 'rent-cvillage-tech' ||
                  selectedShopModal?.id?.toLowerCase().includes('computer') ||
                  selectedShopModal?.name?.toLowerCase().includes('computer village'))
                  ? () => {
                      closeAllVenueModals();
                      onOpenPhoneRepairShop();
                    }
                  : undefined
              }
              leasedOffices={leasedOffices}
              officeEmployees={officeEmployees}
              cbcCompanies={cbcCompanies}
              onLeaseOffice={onLeaseOfficeSpace}
              onRegisterCbcCompany={onRegisterCbcCompany}
              onRequestCompanyBankAccount={onRequestCompanyBankAccount}
              onDepositCompanyBank={onDepositCompanyBank}
              onWithdrawCompanyBank={onWithdrawCompanyBank}
              onAssignCompanyOffice={onAssignCompanyOffice}
              onHireOfficeNpc={onHireOfficeNpc}
              onManageOfficeNpc={onManageOfficeNpc}
              onLaunchBusinessWeeklyAd={onLaunchBusinessWeeklyAd}
              onBuyWholesaleStoreStock={onBuyWholesaleStoreStock}
              onResellStoreStock={onResellStoreStock}
              onRunAgencyBusinessSale={onRunAgencyBusinessSale}
              onOpenMyBiz={onOpenMyBiz}
            />
          </ErrorBoundary>
        );
      })()}

      {/* 🚔 Joint Police & LASTWA Enforcement Command Modal */}
      <ErrorBoundary fallbackTitle="LASTWA desk hiccup" onRecover={() => setIsPoliceModalOpen(false)}>
        <PoliceLastwaModal
          isOpen={isPoliceModalOpen}
          onClose={() => {
            isPoliceModalOpenRef.current = false;
            setIsPoliceModalOpen(false);
          }}
          walletNaira={gameState.walletNaira}
          bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
          impoundFineDue={impoundFineDue}
          impoundReason={impoundReason || 'BLOCKING EXTENDED BUS STOP CURB'}
          hasRoadClearancePass={hasRoadClearancePass}
          streetHeat={streetHeat}
          drugCount={
            Object.values(drugInventory).reduce((s, n) => s + (n || 0), 0) +
            Object.values(vehicleHiddenStorage[gameState.bus.id] || {}).reduce((s, n) => s + (n || 0), 0)
          }
          onConfiscateAndSettle={onConfiscateAndSettle}
          activeDutyRole={activeDutyRole}
          purchasedDutyForms={purchasedDutyForms}
          enrolledDutyRoles={enrolledDutyRoles}
          dutyDailyEarnedNaira={dutyDailyEarnedNaira}
          dutyDailyShiftsPlayed={dutyDailyShiftsPlayed}
          currentDay={gameState.dayNumber || 1}
          dutyRankXp={dutyRankXp}
          dutyLastSalaryPaidDay={dutyLastSalaryPaidDay}
          thresholdStats={enforcementThresholdStats}
          onBuyDutyForm={onBuyDutyForm}
          onEnrollDutyAgency={onEnrollDutyAgency}
          onOpenDutyMiniGame={onOpenDutyMiniGame}
          onPayImpoundFine={(amount) => {
            const snap = gameStateRef.current;
            const bankBal = snap.bankBalanceNaira ?? 0;
            if (snap.walletNaira + bankBal < amount) {
              addFeedMessage('⚠️ Insufficient Cash + Bank funds to pay impound bail!');
              return;
            }
            const fromWallet = Math.min(snap.walletNaira, amount);
            const fromBank = amount - fromWallet;
            const nextWallet = snap.walletNaira - fromWallet;
            const nextBank = bankBal - fromBank;
            bribesSettledRef.current += amount;
            gameStateRef.current = { ...snap, walletNaira: nextWallet, bankBalanceNaira: nextBank };
            soundEngine.playCoin();
            onUpdateSave?.({ walletNaira: nextWallet, bankBalanceNaira: nextBank });
            setGameState((prev) => ({
              ...prev,
              walletNaira: nextWallet,
              bankBalanceNaira: nextBank,
            }));
            appendFinanceLog({
              title: 'LASTWA Vehicle Bail',
              amount,
              kind: 'DEBIT',
              category: 'FINE',
            });
            impoundFineDueRef.current = 0;
            setImpoundFineDue(0);
            setImpoundReason('');
            isPoliceModalOpenRef.current = false;
            setIsPoliceModalOpen(false);
            addFeedMessage(`✅ IMPOUND RELEASED: Paid ₦${amount.toLocaleString()} bail to LASTWA! You may now drive your vehicle.`);
            useDanfoStore.getState().pushTundaPost(
              {
                eventKey: 'lastwa-bail-paid',
                category: 'TASK FORCE RAID',
                statusBadge: 'SPOTTED',
                location: 'Zone 2 Impound Yard',
                title: `Driver pays ₦${amount.toLocaleString()} LASTWA bail to free seized ${gameState.bus.name}!`,
                content: `After settling a ₦${amount.toLocaleString()} enforcement bail at the Zone 2 counter, a relieved driver reclaimed his ${gameState.bus.name} and hit the expressway again.`,
                comments: [
                  { user: '@danfo_pilot_01', text: '₦' + amount.toLocaleString() + ' gone like play! Watch traffic lights well!' },
                ],
                baseLikes: 1940,
              },
              45000
            );
          }}
          onBuyRoadClearancePass={() => {
            const cost = 5000;
            if (gameStateRef.current.walletNaira < cost) {
              addFeedMessage('⚠️ Insufficient funds for Road Clearance Pass! Need ₦5,000.');
              return;
            }
            const nextWallet = gameStateRef.current.walletNaira - cost;
            gameStateRef.current = { ...gameStateRef.current, walletNaira: nextWallet };
            soundEngine.playCoin();
            onUpdateSave?.({ walletNaira: nextWallet });
            setGameState((prev) => ({ ...prev, walletNaira: Math.max(0, prev.walletNaira - cost) }));
            setHasRoadClearancePass(true);
            addFeedMessage('🛡️ OFFICIAL ROAD CLEARANCE PASS ISSUED: Immune to LASTWA towing & fines for today!');
          }}
          onTriggerTestTow={() => {
            if (!engineRef.current) return;
            const res = engineRef.current.towPlayerVehicleToStation('ILLEGAL PARKING OUTSIDE EXTENDED BUS STOP', 12000);
            if (res.success) {
              if (typeof res.bayX === 'number') {
                simRef.current.laneOffset = res.bayX;
              }
              if (typeof res.bayZ === 'number') {
                simRef.current.distanceTraveled = res.bayZ;
                prevZForLightsRef.current = res.bayZ;
              }
              simRef.current.headingYaw = res.headingYaw ?? 0;
              simRef.current.speed = 0;
              setHudSpeed(0);
              simRef.current.isSteppedDown = true;
              setIsSteppedDown(true);
              inputsRef.current.isEngineRunning = false;
              setIsEngineRunning(false);
              inputsRef.current.gas = false;
              inputsRef.current.brake = false;
              inputsRef.current.steerLeft = false;
              inputsRef.current.steerRight = false;
              setIsGasPressed(false);
              setIsBrakePressed(false);
              window.setTimeout(() => {
                soundEngine.playSiren(false);
              }, 1200);
              impoundFineDueRef.current = res.fineNaira;
              setImpoundFineDue(res.fineNaira);
              setImpoundReason('OBSTRUCTION & ILLEGAL CURB PARKING');
              addFeedMessage('🚨 LASTWA HEAVY TOW TRUCK DISPATCHED: Your vehicle was towed to Zone 2 Impound Yard! Pay bail to release.');
              isPoliceModalOpenRef.current = true;
              setIsPoliceModalOpen(true);
              useDanfoStore.getState().pushTundaPost(
                {
                  eventKey: 'lastwa-impound-tow',
                  category: 'TASK FORCE RAID',
                  statusBadge: 'BREAKING • LIVE',
                  location: 'Zone 2 Compound',
                  title: `LASTWA flatbed drags ${gameState.bus.name} to Zone 2 Yard over curb obstruction!`,
                  content: `Task Force sirens echoed down the expressway as officers hooked a ${gameState.bus.name} for illegal loading. Bail is locked at ₦${res.fineNaira.toLocaleString()} at the station desk.`,
                  comments: [
                    { user: '@lastwa_watcher', text: 'Zone 2 tow truck no dey waste time! Pay bail sharp-sharp!' },
                  ],
                  baseLikes: 2860,
                },
                45000
              );
            }
          }}
          addFeedMessage={addFeedMessage}
        />
      </ErrorBoundary>

      {/* 🚔 50-50 POLICE CHECKPOINT BRIBE / CITATION ENCOUNTER MODAL */}
      {activeCheckpointBribe && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[90] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm bg-stone-900 border-2 border-blue-500/80 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-950 border border-blue-400 flex items-center justify-center text-2xl shrink-0">
                🚔
              </div>
              <div>
                <div className="text-[10px] font-mono font-black text-blue-300 uppercase tracking-wider">
                  🌙 Night Patrol Checkpoint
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
                  if (gameStateRef.current.walletNaira < bribe) return;
                  const nextWallet = Math.max(0, gameStateRef.current.walletNaira - bribe);
                  gameStateRef.current = { ...gameStateRef.current, walletNaira: nextWallet };
                  soundEngine.playCoin();
                  bribesSettledRef.current += bribe;
                  triggerCashToast(-bribe, `-₦${bribe.toLocaleString()} Checkpoint Settled`);
                  onUpdateSave?.({ walletNaira: nextWallet });
                  setGameState((prev) => ({
                    ...prev,
                    walletNaira: Math.max(0, prev.walletNaira - bribe),
                  }));
                  addFeedMessage(`💸 SETTLED CHECKPOINT: Paid ₦${bribe.toLocaleString()} at ${activeCheckpointBribe.locationName}. Road clear!`);
                  useDanfoStore.getState().pushTundaPost(
                    {
                      eventKey: 'checkpoint-settled',
                      category: 'TASK FORCE RAID',
                      statusBadge: 'SPOTTED',
                      location: activeCheckpointBribe.locationName,
                      title: `Driver drops ₦${bribe.toLocaleString()} at ${activeCheckpointBribe.locationName} patrol stop!`,
                      content: `Commuters watched a ${gameState.bus.name} clear the ${activeCheckpointBribe.locationName} checkpoint after a quick ₦${bribe.toLocaleString()} paper check settlement.`,
                      comments: [
                        { user: '@night_crawler_lagos', text: 'Na normal Lagos night tax! Once you settle, road open.' },
                      ],
                      baseLikes: 1350,
                    },
                    60000
                  );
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
                    const ticketCost = Math.min(gameStateRef.current.walletNaira, 2500);
                    const nextWallet = Math.max(0, gameStateRef.current.walletNaira - ticketCost);
                    gameStateRef.current = { ...gameStateRef.current, walletNaira: nextWallet };
                    bribesSettledRef.current += ticketCost;
                    soundEngine.playSiren(false);
                    if (ticketCost > 0) {
                      triggerCashToast(-ticketCost, `-₦${ticketCost.toLocaleString()} Official Fine`);
                    }
                    onUpdateSave?.({ walletNaira: nextWallet });
                    setGameState((prev) => ({
                      ...prev,
                      walletNaira: Math.max(0, prev.walletNaira - ticketCost),
                    }));
                    if (ticketCost < 2500) {
                      setImpoundFineDue((d) => d + (2500 - ticketCost));
                      setImpoundReason(`UNPAID CHECKPOINT TICKET AT ${activeCheckpointBribe.locationName.toUpperCase()}`);
                    }
                    addFeedMessage(`📄 CITATION ISSUED: Official checkpoint fine ₦2,500 at ${activeCheckpointBribe.locationName}!`);
                    useDanfoStore.getState().pushTundaPost(
                      {
                        eventKey: 'checkpoint-citation',
                        category: 'TASK FORCE RAID',
                        statusBadge: 'SPOTTED',
                        location: activeCheckpointBribe.locationName,
                        title: `Stubborn driver slapped with ₦2,500 official fine at ${activeCheckpointBribe.locationName}!`,
                        content: `Refusing to settle at the ${activeCheckpointBribe.locationName} patrol stop backfired when officers slapped a full ₦2,500 citation onto the ${gameState.bus.name}.`,
                        comments: [
                          { user: '@eko_sharp_guy', text: 'You for just drop small change pass! Official ticket cost pass!' },
                        ],
                        baseLikes: 1780,
                      },
                      60000
                    );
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

      {/* 🚨 NDLEA CONTRABAND HIGHWAY STOP-AND-SEARCH MODAL */}
      <NdleaCheckpointModal
        event={activeNdleaEvent}
        walletNaira={gameState.walletNaira}
        bankBalanceNaira={gameState.bankBalanceNaira ?? 0}
        onResolve={(action) => {
          if (!activeNdleaEvent) return;
          const ev = activeNdleaEvent;
          activeNdleaEventRef.current = false;
          setActiveNdleaEvent(null);

          if (action === 'FLEE') {
            simRef.current.speed = 65;
            soundEngine.startChaseSiren();
            window.setTimeout(() => soundEngine.stopChaseSiren(), 4500);
            onNdleaOutcome?.({
              action: 'FLEE',
              caught: false,
              corridorName: ev.corridorName,
              contrabandCount: ev.contrabandCount,
              fineNaira: 0,
            });
            return;
          }

          if (action === 'SETTLE') {
            const snap = gameStateRef.current;
            const bankBal = snap.bankBalanceNaira ?? 0;
            const cost = ev.bribeQuoteNaira;
            if (snap.walletNaira + bankBal >= cost) {
              const fromW = Math.min(snap.walletNaira, cost);
              const fromB = cost - fromW;
              const nextW = snap.walletNaira - fromW;
              const nextB = bankBal - fromB;
              bribesSettledRef.current += cost;
              gameStateRef.current = { ...snap, walletNaira: nextW, bankBalanceNaira: nextB };
              onUpdateSave?.({ walletNaira: nextW, bankBalanceNaira: nextB });
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextW,
                bankBalanceNaira: nextB,
              }));
              appendFinanceLog({
                title: `NDLAE Corridor Attempt (${ev.corridorName})`,
                amount: cost,
                kind: 'DEBIT',
                category: 'FINE',
              });
              const slippedPast = Math.random() < 0.35;
              if (slippedPast) {
                soundEngine.playCoin();
                triggerCashToast(-cost, `-₦${cost.toLocaleString()} Corridor Cleared`);
                onNdleaOutcome?.({
                  action: 'SETTLE',
                  caught: false,
                  corridorName: ev.corridorName,
                  contrabandCount: ev.contrabandCount,
                  fineNaira: cost,
                });
                return;
              }
            }
          }

          // Caught (SEARCH or failed SETTLE): random ₦200,000 - ₦500,000 fine & wipe all drugs
          const bailDue = 200_000 + Math.floor(Math.random() * 301) * 1000;
          impoundFineDueRef.current = bailDue;
          setImpoundFineDue(bailDue);
          setImpoundReason(`NDLAE CONTRABAND IMPOUND (${ev.corridorName.toUpperCase()})`);
          soundEngine.playSiren(false);
          onNdleaOutcome?.({
            action,
            caught: true,
            corridorName: ev.corridorName,
            contrabandCount: ev.contrabandCount,
            fineNaira: bailDue,
          });
        }}
      />

      {/* 🟩 NURTW AGBERO ENFORCER ROADSIDE ENCOUNTER MODAL */}
      {activeNurtwEncounter && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[90] bg-stone-950/90 flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm bg-stone-900 border-2 border-emerald-500/80 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-400 flex items-center justify-center text-2xl shrink-0">
                🟩
              </div>
              <div>
                <div className="text-[10px] font-mono font-black text-emerald-300 uppercase tracking-wider">
                  NURTW Park Union Enforcer
                </div>
                <h3 className="text-base font-black font-['Bungee'] text-white leading-tight">
                  {activeNurtwEncounter.stopName}
                </h3>
              </div>
            </div>

            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 text-xs text-stone-200 leading-relaxed">
              &ldquo;Oga {activeNurtwEncounter.isKeke ? 'Keke rider' : 'Danfo pilot'}! You dey load roadside without today&apos;s NURTW daily ticket. Drop <strong className="text-emerald-300">₦{activeNurtwEncounter.dailyCost.toLocaleString()}</strong> collect your official ticket now — or try speed off make boys settle your mirror!&rdquo;
            </div>

            <div className="flex items-center justify-between text-xs font-mono bg-stone-950/70 px-3 py-2 rounded-xl border border-stone-800">
              <span className="text-stone-400">Pocket Cash</span>
              <span className="font-bold text-emerald-400">₦{gameState.walletNaira.toLocaleString()}</span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={gameState.walletNaira < activeNurtwEncounter.dailyCost}
                onClick={() => {
                  const fee = activeNurtwEncounter.dailyCost;
                  if (gameStateRef.current.walletNaira < fee) return;
                  const nextWallet = Math.max(0, gameStateRef.current.walletNaira - fee);
                  const curDay = gameStateRef.current.dayNumber || 1;
                  gameStateRef.current = {
                    ...gameStateRef.current,
                    walletNaira: nextWallet,
                    dailyTicketPaid: true,
                    dailyTicketPaidDay: curDay,
                  };
                  bribesSettledRef.current += fee;
                  soundEngine.playCoin();
                  triggerCashToast(-fee, `-₦${fee.toLocaleString()} Daily Ticket Paid`);
                  onUpdateSave?.({
                    walletNaira: nextWallet,
                    dailyTicketPaid: true,
                    dailyTicketPaidDay: curDay,
                  });
                  setGameState((prev) => ({
                    ...prev,
                    walletNaira: Math.max(0, prev.walletNaira - fee),
                    dailyTicketPaid: true,
                    dailyTicketPaidDay: curDay,
                  }));
                  appendFinanceLog({
                    title: `NURTW Daily Ticket (${activeNurtwEncounter.stopName})`,
                    amount: fee,
                    kind: 'DEBIT',
                    category: 'NURTW',
                  });
                  addFeedMessage(
                    `🟩 DAILY TICKET SETTLED: Paid ₦${fee.toLocaleString()} at ${activeNurtwEncounter.stopName}. Agberos cleared the way!`
                  );
                  activeNurtwEncounterRef.current = false;
                  setActiveNurtwEncounter(null);
                  engineRef.current?.setNurtwEncounterActive(false);
                }}
                className={`w-full py-3 rounded-xl font-black font-['Bungee'] text-xs transition-all cursor-pointer ${
                  gameState.walletNaira >= activeNurtwEncounter.dailyCost
                    ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950 shadow-lg active:scale-95'
                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                PAY DAILY TICKET (₦{activeNurtwEncounter.dailyCost.toLocaleString()})
              </button>

              <button
                type="button"
                onClick={() => {
                  const damage = 5 + Math.floor(Math.random() * 6); // 5% to 10%
                  const nextHealth = Math.max(5, Math.round(simRef.current.health - damage));
                  simRef.current.health = nextHealth;
                  setHudHealth(nextHealth);
                  smokeWarnedRef.current = nextHealth <= 30;
                  soundEngine.playCrash();
                  soundEngine.playHorn(false);
                  onUpdateSave?.({ busDurability: nextHealth });
                  setGameState((prev) => ({
                    ...prev,
                    bus: { ...prev.bus, durability: nextHealth },
                  }));
                  triggerCashToast(0, `💥 Side Mirror Smashed! -${damage}% Health`);
                  addFeedMessage(
                    `💨 DODGED AGBEROS AT ${activeNurtwEncounter.stopName.toUpperCase()}: Enforcer slammed your side mirror (-${damage}% Condition)!`
                  );
                  useDanfoStore.getState().pushTundaPost(
                    {
                      eventKey: 'nurtw-agbero-dodge',
                      category: 'CRIME & TRAFFIC',
                      statusBadge: 'BREAKING • LIVE',
                      location: activeNurtwEncounter.stopName,
                      title: `Drama at ${activeNurtwEncounter.stopName} as ${gameState.bus.name} speeds off to dodge Agbero union ticket!`,
                      content: `Passengers ducked inside the ${gameState.bus.name} when an enraged NURTW enforcer swung at the side mirror (-${damage}% body condition) as the driver floored the gas without a paid daily ticket.`,
                      comments: [
                        { user: '@oshodi_watch', text: 'Next time buy ₦' + activeNurtwEncounter.dailyCost + ' daily ticket for park before boys comot your side glass!' },
                        { user: '@danfo_pilot_01', text: 'Speed off no easy for Oshodi-Ikeja axis o 😂' },
                      ],
                      baseLikes: 2490,
                    },
                    60000
                  );
                  activeNurtwEncounterRef.current = false;
                  setActiveNurtwEncounter(null);
                  engineRef.current?.setNurtwEncounterActive(false);
                }}
                className="w-full py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 font-mono font-bold text-xs transition-colors cursor-pointer"
              >
                SPEED OFF (DODGE — RISK -5% TO -10% MIRROR HIT)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Socket.IO Multiplayer Standings, Race & CB Radio HUD */}
      {!coopActive && (
        <ErrorBoundary fallbackTitle="Multiplayer HUD hiccup">
          <MultiplayerLiveHud />
        </ErrorBoundary>
      )}

      {/* Driver & Conductor Co-Op Fare Race HUD + Doorway Actions + Shift Receipt */}
      <ErrorBoundary
        fallbackTitle="Co-Op HUD hiccup"
        onRecover={() => {
          useCoopMatchStore.getState().exitCoopMatch();
          useMultiplayerStore.getState().leaveCoopCrew();
        }}
      >
        <CoopRaceHud
          addFeedMessage={addFeedMessage}
          onClaimPayout={(amountNaira, resultSummary) => {
            const nextWallet = (gameStateRef.current.walletNaira || 0) + amountNaira;
            onUpdateSave?.({ walletNaira: nextWallet });
            setGameState((prev) => ({
              ...prev,
              walletNaira: prev.walletNaira + amountNaira,
            }));
            faresCollectedRef.current += amountNaira;
            triggerCashToast(amountNaira, `🏆 Co-Op Payout +₦${amountNaira.toLocaleString()}`);
            addFeedMessage(`🏆 CO-OP PAYOUT: +₦${amountNaira.toLocaleString()} credited! ${resultSummary}`);
            useDanfoStore.getState().pushTundaPost(
              {
                eventKey: `coop-race-${Date.now()}`,
                category: 'PLAYER SPOTLIGHT',
                statusBadge: 'VIRAL',
                location: 'Ikeja — CMS Corridor',
                title: resultSummary,
                content: `Commuters cheered as the Driver & Conductor duo cleared aisles, dodged Agberos, and stacked ₦${amountNaira.toLocaleString()} in crew payout!`,
                comments: [
                  { user: '@oshodi_watch', text: 'Conductor voice loud pass horn! Smooth stops at every bay!' },
                ],
                baseLikes: 3850,
              },
              30000
            );
          }}
          onRematch={() => {
            const coop = useCoopMatchStore.getState();
            simRef.current.distanceTraveled = 0;
            simRef.current.laneOffset = -10.5;
            simRef.current.headingYaw = 0;
            simRef.current.speed = 0;
            const pChassis = engineRef.current?.getPhysicsChassis();
            if (pChassis) {
              pChassis.position.set(-10.5, 0, 0);
            }
            if (coop.source === 'ONLINE_SOCKET') {
              useMultiplayerStore.getState().startCoopMatch();
            } else {
              const crew = coop.snapshot?.crews[0];
              coop.startOfflineCoopMatch({
                role: coop.role,
                playerName: coop.role === 'DRIVER' ? crew?.driverName || 'Captain' : crew?.conductorName || 'Captain',
                crewName: crew?.crewName || 'Eko Express Crew',
                busId: gameState.bus.id || 'RUSTIC_VAN',
                colorHex: busColorHex || '#facc15',
              });
            }
          }}
          onExitCoop={() => {
            useCoopMatchStore.getState().exitCoopMatch();
            useMultiplayerStore.getState().leaveCoopCrew();
            onFinishShift(false, getShiftSummary());
          }}
        />
      </ErrorBoundary>

      {/* Active Mission & Objectives Review Overlay Modal */}
      {showObjectivesModal && (
        <div
          onClick={() => setShowObjectivesModal(false)}
          className="fixed inset-0 z-[125] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[84dvh] bg-stone-900 border border-cyan-400/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-4 py-3.5 bg-stone-950 border-b border-stone-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-['Bungee'] text-white tracking-wide">ACTIVE OBJECTIVES</h3>
                  <div className="text-[10px] font-mono text-stone-400">Live Lagos Mission Breakdown</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowObjectivesModal(false)}
                className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeMissionMeta && (
                <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-400/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-amber-300">
                      {activeMissionMeta.badge} · SHIFT MISSION
                    </span>
                    <span className="text-[11px] font-mono font-black text-emerald-400">
                      +₦{activeMissionMeta.rewardNaira.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm font-black text-white">{activeMissionMeta.title}</div>
                  <p className="text-xs text-stone-300 leading-snug">{activeMissionMeta.description}</p>
                  <div className="space-y-1.5 pt-1 text-[11px]">
                    <div className="flex items-center gap-2 text-stone-200">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          currentDist >= activeMissionMeta.targetDistanceMeters ? 'text-emerald-400' : 'text-stone-500'
                        }`}
                      />
                      <span>
                        Reach {activeMissionMeta.location} ({Math.max(0, Math.round(activeMissionMeta.targetDistanceMeters - currentDist))}m left)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {gameState.tutorialSafehouse?.active && (() => {
                const meta = getStoryQuestMeta(storyQuestStep);
                const liveDist = meta.target
                  ? Math.max(0, Math.round(Math.hypot(simRef.current.laneOffset - meta.target.x, simRef.current.distanceTraveled - meta.target.z)))
                  : 0;
                return (
                  <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-400/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-black uppercase text-emerald-300">
                        {meta.stageLabel}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-emerald-300">
                        {liveDist}m left
                      </span>
                    </div>
                    <div className="text-sm font-black text-white">{meta.title}</div>
                    <p className="text-[11px] text-stone-300">{meta.instruction}</p>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex items-center gap-2 text-stone-200">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${['GAS_FILL', 'TONY_BANK', 'SAFEHOUSE_DRIVE', 'SAFEHOUSE_REST'].includes(storyQuestStep) ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span>1. Register SIM at Aunty Nkechi&apos;s Umbrella Kiosk (58m)</span>
                      </div>
                      <div className="flex items-center gap-2 text-stone-200">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${['TONY_BANK', 'SAFEHOUSE_DRIVE', 'SAFEHOUSE_REST'].includes(storyQuestStep) ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span>2. Refuel 44% Keke tank at KonOil (210m)</span>
                      </div>
                      <div className="flex items-center gap-2 text-stone-200">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${['SAFEHOUSE_DRIVE', 'SAFEHOUSE_REST'].includes(storyQuestStep) ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span>3. Open account inside Eko Crest Bank Hall (950m)</span>
                      </div>
                      <div className="flex items-center gap-2 text-stone-200">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${storyQuestStep === 'SAFEHOUSE_REST' ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span>4. Pull into Mushin Starter House green sky-beam (380m)</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {activeNamedNpcTask && (
                <div className="p-3.5 rounded-2xl bg-teal-950/35 border border-teal-400/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-teal-300">
                      {activeNamedNpcTask.mode === 'INTRO' ? 'CONTACT INTRO MISSION' : 'CONTACT HUSTLE TASK'}
                    </span>
                    <span className="text-[11px] font-mono font-black text-emerald-400">
                      {activeNamedNpcTask.mode === 'INTRO'
                        ? '+20 Rapport · +25 XP'
                        : `+₦${activeNamedNpcTask.rewardNaira.toLocaleString()} · +${activeNamedNpcTask.rapportGain} Rapport`}
                    </span>
                  </div>
                  <div className="text-sm font-black text-white flex items-center gap-2">
                    <span>{activeNamedNpcTask.npcAvatar}</span>
                    <span>{activeNamedNpcTask.taskTitle}</span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center gap-2 text-stone-200">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          activeNamedNpcTask.mode !== 'INTRO' && activeNamedNpcTask.phase === 'GO_TO_DEST'
                            ? 'text-emerald-400'
                            : 'text-cyan-400'
                        }`}
                      />
                      <span>
                        Meet {activeNamedNpcTask.npcName} at {activeNamedNpcTask.npcDistrict || activeNamedNpcTask.destName}
                      </span>
                    </div>
                    {activeNamedNpcTask.mode !== 'INTRO' && (
                      <div className="flex items-center gap-2 text-stone-200">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-stone-500" />
                        <span>Complete trip to {activeNamedNpcTask.destName}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeOutDriveJob && (
                <div className="p-3.5 rounded-2xl bg-purple-950/35 border border-purple-400/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-purple-300">
                      {activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OUTDRIVE X VIP RIDE' : 'OUTDRIVE PARTNER RIDE'}
                    </span>
                    <span className="text-[11px] font-mono font-black text-emerald-400">
                      +₦{activeOutDriveJob.fareNaira.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {activeOutDriveJob.status === 'PICKING_UP'
                      ? `Step 1/2: Pick up ${activeOutDriveJob.passengerLabel || 'Rider'} at ${activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup Stop'}`
                      : `Step 2/2: Drop ${activeOutDriveJob.passengerLabel || 'Rider'} at ${activeOutDriveJob.stopName}`}
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center gap-2 text-stone-200">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          activeOutDriveJob.status !== 'PICKING_UP' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      />
                      <span>
                        Pick up rider at {activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup Pin'} (unlock &amp; open door, speed &lt;12 km/h)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-200">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${acActive ? 'text-emerald-400' : 'text-amber-400'}`} />
                      <span>Keep Cabin AC Turned ON ({acActive ? 'AC ON' : 'AC OFF — Turn ON!'})</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-200">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-stone-500" />
                      <span>Pull up and slow down (&lt;12 km/h) at {activeOutDriveJob.stopName}</span>
                    </div>
                  </div>
                </div>
              )}

              {gameState.activeDelivery && (
                <div className="p-3.5 rounded-2xl bg-stone-950 border border-emerald-400/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-emerald-300">
                      WAYBILL CARGO DELIVERY
                    </span>
                    <span className="text-[11px] font-mono font-black text-emerald-400">
                      {Math.max(0, Math.round(gameState.activeDelivery.destinationMarkerMeters - currentDist))}m left
                    </span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {gameState.activeDelivery.itemIcon || '📦'} {gameState.activeDelivery.itemName} →{' '}
                    {gameState.activeDelivery.destinationName}
                  </div>
                </div>
              )}

              {!activeMissionMeta &&
                !gameState.tutorialSafehouse?.active &&
                !activeNamedNpcTask &&
                !activeOutDriveJob &&
                !gameState.activeDelivery && (
                  <div className="py-8 text-center text-xs text-stone-400">
                    No active objectives right now. Check your Phone Contacts (&quot;Introduce&quot;) or Out Drive to accept a new job!
                  </div>
                )}
            </div>

            <div className="p-3 bg-stone-950 border-t border-stone-800">
              <button
                type="button"
                onClick={() => setShowObjectivesModal(false)}
                className="w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer"
              >
                BACK TO LAGOS
              </button>
            </div>
          </div>
        </div>
      )}

      {showDevDiagnostics && devDiagSnapshot && (
        <div
          className="fixed top-2 left-2 z-[150] w-[268px] max-w-[88vw] rounded-lg border border-amber-400/45 text-[10px] leading-tight font-mono text-stone-100 pointer-events-auto shadow-xl"
          style={{ backgroundColor: 'rgba(9, 9, 11, 0.92)' }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-2 py-1 border-b border-stone-700/80">
            <span className="font-bold text-amber-300 tracking-wide">DEV STREAM DIAGNOSTICS</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  engineRef.current?.trimCaches(true);
                  try {
                    setDevDiagSnapshot(engineRef.current?.getDiagnosticsSnapshot() || null);
                  } catch {}
                }}
                className="px-1.5 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-amber-200 border border-stone-600 cursor-pointer"
              >
                Trim
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDevDiagnostics(false);
                  try {
                    window.localStorage.removeItem('lagos_dev_diagnostics');
                  } catch {}
                }}
                className="px-1.5 py-0.5 rounded bg-stone-800 hover:bg-rose-900/70 text-stone-200 border border-stone-600 cursor-pointer"
              >
                Hide
              </button>
            </div>
          </div>
          <div className="p-2 space-y-1">
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Sector:</span>
              <span className="text-emerald-300 truncate">{devDiagSnapshot.sectorId.replace('sector:', '')}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Street:</span>
              <span className="text-stone-100 truncate">{devDiagSnapshot.streetName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Pos (x,y,z):</span>
              <span className="text-sky-300">
                {devDiagSnapshot.position.x.toFixed(0)}, {devDiagSnapshot.position.y.toFixed(1)}, {devDiagSnapshot.position.z.toFixed(0)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Heap / DPR:</span>
              <span className="text-amber-200">
                {devDiagSnapshot.heapUsedMb !== null ? `${devDiagSnapshot.heapUsedMb}/${devDiagSnapshot.heapLimitMb ?? '?'} MB` : 'n/a'} · {devDiagSnapshot.pixelRatio.toFixed(2)}x{devDiagSnapshot.shadowsEnabled ? ' SHD' : ''}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Mode / Trimmed:</span>
              <span className={devDiagSnapshot.liteMode ? 'text-emerald-300 font-bold' : 'text-stone-200'}>
                {devDiagSnapshot.liteMode ? 'LITE' : devDiagSnapshot.graphicsQuality} · {devDiagSnapshot.texturesTrimmedTotal}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">GPU Geo/Tex:</span>
              <span className="text-white">
                {devDiagSnapshot.geometries} / {devDiagSnapshot.textures} (cache {devDiagSnapshot.cachedTileTextures})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Calls / Tris:</span>
              <span className="text-white">
                {devDiagSnapshot.drawCalls} / {devDiagSnapshot.triangles.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Meshes / Veh / Ped:</span>
              <span className="text-white">
                {devDiagSnapshot.activeSceneMeshes} / {devDiagSnapshot.visibleVehicles}:{devDiagSnapshot.totalVehicles} / {devDiagSnapshot.pedestriansCount}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Tiles (Buf/Q/Del):</span>
              <span className="text-cyan-300">
                {devDiagSnapshot.activeTilesCount} ({devDiagSnapshot.mirrorBufferedTilesCount}/{devDiagSnapshot.pendingBuildsCount + devDiagSnapshot.pendingDisposalsCount}/{devDiagSnapshot.despawnedTilesTotal})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Last Disposed:</span>
              <span className="text-stone-300 truncate">
                {devDiagSnapshot.lastDisposedSector.replace('sector:', '')} · {devDiagSnapshot.lastDisposedTileKey}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-400">Ctx Lost / Errs:</span>
              <span className={devDiagSnapshot.contextLostCount > 0 || devDiagSnapshot.errorCount > 0 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                {devDiagSnapshot.contextLostCount} / {devDiagSnapshot.errorCount}
              </span>
            </div>
            {devDiagSnapshot.lastCaughtError && (
              <div className="mt-1 p-1 rounded bg-rose-950/80 border border-rose-500/40 text-rose-200 break-words">
                {devDiagSnapshot.lastCaughtError}
              </div>
            )}
          </div>
        </div>
      )}

      {(isRecoveringGraphics || liteNotice) && (
        <div
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[160] px-3.5 py-2 rounded-xl border text-xs font-mono font-bold shadow-xl pointer-events-none"
          style={{
            backgroundColor: 'rgba(9, 9, 11, 0.94)',
            borderColor: isRecoveringGraphics ? 'rgba(251, 191, 36, 0.7)' : 'rgba(52, 211, 153, 0.6)',
            color: isRecoveringGraphics ? '#fde68a' : '#a7f3d0',
          }}
        >
          {isRecoveringGraphics ? 'Recovering graphics...' : liteNotice}
        </div>
      )}
    </div>
  );
};
