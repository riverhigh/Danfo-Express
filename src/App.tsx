import React, { Suspense, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  useGameSave,
  SaveData,
  NewGameSlotPayload,
  formatWorldClock,
  formatGameDate,
  isNightWorldMinutes,
  MONTHLY_BILL_CYCLE_DAYS,
} from './hooks/useGameSave';
import {
  GameState,
  TripTimeMode,
  Passenger,
  ShiftResultData,
  MissionGoal,
  BusUpgrades,
  BusModelId,
  SaveSlotId,
  DrivingControlMode,
  PlayerOutfit,
  FinanceLogEntry,
  PhoneMessage,
  HiredBusContract,
  VehicleMaintenanceState,
  OwnedBusinessRecord,
  RentedCommercialProperty,
  DrugItemId,
  ImportOrderRecord,
  BookedHotelRecord,
  LagosHotelSpec,
  OutDriveTier,
  ExportBusinessCatalogItem,
  OwnedExportBusinessRecord,
  ExportShipmentRecord,
  CrimePathChoice,
  SupplierErrandState,
  SupplierDropPin,
  DarkwebCustomerOrder,
  HiredStreetDealer,
  CivilRegistryDocType,
  DocumentValidityYears,
  CivilRegistryDocument,
  ActiveNamedNpcTask,
  CIVIL_REGISTRY_FEES,
  PowerBandId,
  HomePowerSummary,
  GraphicsQualityPreset,
  SolarBatteryChemistry,
  ApartmentUnitType,
  OwnedPropertyRecord,
  HouseTierId,
  EfccRaidRecord,
  ExportPayoutTicket,
  AlabaGoodsId,
  AlabaWholesaleHubId,
  CryptoSymbol,
  MarketAssetId,
  NaijaVestPortfolio,
  OshodiCourierRunState,
  WireColePayoutTicket,
  RamazonItemId,
  RamazonBuyerHubId,
  RamazonShipmentRecord,
  HomeStorageBox,
  StoredItemRecord,
  CbcBusinessCategory,
  CbcCompanyRecord,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  UnilagDegreeId,
  UnilagEnrollmentState,
  HomeFurniturePlacement,
  ImportedResaleVehicleUnit,
  InsiderStockTip,
  LaptopPrivacyTier,
  LaptopSoftwareId,
  PhoneHardwarePartKey,
  DiyRepairSupplyId,
  CryptoPaymentSource,
  PortStoredVehicle,
  AccidentRepairTask,
  MechanicRepairJob,
  IslandDealershipState,
  DealershipLotVehicle,
  NpcCarImportOrder,
  BusinessWeeklyAdCampaign,
  BusinessAdTargetType,
  BusinessTaxYearRecord,
  FreightShipTierId,
  OwnedFreightShip,
  FreightVoyageOrder,
  HomeDisplayedImportItem,
  ActiveOutDriveJob,
  JerrycanSlot,
} from './types/game';
import {
  MARKET_ASSET_MAP,
  NAIJAVEST_CRYPTO,
  LAPTOP_PRIVACY_TIERS,
  PC_SOFTWARE_CATALOG,
  TRACE_SCRUB_COOLDOWN_DAYS,
  TRACE_SCRUB_COST_NAIRA,
  TRACE_SCRUB_REDUCTION,
  WIRE_NPC_INFO,
  DarkwebMarketKit,
  createDefaultNaijaVestPortfolio,
  tickMarketWithNews,
  generateInsiderStockTip,
  computeLegitCoverSummary,
  WIRE_COLE_MIN_CASHOUT_USD,
  WIRE_COLE_FEE_RATE,
  WIRE_COLE_MILESTONE_USD,
  WIRE_COLE_TRANCHE_CAP_NGN,
  WIRE_COLE_TRANCHE_INTERVAL_DAYS,
  RAMAZON_SHIPPING_DAYS,
  RAMAZON_BUYER_HUBS,
  RAMAZON_PRODUCT_MAP,
  ALABA_WHOLESALE_BUYER_HUBS,
  ALABA_WHOLESALE_PRODUCT_MAP,
  EXPORT_WEEKLY_INSTALLMENT_NGN,
  EXPORT_INSTALLMENT_INTERVAL_DAYS,
  processExportWeeklySettlement,
  getRamazonMonthKey,
  getFraudWeekKey,
  RAMAZON_MONTHLY_DEAL_LIMIT,
  FRAUD_WEEKLY_HACK_LIMIT,
  DARKWEB_WEEKLY_LIMIT,
  WIRE_COLE_MONTHLY_DEAL_LIMIT,
  getRamazonTrunkCapacity,
  processWireColeDripSettlement,
  OSHODI_COURIER_COOLDOWN_DAYS,
  OSHODI_COURIER_PAYOUT_MIN_NGN,
  OSHODI_COURIER_PAYOUT_MAX_NGN,
  KUSH_BULK_BUY_PRICE_NGN,
  KUSH_STREET_SELL_MIN_NGN,
  KUSH_STREET_SELL_MAX_NGN,
  MUILOX_VIP_TABLES,
  MUILOX_LOUNGE_NPCS,
  MuiloxVipTableSpec,
  MuiloxLoungeNpc,
  btcToUsd,
  usdToBtc,
  getLiveUsdNgnRate,
  rollLaptopNextSpoilDay,
  rollHackedRigNextSpoilDay,
  STANDARD_PC_FRAUD_MAX_USD,
  WIRE_COLE_HACKED_RIG_MILESTONE_USD,
  HACKED_RIG_PRICE_USD,
  HACKED_RIG_FRAUD_MIN_USD,
  HACKED_RIG_FRAUD_MAX_USD,
  HACKED_RIG_MONTHLY_LIMIT,
  HACKED_RIG_DAILY_LIMIT,
  HACKED_RIG_OP_SOLAR_DRAIN_PCT,
  HACKED_RIG_OP_GEN_FUEL_LITERS,
  HACKED_RIG_OP_NEPA_BILL_NGN,
  getRamazonBulkUnitUsd,
  getRamazonShippingDays,
  getRamazonCustomsDutyNaira,
  getRamazonOfficeResellNaira,
  RAMAZON_OFFICE_SALE_COOLDOWN_DAYS,
  PROXY_SOCKS_MONTHLY_PRICE_NAIRA,
  PROXY_TUNNEL_NODES,
  ProxyTunnelNodeId,
} from './game/naijaVestAndUnderground';
import {
  ALABA_STORAGE_PREFIX,
  BAG_MAX_ITEMS,
  HOME_STORAGE_BOX_PRICE_NAIRA,
  MAX_HOME_STORAGE_BOXES,
  VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA,
  VEHICLE_STORAGE_MAX_ITEMS,
  StorageLocationTarget,
  addStoredItemToList,
  buildAlabaStoredItem,
  buildDrugStoredItem,
  buildKushStoredItem,
  buildRamazonStoredItem,
  depositIntoHomeBoxes,
  executeStorageDelete,
  executeStorageTransfer,
  extractRamazonItemId,
  getBagTotalItems,
  getStoredListUsed,
  getTotalHomeStorageFree,
  getVehicleStorageFree,
  makeAlabaStorageId,
  makeRamazonStorageId,
  removeStoredItemFromList,
} from './game/storageSystem';
import {
  consumeIngredientsAcrossStorage,
  getCupboardCapacity,
  getFoodFreshnessInfo,
  getFridgeCapacity,
  purgeSpoiledCookedFood,
  stampCookedFoodFields,
  STOVE_RECIPES,
} from './game/cookingData';
import type { KitchenCookDestination } from './components/HomeKitchenModal';
import {
  BUS_PRESETS,
  CHOWDECK_MENU,
  TRIP_CONFIGS,
  UPGRADE_CATALOG,
  MISSIONS_CATALOG,
  DEFAULT_JUNCTIONS,
  CONDUCTOR_ROSTER,
  DEFAULT_HOUSE,
  HOUSE_TIERS,
  PLAYER_HOUSE_LOCATIONS,
  HOUSING_AGENCY_FEE_NAIRA,
  DANFO_TOTAL_PRICE_NAIRA,
  DANFO_DOWN_PAYMENT_NAIRA,
  DANFO_LOAN_REMAINING_NAIRA,
  DANFO_WEEKLY_INSTALLMENT_NAIRA,
  DEFAULT_INVENTORY,
  DEFAULT_MESSAGES,
  DEFAULT_GAS_STATIONS,
  DEFAULT_ROADSIDE_SHOPS,
  REPAIR_KIT_INVENTORY_TEMPLATE,
  REPAIR_KIT_ITEM_ID,
  REPAIR_KIT_REPAIR_PERCENT,
  SAFEHOUSE_TUTORIAL_METERS,
  evaluateFuelPricesForDay,
  WORK_SPAWN_BUS_STOPS,
  getWorkSpawnStopOrDefault,
  getMotorParkById,
  getBusStopByUid,
  getBusStopSpawnCoords,
  isIslandLocationStop,
  POWER_BAND_CONFIGS,
  PORTABLE_SOLAR_GEN_PRICE,
  HOME_GENERATOR_MODELS,
  HomeGeneratorModelId,
  computeHomePowerSummary,
  simulateSolarBatteryStep,
  computeDistrictBusinessUptime,
  getSolarTierFromPackageId,
  POWER_BANK_PRICE,
  GENERATOR_SERVICE_COST,
  GRAPHICS_QUALITY_PRESETS,
  SOLAR_BATTERY_SPECS,
  MAX_SOLAR_BATTERIES,
  APARTMENTS_2004_UNITS,
  getParkingSlotsForHouse,
  MUILOX_CLUB_LOCATION,
} from './game/config';
import { soundEngine } from './audio/soundEngine';
import { howlerAudio } from './audio/howlerAudio';
import { afrobeatRadio } from './audio/afrobeatRadio';
import { useDanfoStore } from './game/store/useDanfoStore';
import type { ShiftLedgerSummary } from './components/ThreeDrivingSimulator';
import { StartMenu } from './components/StartMenu';
import { SplashLoadingScreen } from './components/SplashLoadingScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HOME_FURNITURE_CATALOG } from './game/furnitureCatalog';
import type { BankingHallMode } from './components/BankBuilding2D';
import type { StoryCutsceneMode } from './components/StoryIntroCutscene';
import { evaluateBillboardCampaignsForDay } from './game/billboards';
import {
  GRAPHICS_QUALITY_EVENT,
  GRAPHICS_QUALITY_MENU_OPTIONS,
  getStoredGraphicsQuality,
  isValidGraphicsQuality,
  setStoredGraphicsQuality,
} from './game/graphicsSettings';
import {
  DRIVING_CONTROL_EVENT,
  DRIVING_CONTROL_MENU_OPTIONS,
  getStoredDrivingControlMode,
  isValidDrivingControlMode,
  setStoredDrivingControlMode,
} from './game/drivingControls';
import type { PhoneApp } from './components/PhoneModal';
import {
  APP_MARKET_CATALOG,
  AppMarketItem,
  DATA_BUNDLES,
  DATA_BURN_RATES_MB,
  DirectPhoneChatMessage,
  DownloadableAppId,
  HOME_BROADBAND_PLANS,
  HomeBroadbandProvider,
  MOBILE_CARRIERS,
  MobileCarrierId,
  QCASH_MONTHLY_LOAN_LIMIT,
  QCASH_TIERS,
  STARTER_PROMO_BONUS_MB,
  createDefaultHomeBroadband,
  createDefaultQcashState,
  getCarrierBundlePrice,
  getCarrierSignalAtPlace,
  isHomeBroadbandActive,
  isStarterPromoCarrier,
  normalizePhoneDigits,
} from './game/digitalEcosystem';

function lazyNamed<K extends string, M extends Record<K, React.ComponentType<any>>>(
  loader: () => Promise<M>,
  exportName: K
): React.LazyExoticComponent<M[K]> {
  return React.lazy(async () => {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const mod = await loader();
        return { default: mod[exportName] };
      } catch (err) {
        lastErr = err;
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        }
      }
    }
    try {
      const key = 'lagos_chunk_reload_once';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    } catch {}
    throw lastErr;
  });
}

const SaveSlotMenu = lazyNamed(() => import('./components/SaveSlotMenu'), 'SaveSlotMenu');
const CharacterCreation = lazyNamed(() => import('./components/CharacterCreation'), 'CharacterCreation');
const PwaInstallBanner = lazyNamed(() => import('./components/PwaInstallBanner'), 'PwaInstallBanner');
const IncomingCallModal = lazyNamed(() => import('./components/IncomingCallModal'), 'IncomingCallModal');
const LeaderboardModal = lazyNamed(() => import('./components/LeaderboardModal'), 'LeaderboardModal');
const CoopMatchModal = lazyNamed(() => import('./components/CoopMatchModal'), 'CoopMatchModal');
const ThreeDrivingSimulator = lazyNamed(
  () => import('./components/ThreeDrivingSimulator'),
  'ThreeDrivingSimulator'
);
const PhoneModal = lazyNamed(() => import('./components/PhoneModal'), 'PhoneModal');
const InventoryModal = lazyNamed(() => import('./components/InventoryModal'), 'InventoryModal');
const MainMap = lazyNamed(() => import('./components/MainMap'), 'MainMap');
const AjoApp = lazyNamed(() => import('./components/SavingsSystems'), 'AjoApp');
const KoloSystem = lazyNamed(() => import('./components/SavingsSystems'), 'KoloSystem');
const PlayerHome2D = lazyNamed(() => import('./components/PlayerHome2D'), 'PlayerHome2D');
const BankBuilding2D = lazyNamed(() => import('./components/BankBuilding2D'), 'BankBuilding2D');
const StoryIntroCutscene = lazyNamed(() => import('./components/StoryIntroCutscene'), 'StoryIntroCutscene');
const Dealership = lazyNamed(() => import('./components/Dealership'), 'Dealership');
const HotelShortLet2D = lazyNamed(() => import('./components/HotelShortLet2D'), 'HotelShortLet2D');
const CommercialInterior2D = lazyNamed(() => import('./components/CommercialInterior2D'), 'CommercialInterior2D');
const LaptopOSModal = lazyNamed(() => import('./components/LaptopOSModal'), 'LaptopOSModal');
const EfccRaidModal = lazyNamed(() => import('./components/EfccRaidModal'), 'EfccRaidModal');
const TabletModal = lazyNamed(() => import('./components/TabletModal'), 'TabletModal');
import {
  AGENCY_BUSINESS_LISTINGS,
  AGENCY_RENTAL_LISTINGS,
  DRUG_MAP,
  EXPORT_MAX_MONTHLY_SHIPMENTS,
  EXPORT_PAYOUT_INTERVAL_DAYS,
  EXPORT_WEEKLY_PAYOUT_NGN,
  LAGOS_GARAGES,
  LagosGarageSpec,
  SUPPLIER_TRUST_ERRAND_TARGETS,
  SUPPLIER_DROP_LOCATIONS,
  DARKWEB_CUSTOMER_PROFILES,
  StreetDealerCandidate,
  MAX_CBC_COMPANIES,
  CBC_MONTHLY_WASH_LIMIT,
  CBC_REGISTRATION_FEE_NAIRA,
  COMPANY_BANK_ACCOUNT_FEE_NAIRA,
  LAPTOP_REPAIR_MIN_FEE_NAIRA,
  LAPTOP_REPAIR_MAX_FEE_NAIRA,
  computeLaptopRepairFeeNaira,
  CBC_STORE_CATALOG,
  OFFICE_SPACES_FOR_RENT,
  OFFICE_NPC_CANDIDATES,
  UNILAG_DEGREES,
  UNILAG_DEGREE_MAP,
  AHMEDA_KINGPIN_INFO,
  PHONE_ROOT_COST_NAIRA,
  INSIDER_STOCK_TIP_COST_NAIRA,
  DARKWEB_ILLEGAL_DEALS,
  getRareBnbBillingMode,
  PHONE_REPAIR_TRAINING_COST,
  LAPTOP_REPAIR_TRAINING_COST,
  TABLET_PURCHASE_PRICE,
  PHONE_TECH_REPAIR_FEES,
  DIY_REPAIR_SUPPLIES,
  APAPA_PORT_TERMINAL,
  AUTO_PART_IMPORT_CATALOG,
  AUTO_PART_IMPORT_MAP,
  REPAIR_PART_MAP,
  ISLAND_CAR_DEALERSHIP_CONFIG,
  DEALERSHIP_UPSELL_OPTIONS,
  WEEKLY_BUSINESS_AD_PACKAGES,
  NPC_IMPORT_BUYER_POOL,
  CBC_STORE_MAX_CAPACITY,
  CBC_ORDER_MIN_QTY,
  CBC_ORDER_MAX_QTY,
  NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE,
  NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE,
  BUSINESS_ANNUAL_TAX_RATE,
  BUSINESS_ANNUAL_TAX_MIN_NAIRA,
  PHONE_MESSAGE_EXPIRY_DAYS,
  getGameYearFromDay,
  IMPORT_LICENSE_CONFIG,
  getImportOrderPricing,
  FREIGHT_SHIP_CATALOG,
  FREIGHT_SHIP_MAP,
  APAPA_BULK_CARGO_TIERS,
  getImportedItemHomeEffect,
} from './game/economyData';
import {
  Trophy,
  Volume2,
  VolumeX,
  Users,
  ArrowRight,
  RotateCcw,
  Award,
  Check,
  MapPin,
  X,
  Smartphone,
  Package,
  Home,
  Download,
  Wrench,
  Navigation,
  Building2,
  CreditCard,
  Wallet,
  Settings,
  Radio,
  Globe,
  ShieldCheck,
  Trash2,
  Flag,
  Coins,
  Route,
  Send,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import { useMultiplayerStore } from './game/multiplayer/socketClient';
import type { CoopRole, MultiplayerCompetitionMode } from './types/multiplayer';
import { NAMED_MAP_NPCS, NamedMapNpc } from './game/npcData';
import {
  DealershipId,
  DEALERSHIP_VEHICLE_MAP,
  getVehicleWeeklyRentalRate,
  generateNpcPurchaseEvent,
  NpcPurchaseRecord,
  isBusVehicleId,
  isThreeWheelerId,
  isElectricVehicleId,
  getVehicleTankCapacityLiters,
  litersToGallons,
  AC_COMPRESSOR_FAIL_THRESHOLD,
  getAcCompressorReplacementPrice,
  getOutDriveEligibility,
  computeVehicleResaleValuation,
  computeImportedUnitResaleValuation,
  getIslandLotAskingPriceBounds,
  DEALERSHIP_VEHICLES,
  DEALERSHIP_SHOWROOMS,
} from './game/dealershipData';

type MainMenuSection = 'SINGLE_PLAYER' | 'MULTIPLAYER' | 'SETTINGS';
type SinglePlayerSubView = 'SHIFT_DISPATCH' | 'MISSIONS' | 'GARAGE';

const DarkChunkFallback: React.FC<{ label?: string }> = ({ label = 'Loading Lagos Express...' }) => (
  <div
    style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
    className="fixed inset-0 z-[120] bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 select-none"
  >
    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center font-black font-['Bungee'] text-lg animate-pulse shadow-lg shadow-amber-400/20">
      LE
    </div>
    <p className="mt-3 text-xs font-mono font-bold tracking-widest uppercase text-amber-400">{label}</p>
  </div>
);

function computeOverdueRentInterest(params: {
  rentDue: number;
  nextRentDueDay: number;
  lastRentInterestDay: number;
  rentInterestTotalNaira: number;
  dayNumber: number;
}) {
  const { rentDue, nextRentDueDay, lastRentInterestDay, rentInterestTotalNaira, dayNumber } = params;
  if (rentDue <= 0 || dayNumber <= nextRentDueDay) {
    return {
      rentDue,
      rentInterestTotalNaira,
      lastRentInterestDay,
      addedInterest: 0,
    };
  }
  const anchorDay = Math.max(nextRentDueDay, lastRentInterestDay || nextRentDueDay);
  const overdueDays = Math.max(0, dayNumber - anchorDay);
  if (overdueDays <= 0) {
    return {
      rentDue,
      rentInterestTotalNaira,
      lastRentInterestDay: dayNumber,
      addedInterest: 0,
    };
  }
  let nextRent = rentDue;
  let added = 0;
  for (let d = 0; d < overdueDays; d++) {
    const fee = Math.max(1000, Math.round(nextRent * 0.1));
    nextRent += fee;
    added += fee;
  }
  return {
    rentDue: nextRent,
    rentInterestTotalNaira: rentInterestTotalNaira + added,
    lastRentInterestDay: dayNumber,
    addedInterest: added,
  };
}

function buildHouseFromTierIndex(
  tierIndex: number,
  nepaDue: number,
  savedGen?: {
    hasGenerator?: boolean;
    generatorModel?: HomeGeneratorModelId;
    generatorFuelLiters?: number;
    generatorFuelCapacityLiters?: number;
    generatorOn?: boolean;
    generatorHealth?: number;
    solarInverterOn?: boolean;
    homeAppliances?: { fansOn: boolean; tvOn: boolean; acOn: boolean; lightsOn: boolean; electronicsOn?: boolean };
    apartmentUnitType?: ApartmentUnitType;
    isOwned?: boolean;
  }
) {
  const tier = HOUSE_TIERS[tierIndex] || HOUSE_TIERS[0];
  const unitSpec =
    tier.id === 'APARTMENTS_2004'
      ? APARTMENTS_2004_UNITS.find((u) => u.unitType === (savedGen?.apartmentUnitType || '1BED')) || APARTMENTS_2004_UNITS[0]
      : null;
  const hasGen = savedGen?.hasGenerator !== undefined ? Boolean(savedGen.hasGenerator) : Boolean(tier.hasGenerator);
  const genModel: HomeGeneratorModelId =
    savedGen?.generatorModel || (tierIndex >= 2 ? 'SOUNDPROOF_5KVA' : 'BETTER_PASS');
  const genSpec = HOME_GENERATOR_MODELS[genModel] || HOME_GENERATOR_MODELS.BETTER_PASS;
  const genCap = savedGen?.generatorFuelCapacityLiters ?? genSpec.tankCapacityLiters;
  const genFuel =
    savedGen?.generatorFuelLiters !== undefined
      ? savedGen.generatorFuelLiters
      : hasGen
        ? Math.min(genCap, 10)
        : 0;
  const genHealth = savedGen?.generatorHealth ?? 100;
  return {
    id: tier.id,
    title: unitSpec ? `2004 Apartments · ${unitSpec.label}` : tier.title,
    location: tier.location,
    rentCost: unitSpec ? unitSpec.monthlyRentNaira : tier.rentCost,
    purchaseCost: unitSpec ? unitSpec.salePriceNaira : tier.purchaseCost,
    isOwned: Boolean(savedGen?.isOwned),
    hasGenerator: hasGen,
    generatorModel: genModel,
    generatorFuelLiters: Number(Math.max(0, Math.min(genCap, genFuel)).toFixed(2)),
    generatorFuelCapacityLiters: genCap,
    generatorOn: Boolean(hasGen && genFuel > 0.05 && genHealth > 10 && savedGen?.generatorOn),
    generatorHealth: genHealth,
    solarInverterOn: savedGen?.solarInverterOn !== false,
    homeAppliances: savedGen?.homeAppliances || { fansOn: true, tvOn: true, acOn: true, lightsOn: true, electronicsOn: true },
    nepaActive: tierIndex >= 2 || nepaDue === 0,
    hasStove: tier.hasStove,
    description: unitSpec ? unitSpec.description : tier.description,
    comfortRating: tier.comfortRating,
  };
}

function getVehicleBadgeEmoji(vId: string): string {
  if (vId === 'KEKE_NAPEP' || vId === 'KEKE_EV') return '🛺';
  if (vId === 'BOLT_RIDE') return '🛵';
  if (vId === 'POLICE_CAR') return '🚔';
  if (vId === 'BENZ_E' || vId === 'COROLLA_2007' || vId === 'HONDA_CIVIC') return '🚘';
  if (vId === 'TOKUNBO_CRV' || vId === 'TOYOTA_FORTUNER' || vId === 'KIA_CARNIVAL' || vId === 'ARMY_JEEP') return '🚙';
  const spec = DEALERSHIP_VEHICLE_MAP[vId];
  if (spec?.category === 'SUPERCAR') return '🏎️';
  if (spec?.category === 'HEAVY') return '🚛';
  if (spec?.category === 'PICKUP') return '🛻';
  if (spec?.category === 'ELECTRIC') return '⚡';
  return '🚌';
}

function reconcileBillMessages(
  messages: PhoneMessage[],
  opts: {
    rentDue: number;
    nepaBillDue: number;
    nextRentDueDay: number;
    nextNepaDueDay: number;
    danfoDealAccepted?: boolean;
    readMessageIds?: string[];
  }
): PhoneMessage[] {
  const { rentDue, nepaBillDue, nextRentDueDay, nextNepaDueDay, danfoDealAccepted, readMessageIds = [] } = opts;
  return (messages || []).map((m) => {
    let nextMsg = m;
    if (m.actionRequired === 'PAY_RENT' || m.id === 'msg-landlord' || m.id.startsWith('msg-landlord-interest-')) {
      if (rentDue <= 0) {
        nextMsg = {
          ...m,
          unread: false,
          isRead: true,
          actionRequired: undefined,
          preview: `Rent Paid ✓ · Next Payment: ${formatGameDate(nextRentDueDay, 'short')}`,
          fullText: `Your monthly rent is settled. Next Payment Date: ${formatGameDate(nextRentDueDay, 'full')}. Pay on or before the due date to avoid 10% daily landlord late interest.`,
        };
      } else {
        nextMsg = {
          ...m,
          costNaira: rentDue,
        };
      }
    } else if (m.actionRequired === 'PAY_NEPA' || m.id === 'msg-nepa') {
      if (nepaBillDue <= 0) {
        nextMsg = {
          ...m,
          unread: false,
          isRead: true,
          actionRequired: undefined,
          preview: `NEPA Power Paid ✓ · Next bill: ${formatGameDate(nextNepaDueDay, 'short')}`,
          fullText: `Your monthly EKEDC / NEPA power bill is settled. Next bill due: ${formatGameDate(nextNepaDueDay, 'full')}.`,
        };
      } else {
        nextMsg = {
          ...m,
          costNaira: nepaBillDue,
        };
      }
    } else if (m.actionRequired === 'DANFO_OFFER' && danfoDealAccepted) {
      nextMsg = { ...m, unread: false, isRead: true, actionRequired: undefined };
    }

    if (readMessageIds.includes(nextMsg.id)) {
      return { ...nextMsg, unread: false, isRead: true };
    }
    return nextMsg;
  });
}

function stampPhoneMessage(msg: PhoneMessage, currentDay: number): PhoneMessage {
  const safeDay = Math.max(1, currentDay || 1);
  const createdDay = msg.createdDay ?? safeDay;
  const expiresDay = msg.expiresDay ?? createdDay + PHONE_MESSAGE_EXPIRY_DAYS;
  return { ...msg, createdDay, expiresDay };
}

function isPhoneMessageExpired(msg: PhoneMessage, currentDay: number): boolean {
  const safeDay = Math.max(1, currentDay || 1);
  const exp = msg.expiresDay ?? ((msg.createdDay ?? 1) + PHONE_MESSAGE_EXPIRY_DAYS);
  return safeDay >= exp;
}

function mergePhoneMessages(
  dynamicMsgs: PhoneMessage[],
  billMessages: PhoneMessage[],
  currentDay: number = 1
): PhoneMessage[] {
  const seen = new Set<string>();
  const out: PhoneMessage[] = [];
  [...(dynamicMsgs || []), ...(billMessages || [])].forEach((raw) => {
    if (!raw || !raw.id || seen.has(raw.id)) return;
    const stamped = stampPhoneMessage(raw, currentDay);
    if (isPhoneMessageExpired(stamped, currentDay)) return;
    seen.add(stamped.id);
    out.push(stamped);
  });
  return out.slice(0, 40);
}

function hasAnyBusinessForTax(save: SaveData): boolean {
  return (
    (save.cbcCompanies?.length ?? 0) > 0 ||
    (save.ownedBusinesses?.length ?? 0) > 0 ||
    (save.ownedExportBusinesses?.length ?? 0) > 0 ||
    Boolean(save.islandDealership && save.islandDealership.ownership !== 'NONE') ||
    (save.rentedCommercial?.length ?? 0) > 0
  );
}

function addBusinessTaxRevenue(
  records: Record<string, BusinessTaxYearRecord> | undefined,
  dayNumber: number,
  revenueNaira: number
): Record<string, BusinessTaxYearRecord> {
  const year = getGameYearFromDay(dayNumber);
  const key = String(year);
  const prev = records?.[key] || {
    year,
    revenueNaira: 0,
    taxPaidNaira: 0,
    filed: false,
  };
  const nextRevenue = Math.max(0, (prev.revenueNaira || 0) + Math.max(0, Math.round(revenueNaira)));
  return {
    ...(records || {}),
    [key]: {
      ...prev,
      year,
      revenueNaira: nextRevenue,
    },
  };
}

function getBusinessWeeklyAdBoost(
  ads: BusinessWeeklyAdCampaign[] | undefined,
  businessId: string,
  dayNumber: number,
  businessType?: BusinessAdTargetType
): { salesMultiplier: number; dailyBonusNaira: number; totalBoostPct: number } {
  const active = (ads || []).filter(
    (a) =>
      dayNumber < a.expiresDay &&
      (a.businessId === businessId || (businessType && a.businessType === businessType))
  );
  const totalBoostPct = active.reduce((s, a) => s + (a.salesBoostPercent || 0), 0);
  const dailyBonusNaira = active.reduce((s, a) => s + (a.dailyRevenueBonusNaira || 0), 0);
  return {
    salesMultiplier: 1 + Math.min(1.5, totalBoostPct / 100),
    dailyBonusNaira,
    totalBoostPct,
  };
}

function appendBusKegIfBus(
  vehicleId: string,
  existingJerrycans: JerrycanSlot[] = []
): { nextJerrycans: JerrycanSlot[]; addedKeg: boolean } {
  const isBus = isBusVehicleId(vehicleId) || vehicleId === 'RUSTIC_VAN' || vehicleId === 'SHARP_DANFO';
  if (!isBus || isElectricVehicleId(vehicleId)) {
    return { nextJerrycans: existingJerrycans, addedKeg: false };
  }
  if (existingJerrycans.some((j) => j.id === 'jc-bus-keg-25l' || j.capacityLiters >= 25)) {
    return { nextJerrycans: existingJerrycans, addedKeg: false };
  }
  const busKeg: JerrycanSlot = {
    id: 'jc-bus-keg-25l',
    label: '25L Bus Fuel Keg',
    capacityLiters: 25,
    filledLiters: 0,
    source: 'STATION',
  };
  const baseList = existingJerrycans.length >= 3 ? existingJerrycans.slice(0, 2) : existingJerrycans;
  return { nextJerrycans: [...baseList, busKeg], addedKeg: true };
}

function createNpcImportOrder(
  dayNumber: number,
  lotStock: DealershipLotVehicle[] = [],
  adBoostPct: number = 0
): NpcCarImportOrder {
  const lotIds = new Set(lotStock.filter((c) => c.conditionLabel !== 'ACCIDENTED').map((c) => c.vehicleId));
  const candidates = DEALERSHIP_VEHICLES.filter((v) => !lotIds.has(v.id) && (v.importOnly || v.price >= 8_000_000));
  const pool = candidates.length > 0 ? candidates : DEALERSHIP_VEHICLES;
  const car = pool[Math.floor(Math.random() * pool.length)] || DEALERSHIP_VEHICLES[0];
  // Big spenders arrive via active ads + luck rather than manual invite
  const vipLuckChance = adBoostPct > 0 ? Math.min(0.75, 0.35 + adBoostPct / 150) : 0.12;
  const wantVip = Math.random() < vipLuckChance;
  const vipPool = NPC_IMPORT_BUYER_POOL.filter((b) => b.isHighSpender);
  const stdPool = NPC_IMPORT_BUYER_POOL.filter((b) => !b.isHighSpender);
  const buyerPool = wantVip && vipPool.length > 0 ? vipPool : stdPool.length > 0 ? stdPool : NPC_IMPORT_BUYER_POOL;
  const buyer = buyerPool[Math.floor(Math.random() * buyerPool.length)];
  const baseOffer = Math.round((car.price * (buyer.isHighSpender ? 1.24 : 1.15)) / 50_000) * 50_000;
  const tol =
    buyer.toleranceMin + Math.random() * Math.max(0.05, buyer.toleranceMax - buyer.toleranceMin);
  return {
    id: `npc-ord-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    buyerName: buyer.name,
    buyerRole: buyer.role,
    npcAvatar: buyer.avatar,
    isHighSpender: buyer.isHighSpender,
    vehicleId: car.id,
    vehicleName: car.name,
    baseOfferNaira: baseOffer,
    currentOfferNaira: baseOffer,
    maxAcceptableOfferNaira: Math.round((baseOffer * tol) / 25_000) * 25_000,
    upsells: [],
    maxUpsellsCount: buyer.isHighSpender ? 3 : 2,
    patience: 100,
    status: 'NEGOTIATING',
    createdDay: dayNumber,
    deadlineDay: dayNumber + ISLAND_CAR_DEALERSHIP_CONFIG.npcImportDeadlineDays,
    paidToCompanyAccountNaira: 0,
  };
}

function computeGlobalDayRolloverEffects(params: {
  save: SaveData;
  targetDay: number;
  clockDisplay: string;
  bankBalanceNaira: number;
  dirtyFundsNaira?: number;
}): {
  didRun: boolean;
  nextBankBalanceNaira: number;
  patch: Partial<SaveData>;
  logs: FinanceLogEntry[];
  smsNotices: PhoneMessage[];
  feedMessages: string[];
} {
  const { save, targetDay, clockDisplay, bankBalanceNaira } = params;
  if ((save.lastGlobalRolloverProcessedDay ?? 1) >= targetDay) {
    return {
      didRun: false,
      nextBankBalanceNaira: bankBalanceNaira,
      patch: {},
      logs: [],
      smsNotices: [],
      feedMessages: [],
    };
  }

  let nextBank = bankBalanceNaira;
  const logs: FinanceLogEntry[] = [];
  const smsNotices: PhoneMessage[] = [];
  const feedMessages: string[] = [];
  const patch: Partial<SaveData> = {
    lastGlobalRolloverProcessedDay: targetDay,
  };

  let nextTaxRecords: Record<string, BusinessTaxYearRecord> = { ...(save.businessTaxRecords || {}) };
  let taxRecordsDirty = false;
  let nextTrace = save.efccTraceMeter ?? 0;

  // 1. Proxy SOCKS Monthly Renewal (₦1,000,000 / 30d)
  if (
    save.laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY' &&
    (save.proxySocksExpiresDay ?? 0) > 0 &&
    targetDay >= (save.proxySocksExpiresDay ?? 0)
  ) {
    if (save.proxySocksAutoRenew !== false && nextBank >= PROXY_SOCKS_MONTHLY_PRICE_NAIRA) {
      nextBank -= PROXY_SOCKS_MONTHLY_PRICE_NAIRA;
      const nextExp = targetDay + MONTHLY_BILL_CYCLE_DAYS;
      patch.proxySocksExpiresDay = nextExp;
      logs.push({
        id: `fin-proxysocks-ren-${targetDay}`,
        title: 'Proxy SOCKS Monthly Renewal (30d)',
        amount: PROXY_SOCKS_MONTHLY_PRICE_NAIRA,
        kind: 'DEBIT',
        category: 'SHOP',
        time: clockDisplay,
        dayNumber: targetDay,
      });
      feedMessages.push(
        `🛡️ PROXY SOCKS RENEWED: -₦${PROXY_SOCKS_MONTHLY_PRICE_NAIRA.toLocaleString()} auto-debited for another 30 days (next due Day ${nextExp}).`
      );
    } else {
      const hasSocks5 = (save.ownedLaptopSoftware || []).includes('SOCKS5');
      const hasVpn = (save.ownedLaptopSoftware || []).includes('VPN');
      const fallbackTier = hasSocks5 ? 'SOCKS5' : hasVpn ? 'VPN' : 'NONE';
      patch.laptopPrivacyTier = fallbackTier;
      patch.laptopTunnelConnected = false;
      patch.proxySocksExpiresDay = 0;
      patch.ownedLaptopSoftware = (save.ownedLaptopSoftware || []).filter((s) => s !== 'PROXY_SOCKS_MONTHLY');
      const msg: PhoneMessage = {
        id: `dm-proxy-exp-${targetDay}`,
        sender: 'EkoBrowse NetSec',
        avatar: '🛰️',
        preview: 'Proxy SOCKS Monthly subscription expired',
        fullText: `Your ₦1,000,000/mo Dedicated Proxy SOCKS subscription expired on Day ${targetDay}. Tunnel disconnected — renew inside Software Market.`,
        timestamp: clockDisplay,
        unread: true,
        createdDay: targetDay,
        expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
      };
      smsNotices.push(msg);
      feedMessages.push('⚠️ PROXY SOCKS EXPIRED: Dedicated Proxy SOCKS disconnected — renew for ₦1M/mo in Laptop Software Market.');
    }
  }

  // 2. 1-Week Mechanic Restoration Completion & Phone DM
  let nextJobs = [...(save.mechanicRepairJobs || [])];
  let nextTasks = [...(save.accidentRepairTasks || [])];
  let nextMaint = { ...(save.vehicleMaintenance || {}) };
  let nextPortStored = [...(save.portStoredVehicles || [])];
  let jobsUpdated = false;
  nextJobs = nextJobs.map((job) => {
    if (!job.completed && targetDay >= job.readyDay) {
      jobsUpdated = true;
      const curM = nextMaint[job.vehicleId];
      if (curM) {
        nextMaint[job.vehicleId] = {
          ...curM,
          isAccidented: false,
          damagedParts: [],
          wasRestoredAccidented: true,
          engineHealth: 100,
          engineKnocked: false,
          acWorking: true,
          acCompressorHealth: 100,
          lastServicedDay: targetDay,
        };
      }
      nextTasks = nextTasks.map((t) =>
        (job.portUnitId && t.portUnitId === job.portUnitId) ||
        (t.vehicleId === job.vehicleId && t.status !== 'COMPLETED')
          ? { ...t, status: 'COMPLETED' }
          : t
      );
      if (job.portUnitId) {
        nextPortStored = nextPortStored.map((pv) =>
          pv.id === job.portUnitId ? { ...pv, isAccidented: false, damagedParts: [] } : pv
        );
      }
      const dm: PhoneMessage = {
        id: `dm-mech-done-${job.id}`,
        sender: `Mechanic (${job.workshopName})`,
        avatar: '🔧',
        preview: `${job.vehicleName} 1-week rebuild DONE! Ready for pickup.`,
        fullText: `Oga, your ${job.vehicleName} has completed its 7-day full accident restoration! All parts & engine calibrated 100%. Pull into Mechanic Service bay to Drive, Garage, or send it straight to your Island Dealership lot.`,
        timestamp: clockDisplay,
        unread: true,
        createdDay: targetDay,
        expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
      };
      smsNotices.push(dm);
      feedMessages.push(`🔧📩 MECHANIC DM: "${job.vehicleName}" 1-week rebuild is complete! Check Phone Messages or visit Mechanic to claim it.`);
      return { ...job, completed: true, dmSent: true };
    }
    return job;
  });
  if (jobsUpdated) {
    patch.mechanicRepairJobs = nextJobs;
    patch.accidentRepairTasks = nextTasks;
    patch.vehicleMaintenance = nextMaint;
    patch.portStoredVehicles = nextPortStored;
  }

  // 3. Weekly Business Ads (Radio & Influencers): daily lift + 7-day expiry
  const activeAds: BusinessWeeklyAdCampaign[] = [];
  let adDailyTotal = 0;
  const expiredAdLabels: string[] = [];
  (save.businessWeeklyAds || []).forEach((ad) => {
    if (targetDay >= ad.expiresDay) {
      expiredAdLabels.push(`${ad.businessName} (${ad.channel})`);
    } else {
      activeAds.push(ad);
      adDailyTotal += ad.dailyRevenueBonusNaira || 0;
    }
  });
  if ((save.businessWeeklyAds || []).length > 0) {
    patch.businessWeeklyAds = activeAds;
  }
  if (adDailyTotal > 0) {
    nextBank += adDailyTotal;
    nextTaxRecords = addBusinessTaxRevenue(nextTaxRecords, targetDay, adDailyTotal);
    taxRecordsDirty = true;
    logs.push({
      id: `fin-bizads-daily-${targetDay}`,
      title: `Radio & Influencer Weekly Business Ads (${activeAds.length} running)`,
      amount: adDailyTotal,
      kind: 'CREDIT',
      category: 'BUSINESS',
      time: clockDisplay,
      dayNumber: targetDay,
    });
    feedMessages.push(`📻🤳 BUSINESS ADS LIFT: +₦${adDailyTotal.toLocaleString()} extra daily customer revenue from ${activeAds.length} active radio/influencer campaign(s)!`);
  }
  if (expiredAdLabels.length > 0) {
    feedMessages.push(`⏳ WEEKLY AD COMPLETED: ${expiredAdLabels.join(', ')} finished its 7-day run.`);
  }

  // 3b. CBC Companies Monthly Automatic NPC Sales (8 clean / employee) & Dirty Vault / BTC Washing (5 dirty / employee)
  const monthKey = getRamazonMonthKey(targetDay);
  const cbcList = save.cbcCompanies || [];
  let nextBtc = save.laptopBtcBalance ?? 0;
  const startDirtyFunds = params.dirtyFundsNaira ?? save.dirtyFundsNaira ?? 0;
  let nextDirtyFunds = startDirtyFunds;
  let cbcChanged = false;
  const liveRate = getLiveUsdNgnRate(save.naijaVest?.marketPricesNaira?.USDT);
  const minWashNaira = Math.round(20 * liveRate);
  const updatedCbcList = cbcList.map((comp) => {
    const basePrevMonth = comp.lastAutoProcessMonthKey ?? getRamazonMonthKey(comp.registeredDay || 1);
    if (monthKey <= basePrevMonth) return comp;

    cbcChanged = true;
    const hasOffice =
      Boolean(comp.assignedOfficeId) &&
      (save.leasedOffices || []).some((o) => o.officeId === comp.assignedOfficeId);
    const staffList = (save.officeEmployees || []).filter((e) => e.companyId === comp.id);
    const invCopy: Record<string, number> = { ...(comp.storeInventory || {}) };
    const totalStock = Object.values(invCopy).reduce((s, q) => s + Math.max(0, Number(q) || 0), 0);

    if (!comp.hasCompanyBankAccount || !hasOffice || staffList.length === 0 || totalStock <= 0) {
      return { ...comp, lastAutoProcessMonthKey: monthKey };
    }

    const adBoost = getBusinessWeeklyAdBoost(activeAds, comp.id, targetDay, 'CBC_STORE');
    const staffWashBonusPerItem = Math.round(
      staffList.reduce((s, e) => s + (e.dailyWashBonusUsd || 0), 0) / Math.max(1, staffList.length)
    );
    const dirtyQuota = staffList.length * NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE;
    const cleanQuota = staffList.length * NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE;

    let dirtyItemsWashed = 0;
    let cleanItemsSold = 0;
    let totalWashedUsd = 0;
    let totalWashedNaira = 0;
    let totalRetailNaira = 0;

    // Step 1: Clean-capital store stock washes Dirty Vault Naira first, then Stolen BTC (5 dirty items / employee)
    const skuKeys = Object.keys(invCopy).filter((k) => (invCopy[k] || 0) > 0);
    for (const skuId of skuKeys) {
      if (dirtyItemsWashed >= dirtyQuota) break;
      const prod = CBC_STORE_CATALOG.find((p) => p.id === skuId);
      if (!prod) continue;
      while (
        (invCopy[skuId] || 0) > 0 &&
        dirtyItemsWashed < dirtyQuota &&
        (nextDirtyFunds >= minWashNaira || btcToUsd(nextBtc) >= 20)
      ) {
        const capUsd = prod.washCapacityUsd + staffWashBonusPerItem;
        const capNaira = Math.round(capUsd * liveRate);
        let unitWashedUsd = 0;
        let unitWashNaira = 0;

        if (nextDirtyFunds >= minWashNaira) {
          const dirtyTaken = Math.min(nextDirtyFunds, capNaira);
          nextDirtyFunds = Math.max(0, nextDirtyFunds - dirtyTaken);
          unitWashedUsd = Math.round(dirtyTaken / liveRate);
          unitWashNaira = Math.round(dirtyTaken * 0.92);
        } else {
          const availUsd = btcToUsd(nextBtc);
          unitWashedUsd = Math.round(Math.min(availUsd, capUsd));
          if (unitWashedUsd <= 0) break;
          const btcUsed = Math.min(nextBtc, usdToBtc(unitWashedUsd));
          nextBtc = Number(Math.max(0, nextBtc - btcUsed).toFixed(6));
          unitWashNaira = Math.round(unitWashedUsd * 0.92 * liveRate);
        }

        const unitRetail = Math.round(prod.retailNaira * adBoost.salesMultiplier);
        invCopy[skuId] = (invCopy[skuId] || 0) - 1;
        if (invCopy[skuId] <= 0) delete invCopy[skuId];

        dirtyItemsWashed += 1;
        totalWashedUsd += unitWashedUsd;
        totalWashedNaira += unitWashNaira;
        totalRetailNaira += unitRetail;
      }
    }

    // Step 2: Clean monthly NPC sales (8 clean items per employee from remaining stock)
    for (const skuId of Object.keys(invCopy)) {
      if (cleanItemsSold >= cleanQuota) break;
      const prod = CBC_STORE_CATALOG.find((p) => p.id === skuId);
      const availQty = invCopy[skuId] || 0;
      if (!prod || availQty <= 0) continue;
      const takeQty = Math.min(availQty, cleanQuota - cleanItemsSold);
      if (takeQty <= 0) continue;
      invCopy[skuId] = availQty - takeQty;
      if (invCopy[skuId] <= 0) delete invCopy[skuId];
      cleanItemsSold += takeQty;
      totalRetailNaira += Math.round(prod.retailNaira * takeQty * adBoost.salesMultiplier);
    }

    const totalSoldUnits = dirtyItemsWashed + cleanItemsSold;
    const totalCredit = totalRetailNaira + totalWashedNaira;
    if (totalSoldUnits <= 0 || totalCredit <= 0) {
      return { ...comp, lastAutoProcessMonthKey: monthKey };
    }

    if (dirtyItemsWashed > 0) {
      nextTrace = Math.min(100, nextTrace + Math.min(8, dirtyItemsWashed));
    }
    const remStock = Object.values(invCopy).reduce((s, q) => s + Math.max(0, Number(q) || 0), 0);
    nextTaxRecords = addBusinessTaxRevenue(nextTaxRecords, targetDay, totalCredit);
    taxRecordsDirty = true;

    const staffLead = staffList[0]?.name || 'Store Staff';
    logs.push({
      id: `fin-cbc-auto-${comp.id}-${monthKey}`,
      title: `${comp.name} Monthly Auto-Ops (${cleanItemsSold} clean, ${dirtyItemsWashed} washed / $${totalWashedUsd.toLocaleString()})`,
      amount: totalCredit,
      kind: 'CREDIT',
      category: 'BUSINESS',
      time: clockDisplay,
      dayNumber: targetDay,
    });
    smsNotices.push({
      id: `dm-cbc-auto-${comp.id}-${monthKey}`,
      sender: `${staffLead} · ${comp.name}`,
      avatar: '🏪',
      preview: `Monthly Report: ${dirtyItemsWashed} washed ($${totalWashedUsd.toLocaleString()}), ${cleanItemsSold} clean sold · +₦${totalCredit.toLocaleString()}`,
      fullText: `Month ${monthKey} Storefront Ops Report for ${comp.name} (${staffList.length} staff): Washed ${dirtyItemsWashed} dirty items ($${totalWashedUsd.toLocaleString()} ➔ +₦${totalWashedNaira.toLocaleString()} clean) & sold ${cleanItemsSold} clean items (+₦${totalRetailNaira.toLocaleString()}). Total +₦${totalCredit.toLocaleString()} credited to Corporate Account (${comp.companyBankAccountNumber || 'CBC'}). Store stock remaining: ${remStock}/${CBC_STORE_MAX_CAPACITY} items.`,
      timestamp: clockDisplay,
      unread: true,
      createdDay: targetDay,
      expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
    });
    feedMessages.push(
      `🏪📲 ${comp.name} MONTHLY AUTO-OPS: ${dirtyItemsWashed} dirty washed ($${totalWashedUsd.toLocaleString()}) + ${cleanItemsSold} clean sold ➔ +₦${totalCredit.toLocaleString()} (Stock: ${remStock}/${CBC_STORE_MAX_CAPACITY}).`
    );

    return {
      ...comp,
      storeInventory: invCopy,
      companyBankBalanceNaira: comp.companyBankBalanceNaira + totalCredit,
      totalUnitsResold: comp.totalUnitsResold + totalSoldUnits,
      totalRevenueNaira: comp.totalRevenueNaira + totalCredit,
      totalWashedBtcUsd: comp.totalWashedBtcUsd + totalWashedUsd,
      lastAutoProcessMonthKey: monthKey,
    };
  });
  if (cbcChanged) {
    patch.cbcCompanies = updatedCbcList;
    if (nextBtc !== (save.laptopBtcBalance ?? 0)) {
      patch.laptopBtcBalance = nextBtc;
    }
    if (nextDirtyFunds !== startDirtyFunds) {
      patch.dirtyFundsNaira = nextDirtyFunds;
    }
  }

  // 4. Island Car Dealership: Monthly ₦3M Rent, Overdue NPC Orders & VIP Walk-In Spawns
  const dealer = save.islandDealership;
  if (dealer && dealer.ownership !== 'NONE') {
    let nextDealer: IslandDealershipState = { ...dealer };
    let dealerDirty = false;

    if (
      nextDealer.ownership === 'RENTED' &&
      nextDealer.nextRentDueDay &&
      targetDay >= nextDealer.nextRentDueDay
    ) {
      const rent = ISLAND_CAR_DEALERSHIP_CONFIG.monthlyRentNaira;
      if (nextBank >= rent) {
        nextBank -= rent;
      } else if (nextDealer.companyBankBalanceNaira >= rent) {
        nextDealer.companyBankBalanceNaira -= rent;
      } else {
        nextBank = Math.max(0, nextBank - rent);
      }
      nextDealer.nextRentDueDay += ISLAND_CAR_DEALERSHIP_CONFIG.rentCycleDays;
      dealerDirty = true;
      logs.push({
        id: `fin-vi-dealer-rent-${targetDay}`,
        title: `${nextDealer.name} Monthly Showroom Rent`,
        amount: rent,
        kind: 'DEBIT',
        category: 'RENT',
        time: clockDisplay,
        dayNumber: targetDay,
      });
      feedMessages.push(`🏢 ISLAND DEALERSHIP RENT: -₦${rent.toLocaleString()} monthly showroom lease billed.`);
    }

    let expiredOrdersCount = 0;
    const updatedOrders = nextDealer.npcImportOrders
      .map((ord) => {
        if (ord.status === 'ACTIVE_CONTRACT' && targetDay > ord.deadlineDay) {
          dealerDirty = true;
          const penalty = Math.round((ord.paidToCompanyAccountNaira || ord.currentOfferNaira) * 1.1);
          if (nextDealer.companyBankBalanceNaira >= penalty) {
            nextDealer.companyBankBalanceNaira -= penalty;
          } else {
            const rem = penalty - nextDealer.companyBankBalanceNaira;
            nextDealer.companyBankBalanceNaira = 0;
            nextBank = Math.max(0, nextBank - rem);
          }
          logs.push({
            id: `fin-npc-overdue-${ord.id}`,
            title: `Overdue Import Order Penalty (${ord.buyerName})`,
            amount: penalty,
            kind: 'DEBIT',
            category: 'BUSINESS',
            time: clockDisplay,
            dayNumber: targetDay,
          });
          smsNotices.push({
            id: `dm-npc-overdue-${ord.id}`,
            sender: ord.buyerName,
            avatar: ord.npcAvatar || '💼',
            preview: `1-month deadline missed for ${ord.vehicleName}!`,
            fullText: `We agreed on a 1-month delivery for ${ord.vehicleName} and today is Day ${targetDay}. My company clawed back ₦${penalty.toLocaleString()} refund + late penalty!`,
            timestamp: clockDisplay,
            unread: true,
            createdDay: targetDay,
            expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
          });
          feedMessages.push(`⚠️ IMPORT ORDER OVERDUE: Missed 1-month deadline for ${ord.buyerName}'s ${ord.vehicleName}! Refunded ₦${penalty.toLocaleString()}.`);
          return { ...ord, status: 'FAILED_OVERDUE' as const };
        }
        if (
          ord.status === 'NEGOTIATING' &&
          (getRamazonMonthKey(ord.createdDay) < monthKey || targetDay - ord.createdDay >= 30)
        ) {
          dealerDirty = true;
          expiredOrdersCount += 1;
          return { ...ord, status: 'EXPIRED' as const };
        }
        return ord;
      })
      .filter(
        (ord) =>
          !(
            (ord.status === 'COMPLETED' ||
              ord.status === 'WALKED_AWAY' ||
              ord.status === 'FAILED_OVERDUE' ||
              ord.status === 'EXPIRED') &&
            targetDay - ord.createdDay >= 30
          )
      );
    if (updatedOrders.length !== nextDealer.npcImportOrders.length) {
      dealerDirty = true;
    }
    if (expiredOrdersCount > 0) {
      feedMessages.push(
        `⌛ MONTHLY ORDER EXPIRY: ${expiredOrdersCount} unclosed showroom inquiry${expiredOrdersCount > 1 ? 'ies' : ''} expired at month end.`
      );
    }
    nextDealer.npcImportOrders = updatedOrders;

    const adBoost = getBusinessWeeklyAdBoost(activeAds, 'island_dealership', targetDay, 'ISLAND_DEALERSHIP');
    const negotiatingCount = nextDealer.npcImportOrders.filter((o) => o.status === 'NEGOTIATING').length;
    const daysSinceSpawn = targetDay - (nextDealer.lastNpcSpawnDay ?? 0);
    const walkInChance =
      adBoost.totalBoostPct > 0 ? Math.min(0.85, 0.35 + adBoost.totalBoostPct / 150) : 0.22;
    if (
      negotiatingCount < 3 &&
      (daysSinceSpawn >= 2 || (adBoost.totalBoostPct > 0 && daysSinceSpawn >= 1)) &&
      Math.random() < walkInChance
    ) {
      const freshOrder = createNpcImportOrder(targetDay, nextDealer.lotStock, adBoost.totalBoostPct);
      nextDealer.npcImportOrders = [freshOrder, ...nextDealer.npcImportOrders].slice(0, 14);
      nextDealer.lastNpcSpawnDay = targetDay;
      dealerDirty = true;
      smsNotices.push({
        id: `dm-npc-lead-${freshOrder.id}`,
        sender: `${nextDealer.name} Desk`,
        avatar: freshOrder.npcAvatar,
        preview: `${freshOrder.buyerName} wants to import ${freshOrder.vehicleName}`,
        fullText: `${freshOrder.buyerName} (${freshOrder.buyerRole}) walked into your Island showroom requesting a custom import of ${freshOrder.vehicleName} (starting offer ₦${freshOrder.baseOfferNaira.toLocaleString()}). Negotiate & upsell inside Dealership → Island Dealer!`,
        timestamp: clockDisplay,
        unread: true,
        createdDay: targetDay,
        expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
      });
      feedMessages.push(`🤝 NEW DEALER WALK-IN: ${freshOrder.buyerName} wants to order ${freshOrder.vehicleName} (₦${freshOrder.baseOfferNaira.toLocaleString()})!`);
    }

    if (dealerDirty) {
      patch.islandDealership = nextDealer;
    }
  }

  // 5. Annual Business Tax Rollover Notice & Jan 15 Overdue Penalty
  const currentYear = getGameYearFromDay(targetDay);
  const prevYear = currentYear - 1;
  const dayOfYear = ((targetDay - 1) % 365) + 1;
  if (prevYear >= 1 && hasAnyBusinessForTax(save)) {
    const prevKey = String(prevYear);
    const existingPrev = nextTaxRecords[prevKey] || {
      year: prevYear,
      revenueNaira: 0,
      taxPaidNaira: 0,
      filed: false,
    };
    const baseDue = Math.max(
      BUSINESS_ANNUAL_TAX_MIN_NAIRA,
      Math.round((existingPrev.revenueNaira || 0) * BUSINESS_ANNUAL_TAX_RATE)
    );
    let updatedPrev: BusinessTaxYearRecord = {
      ...existingPrev,
      year: prevYear,
    };
    const currentPenalty = updatedPrev.penaltyNaira ?? 0;
    const totalDueBeforePenalty = baseDue + currentPenalty;
    let prevTaxChanged = !nextTaxRecords[prevKey];
    if (!updatedPrev.filed) {
      if (!updatedPrev.noticeSent) {
        updatedPrev = { ...updatedPrev, noticeSent: true };
        prevTaxChanged = true;
        smsNotices.push({
          id: `dm-tax-due-${prevYear}`,
          sender: 'Lagos IRS · Business Tax',
          avatar: '🧾',
          preview: `Year ${prevYear} Business Tax Due: ₦${totalDueBeforePenalty.toLocaleString()}`,
          fullText: `Annual Business Tax Filing Open for Year ${prevYear}: File & pay ₦${totalDueBeforePenalty.toLocaleString()} (7.5% on ₦${updatedPrev.revenueNaira.toLocaleString()} revenue) inside MyBiz → Tax before Day ${prevYear * 365 + 15} to avoid a 25% late penalty & LFCC audit.`,
          timestamp: clockDisplay,
          unread: true,
          createdDay: targetDay,
          expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
        });
        feedMessages.push(`🧾 ANNUAL BUSINESS TAX DUE: File Year ${prevYear} tax (₦${totalDueBeforePenalty.toLocaleString()}) in MyBiz → TAX!`);
      }
      if (dayOfYear > 15 && !updatedPrev.penaltyApplied) {
        const penalty = Math.round(baseDue * 0.25);
        const totalAfterPenalty = baseDue + penalty;
        updatedPrev = {
          ...updatedPrev,
          penaltyApplied: true,
          penaltyNaira: penalty,
        };
        prevTaxChanged = true;
        nextTrace = Math.min(100, nextTrace + 12);
        smsNotices.push({
          id: `dm-tax-late-${prevYear}`,
          sender: 'Lagos IRS · Enforcement',
          avatar: '🚨',
          preview: `OVERDUE Year ${prevYear} Tax +25% Penalty!`,
          fullText: `Unfiled Year ${prevYear} Business Tax is past the Jan 15 deadline! +25% late surcharge (+₦${penalty.toLocaleString()}) added and LFCC Trace raised +12%. Settle ₦${totalAfterPenalty.toLocaleString()} in MyBiz → TAX now.`,
          timestamp: clockDisplay,
          unread: true,
          createdDay: targetDay,
          expiresDay: targetDay + PHONE_MESSAGE_EXPIRY_DAYS,
        });
        feedMessages.push(`🚨 OVERDUE TAX PENALTY: Year ${prevYear} business tax +₦${penalty.toLocaleString()} & +12% LFCC Trace!`);
      }
    }
    if (prevTaxChanged) {
      nextTaxRecords = { ...nextTaxRecords, [prevKey]: updatedPrev };
      taxRecordsDirty = true;
    }
  }

  if (taxRecordsDirty) {
    patch.businessTaxRecords = nextTaxRecords;
  }
  if (nextTrace !== (save.efccTraceMeter ?? 0)) {
    patch.efccTraceMeter = nextTrace;
  }

  const prunedDynamic = mergePhoneMessages(smsNotices, save.dynamicPhoneMessages || [], targetDay);
  if (
    smsNotices.length > 0 ||
    prunedDynamic.length !== (save.dynamicPhoneMessages || []).length
  ) {
    patch.dynamicPhoneMessages = prunedDynamic;
  }

  return {
    didRun: true,
    nextBankBalanceNaira: nextBank,
    patch,
    logs,
    smsNotices,
    feedMessages,
  };
}

export default function App() {
  const {
    slots,
    activeSlotId,
    saveData,
    updateSave,
    loadSlot,
    startNewSlot,
    deleteSlot,
    exitToSlotMenu,
    wipeSave,
  } = useGameSave();
  const [pendingNewSlotId, setPendingNewSlotId] = useState<SaveSlotId | null>(null);
  const walletNaira = saveData.walletNaira;
  const bankBalanceNaira = saveData.bankBalanceNaira ?? 0;
  const streetCred = saveData.streetCred;
  const selectedBusId = saveData.selectedBusId;

  const setWalletNaira = (val: number | ((prev: number) => number)) =>
    updateSave({ walletNaira: typeof val === 'function' ? val(walletNaira) : val });
  const setBankBalanceNaira = (val: number | ((prev: number) => number)) =>
    updateSave({ bankBalanceNaira: typeof val === 'function' ? val(bankBalanceNaira) : val });
  const setStreetCred = (val: number | ((prev: number) => number)) =>
    updateSave({ streetCred: typeof val === 'function' ? val(streetCred) : val });

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [startMenuScreen, setStartMenuScreen] = useState<'HOME' | 'LOAD_SLOTS' | 'NEW_SLOT_PICKER'>('HOME');
  const [showPwaModal, setShowPwaModal] = useState<boolean>(false);
  const [selectedTripMode, setSelectedTripMode] = useState<TripTimeMode>('DAY');
  const [selectedSpawnStopUid, setSelectedSpawnStopUid] = useState<string>('bustop-00-motor-park-terminal');
  const [showHomeSpawnStopModal, setShowHomeSpawnStopModal] = useState<boolean>(false);
  const [homeSpawnCorridorFilter, setHomeSpawnCorridorFilter] = useState<'ALL' | 'MAINLAND' | 'ISLAND'>('ALL');
  const [simRecoveryNonce, setSimRecoveryNonce] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [globalGraphicsQuality, setGlobalGraphicsQuality] = useState<GraphicsQualityPreset>(() =>
    getStoredGraphicsQuality()
  );
  const [globalDrivingControlMode, setGlobalDrivingControlMode] = useState<DrivingControlMode>(() =>
    getStoredDrivingControlMode()
  );

  // Clear one-time chunk reload guard once app remains healthy after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.removeItem('lagos_chunk_reload_once');
      } catch {}
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onQualityEvent = (ev: Event) => {
      const next = (ev as CustomEvent<GraphicsQualityPreset>).detail;
      if (isValidGraphicsQuality(next)) {
        setGlobalGraphicsQuality(next);
      }
    };
    const onControlEvent = (ev: Event) => {
      const next = (ev as CustomEvent<DrivingControlMode>).detail;
      if (isValidDrivingControlMode(next)) {
        setGlobalDrivingControlMode(next);
      }
    };
    window.addEventListener(GRAPHICS_QUALITY_EVENT, onQualityEvent);
    window.addEventListener(DRIVING_CONTROL_EVENT, onControlEvent);
    return () => {
      window.removeEventListener(GRAPHICS_QUALITY_EVENT, onQualityEvent);
      window.removeEventListener(DRIVING_CONTROL_EVENT, onControlEvent);
    };
  }, []);

  const handleChangeGraphicsQuality = useCallback(
    (preset: GraphicsQualityPreset) => {
      const safe = setStoredGraphicsQuality(preset);
      setGlobalGraphicsQuality(safe);
      if (activeSlotId !== null) {
        updateSave({ graphicsQuality: safe });
      }
      setGameState((prev) => ({ ...prev, graphicsQuality: safe }));
    },
    [activeSlotId, updateSave]
  );

  const handleChangeDrivingControlMode = useCallback(
    (mode: DrivingControlMode) => {
      const safe = setStoredDrivingControlMode(mode);
      setGlobalDrivingControlMode(safe);
      if (activeSlotId !== null) {
        updateSave({ drivingControlMode: safe });
      }
    },
    [activeSlotId, updateSave]
  );

  // Clean 3-tab menu: SINGLE PLAYER | MULTIPLAYER | SETTINGS
  const [mainMenuTab, setMainMenuTab] = useState<MainMenuSection>('SINGLE_PLAYER');
  const [singlePlayerSubView, setSinglePlayerSubView] = useState<SinglePlayerSubView>('SHIFT_DISPATCH');

  // Multiplayer Lobby States (10 Servers x 30 Max Players via Socket.IO)
  const [mpMode, setMpMode] = useState<MultiplayerCompetitionMode>('RACE');
  const [selectedServerId, setSelectedServerId] = useState<string>('server-1');
  const [mpChatInput, setMpChatInput] = useState<string>('');
  const [mpJoining, setMpJoining] = useState<boolean>(false);

  const mpConnected = useMultiplayerStore((s) => s.connected);
  const mpConnecting = useMultiplayerStore((s) => s.connecting);
  const mpConnectionError = useMultiplayerStore((s) => s.connectionError);
  const mpServers = useMultiplayerStore((s) => s.servers);
  const mpServersLoading = useMultiplayerStore((s) => s.serversLoading);
  const mpServersError = useMultiplayerStore((s) => s.serversError);
  const mpActiveServerId = useMultiplayerStore((s) => s.activeServerId);
  const mpRoomSnapshot = useMultiplayerStore((s) => s.roomSnapshot);
  const mpChatMessages = useMultiplayerStore((s) => s.chatMessages);
  const mpJoinError = useMultiplayerStore((s) => s.lastJoinError);
  const mpConnect = useMultiplayerStore((s) => s.connect);
  const mpRefreshServers = useMultiplayerStore((s) => s.refreshServers);
  const mpJoinServer = useMultiplayerStore((s) => s.joinServer);
  const mpLeaveServer = useMultiplayerStore((s) => s.leaveServer);
  const mpSendChat = useMultiplayerStore((s) => s.sendChat);
  const mpClearJoinError = useMultiplayerStore((s) => s.clearJoinError);

  const [selectedMissionId, setSelectedMissionId] = useState<string>(MISSIONS_CATALOG[0].id);
  const [activeMissionMeta, setActiveMissionMeta] = useState<MissionGoal | null>(null);
  const [activeNamedNpcTask, setActiveNamedNpcTask] = useState<ActiveNamedNpcTask | null>(null);
  const [isConductorModalOpen, setIsConductorModalOpen] = useState<boolean>(false);
  const [isPhoneOpen, setIsPhoneOpen] = useState<boolean>(false);
  const [phoneInitialApp, setPhoneInitialApp] = useState<PhoneApp | undefined>(undefined);
  const [requestedOffice2DId, setRequestedOffice2DId] = useState<string | null>(null);
  const [isInventoryOpen, setIsInventoryOpen] = useState<boolean>(false);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);
  const [isKoloOpen, setIsKoloOpen] = useState<boolean>(false);
  const [isAjoOpen, setIsAjoOpen] = useState<boolean>(false);
  const [isHome2DOpen, setIsHome2DOpen] = useState<boolean>(false);
  const [isLaptopOpen, setIsLaptopOpen] = useState<boolean>(false);
  const [isTabletOpen, setIsTabletOpen] = useState<boolean>(false);
  const [pendingEfccRaid, setPendingEfccRaid] = useState<EfccRaidRecord | null>(null);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [isDealershipOpen, setIsDealershipOpen] = useState<boolean>(false);
  const [dealershipModalId, setDealershipModalId] = useState<DealershipId>('LADIPO');
  const [isCoopModalOpen, setIsCoopModalOpen] = useState<boolean>(false);

  // 2D Banking Hall & POS Stand
  const [isBankModalOpen, setIsBankModalOpen] = useState<boolean>(false);
  const [bankModalMode, setBankModalMode] = useState<BankingHallMode>('POS_KIOSK');
  const [bankAllowHall, setBankAllowHall] = useState<boolean>(true);
  const [showDanfoOfferModal, setShowDanfoOfferModal] = useState<boolean>(false);
  const [storyCutsceneMode, setStoryCutsceneMode] = useState<StoryCutsceneMode | null>(null);
  const [showIncoming200kCall, setShowIncoming200kCall] = useState<boolean>(false);
  const [showWireMuilox10kCall, setShowWireMuilox10kCall] = useState<boolean>(false);
  const [dismissed200kCallThisSession, setDismissed200kCallThisSession] = useState<boolean>(false);
  const [towRequest, setTowRequest] = useState<{
    id: number;
    destType: 'GAS' | 'MECHANIC';
    destName: string;
    feeNaira: number;
  } | null>(null);
  const [pendingOutDriveStop, setPendingOutDriveStop] = useState<{
    uid: string;
    name: string;
    targetX?: number;
    targetZ?: number;
    isOffCorridor?: boolean;
  } | null>(null);
  const [isHotel2DOpen, setIsHotel2DOpen] = useState<string | null>(null);
  const [hotelPowerOnline, setHotelPowerOnline] = useState<boolean>(true);
  const [homeActionAlert, setHomeActionAlert] = useState<{ id: number; msg: string; kind: 'WARN' | 'INFO' } | null>(null);
  const [acActive, setAcActive] = useState<boolean>(false);
  const [activeOutDriveJob, setActiveOutDriveJob] = useState<ActiveOutDriveJob | null>(null);
  const [pourJerrycanSignal, setPourJerrycanSignal] = useState<{ id: string; nonce: number } | null>(null);
  const [stepOutHouseDoorNonce, setStepOutHouseDoorNonce] = useState<number>(0);
  const [spawnVehicleAtHouseApron, setSpawnVehicleAtHouseApron] = useState<boolean>(false);
  const [lastNeighborTipBlockKey, setLastNeighborTipBlockKey] = useState<string>('');

  const totalSavingsNaira = walletNaira + bankBalanceNaira;
  const bankAndSavingsNaira =
    bankBalanceNaira +
    (saveData.koloBalanceNaira || 0) +
    (saveData.ajoContributionsNaira || 0);
  const vehiclesValueNaira =
    (saveData.ownedVehicles || []).reduce((sum, vId) => {
      const dealerPrice = DEALERSHIP_VEHICLE_MAP[vId]?.price;
      if (typeof dealerPrice === 'number' && dealerPrice > 0) return sum + dealerPrice;
      if (vId === 'KEKE_NAPEP') return sum + 3_000_000;
      if (vId === 'SHARP_DANFO' || vId === 'RUSTIC_VAN') return sum + 7_000_000;
      return sum + 3_000_000;
    }, 0) +
    (saveData.importedResaleUnits || []).reduce(
      (sum, u) => sum + (u.resaleValueNaira || u.costPaidNaira || 0),
      0
    );
  const homeTierVal = HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.purchaseCost || 0;
  const furnitureVal = (saveData.ownedFurniture || []).reduce((sum, fId) => {
    const item = HOME_FURNITURE_CATALOG.find((f) => f.id === fId);
    return sum + (item?.priceNaira || 0);
  }, 0);
  const homeUpgradesValueNaira = homeTierVal + furnitureVal;
  const businessesValueNaira =
    (saveData.ownedBusinesses || []).reduce((sum, b) => sum + (b.purchasePriceNaira || 0), 0) +
    (saveData.ownedExportBusinesses || []).reduce((sum, b) => sum + (b.setupPaidNaira || 0), 0) +
    (saveData.ownedFreightShips || []).reduce((sum, s) => sum + (s.purchasePriceNaira || 0), 0) +
    (saveData.cbcCompanies || []).reduce(
      (sum, c) => sum + (c.registrationFeePaidNaira || 0) + (c.companyBankBalanceNaira || 0),
      0
    );
  const netWorthBreakdown = {
    cashNaira: walletNaira,
    bankAndSavingsNaira,
    vehiclesValueNaira,
    homeUpgradesValueNaira,
    businessesValueNaira,
  };
  const playerNetWorthNaira =
    walletNaira +
    bankAndSavingsNaira +
    vehiclesValueNaira +
    homeUpgradesValueNaira +
    businessesValueNaira;

  const unplacedHomeItems = saveData.unplacedHomeItems || [];
  const isSolarMpptPlaced = !unplacedHomeItems.includes('solar_mppt');
  const isHomeBroadbandPlaced = useMemo(() => {
    const hb = saveData.homeBroadband || createDefaultHomeBroadband();
    if (!hb.provider) return false;
    if (unplacedHomeItems.includes('fiber_router')) return false;
    if (hb.provider === 'MOONLINK' && unplacedHomeItems.includes('moonlink_dish')) return false;
    return true;
  }, [saveData.homeBroadband, unplacedHomeItems]);

  const homePowerSummary = useMemo<HomePowerSummary>(
    () =>
      computeHomePowerSummary({
        band: saveData.powerBand ?? 'C',
        homeTierIndex: saveData.homeTierIndex ?? 0,
        ownedFurniture: saveData.ownedFurniture ?? [],
        ownedVehicles: saveData.ownedVehicles ?? ['KEKE_NAPEP'],
        solarPackageId: saveData.solarPackageId ?? null,
        solarBatteryType: saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID',
        solarBatteryCount: saveData.solarBatteryCount ?? 0,
        solarBatteryPercent: saveData.solarBatteryPercent ?? 100,
        solarInverterOn: saveData.solarInverterOn !== false && isSolarMpptPlaced,
        homeAppliances: saveData.homeAppliances,
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: saveData.generatorFuelLiters,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: saveData.generatorOn,
        generatorHealth: saveData.generatorHealth ?? 100,
        dayNumber: saveData.dayNumber || 1,
        worldMinutes: saveData.worldMinutes ?? 480,
        nepaBillDue: saveData.nepaBillDue ?? 0,
        hasHackedPcRig: saveData.laptopTier === 'HACKED_RIG' && Boolean(saveData.laptopOwned) && !saveData.laptopBroken,
      }),
    [
      saveData.powerBand,
      saveData.homeTierIndex,
      saveData.ownedFurniture,
      saveData.ownedVehicles,
      saveData.solarPackageId,
      saveData.solarBatteryType,
      saveData.solarBatteryCount,
      saveData.solarBatteryPercent,
      saveData.solarInverterOn,
      isSolarMpptPlaced,
      saveData.homeAppliances,
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelLiters,
      saveData.generatorFuelCapacityLiters,
      saveData.generatorOn,
      saveData.generatorHealth,
      saveData.dayNumber,
      saveData.worldMinutes,
      saveData.nepaBillDue,
      saveData.laptopTier,
      saveData.laptopOwned,
      saveData.laptopBroken,
    ]
  );

  const prevGridOnlineRef = useRef<boolean>(homePowerSummary.gridOnlineNow);
  const prevEffectivePowerRef = useRef<boolean>(homePowerSummary.effectivePowerOn);

  const hasUnlockedBusSpawning = useMemo(
    () => (saveData.ownedVehicles || ['KEKE_NAPEP']).some((id) => isBusVehicleId(id)),
    [saveData.ownedVehicles]
  );
  const activeSelectedVehicleId = saveData.selectedBusId || 'KEKE_NAPEP';
  const isUsingKekeNow = isThreeWheelerId(activeSelectedVehicleId);
  const canChooseMultiSpawn = Boolean(
    saveData.tutorialDriveCompleted && hasUnlockedBusSpawning && !isUsingKekeNow
  );
  const isDanfoOverdue = Boolean(
    saveData.danfoDealAccepted &&
      !saveData.danfoPaidOff &&
      (saveData.danfoLoanBalanceNaira ?? 0) > 0 &&
      (saveData.dayNumber || 1) > (saveData.danfoNextPaymentDay || 0) + 1
  );

  const danfoLoanState = {
    unlocked: Boolean(saveData.danfoOfferUnlocked),
    accepted: Boolean(saveData.danfoDealAccepted),
    balanceNaira: saveData.danfoLoanBalanceNaira ?? 0,
    installmentNaira: saveData.danfoWeeklyInstallmentNaira ?? 50000,
    nextPayDay: saveData.danfoNextPaymentDay ?? 0,
    weeksPaid: saveData.danfoWeeksPaid ?? 0,
    paidOff: Boolean(saveData.danfoPaidOff),
    currentDay: saveData.dayNumber || 1,
  };

  const [driverNameInput, setDriverNameInput] = useState<string>(saveData.playerName || 'Captain');

  // Active driving feed
  const [actionFeed, setActionFeed] = useState<string[]>(() => {
    const startPreset = BUS_PRESETS[saveData.selectedBusId] || BUS_PRESETS.KEKE_NAPEP;
    const icon = startPreset.id === 'KEKE_NAPEP' ? '🛺' : '🚌';
    if (!saveData.tutorialDriveCompleted) {
      return [
        `${icon} Parked inside Kirikiri Jail Yard (No passengers yet). Drive straight out the prison gate to your Mushin safehouse (380m) to unlock career hustle!`,
      ];
    }
    return [
      `${icon} Parked at Oshodi Motor Park (0/${startPreset.capacity} seats). Drive out the gate to Mangoro / Cement (150m) to load your first passengers!`,
    ];
  });

  const addFeedMessage = useCallback((msg: string) => {
    setActionFeed((prev) => [msg, ...prev.slice(0, 4)]);
  }, []);

  const openPosOrBank = useCallback((mode: BankingHallMode, allowBankHall: boolean = true) => {
    setBankAllowHall(allowBankHall);
    setBankModalMode(allowBankHall ? mode : 'POS_KIOSK');
    setIsBankModalOpen(true);
  }, []);

  const handleUpdateNeeds = useCallback(
    (updates: Partial<GameState['needs']>) => {
      setGameState((prev) => {
        const nextNeeds = { ...prev.needs, ...updates };
        updateSave({ needs: nextNeeds });
        return { ...prev, needs: nextNeeds };
      });
    },
    [updateSave]
  );

  const handleConsumeNoodlesFromHome = useCallback(
    (pieces: number) => {
      const cleanPieces = Math.max(1, Math.floor(pieces));
      setGameState((prev) => {
        const item = prev.inventory.find(
          (i) => i.id === 'item-indomie' || i.name.toLowerCase().includes('indomie')
        );
        if (!item || item.quantity <= 0) return prev;
        const used = Math.min(item.quantity, cleanPieces);
        const nextNeeds = {
          ...prev.needs,
          energy: Math.min(100, (prev.needs?.energy ?? 60) + used * 15),
          hunger: Math.min(100, (prev.needs?.hunger ?? 60) + used * 12),
          fun: Math.min(100, (prev.needs?.fun ?? 60) + used * 5),
        };
        const nextInv = prev.inventory
          .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - used } : i))
          .filter((i) => i.quantity > 0);
        updateSave({ needs: nextNeeds, bagInventory: nextInv });
        return {
          ...prev,
          inventory: nextInv,
          needs: nextNeeds,
          hustleMeter: Math.min(100, prev.hustleMeter + used * 18),
        };
      });
    },
    [updateSave]
  );

  // Starter ride begins empty at Motor Park Bay — every passenger boards on the route
  const createInitialPassengers = (): Passenger[] => [];

  const [gameState, setGameState] = useState<GameState>(() => {
    const startMinutes = saveData.worldMinutes ?? 480;
    const isNight = isNightWorldMinutes(startMinutes);
    const shift = TRIP_CONFIGS[isNight ? 'NIGHT' : 'DAY'];
    const bus = JSON.parse(JSON.stringify(BUS_PRESETS[saveData.selectedBusId] || BUS_PRESETS.KEKE_NAPEP));
    bus.id = saveData.selectedBusId || 'KEKE_NAPEP';
    bus.durability = saveData.busDurability ?? 100;
    bus.passengers = createInitialPassengers();
    const isKekeStarter = bus.id === 'KEKE_NAPEP';
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

    return {
      screen: 'MENU',
      activeShift: shift,
      dayNumber: saveData.dayNumber || 1,
      isNightTrip: isNight,
      needsEndOfDayDeposit: Boolean(saveData.needsEndOfDayDeposit),
      shiftTimeRemaining: shift.durationSeconds,
      shiftClockDisplay: formatWorldClock(startMinutes),
      worldMinutes: startMinutes,
      bus: bus,
      conductor: {
        hasConductor: !isKekeStarter,
        id: 'rasaki',
        name: isKekeStarter ? 'Solo Rider' : 'Rasaki Catch-It',
        nickname: isKekeStarter ? 'Owner-Rider' : 'Agbero Pro',
        energy: 100,
        callingLocation: false,
        hangingOutDoor: false,
        currentAction: 'IDLE',
        collectedCash: 0,
      },
      walletNaira: saveData.walletNaira,
      bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
      streetCred: saveData.streetCred,
      boostCanisters: saveData.boostCanisters ?? 2,
      needs: saveData.needs || {
        hunger: 100,
        energy: 100,
        fun: 100,
        social: 100,
        hygiene: 100,
        bladder: 100,
      },
      fitnessStats: saveData.fitnessStats || { strength: 15, stamina: 15, speed: 15 },
      hustleMeter: 40,
      comboMultiplier: 1,
      comboStreak: 0,
      distanceTraveledMeters: 0,
      targetDistanceMeters: 5800,
      junctions: junctions,
      activeJunctionIndex: 0,
      activeDelivery: null,
      availableDelivery: null,
      house: buildHouseFromTierIndex(saveData.homeTierIndex ?? 0, saveData.nepaBillDue ?? 4500, {
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: saveData.generatorFuelLiters,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: saveData.generatorOn,
        generatorHealth: saveData.generatorHealth ?? 100,
        solarInverterOn: saveData.solarInverterOn !== false,
        homeAppliances: saveData.homeAppliances,
        apartmentUnitType: saveData.apartmentUnitType ?? '1BED',
        isOwned: Boolean(
          (saveData.ownedProperties || []).find((p) =>
            saveData.activePropertyId ? p.id === saveData.activePropertyId : p.houseId === HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.id
          )?.tenure === 'OWNED'
        ),
      }),
      inventory: Array.isArray(saveData.bagInventory)
        ? saveData.bagInventory
        : [
            ...DEFAULT_INVENTORY,
            ...((saveData.repairKits ?? 0) > 0
              ? [{ ...REPAIR_KIT_INVENTORY_TEMPLATE, quantity: saveData.repairKits ?? 0 }]
              : []),
          ],
      jerrycans: saveData.jerrycans || [],
      selectedJerrycanId: null,
      tutorialSafehouse: {
        active: Boolean(saveData.storyIntroCompleted && !saveData.tutorialDriveCompleted),
        targetMeters: SAFEHOUSE_TUTORIAL_METERS,
        completed: Boolean(saveData.tutorialDriveCompleted),
      },
      messages: mergePhoneMessages(
        saveData.dynamicPhoneMessages || [],
        reconcileBillMessages(DEFAULT_MESSAGES, {
          rentDue: saveData.rentDue ?? (HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.rentCost || DEFAULT_HOUSE.rentCost || 10000),
          nepaBillDue: saveData.nepaBillDue ?? 4500,
          nextRentDueDay: saveData.nextRentDueDay ?? 1,
          nextNepaDueDay: saveData.nextNepaDueDay ?? 1,
          danfoDealAccepted: Boolean(saveData.danfoDealAccepted),
          readMessageIds: saveData.readMessageIds || [],
        }),
        saveData.dayNumber || 1
      ),
      nepaBillDue: saveData.nepaBillDue ?? 4500,
      rentDue: saveData.rentDue ?? (HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.rentCost || DEFAULT_HOUSE.rentCost || 10000),
      nextNepaDueDay: saveData.nextNepaDueDay ?? 1,
      nextRentDueDay: saveData.nextRentDueDay ?? 1,
      lastRentInterestDay: saveData.lastRentInterestDay ?? 1,
      rentInterestTotalNaira: saveData.rentInterestTotalNaira ?? 0,
      powerBand: saveData.powerBand ?? 'C',
      solarPackageId: saveData.solarPackageId ?? null,
      solarBatteryPercent: saveData.solarBatteryPercent ?? 100,
      solarBatteryType: saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID',
      solarBatteryCount: saveData.solarBatteryCount ?? 0,
      generatorHealth: saveData.generatorHealth ?? 100,
      phoneBatteryPercent: saveData.phoneBatteryPercent ?? 88,
      hasPowerBank: Boolean(saveData.hasPowerBank),
      powerBankPercent: saveData.powerBankPercent ?? 0,
      heatFatigue: Boolean(saveData.heatFatigue),
      sleepBuffUntilDay: saveData.sleepBuffUntilDay ?? 0,
      graphicsQuality: saveData.graphicsQuality ?? getStoredGraphicsQuality(),
      apartmentUnitType: saveData.apartmentUnitType ?? '1BED',
      ownedProperties: saveData.ownedProperties || [],
      activePropertyId: saveData.activePropertyId,
      hasPortableSolarGen: Boolean(saveData.hasPortableSolarGen),
      dailyTicketPaid: Boolean(
        saveData.dailyTicketPaid &&
          (saveData.dailyTicketPaidDay ?? (saveData.dayNumber || 1)) === (saveData.dayNumber || 1)
      ),
      dailyTicketPaidDay: saveData.dailyTicketPaidDay ?? 0,
      financeLogs: saveData.financeLogs || [],
      nextFuelPriceChangeDay: saveData.nextFuelPriceChangeDay ?? ((saveData.dayNumber || 1) + 2),
      gasStations: evaluateFuelPricesForDay(
        saveData.dayNumber || 1,
        DEFAULT_GAS_STATIONS,
        saveData.nextFuelPriceChangeDay,
        saveData.fuelStationPrices
      ).stations,
      roadsideShops: DEFAULT_ROADSIDE_SHOPS,
      isGasStationBayActive: false,
      activeShopId: null,
      activeCabinEvent: null,
      lastShiftResult: null,
      totalShiftsCompleted: saveData.totalShiftsCompleted || 0,
      hasCowryCard: Boolean(saveData.hasCowryCard),
      cowryCardBalanceNaira: saveData.cowryCardBalanceNaira ?? 0,
      isPaused: false,
    };
  });

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (showSplash) return;
    if (activeSlotId === null && mainMenuTab !== 'MULTIPLAYER' && !isCoopModalOpen) return;
    mpConnect();
    void mpRefreshServers();
  }, [showSplash, activeSlotId, mainMenuTab, isCoopModalOpen, mpConnect, mpRefreshServers]);

  useEffect(() => {
    if (mainMenuTab === 'MULTIPLAYER' && gameState.screen === 'MENU') {
      mpConnect();
      void mpRefreshServers();
      const iv = window.setInterval(() => {
        void mpRefreshServers();
      }, 4500);
      return () => window.clearInterval(iv);
    }
  }, [mainMenuTab, gameState.screen, mpConnect, mpRefreshServers]);

  const launchTutorialDrive = useCallback(
    (sourceSave?: SaveData) => {
      const targetSave = sourceSave || saveData;
      const busId = targetSave.selectedBusId || 'KEKE_NAPEP';
      const baseBus = BUS_PRESETS[busId] || BUS_PRESETS.KEKE_NAPEP;
      const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      bus.id = busId;
      bus.upgrades = { ...bus.upgrades, ...(targetSave.busUpgrades || {}) };
      bus.durability = targetSave.busDurability ?? 100;
      bus.passengers = [];
      const isKeke = bus.id === 'KEKE_NAPEP';
      const currentMinutes = targetSave.worldMinutes ?? 480;
      const currentIsNight = isNightWorldMinutes(currentMinutes);
      const shift = TRIP_CONFIGS[currentIsNight ? 'NIGHT' : 'DAY'];
      const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

      setIsHome2DOpen(false);
      setStoryCutsceneMode(null);
      setGameState((prev) => ({
        ...prev,
        screen: 'SHIFT_ACTIVE',
        activeShift: {
          ...shift,
          title: 'Tutorial: Drive to New Room',
          subtitle: 'Mushin Face-Me-I-Face-You Compound',
        },
        isNightTrip: currentIsNight,
        shiftTimeRemaining: shift.durationSeconds,
        shiftClockDisplay: formatWorldClock(currentMinutes),
        worldMinutes: currentMinutes,
        bus,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
          collectedCash: 0,
        },
        jerrycans: targetSave.jerrycans || prev.jerrycans || [],
        selectedJerrycanId: null,
        tutorialSafehouse: {
          active: true,
          targetMeters: SAFEHOUSE_TUTORIAL_METERS,
          completed: false,
        },
        distanceTraveledMeters: 0,
        targetDistanceMeters: 5800,
        junctions,
        activeJunctionIndex: 0,
        activeDelivery: null,
        availableDelivery: null,
        activeCabinEvent: null,
        lastShiftResult: null,
      }));
      useDanfoStore.getState().setActiveGpsTarget({
        id: 'tutorial-safehouse',
        uid: 'tutorial-safehouse',
        name: 'Mushin Safehouse (Story Room)',
        district: 'Mushin / Alakara',
        category: 'HOME',
        x: -20,
        z: SAFEHOUSE_TUTORIAL_METERS,
      });
      addFeedMessage('🔑 CHINEDU: "Keys are in! Follow the green [H] marker & GPS beam (380m) to your new room."');
    },
    [saveData, addFeedMessage]
  );

  const syncGameStateFromSave = useCallback(
    (loaded: SaveData) => {
      const baseBus = BUS_PRESETS[loaded.selectedBusId] || BUS_PRESETS.KEKE_NAPEP;
      const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      bus.id = loaded.selectedBusId || 'KEKE_NAPEP';
      bus.upgrades = { ...bus.upgrades, ...(loaded.busUpgrades || {}) };
      bus.durability = loaded.busDurability ?? 100;
      bus.passengers = createInitialPassengers();
      const isKekeStarter = bus.id === 'KEKE_NAPEP';
      const loadedMinutes = loaded.worldMinutes ?? 480;
      const loadedIsNight = isNightWorldMinutes(loadedMinutes);
      setSelectedTripMode(loadedIsNight ? 'NIGHT' : 'DAY');
      setDriverNameInput(loaded.playerName || 'Captain');
      setShowIncoming200kCall(false);
      setShowWireMuilox10kCall(false);
      setDismissed200kCallThisSession(false);

      const loadedDay = loaded.dayNumber || 1;
      const loadedActiveProp = (loaded.ownedProperties || []).find((p) =>
        loaded.activePropertyId ? p.id === loaded.activePropertyId : p.houseId === HOUSE_TIERS[loaded.homeTierIndex ?? 0]?.id
      );
      const loadedHouse = buildHouseFromTierIndex(loaded.homeTierIndex ?? 0, loaded.nepaBillDue ?? 4500, {
        hasGenerator: loaded.hasGenerator,
        generatorModel: loaded.generatorModel,
        generatorFuelLiters: loaded.generatorFuelLiters,
        generatorFuelCapacityLiters: loaded.generatorFuelCapacityLiters,
        generatorOn: loaded.generatorOn,
        generatorHealth: loaded.generatorHealth ?? 100,
        solarInverterOn: loaded.solarInverterOn !== false,
        homeAppliances: loaded.homeAppliances,
        apartmentUnitType: loaded.apartmentUnitType ?? '1BED',
        isOwned: loadedActiveProp?.tenure === 'OWNED',
      });
      const rentInterestEval = computeOverdueRentInterest({
        rentDue: loadedHouse.isOwned ? 0 : (loaded.rentDue ?? loadedHouse.rentCost),
        nextRentDueDay: loaded.nextRentDueDay ?? 1,
        lastRentInterestDay: loaded.lastRentInterestDay ?? (loaded.nextRentDueDay ?? 1),
        rentInterestTotalNaira: loaded.rentInterestTotalNaira ?? 0,
        dayNumber: loadedDay,
      });
      const fuelEval = evaluateFuelPricesForDay(
        loadedDay,
        DEFAULT_GAS_STATIONS,
        loaded.nextFuelPriceChangeDay,
        loaded.fuelStationPrices
      );

      setGameState((prev) => ({
        ...prev,
        screen: 'MENU',
        bus,
        house: loadedHouse,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKekeStarter,
          name: isKekeStarter ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKekeStarter ? 'Owner-Rider' : 'Agbero Pro',
        },
        dayNumber: loadedDay,
        worldMinutes: loadedMinutes,
        shiftClockDisplay: formatWorldClock(loadedMinutes),
        isNightTrip: loadedIsNight,
        needsEndOfDayDeposit: Boolean(loaded.needsEndOfDayDeposit),
        walletNaira: loaded.walletNaira,
        bankBalanceNaira: loaded.bankBalanceNaira ?? 0,
        streetCred: loaded.streetCred,
        boostCanisters: loaded.boostCanisters ?? 2,
        needs: loaded.needs || prev.needs,
        fitnessStats: loaded.fitnessStats || prev.fitnessStats || { strength: 15, stamina: 15, speed: 15 },
        inventory: Array.isArray(loaded.bagInventory)
          ? loaded.bagInventory
          : [
              ...DEFAULT_INVENTORY,
              ...((loaded.repairKits ?? 0) > 0
                ? [{ ...REPAIR_KIT_INVENTORY_TEMPLATE, quantity: loaded.repairKits ?? 0 }]
                : []),
            ],
        jerrycans: loaded.jerrycans || [],
        selectedJerrycanId: null,
        tutorialSafehouse: {
          active: Boolean(loaded.storyIntroCompleted && !loaded.tutorialDriveCompleted),
          targetMeters: SAFEHOUSE_TUTORIAL_METERS,
          completed: Boolean(loaded.tutorialDriveCompleted),
        },
        totalShiftsCompleted: loaded.totalShiftsCompleted || 0,
        nepaBillDue: loaded.nepaBillDue ?? 4500,
        rentDue: rentInterestEval.rentDue,
        nextNepaDueDay: loaded.nextNepaDueDay ?? 1,
        nextRentDueDay: loaded.nextRentDueDay ?? 1,
        lastRentInterestDay: rentInterestEval.lastRentInterestDay,
        rentInterestTotalNaira: rentInterestEval.rentInterestTotalNaira,
        powerBand: loaded.powerBand ?? 'C',
        solarPackageId: loaded.solarPackageId ?? null,
        solarBatteryPercent: loaded.solarBatteryPercent ?? 100,
        solarBatteryType: loaded.solarBatteryType ?? 'CHEAP_LEAD_ACID',
        solarBatteryCount: loaded.solarBatteryCount ?? 0,
        generatorHealth: loaded.generatorHealth ?? 100,
        phoneBatteryPercent: loaded.phoneBatteryPercent ?? 88,
        hasPowerBank: Boolean(loaded.hasPowerBank),
        powerBankPercent: loaded.powerBankPercent ?? 0,
        heatFatigue: Boolean(loaded.heatFatigue),
        sleepBuffUntilDay: loaded.sleepBuffUntilDay ?? 0,
        graphicsQuality: loaded.graphicsQuality ?? getStoredGraphicsQuality(),
        apartmentUnitType: loaded.apartmentUnitType ?? '1BED',
        ownedProperties: loaded.ownedProperties || [],
        activePropertyId: loaded.activePropertyId,
        hasPortableSolarGen: Boolean(loaded.hasPortableSolarGen),
        messages: mergePhoneMessages(
          loaded.dynamicPhoneMessages || [],
          reconcileBillMessages(DEFAULT_MESSAGES, {
            rentDue: rentInterestEval.rentDue,
            nepaBillDue: loaded.nepaBillDue ?? 4500,
            nextRentDueDay: loaded.nextRentDueDay ?? 1,
            nextNepaDueDay: loaded.nextNepaDueDay ?? 1,
            danfoDealAccepted: Boolean(loaded.danfoDealAccepted),
            readMessageIds: loaded.readMessageIds || [],
          }),
          loadedDay
        ),
        dailyTicketPaid: Boolean(
          loaded.dailyTicketPaid && (loaded.dailyTicketPaidDay ?? loadedDay) === loadedDay
        ),
        dailyTicketPaidDay: loaded.dailyTicketPaidDay ?? 0,
        financeLogs: loaded.financeLogs || [],
        gasStations: fuelEval.stations,
        nextFuelPriceChangeDay: fuelEval.nextChangeDay,
        hasCowryCard: Boolean(loaded.hasCowryCard),
        cowryCardBalanceNaira: loaded.cowryCardBalanceNaira ?? 0,
      }));

      if (isValidGraphicsQuality(loaded.graphicsQuality)) {
        setStoredGraphicsQuality(loaded.graphicsQuality);
        setGlobalGraphicsQuality(loaded.graphicsQuality);
      }

      if (!loaded.storyIntroCompleted) {
        setIsHome2DOpen(false);
        setStoryCutsceneMode('INTRO');
      } else if (!loaded.tutorialDriveCompleted) {
        launchTutorialDrive(loaded);
      } else {
        setStoryCutsceneMode(null);
        setIsBankModalOpen(false);
        setIsHome2DOpen(true);
      }
    },
    [launchTutorialDrive]
  );

  const restoredBootSlotRef = useRef<boolean>(activeSlotId !== null);
  useEffect(() => {
    if (restoredBootSlotRef.current && activeSlotId !== null) {
      restoredBootSlotRef.current = false;
      syncGameStateFromSave(saveData);
    }
  }, [activeSlotId, saveData, syncGameStateFromSave]);

  useEffect(() => {
    if (isHome2DOpen) {
      import('./components/ThreeDrivingSimulator').catch(() => {});
    }
  }, [isHome2DOpen]);

  const handleAdvanceWorldTime = useCallback(
    (deltaOrTargetMinutes: number, isAbsoluteTarget: boolean = false, advanceDay: boolean = false) => {
      const currentMins = gameState.worldMinutes ?? saveData.worldMinutes ?? 480;
      let nextMins = isAbsoluteTarget ? deltaOrTargetMinutes : currentMins + deltaOrTargetMinutes;
      const wrappedDay = !isAbsoluteTarget && nextMins >= 1440;
      const didRollDay = advanceDay || wrappedDay;
      nextMins = ((Math.floor(nextMins) % 1440) + 1440) % 1440;
      const nextDayNumber = (saveData.dayNumber || gameState.dayNumber || 1) + (didRollDay ? 1 : 0);
      const nextIsNight = isNightWorldMinutes(nextMins);
      const nextClock = formatWorldClock(nextMins);

      const dueNepa =
        nextDayNumber >= (saveData.nextNepaDueDay ?? 1) && (saveData.nepaBillDue ?? 0) === 0
          ? homePowerSummary.effectiveMonthlyBillNaira
          : saveData.nepaBillDue ?? gameState.nepaBillDue;
      const baseDueRent =
        gameState.house.isOwned
          ? 0
          : nextDayNumber >= (saveData.nextRentDueDay ?? 1) && (saveData.rentDue ?? 0) === 0
            ? gameState.house.rentCost || 10000
            : saveData.rentDue ?? gameState.rentDue;
      const interestResult = computeOverdueRentInterest({
        rentDue: baseDueRent,
        nextRentDueDay: saveData.nextRentDueDay ?? 1,
        lastRentInterestDay: saveData.lastRentInterestDay ?? (saveData.nextRentDueDay ?? 1),
        rentInterestTotalNaira: saveData.rentInterestTotalNaira ?? 0,
        dayNumber: nextDayNumber,
      });
      const fuelEval = evaluateFuelPricesForDay(
        nextDayNumber,
        gameState.gasStations || DEFAULT_GAS_STATIONS,
        saveData.nextFuelPriceChangeDay,
        saveData.fuelStationPrices
      );
      const priceMap: Record<string, number> = {};
      fuelEval.stations.forEach((st) => {
        priceMap[st.id] = st.fuelPricePerLiter;
      });

      let rolloverWallet = saveData.walletNaira ?? 0;
      let rolloverBank = saveData.bankBalanceNaira ?? 0;
      let rolloverDirtyFunds = saveData.dirtyFundsNaira ?? 0;
      let passiveDailyIncome = 0;
      let rareBnbDailyIncome = 0;
      let rentCharged = 0;
      const rolloverLogs: FinanceLogEntry[] = [];
      let updatedCommercial = saveData.rentedCommercial || [];
      let updatedOwnedProperties = saveData.ownedProperties || [];
      let nextBookedHotel = saveData.bookedHotel ?? null;
      let nextStreetHeat = saveData.streetHeat ?? 0;
      let updatedVehicleStash: Record<string, Partial<Record<DrugItemId, number>>> | null = null;
      let dealerSalesTotalNaira = 0;
      let dealerUnitsSoldTotal = 0;
      const dealerRollStats: Record<string, { units: number; net: number }> = {};
      const arrivingShips: ImportOrderRecord[] = [];
      const arrivingRamazonShipments: RamazonShipmentRecord[] = [];
      let updatedWireColeTickets: WireColePayoutTicket[] | null = null;
      let updatedExportPayoutTickets: ExportPayoutTicket[] | null = null;
      const rolloverSmsNotices: PhoneMessage[] = [];
      let wireColeDripSettledTotal = 0;

      let nextStreetCred = saveData.streetCred ?? 0;
      let adCampaignSettlement: ReturnType<typeof evaluateBillboardCampaignsForDay> | null = null;
      const arrivingExports: ExportShipmentRecord[] = [];
      if (didRollDay) {
        adCampaignSettlement = evaluateBillboardCampaignsForDay(nextDayNumber);
        if (adCampaignSettlement.dailyPayoutNaira > 0) {
          rolloverBank += adCampaignSettlement.dailyPayoutNaira;
          rolloverLogs.push({
            id: `fin-ads-${Date.now()}`,
            title: `7-Day Billboard & Mall LED Ad Revenue (${adCampaignSettlement.activeCustomCount} active)`,
            amount: adCampaignSettlement.dailyPayoutNaira,
            kind: 'CREDIT',
            category: 'BUSINESS',
            time: nextClock,
            dayNumber: nextDayNumber,
          });
        }
        if (adCampaignSettlement.dailyCred > 0) {
          nextStreetCred += adCampaignSettlement.dailyCred;
        }
        const hasCommercialSolar = homePowerSummary.powersOwnedBusinesses;
        const bizLostToBlackout = false;
        // Profit only after sale: owned businesses & commercial spaces no longer pay unearned passive monthly income
        const bizIncome = 0;
        const commIncome = 0;
        const exportPassive = (saveData.ownedExportBusinesses || []).reduce((sum, b) => {
          const startDay = b.startedDay || 1;
          if (nextDayNumber <= startDay || (nextDayNumber - startDay) % 30 !== 0) return sum;
          const monthlyBase = b.monthlyPassiveNaira || (b.dailyPassiveNaira || 0) * 30;
          return sum + monthlyBase;
        }, 0);
        updatedOwnedProperties = updatedOwnedProperties.map((prop) => {
          const isCurrentActive = saveData.activePropertyId
            ? prop.id === saveData.activePropertyId
            : prop.houseId === HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.id;
          if (prop.isListedOnRareBnb && !isCurrentActive) {
            const billingMode = prop.rareBnbBillingMode || getRareBnbBillingMode(prop.houseId, prop.unitType);
            if (billingMode === 'MONTHLY') {
              const anchor = prop.acquiredDay || 1;
              if (nextDayNumber <= anchor || (nextDayNumber - anchor) % 30 !== 0) {
                return prop;
              }
              const earned = Math.round((prop.rareBnbNightlyRateNaira || 0) * 30 * 0.65);
              rareBnbDailyIncome += earned;
              return {
                ...prop,
                rareBnbBillingMode: billingMode,
                rareBnbLastSettledDay: nextDayNumber,
                rareBnbTotalEarnedNaira: (prop.rareBnbTotalEarnedNaira || 0) + earned,
              };
            }
            const earned = Math.round((prop.rareBnbNightlyRateNaira || 0) * 0.65);
            rareBnbDailyIncome += earned;
            return {
              ...prop,
              rareBnbBillingMode: billingMode,
              rareBnbLastSettledDay: nextDayNumber,
              rareBnbTotalEarnedNaira: (prop.rareBnbTotalEarnedNaira || 0) + earned,
            };
          }
          return prop;
        });
        passiveDailyIncome = bizIncome + commIncome + exportPassive + rareBnbDailyIncome;
        if (rareBnbDailyIncome > 0) {
          rolloverLogs.push({
            id: `fin-rarebnb-${Date.now()}`,
            title: `rareBnB Hosting Payouts`,
            amount: rareBnbDailyIncome,
            kind: 'CREDIT',
            category: 'RENTAL',
            time: nextClock,
            dayNumber: nextDayNumber,
          });
        }
        if (passiveDailyIncome > 0) {
          rolloverBank += passiveDailyIncome;
          if (bizIncome + commIncome + exportPassive > 0) {
            rolloverLogs.push({
              id: `fin-passive-${Date.now()}`,
              title: hasCommercialSolar
                ? 'Monthly Business & Shop Income (100% 24/7 Commercial Solar)'
                : bizLostToBlackout
                ? 'Monthly Business & Shop Income (Reduced by NEPA Blackouts)'
                : 'Monthly Business, Export & Commercial Income',
              amount: bizIncome + commIncome + exportPassive,
              kind: 'CREDIT',
              category: 'RENTAL',
              time: nextClock,
              dayNumber: nextDayNumber,
            });
          }
        }
        // Passive daily sales from Hired Street Dealers pulling from Vehicle Hidden Storage
        const activeDealers = (saveData.hiredDealers || []).filter((d) => d.active);
        if (activeDealers.length > 0 && saveData.vehicleHiddenStorage) {
          const stashCopy: Record<string, Partial<Record<DrugItemId, number>>> = {};
          Object.entries(saveData.vehicleHiddenStorage).forEach(([vId, map]) => {
            if (map) stashCopy[vId] = { ...map };
          });
          activeDealers.forEach((dealer) => {
            let remainingCap = Math.max(0, dealer.dailyCapacity || 0);
            let dealerNet = 0;
            let dealerUnits = 0;
            for (const vId of Object.keys(stashCopy)) {
              if (remainingCap <= 0) break;
              const vMap = stashCopy[vId];
              for (const dKey of Object.keys(vMap) as DrugItemId[]) {
                if (remainingCap <= 0) break;
                const avail = vMap[dKey] || 0;
                const spec = DRUG_MAP[dKey];
                if (avail > 0 && spec) {
                  const sold = Math.min(avail, remainingCap);
                  const gross = spec.sellPriceNaira * sold;
                  const net = Math.round(gross * (1 - (dealer.cutPercent || 15) / 100));
                  vMap[dKey] = avail - sold;
                  if ((vMap[dKey] || 0) <= 0) delete vMap[dKey];
                  remainingCap -= sold;
                  dealerNet += net;
                  dealerUnits += sold;
                  dealerUnitsSoldTotal += sold;
                }
              }
            }
            if (dealerNet > 0) {
              dealerSalesTotalNaira += dealerNet;
              dealerRollStats[dealer.id] = { units: dealerUnits, net: dealerNet };
            }
          });
          if (dealerSalesTotalNaira > 0) {
            updatedVehicleStash = stashCopy;
            rolloverBank += dealerSalesTotalNaira;
            nextStreetHeat = Math.min(100, nextStreetHeat + Math.min(20, dealerUnitsSoldTotal * 2));
            rolloverLogs.push({
              id: `fin-dealers-${Date.now()}`,
              title: `Hired Street Dealers (${dealerUnitsSoldTotal} units net)`,
              amount: dealerSalesTotalNaira,
              kind: 'CREDIT',
              category: 'ILLEGAL',
              time: nextClock,
              dayNumber: nextDayNumber,
            });
          }
        }
        updatedCommercial = updatedCommercial.map((prop) => {
          if (nextDayNumber >= prop.nextRentDueDay && rolloverBank >= prop.monthlyRentNaira) {
            rolloverBank -= prop.monthlyRentNaira;
            rentCharged += prop.monthlyRentNaira;
            rolloverLogs.push({
              id: `fin-commrent-${prop.id}-${Date.now()}`,
              title: `Monthly Shop/Office Rent: ${prop.name}`,
              amount: prop.monthlyRentNaira,
              kind: 'DEBIT',
              category: 'RENT',
              time: nextClock,
              dayNumber: nextDayNumber,
            });
            return { ...prop, nextRentDueDay: prop.nextRentDueDay + 30 };
          }
          return prop;
        });
        if (nextBookedHotel && nextDayNumber >= nextBookedHotel.checkOutDay) {
          nextBookedHotel = null;
        }
        nextStreetHeat = Math.max(0, nextStreetHeat - 5);
        (saveData.importOrders || []).forEach((o) => {
          if (!o.cleared && o.arrivalDay === nextDayNumber) {
            arrivingShips.push(o);
          }
        });
        (saveData.exportShipments || []).forEach((s) => {
          if (!s.collected && s.arrivalDay === nextDayNumber) {
            arrivingExports.push(s);
          }
        });
        (saveData.ramazonShipments || []).forEach((s) => {
          if (s.claimedQty < s.qty && s.arrivalDay === nextDayNumber) {
            arrivingRamazonShipments.push(s);
          }
        });
        const wireDrip = processWireColeDripSettlement({
          tickets: saveData.wireColePayoutTickets || [],
          targetDay: nextDayNumber,
          walletNaira: rolloverWallet,
          bankBalanceNaira: rolloverBank,
          dirtyFundsNaira: rolloverDirtyFunds,
          timeDisplay: nextClock,
        });
        if (wireDrip.totalSettledNaira > 0 || wireDrip.logs.length > 0) {
          rolloverWallet = wireDrip.nextWallet;
          rolloverBank = wireDrip.nextBank;
          rolloverDirtyFunds = wireDrip.nextDirtyFunds;
          wireColeDripSettledTotal = wireDrip.totalSettledNaira;
          updatedWireColeTickets = wireDrip.updatedTickets;
          rolloverLogs.push(...wireDrip.logs);
          rolloverSmsNotices.push(...wireDrip.smsNotices);
        }
        const exportWeekly = processExportWeeklySettlement({
          tickets: saveData.exportPayoutTickets || [],
          targetDay: nextDayNumber,
          bankBalanceNaira: rolloverBank,
          timeDisplay: nextClock,
        });
        if (exportWeekly.totalSettledNaira > 0 || exportWeekly.logs.length > 0) {
          rolloverBank = exportWeekly.nextBank;
          updatedExportPayoutTickets = exportWeekly.updatedTickets;
          rolloverLogs.push(...exportWeekly.logs);
          rolloverSmsNotices.push(...exportWeekly.smsNotices);
        }
      }
      const globalRoll = didRollDay
        ? computeGlobalDayRolloverEffects({
            save: saveData,
            targetDay: nextDayNumber,
            clockDisplay: nextClock,
            bankBalanceNaira: rolloverBank,
            dirtyFundsNaira: rolloverDirtyFunds,
          })
        : null;
      if (globalRoll?.didRun) {
        rolloverBank = globalRoll.nextBankBalanceNaira;
        if (typeof globalRoll.patch.dirtyFundsNaira === 'number') {
          rolloverDirtyFunds = globalRoll.patch.dirtyFundsNaira;
        }
        if (globalRoll.logs.length > 0) rolloverLogs.push(...globalRoll.logs);
        if (globalRoll.smsNotices.length > 0) rolloverSmsNotices.push(...globalRoll.smsNotices);
      }

      const elapsedMins = isAbsoluteTarget
        ? advanceDay
          ? Math.max(240, ((nextMins - currentMins + 1440) % 1440) || 480)
          : Math.max(0, (nextMins - currentMins + 1440) % 1440)
        : Math.max(0, deltaOrTargetMinutes);
      const genOwned = Boolean(saveData.hasGenerator ?? gameStateRef.current.house.hasGenerator);
      const genModel: HomeGeneratorModelId =
        saveData.generatorModel || gameStateRef.current.house.generatorModel || 'BETTER_PASS';
      const genSpec = HOME_GENERATOR_MODELS[genModel] || HOME_GENERATOR_MODELS.BETTER_PASS;
      const curGenFuel = saveData.generatorFuelLiters ?? gameStateRef.current.house.generatorFuelLiters ?? 0;
      const curGenHealth = saveData.generatorHealth ?? gameStateRef.current.generatorHealth ?? 100;
      const curGenOn = Boolean(saveData.generatorOn ?? gameStateRef.current.house.generatorOn);
      const shouldBurnGen =
        genOwned && curGenOn && curGenFuel > 0.05 && curGenHealth > 10 && !homePowerSummary.solarPoweredNow;
      const genBurnedLiters = shouldBurnGen ? genSpec.litersPerGameHour * (elapsedMins / 60) : 0;
      const nextGenFuel = shouldBurnGen
        ? Math.max(0, Number((curGenFuel - genBurnedLiters).toFixed(2)))
        : curGenFuel;
      const nextGenHealth = shouldBurnGen
        ? Math.max(0, Math.round(curGenHealth - Math.max(1, (elapsedMins / 60) * 2.4)))
        : curGenHealth;
      const genRanDry = shouldBurnGen && nextGenFuel <= 0.05;
      const genBrokeDown = shouldBurnGen && nextGenHealth <= 10;
      const nextGenOn = genRanDry || genBrokeDown ? false : curGenOn;

      const solarStep = simulateSolarBatteryStep({
        elapsedMinutes: elapsedMins,
        startWorldMinutes: currentMins,
        dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
        band: saveData.powerBand ?? 'C',
        homeTierIndex: saveData.homeTierIndex ?? 0,
        ownedFurniture: saveData.ownedFurniture ?? [],
        ownedVehicles: saveData.ownedVehicles ?? ['KEKE_NAPEP'],
        solarPackageId: saveData.solarPackageId ?? null,
        solarBatteryType: saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID',
        solarBatteryCount: saveData.solarBatteryCount ?? 0,
        solarBatteryPercent: saveData.solarBatteryPercent ?? 100,
        solarInverterOn: saveData.solarInverterOn !== false,
        homeAppliances: saveData.homeAppliances,
        nepaBillDue: dueNepa,
      });

      const futurePowerSummary = computeHomePowerSummary({
        band: saveData.powerBand ?? 'C',
        homeTierIndex: saveData.homeTierIndex ?? 0,
        ownedFurniture: saveData.ownedFurniture ?? [],
        ownedVehicles: saveData.ownedVehicles ?? ['KEKE_NAPEP'],
        solarPackageId: saveData.solarPackageId ?? null,
        solarBatteryType: saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID',
        solarBatteryCount: saveData.solarBatteryCount ?? 0,
        solarBatteryPercent: solarStep.nextSolarBatteryPercent,
        solarInverterOn: saveData.solarInverterOn !== false && !unplacedHomeItems.includes('solar_mppt'),
        homeAppliances: saveData.homeAppliances,
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: nextGenFuel,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: nextGenOn,
        generatorHealth: nextGenHealth,
        dayNumber: nextDayNumber,
        worldMinutes: nextMins,
        nepaBillDue: dueNepa,
        hasHackedPcRig: saveData.laptopTier === 'HACKED_RIG' && Boolean(saveData.laptopOwned) && !saveData.laptopBroken,
      });
      const phoneIssuesNow = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      const shouldTableChargePhone =
        Boolean(saveData.phoneLeftAtHome) &&
        Boolean(saveData.phoneChargingOnTable) &&
        futurePowerSummary.effectivePowerOn &&
        !phoneIssuesNow.chargingPort;
      const maxPhoneChargeCap = phoneIssuesNow.battery ? 55 : 100;
      const curPhoneBatt = saveData.phoneBatteryPercent ?? gameStateRef.current.phoneBatteryPercent ?? 88;
      const nextPhoneBattery = shouldTableChargePhone
        ? Math.min(maxPhoneChargeCap, Math.max(curPhoneBatt, curPhoneBatt + Math.max(2, Math.round(elapsedMins * 0.65))))
        : curPhoneBatt;

      const nextFinanceLogs =
        rolloverLogs.length > 0
          ? [...rolloverLogs, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40)
          : saveData.financeLogs;

      const coverSummaryNow = computeLegitCoverSummary({
        ownedBusinesses: saveData.ownedBusinesses,
        rentedCommercial: updatedCommercial,
        ownedExportBusinesses: saveData.ownedExportBusinesses,
        ownedProperties: updatedOwnedProperties,
        ownedVehiclesCount: (saveData.ownedVehicles || ['KEKE_NAPEP']).length,
        hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
        hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
        isUberRegistered: Boolean(saveData.isUberRegistered),
        alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
      });
      const currentNaijaVest = saveData.naijaVest || createDefaultNaijaVestPortfolio();
      const nextNaijaVest = didRollDay
        ? tickMarketWithNews(
            currentNaijaVest,
            useDanfoStore.getState().tundaPosts,
            nextDayNumber,
            saveData.insiderStockTips
          )
        : currentNaijaVest;
      const updatedInsiderTips = didRollDay
        ? (saveData.insiderStockTips || []).map((t) =>
            !t.resolved && nextDayNumber >= t.targetDay ? { ...t, resolved: true } : t
          )
        : saveData.insiderStockTips;
      const updatedHiredDealersRollover =
        didRollDay && dealerSalesTotalNaira > 0
          ? (saveData.hiredDealers || []).map((d) => {
              const stat = dealerRollStats[d.id];
              return stat
                ? {
                    ...d,
                    unitsSold: (d.unitsSold || 0) + stat.units,
                    totalEarnedNaira: (d.totalEarnedNaira || 0) + stat.net,
                    lastActiveDay: nextDayNumber,
                  }
                : d;
            })
          : undefined;
      const curTraceNow = saveData.efccTraceMeter ?? 0;
      const nextTraceAfterCool =
        didRollDay && curTraceNow > 0
          ? Math.max(0, curTraceNow - coverSummaryNow.dailyTraceCooling)
          : curTraceNow;

      setSelectedTripMode(nextIsNight ? 'NIGHT' : 'DAY');
      updateSave({
        worldMinutes: nextMins,
        dayNumber: nextDayNumber,
        nepaBillDue: dueNepa,
        rentDue: interestResult.rentDue,
        lastRentInterestDay: interestResult.lastRentInterestDay,
        rentInterestTotalNaira: interestResult.rentInterestTotalNaira,
        fuelStationPrices: priceMap,
        nextFuelPriceChangeDay: fuelEval.nextChangeDay,
        ...(saveData.solarPackageId ? { solarBatteryPercent: solarStep.nextSolarBatteryPercent } : {}),
        ...(shouldTableChargePhone ? { phoneBatteryPercent: nextPhoneBattery } : {}),
        ...(shouldBurnGen
          ? { generatorFuelLiters: nextGenFuel, generatorHealth: nextGenHealth, generatorOn: nextGenOn }
          : {}),
        ...(didRollDay
          ? {
              dailyTicketPaid: false,
              dailyTicketPaidDay: 0,
              dailyBankInflowNaira: 0,
              lastBankInflowDay: nextDayNumber,
              walletNaira: rolloverWallet,
              bankBalanceNaira: rolloverBank,
              streetCred: nextStreetCred,
              rentedCommercial: updatedCommercial,
              ownedProperties: updatedOwnedProperties,
              bookedHotel: nextBookedHotel,
              streetHeat: nextStreetHeat,
              naijaVest: nextNaijaVest,
              efccTraceMeter: nextTraceAfterCool,
              ...(updatedHiredDealersRollover ? { hiredDealers: updatedHiredDealersRollover } : {}),
              ...(updatedInsiderTips ? { insiderStockTips: updatedInsiderTips } : {}),
              ...(updatedWireColeTickets ? { wireColePayoutTickets: updatedWireColeTickets } : {}),
              ...(updatedExportPayoutTickets ? { exportPayoutTickets: updatedExportPayoutTickets } : {}),
              ...(updatedVehicleStash ? { vehicleHiddenStorage: updatedVehicleStash } : {}),
              ...(nextFinanceLogs ? { financeLogs: nextFinanceLogs } : {}),
              ...(rolloverDirtyFunds !== (saveData.dirtyFundsNaira ?? 0)
                ? { dirtyFundsNaira: rolloverDirtyFunds }
                : {}),
              ...(globalRoll?.didRun ? globalRoll.patch : {}),
            }
          : {}),
      });
      setGameState((prev) => ({
        ...prev,
        worldMinutes: nextMins,
        shiftClockDisplay: nextClock,
        isNightTrip: nextIsNight,
        dayNumber: nextDayNumber,
        nepaBillDue: dueNepa,
        rentDue: interestResult.rentDue,
        lastRentInterestDay: interestResult.lastRentInterestDay,
        rentInterestTotalNaira: interestResult.rentInterestTotalNaira,
        gasStations: fuelEval.stations,
        nextFuelPriceChangeDay: fuelEval.nextChangeDay,
        ...(saveData.solarPackageId ? { solarBatteryPercent: solarStep.nextSolarBatteryPercent } : {}),
        ...(shouldTableChargePhone ? { phoneBatteryPercent: nextPhoneBattery } : {}),
        ...(shouldBurnGen
          ? {
              generatorHealth: nextGenHealth,
              house: {
                ...prev.house,
                generatorFuelLiters: nextGenFuel,
                generatorHealth: nextGenHealth,
                generatorOn: nextGenOn,
              },
            }
          : {}),
        ...(didRollDay
          ? {
              dailyTicketPaid: false,
              dailyTicketPaidDay: 0,
              walletNaira: rolloverWallet,
              bankBalanceNaira: rolloverBank,
              streetCred: nextStreetCred,
              ...(nextFinanceLogs ? { financeLogs: nextFinanceLogs } : {}),
              messages: mergePhoneMessages(rolloverSmsNotices, prev.messages || [], nextDayNumber),
            }
          : {}),
      }));
      if (solarStep.ranOutDuringStep) {
        addFeedMessage('🪫⚠️ HOME SOLAR BATTERY EMPTY (0%): Grid is OFF — cut AC/appliance load or add batteries!');
      }
      if (genRanDry) {
        addFeedMessage('⛽⚠️ HOME GENERATOR OUT OF PETROL: Refill it with a Petrol Jerrycan!');
      }
      if (genBrokeDown) {
        addFeedMessage('🔧⚠️ HOME GENERATOR NEEDS SERVICE (<=10% Health): Pay ₦12,000 in Power Drawer to repair!');
      }
      if (adCampaignSettlement && adCampaignSettlement.dailyPayoutNaira > 0) {
        addFeedMessage(
          `📺 MY ADS PAYOUT: +₦${adCampaignSettlement.dailyPayoutNaira.toLocaleString()} & +${adCampaignSettlement.dailyCred} Cred from ${adCampaignSettlement.activeCustomCount} active 7-day campaign(s)!`
        );
      }
      if (adCampaignSettlement && adCampaignSettlement.expiredBrands.length > 0) {
        addFeedMessage(
          `⏳ 7-DAY AD CAMPAIGN ENDED: ${adCampaignSettlement.expiredBrands.join(', ')} completed its 7-day Lagos run.`
        );
      }
      if (passiveDailyIncome > 0) {
        addFeedMessage(`🏢 PASSIVE INCOME: +₦${passiveDailyIncome.toLocaleString()} credited to Bank from your businesses & shops/offices!`);
      }
      if (dealerSalesTotalNaira > 0) {
        addFeedMessage(
          `🕶️ DEALER RUNS SETTLED: Street dealers cleared ${dealerUnitsSoldTotal} hidden units for +₦${dealerSalesTotalNaira.toLocaleString()} net!`
        );
      }
      if (rentCharged > 0) {
        addFeedMessage(`🧾 COMMERCIAL RENT: -₦${rentCharged.toLocaleString()} auto-debited for monthly shop/office leases.`);
      }
      arrivingShips.forEach((ship) => {
        addFeedMessage(`⚓ APAPA PORT ARRIVAL: "${ship.title}" docked at Apapa Wharf (5270m) ready for customs clearing!`);
      });
      (saveData.freightVoyages || [])
        .filter((v) => !v.claimed && v.arrivalDay === nextDayNumber)
        .forEach((v) => {
          addFeedMessage(`🚢 FREIGHT VESSEL DOCKED: "${v.shipName}" arrived at Apapa Port (${v.containersUsed} containers) — claim in Apapa Port Ships tab!`);
        });
      arrivingExports.forEach((exp) => {
        addFeedMessage(`🛫 NAHCO EXPORT WIRE READY: "${exp.title}" reached ${exp.targetMarket}! Pull into Nacho Bus Stop (1650m) to collect ₦${exp.payoutNaira.toLocaleString()}.`);
      });
      arrivingRamazonShipments.forEach((sh) => {
        addFeedMessage(`📦 RAMAZON DELIVERY ARRIVED: "${sh.itemName} × ${sh.qty}" landed in Lagos! Load it into your vehicle trunk via Laptop or Phone.`);
      });
      if (wireColeDripSettledTotal > 0) {
        addFeedMessage(`🕶️ WIRE COLE TRANCHE PAYOUT: +₦${wireColeDripSettledTotal.toLocaleString()} credited from your 3-day OTC drip schedule!`);
      }
      if (globalRoll?.didRun) {
        globalRoll.feedMessages.forEach((msg) => addFeedMessage(msg));
      }
      if (fuelEval.changed) {
        addFeedMessage(
          fuelEval.isScarcity
            ? `⛽ FUEL SCARCITY (Day ${nextDayNumber}): Station pumps surged to ~₦${fuelEval.avgPrice.toLocaleString()}/L!`
            : `⛽ FUEL RATE UPDATE (Day ${nextDayNumber}): Station pumps settled at ~₦${fuelEval.avgPrice.toLocaleString()}/L.`
        );
      }
      if (interestResult.addedInterest > 0) {
        addFeedMessage(
          `🏠⚠️ LANDLORD LATE INTEREST: Rent overdue past ${formatGameDate(saveData.nextRentDueDay ?? 1, 'short')}! Landlord added +₦${interestResult.addedInterest.toLocaleString()} interest (Total due: ₦${interestResult.rentDue.toLocaleString()}).`
        );
      }
    },
    [
      gameState.worldMinutes,
      gameState.dayNumber,
      gameState.nepaBillDue,
      gameState.rentDue,
      gameState.house.rentCost,
      saveData.worldMinutes,
      saveData.dayNumber,
      saveData.nextNepaDueDay,
      saveData.nextRentDueDay,
      saveData.lastRentInterestDay,
      saveData.rentInterestTotalNaira,
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelLiters,
      saveData.generatorOn,
      saveData.solarPackageId,
      saveData.solarBatteryType,
      saveData.solarBatteryCount,
      saveData.solarBatteryPercent,
      saveData.solarInverterOn,
      saveData.homeAppliances,
      saveData.homeTierIndex,
      saveData.ownedFurniture,
      saveData.ownedVehicles,
      saveData.powerBand,
      saveData.nepaBillDue,
      saveData.rentDue,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleDrivingUpdateSave = useCallback(
    (partial: Partial<SaveData>) => {
      if (typeof partial.worldMinutes === 'number' && saveData.solarPackageId) {
        const prevMin = saveData.worldMinutes ?? gameStateRef.current.worldMinutes ?? 480;
        const prevDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
        const nextDay = partial.dayNumber ?? prevDay;
        const rawElapsed =
          nextDay > prevDay
            ? (nextDay - prevDay) * 1440 + (partial.worldMinutes - prevMin)
            : partial.worldMinutes - prevMin;
        if (rawElapsed > 0) {
          const sim = simulateSolarBatteryStep({
            elapsedMinutes: rawElapsed,
            startWorldMinutes: prevMin,
            dayNumber: prevDay,
            band: saveData.powerBand ?? 'C',
            homeTierIndex: saveData.homeTierIndex ?? 0,
            ownedFurniture: saveData.ownedFurniture ?? [],
            ownedVehicles: saveData.ownedVehicles ?? ['KEKE_NAPEP'],
            solarPackageId: saveData.solarPackageId ?? null,
            solarBatteryType: saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID',
            solarBatteryCount: saveData.solarBatteryCount ?? 0,
            solarBatteryPercent: saveData.solarBatteryPercent ?? 100,
            solarInverterOn: saveData.solarInverterOn !== false,
            homeAppliances: saveData.homeAppliances,
            nepaBillDue: saveData.nepaBillDue ?? 0,
          });
          updateSave({ ...partial, solarBatteryPercent: sim.nextSolarBatteryPercent });
          if (sim.ranOutDuringStep) {
            addFeedMessage('🪫⚠️ HOME SOLAR BATTERY EMPTY (0%): Grid is OFF — add batteries or wait for sunrise!');
          }
          return;
        }
      }
      updateSave(partial);
    },
    [
      saveData.solarPackageId,
      saveData.worldMinutes,
      saveData.dayNumber,
      saveData.powerBand,
      saveData.homeTierIndex,
      saveData.ownedFurniture,
      saveData.ownedVehicles,
      saveData.solarBatteryType,
      saveData.solarBatteryCount,
      saveData.solarBatteryPercent,
      saveData.solarInverterOn,
      saveData.homeAppliances,
      saveData.nepaBillDue,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleChangeHousePaint = useCallback(
    (wallColor: string, trimColor: string) => {
      updateSave({ homeWallColor: wallColor, homeTrimColor: trimColor });
      setGameState((prev) => ({
        ...prev,
        homeWallColor: wallColor,
        homeTrimColor: trimColor,
      }));
    },
    [updateSave]
  );

  // Guarded Overdue Rent Interest & Landlord Message Effect whenever dayNumber changes
  useEffect(() => {
    if (activeSlotId === null) return;
    const currentDay = saveData.dayNumber || 1;
    const nextRentDay = saveData.nextRentDueDay ?? 1;
    const currentRent = saveData.rentDue ?? 0;

    if (gameState.house.isOwned) {
      return;
    }

    if (currentDay >= nextRentDay && currentRent === 0) {
      const cycleRent = HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.rentCost || gameState.house.rentCost || 10000;
      updateSave({
        rentDue: cycleRent,
        lastRentInterestDay: nextRentDay,
        rentInterestTotalNaira: 0,
      });
      return;
    }

    const res = computeOverdueRentInterest({
      rentDue: currentRent,
      nextRentDueDay: nextRentDay,
      lastRentInterestDay: saveData.lastRentInterestDay ?? nextRentDay,
      rentInterestTotalNaira: saveData.rentInterestTotalNaira ?? 0,
      dayNumber: currentDay,
    });
    if (res.addedInterest > 0) {
      updateSave({
        rentDue: res.rentDue,
        lastRentInterestDay: res.lastRentInterestDay,
        rentInterestTotalNaira: res.rentInterestTotalNaira,
      });
      const msgId = `msg-landlord-interest-${currentDay}`;
      const alreadyRead = (saveData.readMessageIds || []).includes(msgId);
      setGameState((prev) => {
        if (prev.messages?.some((m) => m.id === msgId)) return prev;
        return {
          ...prev,
          rentDue: res.rentDue,
          lastRentInterestDay: res.lastRentInterestDay,
          rentInterestTotalNaira: res.rentInterestTotalNaira,
          messages: [
            {
              id: msgId,
              sender: 'Landlord Chief (Tenancy)',
              avatar: '🏠',
              preview: `Overdue Rent +₦${res.addedInterest.toLocaleString()} Interest!`,
              fullText: `${formatGameDate(currentDay, 'full')} notice: Your rent was due on ${formatGameDate(nextRentDay, 'full')}. Landlord added 10% late interest (+₦${res.addedInterest.toLocaleString()}). Total rent now due: ₦${res.rentDue.toLocaleString()}. Pay via Bank App immediately!`,
              timestamp: formatGameDate(currentDay, 'short'),
              unread: !alreadyRead,
              isRead: alreadyRead,
              actionRequired: 'PAY_RENT',
              costNaira: res.rentDue,
              createdDay: currentDay,
              expiresDay: currentDay + PHONE_MESSAGE_EXPIRY_DAYS,
            },
            ...(prev.messages || []),
          ],
        };
      });
      addFeedMessage(
        `🏠⚠️ LANDLORD LATE INTEREST (+₦${res.addedInterest.toLocaleString()}): Overdue rent now ₦${res.rentDue.toLocaleString()}!`
      );
    }
  }, [
    activeSlotId,
    saveData.dayNumber,
    saveData.rentDue,
    saveData.nextRentDueDay,
    saveData.lastRentInterestDay,
    saveData.rentInterestTotalNaira,
    saveData.homeTierIndex,
    saveData.readMessageIds,
    gameState.house.rentCost,
    updateSave,
    addFeedMessage,
  ]);

  // Digital Ecosystem: Guarded Qcash Weekly Loan Default (50% interest, tier freeze, debt-shaming SMS, TundeHeadbutt gossip) & Broadband Expiry
  useEffect(() => {
    if (activeSlotId === null) return;
    const currentDay = saveData.dayNumber || 1;
    const hb = saveData.homeBroadband;
    if (hb?.provider && currentDay > hb.expiresDay) {
      const expiredName = HOME_BROADBAND_PLANS[hb.provider]?.name || hb.provider;
      updateSave({ homeBroadband: createDefaultHomeBroadband() });
      addFeedMessage(`📡 ${expiredName} 30-day broadband expired! Renew in Phone Settings -> Network & Wi-Fi.`);
    }

    const qc = saveData.qcashState;
    const activeLoan = qc?.activeLoan;
    if (!qc || !activeLoan || currentDay <= activeLoan.dueDay) return;

    const daysOverdue = currentDay - activeLoan.dueDay;
    if (daysOverdue <= activeLoan.latePenaltyAppliedDays && activeLoan.overdueShameSent) return;

    const newlyMissedDays = Math.max(0, daysOverdue - activeLoan.latePenaltyAppliedDays);
    const lateFee = newlyMissedDays * Math.round(activeLoan.principalNaira * 0.1);
    const nextTotalDue = activeLoan.totalDueNaira + lateFee;
    const isFirstDefaultNotice = !activeLoan.overdueShameSent;
    const credDrop = isFirstDefaultNotice ? 15 : newlyMissedDays * 5;
    const nextCred = Math.max(0, (saveData.streetCred || 0) - credDrop);
    const nextDefaultCount =
      activeLoan.latePenaltyAppliedDays === 0 ? (qc.defaultCount || 0) + 1 : qc.defaultCount || 0;

    updateSave({
      streetCred: nextCred,
      qcashState: {
        ...qc,
        creditFrozen: true,
        defaultCount: nextDefaultCount,
        activeLoan: {
          ...activeLoan,
          totalDueNaira: nextTotalDue,
          latePenaltyAppliedDays: daysOverdue,
          overdueShameSent: true,
        },
      },
    });

    if (isFirstDefaultNotice) {
      const shameMsgId = `msg-qcash-shame-${activeLoan.dueDay}-${activeLoan.tier}`;
      const alreadyRead = (saveData.readMessageIds || []).includes(shameMsgId);
      const driverName = saveData.playerName || 'Captain';
      const phoneLabel = saveData.phoneNumber7Digit || '482-9104';

      setGameState((prev) => {
        if (prev.messages?.some((m) => m.id === shameMsgId)) return prev;
        return {
          ...prev,
          streetCred: nextCred,
          messages: [
            {
              id: shameMsgId,
              sender: 'Qcash Recovery Desk ⚠️',
              avatar: '🚨',
              preview: `DEFAULT ALERT: Contacts shamed for ₦${nextTotalDue.toLocaleString()}!`,
              fullText: `OVERDUE RECOVERY NOTICE (${formatGameDate(currentDay, 'short')}): Your Tier ${activeLoan.tier} Qcash loan expired on ${formatGameDate(activeLoan.dueDay, 'short')}! Your Qcash credit tier is now FROZEN and debt-shaming SMS alerts have been sent to Wire Cole, Baba Kazeem, Bro Chinedu & your Lagos contacts. Repay ₦${nextTotalDue.toLocaleString()} immediately before recovery agents seize your hustle!`,
              timestamp: formatGameDate(currentDay, 'short'),
              unread: !alreadyRead,
              isRead: alreadyRead,
              createdDay: currentDay,
              expiresDay: currentDay + PHONE_MESSAGE_EXPIRY_DAYS,
            },
            ...(prev.messages || []),
          ],
        };
      });

      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: `qcash-default-${activeLoan.dueDay}-${activeLoan.tier}`,
          category: 'STREET GIST',
          statusBadge: 'VIRAL',
          location: HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.location || 'Lagos Mainland',
          title: `QCASH DEBT SHAME: ${driverName} (${phoneLabel}) blasts contacts over unpaid ₦${nextTotalDue.toLocaleString()} loan!`,
          content: `Park drivers and Ladipo mechanics woke up to embarrassing Qcash Recovery Desk SMS blasts exposing ${driverName}'s overdue Tier ${activeLoan.tier} loan (50% weekly interest + late fees). Street cred tanked by -${credDrop}!`,
          comments: [
            { user: '@oshodi_agbero', text: 'Chai! Qcash don send message give Baba Kazeem and landlord 😭' },
            { user: '@gidi_hustler', text: 'Never miss that 7-day Qcash timer—50% interest no dey forgive!' },
          ],
          baseLikes: 3890,
        },
        15000
      );

      addFeedMessage(
        `🚨 QCASH DEFAULT PENALTY: Tier frozen, -${credDrop} Street Cred, contacts debt-shamed! Repay ₦${nextTotalDue.toLocaleString()} in Qcash!`
      );
    } else if (lateFee > 0) {
      addFeedMessage(
        `🚨 QCASH DAILY LATE FEE: +₦${lateFee.toLocaleString()} added to overdue Tier ${activeLoan.tier} loan (Total: ₦${nextTotalDue.toLocaleString()})!`
      );
    }
  }, [
    activeSlotId,
    saveData.dayNumber,
    saveData.homeBroadband,
    saveData.qcashState,
    saveData.streetCred,
    saveData.readMessageIds,
    saveData.playerName,
    saveData.phoneNumber7Digit,
    saveData.homeTierIndex,
    updateSave,
    addFeedMessage,
  ]);

  // All Phone Texts Expire After 3 Game Days
  useEffect(() => {
    if (activeSlotId === null) return;
    const currentDay = Math.max(1, saveData.dayNumber || 1);
    const curDynamic = saveData.dynamicPhoneMessages || [];
    const nextDynamic = curDynamic.filter((m) => !isPhoneMessageExpired(stampPhoneMessage(m, currentDay), currentDay));
    if (nextDynamic.length !== curDynamic.length) {
      updateSave({ dynamicPhoneMessages: nextDynamic });
    }
    setGameState((prev) => {
      const curMsgs = prev.messages || [];
      const filtered = curMsgs.filter((m) => !isPhoneMessageExpired(stampPhoneMessage(m, currentDay), currentDay));
      if (filtered.length === curMsgs.length) return prev;
      return { ...prev, messages: filtered };
    });
  }, [activeSlotId, saveData.dayNumber, saveData.dynamicPhoneMessages, updateSave]);

  // Cooked Food 3-Day Spoilage Purge across Bag, Fridge, Cupboard, Vehicle, and Home Storage Boxes
  useEffect(() => {
    if (activeSlotId === null) return;
    const currentDay = Math.max(1, saveData.dayNumber || 1);
    const bagInv = Array.isArray(saveData.bagInventory)
      ? saveData.bagInventory
      : gameStateRef.current.inventory || [];
    const purge = purgeSpoiledCookedFood(
      {
        bagInventory: bagInv,
        fridgeItems: saveData.fridgeItems || [],
        cupboardItems: saveData.cupboardItems || [],
        vehicleStorageItems: saveData.vehicleStorageItems || {},
        homeStorageBoxes: saveData.homeStorageBoxes || [],
      },
      currentDay
    );
    if (!purge.changed) return;

    updateSave({
      bagInventory: purge.nextBagInventory,
      fridgeItems: purge.nextFridgeItems,
      cupboardItems: purge.nextCupboardItems,
      vehicleStorageItems: purge.nextVehicleStorageItems,
      homeStorageBoxes: purge.nextHomeStorageBoxes,
    });
    setGameState((prev) => ({
      ...prev,
      inventory: purge.nextBagInventory,
    }));
    const preview = purge.spoiledNames.slice(0, 3).join(', ');
    const more = purge.spoiledNames.length > 3 ? ` +${purge.spoiledNames.length - 3} more` : '';
    addFeedMessage(`🗑️ FOOD SPOILED (3 DAYS): Discarded ${preview}${more}.`);
  }, [
    activeSlotId,
    saveData.dayNumber,
    saveData.bagInventory,
    saveData.fridgeItems,
    saveData.cupboardItems,
    saveData.vehicleStorageItems,
    saveData.homeStorageBoxes,
    updateSave,
    addFeedMessage,
  ]);

  // Weekly Hired-Out Vehicles Rental Payout Effect (Keke ₦10k/wk, Danfo, Supercars, Pickups, Tippers, EVs — owned only!)
  useEffect(() => {
    if (activeSlotId === null) return;
    const contracts: HiredBusContract[] =
      saveData.hiredVehicles || (saveData.hiredOutBus ? [saveData.hiredOutBus] : []);
    if (contracts.length === 0) return;

    const currentDay = saveData.dayNumber || 1;
    const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
    const validContracts = contracts.filter((c) => owned.includes(c.vehicleId));
    const prunedUnauthorized = validContracts.length !== contracts.length;

    let totalPayout = 0;
    const newLogs: FinanceLogEntry[] = [];
    const notices: string[] = [];

    const updatedContracts: HiredBusContract[] = validContracts.map((contract) => {
      if (currentDay < contract.nextPayDay) return contract;
      const weeksDue = Math.floor((currentDay - contract.nextPayDay) / 7) + 1;
      const weeklyRate = contract.weeklyRateNaira || getVehicleWeeklyRentalRate(contract.vehicleId);
      const payout = weeksDue * weeklyRate;
      const nextPayDay = contract.nextPayDay + weeksDue * 7;
      totalPayout += payout;
      newLogs.push({
        id: `fin-rent-${contract.vehicleId}-${Date.now()}`,
        title: `Vehicle Hire Rent (${contract.vehicleName})`,
        amount: payout,
        kind: 'CREDIT',
        category: 'RENTAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      });
      notices.push(
        `🔑 RENTAL PAID: ${contract.lesseeName} remitted +₦${payout.toLocaleString()} to your Bank Account for ${contract.vehicleName} (Next pay: ${formatGameDate(nextPayDay, 'short')})!`
      );
      return {
        ...contract,
        weeklyRateNaira: weeklyRate,
        nextPayDay,
        totalEarnedNaira: (contract.totalEarnedNaira || 0) + payout,
      };
    });

    if (totalPayout <= 0 && !prunedUnauthorized) return;

    const nextBank = (saveData.bankBalanceNaira ?? 0) + totalPayout;
    const nextLogs = [...newLogs, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

    updateSave({
      bankBalanceNaira: nextBank,
      hiredVehicles: updatedContracts,
      hiredOutBus: updatedContracts[0] || null,
      financeLogs: nextLogs,
    });
    if (totalPayout > 0) {
      soundEngine.playCoin();
      notices.forEach((msg) => addFeedMessage(msg));
    }
  }, [
    activeSlotId,
    saveData.dayNumber,
    saveData.ownedVehicles,
    saveData.hiredOutBus,
    saveData.hiredVehicles,
    saveData.bankBalanceNaira,
    saveData.financeLogs,
    updateSave,
    addFeedMessage,
  ]);

  // Laptop Long-Term Random Hardware Spoilage (minimum 3 months / 90 days up to 2 years / 730 days)
  useEffect(() => {
    if (activeSlotId === null) return;
    if (!saveData.laptopOwned) return;
    const isBroken = Boolean(saveData.laptopBroken) || (saveData.laptopHealth ?? 100) <= 0;
    if (isBroken) return;

    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const spoilDay = saveData.laptopNextSpoilDay;
    const rollForTier = (day: number) =>
      saveData.laptopTier === 'HACKED_RIG' ? rollHackedRigNextSpoilDay(day) : rollLaptopNextSpoilDay(day);
    if (!spoilDay || !Number.isFinite(spoilDay)) {
      updateSave({ laptopNextSpoilDay: rollForTier(currentDay) });
      return;
    }

    if (currentDay >= spoilDay) {
      updateSave({
        laptopHealth: 0,
        laptopBroken: true,
        laptopNextSpoilDay: undefined,
      });
      addFeedMessage(
        saveData.laptopTier === 'HACKED_RIG'
          ? '🖥️⚠️ HARDWARE FAULT: After 20–40 months of heavy ops, your Hacked PC Rig gave out! Repair at Computer Village or deploy a spare unit from Wire Cole.'
          : '💻⚠️ HARDWARE FAULT: After months of service, your EkoBook Pro motherboard randomly gave out! Pack it in your Bag and repair it at Computer Village (Ikeja).'
      );
    }
  }, [
    activeSlotId,
    saveData.laptopOwned,
    saveData.laptopTier,
    saveData.laptopBroken,
    saveData.laptopHealth,
    saveData.laptopNextSpoilDay,
    saveData.dayNumber,
    gameState.dayNumber,
    updateSave,
    addFeedMessage,
  ]);

  const npcPurchasesRef = useRef<NpcPurchaseRecord[]>(saveData.npcDealershipPurchases || []);
  npcPurchasesRef.current = saveData.npcDealershipPurchases || [];

  // Seed & periodically simulate NPC Dealership Vehicle Purchases across Lagos
  useEffect(() => {
    if (activeSlotId === null) return;
    if (npcPurchasesRef.current.length === 0) {
      const day = saveData.dayNumber || 1;
      const seeded: NpcPurchaseRecord[] = [
        generateNpcPurchaseEvent(day, '09:15 AM'),
        generateNpcPurchaseEvent(day, '11:40 AM'),
        generateNpcPurchaseEvent(day, '02:05 PM'),
      ];
      npcPurchasesRef.current = seeded;
      updateSave({ npcDealershipPurchases: seeded });
    }

    const timer = window.setInterval(() => {
      const evt = generateNpcPurchaseEvent(
        saveData.dayNumber || 1,
        gameStateRef.current.shiftClockDisplay || '10:00 AM'
      );
      const nextList = [evt, ...npcPurchasesRef.current].slice(0, 25);
      npcPurchasesRef.current = nextList;
      updateSave({ npcDealershipPurchases: nextList });
      if (evt.pricePaid >= 150_000_000) {
        useDanfoStore.getState().pushTundaPost(
          {
            eventKey: `npc-deal-${evt.vehicleId}`,
            category: 'STREET GIST',
            statusBadge: 'VIRAL',
            location: evt.dealershipName,
            title: `${evt.buyerName} spotted buying ${evt.vehicleName} (₦${(evt.pricePaid / 1_000_000).toFixed(0)}M)!`,
            content: `${evt.buyerRole} ${evt.buyerName} just cleared paperwork at ${evt.dealershipName} for a brand-new ${evt.vehicleName}. Expect to see it cruising Lagos roads!`,
            comments: [
              { user: '@lekki_spotter', text: 'Money dey flow for this Eko!' },
              { user: '@danfo_hustler', text: 'One day my Keke go turn Ubus Rambo too!' },
            ],
            baseLikes: 2140,
          },
          240000
        );
      }
    }, 75000);

    return () => window.clearInterval(timer);
  }, [activeSlotId, saveData.dayNumber, updateSave]);

  const prevBillSyncRef = useRef<string>('');

  // Keep gameState wallet, bank, tickets, finance logs, and monthly bills in sync with saveData
  useEffect(() => {
    const billKey = `${Boolean(saveData.danfoDealAccepted)}|${(saveData.readMessageIds || []).join(',')}`;
    const billMetaChanged = prevBillSyncRef.current !== billKey;
    prevBillSyncRef.current = billKey;

    setGameState((prev) => {
      const nextWallet = saveData.walletNaira;
      const nextBank = saveData.bankBalanceNaira ?? 0;
      const nextDay = saveData.dayNumber || prev.dayNumber;
      const nextNeedsDeposit = Boolean(saveData.needsEndOfDayDeposit);
      const nextRentDue = saveData.rentDue ?? prev.rentDue;
      const nextNepaDue = saveData.nepaBillDue ?? prev.nepaBillDue;
      const nextRentDay = saveData.nextRentDueDay ?? prev.nextRentDueDay ?? 1;
      const nextNepaDay = saveData.nextNepaDueDay ?? prev.nextNepaDueDay ?? 1;
      const nextLastRentInterest = saveData.lastRentInterestDay ?? prev.lastRentInterestDay;
      const nextRentInterestTotal = saveData.rentInterestTotalNaira ?? prev.rentInterestTotalNaira;
      const nextPowerBand = saveData.powerBand ?? prev.powerBand ?? 'C';
      const nextSolarPkg = saveData.solarPackageId ?? prev.solarPackageId ?? null;
      const nextSolarBatt = saveData.solarBatteryPercent ?? prev.solarBatteryPercent ?? 100;
      const nextPortableGen = Boolean(saveData.hasPortableSolarGen ?? prev.hasPortableSolarGen);
      const nextNepaActive = Boolean(saveData.solarPackageId) || (saveData.homeTierIndex ?? 0) >= 2 || nextNepaDue === 0;
      const nextTicketPaid = Boolean(
        saveData.dailyTicketPaid &&
          (saveData.dailyTicketPaidDay ?? nextDay) === nextDay
      );
      const nextTicketDay = saveData.dailyTicketPaidDay ?? prev.dailyTicketPaidDay;
      const nextLogs = saveData.financeLogs ?? prev.financeLogs;
      const nextFuelDay = saveData.nextFuelPriceChangeDay ?? prev.nextFuelPriceChangeDay;

      if (
        !billMetaChanged &&
        prev.walletNaira === nextWallet &&
        prev.bankBalanceNaira === nextBank &&
        prev.dayNumber === nextDay &&
        prev.needsEndOfDayDeposit === nextNeedsDeposit &&
        prev.nepaBillDue === nextNepaDue &&
        prev.rentDue === nextRentDue &&
        prev.nextNepaDueDay === nextNepaDay &&
        prev.nextRentDueDay === nextRentDay &&
        prev.lastRentInterestDay === nextLastRentInterest &&
        prev.rentInterestTotalNaira === nextRentInterestTotal &&
        prev.powerBand === nextPowerBand &&
        prev.solarPackageId === nextSolarPkg &&
        prev.solarBatteryPercent === nextSolarBatt &&
        prev.hasPortableSolarGen === nextPortableGen &&
        prev.house.nepaActive === nextNepaActive &&
        prev.dailyTicketPaid === nextTicketPaid &&
        prev.dailyTicketPaidDay === nextTicketDay &&
        prev.financeLogs === nextLogs &&
        prev.nextFuelPriceChangeDay === nextFuelDay
      ) {
        return prev;
      }

      return {
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        dayNumber: nextDay,
        needsEndOfDayDeposit: nextNeedsDeposit,
        nepaBillDue: nextNepaDue,
        rentDue: nextRentDue,
        nextNepaDueDay: nextNepaDay,
        nextRentDueDay: nextRentDay,
        lastRentInterestDay: nextLastRentInterest,
        rentInterestTotalNaira: nextRentInterestTotal,
        powerBand: nextPowerBand,
        solarPackageId: nextSolarPkg,
        solarBatteryPercent: nextSolarBatt,
        hasPortableSolarGen: nextPortableGen,
        house: {
          ...prev.house,
          nepaActive: nextNepaActive,
        },
        messages: reconcileBillMessages(prev.messages, {
          rentDue: nextRentDue,
          nepaBillDue: nextNepaDue,
          nextRentDueDay: nextRentDay,
          nextNepaDueDay: nextNepaDay,
          danfoDealAccepted: Boolean(saveData.danfoDealAccepted),
          readMessageIds: saveData.readMessageIds || [],
        }),
        dailyTicketPaid: nextTicketPaid,
        dailyTicketPaidDay: nextTicketDay,
        financeLogs: nextLogs,
        nextFuelPriceChangeDay: nextFuelDay,
      };
    });
  }, [
    saveData.walletNaira,
    saveData.bankBalanceNaira,
    saveData.dayNumber,
    saveData.needsEndOfDayDeposit,
    saveData.nepaBillDue,
    saveData.rentDue,
    saveData.nextNepaDueDay,
    saveData.nextRentDueDay,
    saveData.lastRentInterestDay,
    saveData.rentInterestTotalNaira,
    saveData.powerBand,
    saveData.solarPackageId,
    saveData.solarBatteryPercent,
    saveData.hasPortableSolarGen,
    saveData.homeTierIndex,
    saveData.danfoDealAccepted,
    saveData.readMessageIds,
    saveData.dailyTicketPaid,
    saveData.dailyTicketPaidDay,
    saveData.financeLogs,
    saveData.nextFuelPriceChangeDay,
  ]);

  useEffect(() => {
    setIsMuted(soundEngine.getIsMuted());
    return soundEngine.subscribeMute((muted) => {
      setIsMuted(muted);
      howlerAudio.setMuted(muted);
      afrobeatRadio.setMuted(muted);
    });
  }, []);

  // Audio toggle (synced across Web Audio engine, Howler, Afrobeat radio, and driving HUD)
  const toggleAudio = () => {
    const muted = soundEngine.toggleMute();
    howlerAudio.setMuted(muted);
    afrobeatRadio.setMuted(muted);
    setIsMuted(muted);
  };

  const appendFinanceLog = useCallback(
    (entry: Omit<FinanceLogEntry, 'id' | 'time' | 'dayNumber'> & { time?: string; dayNumber?: number }) => {
      const snap = gameStateRef.current;
      const newEntry: FinanceLogEntry = {
        id: `fin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: entry.title,
        amount: Math.max(0, Math.round(entry.amount)),
        kind: entry.kind,
        category: entry.category,
        time: entry.time || snap.shiftClockDisplay || '08:00 AM',
        dayNumber: entry.dayNumber ?? (saveData.dayNumber || snap.dayNumber || 1),
      };
      const nextLogs = [newEntry, ...(saveData.financeLogs || snap.financeLogs || [])].slice(0, 40);
      updateSave({ financeLogs: nextLogs });
      setGameState((prev) => ({
        ...prev,
        financeLogs: [newEntry, ...(prev.financeLogs || [])].slice(0, 40),
      }));
    },
    [saveData.dayNumber, saveData.financeLogs, updateSave]
  );

  const triggerEfccRaidRef = useRef<((reason: string) => void) | null>(null);

  const evaluateBankMassGainAudit = useCallback(
    (
      creditAmount: number,
      sourceLabel: string,
      overrideDay?: number
    ): { nextTrace: number; nextDailyInflow: number; dayNum: number; raidTriggered: boolean } => {
      const dayNum = overrideDay ?? (saveData.dayNumber || gameStateRef.current.dayNumber || 1);
      const prevInflow = saveData.lastBankInflowDay === dayNum ? saveData.dailyBankInflowNaira ?? 0 : 0;
      const added = Math.max(0, Math.round(creditAmount));
      const nextDailyInflow = prevInflow + added;
      const curTrace = saveData.efccTraceMeter ?? 0;

      if (added < 200_000) {
        return { nextTrace: curTrace, nextDailyInflow, dayNum, raidTriggered: false };
      }

      const cover = computeLegitCoverSummary({
        ownedBusinesses: saveData.ownedBusinesses,
        rentedCommercial: saveData.rentedCommercial,
        ownedExportBusinesses: saveData.ownedExportBusinesses,
        ownedProperties: saveData.ownedProperties,
        ownedVehiclesCount: (saveData.ownedVehicles || ['KEKE_NAPEP']).length,
        hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
        hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
        isUberRegistered: Boolean(saveData.isUberRegistered),
        alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
      });

      if (nextDailyInflow <= cover.dailyAuditAllowanceNaira) {
        return { nextTrace: curTrace, nextDailyInflow, dayNum, raidTriggered: false };
      }

      const excess = nextDailyInflow - cover.dailyAuditAllowanceNaira;
      const ratio = excess / Math.max(250_000, cover.dailyAuditAllowanceNaira);
      const traceGain = Math.min(48, Math.max(8, Math.round(8 + ratio * 16)));
      const nextTrace = Math.min(100, curTrace + traceGain);
      const raidTriggered =
        nextTrace >= 92 || (excess >= 12_000_000 && cover.legitCoverScore < 30);

      addFeedMessage(
        `🕵️ LFCC BANK AUDIT FLAG: +₦${added.toLocaleString()} (${sourceLabel}) exceeded your ₦${cover.dailyAuditAllowanceNaira.toLocaleString()}/day legit cover · LFCC Trace +${traceGain}% (${nextTrace}/100)!`
      );

      if (raidTriggered) {
        window.setTimeout(() => {
          triggerEfccRaidRef.current?.(
            `Mass unbacked bank inflow (+₦${added.toLocaleString()} from ${sourceLabel})`
          );
        }, 280);
      }

      return { nextTrace, nextDailyInflow, dayNum, raidTriggered };
    },
    [
      saveData.dayNumber,
      saveData.lastBankInflowDay,
      saveData.dailyBankInflowNaira,
      saveData.efccTraceMeter,
      saveData.ownedBusinesses,
      saveData.rentedCommercial,
      saveData.ownedExportBusinesses,
      saveData.ownedProperties,
      saveData.ownedVehicles,
      saveData.hiredOutBus,
      saveData.solarPackageId,
      saveData.hasPortableSolarGen,
      saveData.isUberRegistered,
      saveData.alabaWholesaleRevenueTotal,
      addFeedMessage,
    ]
  );

  // Update both Wallet and Bank balances from POS or Bank Hall Teller
  const handleUpdateWalletAndBank = useCallback(
    (newWallet: number, newBank: number, logMessage: string) => {
      const cleanWallet = Math.max(0, Math.round(newWallet));
      const cleanBank = Math.max(0, Math.round(newBank));
      const prevBank = saveData.bankBalanceNaira ?? 0;
      const madeDeposit = cleanBank > prevBank;
      const bankGain = madeDeposit ? cleanBank - prevBank : 0;
      const audit =
        bankGain > 0
          ? evaluateBankMassGainAudit(bankGain, 'Cash Bank Deposit')
          : null;
      const depositedDayCash = madeDeposit || cleanWallet <= 5000;
      const nextNeedsDeposit = depositedDayCash ? false : Boolean(saveData.needsEndOfDayDeposit);
      const nextHasDeposited = Boolean(saveData.hasDepositedToBank) || madeDeposit;
      updateSave({
        walletNaira: cleanWallet,
        bankBalanceNaira: cleanBank,
        needsEndOfDayDeposit: nextNeedsDeposit,
        hasDepositedToBank: nextHasDeposited,
        ...(audit
          ? {
              dailyBankInflowNaira: audit.nextDailyInflow,
              lastBankInflowDay: audit.dayNum,
              efccTraceMeter: audit.nextTrace,
            }
          : {}),
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: cleanWallet,
        bankBalanceNaira: cleanBank,
        needsEndOfDayDeposit: nextNeedsDeposit,
      }));
      addFeedMessage(logMessage);
    },
    [
      updateSave,
      addFeedMessage,
      evaluateBankMassGainAudit,
      saveData.bankBalanceNaira,
      saveData.needsEndOfDayDeposit,
      saveData.hasDepositedToBank,
    ]
  );

  // One-tap End-of-Day Bank Deposit (keeps ₦5,000 working pocket float, banks excess cash)
  const handleEndOfDayDeposit = useCallback(() => {
    const floatTarget = 5000;
    const depositAmount = Math.max(0, walletNaira - floatTarget);
    const nextWallet = depositAmount > 0 ? floatTarget : walletNaira;
    const nextBank = bankBalanceNaira + depositAmount;
    const nextDay = (saveData.dayNumber || gameState.dayNumber || 1) + 1;

    const dueNepa =
      nextDay >= (saveData.nextNepaDueDay ?? 1) && (saveData.nepaBillDue ?? 0) === 0
        ? homePowerSummary.effectiveMonthlyBillNaira
        : saveData.nepaBillDue ?? gameState.nepaBillDue;
    const baseDueRent =
      gameState.house.isOwned
        ? 0
        : nextDay >= (saveData.nextRentDueDay ?? 1) && (saveData.rentDue ?? 0) === 0
          ? gameState.house.rentCost || 10000
          : saveData.rentDue ?? gameState.rentDue;
    const interestEval = computeOverdueRentInterest({
      rentDue: baseDueRent,
      nextRentDueDay: saveData.nextRentDueDay ?? 1,
      lastRentInterestDay: saveData.lastRentInterestDay ?? (saveData.nextRentDueDay ?? 1),
      rentInterestTotalNaira: saveData.rentInterestTotalNaira ?? 0,
      dayNumber: nextDay,
    });
    const fuelEval = evaluateFuelPricesForDay(
      nextDay,
      gameState.gasStations || DEFAULT_GAS_STATIONS,
      saveData.nextFuelPriceChangeDay,
      saveData.fuelStationPrices
    );
    const priceMap: Record<string, number> = {};
    fuelEval.stations.forEach((st) => {
      priceMap[st.id] = st.fuelPricePerLiter;
    });

    const hasCommercialSolarEod = homePowerSummary.powersOwnedBusinesses;
    const eodBlackoutReduced = false;
    // Profit only after sale: owned businesses & commercial spaces no longer pay unearned passive monthly income
    const bizIncome = 0;
    let updatedCommercial = saveData.rentedCommercial || [];
    const commIncome = 0;
    const exportPassive = (saveData.ownedExportBusinesses || []).reduce((sum, b) => {
      const startDay = b.startedDay || 1;
      if (nextDay <= startDay || (nextDay - startDay) % 30 !== 0) return sum;
      const monthlyBase = b.monthlyPassiveNaira || (b.dailyPassiveNaira || 0) * 30;
      return sum + monthlyBase;
    }, 0);
    let rareBnbEodIncome = 0;
    const updatedOwnedPropsEod = (saveData.ownedProperties || []).map((prop) => {
      const isCurrentActive = saveData.activePropertyId
        ? prop.id === saveData.activePropertyId
        : prop.houseId === HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.id;
      if (prop.isListedOnRareBnb && !isCurrentActive) {
        const billingMode = prop.rareBnbBillingMode || getRareBnbBillingMode(prop.houseId, prop.unitType);
        if (billingMode === 'MONTHLY') {
          const anchor = prop.acquiredDay || 1;
          if (nextDay <= anchor || (nextDay - anchor) % 30 !== 0) {
            return prop;
          }
          const earned = Math.round((prop.rareBnbNightlyRateNaira || 0) * 30 * 0.65);
          rareBnbEodIncome += earned;
          return {
            ...prop,
            rareBnbBillingMode: billingMode,
            rareBnbLastSettledDay: nextDay,
            rareBnbTotalEarnedNaira: (prop.rareBnbTotalEarnedNaira || 0) + earned,
          };
        }
        const earned = Math.round((prop.rareBnbNightlyRateNaira || 0) * 0.65);
        rareBnbEodIncome += earned;
        return {
          ...prop,
          rareBnbBillingMode: billingMode,
          rareBnbLastSettledDay: nextDay,
          rareBnbTotalEarnedNaira: (prop.rareBnbTotalEarnedNaira || 0) + earned,
        };
      }
      return prop;
    });
    const passiveDailyIncome = bizIncome + commIncome + exportPassive + rareBnbEodIncome;
    let adjustedBank = bankBalanceNaira + depositAmount + passiveDailyIncome;
    let rentCharged = 0;
    const extraLogs: FinanceLogEntry[] = [];

    if (rareBnbEodIncome > 0) {
      extraLogs.push({
        id: `fin-rarebnb-eod-${Date.now()}`,
        title: 'rareBnB Hosting Payouts',
        amount: rareBnbEodIncome,
        kind: 'CREDIT',
        category: 'RENTAL',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: nextDay,
      });
    }
    if (bizIncome + commIncome + exportPassive > 0) {
      extraLogs.push({
        id: `fin-passive-eod-${Date.now()}`,
        title: hasCommercialSolarEod
          ? 'Monthly Business & Shop Income (24/7 Commercial Solar)'
          : eodBlackoutReduced
          ? 'Monthly Business & Shop Income (NEPA Blackout Penalty)'
          : 'Monthly Business, Export & Commercial Income',
        amount: bizIncome + commIncome + exportPassive,
        kind: 'CREDIT',
        category: 'RENTAL',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: nextDay,
      });
    }

    // Active Hired Street Dealers EOD rollover
    let eodDealerStash: Record<string, Partial<Record<DrugItemId, number>>> | null = null;
    let eodDealerSalesTotal = 0;
    let eodDealerUnitsTotal = 0;
    const eodDealerStats: Record<string, { units: number; net: number }> = {};
    const activeEodDealers = (saveData.hiredDealers || []).filter((d) => d.active);
    if (activeEodDealers.length > 0 && saveData.vehicleHiddenStorage) {
      const stashCopy: Record<string, Partial<Record<DrugItemId, number>>> = {};
      Object.entries(saveData.vehicleHiddenStorage).forEach(([vId, map]) => {
        if (map) stashCopy[vId] = { ...map };
      });
      activeEodDealers.forEach((dealer) => {
        let remainingCap = Math.max(0, dealer.dailyCapacity || 0);
        let dealerNet = 0;
        let dealerUnits = 0;
        for (const vId of Object.keys(stashCopy)) {
          if (remainingCap <= 0) break;
          const vMap = stashCopy[vId];
          for (const dKey of Object.keys(vMap) as DrugItemId[]) {
            if (remainingCap <= 0) break;
            const avail = vMap[dKey] || 0;
            const spec = DRUG_MAP[dKey];
            if (avail > 0 && spec) {
              const sold = Math.min(avail, remainingCap);
              const gross = spec.sellPriceNaira * sold;
              const net = Math.round(gross * (1 - (dealer.cutPercent || 15) / 100));
              vMap[dKey] = avail - sold;
              if ((vMap[dKey] || 0) <= 0) delete vMap[dKey];
              remainingCap -= sold;
              dealerNet += net;
              dealerUnits += sold;
              eodDealerUnitsTotal += sold;
            }
          }
        }
        if (dealerNet > 0) {
          eodDealerSalesTotal += dealerNet;
          eodDealerStats[dealer.id] = { units: dealerUnits, net: dealerNet };
        }
      });
      if (eodDealerSalesTotal > 0) {
        eodDealerStash = stashCopy;
        adjustedBank += eodDealerSalesTotal;
        extraLogs.push({
          id: `fin-dealers-eod-${Date.now()}`,
          title: `Hired Street Dealers (${eodDealerUnitsTotal} units net)`,
          amount: eodDealerSalesTotal,
          kind: 'CREDIT',
          category: 'ILLEGAL',
          time: gameState.shiftClockDisplay || '08:00 AM',
          dayNumber: nextDay,
        });
      }
    }
    const updatedEodDealers =
      eodDealerSalesTotal > 0
        ? (saveData.hiredDealers || []).map((d) => {
            const st = eodDealerStats[d.id];
            return st
              ? {
                  ...d,
                  unitsSold: (d.unitsSold || 0) + st.units,
                  totalEarnedNaira: (d.totalEarnedNaira || 0) + st.net,
                  lastActiveDay: nextDay,
                }
              : d;
          })
        : undefined;
    updatedCommercial = updatedCommercial.map((prop) => {
      if (nextDay >= prop.nextRentDueDay && adjustedBank >= prop.monthlyRentNaira) {
        adjustedBank -= prop.monthlyRentNaira;
        rentCharged += prop.monthlyRentNaira;
        extraLogs.push({
          id: `fin-commrent-eod-${prop.id}-${Date.now()}`,
          title: `Monthly Shop/Office Rent: ${prop.name}`,
          amount: prop.monthlyRentNaira,
          kind: 'DEBIT',
          category: 'RENT',
          time: gameState.shiftClockDisplay || '08:00 AM',
          dayNumber: nextDay,
        });
        return { ...prop, nextRentDueDay: prop.nextRentDueDay + 30 };
      }
      return prop;
    });

    const nextBookedHotel =
      saveData.bookedHotel && nextDay >= saveData.bookedHotel.checkOutDay ? null : saveData.bookedHotel ?? null;
    const nextStreetHeat = Math.min(
      100,
      Math.max(0, (saveData.streetHeat ?? 0) - 5 + (eodDealerUnitsTotal > 0 ? Math.min(20, eodDealerUnitsTotal * 2) : 0))
    );
    const arrivingShips = (saveData.importOrders || []).filter((o) => !o.cleared && o.arrivalDay === nextDay);
    const arrivingRamazonEod = (saveData.ramazonShipments || []).filter(
      (s) => s.claimedQty < s.qty && s.arrivalDay === nextDay
    );

    const adCampaignSettlement = evaluateBillboardCampaignsForDay(nextDay);
    if (adCampaignSettlement.dailyPayoutNaira > 0) {
      adjustedBank += adCampaignSettlement.dailyPayoutNaira;
      extraLogs.push({
        id: `fin-ads-eod-${Date.now()}`,
        title: `7-Day Billboard & Mall LED Ad Revenue (${adCampaignSettlement.activeCustomCount} active)`,
        amount: adCampaignSettlement.dailyPayoutNaira,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: nextDay,
      });
    }
    const nextStreetCredEod = (saveData.streetCred || 0) + (adCampaignSettlement.dailyCred || 0);

    const wireDripEod = processWireColeDripSettlement({
      tickets: saveData.wireColePayoutTickets || [],
      targetDay: nextDay,
      walletNaira: nextWallet,
      bankBalanceNaira: adjustedBank,
      dirtyFundsNaira: saveData.dirtyFundsNaira ?? 0,
      timeDisplay: gameState.shiftClockDisplay || '08:00 AM',
    });
    const finalWalletEod = wireDripEod.nextWallet;
    let finalBankEod = wireDripEod.nextBank;
    let finalDirtyEod = wireDripEod.nextDirtyFunds;
    if (wireDripEod.logs.length > 0) {
      extraLogs.push(...wireDripEod.logs);
    }

    const exportWeeklyEod = processExportWeeklySettlement({
      tickets: saveData.exportPayoutTickets || [],
      targetDay: nextDay,
      bankBalanceNaira: finalBankEod,
      timeDisplay: gameState.shiftClockDisplay || '08:00 AM',
    });
    finalBankEod = exportWeeklyEod.nextBank;
    if (exportWeeklyEod.logs.length > 0) {
      extraLogs.push(...exportWeeklyEod.logs);
    }

    const globalRollEod = computeGlobalDayRolloverEffects({
      save: saveData,
      targetDay: nextDay,
      clockDisplay: gameState.shiftClockDisplay || '08:00 AM',
      bankBalanceNaira: finalBankEod,
      dirtyFundsNaira: finalDirtyEod,
    });
    if (globalRollEod.didRun) {
      finalBankEod = globalRollEod.nextBankBalanceNaira;
      if (typeof globalRollEod.patch.dirtyFundsNaira === 'number') {
        finalDirtyEod = globalRollEod.patch.dirtyFundsNaira;
      }
      if (globalRollEod.logs.length > 0) {
        extraLogs.push(...globalRollEod.logs);
      }
    }

    const nextLogs: FinanceLogEntry[] = [
      ...extraLogs,
      ...(depositAmount > 0
        ? [
            {
              id: `fin-eod-${Date.now()}`,
              title: 'End-of-Day Bank Deposit',
              amount: depositAmount,
              kind: 'CREDIT' as const,
              category: 'BANK' as const,
              time: gameState.shiftClockDisplay || '08:00 AM',
              dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
            },
          ]
        : []),
      ...(saveData.financeLogs || gameState.financeLogs || []),
    ].slice(0, 40);

    soundEngine.playBankTellerStamp();
    soundEngine.playCoin();

    const coverSummaryEod = computeLegitCoverSummary({
      ownedBusinesses: saveData.ownedBusinesses,
      rentedCommercial: updatedCommercial,
      ownedExportBusinesses: saveData.ownedExportBusinesses,
      ownedProperties: updatedOwnedPropsEod,
      ownedVehiclesCount: (saveData.ownedVehicles || ['KEKE_NAPEP']).length,
      hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
      hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
      isUberRegistered: Boolean(saveData.isUberRegistered),
      alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
    });
    const nextNaijaVestEod = tickMarketWithNews(
      saveData.naijaVest || createDefaultNaijaVestPortfolio(),
      useDanfoStore.getState().tundaPosts,
      nextDay,
      saveData.insiderStockTips
    );
    const updatedInsiderTipsEod = (saveData.insiderStockTips || []).map((t) =>
      !t.resolved && nextDay >= t.targetDay ? { ...t, resolved: true } : t
    );
    const eodAudit =
      depositAmount > 0
        ? evaluateBankMassGainAudit(depositAmount, 'End-of-Day Cash Deposit', saveData.dayNumber || gameState.dayNumber || 1)
        : null;
    const baseTraceEod = eodAudit ? eodAudit.nextTrace : saveData.efccTraceMeter ?? 0;
    const nextEfccTraceEod = Math.max(
      0,
      baseTraceEod - coverSummaryEod.dailyTraceCooling
    );
    const eodAllSms = [...(globalRollEod.smsNotices || []), ...(wireDripEod.smsNotices || [])];

    updateSave({
      walletNaira: finalWalletEod,
      bankBalanceNaira: finalBankEod,
      streetCred: nextStreetCredEod,
      needsEndOfDayDeposit: false,
      hasDepositedToBank: Boolean(saveData.hasDepositedToBank) || depositAmount > 0,
      dayNumber: nextDay,
      dailyTicketPaid: false,
      dailyTicketPaidDay: 0,
      dailyBankInflowNaira: 0,
      lastBankInflowDay: nextDay,
      financeLogs: nextLogs,
      nepaBillDue: dueNepa,
      rentDue: interestEval.rentDue,
      lastRentInterestDay: interestEval.lastRentInterestDay,
      rentInterestTotalNaira: interestEval.rentInterestTotalNaira,
      fuelStationPrices: priceMap,
      nextFuelPriceChangeDay: fuelEval.nextChangeDay,
      rentedCommercial: updatedCommercial,
      ownedProperties: updatedOwnedPropsEod,
      bookedHotel: nextBookedHotel,
      streetHeat: nextStreetHeat,
      naijaVest: nextNaijaVestEod,
      efccTraceMeter: nextEfccTraceEod,
      insiderStockTips: updatedInsiderTipsEod,
      ...(eodDealerStash ? { vehicleHiddenStorage: eodDealerStash } : {}),
      ...(updatedEodDealers ? { hiredDealers: updatedEodDealers } : {}),
      wireColePayoutTickets: wireDripEod.updatedTickets,
      exportPayoutTickets: exportWeeklyEod.updatedTickets,
      dirtyFundsNaira: finalDirtyEod,
      ...(globalRollEod.didRun ? globalRollEod.patch : {}),
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: finalWalletEod,
      bankBalanceNaira: finalBankEod,
      streetCred: nextStreetCredEod,
      needsEndOfDayDeposit: false,
      dayNumber: nextDay,
      dailyTicketPaid: false,
      dailyTicketPaidDay: 0,
      financeLogs: nextLogs,
      nepaBillDue: dueNepa,
      rentDue: interestEval.rentDue,
      lastRentInterestDay: interestEval.lastRentInterestDay,
      rentInterestTotalNaira: interestEval.rentInterestTotalNaira,
      gasStations: fuelEval.stations,
      nextFuelPriceChangeDay: fuelEval.nextChangeDay,
      ...(eodAllSms.length > 0
        ? { messages: mergePhoneMessages(eodAllSms, prev.messages || [], nextDay) }
        : { messages: mergePhoneMessages([], prev.messages || [], nextDay) }),
    }));
    addFeedMessage(
      depositAmount > 0
        ? `🏛️ END-OF-DAY DEPOSIT: Banked ₦${depositAmount.toLocaleString()} (kept ₦5,000 change float)! Ready for ${formatGameDate(nextDay, 'full')}.`
        : `✅ END-OF-DAY CLEARANCE: Pocket float balanced. Ready for ${formatGameDate(nextDay, 'full')}.`
    );
    if (adCampaignSettlement.dailyPayoutNaira > 0) {
      addFeedMessage(
        `📺 MY ADS PAYOUT: +₦${adCampaignSettlement.dailyPayoutNaira.toLocaleString()} & +${adCampaignSettlement.dailyCred} Cred from ${adCampaignSettlement.activeCustomCount} active 7-day campaign(s)!`
      );
    }
    if (adCampaignSettlement.expiredBrands.length > 0) {
      addFeedMessage(
        `⏳ 7-DAY AD CAMPAIGN ENDED: ${adCampaignSettlement.expiredBrands.join(', ')} completed its 7-day Lagos run.`
      );
    }
    if (passiveDailyIncome > 0) {
      addFeedMessage(`🏢 PASSIVE INCOME: +₦${passiveDailyIncome.toLocaleString()} credited to Bank from your businesses & shops/offices!`);
    }
    if (rentCharged > 0) {
      addFeedMessage(`🧾 COMMERCIAL RENT: -₦${rentCharged.toLocaleString()} auto-debited for monthly shop/office leases.`);
    }
    arrivingShips.forEach((ship) => {
      addFeedMessage(`⚓ APAPA PORT ARRIVAL: "${ship.title}" docked at Apapa Wharf (5270m) ready for customs clearing!`);
    });
    (saveData.freightVoyages || [])
      .filter((v) => !v.claimed && v.arrivalDay === nextDay)
      .forEach((v) => {
        addFeedMessage(`🚢 FREIGHT VESSEL DOCKED: "${v.shipName}" arrived at Apapa Wharf (${v.containersUsed} containers) — ready to claim!`);
      });
    arrivingRamazonEod.forEach((sh) => {
      addFeedMessage(`⚓📦 RAMAZON AT APAPA PORT: "${sh.itemName} × ${sh.qty}" docked at Apapa Wharf! Pay customs duty at Apapa Port to load into your Vehicle or Bag.`);
    });
    if (wireDripEod.totalSettledNaira > 0) {
      addFeedMessage(`🕶️ WIRE COLE TRANCHE PAYOUT: +₦${wireDripEod.totalSettledNaira.toLocaleString()} credited from your 3-day OTC drip schedule!`);
    }
    if (globalRollEod.didRun) {
      globalRollEod.feedMessages.forEach((msg) => addFeedMessage(msg));
    }
    (saveData.exportShipments || [])
      .filter((s) => !s.collected && s.arrivalDay === nextDay)
      .forEach((exp) => {
        addFeedMessage(`🛫 NAHCO EXPORT SETTLEMENT: "${exp.title}" reached ${exp.targetMarket}! Collect ₦${exp.payoutNaira.toLocaleString()} at Nacho Bus Stop.`);
      });
    if (fuelEval.changed) {
      addFeedMessage(
        fuelEval.isScarcity
          ? `⛽ FUEL SCARCITY (Day ${nextDay}): Station pumps jumped to ~₦${fuelEval.avgPrice.toLocaleString()}/L!`
          : `⛽ FUEL RATE UPDATE (Day ${nextDay}): Station pumps adjusted to ~₦${fuelEval.avgPrice.toLocaleString()}/L.`
      );
    }
  }, [
    walletNaira,
    bankBalanceNaira,
    saveData.dayNumber,
    saveData.hasDepositedToBank,
    saveData.nextNepaDueDay,
    saveData.nextRentDueDay,
    saveData.lastRentInterestDay,
    saveData.rentInterestTotalNaira,
    saveData.nepaBillDue,
    saveData.rentDue,
    saveData.nextFuelPriceChangeDay,
    saveData.fuelStationPrices,
    saveData.financeLogs,
    saveData.ownedBusinesses,
    saveData.rentedCommercial,
    saveData.bookedHotel,
    saveData.streetHeat,
    saveData.importOrders,
    gameState.dayNumber,
    gameState.nepaBillDue,
    gameState.rentDue,
    gameState.house.rentCost,
    gameState.gasStations,
    gameState.financeLogs,
    gameState.shiftClockDisplay,
    updateSave,
    addFeedMessage,
  ]);

  const handlePayMonthlyBill = useCallback(
    (billType: 'NEPA' | 'RENT', amountNaira: number): boolean => {
      const due =
        billType === 'NEPA'
          ? (saveData.nepaBillDue ?? gameState.nepaBillDue)
          : (saveData.rentDue ?? gameState.rentDue);
      const charge = Math.max(0, due || 0);
      if (charge <= 0) {
        addFeedMessage(`✅ Monthly ${billType === 'NEPA' ? 'NEPA Power' : 'Rent'} bill is already paid for this 30-day cycle!`);
        return false;
      }
      if (bankBalanceNaira < charge) {
        addFeedMessage(`❌ Insufficient bank balance! Need ₦${charge.toLocaleString()} in Bank Account (deposit pocket cash at POS or Bank Hall first).`);
        return false;
      }
      const nextBank = bankBalanceNaira - charge;
      const nextDueDay = (saveData.dayNumber || gameState.dayNumber || 1) + MONTHLY_BILL_CYCLE_DAYS;
      const billLog: FinanceLogEntry = {
        id: `fin-bill-${Date.now()}`,
        title: billType === 'NEPA' ? 'Monthly EKEDC / NEPA Power' : 'Monthly Landlord Rent',
        amount: charge,
        kind: 'DEBIT',
        category: 'BILL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
      };
      const nextLogs = [billLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      if (billType === 'NEPA') {
        updateSave({
          bankBalanceNaira: nextBank,
          nepaBillDue: 0,
          nextNepaDueDay: nextDueDay,
          financeLogs: nextLogs,
        });
      } else {
        updateSave({
          bankBalanceNaira: nextBank,
          rentDue: 0,
          rentInterestTotalNaira: 0,
          lastRentInterestDay: nextDueDay,
          nextRentDueDay: nextDueDay,
          financeLogs: nextLogs,
        });
      }
      setGameState((prev) => {
        const cleanedMsgs = prev.messages.map((m) =>
          (billType === 'NEPA' && (m.actionRequired === 'PAY_NEPA' || m.id === 'msg-nepa')) ||
          (billType === 'RENT' &&
            (m.actionRequired === 'PAY_RENT' || m.id === 'msg-landlord' || m.id.startsWith('msg-landlord-interest-')))
            ? { ...m, unread: false, isRead: true, actionRequired: undefined }
            : m
        );
        const receiptMsg =
          billType === 'RENT'
            ? [
                {
                  id: `msg-rent-receipt-${Date.now()}`,
                  sender: 'Landlord Chief (Receipt)',
                  avatar: '🏠',
                  preview: `Rent Paid ✓ · Next Payment: ${formatGameDate(nextDueDay, 'short')}`,
                  fullText: `Thank you for settling ₦${charge.toLocaleString()} for ${prev.house.title}. Your Next Rent Payment Date is ${formatGameDate(nextDueDay, 'full')}. Please pay on or before the due date to avoid 10% daily landlord late interest.`,
                  timestamp: formatGameDate(saveData.dayNumber || prev.dayNumber || 1, 'short'),
                  unread: false,
                  isRead: true,
                },
                ...cleanedMsgs.slice(0, 12),
              ]
            : cleanedMsgs;
        return {
          ...prev,
          bankBalanceNaira: nextBank,
          nepaBillDue: billType === 'NEPA' ? 0 : prev.nepaBillDue,
          rentDue: billType === 'RENT' ? 0 : prev.rentDue,
          rentInterestTotalNaira: billType === 'RENT' ? 0 : prev.rentInterestTotalNaira,
          lastRentInterestDay: billType === 'RENT' ? nextDueDay : prev.lastRentInterestDay,
          nextNepaDueDay: billType === 'NEPA' ? nextDueDay : prev.nextNepaDueDay,
          nextRentDueDay: billType === 'RENT' ? nextDueDay : prev.nextRentDueDay,
          house: billType === 'NEPA' ? { ...prev.house, nepaActive: true } : prev.house,
          messages: receiptMsg,
          financeLogs: nextLogs,
        };
      });
      soundEngine.playBankTellerStamp();
      soundEngine.playCoin();
      addFeedMessage(
        billType === 'RENT'
          ? `✅ RENT PAID: Debited ₦${charge.toLocaleString()} from Bank. Next Payment Date: ${formatGameDate(nextDueDay, 'full')}.`
          : `✅ MONTHLY NEPA POWER PAID: Debited ₦${charge.toLocaleString()} from Bank. Next bill due ${formatGameDate(nextDueDay, 'short')}.`
      );
      return true;
    },
    [
      bankBalanceNaira,
      saveData.nepaBillDue,
      saveData.rentDue,
      saveData.financeLogs,
      gameState.nepaBillDue,
      gameState.rentDue,
      gameState.dayNumber,
      saveData.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleMarkSolarNepaPaid = useCallback(() => {
    const nextDueDay = (saveData.dayNumber || gameState.dayNumber || 1) + MONTHLY_BILL_CYCLE_DAYS;
    updateSave({
      nepaBillDue: 0,
      nextNepaDueDay: nextDueDay,
    });
  }, [saveData.dayNumber, gameState.dayNumber, updateSave]);

  const handleSelectPowerBand = useCallback(
    (band: PowerBandId) => {
      const cfg = POWER_BAND_CONFIGS[band] || POWER_BAND_CONFIGS.C;
      updateSave({ powerBand: band });
      setGameState((prev) => ({ ...prev, powerBand: band }));
      soundEngine.playCoin();
      addFeedMessage(
        `⚡ ELECTRICITY BAND UPDATED: Switched home to Band ${band} (₦${cfg.tariffPerUnitNaira}/kWh · ~${cfg.dailyHours}h/day).`
      );
    },
    [updateSave, addFeedMessage]
  );

  const handleInstallSolarPackage = useCallback(
    (pkgId: string, pkgName: string, costNaira: number): boolean => {
      const due = Math.max(0, Math.round(costNaira));
      if (bankBalanceNaira < due && walletNaira < due) {
        addFeedMessage(`⚠️ Need ₦${due.toLocaleString()} in Bank or Wallet to install ${pkgName}!`);
        return false;
      }
      const payBank = bankBalanceNaira >= due;
      const nextBank = payBank ? bankBalanceNaira - due : bankBalanceNaira;
      const nextWallet = payBank ? walletNaira : walletNaira - due;
      const nextDueDay = (saveData.dayNumber || gameState.dayNumber || 1) + MONTHLY_BILL_CYCLE_DAYS;
      const solarLog: FinanceLogEntry = {
        id: `fin-solar-${Date.now()}`,
        title: `SolarFirst Installed: ${pkgName}`,
        amount: due,
        kind: 'DEBIT',
        category: 'BILL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
      };
      const nextLogs = [solarLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const nextBattCount = Math.max(1, Math.min(MAX_SOLAR_BATTERIES, saveData.solarBatteryCount ?? 0));
      const solarTierNum = getSolarTierFromPackageId(pkgId);
      const nextBattChem: SolarBatteryChemistry =
        saveData.solarBatteryType || (solarTierNum >= 2 ? 'LITHIUM' : 'CHEAP_LEAD_ACID');
      const curDayNow = saveData.dayNumber || gameState.dayNumber || 1;

      const nextUnplaced = Array.from(
        new Set([
          ...(saveData.unplacedHomeItems || []),
          'solar_mppt',
          ...(!(saveData.homeFurnitureLayout || {})['solar_battery_rack'] ? ['solar_battery_rack'] : []),
        ])
      );

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        solarPackageId: pkgId,
        solarBatteryPercent: 100,
        solarBatteryCount: nextBattCount,
        solarBatteryType: nextBattChem,
        solarInverterOn: true,
        unplacedHomeItems: nextUnplaced,
        heatFatigue: false,
        sleepBuffUntilDay: curDayNow + 1,
        nepaBillDue: 0,
        nextNepaDueDay: nextDueDay,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        solarPackageId: pkgId,
        solarBatteryPercent: 100,
        solarBatteryCount: nextBattCount,
        solarBatteryType: nextBattChem,
        heatFatigue: false,
        sleepBuffUntilDay: curDayNow + 1,
        nepaBillDue: 0,
        nextNepaDueDay: nextDueDay,
        financeLogs: nextLogs,
        house: {
          ...prev.house,
          nepaActive: true,
          comfortRating: Math.min(100, (prev.house.comfortRating || 20) + 15),
        },
      }));
      soundEngine.playUpgradeChime();
      soundEngine.playUpNepaCheer();
      const homeLabel = HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.location || 'Mushin';
      const playerHandle = saveData.playerName || 'Captain';
      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: `solar-upgrade-${pkgId}`,
          category: 'PLAYER SPOTLIGHT',
          statusBadge: solarTierNum >= 3 ? 'VIRAL' : 'BREAKING • LIVE',
          location: homeLabel,
          title:
            solarTierNum >= 3
              ? `${playerHandle} mounts 10kVA Hybrid Solar across Home & Shops — 100% Off-Grid in ${homeLabel}!`
              : `${playerHandle} installs ${pkgName} — Goodbye "NEPA Took Light" & Generator Noise!`,
          content:
            solarTierNum >= 3
              ? `While the rest of ${homeLabel} is roaring with "I Better Pass My Neighbor" generators during the blackout, ${playerHandle}'s home and Lagos shops stay ice-cold with 24/7 rooftop solar power and neighbors lining up with ₦500 phone-charge tips.`
              : `Roof panels & MPPT inverter delivered! ${playerHandle} upgraded to ${pkgName} in ${homeLabel}, freeing every jerrycan of petrol for the road.`,
          comments: [
            { user: '@nepa_sufferer', text: 'Abeg allow me charge my phone for ₦500, NEPA don finish us!' },
            { user: '@solarfirst_ng', text: 'Zero fuel burned, 24/7 AC & full shop uptime. Big W!' },
          ],
        },
        15000
      );
      addFeedMessage(
        `☀️ SOLAR DELIVERED: Go to your House and use "Place Items" to mount your Solar MPPT & Battery Rack before switching power on!`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.homeTierIndex,
      saveData.playerName,
      saveData.solarBatteryCount,
      saveData.solarBatteryType,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyPortableSolarGen = useCallback((): boolean => {
    if (saveData.hasPortableSolarGen || gameStateRef.current.hasPortableSolarGen) {
      addFeedMessage('✅ You already carry a Portable EV Solar Gen Kit in your boot!');
      return true;
    }
    const cost = PORTABLE_SOLAR_GEN_PRICE;
    if (walletNaira < cost && bankBalanceNaira < cost) {
      addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} (Wallet or Bank) to buy the Portable EV Solar Gen Kit.`);
      return false;
    }
    const payWallet = walletNaira >= cost;
    const nextWallet = payWallet ? walletNaira - cost : walletNaira;
    const nextBank = payWallet ? bankBalanceNaira : bankBalanceNaira - cost;
    const solarGenLog: FinanceLogEntry = {
      id: `fin-solargen-${Date.now()}`,
      title: 'Portable EV Solar Gen Kit',
      amount: cost,
      kind: 'DEBIT',
      category: 'BILL',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
    };
    const nextLogs = [solarGenLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

    updateSave({
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      hasPortableSolarGen: true,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      hasPortableSolarGen: true,
      financeLogs: nextLogs,
    }));
    soundEngine.playUpgradeChime();
    addFeedMessage('⚡ PORTABLE EV SOLAR GEN READY: Charge any Electric Vehicle anywhere on the Lagos road for ₦0!');
    return true;
  }, [
    saveData.hasPortableSolarGen,
    saveData.dayNumber,
    saveData.financeLogs,
    walletNaira,
    bankBalanceNaira,
    gameState.dayNumber,
    updateSave,
    addFeedMessage,
  ]);

  const handleChargeEvWithSolar = useCallback((nextFuelPct: number) => {
    const clamped = Math.max(0, Math.min(100, nextFuelPct));
    setGameState((prev) => ({
      ...prev,
      bus: {
        ...prev.bus,
        fuelPercent: clamped,
      },
    }));
  }, []);

  const handleChargeEvAtHome = useCallback(() => {
    const activeId = saveData.selectedBusId || gameStateRef.current.bus.id;
    const ownedEvs = (saveData.ownedVehicles || []).filter(isElectricVehicleId);
    const targetIsEv = isElectricVehicleId(activeId) || ownedEvs.length > 0;
    if (!targetIsEv) return;
    if (!homePowerSummary.canEvHomeSolarCharge) {
      addFeedMessage('🌑 Home grid is in blackout! Switch feeder band or install SolarFirst to charge your EV at home.');
      return;
    }
    const nextCharge = saveData.solarPackageId === 'sf-1500'
      ? Math.min(100, (gameStateRef.current.bus.fuelPercent ?? 40) + 45)
      : 100;
    setGameState((prev) => ({
      ...prev,
      bus: {
        ...prev.bus,
        fuelPercent: nextCharge,
      },
    }));
    soundEngine.playUpgradeChime();
    addFeedMessage(
      homePowerSummary.solarPoweredNow
        ? `☀️ EV SOLAR CHARGED AT HOME: Battery boosted to ${Math.round(nextCharge)}% for ₦0 via SolarFirst!`
        : `⚡ EV CHARGED AT HOME: Battery boosted to ${Math.round(nextCharge)}% via Band ${homePowerSummary.band} feeder.`
    );
  }, [saveData.selectedBusId, saveData.ownedVehicles, saveData.solarPackageId, homePowerSummary, addFeedMessage]);

  const handleBuyHomeGenerator = useCallback(
    (modelId: HomeGeneratorModelId = 'BETTER_PASS', payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      const spec = HOME_GENERATOR_MODELS[modelId] || HOME_GENERATOR_MODELS.BETTER_PASS;
      const alreadyHasSame =
        Boolean(saveData.hasGenerator ?? gameStateRef.current.house.hasGenerator) &&
        (saveData.generatorModel || gameStateRef.current.house.generatorModel) === modelId;
      if (alreadyHasSame) {
        addFeedMessage(`🔌 You already have the ${spec.name} installed at home!`);
        return false;
      }
      const cost = spec.priceNaira;
      if (payFrom === 'BANK' ? bankBalanceNaira < cost : walletNaira + bankBalanceNaira < cost) {
        addFeedMessage(
          `⚠️ Need ₦${cost.toLocaleString()} to buy ${spec.name} (${spec.tankCapacityLiters}L / ${litersToGallons(spec.tankCapacityLiters).toFixed(1)} gal tank).`
        );
        return false;
      }
      const fromWallet = payFrom === 'BANK' ? 0 : Math.min(walletNaira, cost);
      const fromBank = cost - fromWallet;
      const nextWallet = walletNaira - fromWallet;
      const nextBank = bankBalanceNaira - fromBank;
      const existingFuel = saveData.generatorFuelLiters ?? gameStateRef.current.house.generatorFuelLiters ?? 0;
      const starterFuel = Math.min(spec.tankCapacityLiters, Math.max(existingFuel, 2.0));
      const genLog: FinanceLogEntry = {
        id: `fin-gen-${Date.now()}`,
        title: `Home Generator: ${spec.name}`,
        amount: cost,
        kind: 'DEBIT',
        category: 'BILL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
      };
      const nextLogs = [genLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        hasGenerator: true,
        generatorModel: modelId,
        generatorFuelCapacityLiters: spec.tankCapacityLiters,
        generatorFuelLiters: starterFuel,
        generatorOn: true,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
        house: {
          ...prev.house,
          hasGenerator: true,
          generatorModel: modelId,
          generatorFuelCapacityLiters: spec.tankCapacityLiters,
          generatorFuelLiters: starterFuel,
          generatorOn: true,
          comfortRating: Math.min(100, (prev.house.comfortRating || 20) + 10),
        },
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `🔌 GENERATOR INSTALLED: ${spec.name} (${spec.tankCapacityLiters}L / ${litersToGallons(spec.tankCapacityLiters).toFixed(1)} gal tank) ready with ${starterFuel.toFixed(1)}L starter petrol! Refill anytime with a Petrol Jerrycan.`
      );
      return true;
    },
    [
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelLiters,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleToggleHomeGenerator = useCallback((): boolean => {
    const hasGen = Boolean(saveData.hasGenerator ?? gameStateRef.current.house.hasGenerator);
    if (!hasGen) {
      addFeedMessage('🔌 No Home Generator installed yet! Buy one in Light Power & Solar or the Housing app.');
      return false;
    }
    const curFuel = saveData.generatorFuelLiters ?? gameStateRef.current.house.generatorFuelLiters ?? 0;
    const curHealth = saveData.generatorHealth ?? gameStateRef.current.generatorHealth ?? 100;
    const curOn = Boolean(saveData.generatorOn ?? gameStateRef.current.house.generatorOn);
    if (!curOn && curHealth <= 10) {
      soundEngine.playStarterDeadClick();
      addFeedMessage('🔧⚠️ GENERATOR KNOCKED (<=10% Health): Service it for ₦12,000 before starting!');
      return false;
    }
    if (!curOn && curFuel <= 0.05) {
      soundEngine.playStarterDeadClick();
      addFeedMessage('⛽ GENERATOR TANK EMPTY (0L): Pour fuel from a filled Petrol Jerrycan first!');
      return false;
    }
    const nextOn = !curOn;
    updateSave({ generatorOn: nextOn });
    setGameState((prev) => ({
      ...prev,
      house: {
        ...prev.house,
        generatorOn: nextOn,
      },
    }));
    soundEngine.playEngineIgnition(nextOn);
    addFeedMessage(
      nextOn
        ? `🔌 HOME GENERATOR STARTED: Backup power ON (${curFuel.toFixed(1)}L / ${litersToGallons(curFuel).toFixed(2)} gal in tank).`
        : '🔌 HOME GENERATOR SWITCHED OFF: Saving petrol.'
    );
    return true;
  }, [saveData.hasGenerator, saveData.generatorFuelLiters, saveData.generatorHealth, saveData.generatorOn, updateSave, addFeedMessage]);

  const handleToggleSolarInverter = useCallback((): boolean => {
    const hasSolar = Boolean(saveData.solarPackageId || (saveData.solarBatteryCount ?? 0) > 0);
    if (!hasSolar) {
      addFeedMessage('☀️ No Solar Inverter installed yet! Buy a SolarFirst system in your Phone or Power drawer.');
      return false;
    }
    const curOn = saveData.solarInverterOn !== false;
    const nextOn = !curOn;
    updateSave({ solarInverterOn: nextOn });
    setGameState((prev) => ({
      ...prev,
      house: {
        ...prev.house,
        solarInverterOn: nextOn,
      },
    }));
    soundEngine.playDoorOpenClose();
    if (nextOn) {
      soundEngine.playUpNepaCheer();
    }
    addFeedMessage(
      nextOn
        ? '☀️ SOLAR INVERTER SWITCHED ON: Clean 24/7 backup power active across home circuits!'
        : '🔋 SOLAR INVERTER SWITCHED OFF: Home now relies on NEPA Grid or Backup Generator.'
    );
    return true;
  }, [saveData.solarPackageId, saveData.solarBatteryCount, saveData.solarInverterOn, updateSave, addFeedMessage]);

  const handleToggleHomeAppliance = useCallback(
    (key: 'fansOn' | 'tvOn' | 'acOn' | 'lightsOn' | 'electronicsOn'): boolean => {
      const cur = saveData.homeAppliances || {
        fansOn: true,
        tvOn: true,
        acOn: true,
        lightsOn: true,
        electronicsOn: true,
      };
      const nextVal = !(cur[key] !== false);
      const nextApps = {
        fansOn: cur.fansOn !== false,
        tvOn: cur.tvOn !== false,
        acOn: cur.acOn !== false,
        lightsOn: cur.lightsOn !== false,
        electronicsOn: cur.electronicsOn !== false,
        [key]: nextVal,
      };
      updateSave({ homeAppliances: nextApps });
      setGameState((prev) => ({
        ...prev,
        house: {
          ...prev.house,
          homeAppliances: nextApps,
        },
      }));
      soundEngine.playCoin();
      const labels: Record<'fansOn' | 'tvOn' | 'acOn' | 'lightsOn' | 'electronicsOn', string> = {
        fansOn: 'Fans',
        tvOn: 'TV & Console',
        acOn: 'Split AC',
        lightsOn: 'Room Lights',
        electronicsOn: 'Home Electronics',
      };
      addFeedMessage(`🔌 ${labels[key]} switched ${nextVal ? 'ON' : 'OFF'}.`);
      return true;
    },
    [saveData.homeAppliances, updateSave, addFeedMessage]
  );

  const handleServiceGenerator = useCallback((): boolean => {
    const hasGen = Boolean(saveData.hasGenerator ?? gameStateRef.current.house.hasGenerator);
    if (!hasGen) return false;
    const cost = GENERATOR_SERVICE_COST;
    if (walletNaira < cost && bankBalanceNaira < cost) {
      addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} (Wallet or Bank) to service your Home Generator!`);
      return false;
    }
    const fromWallet = Math.min(walletNaira, cost);
    const fromBank = cost - fromWallet;
    const nextWallet = walletNaira - fromWallet;
    const nextBank = bankBalanceNaira - fromBank;
    const svcLog: FinanceLogEntry = {
      id: `fin-gensvc-${Date.now()}`,
      title: 'Home Generator Mechanic Service',
      amount: cost,
      kind: 'DEBIT',
      category: 'BILL',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
    };
    const nextLogs = [svcLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
    updateSave({
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      generatorHealth: 100,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      generatorHealth: 100,
      financeLogs: nextLogs,
      house: { ...prev.house, generatorHealth: 100 },
    }));
    soundEngine.playUpgradeChime();
    addFeedMessage(`🔧 GENERATOR SERVICED: Engine coil, spark plug & oil restored to 100% (-₦${cost.toLocaleString()})!`);
    return true;
  }, [saveData.hasGenerator, saveData.dayNumber, saveData.financeLogs, walletNaira, bankBalanceNaira, gameState.dayNumber, updateSave, addFeedMessage]);

  const handleDamagePhonePart = useCallback(
    (part: PhoneHardwarePartKey, damage: number) => {
      const amt = Math.max(1, Math.round(damage));
      const curHealth = saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 };
      const curIssues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      const nextVal = Math.max(5, (curHealth[part] ?? 100) - amt);
      const nextHealth = { ...curHealth, [part]: nextVal };
      const triggeredIssue = nextVal <= 35 && !curIssues[part];
      const nextIssues = nextVal <= 35 ? { ...curIssues, [part]: true } : curIssues;
      updateSave({ phoneHealth: nextHealth, phoneIssues: nextIssues });
      if (triggeredIssue) {
        const labels: Record<PhoneHardwarePartKey, string> = {
          battery: '🔋 Phone Battery swollen/weak (55% cap & faster drain)',
          chargingPort: '🔌 Phone Charging Port loose/damaged (cannot table-charge)',
          screen: '📱 Phone Screen cracked',
        };
        addFeedMessage(
          `⚠️ HARDWARE FAULT: ${labels[part]}! Fix yourself with a Phone Repair Kit + part or visit Computer Village.`
        );
      }
    },
    [saveData.phoneHealth, saveData.phoneIssues, updateSave, addFeedMessage]
  );

  const phoneBatteryDrainRemainderRef = useRef<number>(0);

  const handleDrainPhoneBattery = useCallback(
    (amount: number) => {
      const cur = saveData.phoneBatteryPercent ?? gameStateRef.current.phoneBatteryPercent ?? 88;
      const issues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      // Reduced phone battery decay speed by -30% (0.7x multiplier with fractional accumulation)
      const baseDrain = issues.battery ? amount * 1.5 : amount;
      const reducedDrain = baseDrain * 0.7;
      const total = phoneBatteryDrainRemainderRef.current + reducedDrain;
      const effectiveDrain = Math.floor(total);
      phoneBatteryDrainRemainderRef.current = total - effectiveDrain;
      if (effectiveDrain <= 0) return;
      const next = Math.max(0, Math.min(100, Math.round(cur - effectiveDrain)));
      if (next === cur) return;
      updateSave({ phoneBatteryPercent: next });
      setGameState((prev) => ({ ...prev, phoneBatteryPercent: next }));
      if (cur > 5 && next <= 5 && next > 0) {
        addFeedMessage('🪫 PHONE AT 5% BATTERY! Charge phone on a table at home or use a Power Bank!');
      } else if (cur > 0 && next === 0) {
        soundEngine.playStarterDeadClick();
        addFeedMessage('🪫❌ PHONE BATTERY DEAD (0%): Charge phone on a table at home with light/solar/gen!');
        handleDamagePhonePart('battery', 12);
      }
    },
    [saveData.phoneBatteryPercent, saveData.phoneIssues, updateSave, addFeedMessage, handleDamagePhonePart]
  );

  const handleDropPhoneOnTable = useCallback(
    (tableKey?: string): boolean => {
      if (!isHome2DOpen) {
        addFeedMessage('🏠 Return home to charge your phone on a table.');
        return false;
      }
      const chosenTable = tableKey || saveData.phoneTableKey || 'starter_side_table';
      const issues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      const willCharge = !issues.chargingPort && homePowerSummary.effectivePowerOn;
      updateSave({
        phoneLeftAtHome: true,
        phoneChargingOnTable: true,
        phoneTableKey: chosenTable,
      });
      soundEngine.playCoin();
      if (issues.chargingPort) {
        addFeedMessage('🔌⚠️ Phone placed on table, but Charging Port is damaged! Replace the Charging Port to charge.');
      } else if (willCharge) {
        addFeedMessage('📱🔌 Phone charging on table! Remember to pick it up before leaving home.');
      } else {
        addFeedMessage('📱 Phone plugged in on table (waiting for NEPA/Generator/Solar light to charge).');
      }
      return true;
    },
    [isHome2DOpen, saveData.phoneTableKey, saveData.phoneIssues, homePowerSummary.effectivePowerOn, updateSave, addFeedMessage]
  );

  const handlePickUpPhoneFromTable = useCallback((): boolean => {
    if (!isHome2DOpen) {
      addFeedMessage('📵 Your phone is at home charging on the table! Go home to pick it up.');
      return false;
    }
    updateSave({
      phoneLeftAtHome: false,
      phoneChargingOnTable: false,
    });
    soundEngine.playCoin();
    addFeedMessage(`📱 Picked up your phone (${Math.round(saveData.phoneBatteryPercent ?? 88)}%) and slipped it into your pocket.`);
    return true;
  }, [isHome2DOpen, saveData.phoneBatteryPercent, updateSave, addFeedMessage]);

  const openPhoneWithCheck = useCallback(
    (initialApp?: PhoneApp): boolean => {
      if (!isHome2DOpen && saveData.phoneLeftAtHome) {
        soundEngine.playStarterDeadClick();
        addFeedMessage('📵 You left your phone charging on the table at home! Return home to pick it up.');
        return false;
      }
      if (isHome2DOpen && saveData.phoneLeftAtHome) {
        updateSave({ phoneLeftAtHome: false, phoneChargingOnTable: false });
        addFeedMessage('📱 Picked up your phone from the table.');
      }
      if (initialApp) setPhoneInitialApp(initialApp);
      setIsPhoneOpen(true);
      return true;
    },
    [isHome2DOpen, saveData.phoneLeftAtHome, updateSave, addFeedMessage]
  );

  const handleChargePhone = useCallback((): boolean => {
    const issues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
    if (issues.chargingPort) {
      soundEngine.playStarterDeadClick();
      addFeedMessage('🔌⚠️ CHARGING PORT BROKEN! Learn Phone Repair (₦800k) or replace Charging Port at Computer Village.');
      return false;
    }
    if (!saveData.phoneLeftAtHome || !saveData.phoneChargingOnTable) {
      if (isHome2DOpen) {
        return handleDropPhoneOnTable();
      }
      soundEngine.playStarterDeadClick();
      addFeedMessage('📱 Charge your phone on a table inside your house, or use a Power Bank!');
      return false;
    }
    const canCharge = homePowerSummary.effectivePowerOn || Boolean(saveData.hasPortableSolarGen);
    if (!canCharge) {
      soundEngine.playStarterDeadClick();
      addFeedMessage('🌑 No Power! Wait for UP NEPA, start Generator, install Solar, or use a Power Bank.');
      return false;
    }
    const cap = issues.battery ? 55 : 100;
    const cur = saveData.phoneBatteryPercent ?? 88;
    const next = Math.min(cap, Math.max(cur, cur + 15));
    updateSave({ phoneBatteryPercent: next });
    setGameState((prev) => ({ ...prev, phoneBatteryPercent: next }));
    soundEngine.playCoin();
    addFeedMessage(
      issues.battery && next >= 55
        ? '🔋 Phone charged to 55% (Faulty Battery cap — replace Battery for 100%!).'
        : `🔌⚡ Phone charging on table (${next}%)!`
    );
    return true;
  }, [
    saveData.phoneIssues,
    saveData.phoneLeftAtHome,
    saveData.phoneChargingOnTable,
    saveData.hasPortableSolarGen,
    saveData.phoneBatteryPercent,
    isHome2DOpen,
    homePowerSummary.effectivePowerOn,
    handleDropPhoneOnTable,
    updateSave,
    addFeedMessage,
  ]);

  const handleBuyPowerBank = useCallback((): boolean => {
    if (saveData.hasPowerBank || gameStateRef.current.hasPowerBank) {
      if ((saveData.powerBankPercent ?? 0) >= 95) {
        addFeedMessage('🔋 Your 20,000mAh Power Bank is already charged!');
        return false;
      }
    }
    const cost = POWER_BANK_PRICE;
    if (walletNaira + bankBalanceNaira < cost) {
      addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} (Cash or Bank) to buy a 20,000mAh Power Bank!`);
      return false;
    }
    const fromWallet = Math.min(walletNaira, cost);
    const fromBank = cost - fromWallet;
    const nextWallet = walletNaira - fromWallet;
    const nextBank = bankBalanceNaira - fromBank;
    updateSave({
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
    soundEngine.playUpgradeChime();
    addFeedMessage('🔋 BOUGHT 20,000mAh POWER BANK (100%): Recharge your phone anytime during NEPA blackouts!');
    return true;
  }, [saveData.hasPowerBank, saveData.powerBankPercent, walletNaira, bankBalanceNaira, updateSave, addFeedMessage]);

  const handleUsePowerBank = useCallback((): boolean => {
    if (!isHome2DOpen && saveData.phoneLeftAtHome) {
      addFeedMessage('📵 Your phone is on the table at home!');
      return false;
    }
    const issues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
    if (issues.chargingPort) {
      soundEngine.playStarterDeadClick();
      addFeedMessage('🔌⚠️ Phone Charging Port is damaged — even the Power Bank cable will not connect until repaired!');
      return false;
    }
    const owned = Boolean(saveData.hasPowerBank ?? gameStateRef.current.hasPowerBank);
    const pbPct = saveData.powerBankPercent ?? gameStateRef.current.powerBankPercent ?? 0;
    const phonePct = saveData.phoneBatteryPercent ?? gameStateRef.current.phoneBatteryPercent ?? 88;
    if (!owned) {
      addFeedMessage('🔋 No Power Bank owned yet! Buy one for ₦15,000 in Phone or at BokuAA Store.');
      return false;
    }
    if (pbPct <= 2) {
      addFeedMessage('🪫 Power Bank is empty (0%)!');
      return false;
    }
    const cap = issues.battery ? 55 : 100;
    if (phonePct >= cap - 1) {
      addFeedMessage(issues.battery ? '🔋 Battery capped at 55% due to battery wear!' : '📱 Phone battery is already full!');
      return false;
    }
    const needed = cap - phonePct;
    const transfer = Math.min(pbPct, needed);
    const nextPhone = Math.min(cap, phonePct + transfer);
    const nextPb = Math.max(0, pbPct - transfer);
    updateSave({ phoneBatteryPercent: nextPhone, powerBankPercent: nextPb });
    setGameState((prev) => ({ ...prev, phoneBatteryPercent: nextPhone, powerBankPercent: nextPb }));
    soundEngine.playCoin();
    addFeedMessage(`🔋⚡ POWER BANK BOOST: Phone charged to ${nextPhone}% (${nextPb}% left in Power Bank)!`);
    return true;
  }, [isHome2DOpen, saveData.phoneLeftAtHome, saveData.phoneIssues, saveData.hasPowerBank, saveData.powerBankPercent, saveData.phoneBatteryPercent, updateSave, addFeedMessage]);

  const handleCollectNeighborPhoneTip = useCallback((): boolean => {
    if (homePowerSummary.solarTier < 1 || !homePowerSummary.solarPoweredNow || homePowerSummary.gridOnlineNow) {
      addFeedMessage('☀️ Neighbor phone-charging tips trigger during NEPA blackouts when your Solar is ON!');
      return false;
    }
    const hourBlock = Math.floor((saveData.worldMinutes ?? 480) / 120);
    const tipKey = `${saveData.dayNumber || 1}-${hourBlock}`;
    if (lastNeighborTipBlockKey === tipKey) {
      addFeedMessage('🔌 Neighbors just finished charging — next blackout crowd arrives in ~2h!');
      return false;
    }
    const tipAmt = 500;
    const nextWallet = (saveData.walletNaira || 0) + tipAmt;
    setLastNeighborTipBlockKey(tipKey);
    updateSave({ walletNaira: nextWallet });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      needs: { ...prev.needs, social: Math.min(100, (prev.needs?.social ?? 80) + 6) },
    }));
    soundEngine.playCoin();
    addFeedMessage('🔌💵 NEIGHBOR CHARGING TIP: Charged a neighbor’s phone during NEPA blackout (+₦500 Cash)!');
    return true;
  }, [
    homePowerSummary.solarTier,
    homePowerSummary.solarPoweredNow,
    homePowerSummary.gridOnlineNow,
    saveData.worldMinutes,
    saveData.dayNumber,
    saveData.walletNaira,
    lastNeighborTipBlockKey,
    updateSave,
    addFeedMessage,
  ]);

  // Dynamic NEPA Power Schedule audio/feed transition cues + indoor generator loop
  useEffect(() => {
    if (showSplash || activeSlotId === null) {
      prevGridOnlineRef.current = homePowerSummary.gridOnlineNow;
      prevEffectivePowerRef.current = homePowerSummary.effectivePowerOn;
      soundEngine.stopHomeGeneratorHum();
      return;
    }
    const wasGridOnline = prevGridOnlineRef.current;
    const isGridOnline = homePowerSummary.gridOnlineNow;
    const wasPowerOn = prevEffectivePowerRef.current;
    const isPowerOn = homePowerSummary.effectivePowerOn;

    if (!wasGridOnline && isGridOnline) {
      soundEngine.playUpNepaCheer();
      addFeedMessage('⚡📣 "UP NEPA!!" Neighborhood cheers — grid power restored & ceiling fans spinning!');
    } else if (wasPowerOn && !isPowerOn) {
      soundEngine.playNepaBlackoutClick();
      if (isHome2DOpen) {
        soundEngine.playMosquitoBuzz();
      }
      addFeedMessage('🌑⚡ "NEPA TOOK LIGHT!" Blackout hit your district — start generator or use Solar!');
    }
    prevGridOnlineRef.current = isGridOnline;
    prevEffectivePowerRef.current = isPowerOn;
  }, [
    showSplash,
    activeSlotId,
    homePowerSummary.gridOnlineNow,
    homePowerSummary.effectivePowerOn,
    isHome2DOpen,
    addFeedMessage,
  ]);

  useEffect(() => {
    if (isHome2DOpen && homePowerSummary.generatorPoweredNow && !homePowerSummary.solarPoweredNow) {
      soundEngine.startHomeGeneratorHum(saveData.generatorModel === 'SOUNDPROOF_5KVA');
    } else {
      soundEngine.stopHomeGeneratorHum();
    }
    return () => {
      soundEngine.stopHomeGeneratorHum();
    };
  }, [
    isHome2DOpen,
    homePowerSummary.generatorPoweredNow,
    homePowerSummary.solarPoweredNow,
    saveData.generatorModel,
  ]);

  const handleRefuelHomeGenerator = useCallback(
    (jerrycanId?: string): boolean => {
      const hasGen = Boolean(saveData.hasGenerator ?? gameStateRef.current.house.hasGenerator);
      if (!hasGen) {
        addFeedMessage('🔌 Buy a Home Generator first before pouring Jerrycan fuel into it!');
        return false;
      }
      const genModel: HomeGeneratorModelId =
        saveData.generatorModel || gameStateRef.current.house.generatorModel || 'BETTER_PASS';
      const genCap =
        saveData.generatorFuelCapacityLiters ??
        gameStateRef.current.house.generatorFuelCapacityLiters ??
        HOME_GENERATOR_MODELS[genModel].tankCapacityLiters;
      const curFuel = saveData.generatorFuelLiters ?? gameStateRef.current.house.generatorFuelLiters ?? 0;
      const spaceLiters = Math.max(0, Number((genCap - curFuel).toFixed(2)));
      if (spaceLiters <= 0.08) {
        addFeedMessage(`🔌 Home Generator tank is already full (${genCap}L / ${litersToGallons(genCap).toFixed(1)} gal)!`);
        return false;
      }
      const cans = saveData.jerrycans || gameStateRef.current.jerrycans || [];
      const chosen =
        (jerrycanId ? cans.find((j) => j.id === jerrycanId && j.filledLiters > 0.1) : null) ||
        cans.find((j) => j.filledLiters > 0.1);
      if (!chosen) {
        addFeedMessage('🛢️ No filled Petrol Jerrycan found! Fill a Jerrycan at any Petrol Station or black-market hawker.');
        return false;
      }
      const pourLiters = Math.min(chosen.filledLiters, spaceLiters);
      const nextGenFuel = Math.min(genCap, Number((curFuel + pourLiters).toFixed(2)));
      const nextJcs = cans.map((jc) =>
        jc.id === chosen.id
          ? { ...jc, filledLiters: Math.max(0, Number((jc.filledLiters - pourLiters).toFixed(1))) }
          : jc
      );
      updateSave({
        jerrycans: nextJcs,
        generatorFuelLiters: nextGenFuel,
      });
      setGameState((prev) => ({
        ...prev,
        jerrycans: nextJcs,
        house: {
          ...prev.house,
          generatorFuelLiters: nextGenFuel,
        },
      }));
      soundEngine.playSplash();
      soundEngine.playCoin();
      addFeedMessage(
        `⛽ GENERATOR REFUELED: Poured +${pourLiters.toFixed(1)}L (${litersToGallons(pourLiters).toFixed(2)} gal) from ${chosen.label} · Tank now ${nextGenFuel.toFixed(1)}/${genCap}L!`
      );
      return true;
    },
    [
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelCapacityLiters,
      saveData.generatorFuelLiters,
      saveData.jerrycans,
      updateSave,
      addFeedMessage,
    ]
  );

  // Rent another house via Eko Homes & Tenancy Agency (855m, ₦10,000 agency fee)
  const handleRentHouseViaAgency = useCallback(
    (houseId: string, payFrom: 'WALLET' | 'BANK'): boolean => {
      const loc = PLAYER_HOUSE_LOCATIONS.find((h) => h.houseId === houseId);
      const tier = HOUSE_TIERS.find((t) => t.id === houseId);
      if (!loc || !tier) return false;
      if (loc.tierIndex === (saveData.homeTierIndex ?? 0)) {
        addFeedMessage(`🏠 You already live in ${tier.title} (${tier.location})!`);
        return false;
      }

      const fee = HOUSING_AGENCY_FEE_NAIRA;
      const available = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (available < fee) {
        addFeedMessage(
          `❌ Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} balance for the ₦${fee.toLocaleString()} agency fee!`
        );
        return false;
      }

      const nextWallet = payFrom === 'WALLET' ? walletNaira - fee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - fee : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextDueDay = currentDay + MONTHLY_BILL_CYCLE_DAYS;
      const nextHouse = buildHouseFromTierIndex(loc.tierIndex, saveData.nepaBillDue ?? 0, {
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: saveData.generatorFuelLiters,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: saveData.generatorOn,
      });

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        homeTierIndex: loc.tierIndex,
        activeHouseId: loc.houseId,
        unlockedHouses: [loc.houseId],
        rentDue: 0,
        rentInterestTotalNaira: 0,
        lastRentInterestDay: nextDueDay,
        nextRentDueDay: nextDueDay,
      });

      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        house: nextHouse,
        rentDue: 0,
        rentInterestTotalNaira: 0,
        lastRentInterestDay: nextDueDay,
        nextRentDueDay: nextDueDay,
      }));

      soundEngine.playUpgradeChime();
      soundEngine.playCoin();
      addFeedMessage(
        `🏠 NEW RESIDENCE SECURED: Paid ₦${fee.toLocaleString()} agency fee & moved into ${tier.title} at ${loc.z}m (${tier.location})! Next rent payment date: ${formatGameDate(nextDueDay, 'full')}.`
      );
      return true;
    },
    [
      saveData.homeTierIndex,
      saveData.dayNumber,
      saveData.nepaBillDue,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  // Lagos State Civil Registry, Licensing & Passport Office (800m Alausa)
  const handleRegisterCivilDocument = useCallback(
    (
      docType: CivilRegistryDocType,
      validityYears: DocumentValidityYears | null,
      feeNaira: number,
      payFrom: 'WALLET' | 'BANK'
    ): boolean => {
      const cleanFee = Math.max(0, Math.round(feeNaira));
      const available = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (available < cleanFee) {
        addFeedMessage(
          `❌ Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} balance (need ₦${cleanFee.toLocaleString()})!`
        );
        return false;
      }

      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const existingRegistry = saveData.civilRegistry || {
        birthCertificate: null,
        nin: null,
        driverLicense: null,
        internationalPassport: null,
        islandWorkPass: null,
      };

      const nextWallet = payFrom === 'WALLET' ? walletNaira - cleanFee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - cleanFee : bankBalanceNaira;

      const randomDigits = (len: number) =>
        Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');

      let nextRegistry = { ...existingRegistry };
      let docTitle = 'Civil Document';
      let idNumber = '';
      let expiresDay: number | null = null;

      if (docType === 'BIRTH_CERTIFICATE') {
        if (existingRegistry.birthCertificate) {
          addFeedMessage('📜 Your Birth Certificate is already registered permanently!');
          return false;
        }
        idNumber = `LAG-BC-${randomDigits(7)}`;
        const doc: CivilRegistryDocument = {
          idNumber,
          issuedDay: currentDay,
          validityYears: null,
          expiresDay: null,
        };
        nextRegistry.birthCertificate = doc;
        docTitle = 'Birth Certificate';
      } else if (docType === 'NIN') {
        if (existingRegistry.nin) {
          addFeedMessage('🪪 Your NIN is permanent and never needs renewal!');
          return false;
        }
        idNumber = randomDigits(11);
        const doc: CivilRegistryDocument = {
          idNumber,
          issuedDay: currentDay,
          validityYears: null,
          expiresDay: null,
        };
        nextRegistry.nin = doc;
        docTitle = 'NIN (Lifetime ID)';
      } else if (docType === 'DRIVER_LICENSE') {
        const yrs: DocumentValidityYears = validityYears === 5 ? 5 : 3;
        const existing = existingRegistry.driverLicense;
        const baseDay =
          existing && existing.expiresDay && existing.expiresDay > currentDay
            ? existing.expiresDay
            : currentDay;
        expiresDay = baseDay + yrs * 365;
        idNumber = existing?.idNumber || `LAG-${randomDigits(5)}-FRSC`;
        const doc: CivilRegistryDocument = {
          idNumber,
          issuedDay: currentDay,
          validityYears: yrs,
          expiresDay,
        };
        nextRegistry.driverLicense = doc;
        docTitle = `Driver's License (${yrs} Yrs)`;
      } else if (docType === 'INTERNATIONAL_PASSPORT') {
        const yrs: DocumentValidityYears = validityYears === 5 ? 5 : 3;
        const existing = existingRegistry.internationalPassport;
        const baseDay =
          existing && existing.expiresDay && existing.expiresDay > currentDay
            ? existing.expiresDay
            : currentDay;
        expiresDay = baseDay + yrs * 365;
        idNumber = existing?.idNumber || `A0${randomDigits(7)}`;
        const doc: CivilRegistryDocument = {
          idNumber,
          issuedDay: currentDay,
          validityYears: yrs,
          expiresDay,
        };
        nextRegistry.internationalPassport = doc;
        docTitle = `International Passport (${yrs} Yrs)`;
      } else if (docType === 'ISLAND_WORK_PASS') {
        const yrs: DocumentValidityYears = 1;
        const existing = existingRegistry.islandWorkPass;
        const baseDay =
          existing && existing.expiresDay && existing.expiresDay > currentDay
            ? existing.expiresDay
            : currentDay;
        expiresDay = baseDay + yrs * 365;
        idNumber = existing?.idNumber || `LAG-IWP-${randomDigits(6)}`;
        const doc: CivilRegistryDocument = {
          idNumber,
          issuedDay: currentDay,
          validityYears: yrs,
          expiresDay,
        };
        nextRegistry.islandWorkPass = doc;
        docTitle = 'Lagos Island Work Pass (1 Yr)';
      }

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        civilRegistry: nextRegistry,
      });

      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
      }));

      appendFinanceLog({
        title: `Civil Registry: ${docTitle}`,
        amount: cleanFee,
        kind: 'DEBIT',
        category: 'CIVIL_REGISTRY',
      });

      soundEngine.playUpgradeChime();
      soundEngine.playCoin();
      addFeedMessage(
        expiresDay === null
          ? `🪪 ${docTitle.toUpperCase()} ISSUED (${idNumber})! Permanent record — no renewal needed.`
          : `🪪 ${docTitle.toUpperCase()} ISSUED (${idNumber})! Valid until ${formatGameDate(expiresDay, 'short')}.`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.civilRegistry,
      gameState.dayNumber,
      updateSave,
      appendFinanceLog,
      addFeedMessage,
    ]
  );

  const handlePeerTipFromBank = useCallback(
    (amountNaira: number, targetName: string): boolean => {
      const clean = Math.max(100, Math.round(amountNaira));
      if (bankBalanceNaira < clean) {
        addFeedMessage(`❌ Insufficient bank balance to tip ${targetName} ₦${clean.toLocaleString()}!`);
        return false;
      }
      const nextBank = bankBalanceNaira - clean;
      updateSave({ bankBalanceNaira: nextBank });
      setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      soundEngine.playCoin();
      addFeedMessage(`💵 STREET CONNECT: Sent ₦${clean.toLocaleString()} dash to ${targetName}!`);
      return true;
    },
    [bankBalanceNaira, updateSave, addFeedMessage]
  );

  const isOverlayBlockingCall =
    isBankModalOpen ||
    isHome2DOpen ||
    isInventoryOpen ||
    isMapOpen ||
    isPhoneOpen ||
    isConductorModalOpen ||
    isKoloOpen ||
    isAjoOpen ||
    isDealershipOpen ||
    isHotel2DOpen !== null ||
    showDanfoOfferModal ||
    showWireMuilox10kCall ||
    pendingNewSlotId !== null ||
    storyCutsceneMode !== null;

  // Trigger Brother Chinedu's incoming call strictly once BANK BALANCE reaches ₦200,000
  useEffect(() => {
    if (
      activeSlotId !== null &&
      saveData.tutorialDriveCompleted &&
      bankBalanceNaira >= 200000 &&
      !saveData.danfoOfferUnlocked &&
      !saveData.danfoDealAccepted &&
      !isOverlayBlockingCall &&
      !showIncoming200kCall &&
      !dismissed200kCallThisSession
    ) {
      setShowIncoming200kCall(true);
    }
  }, [
    activeSlotId,
    saveData.tutorialDriveCompleted,
    bankBalanceNaira,
    saveData.danfoOfferUnlocked,
    saveData.danfoDealAccepted,
    isOverlayBlockingCall,
    showIncoming200kCall,
    dismissed200kCallThisSession,
  ]);

  const handleMarkMessageRead = useCallback(
    (msgId: string) => {
      if (!msgId) return;
      const prevRead = saveData.readMessageIds || [];
      if (!prevRead.includes(msgId)) {
        updateSave({ readMessageIds: [...prevRead, msgId] });
      }
      setGameState((prev) => ({
        ...prev,
        messages: (prev.messages || []).map((m) =>
          m.id === msgId ? { ...m, unread: false, isRead: true } : m
        ),
      }));
    },
    [saveData.readMessageIds, updateSave]
  );

  const unlockDanfoOfferAndMessage = useCallback(
    (openModalNow: boolean) => {
      updateSave({ danfoOfferUnlocked: true });
      const alreadyRead = (saveData.readMessageIds || []).includes('msg-chinedu-danfo-offer');
      setGameState((prev) => {
        const alreadyHasOffer = prev.messages?.some((m) => m.id === 'msg-chinedu-danfo-offer');
        if (alreadyHasOffer) return prev;
        return {
          ...prev,
          messages: [
            {
              id: 'msg-chinedu-danfo-offer',
              sender: 'Brother Chinedu (Park Chairman)',
              avatar: '🚌',
              preview: '₦200k Bank Goal Hit — Rustic Danfo Deal Ready!',
              fullText:
                `Guy, your Bank Balance just hit ₦200,000! Drop ₦${DANFO_DOWN_PAYMENT_NAIRA.toLocaleString()} down payment from your Bank Account now and finish your current Keke trip & go Home — I go park the Rustic Danfo (worth ₦${DANFO_TOTAL_PRICE_NAIRA.toLocaleString()}) straight at the Bus Stop for you! Balance is ₦${DANFO_LOAN_REMAINING_NAIRA.toLocaleString()} at ₦${DANFO_WEEKLY_INSTALLMENT_NAIRA.toLocaleString()}/week. You fit even rent out your old Keke for ₦10,000/week!`,
              timestamp: 'Just now',
              unread: !alreadyRead,
              isRead: alreadyRead,
              actionRequired: 'DANFO_OFFER',
              costNaira: DANFO_DOWN_PAYMENT_NAIRA,
              createdDay: saveData.dayNumber || 1,
              expiresDay: (saveData.dayNumber || 1) + PHONE_MESSAGE_EXPIRY_DAYS,
            },
            ...(prev.messages || []),
          ],
        };
      });
      if (openModalNow) {
        soundEngine.playUpgradeChime();
        addFeedMessage('📞 BROTHER CHINEDU: Bank balance hit ₦200k! Accept his Rustic Danfo deal — after your Keke trip & going Home, it spawns at the Bus Stop!');
        setShowDanfoOfferModal(true);
      }
      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: 'milestone-200k',
          category: 'PLAYER SPOTLIGHT',
          statusBadge: 'SPOTTED',
          location: 'Lagos Motor Park',
          title: 'Hustler driver crosses ₦200K in Bank — Brother Chinedu calls with Danfo keys!',
          content:
            'Word around the park says a gritty Keke rider just stacked ₦200,000 inside their Eko Zenith Bank account. Chairman Chinedu wasted zero time offering a Rustic Danfo Work & Pay deal.',
          comments: [
            { user: '@eko_sharp_guy', text: 'From Keke Maruwa straight to Danfo boss! Real Lagos hustle!' },
            { user: '@rasaki_agbero', text: 'I don book front seat as conductor already!' },
          ],
          baseLikes: 3420,
        },
        300000
      );
    },
    [saveData.readMessageIds, updateSave, addFeedMessage]
  );

  // Inject weekly installment reminder message when payment day arrives
  useEffect(() => {
    if (
      activeSlotId !== null &&
      saveData.danfoDealAccepted &&
      !saveData.danfoPaidOff &&
      (saveData.danfoLoanBalanceNaira ?? 0) > 0 &&
      (saveData.dayNumber || 1) >= (saveData.danfoNextPaymentDay || 999)
    ) {
      const dueDay = saveData.danfoNextPaymentDay || 1;
      const dueAmt = Math.min(
        saveData.danfoWeeklyInstallmentNaira || 50000,
        saveData.danfoLoanBalanceNaira || 0
      );
      const msgId = `msg-chinedu-weekly-due-${dueDay}`;
      const alreadyRead = (saveData.readMessageIds || []).includes(msgId);
      setGameState((prev) => {
        if (prev.messages?.some((m) => m.id === msgId)) return prev;
        return {
          ...prev,
          messages: [
            {
              id: msgId,
              sender: 'Brother Chinedu (Park Chairman)',
              avatar: '🚌',
              preview: `Weekly Danfo Payment Due (₦${dueAmt.toLocaleString()})`,
              fullText: `${formatGameDate(saveData.dayNumber || 1, 'full')} update: Your weekly Work & Pay installment of ₦${dueAmt.toLocaleString()} for the Rustic Danfo is due. Balance left: ₦${(saveData.danfoLoanBalanceNaira || 0).toLocaleString()}. Pay promptly so park boys no lock your Danfo keys!`,
              timestamp: formatGameDate(saveData.dayNumber || 1, 'short'),
              unread: !alreadyRead,
              isRead: alreadyRead,
              actionRequired: 'DANFO_WEEKLY_PAY',
              costNaira: dueAmt,
              createdDay: saveData.dayNumber || 1,
              expiresDay: (saveData.dayNumber || 1) + PHONE_MESSAGE_EXPIRY_DAYS,
            },
            ...(prev.messages || []),
          ],
        };
      });
    }
  }, [
    activeSlotId,
    saveData.danfoDealAccepted,
    saveData.danfoPaidOff,
    saveData.danfoLoanBalanceNaira,
    saveData.danfoWeeklyInstallmentNaira,
    saveData.danfoNextPaymentDay,
    saveData.dayNumber,
    saveData.readMessageIds,
  ]);

  // Accept Brother Chinedu's ₦7,000,000 (₦200k Bank down + ₦6,800,000 remaining) Rustic Danfo deal
  // Spawns at the Bus Stop strictly AFTER player finishes their current Keke trip and goes Home!
  const handleAcceptFriendDanfoOffer = useCallback((): boolean => {
    if (saveData.danfoDealAccepted) return false;
    const downPayment = DANFO_DOWN_PAYMENT_NAIRA;
    if (bankBalanceNaira < downPayment) {
      addFeedMessage(
        `🏦 Need ₦${downPayment.toLocaleString()} inside your Bank Account for the Rustic Danfo deposit (Current Bank: ₦${bankBalanceNaira.toLocaleString()}). Deposit cash at POS or Bank Hall first!`
      );
      return false;
    }
    const nextBank = bankBalanceNaira - downPayment;
    const nextPayDay = (saveData.dayNumber || 1) + 7;
    const nextRead = Array.from(
      new Set([...(saveData.readMessageIds || []), 'msg-chinedu-danfo-offer'])
    );
    const downLog: FinanceLogEntry = {
      id: `fin-danfo-down-${Date.now()}`,
      title: 'Rustic Danfo Deposit (Brother Chinedu)',
      amount: downPayment,
      kind: 'DEBIT',
      category: 'VEHICLE',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: saveData.dayNumber || 1,
    };
    const nextLogs = [downLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

    updateSave({
      bankBalanceNaira: nextBank,
      danfoOfferUnlocked: true,
      danfoDealAccepted: true,
      danfoPendingHomeSpawn: true,
      danfoSpawnedAtBusStop: false,
      danfoLoanBalanceNaira: DANFO_LOAN_REMAINING_NAIRA,
      danfoWeeklyInstallmentNaira: DANFO_WEEKLY_INSTALLMENT_NAIRA,
      danfoNextPaymentDay: nextPayDay,
      danfoWeeksPaid: 0,
      danfoPaidOff: false,
      readMessageIds: nextRead,
      financeLogs: nextLogs,
    });

    setGameState((prev) => ({
      ...prev,
      bankBalanceNaira: nextBank,
      financeLogs: nextLogs,
      messages: (prev.messages || []).map((m) =>
        m.id === 'msg-chinedu-danfo-offer'
          ? { ...m, unread: false, isRead: true, actionRequired: undefined }
          : m
      ),
    }));

    soundEngine.playUpgradeChime();
    setShowDanfoOfferModal(false);
    addFeedMessage(
      `✅ DANFO DEAL LOCKED (₦${downPayment.toLocaleString()} paid from Bank)! Finish your Keke trip and head Home — Brother Chinedu will park your Rustic Danfo at the Bus Stop!`
    );
    return true;
  }, [
    saveData.danfoDealAccepted,
    saveData.dayNumber,
    saveData.readMessageIds,
    saveData.financeLogs,
    bankBalanceNaira,
    updateSave,
    addFeedMessage,
  ]);

  // Pay weekly ₦50,000 minimum or extra/custom amount from Bank App on Brother Chinedu's ₦7,000,000 Rustic Danfo
  const handlePayDanfoWeeklyInstallment = useCallback(
    (customAmountNaira?: number, source: 'ANY' | 'BANK' = 'ANY'): boolean => {
      const remaining = saveData.danfoLoanBalanceNaira ?? 0;
      if (!saveData.danfoDealAccepted || saveData.danfoPaidOff || remaining <= 0) {
        return false;
      }
      const weeklyMin = saveData.danfoWeeklyInstallmentNaira || DANFO_WEEKLY_INSTALLMENT_NAIRA;
      const requested =
        typeof customAmountNaira === 'number' && customAmountNaira > 0
          ? Math.round(customAmountNaira)
          : weeklyMin;
      const due = Math.min(remaining, Math.max(1000, requested));

      if (source === 'BANK') {
        if (bankBalanceNaira < due) {
          addFeedMessage(
            `❌ Insufficient Bank Balance! Need ₦${due.toLocaleString()} in your Bank account (available: ₦${bankBalanceNaira.toLocaleString()}).`
          );
          return false;
        }
      } else if (totalSavingsNaira < due) {
        addFeedMessage(
          `⚠️ Need ₦${due.toLocaleString()} (Wallet + Bank) to pay toward your Danfo balance!`
        );
        return false;
      }

      const fromBank = source === 'BANK' ? due : Math.min(bankBalanceNaira, due);
      const fromWallet = source === 'BANK' ? 0 : due - fromBank;
      const nextBank = bankBalanceNaira - fromBank;
      const nextWallet = Math.max(0, walletNaira - fromWallet);
      const nextBal = Math.max(0, remaining - due);
      const isPaidOff = nextBal === 0;
      const coversWeeklyInstallment = due >= Math.min(weeklyMin, remaining) || isPaidOff;
      const computedWeeks = Math.max(
        (saveData.danfoWeeksPaid || 0) + (coversWeeklyInstallment ? 1 : 0),
        Math.floor((DANFO_LOAN_REMAINING_NAIRA - nextBal) / weeklyMin)
      );
      const currentDay = saveData.dayNumber || 1;
      const nextPayDay = isPaidOff
        ? 0
        : coversWeeklyInstallment
        ? Math.max((saveData.danfoNextPaymentDay || currentDay) + 7, currentDay + 7)
        : saveData.danfoNextPaymentDay || currentDay + 7;

      const loanLog: FinanceLogEntry = {
        id: `fin-loan-${Date.now()}`,
        title: 'Rustic Danfo Loan Payment',
        amount: due,
        kind: 'DEBIT',
        category: 'LOAN',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [loanLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        danfoLoanBalanceNaira: nextBal,
        danfoWeeksPaid: computedWeeks,
        danfoNextPaymentDay: nextPayDay,
        danfoPaidOff: isPaidOff,
        financeLogs: nextLogs,
      });

      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
        messages: (prev.messages || []).map((m) =>
          m.actionRequired === 'DANFO_WEEKLY_PAY' && coversWeeklyInstallment
            ? { ...m, unread: false, isRead: true, actionRequired: undefined }
            : m
        ),
      }));

      soundEngine.playBankTellerStamp();
      soundEngine.playCoin();
      addFeedMessage(
        isPaidOff
          ? `🎉 DANFO PAID IN FULL (₦7,000,000)! You cleared the entire Rustic Danfo loan — the bus is 100% yours!`
          : `✅ DANFO PAYMENT ₦${due.toLocaleString()} (${source === 'BANK' ? 'Bank App' : 'Cash/Bank'})! Remaining balance: ₦${nextBal.toLocaleString()} · Next weekly due: ${formatGameDate(nextPayDay, 'short')}.`
      );
      return true;
    },
    [
      saveData.danfoLoanBalanceNaira,
      saveData.danfoDealAccepted,
      saveData.danfoPaidOff,
      saveData.danfoWeeklyInstallmentNaira,
      saveData.danfoWeeksPaid,
      saveData.danfoNextPaymentDay,
      saveData.dayNumber,
      totalSavingsNaira,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  // Switch between owned vehicles in Garage
  const hiredContracts: HiredBusContract[] =
    saveData.hiredVehicles || (saveData.hiredOutBus ? [saveData.hiredOutBus] : []);

  const handleSelectVehicle = useCallback(
    (vId: BusModelId) => {
      const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
      if (!owned.includes(vId)) {
        addFeedMessage('🔒 You can only switch to vehicles you own.');
        return;
      }
      if (vId === 'RUSTIC_VAN' && isDanfoOverdue) {
        addFeedMessage(
          '🔒 OVERDUE WEEKLY PAYMENT: Pay your ₦50,000 weekly installment to unlock the Rustic Danfo keys, or drive your Keke Maruwa!'
        );
        return;
      }
      const activeRental = hiredContracts.find((c) => c.vehicleId === vId);
      if (activeRental) {
        addFeedMessage(
          `🔑 ${activeRental.vehicleName} is currently rented out to ${activeRental.lesseeName} (₦${activeRental.weeklyRateNaira.toLocaleString()}/wk). Recall it in Out Drive app first!`
        );
        return;
      }
      const baseBus = BUS_PRESETS[vId] || BUS_PRESETS.KEKE_NAPEP;
      const nextBus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      nextBus.id = vId;
      nextBus.upgrades = { ...nextBus.upgrades, ...(saveData.busUpgrades || {}) };
      nextBus.durability = saveData.busDurability ?? 100;
      nextBus.passengers = [];
      const isKeke = isThreeWheelerId(vId) || nextBus.capacity <= 4;
      const spec = DEALERSHIP_VEHICLE_MAP[vId];
      const existingMaint = saveData.vehicleMaintenance || {};
      const hasMaint = Boolean(existingMaint[vId]);
      const nextMaintMap = hasMaint
        ? existingMaint
        : {
            ...existingMaint,
            [vId]: {
              lastServicedDay: saveData.dayNumber || 1,
              engineHealth: 100,
              engineKnocked: false,
              acWorking: Boolean(spec ? spec.hasAC : nextBus.hasAC),
              acCompressorHealth: Boolean(spec ? spec.hasAC : nextBus.hasAC) ? 100 : 0,
              isAccidented: false,
              damagedParts: [],
            },
          };

      updateSave({
        selectedBusId: vId,
        ...(!hasMaint ? { vehicleMaintenance: nextMaintMap } : {}),
        ...(vId === 'RUSTIC_VAN' ? { danfoSpawnedAtBusStop: false } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        bus: nextBus,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      soundEngine.playHorn(false);
      addFeedMessage(`🚘 GARAGE: Switched active ride to ${nextBus.name} (${nextBus.capacity} seats).`);
    },
    [
      saveData.ownedVehicles,
      isDanfoOverdue,
      hiredContracts,
      saveData.busUpgrades,
      saveData.busDurability,
      saveData.vehicleMaintenance,
      saveData.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleEquipVehicleFromDealership = useCallback(
    (vehicleId: string) => {
      handleSelectVehicle(vehicleId as BusModelId);
      setIsDealershipOpen(false);
    },
    [handleSelectVehicle]
  );

  const handlePurchaseVehicle = useCallback(
    (vehicle: {
      id: string;
      name: string;
      price: number;
      isAccidented?: boolean;
      damagedParts?: string[];
    }) => {
      if (walletNaira + bankBalanceNaira < vehicle.price) {
        addFeedMessage(
          `⚠️ Insufficient funds for ${vehicle.name} (Need ₦${vehicle.price.toLocaleString()} across Wallet + Bank).`
        );
        return;
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const fromBank = Math.min(bankBalanceNaira, vehicle.price);
      const fromWallet = vehicle.price - fromBank;
      const nextBank = bankBalanceNaira - fromBank;
      const nextWallet = Math.max(0, walletNaira - fromWallet);
      const nextOwned = Array.from(
        new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), vehicle.id])
      ) as BusModelId[];
      const targetId = (BUS_PRESETS[vehicle.id] ? vehicle.id : 'COROLLA_2007') as BusModelId;
      const baseBus = BUS_PRESETS[targetId] || BUS_PRESETS.COROLLA_2007;
      const nextBus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      nextBus.id = targetId;
      nextBus.upgrades = { ...nextBus.upgrades, ...(saveData.busUpgrades || {}) };
      const isAccidented = Boolean(vehicle.isAccidented);
      const damagedParts = isAccidented
        ? vehicle.damagedParts && vehicle.damagedParts.length > 0
          ? vehicle.damagedParts
          : ['ENGINE_BLOCK', 'RADIATOR', 'BUMPER_FRAME']
        : [];
      const initialMileageKm = isAccidented ? Math.round(62_000 + Math.random() * 58_000) : 0;
      nextBus.durability = isAccidented ? 55 : 100;
      nextBus.fuelPercent = isAccidented ? 35 : 100;
      nextBus.passengers = [];
      const isKeke = isThreeWheelerId(targetId) || nextBus.capacity <= 4;
      const spec = DEALERSHIP_VEHICLE_MAP[targetId];
      const nextMaintMap: Record<string, VehicleMaintenanceState> = {
        ...(saveData.vehicleMaintenance || {}),
        [targetId]: {
          lastServicedDay: currentDay,
          engineHealth: isAccidented ? 45 : 100,
          engineKnocked: false,
          acWorking: isAccidented ? false : Boolean(spec ? spec.hasAC : nextBus.hasAC),
          acCompressorHealth: isAccidented ? 20 : Boolean(spec ? spec.hasAC : nextBus.hasAC) ? 100 : 0,
          isAccidented,
          damagedParts,
          mileageKm: initialMileageKm,
          acquiredCostNaira: vehicle.price,
          wasRestoredAccidented: false,
          washShinePercent: isAccidented ? 45 : 100,
        },
      };

      const nextAccidentTasks: AccidentRepairTask[] = [...(saveData.accidentRepairTasks || [])];
      if (isAccidented) {
        nextAccidentTasks.unshift({
          id: `acctask-buy-${targetId}-${Date.now()}`,
          vehicleId: targetId,
          vehicleName: vehicle.name,
          missingParts: damagedParts,
          createdDay: currentDay,
          location: 'GARAGE',
          source: 'BOUGHT',
          mileageKm: initialMileageKm,
          costPaidNaira: vehicle.price,
          status: 'AWAITING_PARTS',
        });
      }

      const dealLog: FinanceLogEntry = {
        id: `fin-deal-${Date.now()}`,
        title: `Vehicle Purchase${isAccidented ? ' (Accidented Salvage)' : ''}: ${vehicle.name}`,
        amount: vehicle.price,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [dealLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const undergroundActiveVeh =
        saveData.wireStatus === 'ACCEPTED' ||
        Boolean(saveData.laptopOwned);
      let nextTraceVeh = saveData.efccTraceMeter ?? 0;
      let luxuryFlagMsg = '';
      if (undergroundActiveVeh && vehicle.price >= 8_000_000) {
        const coverNow = computeLegitCoverSummary({
          ownedBusinesses: saveData.ownedBusinesses,
          rentedCommercial: saveData.rentedCommercial,
          ownedExportBusinesses: saveData.ownedExportBusinesses,
          ownedProperties: saveData.ownedProperties,
          ownedVehiclesCount: nextOwned.length,
          hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
          hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
          isUberRegistered: Boolean(saveData.isUberRegistered),
          alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
        });
        if (coverNow.legitCoverScore < 25) {
          nextTraceVeh = Math.min(100, nextTraceVeh + 16);
          luxuryFlagMsg = ' ⚠️ LFCC Trace +16% (Flashy car purchase with weak legit business cover!)';
        }
      }

      const busKegGrant = appendBusKegIfBus(
        targetId,
        saveData.jerrycans || gameStateRef.current.jerrycans || []
      );
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedVehicles: nextOwned,
        selectedBusId: targetId,
        busDurability: nextBus.durability,
        vehicleMaintenance: nextMaintMap,
        accidentRepairTasks: nextAccidentTasks,
        financeLogs: nextLogs,
        ...(busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {}),
        ...(luxuryFlagMsg ? { efccTraceMeter: nextTraceVeh } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        bus: nextBus,
        financeLogs: nextLogs,
        ...(busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {}),
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      soundEngine.playUpgradeChime();
      const kegNote = busKegGrant.addedKeg ? ' (+ Free 25L Bus Fuel Keg in trunk!)' : '';
      if (isAccidented) {
        const partsText = damagedParts
          .map((pid) => AUTO_PART_IMPORT_MAP[pid]?.name || REPAIR_PART_MAP[pid]?.name || pid)
          .join(', ');
        addFeedMessage(
          `🚧 ACCIDENTED TASK CREATED: Bought ${vehicle.name} missing [${partsText}]. Buy parts locally at Mechanic OR import via Phone → Car Import & pick up at Apapa Port, then deliver to Mechanic for a 1-week rebuild!${kegNote}${luxuryFlagMsg}`
        );
      } else {
        addFeedMessage(
          `🚘 DEALERSHIP PURCHASE: Bought & equipped ${vehicle.name} (Rent rate: ₦${getVehicleWeeklyRentalRate(targetId).toLocaleString()}/wk)${targetId === 'COROLLA_2007' ? ' — open Out Drive app to register as an Out Drive Pro Driver!' : isElectricVehicleId(targetId) ? ' — Electric EV ready! Charge with Solar Gen or EV Solar Bay!' : '!'}${kegNote}${luxuryFlagMsg}`
        );
      }
    },
    [
      walletNaira,
      bankBalanceNaira,
      saveData.ownedVehicles,
      saveData.busUpgrades,
      saveData.dayNumber,
      saveData.vehicleMaintenance,
      saveData.accidentRepairTasks,
      saveData.financeLogs,
      saveData.jerrycans,
      saveData.wireStatus,
      saveData.laptopOwned,
      saveData.ownedBusinesses,
      saveData.rentedCommercial,
      saveData.ownedExportBusinesses,
      saveData.ownedProperties,
      saveData.hiredOutBus,
      saveData.solarPackageId,
      saveData.hasPortableSolarGen,
      saveData.isUberRegistered,
      saveData.alabaWholesaleRevenueTotal,
      saveData.efccTraceMeter,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellVehicle = useCallback(
    (vehicleId: string, payoutTarget: 'BANK' | 'WALLET' = 'BANK'): boolean => {
      if ((saveData.officeEmployees || []).length === 0) {
        addFeedMessage('👔 Hire at least 1 NPC staff member in Phone → MyBiz first — only your NPC staff can sell cars!');
        return false;
      }
      const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
      if (!owned.includes(vehicleId as BusModelId)) {
        addFeedMessage('⚠️ You do not own this vehicle.');
        return false;
      }
      const isRentedOut = hiredContracts.some((c) => c.vehicleId === vehicleId);
      const maint = (saveData.vehicleMaintenance || {})[vehicleId];
      const valuation = computeVehicleResaleValuation(vehicleId, maint, {
        isRentedOut,
        totalOwnedCount: owned.length,
      });
      if (!valuation.canSellNow) {
        addFeedMessage(`🔒 ${valuation.blockedReason || 'Vehicle cannot be sold right now.'}`);
        return false;
      }

      const nextOwned = owned.filter((id) => id !== vehicleId) as BusModelId[];
      if (nextOwned.length === 0) {
        addFeedMessage('🔒 Keep at least one vehicle in your fleet!');
        return false;
      }

      const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
      const vName = spec?.name || BUS_PRESETS[vehicleId]?.name || vehicleId;
      const salePrice = valuation.resalePriceNaira;
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + salePrice : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + salePrice : bankBalanceNaira;

      const nextMaintMap = { ...(saveData.vehicleMaintenance || {}) };
      delete nextMaintMap[vehicleId];

      const nextGarageStored = { ...(saveData.garageStoredVehicles || {}) };
      (Object.keys(nextGarageStored) as string[]).forEach((gid) => {
        if (nextGarageStored[gid] === vehicleId) {
          nextGarageStored[gid] = null;
        }
      });

      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const sellLog: FinanceLogEntry = {
        id: `fin-sell-${Date.now()}`,
        title: `Vehicle Resale (${valuation.conditionTag}): ${vName}`,
        amount: salePrice,
        kind: 'CREDIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [sellLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const sellingEquipped = (saveData.selectedBusId || gameStateRef.current.bus.id) === vehicleId;
      const fallbackId = nextOwned[0];
      let nextBusUpdate: Partial<GameState> = {
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      };
      if (sellingEquipped) {
        const baseBus = BUS_PRESETS[fallbackId] || BUS_PRESETS.KEKE_NAPEP;
        const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(baseBus));
        clonedBus.id = fallbackId;
        clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
        clonedBus.durability = 100;
        clonedBus.passengers = [];
        const isKekeFallback = isThreeWheelerId(fallbackId) || clonedBus.capacity <= 4;
        nextBusUpdate = {
          ...nextBusUpdate,
          bus: clonedBus,
          conductor: {
            ...gameStateRef.current.conductor,
            hasConductor: !isKekeFallback,
            name: isKekeFallback ? 'Solo Rider' : 'Rasaki Catch-It',
            nickname: isKekeFallback ? 'Owner-Rider' : 'Agbero Pro',
          },
        };
      }

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedVehicles: nextOwned,
        ...(sellingEquipped ? { selectedBusId: fallbackId, busDurability: 100 } : {}),
        vehicleMaintenance: nextMaintMap,
        garageStoredVehicles: nextGarageStored,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        ...nextBusUpdate,
      }));
      soundEngine.playCoin();
      const profitSign = valuation.estimatedProfitNaira >= 0 ? '+' : '-';
      addFeedMessage(
        `💰 VEHICLE SOLD (${valuation.conditionTag}): Sold ${vName} (${valuation.mileageKm.toFixed(1)} km) for ₦${salePrice.toLocaleString()} to ${payoutTarget === 'BANK' ? 'Bank' : 'Wallet'} (Net ${profitSign}₦${Math.abs(valuation.estimatedProfitNaira).toLocaleString()})!`
      );
      return true;
    },
    [
      saveData.ownedVehicles,
      saveData.officeEmployees,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.selectedBusId,
      saveData.busUpgrades,
      hiredContracts,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const isDrugMissionActive = Boolean(
    (saveData.supplierErrand && saveData.supplierErrand.active && !saveData.supplierErrand.completed) ||
      (saveData.oshodiCourierRun && saveData.oshodiCourierRun.active && !saveData.oshodiCourierRun.completed) ||
      (saveData.activeSupplierDrop && !saveData.activeSupplierDrop.retrieved) ||
      (saveData.darkwebOrders || []).some((o) => o.accepted && !o.completed)
  );

  // Out Drive Ride Booking, Any 2007+ AC Vehicle Partner Registration & Weekly Owned-Only Vehicle Rentals
  const handleBookOutDriveRide = useCallback(
    (
      stopUid: string,
      stopName: string,
      fareNaira: number,
      coords?: { x: number; z: number; isOffCorridor?: boolean }
    ): boolean => {
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!netCheck.ok) return false;
      if (walletNaira + bankBalanceNaira < fareNaira) {
        addFeedMessage(`⚠️ Need ₦${fareNaira.toLocaleString()} (Wallet + Bank) to book Out Drive to ${stopName}!`);
        return false;
      }
      const fromWallet = Math.min(walletNaira, fareNaira);
      const fromBank = fareNaira - fromWallet;
      const nextWallet = walletNaira - fromWallet;
      const nextBank = bankBalanceNaira - fromBank;

      const rideLog: FinanceLogEntry = {
        id: `fin-outdrive-${Date.now()}`,
        title: `Out Drive Ride ➔ ${stopName}`,
        amount: fareNaira,
        kind: 'DEBIT',
        category: 'TRANSPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || 1,
      };
      const nextLogs = [rideLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      setIsPhoneOpen(false);
      setIsHome2DOpen(false);
      setPendingOutDriveStop({
        uid: stopUid,
        name: stopName,
        ...(coords ? { targetX: coords.x, targetZ: coords.z, isOffCorridor: Boolean(coords.isOffCorridor) } : {}),
      });
      addFeedMessage(`🚗 OUT DRIVE DISPATCHED: Heading to ${stopName} (-₦${fareNaira.toLocaleString()})!`);
      return true;
    },
    [walletNaira, bankBalanceNaira, saveData.dayNumber, saveData.financeLogs, updateSave, addFeedMessage]
  );

  const handleRegisterUber = useCallback(() => {
    const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
    const maintMap = saveData.vehicleMaintenance || {};
    const curId = activeSelectedVehicleId || 'KEKE_NAPEP';
    const curElig = getOutDriveEligibility(curId, maintMap[curId]);
    const eligibleId = curElig.eligible
      ? curId
      : owned.find((vid) => getOutDriveEligibility(vid, maintMap[vid]).eligible);

    if (!eligibleId) {
      addFeedMessage(`🔒 ${curElig.reason || 'Own & equip any 2007+ vehicle with working AC at the Dealership first to register for OutDrive!'}`);
      return;
    }

    const targetId = eligibleId as BusModelId;
    const spec = DEALERSHIP_VEHICLE_MAP[targetId];
    const eligInfo = getOutDriveEligibility(targetId, maintMap[targetId]);
    const isOutDriveX = eligInfo.tier === 'OUTDRIVE_X';
    const switching = targetId !== curId;

    updateSave({
      isUberRegistered: true,
      ...(switching ? { selectedBusId: targetId } : {}),
    });

    setGameState((prev) => {
      let nextBus = prev.bus;
      if (switching) {
        const presetId = (BUS_PRESETS[targetId] ? targetId : 'COROLLA_2007') as BusModelId;
        const baseBus = BUS_PRESETS[presetId] || BUS_PRESETS.COROLLA_2007;
        nextBus = JSON.parse(JSON.stringify(baseBus));
        nextBus.id = targetId;
        if (spec?.name) nextBus.name = spec.name;
        nextBus.upgrades = { ...nextBus.upgrades, ...(saveData.busUpgrades || {}) };
        nextBus.durability = saveData.busDurability ?? 100;
        nextBus.passengers = [];
      }
      return {
        ...prev,
        bus: nextBus,
        conductor: {
          ...prev.conductor,
          hasConductor: false,
          name: isOutDriveX ? 'OutDrive X VIP' : 'OutDrive Pro',
          nickname: isOutDriveX ? 'Executive Fleet' : 'Verified Partner',
        },
      };
    });

    soundEngine.playUpgradeChime();
    const vehicleLabel = spec?.name || BUS_PRESETS[targetId]?.name || targetId;
    addFeedMessage(
      `🚘 OUTDRIVE ${isOutDriveX ? 'X ' : ''}PARTNER REGISTERED: ${vehicleLabel} active — ${eligInfo.reason}!`
    );
  }, [
    saveData.ownedVehicles,
    saveData.vehicleMaintenance,
    saveData.busUpgrades,
    saveData.busDurability,
    activeSelectedVehicleId,
    updateSave,
    addFeedMessage,
  ]);

  const handleHireOutBus = useCallback(
    (busId: BusModelId, lesseeName: string, lesseeRelation: HiredBusContract['lesseeRelation']) => {
      const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
      if (!owned.includes(busId)) {
        addFeedMessage('🔒 You cannot rent out a vehicle you do not own.');
        return;
      }
      if (hiredContracts.some((c) => c.vehicleId === busId)) {
        addFeedMessage('⚠️ This vehicle is already rented out.');
        return;
      }
      const unrentedOwned = owned.filter((id) => !hiredContracts.some((c) => c.vehicleId === id));
      if (unrentedOwned.length < 2) {
        addFeedMessage('⚠️ Keep at least 1 unrented owned vehicle for yourself to drive! (Acquire another vehicle first.)');
        return;
      }
      const preset = BUS_PRESETS[busId];
      if (!preset) return;
      const weeklyRate = getVehicleWeeklyRentalRate(busId);
      const currentDay = saveData.dayNumber || 1;
      const contract: HiredBusContract = {
        vehicleId: busId,
        vehicleName: preset.name,
        lesseeName,
        lesseeRelation,
        weeklyRateNaira: weeklyRate,
        startedDay: currentDay,
        nextPayDay: currentDay + 7,
        totalEarnedNaira: 0,
      };
      const nextContracts = [...hiredContracts, contract];
      const fallbackId =
        selectedBusId === busId
          ? ((unrentedOwned.find((id) => id !== busId) || owned[0]) as BusModelId)
          : selectedBusId;

      updateSave({
        hiredVehicles: nextContracts,
        hiredOutBus: nextContracts[0] || null,
        ...(fallbackId !== selectedBusId ? { selectedBusId: fallbackId } : {}),
      });
      if (fallbackId !== selectedBusId) {
        const fbPreset = BUS_PRESETS[fallbackId] || BUS_PRESETS.KEKE_NAPEP;
        const fbBus = JSON.parse(JSON.stringify(fbPreset));
        fbBus.id = fallbackId;
        fbBus.passengers = [];
        setGameState((prev) => ({ ...prev, bus: fbBus }));
      }
      soundEngine.playCoin();
      addFeedMessage(
        `🔑 RENTED OUT ${preset.name.toUpperCase()}: ${lesseeName} will pay ₦${weeklyRate.toLocaleString()}/week starting ${formatGameDate(currentDay + 7, 'short')}!`
      );
    },
    [saveData.ownedVehicles, hiredContracts, saveData.dayNumber, selectedBusId, updateSave, addFeedMessage]
  );

  const handleRecallHiredBus = useCallback(
    (vehicleId?: string) => {
      if (hiredContracts.length === 0) return;
      const target = vehicleId
        ? hiredContracts.find((c) => c.vehicleId === vehicleId)
        : hiredContracts[0];
      if (!target) return;
      const nextContracts = hiredContracts.filter((c) => c.vehicleId !== target.vehicleId);
      updateSave({
        hiredVehicles: nextContracts,
        hiredOutBus: nextContracts[0] || null,
      });
      soundEngine.playHorn(false);
      addFeedMessage(`🔑 RECALLED VEHICLE: ${target.vehicleName} is back in your garage ready to drive!`);
    },
    [hiredContracts, updateSave, addFeedMessage]
  );

  // 21 Named Map NPCs: Introduction Missions, Real Task Rapport, GPS Pinning
  const handleEncounterNpc = useCallback(
    (npcId: string) => {
      const npc = NAMED_MAP_NPCS.find((n) => n.id === npcId);
      const prevEncountered = saveData.encounteredNpcIds || [];
      const prevRapport = saveData.npcRapport || {};
      const alreadySaved = prevEncountered.includes(npcId);
      const nextEncountered = alreadySaved ? prevEncountered : [...prevEncountered, npcId];
      const currentR = prevRapport[npcId] ?? 0;
      const isActiveIntro = activeNamedNpcTask?.mode === 'INTRO' && activeNamedNpcTask.npcId === npcId;
      const introBonus = isActiveIntro ? 20 : 10;
      const nextRapportVal = alreadySaved
        ? Math.min(100, isActiveIntro ? currentR + 20 : currentR)
        : Math.min(100, Math.max(currentR, introBonus));

      if (!alreadySaved || isActiveIntro || currentR < 10) {
        const nextCred = isActiveIntro ? streetCred + 25 : streetCred;
        updateSave({
          encounteredNpcIds: nextEncountered,
          npcRapport: { ...prevRapport, [npcId]: nextRapportVal },
          ...(isActiveIntro ? { streetCred: nextCred } : {}),
        });
        if (isActiveIntro) {
          setGameState((prev) => ({
            ...prev,
            streetCred: nextCred,
            needs: {
              ...prev.needs,
              social: Math.min(100, (prev.needs?.social ?? 60) + 12),
            },
          }));
        }
      }

      if (isActiveIntro && npc) {
        setActiveNamedNpcTask(null);
        useDanfoStore.getState().clearActiveGpsTarget();
        soundEngine.playUpgradeChime();
        soundEngine.playCoin();
        addFeedMessage(
          `🤝 INTRO MISSION COMPLETE: Met ${npc.name} at ${npc.district}! Contact unlocked (+${nextRapportVal}/100 Rapport · +25 XP). Accept their tasks to build deeper trust!`
        );
      } else if (!alreadySaved && npc) {
        soundEngine.playCoin();
        addFeedMessage(`📱 NEW CONTACT SAVED: ${npc.name} (${npc.role}) added to your Phone Contacts!`);
      }
    },
    [saveData.encounteredNpcIds, saveData.npcRapport, activeNamedNpcTask, streetCred, updateSave, addFeedMessage]
  );

  const handleDiscoverLandmark = useCallback(
    (zone: {
      id: string;
      name: string;
      corridorLabel: string;
      bonusNaira: number;
      bonusXp: number;
    }) => {
      const prevDiscovered = saveData.discoveredLandmarks || [];
      if (prevDiscovered.includes(zone.id)) return;
      const nextDiscovered = [...prevDiscovered, zone.id];
      const nextWallet = (saveData.walletNaira || 0) + zone.bonusNaira;
      const nextCred = (saveData.streetCred || 0) + zone.bonusXp;
      updateSave({
        discoveredLandmarks: nextDiscovered,
        walletNaira: nextWallet,
        streetCred: nextCred,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        streetCred: nextCred,
      }));
      appendFinanceLog({
        title: `Landmark Discovery: ${zone.name}`,
        amount: zone.bonusNaira,
        kind: 'CREDIT',
        category: 'HUSTLE',
      });
      soundEngine.playCoin();
      addFeedMessage(
        `📍 LANDMARK DISCOVERED: ${zone.name} (${zone.corridorLabel}) — +₦${zone.bonusNaira.toLocaleString()} & +${zone.bonusXp} XP!`
      );
    },
    [saveData.discoveredLandmarks, saveData.walletNaira, saveData.streetCred, updateSave, appendFinanceLog, addFeedMessage]
  );

  const handleChatWithNamedNpc = useCallback(
    (npcId: string, rapportGain: number = 8) => {
      const npc = NAMED_MAP_NPCS.find((n) => n.id === npcId);
      if (!npc) return;
      const prevEncountered = saveData.encounteredNpcIds || [];
      const nextEncountered = prevEncountered.includes(npcId) ? prevEncountered : [...prevEncountered, npcId];
      const prevRapport = saveData.npcRapport || {};
      const oldScore = prevRapport[npcId] ?? 10;
      const newScore = Math.min(100, oldScore + rapportGain);
      updateSave({
        encounteredNpcIds: nextEncountered,
        npcRapport: { ...prevRapport, [npcId]: newScore },
      });
      setGameState((prev) => ({
        ...prev,
        needs: {
          ...prev.needs,
          social: Math.min(100, (prev.needs?.social ?? 60) + 8),
        },
      }));
      soundEngine.playCoin();
      if (oldScore < 40 && newScore >= 40) {
        addFeedMessage(`🤝 NEW FRIEND UNLOCKED: ${npc.name} is now in your Friends List (${newScore}/100 Rapport)!`);
      } else {
        addFeedMessage(`💬 ${npc.name}: Rapport increased to ${newScore}/100!`);
      }
    },
    [saveData.encounteredNpcIds, saveData.npcRapport, updateSave, addFeedMessage]
  );

  const handleCompleteNamedNpcTask = useCallback(
    (npc: NamedMapNpc) => {
      const completed = saveData.completedNpcTaskIds || [];
      const alreadyDoneOnce = completed.includes(npc.task.id);
      const cost = npc.task.costNaira || 0;
      if (cost > 0 && walletNaira < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} pocket cash to handle "${npc.task.title}" for ${npc.name}!`);
        return;
      }
      const rewardCash = alreadyDoneOnce ? Math.round(npc.task.rewardNaira * 0.85) : npc.task.rewardNaira;
      const rewardXp = alreadyDoneOnce ? Math.max(15, Math.round(npc.task.rewardCred * 0.7)) : npc.task.rewardCred;
      const rapportBoost = alreadyDoneOnce ? 20 : npc.task.rapportGain;
      const netCash = rewardCash - cost;
      const nextWallet = Math.max(0, walletNaira + netCash);
      const nextCred = streetCred + rewardXp;
      const prevEncountered = saveData.encounteredNpcIds || [];
      const nextEncountered = prevEncountered.includes(npc.id) ? prevEncountered : [...prevEncountered, npc.id];
      const prevRapport = saveData.npcRapport || {};
      const oldScore = prevRapport[npc.id] ?? 10;
      const nextRapportScore = Math.min(100, oldScore + rapportBoost);
      const nextCompleted = alreadyDoneOnce ? completed : [...completed, npc.task.id];

      const taskLog: FinanceLogEntry = {
        id: `fin-npc-${npc.task.id}-${Date.now()}`,
        title: `${npc.name}: ${npc.task.title}`,
        amount: Math.abs(netCash),
        kind: netCash >= 0 ? 'CREDIT' : 'DEBIT',
        category: 'TRANSPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || 1,
      };
      const nextLogs = [taskLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        streetCred: nextCred,
        encounteredNpcIds: nextEncountered,
        npcRapport: { ...prevRapport, [npc.id]: nextRapportScore },
        completedNpcTaskIds: nextCompleted,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        streetCred: nextCred,
        financeLogs: nextLogs,
        needs: {
          ...prev.needs,
          social: Math.min(100, (prev.needs?.social ?? 60) + 12),
        },
      }));
      soundEngine.playUpgradeChime();
      soundEngine.playCoin();
      addFeedMessage(
        `🤝 TASK DONE FOR ${npc.name.toUpperCase()}: +₦${rewardCash.toLocaleString()} · +${rewardXp} Street Cred · Rapport ${nextRapportScore}/100!`
      );
    },
    [
      saveData.completedNpcTaskIds,
      saveData.encounteredNpcIds,
      saveData.npcRapport,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      streetCred,
      updateSave,
      addFeedMessage,
    ]
  );

  const handlePinNamedNpc = useCallback(
    (npc: NamedMapNpc) => {
      useDanfoStore.getState().setActiveGpsTarget({
        id: npc.id,
        uid: npc.id,
        name: `${npc.name} (${npc.role})`,
        district: npc.district,
        category: 'NPC',
        x: npc.x,
        z: npc.z,
      });
      setIsPhoneOpen(false);
      addFeedMessage(`📍 GPS LOCKED: Follow green beam to ${npc.name} at ${npc.district}!`);
    },
    [addFeedMessage]
  );

  const handleStartNamedNpcIntro = useCallback(
    (npc: NamedMapNpc): boolean => {
      const introState: ActiveNamedNpcTask = {
        mode: 'INTRO',
        phase: 'GO_TO_NPC',
        npcId: npc.id,
        npcName: npc.name,
        npcAvatar: npc.avatar,
        npcDistrict: npc.district,
        taskId: `intro-${npc.id}`,
        taskTitle: `Introduction: Meet ${npc.name}`,
        taskDescription: `Travel to ${npc.district} and meet ${npc.name} in person to unlock their Phone contact & earn +20 Intro Rapport.`,
        npcX: npc.x,
        npcZ: npc.z,
        destName: npc.district,
        destX: npc.x,
        destZ: npc.z,
        rewardNaira: 0,
        rewardCred: 25,
        rapportGain: 20,
      };
      setActiveNamedNpcTask(introState);
      useDanfoStore.getState().setActiveGpsTarget({
        id: `npc-intro-${npc.id}`,
        uid: `npc-intro-${npc.id}`,
        name: `Meet ${npc.name} (${npc.district})`,
        district: npc.district,
        category: 'NPC_TASK',
        x: npc.x,
        z: npc.z,
      });
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `🎯 INTRO MISSION ACCEPTED: Go meet ${npc.name} at ${npc.district} to unlock their contact & earn real rapport!`
      );
      return true;
    },
    [addFeedMessage]
  );

  const handleStartNamedNpcTask = useCallback(
    (npc: NamedMapNpc, alreadyAtNpc: boolean = false): boolean => {
      const cost = npc.task.costNaira || 0;
      if (cost > 0 && walletNaira < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} pocket cash to accept "${npc.task.title}" for ${npc.name}!`);
        return false;
      }
      const startPhase = alreadyAtNpc ? 'GO_TO_DEST' : 'GO_TO_NPC';
      const taskState: ActiveNamedNpcTask = {
        mode: 'TASK',
        phase: startPhase,
        npcId: npc.id,
        npcName: npc.name,
        npcAvatar: npc.avatar,
        npcDistrict: npc.district,
        taskId: npc.task.id,
        taskTitle: npc.task.title,
        taskDescription: npc.task.description,
        npcX: npc.x,
        npcZ: npc.z,
        destName: npc.task.destName,
        destX: npc.task.destX,
        destZ: npc.task.destZ,
        rewardNaira: npc.task.rewardNaira,
        rewardCred: npc.task.rewardCred,
        rapportGain: npc.task.rapportGain,
        costNaira: npc.task.costNaira,
      };
      setActiveNamedNpcTask(taskState);
      useDanfoStore.getState().setActiveGpsTarget({
        id: `npc-task-${npc.task.id}`,
        uid: `npc-task-${npc.task.id}`,
        name: alreadyAtNpc ? `${npc.task.destName} (${npc.task.title})` : `${npc.name} (${npc.district})`,
        district: alreadyAtNpc ? npc.task.destName : npc.district,
        category: 'NPC_TASK',
        x: alreadyAtNpc ? npc.task.destX : npc.x,
        z: alreadyAtNpc ? npc.task.destZ : npc.z,
      });
      soundEngine.playUpgradeChime();
      addFeedMessage(
        alreadyAtNpc
          ? `🚗 HUSTLE TASK STARTED: Drive from ${npc.name} to ${npc.task.destName} for "${npc.task.title}" (+₦${npc.task.rewardNaira.toLocaleString()})!`
          : `🚗 HUSTLE TASK ACCEPTED: GPS locked to ${npc.name} (${npc.district}) — pick up job and deliver to ${npc.task.destName}!`
      );
      return true;
    },
    [walletNaira, addFeedMessage]
  );

  const handleAdvanceNamedNpcTask = useCallback(() => {
    if (!activeNamedNpcTask) return;
    if (activeNamedNpcTask.mode === 'INTRO') {
      handleEncounterNpc(activeNamedNpcTask.npcId);
      return;
    }
    if (activeNamedNpcTask.phase === 'GO_TO_NPC') {
      setActiveNamedNpcTask((prev) => (prev ? { ...prev, phase: 'GO_TO_DEST' } : null));
      useDanfoStore.getState().setActiveGpsTarget({
        id: `npc-task-${activeNamedNpcTask.taskId}`,
        uid: `npc-task-${activeNamedNpcTask.taskId}`,
        name: `${activeNamedNpcTask.destName} (${activeNamedNpcTask.taskTitle})`,
        district: activeNamedNpcTask.destName,
        category: 'NPC_TASK',
        x: activeNamedNpcTask.destX,
        z: activeNamedNpcTask.destZ,
      });
      soundEngine.playCoin();
      addFeedMessage(
        `🤝 MET ${activeNamedNpcTask.npcName.toUpperCase()}! Now drive to ${activeNamedNpcTask.destName} to finish "${activeNamedNpcTask.taskTitle}"!`
      );
      return;
    }
    const npc = NAMED_MAP_NPCS.find((n) => n.id === activeNamedNpcTask.npcId);
    if (npc) {
      handleCompleteNamedNpcTask(npc);
    }
    setActiveNamedNpcTask(null);
    useDanfoStore.getState().clearActiveGpsTarget();
  }, [activeNamedNpcTask, handleEncounterNpc, handleCompleteNamedNpcTask, addFeedMessage]);

  const handleCancelNamedNpcTask = useCallback(() => {
    setActiveNamedNpcTask(null);
    useDanfoStore.getState().clearActiveGpsTarget();
    addFeedMessage('🚫 Active NPC mission cancelled.');
  }, [addFeedMessage]);

  const handleBoardSpawnedDanfo = useCallback(() => {
    const nextOwned = Array.from(
      new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), 'RUSTIC_VAN'])
    ) as BusModelId[];
    const baseBus = BUS_PRESETS.RUSTIC_VAN;
    const rusticBus = JSON.parse(JSON.stringify(baseBus));
    rusticBus.id = 'RUSTIC_VAN';
    rusticBus.upgrades = { ...rusticBus.upgrades, ...(saveData.busUpgrades || {}) };
    rusticBus.durability = saveData.busDurability ?? 100;
    rusticBus.passengers = [];

    updateSave({
      ownedVehicles: nextOwned,
      selectedBusId: 'RUSTIC_VAN',
      danfoSpawnedAtBusStop: false,
      danfoPendingHomeSpawn: false,
    });
    setGameState((prev) => ({
      ...prev,
      bus: rusticBus,
      conductor: {
        ...prev.conductor,
        hasConductor: true,
        id: 'rasaki',
        name: 'Rasaki Catch-It',
        nickname: 'Agbero Pro',
      },
    }));
    soundEngine.playUpgradeChime();
    soundEngine.playHorn(false, 'RUSTIC_VAN');
    addFeedMessage(
      '🚌 BOARDED RUSTIC DANFO AT BUS STOP! Rasaki is on the door — you can also rent out your old Keke for ₦10,000/week in Out Drive!'
    );
  }, [saveData.ownedVehicles, saveData.busUpgrades, saveData.busDurability, updateSave, addFeedMessage]);

  // Start 3D Mission (Locked until Story Mode completes)
  const handleStartMission = (mission: MissionGoal) => {
    if (!saveData.tutorialDriveCompleted) {
      addFeedMessage('🔒 STORY LOCK: Complete your Story Drive from Kirikiri Gate to Mushin first to unlock Missions!');
      if (!saveData.storyIntroCompleted) {
        setStoryCutsceneMode('INTRO');
      } else {
        launchTutorialDrive();
      }
      return;
    }
    if (selectedBusId === 'RUSTIC_VAN' && isDanfoOverdue) {
      addFeedMessage(
        '🔒 WEEKLY PAYMENT OVERDUE: Pay ₦50,000 for your Rustic Danfo first, or switch to your free Keke Maruwa!'
      );
      return;
    }
    const activeRental = hiredContracts.find((c) => c.vehicleId === selectedBusId);
    if (activeRental) {
      addFeedMessage(
        `🔒 ${activeRental.vehicleName} is hired out to ${activeRental.lesseeName}! Switch ride or recall it in Out Drive app.`
      );
      return;
    }
    if (saveData.needsEndOfDayDeposit) {
      updateSave({ needsEndOfDayDeposit: false });
    }

    const tripCfg = TRIP_CONFIGS[selectedTripMode];
    const baseBus = BUS_PRESETS[selectedBusId] || BUS_PRESETS['KEKE_NAPEP'];
    const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
    bus.id = selectedBusId || 'KEKE_NAPEP';
    bus.upgrades = { ...bus.upgrades, ...(saveData.busUpgrades || {}), ...gameState.bus.upgrades };
    bus.passengers = createInitialPassengers();
    const isKeke = isThreeWheelerId(bus.id) || bus.capacity <= 4;
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

    const activeDay = saveData.dayNumber || gameState.dayNumber || 1;
    const fuelEval = evaluateFuelPricesForDay(
      activeDay,
      gameState.gasStations || DEFAULT_GAS_STATIONS,
      saveData.nextFuelPriceChangeDay,
      saveData.fuelStationPrices
    );
    if (fuelEval.changed) {
      const priceMap: Record<string, number> = {};
      fuelEval.stations.forEach((st) => {
        priceMap[st.id] = st.fuelPricePerLiter;
      });
      updateSave({ fuelStationPrices: priceMap, nextFuelPriceChangeDay: fuelEval.nextChangeDay });
    }

    setGameState((prev) => ({
      ...prev,
      screen: 'SHIFT_ACTIVE',
      activeShift: {
        ...tripCfg,
        title: mission.title,
        subtitle: mission.location,
        durationSeconds: mission.timeLimitSec,
      },
      isNightTrip: tripCfg.isNight,
      shiftTimeRemaining: mission.timeLimitSec,
      shiftClockDisplay: tripCfg.startTime,
      gasStations: fuelEval.stations,
      nextFuelPriceChangeDay: fuelEval.nextChangeDay,
      bus: bus,
      conductor: {
        ...prev.conductor,
        hasConductor: !isKeke,
        name: isKeke ? 'Solo Rider' : prev.conductor.name,
        nickname: isKeke ? 'Owner-Rider' : prev.conductor.nickname,
        collectedCash: 0,
      },
      selectedSpawnParkId: undefined,
      distanceTraveledMeters: 0,
      targetDistanceMeters: mission.targetDistanceMeters,
      junctions: junctions,
      activeJunctionIndex: 0,
      activeDelivery: null,
      availableDelivery: null,
      activeCabinEvent: null,
      lastShiftResult: null,
    }));

    setActiveMissionMeta(mission);
    useDanfoStore.getState().setActiveGpsTarget({
      id: `mission-${mission.id}`,
      uid: `mission-${mission.id}`,
      name: `${mission.title} (${mission.location})`,
      district: mission.location,
      category: 'MISSION',
      x: mission.gpsX ?? 0,
      z: mission.gpsZ ?? mission.targetDistanceMeters,
    });
    addFeedMessage(
      `🎯 MISSION STARTED: ${mission.title} (${tripCfg.title})! GPS way-marker locked to ${mission.location}!`
    );
    soundEngine.playHorn(bus.upgrades.musicalHorn, bus.id);
  };

  // Start Career Trip or Multiplayer Server Run from current in-game time
  const handleStartShift = (
    isMultiplayerConvoy: boolean = false,
    joinedServerCode?: string,
    joinedServerName?: string,
    overrideSpawnStopUid?: string,
    spawnAtHouseDoor: boolean = false,
    overrideVehicleId?: BusModelId
  ): boolean => {
    setActiveMissionMeta(null);
    const effectiveBusId = (overrideVehicleId || selectedBusId || 'KEKE_NAPEP') as BusModelId;
    if (!isMultiplayerConvoy && !saveData.tutorialDriveCompleted) {
      addFeedMessage('🔑 STORY MODE: Complete your Story Drive from Kirikiri Jail Yard to your Mushin room first!');
      if (!saveData.storyIntroCompleted) {
        setStoryCutsceneMode('INTRO');
      } else {
        launchTutorialDrive();
      }
      return false;
    }
    if (!isMultiplayerConvoy && effectiveBusId === 'RUSTIC_VAN' && isDanfoOverdue) {
      const msg =
        '🔒 WEEKLY PAYMENT OVERDUE: Pay ₦50,000 for your Rustic Danfo first, or switch to your free Keke Maruwa!';
      addFeedMessage(msg);
      setHomeActionAlert({ id: Date.now(), msg, kind: 'WARN' });
      return false;
    }
    const activeRental = hiredContracts.find((c) => c.vehicleId === effectiveBusId);
    if (!isMultiplayerConvoy && activeRental) {
      const msg = `🔒 ${activeRental.vehicleName} is currently rented out for ₦${activeRental.weeklyRateNaira.toLocaleString()}/wk! Switch ride or recall it in Out Drive app.`;
      addFeedMessage(msg);
      setHomeActionAlert({ id: Date.now(), msg, kind: 'WARN' });
      return false;
    }
    if (saveData.needsEndOfDayDeposit) {
      updateSave({ needsEndOfDayDeposit: false });
    }

    const currentMinutes = gameState.worldMinutes ?? saveData.worldMinutes ?? 480;
    const currentIsNight = isNightWorldMinutes(currentMinutes);
    const currentClock = formatWorldClock(currentMinutes);
    const shift = TRIP_CONFIGS[currentIsNight ? 'NIGHT' : 'DAY'];
    const baseBus = BUS_PRESETS[effectiveBusId] || BUS_PRESETS['KEKE_NAPEP'];
    const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
    bus.id = effectiveBusId || 'KEKE_NAPEP';
    bus.upgrades = { ...bus.upgrades, ...(saveData.busUpgrades || {}), ...gameState.bus.upgrades };
    bus.durability = saveData.busDurability ?? gameState.bus.durability ?? 100;
    bus.passengers = createInitialPassengers();
    const isKeke = isThreeWheelerId(bus.id);
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));
    const roomLabel = joinedServerCode || selectedServerId.toUpperCase();
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const fuelEval = evaluateFuelPricesForDay(
      currentDay,
      gameState.gasStations || DEFAULT_GAS_STATIONS,
      saveData.nextFuelPriceChangeDay,
      saveData.fuelStationPrices
    );
    if (fuelEval.changed) {
      const priceMap: Record<string, number> = {};
      fuelEval.stations.forEach((st) => {
        priceMap[st.id] = st.fuelPricePerLiter;
      });
      updateSave({ fuelStationPrices: priceMap, nextFuelPriceChangeDay: fuelEval.nextChangeDay });
    }

    const allowHubSelection = !isMultiplayerConvoy && hasUnlockedBusSpawning && !isThreeWheelerId(bus.id);
    const requestedStop = allowHubSelection
      ? getWorkSpawnStopOrDefault(overrideSpawnStopUid || selectedSpawnStopUid)
      : WORK_SPAWN_BUS_STOPS[0];
    const chosenStop = getBusStopByUid(requestedStop.uid) || junctions[0] || DEFAULT_JUNCTIONS[0];
    const rawSpawnCoords = chosenStop ? getBusStopSpawnCoords(chosenStop) : null;
    const activeHouseTier = PLAYER_HOUSE_LOCATIONS[saveData.homeTierIndex ?? 0] || PLAYER_HOUSE_LOCATIONS[0];
    const spawnDistMeters = spawnAtHouseDoor
      ? Math.round(activeHouseTier?.z ?? 380)
      : isMultiplayerConvoy || requestedStop.uid === 'bustop-00-motor-park-terminal'
        ? 0
        : rawSpawnCoords && Number.isFinite(rawSpawnCoords.z)
          ? Math.max(0, Math.round(rawSpawnCoords.z))
          : Math.max(0, Math.round(requestedStop.anchorZ || 0));
    const targetStopUid = chosenStop?.uid || requestedStop.uid;
    const matchedStopIdx = junctions.findIndex((j: { uid: string }) => j.uid === targetStopUid);
    const spawnJunctionIdx = matchedStopIdx >= 0 ? matchedStopIdx : 0;
    const spawnLabel = spawnAtHouseDoor
      ? `${activeHouseTier?.name || 'Your House'} Front Pavement`
      : requestedStop.name || chosenStop?.name || 'Ikeja Central Motor Park';

    if (spawnAtHouseDoor) {
      setSpawnVehicleAtHouseApron(true);
      setStepOutHouseDoorNonce((n) => n + 1);
    } else {
      setSpawnVehicleAtHouseApron(false);
    }

    setHomeActionAlert(null);
    setGameState((prev) => ({
      ...prev,
      screen: 'SHIFT_ACTIVE',
      activeShift: isMultiplayerConvoy
        ? {
            ...shift,
            title: `${roomLabel} · ${joinedServerName || 'Multiplayer Server'}`,
            baseTrafficDensity: 0.85,
          }
        : shift,
      isNightTrip: currentIsNight,
      needsEndOfDayDeposit: false,
      shiftTimeRemaining: shift.durationSeconds,
      shiftClockDisplay: currentClock,
      worldMinutes: currentMinutes,
      gasStations: fuelEval.stations,
      nextFuelPriceChangeDay: fuelEval.nextChangeDay,
      bus: bus,
      conductor: {
        ...prev.conductor,
        hasConductor: !isKeke,
        name: isKeke ? 'Solo Rider' : prev.conductor.name,
        nickname: isKeke ? 'Owner-Rider' : prev.conductor.nickname,
        collectedCash: 0,
      },
      tutorialSafehouse: isMultiplayerConvoy
        ? { active: false, targetMeters: SAFEHOUSE_TUTORIAL_METERS, completed: true }
        : prev.tutorialSafehouse,
      hasCowryCard: Boolean(saveData.hasCowryCard ?? prev.hasCowryCard),
      cowryCardBalanceNaira: saveData.cowryCardBalanceNaira ?? prev.cowryCardBalanceNaira ?? 0,
      selectedSpawnParkId: undefined,
      selectedSpawnStopUid: spawnAtHouseDoor ? undefined : chosenStop.uid,
      distanceTraveledMeters: spawnDistMeters,
      targetDistanceMeters: 5800,
      junctions: junctions,
      activeJunctionIndex: isMultiplayerConvoy ? 0 : spawnJunctionIdx,
      activeDelivery: null,
      availableDelivery: null,
      activeCabinEvent: null,
      lastShiftResult: null,
    }));

    addFeedMessage(
      isMultiplayerConvoy
        ? `🌐 LIVE SERVER (${roomLabel}): Compete in real time for Race Rank, Highest Fares & Total Trips!`
        : spawnAtHouseDoor
        ? `🚪 STEPPED OUTSIDE (${currentClock}): Standing on the green pavement outside ${activeHouseTier?.name || 'your house'} with your ride parked beside you!`
        : currentIsNight
        ? `🌙 NIGHT SHIFT (${currentClock}): Parked at ${spawnLabel}! Headlights & +20% fares active!`
        : `☀️ DAY SHIFT (${currentClock}): Parked at ${spawnLabel}! Start your engine and pull out onto the road.`
    );
    soundEngine.playHorn(bus.upgrades.musicalHorn, bus.id);
    return true;
  };

  const handleStartShiftRef = useRef(handleStartShift);
  handleStartShiftRef.current = handleStartShift;

  const findFirstAvailableRide = useCallback((): BusModelId => {
    const owned = (saveData.ownedVehicles || ['KEKE_NAPEP']) as BusModelId[];
    const usable = owned.find(
      (vid) => !(vid === 'RUSTIC_VAN' && isDanfoOverdue) && !hiredContracts.some((c) => c.vehicleId === vid)
    );
    return usable || 'KEKE_NAPEP';
  }, [saveData.ownedVehicles, isDanfoOverdue, hiredContracts]);

  const handleExitHouseDoor = useCallback(() => {
    setShowHomeSpawnStopModal(false);
    setHomeActionAlert(null);
    if (!saveData.tutorialDriveCompleted) {
      setIsHome2DOpen(false);
      if (!saveData.storyIntroCompleted) {
        setStoryCutsceneMode('INTRO');
      } else {
        launchTutorialDrive();
      }
      return;
    }
    if (saveData.phoneLeftAtHome) {
      addFeedMessage('📵 Reminder: You left your phone on the table at home!');
    }
    if (gameStateRef.current.screen === 'SHIFT_ACTIVE') {
      setIsHome2DOpen(false);
      setSpawnVehicleAtHouseApron(true);
      setStepOutHouseDoorNonce((n) => n + 1);
      addFeedMessage('🚪 STEPPED OUTSIDE: Standing on your compound pavement — ride parked outside in the House Park!');
      return;
    }
    const isCurrentBlocked =
      (selectedBusId === 'RUSTIC_VAN' && isDanfoOverdue) ||
      hiredContracts.some((c) => c.vehicleId === selectedBusId);
    const safeRideId = isCurrentBlocked ? findFirstAvailableRide() : (selectedBusId as BusModelId);
    if (isCurrentBlocked) {
      updateSave({ selectedBusId: safeRideId });
      addFeedMessage(
        `🔄 Auto-switched to ${BUS_PRESETS[safeRideId]?.name || safeRideId} so you can step outside!`
      );
    }
    const launched = handleStartShiftRef.current(false, undefined, undefined, undefined, true, safeRideId);
    if (launched) {
      setIsHome2DOpen(false);
    }
  }, [
    saveData.tutorialDriveCompleted,
    saveData.storyIntroCompleted,
    saveData.phoneLeftAtHome,
    selectedBusId,
    isDanfoOverdue,
    hiredContracts,
    findFirstAvailableRide,
    updateSave,
    launchTutorialDrive,
    addFeedMessage,
  ]);

  const handleRequestHomeGoToWork = () => {
    setHomeActionAlert(null);
    if (gameStateRef.current.screen === 'SHIFT_ACTIVE') {
      setIsHome2DOpen(false);
      return;
    }
    if (!saveData.tutorialDriveCompleted) {
      handleStartShift(false);
      setIsHome2DOpen(false);
      return;
    }
    if (selectedBusId === 'RUSTIC_VAN' && isDanfoOverdue) {
      const msg =
        '🔒 WEEKLY PAYMENT OVERDUE: Pay ₦50,000 for your Rustic Danfo first, or switch to an available ride!';
      addFeedMessage(msg);
      setHomeActionAlert({ id: Date.now(), msg, kind: 'WARN' });
      return;
    }
    const activeRental = hiredContracts.find((c) => c.vehicleId === selectedBusId);
    if (activeRental) {
      const msg = `🔒 ${activeRental.vehicleName} is currently rented out for ₦${activeRental.weeklyRateNaira.toLocaleString()}/wk! Switch ride or recall it in Out Drive app.`;
      addFeedMessage(msg);
      setHomeActionAlert({ id: Date.now(), msg, kind: 'WARN' });
      return;
    }
    if (!canChooseMultiSpawn) {
      setSelectedSpawnStopUid(WORK_SPAWN_BUS_STOPS[0].uid);
      const launched = handleStartShift(false, undefined, undefined, WORK_SPAWN_BUS_STOPS[0].uid);
      if (launched) {
        setIsHome2DOpen(false);
        addFeedMessage(
          isUsingKekeNow
            ? '🛵 Keke riders spawn at Motor Park Terminal (0m). Switch to an owned Danfo Bus to unlock 5-hub spawning!'
            : '🔒 Multi-hub spawning unlocks after you own a Danfo Bus. Launching from Motor Park Terminal!'
        );
      }
      return;
    }
    setHomeSpawnCorridorFilter('ALL');
    setShowHomeSpawnStopModal(true);
  };

  const handleSwitchToAvailableRideAndWork = useCallback(() => {
    const safeRideId = findFirstAvailableRide();
    updateSave({ selectedBusId: safeRideId });
    setHomeActionAlert(null);
    if (isThreeWheelerId(safeRideId) || !hasUnlockedBusSpawning) {
      setSelectedSpawnStopUid(WORK_SPAWN_BUS_STOPS[0].uid);
      const launched = handleStartShiftRef.current(false, undefined, undefined, WORK_SPAWN_BUS_STOPS[0].uid, false, safeRideId);
      if (launched) setIsHome2DOpen(false);
    } else {
      setHomeSpawnCorridorFilter('ALL');
      setShowHomeSpawnStopModal(true);
    }
  }, [findFirstAvailableRide, updateSave, hasUnlockedBusSpawning]);

  // Launch 2-Player Driver & Conductor Co-Op Fare Race (with AI Partner + 3 AI Rivals fallback)
  const handleLaunchCoopShift = useCallback(
    (params: {
      role: CoopRole;
      mode: 'AI_PARTNER' | 'LIVE_SOCKET';
      serverCode?: string;
      serverName?: string;
    }) => {
      if (activeSlotId === null) {
        const slotIds: SaveSlotId[] = [1, 2, 3];
        const firstUsed = slotIds.find((id) => Boolean(slots[id]));
        if (firstUsed) {
          const loaded = loadSlot(firstUsed);
          if (loaded) syncGameStateFromSave(loaded);
        } else {
          const created = startNewSlot(1, {
            playerName: 'Captain',
            playerGender: 'MALE',
            selectedBusId: 'RUSTIC_VAN',
            busColorHex: '#facc15',
            busStripeColorHex: '#dc2626',
            drivingControlMode: 'STEERING_WHEEL',
          });
          syncGameStateFromSave(created);
        }
      }

      const coopBusId =
        selectedBusId === 'KEKE_NAPEP' || !BUS_PRESETS[selectedBusId]
          ? 'RUSTIC_VAN'
          : selectedBusId;
      const baseBus = BUS_PRESETS[coopBusId] || BUS_PRESETS['RUSTIC_VAN'];
      const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      bus.id = coopBusId;
      bus.upgrades = { ...bus.upgrades, ...(saveData.busUpgrades || {}) };
      bus.durability = 100;
      bus.passengers = [];

      const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));
      const shift = TRIP_CONFIGS['DAY'];
      const spawnPark = getMotorParkById('ikeja-central');

      setIsPhoneOpen(false);
      setIsHome2DOpen(false);
      setIsMapOpen(false);
      setIsCoopModalOpen(false);
      setStartMenuScreen('HOME');

      setGameState((prev) => ({
        ...prev,
        screen: 'SHIFT_ACTIVE',
        activeShift: {
          ...shift,
          title:
            params.mode === 'LIVE_SOCKET'
              ? `${params.serverCode || 'CO-OP'} · ${params.serverName || 'Driver + Conductor Race'}`
              : 'DRIVER + CONDUCTOR CO-OP FARE RACE',
          baseTrafficDensity: 0.72,
        },
        isNightTrip: false,
        needsEndOfDayDeposit: false,
        shiftTimeRemaining: 300,
        shiftClockDisplay: '08:30 AM',
        bus,
        conductor: {
          ...prev.conductor,
          hasConductor: params.role === 'DRIVER',
          name: params.role === 'DRIVER' ? 'AI Conductor Segun' : saveData.playerName || 'Captain',
          nickname: params.role === 'DRIVER' ? 'Co-Op Partner' : 'Side-Door Hustler',
          collectedCash: 0,
        },
        tutorialSafehouse: { active: false, targetMeters: SAFEHOUSE_TUTORIAL_METERS, completed: true },
        selectedSpawnParkId: spawnPark.id,
        distanceTraveledMeters: 0,
        targetDistanceMeters: 5800,
        junctions,
        activeJunctionIndex: 0,
        activeDelivery: null,
        availableDelivery: null,
        activeCabinEvent: null,
        lastShiftResult: null,
      }));

      addFeedMessage(
        params.role === 'CONDUCTOR'
          ? '🧑🏾‍🦱 CO-OP RACE LAUNCHED (CONDUCTOR): Tap seated 3D commuters, clear aisle cargo, and shout at stops!'
          : '🚌 CO-OP RACE LAUNCHED (DRIVER): Smooth-brake inside bus bays while your Conductor stacks fares!'
      );
      soundEngine.playHorn(bus.upgrades.musicalHorn, bus.id);
    },
    [
      activeSlotId,
      slots,
      loadSlot,
      startNewSlot,
      syncGameStateFromSave,
      selectedBusId,
      saveData.busUpgrades,
      saveData.playerName,
      addFeedMessage,
    ]
  );

  // Finish Day / Route — 100% Exact Ledger (Wallet already updated in real time; requires Bank Deposit at End of Day!)
  const handleFinishShift = useCallback(
    (terminalReached: boolean = true, summary?: ShiftLedgerSummary) => {
      setActiveMissionMeta(null);
      soundEngine.stopEngine();
      if (useMultiplayerStore.getState().activeServerId) {
        useMultiplayerStore.getState().leaveServer();
      }

      const snap = gameStateRef.current;
      const finalWallet = snap.walletNaira;
      const finalCred = snap.streetCred;
      const nextTotalShifts = (snap.totalShiftsCompleted || 0) + 1;
      const requiresDeposit = finalWallet > 5000;

      updateSave({
        walletNaira: finalWallet,
        streetCred: finalCred,
        totalShiftsCompleted: nextTotalShifts,
        needsEndOfDayDeposit: requiresDeposit,
      });

      setGameState((prev) => {
        const faresCollected = Math.round(summary ? summary.faresCollected : prev.conductor.collectedCash);
        const waybillEarnings = Math.round(summary ? summary.waybillEarnings : 0);
        const passengersDelivered = summary ? summary.passengersDelivered : 0;
        const passengersLost = summary?.passengersLost || 0;
        const fuelAndRepairsCost = Math.round(summary ? summary.fuelAndRepairsCost : 0);
        const bribesSettled = Math.round(summary ? summary.bribesSettled : 0);
        const netProfit = faresCollected + waybillEarnings - fuelAndRepairsCost - bribesSettled;
        const earnedCred = Math.floor(passengersDelivered / 5);
        const currentDay = prev.dayNumber || 1;
        const prevWallet = prev.walletNaira;
        const prevCred = prev.streetCred;
        const prevRequiresDeposit = prevWallet > 5000;
        const prevTotalShifts = (prev.totalShiftsCompleted || 0) + 1;

        const result: ShiftResultData = {
          shiftId: prev.activeShift.id,
          shiftTitle: prev.activeShift.title,
          dayNumber: currentDay,
          isNightTrip: prev.isNightTrip,
          totalFaresCollected: faresCollected,
          waybillEarnings,
          passengersDelivered,
          passengersLost,
          unionLevyPaid: 0,
          fuelAndRepairsCost,
          bribesSettled,
          netProfit,
          maxCombo: Math.max(prev.comboMultiplier, 1),
          hustleScore: Math.floor(passengersDelivered * 25 + prev.distanceTraveledMeters / 10),
          streetCredEarned: earnedCred,
          terminalReached: terminalReached,
        };

        return {
          ...prev,
          walletNaira: prevWallet,
          streetCred: prevCred,
          needsEndOfDayDeposit: prevRequiresDeposit,
          screen: 'SHIFT_RESULTS',
          lastShiftResult: result,
          totalShiftsCompleted: prevTotalShifts,
        };
      });
    },
    [updateSave]
  );

  // Purchase Upgrade (Pays from Wallet Cash)
  const handlePurchaseUpgrade = (upgradeId: keyof BusUpgrades, cost: number) => {
    if (walletNaira < cost) {
      addFeedMessage(
        `⚠️ Insufficient Wallet Cash! Need ₦${cost.toLocaleString()} in your wallet. Withdraw cash from POS or Bank!`
      );
      return;
    }
    setWalletNaira((w: number) => w - cost);
    soundEngine.playUpgradeChime();

    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - cost,
      bus: {
        ...prev.bus,
        upgrades: { ...prev.bus.upgrades, [upgradeId]: true },
      },
    }));
    addFeedMessage(`🔧 3D UPGRADE FITTED: ${upgradeId} installed on the Danfo!`);
  };

  // Hire Conductor
  const handleHireConductor = (conductorId: string | null) => {
    if (!conductorId) {
      setGameState((prev) => ({
        ...prev,
        conductor: {
          ...prev.conductor,
          hasConductor: false,
          name: 'Solo Driver',
          nickname: 'Owner-Driver',
        },
      }));
      addFeedMessage('🚗 SOLO DRIVER MODE: No conductor. Open the door and collect fares (Key C) yourself!');
      setIsConductorModalOpen(false);
      return;
    }

    const profile = CONDUCTOR_ROSTER.find((c) => c.id === conductorId);
    if (!profile) return;

    if (walletNaira < profile.dailyFee) {
      addFeedMessage(`⚠️ Need ₦${profile.dailyFee.toLocaleString()} cash in Wallet to hire ${profile.name}!`);
      return;
    }

    setWalletNaira((w: number) => w - profile.dailyFee);
    soundEngine.playDoorSlap();

    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - profile.dailyFee,
      conductor: {
        ...prev.conductor,
        hasConductor: true,
        id: profile.id,
        name: profile.name,
        nickname: profile.nickname,
      },
    }));

    addFeedMessage(`🧑🏾‍🦱 HIRED: ${profile.name} (${profile.nickname}) is on duty at the passenger door!`);
    setIsConductorModalOpen(false);
  };

  const handleConductorAction = useCallback(
    (action: 'CALLING' | 'COLLECTING' | 'SLAPPING_VAN' | 'SETTLING' | 'GIVE_CHANGE') => {
      if (action === 'CALLING') {
        soundEngine.playDoorSlap();
      } else if (action === 'SLAPPING_VAN') {
        soundEngine.playDoorSlap();
        addFeedMessage('Conductor slaps van side: "GBAM-GBAM! Oya oya move!"');
      } else if (action === 'COLLECTING') {
        soundEngine.playCoin();
        addFeedMessage('Conductor collected cash fares from onboard passengers!');
      } else if (action === 'GIVE_CHANGE') {
        soundEngine.playCoin();
        addFeedMessage('🪙 CHANGE BALANCED: Conductor gave passenger crisp change!');
      }
    },
    [addFeedMessage]
  );

  const handleRequestTow = (destType: 'GAS' | 'MECHANIC', destName: string, feeNaira: number) => {
    setIsPhoneOpen(false);
    setIsHome2DOpen(false);
    if (gameState.screen !== 'SHIFT_ACTIVE') {
      handleStartShift(false);
    }
    setTowRequest({
      id: Date.now(),
      destType,
      destName,
      feeNaira,
    });
  };

  const handleGoHomeFromDrive = useCallback(
    (_summary?: ShiftLedgerSummary) => {
      soundEngine.stopEngine();
      updateSave({
        walletNaira: gameStateRef.current.walletNaira,
        streetCred: gameStateRef.current.streetCred,
        needsEndOfDayDeposit: false,
      });
      setIsBankModalOpen(false);
      setIsHome2DOpen(true);

      if (saveData.danfoPendingHomeSpawn) {
        const nextOwned = Array.from(
          new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), 'RUSTIC_VAN'])
        ) as BusModelId[];
        const busKegGrant = appendBusKegIfBus(
          'RUSTIC_VAN',
          saveData.jerrycans || gameStateRef.current.jerrycans || []
        );
        updateSave({
          ownedVehicles: nextOwned,
          danfoPendingHomeSpawn: false,
          danfoSpawnedAtBusStop: true,
          ...(busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {}),
        });

        const deliveryMsgId = 'msg-chinedu-danfo-delivered';
        const alreadyRead = (saveData.readMessageIds || []).includes(deliveryMsgId);
        setGameState((prev) => {
          const exists = prev.messages?.some((m) => m.id === deliveryMsgId);
          const withKeg = busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {};
          if (exists) return { ...prev, ...withKeg };
          return {
            ...prev,
            ...withKeg,
            messages: [
              {
                id: deliveryMsgId,
                sender: 'Brother Chinedu (Park Chairman)',
                avatar: '🚌',
                preview: 'Rustic Danfo Delivered at Ikeja Bus Stop!',
                fullText:
                  'Your Keke trip is done and you made it Home! Check Ikeja Departure Bay / Motor Park Bus Stop — your 14-seat Rustic Danfo is parked and waiting (with a 25L Bus Fuel Keg in the trunk). Walk up to board it anytime, and rent your old Keke out for ₦10,000/week in Out Drive!',
                timestamp: 'Just now',
                unread: !alreadyRead,
                isRead: alreadyRead,
                createdDay: saveData.dayNumber || 1,
                expiresDay: (saveData.dayNumber || 1) + PHONE_MESSAGE_EXPIRY_DAYS,
              },
              ...(prev.messages || []),
            ],
          };
        });

        soundEngine.playUpgradeChime();
        addFeedMessage(
          `🚌 RUSTIC DANFO DELIVERED AT BUS STOP! Your Keke trip is over & you reached Home — head to the Bus Stop to board your Danfo${busKegGrant.addedKeg ? ' (+ Free 25L Bus Fuel Keg added!)' : ''} or rent out your old Keke for ₦10k/week!`
        );
        useDanfoStore.getState().pushTundaPost(
          {
            eventKey: 'upgrade-rustic-danfo',
            category: 'PLAYER SPOTLIGHT',
            statusBadge: 'BREAKING • LIVE',
            location: 'Ikeja Central Motor Park',
            title: 'Keke-to-Danfo upgrade! Brother Chinedu parks yellow Rustic Danfo at the Bus Stop!',
            content:
              'Fresh off finishing a Keke trip and resting at home, a rising street hustler now has a 14-seater Rustic Danfo parked at the Bus Stop — while renting the old Keke for ₦10,000/week.',
            comments: [
              { user: '@park_chairman', text: 'Na big boy league now! Watch out for Zone 2 LASTMA on express!' },
              { user: '@danfo_pilot_01', text: '14-seater capacity go print Naira every trip!' },
            ],
            baseLikes: 5180,
          },
          300000
        );
      }
    },
    [handleFinishShift, saveData.danfoPendingHomeSpawn, saveData.ownedVehicles, saveData.jerrycans, saveData.readMessageIds, updateSave, addFeedMessage]
  );

  const unreadCount =
    gameState.messages?.filter((m) => (m.isRead !== undefined ? !m.isRead : m.unread)).length || 0;
  const activeBusPreset = BUS_PRESETS[selectedBusId] || BUS_PRESETS['KEKE_NAPEP'];

  // Drain Needs globally every 15 seconds while driving (reduces full-App re-render churn on long shifts)
  useEffect(() => {
    if (gameState.screen !== 'SHIFT_ACTIVE') return;
    const interval = setInterval(() => {
      setGameState((prev) => {
        const n = prev.needs;
        return {
          ...prev,
          needs: {
            hunger: Math.max(0, n.hunger - 1.5),
            energy: Math.max(0, n.energy - 0.9),
            fun: Math.max(0, n.fun - 1.2),
            social: Math.max(0, n.social - 0.6),
            hygiene: Math.max(0, n.hygiene - 0.3),
            bladder: Math.max(0, n.bladder - 1.8),
          },
        };
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [gameState.screen]);

  const isVehicleEngineRunningRef = useRef<boolean>(false);

  const handleEngineStateChange = useCallback((running: boolean) => {
    isVehicleEngineRunningRef.current = running;
    if (!running) {
      setAcActive(false);
    }
  }, []);

  const handleToggleAc = useCallback(() => {
    if (!isVehicleEngineRunningRef.current) {
      setAcActive(false);
      addFeedMessage('🔑 ENGINE OFF: Start your vehicle engine first before turning on the AC!');
      return;
    }
    const busId = saveData.selectedBusId || 'KEKE_NAPEP';
    const preset = BUS_PRESETS[busId];
    const spec = DEALERSHIP_VEHICLE_MAP[busId];
    const hasAC = spec ? spec.hasAC : Boolean(preset?.hasAC);
    if (!hasAC) {
      setAcActive(false);
      addFeedMessage(`🌡️ ${preset?.name || 'This vehicle'} has no factory AC.`);
      return;
    }
    const maint = (saveData.vehicleMaintenance || {})[busId];
    const compHealth = maint?.acCompressorHealth ?? (maint?.acWorking === false ? 0 : 100);
    if ((maint && maint.acWorking === false) || compHealth <= AC_COMPRESSOR_FAIL_THRESHOLD) {
      setAcActive(false);
      addFeedMessage('❄️⚠️ AC Compressor failed! Buy a brand-new AC Compressor from Ladipo Auto Market (1210m) or Express Auto Parts.');
      return;
    }
    setAcActive((prev) => {
      const next = !prev;
      addFeedMessage(next ? `❄️ AC ON: Cabin cooling active (Compressor ${Math.round(compHealth)}% · +18% fuel burn).` : '🌬️ AC OFF: Saving fuel & compressor.');
      return next;
    });
  }, [saveData.selectedBusId, saveData.vehicleMaintenance, addFeedMessage]);

  const handleBuyBusiness = useCallback(
    (bizId: string, payFrom: 'WALLET' | 'BANK'): boolean => {
      const listing = AGENCY_BUSINESS_LISTINGS.find((b) => b.id === bizId);
      if (!listing) return false;
      const existing = saveData.ownedBusinesses || [];
      if (existing.some((b) => b.id === bizId)) {
        addFeedMessage(`🏭 You already own ${listing.name}!`);
        return false;
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < listing.purchasePriceNaira) {
        addFeedMessage(
          `❌ Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} balance for ${listing.name} (₦${listing.purchasePriceNaira.toLocaleString()})!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - listing.purchasePriceNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - listing.purchasePriceNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthlyPayout = listing.monthlyIncomeNaira || listing.dailyIncomeNaira * 30;
      const newRecord: OwnedBusinessRecord = {
        id: listing.id,
        name: listing.name,
        location: listing.location,
        category: 'BUSINESS',
        purchasePriceNaira: listing.purchasePriceNaira,
        dailyIncomeNaira: listing.dailyIncomeNaira,
        monthlyIncomeNaira: monthlyPayout,
        purchasedDay: currentDay,
        lastCollectedDay: currentDay,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-biz-${Date.now()}`,
        title: `Acquired Business: ${listing.name}`,
        amount: listing.purchasePriceNaira,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedBusinesses: [...existing, newRecord],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      soundEngine.playCoin();
      addFeedMessage(
        `🏭 BUSINESS ACQUIRED: ${listing.name} pays +₦${monthlyPayout.toLocaleString()}/month straight into your Bank (first payout on Day ${currentDay + 30})!`
      );
      return true;
    },
    [
      saveData.ownedBusinesses,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleRentCommercial = useCallback(
    (propId: string, payFrom: 'WALLET' | 'BANK'): boolean => {
      const listing = AGENCY_RENTAL_LISTINGS.find((r) => r.id === propId);
      if (!listing) return false;
      const existing = saveData.rentedCommercial || [];
      if (existing.some((p) => p.id === propId)) {
        addFeedMessage(`🏢 You are already leasing ${listing.name}!`);
        return false;
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < listing.monthlyRentNaira) {
        addFeedMessage(
          `❌ Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} balance for monthly lease (₦${listing.monthlyRentNaira.toLocaleString()})!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - listing.monthlyRentNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - listing.monthlyRentNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthlyPayout = listing.monthlyIncomeNaira || listing.dailyIncomeNaira * 30;
      const newProp: RentedCommercialProperty = {
        id: listing.id,
        name: listing.name,
        location: listing.location,
        kind: listing.kind,
        monthlyRentNaira: listing.monthlyRentNaira,
        dailyIncomeNaira: listing.dailyIncomeNaira,
        monthlyIncomeNaira: monthlyPayout,
        rentedDay: currentDay,
        nextRentDueDay: currentDay + 30,
        lastCollectedDay: currentDay,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-comm-${Date.now()}`,
        title: `Leased ${listing.kind}: ${listing.name}`,
        amount: listing.monthlyRentNaira,
        kind: 'DEBIT',
        category: 'RENT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        rentedCommercial: [...existing, newProp],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      soundEngine.playCoin();
      addFeedMessage(
        `🏢 LEASE SIGNED: ${listing.name} earns +₦${monthlyPayout.toLocaleString()}/month (30-day cycle · Next rent: Day ${currentDay + 30})!`
      );
      return true;
    },
    [
      saveData.rentedCommercial,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handlePlaceImportOrder = useCallback(
    (
      order: {
        kind: 'VEHICLE' | 'GOODS' | 'ENGINE' | 'PART';
        vehicleId?: BusModelId;
        partId?: string;
        partQty?: number;
        forResale?: boolean;
        title: string;
        isAccidented?: boolean;
        damagedParts?: string[];
        costNaira: number;
        clearingFeeNaira: number;
        expectedProfitNaira?: number;
        alreadyAgentPriced?: boolean;
        useOwnedShipId?: string;
      },
      payFrom: 'WALLET' | 'BANK'
    ): boolean => {
      const ownedShips = saveData.ownedFreightShips || [];
      const activeVoyages = saveData.freightVoyages || [];
      const chosenShip = order.useOwnedShipId
        ? ownedShips.find(
            (s) => s.id === order.useOwnedShipId && !activeVoyages.some((v) => !v.claimed && v.shipId === s.id)
          )
        : undefined;
      const hasAgentLicense = Boolean(saveData.hasImportLicense);
      const effectivePricing =
        hasAgentLicense && !order.alreadyAgentPriced
          ? getImportOrderPricing(order.costNaira, order.clearingFeeNaira, order.kind, true)
          : {
              finalCostNaira: order.costNaira,
              finalClearingNaira: order.clearingFeeNaira,
              isAgentPrice: Boolean(order.alreadyAgentPriced && hasAgentLicense),
            };
      const finalCostNaira = effectivePricing.finalCostNaira;
      const finalClearingFeeNaira = chosenShip ? 0 : effectivePricing.finalClearingNaira;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < finalCostNaira) {
        addFeedMessage(
          `❌ Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} funds for import order (₦${finalCostNaira.toLocaleString()})!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - finalCostNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - finalCostNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const isResaleFlag =
        Boolean(order.forResale) ||
        (order.kind === 'VEHICLE' && Boolean(order.vehicleId && (saveData.ownedVehicles || []).includes(order.vehicleId)));
      const newOrder: ImportOrderRecord = {
        id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: order.kind,
        vehicleId: order.vehicleId,
        partId: order.partId,
        partQty: order.partQty,
        forResale: isResaleFlag,
        shipId: chosenShip?.id,
        title: order.title,
        isAccidented: Boolean(order.isAccidented),
        damagedParts: order.damagedParts || [],
        costPaidNaira: finalCostNaira,
        clearingFeeNaira: finalClearingFeeNaira,
        expectedProfitNaira: order.expectedProfitNaira,
        orderedDay: currentDay,
        arrivalDay: currentDay + 1,
        cleared: false,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-imp-${Date.now()}`,
        title: `Apapa Import Order${chosenShip ? ` [${chosenShip.shipName} · ₦0 Fee]` : effectivePricing.isAgentPrice ? ' [Agent -12%]' : ''}${isResaleFlag ? ' (Resell Stock)' : ''}: ${order.title}`,
        amount: finalCostNaira,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        importOrders: [newOrder, ...(saveData.importOrders || [])],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        chosenShip
          ? `🚢 OWNED VESSEL (${chosenShip.shipName}): ${order.title} sails to Apapa Port on Day ${newOrder.arrivalDay} with ₦0 customs/port fee!`
          : `🚢 SHIPPING ORDERED: ${order.title}${isResaleFlag ? ' (For Resale)' : ''} arrives at Apapa Port (5270m) on Day ${newOrder.arrivalDay} (or expedite at port)!`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.importOrders,
      saveData.ownedVehicles,
      saveData.hasImportLicense,
      saveData.ownedFreightShips,
      saveData.freightVoyages,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClearImportOrder = useCallback(
    (orderId: string, payFrom: 'WALLET' | 'BANK', expedite: boolean = false): boolean => {
      const orders = saveData.importOrders || [];
      const target = orders.find((o) => o.id === orderId && !o.cleared);
      if (!target) return false;
      const baseClearFee = target.shipId ? 0 : target.clearingFeeNaira;
      const totalFee = baseClearFee + (expedite ? 25_000 : 0);
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < totalFee) {
        addFeedMessage(
          `❌ Need ₦${totalFee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to clear ${target.title}!`
        );
        return false;
      }

      const nextWallet = payFrom === 'WALLET' ? walletNaira - totalFee : walletNaira;
      let nextBank = payFrom === 'BANK' ? bankBalanceNaira - totalFee : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const updatedOrders = orders.map((o) => (o.id === orderId ? { ...o, cleared: true } : o));
      let nextMaintMap = { ...(saveData.vehicleMaintenance || {}) };
      let nextPortStored = [...(saveData.portStoredVehicles || [])];
      let nextAccidentTasks = [...(saveData.accidentRepairTasks || [])];
      let nextOwnedParts = { ...(saveData.ownedAutoParts || {}) };
      let clearedPortUnit: PortStoredVehicle | null = null;
      const logs: FinanceLogEntry[] = totalFee > 0
        ? [
            {
              id: `fin-clear-${Date.now()}`,
              title: `Apapa Customs Clearing: ${target.title}`,
              amount: totalFee,
              kind: 'DEBIT',
              category: 'IMPORT',
              time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
              dayNumber: currentDay,
            },
          ]
        : [];

      if (target.kind === 'VEHICLE' && target.vehicleId) {
        const vId = target.vehicleId;
        const spec = DEALERSHIP_VEHICLE_MAP[vId];
        const preset = BUS_PRESETS[vId] || BUS_PRESETS.COROLLA_2007;
        const isAcc = Boolean(target.isAccidented);
        const parts = isAcc
          ? target.damagedParts && target.damagedParts.length > 0
            ? target.damagedParts
            : ['ENGINE_BLOCK', 'RADIATOR', 'BUMPER_FRAME']
          : [];
        const mileageKm = isAcc
          ? Math.round(78_000 + Math.random() * 82_000)
          : Math.round(28_000 + Math.random() * 52_000);
        clearedPortUnit = {
          id: `port-${vId}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          vehicleId: vId,
          title: target.title,
          source: 'IMPORT',
          costPaidNaira: target.costPaidNaira || 0,
          clearingFeeNaira: totalFee,
          mileageKm,
          isAccidented: isAcc,
          damagedParts: parts,
          clearedDay: currentDay,
          forResale: Boolean(target.forResale),
          specs: {
            topSpeedKmh: spec?.speed ?? preset.maxSpeed ?? 120,
            capacity: spec?.capacity ?? preset.capacity ?? 4,
            hasAC: Boolean(spec?.hasAC ?? preset.hasAC),
            isElectric: Boolean(spec?.isElectric),
            category: spec?.category ?? 'CAR',
          },
        };
        nextPortStored = [clearedPortUnit, ...nextPortStored];

        if (isAcc) {
          nextAccidentTasks = [
            {
              id: `acctask-imp-${vId}-${Date.now()}`,
              vehicleId: vId,
              portUnitId: clearedPortUnit.id,
              vehicleName: target.title,
              missingParts: parts,
              createdDay: currentDay,
              location: 'PORT_YARD',
              source: 'IMPORT',
              mileageKm,
              costPaidNaira: (target.costPaidNaira || 0) + totalFee,
              status: 'AWAITING_PARTS',
            },
            ...nextAccidentTasks,
          ];
        }
      } else if (target.kind === 'GOODS') {
        const profit = target.expectedProfitNaira || 0;
        nextBank += profit;
        logs.unshift({
          id: `fin-goods-${Date.now()}`,
          title: `Apapa Cargo Sale: ${target.title}`,
          amount: profit,
          kind: 'CREDIT',
          category: 'IMPORT',
          time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
          dayNumber: currentDay,
        });
      } else if (target.kind === 'PART') {
        const pId = target.partId || 'RADIATOR';
        const pQty = Math.max(1, target.partQty || 1);
        nextOwnedParts[pId] = (nextOwnedParts[pId] || 0) + pQty;
      } else if (target.kind === 'ENGINE') {
        const engVid = target.vehicleId || saveData.selectedBusId;
        const prevM = nextMaintMap[engVid] || {
          lastServicedDay: currentDay,
          engineHealth: 100,
          engineKnocked: false,
          acWorking: DEALERSHIP_VEHICLE_MAP[engVid]?.hasAC ?? true,
          isAccidented: false,
          damagedParts: [],
        };
        nextMaintMap[engVid] = {
          ...prevM,
          engineHealth: 100,
          engineKnocked: false,
          lastServicedDay: currentDay,
        };
      }

      const nextLogs = [...logs, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        importOrders: updatedOrders,
        vehicleMaintenance: nextMaintMap,
        portStoredVehicles: nextPortStored,
        accidentRepairTasks: nextAccidentTasks,
        ownedAutoParts: nextOwnedParts,
        financeLogs: nextLogs,
      });

      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));

      soundEngine.playBankTellerStamp();
      soundEngine.playUpgradeChime();
      if (target.kind === 'VEHICLE' && clearedPortUnit) {
        if (clearedPortUnit.isAccidented) {
          const partsLabel = clearedPortUnit.damagedParts
            .map((p) => AUTO_PART_IMPORT_MAP[p]?.name || REPAIR_PART_MAP[p]?.name || p)
            .join(', ');
          addFeedMessage(
            `⚓ STORED AT APAPA PORT (SALVAGE): ${target.title} (${clearedPortUnit.mileageKm.toLocaleString()} km) is parked in Port Yard missing [${partsLabel}]. Collect/import parts, tow to Mechanic for 1-week fix, drive away, or sell at Port!`
          );
        } else {
          addFeedMessage(
            `⚓ STORED AT APAPA PORT: ${target.title} (${clearedPortUnit.mileageKm.toLocaleString()} km) cleared customs and is stored in the Port Yard until you drive it away, tow it, or sell at Port!`
          );
        }
      } else if (target.kind === 'GOODS') {
        addFeedMessage(
          `⚓ CONTAINER SOLD: Cleared ${target.title} & banked +₦${(target.expectedProfitNaira || 0).toLocaleString()} wholesale payout!`
        );
      } else if (target.kind === 'PART') {
        const pName = AUTO_PART_IMPORT_MAP[target.partId || 'RADIATOR']?.name || target.title;
        addFeedMessage(
          `🔩 PART PICKED UP AT PORT: ${target.partQty || 1}× ${pName} added to your Parts Crate! Deliver with your car to any Mechanic Bay for 1-week rebuild.`
        );
      } else {
        addFeedMessage(`🔧 ENGINE CLEARED: Replacement engine installed & restored to 100% health!`);
      }
      return true;
    },
    [
      saveData.importOrders,
      saveData.selectedBusId,
      saveData.vehicleMaintenance,
      saveData.portStoredVehicles,
      saveData.accidentRepairTasks,
      saveData.ownedAutoParts,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellImportedVehicle = useCallback(
    (unitId: string, payoutTarget: 'BANK' | 'WALLET' = 'BANK'): boolean => {
      if ((saveData.officeEmployees || []).length === 0) {
        addFeedMessage('👔 Hire at least 1 NPC staff member in Phone → MyBiz first — only your NPC staff can sell cars!');
        return false;
      }
      const units = saveData.importedResaleUnits || [];
      const target = units.find((u) => u.id === unitId);
      if (!target) {
        addFeedMessage('⚠️ Imported resale unit not found.');
        return false;
      }
      const salePrice = target.resaleValueNaira;
      const invested = (target.costPaidNaira || 0) + (target.clearingFeeNaira || 0);
      const netProfit = salePrice - invested;
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + salePrice : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + salePrice : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-importflip-${Date.now()}`,
        title: `Imported Car Flip: ${target.title}`,
        amount: salePrice,
        kind: 'CREDIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextUnits = units.filter((u) => u.id !== unitId);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        importedResaleUnits: nextUnits,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `💰 IMPORT FLIPPED: Sold ${target.title} for ₦${salePrice.toLocaleString()} to ${payoutTarget === 'BANK' ? 'Bank' : 'Wallet'} (${netProfit >= 0 ? '+' : '-'}₦${Math.abs(netProfit).toLocaleString()} profit)!`
      );
      return true;
    },
    [
      saveData.importedResaleUnits,
      saveData.officeEmployees,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleStartExportBusiness = useCallback(
    (item: ExportBusinessCatalogItem, payFrom: 'WALLET' | 'BANK'): boolean => {
      const existing = saveData.ownedExportBusinesses || [];
      if (existing.some((b) => b.businessId === item.id)) {
        addFeedMessage(`✅ You already own ${item.name}!`);
        return false;
      }
      if (playerNetWorthNaira < item.minNetWorthNaira) {
        addFeedMessage(
          `🔒 NAHCO Export Rejected: Build your Net Worth to ₦${item.minNetWorthNaira.toLocaleString()} before launching ${item.name}.`
        );
        return false;
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < item.setupCostNaira) {
        addFeedMessage(
          `❌ Need ₦${item.setupCostNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Pocket Cash'} to establish ${item.name}!`
        );
        return false;
      }
      const nextDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - item.setupCostNaira : bankBalanceNaira;
      const nextWallet = payFrom === 'WALLET' ? walletNaira - item.setupCostNaira : walletNaira;
      const monthlyPassive = item.monthlyPassiveNaira || item.dailyPassiveNaira * 30;
      const record: OwnedExportBusinessRecord = {
        businessId: item.id,
        name: item.name,
        targetMarket: item.targetMarket,
        setupPaidNaira: item.setupCostNaira,
        dailyPassiveNaira: item.dailyPassiveNaira,
        monthlyPassiveNaira: monthlyPassive,
        startedDay: nextDay,
        lastPassiveDay: nextDay,
        totalShipments: 0,
        totalExportRevenueNaira: 0,
      };
      const finEntry: FinanceLogEntry = {
        id: `fin-export-setup-${Date.now()}`,
        title: `NAHCO Export License: ${item.name}`,
        amount: item.setupCostNaira,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: nextDay,
      };
      const nextLogs = [finEntry, ...(saveData.financeLogs || gameState.financeLogs || [])].slice(0, 40);
      updateSave({
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        ownedExportBusinesses: [...existing, record],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      addFeedMessage(
        `🛫 EXPORT COMPANY REGISTERED: ${item.name} launched at NAHCO (+₦${monthlyPassive.toLocaleString()}/month passive + shipments to ${item.targetMarket})!`
      );
      return true;
    },
    [
      saveData.ownedExportBusinesses,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      gameState.shiftClockDisplay,
      gameState.financeLogs,
      playerNetWorthNaira,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleDispatchExportShipment = useCallback(
    (businessId: string, payFrom: 'WALLET' | 'BANK'): boolean => {
      const ownedList = saveData.ownedExportBusinesses || [];
      const owned = ownedList.find((b) => b.businessId === businessId);
      if (!owned) return false;
      const curDay = saveData.dayNumber || gameState.dayNumber || 1;
      const curMonthIdx = Math.floor((curDay - 1) / 30);
      const shipmentsThisMonth = (saveData.exportShipments || []).filter(
        (s) => Math.floor((Math.max(1, s.dispatchedDay || 1) - 1) / 30) === curMonthIdx
      ).length;
      if (shipmentsThisMonth >= EXPORT_MAX_MONTHLY_SHIPMENTS) {
        addFeedMessage(
          `🚫 MONTHLY EXPORT CAP REACHED: NAHCO allows max ${EXPORT_MAX_MONTHLY_SHIPMENTS} shipments per 30-day month (${shipmentsThisMonth}/${EXPORT_MAX_MONTHLY_SHIPMENTS} used).`
        );
        return false;
      }

      const costs: Record<string, { ship: number; rev: number; days: number; prod: string }> = {
        'export-adire-london': { ship: 2_200_000, rev: 6_800_000, days: 1, prod: 'Adire & Ankara Luxury Shipment' },
        'export-agro-eu': { ship: 6_500_000, rev: 18_900_000, days: 2, prod: 'Processed Cocoa & Cashew Air-Pallet' },
        'export-cosmetics-us': { ship: 12_000_000, rev: 34_500_000, days: 2, prod: 'Naija Botanicals Skincare Batch' },
        'export-afro-tech': { ship: 24_000_000, rev: 68_000_000, days: 2, prod: 'Afrobeats Studio Hardware Freight' },
        'export-petro-epe': { ship: 48_000_000, rev: 138_000_000, days: 3, prod: 'Epe Polymer & Petrochemical Cargo' },
      };
      const spec = costs[businessId];
      if (!spec) return false;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.ship) {
        addFeedMessage(`❌ Need ₦${spec.ship.toLocaleString()} for NAHCO air-freight charges!`);
        return false;
      }
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.ship : bankBalanceNaira;
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.ship : walletNaira;
      const shipment: ExportShipmentRecord = {
        id: `exp-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        businessId,
        title: spec.prod,
        targetMarket: owned.targetMarket,
        shippingCostNaira: spec.ship,
        payoutNaira: spec.rev,
        dispatchedDay: curDay,
        arrivalDay: curDay + spec.days,
        collected: false,
      };
      const finEntry: FinanceLogEntry = {
        id: `fin-exp-ship-${Date.now()}`,
        title: `NAHCO Export Freight: ${spec.prod}`,
        amount: spec.ship,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: curDay,
      };
      const nextLogs = [finEntry, ...(saveData.financeLogs || gameState.financeLogs || [])].slice(0, 40);
      const updatedOwned = ownedList.map((b) =>
        b.businessId === businessId ? { ...b, totalShipments: b.totalShipments + 1 } : b
      );
      updateSave({
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        ownedExportBusinesses: updatedOwned,
        exportShipments: [shipment, ...(saveData.exportShipments || [])],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      addFeedMessage(
        `🛫 CARGO DISPATCHED (${shipmentsThisMonth + 1}/${EXPORT_MAX_MONTHLY_SHIPMENTS} this month): ${spec.prod} flown to ${owned.targetMarket}! Arrives Day ${curDay + spec.days} (settles at ₦${EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/week).`
      );
      return true;
    },
    [
      saveData.ownedExportBusinesses,
      saveData.exportShipments,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      gameState.shiftClockDisplay,
      gameState.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleCollectExportPayout = useCallback(
    (shipmentId: string): boolean => {
      const shipments = saveData.exportShipments || [];
      const target = shipments.find((s) => s.id === shipmentId && !s.collected);
      const curDay = saveData.dayNumber || gameState.dayNumber || 1;
      if (!target || curDay < target.arrivalDay) return false;

      const weeklyAmt = Math.min(EXPORT_WEEKLY_PAYOUT_NGN, target.payoutNaira);
      const remaining = Math.max(0, target.payoutNaira - weeklyAmt);
      const nextPayoutDay = curDay + EXPORT_PAYOUT_INTERVAL_DAYS;
      const nextBank = bankBalanceNaira + weeklyAmt;

      const ticket: ExportPayoutTicket = {
        id: `expt-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        shipmentId: target.id,
        businessId: target.businessId,
        title: target.title,
        targetMarket: target.targetMarket,
        totalNaira: target.payoutNaira,
        paidNaira: weeklyAmt,
        remainingNaira: remaining,
        weeklyAmountNaira: EXPORT_WEEKLY_PAYOUT_NGN,
        createdDay: curDay,
        nextPayoutDay,
        weeksPaid: 1,
        status: remaining > 0 ? 'ACTIVE' : 'COMPLETED',
      };

      const updatedShipments = shipments.map((s) =>
        s.id === shipmentId ? { ...s, collected: true } : s
      );
      const updatedOwned = (saveData.ownedExportBusinesses || []).map((b) =>
        b.businessId === target.businessId
          ? { ...b, totalExportRevenueNaira: b.totalExportRevenueNaira + target.payoutNaira }
          : b
      );
      const finEntry: FinanceLogEntry = {
        id: `fin-exp-pay-${Date.now()}`,
        title: `NAHCO Export Weekly Remittance #1 (${target.title})`,
        amount: weeklyAmt,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameState.shiftClockDisplay || '08:00 AM',
        dayNumber: curDay,
      };
      const nextLogs = [finEntry, ...(saveData.financeLogs || gameState.financeLogs || [])].slice(0, 40);
      const nextTickets = [ticket, ...(saveData.exportPayoutTickets || [])].slice(0, 30);

      const nextTaxRecords = addBusinessTaxRevenue(saveData.businessTaxRecords, curDay, target.payoutNaira);
      updateSave({
        bankBalanceNaira: nextBank,
        exportShipments: updatedShipments,
        exportPayoutTickets: nextTickets,
        ownedExportBusinesses: updatedOwned,
        businessTaxRecords: nextTaxRecords,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      addFeedMessage(
        remaining > 0
          ? `💸 EXPORT WEEKLY PAYOUT STARTED: +₦${weeklyAmt.toLocaleString()} credited now! Remaining ₦${remaining.toLocaleString()} from ${target.targetMarket} pays ₦${EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/week until complete.`
          : `💸 EXPORT WIRE CLEARED: +₦${weeklyAmt.toLocaleString()} from ${target.targetMarket} deposited to Bank!`
      );
      return true;
    },
    [
      saveData.exportShipments,
      saveData.exportPayoutTickets,
      saveData.ownedExportBusinesses,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      gameState.shiftClockDisplay,
      gameState.financeLogs,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBookHotel = useCallback(
    (hotel: LagosHotelSpec, nights: number, payFrom: 'WALLET' | 'BANK'): boolean => {
      const cleanNights = Math.max(1, Math.min(14, Math.round(nights)));
      const totalCost = hotel.nightlyRateNaira * cleanNights;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < totalCost) {
        addFeedMessage(
          `❌ Need ₦${totalCost.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to book ${hotel.name}!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - totalCost : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - totalCost : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const booking: BookedHotelRecord = {
        hotelId: hotel.id,
        bookedDay: currentDay,
        checkOutDay: currentDay + cleanNights,
        nights: cleanNights,
        currentFloor: 1,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-hotel-${Date.now()}`,
        title: `Short-Let Stay (${hotel.name}, ${cleanNights}N)`,
        amount: totalCost,
        kind: 'DEBIT',
        category: 'HOTEL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        bookedHotel: booking,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `🏨 SHORT-LET BOOKED: ${hotel.name} (${cleanNights} night${cleanNights > 1 ? 's' : ''})! Check in via Phone or drive to ${hotel.z}m.`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleUpdateHotelFloor = useCallback(
    (floor: number) => {
      if (!saveData.bookedHotel) return;
      updateSave({
        bookedHotel: {
          ...saveData.bookedHotel,
          currentFloor: Math.max(1, Math.round(floor)),
        },
      });
    },
    [saveData.bookedHotel, updateSave]
  );

  const handleCheckOutHotel = useCallback(() => {
    updateSave({ bookedHotel: null });
    setIsHotel2DOpen(null);
    addFeedMessage('🛎️ Checked out of your Lagos Short-Let suite!');
  }, [updateSave, addFeedMessage]);

  const handleBuyDrug = useCallback(
    (drugId: DrugItemId, qty: number): boolean => {
      const drug = DRUG_MAP[drugId];
      if (!drug) return false;
      const cleanQty = Math.max(1, Math.round(qty));
      const cost = drug.buyPriceNaira * cleanQty;
      if (walletNaira < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} pocket cash for ${drug.name}!`);
        return false;
      }
      const curBagUsed = getBagTotalItems(
        gameStateRef.current.inventory,
        saveData.drugInventory || {},
        saveData.kushGrams ?? 0
      );
      const bagFree = Math.max(0, BAG_MAX_ITEMS - curBagUsed);
      const putInBag = Math.min(cleanQty, bagFree);
      const overflowToBoxes = cleanQty - putInBag;
      const curBoxes = saveData.homeStorageBoxes || [];
      let nextBoxes = curBoxes;
      if (overflowToBoxes > 0) {
        const homeFree = getTotalHomeStorageFree(curBoxes);
        if (homeFree < overflowToBoxes) {
          addFeedMessage(
            `🎒 BAG LIMIT (${curBagUsed}/${BAG_MAX_ITEMS}): Need room for ${cleanQty}x ${drug.streetAlias}. Stash items in Home 3D Boxes or Vehicle Hidden Storage first!`
          );
          return false;
        }
        nextBoxes = depositIntoHomeBoxes(
          curBoxes,
          buildDrugStoredItem(drugId, overflowToBoxes),
          overflowToBoxes
        ).updatedBoxes;
      }

      const nextWallet = walletNaira - cost;
      const prevInv = saveData.drugInventory || {};
      const nextInv =
        putInBag > 0 ? { ...prevInv, [drugId]: (prevInv[drugId] || 0) + putInBag } : prevInv;
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + Math.round(drug.heatPerUnit * 0.4 * cleanQty));
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-plugbuy-${Date.now()}`,
        title: `Street Plug Supply (${cleanQty}x ${drug.streetAlias})`,
        amount: cost,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        drugInventory: nextInv,
        ...(overflowToBoxes > 0 ? { homeStorageBoxes: nextBoxes } : {}),
        streetHeat: nextHeat,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      addFeedMessage(
        overflowToBoxes > 0
          ? `🕶️ STASHED ${putInBag}x in Bag & ${overflowToBoxes}x sent to Home 3D Storage Box (${drug.name}) · Police Heat ${nextHeat}/100!`
          : `🕶️ STASHED ${cleanQty}x ${drug.name} · Police Heat now ${nextHeat}/100!`
      );
      return true;
    },
    [walletNaira, saveData.drugInventory, saveData.kushGrams, saveData.homeStorageBoxes, saveData.streetHeat, saveData.dayNumber, saveData.financeLogs, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleSellDrug = useCallback(
    (drugIdOrAll: DrugItemId | 'ALL'): boolean => {
      const prevInv = saveData.drugInventory || {};
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      let totalPayout = 0;
      let addedHeat = 0;
      const nextInv: Partial<Record<DrugItemId, number>> = { ...prevInv };
      let label = '';

      if (drugIdOrAll === 'ALL') {
        let soldCount = 0;
        (Object.keys(prevInv) as DrugItemId[]).forEach((id) => {
          const count = prevInv[id] || 0;
          const drug = DRUG_MAP[id];
          if (count > 0 && drug) {
            totalPayout += drug.sellPriceNaira * count;
            addedHeat += drug.heatPerUnit * count;
            soldCount += count;
            delete nextInv[id];
          }
        });
        if (soldCount <= 0) return false;
        label = `Cleared entire stash (${soldCount} packs)`;
      } else {
        const drug = DRUG_MAP[drugIdOrAll];
        const held = prevInv[drugIdOrAll] || 0;
        if (!drug || held <= 0) return false;
        totalPayout = drug.sellPriceNaira;
        addedHeat = drug.heatPerUnit;
        if (held - 1 <= 0) {
          delete nextInv[drugIdOrAll];
        } else {
          nextInv[drugIdOrAll] = held - 1;
        }
        label = `Sold 1x ${drug.streetAlias}`;
      }

      const nextWallet = walletNaira + totalPayout;
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + addedHeat);
      const logEntry: FinanceLogEntry = {
        id: `fin-plugsell-${Date.now()}`,
        title: `Street Plug Sale (${label})`,
        amount: totalPayout,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        drugInventory: nextInv,
        streetHeat: nextHeat,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      addFeedMessage(`💸 ${label}: +₦${totalPayout.toLocaleString()} cash! Watch out — Police Heat is ${nextHeat}/100!`);
      return true;
    },
    [walletNaira, saveData.drugInventory, saveData.streetHeat, saveData.dayNumber, saveData.financeLogs, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleConfiscateAndSettle = useCallback(
    (fineNaira: number) => {
      const cleanFine = Math.max(0, Math.round(fineNaira));
      const fromWallet = Math.min(walletNaira, cleanFine);
      const fromBank = Math.min(bankBalanceNaira, cleanFine - fromWallet);
      const nextWallet = Math.max(0, walletNaira - fromWallet);
      const nextBank = Math.max(0, bankBalanceNaira - fromBank);
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-ndlae-${Date.now()}`,
        title: 'Police / NDLAE Confiscation Bail',
        amount: fromWallet + fromBank,
        kind: 'DEBIT',
        category: 'FINE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const activeBusId = saveData.selectedBusId || 'KEKE_NAPEP';
      const nextVehicleStash = { ...(saveData.vehicleHiddenStorage || {}) };
      delete nextVehicleStash[activeBusId];
      const nextVehicleItems = { ...(saveData.vehicleStorageItems || {}) };
      delete nextVehicleItems[activeBusId];
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        drugInventory: {},
        vehicleHiddenStorage: nextVehicleStash,
        vehicleStorageItems: nextVehicleItems,
        streetHeat: 0,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      addFeedMessage(`🚔 POLICE BAIL SETTLED (-₦${(fromWallet + fromBank).toLocaleString()}): Contraband & active vehicle storage confiscated, Heat cleared to 0.`);
    },
    [walletNaira, bankBalanceNaira, saveData.dayNumber, saveData.financeLogs, saveData.selectedBusId, saveData.vehicleHiddenStorage, saveData.vehicleStorageItems, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const buildDarkwebOrdersBatch = useCallback((count = 3): DarkwebCustomerOrder[] => {
    const drugKeys = Object.keys(DRUG_MAP) as DrugItemId[];
    const profiles = [...DARKWEB_CUSTOMER_PROFILES].sort(() => Math.random() - 0.5);
    const out: DarkwebCustomerOrder[] = [];
    for (let i = 0; i < Math.min(count, profiles.length); i++) {
      const p = profiles[i];
      const drugId = drugKeys[Math.floor(Math.random() * drugKeys.length)];
      const spec = DRUG_MAP[drugId];
      const qty = Math.floor(Math.random() * 3) + 1;
      const payoutNaira = Math.round(spec.sellPriceNaira * qty * 1.15);
      out.push({
        id: `dw-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        customerAlias: p.handle,
        drugId,
        qty,
        stopUid: p.stopUid,
        stopName: p.stopName,
        x: p.x,
        z: p.z,
        payoutNaira,
        accepted: false,
        completed: false,
      });
    }
    return out;
  }, []);

  const handleChooseLawAbiding = useCallback(() => {
    const nextCred = (saveData.streetCred || 0) + 5;
    updateSave({
      crimeChoice: 'LAW_ABIDING',
      muiloxBartenderMet: true,
      supplierUnlocked: false,
      supplierErrand: null,
      activeSupplierDrop: null,
      darkwebUnlocked: false,
      streetCred: nextCred,
    });
    setGameState((prev) => ({ ...prev, streetCred: nextCred }));
    addFeedMessage('⚖️ CLEAN HUSTLE CHOSEN: Turned down Rico’s underworld offer (+5 Street Cred).');
  }, [saveData.streetCred, updateSave, addFeedMessage]);

  const handleAskBartenderForSupplier = useCallback(() => {
    if (saveData.supplierUnlocked && saveData.supplierErrand) {
      const err = saveData.supplierErrand;
      const isPickupPhase = (err.phase || 'DELIVER') === 'PICKUP_OSHODI';
      const targetX = isPickupPhase ? (err.pickupX ?? -15.5) : err.x;
      const targetZ = isPickupPhase ? (err.pickupZ ?? 1940) : err.z;
      const targetLabel = isPickupPhase
        ? `Oshodi Test Pickup: ${err.pickupName || 'Oshodi Market Alley'}`
        : `Errand: ${err.stopName}`;
      useDanfoStore.getState().setActiveGpsTarget({
        id: 'crime-supplier-errand',
        uid: isPickupPhase ? 'oshodi-test-pickup' : err.stopUid,
        name: targetLabel,
        district: 'Alhaji Musa Trust Errand',
        category: 'LANDMARK',
        x: targetX,
        z: targetZ,
      });
      addFeedMessage(
        isPickupPhase
          ? `📦 TEST RUN PHASE 1: Go to Oshodi (${err.pickupName || 'Oshodi Market Alley'}, ${targetZ}m) to pick up the sealed package first!`
          : `📦 ERRAND REMINDER: Deliver the Oshodi package to ${err.stopName} (${err.z}m) to earn Alhaji Musa's trust!`
      );
      return;
    }
    const target = SUPPLIER_TRUST_ERRAND_TARGETS[Math.floor(Math.random() * SUPPLIER_TRUST_ERRAND_TARGETS.length)];
    const oshodiSpot = {
      name: 'Oshodi Market Alley Dumpster',
      x: -15.5,
      z: 1940,
    };
    const errand: SupplierErrandState = {
      active: true,
      completed: false,
      phase: 'PICKUP_OSHODI',
      pickupName: oshodiSpot.name,
      pickupX: oshodiSpot.x,
      pickupZ: oshodiSpot.z,
      stopUid: target.dropStopUid,
      stopName: target.dropStopName,
      x: target.dropX,
      z: target.dropZ,
      rewardNaira: target.rewardNaira,
    };
    updateSave({
      crimeChoice: 'CRIMINAL',
      muiloxBartenderMet: true,
      supplierUnlocked: true,
      supplierErrand: errand,
    });
    useDanfoStore.getState().setActiveGpsTarget({
      id: 'crime-supplier-errand',
      uid: 'oshodi-test-pickup',
      name: `Oshodi Test Pickup: ${oshodiSpot.name}`,
      district: 'Oshodi Market • Mainland',
      category: 'LANDMARK',
      x: oshodiSpot.x,
      z: oshodiSpot.z,
    });
    addFeedMessage(
      `🍸 BARTENDER RICO: "Head to Oshodi (${oshodiSpot.name}, ${oshodiSpot.z}m) — drive or book OutDrive there — grab the sealed test package, then drop it at ${errand.stopName}!"`
    );
  }, [saveData.supplierUnlocked, saveData.supplierErrand, updateSave, addFeedMessage]);

  const handlePickupSupplierErrandOshodi = useCallback(() => {
    const err = saveData.supplierErrand;
    if (!err || err.completed || (err.phase || 'DELIVER') !== 'PICKUP_OSHODI') return;
    const nextErrand: SupplierErrandState = {
      ...err,
      phase: 'DELIVER',
    };
    updateSave({ supplierErrand: nextErrand });
    useDanfoStore.getState().setActiveGpsTarget({
      id: 'crime-supplier-errand',
      uid: nextErrand.stopUid,
      name: `Deliver Test Parcel: ${nextErrand.stopName}`,
      district: 'Alhaji Musa Trust Drop',
      category: 'LANDMARK',
      x: nextErrand.x,
      z: nextErrand.z,
    });
    soundEngine.playUpgradeChime();
    addFeedMessage(
      `📦 OSHODI TEST PACKAGE LOADED: Drive carefully to ${nextErrand.stopName} (${nextErrand.z}m) to complete the drop & unlock Alhaji Musa!`
    );
  }, [saveData.supplierErrand, updateSave, addFeedMessage]);

  const handleCompleteSupplierErrand = useCallback(() => {
    const err = saveData.supplierErrand;
    if (!err || err.completed) return;
    const reward = err.rewardNaira || 45_000;
    const nextWallet = walletNaira + reward;
    const nextTrust = Math.max(saveData.supplierTrust ?? 0, 60);
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const logEntry: FinanceLogEntry = {
      id: `fin-errand-${Date.now()}`,
      title: `Supplier Errand Delivered (${err.stopName})`,
      amount: reward,
      kind: 'CREDIT',
      category: 'ILLEGAL',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: currentDay,
    };
    const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
    updateSave({
      walletNaira: nextWallet,
      supplierTrust: nextTrust,
      supplierErrand: { ...err, active: false, completed: true },
      darkwebUnlocked: true,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      financeLogs: nextLogs,
    }));
    const curGps = useDanfoStore.getState().activeGpsTarget;
    if (curGps?.id === 'crime-supplier-errand') {
      useDanfoStore.getState().clearActiveGpsTarget();
    }
    addFeedMessage(
      `📦 TEST RUN COMPLETE (+₦${reward.toLocaleString()})! Street Supplier Alhaji Musa unlocked (${nextTrust}% trust). Check Phone Contacts for Monthly Oshodi Runs & Bulk Kush!`
    );
  }, [saveData.supplierErrand, saveData.supplierTrust, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]);

  const handleStartOshodiCourierRun = useCallback((): boolean => {
    if ((saveData.supplierTrust ?? 0) < 50) {
      addFeedMessage('⚠️ Complete Bartender Rico’s Oshodi test errand first to unlock Alhaji Musa!');
      return false;
    }
    if (saveData.oshodiCourierRun && saveData.oshodiCourierRun.active && !saveData.oshodiCourierRun.completed) {
      const r = saveData.oshodiCourierRun;
      const isPickup = r.phase === 'PICKUP_OSHODI';
      useDanfoStore.getState().setActiveGpsTarget({
        id: `oshodi-courier-${r.id}`,
        name: isPickup ? `Oshodi Courier Pickup: ${r.pickupName}` : `Oshodi Courier Drop: ${r.destName}`,
        district: isPickup ? 'Oshodi Market • Mainland' : 'Cross-Lagos Delivery',
        category: 'LANDMARK',
        x: isPickup ? r.pickupX : r.destX,
        z: isPickup ? r.pickupZ : r.destZ,
      });
      addFeedMessage(`🚚 ACTIVE COURIER RUN: Head to ${isPickup ? r.pickupName : r.destName}!`);
      return false;
    }
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const lastDay = saveData.lastOshodiCourierDay ?? -30;
    const daysSince = currentDay - lastDay;
    if (daysSince < OSHODI_COURIER_COOLDOWN_DAYS) {
      const rem = OSHODI_COURIER_COOLDOWN_DAYS - daysSince;
      addFeedMessage(`⏳ MONTHLY COOLDOWN: Next High-Risk Oshodi Courier Run opens in ${rem} in-game day(s)!`);
      return false;
    }
    const dropCandidates = SUPPLIER_DROP_LOCATIONS.filter((s) => s.id !== 'drop-oshodi-culvert');
    const chosenDrop = dropCandidates[Math.floor(Math.random() * dropCandidates.length)] || SUPPLIER_DROP_LOCATIONS[0];
    const payoutNaira =
      Math.round(
        (OSHODI_COURIER_PAYOUT_MIN_NGN +
          Math.random() * (OSHODI_COURIER_PAYOUT_MAX_NGN - OSHODI_COURIER_PAYOUT_MIN_NGN)) /
          10_000
      ) * 10_000;
    const run: OshodiCourierRunState = {
      id: `courier-${Date.now()}`,
      active: true,
      completed: false,
      phase: 'PICKUP_OSHODI',
      pickupName: 'Oshodi Market Alley Dumpster',
      pickupX: -15.5,
      pickupZ: 1940,
      destStopUid: chosenDrop.id,
      destName: chosenDrop.name,
      destX: chosenDrop.x,
      destZ: chosenDrop.z,
      payoutNaira,
      startedDay: currentDay,
    };
    updateSave({ oshodiCourierRun: run });
    useDanfoStore.getState().setActiveGpsTarget({
      id: `oshodi-courier-${run.id}`,
      name: `Oshodi Courier Pickup: ${run.pickupName}`,
      district: 'Oshodi • Mainland',
      category: 'LANDMARK',
      x: run.pickupX,
      z: run.pickupZ,
    });
    soundEngine.playUpgradeChime();
    addFeedMessage(
      `🚚 HIGH-RISK OSHODI COURIER RUN STARTED (₦${payoutNaira.toLocaleString()} payout): Head to ${run.pickupName} (1940m) to load the heavy crate — watch for NDLAE checkpoints!`
    );
    return true;
  }, [
    saveData.supplierTrust,
    saveData.oshodiCourierRun,
    saveData.dayNumber,
    saveData.lastOshodiCourierDay,
    gameState.dayNumber,
    updateSave,
    addFeedMessage,
  ]);

  const handlePickupOshodiCourier = useCallback(() => {
    const run = saveData.oshodiCourierRun;
    if (!run || !run.active || run.completed || run.phase !== 'PICKUP_OSHODI') return;
    const nextRun: OshodiCourierRunState = {
      ...run,
      phase: 'DELIVER',
    };
    const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + 10);
    updateSave({
      oshodiCourierRun: nextRun,
      streetHeat: nextHeat,
    });
    useDanfoStore.getState().setActiveGpsTarget({
      id: `oshodi-courier-${nextRun.id}`,
      name: `Courier Drop: ${nextRun.destName}`,
      district: 'Avoid NDLAE Checkpoints',
      category: 'LANDMARK',
      x: nextRun.destX,
      z: nextRun.destZ,
    });
    soundEngine.playUpgradeChime();
    addFeedMessage(
      `📦 HEAVY PACKAGE LOADED AT OSHODI: Deliver to ${nextRun.destName} for ₦${nextRun.payoutNaira.toLocaleString()}! Extreme NDLAE checkpoint risk along Third Mainland / Apapa / Airport corridors!`
    );
  }, [saveData.oshodiCourierRun, saveData.streetHeat, updateSave, addFeedMessage]);

  const handleCompleteOshodiCourier = useCallback(() => {
    const run = saveData.oshodiCourierRun;
    if (!run || !run.active || run.completed || run.phase !== 'DELIVER') return;
    const payout = run.payoutNaira || 750_000;
    const nextWallet = walletNaira + payout;
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + 15);
    const logEntry: FinanceLogEntry = {
      id: `fin-courier-${Date.now()}`,
      title: `Oshodi Courier Run Delivered (${run.destName})`,
      amount: payout,
      kind: 'CREDIT',
      category: 'ILLEGAL',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: currentDay,
    };
    const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
    updateSave({
      walletNaira: nextWallet,
      lastOshodiCourierDay: currentDay,
      oshodiCourierRun: null,
      streetHeat: nextHeat,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      financeLogs: nextLogs,
    }));
    const curGps = useDanfoStore.getState().activeGpsTarget;
    if (curGps?.id === `oshodi-courier-${run.id}`) {
      useDanfoStore.getState().clearActiveGpsTarget();
    }
    soundEngine.playCoin();
    addFeedMessage(
      `💰 OSHODI COURIER COMPLETE! Paid +₦${payout.toLocaleString()} cash · Next monthly run unlocks in 30 days.`
    );
  }, [
    saveData.oshodiCourierRun,
    saveData.dayNumber,
    saveData.streetHeat,
    saveData.financeLogs,
    walletNaira,
    gameState.dayNumber,
    updateSave,
    addFeedMessage,
  ]);

  const handleBuyBulkKush = useCallback(
    (grams: number): boolean => {
      if ((saveData.supplierTrust ?? 0) < 50) {
        addFeedMessage('⚠️ Complete Alhaji Musa’s Oshodi test run first before buying bulk Kush!');
        return false;
      }
      const qty = Math.max(10, Math.round(grams));
      const cost = qty * KUSH_BULK_BUY_PRICE_NGN;
      if (walletNaira < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} pocket cash to buy ${qty}g of Kush (₦${KUSH_BULK_BUY_PRICE_NGN}/g)!`);
        return false;
      }
      const curBagUsed = getBagTotalItems(
        gameStateRef.current.inventory,
        saveData.drugInventory || {},
        saveData.kushGrams ?? 0
      );
      const bagFree = Math.max(0, BAG_MAX_ITEMS - curBagUsed);
      const putInBag = Math.min(qty, bagFree);
      const overflowToBoxes = qty - putInBag;
      const curBoxes = saveData.homeStorageBoxes || [];
      let nextBoxes = curBoxes;
      if (overflowToBoxes > 0) {
        const homeFree = getTotalHomeStorageFree(curBoxes);
        if (homeFree < overflowToBoxes) {
          addFeedMessage(
            `🎒 BAG LIMIT (${curBagUsed}/${BAG_MAX_ITEMS}): Need room for ${qty}g Kush. Buy a ₦500k Home 3D Storage Box (100 cap) or clear Bag items first!`
          );
          return false;
        }
        nextBoxes = depositIntoHomeBoxes(
          curBoxes,
          buildKushStoredItem(overflowToBoxes),
          overflowToBoxes
        ).updatedBoxes;
      }

      const nextWallet = walletNaira - cost;
      const nextKush = (saveData.kushGrams ?? 0) + putInBag;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-kushbuy-${Date.now()}`,
        title: `Bulk Kush Stock (+${qty}g)`,
        amount: cost,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        kushGrams: nextKush,
        ...(overflowToBoxes > 0 ? { homeStorageBoxes: nextBoxes } : {}),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        overflowToBoxes > 0
          ? `🌿 BULK KUSH BOUGHT: +${putInBag}g in Bag (${nextKush}g) & +${overflowToBoxes}g stored in Home 3D Box for ₦${cost.toLocaleString()}!`
          : `🌿 BULK KUSH BOUGHT: +${qty}g (${nextKush}g total) for ₦${cost.toLocaleString()}. Park inside any quiet Side-Street Corner (off main expressway) to flip!`
      );
      return true;
    },
    [saveData.supplierTrust, saveData.kushGrams, saveData.drugInventory, saveData.homeStorageBoxes, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleWorkSideStreetCorner = useCallback(
    (
      districtId: string,
      districtName: string,
      hours: 1 | 3,
      roadTier?: number
    ): { ok: boolean; busted?: boolean; gramsSold: number; earnedNaira: number; msg: string } => {
      if (typeof roadTier === 'number' && roadTier !== 2) {
        const msg = 'Corner dealing is ONLY allowed on Tier 2 Residential Streets & Closes — blocked on Tier 3 feeders and Tier 4 main expressways!';
        addFeedMessage(`⛔ ${msg}`);
        return { ok: false, gramsSold: 0, earnedNaira: 0, msg };
      }
      const heldKush = saveData.kushGrams ?? 0;
      if (heldKush <= 0) {
        const msg = 'No Kush stash left! Text Alhaji Musa in Contacts to re-up bulk grams.';
        addFeedMessage(`⚠️ ${msg}`);
        return { ok: false, gramsSold: 0, earnedNaira: 0, msg };
      }

      const repMap = { ...(saveData.cornerDistrictRep || {}) };
      const heatMap = { ...(saveData.cornerDistrictHeat || {}) };
      const curRep = repMap[districtId] ?? 0;
      const curHeat = heatMap[districtId] ?? 0;

      // Advance world clock by 1 hr or 3 hrs
      handleAdvanceWorldTime(hours * 60, false, false);

      // Low rep: 1-4 sales in 1 hr, 1-6 sales in 3 hrs; higher Area Rep brings more buyers
      const repBonusMax = Math.floor(curRep / 15);
      const repBonusMin = Math.floor(curRep / 30);
      const minSales = (hours === 1 ? 1 : 1) + repBonusMin;
      const maxSales = (hours === 1 ? 4 : 6) + repBonusMax;
      const rolledSales = minSales + Math.floor(Math.random() * Math.max(1, maxSales - minSales + 1));
      const gramsSold = Math.min(heldKush, rolledSales);
      const unitPrice =
        Math.round(
          (KUSH_STREET_SELL_MIN_NGN +
            Math.random() * (KUSH_STREET_SELL_MAX_NGN - KUSH_STREET_SELL_MIN_NGN)) /
            50
        ) * 50;
      const earnedNaira = gramsSold * unitPrice;

      // Lingering raises local NDLAE patrol heat; rep climbs per flip
      const heatGain = (hours === 3 ? 28 : 12) + Math.min(12, Math.floor(gramsSold / 2));
      const nextHeat = Math.min(100, curHeat + heatGain);
      const nextRep = Math.min(100, curRep + (hours === 3 ? 10 : 5));
      repMap[districtId] = nextRep;
      heatMap[districtId] = nextHeat;

      // Patrol bust probability scales up sharply if lingering at high corner heat
      const bustChance =
        nextHeat < 35 ? 0.04 : Math.min(0.65, 0.08 + ((nextHeat - 35) / 65) * 0.45);

      if (Math.random() < bustChance) {
        const fineNaira = 200_000 + Math.floor(Math.random() * 301) * 1000;
        const fromW = Math.min(walletNaira, fineNaira);
        const fromB = Math.min(bankBalanceNaira, fineNaira - fromW);
        const nextWallet = walletNaira - fromW;
        const nextBank = bankBalanceNaira - fromB;
        const nextDay = (saveData.dayNumber || gameState.dayNumber || 1) + 1;
        heatMap[districtId] = Math.max(20, nextHeat - 40);
        const bustLog: FinanceLogEntry = {
          id: `fin-ndlae-corner-${Date.now()}`,
          title: `NDLAE Corner Patrol Bust (${districtName})`,
          amount: fromW + fromB,
          kind: 'DEBIT',
          category: 'FINE',
          time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
          dayNumber: nextDay,
        };
        const nextLogs = [bustLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
        updateSave({
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          drugInventory: {},
          vehicleHiddenStorage: {},
          vehicleStorageItems: {},
          kushGrams: 0,
          oshodiCourierRun: null,
          cornerDistrictRep: repMap,
          cornerDistrictHeat: heatMap,
          ndleaBustsCount: (saveData.ndleaBustsCount ?? 0) + 1,
          dayNumber: nextDay,
          streetHeat: Math.min(100, (saveData.streetHeat ?? 0) + 20),
          financeLogs: nextLogs,
        });
        setGameState((prev) => ({
          ...prev,
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          dayNumber: nextDay,
          financeLogs: nextLogs,
        }));
        soundEngine.playSiren(false);
        const msg = `🚨 NDLAE PATROL BUST at ${districtName}! Paid ₦${fineNaira.toLocaleString()} fine, ALL drugs confiscated & +1 day jail setback!`;
        addFeedMessage(msg);
        return { ok: true, busted: true, gramsSold: 0, earnedNaira: 0, msg };
      }

      const nextWallet = walletNaira + earnedNaira;
      const nextKush = Math.max(0, heldKush - gramsSold);
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const saleLog: FinanceLogEntry = {
        id: `fin-kushsell-${Date.now()}`,
        title: `Corner Flip · ${districtName} (${gramsSold}g Kush)`,
        amount: earnedNaira,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [saleLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        kushGrams: nextKush,
        cornerDistrictRep: repMap,
        cornerDistrictHeat: heatMap,
        streetHeat: Math.min(100, (saveData.streetHeat ?? 0) + (hours === 3 ? 6 : 3)),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `🌿 CORNER FLIP (${hours}hr · ${districtName}): Sold ${gramsSold}g @ ₦${unitPrice.toLocaleString()}/g = +₦${earnedNaira.toLocaleString()}! Rep ${nextRep}% · Local Heat ${nextHeat}%`;
      addFeedMessage(msg);
      return { ok: true, busted: false, gramsSold, earnedNaira, msg };
    },
    [
      saveData.kushGrams,
      saveData.cornerDistrictRep,
      saveData.cornerDistrictHeat,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.ndleaBustsCount,
      saveData.streetHeat,
      walletNaira,
      bankBalanceNaira,
      gameState.dayNumber,
      handleAdvanceWorldTime,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleOrderSupplierCart = useCallback(
    (items: Partial<Record<DrugItemId, number>>): boolean => {
      if ((saveData.supplierTrust ?? 0) < 50) {
        addFeedMessage('⚠️ Complete Alhaji Musa’s bus stop errand first so he trusts you!');
        return false;
      }
      if (saveData.activeSupplierDrop && !saveData.activeSupplierDrop.retrieved) {
        addFeedMessage(`⚠️ Retrieve your pending drop at ${saveData.activeSupplierDrop.locationName} first!`);
        return false;
      }
      let totalCost = 0;
      let totalUnits = 0;
      (Object.entries(items) as Array<[DrugItemId, number]>).forEach(([id, qty]) => {
        const spec = DRUG_MAP[id];
        if (spec && qty > 0) {
          totalCost += spec.buyPriceNaira * qty;
          totalUnits += qty;
        }
      });
      if (totalUnits <= 0) {
        addFeedMessage('⚠️ Select at least 1 item in your cart before texting Alhaji Musa.');
        return false;
      }
      if (walletNaira < totalCost) {
        addFeedMessage(`⚠️ Need ₦${totalCost.toLocaleString()} pocket cash to pay Alhaji Musa for this drop!`);
        return false;
      }
      const spot = SUPPLIER_DROP_LOCATIONS[Math.floor(Math.random() * SUPPLIER_DROP_LOCATIONS.length)];
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const drop: SupplierDropPin = {
        id: `drop-${Date.now()}`,
        locationName: spot.name,
        x: spot.x,
        z: spot.z,
        items,
        totalPaidNaira: totalCost,
        createdDay: currentDay,
        retrieved: false,
      };
      const nextWallet = walletNaira - totalCost;
      const logEntry: FinanceLogEntry = {
        id: `fin-dropbuy-${Date.now()}`,
        title: `Alhaji Musa Cart Drop (${totalUnits} units)`,
        amount: totalCost,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        activeSupplierDrop: drop,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      useDanfoStore.getState().setActiveGpsTarget({
        id: `crime-drop-${drop.id}`,
        name: `Secret Drop: ${drop.locationName}`,
        district: 'Alhaji Musa Dead Drop',
        category: 'LANDMARK',
        x: drop.x,
        z: drop.z,
      });
      addFeedMessage(`🕶️ ALHAJI MUSA SMS: "Goods hidden at ${drop.locationName} (${drop.z}m). Retrieve & lock in your vehicle's Hidden Storage!"`);
      return true;
    },
    [saveData.supplierTrust, saveData.activeSupplierDrop, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleRetrieveSupplierDrop = useCallback(
    (busId: BusModelId | string): boolean => {
      const drop = saveData.activeSupplierDrop;
      if (!drop || drop.retrieved) return false;
      const dropEntries = (Object.entries(drop.items || {}) as Array<[DrugItemId, number]>).filter(
        ([, qty]) => Boolean(qty && qty > 0)
      );
      const totalUnits = dropEntries.reduce((s, [, q]) => s + q, 0);
      const hasHiddenInstalled = Boolean((saveData.installedHiddenStorageVehicles || {})[busId]);
      const allStash = { ...(saveData.vehicleHiddenStorage || {}) };
      const vStash = { ...(allStash[busId] || {}) };
      const allVehItems = saveData.vehicleStorageItems || {};
      const vehFree = hasHiddenInstalled ? getVehicleStorageFree(busId, allStash, allVehItems) : 0;
      const curBagUsed = getBagTotalItems(
        gameStateRef.current.inventory,
        saveData.drugInventory || {},
        saveData.kushGrams ?? 0
      );
      const bagFree = Math.max(0, BAG_MAX_ITEMS - curBagUsed);
      const busName = BUS_PRESETS[busId as BusModelId]?.name || busId;

      if (vehFree + bagFree < totalUnits) {
        addFeedMessage(
          !hasHiddenInstalled
            ? `🔒 Install Hidden Storage (₦35k, 10 slots) on ${busName} at a Mechanic or free ${totalUnits} Bag slots (${curBagUsed}/${BAG_MAX_ITEMS}) to collect this drop!`
            : `⚠️ ${busName} Hidden Storage (${VEHICLE_STORAGE_MAX_ITEMS - vehFree}/${VEHICLE_STORAGE_MAX_ITEMS}) & Bag (${curBagUsed}/${BAG_MAX_ITEMS}) can't fit ${totalUnits} units!`
        );
        return false;
      }

      let remVeh = vehFree;
      let storedInVeh = 0;
      let storedInBag = 0;
      const nextBagDrugs = { ...(saveData.drugInventory || {}) };
      dropEntries.forEach(([id, qty]) => {
        const toVeh = Math.min(qty, remVeh);
        const toBag = qty - toVeh;
        if (toVeh > 0) {
          vStash[id] = (vStash[id] || 0) + toVeh;
          remVeh -= toVeh;
          storedInVeh += toVeh;
        }
        if (toBag > 0) {
          nextBagDrugs[id] = (nextBagDrugs[id] || 0) + toBag;
          storedInBag += toBag;
        }
      });
      if (storedInVeh > 0) {
        allStash[busId] = vStash;
      }
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + 5);
      updateSave({
        activeSupplierDrop: null,
        vehicleHiddenStorage: allStash,
        ...(storedInBag > 0 ? { drugInventory: nextBagDrugs } : {}),
        streetHeat: nextHeat,
      });
      const curGps = useDanfoStore.getState().activeGpsTarget;
      if (curGps?.id === `crime-drop-${drop.id}`) {
        useDanfoStore.getState().clearActiveGpsTarget();
      }
      addFeedMessage(
        storedInVeh > 0 && storedInBag > 0
          ? `🕶️ STASH RETRIEVED: ${storedInVeh} locked in ${busName} Hidden Storage & ${storedInBag} placed in Bag!`
          : storedInVeh > 0
          ? `🕶️ STASH RETRIEVED: Hidden ${storedInVeh} units inside ${busName}'s secret compartment!`
          : `🎒 STASH RETRIEVED: ${storedInBag} units placed in Bag (install ₦35k Vehicle Hidden Storage for NDLAE cover)!`
      );
      return true;
    },
    [saveData.activeSupplierDrop, saveData.installedHiddenStorageVehicles, saveData.vehicleHiddenStorage, saveData.vehicleStorageItems, saveData.drugInventory, saveData.kushGrams, saveData.streetHeat, updateSave, addFeedMessage]
  );

  const handleBuyHomeStorageBox = useCallback((): { ok: boolean; msg: string } => {
    const existing = saveData.homeStorageBoxes || [];
    if (existing.length >= MAX_HOME_STORAGE_BOXES) {
      const msg = `Home storage limit reached (${MAX_HOME_STORAGE_BOXES}/${MAX_HOME_STORAGE_BOXES} 3D boxes).`;
      addFeedMessage(`⚠️ ${msg}`);
      return { ok: false, msg };
    }
    if (walletNaira < HOME_STORAGE_BOX_PRICE_NAIRA) {
      const msg = `Need ₦${HOME_STORAGE_BOX_PRICE_NAIRA.toLocaleString()} pocket cash to buy a 3D Home Storage Box!`;
      addFeedMessage(`⚠️ ${msg}`);
      return { ok: false, msg };
    }
    const nextWallet = walletNaira - HOME_STORAGE_BOX_PRICE_NAIRA;
    const boxNumber = existing.length + 1;
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const newBox: HomeStorageBox = {
      id: `box-${Date.now()}-${boxNumber}`,
      label: `Storage Crate #${boxNumber}`,
      items: [],
      createdDay: currentDay,
    };
    const nextBoxes = [...existing, newBox];
    const logEntry: FinanceLogEntry = {
      id: `fin-homebox-${Date.now()}`,
      title: `3D Home Storage Crate #${boxNumber} (100 slots)`,
      amount: HOME_STORAGE_BOX_PRICE_NAIRA,
      kind: 'DEBIT',
      category: 'SHOP',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: currentDay,
    };
    const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
    updateSave({
      walletNaira: nextWallet,
      homeStorageBoxes: nextBoxes,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      financeLogs: nextLogs,
    }));
    soundEngine.playUpgradeChime();
    const msg = `📦 Bought ${newBox.label} (100-item capacity) placed inside your house bedroom!`;
    addFeedMessage(msg);
    return { ok: true, msg };
  }, [saveData.homeStorageBoxes, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]);

  const handleInstallVehicleHiddenStorage = useCallback(
    (targetBusId?: string): { ok: boolean; msg: string } => {
      const busId = targetBusId || activeSelectedVehicleId || 'KEKE_NAPEP';
      const installedMap = { ...(saveData.installedHiddenStorageVehicles || {}) };
      const busName = BUS_PRESETS[busId as BusModelId]?.name || busId;
      if (installedMap[busId]) {
        const msg = `${busName} already has a Hidden Storage compartment (${VEHICLE_STORAGE_MAX_ITEMS} items)!`;
        return { ok: false, msg };
      }
      if (walletNaira < VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA) {
        const msg = `Need ₦${VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA.toLocaleString()} pocket cash to weld Hidden Storage into ${busName}!`;
        addFeedMessage(`⚠️ ${msg}`);
        return { ok: false, msg };
      }
      const nextWallet = walletNaira - VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA;
      installedMap[busId] = true;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-vehstash-${Date.now()}`,
        title: `Vehicle Hidden Storage (${busName}, 10 slots)`,
        amount: VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        installedHiddenStorageVehicles: installedMap,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `🕶️ Hidden Storage installed in ${busName} (Max ${VEHICLE_STORAGE_MAX_ITEMS} items · concealed from casual searches)!`;
      addFeedMessage(msg);
      return { ok: true, msg };
    },
    [activeSelectedVehicleId, saveData.installedHiddenStorageVehicles, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleTransferStorageItem = useCallback(
    (
      from: StorageLocationTarget,
      to: StorageLocationTarget,
      itemId: string,
      qty: number
    ): { ok: boolean; msg: string } => {
      const fridgeCapacity = getFridgeCapacity(
        saveData.ownedFurniture || [],
        saveData.homeTierIndex ?? 0
      );
      const cupboardCapacity = getCupboardCapacity(saveData.homeTierIndex ?? 0);
      const res = executeStorageTransfer(
        {
          inventory: gameStateRef.current.inventory || [],
          drugInventory: saveData.drugInventory || {},
          kushGrams: saveData.kushGrams ?? 0,
          vehicleHiddenStorage: saveData.vehicleHiddenStorage || {},
          vehicleStorageItems: saveData.vehicleStorageItems || {},
          homeStorageBoxes: saveData.homeStorageBoxes || [],
          installedHiddenStorageVehicles: saveData.installedHiddenStorageVehicles || {},
          fridgeItems: saveData.fridgeItems || [],
          cupboardItems: saveData.cupboardItems || [],
          fridgeCapacity,
          cupboardCapacity,
        },
        from,
        to,
        itemId,
        qty
      );
      if (!res.ok) {
        addFeedMessage(`⚠️ ${res.msg}`);
        return { ok: false, msg: res.msg };
      }
      updateSave({
        bagInventory: res.nextState.inventory,
        repairKits: res.repairKitsCount,
        drugInventory: res.nextState.drugInventory,
        kushGrams: res.nextState.kushGrams,
        vehicleHiddenStorage: res.nextState.vehicleHiddenStorage,
        vehicleStorageItems: res.nextState.vehicleStorageItems,
        homeStorageBoxes: res.nextState.homeStorageBoxes,
        fridgeItems: res.nextState.fridgeItems,
        cupboardItems: res.nextState.cupboardItems,
      });
      setGameState((prev) => ({
        ...prev,
        inventory: res.nextState.inventory,
      }));
      soundEngine.playCoin();
      addFeedMessage(`📦 ${res.msg}`);
      return { ok: true, msg: res.msg };
    },
    [
      saveData.ownedFurniture,
      saveData.homeTierIndex,
      saveData.drugInventory,
      saveData.kushGrams,
      saveData.vehicleHiddenStorage,
      saveData.vehicleStorageItems,
      saveData.homeStorageBoxes,
      saveData.installedHiddenStorageVehicles,
      saveData.fridgeItems,
      saveData.cupboardItems,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleDeleteStorageItem = useCallback(
    (
      target: StorageLocationTarget,
      itemId: string,
      qty: number
    ): { ok: boolean; msg: string } => {
      const fridgeCapacity = getFridgeCapacity(
        saveData.ownedFurniture || [],
        saveData.homeTierIndex ?? 0
      );
      const cupboardCapacity = getCupboardCapacity(saveData.homeTierIndex ?? 0);
      const res = executeStorageDelete(
        {
          inventory: gameStateRef.current.inventory || [],
          drugInventory: saveData.drugInventory || {},
          kushGrams: saveData.kushGrams ?? 0,
          vehicleHiddenStorage: saveData.vehicleHiddenStorage || {},
          vehicleStorageItems: saveData.vehicleStorageItems || {},
          homeStorageBoxes: saveData.homeStorageBoxes || [],
          installedHiddenStorageVehicles: saveData.installedHiddenStorageVehicles || {},
          fridgeItems: saveData.fridgeItems || [],
          cupboardItems: saveData.cupboardItems || [],
          fridgeCapacity,
          cupboardCapacity,
        },
        target,
        itemId,
        qty
      );
      if (!res.ok) {
        addFeedMessage(`⚠️ ${res.msg}`);
        return { ok: false, msg: res.msg };
      }
      updateSave({
        bagInventory: res.nextState.inventory,
        repairKits: res.repairKitsCount,
        drugInventory: res.nextState.drugInventory,
        kushGrams: res.nextState.kushGrams,
        vehicleHiddenStorage: res.nextState.vehicleHiddenStorage,
        vehicleStorageItems: res.nextState.vehicleStorageItems,
        homeStorageBoxes: res.nextState.homeStorageBoxes,
        fridgeItems: res.nextState.fridgeItems,
        cupboardItems: res.nextState.cupboardItems,
      });
      setGameState((prev) => ({
        ...prev,
        inventory: res.nextState.inventory,
      }));
      soundEngine.playCoin();
      addFeedMessage(`🗑️ ${res.msg}`);
      return { ok: true, msg: res.msg };
    },
    [
      saveData.ownedFurniture,
      saveData.homeTierIndex,
      saveData.drugInventory,
      saveData.kushGrams,
      saveData.vehicleHiddenStorage,
      saveData.vehicleStorageItems,
      saveData.homeStorageBoxes,
      saveData.installedHiddenStorageVehicles,
      saveData.fridgeItems,
      saveData.cupboardItems,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleOrderChowdeckFood = useCallback(
    (food: (typeof CHOWDECK_MENU)[number]): boolean => {
      const currentWallet = saveData.walletNaira;
      if (currentWallet < food.price) {
        addFeedMessage(`⚠️ Insufficient funds for ${food.name}!`);
        return false;
      }
      const currentInv = gameStateRef.current.inventory || [];
      const bagUsed = getBagTotalItems(
        currentInv,
        saveData.drugInventory || {},
        saveData.kushGrams ?? 0
      );
      if (bagUsed >= BAG_MAX_ITEMS) {
        addFeedMessage(
          `🎒 DRIVER BAG FULL (${bagUsed}/${BAG_MAX_ITEMS}): Store items in Fridge, Cupboard, or Home Box before ordering Chowdeck!`
        );
        return false;
      }
      const currentDay = Math.max(1, saveData.dayNumber || gameStateRef.current.dayNumber || 1);
      const stampedMeal = stampCookedFoodFields(
        {
          id: food.id,
          name: food.name,
          category: 'MEAL' as const,
          quantity: 1,
          icon: food.icon,
          description: food.description,
          effect: `+${food.hungerGain} Hunger · +${food.energyGain} Energy · Spoils in 3d`,
          hungerGain: food.hungerGain,
          energyGain: food.energyGain,
          funGain: food.funGain,
        },
        currentDay
      );
      const existing = currentInv.find((i) => i.id === stampedMeal.id);
      const nextInventory = existing
        ? currentInv.map((i) =>
            i.id === stampedMeal.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...currentInv, stampedMeal];
      const nextWallet = Math.max(0, currentWallet - food.price);

      updateSave({
        walletNaira: nextWallet,
        bagInventory: nextInventory,
        financeLogs: [
          {
            id: `fin-chow-${Date.now()}`,
            title: `Chowdeck: ${food.name}`,
            amount: food.price,
            kind: 'DEBIT' as const,
            category: 'SHOP' as const,
            time: gameStateRef.current.shiftClockDisplay || '12:00 PM',
            dayNumber: currentDay,
          },
          ...(saveData.financeLogs || []).slice(0, 79),
        ],
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        inventory: nextInventory,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `🛵 CHOWDECK DELIVERED TO BAG: ${food.name} (-₦${food.price.toLocaleString()}). Eat from Bag or store in Fridge/Cupboard (spoils after 3 days)!`
      );
      return true;
    },
    [
      saveData.walletNaira,
      saveData.drugInventory,
      saveData.kushGrams,
      saveData.dayNumber,
      saveData.financeLogs,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleCookAtStove = useCallback(
    (
      recipeId: string,
      destination: KitchenCookDestination
    ): { ok: boolean; msg: string } => {
      const recipe = STOVE_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return { ok: false, msg: 'Recipe not found.' };

      const currentDay = Math.max(1, saveData.dayNumber || gameStateRef.current.dayNumber || 1);
      const curBag = gameStateRef.current.inventory || [];
      const curFridge = saveData.fridgeItems || [];
      const curCupboard = saveData.cupboardItems || [];
      const fridgeCap = getFridgeCapacity(
        saveData.ownedFurniture || [],
        saveData.homeTierIndex ?? 0
      );
      const cupboardCap = getCupboardCapacity(saveData.homeTierIndex ?? 0);

      // Dry-validate destination capacity before consuming ingredients
      if (destination === 'FRIDGE') {
        const free = Math.max(0, fridgeCap - getStoredListUsed(curFridge));
        if (free < recipe.portions) {
          return {
            ok: false,
            msg: `Fridge needs ${recipe.portions} free slots (only ${free} free).`,
          };
        }
      } else if (destination === 'CUPBOARD') {
        const free = Math.max(0, cupboardCap - getStoredListUsed(curCupboard));
        if (free < recipe.portions) {
          return {
            ok: false,
            msg: `Cupboard needs ${recipe.portions} free slots (only ${free} free).`,
          };
        }
      } else if (destination === 'BAG') {
        const bagUsed = getBagTotalItems(
          curBag,
          saveData.drugInventory || {},
          saveData.kushGrams ?? 0
        );
        const free = Math.max(0, BAG_MAX_ITEMS - bagUsed);
        if (free < recipe.portions) {
          return {
            ok: false,
            msg: `Bag needs ${recipe.portions} free slots (${bagUsed}/${BAG_MAX_ITEMS} used).`,
          };
        }
      }

      const consumed = consumeIngredientsAcrossStorage(
        {
          bagInventory: curBag,
          fridgeItems: curFridge,
          cupboardItems: curCupboard,
        },
        recipe.ingredients
      );
      if (!consumed.ok) {
        const msg = `Missing ingredients: ${consumed.missingNames.join(', ')}`;
        addFeedMessage(`🍳 ${msg}`);
        return { ok: false, msg };
      }

      let nextBag = consumed.nextBagInventory;
      let nextFridge = consumed.nextFridgeItems;
      let nextCupboard = consumed.nextCupboardItems;
      const stampedDish = stampCookedFoodFields(
        {
          id: recipe.cookedItemId,
          name: recipe.name,
          category: 'MEAL' as const,
          quantity: recipe.portions,
          icon: recipe.icon,
          description: recipe.description,
          effect: `+${recipe.hungerGain} Hunger · +${recipe.energyGain} Energy · Spoils in 3d`,
          hungerGain: recipe.hungerGain,
          energyGain: recipe.energyGain,
          funGain: recipe.funGain,
        },
        currentDay
      );

      let nextNeeds = gameStateRef.current.needs;
      let resultMsg = '';

      if (destination === 'EAT_NOW') {
        nextNeeds = {
          ...nextNeeds,
          hunger: Math.min(100, (nextNeeds?.hunger ?? 50) + recipe.hungerGain),
          energy: Math.min(100, (nextNeeds?.energy ?? 50) + recipe.energyGain),
          fun: Math.min(100, (nextNeeds?.fun ?? 50) + recipe.funGain),
        };
        const leftovers = Math.max(0, recipe.portions - 1);
        let storedNote = '';
        if (leftovers > 0) {
          const fridgeFree = Math.max(0, fridgeCap - getStoredListUsed(nextFridge));
          const cupboardFree = Math.max(0, cupboardCap - getStoredListUsed(nextCupboard));
          const bagFree = Math.max(
            0,
            BAG_MAX_ITEMS -
              getBagTotalItems(nextBag, saveData.drugInventory || {}, saveData.kushGrams ?? 0)
          );
          if (fridgeFree >= leftovers) {
            nextFridge = addStoredItemToList(nextFridge, stampedDish, leftovers);
            storedNote = ` (${leftovers} extra stored in Fridge)`;
          } else if (cupboardFree >= leftovers) {
            nextCupboard = addStoredItemToList(nextCupboard, stampedDish, leftovers);
            storedNote = ` (${leftovers} extra stored in Cupboard)`;
          } else if (bagFree >= leftovers) {
            const ex = nextBag.find((i) => i.id === stampedDish.id);
            nextBag = ex
              ? nextBag.map((i) =>
                  i.id === stampedDish.id ? { ...i, quantity: i.quantity + leftovers } : i
                )
              : [...nextBag, { ...stampedDish, quantity: leftovers }];
            storedNote = ` (${leftovers} extra placed in Bag)`;
          } else {
            storedNote = ' (no space for extra portions)';
          }
        }
        resultMsg = `🍳 Cooked & ate ${recipe.name}! +${recipe.hungerGain} Hunger · +${recipe.energyGain} Energy${storedNote}`;
      } else if (destination === 'FRIDGE') {
        nextFridge = addStoredItemToList(nextFridge, stampedDish, recipe.portions);
        resultMsg = `❄️ Cooked ${recipe.portions}× ${recipe.name} into Fridge (spoils in 3 days).`;
      } else if (destination === 'CUPBOARD') {
        nextCupboard = addStoredItemToList(nextCupboard, stampedDish, recipe.portions);
        resultMsg = `🗄️ Cooked ${recipe.portions}× ${recipe.name} into Cupboard (spoils in 3 days).`;
      } else {
        const ex = nextBag.find((i) => i.id === stampedDish.id);
        nextBag = ex
          ? nextBag.map((i) =>
              i.id === stampedDish.id ? { ...i, quantity: i.quantity + recipe.portions } : i
            )
          : [...nextBag, { ...stampedDish, quantity: recipe.portions }];
        resultMsg = `🎒 Cooked ${recipe.portions}× ${recipe.name} into Bag (spoils in 3 days).`;
      }

      updateSave({
        bagInventory: nextBag,
        fridgeItems: nextFridge,
        cupboardItems: nextCupboard,
        ...(destination === 'EAT_NOW' ? { needs: nextNeeds } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        inventory: nextBag,
        ...(destination === 'EAT_NOW' ? { needs: nextNeeds } : {}),
      }));
      handleAdvanceWorldTime(recipe.cookMinutes, false, false);
      soundEngine.playCoin();
      addFeedMessage(resultMsg);
      return { ok: true, msg: resultMsg };
    },
    [
      saveData.dayNumber,
      saveData.fridgeItems,
      saveData.cupboardItems,
      saveData.ownedFurniture,
      saveData.homeTierIndex,
      saveData.drugInventory,
      saveData.kushGrams,
      updateSave,
      handleAdvanceWorldTime,
      addFeedMessage,
    ]
  );

  const handleEatStoredKitchenFood = useCallback(
    (source: 'FRIDGE' | 'CUPBOARD', itemId: string): { ok: boolean; msg: string } => {
      const currentDay = Math.max(1, saveData.dayNumber || gameStateRef.current.dayNumber || 1);
      const list = source === 'FRIDGE' ? saveData.fridgeItems || [] : saveData.cupboardItems || [];
      const item = list.find((i) => i.id === itemId && i.quantity > 0);
      if (!item) return { ok: false, msg: 'Item not found.' };

      const freshness = getFoodFreshnessInfo(item, currentDay);
      if (freshness.isCooked && freshness.expired) {
        const cleaned = list.filter((i) => i.id !== itemId);
        updateSave(source === 'FRIDGE' ? { fridgeItems: cleaned } : { cupboardItems: cleaned });
        const msg = `🗑️ ${item.name} spoiled after 3 days and was discarded.`;
        addFeedMessage(msg);
        return { ok: false, msg };
      }

      const isIndomie = item.id === 'item-indomie' || item.name.toLowerCase().includes('indomie');
      const chillBonus = source === 'FRIDGE' ? 4 : 0;
      const hungerGain =
        typeof item.hungerGain === 'number'
          ? item.hungerGain
          : isIndomie
          ? 12
          : item.category === 'MEAL'
          ? 42
          : 22;
      const energyGain =
        (typeof item.energyGain === 'number'
          ? item.energyGain
          : isIndomie
          ? 15
          : item.category === 'MEAL'
          ? 22
          : 10) + chillBonus;
      const funGain =
        typeof item.funGain === 'number' ? item.funGain : isIndomie ? 5 : 10;

      const nextList = list
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      const nextNeeds = {
        ...gameStateRef.current.needs,
        hunger: Math.min(100, (gameStateRef.current.needs?.hunger ?? 50) + hungerGain),
        energy: Math.min(100, (gameStateRef.current.needs?.energy ?? 50) + energyGain),
        fun: Math.min(100, (gameStateRef.current.needs?.fun ?? 50) + funGain),
      };

      updateSave({
        ...(source === 'FRIDGE' ? { fridgeItems: nextList } : { cupboardItems: nextList }),
        needs: nextNeeds,
      });
      setGameState((prev) => ({
        ...prev,
        needs: nextNeeds,
      }));
      soundEngine.playCoin();
      const msg = `${item.icon} Ate ${item.name} from ${source === 'FRIDGE' ? 'Fridge' : 'Cupboard'}: +${hungerGain} Hunger · +${energyGain} Energy`;
      addFeedMessage(msg);
      return { ok: true, msg };
    },
    [saveData.dayNumber, saveData.fridgeItems, saveData.cupboardItems, updateSave, addFeedMessage]
  );

  const handleEatBagFood = useCallback(
    (itemId: string): { ok: boolean; msg: string } => {
      const currentDay = Math.max(1, saveData.dayNumber || gameStateRef.current.dayNumber || 1);
      const curBag = gameStateRef.current.inventory || [];
      const item = curBag.find((i) => i.id === itemId && i.quantity > 0);
      if (!item) return { ok: false, msg: 'Item not found in Bag.' };

      const freshness = getFoodFreshnessInfo(item, currentDay);
      if (freshness.isCooked && freshness.expired) {
        const cleaned = curBag.filter((i) => i.id !== itemId);
        updateSave({ bagInventory: cleaned });
        setGameState((prev) => ({ ...prev, inventory: cleaned }));
        const msg = `🗑️ ${item.name} spoiled after 3 days and was discarded.`;
        addFeedMessage(msg);
        return { ok: false, msg };
      }

      const isIndomie = item.id === 'item-indomie' || item.name.toLowerCase().includes('indomie');
      const hungerGain =
        typeof item.hungerGain === 'number'
          ? item.hungerGain
          : isIndomie
          ? 12
          : item.category === 'MEAL'
          ? 42
          : 22;
      const energyGain =
        typeof item.energyGain === 'number'
          ? item.energyGain
          : isIndomie
          ? 15
          : item.category === 'MEAL'
          ? 22
          : 10;
      const funGain =
        typeof item.funGain === 'number' ? item.funGain : isIndomie ? 5 : 10;

      const nextBag = curBag
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      const nextNeeds = {
        ...gameStateRef.current.needs,
        hunger: Math.min(100, (gameStateRef.current.needs?.hunger ?? 50) + hungerGain),
        energy: Math.min(100, (gameStateRef.current.needs?.energy ?? 50) + energyGain),
        fun: Math.min(100, (gameStateRef.current.needs?.fun ?? 50) + funGain),
      };

      updateSave({ bagInventory: nextBag, needs: nextNeeds });
      setGameState((prev) => ({ ...prev, inventory: nextBag, needs: nextNeeds }));
      soundEngine.playCoin();
      const msg = `${item.icon} Ate ${item.name}: +${hungerGain} Hunger · +${energyGain} Energy`;
      addFeedMessage(msg);
      return { ok: true, msg };
    },
    [saveData.dayNumber, updateSave, addFeedMessage]
  );

  const handleRootPhone = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      if (saveData.phoneRooted) {
        addFeedMessage('🔓 Your smartphone is already rooted (EkoRoot SuperUser active)!');
        return true;
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < PHONE_ROOT_COST_NAIRA) {
        addFeedMessage(
          `⚠️ Need ₦${PHONE_ROOT_COST_NAIRA.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to flash EkoRoot SuperUser!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - PHONE_ROOT_COST_NAIRA : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - PHONE_ROOT_COST_NAIRA : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-root-${Date.now()}`,
        title: 'EkoRoot SuperUser Phone Root Unlock',
        amount: PHONE_ROOT_COST_NAIRA,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        phoneRooted: true,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage('🔓 PHONE ROOTED: EkoRoot SuperUser flashed! You can now install & run EkoDarkNet.');
      return true;
    },
    [
      saveData.phoneRooted,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleDownloadDarkweb = useCallback(() => {
    if (!saveData.phoneRooted) {
      addFeedMessage(
        `🔒 PHONE NOT ROOTED: Flash EkoRoot SuperUser (₦${PHONE_ROOT_COST_NAIRA.toLocaleString()}) in EkoDarkNet or Computer Village before installing the Darkweb APK!`
      );
      return;
    }
    const existing = (saveData.darkwebOrders || []).filter((o) => !o.completed);
    const orders = existing.length > 0 ? existing : buildDarkwebOrdersBatch(3);
    updateSave({
      darkwebUnlocked: true,
      darkwebDownloaded: true,
      darkwebOrders: orders,
    });
    addFeedMessage('📲 EKODARKNET INSTALLED: Open the Darkweb app on your Phone for buyers, illegal deals, hotspots & 70% insider tips!');
  }, [saveData.phoneRooted, saveData.darkwebOrders, buildDarkwebOrdersBatch, updateSave, addFeedMessage]);

  const handleRefreshDarkwebOrders = useCallback(() => {
    const kept = (saveData.darkwebOrders || []).filter((o) => o.accepted && !o.completed);
    const needed = Math.max(1, 3 - kept.length);
    const nextOrders = [...kept, ...buildDarkwebOrdersBatch(needed)];
    updateSave({ darkwebOrders: nextOrders });
    addFeedMessage('📲 DARKWEB FEED REFRESHED: New anonymous Lagos buyers online!');
  }, [saveData.darkwebOrders, buildDarkwebOrdersBatch, updateSave, addFeedMessage]);

  const handleAcceptDarkwebOrder = useCallback(
    (orderId: string) => {
      const list = saveData.darkwebOrders || [];
      const target = list.find((o) => o.id === orderId);
      if (!target) return;
      const updated = list.map((o) => (o.id === orderId ? { ...o, accepted: true } : o));
      updateSave({ darkwebOrders: updated });
      useDanfoStore.getState().setActiveGpsTarget({
        id: `crime-dw-${target.id}`,
        uid: target.stopUid,
        name: `Darkweb Buyer: ${target.customerAlias}`,
        district: target.stopName,
        category: 'LANDMARK',
        x: target.x,
        z: target.z,
      });
      addFeedMessage(
        `📲 BUYER LOCKED: Deliver ${target.qty}× ${DRUG_MAP[target.drugId]?.streetAlias || target.drugId} to ${target.customerAlias} at ${target.stopName} (${target.z}m)!`
      );
    },
    [saveData.darkwebOrders, updateSave, addFeedMessage]
  );

  const handleCompleteDarkwebDelivery = useCallback(
    (orderId: string, busId: BusModelId | string): boolean => {
      const orders = saveData.darkwebOrders || [];
      const ord = orders.find((o) => o.id === orderId && !o.completed);
      if (!ord) return false;
      const allStash = { ...(saveData.vehicleHiddenStorage || {}) };
      const vStash = { ...(allStash[busId] || {}) };
      const held = vStash[ord.drugId] || 0;
      const spec = DRUG_MAP[ord.drugId];
      if (held < ord.qty) {
        addFeedMessage(
          `⚠️ Need ${ord.qty}× ${spec?.streetAlias || ord.drugId} inside this vehicle's Hidden Storage (currently ${held})!`
        );
        return false;
      }
      const rem = held - ord.qty;
      if (rem <= 0) delete vStash[ord.drugId];
      else vStash[ord.drugId] = rem;
      allStash[busId] = vStash;

      const nextDeliveries = (saveData.darkwebDeliveriesCompleted ?? 0) + 1;
      const nextWallet = walletNaira + ord.payoutNaira;
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + (spec?.heatPerUnit || 4) * ord.qty);
      const remainingOrders = orders.filter((o) => o.id !== orderId && !o.completed);
      const nextOrders =
        remainingOrders.length === 0 ? buildDarkwebOrdersBatch(3) : remainingOrders;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-dw-${Date.now()}`,
        title: `Darkweb Drop (${ord.qty}× ${spec?.streetAlias || ord.drugId} → ${ord.customerAlias})`,
        amount: ord.payoutNaira,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        vehicleHiddenStorage: allStash,
        darkwebDeliveriesCompleted: nextDeliveries,
        darkwebOrders: nextOrders,
        streetHeat: nextHeat,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      const curGps = useDanfoStore.getState().activeGpsTarget;
      if (curGps?.id === `crime-dw-${ord.id}`) {
        useDanfoStore.getState().clearActiveGpsTarget();
      }
      addFeedMessage(
        nextDeliveries === 2
          ? `💸 DARKWEB SALE (+₦${ord.payoutNaira.toLocaleString()})! 🔓 Street Dealers are now UNLOCKED in your EkoDarkNet app!`
          : `💸 DARKWEB DROP PAID (+₦${ord.payoutNaira.toLocaleString()}) · ${ord.customerAlias} satisfied!`
      );
      return true;
    },
    [
      saveData.darkwebOrders,
      saveData.vehicleHiddenStorage,
      saveData.darkwebDeliveriesCompleted,
      saveData.streetHeat,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      gameState.dayNumber,
      buildDarkwebOrdersBatch,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleHireStreetDealer = useCallback(
    (candidate: StreetDealerCandidate): boolean => {
      if ((saveData.darkwebDeliveriesCompleted ?? 0) < 2) {
        addFeedMessage('⚠️ Complete 2 Darkweb buyer deliveries first to unlock hiring dealers!');
        return false;
      }
      const existing = saveData.hiredDealers || [];
      if (existing.some((d) => d.id === candidate.id)) {
        addFeedMessage(`⚠️ ${candidate.name} is already working on your turf!`);
        return false;
      }
      if (walletNaira < candidate.hireFeeNaira) {
        addFeedMessage(`⚠️ Need ₦${candidate.hireFeeNaira.toLocaleString()} pocket cash to hire ${candidate.name}!`);
        return false;
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const newDealer: HiredStreetDealer = {
        id: candidate.id,
        name: candidate.name,
        district: candidate.district,
        cutPercent: candidate.cutPercent,
        dailyCapacity: candidate.dailyCapacity,
        hiredDay: currentDay,
        active: true,
        unitsSold: 0,
        totalEarnedNaira: 0,
        lastActiveDay: currentDay,
      };
      const nextWallet = walletNaira - candidate.hireFeeNaira;
      const logEntry: FinanceLogEntry = {
        id: `fin-dealerhire-${Date.now()}`,
        title: `Hired Street Dealer: ${candidate.name}`,
        amount: candidate.hireFeeNaira,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        hiredDealers: [...existing, newDealer],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      addFeedMessage(`🧑‍🤝‍🧑 DEALER HIRED: ${candidate.name} now moves up to ${candidate.dailyCapacity} units/day from your hidden storage!`);
      return true;
    },
    [saveData.darkwebDeliveriesCompleted, saveData.hiredDealers, saveData.dayNumber, saveData.financeLogs, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleToggleStreetDealer = useCallback(
    (dealerId: string) => {
      const list = saveData.hiredDealers || [];
      const target = list.find((d) => d.id === dealerId);
      if (!target) return;
      const nextActive = !target.active;
      updateSave({
        hiredDealers: list.map((d) => (d.id === dealerId ? { ...d, active: nextActive } : d)),
      });
      addFeedMessage(
        nextActive
          ? `▶️ DEALER ACTIVE: ${target.name} resumed moving hidden storage units.`
          : `⏸️ DEALER PAUSED: ${target.name} stood down to save stash.`
      );
    },
    [saveData.hiredDealers, updateSave, addFeedMessage]
  );

  const handleUpgradeStreetDealer = useCallback(
    (dealerId: string): boolean => {
      const upgradeFee = 75_000;
      const list = saveData.hiredDealers || [];
      const target = list.find((d) => d.id === dealerId);
      if (!target) return false;
      if (walletNaira < upgradeFee) {
        addFeedMessage(`⚠️ Need ₦${upgradeFee.toLocaleString()} pocket cash to upgrade ${target.name}'s street crew (+4/day)!`);
        return false;
      }
      const nextWallet = walletNaira - upgradeFee;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-dealerup-${Date.now()}`,
        title: `Upgraded Dealer Crew: ${target.name} (+4/day)`,
        amount: upgradeFee,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        hiredDealers: list.map((d) =>
          d.id === dealerId ? { ...d, dailyCapacity: (d.dailyCapacity || 4) + 4 } : d
        ),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(`📈 DEALER UPGRADED: ${target.name} capacity boosted to ${(target.dailyCapacity || 4) + 4} units/day!`);
      return true;
    },
    [saveData.hiredDealers, saveData.dayNumber, saveData.financeLogs, walletNaira, updateSave, addFeedMessage]
  );

  const handleBuyDarkwebDeal = useCallback(
    (dealId: string, payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      if (!saveData.phoneRooted || !saveData.darkwebDownloaded) {
        addFeedMessage('🔒 Root your phone and install EkoDarkNet first!');
        return false;
      }
      const deal = DARKWEB_ILLEGAL_DEALS.find((d) => d.id === dealId);
      if (!deal) return false;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < deal.costNaira) {
        addFeedMessage(
          `⚠️ Need ₦${deal.costNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for ${deal.title}!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - deal.costNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - deal.costNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const busId = activeSelectedVehicleId || 'KEKE_NAPEP';
      const hasHidden = Boolean((saveData.installedHiddenStorageVehicles || {})[busId]);
      const nextDrugInv = { ...(saveData.drugInventory || {}) };
      const nextAllStash = { ...(saveData.vehicleHiddenStorage || {}) };
      const nextBusStash = { ...(nextAllStash[busId] || {}) };

      if (deal.drugBundle) {
        (Object.entries(deal.drugBundle) as [DrugItemId, number][]).forEach(([dId, qty]) => {
          if (qty > 0) {
            if (hasHidden) {
              nextBusStash[dId] = (nextBusStash[dId] || 0) + qty;
            } else {
              nextDrugInv[dId] = (nextDrugInv[dId] || 0) + qty;
            }
          }
        });
      }
      nextAllStash[busId] = nextBusStash;
      const nextKush = (saveData.kushGrams ?? 0) + (deal.kushGramsGain || 0);
      const nextHeat = Math.max(
        0,
        Math.min(100, (saveData.streetHeat ?? 0) + (deal.heatGain || 0) - (deal.heatReduction || 0))
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-dwdeal-${Date.now()}`,
        title: `EkoDarkNet Deal: ${deal.title}`,
        amount: deal.costNaira,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        drugInventory: nextDrugInv,
        vehicleHiddenStorage: nextAllStash,
        kushGrams: nextKush,
        streetHeat: nextHeat,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        deal.heatReduction
          ? `🧼 BURNER SCRUB APPLIED: Street Heat reduced by -${deal.heatReduction}% (now ${nextHeat}/100)!`
          : `🕶️ DARKWEB DEAL CLAIMED: ${deal.title} loaded into ${hasHidden ? 'Vehicle Hidden Stash' : 'Carry Bag'} (+${deal.heatGain} Heat)!`
      );
      return true;
    },
    [
      saveData.phoneRooted,
      saveData.darkwebDownloaded,
      saveData.dayNumber,
      saveData.installedHiddenStorageVehicles,
      saveData.drugInventory,
      saveData.vehicleHiddenStorage,
      saveData.kushGrams,
      saveData.streetHeat,
      saveData.financeLogs,
      activeSelectedVehicleId,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyInsiderStockTip = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      if (!saveData.phoneRooted || !saveData.darkwebDownloaded) {
        addFeedMessage('🔒 Root your phone and install EkoDarkNet first!');
        return false;
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const existing = saveData.insiderStockTips || [];
      if (existing.some((t) => !t.resolved && t.targetDay > currentDay)) {
        addFeedMessage('📈 You already have an active NGX Insider Tip queued for tomorrow!');
        return false;
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < INSIDER_STOCK_TIP_COST_NAIRA) {
        addFeedMessage(
          `⚠️ Need ₦${INSIDER_STOCK_TIP_COST_NAIRA.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for an Insider Stock Tip!`
        );
        return false;
      }
      const tip = generateInsiderStockTip(currentDay, INSIDER_STOCK_TIP_COST_NAIRA);
      const nextWallet = payFrom === 'WALLET' ? walletNaira - INSIDER_STOCK_TIP_COST_NAIRA : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - INSIDER_STOCK_TIP_COST_NAIRA : bankBalanceNaira;
      const logEntry: FinanceLogEntry = {
        id: `fin-insider-${Date.now()}`,
        title: `EkoDarkNet 70% Stock Insider (${tip.ticker})`,
        amount: INSIDER_STOCK_TIP_COST_NAIRA,
        kind: 'DEBIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        insiderStockTips: [tip, ...existing].slice(0, 12),
        lastInsiderTipDay: currentDay,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(`📈 70% INSIDER TIP RECEIVED: ${tip.summary}`);
      return true;
    },
    [
      saveData.phoneRooted,
      saveData.darkwebDownloaded,
      saveData.dayNumber,
      saveData.insiderStockTips,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellBulkToAhmeda = useCallback(
    (payoutTarget: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      const bagDrugs = saveData.drugInventory || {};
      const stashAll = saveData.vehicleHiddenStorage || {};
      const curKush = saveData.kushGrams ?? 0;

      let totalUnits = 0;
      let totalPayout = curKush * AHMEDA_KINGPIN_INFO.kushBulkRatePerGramNaira;

      (Object.entries(bagDrugs) as [DrugItemId, number][]).forEach(([dId, qty]) => {
        if (qty > 0) {
          const spec = DRUG_MAP[dId];
          if (spec) {
            totalUnits += qty;
            totalPayout += Math.round(spec.sellPriceNaira * AHMEDA_KINGPIN_INFO.wholesaleMultiplier) * qty;
          }
        }
      });

      Object.values(stashAll).forEach((vMap) => {
        if (!vMap) return;
        (Object.entries(vMap) as [DrugItemId, number][]).forEach(([dId, qty]) => {
          if (qty > 0) {
            const spec = DRUG_MAP[dId];
            if (spec) {
              totalUnits += qty;
              totalPayout += Math.round(spec.sellPriceNaira * AHMEDA_KINGPIN_INFO.wholesaleMultiplier) * qty;
            }
          }
        });
      });

      if (totalUnits <= 0 && curKush <= 0) {
        addFeedMessage('⚠️ You have no Kush or contraband units in your bag or vehicle stash to sell to Ahmeda!');
        return false;
      }

      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + totalPayout : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + totalPayout : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-ahmeda-${Date.now()}`,
        title: `Ahmeda Kingpin Bulk Offload (${totalUnits} units, ${curKush}g Kush · 0% Heat)`,
        amount: totalPayout,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        drugInventory: {},
        vehicleHiddenStorage: {},
        kushGrams: 0,
        ahmedaTotalBulkSoldNaira: (saveData.ahmedaTotalBulkSoldNaira ?? 0) + totalPayout,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `👑 AHMEDA BULK OFFLOAD (+₦${totalPayout.toLocaleString()}): Sold ${totalUnits} packages + ${curKush}g Kush at Island Kingpin wholesale (ZERO Street Heat added)!`
      );
      return true;
    },
    [
      saveData.drugInventory,
      saveData.vehicleHiddenStorage,
      saveData.kushGrams,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.ahmedaTotalBulkSoldNaira,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handlePinWorldCoords = useCallback(
    (pin: { id: string; name: string; district: string; x: number; z: number; category?: string }) => {
      useDanfoStore.getState().setActiveGpsTarget({
        id: pin.id,
        name: pin.name,
        district: pin.district,
        category: (pin.category as any) || 'LANDMARK',
        x: pin.x,
        z: pin.z,
      });
      setIsPhoneOpen(false);
      addFeedMessage(`📍 GPS LOCKED: ${pin.name} (${pin.z}m)`);
    },
    [addFeedMessage]
  );

  const handlePourJerrycanFromInventory = useCallback(
    (jerrycanId: string): boolean => {
      const cans = saveData.jerrycans || gameState.jerrycans || [];
      const chosen = cans.find((j) => j.id === jerrycanId && j.filledLiters > 0.1);
      if (!chosen) {
        addFeedMessage('⚠️ This Jerrycan is empty! Fill it at a petrol pump or black-market fuel hawker.');
        return false;
      }
      if (gameState.screen === 'SHIFT_ACTIVE') {
        setPourJerrycanSignal({ id: jerrycanId, nonce: Date.now() });
        setIsInventoryOpen(false);
        return true;
      }
      const busId = saveData.selectedBusId || gameState.bus.id || 'KEKE_NAPEP';
      const tankCap = getVehicleTankCapacityLiters(busId);
      const curFuel = gameState.bus.fuelPercent ?? 100;
      const spaceLiters = Math.max(0, tankCap - (Math.max(0, Math.min(100, curFuel)) / 100) * tankCap);
      if (spaceLiters <= 0.2) {
        addFeedMessage('⛽ Fuel tank is already full!');
        return false;
      }
      const pourLiters = Math.min(chosen.filledLiters, spaceLiters);
      const nextFuel = Math.min(100, curFuel + (pourLiters / tankCap) * 100);
      const nextJcs = cans.map((jc) =>
        jc.id === chosen.id
          ? { ...jc, filledLiters: Math.max(0, Number((jc.filledLiters - pourLiters).toFixed(1))) }
          : jc
      );
      updateSave({ jerrycans: nextJcs });
      setGameState((prev) => ({
        ...prev,
        jerrycans: nextJcs,
        bus: { ...prev.bus, fuelPercent: Math.round(nextFuel) },
      }));
      soundEngine.playSplash();
      soundEngine.playCoin();
      addFeedMessage(
        `⛽ POURED FROM JERRYCAN: Added +${pourLiters.toFixed(1)}L (${litersToGallons(pourLiters).toFixed(2)} gal) into ${gameState.bus.name}!`
      );
      return true;
    },
    [saveData.jerrycans, saveData.selectedBusId, gameState.jerrycans, gameState.screen, gameState.bus.id, gameState.bus.fuelPercent, gameState.bus.name, updateSave, addFeedMessage]
  );

  const handleRepairAccidentPart = useCallback(
    (partId: string, costNaira: number) => {
      const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 0;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      if (safeWallet < safeCost) {
        addFeedMessage(`⚠️ Need ₦${safeCost.toLocaleString()} cash for that replacement part!`);
        return;
      }
      const busId = saveData.selectedBusId || 'KEKE_NAPEP';
      const maxDur = BUS_PRESETS[busId]?.durability ?? 100;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 80,
        engineKnocked: false,
        acWorking: true,
        isAccidented: true,
        damagedParts: [],
      };
      const curEngineHealth = Number.isFinite(cur.engineHealth) ? cur.engineHealth : 80;
      const remainingParts = (Array.isArray(cur.damagedParts) ? cur.damagedParts : []).filter((p) => p !== partId);
      const nextWallet = Math.max(0, safeWallet - safeCost);
      maintMap[busId] = {
        ...cur,
        damagedParts: remainingParts,
        isAccidented: remainingParts.length > 0,
        wasRestoredAccidented:
          cur.wasRestoredAccidented || (Boolean(cur.isAccidented) && remainingParts.length === 0),
        totalRepairSpentNaira:
          (typeof cur.totalRepairSpentNaira === 'number' && Number.isFinite(cur.totalRepairSpentNaira)
            ? cur.totalRepairSpentNaira
            : 0) + safeCost,
        acquiredCostNaira:
          (typeof cur.acquiredCostNaira === 'number' && Number.isFinite(cur.acquiredCostNaira)
            ? cur.acquiredCostNaira
            : 0) + safeCost,
        engineHealth: remainingParts.length === 0 ? Math.max(curEngineHealth, 92) : Math.min(100, curEngineHealth + 8),
      };
      const nextDurability =
        remainingParts.length === 0
          ? maxDur
          : Math.min(maxDur, (Number.isFinite(saveData.busDurability) ? saveData.busDurability! : 75) + 10);
      updateSave({
        walletNaira: nextWallet,
        busDurability: nextDurability,
        vehicleMaintenance: maintMap,
      });
      setGameState((prev) => {
        const curDur = Number.isFinite(prev.bus?.durability) ? prev.bus.durability : 75;
        return {
          ...prev,
          walletNaira: nextWallet,
          bus: {
            ...prev.bus,
            durability: remainingParts.length === 0 ? maxDur : Math.min(maxDur, curDur + 10),
          },
        };
      });
      try { soundEngine.playUpgradeChime(); } catch {}
      addFeedMessage(
        remainingParts.length === 0
          ? '✅ SALVAGE RESTORED: All damaged accident parts replaced — vehicle is clean!'
          : `🔧 Installed ${partId} (-₦${safeCost.toLocaleString()}) · ${remainingParts.length} damaged part(s) remaining.`
      );
    },
    [walletNaira, saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, saveData.busDurability, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleDrivePortVehicle = useCallback(
    (portVehicleId: string): { ok: boolean; msg: string } => {
      const stored = saveData.portStoredVehicles || [];
      const pv = stored.find((p) => p.id === portVehicleId);
      if (!pv) {
        return { ok: false, msg: 'Vehicle not found in Apapa Port Storage Yard.' };
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const vId = pv.vehicleId;
      const nextPort = stored.filter((p) => p.id !== portVehicleId);
      const nextOwned = Array.from(new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), vId])) as BusModelId[];
      const nextMaint = {
        ...(saveData.vehicleMaintenance || {}),
        [vId]: {
          lastServicedDay: currentDay,
          engineHealth: pv.isAccidented ? 48 : 96,
          engineKnocked: false,
          acWorking: !pv.isAccidented && Boolean(pv.specs?.hasAC ?? true),
          acCompressorHealth: pv.isAccidented ? 25 : 100,
          isAccidented: pv.isAccidented,
          damagedParts: pv.damagedParts,
          mileageKm: pv.mileageKm,
          acquiredCostNaira: pv.costPaidNaira + pv.clearingFeeNaira,
          wasRestoredAccidented: false,
          isImportedUnit: pv.source === 'IMPORT',
          washShinePercent: pv.isAccidented ? 50 : 98,
        },
      };
      const nextTasks = (saveData.accidentRepairTasks || []).map((t) =>
        t.portUnitId === pv.id ? { ...t, location: 'GARAGE' as const } : t
      );
      const baseBus = BUS_PRESETS[vId] || BUS_PRESETS.COROLLA_2007;
      const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(baseBus));
      clonedBus.id = vId;
      clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
      clonedBus.durability = pv.isAccidented ? 58 : 100;
      clonedBus.passengers = [];
      const isKeke = isThreeWheelerId(vId) || clonedBus.capacity <= 4;

      const busKegGrant = appendBusKegIfBus(
        vId,
        saveData.jerrycans || gameStateRef.current.jerrycans || []
      );
      updateSave({
        portStoredVehicles: nextPort,
        ownedVehicles: nextOwned,
        selectedBusId: vId,
        busDurability: clonedBus.durability,
        vehicleMaintenance: nextMaint,
        accidentRepairTasks: nextTasks,
        ...(busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        bus: clonedBus,
        ...(busKegGrant.addedKeg ? { jerrycans: busKegGrant.nextJerrycans } : {}),
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      soundEngine.playUpgradeChime();
      const msg = `Drove ${pv.title} (${pv.mileageKm.toLocaleString()} km) out of Apapa Port Yard!${busKegGrant.addedKeg ? ' (+ Free 25L Bus Fuel Keg added!)' : ''}`;
      addFeedMessage(`🚗 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.portStoredVehicles,
      saveData.dayNumber,
      saveData.ownedVehicles,
      saveData.jerrycans,
      saveData.vehicleMaintenance,
      saveData.accidentRepairTasks,
      saveData.busUpgrades,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleTowPortVehicle = useCallback(
    (
      portVehicleId: string,
      destination: 'GARAGE' | 'MECHANIC' | 'ISLAND_DEALERSHIP',
      payFrom: 'WALLET' | 'BANK'
    ): { ok: boolean; msg: string } => {
      const stored = saveData.portStoredVehicles || [];
      const pv = stored.find((p) => p.id === portVehicleId);
      if (!pv) {
        return { ok: false, msg: 'Vehicle not found in Apapa Port Storage Yard.' };
      }
      const dealer = saveData.islandDealership;
      if (destination === 'ISLAND_DEALERSHIP' && (!dealer || dealer.ownership === 'NONE')) {
        return { ok: false, msg: 'Buy (₦300M) or Rent (₦3M/mo) the Island Car Dealership first!' };
      }
      const fee =
        destination === 'ISLAND_DEALERSHIP'
          ? ISLAND_CAR_DEALERSHIP_CONFIG.towToDealershipFeeNaira
          : destination === 'MECHANIC'
            ? ISLAND_CAR_DEALERSHIP_CONFIG.towToMechanicFeeNaira
            : ISLAND_CAR_DEALERSHIP_CONFIG.towToGarageFeeNaira;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < fee) {
        return { ok: false, msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'} for tow truck!` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - fee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - fee : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const nextPort = stored.filter((p) => p.id !== portVehicleId);
      const totalCostBasis = pv.costPaidNaira + pv.clearingFeeNaira + fee;

      let nextOwned = [...(saveData.ownedVehicles || ['KEKE_NAPEP'])];
      let nextMaint = { ...(saveData.vehicleMaintenance || {}) };
      let nextGarageStored = { ...(saveData.garageStoredVehicles || {}) };
      let nextTasks = [...(saveData.accidentRepairTasks || [])];
      let nextDealer = dealer;

      if (destination === 'ISLAND_DEALERSHIP' && dealer) {
        const val = computeImportedUnitResaleValuation({
          vehicleId: pv.vehicleId,
          costPaidNaira: pv.costPaidNaira,
          clearingFeeNaira: pv.clearingFeeNaira + fee,
          isAccidented: pv.isAccidented,
          damagedParts: pv.damagedParts,
        });
        const spec = DEALERSHIP_VEHICLE_MAP[pv.vehicleId];
        const preset = BUS_PRESETS[pv.vehicleId] || BUS_PRESETS.COROLLA_2007;
        const lotItem: DealershipLotVehicle = {
          id: `lot-${pv.vehicleId}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          vehicleId: pv.vehicleId,
          title: pv.title,
          vehicleName: spec?.name || preset.name || pv.title,
          source: 'IMPORTED',
          mileageKm: pv.mileageKm,
          conditionLabel: pv.isAccidented ? 'ACCIDENTED' : 'CLEAN',
          isAccidented: pv.isAccidented,
          costBasisNaira: totalCostBasis,
          askingPriceNaira: val.resalePriceNaira,
          listedDay: currentDay,
          specs: {
            topSpeedKmh: pv.specs?.topSpeedKmh ?? spec?.speed ?? 120,
            capacity: pv.specs?.capacity ?? spec?.capacity ?? 4,
            hasAC: Boolean(pv.specs?.hasAC ?? spec?.hasAC),
            category: pv.specs?.category ?? spec?.category ?? 'CAR',
            isElectric: Boolean(pv.specs?.isElectric ?? spec?.isElectric),
          },
        };
        nextDealer = { ...dealer, lotStock: [lotItem, ...dealer.lotStock] };
        nextTasks = nextTasks.map((t) =>
          t.portUnitId === pv.id ? { ...t, status: 'COMPLETED' as const } : t
        );
      } else {
        nextOwned = Array.from(new Set([...nextOwned, pv.vehicleId])) as BusModelId[];
        nextMaint[pv.vehicleId] = {
          lastServicedDay: currentDay,
          engineHealth: pv.isAccidented ? 48 : 96,
          engineKnocked: false,
          acWorking: !pv.isAccidented && Boolean(pv.specs?.hasAC ?? true),
          acCompressorHealth: pv.isAccidented ? 25 : 100,
          isAccidented: pv.isAccidented,
          damagedParts: pv.damagedParts,
          mileageKm: pv.mileageKm,
          acquiredCostNaira: totalCostBasis,
          wasRestoredAccidented: false,
          isImportedUnit: pv.source === 'IMPORT',
          washShinePercent: pv.isAccidented ? 50 : 98,
        };
        if (destination === 'GARAGE') {
          const emptyGarageId = (saveData.ownedGarageIds || []).find((gid) => !nextGarageStored[gid]);
          if (emptyGarageId) {
            nextGarageStored[emptyGarageId] = pv.vehicleId;
          }
          nextTasks = nextTasks.map((t) =>
            t.portUnitId === pv.id ? { ...t, location: 'GARAGE' as const } : t
          );
        } else {
          const hasTask = nextTasks.some((t) => t.portUnitId === pv.id);
          if (hasTask) {
            nextTasks = nextTasks.map((t) =>
              t.portUnitId === pv.id
                ? { ...t, location: 'MECHANIC' as const, status: 'AT_MECHANIC' as const }
                : t
            );
          } else if (pv.isAccidented) {
            nextTasks = [
              {
                id: `acctask-tow-${pv.vehicleId}-${Date.now()}`,
                vehicleId: pv.vehicleId,
                portUnitId: pv.id,
                vehicleName: pv.title,
                missingParts: pv.damagedParts,
                createdDay: currentDay,
                location: 'MECHANIC',
                source: pv.source,
                mileageKm: pv.mileageKm,
                costPaidNaira: totalCostBasis,
                status: 'AT_MECHANIC',
              },
              ...nextTasks,
            ];
          }
        }
      }

      const logEntry: FinanceLogEntry = {
        id: `fin-tow-port-${Date.now()}`,
        title: `Port Tow (${destination}): ${pv.title}`,
        amount: fee,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        portStoredVehicles: nextPort,
        ownedVehicles: nextOwned,
        vehicleMaintenance: nextMaint,
        garageStoredVehicles: nextGarageStored,
        accidentRepairTasks: nextTasks,
        ...(nextDealer ? { islandDealership: nextDealer } : {}),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const destLabel =
        destination === 'ISLAND_DEALERSHIP'
          ? 'Island Car Dealership Showroom'
          : destination === 'MECHANIC'
            ? 'Mechanic Restoration Bay'
            : 'Home Garage / Fleet';
      const msg = `Towed ${pv.title} from Apapa Port to ${destLabel} (-₦${fee.toLocaleString()})!`;
      addFeedMessage(`🚛 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.portStoredVehicles,
      saveData.islandDealership,
      saveData.dayNumber,
      saveData.ownedVehicles,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.ownedGarageIds,
      saveData.accidentRepairTasks,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellPortVehicle = useCallback(
    (portVehicleId: string, payoutTarget: 'BANK' | 'WALLET'): { ok: boolean; msg: string } => {
      if ((saveData.officeEmployees || []).length === 0) {
        const msg = 'Hire at least 1 NPC staff member in Phone → MyBiz first — only your NPC staff can sell cars!';
        addFeedMessage(`👔 ${msg}`);
        return { ok: false, msg };
      }
      const stored = saveData.portStoredVehicles || [];
      const pv = stored.find((p) => p.id === portVehicleId);
      if (!pv) {
        return { ok: false, msg: 'Vehicle not found in Apapa Port Storage Yard.' };
      }
      const val = computeImportedUnitResaleValuation({
        vehicleId: pv.vehicleId,
        costPaidNaira: pv.costPaidNaira,
        clearingFeeNaira: pv.clearingFeeNaira,
        isAccidented: pv.isAccidented,
        damagedParts: pv.damagedParts,
      });
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const adBoost = getBusinessWeeklyAdBoost(saveData.businessWeeklyAds, 'island_dealership', currentDay, 'ISLAND_DEALERSHIP');
      const finalPrice = Math.round((val.resalePriceNaira * Math.min(1.2, adBoost.salesMultiplier)) / 5_000) * 5_000;
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + finalPrice : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + finalPrice : bankBalanceNaira;
      const nextPort = stored.filter((p) => p.id !== portVehicleId);
      const nextTasks = (saveData.accidentRepairTasks || []).map((t) =>
        t.portUnitId === pv.id ? { ...t, status: 'COMPLETED' as const } : t
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-portsell-${Date.now()}`,
        title: `Sold at Apapa Port: ${pv.title}`,
        amount: finalPrice,
        kind: 'CREDIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        portStoredVehicles: nextPort,
        accidentRepairTasks: nextTasks,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Sold ${pv.title} right at Apapa Port for +₦${finalPrice.toLocaleString()} (${payoutTarget === 'BANK' ? 'Bank' : 'Cash'})!`;
      addFeedMessage(`⚓💰 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.portStoredVehicles,
      saveData.officeEmployees,
      saveData.dayNumber,
      saveData.businessWeeklyAds,
      saveData.accidentRepairTasks,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyAutoPartLocal = useCallback(
    (partId: string, payFrom: 'WALLET' | 'BANK'): { ok: boolean; msg: string } => {
      const partMeta = AUTO_PART_IMPORT_MAP[partId] || REPAIR_PART_MAP[partId];
      const cost =
        AUTO_PART_IMPORT_MAP[partId]?.localPriceNaira ??
        REPAIR_PART_MAP[partId]?.priceNaira ??
        150_000;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < cost) {
        return {
          ok: false,
          msg: `Need ₦${cost.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'} for ${partMeta?.name || partId}.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - cost : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - cost : bankBalanceNaira;
      const nextParts = {
        ...(saveData.ownedAutoParts || {}),
        [partId]: ((saveData.ownedAutoParts || {})[partId] || 0) + 1,
      };
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-part-${Date.now()}`,
        title: `Spare Part (Local): ${partMeta?.name || partId}`,
        amount: cost,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedAutoParts: nextParts,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `Bought 1× ${partMeta?.name || partId} (-₦${cost.toLocaleString()}) into your Parts Crate!`;
      addFeedMessage(`🔩 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.ownedAutoParts, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, walletNaira, updateSave, addFeedMessage]
  );

  const handleStartMechanicWeekRepair = useCallback(
    (taskId: string, payFrom: 'WALLET' | 'BANK'): { ok: boolean; msg: string } => {
      const tasks = saveData.accidentRepairTasks || [];
      const task = tasks.find((t) => t.id === taskId && t.status !== 'COMPLETED');
      if (!task) {
        return { ok: false, msg: 'Repair task not found.' };
      }
      const ownedParts = { ...(saveData.ownedAutoParts || {}) };
      const needed: Record<string, number> = {};
      task.missingParts.forEach((p) => {
        needed[p] = (needed[p] || 0) + 1;
      });
      for (const [pid, qty] of Object.entries(needed)) {
        if ((ownedParts[pid] || 0) < qty) {
          const pName = AUTO_PART_IMPORT_MAP[pid]?.name || REPAIR_PART_MAP[pid]?.name || pid;
          return { ok: false, msg: `Missing ${pName} — buy it locally or import via Phone → Car Import & pick up at Apapa Port!` };
        }
      }
      const laborFee = 45_000;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < laborFee) {
        return { ok: false, msg: `Need ₦${laborFee.toLocaleString()} mechanic rebuild labor fee.` };
      }

      Object.entries(needed).forEach(([pid, qty]) => {
        const rem = Math.max(0, (ownedParts[pid] || 0) - qty);
        if (rem === 0) delete ownedParts[pid];
        else ownedParts[pid] = rem;
      });
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const readyDay = currentDay + ISLAND_CAR_DEALERSHIP_CONFIG.mechanicRepairDays;
      const nextWallet = payFrom === 'WALLET' ? walletNaira - laborFee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - laborFee : bankBalanceNaira;
      const workshopName = 'Olu & Sons Auto Rebuild Bay';

      const newJob: MechanicRepairJob = {
        id: `mechjob-${task.vehicleId}-${Date.now()}`,
        vehicleId: task.vehicleId,
        portUnitId: task.portUnitId,
        source: task.source,
        vehicleName: task.vehicleName,
        workshopName,
        partsUsed: [...task.missingParts],
        deliveredDay: currentDay,
        readyDay,
        repairFeeNaira: laborFee,
        completed: false,
        dmSent: false,
        claimed: false,
      };

      const nextMaint = { ...(saveData.vehicleMaintenance || {}) };
      const portMatch = task.portUnitId
        ? (saveData.portStoredVehicles || []).find((pv) => pv.id === task.portUnitId)
        : undefined;
      if (!nextMaint[task.vehicleId]) {
        nextMaint[task.vehicleId] = {
          lastServicedDay: currentDay,
          engineHealth: 45,
          engineKnocked: false,
          acWorking: false,
          acCompressorHealth: 20,
          isAccidented: true,
          damagedParts: [...task.missingParts],
          mileageKm: task.mileageKm ?? portMatch?.mileageKm ?? 75_000,
          acquiredCostNaira: task.costPaidNaira ?? ((portMatch?.costPaidNaira || 0) + (portMatch?.clearingFeeNaira || 0)),
          wasRestoredAccidented: false,
        };
      }

      const nextPort = task.portUnitId
        ? (saveData.portStoredVehicles || []).filter((pv) => pv.id !== task.portUnitId)
        : saveData.portStoredVehicles || [];
      const nextTasks = tasks.map((t) =>
        t.id === taskId ? { ...t, location: 'MECHANIC' as const, status: 'COMPLETED' as const } : t
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-mech7d-${Date.now()}`,
        title: `1-Week Accident Rebuild Labor: ${task.vehicleName}`,
        amount: laborFee,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedAutoParts: ownedParts,
        accidentRepairTasks: nextTasks,
        mechanicRepairJobs: [newJob, ...(saveData.mechanicRepairJobs || [])],
        portStoredVehicles: nextPort,
        vehicleMaintenance: nextMaint,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `Delivered ${task.vehicleName} + parts to Mechanic! Full 1-week rebuild finishes on Day ${readyDay} — Mechanic will DM your Phone when ready.`;
      addFeedMessage(`🔧⏳ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.accidentRepairTasks,
      saveData.ownedAutoParts,
      saveData.dayNumber,
      saveData.vehicleMaintenance,
      saveData.portStoredVehicles,
      saveData.mechanicRepairJobs,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClaimMechanicVehicle = useCallback(
    (
      jobId: string,
      destination: 'EQUIP' | 'GARAGE' | 'ISLAND_DEALERSHIP'
    ): { ok: boolean; msg: string } => {
      const jobs = saveData.mechanicRepairJobs || [];
      const job = jobs.find((j) => j.id === jobId);
      if (!job) return { ok: false, msg: 'Mechanic job not found.' };
      if (!job.completed) {
        return { ok: false, msg: `Still rebuilding! Ready on Day ${job.readyDay}.` };
      }
      const dealer = saveData.islandDealership;
      if (destination === 'ISLAND_DEALERSHIP' && (!dealer || dealer.ownership === 'NONE')) {
        return { ok: false, msg: 'Buy or rent the Island Car Dealership first!' };
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const nextJobs = jobs.filter((j) => j.id !== jobId);
      const nextOwned = Array.from(new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), job.vehicleId])) as BusModelId[];
      const prevM = (saveData.vehicleMaintenance || {})[job.vehicleId];
      const spec = DEALERSHIP_VEHICLE_MAP[job.vehicleId];
      const preset = BUS_PRESETS[job.vehicleId] || BUS_PRESETS.COROLLA_2007;
      const partsCostEst = job.partsUsed.reduce(
        (s, pid) => s + (AUTO_PART_IMPORT_MAP[pid]?.localPriceNaira ?? REPAIR_PART_MAP[pid]?.priceNaira ?? 150_000),
        0
      );
      const costBasis = (prevM?.acquiredCostNaira || Math.round((spec?.price || 5_000_000) * 0.55)) + job.repairFeeNaira + partsCostEst;
      const mileageKm = prevM?.mileageKm ?? Math.round(68_000 + Math.random() * 45_000);

      const nextMaint = {
        ...(saveData.vehicleMaintenance || {}),
        [job.vehicleId]: {
          ...(prevM || {}),
          lastServicedDay: currentDay,
          engineHealth: 100,
          engineKnocked: false,
          acWorking: Boolean(spec ? spec.hasAC : preset.hasAC),
          acCompressorHealth: Boolean(spec ? spec.hasAC : preset.hasAC) ? 100 : 0,
          isAccidented: false,
          damagedParts: [],
          wasRestoredAccidented: true,
          isImportedUnit: Boolean(prevM?.isImportedUnit) || job.source === 'IMPORT',
          totalRepairSpentNaira: (prevM?.totalRepairSpentNaira || 0) + job.repairFeeNaira + partsCostEst,
          mileageKm,
          acquiredCostNaira: costBasis,
          washShinePercent: 100,
        },
      };

      if (destination === 'ISLAND_DEALERSHIP' && dealer) {
        const retail = spec?.price || 5_000_000;
        const asking = Math.round(Math.max(retail * 1.12, costBasis * 1.28) / 10_000) * 10_000;
        const lotCar: DealershipLotVehicle = {
          id: `lot-rest-${job.vehicleId}-${Date.now()}`,
          vehicleId: job.vehicleId,
          title: `${job.vehicleName} (Restored)`,
          vehicleName: spec?.name || job.vehicleName,
          source: 'BOUGHT',
          mileageKm,
          conditionLabel: 'RESTORED',
          isAccidented: false,
          wasRestoredAccidented: true,
          costBasisNaira: costBasis,
          askingPriceNaira: asking,
          listedDay: currentDay,
          specs: {
            topSpeedKmh: spec?.speed ?? preset.maxSpeed ?? 120,
            capacity: spec?.capacity ?? preset.capacity ?? 4,
            hasAC: Boolean(spec?.hasAC ?? preset.hasAC),
            category: spec?.category ?? 'CAR',
            isElectric: Boolean(spec?.isElectric),
          },
        };
        updateSave({
          mechanicRepairJobs: nextJobs,
          vehicleMaintenance: nextMaint,
          islandDealership: { ...dealer, lotStock: [lotCar, ...dealer.lotStock] },
        });
        soundEngine.playUpgradeChime();
        const msg = `Restored ${job.vehicleName} delivered to ${dealer.name} Showroom Lot (₦${asking.toLocaleString()})!`;
        addFeedMessage(`🏢✨ ${msg}`);
        return { ok: true, msg };
      }

      const nextGarageStored = { ...(saveData.garageStoredVehicles || {}) };
      if (destination === 'GARAGE') {
        const emptyG = (saveData.ownedGarageIds || []).find((gid) => !nextGarageStored[gid]);
        if (emptyG) nextGarageStored[emptyG] = job.vehicleId;
        updateSave({
          mechanicRepairJobs: nextJobs,
          ownedVehicles: nextOwned,
          vehicleMaintenance: nextMaint,
          garageStoredVehicles: nextGarageStored,
        });
        soundEngine.playUpgradeChime();
        const msg = `Claimed restored ${job.vehicleName} & stored in Garage!`;
        addFeedMessage(`🏠✨ ${msg}`);
        return { ok: true, msg };
      }

      const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(preset));
      clonedBus.id = job.vehicleId;
      clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
      clonedBus.durability = 100;
      clonedBus.passengers = [];
      const isKeke = isThreeWheelerId(job.vehicleId) || clonedBus.capacity <= 4;
      updateSave({
        mechanicRepairJobs: nextJobs,
        ownedVehicles: nextOwned,
        selectedBusId: job.vehicleId,
        busDurability: 100,
        vehicleMaintenance: nextMaint,
      });
      setGameState((prev) => ({
        ...prev,
        bus: clonedBus,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      soundEngine.playUpgradeChime();
      const msg = `Equipped fully restored ${job.vehicleName} (100% Engine & AC)!`;
      addFeedMessage(`🚗✨ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.mechanicRepairJobs,
      saveData.islandDealership,
      saveData.dayNumber,
      saveData.ownedVehicles,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.ownedGarageIds,
      saveData.busUpgrades,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleRepairAC = useCallback(
    (costNaira: number, mode: 'RECHARGE' | 'REPLACE_COMPRESSOR' = 'RECHARGE', targetBusId?: string) => {
      const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 0;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      if (safeWallet < safeCost) {
        addFeedMessage(`⚠️ Need ₦${safeCost.toLocaleString()} cash to service AC!`);
        return;
      }
      const busId = targetBusId || saveData.selectedBusId || 'KEKE_NAPEP';
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: false,
        acCompressorHealth: 0,
        isAccidented: false,
        damagedParts: [],
      };
      const curComp = cur.acCompressorHealth ?? (cur.acWorking ? 80 : 0);
      if (mode !== 'REPLACE_COMPRESSOR' && curComp <= AC_COMPRESSOR_FAIL_THRESHOLD) {
        addFeedMessage('❄️⚠️ Compressor is completely blown! Buy a brand-new AC Compressor at Ladipo (1210m).');
        return;
      }
      const nextWallet = Math.max(0, safeWallet - safeCost);
      const nextCompHealth = mode === 'REPLACE_COMPRESSOR' ? 100 : Math.min(88, Math.max(curComp + 25, 65));
      maintMap[busId] = { ...cur, acWorking: true, acCompressorHealth: nextCompHealth };
      updateSave({ walletNaira: nextWallet, vehicleMaintenance: maintMap });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      try { soundEngine.playUpgradeChime(); } catch {}
      addFeedMessage(
        mode === 'REPLACE_COMPRESSOR'
          ? `❄️ LADIPO COMPRESSOR FITTED (-₦${safeCost.toLocaleString()}): Brand-new AC compressor at 100% health!`
          : `❄️ AC GAS TOPPED UP (-₦${safeCost.toLocaleString()}): AC Compressor refreshed to ${Math.round(nextCompHealth)}%.`
      );
    },
    [walletNaira, saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleMonthlyEngineService = useCallback(
    (costNaira: number) => {
      const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 0;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      if (safeWallet < safeCost) {
        addFeedMessage(`⚠️ Need ₦${safeCost.toLocaleString()} cash for 6-month oil & filter service!`);
        return;
      }
      const busId = saveData.selectedBusId || 'KEKE_NAPEP';
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[busId]?.hasAC ?? true,
        isAccidented: false,
        damagedParts: [],
        mileageKm: 0,
      };
      const curEngineHealth = Number.isFinite(cur.engineHealth) ? cur.engineHealth : 85;
      const nextWallet = Math.max(0, safeWallet - safeCost);
      maintMap[busId] = {
        ...cur,
        lastServicedDay: currentDay,
        engineHealth: Math.min(100, Math.max(curEngineHealth, 98)),
      };
      updateSave({ walletNaira: nextWallet, vehicleMaintenance: maintMap });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      try { soundEngine.playUpgradeChime(); } catch {}
      addFeedMessage(`🛢️ 6-MONTH ENGINE SERVICE DONE (-₦${safeCost.toLocaleString()}): Oil & filters fresh for the next 180 days!`);
    },
    [walletNaira, saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleWashVehicle = useCallback(
    (busId: string, costNaira: number): boolean => {
      const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 3500;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      if (safeWallet < safeCost) {
        addFeedMessage(`⚠️ Need ₦${safeCost.toLocaleString()} cash for Express Foam Car Wash!`);
        return false;
      }
      const targetId = busId || saveData.selectedBusId || 'KEKE_NAPEP';
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[targetId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[targetId]?.hasAC ?? true,
        isAccidented: false,
        damagedParts: [],
        mileageKm: 0,
      };
      maintMap[targetId] = {
        ...cur,
        lastWashedDay: currentDay,
        washShinePercent: 100,
      };
      const nextWallet = Math.max(0, safeWallet - safeCost);
      const washLog: FinanceLogEntry = {
        id: `fin-wash-${Date.now()}`,
        title: `Express Car Wash (${DEALERSHIP_VEHICLE_MAP[targetId]?.name || targetId})`,
        amount: safeCost,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [washLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({ walletNaira: nextWallet, vehicleMaintenance: maintMap, financeLogs: nextLogs });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
        bus: {
          ...prev.bus,
          comfortMeter: Math.min(100, (prev.bus?.comfortMeter ?? 80) + 12),
        },
        needs: {
          ...(prev.needs || { hunger: 100, energy: 100, fun: 100, social: 100, hygiene: 100, bladder: 100 }),
          hygiene: Math.min(100, ((prev.needs?.hygiene ?? 90) + 8)),
        },
      }));
      try {
        soundEngine.playSplash();
        soundEngine.playUpgradeChime();
      } catch {}
      addFeedMessage(
        `🧽 EXPRESS CAR WASH COMPLETE (-₦${safeCost.toLocaleString()}): Vehicle gleaming at 100% shine (+resale & passenger comfort)!`
      );
      return true;
    },
    [walletNaira, saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, saveData.financeLogs, updateSave, addFeedMessage]
  );

  const handleReplaceEngineLocal = useCallback(
    (costNaira: number) => {
      const safeCost = Number.isFinite(costNaira) ? Math.max(0, Math.round(costNaira)) : 0;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      if (safeWallet < safeCost) {
        addFeedMessage(`⚠️ Need ₦${safeCost.toLocaleString()} cash for a replacement engine!`);
        return;
      }
      const busId = saveData.selectedBusId || 'KEKE_NAPEP';
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[busId]?.hasAC ?? true,
        isAccidented: false,
        damagedParts: [],
      };
      const nextWallet = Math.max(0, safeWallet - safeCost);
      maintMap[busId] = {
        ...cur,
        engineHealth: 100,
        engineKnocked: false,
        lastServicedDay: currentDay,
      };
      updateSave({ walletNaira: nextWallet, vehicleMaintenance: maintMap });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      try { soundEngine.playUpgradeChime(); } catch {}
      addFeedMessage(`🔩 NEW ENGINE FITTED (-₦${safeCost.toLocaleString()}): Engine block restored to 100% health!`);
    },
    [walletNaira, saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleDegradeEngineHealth = useCallback(
    (delta: number, knockOut: boolean) => {
      const busId = saveData.selectedBusId || 'KEKE_NAPEP';
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: 1,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[busId]?.hasAC ?? true,
        isAccidented: false,
        damagedParts: [],
      };
      const nextHealth = Math.max(12, Number((cur.engineHealth - delta).toFixed(1)));
      const isKnocked = cur.engineKnocked || knockOut;
      maintMap[busId] = {
        ...cur,
        engineHealth: nextHealth,
        engineKnocked: isKnocked,
      };
      updateSave({ vehicleMaintenance: maintMap });
      if (isKnocked && !cur.engineKnocked) {
        const spec = DEALERSHIP_VEHICLE_MAP[busId];
        addFeedMessage(
          spec && spec.engineLocalStock === false
            ? `💥 ENGINE KNOCKED OUT (${nextHealth}%)! Local mechanics lack this block — import an engine via Phone Car Import app & tow to Apapa Port!`
            : `💥 ENGINE KNOCKED OUT (${nextHealth}%)! Service lapsed >180 days (6 months) — call Tow Truck to Ladipo Mechanic for a new engine!`
        );
      } else if (nextHealth <= 35 && Math.floor(nextHealth) % 10 === 0 && Math.floor(cur.engineHealth) !== Math.floor(nextHealth)) {
        addFeedMessage(`⚠️ ENGINE WEAR (${Math.round(nextHealth)}%): 6-month engine service overdue (Day ${currentDay}) — service before 15% knock risk!`);
      }
    },
    [saveData.selectedBusId, saveData.dayNumber, saveData.vehicleMaintenance, updateSave, addFeedMessage]
  );

  const handleRecordVehicleMileage = useCallback(
    (busId: string, deltaKm: number) => {
      if (!busId || !Number.isFinite(deltaKm) || deltaKm <= 0) return;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[busId]?.hasAC ?? true,
        isAccidented: false,
        damagedParts: [],
        mileageKm: 0,
      };
      const prevKm = Number.isFinite(cur.mileageKm) ? Math.max(0, Number(cur.mileageKm)) : 0;
      const nextKm = Number((prevKm + deltaKm).toFixed(2));
      maintMap[busId] = {
        ...cur,
        mileageKm: nextKm,
      };
      updateSave({ vehicleMaintenance: maintMap });
    },
    [saveData.dayNumber, saveData.vehicleMaintenance, updateSave]
  );

  const handleUpdateAcCompressorHealth = useCallback(
    (busId: string, nextHealth: number, failedNow?: boolean) => {
      const clamped = Math.max(0, Math.min(100, Number(nextHealth.toFixed(1))));
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: DEALERSHIP_VEHICLE_MAP[busId]?.hasAC ?? true,
        acCompressorHealth: 100,
        isAccidented: false,
        damagedParts: [],
      };
      const broken = Boolean(failedNow || clamped <= AC_COMPRESSOR_FAIL_THRESHOLD);
      maintMap[busId] = {
        ...cur,
        acCompressorHealth: clamped,
        acWorking: !broken,
      };
      updateSave({ vehicleMaintenance: maintMap });
      if (broken && busId === (saveData.selectedBusId || gameStateRef.current.bus.id)) {
        setAcActive(false);
        addFeedMessage(
          `❄️💥 AC COMPRESSOR BLOWN (${Math.round(clamped)}%)! Cabin AC shut down — visit Ladipo Auto Market (1210m) or Express Auto Parts to buy a new compressor.`
        );
      }
    },
    [saveData.dayNumber, saveData.vehicleMaintenance, saveData.selectedBusId, updateSave, addFeedMessage]
  );

  const handleBuyLadipoAcCompressor = useCallback(
    (targetBusId?: string, payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      const busId = targetBusId || saveData.selectedBusId || gameStateRef.current.bus.id || 'KEKE_NAPEP';
      const spec = DEALERSHIP_VEHICLE_MAP[busId];
      if (spec && spec.hasAC === false) {
        addFeedMessage(`🌡️ ${spec.name} does not use an AC compressor.`);
        return false;
      }
      const price = getAcCompressorReplacementPrice(busId);
      const canCover = payFrom === 'BANK' ? bankBalanceNaira >= price : walletNaira + bankBalanceNaira >= price;
      if (!canCover) {
        addFeedMessage(`⚠️ Need ₦${price.toLocaleString()} for a brand-new Ladipo AC Compressor for ${spec?.name || busId}!`);
        return false;
      }
      const fromWallet = payFrom === 'BANK' ? 0 : Math.min(walletNaira, price);
      const fromBank = price - fromWallet;
      const nextWallet = walletNaira - fromWallet;
      const nextBank = bankBalanceNaira - fromBank;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const maintMap = { ...(saveData.vehicleMaintenance || {}) };
      const cur = maintMap[busId] || {
        lastServicedDay: currentDay,
        engineHealth: 100,
        engineKnocked: false,
        acWorking: false,
        acCompressorHealth: 0,
        isAccidented: false,
        damagedParts: [],
      };
      maintMap[busId] = {
        ...cur,
        acWorking: true,
        acCompressorHealth: 100,
      };
      const compLog: FinanceLogEntry = {
        id: `fin-ac-comp-${Date.now()}`,
        title: `Ladipo New AC Compressor (${spec?.name || busId})`,
        amount: price,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [compLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        vehicleMaintenance: maintMap,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `❄️✅ LADIPO NEW AC COMPRESSOR INSTALLED (-₦${price.toLocaleString()}): ${spec?.name || busId} AC restored to 100%!`
      );
      return true;
    },
    [
      saveData.selectedBusId,
      saveData.dayNumber,
      saveData.vehicleMaintenance,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleUseRepairKitFromPhone = useCallback((): boolean => {
    const kits = saveData.repairKits ?? gameStateRef.current.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0;
    const currentHealth = Math.round(gameStateRef.current.bus.durability ?? 100);
    if (kits <= 0) {
      addFeedMessage('🧰 No Roadside Repair Kits in bag! Buy one at a Mechanic Workshop.');
      return false;
    }
    if (currentHealth >= 100) {
      addFeedMessage('🔧 Active vehicle is already at 100% body health!');
      return false;
    }
    const nextHealth = Math.min(100, currentHealth + REPAIR_KIT_REPAIR_PERCENT);
    const nextKitCount = Math.max(0, kits - 1);
    const nextInv = gameStateRef.current.inventory
      .map((i) => (i.id === REPAIR_KIT_ITEM_ID || i.id.includes('repair-kit') ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0);
    updateSave({ busDurability: nextHealth, repairKits: nextKitCount, bagInventory: nextInv });
    setGameState((prev) => ({
      ...prev,
      inventory: nextInv,
      bus: { ...prev.bus, durability: nextHealth },
    }));
    soundEngine.playUpgradeChime();
    addFeedMessage(`🧰 REPAIR KIT APPLIED (+${REPAIR_KIT_REPAIR_PERCENT}%): Vehicle health restored to ${nextHealth}%!`);
    return true;
  }, [saveData.repairKits, updateSave, addFeedMessage]);

  const handleStartOutDriveJob = useCallback(
    (
      stopUid: string,
      stopName: string,
      fareNaira: number,
      tier: OutDriveTier,
      coords?: {
        x: number;
        z: number;
        isOffCorridor?: boolean;
        pickupStopUid?: string;
        pickupStopName?: string;
        pickupX?: number;
        pickupZ?: number;
        pickupIsOffCorridor?: boolean;
        passengerLabel?: string;
        pickupLotName?: string;
        riderCount?: number;
      }
    ): boolean => {
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.INDRIVE_ACTIVE_PER_MIN);
      if (!netCheck.ok) return false;

      const stopsPool = gameStateRef.current.junctions?.length
        ? gameStateRef.current.junctions
        : DEFAULT_JUNCTIONS;
      const destStop = stopsPool.find((j) => j.uid === stopUid);
      const targetX =
        typeof coords?.x === 'number'
          ? coords.x
          : destStop
            ? (destStop.isOffCorridor ? (destStop.xOffsetMeters || 0) : 0)
            : 0;
      const targetZ =
        typeof coords?.z === 'number'
          ? coords.z
          : destStop
            ? destStop.distanceMarkerMeters
            : 0;

      // Resolve pickup location (prefer explicit pickup stop from offer, else pick nearest distinct stop >=120m away)
      let pickupStop = coords?.pickupStopUid
        ? stopsPool.find((j) => j.uid === coords.pickupStopUid)
        : undefined;
      if (!pickupStop && typeof coords?.pickupZ !== 'number') {
        const curZ = useDanfoStore.getState().vehicleZ || gameStateRef.current.distanceTraveledMeters || 0;
        const curX = useDanfoStore.getState().vehicleX || 0;
        pickupStop =
          stopsPool
            .filter((j) => j.uid !== stopUid)
            .sort(
              (a, b) =>
                Math.abs(Math.hypot((a.xOffsetMeters ?? 0) - curX, a.distanceMarkerMeters - curZ) - 350) -
                Math.abs(Math.hypot((b.xOffsetMeters ?? 0) - curX, b.distanceMarkerMeters - curZ) - 350)
            )[0] || stopsPool[0];
      }
      const pickupStopUid = coords?.pickupStopUid || pickupStop?.uid || stopUid;
      const pickupStopName = coords?.pickupStopName || pickupStop?.name || coords?.pickupLotName || 'Pickup Curb';
      const pickupX =
        typeof coords?.pickupX === 'number'
          ? coords.pickupX
          : pickupStop
            ? (pickupStop.isOffCorridor ? (pickupStop.xOffsetMeters || 0) : 0)
            : 0;
      const pickupZ =
        typeof coords?.pickupZ === 'number'
          ? coords.pickupZ
          : pickupStop
            ? pickupStop.distanceMarkerMeters
            : targetZ;
      const pickupIsOffCorridor = Boolean(coords?.pickupIsOffCorridor ?? pickupStop?.isOffCorridor);

      setActiveOutDriveJob({
        stopUid,
        stopName,
        fareNaira,
        tier,
        targetX,
        targetZ,
        isOffCorridor: Boolean(coords?.isOffCorridor ?? destStop?.isOffCorridor),
        pickupStopUid,
        pickupStopName,
        pickupX,
        pickupZ,
        pickupIsOffCorridor,
        status: 'PICKING_UP',
        passengerLabel: coords?.passengerLabel,
        pickupLotName: coords?.pickupLotName,
        riderCount: coords?.riderCount,
      });

      useDanfoStore.getState().setActiveGpsTarget({
        id: pickupStopUid || `outdrive-pickup-gps-${Date.now()}`,
        uid: pickupStopUid || `outdrive-pickup-gps-${Date.now()}`,
        name: `Pickup: ${pickupStopName}`,
        district: `${pickupStopName} → ${stopName}`,
        category: 'BUS_STOP',
        x: pickupX,
        z: pickupZ,
      });

      setIsPhoneOpen(false);
      setIsHome2DOpen(false);
      soundEngine.playCoin();
      addFeedMessage(
        `📱 ${tier === 'OUTDRIVE_X' ? 'OUTDRIVE X' : 'OUTDRIVE PRO'} ACCEPTED: First pick up ${
          coords?.passengerLabel || 'rider'
        } at ${pickupStopName}, then drop off at ${stopName} (₦${fareNaira.toLocaleString()})!`
      );
      return true;
    },
    [addFeedMessage]
  );

  const handlePickupOutDriveCustomer = useCallback(() => {
    setActiveOutDriveJob((prev) => {
      if (!prev) return prev;
      const stopsPool = gameStateRef.current.junctions?.length
        ? gameStateRef.current.junctions
        : DEFAULT_JUNCTIONS;
      const destStop = stopsPool.find((j) => j.uid === prev.stopUid);
      const tx =
        typeof prev.targetX === 'number'
          ? prev.targetX
          : destStop
            ? (destStop.isOffCorridor ? (destStop.xOffsetMeters || 0) : 0)
            : 0;
      const tz =
        typeof prev.targetZ === 'number'
          ? prev.targetZ
          : destStop
            ? destStop.distanceMarkerMeters
            : 0;

      useDanfoStore.getState().setActiveGpsTarget({
        id: prev.stopUid || `outdrive-drop-gps-${Date.now()}`,
        uid: prev.stopUid || `outdrive-drop-gps-${Date.now()}`,
        name: `Drop-off: ${prev.stopName}`,
        district: prev.stopName,
        category: 'BUS_STOP',
        x: tx,
        z: tz,
      });

      return {
        ...prev,
        targetX: tx,
        targetZ: tz,
        status: 'EN_ROUTE',
      };
    });
    soundEngine.playUpgradeChime();
    addFeedMessage('🙋 RIDER BOARDED: Customer is inside! Drive smoothly with AC ON to the drop-off stop.');
  }, [addFeedMessage]);

  const handleBuyGarage = useCallback(
    (garage: LagosGarageSpec, payFrom: 'WALLET' | 'BANK'): boolean => {
      const currentOwned = saveData.ownedGarageIds || [];
      if (currentOwned.includes(garage.id)) {
        addFeedMessage(`🏠 You already own ${garage.name}!`);
        return false;
      }
      const balance = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (balance < garage.priceNaira) {
        addFeedMessage(
          `⚠️ Need ₦${garage.priceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Pocket Cash'} to buy ${garage.name}!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - garage.priceNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - garage.priceNaira : bankBalanceNaira;
      const nextOwned = [...currentOwned, garage.id];
      const buyLog: FinanceLogEntry = {
        id: `fin-garage-${garage.id}-${Date.now()}`,
        title: `Purchased Private Garage: ${garage.name}`,
        amount: garage.priceNaira,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || gameStateRef.current.dayNumber || 1,
      };
      const nextLogs = [buyLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedGarageIds: nextOwned,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      addFeedMessage(`🏠 GARAGE PURCHASED: ${garage.name} (${garage.district}) is now yours! Drive inside to store 1 vehicle.`);
      return true;
    },
    [
      saveData.ownedGarageIds,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleParkVehicleInGarage = useCallback(
    (garage: LagosGarageSpec, vehicleId: BusModelId): boolean => {
      const ownedGarages = saveData.ownedGarageIds || [];
      if (!ownedGarages.includes(garage.id)) {
        addFeedMessage(`🔒 Buy ${garage.name} first before storing vehicles inside.`);
        return false;
      }
      const currentMap = { ...(saveData.garageStoredVehicles || {}) };
      if (currentMap[garage.id]) {
        addFeedMessage(`⚠️ ${garage.name} already holds 1 car! Retrieve or swap it first.`);
        return false;
      }
      currentMap[garage.id] = vehicleId;
      updateSave({ garageStoredVehicles: currentMap });
      const carName = BUS_PRESETS[vehicleId]?.name || vehicleId;
      addFeedMessage(`🏠 PARKED & SAVED: ${carName} stored safely inside ${garage.name}!`);
      return true;
    },
    [saveData.ownedGarageIds, saveData.garageStoredVehicles, updateSave, addFeedMessage]
  );

  const handleRetrieveGarageVehicle = useCallback(
    (
      garage: LagosGarageSpec,
      storedVehicleId: BusModelId,
      swapCurrentVehicleId: BusModelId | null
    ): boolean => {
      const ownedGarages = saveData.ownedGarageIds || [];
      if (!ownedGarages.includes(garage.id)) {
        addFeedMessage(`🔒 You do not own ${garage.name}.`);
        return false;
      }
      const currentMap = { ...(saveData.garageStoredVehicles || {}) };
      currentMap[garage.id] = swapCurrentVehicleId || null;

      const baseBus = BUS_PRESETS[storedVehicleId] || BUS_PRESETS.KEKE_NAPEP;
      const nextBus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      nextBus.id = storedVehicleId;
      nextBus.upgrades = { ...nextBus.upgrades, ...(saveData.busUpgrades || {}) };
      nextBus.durability = saveData.busDurability ?? 100;
      nextBus.passengers = [];
      const isKeke =
        storedVehicleId === 'KEKE_NAPEP' ||
        storedVehicleId === 'KEKE_EV' ||
        storedVehicleId === 'BOLT_RIDE' ||
        nextBus.capacity <= 5;
      const spec = DEALERSHIP_VEHICLE_MAP[storedVehicleId];
      const existingMaint = saveData.vehicleMaintenance || {};
      const hasMaint = Boolean(existingMaint[storedVehicleId]);
      const nextMaintMap = hasMaint
        ? existingMaint
        : {
            ...existingMaint,
            [storedVehicleId]: {
              lastServicedDay: saveData.dayNumber || 1,
              engineHealth: 100,
              engineKnocked: false,
              acWorking: Boolean(spec ? spec.hasAC : nextBus.hasAC),
              isAccidented: false,
              damagedParts: [],
            },
          };

      const nextOwnedVehicles = Array.from(
        new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), storedVehicleId])
      ) as BusModelId[];

      updateSave({
        garageStoredVehicles: currentMap,
        selectedBusId: storedVehicleId,
        ownedVehicles: nextOwnedVehicles,
        ...(!hasMaint ? { vehicleMaintenance: nextMaintMap } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        bus: nextBus,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      addFeedMessage(
        swapCurrentVehicleId
          ? `🔑 GARAGE SWAP (${garage.name}): Drove out ${nextBus.name} and parked ${BUS_PRESETS[swapCurrentVehicleId]?.name || swapCurrentVehicleId} inside!`
          : `🔑 GARAGE RETRIEVED (${garage.name}): Drove out ${nextBus.name}!`
      );
      return true;
    },
    [
      saveData.ownedGarageIds,
      saveData.garageStoredVehicles,
      saveData.busUpgrades,
      saveData.busDurability,
      saveData.vehicleMaintenance,
      saveData.dayNumber,
      saveData.ownedVehicles,
      updateSave,
      addFeedMessage,
    ]
  );

  // Solar Wall MPPT & 1–6 Battery Bank Upgrade Handler
  const handleUpgradeSolarBattery = useCallback(
    (chemistry: SolarBatteryChemistry, nextCount: number, payFrom: 'WALLET' | 'BANK' = 'WALLET'): boolean => {
      const clampedCount = Math.max(1, Math.min(MAX_SOLAR_BATTERIES, Math.round(nextCount)));
      const spec = SOLAR_BATTERY_SPECS[chemistry];
      const cost = spec.pricePerUnitNaira;
      const canPreferred = (payFrom === 'BANK' ? bankBalanceNaira : walletNaira) >= cost;
      const useBank = payFrom === 'BANK' ? canPreferred : !canPreferred && bankBalanceNaira >= cost;
      const avail = useBank ? bankBalanceNaira : walletNaira;
      if (avail < cost) {
        addFeedMessage(`⚠️ Need ₦${cost.toLocaleString()} (Wallet or Bank) to install ${spec.shortName} battery unit!`);
        return false;
      }
      const nextWallet = useBank ? walletNaira : walletNaira - cost;
      const nextBank = useBank ? bankBalanceNaira - cost : bankBalanceNaira;
      const logEntry: FinanceLogEntry = {
        id: `fin-batt-${Date.now()}`,
        title: `Wall MPPT Battery Bank: ${spec.shortName} (${clampedCount}/6)`,
        amount: cost,
        kind: 'DEBIT',
        category: 'BILL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextSolarPkg = saveData.solarPackageId || 'SOLAR_STARTER_1KVA';

      const nextUnplaced =
        !(saveData.homeFurnitureLayout || {})['solar_battery_rack'] &&
        !(saveData.unplacedHomeItems || []).includes('solar_battery_rack')
          ? [...(saveData.unplacedHomeItems || []), 'solar_battery_rack']
          : saveData.unplacedHomeItems || [];

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        solarPackageId: nextSolarPkg,
        solarBatteryType: chemistry,
        solarBatteryCount: clampedCount,
        solarBatteryPercent: 100,
        unplacedHomeItems: nextUnplaced,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        solarPackageId: nextSolarPkg,
        solarBatteryType: chemistry,
        solarBatteryCount: clampedCount,
        solarBatteryPercent: 100,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        nextUnplaced.includes('solar_battery_rack')
          ? `🔋 WALL MPPT BANK (${clampedCount}/6): Bought ${spec.shortName}! Open "Place Items" at home to mount it on a room wall.`
          : `🔋 WALL MPPT BANK (${clampedCount}/6): Upgraded with ${spec.shortName}!`
      );
      return true;
    },
    [bankBalanceNaira, walletNaira, saveData.dayNumber, saveData.financeLogs, saveData.solarPackageId, saveData.homeFurnitureLayout, saveData.unplacedHomeItems, gameState.dayNumber, updateSave, addFeedMessage]
  );

  // Rent Monthly or Buy Outright Property (2004 Apartments & Island/Mainland Homes)
  const handleBuyOrRentProperty = useCallback(
    (opts: {
      houseId: HouseTierId;
      unitType?: ApartmentUnitType;
      tenure: 'RENTED' | 'OWNED';
      payFrom: 'WALLET' | 'BANK';
    }): boolean => {
      const tier = HOUSE_TIERS.find((t) => t.id === opts.houseId);
      const loc = PLAYER_HOUSE_LOCATIONS.find((l) => l.houseId === opts.houseId);
      if (!tier || !loc) return false;
      const unitSpec =
        opts.houseId === 'APARTMENTS_2004'
          ? APARTMENTS_2004_UNITS.find((u) => u.unitType === (opts.unitType || '1BED')) || APARTMENTS_2004_UNITS[0]
          : null;
      const monthlyRent = unitSpec ? unitSpec.monthlyRentNaira : tier.rentCost;
      const purchasePrice = unitSpec ? unitSpec.salePriceNaira : tier.purchaseCost;
      const nightlyRate = unitSpec
        ? unitSpec.rareBnbNightlyRateNaira
        : opts.houseId === 'IKOYI_DUPLEX'
        ? 350_000
        : opts.houseId === 'LEKKI_DUPLEX'
        ? 280_000
        : opts.houseId === 'FLAT_3BED'
        ? 65_000
        : 25_000;
      const parkingSlots = getParkingSlotsForHouse(opts.houseId, unitSpec?.unitType);
      const totalDue = opts.tenure === 'OWNED' ? purchasePrice : monthlyRent + HOUSING_AGENCY_FEE_NAIRA;
      const available = opts.payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (available < totalDue) {
        addFeedMessage(
          `❌ Need ₦${totalDue.toLocaleString()} in ${opts.payFrom === 'BANK' ? 'Bank' : 'Wallet'} to ${opts.tenure === 'OWNED' ? 'buy' : 'rent'} this home!`
        );
        return false;
      }

      const nextWallet = opts.payFrom === 'WALLET' ? walletNaira - totalDue : walletNaira;
      const nextBank = opts.payFrom === 'BANK' ? bankBalanceNaira - totalDue : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextDueDay = currentDay + MONTHLY_BILL_CYCLE_DAYS;
      const propId = `prop-${opts.houseId}${unitSpec ? `-${unitSpec.unitType}` : ''}-${Date.now()}`;
      const newRecord: OwnedPropertyRecord = {
        id: propId,
        houseId: opts.houseId,
        unitType: unitSpec?.unitType,
        tenure: opts.tenure,
        title: unitSpec ? `2004 Apartments · ${unitSpec.label}` : tier.title,
        location: loc.locationName,
        monthlyRentNaira: monthlyRent,
        purchasePriceNaira: purchasePrice,
        rareBnbNightlyRateNaira: nightlyRate,
        rareBnbBillingMode: getRareBnbBillingMode(opts.houseId, unitSpec?.unitType),
        parkingSlots,
        isListedOnRareBnb: false,
        acquiredDay: currentDay,
        rareBnbTotalEarnedNaira: 0,
      };
      const nextProps = [newRecord, ...(saveData.ownedProperties || [])];
      const nextAptUnit: ApartmentUnitType = unitSpec?.unitType || saveData.apartmentUnitType || '1BED';
      const nextHouse = buildHouseFromTierIndex(loc.tierIndex, saveData.nepaBillDue ?? 0, {
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: saveData.generatorFuelLiters,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: saveData.generatorOn,
        apartmentUnitType: nextAptUnit,
        isOwned: opts.tenure === 'OWNED',
      });
      const nextUnlocked = Array.from(
        new Set([...(saveData.unlockedHouses || ['FACE_ME_I_SLAP_YOU']), opts.houseId])
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-prop-${Date.now()}`,
        title: `${opts.tenure === 'OWNED' ? 'Bought Outright' : 'Rented'}: ${newRecord.title}`,
        amount: totalDue,
        kind: 'DEBIT',
        category: 'RENT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const undergroundActiveProp =
        saveData.wireStatus === 'ACCEPTED' ||
        Boolean(saveData.laptopOwned);
      let nextTraceProp = saveData.efccTraceMeter ?? 0;
      let propTraceWarn = '';
      if (undergroundActiveProp && totalDue >= 10_000_000) {
        const coverNow = computeLegitCoverSummary({
          ownedBusinesses: saveData.ownedBusinesses,
          rentedCommercial: saveData.rentedCommercial,
          ownedExportBusinesses: saveData.ownedExportBusinesses,
          ownedProperties: nextProps,
          ownedVehiclesCount: (saveData.ownedVehicles || ['KEKE_NAPEP']).length,
          hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
          hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
          isUberRegistered: Boolean(saveData.isUberRegistered),
          alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
        });
        if (coverNow.legitCoverScore < 25) {
          nextTraceProp = Math.min(100, nextTraceProp + 18);
          propTraceWarn = ' ⚠️ LFCC Trace +18% (Luxury estate acquisition without legit front!)';
        }
      }

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        homeTierIndex: loc.tierIndex,
        activeHouseId: loc.houseId,
        apartmentUnitType: nextAptUnit,
        ownedProperties: nextProps,
        activePropertyId: propId,
        unlockedHouses: nextUnlocked,
        rentDue: 0,
        rentInterestTotalNaira: 0,
        lastRentInterestDay: nextDueDay,
        nextRentDueDay: nextDueDay,
        financeLogs: nextLogs,
        ...(propTraceWarn ? { efccTraceMeter: nextTraceProp } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        house: nextHouse,
        apartmentUnitType: nextAptUnit,
        ownedProperties: nextProps,
        activePropertyId: propId,
        rentDue: 0,
        rentInterestTotalNaira: 0,
        lastRentInterestDay: nextDueDay,
        nextRentDueDay: nextDueDay,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `🏠 ${opts.tenure === 'OWNED' ? 'PROPERTY BOUGHT' : 'NEW LEASE SIGNED'}: Moved into ${newRecord.title} (${loc.locationName})!${parkingSlots > 0 ? ` Includes ${parkingSlots} FREE parking bay(s).` : ''}${propTraceWarn}`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.ownedProperties,
      saveData.apartmentUnitType,
      saveData.nepaBillDue,
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelLiters,
      saveData.generatorFuelCapacityLiters,
      saveData.generatorOn,
      saveData.unlockedHouses,
      saveData.financeLogs,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  // Move Inside any Owned/Rented Residence
  const handleMoveIntoProperty = useCallback(
    (propertyId: string) => {
      const props = saveData.ownedProperties || [];
      const target = props.find((p) => p.id === propertyId);
      if (!target) return;
      const loc = PLAYER_HOUSE_LOCATIONS.find((l) => l.houseId === target.houseId);
      if (!loc) return;
      const nextProps = props.map((p) =>
        p.id === propertyId ? { ...p, isListedOnRareBnb: false } : p
      );
      const nextAptUnit = target.unitType || saveData.apartmentUnitType || '1BED';
      const nextHouse = buildHouseFromTierIndex(loc.tierIndex, saveData.nepaBillDue ?? 0, {
        hasGenerator: saveData.hasGenerator,
        generatorModel: saveData.generatorModel,
        generatorFuelLiters: saveData.generatorFuelLiters,
        generatorFuelCapacityLiters: saveData.generatorFuelCapacityLiters,
        generatorOn: saveData.generatorOn,
        apartmentUnitType: nextAptUnit,
        isOwned: target.tenure === 'OWNED',
      });
      updateSave({
        ownedProperties: nextProps,
        activePropertyId: propertyId,
        homeTierIndex: loc.tierIndex,
        activeHouseId: loc.houseId,
        apartmentUnitType: nextAptUnit,
        ...(target.tenure === 'OWNED' ? { rentDue: 0 } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        house: nextHouse,
        apartmentUnitType: nextAptUnit,
        ownedProperties: nextProps,
        activePropertyId: propertyId,
        ...(target.tenure === 'OWNED' ? { rentDue: 0 } : {}),
      }));
      soundEngine.playCoin();
      addFeedMessage(`🏠 MOVED IN: Now living inside ${target.title} (${target.location})!`);
    },
    [
      saveData.ownedProperties,
      saveData.apartmentUnitType,
      saveData.nepaBillDue,
      saveData.hasGenerator,
      saveData.generatorModel,
      saveData.generatorFuelLiters,
      saveData.generatorFuelCapacityLiters,
      saveData.generatorOn,
      updateSave,
      addFeedMessage,
    ]
  );

  // Toggle rareBnB Hosting on Non-Active Residences
  const handleToggleRareBnbListing = useCallback(
    (propertyId: string) => {
      const props = saveData.ownedProperties || [];
      const target = props.find((p) => p.id === propertyId);
      if (!target) return;
      const isCurrentActive = saveData.activePropertyId
        ? target.id === saveData.activePropertyId
        : target.houseId === HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.id;
      if (isCurrentActive) {
        addFeedMessage('⚠️ Move into another house first before listing your current residence on rareBnB!');
        return;
      }
      const nextListed = !target.isListedOnRareBnb;
      const mode = target.rareBnbBillingMode || getRareBnbBillingMode(target.houseId, target.unitType);
      const nextProps = props.map((p) =>
        p.id === propertyId ? { ...p, isListedOnRareBnb: nextListed, rareBnbBillingMode: mode } : p
      );
      updateSave({ ownedProperties: nextProps });
      setGameState((prev) => ({ ...prev, ownedProperties: nextProps }));
      const rateLabel =
        mode === 'MONTHLY'
          ? `₦${Math.round(target.rareBnbNightlyRateNaira * 30 * 0.65).toLocaleString()}/month`
          : `₦${target.rareBnbNightlyRateNaira.toLocaleString()}/night`;
      addFeedMessage(
        nextListed
          ? `🏡 RAREBNB LIVE: ${target.title} is now hosting (${mode === 'MONTHLY' ? 'Monthly Lease' : 'Per Night'} · ${rateLabel})!`
          : `⏸️ RAREBNB PAUSED: Removed ${target.title} from active rareBnB listings.`
      );
    },
    [saveData.ownedProperties, saveData.activePropertyId, saveData.homeTierIndex, updateSave, addFeedMessage]
  );

  // Sell an Owned Non-Active House (-30% Depreciation Loss = 70% Payout)
  const handleSellProperty = useCallback(
    (propertyId: string, payoutTarget: 'BANK' | 'WALLET' = 'BANK'): boolean => {
      const props = saveData.ownedProperties || [];
      const target = props.find((p) => p.id === propertyId);
      if (!target) {
        addFeedMessage('⚠️ Property record not found.');
        return false;
      }
      if (target.tenure !== 'OWNED') {
        addFeedMessage('🔒 You can only sell properties you own outright (not rented units).');
        return false;
      }
      const isCurrentActive = saveData.activePropertyId
        ? target.id === saveData.activePropertyId
        : target.houseId === HOUSE_TIERS[saveData.homeTierIndex ?? 0]?.id;
      if (isCurrentActive) {
        addFeedMessage('⚠️ Move into another residence first before selling your current home!');
        return false;
      }
      const salePrice = Math.round((target.purchasePriceNaira || 0) * 0.70);
      if (salePrice <= 0) {
        addFeedMessage('🔒 This starter property has no cash resale value.');
        return false;
      }
      const lossAmount = Math.max(0, (target.purchasePriceNaira || 0) - salePrice);
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + salePrice : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + salePrice : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-sellprop-${Date.now()}`,
        title: `Property Sale (-30% Loss): ${target.title}`,
        amount: salePrice,
        kind: 'CREDIT',
        category: 'RENT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextProps = props.filter((p) => p.id !== propertyId);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedProperties: nextProps,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedProperties: nextProps,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `🏠 HOUSE SOLD (-30% LOSS): Sold ${target.title} for ₦${salePrice.toLocaleString()} to ${payoutTarget === 'BANK' ? 'Bank' : 'Wallet'} (Loss: -₦${lossAmount.toLocaleString()})!`
      );
      return true;
    },
    [
      saveData.ownedProperties,
      saveData.activePropertyId,
      saveData.homeTierIndex,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  // ==================== OPTIONAL UNDERGROUND BRANCH, NAIJAVEST, LAPTOP OS & LFCC/NDLAE ====================
  const triggerEfccRaid = useCallback(
    (reason: string) => {
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const bankBefore = Math.round(saveData.bankBalanceNaira ?? bankBalanceNaira ?? 0);
      const bankFrozen = Math.round(bankBefore * 0.35);
      const bailFine = Math.min(walletNaira + Math.max(0, bankBefore - bankFrozen), Math.max(75_000, Math.round(bankBefore * 0.12)));
      const fromBankBail = Math.min(Math.max(0, bankBefore - bankFrozen), bailFine);
      const fromWalletBail = Math.min(walletNaira, bailFine - fromBankBail);
      const nextBank = Math.max(0, bankBefore - bankFrozen - fromBankBail);
      const nextWallet = Math.max(0, walletNaira - fromWalletBail);

      const raidRecord: EfccRaidRecord = {
        id: `lfcc-raid-${Date.now()}`,
        dayNumber: currentDay,
        reason,
        laptopSeized: Boolean(saveData.laptopOwned),
        dirtySeizedNaira: 0,
        bankFrozenNaira: bankFrozen,
        bailFineNaira: fromBankBail + fromWalletBail,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-lfcc-${Date.now()}`,
        title: `LFCC Audit Freeze & Legal Bail (${reason})`,
        amount: bankFrozen + fromBankBail + fromWalletBail,
        kind: 'DEBIT',
        category: 'FINE',
        time: gameStateRef.current.shiftClockDisplay || '11:45 PM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        laptopOwned: false,
        laptopPrivacyTier: 'NONE',
        dirtyFundsNaira: 0,
        efccTraceMeter: 0,
        efccFrozenNaira: (saveData.efccFrozenNaira ?? 0) + bankFrozen,
        efccRaidsCount: (saveData.efccRaidsCount ?? 0) + 1,
        efccRaidHistory: [raidRecord, ...(saveData.efccRaidHistory || [])].slice(0, 12),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      setIsLaptopOpen(false);
      setPendingEfccRaid(raidRecord);
      soundEngine.playSiren(false);
      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: `lfcc-raid-${currentDay}`,
          category: 'TASK FORCE RAID',
          statusBadge: 'BREAKING • LIVE',
          location: saveData.activeHouseId || 'Lekki / Mainland Apartment',
          title: `RED-VEST ALERT: LFCC storms ${saveData.playerName || 'Driver'}'s apartment in midnight cyber-audit!`,
          content: `LFCC financial fraud operatives confiscated a workstation laptop, froze ₦${bankFrozen.toLocaleString()} in unbacked bank balances, and released a viral mugshot after audit flags spiked (${reason}).`,
          comments: [
            { user: '@eko_gist_hq', text: 'Chai! Mass bank inflow without legit business cover — LFCC red vests no dey dull!' },
            { user: '@clean_danfo_boss', text: 'That is why I build real Alaba, Danfo & 9ja Stocks cover before moving big money.' },
          ],
          baseLikes: 5420,
        },
        30000
      );
      addFeedMessage(
        `🚨 LFCC AUDIT & RAID! Laptop seized, ₦${bankFrozen.toLocaleString()} frozen & viral mugshot posted on TundeHeadbutt!`
      );
    },
    [
      saveData.dayNumber,
      saveData.bankBalanceNaira,
      saveData.laptopOwned,
      saveData.efccFrozenNaira,
      saveData.efccRaidsCount,
      saveData.efccRaidHistory,
      saveData.financeLogs,
      saveData.activeHouseId,
      saveData.playerName,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  useEffect(() => {
    triggerEfccRaidRef.current = triggerEfccRaid;
  }, [triggerEfccRaid]);

  // Trigger late-night LFCC raid automatically if player's audit trace stayed critically high (>= 88) at night
  useEffect(() => {
    if (
      !pendingEfccRaid &&
      (saveData.efccTraceMeter ?? 0) >= 88 &&
      isNightWorldMinutes(saveData.worldMinutes ?? 480)
    ) {
      triggerEfccRaid('Late-night high LFCC financial audit & digital trace');
    }
  }, [
    pendingEfccRaid,
    saveData.efccTraceMeter,
    saveData.worldMinutes,
    triggerEfccRaid,
  ]);

  const handleAcceptWire = useCallback(() => {
    updateSave({ wireStatus: 'ACCEPTED' });
    addFeedMessage(
      `🕶️ WIRE LINKED: "Wire" Cole unlocked! You can now buy the Indoor Workstation Laptop (₦${WIRE_NPC_INFO.laptopPriceNaira.toLocaleString()}) whenever you're ready.`
    );
  }, [updateSave, addFeedMessage]);

  const handleDeclineWire = useCallback(() => {
    updateSave({ wireStatus: 'DECLINED' });
    addFeedMessage(
      '🛡️ CLEAN HUSTLE CHOSEN: "Wire" Cole respected your legit grind ("I dey do my legit hustle"). Zero LFCC risk!'
    );
  }, [updateSave, addFeedMessage]);

  const chargeCryptoPayment = useCallback(
    (
      source: CryptoPaymentSource | undefined,
      targetNairaCost: number
    ):
      | {
          ok: true;
          label: string;
          nextLaptopBtc?: number;
          nextNaijaVest?: NaijaVestPortfolio;
        }
      | { ok: false; msg: string } => {
      const nv = saveData.naijaVest || createDefaultNaijaVestPortfolio();
      const liveRate = getLiveUsdNgnRate(nv.marketPricesNaira?.USDT);
      const curLaptopBtc = saveData.laptopBtcBalance ?? 0;

      // Auto-pick funded crypto source if caller did not specify one
      let chosen: CryptoPaymentSource = source || 'USDT';
      if (!source) {
        const laptopNaira = btcToUsd(curLaptopBtc) * liveRate;
        if (laptopNaira + 500 >= targetNairaCost) {
          chosen = 'LAPTOP_BTC';
        } else {
          const fundedCoin = (Object.keys(nv.cryptoHoldings || {}) as CryptoSymbol[]).find((c) => {
            const qty = nv.cryptoHoldings?.[c] || 0;
            const px = nv.marketPricesNaira?.[c] || MARKET_ASSET_MAP[c]?.basePriceNaira || 0;
            return qty * px + 250 >= targetNairaCost;
          });
          if (fundedCoin) chosen = fundedCoin;
        }
      }

      if (chosen === 'LAPTOP_BTC') {
        const usdNeeded = targetNairaCost / liveRate;
        const btcNeeded = usdToBtc(usdNeeded);
        if (curLaptopBtc + 0.000001 < btcNeeded) {
          return {
            ok: false,
            msg: `Wire Cole takes CRYPTO ONLY (no cash)! Need ${btcNeeded.toFixed(6)} BTC (~₦${targetNairaCost.toLocaleString()}) in Laptop BTC or select a 9jaVest coin.`,
          };
        }
        const nextBtc = Number(Math.max(0, curLaptopBtc - Math.min(curLaptopBtc, btcNeeded)).toFixed(6));
        return {
          ok: true,
          label: `${btcNeeded.toFixed(5)} Laptop BTC`,
          nextLaptopBtc: nextBtc,
        };
      }

      const coin = chosen as CryptoSymbol;
      const unitPx = nv.marketPricesNaira?.[coin] || MARKET_ASSET_MAP[coin]?.basePriceNaira || 0;
      const heldQty = nv.cryptoHoldings?.[coin] || 0;
      const heldNaira = heldQty * unitPx;
      if (unitPx <= 0 || heldNaira + 250 < targetNairaCost) {
        return {
          ok: false,
          msg: `Wire Cole takes CRYPTO ONLY (no Naira cash)! Buy at least ₦${targetNairaCost.toLocaleString()} of ${coin} on 9jaVest Crypto first.`,
        };
      }
      const coinQtyNeeded = Math.min(heldQty, targetNairaCost / unitPx);
      const remQty = Number(Math.max(0, heldQty - coinQtyNeeded).toFixed(6));
      const nextHoldings = { ...(nv.cryptoHoldings || {}) };
      if (remQty <= 0.000001) delete nextHoldings[coin];
      else nextHoldings[coin] = remQty;
      return {
        ok: true,
        label: `${coinQtyNeeded.toFixed(4)} ${coin}`,
        nextNaijaVest: {
          ...nv,
          cryptoHoldings: nextHoldings,
        },
      };
    },
    [saveData.naijaVest, saveData.laptopBtcBalance]
  );

  const handleBuyLaptop = useCallback(
    (cryptoSource?: CryptoPaymentSource): boolean => {
      if (saveData.laptopOwned) {
        addFeedMessage('💻 You already own a Workstation PC inside your apartment!');
        return true;
      }
      const hasDeskAndChair = (saveData.ownedFurniture || []).includes('desk_chair_set');
      if (!hasDeskAndChair) {
        addFeedMessage('🪑 DESK REQUIRED: Buy the Study Desk & Office Chair Set in your house Room Furniture shop before buying a PC!');
        return false;
      }
      const price = WIRE_NPC_INFO.laptopPriceNaira;
      const payment = chargeCryptoPayment(cryptoSource, price);
      if (!payment.ok) {
        addFeedMessage(`🪙 ${payment.msg}`);
        return false;
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-laptop-${Date.now()}`,
        title: `Starter Workstation PC (Crypto: ${payment.label})`,
        amount: price,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextUnplaced = !(saveData.homeFurnitureLayout || {})['wire_laptop']
        ? Array.from(new Set([...(saveData.unplacedHomeItems || []), 'wire_laptop']))
        : saveData.unplacedHomeItems || [];
      updateSave({
        wireStatus: 'ACCEPTED',
        laptopOwned: true,
        laptopTier: 'STANDARD',
        laptopHealth: 100,
        laptopBroken: false,
        laptopNextSpoilDay: rollLaptopNextSpoilDay(currentDay),
        unplacedHomeItems: nextUnplaced,
        ...(typeof payment.nextLaptopBtc === 'number' ? { laptopBtcBalance: payment.nextLaptopBtc } : {}),
        ...(payment.nextNaijaVest ? { naijaVest: payment.nextNaijaVest } : {}),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `💻 STARTER PC DELIVERED (Paid ${payment.label} · Fraud $${50}–$${STANDARD_PC_FRAUD_MAX_USD}): Go to your House and place your Workstation Laptop!`
      );
      return true;
    },
    [
      saveData.laptopOwned,
      saveData.ownedFurniture,
      saveData.homeFurnitureLayout,
      saveData.unplacedHomeItems,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      chargeCryptoPayment,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyHackedPcRig = useCallback(
    (cryptoSource: CryptoPaymentSource = 'USDT', qty = 1): { ok: boolean; msg: string } => {
      const unlocked =
        Boolean(saveData.wireCole100kRigUnlocked) ||
        (saveData.wireColeTotalUsdTraded ?? 0) >= WIRE_COLE_HACKED_RIG_MILESTONE_USD;
      if (!unlocked) {
        const msg = `Trade $${WIRE_COLE_HACKED_RIG_MILESTONE_USD.toLocaleString()} total volume with Wire Cole first to unlock the Hacked PC Rig!`;
        addFeedMessage(`🔒 ${msg}`);
        return { ok: false, msg };
      }
      const hasDeskAndChair = (saveData.ownedFurniture || []).includes('desk_chair_set');
      if (!hasDeskAndChair) {
        const msg = 'Buy the Study Desk & Office Chair Set in your House first to mount the Hacked PC Rig!';
        addFeedMessage(`🪑 ${msg}`);
        return { ok: false, msg };
      }
      const cleanQty = Math.max(1, Math.min(HACKED_RIG_DAILY_LIMIT, Math.round(qty)));
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthKey = getRamazonMonthKey(currentDay);
      const dailyRec = saveData.wireColeHackedRigDailyPurchases;
      const dailyUsed = dailyRec && dailyRec.day === currentDay ? dailyRec.count : 0;
      if (dailyUsed + cleanQty > HACKED_RIG_DAILY_LIMIT) {
        const left = Math.max(0, HACKED_RIG_DAILY_LIMIT - dailyUsed);
        const msg = `Daily limit: Wire Cole limits buyers to ${HACKED_RIG_DAILY_LIMIT} Hacked PC Rigs per day (${left} left today).`;
        addFeedMessage(`🛑 ${msg}`);
        return { ok: false, msg };
      }
      const monthlyRec = saveData.wireColeHackedRigMonthlyPurchases;
      const monthlyUsed = monthlyRec && monthlyRec.monthKey === monthKey ? monthlyRec.count : 0;
      if (monthlyUsed + cleanQty > HACKED_RIG_MONTHLY_LIMIT) {
        const left = Math.max(0, HACKED_RIG_MONTHLY_LIMIT - monthlyUsed);
        const msg = `Monthly allocation reached: Wire Cole sells max ${HACKED_RIG_MONTHLY_LIMIT} Hacked PC Rigs/month (${left} left this month).`;
        addFeedMessage(`🛑 ${msg}`);
        return { ok: false, msg };
      }

      const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
      const totalUsdCost = HACKED_RIG_PRICE_USD * cleanQty;
      const nairaEquiv = Math.round(totalUsdCost * liveRate);
      const payment = chargeCryptoPayment(cryptoSource, nairaEquiv);
      if (!payment.ok) {
        addFeedMessage(`🪙 ${payment.msg}`);
        return { ok: false, msg: payment.msg };
      }

      const canInstallImmediately =
        !saveData.laptopOwned ||
        saveData.laptopTier !== 'HACKED_RIG' ||
        Boolean(saveData.laptopBroken) ||
        (saveData.laptopHealth ?? 100) <= 0;
      const installedNow = canInstallImmediately ? 1 : 0;
      const addedReserve = cleanQty - installedNow;
      const nextReserve = (saveData.hackedRigReserveCount ?? 0) + addedReserve;
      const nextUnplaced =
        !(saveData.homeFurnitureLayout || {})['wire_laptop']
          ? Array.from(new Set([...(saveData.unplacedHomeItems || []), 'wire_laptop']))
          : saveData.unplacedHomeItems || [];
      const logEntry: FinanceLogEntry = {
        id: `fin-hacked-rig-${Date.now()}`,
        title: `Hacked PC Rig ×${cleanQty} ($${totalUsdCost.toLocaleString()} Crypto: ${payment.label})`,
        amount: nairaEquiv,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        wireStatus: 'ACCEPTED',
        laptopOwned: true,
        ...(installedNow > 0
          ? {
              laptopTier: 'HACKED_RIG',
              laptopHealth: 100,
              laptopBroken: false,
              laptopNextSpoilDay: rollHackedRigNextSpoilDay(currentDay),
            }
          : {}),
        hackedRigReserveCount: nextReserve,
        wireColeHackedRigDailyPurchases: { day: currentDay, count: dailyUsed + cleanQty },
        wireColeHackedRigMonthlyPurchases: { monthKey, count: monthlyUsed + cleanQty },
        unplacedHomeItems: nextUnplaced,
        ...(typeof payment.nextLaptopBtc === 'number' ? { laptopBtcBalance: payment.nextLaptopBtc } : {}),
        ...(payment.nextNaijaVest ? { naijaVest: payment.nextNaijaVest } : {}),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, financeLogs: nextLogs }));
      soundEngine.playUpgradeChime();
      const msg =
        installedNow > 0
          ? `Hacked PC Rig ×${cleanQty} bought for $${totalUsdCost.toLocaleString()} (${payment.label})! Active on desk ($${HACKED_RIG_FRAUD_MIN_USD}–$${HACKED_RIG_FRAUD_MAX_USD} fraud · 20–40mo lifespan${addedReserve > 0 ? ` · +${addedReserve} in reserve` : ''}).`
          : `Added ${cleanQty}× Hacked PC Rig ($${totalUsdCost.toLocaleString()} via ${payment.label}) to your reserve (${nextReserve} spare).`;
      addFeedMessage(`🖥️🔥 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.wireCole100kRigUnlocked,
      saveData.wireColeTotalUsdTraded,
      saveData.ownedFurniture,
      saveData.dayNumber,
      saveData.wireColeHackedRigDailyPurchases,
      saveData.wireColeHackedRigMonthlyPurchases,
      saveData.naijaVest,
      saveData.laptopOwned,
      saveData.laptopTier,
      saveData.laptopBroken,
      saveData.laptopHealth,
      saveData.hackedRigReserveCount,
      saveData.homeFurnitureLayout,
      saveData.unplacedHomeItems,
      saveData.financeLogs,
      gameState.dayNumber,
      chargeCryptoPayment,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleActivateReserveHackedRig = useCallback((): { ok: boolean; msg: string } => {
    const reserve = saveData.hackedRigReserveCount ?? 0;
    if (reserve <= 0) {
      return { ok: false, msg: 'No spare Hacked PC Rig in reserve.' };
    }
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    updateSave({
      laptopOwned: true,
      laptopTier: 'HACKED_RIG',
      laptopHealth: 100,
      laptopBroken: false,
      laptopNextSpoilDay: rollHackedRigNextSpoilDay(currentDay),
      hackedRigReserveCount: reserve - 1,
    });
    soundEngine.playUpgradeChime();
    const msg = `Deployed spare Hacked PC Rig to desk (100% health · ${reserve - 1} reserve remaining).`;
    addFeedMessage(`🖥️ ${msg}`);
    return { ok: true, msg };
  }, [saveData.hackedRigReserveCount, saveData.dayNumber, gameState.dayNumber, updateSave, addFeedMessage]);

  const handleRefreshNaijaVestMarket = useCallback(() => {
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const base = saveData.naijaVest || createDefaultNaijaVestPortfolio();
    const ticked = tickMarketWithNews(
      base,
      useDanfoStore.getState().tundaPosts,
      currentDay,
      saveData.insiderStockTips
    );
    updateSave({ naijaVest: ticked });
    soundEngine.playCoin();
    addFeedMessage(`📈 NAIJAVEST PULSE: ${ticked.lastMarketHeadlineDriver}`);
  }, [saveData.dayNumber, saveData.naijaVest, saveData.insiderStockTips, gameState.dayNumber, updateSave, addFeedMessage]);

  const directChatsRef = useRef<DirectPhoneChatMessage[]>(saveData.directPhoneChats || []);
  directChatsRef.current = saveData.directPhoneChats || [];
  const mobileDataMbRef = useRef<number>(saveData.mobileDataMb ?? 180);
  mobileDataMbRef.current = saveData.mobileDataMb ?? 180;
  const homeBroadbandRef = useRef(saveData.homeBroadband || createDefaultHomeBroadband());
  homeBroadbandRef.current = saveData.homeBroadband || createDefaultHomeBroadband();
  const lastZeroDataFeedAtRef = useRef<number>(0);

  const consumeMobileOrHomeWifiMb = useCallback(
    (
      mbCost: number,
      opts?: { silentZero?: boolean; allowPartialDrain?: boolean; sourceDevice?: 'PHONE' | 'LAPTOP' | 'TABLET' }
    ): { ok: boolean; usedWifi: boolean; drainedMb: number; error?: string } => {
      const cost = Math.max(0.01, Number(mbCost) || 0);
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const hb = homeBroadbandRef.current || saveData.homeBroadband || createDefaultHomeBroadband();
      const atHomeNow = isHome2DOpen;
      const sourceDevice = opts?.sourceDevice || 'PHONE';

      if (atHomeNow && isHomeBroadbandPlaced && isHomeBroadbandActive(hb, currentDay, homePowerSummary.effectivePowerOn)) {
        const usedGb = cost / 1024;
        const allowPartial = opts?.allowPartialDrain !== false;
        if (!allowPartial && hb.remainingGb < usedGb) {
          const err = `Need ${usedGb.toFixed(2)} GB on ${hb.provider} Wi-Fi (${hb.remainingGb.toFixed(2)} GB left).`;
          const now = Date.now();
          if (!opts?.silentZero && now - lastZeroDataFeedAtRef.current >= 6000) {
            lastZeroDataFeedAtRef.current = now;
            addFeedMessage(`📵 ${err}`);
          }
          return { ok: false, usedWifi: true, drainedMb: 0, error: err };
        }
        const nextGb = Math.max(0, Number((hb.remainingGb - usedGb).toFixed(5)));
        const nextHb = { ...hb, remainingGb: nextGb };
        homeBroadbandRef.current = nextHb;
        updateSave({
          homeBroadband: nextHb,
        });
        return { ok: true, usedWifi: true, drainedMb: Number(cost.toFixed(2)) };
      }

      if (sourceDevice === 'PHONE' && !atHomeNow && saveData.phoneLeftAtHome) {
        return { ok: false, usedWifi: false, drainedMb: 0, error: 'Phone is left on the table at home.' };
      }

      if (sourceDevice === 'LAPTOP' || sourceDevice === 'TABLET') {
        if (!atHomeNow && saveData.phoneLeftAtHome) {
          const err = 'Phone is at home on the table — Hotspot unavailable!';
          if (!opts?.silentZero) addFeedMessage(`📵 ${err}`);
          return { ok: false, usedWifi: false, drainedMb: 0, error: err };
        }
        if ((saveData.phoneBatteryPercent ?? 88) <= 0) {
          const err = 'Phone battery is 0% — Hotspot offline!';
          if (!opts?.silentZero) addFeedMessage(`🪫 ${err}`);
          return { ok: false, usedWifi: false, drainedMb: 0, error: err };
        }
        const connected =
          sourceDevice === 'LAPTOP'
            ? Boolean(saveData.phoneHotspotEnabled && saveData.hotspotConnectedLaptop)
            : Boolean(saveData.phoneHotspotEnabled && saveData.hotspotConnectedTablet);
        if (!connected) {
          const err = atHomeNow && hb.provider && !isHomeBroadbandPlaced
            ? 'Place your Fiber/Moonlink router inside your room first, or connect via Phone Hotspot!'
            : `No Home Wi-Fi! Open Phone -> Hotspot and connect your ${sourceDevice === 'LAPTOP' ? 'Laptop' : 'Tablet'} to mobile data.`;
          const now = Date.now();
          if (!opts?.silentZero && now - lastZeroDataFeedAtRef.current >= 6000) {
            lastZeroDataFeedAtRef.current = now;
            addFeedMessage(`📡 ${err}`);
          }
          return { ok: false, usedWifi: false, drainedMb: 0, error: err };
        }
      }

      const carrier = saveData.mobileCarrierId || 'NTM';
      const place =
        useDanfoStore.getState().currentStreetName ||
        gameStateRef.current.junctions?.[gameStateRef.current.activeJunctionIndex]?.name ||
        'Lagos Expressway';
      const signal = getCarrierSignalAtPlace(carrier, place);
      const scaledMb = Math.max(0.01, Number((cost * signal.drainMultiplier).toFixed(3)));
      const curMb = mobileDataMbRef.current ?? saveData.mobileDataMb ?? 0;
      const allowPartial = opts?.allowPartialDrain !== false;

      if (curMb <= 0 || (!allowPartial && curMb < scaledMb)) {
        const err =
          curMb <= 0
            ? `No Data — 0 MB left on ${MOBILE_CARRIERS[carrier].name}! Top up bundle or connect to Fiber2 / Moonlink Wi-Fi.`
            : `Need ${scaledMb.toFixed(1)} MB on ${MOBILE_CARRIERS[carrier].name} (${curMb.toFixed(1)} MB left).`;
        const now = Date.now();
        if (!opts?.silentZero && now - lastZeroDataFeedAtRef.current >= 6000) {
          lastZeroDataFeedAtRef.current = now;
          addFeedMessage(`📵 ${err}`);
        }
        return { ok: false, usedWifi: false, drainedMb: 0, error: err };
      }

      const drainedMb = Number(Math.min(curMb, scaledMb).toFixed(3));
      const nextMb = Math.max(0, Number((curMb - drainedMb).toFixed(3)));
      mobileDataMbRef.current = nextMb;
      updateSave({ mobileDataMb: nextMb });
      if (nextMb <= 0) {
        const now = Date.now();
        if (now - lastZeroDataFeedAtRef.current >= 6000) {
          lastZeroDataFeedAtRef.current = now;
          addFeedMessage(
            `📵 0 MB MOBILE DATA LEFT (${MOBILE_CARRIERS[carrier].name}): Online apps paused until you top up or connect to Home Wi-Fi!`
          );
        }
      }
      return { ok: true, usedWifi: false, drainedMb };
    },
    [
      saveData.dayNumber,
      saveData.homeBroadband,
      saveData.mobileCarrierId,
      saveData.mobileDataMb,
      saveData.phoneLeftAtHome,
      saveData.phoneBatteryPercent,
      saveData.phoneHotspotEnabled,
      saveData.hotspotConnectedLaptop,
      saveData.hotspotConnectedTablet,
      isHome2DOpen,
      isHomeBroadbandPlaced,
      homePowerSummary.effectivePowerOn,
      updateSave,
      addFeedMessage,
    ]
  );

  // Live background data drain for active inDrive trips (1.5 MB/min) & Lagos Spaces live audio (3.5 MB/min)
  useEffect(() => {
    if (activeSlotId === null) return;
    if (!activeOutDriveJob && !mpActiveServerId) return;
    const iv = window.setInterval(() => {
      if (activeOutDriveJob) {
        const res = consumeMobileOrHomeWifiMb(
          DATA_BURN_RATES_MB.INDRIVE_ACTIVE_PER_MIN * (2 / 60),
          { silentZero: true }
        );
        if (!res.ok) {
          const now = Date.now();
          if (now - lastZeroDataFeedAtRef.current >= 8000) {
            lastZeroDataFeedAtRef.current = now;
            addFeedMessage('📵 inDrive GPS & Dispatch out of data (0 MB)! Top up a data bundle.');
          }
        }
      }
      if (mpActiveServerId) {
        const res = consumeMobileOrHomeWifiMb(
          DATA_BURN_RATES_MB.LAGOS_SPACES_LIVE_AUDIO_PER_MIN * (2 / 60),
          { silentZero: true }
        );
        if (!res.ok) {
          useMultiplayerStore.getState().leaveServer();
          addFeedMessage('📵 0 MB data left — Lagos Spaces audio disconnected! Top up bundle or connect Wi-Fi.');
        }
      }
    }, 2000);
    return () => window.clearInterval(iv);
  }, [activeSlotId, activeOutDriveJob, mpActiveServerId, consumeMobileOrHomeWifiMb, addFeedMessage]);

  // Continuous background phone battery drain while on shift or running phone-heavy hustle
  useEffect(() => {
    if (activeSlotId === null || gameState.screen !== 'SHIFT_ACTIVE') return;
    const iv = window.setInterval(() => {
      const cur = saveData.phoneBatteryPercent ?? gameStateRef.current.phoneBatteryPercent ?? 88;
      if (cur <= 0) return;
      const drain = activeOutDriveJob ? 5 : isPhoneOpen ? 4 : 3;
      handleDrainPhoneBattery(drain);
    }, 15000);
    return () => window.clearInterval(iv);
  }, [activeSlotId, gameState.screen, activeOutDriveJob, isPhoneOpen, saveData.phoneBatteryPercent, handleDrainPhoneBattery]);

  // Live charging tick ONLY when phone is dropped on a table at home with power ON & working charging port
  useEffect(() => {
    if (
      activeSlotId === null ||
      !isHome2DOpen ||
      !saveData.phoneLeftAtHome ||
      !saveData.phoneChargingOnTable ||
      !homePowerSummary.effectivePowerOn ||
      saveData.phoneIssues?.chargingPort
    ) {
      return;
    }
    const iv = window.setInterval(() => {
      const cap = saveData.phoneIssues?.battery ? 55 : 100;
      const cur = saveData.phoneBatteryPercent ?? gameStateRef.current.phoneBatteryPercent ?? 88;
      if (cur >= cap) return;
      const next = Math.min(cap, cur + 3);
      updateSave({ phoneBatteryPercent: next });
      setGameState((prev) => ({ ...prev, phoneBatteryPercent: next }));
    }, 3000);
    return () => window.clearInterval(iv);
  }, [
    activeSlotId,
    isHome2DOpen,
    saveData.phoneLeftAtHome,
    saveData.phoneChargingOnTable,
    saveData.phoneIssues?.chargingPort,
    saveData.phoneIssues?.battery,
    saveData.phoneBatteryPercent,
    homePowerSummary.effectivePowerOn,
    updateSave,
  ]);

  const handleTradeNaijaVestAsset = useCallback(
    (assetId: MarketAssetId, side: 'BUY' | 'SELL', nairaOrFraction: number): boolean => {
      const asset = MARKET_ASSET_MAP[assetId];
      if (!asset) return false;
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!netCheck.ok) return false;
      const portfolio: NaijaVestPortfolio = saveData.naijaVest || createDefaultNaijaVestPortfolio();
      const price = portfolio.marketPricesNaira[assetId] || asset.basePriceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const appLabel = asset.kind === 'STOCK' ? '9ja Stocks' : '9jaVest';

      if (side === 'BUY') {
        const spendNaira = Math.max(0, Math.round(nairaOrFraction));
        if (spendNaira <= 0 || bankBalanceNaira < spendNaira) {
          addFeedMessage(`⚠️ Need ₦${spendNaira.toLocaleString()} in Bank to buy ${asset.ticker}!`);
          return false;
        }
        const qty = asset.kind === 'STOCK' ? Number((spendNaira / price).toFixed(4)) : Number((spendNaira / price).toFixed(6));
        if (qty <= 0) return false;

        const nextPortfolio: NaijaVestPortfolio = {
          ...portfolio,
          stockHoldings: { ...portfolio.stockHoldings },
          stockAvgCostNaira: { ...portfolio.stockAvgCostNaira },
          cryptoHoldings: { ...portfolio.cryptoHoldings },
          cryptoAvgCostNaira: { ...portfolio.cryptoAvgCostNaira },
        };
        if (asset.kind === 'STOCK') {
          const sym = asset.id as keyof typeof nextPortfolio.stockHoldings;
          const prevQty = nextPortfolio.stockHoldings[sym] || 0;
          const prevAvg = nextPortfolio.stockAvgCostNaira[sym] || price;
          const nextQty = Number((prevQty + qty).toFixed(4));
          nextPortfolio.stockHoldings[sym] = nextQty;
          nextPortfolio.stockAvgCostNaira[sym] = Math.round((prevQty * prevAvg + spendNaira) / nextQty);
        } else {
          const sym = asset.id as keyof typeof nextPortfolio.cryptoHoldings;
          const prevQty = nextPortfolio.cryptoHoldings[sym] || 0;
          const prevAvg = nextPortfolio.cryptoAvgCostNaira[sym] || price;
          const nextQty = Number((prevQty + qty).toFixed(6));
          nextPortfolio.cryptoHoldings[sym] = nextQty;
          nextPortfolio.cryptoAvgCostNaira[sym] = Math.round((prevQty * prevAvg + spendNaira) / nextQty);
        }

        const nextBank = bankBalanceNaira - spendNaira;
        const logEntry: FinanceLogEntry = {
          id: `fin-nv-buy-${Date.now()}`,
          title: `${appLabel} Buy: ${qty} ${asset.ticker}`,
          amount: spendNaira,
          kind: 'DEBIT',
          category: 'BANK',
          time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
          dayNumber: currentDay,
        };
        const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
        updateSave({ bankBalanceNaira: nextBank, naijaVest: nextPortfolio, financeLogs: nextLogs });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank, financeLogs: nextLogs }));
        soundEngine.playCoin();
        addFeedMessage(`📈 ${appLabel.toUpperCase()} BUY: Acquired ${qty} ${asset.ticker} for ₦${spendNaira.toLocaleString()}!`);
        return true;
      }

      // SELL (nairaOrFraction is fraction 0..1 of position)
      const frac = Math.max(0.01, Math.min(1, nairaOrFraction));
      const nextPortfolio: NaijaVestPortfolio = {
        ...portfolio,
        stockHoldings: { ...portfolio.stockHoldings },
        stockAvgCostNaira: { ...portfolio.stockAvgCostNaira },
        cryptoHoldings: { ...portfolio.cryptoHoldings },
        cryptoAvgCostNaira: { ...portfolio.cryptoAvgCostNaira },
      };
      let soldQty = 0;
      if (asset.kind === 'STOCK') {
        const sym = asset.id as keyof typeof nextPortfolio.stockHoldings;
        const held = nextPortfolio.stockHoldings[sym] || 0;
        if (held <= 0) return false;
        soldQty = frac >= 0.999 ? held : Number((held * frac).toFixed(4));
        const rem = Number(Math.max(0, held - soldQty).toFixed(4));
        if (rem <= 0.0001) delete nextPortfolio.stockHoldings[sym];
        else nextPortfolio.stockHoldings[sym] = rem;
      } else {
        const sym = asset.id as keyof typeof nextPortfolio.cryptoHoldings;
        const held = nextPortfolio.cryptoHoldings[sym] || 0;
        if (held <= 0) return false;
        soldQty = frac >= 0.999 ? held : Number((held * frac).toFixed(6));
        const rem = Number(Math.max(0, held - soldQty).toFixed(6));
        if (rem <= 0.000001) delete nextPortfolio.cryptoHoldings[sym];
        else nextPortfolio.cryptoHoldings[sym] = rem;
      }
      const proceedsNaira = Math.max(1, Math.round(soldQty * price));
      const nextBank = bankBalanceNaira + proceedsNaira;
      const audit = evaluateBankMassGainAudit(proceedsNaira, `${appLabel} ${asset.ticker} Cashout`);
      const logEntry: FinanceLogEntry = {
        id: `fin-nv-sell-${Date.now()}`,
        title: `${appLabel} Sell: ${soldQty} ${asset.ticker}`,
        amount: proceedsNaira,
        kind: 'CREDIT',
        category: 'BANK',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        bankBalanceNaira: nextBank,
        naijaVest: nextPortfolio,
        financeLogs: nextLogs,
        dailyBankInflowNaira: audit.nextDailyInflow,
        lastBankInflowDay: audit.dayNum,
        efccTraceMeter: audit.nextTrace,
      });
      setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank, financeLogs: nextLogs }));
      soundEngine.playCoin();
      addFeedMessage(`💰 ${appLabel.toUpperCase()} SELL: Cashed out ${soldQty} ${asset.ticker} for +₦${proceedsNaira.toLocaleString()}!`);
      return true;
    },
    [
      consumeMobileOrHomeWifiMb,
      evaluateBankMassGainAudit,
      saveData.naijaVest,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleMoveLaptopBtcToNaijaVest = useCallback(
    (_btcAmount: number): boolean => {
      addFeedMessage(
        '🚫 EXCHANGE BLOCK: Hacked/stolen Laptop BTC cannot be deposited straight into 9jaVest! Wash it first via Wire Cole OTC, Ramazon Imports, or a CBC Registered Store.'
      );
      return false;
    },
    [addFeedMessage]
  );

  const handleSwapBtcToCoin = useCallback(
    (targetCoin: Exclude<CryptoSymbol, 'BTC'>, btcAmount: number): boolean => {
      const targetAsset = MARKET_ASSET_MAP[targetCoin];
      if (!targetAsset || targetAsset.kind !== 'CRYPTO') return false;
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!netCheck.ok) return false;
      const portfolio: NaijaVestPortfolio = saveData.naijaVest || createDefaultNaijaVestPortfolio();
      const spotBtc = portfolio.cryptoHoldings?.BTC || 0;
      const swapQty = Number(Math.min(spotBtc, Math.max(0, btcAmount)).toFixed(6));
      if (swapQty <= 0.000001) {
        addFeedMessage('⚠️ Buy clean BTC with Naira on 9jaVest first before swapping into altcoins!');
        return false;
      }
      const btcPrice = portfolio.marketPricesNaira?.BTC || 142_000_000;
      const targetPrice = portfolio.marketPricesNaira?.[targetCoin] || targetAsset.basePriceNaira;
      const nairaValue = Math.round(swapQty * btcPrice * 0.985); // 1.5% DEX swap spread
      const receivedCoins = Number((nairaValue / targetPrice).toFixed(6));
      if (receivedCoins <= 0) return false;

      const remBtc = Number(Math.max(0, spotBtc - swapQty).toFixed(6));
      const prevCoin = portfolio.cryptoHoldings?.[targetCoin] || 0;
      const prevAvg = portfolio.cryptoAvgCostNaira?.[targetCoin] || targetPrice;
      const nextCoinQty = Number((prevCoin + receivedCoins).toFixed(6));
      const nextPortfolio: NaijaVestPortfolio = {
        ...portfolio,
        cryptoHoldings: {
          ...portfolio.cryptoHoldings,
          BTC: remBtc > 0.000001 ? remBtc : 0,
          [targetCoin]: nextCoinQty,
        },
        cryptoAvgCostNaira: {
          ...portfolio.cryptoAvgCostNaira,
          [targetCoin]: Math.round((prevCoin * prevAvg + nairaValue) / nextCoinQty),
        },
      };
      // Swapping spot BTC into altcoin holdings cools trace slightly & keeps funds off raw BTC ledger
      const nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - 2);
      updateSave({
        naijaVest: nextPortfolio,
        efccTraceMeter: nextTrace,
      });
      soundEngine.playCoin();
      addFeedMessage(
        `🔄 9JAVEST SWAP: Swapped ${swapQty.toFixed(6)} BTC ➔ ${receivedCoins} ${targetCoin} (~₦${nairaValue.toLocaleString()})!`
      );
      return true;
    },
    [consumeMobileOrHomeWifiMb, saveData.naijaVest, saveData.efccTraceMeter, updateSave, addFeedMessage]
  );

  const handleTransferBtcToLaptop = useCallback(
    (btcAmount: number): boolean => {
      if (!saveData.laptopOwned) {
        addFeedMessage('⚠️ Buy the Indoor Workstation Laptop from "Wire" Cole first!');
        return false;
      }
      const portfolio: NaijaVestPortfolio = saveData.naijaVest || createDefaultNaijaVestPortfolio();
      const heldBtc = portfolio.cryptoHoldings?.BTC || 0;
      const sendQty = Number(Math.min(heldBtc, Math.max(0, btcAmount)).toFixed(6));
      if (sendQty <= 0.000001) {
        addFeedMessage('⚠️ Insufficient BTC in your 9jaVest wallet!');
        return false;
      }
      const rem = Number(Math.max(0, heldBtc - sendQty).toFixed(6));
      const nextPortfolio: NaijaVestPortfolio = {
        ...portfolio,
        cryptoHoldings: {
          ...portfolio.cryptoHoldings,
          BTC: rem > 0.000001 ? rem : 0,
        },
      };
      const nextLaptopBtc = Number(((saveData.laptopBtcBalance ?? 0) + sendQty).toFixed(6));
      updateSave({
        naijaVest: nextPortfolio,
        laptopBtcBalance: nextLaptopBtc,
      });
      soundEngine.playCoin();
      addFeedMessage(`₿ SENT TO LAPTOP: Moved ${sendQty.toFixed(6)} BTC to your indoor Dark Web Wallet!`);
      return true;
    },
    [saveData.laptopOwned, saveData.naijaVest, saveData.laptopBtcBalance, updateSave, addFeedMessage]
  );

  const handleBuyPrivacyUpgrade = useCallback(
    (tier: 'VPN' | 'SOCKS5' | 'PROXY_SOCKS_MONTHLY', payFrom: 'WALLET' | 'BANK'): boolean => {
      const spec = LAPTOP_PRIVACY_TIERS[tier];
      if (!spec) return false;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.priceNaira) {
        addFeedMessage(
          `⚠️ Need ₦${spec.priceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for ${spec.name}!`
        );
        return false;
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.priceNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.priceNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-privacy-${Date.now()}`,
        title: `Laptop Tunnel: ${spec.name}`,
        amount: spec.priceNaira,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const grantedTiers: LaptopSoftwareId[] =
        tier === 'PROXY_SOCKS_MONTHLY'
          ? ['VPN', 'SOCKS5', 'PROXY_SOCKS_MONTHLY']
          : tier === 'SOCKS5'
            ? ['VPN', 'SOCKS5']
            : ['VPN'];
      const nextSoftware = Array.from(
        new Set<LaptopSoftwareId>([...(saveData.ownedLaptopSoftware || []), ...grantedTiers])
      );
      const activeNodeId = (saveData.laptopTunnelNode as ProxyTunnelNodeId) || 'nl-ams';
      const activeNodeSpec = PROXY_TUNNEL_NODES.find((n) => n.id === activeNodeId) || PROXY_TUNNEL_NODES[0];
      updateSave({
        laptopPrivacyTier: tier,
        ownedLaptopSoftware: nextSoftware,
        laptopTunnelConnected: true,
        laptopTunnelNode: activeNodeSpec.id,
        laptopTunnelIp: saveData.laptopTunnelIp || `${activeNodeSpec.ipPrefix}.${activeNodeSpec.latencyMs}`,
        ...(tier === 'PROXY_SOCKS_MONTHLY'
          ? {
              proxySocksExpiresDay: currentDay + MONTHLY_BILL_CYCLE_DAYS,
              proxySocksAutoRenew: saveData.proxySocksAutoRenew !== false,
            }
          : {}),
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `🛡️ ${spec.name.toUpperCase()} ACTIVE: Tunnel connected via ${activeNodeSpec.label} (-${spec.traceReductionPercent}% LFCC trace buildup)!`
      );
      return true;
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.ownedLaptopSoftware,
      saveData.laptopTunnelNode,
      saveData.laptopTunnelIp,
      saveData.proxySocksAutoRenew,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleToggleLaptopTunnel = useCallback((): { ok: boolean; msg: string } => {
    const tier = saveData.laptopPrivacyTier ?? 'NONE';
    if (tier === 'NONE') {
      return { ok: false, msg: 'Install VPN, SOCKS5, or Proxy SOCKS Pro in Software Market first!' };
    }
    const nextConnected = !Boolean(saveData.laptopTunnelConnected);
    const nodeId = (saveData.laptopTunnelNode as ProxyTunnelNodeId) || 'nl-ams';
    const nodeSpec = PROXY_TUNNEL_NODES.find((n) => n.id === nodeId) || PROXY_TUNNEL_NODES[0];
    const nextIp = saveData.laptopTunnelIp || `${nodeSpec.ipPrefix}.${nodeSpec.latencyMs}`;
    updateSave({
      laptopTunnelConnected: nextConnected,
      laptopTunnelNode: nodeSpec.id,
      laptopTunnelIp: nextIp,
    });
    const msg = nextConnected
      ? `Tunnel CONNECTED via ${nodeSpec.label} (${nextIp}) · ${LAPTOP_PRIVACY_TIERS[tier].name}.`
      : 'Tunnel DISCONNECTED — local Lagos IP exposed. Reconnect before Fraud/Darkweb ops!';
    addFeedMessage(`🛰️ ${msg}`);
    return { ok: true, msg };
  }, [
    saveData.laptopPrivacyTier,
    saveData.laptopTunnelConnected,
    saveData.laptopTunnelNode,
    saveData.laptopTunnelIp,
    updateSave,
    addFeedMessage,
  ]);

  const handleSwitchTunnelNode = useCallback(
    (nodeId: ProxyTunnelNodeId) => {
      const nodeSpec = PROXY_TUNNEL_NODES.find((n) => n.id === nodeId) || PROXY_TUNNEL_NODES[0];
      const octet4 = Math.floor(10 + Math.random() * 240);
      const newIp = `${nodeSpec.ipPrefix}.${octet4}`;
      updateSave({
        laptopTunnelNode: nodeSpec.id,
        laptopTunnelIp: newIp,
        laptopTunnelConnected: (saveData.laptopPrivacyTier ?? 'NONE') !== 'NONE' ? true : false,
      });
      addFeedMessage(`🌐 Exit node switched to ${nodeSpec.label} (${newIp})`);
    },
    [saveData.laptopPrivacyTier, updateSave, addFeedMessage]
  );

  const handleRotateTunnelIp = useCallback((): string => {
    const nodeId = (saveData.laptopTunnelNode as ProxyTunnelNodeId) || 'nl-ams';
    const nodeSpec = PROXY_TUNNEL_NODES.find((n) => n.id === nodeId) || PROXY_TUNNEL_NODES[0];
    const newIp = `${nodeSpec.ipPrefix}.${Math.floor(11 + Math.random() * 235)}`;
    updateSave({ laptopTunnelIp: newIp });
    addFeedMessage(`🔄 Rotated exit IP on ${nodeSpec.label} ➔ ${newIp}`);
    return newIp;
  }, [saveData.laptopTunnelNode, updateSave, addFeedMessage]);

  const handleToggleProxyAutoRenew = useCallback(() => {
    const nextVal = !(saveData.proxySocksAutoRenew !== false);
    updateSave({ proxySocksAutoRenew: nextVal });
    addFeedMessage(`🔁 Proxy SOCKS ₦1M/mo Auto-Renew ${nextVal ? 'ENABLED' : 'PAUSED'}.`);
  }, [saveData.proxySocksAutoRenew, updateSave, addFeedMessage]);

  const handleBuyLaptopSoftware = useCallback(
    (softwareId: LaptopSoftwareId, payFrom: 'WALLET' | 'BANK'): { ok: boolean; msg: string } => {
      if (softwareId === 'VPN' || softwareId === 'SOCKS5' || softwareId === 'PROXY_SOCKS_MONTHLY') {
        const ok = handleBuyPrivacyUpgrade(softwareId, payFrom);
        const spec = PC_SOFTWARE_CATALOG.find((s) => s.id === softwareId);
        return ok
          ? { ok: true, msg: `${spec?.name || softwareId} installed & tunnel connected on your workstation.` }
          : { ok: false, msg: `Need ₦${(spec?.priceNaira || 0).toLocaleString()} in ${payFrom} to install.` };
      }
      const spec = PC_SOFTWARE_CATALOG.find((s) => s.id === softwareId);
      if (!spec) return { ok: false, msg: 'Unknown software package.' };
      const owned = new Set<LaptopSoftwareId>(saveData.ownedLaptopSoftware || []);
      if (saveData.laptopPrivacyTier === 'VPN') owned.add('VPN');
      if (saveData.laptopPrivacyTier === 'SOCKS5') {
        owned.add('VPN');
        owned.add('SOCKS5');
      }
      if (saveData.laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY') {
        owned.add('VPN');
        owned.add('SOCKS5');
        owned.add('PROXY_SOCKS_MONTHLY');
      }
      if (owned.has(softwareId)) {
        return { ok: false, msg: `${spec.name} is already installed.` };
      }
      if (spec.prerequisite && !owned.has(spec.prerequisite)) {
        return { ok: false, msg: `Install ${spec.prerequisite} first.` };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.priceNaira) {
        return { ok: false, msg: `Need ₦${spec.priceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'}.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.priceNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.priceNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-software-${Date.now()}`,
        title: `PC Software: ${spec.name}`,
        amount: spec.priceNaira,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      owned.add(softwareId);
      updateSave({
        ownedLaptopSoftware: Array.from(owned),
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(`💻 ${spec.name} installed (${spec.effectText})!`);
      return { ok: true, msg: `${spec.name} installed — ${spec.effectText}.` };
    },
    [
      handleBuyPrivacyUpgrade,
      saveData.ownedLaptopSoftware,
      saveData.laptopPrivacyTier,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleUninstallLaptopSoftware = useCallback(
    (softwareId: LaptopSoftwareId): { ok: boolean; msg: string } => {
      const spec = PC_SOFTWARE_CATALOG.find((s) => s.id === softwareId);
      const curSoftware = new Set<LaptopSoftwareId>(saveData.ownedLaptopSoftware || []);
      if (saveData.laptopPrivacyTier === 'VPN') curSoftware.add('VPN');
      if (saveData.laptopPrivacyTier === 'SOCKS5') {
        curSoftware.add('VPN');
        curSoftware.add('SOCKS5');
      }
      if (saveData.laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY') {
        curSoftware.add('VPN');
        curSoftware.add('SOCKS5');
        curSoftware.add('PROXY_SOCKS_MONTHLY');
      }
      if (!curSoftware.has(softwareId)) {
        return { ok: false, msg: `${spec?.name || softwareId} is not currently installed.` };
      }

      // Cascade uninstall if removing a prerequisite (e.g., removing VPN also removes SOCKS5 / PROXY_SOCKS_MONTHLY)
      curSoftware.delete(softwareId);
      if (softwareId === 'VPN') {
        curSoftware.delete('SOCKS5');
        curSoftware.delete('PROXY_SOCKS_MONTHLY');
      } else if (softwareId === 'SOCKS5') {
        curSoftware.delete('PROXY_SOCKS_MONTHLY');
      }

      const nextTier: LaptopPrivacyTier = curSoftware.has('PROXY_SOCKS_MONTHLY')
        ? 'PROXY_SOCKS_MONTHLY'
        : curSoftware.has('SOCKS5')
          ? 'SOCKS5'
          : curSoftware.has('VPN')
            ? 'VPN'
            : 'NONE';

      updateSave({
        ownedLaptopSoftware: Array.from(curSoftware),
        laptopPrivacyTier: nextTier,
        ...(nextTier === 'NONE' ? { laptopTunnelConnected: false } : {}),
        ...(softwareId === 'PROXY_SOCKS_MONTHLY' || nextTier !== 'PROXY_SOCKS_MONTHLY'
          ? { proxySocksExpiresDay: 0 }
          : {}),
      });
      soundEngine.playCoin();
      const msg = `Uninstalled ${spec?.name || softwareId} from EkoBook Pro.`;
      addFeedMessage(`🗑️ ${msg}`);
      return { ok: true, msg };
    },
    [saveData.ownedLaptopSoftware, saveData.laptopPrivacyTier, updateSave, addFeedMessage]
  );

  const handleScrubLaptopTrace = useCallback(
    (payFrom: 'WALLET' | 'BANK'): { ok: boolean; msg: string } => {
      const owned = saveData.ownedLaptopSoftware || [];
      if (!owned.includes('TRACE_SCRUBBER')) {
        return { ok: false, msg: 'Install Anti-Forensic Log Wiper from Software Market first.' };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const lastDay = saveData.lastTraceScrubDay ?? 0;
      if (currentDay - lastDay < TRACE_SCRUB_COOLDOWN_DAYS) {
        const left = TRACE_SCRUB_COOLDOWN_DAYS - (currentDay - lastDay);
        return { ok: false, msg: `Log Wiper cooling down (${left} more day(s)).` };
      }
      if ((saveData.efccTraceMeter ?? 0) <= 0) {
        return { ok: false, msg: 'LFCC trace meter is already at 0%.' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < TRACE_SCRUB_COST_NAIRA) {
        return { ok: false, msg: `Need ₦${TRACE_SCRUB_COST_NAIRA.toLocaleString()} for trace scrub routing.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - TRACE_SCRUB_COST_NAIRA : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - TRACE_SCRUB_COST_NAIRA : bankBalanceNaira;
      const nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - TRACE_SCRUB_REDUCTION);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        efccTraceMeter: nextTrace,
        lastTraceScrubDay: currentDay,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
      }));
      soundEngine.playUpgradeChime();
      addFeedMessage(`🧹 LOG WIPER COMPLETE: Purged -${TRACE_SCRUB_REDUCTION}% LFCC trace (now ${nextTrace}%).`);
      return { ok: true, msg: `Scrubbed -${TRACE_SCRUB_REDUCTION}% LFCC trace (now ${nextTrace}%).` };
    },
    [
      saveData.ownedLaptopSoftware,
      saveData.dayNumber,
      saveData.lastTraceScrubDay,
      saveData.efccTraceMeter,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleExecuteDarkwebKit = useCallback(
    (kit: DarkwebMarketKit): boolean => {
      if (!saveData.laptopOwned || (saveData.laptopPrivacyTier ?? 'NONE') === 'NONE') {
        addFeedMessage('⚠️ [EXPOSED IP] Install VPN, SOCKS5, or Proxy SOCKS Pro inside Software Market first!');
        return false;
      }
      if (!saveData.laptopTunnelConnected) {
        addFeedMessage('🛰️ [TUNNEL DISCONNECTED] Click CONNECT TUNNEL in Laptop Privacy Bar before executing Darkweb kits!');
        return false;
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const weekKey = getFraudWeekKey(currentDay);
      const usedThisWeek =
        saveData.weeklyDarkwebWeekKey === weekKey ? saveData.weeklyDarkwebCount ?? 0 : 0;
      if (usedThisWeek >= DARKWEB_WEEKLY_LIMIT) {
        addFeedMessage(
          `🛑 [.onion WEEKLY CAP] You already ran ${DARKWEB_WEEKLY_LIMIT}/${DARKWEB_WEEKLY_LIMIT} .onion marketplace drops this week. Wait for next week!`
        );
        return false;
      }
      const btcBal = saveData.laptopBtcBalance ?? 0;
      if (btcBal < kit.btcCost) {
        addFeedMessage(`⚠️ Need ${kit.btcCost.toFixed(4)} BTC in your Laptop Dark Web Wallet!`);
        return false;
      }
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN);
      if (!netCheck.ok) return false;
      const tier = saveData.laptopPrivacyTier ?? 'NONE';
      const mult = LAPTOP_PRIVACY_TIERS[tier].traceMultiplier;
      const traceGain = Math.max(3, Math.round(kit.traceRiskBase * mult));
      const nextBtc = Number(Math.max(0, btcBal - kit.btcCost + (kit.btcPayout || 0)).toFixed(6));
      const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceGain);
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + (kit.streetHeatGain || 0));

      let nextStash = saveData.vehicleHiddenStorage || {};
      let nextBagDrugs = saveData.drugInventory || {};
      let storedToVehicle = false;
      let storedToBag = false;
      if (kit.contrabandBundle) {
        const busKey = activeSelectedVehicleId || 'KEKE_NAPEP';
        const bundleEntries = (Object.entries(kit.contrabandBundle) as Array<[DrugItemId, number]>).filter(
          ([, qty]) => qty > 0
        );
        const totalUnits = bundleEntries.reduce((s, [, q]) => s + q, 0);
        const hasHidden = Boolean((saveData.installedHiddenStorageVehicles || {})[busKey]);
        const vehFree = hasHidden
          ? getVehicleStorageFree(busKey, nextStash, saveData.vehicleStorageItems || {})
          : 0;
        const curBagUsed = getBagTotalItems(
          gameStateRef.current.inventory,
          nextBagDrugs,
          saveData.kushGrams ?? 0
        );
        const bagFree = Math.max(0, BAG_MAX_ITEMS - curBagUsed);
        if (vehFree + bagFree < totalUnits) {
          addFeedMessage(
            `⚠️ Need ${totalUnits} free slots across Vehicle Hidden Storage (${VEHICLE_STORAGE_MAX_ITEMS} max) or Bag (${BAG_MAX_ITEMS} max) before ordering ${kit.title}!`
          );
          return false;
        }
        const curBusStash = { ...(nextStash[busKey] || {}) };
        let remVeh = vehFree;
        const updatedBagDrugs = { ...nextBagDrugs };
        bundleEntries.forEach(([drugId, qty]) => {
          const toVeh = Math.min(qty, remVeh);
          const toBag = qty - toVeh;
          if (toVeh > 0) {
            curBusStash[drugId] = (curBusStash[drugId] || 0) + toVeh;
            remVeh -= toVeh;
            storedToVehicle = true;
          }
          if (toBag > 0) {
            updatedBagDrugs[drugId] = (updatedBagDrugs[drugId] || 0) + toBag;
            storedToBag = true;
          }
        });
        if (storedToVehicle) {
          nextStash = { ...nextStash, [busKey]: curBusStash };
        }
        if (storedToBag) {
          nextBagDrugs = updatedBagDrugs;
        }
      }

      const nextWeeklyDarkwebCount = usedThisWeek + 1;
      updateSave({
        laptopBtcBalance: nextBtc,
        efccTraceMeter: nextTrace,
        streetHeat: nextHeat,
        weeklyDarkwebWeekKey: weekKey,
        weeklyDarkwebCount: nextWeeklyDarkwebCount,
        ...(storedToVehicle ? { vehicleHiddenStorage: nextStash } : {}),
        ...(storedToBag ? { drugInventory: nextBagDrugs } : {}),
      });
      soundEngine.playCoin();
      addFeedMessage(
        kit.contrabandBundle
          ? `📦 DARK WEB DROP (${nextWeeklyDarkwebCount}/${DARKWEB_WEEKLY_LIMIT}/wk): Contraband stashed inside ${BUS_PRESETS[activeSelectedVehicleId]?.name || 'your vehicle'}! Watch out for NDLAE highway checkpoints!`
          : `💻 DARK WEB HARVEST (${nextWeeklyDarkwebCount}/${DARKWEB_WEEKLY_LIMIT}/wk): +${(kit.btcPayout || 0).toFixed(4)} BTC added to Laptop Wallet · LFCC Trace +${traceGain}% (${nextTrace}/100).`
      );
      if (nextTrace >= 100) {
        window.setTimeout(() => {
          triggerEfccRaid(`Dark-web trace hit 100% after "${kit.title}"`);
        }, 250);
      }
      return true;
    },
    [
      saveData.laptopOwned,
      saveData.laptopPrivacyTier,
      saveData.laptopTunnelConnected,
      saveData.dayNumber,
      saveData.weeklyDarkwebWeekKey,
      saveData.weeklyDarkwebCount,
      saveData.laptopBtcBalance,
      saveData.efccTraceMeter,
      saveData.streetHeat,
      saveData.vehicleHiddenStorage,
      saveData.drugInventory,
      saveData.installedHiddenStorageVehicles,
      saveData.vehicleStorageItems,
      saveData.kushGrams,
      gameState.dayNumber,
      activeSelectedVehicleId,
      consumeMobileOrHomeWifiMb,
      updateSave,
      addFeedMessage,
      triggerEfccRaid,
    ]
  );

  const handleStartFraudTry = useCallback((): { ok: boolean; msg: string } => {
    const privacyTier = saveData.laptopPrivacyTier ?? 'NONE';
    if (!saveData.laptopOwned || privacyTier === 'NONE') {
      const msg = 'Install a VPN, SOCKS5, or Proxy SOCKS Pro in Software Store before launching fraud ops.';
      addFeedMessage(`⚠️ ${msg}`);
      return { ok: false, msg };
    }
    if (!saveData.laptopTunnelConnected) {
      const msg = 'Connect your VPN / SOCKS tunnel in the top Privacy Bar before running Fraud Ops!';
      addFeedMessage(`🛰️ ${msg}`);
      return { ok: false, msg };
    }
    if (saveData.laptopBroken || (saveData.laptopHealth ?? 100) <= 0) {
      const msg = 'PC stopped working! Repair it at Computer Village (Ikeja) first.';
      addFeedMessage(`💥 ${msg}`);
      return { ok: false, msg };
    }
    if (!homePowerSummary.effectivePowerOn) {
      const msg = 'Power is OFF! Switch ON NEPA, Generator, or Solar Inverter to run Laptop Ops.';
      addFeedMessage(`⚡ ${msg}`);
      return { ok: false, msg };
    }
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    const curWeek = getFraudWeekKey(currentDay);
    const usedThisWeek = saveData.weeklyFraudHackWeekKey === curWeek ? saveData.weeklyFraudHackCount ?? 0 : 0;
    if (usedThisWeek >= FRAUD_WEEKLY_HACK_LIMIT) {
      const msg = `Weekly Fraud Hack limit reached (${FRAUD_WEEKLY_HACK_LIMIT}/${FRAUD_WEEKLY_HACK_LIMIT} this week)! Wait for next week.`;
      addFeedMessage(`🛑 ${msg}`);
      return { ok: false, msg };
    }
    const isHackedRig = saveData.laptopTier === 'HACKED_RIG';
    const requiredDataMb = isHackedRig
      ? DATA_BURN_RATES_MB.HACKED_RIG_FRAUD_TRY_MB
      : DATA_BURN_RATES_MB.FRAUD_TRY_MB;
    const requiredGbLabel = isHackedRig ? '18.0 GB' : '7.0 GB';
    const dataUse = consumeMobileOrHomeWifiMb(requiredDataMb, { allowPartialDrain: false });
    if (!dataUse.ok) {
      const msg = dataUse.error || `Need ${requiredGbLabel} of Data or Home Wi-Fi per Fraud Hack try!`;
      addFeedMessage(`📶 ${msg}`);
      return { ok: false, msg };
    }
    const nextCount = usedThisWeek + 1;
    updateSave({
      weeklyFraudHackWeekKey: curWeek,
      weeklyFraudHackCount: nextCount,
    });
    const msg = `${isHackedRig ? 'Hacked Rig brute-tunnel' : 'Spoof tunnel'} locked via ${saveData.laptopTunnelIp || 'exit node'} (-${requiredGbLabel} data · Hack ${nextCount}/${FRAUD_WEEKLY_HACK_LIMIT} this week).`;
    addFeedMessage(`💻 ${msg}`);
    return { ok: true, msg };
  }, [
    saveData.laptopPrivacyTier,
    saveData.laptopOwned,
    saveData.laptopTunnelConnected,
    saveData.laptopTunnelIp,
    saveData.laptopTier,
    saveData.laptopBroken,
    saveData.laptopHealth,
    saveData.dayNumber,
    saveData.weeklyFraudHackWeekKey,
    saveData.weeklyFraudHackCount,
    homePowerSummary.effectivePowerOn,
    gameState.dayNumber,
    consumeMobileOrHomeWifiMb,
    updateSave,
    addFeedMessage,
  ]);

  const handleCompleteFraudMiniGame = useCallback(
    (
      rewardUsd: number,
      baseTraceGain: number,
      scenarioTitle: string,
      opts?: { failed?: boolean; wearDamage?: number; streetHeatGain?: number }
    ): { ok: boolean; btcEarned: number; traceAdded: number; msg: string; brokeLaptop?: boolean } => {
      const privacyTier = saveData.laptopPrivacyTier ?? 'NONE';
      if (!saveData.laptopOwned || privacyTier === 'NONE') {
        const msg = 'Install a VPN, SOCKS5, or Proxy SOCKS Pro in Software Store before launching fraud ops.';
        addFeedMessage(`⚠️ ${msg}`);
        return { ok: false, btcEarned: 0, traceAdded: 0, msg };
      }
      if (!saveData.laptopTunnelConnected) {
        const msg = 'Connect your VPN / SOCKS tunnel first before executing Fraud Ops!';
        addFeedMessage(`🛰️ ${msg}`);
        return { ok: false, btcEarned: 0, traceAdded: 0, msg };
      }
      if (saveData.laptopBroken || (saveData.laptopHealth ?? 100) <= 0) {
        const msg = 'PC stopped working! Take it to Computer Village (Ikeja) for repair.';
        addFeedMessage(`💥 ${msg}`);
        return { ok: false, btcEarned: 0, traceAdded: 0, msg, brokeLaptop: true };
      }
      if (!homePowerSummary.effectivePowerOn) {
        const msg = 'Power is OFF! Switch ON NEPA, Generator, or Solar Inverter to run Laptop Ops.';
        addFeedMessage(`⚡ ${msg}`);
        return { ok: false, btcEarned: 0, traceAdded: 0, msg };
      }

      const isHackedRig = saveData.laptopTier === 'HACKED_RIG';
      const cappedRewardUsd = isHackedRig
        ? Math.min(HACKED_RIG_FRAUD_MAX_USD, Math.max(0, Math.round(rewardUsd)))
        : Math.min(STANDARD_PC_FRAUD_MAX_USD, Math.max(0, Math.round(rewardUsd)));

      // Heavy electricity spike whenever running Hacked PC Rig ops
      const rigPowerUpdates: Partial<SaveData> = {};
      let powerDrawNote = '';
      if (isHackedRig) {
        if (homePowerSummary.solarPoweredNow) {
          const nextBat = Math.max(0, Math.round((saveData.solarBatteryPercent ?? 100) - HACKED_RIG_OP_SOLAR_DRAIN_PCT));
          rigPowerUpdates.solarBatteryPercent = nextBat;
          powerDrawNote = ` · Solar -${HACKED_RIG_OP_SOLAR_DRAIN_PCT}% (${nextBat}%)`;
        } else if (homePowerSummary.generatorPoweredNow) {
          const nextFuel = Math.max(
            0,
            Number(((saveData.generatorFuelLiters ?? 0) - HACKED_RIG_OP_GEN_FUEL_LITERS).toFixed(2))
          );
          rigPowerUpdates.generatorFuelLiters = nextFuel;
          if (nextFuel <= 0.05) rigPowerUpdates.generatorOn = false;
          powerDrawNote = ` · Gen -${HACKED_RIG_OP_GEN_FUEL_LITERS}L (${nextFuel.toFixed(1)}L left)`;
        } else {
          const nextNepa = (saveData.nepaBillDue ?? 0) + HACKED_RIG_OP_NEPA_BILL_NGN;
          rigPowerUpdates.nepaBillDue = nextNepa;
          powerDrawNote = ` · NEPA +₦${HACKED_RIG_OP_NEPA_BILL_NGN.toLocaleString()}`;
        }
      }

      const curHealth = saveData.laptopHealth ?? 100;
      const failed = Boolean(opts?.failed);
      const wear = Math.max(1, Math.round(opts?.wearDamage ?? (failed ? 5 : 2)));
      const nextHealth = Math.max(0, curHealth - wear);
      const brokeNow = nextHealth <= 0;
      const finalHealth = brokeNow ? 0 : nextHealth;
      const heatAdd = Math.max(0, Math.round(opts?.streetHeatGain ?? 0));
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + heatAdd);

      const tierMult = LAPTOP_PRIVACY_TIERS[privacyTier].traceMultiplier;
      if (failed) {
        const traceAdded = Math.max(8, Math.round((baseTraceGain + 10) * tierMult));
        const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceAdded);
        updateSave({
          laptopHealth: finalHealth,
          laptopBroken: brokeNow,
          efccTraceMeter: nextTrace,
          streetHeat: nextHeat,
          ...rigPowerUpdates,
        });
        handleAdvanceWorldTime(20, false, false);
        const msg = brokeNow
          ? `Spoof "${scenarioTitle}" overloaded your PC! Board fried — put Laptop in your Bag and repair at Computer Village!`
          : `Spoof "${scenarioTitle}" burned! Target flagged alert · Trace +${traceAdded}% · Health ${finalHealth}%${powerDrawNote}.`;
        addFeedMessage(`💥 ${msg}`);
        if (nextTrace >= 100) {
          window.setTimeout(() => {
            triggerEfccRaid(`LFCC digital trace hit 100% during failed op "${scenarioTitle}"`);
          }, 250);
        }
        return { ok: false, btcEarned: 0, traceAdded, msg, brokeLaptop: brokeNow };
      }

      const btcEarned = usdToBtc(cappedRewardUsd);
      const traceAdded = Math.max(4, Math.round(baseTraceGain * tierMult * 1.15));
      const nextBtc = Number(((saveData.laptopBtcBalance ?? 0) + btcEarned).toFixed(6));
      const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceAdded);
      const nextRuns = (saveData.laptopFraudRunsCompleted ?? 0) + 1;

      updateSave({
        laptopBtcBalance: nextBtc,
        efccTraceMeter: nextTrace,
        streetHeat: nextHeat,
        laptopFraudRunsCompleted: nextRuns,
        laptopHealth: finalHealth,
        laptopBroken: brokeNow,
        ...rigPowerUpdates,
      });
      handleAdvanceWorldTime(30, false, false);
      soundEngine.playCoin();

      const msg = brokeNow
        ? `Spoof "${scenarioTitle}" cleared (+$${cappedRewardUsd.toLocaleString()} BTC), but your PC overheated & broke! Repair at Computer Village.`
        : `Spoof "${scenarioTitle}" cleared! +$${cappedRewardUsd.toLocaleString()} (${btcEarned.toFixed(6)} BTC) · Trace +${traceAdded}% · PC ${finalHealth}%${powerDrawNote}`;
      addFeedMessage(`💻 ${msg}`);

      if (nextTrace >= 100) {
        window.setTimeout(() => {
          triggerEfccRaid(`LFCC digital trace hit 100% during "${scenarioTitle}"`);
        }, 250);
      }

      return { ok: true, btcEarned, traceAdded, msg, brokeLaptop: brokeNow };
    },
    [
      saveData.laptopOwned,
      saveData.laptopTier,
      saveData.laptopBroken,
      saveData.laptopHealth,
      saveData.laptopPrivacyTier,
      saveData.laptopTunnelConnected,
      saveData.laptopBtcBalance,
      saveData.efccTraceMeter,
      saveData.streetHeat,
      saveData.laptopFraudRunsCompleted,
      saveData.solarBatteryPercent,
      saveData.generatorFuelLiters,
      saveData.generatorOn,
      saveData.nepaBillDue,
      homePowerSummary.effectivePowerOn,
      homePowerSummary.solarPoweredNow,
      homePowerSummary.generatorPoweredNow,
      updateSave,
      handleAdvanceWorldTime,
      addFeedMessage,
      triggerEfccRaid,
    ]
  );

  const handleToggleLaptopInBag = useCallback((): { ok: boolean; inBag: boolean; msg: string } => {
    if (!saveData.laptopOwned) {
      return { ok: false, inBag: false, msg: 'Buy a Laptop from Wire Cole first.' };
    }
    const nextInBag = !Boolean(saveData.laptopInBag);
    updateSave({ laptopInBag: nextInBag });
    const msg = nextInBag
      ? '🎒 Packed Laptop into your Bag! Take it to Computer Village (Ikeja) for repair.'
      : '💻 Placed Laptop back on your home desk.';
    addFeedMessage(msg);
    return { ok: true, inBag: nextInBag, msg };
  }, [saveData.laptopOwned, saveData.laptopInBag, updateSave, addFeedMessage]);

  const handleRepairLaptopAtComputerVillage = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; msg: string } => {
      if (!saveData.laptopOwned) {
        return { ok: false, msg: 'You do not own a laptop yet.' };
      }
      const broken = Boolean(saveData.laptopBroken) || (saveData.laptopHealth ?? 100) <= 0;
      const curHealth = Number.isFinite(saveData.laptopHealth) ? (saveData.laptopHealth as number) : 100;
      if (!broken && curHealth >= 100) {
        return { ok: false, msg: 'Your Laptop is already running cleanly at 100% health!' };
      }
      const repairFee = computeLaptopRepairFeeNaira(broken, curHealth);
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      const safeBank = Number.isFinite(bankBalanceNaira) ? bankBalanceNaira : 0;
      const avail = payFrom === 'BANK' ? safeBank : safeWallet;
      if (avail < repairFee) {
        return { ok: false, msg: `Need ₦${repairFee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to repair laptop.` };
      }
      const nextWallet = payFrom === 'WALLET' ? safeWallet - repairFee : safeWallet;
      const nextBank = payFrom === 'BANK' ? safeBank - repairFee : safeBank;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-laptop-fix-${Date.now()}`,
        title: `Computer Village Laptop Motherboard & SSD Repair`,
        amount: repairFee,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        laptopHealth: 100,
        laptopBroken: false,
        laptopNextSpoilDay:
          saveData.laptopTier === 'HACKED_RIG'
            ? rollHackedRigNextSpoilDay(currentDay)
            : rollLaptopNextSpoilDay(currentDay),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `Laptop repaired to 100% at Computer Village (-₦${repairFee.toLocaleString()})! Ready for ops.`;
      addFeedMessage(`🛠️ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.laptopOwned,
      saveData.laptopBroken,
      saveData.laptopHealth,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  // ═════════════════════════════════════════════════════════════════════════════
  // COMPUTER VILLAGE TRAINING (PHONE ₦800k · LAPTOP ₦1.9M), DIY PARTS & TABLET
  // ═════════════════════════════════════════════════════════════════════════════

  const handleTrainRepairSkill = useCallback(
    (skill: 'PHONE' | 'LAPTOP', payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      const already = skill === 'PHONE' ? Boolean(saveData.phoneRepairTrained) : Boolean(saveData.laptopRepairTrained);
      if (already) {
        return { ok: false, msg: `You already completed the ${skill === 'PHONE' ? 'Phone' : 'Laptop'} Repair apprenticeship!` };
      }
      const fee = skill === 'PHONE' ? PHONE_REPAIR_TRAINING_COST : LAPTOP_REPAIR_TRAINING_COST;
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      const safeBank = Number.isFinite(bankBalanceNaira) ? bankBalanceNaira : 0;
      const avail = payFrom === 'BANK' ? safeBank : safeWallet;
      if (avail < fee) {
        return {
          ok: false,
          msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for ${skill === 'PHONE' ? 'Phone' : 'Laptop'} Repair training.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? safeWallet - fee : safeWallet;
      const nextBank = payFrom === 'BANK' ? safeBank - fee : safeBank;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-train-${skill.toLowerCase()}-${Date.now()}`,
        title: `Computer Village Masterclass: ${skill === 'PHONE' ? 'Phone Hardware Repair' : 'Laptop Board & SSD Repair'}`,
        amount: fee,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ...(skill === 'PHONE' ? { phoneRepairTrained: true } : { laptopRepairTrained: true }),
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg =
        skill === 'PHONE'
          ? `Phone Repair Certified (-₦${fee.toLocaleString()})! Buy a Phone Repair Kit + parts to swap batteries, charging ports & screens yourself.`
          : `Laptop Repair Certified (-₦${fee.toLocaleString()})! Buy a Laptop Repair Kit + motherboard module to fix laptops yourself.`;
      addFeedMessage(`🎓 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.phoneRepairTrained,
      saveData.laptopRepairTrained,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyRepairSupply = useCallback(
    (supplyId: DiyRepairSupplyId, payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; msg: string } => {
      const spec = DIY_REPAIR_SUPPLIES.find((s) => s.id === supplyId);
      if (!spec) return { ok: false, msg: 'Unknown repair supply.' };
      const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
      if (spec.reusable && curBag.some((i) => i.id === supplyId && i.quantity > 0)) {
        return { ok: false, msg: `You already own a reusable ${spec.name} in your Bag!` };
      }
      const bagUsed = getBagTotalItems(curBag, saveData.drugInventory || {}, saveData.kushGrams ?? 0);
      if (bagUsed >= BAG_MAX_ITEMS) {
        return { ok: false, msg: `Bag full (${bagUsed}/${BAG_MAX_ITEMS})! Free up 1 slot first.` };
      }
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      const safeBank = Number.isFinite(bankBalanceNaira) ? bankBalanceNaira : 0;
      const avail = payFrom === 'BANK' ? safeBank : safeWallet;
      if (avail < spec.priceNaira) {
        return { ok: false, msg: `Need ₦${spec.priceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for ${spec.name}.` };
      }
      const nextWallet = payFrom === 'WALLET' ? safeWallet - spec.priceNaira : safeWallet;
      const nextBank = payFrom === 'BANK' ? safeBank - spec.priceNaira : safeBank;
      const existing = curBag.find((i) => i.id === supplyId);
      const nextBag = existing
        ? curBag.map((i) => (i.id === supplyId ? { ...i, quantity: i.quantity + 1 } : i))
        : [
            ...curBag,
            {
              id: supplyId,
              name: spec.name,
              category: spec.kind === 'TOOLKIT' ? ('GEAR' as const) : ('SPARE_PART' as const),
              quantity: 1,
              icon: spec.icon,
              description: spec.description,
              effect: spec.reusable ? 'Reusable DIY Toolkit' : '1x Replacement Part',
            },
          ];
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-supply-${supplyId}-${Date.now()}`,
        title: `Computer Village Supply: ${spec.name}`,
        amount: spec.priceNaira,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        bagInventory: nextBag,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        inventory: nextBag,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Bought ${spec.name} (-₦${spec.priceNaira.toLocaleString()}) -> added to Bag!`;
      addFeedMessage(`🧰 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.bagInventory,
      saveData.drugInventory,
      saveData.kushGrams,
      saveData.dayNumber,
      saveData.financeLogs,
      walletNaira,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleDiyRepairPhonePart = useCallback(
    (part: PhoneHardwarePartKey): { ok: boolean; msg: string } => {
      if (!saveData.phoneRepairTrained) {
        return {
          ok: false,
          msg: `Learn Phone Repair at Computer Village (₦${PHONE_REPAIR_TRAINING_COST.toLocaleString()}) before DIY phone repairs!`,
        };
      }
      const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
      if (!curBag.some((i) => i.id === 'phone_repair_kit' && i.quantity > 0)) {
        return { ok: false, msg: 'Need a Phone Repair Kit in your Bag (buy at Computer Village).' };
      }
      const partMap: Record<PhoneHardwarePartKey, DiyRepairSupplyId> = {
        battery: 'phone_battery_part',
        chargingPort: 'phone_charging_port_part',
        screen: 'phone_screen_part',
      };
      const neededPartId = partMap[part];
      const partItem = curBag.find((i) => i.id === neededPartId && i.quantity > 0);
      if (!partItem) {
        const partLabel =
          part === 'battery' ? 'Phone Replacement Battery' : part === 'chargingPort' ? 'Phone Charging Port Flex' : 'Phone OLED Screen Assembly';
        return { ok: false, msg: `Missing ${partLabel} in your Bag!` };
      }
      const curHealth = saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 };
      const curIssues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      if (!curIssues[part] && (curHealth[part] ?? 100) >= 95) {
        return { ok: false, msg: `Your phone ${part} is already in top shape!` };
      }
      const nextBag = curBag
        .map((i) => (i.id === neededPartId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      const nextHealth = { ...curHealth, [part]: 100 };
      const nextIssues = { ...curIssues, [part]: false };
      updateSave({
        bagInventory: nextBag,
        phoneHealth: nextHealth,
        phoneIssues: nextIssues,
      });
      setGameState((prev) => ({ ...prev, inventory: nextBag }));
      soundEngine.playUpgradeChime();
      const label = part === 'battery' ? 'Battery' : part === 'chargingPort' ? 'Charging Port' : 'Screen';
      const msg = `DIY Replaced Phone ${label} -> 100% health!`;
      addFeedMessage(`🔧📱 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.phoneRepairTrained, saveData.bagInventory, saveData.phoneHealth, saveData.phoneIssues, updateSave, addFeedMessage]
  );

  const handleTechRepairPhonePart = useCallback(
    (part: PhoneHardwarePartKey, payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; msg: string } => {
      const curHealth = saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 };
      const curIssues = saveData.phoneIssues || { battery: false, chargingPort: false, screen: false };
      if (!curIssues[part] && (curHealth[part] ?? 100) >= 95) {
        return { ok: false, msg: `Phone ${part} does not need repair right now.` };
      }
      const fee = PHONE_TECH_REPAIR_FEES[part];
      const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
      const safeBank = Number.isFinite(bankBalanceNaira) ? bankBalanceNaira : 0;
      const avail = payFrom === 'BANK' ? safeBank : safeWallet;
      if (avail < fee) {
        return { ok: false, msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for technician repair.` };
      }
      const nextWallet = payFrom === 'WALLET' ? safeWallet - fee : safeWallet;
      const nextBank = payFrom === 'BANK' ? safeBank - fee : safeBank;
      const nextHealth = { ...curHealth, [part]: 100 };
      const nextIssues = { ...curIssues, [part]: false };
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        phoneHealth: nextHealth,
        phoneIssues: nextIssues,
      });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank }));
      soundEngine.playUpgradeChime();
      const label = part === 'battery' ? 'Battery' : part === 'chargingPort' ? 'Charging Port' : 'Screen';
      const msg = `Computer Village technician replaced Phone ${label} (-₦${fee.toLocaleString()}) -> 100%!`;
      addFeedMessage(`🛠️📱 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.phoneHealth, saveData.phoneIssues, walletNaira, bankBalanceNaira, updateSave, addFeedMessage]
  );

  const handleDiyRepairLaptop = useCallback((): { ok: boolean; msg: string } => {
    if (!saveData.laptopOwned) return { ok: false, msg: 'You do not own a laptop yet.' };
    if (!saveData.laptopRepairTrained) {
      return {
        ok: false,
        msg: `Learn Laptop Repair at Computer Village (₦${LAPTOP_REPAIR_TRAINING_COST.toLocaleString()}) first!`,
      };
    }
    const curHealth = Number.isFinite(saveData.laptopHealth) ? (saveData.laptopHealth as number) : 100;
    const broken = Boolean(saveData.laptopBroken) || curHealth <= 0;
    if (!broken && curHealth >= 98) {
      return { ok: false, msg: 'Laptop is already at full health!' };
    }
    const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
    if (!curBag.some((i) => i.id === 'laptop_repair_kit' && i.quantity > 0)) {
      return { ok: false, msg: 'Need a Laptop Repair Kit in your Bag!' };
    }
    if (!curBag.some((i) => i.id === 'laptop_part_module' && i.quantity > 0)) {
      return { ok: false, msg: 'Need a Laptop SSD & Motherboard Module in your Bag!' };
    }
    const nextBag = curBag
      .map((i) => (i.id === 'laptop_part_module' ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0);
    const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
    updateSave({
      bagInventory: nextBag,
      laptopHealth: 100,
      laptopBroken: false,
      laptopNextSpoilDay:
        saveData.laptopTier === 'HACKED_RIG'
          ? rollHackedRigNextSpoilDay(currentDay)
          : rollLaptopNextSpoilDay(currentDay),
    });
    setGameState((prev) => ({ ...prev, inventory: nextBag }));
    soundEngine.playUpgradeChime();
    const msg = 'DIY Laptop Motherboard & SSD replaced -> 100% health!';
    addFeedMessage(`🔧💻 ${msg}`);
    return { ok: true, msg };
  }, [
    saveData.laptopOwned,
    saveData.laptopRepairTrained,
    saveData.laptopHealth,
    saveData.laptopBroken,
    saveData.bagInventory,
    saveData.dayNumber,
    gameState.dayNumber,
    updateSave,
    addFeedMessage,
  ]);

  const handleBuyTablet = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      if (saveData.tabletOwned) {
        return { ok: false, msg: 'You already own the EyePed Pro Tablet!' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < TABLET_PURCHASE_PRICE) {
        return {
          ok: false,
          msg: `Need ₦${TABLET_PURCHASE_PRICE.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to buy the EyePed Pro Tablet.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - TABLET_PURCHASE_PRICE : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - TABLET_PURCHASE_PRICE : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-tablet-${Date.now()}`,
        title: 'EyePed Pro Tablet (Computer Village)',
        amount: TABLET_PURCHASE_PRICE,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        tabletOwned: true,
        tabletInBag: true,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = 'Bought EyePed Pro Tablet! Open it from Bag or Phone Hotspot outside using your Phone Hotspot.';
      addFeedMessage(`📱✨ ${msg}`);
      return { ok: true, msg };
    },
    [saveData.tabletOwned, saveData.dayNumber, saveData.financeLogs, walletNaira, bankBalanceNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleToggleTabletInBag = useCallback((): { ok: boolean; inBag: boolean; msg: string } => {
    if (!saveData.tabletOwned) {
      return { ok: false, inBag: false, msg: 'Buy an EyePed Pro Tablet at Computer Village first.' };
    }
    const nextInBag = !Boolean(saveData.tabletInBag);
    updateSave({ tabletInBag: nextInBag });
    const msg = nextInBag ? '🎒 Packed EyePed Pro Tablet into your Bag!' : '🏠 Left EyePed Pro Tablet at home.';
    addFeedMessage(msg);
    return { ok: true, inBag: nextInBag, msg };
  }, [saveData.tabletOwned, saveData.tabletInBag, updateSave, addFeedMessage]);

  const handleToggleHotspot = useCallback(
    (next?: boolean): boolean => {
      if (!isHome2DOpen && saveData.phoneLeftAtHome) {
        addFeedMessage('📵 Phone is on the table at home — cannot toggle Hotspot!');
        return false;
      }
      if ((saveData.phoneBatteryPercent ?? 88) <= 0) {
        addFeedMessage('🪫 Phone battery is 0% — charge it first!');
        return false;
      }
      const nextState = typeof next === 'boolean' ? next : !Boolean(saveData.phoneHotspotEnabled);
      updateSave({ phoneHotspotEnabled: nextState });
      soundEngine.playCoin();
      addFeedMessage(
        nextState
          ? '📡 PERSONAL HOTSPOT ON: Phone sharing mobile data with paired Laptop & Tablet.'
          : '📡 PERSONAL HOTSPOT OFF: Mobile tethering paused.'
      );
      return nextState;
    },
    [isHome2DOpen, saveData.phoneLeftAtHome, saveData.phoneBatteryPercent, saveData.phoneHotspotEnabled, updateSave, addFeedMessage]
  );

  const handleToggleHotspotDevice = useCallback(
    (device: 'LAPTOP' | 'TABLET', next?: boolean): boolean => {
      if (!isHome2DOpen && saveData.phoneLeftAtHome) {
        addFeedMessage('📵 Phone is left at home!');
        return false;
      }
      if (device === 'LAPTOP' && !saveData.laptopOwned) {
        addFeedMessage('💻 You do not own a Laptop yet.');
        return false;
      }
      if (device === 'TABLET' && !saveData.tabletOwned) {
        addFeedMessage('📱 Buy an EyePed Pro Tablet at Computer Village first.');
        return false;
      }
      const cur = device === 'LAPTOP' ? Boolean(saveData.hotspotConnectedLaptop) : Boolean(saveData.hotspotConnectedTablet);
      const nextConn = typeof next === 'boolean' ? next : !cur;
      updateSave({
        ...(nextConn ? { phoneHotspotEnabled: true } : {}),
        ...(device === 'LAPTOP' ? { hotspotConnectedLaptop: nextConn } : { hotspotConnectedTablet: nextConn }),
      });
      soundEngine.playCoin();
      addFeedMessage(
        nextConn
          ? `📡 Connected ${device === 'LAPTOP' ? 'Laptop' : 'EyePed Tablet'} to your Phone Hotspot!`
          : `📡 Disconnected ${device === 'LAPTOP' ? 'Laptop' : 'EyePed Tablet'} from Phone Hotspot.`
      );
      return nextConn;
    },
    [
      isHome2DOpen,
      saveData.phoneLeftAtHome,
      saveData.laptopOwned,
      saveData.tabletOwned,
      saveData.hotspotConnectedLaptop,
      saveData.hotspotConnectedTablet,
      updateSave,
      addFeedMessage,
    ]
  );

  const handlePlaceHomeItem = useCallback(
    (itemKey: string, placement: HomeFurniturePlacement) => {
      const curLayout = saveData.homeFurnitureLayout || {};
      const curUnplaced = saveData.unplacedHomeItems || [];
      const nextLayout = { ...curLayout, [itemKey]: placement };
      const nextUnplaced = curUnplaced.filter((k) => k !== itemKey);
      updateSave({
        homeFurnitureLayout: nextLayout,
        unplacedHomeItems: nextUnplaced,
      });
    },
    [saveData.homeFurnitureLayout, saveData.unplacedHomeItems, updateSave]
  );

  const handleQueueUnplacedHomeItem = useCallback(
    (itemKey: string) => {
      const curUnplaced = saveData.unplacedHomeItems || [];
      if (curUnplaced.includes(itemKey)) return;
      updateSave({ unplacedHomeItems: [...curUnplaced, itemKey] });
    },
    [saveData.unplacedHomeItems, updateSave]
  );

  // ═════════════════════════════════════════════════════════════════════════════
  // CBC COMPANY REGISTRATION (MAX 5), COMPANY BANK, STORE RESALE/LAUNDERING,
  // 5 OFFICES (3 ISLAND + 2 MAINLAND), OFFICE NPC HR & UNILAG DEGREES/CAREERS
  // ═════════════════════════════════════════════════════════════════════════════

  const handleRegisterCbcCompany = useCallback(
    (name: string, category: CbcBusinessCategory, payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      if (companies.length >= MAX_CBC_COMPANIES) {
        return { ok: false, msg: `CBC registry cap reached! You can register up to ${MAX_CBC_COMPANIES} companies max.` };
      }
      const cleanName = name.trim().slice(0, 36);
      if (cleanName.length < 3) {
        return { ok: false, msg: 'Enter a valid company name (at least 3 characters).' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < CBC_REGISTRATION_FEE_NAIRA) {
        return {
          ok: false,
          msg: `Need ₦${CBC_REGISTRATION_FEE_NAIRA.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for CBC registration.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - CBC_REGISTRATION_FEE_NAIRA : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - CBC_REGISTRATION_FEE_NAIRA : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const rcNum = `CBC-RC-${Math.floor(100000 + Math.random() * 899999)}`;
      const newCompany: CbcCompanyRecord = {
        id: `cbc-${Date.now()}`,
        name: cleanName,
        rcNumber: rcNum,
        category,
        registeredDay: currentDay,
        registrationFeePaidNaira: CBC_REGISTRATION_FEE_NAIRA,
        hasCompanyBankAccount: false,
        companyBankStatus: 'NONE',
        companyBankBalanceNaira: 0,
        storeOpen: false,
        assignedOfficeId: null,
        storeInventory: {},
        totalUnitsResold: 0,
        totalRevenueNaira: 0,
        totalWashedBtcUsd: 0,
        lastSettledDay: currentDay,
        lastAutoProcessMonthKey: getRamazonMonthKey(currentDay),
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-reg-${Date.now()}`,
        title: `CBC Incorporation: ${cleanName} (${rcNum})`,
        amount: CBC_REGISTRATION_FEE_NAIRA,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextCompanies = [...companies, newCompany];
      updateSave({
        cbcCompanies: nextCompanies,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      const msg = `Registered "${cleanName}" (${rcNum}) under CBC! Request a Company Bank Account next to open your ${
        category === 'PHONES_GADGETS' ? 'Phones & Gadgets' : 'Furniture'
      } Store.`;
      addFeedMessage(`🏛️ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.cbcCompanies,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleRequestCompanyBankAccount = useCallback(
    (companyId: string, payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const target = companies.find((c) => c.id === companyId);
      if (!target) return { ok: false, msg: 'CBC company not found.' };
      if (target.hasCompanyBankAccount) {
        return { ok: false, msg: `${target.name} already has an active corporate bank account.` };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < COMPANY_BANK_ACCOUNT_FEE_NAIRA) {
        return {
          ok: false,
          msg: `Need ₦${COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to open Corporate Bank Account.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - COMPANY_BANK_ACCOUNT_FEE_NAIRA : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - COMPANY_BANK_ACCOUNT_FEE_NAIRA : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const acctNum = `20${String(Math.floor(10000000 + Math.random() * 89999999))}`;
      const nextCompanies = companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              hasCompanyBankAccount: true,
              companyBankStatus: 'ACTIVE' as const,
              companyBankAccountNumber: acctNum,
              companyBankRequestedDay: currentDay,
              storeOpen: true,
            }
          : c
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-acct-${Date.now()}`,
        title: `Corporate Bank Account Setup: ${target.name}`,
        amount: COMPANY_BANK_ACCOUNT_FEE_NAIRA,
        kind: 'DEBIT',
        category: 'BANK',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        cbcCompanies: nextCompanies,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      const msg = `Corporate Account ${acctNum} opened for ${target.name}! Storefront is now open for reselling & revenue laundering.`;
      addFeedMessage(`🏦 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.cbcCompanies,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyWholesaleStoreStock = useCallback(
    (
      companyId: string,
      productId: string,
      qty: number,
      _payFrom: 'PERSONAL_BANK' | 'COMPANY_BANK' | 'WALLET' = 'COMPANY_BANK'
    ): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const comp = companies.find((c) => c.id === companyId);
      if (!comp) return { ok: false, msg: 'Company not found.' };
      if (!comp.hasCompanyBankAccount) {
        return { ok: false, msg: 'Open a Company Bank Account and inject funds before ordering store stock!' };
      }
      const prod = CBC_STORE_CATALOG.find((p) => p.id === productId);
      if (!prod || prod.category !== comp.category) {
        return { ok: false, msg: 'Selected product does not match this company trade license.' };
      }
      const reqQty = Math.round(qty);
      if (!Number.isFinite(reqQty) || reqQty < CBC_ORDER_MIN_QTY || reqQty > CBC_ORDER_MAX_QTY) {
        return {
          ok: false,
          msg: `Order quantity must be between ${CBC_ORDER_MIN_QTY} and ${CBC_ORDER_MAX_QTY} items per order.`,
        };
      }
      const currentTotalStock = Object.values(comp.storeInventory || {}).reduce(
        (sum, v) => sum + Math.max(0, Number(v) || 0),
        0
      );
      if (currentTotalStock + reqQty > CBC_STORE_MAX_CAPACITY) {
        const free = Math.max(0, CBC_STORE_MAX_CAPACITY - currentTotalStock);
        return {
          ok: false,
          msg: `Store storage cap reached (${currentTotalStock}/${CBC_STORE_MAX_CAPACITY})! Only ${free} item slots left.`,
        };
      }
      const totalCost = prod.wholesaleNaira * reqQty;
      if (comp.companyBankBalanceNaira < totalCost) {
        return {
          ok: false,
          msg: `Insufficient Company Bank funds (Need ₦${totalCost.toLocaleString()}). Inject funds into ${comp.name} first!`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextCompanies = companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              companyBankBalanceNaira: c.companyBankBalanceNaira - totalCost,
              storeInventory: {
                ...c.storeInventory,
                [productId]: (c.storeInventory[productId] || 0) + reqQty,
              },
            }
          : c
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-ord-${Date.now()}`,
        title: `${comp.name} Corp Order: ${reqQty}× ${prod.name}`,
        amount: totalCost,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        cbcCompanies: nextCompanies,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Ordered ${reqQty}× ${prod.name} from ${comp.name} Company Bank (-₦${totalCost.toLocaleString()} · Store ${currentTotalStock + reqQty}/${CBC_STORE_MAX_CAPACITY}).`;
      addFeedMessage(`📦 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.cbcCompanies, saveData.dayNumber, saveData.financeLogs, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleResellStoreStock = useCallback(
    (
      companyId: string,
      productId: string,
      qty: number,
      useStolenBtcWash: boolean
    ): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const comp = companies.find((c) => c.id === companyId);
      if (!comp) return { ok: false, msg: 'Company not found.' };
      if (!comp.hasCompanyBankAccount) {
        return { ok: false, msg: 'Request and activate your Company Bank Account first before reselling!' };
      }
      const hasOffice =
        Boolean(comp.assignedOfficeId) &&
        (saveData.leasedOffices || []).some((o) => o.officeId === comp.assignedOfficeId);
      if (!hasOffice) {
        return {
          ok: false,
          msg: 'Rent an Office & assign it as HQ to this business before generating sales or washing funds!',
        };
      }
      const staffList = (saveData.officeEmployees || []).filter((e) => e.companyId === comp.id);
      if (staffList.length === 0) {
        return {
          ok: false,
          msg: `Hire & assign at least 1 NPC staff member to ${comp.name} first — NPCs execute the sales & fund washing!`,
        };
      }
      const prod = CBC_STORE_CATALOG.find((p) => p.id === productId);
      if (!prod) return { ok: false, msg: 'Invalid store SKU.' };
      const inStock = comp.storeInventory[productId] || 0;
      const cleanQty = Math.max(1, Math.min(inStock, Math.round(qty)));
      if (cleanQty <= 0) {
        return { ok: false, msg: 'Out of stock — purchase wholesale inventory with clean funds first.' };
      }

      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthKey = getRamazonMonthKey(currentDay);
      const prevWashes = comp.washMonthKey === monthKey ? comp.monthlyWashCount ?? 0 : 0;
      const adBoost = getBusinessWeeklyAdBoost(saveData.businessWeeklyAds, comp.id, currentDay, 'CBC_STORE');
      const retailTotal = Math.round(prod.retailNaira * cleanQty * adBoost.salesMultiplier);
      let washedUsd = 0;
      let washedNaira = 0;
      let nextBtc = saveData.laptopBtcBalance ?? 0;
      let nextDirtyFunds = saveData.dirtyFundsNaira ?? 0;
      let traceAdded = 0;

      if (useStolenBtcWash) {
        if (prevWashes >= CBC_MONTHLY_WASH_LIMIT) {
          return {
            ok: false,
            msg: `${comp.name} reached its monthly wash cap (${CBC_MONTHLY_WASH_LIMIT}/${CBC_MONTHLY_WASH_LIMIT} this month)!`,
          };
        }
        const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
        const minWashNaira = Math.round(20 * liveRate);
        const availBtcUsd = btcToUsd(nextBtc);
        if (nextDirtyFunds < minWashNaira && availBtcUsd < 20) {
          return {
            ok: false,
            msg: 'No Dirty Vault cash or stolen Laptop BTC available to wash through clean-capital store invoices!',
          };
        }
        const assignedStaffWash = staffList.reduce((s, e) => s + e.dailyWashBonusUsd, 0);
        const capUsd = prod.washCapacityUsd * cleanQty + assignedStaffWash;
        let washedFromDirtyUsd = 0;
        let washedFromDirtyNaira = 0;
        if (nextDirtyFunds >= minWashNaira) {
          const capNaira = Math.round(capUsd * liveRate);
          const dirtyTaken = Math.min(nextDirtyFunds, capNaira);
          nextDirtyFunds = Math.max(0, nextDirtyFunds - dirtyTaken);
          washedFromDirtyUsd = Math.round(dirtyTaken / liveRate);
          washedFromDirtyNaira = Math.round(dirtyTaken * 0.92);
        }
        const remCapUsd = Math.max(0, capUsd - washedFromDirtyUsd);
        let washedFromBtcUsd = 0;
        let washedFromBtcNaira = 0;
        if (remCapUsd >= 20 && btcToUsd(nextBtc) >= 20) {
          washedFromBtcUsd = Math.round(Math.min(btcToUsd(nextBtc), remCapUsd));
          const btcUsed = Math.min(nextBtc, usdToBtc(washedFromBtcUsd));
          nextBtc = Number(Math.max(0, nextBtc - btcUsed).toFixed(6));
          washedFromBtcNaira = Math.round(washedFromBtcUsd * 0.92 * liveRate);
        }
        washedUsd = washedFromDirtyUsd + washedFromBtcUsd;
        washedNaira = washedFromDirtyNaira + washedFromBtcNaira;
        traceAdded = 2; // Clean-capital store receipts shield LFCC suspicion
      }

      const totalCredit = retailTotal + washedNaira;
      const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceAdded);
      const nextCompanies = companies.map((c) => {
        if (c.id !== companyId) return c;
        const nextInv = { ...c.storeInventory };
        const rem = Math.max(0, inStock - cleanQty);
        if (rem === 0) delete nextInv[productId];
        else nextInv[productId] = rem;
        return {
          ...c,
          storeInventory: nextInv,
          companyBankBalanceNaira: c.companyBankBalanceNaira + totalCredit,
          totalUnitsResold: c.totalUnitsResold + cleanQty,
          totalRevenueNaira: c.totalRevenueNaira + totalCredit,
          totalWashedBtcUsd: c.totalWashedBtcUsd + washedUsd,
          ...(useStolenBtcWash ? { washMonthKey: monthKey, monthlyWashCount: prevWashes + 1 } : {}),
        };
      });
      const staffLead = staffList[0]?.name || 'Office Staff';
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-sale-${Date.now()}`,
        title: `${comp.name} (${staffLead}): Sold ${cleanQty}× ${prod.name}${washedUsd > 0 ? ` (+$${washedUsd.toLocaleString()} Washed ${prevWashes + 1}/${CBC_MONTHLY_WASH_LIMIT})` : ''}`,
        amount: totalCredit,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        cbcCompanies: nextCompanies,
        laptopBtcBalance: nextBtc,
        dirtyFundsNaira: nextDirtyFunds,
        efccTraceMeter: nextTrace,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, financeLogs: nextLogs }));
      soundEngine.playCoin();
      const msg =
        washedUsd > 0
          ? `${staffLead} sold ${cleanQty}× ${prod.name} & washed $${washedUsd.toLocaleString()} (${prevWashes + 1}/${CBC_MONTHLY_WASH_LIMIT} this month) ➔ +₦${totalCredit.toLocaleString()} clean into ${comp.name}!`
          : `${staffLead} sold ${cleanQty}× ${prod.name} ➔ +₦${totalCredit.toLocaleString()} into ${comp.name} Corporate Account!`;
      addFeedMessage(`🏪 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.cbcCompanies,
      saveData.leasedOffices,
      saveData.laptopBtcBalance,
      saveData.dirtyFundsNaira,
      saveData.officeEmployees,
      saveData.naijaVest,
      saveData.efccTraceMeter,
      saveData.businessWeeklyAds,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleWithdrawCompanyBankToPersonal = useCallback(
    (companyId: string, amountNaira: number): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const comp = companies.find((c) => c.id === companyId);
      if (!comp || !comp.hasCompanyBankAccount) {
        return { ok: false, msg: 'Company Bank Account required.' };
      }
      const amt = Math.min(comp.companyBankBalanceNaira, Math.max(0, Math.round(amountNaira)));
      if (amt <= 0) return { ok: false, msg: 'No funds available in Company Account.' };
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextCompanies = companies.map((c) =>
        c.id === companyId ? { ...c, companyBankBalanceNaira: c.companyBankBalanceNaira - amt } : c
      );
      const nextBank = bankBalanceNaira + amt;
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-div-${Date.now()}`,
        title: `Dividend Transfer from ${comp.name} (${comp.companyBankAccountNumber || 'CBC'})`,
        amount: amt,
        kind: 'CREDIT',
        category: 'BANK',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        cbcCompanies: nextCompanies,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank, financeLogs: nextLogs }));
      soundEngine.playCoin();
      const msg = `Transferred ₦${amt.toLocaleString()} clean revenue from ${comp.name} to Personal Bank!`;
      addFeedMessage(`💳 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.cbcCompanies, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleDepositCompanyBank = useCallback(
    (companyId: string, amountNaira: number, fromAccount: 'BANK' | 'WALLET'): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const comp = companies.find((c) => c.id === companyId);
      if (!comp || !comp.hasCompanyBankAccount) {
        return { ok: false, msg: 'Open a Company Bank Account first.' };
      }
      const avail = fromAccount === 'BANK' ? bankBalanceNaira : walletNaira;
      const amt = Math.min(avail, Math.max(0, Math.round(amountNaira)));
      if (amt <= 0) {
        return {
          ok: false,
          msg: `Insufficient funds in ${fromAccount === 'BANK' ? 'Personal Bank' : 'Cash Wallet'}.`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextWallet = fromAccount === 'WALLET' ? walletNaira - amt : walletNaira;
      const nextBank = fromAccount === 'BANK' ? bankBalanceNaira - amt : bankBalanceNaira;
      const nextCompanies = companies.map((c) =>
        c.id === companyId ? { ...c, companyBankBalanceNaira: c.companyBankBalanceNaira + amt } : c
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-cbc-inj-${Date.now()}`,
        title: `Capital Injection into ${comp.name} (${fromAccount === 'BANK' ? 'Bank' : 'Cash'})`,
        amount: amt,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        cbcCompanies: nextCompanies,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Injected ₦${amt.toLocaleString()} from ${fromAccount === 'BANK' ? 'Personal Bank' : 'Cash'} into ${comp.name} Company Bank!`;
      addFeedMessage(`💼 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.cbcCompanies,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleFileBusinessTax = useCallback(
    (year: number, payFrom: 'BANK' | 'COMPANY_BANK', companyId?: string): { ok: boolean; msg: string } => {
      const key = String(year);
      const records = saveData.businessTaxRecords || {};
      const existing = records[key] || {
        year,
        revenueNaira: 0,
        taxPaidNaira: 0,
        filed: false,
      };
      if (existing.filed) {
        return { ok: false, msg: `Year ${year} Business Tax is already filed & paid.` };
      }
      const baseDue = Math.max(
        BUSINESS_ANNUAL_TAX_MIN_NAIRA,
        Math.round((existing.revenueNaira || 0) * BUSINESS_ANNUAL_TAX_RATE)
      );
      const due = baseDue + (existing.penaltyNaira ?? 0);
      const companies = saveData.cbcCompanies || [];
      let nextCompanies = companies;
      let nextBank = bankBalanceNaira;

      if (payFrom === 'COMPANY_BANK') {
        const comp = companies.find((c) => c.id === companyId) || companies.find((c) => c.hasCompanyBankAccount);
        if (!comp || !comp.hasCompanyBankAccount) {
          return { ok: false, msg: 'No active Company Bank Account selected to pay tax.' };
        }
        if (comp.companyBankBalanceNaira < due) {
          return {
            ok: false,
            msg: `${comp.name} Company Bank needs ₦${due.toLocaleString()} to file Year ${year} tax.`,
          };
        }
        nextCompanies = companies.map((c) =>
          c.id === comp.id ? { ...c, companyBankBalanceNaira: c.companyBankBalanceNaira - due } : c
        );
      } else {
        if (bankBalanceNaira < due) {
          return { ok: false, msg: `Personal Bank needs ₦${due.toLocaleString()} to file Year ${year} tax.` };
        }
        nextBank = bankBalanceNaira - due;
      }

      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - 8);
      const nextRecords: Record<string, BusinessTaxYearRecord> = {
        ...records,
        [key]: {
          ...existing,
          year,
          taxPaidNaira: due,
          filed: true,
          filedDay: currentDay,
        },
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-biztax-${year}-${Date.now()}`,
        title: `Lagos IRS Year ${year} Business Tax Filing`,
        amount: due,
        kind: 'DEBIT',
        category: 'BILL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        businessTaxRecords: nextRecords,
        cbcCompanies: nextCompanies,
        bankBalanceNaira: nextBank,
        efccTraceMeter: nextTrace,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      const msg = `Filed Year ${year} Business Tax (-₦${due.toLocaleString()} · LFCC Trace -8%)!`;
      addFeedMessage(`🧾✅ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.businessTaxRecords,
      saveData.cbcCompanies,
      saveData.dayNumber,
      saveData.efccTraceMeter,
      saveData.financeLogs,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleLeaseOfficeSpace = useCallback(
    (officeId: string, payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      const spec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === officeId);
      if (!spec) return { ok: false, msg: 'Unknown office space.' };
      const leased = saveData.leasedOffices || [];
      if (leased.some((l) => l.officeId === officeId)) {
        return { ok: false, msg: `You already hold a lease on ${spec.name}!` };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.monthlyRentNaira) {
        return {
          ok: false,
          msg: `Need ₦${spec.monthlyRentNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to rent ${spec.name}.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.monthlyRentNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.monthlyRentNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const newLease: LeasedOfficeRecord = {
        officeId: spec.id,
        name: spec.name,
        corridor: spec.corridor,
        monthlyRentNaira: spec.monthlyRentNaira,
        leasedDay: currentDay,
        nextRentDueDay: currentDay + MONTHLY_BILL_CYCLE_DAYS,
        deskCapacity: spec.deskCapacity,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-office-lease-${Date.now()}`,
        title: `Office Rent: ${spec.name} (${spec.corridor})`,
        amount: spec.monthlyRentNaira,
        kind: 'DEBIT',
        category: 'RENT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        leasedOffices: [...leased, newLease],
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      const msg = `Leased ${spec.name} (${spec.corridor} · ${spec.deskCapacity} Desks) for ₦${spec.monthlyRentNaira.toLocaleString()}/month!`;
      addFeedMessage(`🏢 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.leasedOffices, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleAssignCompanyOffice = useCallback(
    (companyId: string, officeId: string | null): { ok: boolean; msg: string } => {
      const companies = saveData.cbcCompanies || [];
      const nextCompanies = companies.map((c) =>
        c.id === companyId ? { ...c, assignedOfficeId: officeId } : c
      );
      updateSave({ cbcCompanies: nextCompanies });
      return { ok: true, msg: officeId ? 'Assigned company headquarters!' : 'Cleared office link.' };
    },
    [saveData.cbcCompanies, updateSave]
  );

  const handleHireOfficeNpc = useCallback(
    (candidateId: string, officeId: string, companyId: string | null): { ok: boolean; msg: string } => {
      const cand = OFFICE_NPC_CANDIDATES.find((c) => c.id === candidateId);
      const office = (saveData.leasedOffices || []).find((o) => o.officeId === officeId);
      if (!cand || !office) {
        return { ok: false, msg: 'Lease the office space first before hiring NPC staff.' };
      }
      const employees = saveData.officeEmployees || [];
      const inOffice = employees.filter((e) => e.officeId === officeId);
      if (inOffice.length >= office.deskCapacity) {
        return { ok: false, msg: `${office.name} is at full ${office.deskCapacity}-desk capacity!` };
      }
      if (employees.some((e) => e.candidateId === candidateId)) {
        return { ok: false, msg: `${cand.name} is already on your corporate payroll!` };
      }
      if (bankBalanceNaira < cand.dailySalaryNaira) {
        return { ok: false, msg: `Need at least 1 day salary (₦${cand.dailySalaryNaira.toLocaleString()}) in Bank to onboard ${cand.name}.` };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const newEmp: OfficeNpcEmployeeRecord = {
        id: `emp-${cand.id}-${Date.now()}`,
        candidateId: cand.id,
        name: cand.name,
        role: cand.role,
        avatar: cand.avatar,
        specialty: cand.specialty,
        officeId,
        companyId,
        dailySalaryNaira: cand.dailySalaryNaira,
        dailyRevenueBoostNaira: cand.dailyRevenueBoostNaira,
        dailyWashBonusUsd: cand.dailyWashBonusUsd,
        hiredDay: currentDay,
        lastPaidDay: currentDay,
        morale: 100,
      };
      const nextBank = bankBalanceNaira - cand.dailySalaryNaira;
      updateSave({
        officeEmployees: [...employees, newEmp],
        bankBalanceNaira: nextBank,
      });
      setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      soundEngine.playUpgradeChime();
      const msg = `Hired ${cand.name} (${cand.role}) to ${office.name}! Adds +₦${cand.dailyRevenueBoostNaira.toLocaleString()}/day productivity.`;
      addFeedMessage(`👩🏾‍💼 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.leasedOffices, saveData.officeEmployees, saveData.dayNumber, bankBalanceNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleManageOfficeNpc = useCallback(
    (
      employeeId: string,
      action: 'FIRE' | 'ASSIGN',
      officeId?: string,
      companyId?: string | null
    ): { ok: boolean; msg: string } => {
      const employees = saveData.officeEmployees || [];
      if (action === 'FIRE') {
        const target = employees.find((e) => e.id === employeeId);
        updateSave({ officeEmployees: employees.filter((e) => e.id !== employeeId) });
        return { ok: true, msg: target ? `Released ${target.name} from payroll.` : 'Employee removed.' };
      }
      const next = employees.map((e) =>
        e.id === employeeId
          ? {
              ...e,
              ...(officeId ? { officeId } : {}),
              ...(companyId !== undefined ? { companyId } : {}),
            }
          : e
      );
      updateSave({ officeEmployees: next });
      return { ok: true, msg: 'Updated staff office/company assignment.' };
    },
    [saveData.officeEmployees, updateSave]
  );

  const handleRunAgencyBusinessSale = useCallback(
    (
      businessId: string,
      businessName: string,
      baseSaleNaira: number,
      useStolenBtcWash: boolean
    ): { ok: boolean; msg: string } => {
      const leased = saveData.leasedOffices || [];
      if (leased.length === 0) {
        return {
          ok: false,
          msg: 'Rent an Office first before operating sales or washing funds for this business!',
        };
      }
      const staff = saveData.officeEmployees || [];
      if (staff.length === 0) {
        return {
          ok: false,
          msg: 'Hire at least 1 NPC staff member in MyBiz first — NPCs execute sales & fund washing!',
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthKey = getRamazonMonthKey(currentDay);
      const allWashes = { ...(saveData.businessMonthlyWashes || {}) };
      const existingRec = allWashes[businessId];
      const usedWashes = existingRec && existingRec.monthKey === monthKey ? existingRec.count : 0;

      const stockCost = Math.round(Math.max(15_000, baseSaleNaira * 0.45));
      if (bankBalanceNaira < stockCost) {
        return {
          ok: false,
          msg: `Need ₦${stockCost.toLocaleString()} in clean Bank to fulfill inventory & staff dispatch — clean money is required to wash funds!`,
        };
      }

      const adBoost = getBusinessWeeklyAdBoost(saveData.businessWeeklyAds, businessId, currentDay, 'AGENCY_BIZ');
      const retailSale = Math.round(Math.max(35_000, baseSaleNaira * 1.15 * adBoost.salesMultiplier));
      let washedUsd = 0;
      let washedNaira = 0;
      let nextBtc = saveData.laptopBtcBalance ?? 0;
      let nextDirtyFunds = saveData.dirtyFundsNaira ?? 0;
      let traceAdded = 0;

      if (useStolenBtcWash) {
        if (usedWashes >= CBC_MONTHLY_WASH_LIMIT) {
          return {
            ok: false,
            msg: `${businessName} hit its monthly wash limit (${CBC_MONTHLY_WASH_LIMIT}/${CBC_MONTHLY_WASH_LIMIT} this month)!`,
          };
        }
        const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
        const minWashNaira = Math.round(20 * liveRate);
        const availBtcUsd = btcToUsd(nextBtc);
        if (nextDirtyFunds < minWashNaira && availBtcUsd < 20) {
          return { ok: false, msg: 'No Dirty Vault cash or stolen Laptop BTC available for NPCs to wash through clean-capital invoices!' };
        }
        const staffWashBonus = staff.reduce((s, e) => s + e.dailyWashBonusUsd, 0);
        const capUsd = 900 + staffWashBonus;
        let washedFromDirtyUsd = 0;
        let washedFromDirtyNaira = 0;
        if (nextDirtyFunds >= minWashNaira) {
          const capNaira = Math.round(capUsd * liveRate);
          const dirtyTaken = Math.min(nextDirtyFunds, capNaira);
          nextDirtyFunds = Math.max(0, nextDirtyFunds - dirtyTaken);
          washedFromDirtyUsd = Math.round(dirtyTaken / liveRate);
          washedFromDirtyNaira = Math.round(dirtyTaken * 0.92);
        }
        const remCapUsd = Math.max(0, capUsd - washedFromDirtyUsd);
        let washedFromBtcUsd = 0;
        let washedFromBtcNaira = 0;
        if (remCapUsd >= 20 && btcToUsd(nextBtc) >= 20) {
          washedFromBtcUsd = Math.round(Math.min(btcToUsd(nextBtc), remCapUsd));
          const btcUsed = Math.min(nextBtc, usdToBtc(washedFromBtcUsd));
          nextBtc = Number(Math.max(0, nextBtc - btcUsed).toFixed(6));
          washedFromBtcNaira = Math.round(washedFromBtcUsd * 0.92 * liveRate);
        }
        washedUsd = washedFromDirtyUsd + washedFromBtcUsd;
        washedNaira = washedFromDirtyNaira + washedFromBtcNaira;
        traceAdded = 2;
        allWashes[businessId] = { monthKey, count: usedWashes + 1 };
      }

      const netProfit = retailSale - stockCost;
      const totalCredit = netProfit + washedNaira;
      const nextBank = bankBalanceNaira + totalCredit;
      const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceAdded);
      const leadNpc = staff[0]?.name || 'Office Staff';
      const logEntry: FinanceLogEntry = {
        id: `fin-biz-sale-${Date.now()}`,
        title: `${businessName} (${leadNpc}): Sale Profit +₦${netProfit.toLocaleString()}${
          washedUsd > 0 ? ` + $${washedUsd.toLocaleString()} Washed (${usedWashes + 1}/${CBC_MONTHLY_WASH_LIMIT})` : ''
        }`,
        amount: totalCredit,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        bankBalanceNaira: nextBank,
        laptopBtcBalance: nextBtc,
        dirtyFundsNaira: nextDirtyFunds,
        efccTraceMeter: nextTrace,
        businessMonthlyWashes: allWashes,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg =
        washedUsd > 0
          ? `${leadNpc} closed sale at ${businessName} (+₦${netProfit.toLocaleString()} profit) & washed $${washedUsd.toLocaleString()} (${usedWashes + 1}/${CBC_MONTHLY_WASH_LIMIT} this mo) ➔ +₦${totalCredit.toLocaleString()} clean to Bank!`
          : `${leadNpc} closed sale at ${businessName} ➔ +₦${netProfit.toLocaleString()} net profit credited to Bank!`;
      addFeedMessage(`🏪 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.leasedOffices,
      saveData.officeEmployees,
      saveData.dayNumber,
      saveData.businessMonthlyWashes,
      saveData.businessWeeklyAds,
      saveData.laptopBtcBalance,
      saveData.dirtyFundsNaira,
      saveData.naijaVest,
      saveData.efccTraceMeter,
      saveData.financeLogs,
      bankBalanceNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleAcquireIslandDealership = useCallback(
    (mode: 'BUY' | 'RENT', payFrom: 'BANK' | 'WALLET'): { ok: boolean; msg: string } => {
      const cur = saveData.islandDealership;
      if (cur && cur.ownership === 'OWNED') {
        return { ok: false, msg: 'You already own the Island Car Dealership lot outright!' };
      }
      if (mode === 'RENT' && cur && cur.ownership === 'RENTED') {
        return { ok: false, msg: 'You already hold an active ₦3M/month Island Dealership lease!' };
      }
      const price =
        mode === 'BUY'
          ? ISLAND_CAR_DEALERSHIP_CONFIG.buyPriceNaira
          : ISLAND_CAR_DEALERSHIP_CONFIG.monthlyRentNaira;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < price) {
        return {
          ok: false,
          msg: `Need ₦${price.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'} to ${
            mode === 'BUY' ? 'buy the Island Dealership lot' : 'rent Island Dealership (₦3M/mo)'
          }!`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - price : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - price : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const acctNum =
        cur?.companyBankAccountNumber ||
        `30${String(Math.floor(10000000 + Math.random() * 89999999))}`;
      const nextDealer: IslandDealershipState = {
        ownership: mode === 'BUY' ? 'OWNED' : 'RENTED',
        name: cur?.name || ISLAND_CAR_DEALERSHIP_CONFIG.defaultName,
        companyBankAccountNumber: acctNum,
        acquiredDay: cur?.acquiredDay ?? currentDay,
        nextRentDueDay: mode === 'RENT' ? currentDay + ISLAND_CAR_DEALERSHIP_CONFIG.rentCycleDays : undefined,
        companyBankBalanceNaira: cur?.companyBankBalanceNaira ?? 0,
        lotStock: cur?.lotStock || [],
        npcImportOrders: cur?.npcImportOrders || [],
        totalSalesCount: cur?.totalSalesCount ?? 0,
        totalRevenueNaira: cur?.totalRevenueNaira ?? 0,
        lastNpcSpawnDay: currentDay,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-vi-dealer-${Date.now()}`,
        title: `Island Dealership (${mode === 'BUY' ? '₦300M Lot Purchase' : '₦3M/mo Showroom Lease'})`,
        amount: price,
        kind: 'DEBIT',
        category: mode === 'BUY' ? 'BUSINESS' : 'RENT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        islandDealership: nextDealer,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      soundEngine.playUpgradeChime();
      const msg =
        mode === 'BUY'
          ? `Bought ${nextDealer.name} showroom lot outright for ₦300,000,000! Corporate Acct ${acctNum} active.`
          : `Opened ${nextDealer.name} on ₦3,000,000/month lease! Corporate Acct ${acctNum} active.`;
      addFeedMessage(`🏢🚘 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.islandDealership,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleStockIslandDealership = useCallback(
    (
      sourceType: 'PORT' | 'IMPORTED_UNIT' | 'OWNED',
      sourceId: string,
      askingPriceNaira?: number
    ): { ok: boolean; msg: string } => {
      const dealer = saveData.islandDealership;
      if (!dealer || dealer.ownership === 'NONE') {
        return { ok: false, msg: 'Buy or rent the Island Car Dealership first!' };
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;

      if (sourceType === 'PORT') {
        const stored = saveData.portStoredVehicles || [];
        const pv = stored.find((p) => p.id === sourceId);
        if (!pv) return { ok: false, msg: 'Port vehicle not found.' };
        const spec = DEALERSHIP_VEHICLE_MAP[pv.vehicleId];
        const preset = BUS_PRESETS[pv.vehicleId] || BUS_PRESETS.COROLLA_2007;
        const val = computeImportedUnitResaleValuation({
          vehicleId: pv.vehicleId,
          costPaidNaira: pv.costPaidNaira,
          clearingFeeNaira: pv.clearingFeeNaira,
          isAccidented: pv.isAccidented,
          damagedParts: pv.damagedParts,
        });
        const bounds = getIslandLotAskingPriceBounds(
          pv.vehicleId,
          pv.isAccidented ? 'ACCIDENTED' : 'CLEAN',
          pv.costPaidNaira + pv.clearingFeeNaira
        );
        const price = Math.max(
          bounds.minNaira,
          Math.min(bounds.maxNaira, Math.round(askingPriceNaira || val.resalePriceNaira))
        );
        const lotCar: DealershipLotVehicle = {
          id: `lot-${pv.vehicleId}-${Date.now()}`,
          vehicleId: pv.vehicleId,
          title: pv.title,
          vehicleName: spec?.name || preset.name || pv.title,
          source: 'IMPORTED',
          mileageKm: pv.mileageKm,
          conditionLabel: pv.isAccidented ? 'ACCIDENTED' : 'CLEAN',
          isAccidented: pv.isAccidented,
          costBasisNaira: pv.costPaidNaira + pv.clearingFeeNaira,
          askingPriceNaira: price,
          listedDay: currentDay,
          specs: {
            topSpeedKmh: pv.specs?.topSpeedKmh ?? spec?.speed ?? 120,
            capacity: pv.specs?.capacity ?? spec?.capacity ?? 4,
            hasAC: Boolean(pv.specs?.hasAC ?? spec?.hasAC),
            category: pv.specs?.category ?? spec?.category ?? 'CAR',
            isElectric: Boolean(pv.specs?.isElectric ?? spec?.isElectric),
          },
        };
        updateSave({
          portStoredVehicles: stored.filter((p) => p.id !== sourceId),
          islandDealership: { ...dealer, lotStock: [lotCar, ...dealer.lotStock] },
        });
        const msg = `Listed imported ${lotCar.vehicleName} (${lotCar.mileageKm.toLocaleString()} km) at ₦${price.toLocaleString()}!`;
        addFeedMessage(`🚘 ${msg}`);
        return { ok: true, msg };
      }

      if (sourceType === 'IMPORTED_UNIT') {
        const units = saveData.importedResaleUnits || [];
        const unit = units.find((u) => u.id === sourceId);
        if (!unit) return { ok: false, msg: 'Imported resale unit not found.' };
        const spec = DEALERSHIP_VEHICLE_MAP[unit.vehicleId];
        const preset = BUS_PRESETS[unit.vehicleId] || BUS_PRESETS.COROLLA_2007;
        const bounds = getIslandLotAskingPriceBounds(
          unit.vehicleId,
          unit.isAccidented ? 'ACCIDENTED' : 'CLEAN',
          unit.costPaidNaira + unit.clearingFeeNaira
        );
        const price = Math.max(
          bounds.minNaira,
          Math.min(bounds.maxNaira, Math.round(askingPriceNaira || unit.resaleValueNaira))
        );
        const lotCar: DealershipLotVehicle = {
          id: `lot-${unit.vehicleId}-${Date.now()}`,
          vehicleId: unit.vehicleId,
          title: unit.title,
          vehicleName: spec?.name || preset.name || unit.title,
          source: 'IMPORTED',
          mileageKm: Math.round(22_000 + Math.random() * 48_000),
          conditionLabel: unit.isAccidented ? 'ACCIDENTED' : 'CLEAN',
          isAccidented: Boolean(unit.isAccidented),
          costBasisNaira: unit.costPaidNaira + unit.clearingFeeNaira,
          askingPriceNaira: price,
          listedDay: currentDay,
          specs: {
            topSpeedKmh: spec?.speed ?? preset.maxSpeed ?? 120,
            capacity: spec?.capacity ?? preset.capacity ?? 4,
            hasAC: Boolean(spec?.hasAC ?? preset.hasAC),
            category: spec?.category ?? 'CAR',
            isElectric: Boolean(spec?.isElectric),
          },
        };
        updateSave({
          importedResaleUnits: units.filter((u) => u.id !== sourceId),
          islandDealership: { ...dealer, lotStock: [lotCar, ...dealer.lotStock] },
        });
        const msg = `Moved ${lotCar.vehicleName} to Island Dealership showroom at ₦${price.toLocaleString()}!`;
        addFeedMessage(`🚘 ${msg}`);
        return { ok: true, msg };
      }

      const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
      const vId = sourceId as BusModelId;
      if (!owned.includes(vId)) {
        return { ok: false, msg: 'You do not own this vehicle.' };
      }
      if (owned.length <= 1) {
        return { ok: false, msg: 'Keep at least 1 vehicle to drive around Lagos!' };
      }
      if (hiredContracts.some((c) => c.vehicleId === vId)) {
        return { ok: false, msg: 'Recall this vehicle from OutDrive driver before listing it in your showroom.' };
      }
      const maint = (saveData.vehicleMaintenance || {})[vId];
      const spec = DEALERSHIP_VEHICLE_MAP[vId];
      const preset = BUS_PRESETS[vId] || BUS_PRESETS.COROLLA_2007;
      const defaultAsking = Math.round(((spec?.price || 3_000_000) * (maint?.isAccidented ? 0.55 : maint?.wasRestoredAccidented ? 1.08 : 0.92)) / 10_000) * 10_000;
      const condLabel = maint?.isAccidented ? 'ACCIDENTED' : maint?.wasRestoredAccidented ? 'RESTORED' : 'CLEAN';
      const costBasis = maint?.acquiredCostNaira || spec?.price || 2_000_000;
      const bounds = getIslandLotAskingPriceBounds(vId, condLabel, costBasis);
      const price = Math.max(
        bounds.minNaira,
        Math.min(bounds.maxNaira, Math.round(askingPriceNaira || defaultAsking))
      );
      const nextOwned = owned.filter((id) => id !== vId) as BusModelId[];
      const nextMaint = { ...(saveData.vehicleMaintenance || {}) };
      delete nextMaint[vId];
      const nextGarage = { ...(saveData.garageStoredVehicles || {}) };
      Object.keys(nextGarage).forEach((gid) => {
        if (nextGarage[gid] === vId) nextGarage[gid] = null;
      });
      const lotCar: DealershipLotVehicle = {
        id: `lot-own-${vId}-${Date.now()}`,
        vehicleId: vId,
        title: spec?.name || preset.name || vId,
        vehicleName: spec?.name || preset.name || vId,
        source: 'BOUGHT',
        mileageKm: Math.round(maint?.mileageKm ?? 0),
        conditionLabel: maint?.isAccidented ? 'ACCIDENTED' : maint?.wasRestoredAccidented ? 'RESTORED' : 'CLEAN',
        isAccidented: Boolean(maint?.isAccidented),
        wasRestoredAccidented: Boolean(maint?.wasRestoredAccidented),
        costBasisNaira: maint?.acquiredCostNaira || spec?.price || 2_000_000,
        askingPriceNaira: price,
        listedDay: currentDay,
        specs: {
          topSpeedKmh: spec?.speed ?? preset.maxSpeed ?? 120,
          capacity: spec?.capacity ?? preset.capacity ?? 4,
          hasAC: Boolean(spec?.hasAC ?? preset.hasAC),
          category: spec?.category ?? 'CAR',
          isElectric: Boolean(spec?.isElectric),
        },
      };
      const listingEquipped = (saveData.selectedBusId || gameStateRef.current.bus.id) === vId;
      const fallbackId = nextOwned[0];
      updateSave({
        ownedVehicles: nextOwned,
        vehicleMaintenance: nextMaint,
        garageStoredVehicles: nextGarage,
        ...(listingEquipped ? { selectedBusId: fallbackId, busDurability: 100 } : {}),
        islandDealership: { ...dealer, lotStock: [lotCar, ...dealer.lotStock] },
      });
      if (listingEquipped) {
        const baseBus = BUS_PRESETS[fallbackId] || BUS_PRESETS.KEKE_NAPEP;
        const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(baseBus));
        clonedBus.id = fallbackId;
        clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
        clonedBus.durability = 100;
        clonedBus.passengers = [];
        const isKeke = isThreeWheelerId(fallbackId) || clonedBus.capacity <= 4;
        setGameState((prev) => ({
          ...prev,
          bus: clonedBus,
          conductor: {
            ...prev.conductor,
            hasConductor: !isKeke,
            name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
            nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
          },
        }));
      }
      const msg = `Listed ${lotCar.vehicleName} (${lotCar.mileageKm.toLocaleString()} km · ${lotCar.conditionLabel}) on showroom lot for ₦${price.toLocaleString()}!`;
      addFeedMessage(`🚘 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.islandDealership,
      saveData.dayNumber,
      saveData.portStoredVehicles,
      saveData.importedResaleUnits,
      saveData.ownedVehicles,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.selectedBusId,
      saveData.busUpgrades,
      hiredContracts,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleUpdateLotAskingPrice = useCallback(
    (lotId: string, nextPriceNaira: number) => {
      const dealer = saveData.islandDealership;
      if (!dealer) return;
      updateSave({
        islandDealership: {
          ...dealer,
          lotStock: dealer.lotStock.map((c) => {
            if (c.id !== lotId) return c;
            const bounds = getIslandLotAskingPriceBounds(c.vehicleId, c.conditionLabel, c.costBasisNaira);
            const clean = Math.max(
              bounds.minNaira,
              Math.min(bounds.maxNaira, Math.round(nextPriceNaira))
            );
            return { ...c, askingPriceNaira: clean };
          }),
        },
      });
    },
    [saveData.islandDealership, updateSave]
  );

  const handleSellLotVehicle = useCallback(
    (
      lotId: string,
      payoutTarget: 'COMPANY_BANK' | 'BANK' | 'WALLET'
    ): { ok: boolean; msg: string } => {
      if ((saveData.officeEmployees || []).length === 0) {
        const msg = 'Hire at least 1 NPC staff member in Phone → MyBiz first — only your NPC staff can sell cars!';
        addFeedMessage(`👔 ${msg}`);
        return { ok: false, msg };
      }
      const dealer = saveData.islandDealership;
      if (!dealer || dealer.ownership === 'NONE') {
        return { ok: false, msg: 'Island Dealership not active.' };
      }
      const car = dealer.lotStock.find((c) => c.id === lotId);
      if (!car) return { ok: false, msg: 'Vehicle not on showroom lot.' };
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const adBoost = getBusinessWeeklyAdBoost(saveData.businessWeeklyAds, 'island_dealership', currentDay, 'ISLAND_DEALERSHIP');
      const bounds = getIslandLotAskingPriceBounds(car.vehicleId, car.conditionLabel, car.costBasisNaira);
      const clampedAsking = Math.max(
        bounds.minNaira,
        Math.min(bounds.maxNaira, Math.round(car.askingPriceNaira))
      );
      const salePrice = Math.round((clampedAsking * Math.min(1.25, adBoost.salesMultiplier)) / 10_000) * 10_000;
      let nextCompanyBal = dealer.companyBankBalanceNaira;
      let nextBank = bankBalanceNaira;
      let nextWallet = walletNaira;
      if (payoutTarget === 'COMPANY_BANK') nextCompanyBal += salePrice;
      else if (payoutTarget === 'BANK') nextBank += salePrice;
      else nextWallet += salePrice;

      const nextDealer: IslandDealershipState = {
        ...dealer,
        companyBankBalanceNaira: nextCompanyBal,
        lotStock: dealer.lotStock.filter((c) => c.id !== lotId),
        totalSalesCount: dealer.totalSalesCount + 1,
        totalRevenueNaira: dealer.totalRevenueNaira + salePrice,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-lotsell-${Date.now()}`,
        title: `${dealer.name} Sale: ${car.vehicleName} (${car.mileageKm.toLocaleString()} km)`,
        amount: salePrice,
        kind: 'CREDIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextTaxRecords = addBusinessTaxRevenue(saveData.businessTaxRecords, currentDay, salePrice);
      updateSave({
        islandDealership: nextDealer,
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        businessTaxRecords: nextTaxRecords,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const destLabel =
        payoutTarget === 'COMPANY_BANK'
          ? `${dealer.name} Company Bank`
          : payoutTarget === 'BANK'
            ? 'Personal Bank'
            : 'Cash Wallet';
      const msg = `Sold ${car.vehicleName} (${car.mileageKm.toLocaleString()} km) for +₦${salePrice.toLocaleString()} ➔ ${destLabel}!`;
      addFeedMessage(`🚘💵 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.islandDealership,
      saveData.officeEmployees,
      saveData.dayNumber,
      saveData.businessWeeklyAds,
      saveData.businessTaxRecords,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleWithdrawDealershipBank = useCallback(
    (amountNaira: number): { ok: boolean; msg: string } => {
      const dealer = saveData.islandDealership;
      if (!dealer || dealer.ownership === 'NONE') {
        return { ok: false, msg: 'Island Dealership not active.' };
      }
      const amt = Math.min(dealer.companyBankBalanceNaira, Math.max(0, Math.round(amountNaira)));
      if (amt <= 0) return { ok: false, msg: 'No funds in Dealership Company Bank Account.' };
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const nextDealer: IslandDealershipState = {
        ...dealer,
        companyBankBalanceNaira: dealer.companyBankBalanceNaira - amt,
      };
      const nextBank = bankBalanceNaira + amt;
      const logEntry: FinanceLogEntry = {
        id: `fin-vi-withdraw-${Date.now()}`,
        title: `Dividend from ${dealer.name} (${dealer.companyBankAccountNumber})`,
        amount: amt,
        kind: 'CREDIT',
        category: 'BANK',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        islandDealership: nextDealer,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Transferred ₦${amt.toLocaleString()} from ${dealer.name} Account to Personal Bank!`;
      addFeedMessage(`🏦 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.islandDealership, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, updateSave, addFeedMessage]
  );

  const handleNegotiateNpcOrder = useCallback(
    (
      orderId: string,
      action: 'COUNTER_5' | 'COUNTER_10' | 'TOGGLE_UPSELL' | 'ACCEPT' | 'REJECT' | 'DELIVER',
      upsellId?: string
    ): { ok: boolean; msg: string } => {
      const dealer = saveData.islandDealership;
      if (!dealer || dealer.ownership === 'NONE') {
        return { ok: false, msg: 'Island Dealership not active.' };
      }
      const ord = dealer.npcImportOrders.find((o) => o.id === orderId);
      if (!ord) return { ok: false, msg: 'NPC import order not found.' };
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;

      if (action === 'REJECT') {
        updateSave({
          islandDealership: {
            ...dealer,
            npcImportOrders: dealer.npcImportOrders.map((o) =>
              o.id === orderId ? { ...o, status: 'WALKED_AWAY' as const } : o
            ),
          },
        });
        return { ok: true, msg: `Declined ${ord.buyerName}'s order.` };
      }

      if (action === 'COUNTER_5' || action === 'COUNTER_10') {
        if (ord.status !== 'NEGOTIATING') return { ok: false, msg: 'Negotiation already closed.' };
        const pct = action === 'COUNTER_10' ? 1.1 : 1.05;
        const patDrop = action === 'COUNTER_10' ? 28 : 15;
        const nextOffer = Math.round((ord.currentOfferNaira * pct) / 25_000) * 25_000;
        const nextPatience = Math.max(0, ord.patience - patDrop);
        const pushedTooFar = nextOffer > ord.maxAcceptableOfferNaira || nextPatience <= 0;
        const updated: NpcCarImportOrder = pushedTooFar
          ? { ...ord, patience: 0, status: 'WALKED_AWAY' }
          : { ...ord, currentOfferNaira: nextOffer, patience: nextPatience };
        updateSave({
          islandDealership: {
            ...dealer,
            npcImportOrders: dealer.npcImportOrders.map((o) => (o.id === orderId ? updated : o)),
          },
        });
        const msg = pushedTooFar
          ? `${ord.buyerName} thought ₦${nextOffer.toLocaleString()} was too greedy and walked out!`
          : `${ord.buyerName} agreed to bump base offer to ₦${nextOffer.toLocaleString()} (Patience ${nextPatience}%).`;
        addFeedMessage(pushedTooFar ? `🚶 ${msg}` : `🤝 ${msg}`);
        return { ok: !pushedTooFar, msg };
      }

      if (action === 'TOGGLE_UPSELL' && upsellId) {
        if (ord.status !== 'NEGOTIATING') return { ok: false, msg: 'Negotiation already closed.' };
        const opt = DEALERSHIP_UPSELL_OPTIONS.find((u) => u.id === upsellId);
        if (!opt) return { ok: false, msg: 'Unknown upsell package.' };
        const exists = ord.upsells.some((u) => u.id === upsellId);
        if (exists) {
          const nextUpsells = ord.upsells.filter((u) => u.id !== upsellId);
          updateSave({
            islandDealership: {
              ...dealer,
              npcImportOrders: dealer.npcImportOrders.map((o) =>
                o.id === orderId ? { ...o, upsells: nextUpsells } : o
              ),
            },
          });
          return { ok: true, msg: `Removed ${opt.label} upsell.` };
        }
        const nextPatience = ord.patience - opt.patienceCost;
        const overMaxUpsells = ord.upsells.length >= ord.maxUpsellsCount;
        if (overMaxUpsells || nextPatience <= 0) {
          updateSave({
            islandDealership: {
              ...dealer,
              npcImportOrders: dealer.npcImportOrders.map((o) =>
                o.id === orderId ? { ...o, patience: 0, status: 'WALKED_AWAY' as const } : o
              ),
            },
          });
          const msg = `Pushed ${opt.label} too hard — ${ord.buyerName} lost patience and walked away!`;
          addFeedMessage(`🚶 ${msg}`);
          return { ok: false, msg };
        }
        const nextUpsells = [...ord.upsells, { id: opt.id, label: opt.label, priceNaira: opt.priceNaira }];
        updateSave({
          islandDealership: {
            ...dealer,
            npcImportOrders: dealer.npcImportOrders.map((o) =>
              o.id === orderId ? { ...o, upsells: nextUpsells, patience: nextPatience } : o
            ),
          },
        });
        return {
          ok: true,
          msg: `Upsold ${opt.label} (+₦${opt.priceNaira.toLocaleString()}) · Patience ${nextPatience}%.`,
        };
      }

      if (action === 'ACCEPT') {
        if (ord.status !== 'NEGOTIATING') return { ok: false, msg: 'Order is no longer open.' };
        const totalUpsells = ord.upsells.reduce((s, u) => s + u.priceNaira, 0);
        const totalDeal = ord.currentOfferNaira + totalUpsells;
        const deadlineDay = currentDay + ISLAND_CAR_DEALERSHIP_CONFIG.npcImportDeadlineDays;
        const updatedOrd: NpcCarImportOrder = {
          ...ord,
          status: 'ACTIVE_CONTRACT',
          acceptedDay: currentDay,
          deadlineDay,
          paidToCompanyAccountNaira: totalDeal,
        };
        const nextDealer: IslandDealershipState = {
          ...dealer,
          companyBankBalanceNaira: dealer.companyBankBalanceNaira + totalDeal,
          totalRevenueNaira: dealer.totalRevenueNaira + totalDeal,
          npcImportOrders: dealer.npcImportOrders.map((o) => (o.id === orderId ? updatedOrd : o)),
        };
        const logEntry: FinanceLogEntry = {
          id: `fin-npc-wire-${Date.now()}`,
          title: `NPC Import Wire (${ord.buyerName}): ${ord.vehicleName}`,
          amount: totalDeal,
          kind: 'CREDIT',
          category: 'VEHICLE',
          time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
          dayNumber: currentDay,
        };
        const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
        const nextTaxRecords = addBusinessTaxRevenue(saveData.businessTaxRecords, currentDay, totalDeal);
        updateSave({
          islandDealership: nextDealer,
          businessTaxRecords: nextTaxRecords,
          financeLogs: nextLogs,
        });
        setGameState((prev) => ({ ...prev, financeLogs: nextLogs }));
        soundEngine.playBankTellerStamp();
        soundEngine.playCoin();
        const msg = `${ord.buyerName} wired +₦${totalDeal.toLocaleString()} to ${dealer.name} Company Account! Deliver ${ord.vehicleName} within 1 month (by Day ${deadlineDay}).`;
        addFeedMessage(`💳🤝 ${msg}`);
        return { ok: true, msg };
      }

      if (action === 'DELIVER') {
        if (ord.status !== 'ACTIVE_CONTRACT') return { ok: false, msg: 'Contract is not active.' };
        const lotCar = dealer.lotStock.find(
          (c) => c.vehicleId === ord.vehicleId && c.conditionLabel !== 'ACCIDENTED'
        );
        const portCar = !lotCar
          ? (saveData.portStoredVehicles || []).find(
              (p) => p.vehicleId === ord.vehicleId && !p.isAccidented
            )
          : undefined;
        const resaleCar =
          !lotCar && !portCar
            ? (saveData.importedResaleUnits || []).find(
                (u) => u.vehicleId === ord.vehicleId && !u.isAccidented
              )
            : undefined;
        const ownedList = saveData.ownedVehicles || ['KEKE_NAPEP'];
        const ownedClean =
          !lotCar &&
          !portCar &&
          !resaleCar &&
          ownedList.includes(ord.vehicleId) &&
          !(saveData.vehicleMaintenance || {})[ord.vehicleId]?.isAccidented;

        if (!lotCar && !portCar && !resaleCar && !ownedClean) {
          return {
            ok: false,
            msg: `You need a clean (non-accidented) ${ord.vehicleName} in your Showroom Lot, Apapa Port, or Fleet to deliver!`,
          };
        }

        let nextLot = dealer.lotStock;
        let nextPort = saveData.portStoredVehicles || [];
        let nextResale = saveData.importedResaleUnits || [];
        let nextOwned = ownedList;
        let nextMaint = { ...(saveData.vehicleMaintenance || {}) };
        let nextGarage = { ...(saveData.garageStoredVehicles || {}) };
        let swappedEquipped = false;
        let fallbackId: BusModelId = nextOwned[0] || 'KEKE_NAPEP';

        if (lotCar) {
          nextLot = dealer.lotStock.filter((c) => c.id !== lotCar.id);
        } else if (portCar) {
          nextPort = nextPort.filter((p) => p.id !== portCar.id);
        } else if (resaleCar) {
          nextResale = nextResale.filter((u) => u.id !== resaleCar.id);
        } else if (ownedClean) {
          if (ownedList.length <= 1) {
            nextOwned = ['KEKE_NAPEP'];
          } else {
            nextOwned = ownedList.filter((id) => id !== ord.vehicleId) as BusModelId[];
          }
          fallbackId = nextOwned[0];
          delete nextMaint[ord.vehicleId];
          Object.keys(nextGarage).forEach((gid) => {
            if (nextGarage[gid] === ord.vehicleId) nextGarage[gid] = null;
          });
          swappedEquipped = (saveData.selectedBusId || gameStateRef.current.bus.id) === ord.vehicleId;
        }

        const nextDealer: IslandDealershipState = {
          ...dealer,
          lotStock: nextLot,
          totalSalesCount: dealer.totalSalesCount + 1,
          npcImportOrders: dealer.npcImportOrders.map((o) =>
            o.id === orderId ? { ...o, status: 'COMPLETED' as const } : o
          ),
        };
        updateSave({
          islandDealership: nextDealer,
          portStoredVehicles: nextPort,
          importedResaleUnits: nextResale,
          ownedVehicles: nextOwned,
          vehicleMaintenance: nextMaint,
          garageStoredVehicles: nextGarage,
          ...(swappedEquipped ? { selectedBusId: fallbackId, busDurability: 100 } : {}),
        });
        if (swappedEquipped) {
          const baseBus = BUS_PRESETS[fallbackId] || BUS_PRESETS.KEKE_NAPEP;
          const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(baseBus));
          clonedBus.id = fallbackId;
          clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
          clonedBus.durability = 100;
          clonedBus.passengers = [];
          const isKeke = isThreeWheelerId(fallbackId) || clonedBus.capacity <= 4;
          setGameState((prev) => ({
            ...prev,
            bus: clonedBus,
            conductor: {
              ...prev.conductor,
              hasConductor: !isKeke,
              name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
              nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
            },
          }));
        }
        soundEngine.playUpgradeChime();
        const msg = `Delivered ${ord.vehicleName} to ${ord.buyerName} ahead of Day ${ord.deadlineDay} deadline!`;
        addFeedMessage(`🎉🚘 ${msg}`);
        return { ok: true, msg };
      }

      return { ok: false, msg: 'Unsupported action.' };
    },
    [
      saveData.islandDealership,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.portStoredVehicles,
      saveData.importedResaleUnits,
      saveData.ownedVehicles,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.selectedBusId,
      saveData.busUpgrades,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleLaunchBusinessWeeklyAd = useCallback(
    (
      businessId: string,
      businessName: string,
      businessType: BusinessAdTargetType,
      packageId: string,
      payFrom: 'BANK' | 'WALLET'
    ): { ok: boolean; msg: string } => {
      const pkg = WEEKLY_BUSINESS_AD_PACKAGES.find((p) => p.id === packageId);
      if (!pkg) return { ok: false, msg: 'Ad package not found.' };
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const existing = (saveData.businessWeeklyAds || []).find(
        (a) => a.businessId === businessId && a.channel === pkg.channel && currentDay < a.expiresDay
      );
      if (existing) {
        return {
          ok: false,
          msg: `${businessName} already has an active ${pkg.channel} campaign until Day ${existing.expiresDay}!`,
        };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < pkg.weeklyCostNaira) {
        return {
          ok: false,
          msg: `Need ₦${pkg.weeklyCostNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'} for ${pkg.name}.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - pkg.weeklyCostNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - pkg.weeklyCostNaira : bankBalanceNaira;
      const newAd: BusinessWeeklyAdCampaign = {
        id: `bizad-${businessId}-${Date.now()}`,
        businessId,
        businessName,
        businessType,
        channel: pkg.channel,
        packageId: pkg.id,
        packageName: pkg.name,
        weeklyCostNaira: pkg.weeklyCostNaira,
        salesBoostPercent: pkg.salesBoostPercent,
        dailyRevenueBonusNaira: pkg.dailyRevenueBonusNaira,
        startDay: currentDay,
        expiresDay: currentDay + 7,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-bizad-${Date.now()}`,
        title: `7-Day ${pkg.channel} Ad (${businessName}): ${pkg.name}`,
        amount: pkg.weeklyCostNaira,
        kind: 'DEBIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextAds = [
        newAd,
        ...(saveData.businessWeeklyAds || []).filter((a) => currentDay < a.expiresDay),
      ];
      updateSave({
        businessWeeklyAds: nextAds,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `Launched 7-day ${pkg.channel} campaign "${pkg.name}" for ${businessName} (+${pkg.salesBoostPercent}% sales & +₦${pkg.dailyRevenueBonusNaira.toLocaleString()}/day until Day ${newAd.expiresDay})!`;
      addFeedMessage(`📻🤳 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.dayNumber,
      saveData.businessWeeklyAds,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyImportLicense = useCallback(
    (payFrom: 'BANK' | 'WALLET' = 'BANK'): { ok: boolean; msg: string } => {
      if (saveData.hasImportLicense) {
        return { ok: false, msg: 'You already hold the Federal Import Agent License (Agent Price active)!' };
      }
      const fee = IMPORT_LICENSE_CONFIG.costNaira;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < fee) {
        return {
          ok: false,
          msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'} to register the Import Agent License.`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextWallet = payFrom === 'WALLET' ? walletNaira - fee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - fee : bankBalanceNaira;
      const nextCred = (saveData.streetCred ?? gameState.streetCred ?? 0) + 15;
      const logEntry: FinanceLogEntry = {
        id: `fin-import-license-${Date.now()}`,
        title: `${IMPORT_LICENSE_CONFIG.title} (₦200M Lifetime)`,
        amount: fee,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        hasImportLicense: true,
        importLicensePurchasedDay: currentDay,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      soundEngine.playUpgradeChime();
      const msg =
        'Federal Import Agent License issued! Agent Price active (-12% Cars/Parts/Goods/Ramazon USD & Customs Duty) + Apapa Freight Ships unlocked (₦950M / ₦2B / ₦5B)!';
      addFeedMessage(`📜🚢 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.hasImportLicense,
      saveData.dayNumber,
      saveData.streetCred,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      gameState.streetCred,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleOfferVehicleToNpcDealer = useCallback(
    (
      vehicleId: string,
      dealershipId: DealershipId,
      agreedPriceNaira: number,
      payoutTarget: 'BANK' | 'WALLET' = 'BANK'
    ): { ok: boolean; msg: string } => {
      if ((saveData.officeEmployees || []).length === 0) {
        const msg = 'Hire at least 1 NPC staff member in Phone → MyBiz first — only your NPC staff can sell cars!';
        addFeedMessage(`👔 ${msg}`);
        return { ok: false, msg };
      }
      const owned = saveData.ownedVehicles || ['KEKE_NAPEP'];
      if (!owned.includes(vehicleId as BusModelId)) {
        return { ok: false, msg: 'You do not own this vehicle.' };
      }
      if (owned.length <= 1) {
        return { ok: false, msg: 'Keep at least one vehicle in your fleet!' };
      }
      if (hiredContracts.some((c) => c.vehicleId === vehicleId)) {
        return { ok: false, msg: 'Recall this vehicle from OutDrive rental before selling to a dealership.' };
      }
      const showroom = DEALERSHIP_SHOWROOMS.find((s) => s.id === dealershipId);
      const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
      const vName = spec?.name || BUS_PRESETS[vehicleId]?.name || vehicleId;
      const maint = (saveData.vehicleMaintenance || {})[vehicleId];
      const valuation = computeVehicleResaleValuation(vehicleId, maint, {
        isRentedOut: false,
        totalOwnedCount: owned.length,
      });
      const maxAllowable = Math.max(250_000, Math.round(valuation.resalePriceNaira * 1.45));
      const salePrice = Math.min(maxAllowable, Math.max(100_000, Math.round(agreedPriceNaira)));
      const invested = maint?.acquiredCostNaira ?? (spec?.price || salePrice);
      const netProfit = salePrice - invested;

      const nextOwned = owned.filter((id) => id !== vehicleId) as BusModelId[];
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + salePrice : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + salePrice : bankBalanceNaira;

      const nextMaintMap = { ...(saveData.vehicleMaintenance || {}) };
      delete nextMaintMap[vehicleId];
      const nextGarageStored = { ...(saveData.garageStoredVehicles || {}) };
      (Object.keys(nextGarageStored) as string[]).forEach((gid) => {
        if (nextGarageStored[gid] === vehicleId) nextGarageStored[gid] = null;
      });

      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const sellLog: FinanceLogEntry = {
        id: `fin-npcdealer-${Date.now()}`,
        title: `Sold to ${showroom?.shortName || dealershipId}: ${vName}`,
        amount: salePrice,
        kind: 'CREDIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [sellLog, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const sellingEquipped = (saveData.selectedBusId || gameStateRef.current.bus.id) === vehicleId;
      const fallbackId = nextOwned[0];
      let nextBusUpdate: Partial<GameState> = {
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      };
      if (sellingEquipped) {
        const baseBus = BUS_PRESETS[fallbackId] || BUS_PRESETS.KEKE_NAPEP;
        const clonedBus: GameState['bus'] = JSON.parse(JSON.stringify(baseBus));
        clonedBus.id = fallbackId;
        clonedBus.upgrades = { ...clonedBus.upgrades, ...(saveData.busUpgrades || {}) };
        clonedBus.durability = 100;
        clonedBus.passengers = [];
        const isKekeFallback = isThreeWheelerId(fallbackId) || clonedBus.capacity <= 4;
        nextBusUpdate = {
          ...nextBusUpdate,
          bus: clonedBus,
          conductor: {
            ...gameStateRef.current.conductor,
            hasConductor: !isKekeFallback,
            name: isKekeFallback ? 'Solo Rider' : 'Rasaki Catch-It',
            nickname: isKekeFallback ? 'Owner-Rider' : 'Agbero Pro',
          },
        };
      }

      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ownedVehicles: nextOwned,
        ...(sellingEquipped ? { selectedBusId: fallbackId, busDurability: 100 } : {}),
        vehicleMaintenance: nextMaintMap,
        garageStoredVehicles: nextGarageStored,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, ...nextBusUpdate }));
      soundEngine.playCoin();
      const sign = netProfit >= 0 ? '+' : '-';
      const msg = `Sold ${vName} to ${showroom?.name || dealershipId} for ₦${salePrice.toLocaleString()} (${sign}₦${Math.abs(netProfit).toLocaleString()} net) into ${payoutTarget === 'BANK' ? 'Bank' : 'Wallet'}!`;
      addFeedMessage(`🤝💰 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.ownedVehicles,
      saveData.officeEmployees,
      saveData.vehicleMaintenance,
      saveData.garageStoredVehicles,
      saveData.selectedBusId,
      saveData.busUpgrades,
      saveData.dayNumber,
      saveData.financeLogs,
      hiredContracts,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleBuyFreightShip = useCallback(
    (
      tierId: FreightShipTierId,
      customName?: string,
      payFrom: 'BANK' | 'WALLET' = 'BANK'
    ): { ok: boolean; msg: string } => {
      if (!saveData.hasImportLicense) {
        return {
          ok: false,
          msg: 'Buy the ₦200M Federal Import Agent License (-12%) first to register freight ships at Apapa Port!',
        };
      }
      const spec = FREIGHT_SHIP_MAP[tierId];
      if (!spec) return { ok: false, msg: 'Unknown freight vessel class.' };
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.priceNaira) {
        return {
          ok: false,
          msg: `Need ₦${spec.priceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to acquire ${spec.name}!`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.priceNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.priceNaira : bankBalanceNaira;
      const cleanName = customName?.trim() || `${spec.name.split(' (')[0]} #${(saveData.ownedFreightShips || []).length + 1}`;
      const newShip: OwnedFreightShip = {
        id: `ship-${tierId}-${Date.now()}`,
        tierId,
        shipName: cleanName,
        containerCapacity: spec.containerCapacity,
        purchasePriceNaira: spec.priceNaira,
        purchasedDay: currentDay,
        totalVoyages: 0,
        totalContainersHauled: 0,
        totalProfitNaira: 0,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-buyship-${Date.now()}`,
        title: `Apapa Freight Ship Purchase: ${cleanName} (${spec.containerCapacity}c)`,
        amount: spec.priceNaira,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextCred = (saveData.streetCred ?? gameState.streetCred ?? 0) + 25;
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        ownedFreightShips: [newShip, ...(saveData.ownedFreightShips || [])],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      soundEngine.playUpgradeChime();
      const msg = `Commissioned ${cleanName} (${spec.containerCapacity} containers · ₦0 clearing fees on Apapa imports)!`;
      addFeedMessage(`🚢⚓ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.hasImportLicense,
      saveData.dayNumber,
      saveData.ownedFreightShips,
      saveData.financeLogs,
      saveData.streetCred,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      gameState.streetCred,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleLaunchFreightVoyage = useCallback(
    (params: {
      shipId: string;
      cargoType: 'BULK_CARS' | 'BULK_CARGO' | 'MEGA_CHARTER';
      containersUsed: number;
      targetVehicleIds?: BusModelId[];
      bulkCargoTierId?: string;
      payFrom: 'BANK' | 'WALLET';
    }): { ok: boolean; msg: string } => {
      if (!saveData.hasImportLicense) {
        return { ok: false, msg: 'Federal Import Agent License (-12%) required for Apapa maritime voyages.' };
      }
      const ship = (saveData.ownedFreightShips || []).find((s) => s.id === params.shipId);
      if (!ship) return { ok: false, msg: 'Freight ship not found in your Apapa fleet.' };
      const spec = FREIGHT_SHIP_MAP[ship.tierId];
      const existingVoyages = saveData.freightVoyages || [];
      if (existingVoyages.some((v) => !v.claimed && v.shipId === ship.id)) {
        return { ok: false, msg: `${ship.shipName} is already at sea or awaiting offload at Apapa Quay!` };
      }
      const containers = Math.max(1, Math.min(ship.containerCapacity, Math.round(params.containersUsed)));
      let cargoCostNaira = 0;
      let expectedRevenueNaira = 0;
      let title = '';
      let vehicleIds: BusModelId[] | undefined;

      if (params.cargoType === 'BULK_CARS') {
        const picked = (params.targetVehicleIds || []).filter((vid) => Boolean(DEALERSHIP_VEHICLE_MAP[vid]));
        if (picked.length === 0) {
          return { ok: false, msg: 'Pick at least one car model to load into your containers.' };
        }
        const loadedList: BusModelId[] = [];
        for (let i = 0; i < containers; i++) {
          loadedList.push(picked[i % picked.length]);
        }
        vehicleIds = loadedList;
        cargoCostNaira = loadedList.reduce((sum, vid) => {
          const retail = DEALERSHIP_VEHICLE_MAP[vid]?.price || 8_000_000;
          return sum + Math.round((retail * 0.42) / 10_000) * 10_000;
        }, 0);
        expectedRevenueNaira = loadedList.reduce((sum, vid) => {
          const retail = DEALERSHIP_VEHICLE_MAP[vid]?.price || 8_000_000;
          return sum + Math.round((retail * 1.18) / 10_000) * 10_000;
        }, 0);
        const firstSpec = DEALERSHIP_VEHICLE_MAP[picked[0]];
        title =
          picked.length === 1
            ? `${containers}× ${firstSpec?.name || picked[0]} Container Lot`
            : `${containers}-Container Mixed Auto Fleet Lot`;
      } else if (params.cargoType === 'BULK_CARGO') {
        const tier =
          APAPA_BULK_CARGO_TIERS.find((t) => t.id === params.bulkCargoTierId) || APAPA_BULK_CARGO_TIERS[0];
        cargoCostNaira = tier.costPerContainerNaira * containers;
        expectedRevenueNaira = tier.revenuePerContainerNaira * containers;
        title = `${containers}c · ${tier.title}`;
      } else {
        // MEGA_CHARTER: zero cargo outlay or minimal fuel/bunker retainer, guaranteed massive maritime charter fee
        const perContainerFee = Math.round(spec.charterPayoutNaira / ship.containerCapacity);
        cargoCostNaira = Math.round(containers * 1_500_000); // Ship bunker & crew dispatch only
        expectedRevenueNaira = perContainerFee * containers;
        title = `${containers}c West African Freight Charter`;
      }

      const portFeePaidNaira = spec?.portFeeNaira ?? 0; // ₦0 clearing & wharf fees for ship owners!
      const totalDebit = cargoCostNaira + portFeePaidNaira;
      const avail = params.payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < totalDebit) {
        return {
          ok: false,
          msg: `Need ₦${totalDebit.toLocaleString()} in ${params.payFrom === 'BANK' ? 'Bank' : 'Wallet'} to dispatch ${ship.shipName}!`,
        };
      }

      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextWallet = params.payFrom === 'WALLET' ? walletNaira - totalDebit : walletNaira;
      const nextBank = params.payFrom === 'BANK' ? bankBalanceNaira - totalDebit : bankBalanceNaira;
      const voyage: FreightVoyageOrder = {
        id: `voy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        shipId: ship.id,
        shipName: ship.shipName,
        cargoType: params.cargoType,
        title,
        containersUsed: containers,
        vehicleIds,
        cargoCostNaira,
        portFeePaidNaira,
        expectedRevenueNaira,
        dispatchedDay: currentDay,
        arrivalDay: currentDay + (spec?.transitDays || 1),
        claimed: false,
      };
      const logEntry: FinanceLogEntry = {
        id: `fin-voy-${Date.now()}`,
        title: `Apapa Ship Dispatch (${ship.shipName} · ₦0 Clearing Fee): ${title}`,
        amount: totalDebit,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        freightVoyages: [voyage, ...existingVoyages],
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Dispatched ${ship.shipName} (${containers}/${ship.containerCapacity} containers · ₦0 port fees)! Arrives Day ${voyage.arrivalDay} for ₦${expectedRevenueNaira.toLocaleString()} gross.`;
      addFeedMessage(`🚢⚓ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.hasImportLicense,
      saveData.ownedFreightShips,
      saveData.freightVoyages,
      saveData.dayNumber,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClaimFreightVoyage = useCallback(
    (
      voyageId: string,
      carDisposition: 'INSTANT_WHOLESALE' | 'PORT_YARD' = 'INSTANT_WHOLESALE',
      payoutTarget: 'BANK' | 'WALLET' = 'BANK'
    ): { ok: boolean; msg: string } => {
      const voyages = saveData.freightVoyages || [];
      const v = voyages.find((item) => item.id === voyageId && !item.claimed);
      if (!v) return { ok: false, msg: 'Freight voyage not found or already claimed.' };
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      if (currentDay < v.arrivalDay) {
        return { ok: false, msg: `${v.shipName} is still at sea — docks on Day ${v.arrivalDay}!` };
      }

      const nextVoyages = voyages.map((item) => (item.id === voyageId ? { ...item, claimed: true } : item));
      const profit = v.expectedRevenueNaira - v.cargoCostNaira - v.portFeePaidNaira;
      const nextShips = (saveData.ownedFreightShips || []).map((s) =>
        s.id === v.shipId
          ? {
              ...s,
              totalVoyages: s.totalVoyages + 1,
              totalContainersHauled: s.totalContainersHauled + v.containersUsed,
              totalProfitNaira: s.totalProfitNaira + Math.max(0, profit),
            }
          : s
      );

      if (v.cargoType === 'BULK_CARS' && carDisposition === 'PORT_YARD' && v.vehicleIds && v.vehicleIds.length > 0) {
        const unitCost = Math.round(v.cargoCostNaira / v.vehicleIds.length);
        const newPortCars: PortStoredVehicle[] = v.vehicleIds.map((vid, idx) => {
          const spec = DEALERSHIP_VEHICLE_MAP[vid];
          const preset = BUS_PRESETS[vid] || BUS_PRESETS.COROLLA_2007;
          return {
            id: `port-ship-${vid}-${Date.now()}-${idx}`,
            vehicleId: vid,
            title: spec?.name || preset.name || vid,
            source: 'IMPORT',
            costPaidNaira: unitCost,
            clearingFeeNaira: 0,
            mileageKm: Math.round(18_000 + Math.random() * 24_000),
            isAccidented: false,
            damagedParts: [],
            clearedDay: currentDay,
            forResale: true,
            specs: {
              topSpeedKmh: spec?.speed ?? preset.maxSpeed ?? 140,
              capacity: spec?.capacity ?? preset.capacity ?? 4,
              hasAC: Boolean(spec?.hasAC ?? preset.hasAC),
              isElectric: Boolean(spec?.isElectric),
              category: spec?.category ?? 'CAR',
            },
          };
        });
        updateSave({
          freightVoyages: nextVoyages,
          ownedFreightShips: nextShips,
          portStoredVehicles: [...newPortCars, ...(saveData.portStoredVehicles || [])],
          apapaVoyagesCompleted: (saveData.apapaVoyagesCompleted ?? 0) + 1,
        });
        soundEngine.playUpgradeChime();
        const msg = `Offloaded ${newPortCars.length} clean container vehicles into your Apapa Port Yard (₦0 clearing fees)!`;
        addFeedMessage(`🚗⚓ ${msg}`);
        return { ok: true, msg };
      }

      const payout = v.expectedRevenueNaira;
      const nextWallet = payoutTarget === 'WALLET' ? walletNaira + payout : walletNaira;
      const nextBank = payoutTarget === 'BANK' ? bankBalanceNaira + payout : bankBalanceNaira;
      const logEntry: FinanceLogEntry = {
        id: `fin-voyclaim-${Date.now()}`,
        title: `Apapa Freight Settlement (${v.shipName}): ${v.title}`,
        amount: payout,
        kind: 'CREDIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      const nextCred = (saveData.streetCred ?? gameState.streetCred ?? 0) + 5;
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        freightVoyages: nextVoyages,
        ownedFreightShips: nextShips,
        apapaFreightRevenueNaira: (saveData.apapaFreightRevenueNaira ?? 0) + payout,
        apapaVoyagesCompleted: (saveData.apapaVoyagesCompleted ?? 0) + 1,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      soundEngine.playCoin();
      const msg = `Settled ${v.title}: +₦${payout.toLocaleString()} credited to ${payoutTarget === 'BANK' ? 'Bank' : 'Wallet'} (Net +₦${profit.toLocaleString()})!`;
      addFeedMessage(`🚢💰 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.freightVoyages,
      saveData.dayNumber,
      saveData.ownedFreightShips,
      saveData.portStoredVehicles,
      saveData.apapaFreightRevenueNaira,
      saveData.apapaVoyagesCompleted,
      saveData.financeLogs,
      saveData.streetCred,
      gameState.dayNumber,
      gameState.streetCred,
      walletNaira,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleUseOrDisplayImportedAtHome = useCallback(
    (
      storageId: string,
      action: 'USE' | 'DISPLAY' | 'REMOVE_DISPLAY'
    ): { ok: boolean; msg: string } => {
      const boxes = saveData.homeStorageBoxes || [];
      const displayed = saveData.homeDisplayImports || [];
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const eff = getImportedItemHomeEffect(storageId);

      // Find matching stored item across home boxes
      let foundStored: StoredItemRecord | undefined;
      for (const b of boxes) {
        const m = b.items.find((it) => it.id === storageId);
        if (m && m.quantity > 0) {
          foundStored = m;
          break;
        }
      }

      if (action === 'REMOVE_DISPLAY') {
        if (!displayed.some((d) => d.storageId === storageId)) {
          return { ok: false, msg: 'Item is not currently placed in your room.' };
        }
        const nextDisp = displayed.filter((d) => d.storageId !== storageId);
        updateSave({ homeDisplayImports: nextDisp });
        return { ok: true, msg: `Put away ${eff.title} back into Home Storage.` };
      }

      if (action === 'DISPLAY') {
        if (!foundStored) {
          return { ok: false, msg: 'Keep at least 1 unit in Home Storage first to display it in your room.' };
        }
        if (displayed.some((d) => d.storageId === storageId)) {
          return { ok: true, msg: `${eff.title} is already displayed in your house!` };
        }
        if (displayed.length >= 8) {
          return { ok: false, msg: 'Room showcase full (max 8 visible items). Put one away first.' };
        }
        const usedSlots = new Set(displayed.map((d) => d.placedSlotIndex));
        let freeSlot = 0;
        while (usedSlots.has(freeSlot) && freeSlot < 8) freeSlot++;
        const nextDisp: HomeDisplayedImportItem[] = [
          ...displayed,
          {
            id: `disp-${Date.now()}-${freeSlot}`,
            storageId,
            name: foundStored.name,
            icon: foundStored.icon,
            propKind: eff.propKind,
            placedSlotIndex: freeSlot,
            placedDay: currentDay,
          },
        ];
        updateSave({ homeDisplayImports: nextDisp });
        soundEngine.playUpgradeChime();
        const msg = `Placed ${foundStored.name} visibly in your house! You can see and interact with it in 3D.`;
        addFeedMessage(`🏠✨ ${msg}`);
        return { ok: true, msg };
      }

      // action === 'USE'
      const isAvailable = Boolean(foundStored) || displayed.some((d) => d.storageId === storageId);
      if (!isAvailable) {
        return { ok: false, msg: 'Store or display this imported item in your house first to use it.' };
      }
      const lastUsed = (saveData.lastImportUseByStorageId || {})[storageId] ?? 0;
      if (currentDay - lastUsed < eff.cooldownDays) {
        return {
          ok: false,
          msg: `Already used ${eff.title} today! Ready again tomorrow (Day ${lastUsed + eff.cooldownDays}).`,
        };
      }

      const curNeeds = gameStateRef.current.needs || saveData.needs;
      const nextNeeds = {
        ...curNeeds,
        energy: Math.min(100, (curNeeds.energy ?? 60) + eff.energyGain),
        fun: Math.min(100, (curNeeds.fun ?? 60) + eff.funGain),
        social: Math.min(100, (curNeeds.social ?? 60) + eff.socialGain),
      };
      const nextCred = (saveData.streetCred ?? gameStateRef.current.streetCred ?? 0) + eff.streetCredGain;
      const nextHeat = Math.max(0, (saveData.streetHeat ?? 0) - eff.heatCool);
      const nextSolarPct =
        eff.solarChargeBoost > 0 && saveData.solarPackageId
          ? Math.min(100, (saveData.solarBatteryPercent ?? 50) + eff.solarChargeBoost)
          : saveData.solarBatteryPercent;
      const nextPhoneBatt =
        eff.propKind === 'PHONE' || eff.propKind === 'SOLAR_BATTERY'
          ? Math.min(100, (saveData.phoneBatteryPercent ?? 60) + 20)
          : saveData.phoneBatteryPercent;

      const nextUseMap = {
        ...(saveData.lastImportUseByStorageId || {}),
        [storageId]: currentDay,
      };
      updateSave({
        needs: nextNeeds,
        streetCred: nextCred,
        streetHeat: nextHeat,
        ...(typeof nextSolarPct === 'number' ? { solarBatteryPercent: nextSolarPct } : {}),
        ...(typeof nextPhoneBatt === 'number' ? { phoneBatteryPercent: nextPhoneBatt } : {}),
        lastImportUseByStorageId: nextUseMap,
      });
      setGameState((prev) => ({
        ...prev,
        needs: nextNeeds,
        streetCred: nextCred,
        ...(typeof nextPhoneBatt === 'number' ? { phoneBatteryPercent: nextPhoneBatt } : {}),
      }));
      soundEngine.playUpgradeChime();
      const msg = `${eff.actionLabel} with ${eff.title}: ${eff.summary}!`;
      addFeedMessage(`✨🏠 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.homeStorageBoxes,
      saveData.homeDisplayImports,
      saveData.dayNumber,
      saveData.lastImportUseByStorageId,
      saveData.needs,
      saveData.streetCred,
      saveData.streetHeat,
      saveData.solarPackageId,
      saveData.solarBatteryPercent,
      saveData.phoneBatteryPercent,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleEnrollUnilagDegree = useCallback(
    (degreeId: UnilagDegreeId, payFrom: 'WALLET' | 'BANK' = 'BANK'): { ok: boolean; msg: string } => {
      const spec = UNILAG_DEGREE_MAP[degreeId];
      if (!spec) return { ok: false, msg: 'Unknown degree track.' };
      const cur: UnilagEnrollmentState = saveData.unilagEnrollment || {
        activeDegreeId: null,
        progressByDegree: {},
        completedDegrees: [],
        activeCareerId: null,
        careerShiftsCompleted: 0,
        lastCareerSalaryDay: 0,
      };
      if (cur.completedDegrees.includes(degreeId)) {
        return { ok: false, msg: `You already graduated with ${spec.title}!` };
      }
      const alreadyStarted = (cur.progressByDegree[degreeId] || 0) > 0 || cur.activeDegreeId === degreeId;
      if (alreadyStarted) {
        updateSave({ unilagEnrollment: { ...cur, activeDegreeId: degreeId } });
        return { ok: true, msg: `Resumed active UNILAG study track: ${spec.title}!` };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.tuitionNaira) {
        return { ok: false, msg: `Need ₦${spec.tuitionNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for UNILAG tuition.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.tuitionNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.tuitionNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-unilag-tuition-${Date.now()}`,
        title: `UNILAG Tuition: ${spec.title}`,
        amount: spec.tuitionNaira,
        kind: 'DEBIT',
        category: 'CIVIL_REGISTRY',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        unilagEnrollment: {
          ...cur,
          activeDegreeId: degreeId,
          progressByDegree: { ...cur.progressByDegree, [degreeId]: 0 },
        },
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playUpgradeChime();
      const msg = `Matriculated into UNILAG ${spec.title}! Complete ${spec.studySessionsRequired} lectures/exams to graduate.`;
      addFeedMessage(`🎓 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.unilagEnrollment, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, walletNaira, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleStudyUnilagSession = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; graduated?: boolean; msg: string } => {
      const cur: UnilagEnrollmentState = saveData.unilagEnrollment || {
        activeDegreeId: null,
        progressByDegree: {},
        completedDegrees: [],
        activeCareerId: null,
        careerShiftsCompleted: 0,
        lastCareerSalaryDay: 0,
      };
      if (!cur.activeDegreeId) {
        return { ok: false, msg: 'Enroll in a UNILAG degree program first!' };
      }
      const spec = UNILAG_DEGREE_MAP[cur.activeDegreeId];
      if (!spec) return { ok: false, msg: 'Unknown degree.' };
      if ((gameStateRef.current.needs?.energy ?? 100) < 12) {
        return { ok: false, msg: 'Too tired for lectures! Rest or grab food first.' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < spec.studyFeePerSessionNaira) {
        return { ok: false, msg: `Need ₦${spec.studyFeePerSessionNaira.toLocaleString()} for lecture handouts & lab.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - spec.studyFeePerSessionNaira : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - spec.studyFeePerSessionNaira : bankBalanceNaira;
      const prevProg = cur.progressByDegree[cur.activeDegreeId] || 0;
      const nextProg = Math.min(spec.studySessionsRequired, prevProg + 1);
      const graduated = nextProg >= spec.studySessionsRequired;
      const nextCompleted = graduated
        ? Array.from(new Set([...cur.completedDegrees, cur.activeDegreeId]))
        : cur.completedDegrees;
      const nextCred = graduated ? (saveData.streetCred || 0) + spec.credReward : saveData.streetCred || 0;
      const curNeeds = gameStateRef.current.needs || saveData.needs;
      const nextNeeds = {
        ...curNeeds,
        energy: Math.max(0, curNeeds.energy - 12),
      };

      updateSave({
        unilagEnrollment: {
          ...cur,
          progressByDegree: { ...cur.progressByDegree, [cur.activeDegreeId]: nextProg },
          completedDegrees: nextCompleted,
          activeDegreeId: graduated ? null : cur.activeDegreeId,
          activeCareerId: graduated && !cur.activeCareerId ? cur.activeDegreeId : cur.activeCareerId,
        },
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        needs: nextNeeds,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        needs: nextNeeds,
      }));
      handleAdvanceWorldTime(90, false, false);
      soundEngine.playUpgradeChime();
      const msg = graduated
        ? `🎓 CONVOCATION! You graduated UNILAG ${spec.title}! Unlocked legit career: ${spec.careerTitle} (+${spec.credReward} Street Cred)!`
        : `📚 Completed UNILAG Lecture ${nextProg}/${spec.studySessionsRequired} for ${spec.title}.`;
      addFeedMessage(msg);
      return { ok: true, graduated, msg };
    },
    [saveData.unilagEnrollment, saveData.streetCred, saveData.needs, bankBalanceNaira, walletNaira, updateSave, handleAdvanceWorldTime, addFeedMessage]
  );

  const handleWorkUnilagCareerShift = useCallback(
    (degreeId: UnilagDegreeId): { ok: boolean; msg: string } => {
      const cur = saveData.unilagEnrollment;
      if (!cur || !cur.completedDegrees.includes(degreeId)) {
        return { ok: false, msg: 'Graduate with this UNILAG degree first!' };
      }
      const spec = UNILAG_DEGREE_MAP[degreeId];
      if (!spec) return { ok: false, msg: 'Career not found.' };
      if ((gameStateRef.current.needs?.energy ?? 100) < 18) {
        return { ok: false, msg: 'Too exhausted for a professional shift! Sleep at home or eat first.' };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextBank = bankBalanceNaira + spec.shiftPayoutNaira;
      const nextCred = (saveData.streetCred || 0) + 25;
      const curNeeds = gameStateRef.current.needs || saveData.needs;
      const nextNeeds = { ...curNeeds, energy: Math.max(0, curNeeds.energy - 18) };
      const logEntry: FinanceLogEntry = {
        id: `fin-career-${Date.now()}`,
        title: `Legit Career Shift: ${spec.careerTitle}`,
        amount: spec.shiftPayoutNaira,
        kind: 'CREDIT',
        category: 'BANK',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        unilagEnrollment: {
          ...cur,
          activeCareerId: degreeId,
          careerShiftsCompleted: (cur.careerShiftsCompleted || 0) + 1,
        },
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        needs: nextNeeds,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        streetCred: nextCred,
        needs: nextNeeds,
        financeLogs: nextLogs,
      }));
      handleAdvanceWorldTime(180, false, false);
      soundEngine.playCoin();
      const msg = `${spec.icon} Completed ${spec.careerTitle} shift! +₦${spec.shiftPayoutNaira.toLocaleString()} clean salary into Bank!`;
      addFeedMessage(msg);
      return { ok: true, msg };
    },
    [saveData.unilagEnrollment, saveData.streetCred, saveData.needs, saveData.dayNumber, saveData.financeLogs, bankBalanceNaira, gameState.dayNumber, updateSave, handleAdvanceWorldTime, addFeedMessage]
  );

  const handleWireColeCashout = useCallback(
    (
      usdAmount: number,
      targetAccount: 'BANK' | 'WALLET'
    ): { ok: boolean; nairaNet: number; feeUsd: number; milestoneTriggered?: boolean; msg: string } => {
      const requestedUsd = Math.round(usdAmount);
      if (requestedUsd < WIRE_COLE_MIN_CASHOUT_USD) {
        const msg = `Wire Cole minimum OTC cashout is $${WIRE_COLE_MIN_CASHOUT_USD.toLocaleString()} BTC.`;
        return { ok: false, nairaNet: 0, feeUsd: 0, msg };
      }
      const currentDayCheck = saveData.dayNumber || gameState.dayNumber || 1;
      const wireMonthKey = String(getRamazonMonthKey(currentDayCheck));
      const wireDealsThisMonth = (saveData.wireColeMonthlyDeals || {})[wireMonthKey] || 0;
      if (wireDealsThisMonth >= WIRE_COLE_MONTHLY_DEAL_LIMIT) {
        const msg = `Wire Cole monthly deal limit reached (${WIRE_COLE_MONTHLY_DEAL_LIMIT}/${WIRE_COLE_MONTHLY_DEAL_LIMIT} this month). Try again next month!`;
        return { ok: false, nairaNet: 0, feeUsd: 0, msg };
      }
      const curBtc = saveData.laptopBtcBalance ?? 0;
      const maxUsd = btcToUsd(curBtc);
      if (maxUsd + 0.5 < requestedUsd) {
        const msg = `Insufficient BTC balance (~$${Math.floor(maxUsd).toLocaleString()} available).`;
        return { ok: false, nairaNet: 0, feeUsd: 0, msg };
      }

      const btcToSpend = Math.min(curBtc, usdToBtc(requestedUsd));
      const nextBtc = Number(Math.max(0, curBtc - btcToSpend).toFixed(6));
      const feeUsd = Number((requestedUsd * WIRE_COLE_FEE_RATE).toFixed(2));
      const netUsd = requestedUsd - feeUsd;
      const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
      const nairaNet = Math.round(netUsd * liveRate);
      const immediatePayout = Math.min(WIRE_COLE_TRANCHE_CAP_NGN, nairaNet);
      const queuedBalance = Math.max(0, nairaNet - immediatePayout);

      const cover = computeLegitCoverSummary({
        ownedBusinesses: saveData.ownedBusinesses,
        rentedCommercial: saveData.rentedCommercial,
        ownedExportBusinesses: saveData.ownedExportBusinesses,
        ownedProperties: saveData.ownedProperties,
        ownedVehiclesCount: (saveData.ownedVehicles || ['KEKE_NAPEP']).length,
        hiredFleetCount: saveData.hiredOutBus ? 1 : 0,
        hasSolar: Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen),
        isUberRegistered: Boolean(saveData.isUberRegistered),
        alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
      });

      let traceGain = targetAccount === 'BANK' ? 6 : 2;
      if (targetAccount === 'BANK' && immediatePayout > cover.dailyAuditAllowanceNaira) {
        traceGain += cover.sourcesCount === 0 ? 18 : 9;
      }

      const nextTrace = Math.min(100, (saveData.efccTraceMeter ?? 0) + traceGain);
      const nextTotalTraded = Number(((saveData.wireColeTotalUsdTraded ?? 0) + requestedUsd).toFixed(2));
      const crossedMilestoneNow =
        nextTotalTraded >= WIRE_COLE_MILESTONE_USD && !saveData.muilox10kCallTriggered;
      const crossed100kRigMilestone =
        nextTotalTraded >= WIRE_COLE_HACKED_RIG_MILESTONE_USD && !saveData.wireCole100kPromptSent;

      const nextDirtyFunds = (saveData.dirtyFundsNaira ?? 0) + immediatePayout;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const nextPayoutDay = currentDay + WIRE_COLE_TRANCHE_INTERVAL_DAYS;
      const nextDailyInflow = saveData.dailyBankInflowNaira ?? 0;

      const newTicket: WireColePayoutTicket = {
        id: `wire-ticket-${Date.now()}`,
        grossUsd: requestedUsd,
        feeUsd,
        netUsd,
        totalNaira: nairaNet,
        paidNaira: immediatePayout,
        remainingNaira: queuedBalance,
        targetAccount,
        createdDay: currentDay,
        nextPayoutDay,
        tranchesPaid: 1,
        status: queuedBalance > 0 ? 'ACTIVE' : 'COMPLETED',
      };
      const nextTickets = [newTicket, ...(saveData.wireColePayoutTickets || [])].slice(0, 20);

      const logEntry: FinanceLogEntry = {
        id: `fin-wirecole-${Date.now()}`,
        title:
          queuedBalance > 0
            ? `Wire Cole OTC Tranche #1 ($${requestedUsd.toLocaleString()} ➔ Dirty Vault · ₦${queuedBalance.toLocaleString()} left)`
            : `Wire Cole OTC ($${requestedUsd.toLocaleString()} BTC · -10% fee ➔ Dirty Vault)`,
        amount: immediatePayout,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const wireSms: PhoneMessage | null =
        queuedBalance > 0
          ? {
              id: `sms-wire-init-${Date.now()}`,
              sender: 'Wire Cole (771-4092)',
              avatar: '🕶️',
              preview: `Sent ₦${immediatePayout.toLocaleString()} to Dirty Vault. Next tranche Day ${nextPayoutDay}.`,
              fullText: `Boss, LFCC watches jumbo bank drops so I pushed ₦${immediatePayout.toLocaleString()} off-book into your Dirty Vault today. Wash it via clean-capital business stock in MyBiz (CBC Store / Office)! Remaining ₦${queuedBalance.toLocaleString()} drips in ₦2M tranches every 3 days (Next: Day ${nextPayoutDay}).`,
              timestamp: `Day ${currentDay} · ${gameStateRef.current.shiftClockDisplay || '08:00 AM'}`,
              unread: true,
              createdDay: currentDay,
              expiresDay: currentDay + PHONE_MESSAGE_EXPIRY_DAYS,
            }
          : null;

      const rig100kSms: PhoneMessage | null = crossed100kRigMilestone
        ? {
            id: `sms-wire-100k-rig-${Date.now()}`,
            sender: 'Wire Cole (771-4092)',
            avatar: '🕶️',
            preview: `$100k milestone! I got a Hacked PC Rig ($8k crypto) — pulls $${HACKED_RIG_FRAUD_MIN_USD}–$${HACKED_RIG_FRAUD_MAX_USD} fraud ops!`,
            fullText: `Boss, you just crossed $100,000 traded with me! I got my hands on a military-grade Hacked PC Rig ($8,000 in crypto ONLY, no cash). It pulls $${HACKED_RIG_FRAUD_MIN_USD}–$${HACKED_RIG_FRAUD_MAX_USD} per fraud op, lasts 20–40 months, and eats heavy internet data + electricity. Supply is capped at 7/month (max 3/day). Pull up to Oniru Beach Cabanas when ready.`,
            timestamp: `Day ${currentDay} · ${gameStateRef.current.shiftClockDisplay || '08:00 AM'}`,
            unread: true,
            createdDay: currentDay,
            expiresDay: currentDay + PHONE_MESSAGE_EXPIRY_DAYS,
          }
        : null;

      const incomingWireMessages = [rig100kSms, wireSms].filter((m): m is PhoneMessage => Boolean(m));

      const nextWireDeals = {
        ...(saveData.wireColeMonthlyDeals || {}),
        [wireMonthKey]: wireDealsThisMonth + 1,
      };
      updateSave({
        laptopBtcBalance: nextBtc,
        dirtyFundsNaira: nextDirtyFunds,
        wireColeTotalUsdTraded: nextTotalTraded,
        efccTraceMeter: nextTrace,
        dailyBankInflowNaira: nextDailyInflow,
        financeLogs: nextLogs,
        wireColePayoutTickets: nextTickets,
        wireColeMonthlyDeals: nextWireDeals,
        ...(crossedMilestoneNow
          ? { muilox10kCallTriggered: true, muilox10kInviteUnlocked: true }
          : {}),
        ...(crossed100kRigMilestone
          ? { wireCole100kRigUnlocked: true, wireCole100kPromptSent: true }
          : {}),
      });
      setGameState((prev) => ({
        ...prev,
        financeLogs: nextLogs,
        ...(incomingWireMessages.length > 0
          ? { messages: [...incomingWireMessages, ...(prev.messages || [])].slice(0, 35) }
          : {}),
      }));
      soundEngine.playCoin();

      const msg =
        queuedBalance > 0
          ? `Wire Cole dropped ₦${immediatePayout.toLocaleString()} into your Dirty Vault (wash via clean MyBiz stock! ₦${queuedBalance.toLocaleString()} left dripping every 3d starting Day ${nextPayoutDay}).`
          : `Wire Cole cashed $${requestedUsd.toLocaleString()} (-10% = $${netUsd.toLocaleString()} @ ₦${liveRate.toLocaleString()}/$) ➔ +₦${immediatePayout.toLocaleString()} to Dirty Vault (wash via clean-money business in MyBiz)!`;
      addFeedMessage(`💸 ${msg}`);
      if (crossed100kRigMilestone) {
        addFeedMessage(
          `🕶️📲 WIRE COLE $100K MILESTONE TEXT: Wire Cole messaged you about a Hacked PC Rig ($8,000 crypto · $${HACKED_RIG_FRAUD_MIN_USD}–$${HACKED_RIG_FRAUD_MAX_USD} fraud ops)!`
        );
      }

      if (crossedMilestoneNow) {
        setIsLaptopOpen(false);
        setIsPhoneOpen(false);
        window.setTimeout(() => {
          setShowWireMuilox10kCall(true);
        }, 350);
      } else if (nextTrace >= 100) {
        window.setTimeout(() => {
          triggerEfccRaid(`Large unbacked OTC payout (${immediatePayout.toLocaleString()}) pushed LFCC Trace to 100%`);
        }, 250);
      }

      return { ok: true, nairaNet: immediatePayout, feeUsd, milestoneTriggered: crossedMilestoneNow, msg };
    },
    [
      saveData.laptopBtcBalance,
      saveData.dirtyFundsNaira,
      saveData.naijaVest,
      saveData.ownedBusinesses,
      saveData.rentedCommercial,
      saveData.ownedExportBusinesses,
      saveData.ownedProperties,
      saveData.ownedVehicles,
      saveData.hiredOutBus,
      saveData.solarPackageId,
      saveData.hasPortableSolarGen,
      saveData.isUberRegistered,
      saveData.alabaWholesaleRevenueTotal,
      saveData.efccTraceMeter,
      saveData.wireColeTotalUsdTraded,
      saveData.muilox10kCallTriggered,
      saveData.wireCole100kPromptSent,
      saveData.dayNumber,
      saveData.dailyBankInflowNaira,
      saveData.financeLogs,
      saveData.wireColePayoutTickets,
      saveData.wireColeMonthlyDeals,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
      triggerEfccRaid,
    ]
  );

  const handleWorldDayRolloverTick = useCallback(
    (nextDayNum: number, nextClock: string) => {
      const arrivingRamazon = (saveData.ramazonShipments || []).filter(
        (s) => s.claimedQty < s.qty && s.arrivalDay === nextDayNum
      );
      arrivingRamazon.forEach((sh) => {
        addFeedMessage(`⚓📦 RAMAZON ARRIVED AT APAPA PORT: "${sh.itemName} × ${sh.qty}" docked at Apapa Wharf! Pay customs duty at Apapa Port to load into your Vehicle or Bag.`);
      });
      (saveData.freightVoyages || [])
        .filter((v) => !v.claimed && v.arrivalDay === nextDayNum)
        .forEach((v) => {
          addFeedMessage(`🚢 FREIGHT VESSEL DOCKED: "${v.shipName}" arrived at Apapa Port (${v.containersUsed} containers) — claim in Apapa Port Ships tab!`);
        });

      const wireDrip = processWireColeDripSettlement({
        tickets: saveData.wireColePayoutTickets || [],
        targetDay: nextDayNum,
        walletNaira: gameStateRef.current.walletNaira,
        bankBalanceNaira: gameStateRef.current.bankBalanceNaira ?? 0,
        dirtyFundsNaira: saveData.dirtyFundsNaira ?? 0,
        timeDisplay: nextClock,
      });
      const exportWeekly = processExportWeeklySettlement({
        tickets: saveData.exportPayoutTickets || [],
        targetDay: nextDayNum,
        bankBalanceNaira: wireDrip.nextBank,
        timeDisplay: nextClock,
      });

      // CBC Registered Company & Office status rollover (Profit ONLY after actual sales — no unearned daily passive profit)
      let nextBank = exportWeekly.nextBank;
      const nextWallet = wireDrip.nextWallet;
      let nextDirtyFunds = wireDrip.nextDirtyFunds;
      const extraLogs: FinanceLogEntry[] = [];
      const extraSms: PhoneMessage[] = [];
      const cbcTotalNetNaira = 0;

      const curEmployees = [...(saveData.officeEmployees || [])];
      const nextCompanies = (saveData.cbcCompanies || []).map((comp) => {
        if ((comp.lastSettledDay ?? 0) >= nextDayNum) return comp;
        return { ...comp, lastSettledDay: nextDayNum };
      });
      const nextEmployees = curEmployees;

      // UNILAG Graduate Career Daily Retainer
      const unilag = saveData.unilagEnrollment;
      let nextUnilag = unilag;
      let unilagDailySalaryPaid = 0;
      if (
        unilag?.activeCareerId &&
        unilag.completedDegrees.includes(unilag.activeCareerId) &&
        (unilag.lastCareerSalaryDay ?? 0) < nextDayNum
      ) {
        const deg = UNILAG_DEGREE_MAP[unilag.activeCareerId];
        if (deg) {
          unilagDailySalaryPaid = deg.dailySalaryNaira;
          nextBank += unilagDailySalaryPaid;
          nextUnilag = {
            ...unilag,
            lastCareerSalaryDay: nextDayNum,
          };
          extraLogs.push({
            id: `unilag-salary-${deg.id}-${nextDayNum}`,
            title: `${deg.icon} ${deg.careerTitle} daily retainer salary`,
            amount: unilagDailySalaryPaid,
            kind: 'CREDIT',
            time: nextClock,
            dayNumber: nextDayNum,
            category: 'HUSTLE',
          });
          extraSms.push({
            id: `sms-unilag-sal-${nextDayNum}`,
            sender: '9jaBank Payroll',
            avatar: '🏦',
            preview: `Salary Credit: +₦${unilagDailySalaryPaid.toLocaleString()} (${deg.careerTitle})`,
            fullText: `Credit Alert: +₦${unilagDailySalaryPaid.toLocaleString()} deposited into your 9jaBank account from ${deg.careerTitle} payroll.`,
            timestamp: nextClock,
            unread: true,
            createdDay: nextDayNum,
            expiresDay: nextDayNum + PHONE_MESSAGE_EXPIRY_DAYS,
          });
        }
      }

      const globalRollTick = computeGlobalDayRolloverEffects({
        save: saveData,
        targetDay: nextDayNum,
        clockDisplay: nextClock,
        bankBalanceNaira: nextBank,
        dirtyFundsNaira: nextDirtyFunds,
      });
      if (globalRollTick.didRun) {
        nextBank = globalRollTick.nextBankBalanceNaira;
        if (typeof globalRollTick.patch.dirtyFundsNaira === 'number') {
          nextDirtyFunds = globalRollTick.patch.dirtyFundsNaira;
        }
        if (globalRollTick.logs.length > 0) extraLogs.push(...globalRollTick.logs);
        if (globalRollTick.smsNotices.length > 0) extraSms.push(...globalRollTick.smsNotices);
      }

      const anySettled =
        wireDrip.totalSettledNaira > 0 ||
        wireDrip.logs.length > 0 ||
        nextDirtyFunds !== (saveData.dirtyFundsNaira ?? 0) ||
        exportWeekly.totalSettledNaira > 0 ||
        exportWeekly.logs.length > 0 ||
        cbcTotalNetNaira > 0 ||
        unilagDailySalaryPaid > 0 ||
        (saveData.cbcCompanies || []).length > 0 ||
        (globalRollTick.didRun &&
          (globalRollTick.logs.length > 0 ||
            globalRollTick.smsNotices.length > 0 ||
            Object.keys(globalRollTick.patch).length > 1));

      if (anySettled) {
        const mergedLogs = [
          ...extraLogs,
          ...exportWeekly.logs,
          ...wireDrip.logs,
          ...(gameStateRef.current.financeLogs || []),
        ].slice(0, 40);
        updateSave({
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          dirtyFundsNaira: nextDirtyFunds,
          wireColePayoutTickets: wireDrip.updatedTickets,
          exportPayoutTickets: exportWeekly.updatedTickets,
          cbcCompanies: nextCompanies,
          officeEmployees: nextEmployees,
          unilagEnrollment: nextUnilag,
          dailyBankInflowNaira: 0,
          lastBankInflowDay: nextDayNum,
          financeLogs: mergedLogs,
          ...(globalRollTick.didRun ? globalRollTick.patch : {}),
        });
        const tickSms = [...extraSms, ...exportWeekly.smsNotices, ...wireDrip.smsNotices];
        setGameState((prev) => ({
          ...prev,
          walletNaira: nextWallet,
          bankBalanceNaira: nextBank,
          financeLogs: mergedLogs,
          messages: mergePhoneMessages(tickSms, prev.messages || [], nextDayNum),
        }));
        if (wireDrip.totalSettledNaira > 0) {
          addFeedMessage(`🕶️ WIRE COLE 3-DAY PAYOUT: +₦${wireDrip.totalSettledNaira.toLocaleString()} dropped to Dirty Vault (wash via MyBiz)!`);
        }
        if (exportWeekly.totalSettledNaira > 0) {
          addFeedMessage(`✈️ NAHCO EXPORT WEEKLY PAYOUT: +₦${exportWeekly.totalSettledNaira.toLocaleString()} credited to Bank!`);
        }
        if (cbcTotalNetNaira > 0) {
          addFeedMessage(`🏢 CBC OFFICES SETTLED: +₦${cbcTotalNetNaira.toLocaleString()} net profit credited to company accounts.`);
        }
        if (unilagDailySalaryPaid > 0) {
          addFeedMessage(`🎓 CAREER RETAINER PAID: +₦${unilagDailySalaryPaid.toLocaleString()} salary credited to Bank!`);
        }
        if (globalRollTick.didRun) {
          globalRollTick.feedMessages.forEach((m) => addFeedMessage(m));
        }
      } else if (saveData.lastBankInflowDay !== nextDayNum || globalRollTick.didRun) {
        updateSave({
          dailyBankInflowNaira: 0,
          lastBankInflowDay: nextDayNum,
          ...(globalRollTick.didRun ? globalRollTick.patch : {}),
        });
      }
    },
    [
      saveData,
      updateSave,
      addFeedMessage,
    ]
  );

  const handlePinApapaPort = useCallback(() => {
    useDanfoStore.getState().setActiveGpsTarget({
      id: APAPA_PORT_TERMINAL.id,
      name: APAPA_PORT_TERMINAL.name,
      district: APAPA_PORT_TERMINAL.district,
      x: APAPA_PORT_TERMINAL.x,
      z: APAPA_PORT_TERMINAL.z,
      category: 'LANDMARK',
    });
    addFeedMessage(
      `⚓ GPS LOCKED: ${APAPA_PORT_TERMINAL.name} (${APAPA_PORT_TERMINAL.district}) — clear Ramazon customs duty & load your Vehicle or Bag!`
    );
  }, [addFeedMessage]);

  const handleOrderRamazonItem = useCallback(
    (itemId: RamazonItemId, qty: number): { ok: boolean; msg: string } => {
      const cleanQty = Math.max(1, Math.round(qty));
      const spec = RAMAZON_PRODUCT_MAP[itemId];
      if (!spec) {
        return { ok: false, msg: 'Unknown Ramazon SKU.' };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const ramMonthKey = String(getRamazonMonthKey(currentDay));
      const ramDealsThisMonth = (saveData.ramazonMonthlyDeals || {})[ramMonthKey] || 0;
      if (ramDealsThisMonth >= RAMAZON_MONTHLY_DEAL_LIMIT) {
        return {
          ok: false,
          msg: `Ramazon monthly deal limit reached (${RAMAZON_MONTHLY_DEAL_LIMIT}/${RAMAZON_MONTHLY_DEAL_LIMIT} deals this month)!`,
        };
      }
      const netCheck = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN);
      if (!netCheck.ok) {
        return { ok: false, msg: netCheck.error || 'Active internet connection required.' };
      }
      const hasAgentLicense = Boolean(saveData.hasImportLicense);
      const unitUsd = getRamazonBulkUnitUsd(itemId, cleanQty, hasAgentLicense);
      const totalUsdCost = unitUsd * cleanQty;
      const btcCost = usdToBtc(totalUsdCost);
      const curBtc = saveData.laptopBtcBalance ?? 0;
      if (btcToUsd(curBtc) + 0.5 < totalUsdCost) {
        return {
          ok: false,
          msg: `Insufficient Laptop BTC! Need ~$${totalUsdCost.toLocaleString()} (${btcCost.toFixed(4)} BTC @ $${unitUsd}/unit).`,
        };
      }
      const shippingDays = getRamazonShippingDays(cleanQty);
      const arrivalDay = currentDay + shippingDays;
      const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
      const customsDutyNaira = getRamazonCustomsDutyNaira(totalUsdCost, liveRate, hasAgentLicense);
      const nextBtc = Number(Math.max(0, curBtc - Math.min(curBtc, btcCost)).toFixed(6));
      const shipment: RamazonShipmentRecord = {
        id: `ramazon-${itemId}-${Date.now()}`,
        itemId,
        itemName: spec.name,
        qty: cleanQty,
        unitUsdPaid: unitUsd,
        totalUsdCost,
        totalBtcPaid: btcCost,
        orderedDay: currentDay,
        arrivalDay,
        shippingDays,
        customsDutyNaira,
        portCleared: false,
        claimedQty: 0,
      };
      const nextShipments = [shipment, ...(saveData.ramazonShipments || [])].slice(0, 30);
      const nextRamDeals = {
        ...(saveData.ramazonMonthlyDeals || {}),
        [ramMonthKey]: ramDealsThisMonth + 1,
      };
      updateSave({
        laptopBtcBalance: nextBtc,
        ramazonShipments: nextShipments,
        ramazonMonthlyDeals: nextRamDeals,
      });
      const etaLabel = shippingDays >= 60 ? '2 months (60d)' : '2 weeks (14d)';
      const agentTag = hasAgentLicense ? ' [Agent Price]' : '';
      const msg = `Ordered ${spec.name} × ${cleanQty}${agentTag} @ $${unitUsd}/unit ($${totalUsdCost.toLocaleString()} · ${btcCost.toFixed(4)} BTC) · ETA Day ${arrivalDay} (${etaLabel}) · Apapa Customs Duty ~₦${customsDutyNaira.toLocaleString()} on arrival.`;
      addFeedMessage(`📦 RAMAZON ORDER: ${msg}`);
      return { ok: true, msg };
    },
    [
      consumeMobileOrHomeWifiMb,
      saveData.hasImportLicense,
      saveData.laptopBtcBalance,
      saveData.dayNumber,
      saveData.naijaVest,
      saveData.ramazonShipments,
      saveData.ramazonMonthlyDeals,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClearRamazonAtPort = useCallback(
    (shipmentId: string, payFrom: 'WALLET' | 'BANK' = 'BANK', expedite = false): { ok: boolean; msg: string } => {
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const shipments = saveData.ramazonShipments || [];
      const target = shipments.find((s) => s.id === shipmentId);
      if (!target) return { ok: false, msg: 'Ramazon shipment not found.' };
      if (currentDay < target.arrivalDay) {
        return {
          ok: false,
          msg: `Vessel still at sea! Arrives at Apapa Port on Day ${target.arrivalDay} (${target.arrivalDay - currentDay}d left).`,
        };
      }
      if (target.portCleared) {
        return { ok: false, msg: 'Customs duty already cleared! Load cargo into your Vehicle or Bag.' };
      }
      const liveRate = getLiveUsdNgnRate(saveData.naijaVest?.marketPricesNaira?.USDT);
      const baseDuty = target.customsDutyNaira ?? getRamazonCustomsDutyNaira(target.totalUsdCost, liveRate);
      const totalFee = baseDuty + (expedite ? 15_000 : 0);
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < totalFee) {
        const msg = `Need ₦${totalFee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to clear Ramazon Customs Duty!`;
        addFeedMessage(`⚓❌ ${msg}`);
        return { ok: false, msg };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - totalFee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - totalFee : bankBalanceNaira;
      const nextShipments = shipments.map((s) =>
        s.id === shipmentId
          ? { ...s, portCleared: true, clearedDay: currentDay, customsDutyNaira: baseDuty }
          : s
      );
      const logEntry: FinanceLogEntry = {
        id: `fin-ramazon-duty-${Date.now()}`,
        title: `Apapa Customs Duty: ${target.itemName} × ${target.qty}`,
        amount: totalFee,
        kind: 'DEBIT',
        category: 'IMPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        ramazonShipments: nextShipments,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playBankTellerStamp();
      const msg = `Cleared ${target.itemName} × ${target.qty} at Apapa Port (-₦${totalFee.toLocaleString()} customs duty)! Load it into your Vehicle or Driver Bag.`;
      addFeedMessage(`⚓✅ ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.dayNumber,
      saveData.ramazonShipments,
      saveData.naijaVest,
      saveData.financeLogs,
      bankBalanceNaira,
      walletNaira,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClaimRamazonShipment = useCallback(
    (shipmentId: string, destination: 'VEHICLE' | 'BAG' = 'VEHICLE'): { ok: boolean; msg: string } => {
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const shipments = saveData.ramazonShipments || [];
      const target = shipments.find((s) => s.id === shipmentId);
      if (!target) return { ok: false, msg: 'Shipment not found.' };
      if (currentDay < target.arrivalDay) {
        return {
          ok: false,
          msg: `Still in transit! Arrives Day ${target.arrivalDay} (${target.arrivalDay - currentDay}d remaining).`,
        };
      }
      if (!target.portCleared) {
        return {
          ok: false,
          msg: `Customs Duty unpaid! Drive to Apapa Port Wharf (5270m) to clear customs first.`,
        };
      }
      const unClaimed = Math.max(0, target.qty - target.claimedQty);
      if (unClaimed <= 0) return { ok: false, msg: 'Shipment already loaded.' };

      const spec = RAMAZON_PRODUCT_MAP[target.itemId];
      if (destination === 'BAG') {
        const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
        const usedBag = getBagTotalItems(curBag, saveData.drugInventory || {}, saveData.kushGrams ?? 0);
        const freeBag = Math.max(0, BAG_MAX_ITEMS - usedBag);
        if (freeBag <= 0) {
          return {
            ok: false,
            msg: `Driver Bag is full (${usedBag}/${BAG_MAX_ITEMS} items)! Load into Vehicle or offload to Home Storage.`,
          };
        }
        const loadNow = Math.min(unClaimed, freeBag);
        const storageId = makeRamazonStorageId(target.itemId);
        const existingIdx = curBag.findIndex((i) => i.id === storageId);
        const nextBag =
          existingIdx >= 0
            ? curBag.map((i, idx) => (idx === existingIdx ? { ...i, quantity: i.quantity + loadNow } : i))
            : [
                ...curBag,
                {
                  id: storageId,
                  name: target.itemName,
                  category: 'GEAR' as const,
                  quantity: loadNow,
                  icon: spec?.icon || '📦',
                  description: `Ramazon cleared import cargo (${spec?.category || 'Cargo'})`,
                  effect: spec ? `NPC Bulk: ₦${spec.resellPriceNaira.toLocaleString()} · Office Store: ₦${getRamazonOfficeResellNaira(target.itemId).toLocaleString()}` : undefined,
                },
              ];
        const nextShipments = shipments.map((s) =>
          s.id === shipmentId ? { ...s, claimedQty: s.claimedQty + loadNow } : s
        );
        updateSave({
          bagInventory: nextBag,
          ramazonShipments: nextShipments,
        });
        setGameState((prev) => ({ ...prev, inventory: nextBag }));
        const msg = `Loaded ${target.itemName} × ${loadNow} into Driver Bag (${usedBag + loadNow}/${BAG_MAX_ITEMS})! Sell at NPC hub, store at Home, or flip at your Office Store.`;
        addFeedMessage(`🎒 ${msg}`);
        return { ok: true, msg };
      }

      const activeBusId = saveData.selectedBusId || gameState.bus.id;
      const trunkCap = getRamazonTrunkCapacity(activeBusId);
      const currentInv = { ...(saveData.ramazonCargoInventory || {}) };
      const ramazonUsed = (Object.values(currentInv) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      );
      const alabaUsed = (Object.values(saveData.alabaCargoInventory || {}) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      );
      const usedUnits = ramazonUsed + alabaUsed;
      const freeSlots = Math.max(0, trunkCap - usedUnits);
      if (freeSlots <= 0) {
        return {
          ok: false,
          msg: `Vehicle trunk full (${usedUnits}/${trunkCap} units across Ramazon + Alaba cargo)! Load into Bag, send to Home Storage, or switch to a Danfo/Truck.`,
        };
      }
      const loadNow = Math.min(unClaimed, freeSlots);
      currentInv[target.itemId] = (currentInv[target.itemId] || 0) + loadNow;
      const nextShipments = shipments.map((s) =>
        s.id === shipmentId ? { ...s, claimedQty: s.claimedQty + loadNow } : s
      );
      updateSave({
        ramazonCargoInventory: currentInv,
        ramazonShipments: nextShipments,
      });
      const hubName = spec ? RAMAZON_BUYER_HUBS[spec.buyerHubId].shortName : 'Lagos Buyer Hub';
      const msg = `Loaded ${target.itemName} × ${loadNow} into Vehicle trunk! Sell bulk at ${hubName} or move to Home Storage for your Office Store.`;
      addFeedMessage(`🚗 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.dayNumber,
      saveData.ramazonShipments,
      saveData.bagInventory,
      saveData.drugInventory,
      saveData.kushGrams,
      saveData.selectedBusId,
      saveData.ramazonCargoInventory,
      saveData.alabaCargoInventory,
      gameState.dayNumber,
      gameState.bus.id,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSendRamazonToHomeStorage = useCallback(
    (source: 'VEHICLE' | 'BAG', itemId: RamazonItemId, qty: number): { ok: boolean; msg: string } => {
      const spec = RAMAZON_PRODUCT_MAP[itemId];
      if (!spec) return { ok: false, msg: 'Unknown Ramazon item.' };
      const boxes = saveData.homeStorageBoxes || [];
      if (boxes.length === 0) {
        const msg = 'Buy a 3D Home Storage Box (₦500,000 · 100 capacity) inside your House first!';
        addFeedMessage(`📦 ${msg}`);
        return { ok: false, msg };
      }
      const freeSpace = getTotalHomeStorageFree(boxes);
      if (freeSpace <= 0) {
        const msg = 'All Home 3D Storage Boxes are full! Buy another box at home or sell stock.';
        addFeedMessage(`📦 ${msg}`);
        return { ok: false, msg };
      }
      const cleanReq = Math.max(1, Math.round(qty));
      const storageId = makeRamazonStorageId(itemId);
      let available = 0;
      const curInv = { ...(saveData.ramazonCargoInventory || {}) };
      const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
      if (source === 'VEHICLE') {
        available = curInv[itemId] || 0;
      } else {
        available = curBag.find((i) => i.id === storageId)?.quantity || 0;
      }
      if (available <= 0) {
        return { ok: false, msg: `No ${spec.name} in ${source === 'VEHICLE' ? 'Vehicle trunk' : 'Driver Bag'}.` };
      }
      const moveQty = Math.min(cleanReq, available, freeSpace);
      const record = buildRamazonStoredItem({
        itemId,
        name: spec.name,
        icon: spec.icon,
        quantity: moveQty,
        description: spec.description,
        effect: `Own Office Store: ₦${getRamazonOfficeResellNaira(itemId).toLocaleString()}/unit (1 sale/2d)`,
      });
      const dep = depositIntoHomeBoxes(boxes, record, moveQty);
      if (dep.depositedQty <= 0) {
        return { ok: false, msg: 'Home Storage Boxes are full.' };
      }
      if (source === 'VEHICLE') {
        const rem = available - dep.depositedQty;
        if (rem <= 0) delete curInv[itemId];
        else curInv[itemId] = rem;
        updateSave({
          ramazonCargoInventory: curInv,
          homeStorageBoxes: dep.updatedBoxes,
        });
      } else {
        const rem = available - dep.depositedQty;
        const nextBag =
          rem > 0
            ? curBag.map((i) => (i.id === storageId ? { ...i, quantity: rem } : i))
            : curBag.filter((i) => i.id !== storageId);
        updateSave({
          bagInventory: nextBag,
          homeStorageBoxes: dep.updatedBoxes,
        });
        setGameState((prev) => ({ ...prev, inventory: nextBag }));
      }
      soundEngine.playCoin();
      const msg = `Sent ${spec.name} × ${dep.depositedQty} to Home Storage! Use or display it inside your room, or sell at Own Office Store for ₦${getRamazonOfficeResellNaira(itemId).toLocaleString()}/unit.`;
      addFeedMessage(`🏠📦 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.homeStorageBoxes,
      saveData.ramazonCargoInventory,
      saveData.bagInventory,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSendAlabaToHomeStorage = useCallback(
    (itemId: AlabaGoodsId, qty: number): { ok: boolean; msg: string } => {
      const spec = ALABA_WHOLESALE_PRODUCT_MAP[itemId];
      if (!spec) return { ok: false, msg: 'Unknown Alaba item.' };
      const boxes = saveData.homeStorageBoxes || [];
      if (boxes.length === 0) {
        const msg = 'Buy a 3D Home Storage Box (₦500,000 · 100 capacity) inside your House first!';
        addFeedMessage(`📦 ${msg}`);
        return { ok: false, msg };
      }
      const freeSpace = getTotalHomeStorageFree(boxes);
      if (freeSpace <= 0) {
        return { ok: false, msg: 'Home 3D Storage Boxes are full! Buy another box at home or sell stock.' };
      }
      const curAlaba = { ...(saveData.alabaCargoInventory || {}) };
      const held = curAlaba[itemId] || 0;
      if (held <= 0) {
        return { ok: false, msg: `No ${spec.name} in your vehicle trunk.` };
      }
      const moveQty = Math.min(Math.max(1, Math.round(qty)), held, freeSpace);
      const record = buildAlabaStoredItem({
        itemId,
        name: spec.name,
        icon: spec.icon,
        quantity: moveQty,
        description: spec.description,
        effect: `Home Use & Display · Wholesale ₦${spec.wholesalePriceNaira.toLocaleString()}/unit`,
      });
      const dep = depositIntoHomeBoxes(boxes, record, moveQty);
      if (dep.depositedQty <= 0) {
        return { ok: false, msg: 'Home Storage Boxes are full.' };
      }
      const rem = held - dep.depositedQty;
      if (rem <= 0) delete curAlaba[itemId];
      else curAlaba[itemId] = rem;
      updateSave({
        alabaCargoInventory: curAlaba,
        homeStorageBoxes: dep.updatedBoxes,
      });
      soundEngine.playCoin();
      const msg = `Stored ${spec.name} × ${dep.depositedQty} in Home Storage! View/use it inside your room anytime.`;
      addFeedMessage(`🏠📦 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.homeStorageBoxes, saveData.alabaCargoInventory, updateSave, addFeedMessage]
  );

  const handleSellRamazonCargo = useCallback(
    (
      itemId: RamazonItemId,
      qty: number,
      targetAccount: 'BANK' | 'WALLET',
      source: 'VEHICLE' | 'BAG' | 'AUTO' = 'AUTO'
    ): { ok: boolean; earnedNaira: number; traceCooled: number; msg: string } => {
      const spec = RAMAZON_PRODUCT_MAP[itemId];
      if (!spec) {
        return { ok: false, earnedNaira: 0, traceCooled: 0, msg: 'Unknown cargo item.' };
      }
      const currentInv = { ...(saveData.ramazonCargoInventory || {}) };
      const curBag = Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameStateRef.current.inventory || [];
      const bagId = makeRamazonStorageId(itemId);
      const inTrunk = currentInv[itemId] || 0;
      const inBag = curBag.find((i) => i.id === bagId)?.quantity || 0;
      const avail =
        source === 'VEHICLE' ? inTrunk : source === 'BAG' ? inBag : inTrunk + inBag;
      if (avail <= 0) {
        return {
          ok: false,
          earnedNaira: 0,
          traceCooled: 0,
          msg: `No ${spec.name} in your ${source === 'BAG' ? 'Driver Bag' : source === 'VEHICLE' ? 'vehicle trunk' : 'vehicle trunk or bag'}.`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const monthKey = getRamazonMonthKey(currentDay);
      const salesKey = `${itemId}_${monthKey}`;
      const monthlySales = { ...(saveData.ramazonMonthlySales || {}) };
      const soldThisMonth = monthlySales[salesKey] || 0;
      const remainingQuota = Math.max(0, spec.monthlyLimit - soldThisMonth);
      if (remainingQuota <= 0) {
        return {
          ok: false,
          earnedNaira: 0,
          traceCooled: 0,
          msg: `Monthly NPC buyer quota reached for ${spec.name} (${spec.monthlyLimit}/month)! Send excess to Home Storage & sell in your Own Office Store.`,
        };
      }
      const sellQty = Math.min(Math.max(1, Math.round(qty)), avail, remainingQuota);
      let takeFromTrunk = 0;
      let takeFromBag = 0;
      if (source === 'VEHICLE') {
        takeFromTrunk = sellQty;
      } else if (source === 'BAG') {
        takeFromBag = sellQty;
      } else {
        takeFromTrunk = Math.min(inTrunk, sellQty);
        takeFromBag = Math.max(0, sellQty - takeFromTrunk);
      }
      const earnedNaira = sellQty * spec.resellPriceNaira;
      const traceCooled = Math.min(saveData.efccTraceMeter ?? 0, sellQty * spec.traceCoolingPerUnit);

      if (takeFromTrunk > 0) {
        const nextInvQty = inTrunk - takeFromTrunk;
        if (nextInvQty <= 0) delete currentInv[itemId];
        else currentInv[itemId] = nextInvQty;
      }
      let nextBag = curBag;
      if (takeFromBag > 0) {
        const nextBagQty = inBag - takeFromBag;
        nextBag =
          nextBagQty > 0
            ? curBag.map((i) => (i.id === bagId ? { ...i, quantity: nextBagQty } : i))
            : curBag.filter((i) => i.id !== bagId);
      }
      monthlySales[salesKey] = soldThisMonth + sellQty;

      const nextWallet = targetAccount === 'WALLET' ? walletNaira + earnedNaira : walletNaira;
      const nextBank = targetAccount === 'BANK' ? bankBalanceNaira + earnedNaira : bankBalanceNaira;
      let nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - traceCooled);
      const hub = RAMAZON_BUYER_HUBS[spec.buyerHubId];
      const audit =
        targetAccount === 'BANK'
          ? evaluateBankMassGainAudit(earnedNaira, `Ramazon Resale (${hub.shortName})`)
          : null;
      if (audit && audit.nextTrace > (saveData.efccTraceMeter ?? 0)) {
        nextTrace = Math.max(0, audit.nextTrace - traceCooled);
      }

      const logEntry: FinanceLogEntry = {
        id: `fin-ramazon-sell-${Date.now()}`,
        title: `Bulk NPC Sale: ${spec.name} × ${sellQty} (${hub.shortName})`,
        amount: earnedNaira,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      updateSave({
        ramazonCargoInventory: currentInv,
        ...(takeFromBag > 0 ? { bagInventory: nextBag } : {}),
        ramazonMonthlySales: monthlySales,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        efccTraceMeter: nextTrace,
        financeLogs: nextLogs,
        ...(audit ? { dailyBankInflowNaira: audit.nextDailyInflow, lastBankInflowDay: audit.dayNum } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        ...(takeFromBag > 0 ? { inventory: nextBag } : {}),
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();

      const msg = `Sold ${spec.name} × ${sellQty} in bulk to ${hub.shortName} for +₦${earnedNaira.toLocaleString()} (LFCC Trace -${traceCooled}%)!`;
      addFeedMessage(`💻 ${msg}`);
      return { ok: true, earnedNaira, traceCooled, msg };
    },
    [
      saveData.ramazonCargoInventory,
      saveData.bagInventory,
      saveData.dayNumber,
      saveData.ramazonMonthlySales,
      saveData.efccTraceMeter,
      saveData.financeLogs,
      gameState.dayNumber,
      walletNaira,
      bankBalanceNaira,
      evaluateBankMassGainAudit,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellRamazonAtOwnOffice = useCallback(
    (
      companyId: string,
      boxId: string,
      itemId: RamazonItemId,
      qty: number
    ): { ok: boolean; earnedNaira: number; msg: string } => {
      const spec = RAMAZON_PRODUCT_MAP[itemId];
      if (!spec) return { ok: false, earnedNaira: 0, msg: 'Unknown Ramazon SKU.' };
      const companies = saveData.cbcCompanies || [];
      const comp = companies.find((c) => c.id === companyId);
      if (!comp) {
        return { ok: false, earnedNaira: 0, msg: 'Register a CBC Company first to sell from your Own Office Store!' };
      }
      const hasOffice =
        Boolean(comp.assignedOfficeId) &&
        (saveData.leasedOffices || []).some((o) => o.officeId === comp.assignedOfficeId);
      if (!hasOffice) {
        return {
          ok: false,
          earnedNaira: 0,
          msg: `Lease an Office & assign it as HQ to ${comp.name} before selling Ramazon stock there.`,
        };
      }
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const lastSaleDay = saveData.lastRamazonOfficeSaleDay ?? 0;
      if (lastSaleDay > 0 && currentDay - lastSaleDay < RAMAZON_OFFICE_SALE_COOLDOWN_DAYS) {
        const nextDayAvail = lastSaleDay + RAMAZON_OFFICE_SALE_COOLDOWN_DAYS;
        const msg = `Own Office Store cooldown: 1 Ramazon retail sale allowed every 2 days (Next sale available Day ${nextDayAvail}).`;
        addFeedMessage(`⏳ ${msg}`);
        return { ok: false, earnedNaira: 0, msg };
      }
      const boxes = saveData.homeStorageBoxes || [];
      const boxIdx = boxes.findIndex((b) => b.id === boxId);
      if (boxIdx < 0) return { ok: false, earnedNaira: 0, msg: 'Selected Home Storage Box not found.' };
      const storageId = makeRamazonStorageId(itemId);
      const removedRes = removeStoredItemFromList(boxes[boxIdx].items || [], storageId, Math.max(1, Math.round(qty)));
      if (!removedRes.removed || removedRes.takenQty <= 0) {
        return { ok: false, earnedNaira: 0, msg: `No ${spec.name} found in ${boxes[boxIdx].label}.` };
      }
      const soldQty = removedRes.takenQty;
      const unitOfficePrice = getRamazonOfficeResellNaira(itemId);
      const earnedNaira = soldQty * unitOfficePrice;
      const updatedBoxes = boxes.map((b, idx) => (idx === boxIdx ? { ...b, items: removedRes.next } : b));

      const traceCooled = Math.min(saveData.efccTraceMeter ?? 0, soldQty * spec.traceCoolingPerUnit);
      const nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - traceCooled);
      const creditToCompanyBank = Boolean(comp.hasCompanyBankAccount);
      const nextCompanies = companies.map((c) =>
        c.id === comp.id
          ? {
              ...c,
              companyBankBalanceNaira: creditToCompanyBank
                ? c.companyBankBalanceNaira + earnedNaira
                : c.companyBankBalanceNaira,
              totalRevenueNaira: c.totalRevenueNaira + earnedNaira,
            }
          : c
      );
      const nextBank = creditToCompanyBank ? bankBalanceNaira : bankBalanceNaira + earnedNaira;
      const logEntry: FinanceLogEntry = {
        id: `fin-ramazon-office-${Date.now()}`,
        title: `Own Office Store Sale (${comp.name}): ${spec.name} × ${soldQty}`,
        amount: earnedNaira,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);

      const nextTaxRecords = addBusinessTaxRevenue(saveData.businessTaxRecords, currentDay, earnedNaira);
      updateSave({
        homeStorageBoxes: updatedBoxes,
        cbcCompanies: nextCompanies,
        bankBalanceNaira: nextBank,
        efccTraceMeter: nextTrace,
        lastRamazonOfficeSaleDay: currentDay,
        businessTaxRecords: nextTaxRecords,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const destLabel = creditToCompanyBank ? `${comp.name} Company Bank` : 'Personal Bank';
      const msg = `Sold ${spec.name} × ${soldQty} at ${comp.name} Office Store (+₦${earnedNaira.toLocaleString()} @ ₦${unitOfficePrice.toLocaleString()}/unit -> ${destLabel})! Next Office Store sale on Day ${currentDay + RAMAZON_OFFICE_SALE_COOLDOWN_DAYS}.`;
      addFeedMessage(`🏢💰 ${msg}`);
      return { ok: true, earnedNaira, msg };
    },
    [
      saveData.cbcCompanies,
      saveData.leasedOffices,
      saveData.dayNumber,
      saveData.lastRamazonOfficeSaleDay,
      saveData.homeStorageBoxes,
      saveData.efccTraceMeter,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleNavigateToRamazonBuyer = useCallback(
    (hubId: RamazonBuyerHubId) => {
      const hub = RAMAZON_BUYER_HUBS[hubId];
      if (!hub) return;
      useDanfoStore.getState().setActiveGpsTarget({
        id: `ramazon-hub-${hubId}`,
        name: hub.name,
        district: hub.district,
        x: hub.x,
        z: hub.z,
        category: 'LANDMARK',
      });
      addFeedMessage(`📍 GPS LOCKED: ${hub.name} (${hub.district}) — pull up to offload Ramazon stock!`);
    },
    [addFeedMessage]
  );

  const handleBuyAlabaGoodsToVehicle = useCallback(
    (
      itemId: AlabaGoodsId,
      qty: number,
      payFrom: 'WALLET' | 'BANK',
      pinDestination = true
    ): { ok: boolean; msg: string } => {
      const spec = ALABA_WHOLESALE_PRODUCT_MAP[itemId];
      if (!spec) return { ok: false, msg: 'Unknown Alaba Market stock.' };
      const cleanQty = Math.max(1, Math.round(qty));
      const activeBusId = saveData.selectedBusId || gameState.bus.id;
      const trunkCap = getRamazonTrunkCapacity(activeBusId);
      const ramazonUsed = (Object.values(saveData.ramazonCargoInventory || {}) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      );
      const currentAlaba = { ...(saveData.alabaCargoInventory || {}) };
      const alabaUsed = (Object.values(currentAlaba) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      );
      const freeSlots = Math.max(0, trunkCap - (ramazonUsed + alabaUsed));
      if (freeSlots < cleanQty) {
        return {
          ok: false,
          msg: `Not enough vehicle trunk space (${freeSlots} free of ${trunkCap} capacity). Upgrade to a Danfo, Pickup, or Truck at Dealership!`,
        };
      }
      const totalCost = spec.buyPriceNaira * cleanQty;
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < totalCost) {
        return {
          ok: false,
          msg: `Need ₦${totalCost.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} to load ${cleanQty}× ${spec.name}.`,
        };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - totalCost : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - totalCost : bankBalanceNaira;
      currentAlaba[itemId] = (currentAlaba[itemId] || 0) + cleanQty;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-alaba-buy-${Date.now()}`,
        title: `Alaba Market Cargo: ${spec.name} × ${cleanQty}`,
        amount: totalCost,
        kind: 'DEBIT',
        category: 'ALABA',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        alabaCargoInventory: currentAlaba,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();

      const hub = ALABA_WHOLESALE_BUYER_HUBS[spec.buyerHubId];
      if (pinDestination && hub) {
        useDanfoStore.getState().setActiveGpsTarget({
          id: `alaba-buyer-${hub.id}`,
          name: hub.name,
          district: hub.district,
          x: hub.x,
          z: hub.z,
          category: 'LANDMARK',
        });
      }
      const msg = `Loaded ${cleanQty}× ${spec.name} into vehicle trunk! Drive to ${hub.shortName} to sell for ₦${(spec.wholesalePriceNaira * cleanQty).toLocaleString()}.`;
      addFeedMessage(`📦 ALABA WHOLESALE LOADED: ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.selectedBusId,
      saveData.ramazonCargoInventory,
      saveData.alabaCargoInventory,
      saveData.dayNumber,
      saveData.financeLogs,
      gameState.bus.id,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleSellAlabaCargoAtHub = useCallback(
    (
      itemId: AlabaGoodsId,
      qty: number,
      targetAccount: 'BANK' | 'WALLET'
    ): { ok: boolean; earnedNaira: number; msg: string } => {
      const spec = ALABA_WHOLESALE_PRODUCT_MAP[itemId];
      if (!spec) return { ok: false, earnedNaira: 0, msg: 'Unknown cargo item.' };
      const currentAlaba = { ...(saveData.alabaCargoInventory || {}) };
      const held = currentAlaba[itemId] || 0;
      if (held <= 0) return { ok: false, earnedNaira: 0, msg: `No ${spec.name} loaded in trunk.` };
      const sellQty = Math.min(held, Math.max(1, Math.round(qty)));
      const earnedNaira = sellQty * spec.wholesalePriceNaira;
      const rem = held - sellQty;
      if (rem <= 0) delete currentAlaba[itemId];
      else currentAlaba[itemId] = rem;

      const nextWallet = targetAccount === 'WALLET' ? walletNaira + earnedNaira : walletNaira;
      const nextBank = targetAccount === 'BANK' ? bankBalanceNaira + earnedNaira : bankBalanceNaira;
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const hub = ALABA_WHOLESALE_BUYER_HUBS[spec.buyerHubId];
      // Legitimate Alaba wholesale invoices cool LFCC audit pressure slightly
      const traceCool = Math.min(saveData.efccTraceMeter ?? 0, sellQty);
      let nextTrace = Math.max(0, (saveData.efccTraceMeter ?? 0) - traceCool);
      const audit =
        targetAccount === 'BANK'
          ? evaluateBankMassGainAudit(earnedNaira, `Alaba Wholesale (${hub.shortName})`)
          : null;
      if (audit && audit.nextTrace > (saveData.efccTraceMeter ?? 0)) {
        nextTrace = Math.max(0, audit.nextTrace - traceCool);
      }

      const logEntry: FinanceLogEntry = {
        id: `fin-alaba-sell-${Date.now()}`,
        title: `Alaba Wholesale Offload: ${spec.name} × ${sellQty} (${hub.shortName})`,
        amount: earnedNaira,
        kind: 'CREDIT',
        category: 'ALABA',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        alabaCargoInventory: currentAlaba,
        alabaWholesaleRevenueTotal: (saveData.alabaWholesaleRevenueTotal ?? 0) + earnedNaira,
        alabaWholesaleTripsCompleted: (saveData.alabaWholesaleTripsCompleted ?? 0) + 1,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        efccTraceMeter: nextTrace,
        financeLogs: nextLogs,
        ...(audit ? { dailyBankInflowNaira: audit.nextDailyInflow, lastBankInflowDay: audit.dayNum } : {}),
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      const msg = `Sold ${sellQty}× ${spec.name} at ${hub.shortName} for +₦${earnedNaira.toLocaleString()}!`;
      addFeedMessage(`🚚 ALABA WHOLESALE SOLD: ${msg}`);
      return { ok: true, earnedNaira, msg };
    },
    [
      saveData.alabaCargoInventory,
      saveData.dayNumber,
      saveData.efccTraceMeter,
      saveData.financeLogs,
      saveData.alabaWholesaleRevenueTotal,
      saveData.alabaWholesaleTripsCompleted,
      gameState.dayNumber,
      walletNaira,
      bankBalanceNaira,
      evaluateBankMassGainAudit,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleNavigateToAlabaBuyer = useCallback(
    (hubId: AlabaWholesaleHubId) => {
      const hub = ALABA_WHOLESALE_BUYER_HUBS[hubId];
      if (!hub) return;
      useDanfoStore.getState().setActiveGpsTarget({
        id: `alaba-buyer-${hubId}`,
        name: hub.name,
        district: hub.district,
        x: hub.x,
        z: hub.z,
        category: 'LANDMARK',
      });
      addFeedMessage(`📍 GPS LOCKED: ${hub.name} (${hub.district}) — drive over to offload Alaba cargo!`);
    },
    [addFeedMessage]
  );

  const handleReduceStreetHeat = useCallback(
    (amount: number, reason?: string) => {
      const curHeat = saveData.streetHeat ?? 0;
      const drop = Math.max(0, Math.round(amount));
      if (drop <= 0) return;
      const nextHeat = Math.max(0, curHeat - drop);
      if (nextHeat !== curHeat) {
        updateSave({ streetHeat: nextHeat });
        if (reason) {
          addFeedMessage(`❄️ HEAT COOLED (-${curHeat - nextHeat}): ${reason} · Street Heat now ${nextHeat}/100.`);
        }
      }
    },
    [saveData.streetHeat, updateSave, addFeedMessage]
  );

  const handleResprayVehicleClearHeat = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; msg: string } => {
      const fee = 18_000;
      const curDay = saveData.dayNumber || gameState.dayNumber || 1;
      if ((saveData.lastVehicleResprayDay ?? 0) >= curDay) {
        return { ok: false, msg: 'Already resprayed plates & body today — try tomorrow or another cool-down spot.' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < fee) {
        return { ok: false, msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for respray & plate swap.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - fee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - fee : bankBalanceNaira;
      const nextHeat = Math.max(0, (saveData.streetHeat ?? 0) - 25);
      const logEntry: FinanceLogEntry = {
        id: `fin-respray-${Date.now()}`,
        title: 'Alaba / Garage Fresh Respray & Plate Refresh',
        amount: fee,
        kind: 'DEBIT',
        category: 'VEHICLE',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: curDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetHeat: nextHeat,
        lastVehicleResprayDay: curDay,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank, financeLogs: nextLogs }));
      soundEngine.playUpgradeChime();
      const msg = `Fresh paint & clean plate registration! Street Heat dropped to ${nextHeat}/100.`;
      addFeedMessage(`🎨 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.dayNumber,
      saveData.lastVehicleResprayDay,
      saveData.streetHeat,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClearRecordAtRegistry = useCallback(
    (payFrom: 'WALLET' | 'BANK' = 'WALLET'): { ok: boolean; msg: string } => {
      const fee = 20_000;
      const curDay = saveData.dayNumber || gameState.dayNumber || 1;
      const curHeat = saveData.streetHeat ?? 0;
      if (curHeat <= 0) {
        return { ok: false, msg: 'Your traffic & street record is already clean (0 Heat).' };
      }
      const avail = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
      if (avail < fee) {
        return { ok: false, msg: `Need ₦${fee.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} for official clearance filing.` };
      }
      const nextWallet = payFrom === 'WALLET' ? walletNaira - fee : walletNaira;
      const nextBank = payFrom === 'BANK' ? bankBalanceNaira - fee : bankBalanceNaira;
      const nextHeat = Math.max(0, curHeat - 25);
      const logEntry: FinanceLogEntry = {
        id: `fin-reg-clear-${Date.now()}`,
        title: 'Civil Registry Official Record Clearance',
        amount: fee,
        kind: 'DEBIT',
        category: 'CIVIL_REGISTRY',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: curDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        bankBalanceNaira: nextBank,
        streetHeat: nextHeat,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({ ...prev, walletNaira: nextWallet, bankBalanceNaira: nextBank, financeLogs: nextLogs }));
      soundEngine.playBankTellerStamp();
      const msg = `Official clearance stamped! Street Heat reduced by -25 (${nextHeat}/100).`;
      addFeedMessage(`🪪 ${msg}`);
      return { ok: true, msg };
    },
    [
      saveData.dayNumber,
      saveData.streetHeat,
      saveData.financeLogs,
      gameState.dayNumber,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      addFeedMessage,
    ]
  );

  const handleClearHeatAtLounge = useCallback((): { ok: boolean; msg: string } => {
    const fee = 15_000;
    const curHeat = saveData.streetHeat ?? 0;
    if (curHeat <= 0) {
      return { ok: false, msg: 'Street Heat is already 0/100!' };
    }
    if (walletNaira < fee) {
      return { ok: false, msg: `Need ₦${fee.toLocaleString()} pocket cash to settle street eyes.` };
    }
    const curDay = saveData.dayNumber || gameState.dayNumber || 1;
    const nextWallet = walletNaira - fee;
    const nextHeat = Math.max(0, curHeat - 20);
    const logEntry: FinanceLogEntry = {
      id: `fin-lounge-heat-${Date.now()}`,
      title: 'VIP Lounge Discreet Street Settlement',
      amount: fee,
      kind: 'DEBIT',
      category: 'SHOP',
      time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
      dayNumber: curDay,
    };
    const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
    updateSave({
      walletNaira: nextWallet,
      streetHeat: nextHeat,
      financeLogs: nextLogs,
    });
    setGameState((prev) => ({ ...prev, walletNaira: nextWallet, financeLogs: nextLogs }));
    soundEngine.playCoin();
    const msg = `Settled street scouts quietly! Street Heat cooled to ${nextHeat}/100.`;
    addFeedMessage(`🕶️ ${msg}`);
    return { ok: true, msg };
  }, [saveData.streetHeat, saveData.dayNumber, saveData.financeLogs, gameState.dayNumber, walletNaira, updateSave, addFeedMessage]);

  const handleOrderMuiloxVipTable = useCallback(
    (table: MuiloxVipTableSpec): boolean => {
      if (walletNaira < table.priceNaira) {
        addFeedMessage(`⚠️ Need ₦${table.priceNaira.toLocaleString()} pocket cash for ${table.name}!`);
        return false;
      }
      const nextWallet = walletNaira - table.priceNaira;
      const nextCred = (saveData.streetCred || 0) + table.streetCredGain;
      const nextHeat = Math.max(0, (saveData.streetHeat ?? 0) - 20);
      const curNeeds = gameStateRef.current.needs || saveData.needs;
      const nextNeeds = {
        ...curNeeds,
        fun: Math.min(100, curNeeds.fun + table.funGain),
        social: Math.min(100, curNeeds.social + table.socialGain),
        energy: Math.min(100, curNeeds.energy + table.energyGain),
      };
      const currentDay = saveData.dayNumber || gameState.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-muilox-${Date.now()}`,
        title: `Club Muilox VIP (${table.name})`,
        amount: table.priceNaira,
        kind: 'DEBIT',
        category: 'SHOP',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        streetCred: nextCred,
        streetHeat: nextHeat,
        needs: nextNeeds,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        streetCred: nextCred,
        needs: nextNeeds,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      addFeedMessage(
        `🥂 MUILOX VIP BOTTLE SERVICE: Popped ${table.name} (-₦${table.priceNaira.toLocaleString()}) · +${table.streetCredGain} Street Cred · Heat cooled to ${nextHeat}/100!`
      );
      return true;
    },
    [walletNaira, saveData.streetCred, saveData.streetHeat, saveData.needs, saveData.dayNumber, saveData.financeLogs, gameState.dayNumber, updateSave, addFeedMessage]
  );

  const handleTalkMuiloxNpc = useCallback(
    (npc: MuiloxLoungeNpc) => {
      const curNeeds = gameStateRef.current.needs || saveData.needs;
      const nextNeeds = {
        ...curNeeds,
        fun: Math.min(100, curNeeds.fun + npc.funGain),
        social: Math.min(100, curNeeds.social + npc.socialGain),
      };
      updateSave({ needs: nextNeeds });
      setGameState((prev) => ({ ...prev, needs: nextNeeds }));
      soundEngine.playCoin();
      addFeedMessage(`🥂 ${npc.name} (Club Muilox): ${npc.greeting}`);
    },
    [saveData.needs, updateSave, addFeedMessage]
  );

  const handleNdleaOutcome = useCallback(
    (outcome: {
      action: 'SEARCH' | 'SETTLE' | 'FLEE';
      caught: boolean;
      corridorName: string;
      contrabandCount: number;
      fineNaira: number;
    }) => {
      if (outcome.action === 'SETTLE' && !outcome.caught) {
        addFeedMessage(`💸 NDLAE CHECKPOINT CLEARED: Slipped past ${outcome.corridorName} after costly settlement.`);
        return;
      }
      if (outcome.action === 'FLEE' && !outcome.caught) {
        const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + 25);
        updateSave({ streetHeat: nextHeat });
        addFeedMessage(`💨 FLED NDLAE STOP (${outcome.corridorName}): Pedaled out fast! Street Heat jumped +25 (${nextHeat}/100)!`);
        useDanfoStore.getState().pushTundaPost(
          {
            eventKey: 'ndlae-flee',
            category: 'CRIME & TRAFFIC',
            statusBadge: 'BREAKING • LIVE',
            location: outcome.corridorName,
            title: `Driver speeds through NDLAE Stop-and-Search along ${outcome.corridorName}!`,
            content: `Tactical officers along ${outcome.corridorName} fired warning whistles as a vehicle bolted past the sniffer dog bay.`,
            comments: [{ user: '@lagos_traffic', text: 'Omo, heat go hot for expressway today!' }],
            baseLikes: 2890,
          },
          45000
        );
        return;
      }
      // Caught: Confiscate ALL drugs across inventory, hidden storage, Kush stash, and fail active Oshodi Courier Run; +1 day jail setback & ₦200k-₦500k bail
      const currentDay = (saveData.dayNumber || gameState.dayNumber || 1) + 1;
      const nextHeat = Math.min(100, (saveData.streetHeat ?? 0) + 15);
      updateSave({
        drugInventory: {},
        vehicleHiddenStorage: {},
        vehicleStorageItems: {},
        kushGrams: 0,
        oshodiCourierRun: null,
        ndleaBustsCount: (saveData.ndleaBustsCount ?? 0) + 1,
        dayNumber: currentDay,
        streetHeat: nextHeat,
      });
      setGameState((prev) => ({
        ...prev,
        dayNumber: currentDay,
      }));
      useDanfoStore.getState().pushTundaPost(
        {
          eventKey: `ndlae-bust-${currentDay}`,
          category: 'TASK FORCE RAID',
          statusBadge: 'BREAKING • LIVE',
          location: outcome.corridorName,
          title: `NDLAE PRESS RELEASE: Sniffer dogs bust ${outcome.contrabandCount} contraband units on ${outcome.corridorName}!`,
          content: `NDLAE Lagos Command paraded confiscated illicit packages intercepted along ${outcome.corridorName}. Suspect's entire drug stash was seized with a ₦${outcome.fineNaira.toLocaleString()} release bail.`,
          comments: [
            { user: '@ndlae_watch', text: 'Third Mainland & Airport Rd checkpoints no dey smile!' },
            { user: '@clean_hustler', text: 'Stay legit and carry zero contraband, zero headache.' },
          ],
          baseLikes: 4120,
        },
        30000
      );
      addFeedMessage(
        `🚨 NDLAE BUST (${outcome.corridorName}): ALL contraband & Kush confiscated, active courier mission lost, +1 day setback, & ₦${outcome.fineNaira.toLocaleString()} impound bail!`
      );
    },
    [
      saveData.streetHeat,
      saveData.dayNumber,
      saveData.ndleaBustsCount,
      gameState.dayNumber,
      updateSave,
      addFeedMessage,
    ]
  );

  // Free Home Parking Slot Park & Retrieve Handlers
  const handleParkVehicleInHomeSlot = useCallback(
    (slotId: string, vehicleId: BusModelId): boolean => {
      const currentMap = { ...(saveData.garageStoredVehicles || {}) };
      if (currentMap[slotId]) {
        addFeedMessage('⚠️ This parking bay is already occupied! Retrieve or swap the parked vehicle first.');
        return false;
      }
      currentMap[slotId] = vehicleId;
      updateSave({ garageStoredVehicles: currentMap });
      const carName = BUS_PRESETS[vehicleId]?.name || vehicleId;
      addFeedMessage(`🅿️ HOME PARKING SAVED: Parked ${carName} in your free residential bay!`);
      return true;
    },
    [saveData.garageStoredVehicles, updateSave, addFeedMessage]
  );

  const handleRetrieveHomeSlotVehicle = useCallback(
    (slotId: string, storedVehicleId: BusModelId, swapCurrentVehicleId: BusModelId | null): boolean => {
      const currentMap = { ...(saveData.garageStoredVehicles || {}) };
      currentMap[slotId] = swapCurrentVehicleId || null;
      const baseBus = BUS_PRESETS[storedVehicleId] || BUS_PRESETS.KEKE_NAPEP;
      const nextBus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
      nextBus.id = storedVehicleId;
      nextBus.upgrades = { ...nextBus.upgrades, ...(saveData.busUpgrades || {}) };
      nextBus.durability = saveData.busDurability ?? 100;
      nextBus.passengers = [];
      const isKeke =
        storedVehicleId === 'KEKE_NAPEP' ||
        storedVehicleId === 'KEKE_EV' ||
        storedVehicleId === 'BOLT_RIDE' ||
        nextBus.capacity <= 5;
      const nextOwnedVehicles = Array.from(
        new Set([...(saveData.ownedVehicles || ['KEKE_NAPEP']), storedVehicleId])
      ) as BusModelId[];
      updateSave({
        garageStoredVehicles: currentMap,
        selectedBusId: storedVehicleId,
        ownedVehicles: nextOwnedVehicles,
      });
      setGameState((prev) => ({
        ...prev,
        bus: nextBus,
        conductor: {
          ...prev.conductor,
          hasConductor: !isKeke,
          name: isKeke ? 'Solo Rider' : 'Rasaki Catch-It',
          nickname: isKeke ? 'Owner-Rider' : 'Agbero Pro',
        },
      }));
      addFeedMessage(`🔑 HOME BAY RETRIEVED: Drove out ${nextBus.name}!`);
      return true;
    },
    [saveData.garageStoredVehicles, saveData.busUpgrades, saveData.busDurability, saveData.ownedVehicles, updateSave, addFeedMessage]
  );

  const handleCompleteOutDriveJob = useCallback(
    (fareNaira: number, acWasOn: boolean) => {
      const currentJob = activeOutDriveJob;
      setActiveOutDriveJob(null);
      useDanfoStore.getState().clearActiveGpsTarget();
      const payout = acWasOn ? fareNaira : Math.round(fareNaira * 0.45);
      const nextWallet = walletNaira + payout;
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const logEntry: FinanceLogEntry = {
        id: `fin-outdrive-earn-${Date.now()}`,
        title: `${currentJob?.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive'} Drop ➔ ${currentJob?.stopName || 'Destination'}`,
        amount: payout,
        kind: 'CREDIT',
        category: 'TRANSPORT',
        time: gameStateRef.current.shiftClockDisplay || '08:00 AM',
        dayNumber: currentDay,
      };
      const nextLogs = [logEntry, ...(saveData.financeLogs || gameStateRef.current.financeLogs || [])].slice(0, 40);
      updateSave({
        walletNaira: nextWallet,
        uberTripsCompleted: (saveData.uberTripsCompleted ?? 0) + 1,
        uberEarningsTotal: (saveData.uberEarningsTotal ?? 0) + payout,
        financeLogs: nextLogs,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: nextWallet,
        financeLogs: nextLogs,
      }));
      soundEngine.playCoin();
      soundEngine.playUpgradeChime();
      addFeedMessage(
        acWasOn
          ? `💎 VIP TRIP COMPLETED: Earned +₦${payout.toLocaleString()} for dropping client at ${currentJob?.stopName || 'destination'}!`
          : `⚠️ AC WAS OFF ON ARRIVAL: Client deducted tip! Paid reduced ₦${payout.toLocaleString()} instead of ₦${fareNaira.toLocaleString()}.`
      );
    },
    [
      activeOutDriveJob,
      walletNaira,
      saveData.dayNumber,
      saveData.financeLogs,
      saveData.uberTripsCompleted,
      saveData.uberEarningsTotal,
      updateSave,
      addFeedMessage,
    ]
  );

  // ── DIGITAL ECOSYSTEM HANDLERS ──────────────────────────────────────────────
  const handleRecordDirectChat = useCallback(
    (msg: DirectPhoneChatMessage) => {
      const prev = directChatsRef.current;
      if (prev.some((m) => m.id === msg.id)) return;
      const next = [...prev, msg].slice(-80);
      directChatsRef.current = next;
      updateSave({ directPhoneChats: next });
    },
    [updateSave]
  );

  // Sync incoming multiplayer 7-digit SMS, Naira transfers & Co-Op / Spaces invites
  const mpDirectSmsEvents = useMultiplayerStore((s) => s.directSmsEvents);
  const mpIncomingPhoneTransfers = useMultiplayerStore((s) => s.incomingPhoneTransfers);
  const mpIncomingPhoneInvites = useMultiplayerStore((s) => s.incomingPhoneInvites);
  const mpConsumePhoneTransfer = useMultiplayerStore((s) => s.consumeIncomingPhoneTransfer);
  const mpConsumePhoneInvite = useMultiplayerStore((s) => s.consumeIncomingPhoneInvite);

  useEffect(() => {
    if (activeSlotId === null || mpDirectSmsEvents.length === 0) return;
    const myNorm = normalizePhoneDigits(saveData.phoneNumber7Digit || '');
    mpDirectSmsEvents.forEach((ev) => {
      if (normalizePhoneDigits(ev.fromPhone) === myNorm) return;
      if (directChatsRef.current.some((m) => m.id === ev.id)) return;
      handleRecordDirectChat({
        id: ev.id,
        peerPhone: ev.fromPhone,
        peerName: ev.fromName,
        sender: 'THEM',
        text: ev.text,
        time: ev.time,
      });
      addFeedMessage(`💬 SMS from ${ev.fromName} (${ev.fromPhone}): "${ev.text}"`);
      soundEngine.playCoin();
    });
  }, [activeSlotId, mpDirectSmsEvents, saveData.phoneNumber7Digit, handleRecordDirectChat, addFeedMessage]);

  useEffect(() => {
    if (activeSlotId === null || mpIncomingPhoneTransfers.length === 0) return;
    mpIncomingPhoneTransfers.forEach((ev) => {
      const amt = Math.max(0, Math.round(ev.amountNaira || 0));
      if (amt > 0) {
        const nextBank = (saveData.bankBalanceNaira ?? 0) + amt;
        updateSave({ bankBalanceNaira: nextBank });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
        appendFinanceLog({
          title: `7-Digit Transfer from ${ev.fromName} (${ev.fromPhone})`,
          amount: amt,
          kind: 'CREDIT',
          category: 'BANK',
        });
        handleRecordDirectChat({
          id: `xfer-in-${ev.id}`,
          peerPhone: ev.fromPhone,
          peerName: ev.fromName,
          sender: 'SYSTEM',
          text: `Received +₦${amt.toLocaleString()} into your Bank Account from ${ev.fromName}.`,
          time: ev.time,
        });
        soundEngine.playCoin();
        addFeedMessage(`💸 RECEIVED +₦${amt.toLocaleString()} via 7-Digit SIM from ${ev.fromName} (${ev.fromPhone})!`);
      }
      mpConsumePhoneTransfer(ev.id);
    });
  }, [
    activeSlotId,
    mpIncomingPhoneTransfers,
    saveData.bankBalanceNaira,
    updateSave,
    appendFinanceLog,
    handleRecordDirectChat,
    addFeedMessage,
    mpConsumePhoneTransfer,
  ]);

  useEffect(() => {
    if (activeSlotId === null || mpIncomingPhoneInvites.length === 0) return;
    mpIncomingPhoneInvites.forEach((ev) => {
      const label = ev.inviteKind === 'COOP_RUN' ? 'Driver + Conductor Co-Op Run' : 'Lagos Spaces Hangout';
      handleRecordDirectChat({
        id: `inv-in-${ev.id}`,
        peerPhone: ev.fromPhone,
        peerName: ev.fromName,
        sender: 'SYSTEM',
        text: `${ev.fromName} invited you to ${label}! Open Lagos Spaces or Co-Op lobby to join.`,
        time: ev.time,
      });
      setGameState((prev) => ({
        ...prev,
        messages: [
          {
            id: `msg-inv-${ev.id}`,
            sender: `${ev.fromName} (${ev.fromPhone})`,
            avatar: ev.inviteKind === 'COOP_RUN' ? '🚌' : '🌐',
            preview: `Invited you to ${label}!`,
            fullText: `${ev.fromName} dialed your 7-digit number (${saveData.phoneNumber7Digit || ''}) and invited you to a live ${label} on multiplayer servers.`,
            timestamp: ev.time,
            unread: true,
            isRead: false,
            createdDay: saveData.dayNumber || 1,
            expiresDay: (saveData.dayNumber || 1) + PHONE_MESSAGE_EXPIRY_DAYS,
          },
          ...(prev.messages || []),
        ],
      }));
      soundEngine.playHorn(false);
      addFeedMessage(`📲 INVITE from ${ev.fromName} (${ev.fromPhone}): Join ${label}!`);
      mpConsumePhoneInvite(ev.id);
    });
  }, [
    activeSlotId,
    mpIncomingPhoneInvites,
    saveData.phoneNumber7Digit,
    handleRecordDirectChat,
    addFeedMessage,
    mpConsumePhoneInvite,
  ]);

  const handleDownloadPhoneApp = useCallback(
    (app: AppMarketItem): { ok: boolean; error?: string } => {
      const currentApps = saveData.downloadedPhoneApps || [];
      const curUninstalled = saveData.uninstalledPhoneApps || [];
      const homeIdMap: Partial<Record<DownloadableAppId, string>> = {
        qcash: 'QCASH',
        '9ja_stocks': '9JA_STOCKS',
        naijavest: 'NAIJA_VEST',
        mybiz: 'MY_BIZ',
        ads_app: 'MY_ADS',
        spaces: 'SERVER_CONNECT',
        solar_hub: 'SOLAR_FIRST',
        ytube: 'YTUBE',
        outdrive_pro: 'OUTDRIVE_PRO',
      };
      const linkedHome = homeIdMap[app.id];
      const alreadyDownloaded = currentApps.includes(app.id);
      if (alreadyDownloaded && (!linkedHome || !curUninstalled.includes(linkedHome))) {
        return { ok: true };
      }
      const net = consumeMobileOrHomeWifiMb(app.sizeMb, { allowPartialDrain: false });
      if (!net.ok) return { ok: false, error: net.error };
      const nextApps = Array.from(new Set([...currentApps, app.id]));
      const nextUninstalled = linkedHome
        ? curUninstalled.filter((id) => id !== linkedHome)
        : curUninstalled;
      updateSave({
        downloadedPhoneApps: nextApps,
        uninstalledPhoneApps: nextUninstalled,
      });
      soundEngine.playUpgradeChime();
      addFeedMessage(
        `📲 APP MARKET: Installed ${app.name} (${net.usedWifi ? 'Home Wi-Fi' : `${net.drainedMb.toFixed(1)} MB mobile data`})!`
      );
      return { ok: true };
    },
    [saveData.downloadedPhoneApps, saveData.uninstalledPhoneApps, consumeMobileOrHomeWifiMb, updateSave, addFeedMessage]
  );

  const handleUninstallPhoneApp = useCallback(
    (appId: DownloadableAppId): { ok: boolean; msg: string } => {
      const spec = APP_MARKET_CATALOG.find((a) => a.id === appId);
      const currentApps = saveData.downloadedPhoneApps || [];
      const curUninstalled = saveData.uninstalledPhoneApps || [];
      const homeIdMap: Partial<Record<DownloadableAppId, string>> = {
        qcash: 'QCASH',
        '9ja_stocks': '9JA_STOCKS',
        naijavest: 'NAIJA_VEST',
        mybiz: 'MY_BIZ',
        ads_app: 'MY_ADS',
        spaces: 'SERVER_CONNECT',
        solar_hub: 'SOLAR_FIRST',
        ytube: 'YTUBE',
        outdrive_pro: 'OUTDRIVE_PRO',
      };
      const linkedHome = homeIdMap[appId];
      const nextApps = currentApps.filter((id) => id !== appId);
      const nextUninstalled = linkedHome
        ? Array.from(new Set([...curUninstalled, linkedHome]))
        : curUninstalled;
      updateSave({
        downloadedPhoneApps: nextApps,
        uninstalledPhoneApps: nextUninstalled,
      });
      soundEngine.playCoin();
      const msg = `Uninstalled ${spec?.name || appId}. Reinstall anytime from App Market.`;
      addFeedMessage(`🗑️ ${msg}`);
      return { ok: true, msg };
    },
    [saveData.downloadedPhoneApps, saveData.uninstalledPhoneApps, updateSave, addFeedMessage]
  );

  const handleUninstallHomeApp = useCallback(
    (homeAppId: string): { ok: boolean; msg: string } => {
      if (homeAppId === 'APP_MARKET') {
        return { ok: false, msg: 'App Market stays on your phone so you can reinstall apps anytime.' };
      }
      const curUninstalled = saveData.uninstalledPhoneApps || [];
      const currentApps = saveData.downloadedPhoneApps || [];
      const homeToMarket: Record<string, DownloadableAppId | undefined> = {
        QCASH: 'qcash',
        '9JA_STOCKS': '9ja_stocks',
        NAIJA_VEST: 'naijavest',
        MY_BIZ: 'mybiz',
        MY_ADS: 'ads_app',
        SERVER_CONNECT: 'spaces',
        SOLAR_FIRST: 'solar_hub',
        YTUBE: 'ytube',
        OUTDRIVE_PRO: 'outdrive_pro',
      };
      const marketId = homeToMarket[homeAppId];
      const nextApps = marketId ? currentApps.filter((id) => id !== marketId) : currentApps;
      const nextUninstalled = Array.from(new Set([...curUninstalled, homeAppId]));
      updateSave({
        downloadedPhoneApps: nextApps,
        uninstalledPhoneApps: nextUninstalled,
      });
      soundEngine.playCoin();
      const msg = `Uninstalled ${homeAppId.replace(/_/g, ' ')}. Reinstall anytime in App Market.`;
      addFeedMessage(`🗑️ ${msg}`);
      return { ok: true, msg };
    },
    [saveData.uninstalledPhoneApps, saveData.downloadedPhoneApps, updateSave, addFeedMessage]
  );

  const handleReinstallHomeApp = useCallback(
    (homeAppId: string): { ok: boolean; msg: string } => {
      const nextUninstalled = (saveData.uninstalledPhoneApps || []).filter((id) => id !== homeAppId);
      updateSave({ uninstalledPhoneApps: nextUninstalled });
      soundEngine.playUpgradeChime();
      const msg = `Reinstalled ${homeAppId.replace(/_/g, ' ')} on Home Screen.`;
      addFeedMessage(`📲 ${msg}`);
      return { ok: true, msg };
    },
    [saveData.uninstalledPhoneApps, updateSave, addFeedMessage]
  );

  const handleSwitchMobileCarrier = useCallback(
    (carrier: MobileCarrierId, useBank: boolean): { ok: boolean; error?: string } => {
      if ((saveData.mobileCarrierId || 'NTM') === carrier) return { ok: true };
      const spec = MOBILE_CARRIERS[carrier];
      if (!spec) return { ok: false, error: 'Unknown carrier.' };
      const fee = spec.simSwitchFeeNaira;
      const avail = useBank ? bankBalanceNaira : walletNaira;
      if (avail < fee) {
        return {
          ok: false,
          error: `Need ₦${fee.toLocaleString()} in ${useBank ? 'Bank' : 'Wallet'} to swap to ${spec.name} SIM.`,
        };
      }
      if (useBank) {
        const nextBank = bankBalanceNaira - fee;
        updateSave({ bankBalanceNaira: nextBank, mobileCarrierId: carrier });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      } else {
        const nextWallet = walletNaira - fee;
        updateSave({ walletNaira: nextWallet, mobileCarrierId: carrier });
        setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      }
      appendFinanceLog({
        title: `Mobile SIM Switch -> ${spec.name}`,
        amount: fee,
        kind: 'DEBIT',
        category: 'BILL',
      });
      soundEngine.playCoin();
      addFeedMessage(`📶 SIM SWAPPED: Now running ${spec.name} (${spec.networkSpeedLabel})!`);
      return { ok: true };
    },
    [saveData.mobileCarrierId, bankBalanceNaira, walletNaira, updateSave, appendFinanceLog, addFeedMessage]
  );

  const handleBuyMobileDataBundle = useCallback(
    (bundleId: string, useBank: boolean): { ok: boolean; bonusMb?: number; error?: string } => {
      const bundle = DATA_BUNDLES.find((b) => b.id === bundleId);
      if (!bundle) return { ok: false, error: 'Bundle not found.' };
      const carrier = saveData.mobileCarrierId || 'NTM';
      const price = getCarrierBundlePrice(bundle, carrier);
      const avail = useBank ? bankBalanceNaira : walletNaira;
      if (avail < price) {
        return {
          ok: false,
          error: `Need ₦${price.toLocaleString()} in ${useBank ? 'Bank' : 'Wallet'} for ${bundle.label}.`,
        };
      }
      const qualifiesStarterPromo = isStarterPromoCarrier(carrier) && !saveData.firstPrepaidPromoClaimed;
      const bonusMb = qualifiesStarterPromo ? STARTER_PROMO_BONUS_MB : 0;
      const curMb = mobileDataMbRef.current ?? saveData.mobileDataMb ?? 0;
      const nextMb = Number((curMb + bundle.mb + bonusMb).toFixed(2));
      mobileDataMbRef.current = nextMb;
      if (useBank) {
        const nextBank = bankBalanceNaira - price;
        updateSave({
          bankBalanceNaira: nextBank,
          mobileDataMb: nextMb,
          ...(qualifiesStarterPromo ? { firstPrepaidPromoClaimed: true } : {}),
        });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      } else {
        const nextWallet = walletNaira - price;
        updateSave({
          walletNaira: nextWallet,
          mobileDataMb: nextMb,
          ...(qualifiesStarterPromo ? { firstPrepaidPromoClaimed: true } : {}),
        });
        setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      }
      appendFinanceLog({
        title: `${MOBILE_CARRIERS[carrier].name} Data (${bundle.label}${bonusMb > 0 ? ` +${bonusMb}MB Promo` : ''})`,
        amount: price,
        kind: 'DEBIT',
        category: 'BILL',
      });
      soundEngine.playCoin();
      if (bonusMb > 0) {
        addFeedMessage(
          `🎁 ${MOBILE_CARRIERS[carrier].name} FIRST TOP-UP BONUS: Loaded ${bundle.label} + ${bonusMb} MB FREE starter pack!`
        );
      } else {
        addFeedMessage(`📶 DATA LOADED: +${bundle.label} on ${MOBILE_CARRIERS[carrier].name}!`);
      }
      return { ok: true, bonusMb };
    },
    [
      saveData.mobileCarrierId,
      saveData.mobileDataMb,
      saveData.firstPrepaidPromoClaimed,
      bankBalanceNaira,
      walletNaira,
      updateSave,
      appendFinanceLog,
      addFeedMessage,
    ]
  );

  const handleSubscribeHomeBroadband = useCallback(
    (provider: HomeBroadbandProvider, useBank: boolean): { ok: boolean; error?: string } => {
      const plan = HOME_BROADBAND_PLANS[provider];
      if (!plan) return { ok: false, error: 'Unknown broadband plan.' };
      const curHb = saveData.homeBroadband || createDefaultHomeBroadband();
      const isRenewal = curHb.provider === provider;
      const cost = isRenewal ? plan.renewalMonthlyNaira : plan.setupAndMonthlyNaira;
      const avail = useBank ? bankBalanceNaira : walletNaira;
      if (avail < cost) {
        return {
          ok: false,
          error: `Need ₦${cost.toLocaleString()} in ${useBank ? 'Bank' : 'Wallet'} to install ${plan.name}.`,
        };
      }
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const nextHb = {
        provider,
        installedDay: currentDay,
        expiresDay: currentDay + plan.durationDays,
        remainingGb: plan.monthlyCapGb,
        monthlyCapGb: plan.monthlyCapGb,
        routerLocation: (provider === 'MOONLINK' ? 'ROOF' : 'ENTRANCE') as 'ROOF' | 'ENTRANCE',
      };
      homeBroadbandRef.current = nextHb;
      const curLayout = saveData.homeFurnitureLayout || {};
      const nextUnplaced = Array.from(
        new Set([
          ...(saveData.unplacedHomeItems || []),
          ...(!curLayout['fiber_router'] ? ['fiber_router'] : []),
          ...(provider === 'MOONLINK' && !curLayout['moonlink_dish'] ? ['moonlink_dish'] : []),
        ])
      );
      if (useBank) {
        const nextBank = bankBalanceNaira - cost;
        updateSave({ bankBalanceNaira: nextBank, homeBroadband: nextHb, unplacedHomeItems: nextUnplaced });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      } else {
        const nextWallet = walletNaira - cost;
        updateSave({ walletNaira: nextWallet, homeBroadband: nextHb, unplacedHomeItems: nextUnplaced });
        setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      }
      appendFinanceLog({
        title: `${plan.name} (30-Day Home Wi-Fi)`,
        amount: cost,
        kind: 'DEBIT',
        category: 'BILL',
      });
      soundEngine.playUpgradeChime();
      addFeedMessage(
        nextUnplaced.includes('fiber_router') || nextUnplaced.includes('moonlink_dish')
          ? `📡 ${plan.name.toUpperCase()} DELIVERED: Open "Place Items" in your House to place your ${provider === 'MOONLINK' ? 'Moonlink Dish & Router' : 'Fiber2 Router'} before Home Wi-Fi goes live!`
          : `📡 ${plan.name.toUpperCase()} RENEWED: ${plan.monthlyCapGb} GB/mo Home Wi-Fi active for 30 days!`
      );
      return { ok: true };
    },
    [saveData.homeBroadband, saveData.dayNumber, saveData.homeFurnitureLayout, saveData.unplacedHomeItems, bankBalanceNaira, walletNaira, updateSave, appendFinanceLog, addFeedMessage]
  );

  const handleVerifyQcash = useCallback(() => {
    const net = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
    if (!net.ok) return;
    const qc = saveData.qcashState || createDefaultQcashState();
    const num = saveData.phoneNumber7Digit || '482-9104';
    updateSave({
      qcashState: {
        ...qc,
        verifiedNumber: num,
      },
    });
    soundEngine.playCoin();
    addFeedMessage(`✅ QCASH VERIFIED: SIM ${num} linked! Tier 1 (₦10k) unlocked.`);
  }, [saveData.qcashState, saveData.phoneNumber7Digit, consumeMobileOrHomeWifiMb, updateSave, addFeedMessage]);

  const handleTakeQcashLoan = useCallback(
    (tier: 1 | 2 | 3 | 4 | 5 | 6): { ok: boolean; error?: string } => {
      const qc = saveData.qcashState || createDefaultQcashState();
      if (!qc.verifiedNumber) return { ok: false, error: 'Verify your 7-digit Lagos number first.' };
      if (qc.creditFrozen) return { ok: false, error: 'Credit frozen due to default! Repay overdue balance first.' };
      if (qc.activeLoan) return { ok: false, error: 'Repay your active Qcash loan before borrowing again.' };
      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const curMonthKey = getRamazonMonthKey(currentDay);
      const loansThisMonth = qc.loanMonthKey === curMonthKey ? qc.monthlyLoansTaken ?? 0 : 0;
      if (loansThisMonth >= QCASH_MONTHLY_LOAN_LIMIT) {
        return {
          ok: false,
          error: `Monthly Qcash limit reached (${QCASH_MONTHLY_LOAN_LIMIT}/${QCASH_MONTHLY_LOAN_LIMIT} loans this month). Try again next month.`,
        };
      }
      if (tier > qc.unlockedTier) return { ok: false, error: `Repay Tier ${qc.unlockedTier} on time to unlock Tier ${tier}.` };
      const spec = QCASH_TIERS.find((t) => t.tier === tier);
      if (!spec) return { ok: false, error: 'Invalid loan tier.' };
      const net = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return { ok: false, error: net.error };

      const nextBank = bankBalanceNaira + spec.borrowNaira;
      updateSave({
        bankBalanceNaira: nextBank,
        qcashState: {
          ...qc,
          loanMonthKey: curMonthKey,
          monthlyLoansTaken: loansThisMonth + 1,
          activeLoan: {
            tier: spec.tier,
            principalNaira: spec.borrowNaira,
            interestNaira: spec.repayNaira - spec.borrowNaira,
            totalDueNaira: spec.repayNaira,
            paidNaira: 0,
            borrowedDay: currentDay,
            dueDay: currentDay + spec.durationDays,
            latePenaltyAppliedDays: 0,
            overdueShameSent: false,
          },
        },
      });
      setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      appendFinanceLog({
        title: `Qcash Tier ${spec.tier} Loan Disbursed (${loansThisMonth + 1}/${QCASH_MONTHLY_LOAN_LIMIT} this mo)`,
        amount: spec.borrowNaira,
        kind: 'CREDIT',
        category: 'LOAN',
      });
      soundEngine.playCoin();
      addFeedMessage(
        `💸 QCASH TIER ${spec.tier}: +₦${spec.borrowNaira.toLocaleString()} credited to Bank (${loansThisMonth + 1}/${QCASH_MONTHLY_LOAN_LIMIT} monthly loans used)! Repay ₦${spec.repayNaira.toLocaleString()} by ${formatGameDate(currentDay + spec.durationDays, 'short')}.`
      );
      return { ok: true };
    },
    [saveData.qcashState, saveData.dayNumber, bankBalanceNaira, consumeMobileOrHomeWifiMb, updateSave, appendFinanceLog, addFeedMessage]
  );

  const handleRepayQcashLoan = useCallback(
    (useBank: boolean): { ok: boolean; error?: string } => {
      const qc = saveData.qcashState || createDefaultQcashState();
      const active = qc.activeLoan;
      if (!active) return { ok: false, error: 'No active Qcash loan.' };
      const remainingDue = Math.max(0, active.totalDueNaira - active.paidNaira);
      const avail = useBank ? bankBalanceNaira : walletNaira;
      if (avail < remainingDue) {
        return {
          ok: false,
          error: `Need ₦${remainingDue.toLocaleString()} in ${useBank ? 'Bank' : 'Wallet'} to settle Qcash.`,
        };
      }
      const net = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return { ok: false, error: net.error };

      const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
      const repaidOnTime = currentDay <= active.dueDay && !qc.creditFrozen;
      const nextTier = (repaidOnTime && active.tier >= qc.unlockedTier ? Math.min(6, active.tier + 1) : qc.unlockedTier) as
        | 1
        | 2
        | 3
        | 4
        | 5
        | 6;
      const nextQc = {
        ...qc,
        unlockedTier: nextTier,
        completedRepayments: (qc.completedRepayments || 0) + 1,
        creditFrozen: false,
        activeLoan: null,
      };
      if (useBank) {
        const nextBank = bankBalanceNaira - remainingDue;
        updateSave({ bankBalanceNaira: nextBank, qcashState: nextQc });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      } else {
        const nextWallet = walletNaira - remainingDue;
        updateSave({ walletNaira: nextWallet, qcashState: nextQc });
        setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      }
      appendFinanceLog({
        title: `Qcash Tier ${active.tier} Full Repayment`,
        amount: remainingDue,
        kind: 'DEBIT',
        category: 'LOAN',
      });
      soundEngine.playUpgradeChime();
      addFeedMessage(
        repaidOnTime && nextTier > qc.unlockedTier
          ? `✅ QCASH REPAID ON TIME: Tier ${nextTier} (₦${QCASH_TIERS[nextTier - 1].borrowNaira.toLocaleString()} limit) UNLOCKED!`
          : `✅ QCASH SETTLED: Paid ₦${remainingDue.toLocaleString()} and cleared loan balance.`
      );
      return { ok: true };
    },
    [saveData.qcashState, saveData.dayNumber, bankBalanceNaira, walletNaira, consumeMobileOrHomeWifiMb, updateSave, appendFinanceLog, addFeedMessage]
  );

  const handleSendNairaToOnlinePlayer = useCallback(
    async (targetPhone: string, targetName: string, amountNaira: number): Promise<{ ok: boolean; error?: string }> => {
      const cleanAmt = Math.max(100, Math.round(amountNaira));
      const useBank = bankBalanceNaira >= cleanAmt;
      if (!useBank && walletNaira < cleanAmt) {
        return { ok: false, error: `Insufficient balance for ₦${cleanAmt.toLocaleString()} transfer.` };
      }
      const net = consumeMobileOrHomeWifiMb(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return { ok: false, error: net.error };
      const res = await useMultiplayerStore
        .getState()
        .sendPhoneNairaTransfer(
          targetPhone,
          saveData.phoneNumber7Digit || '482-9104',
          saveData.playerName || 'Captain',
          cleanAmt
        );
      if (!res.ok) return res;
      if (useBank) {
        const nextBank = bankBalanceNaira - cleanAmt;
        updateSave({ bankBalanceNaira: nextBank });
        setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
      } else {
        const nextWallet = walletNaira - cleanAmt;
        updateSave({ walletNaira: nextWallet });
        setGameState((prev) => ({ ...prev, walletNaira: nextWallet }));
      }
      appendFinanceLog({
        title: `7-Digit Transfer -> ${targetName} (${targetPhone})`,
        amount: cleanAmt,
        kind: 'DEBIT',
        category: 'BANK',
      });
      soundEngine.playCoin();
      addFeedMessage(`💸 SENT ₦${cleanAmt.toLocaleString()} to ${targetName} (${targetPhone})!`);
      return { ok: true };
    },
    [
      bankBalanceNaira,
      walletNaira,
      saveData.phoneNumber7Digit,
      saveData.playerName,
      consumeMobileOrHomeWifiMb,
      updateSave,
      appendFinanceLog,
      addFeedMessage,
    ]
  );

  if (showSplash) {
    return <SplashLoadingScreen onFinishLoading={() => setShowSplash(false)} />;
  }

  if (pendingNewSlotId !== null) {
    return (
      <ErrorBoundary title="Driver Setup Hiccup" onRecover={() => setPendingNewSlotId(null)} recoverLabel="Back to Menu" fullScreen>
        <Suspense fallback={<DarkChunkFallback label="Opening Driver Setup..." />}>
          <CharacterCreation
            slotId={pendingNewSlotId}
            onCancel={() => setPendingNewSlotId(null)}
            onComplete={(payload: NewGameSlotPayload) => {
              const created = startNewSlot(pendingNewSlotId, payload);
              setStartMenuScreen('HOME');
              syncGameStateFromSave(created);
              setPendingNewSlotId(null);
              addFeedMessage(
                `🎉 Slot 0${pendingNewSlotId} ready! Out after 8 years inside — welcome back to Lagos, ${created.playerName}! Your loaned ${
                  (BUS_PRESETS[created.selectedBusId] || BUS_PRESETS.KEKE_NAPEP).name
                } awaits inside Kirikiri Jail Yard.`
              );
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (activeSlotId === null) {
    const slotIds: SaveSlotId[] = [1, 2, 3];
    const savedSlotsCount = slotIds.filter((id) => Boolean(slots[id])).length;

    if (startMenuScreen === 'HOME') {
      return (
        <>
          <ErrorBoundary title="Start Menu Hiccup" fullScreen>
            <StartMenu
              isMuted={isMuted}
              onToggleMute={toggleAudio}
              hasSavedSlots={savedSlotsCount > 0}
              savedSlotsCount={savedSlotsCount}
              graphicsQuality={globalGraphicsQuality}
              onChangeGraphicsQuality={handleChangeGraphicsQuality}
              drivingControlMode={globalDrivingControlMode}
              onChangeDrivingControlMode={handleChangeDrivingControlMode}
              onNewGame={() => {
                const firstEmpty = slotIds.find((id) => !slots[id]);
                if (firstEmpty) {
                  setPendingNewSlotId(firstEmpty);
                } else {
                  setStartMenuScreen('NEW_SLOT_PICKER');
                }
              }}
              onLoadGame={() => setStartMenuScreen('LOAD_SLOTS')}
              onCoopRace={() => setIsCoopModalOpen(true)}
              onOpenPwaInstall={() => setShowPwaModal(true)}
            />
          </ErrorBoundary>
          {isCoopModalOpen && (
            <ErrorBoundary title="Co-Op Lobby Hiccup" onRecover={() => setIsCoopModalOpen(false)}>
              <Suspense fallback={null}>
                <CoopMatchModal
                  isOpen={isCoopModalOpen}
                  onClose={() => setIsCoopModalOpen(false)}
                  playerName={saveData.playerName || 'Captain'}
                  selectedBusId={selectedBusId || 'RUSTIC_VAN'}
                  colorHex={saveData.busColorHex || '#facc15'}
                  onLaunchCoopShift={handleLaunchCoopShift}
                />
              </Suspense>
            </ErrorBoundary>
          )}
          {showPwaModal && (
            <div className="fixed inset-0 z-[100] bg-stone-950/94 flex items-center justify-center p-4 overflow-y-auto">
              <div className="w-full max-w-2xl">
                <ErrorBoundary title="Install Guide Hiccup" onRecover={() => setShowPwaModal(false)}>
                  <Suspense fallback={null}>
                    <PwaInstallBanner forceShow={true} onClose={() => setShowPwaModal(false)} />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </div>
          )}
        </>
      );
    }

    return (
      <ErrorBoundary title="Save Slots Hiccup" onRecover={() => setStartMenuScreen('HOME')} recoverLabel="Back to Start Menu" fullScreen>
        <Suspense fallback={<DarkChunkFallback label="Loading Career Slots..." />}>
          <SaveSlotMenu
            slots={slots}
            mode={startMenuScreen === 'NEW_SLOT_PICKER' ? 'NEW' : 'LOAD'}
            onBackToMenu={() => setStartMenuScreen('HOME')}
            onLoadSlot={(slotId) => {
              const loaded = loadSlot(slotId);
              if (loaded) {
                setStartMenuScreen('HOME');
                syncGameStateFromSave(loaded);
                addFeedMessage(`✅ Resumed Slot 0${slotId}: Welcome back, ${loaded.playerName}!`);
              }
            }}
            onStartNewSlot={(slotId) => {
              setPendingNewSlotId(slotId);
            }}
            onDeleteSlot={(slotId) => {
              deleteSlot(slotId);
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const handleCompleteStoryIntro = () => {
    updateSave({ storyIntroCompleted: true });
    launchTutorialDrive({ ...saveData, storyIntroCompleted: true });
  };

  const handleCompleteTutorialDrive = () => {
    setGameState((prev) => ({
      ...prev,
      screen: 'MENU',
      tutorialSafehouse: {
        active: false,
        targetMeters: SAFEHOUSE_TUTORIAL_METERS,
        completed: true,
      },
    }));
    setStoryCutsceneMode('SAFEHOUSE_ARRIVAL');
  };

  const handleCompleteSafehouseArrival = () => {
    updateSave({ tutorialDriveCompleted: true });
    setStoryCutsceneMode(null);
    setGameState((prev) => ({
      ...prev,
      tutorialSafehouse: {
        active: false,
        targetMeters: SAFEHOUSE_TUTORIAL_METERS,
        completed: true,
      },
    }));
    setIsBankModalOpen(false);
    setIsHome2DOpen(true);
    addFeedMessage(
      '🏠 SAFEHOUSE UNLOCKED: Welcome to your Mushin face-me-I-face-you room! Sleep to save, hustle your Keke, and reach ₦200,000.'
    );
  };

  if (storyCutsceneMode !== null) {
    return (
      <ErrorBoundary title="Story Scene Hiccup" onRecover={() => setStoryCutsceneMode(null)} recoverLabel="Continue" fullScreen>
        <Suspense fallback={<DarkChunkFallback label="Loading Lagos Story..." />}>
          <StoryIntroCutscene
            mode={storyCutsceneMode}
            playerName={saveData.playerName || 'Captain'}
            graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
            onCompleteIntro={handleCompleteStoryIntro}
            onCompleteSafehouse={handleCompleteSafehouseArrival}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }



  const isAnyBuildingOverlayOpen =
    isBankModalOpen ||
    isHome2DOpen ||
    isInventoryOpen ||
    isMapOpen ||
    isPhoneOpen ||
    isConductorModalOpen ||
    isKoloOpen ||
    isAjoOpen ||
    isLeaderboardOpen ||
    isDealershipOpen ||
    isCoopModalOpen ||
    isLaptopOpen ||
    isTabletOpen ||
    isHotel2DOpen !== null ||
    showIncoming200kCall ||
    showWireMuilox10kCall ||
    showDanfoOfferModal;

  const currentPhoneNumber = saveData.phoneNumber7Digit || '482-9104';
  const currentCarrierId = saveData.mobileCarrierId || 'NTM';
  const currentMobileDataMb = saveData.mobileDataMb ?? 180;
  const currentDownloadedApps = saveData.downloadedPhoneApps || [];
  const currentHomeBroadband = saveData.homeBroadband || createDefaultHomeBroadband();
  const currentQcashState = saveData.qcashState || createDefaultQcashState();
  const currentDirectChats = saveData.directPhoneChats || [];
  const hasActiveMoonlinkDish = Boolean(
    currentHomeBroadband.provider === 'MOONLINK' &&
      (currentHomeBroadband.expiresDay || 0) >= (saveData.dayNumber || gameState.dayNumber || 1)
  );

  const activeMonthKey = String(getRamazonMonthKey(saveData.dayNumber || gameState.dayNumber || 1));
  const activeWeekKey = getFraudWeekKey(saveData.dayNumber || gameState.dayNumber || 1);
  const ramazonMonthlyDealsUsed = (saveData.ramazonMonthlyDeals || {})[activeMonthKey] || 0;
  const wireColeMonthlyDealsUsed = (saveData.wireColeMonthlyDeals || {})[activeMonthKey] || 0;
  const weeklyFraudHacksUsed =
    saveData.weeklyFraudHackWeekKey === activeWeekKey ? saveData.weeklyFraudHackCount ?? 0 : 0;
  const weeklyDarkwebUses =
    saveData.weeklyDarkwebWeekKey === activeWeekKey ? saveData.weeklyDarkwebCount ?? 0 : 0;

  const phoneEcosystemProps = {
    dirtyFundsNaira: saveData.dirtyFundsNaira ?? 0,
    phoneNumber7Digit: currentPhoneNumber,
    mobileCarrierId: currentCarrierId,
    mobileDataMb: currentMobileDataMb,
    firstPrepaidPromoClaimed: Boolean(saveData.firstPrepaidPromoClaimed),
    downloadedPhoneApps: currentDownloadedApps,
    uninstalledPhoneApps: saveData.uninstalledPhoneApps || [],
    homeBroadband: currentHomeBroadband,
    qcashState: currentQcashState,
    directPhoneChats: currentDirectChats,
    atHome: isHome2DOpen,
    initialApp: phoneInitialApp,
    onConsumeOnlineData: consumeMobileOrHomeWifiMb,
    onDownloadPhoneApp: handleDownloadPhoneApp,
    onUninstallPhoneApp: handleUninstallPhoneApp,
    onUninstallHomeApp: handleUninstallHomeApp,
    onReinstallHomeApp: handleReinstallHomeApp,
    onSwitchMobileCarrier: handleSwitchMobileCarrier,
    onBuyMobileDataBundle: handleBuyMobileDataBundle,
    onSubscribeHomeBroadband: handleSubscribeHomeBroadband,
    onVerifyQcash: handleVerifyQcash,
    onTakeQcashLoan: handleTakeQcashLoan,
    onRepayQcashLoan: handleRepayQcashLoan,
    onRecordDirectChat: handleRecordDirectChat,
    onSendNairaToOnlinePlayer: handleSendNairaToOnlinePlayer,
    onOpenWorldMap: () => {
      setIsPhoneOpen(false);
      setPhoneInitialApp(undefined);
      setIsMapOpen(true);
    },
    isDrugMissionActive,
    wireColeTotalUsdTraded: saveData.wireColeTotalUsdTraded ?? 0,
    muilox10kInviteUnlocked: Boolean(saveData.muilox10kInviteUnlocked),
    onWireColeCashout: handleWireColeCashout,
    onSwapBtcToCoin: handleSwapBtcToCoin,
    onMoveLaptopBtcToNaijaVest: handleMoveLaptopBtcToNaijaVest,
    lastOshodiCourierDay: saveData.lastOshodiCourierDay ?? -30,
    oshodiCourierRun: saveData.oshodiCourierRun ?? null,
    kushGrams: saveData.kushGrams ?? 0,
    onStartOshodiCourierRun: handleStartOshodiCourierRun,
    onBuyBulkKush: handleBuyBulkKush,
    wireColePayoutTickets: saveData.wireColePayoutTickets || [],
    exportPayoutTickets: saveData.exportPayoutTickets || [],
    ramazonShipments: saveData.ramazonShipments || [],
    ramazonCargoInventory: saveData.ramazonCargoInventory || {},
    ramazonMonthlySales: saveData.ramazonMonthlySales || {},
    ramazonMonthlyDealsUsed,
    wireColeMonthlyDealsUsed,
    alabaCargoInventory: saveData.alabaCargoInventory || {},
    bagInventory: Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameState.inventory || [],
    homeStorageBoxes: saveData.homeStorageBoxes || [],
    lastRamazonOfficeSaleDay: saveData.lastRamazonOfficeSaleDay ?? 0,
    onOrderRamazonItem: handleOrderRamazonItem,
    onClaimRamazonShipment: handleClaimRamazonShipment,
    onPinApapaPort: handlePinApapaPort,
    onSendRamazonToHomeStorage: handleSendRamazonToHomeStorage,
    onSellRamazonAtOwnOffice: handleSellRamazonAtOwnOffice,
    onNavigateToRamazonBuyer: handleNavigateToRamazonBuyer,
    onNavigateToAlabaBuyer: handleNavigateToAlabaBuyer,
    cbcCompanies: saveData.cbcCompanies || [],
    leasedOffices: saveData.leasedOffices || [],
    officeEmployees: saveData.officeEmployees || [],
    unilagEnrollment: saveData.unilagEnrollment || {
      activeDegreeId: null,
      progressByDegree: {},
      completedDegrees: [],
      activeCareerId: null,
      careerShiftsCompleted: 0,
      lastCareerSalaryDay: 0,
    },
    onRegisterCbcCompany: handleRegisterCbcCompany,
    onRequestCompanyBankAccount: handleRequestCompanyBankAccount,
    onBuyWholesaleStoreStock: handleBuyWholesaleStoreStock,
    onResellStoreStock: handleResellStoreStock,
    onDepositCompanyBank: handleDepositCompanyBank,
    onWithdrawCompanyBank: handleWithdrawCompanyBankToPersonal,
    businessTaxRecords: saveData.businessTaxRecords || {},
    onFileBusinessTax: handleFileBusinessTax,
    onLeaseOfficeSpace: handleLeaseOfficeSpace,
    onAssignCompanyOffice: handleAssignCompanyOffice,
    onHireOfficeNpc: handleHireOfficeNpc,
    onManageOfficeNpc: handleManageOfficeNpc,
    onWorkUnilagCareerShift: handleWorkUnilagCareerShift,
    phoneRooted: Boolean(saveData.phoneRooted),
    onRootPhone: handleRootPhone,
    importedResaleUnits: saveData.importedResaleUnits || [],
    onSellImportedVehicle: handleSellImportedVehicle,
    onSellProperty: handleSellProperty,
    onToggleStreetDealer: handleToggleStreetDealer,
    onUpgradeStreetDealer: handleUpgradeStreetDealer,
    onBuyDarkwebDeal: handleBuyDarkwebDeal,
    insiderStockTips: saveData.insiderStockTips || [],
    onBuyInsiderStockTip: handleBuyInsiderStockTip,
    onSellBulkToAhmeda: handleSellBulkToAhmeda,
    ahmedaTotalBulkSoldNaira: saveData.ahmedaTotalBulkSoldNaira ?? 0,
    onEnterOffice2D: (officeId: string) => {
      setIsPhoneOpen(false);
      setPhoneInitialApp(undefined);
      setRequestedOffice2DId(officeId);
    },
    onOrderChowdeckFood: handleOrderChowdeckFood,
    phoneLeftAtHome: Boolean(saveData.phoneLeftAtHome),
    phoneChargingOnTable: Boolean(saveData.phoneChargingOnTable),
    phoneHealth: saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 },
    phoneIssues: saveData.phoneIssues || { battery: false, chargingPort: false, screen: false },
    phoneHotspotEnabled: Boolean(saveData.phoneHotspotEnabled),
    hotspotConnectedLaptop: Boolean(saveData.hotspotConnectedLaptop),
    hotspotConnectedTablet: Boolean(saveData.hotspotConnectedTablet),
    tabletOwned: Boolean(saveData.tabletOwned),
    tabletInBag: Boolean(saveData.tabletInBag),
    isHomeBroadbandPlaced,
    onToggleHotspot: handleToggleHotspot,
    onToggleHotspotDevice: handleToggleHotspotDevice,
    onOpenTablet: () => {
      setIsPhoneOpen(false);
      setIsTabletOpen(true);
    },
    ownedExportBusinesses: saveData.ownedExportBusinesses || [],
    islandDealership: saveData.islandDealership,
    businessWeeklyAds: saveData.businessWeeklyAds || [],
    onLaunchBusinessWeeklyAd: handleLaunchBusinessWeeklyAd,
    portStoredVehicles: saveData.portStoredVehicles || [],
    accidentRepairTasks: saveData.accidentRepairTasks || [],
    ownedAutoParts: saveData.ownedAutoParts || {},
    hasImportLicense: Boolean(saveData.hasImportLicense),
    onBuyImportLicense: handleBuyImportLicense,
    ownedFreightShips: saveData.ownedFreightShips || [],
    freightVoyages: saveData.freightVoyages || [],
    onSendAlabaToHomeStorage: handleSendAlabaToHomeStorage,
  };

  const homeEcosystemProps = {
    homeBroadband: currentHomeBroadband,
    mobileDataMb: currentMobileDataMb,
    mobileCarrierId: currentCarrierId,
    onConsumeOnlineData: consumeMobileOrHomeWifiMb,
    onOpenBroadbandSettings: () => {
      openPhoneWithCheck('DATA_SETTINGS');
    },
    onReduceStreetHeat: handleReduceStreetHeat,
    streetHeat: saveData.streetHeat ?? 0,
    homeStorageBoxes: saveData.homeStorageBoxes || [],
    vehicleHiddenStorage: saveData.vehicleHiddenStorage || {},
    vehicleStorageItems: saveData.vehicleStorageItems || {},
    installedHiddenStorageVehicles: saveData.installedHiddenStorageVehicles || {},
    drugInventory: saveData.drugInventory || {},
    kushGrams: saveData.kushGrams ?? 0,
    onBuyHomeStorageBox: handleBuyHomeStorageBox,
    onTransferStorageItem: handleTransferStorageItem,
    onDeleteStorageItem: handleDeleteStorageItem,
    fridgeItems: saveData.fridgeItems || [],
    cupboardItems: saveData.cupboardItems || [],
    onCookAtStove: handleCookAtStove,
    onEatStoredFood: handleEatStoredKitchenFood,
    onEatBagFood: handleEatBagFood,
    laptopBroken: Boolean(saveData.laptopBroken),
    laptopHealth: saveData.laptopHealth ?? 100,
    laptopInBag: Boolean(saveData.laptopInBag),
    onToggleLaptopInBag: handleToggleLaptopInBag,
    onOpenBag: () => setIsInventoryOpen(true),
    homeFurnitureLayout: saveData.homeFurnitureLayout || {},
    unplacedHomeItems,
    onPlaceHomeItem: handlePlaceHomeItem,
    onQueueUnplacedHomeItem: handleQueueUnplacedHomeItem,
    phoneLeftAtHome: Boolean(saveData.phoneLeftAtHome),
    phoneChargingOnTable: Boolean(saveData.phoneChargingOnTable),
    phoneTableKey: saveData.phoneTableKey || null,
    phoneHealth: saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 },
    phoneIssues: saveData.phoneIssues || { battery: false, chargingPort: false, screen: false },
    onDropPhoneOnTable: handleDropPhoneOnTable,
    onPickUpPhoneFromTable: handlePickUpPhoneFromTable,
    isSolarMpptPlaced,
    isHomeBroadbandPlaced,
    tabletOwned: Boolean(saveData.tabletOwned),
    onOpenTablet: () => setIsTabletOpen(true),
    homeDisplayImports: saveData.homeDisplayImports || [],
    lastImportUseByStorageId: saveData.lastImportUseByStorageId || {},
    onUseOrDisplayImportedAtHome: handleUseOrDisplayImportedAtHome,
    homeActionAlert,
    onDismissHomeActionAlert: () => setHomeActionAlert(null),
    onSwitchToAvailableRideAndWork: handleSwitchToAvailableRideAndWork,
  };

  const laptopEcosystemProps = {
    homeBroadband: currentHomeBroadband,
    mobileDataMb: currentMobileDataMb,
    mobileCarrierId: currentCarrierId,
    onConsumeOnlineData: consumeMobileOrHomeWifiMb,
    onOpenDataTopUp: () => {
      setIsLaptopOpen(false);
      openPhoneWithCheck('DATA_SETTINGS');
    },
    dayNumber: saveData.dayNumber || gameState.dayNumber || 1,
    wireColeTotalUsdTraded: saveData.wireColeTotalUsdTraded ?? 0,
    muilox10kInviteUnlocked: Boolean(saveData.muilox10kInviteUnlocked),
    laptopFraudRunsCompleted: saveData.laptopFraudRunsCompleted ?? 0,
    weeklyFraudHacksUsed,
    weeklyDarkwebUses,
    dirtyFundsNaira: saveData.dirtyFundsNaira ?? 0,
    wireColeMonthlyDealsUsed,
    ramazonMonthlyDealsUsed,
    usdtNairaPrice: saveData.naijaVest?.marketPricesNaira?.USDT,
    laptopTier: saveData.laptopTier ?? 'STANDARD',
    hackedRigReserveCount: saveData.hackedRigReserveCount ?? 0,
    onActivateReserveHackedRig: handleActivateReserveHackedRig,
    onStartFraudTry: handleStartFraudTry,
    onCompleteFraudMiniGame: handleCompleteFraudMiniGame,
    onWireColeCashout: handleWireColeCashout,
    onMoveLaptopBtcToNaijaVest: handleMoveLaptopBtcToNaijaVest,
    wireColePayoutTickets: saveData.wireColePayoutTickets || [],
    selectedBusId: saveData.selectedBusId || gameState.bus.id,
    ramazonShipments: saveData.ramazonShipments || [],
    ramazonCargoInventory: saveData.ramazonCargoInventory || {},
    ramazonMonthlySales: saveData.ramazonMonthlySales || {},
    bagInventory: Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameState.inventory || [],
    homeStorageBoxes: saveData.homeStorageBoxes || [],
    alabaWholesaleRevenueTotal: saveData.alabaWholesaleRevenueTotal ?? 0,
    onOrderRamazonItem: handleOrderRamazonItem,
    onClaimRamazonShipment: handleClaimRamazonShipment,
    onPinApapaPort: handlePinApapaPort,
    onSendRamazonToHomeStorage: handleSendRamazonToHomeStorage,
    onNavigateToRamazonBuyer: handleNavigateToRamazonBuyer,
    laptopBroken: Boolean(saveData.laptopBroken),
    laptopHealth: saveData.laptopHealth ?? 100,
    laptopInBag: Boolean(saveData.laptopInBag),
    ownedLaptopSoftware: saveData.ownedLaptopSoftware || [],
    lastTraceScrubDay: saveData.lastTraceScrubDay ?? 0,
    onBuyLaptopSoftware: handleBuyLaptopSoftware,
    onUninstallLaptopSoftware: handleUninstallLaptopSoftware,
    onScrubLaptopTrace: handleScrubLaptopTrace,
    onToggleLaptopInBag: handleToggleLaptopInBag,
    onOpenMyBizOnPhone: () => {
      setIsLaptopOpen(false);
      openPhoneWithCheck('MY_BIZ');
    },
    hasImportLicense: Boolean(saveData.hasImportLicense),
    onBuyImportLicense: handleBuyImportLicense,
    atHome: isHome2DOpen,
    atHotelOrOffice: Boolean(isHotel2DOpen || (requestedOffice2DId && gameState.screen !== 'SHIFT_ACTIVE')),
    hotelOrOfficeLabel: isHotel2DOpen
      ? 'Hotel Suite Power'
      : requestedOffice2DId
        ? 'Office Suite Power'
        : undefined,
    isHomeBroadbandPlaced,
    phoneLeftAtHome: Boolean(saveData.phoneLeftAtHome),
    phoneBatteryPercent: saveData.phoneBatteryPercent ?? 88,
    phoneHotspotEnabled: Boolean(saveData.phoneHotspotEnabled),
    hotspotConnectedLaptop: Boolean(saveData.hotspotConnectedLaptop),
    onConnectHotspot: () => handleToggleHotspotDevice('LAPTOP', true),
    laptopTunnelConnected: Boolean(saveData.laptopTunnelConnected),
    laptopTunnelNode: (saveData.laptopTunnelNode as ProxyTunnelNodeId) || 'nl-ams',
    laptopTunnelIp: saveData.laptopTunnelIp || '185.220.101.42',
    proxySocksExpiresDay: saveData.proxySocksExpiresDay ?? 0,
    proxySocksAutoRenew: saveData.proxySocksAutoRenew !== false,
    onToggleLaptopTunnel: handleToggleLaptopTunnel,
    onSwitchTunnelNode: handleSwitchTunnelNode,
    onRotateTunnelIp: handleRotateTunnelIp,
    onToggleProxyAutoRenew: handleToggleProxyAutoRenew,
  };

  const inventoryRepairProps = {
    phoneHealth: saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 },
    phoneIssues: saveData.phoneIssues || { battery: false, chargingPort: false, screen: false },
    phoneRepairTrained: Boolean(saveData.phoneRepairTrained),
    laptopRepairTrained: Boolean(saveData.laptopRepairTrained),
    phoneLeftAtHome: Boolean(saveData.phoneLeftAtHome),
    tabletOwned: Boolean(saveData.tabletOwned),
    tabletInBag: Boolean(saveData.tabletInBag),
    onToggleTabletInBag: handleToggleTabletInBag,
    onDiyRepairPhonePart: handleDiyRepairPhonePart,
    onDiyRepairLaptop: handleDiyRepairLaptop,
    onOpenLaptop: () => {
      setIsInventoryOpen(false);
      setIsLaptopOpen(true);
    },
    onOpenTablet: () => {
      setIsInventoryOpen(false);
      setIsTabletOpen(true);
    },
  };

  if (isHome2DOpen && gameState.screen !== 'SHIFT_ACTIVE') {
    return (
      <ErrorBoundary
        title="Room View Hiccup"
        recoverLabel="🔄 Retry Room"
        secondaryLabel="Back to Dispatch"
        onSecondaryRecover={() => {
          setShowHomeSpawnStopModal(false);
          setIsHome2DOpen(false);
          setGameState((prev) => ({ ...prev, screen: 'MENU' }));
        }}
        fullScreen
      >
      <Suspense fallback={<DarkChunkFallback label="Entering Your Room..." />}>
        <PlayerHome2D
          gameState={{
            ...gameState,
            walletNaira: saveData.walletNaira,
            bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
            streetCred: saveData.streetCred,
          }}
          homeTierIndex={saveData.homeTierIndex ?? 0}
          ownedFurniture={saveData.ownedFurniture ?? []}
          playerGender={saveData.playerGender || 'MALE'}
          equippedOutfitId={saveData.equippedOutfitId || 'lagos_hustler'}
          ownedOutfitIds={saveData.ownedOutfitIds || ['lagos_hustler']}
          onEquipOutfit={(outfitId: string) => {
            const curDay = saveData.dayNumber || gameState.dayNumber || 1;
            const canCool = (saveData.lastOutfitHeatCoolDay ?? 0) < curDay && (saveData.streetHeat ?? 0) > 0 && outfitId !== saveData.equippedOutfitId;
            const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
            updateSave({
              equippedOutfitId: outfitId,
              ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
            });
            if (canCool) addFeedMessage(`🕶️ FRESH DISGUISE: Changed look (-10 Street Heat · now ${nextHeat}/100)!`);
          }}
          onBuyOutfit={(outfit: PlayerOutfit) => {
            const currentCash = saveData.walletNaira;
            if (currentCash < outfit.priceNaira) {
              addFeedMessage(
                `⚠️ Need ₦${outfit.priceNaira.toLocaleString()} pocket cash to buy ${outfit.name}!`
              );
              return false;
            }
            const nextCash = currentCash - outfit.priceNaira;
            const nextOwned = Array.from(
              new Set([...(saveData.ownedOutfitIds || ['lagos_hustler']), outfit.id])
            );
            const curDay = saveData.dayNumber || gameState.dayNumber || 1;
            const canCool = (saveData.streetHeat ?? 0) > 0;
            const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
            updateSave({
              walletNaira: nextCash,
              ownedOutfitIds: nextOwned,
              equippedOutfitId: outfit.id,
              ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
            });
            setGameState((prev) => ({
              ...prev,
              walletNaira: nextCash,
            }));
            if (canCool) addFeedMessage(`🕶️ NEW FIT DISGUISE: Heat cooled by -10 (${nextHeat}/100)!`);
            return true;
          }}
          onUpdateHomeState={(updates) => {
            if (typeof updates.homeTierIndex === 'number') {
              const tier = HOUSE_TIERS[updates.homeTierIndex];
              const nextUnlocked = Array.from(
                new Set([
                  ...(saveData.unlockedHouses || ['FACE_ME_I_SLAP_YOU']),
                  ...(tier ? [tier.id] : []),
                ])
              );
              updateSave({
                ...updates,
                activeHouseId: tier ? tier.id : saveData.activeHouseId,
                unlockedHouses: nextUnlocked,
              });
            } else {
              updateSave(updates);
            }
          }}
          onUpdateWalletAndCred={(walletDelta, credDelta = 0, staminaSet) => {
            const currentWallet = saveData.walletNaira;
            const currentCred = saveData.streetCred;
            const nextWallet = Math.max(0, currentWallet + walletDelta);
            const nextCred = Math.max(0, currentCred + credDelta);
            updateSave({ walletNaira: nextWallet, streetCred: nextCred });
            setGameState((prev) => ({
              ...prev,
              walletNaira: nextWallet,
              streetCred: nextCred,
              needs: staminaSet
                ? { ...prev.needs, energy: staminaSet, hunger: Math.max(prev.needs.hunger, 85) }
                : prev.needs,
            }));
          }}
          onGoToDrive={handleRequestHomeGoToWork}
          onExitDoor={handleExitHouseDoor}
          onAdvanceTime={handleAdvanceWorldTime}
          onConsumeNoodles={handleConsumeNoodlesFromHome}
          onUpdateNeeds={handleUpdateNeeds}
          ctaLabel="🚌 Go To Work"
          danfoSpawnedAtBusStop={Boolean(saveData.danfoSpawnedAtBusStop)}
          powerBand={saveData.powerBand ?? 'C'}
          solarPackageId={saveData.solarPackageId ?? null}
          solarBatteryType={saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID'}
          solarBatteryCount={saveData.solarBatteryCount ?? 0}
          solarInverterOn={saveData.solarInverterOn !== false}
          homeAppliances={saveData.homeAppliances}
          graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
          homePowerSummary={homePowerSummary}
          ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
          activeVehicleId={activeSelectedVehicleId}
          onSelectPowerBand={handleSelectPowerBand}
          onChargeEvAtHome={handleChargeEvAtHome}
          onBuyGenerator={handleBuyHomeGenerator}
          onToggleGenerator={handleToggleHomeGenerator}
          onToggleSolarInverter={handleToggleSolarInverter}
          onToggleHomeAppliance={handleToggleHomeAppliance}
          onRefuelGeneratorWithJerrycan={handleRefuelHomeGenerator}
          onServiceGenerator={handleServiceGenerator}
          onUpgradeSolarBattery={handleUpgradeSolarBattery}
          homeWallColor={saveData.homeWallColor ?? '#f1f5f9'}
          homeTrimColor={saveData.homeTrimColor ?? '#334155'}
          onChangeHousePaint={handleChangeHousePaint}
          phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
          hasPowerBank={Boolean(saveData.hasPowerBank)}
          powerBankPercent={saveData.powerBankPercent ?? 0}
          heatFatigue={Boolean(saveData.heatFatigue)}
          onChargePhone={handleChargePhone}
          onUsePowerBank={handleUsePowerBank}
          onCollectNeighborTip={handleCollectNeighborPhoneTip}
          onSetSleepQuality={(updates) => {
            updateSave(updates);
            setGameState((prev) => ({ ...prev, ...updates }));
          }}
          onOpenPhone={() => openPhoneWithCheck()}
          onOpenMap={() => setIsMapOpen(true)}
          wireStatus={saveData.wireStatus ?? 'UNMET'}
          laptopOwned={Boolean(saveData.laptopOwned)}
          efccTraceMeter={saveData.efccTraceMeter ?? 0}
          onOpenLaptop={() => setIsLaptopOpen(true)}
          {...homeEcosystemProps}
          onBackToMenu={() => {
            setShowHomeSpawnStopModal(false);
            setIsLaptopOpen(false);
            setIsHome2DOpen(false);
            setGameState((prev) => ({ ...prev, screen: 'MENU' }));
          }}
        />
        {showHomeSpawnStopModal && (
          <div className="fixed inset-0 z-[130] bg-stone-950/92 flex items-center justify-center p-3 sm:p-5">
            <div className="w-full max-w-2xl max-h-[88dvh] bg-stone-900 border border-amber-400/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              <div className="px-4 py-3.5 border-b border-stone-800 flex items-center justify-between gap-3 bg-stone-950/70">
                <div>
                  <h2 className="text-sm sm:text-base font-['Bungee'] text-amber-400 tracking-wide flex items-center gap-2">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>CHOOSE STARTING BUS STOP (5 HUBS MAX)</span>
                  </h2>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Pick from 5 official work spawn hubs (3 Mainland • 2 Island incl. CMS) to deploy your {activeBusPreset.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHomeSpawnStopModal(false)}
                  className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Close bus stop picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 py-3 border-b border-stone-800 space-y-2.5 bg-stone-900">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'ALL', label: `All ${WORK_SPAWN_BUS_STOPS.length} Hubs (${WORK_SPAWN_BUS_STOPS.length})` },
                      {
                        id: 'MAINLAND',
                        label: `Mainland (${WORK_SPAWN_BUS_STOPS.filter((s) => s.corridor === 'MAINLAND').length}/3)`,
                      },
                      {
                        id: 'ISLAND',
                        label: `Island incl. CMS & Epe (${WORK_SPAWN_BUS_STOPS.filter((s) => s.corridor === 'ISLAND').length}/3)`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHomeSpawnCorridorFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                        homeSpawnCorridorFilter === tab.id
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
                {WORK_SPAWN_BUS_STOPS.filter((hub) => {
                  if (homeSpawnCorridorFilter === 'MAINLAND' && hub.corridor !== 'MAINLAND') return false;
                  if (homeSpawnCorridorFilter === 'ISLAND' && hub.corridor !== 'ISLAND') return false;
                  return true;
                }).map((hub) => {
                  const stop = getBusStopByUid(hub.uid);
                  const onIsland = hub.corridor === 'ISLAND';
                  const kmLabel = hub.anchorZ <= 0 ? 'Terminal · 0m' : `${(hub.anchorZ / 1000).toFixed(2)} km`;
                  return (
                    <button
                      key={hub.uid}
                      type="button"
                      onClick={() => {
                        setSelectedSpawnStopUid(hub.uid);
                        const launched = handleStartShift(false, undefined, undefined, hub.uid);
                        if (launched) {
                          setShowHomeSpawnStopModal(false);
                          setIsHome2DOpen(false);
                        }
                      }}
                      className="w-full text-left p-3 rounded-xl bg-stone-950/85 hover:bg-stone-800 border border-stone-800 hover:border-amber-400/60 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-stone-100 group-hover:text-amber-300 truncate">
                            {hub.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              onIsland
                                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                            }`}
                          >
                            {hub.isCms ? 'ISLAND • CMS' : onIsland ? 'ISLAND' : 'MAINLAND'}
                          </span>
                          <span className="text-[10px] font-mono text-stone-400">{kmLabel}</span>
                        </div>
                        <p className="text-[11px] text-stone-400 truncate mt-0.5">
                          {stop?.landmark || hub.district}
                        </p>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg bg-amber-400 group-hover:bg-amber-300 text-stone-950 text-[11px] font-black shrink-0 flex items-center gap-1">
                        <span>Start Here</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {isPhoneOpen && (
          <ErrorBoundary title="Smartphone Hiccup" onRecover={() => { setIsPhoneOpen(false); setPhoneInitialApp(undefined); }}>
          <Suspense fallback={null}>
            <PhoneModal
              isOpen={isPhoneOpen}
              onClose={() => { setIsPhoneOpen(false); setPhoneInitialApp(undefined); }}
              gameState={gameState}
              setGameState={setGameState}
              addFeedMessage={addFeedMessage}
              onUpdateBalances={handleUpdateWalletAndBank}
              onPayMonthlyBill={handlePayMonthlyBill}
              onMarkSolarNepaPaid={handleMarkSolarNepaPaid}
              onAppendFinanceLog={appendFinanceLog}
              onPeerTip={handlePeerTipFromBank}
              playerName={saveData.playerName || 'Captain'}
              selectedBusId={saveData.selectedBusId || 'KEKE_NAPEP'}
              busColorHex={saveData.busColorHex || '#facc15'}
              currentPlaceName={
                useDanfoStore.getState().currentStreetName ||
                gameState.junctions[gameState.activeJunctionIndex]?.name ||
                'Oshodi Motor Park'
              }
              danfoLoanState={danfoLoanState}
              onAcceptDanfoOffer={handleAcceptFriendDanfoOffer}
              onPayDanfoWeekly={handlePayDanfoWeeklyInstallment}
              currentDistanceMeters={useDanfoStore.getState().distanceTraveledMeters || gameState.distanceTraveledMeters}
              onRequestTow={handleRequestTow}
              onStartShift={() => {
                setIsPhoneOpen(false);
                setIsHome2DOpen(false);
                handleStartShift(false);
              }}
              onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
              ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
              isUberRegistered={Boolean(saveData.isUberRegistered)}
              uberTripsCompleted={saveData.uberTripsCompleted ?? 0}
              uberEarningsTotal={saveData.uberEarningsTotal ?? 0}
              hiredOutBus={saveData.hiredOutBus ?? null}
              hiredVehicles={hiredContracts}
              readMessageIds={saveData.readMessageIds || []}
              onMarkMessageRead={handleMarkMessageRead}
              encounteredNpcIds={saveData.encounteredNpcIds || []}
              npcRapport={saveData.npcRapport || {}}
              completedNpcTaskIds={saveData.completedNpcTaskIds || []}
              onChatWithNamedNpc={handleChatWithNamedNpc}
              onCompleteNamedNpcTask={handleCompleteNamedNpcTask}
              activeNamedNpcTask={activeNamedNpcTask}
              onStartNamedNpcIntro={(npc) => {
                const ok = handleStartNamedNpcIntro(npc);
                if (ok) {
                  setIsPhoneOpen(false);
                  setIsHome2DOpen(false);
                  if (gameState.screen !== 'SHIFT_ACTIVE') {
                    handleStartShift(false);
                  }
                }
                return ok;
              }}
              onStartNamedNpcTask={(npc) => {
                const ok = handleStartNamedNpcTask(npc, false);
                if (ok) {
                  setIsPhoneOpen(false);
                  setIsHome2DOpen(false);
                  if (gameState.screen !== 'SHIFT_ACTIVE') {
                    handleStartShift(false);
                  }
                }
                return ok;
              }}
              onCancelNamedNpcTask={handleCancelNamedNpcTask}
              onPinNamedNpc={(npc) => {
                handlePinNamedNpc(npc);
                setIsHome2DOpen(false);
                handleStartShift(false);
              }}
              onBookOutDriveRide={(stopUid, stopName, fareNaira, coords) => {
                const ok = handleBookOutDriveRide(stopUid, stopName, fareNaira, coords);
                if (ok && gameState.screen !== 'SHIFT_ACTIVE') {
                  handleStartShift(false);
                }
                return ok;
              }}
              onRegisterUber={handleRegisterUber}
              onHireOutBus={handleHireOutBus}
              onRecallHiredBus={handleRecallHiredBus}
              vehicleMaintenance={saveData.vehicleMaintenance || {}}
              drugInventory={saveData.drugInventory || {}}
              streetHeat={saveData.streetHeat ?? 0}
              importOrders={saveData.importOrders || []}
              bookedHotel={saveData.bookedHotel ?? null}
              acActive={acActive}
              onToggleAc={handleToggleAc}
              onPlaceImportOrder={handlePlaceImportOrder}
              onBookHotel={handleBookHotel}
              onEnterBookedHotel={(hotelId) => {
                setIsPhoneOpen(false);
                setIsHome2DOpen(false);
                setIsHotel2DOpen(hotelId);
              }}
              onBuyDrug={handleBuyDrug}
              onSellDrug={handleSellDrug}
              onStartOutDriveJob={(stopUid, stopName, fareNaira, tier, coords) => {
                const ok = handleStartOutDriveJob(stopUid, stopName, fareNaira, tier, coords);
                if (ok && gameState.screen !== 'SHIFT_ACTIVE') {
                  handleStartShift(false);
                }
                return ok;
              }}
              activeOutDriveJob={activeOutDriveJob}
              ownedBusinesses={saveData.ownedBusinesses || []}
              rentedCommercial={saveData.rentedCommercial || []}
              crimeChoice={saveData.crimeChoice || 'UNDECIDED'}
              civilRegistry={saveData.civilRegistry}
              supplierUnlocked={Boolean(saveData.supplierUnlocked)}
              supplierTrust={saveData.supplierTrust ?? 0}
              supplierErrand={saveData.supplierErrand ?? null}
              activeSupplierDrop={saveData.activeSupplierDrop ?? null}
              vehicleHiddenStorage={saveData.vehicleHiddenStorage || {}}
              darkwebUnlocked={Boolean(saveData.darkwebUnlocked)}
              darkwebDownloaded={Boolean(saveData.darkwebDownloaded)}
              darkwebDeliveriesCompleted={saveData.darkwebDeliveriesCompleted ?? 0}
              darkwebOrders={saveData.darkwebOrders || []}
              hiredDealers={saveData.hiredDealers || []}
              onPinWorldCoords={handlePinWorldCoords}
              onOrderSupplierCart={handleOrderSupplierCart}
              onDownloadDarkweb={handleDownloadDarkweb}
              onAcceptDarkwebOrder={handleAcceptDarkwebOrder}
              onRefreshDarkwebOrders={handleRefreshDarkwebOrders}
              onHireStreetDealer={handleHireStreetDealer}
              onOpenCoopModal={() => setIsCoopModalOpen(true)}
              powerBand={saveData.powerBand ?? 'C'}
              solarPackageId={saveData.solarPackageId ?? null}
              hasPortableSolarGen={Boolean(saveData.hasPortableSolarGen)}
              homePowerSummary={homePowerSummary}
              onSelectPowerBand={handleSelectPowerBand}
              onInstallSolarPackage={handleInstallSolarPackage}
              onBuyPortableSolarGen={handleBuyPortableSolarGen}
              onBuyGenerator={handleBuyHomeGenerator}
              onToggleGenerator={handleToggleHomeGenerator}
              onRefuelGeneratorWithJerrycan={handleRefuelHomeGenerator}
              onBuyLadipoAcCompressor={handleBuyLadipoAcCompressor}
              onUseRepairKit={handleUseRepairKitFromPhone}
              homeTierIndex={saveData.homeTierIndex ?? 0}
              solarBatteryType={saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID'}
              solarBatteryCount={saveData.solarBatteryCount ?? 0}
              apartmentUnitType={saveData.apartmentUnitType ?? '1BED'}
              ownedProperties={saveData.ownedProperties || []}
              activePropertyId={saveData.activePropertyId}
              onUpgradeSolarBattery={handleUpgradeSolarBattery}
              onBuyOrRentProperty={handleBuyOrRentProperty}
              onToggleRareBnbListing={handleToggleRareBnbListing}
              onMoveIntoProperty={handleMoveIntoProperty}
              phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
              hasPowerBank={Boolean(saveData.hasPowerBank)}
              powerBankPercent={saveData.powerBankPercent ?? 0}
              generatorHealth={saveData.generatorHealth ?? 100}
              onServiceGenerator={handleServiceGenerator}
              onDrainPhoneBattery={handleDrainPhoneBattery}
              onChargePhone={handleChargePhone}
              onBuyPowerBank={handleBuyPowerBank}
              onUsePowerBank={handleUsePowerBank}
              naijaVest={saveData.naijaVest || createDefaultNaijaVestPortfolio()}
              wireStatus={saveData.wireStatus ?? 'UNMET'}
              laptopOwned={Boolean(saveData.laptopOwned)}
              laptopPrivacyTier={saveData.laptopPrivacyTier ?? 'NONE'}
              laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
              efccTraceMeter={saveData.efccTraceMeter ?? 0}
              efccFrozenNaira={saveData.efccFrozenNaira ?? 0}
              onTradeNaijaVestAsset={handleTradeNaijaVestAsset}
              onRefreshNaijaVestMarket={handleRefreshNaijaVestMarket}
              onTransferBtcToLaptop={handleTransferBtcToLaptop}
              {...phoneEcosystemProps}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {isBankModalOpen && (
          <ErrorBoundary title="Bank Hall Hiccup" onRecover={() => setIsBankModalOpen(false)}>
          <Suspense fallback={null}>
            <BankBuilding2D
              isOpen={isBankModalOpen}
              initialMode={bankModalMode}
              allowBankHall={bankAllowHall}
              onClose={() => setIsBankModalOpen(false)}
              walletNaira={walletNaira}
              bankBalanceNaira={bankBalanceNaira}
              playerName={saveData.playerName || 'Captain'}
              onUpdateBalances={handleUpdateWalletAndBank}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {isLeaderboardOpen && (
          <ErrorBoundary title="Leaderboard Hiccup" onRecover={() => setIsLeaderboardOpen(false)}>
          <Suspense fallback={null}>
            <LeaderboardModal
              isOpen={isLeaderboardOpen}
              onClose={() => setIsLeaderboardOpen(false)}
              playerName={saveData.playerName || 'Captain'}
              playerNetWorthNaira={playerNetWorthNaira}
              playerVehicleName={activeBusPreset.name}
              playerStreetCred={streetCred}
              netWorthBreakdown={netWorthBreakdown}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {isMapOpen && (
          <ErrorBoundary title="Lagos Map Hiccup" onRecover={() => setIsMapOpen(false)}>
          <Suspense fallback={null}>
            <MainMap
              isOpen={isMapOpen}
              onClose={() => setIsMapOpen(false)}
              walletNaira={walletNaira}
              junctions={gameState.junctions}
              gasStations={gameState.gasStations}
              homeTierIndex={saveData.homeTierIndex ?? 0}
              currentDistanceMeters={gameState.distanceTraveledMeters}
              isNightTrip={gameState.isNightTrip}
              worldMinutes={gameState.worldMinutes}
              ownedGarageIds={saveData.ownedGarageIds || []}
              garageStoredVehicles={saveData.garageStoredVehicles || {}}
              supplierErrand={saveData.supplierErrand ?? null}
              activeSupplierDrop={saveData.activeSupplierDrop ?? null}
              darkwebOrders={saveData.darkwebOrders || []}
              onNavigateTo={(loc) => {
                setIsHome2DOpen(false);
                handleStartShift(false);
                addFeedMessage(`📍 GPS Route Locked: ${loc.name} (${loc.district})`);
              }}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {isDealershipOpen && (
          <ErrorBoundary title="Dealership Hiccup" onRecover={() => setIsDealershipOpen(false)}>
          <Suspense fallback={null}>
            <Dealership
              isOpen={isDealershipOpen}
              onClose={() => setIsDealershipOpen(false)}
              walletNaira={walletNaira}
              bankBalanceNaira={bankBalanceNaira}
              streetCred={streetCred}
              ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
              selectedBusId={activeSelectedVehicleId}
              initialDealershipId={dealershipModalId}
              npcPurchases={saveData.npcDealershipPurchases || []}
              vehicleMaintenance={saveData.vehicleMaintenance || {}}
              hiredContracts={hiredContracts}
              importedResaleUnits={saveData.importedResaleUnits || []}
              onPurchase={handlePurchaseVehicle}
              onSellVehicle={handleSellVehicle}
              onSellImportedVehicle={handleSellImportedVehicle}
              onEquipVehicle={handleEquipVehicleFromDealership}
              onBuyAcCompressorAtLadipo={handleBuyLadipoAcCompressor}
              dayNumber={saveData.dayNumber || gameState.dayNumber || 1}
              portStoredVehicles={saveData.portStoredVehicles || []}
              islandDealership={saveData.islandDealership}
              businessWeeklyAds={saveData.businessWeeklyAds || []}
              onSellPortVehicle={handleSellPortVehicle}
              onAcquireIslandDealership={handleAcquireIslandDealership}
              onStockIslandDealership={handleStockIslandDealership}
              onUpdateLotAskingPrice={handleUpdateLotAskingPrice}
              onSellLotVehicle={handleSellLotVehicle}
              onWithdrawDealershipBank={handleWithdrawDealershipBank}
              onNegotiateNpcOrder={handleNegotiateNpcOrder}
              onLaunchBusinessWeeklyAd={handleLaunchBusinessWeeklyAd}
              hasImportLicense={Boolean(saveData.hasImportLicense)}
              onBuyImportLicense={handleBuyImportLicense}
              onOfferToNpcDealer={handleOfferVehicleToNpcDealer}
              officeEmployees={saveData.officeEmployees || []}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {requestedOffice2DId && (() => {
          const officeSpec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === requestedOffice2DId);
          if (!officeSpec) return null;
          return (
            <ErrorBoundary title="Office Suite Hiccup" onRecover={() => setRequestedOffice2DId(null)}>
              <Suspense fallback={<DarkChunkFallback label="Entering Executive Office..." />}>
                <CommercialInterior2D
                  target={{ kind: 'OFFICE', office: officeSpec }}
                  walletNaira={walletNaira}
                  bankBalanceNaira={bankBalanceNaira}
                  playerName={saveData.playerName || 'Captain'}
                  playerGender={saveData.playerGender || 'MALE'}
                  equippedOutfitId={saveData.equippedOutfitId || 'lagos_corporate'}
                  graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
                  dayNumber={saveData.dayNumber || gameState.dayNumber || 1}
                  laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
                  businessMonthlyWashes={saveData.businessMonthlyWashes || {}}
                  ownedBusinesses={saveData.ownedBusinesses || []}
                  rentedCommercial={saveData.rentedCommercial || []}
                  ownedExportBusinesses={saveData.ownedExportBusinesses || []}
                  islandDealership={saveData.islandDealership}
                  businessWeeklyAds={saveData.businessWeeklyAds || []}
                  homeStorageBoxes={saveData.homeStorageBoxes || []}
                  lastRamazonOfficeSaleDay={saveData.lastRamazonOfficeSaleDay ?? 0}
                  onSellRamazonAtOwnOffice={handleSellRamazonAtOwnOffice}
                  onClose={() => setRequestedOffice2DId(null)}
                  onBuyShopItem={() => {}}
                  laptopOwned={Boolean(saveData.laptopOwned)}
                  laptopInBag={Boolean(saveData.laptopInBag)}
                  laptopBroken={Boolean(saveData.laptopBroken)}
                  onOpenLaptop={() => setIsLaptopOpen(true)}
                  leasedOffices={saveData.leasedOffices || []}
                  officeEmployees={saveData.officeEmployees || []}
                  cbcCompanies={saveData.cbcCompanies || []}
                  onLeaseOffice={handleLeaseOfficeSpace}
                  onRegisterCbcCompany={handleRegisterCbcCompany}
                  onRequestCompanyBankAccount={handleRequestCompanyBankAccount}
                  onDepositCompanyBank={handleDepositCompanyBank}
                  onWithdrawCompanyBank={handleWithdrawCompanyBankToPersonal}
                  onAssignCompanyOffice={handleAssignCompanyOffice}
                  onHireOfficeNpc={handleHireOfficeNpc}
                  onManageOfficeNpc={handleManageOfficeNpc}
                  onLaunchBusinessWeeklyAd={handleLaunchBusinessWeeklyAd}
                  onBuyWholesaleStoreStock={handleBuyWholesaleStoreStock}
                  onResellStoreStock={handleResellStoreStock}
                  onRunAgencyBusinessSale={handleRunAgencyBusinessSale}
                  onOpenMyBiz={() => {
                    setRequestedOffice2DId(null);
                    openPhoneWithCheck('MY_BIZ');
                  }}
                />
              </Suspense>
            </ErrorBoundary>
          );
        })()}
        {isLaptopOpen && (
          <ErrorBoundary title="Laptop OS Hiccup" onRecover={() => setIsLaptopOpen(false)}>
            <Suspense fallback={null}>
              <LaptopOSModal
                isOpen={isLaptopOpen}
                onClose={() => setIsLaptopOpen(false)}
                powerSummary={
                  isHotel2DOpen
                    ? {
                        ...homePowerSummary,
                        effectivePowerOn: hotelPowerOnline,
                        powerSourceLabel: hotelPowerOnline ? 'Hotel Grid / Gen' : 'Hotel Power Outage',
                      }
                    : homePowerSummary
                }
                laptopOwned={Boolean(saveData.laptopOwned)}
                laptopPrivacyTier={saveData.laptopPrivacyTier ?? 'NONE'}
                laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
                walletNaira={walletNaira}
                bankBalanceNaira={bankBalanceNaira}
                efccTraceMeter={saveData.efccTraceMeter ?? 0}
                ownedBusinesses={saveData.ownedBusinesses || []}
                rentedCommercial={saveData.rentedCommercial || []}
                ownedExportBusinesses={saveData.ownedExportBusinesses || []}
                ownedProperties={saveData.ownedProperties || []}
                ownedVehiclesCount={(saveData.ownedVehicles || ['KEKE_NAPEP']).length}
                hiredFleetCount={saveData.hiredOutBus ? 1 : 0}
                hasSolar={Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen)}
                isUberRegistered={Boolean(saveData.isUberRegistered)}
                onBuyPrivacyUpgrade={handleBuyPrivacyUpgrade}
                onExecuteDarkwebKit={handleExecuteDarkwebKit}
                onOpenPhoneForNaijaVest={() => {
                  setIsLaptopOpen(false);
                  setPhoneInitialApp('NAIJA_VEST');
                  setIsPhoneOpen(true);
                }}
                {...laptopEcosystemProps}
              />
            </Suspense>
          </ErrorBoundary>
        )}
        {isInventoryOpen && (
          <ErrorBoundary title="Bag Inventory Hiccup" onRecover={() => setIsInventoryOpen(false)}>
          <Suspense fallback={null}>
            <InventoryModal
              isOpen={isInventoryOpen}
              onClose={() => setIsInventoryOpen(false)}
              gameState={gameState}
              setGameState={setGameState}
              onUpdateSave={updateSave}
              addFeedMessage={addFeedMessage}
              onPourJerrycan={handlePourJerrycanFromInventory}
              hiddenStorage={(saveData.vehicleHiddenStorage || {})[saveData.selectedBusId || gameState.bus.id] || {}}
              hasVehicleHiddenStorage={Boolean(
                (saveData.installedHiddenStorageVehicles || {})[saveData.selectedBusId || gameState.bus.id]
              )}
              vehicleHiddenStorage={saveData.vehicleHiddenStorage || {}}
              vehicleStorageItems={saveData.vehicleStorageItems || {}}
              homeStorageBoxes={saveData.homeStorageBoxes || []}
              drugInventory={saveData.drugInventory || {}}
              kushGrams={saveData.kushGrams ?? 0}
              onTransferStorageItem={handleTransferStorageItem}
              fridgeItems={saveData.fridgeItems || []}
              cupboardItems={saveData.cupboardItems || []}
              fridgeCapacity={getFridgeCapacity(saveData.ownedFurniture || [], saveData.homeTierIndex ?? 0)}
              cupboardCapacity={getCupboardCapacity(saveData.homeTierIndex ?? 0)}
              currentDay={saveData.dayNumber || gameState.dayNumber || 1}
              atHome={true}
              laptopOwned={Boolean(saveData.laptopOwned)}
              laptopBroken={Boolean(saveData.laptopBroken)}
              laptopHealth={saveData.laptopHealth ?? 100}
              laptopInBag={Boolean(saveData.laptopInBag)}
              onToggleLaptopInBag={handleToggleLaptopInBag}
              {...inventoryRepairProps}
              onPinComputerVillage={() => {
                setIsInventoryOpen(false);
                setIsHome2DOpen(false);
                if (gameState.screen !== 'SHIFT_ACTIVE') {
                  handleStartShift(false);
                }
                useDanfoStore.getState().setActiveGpsTarget({
                  id: 'computer-village-repair-pin',
                  name: 'Computer Village (Repair & Parts)',
                  district: 'Ikeja • Mainland',
                  category: 'SHOP',
                  x: 45,
                  z: 1235,
                });
                addFeedMessage('📍 GPS pinned to Computer Village (Ikeja, 1235m) for training, parts & repairs!');
              }}
            />
          </Suspense>
          </ErrorBoundary>
        )}
        {isTabletOpen && saveData.tabletOwned && (
          <ErrorBoundary title="EyePed Tablet Hiccup" onRecover={() => setIsTabletOpen(false)}>
            <Suspense fallback={null}>
              <TabletModal
                isOpen={isTabletOpen}
                onClose={() => setIsTabletOpen(false)}
                atHome={true}
                homeBroadband={currentHomeBroadband}
                isHomeBroadbandPlaced={isHomeBroadbandPlaced}
                powerOnline={homePowerSummary.effectivePowerOn}
                mobileDataMb={currentMobileDataMb}
                mobileCarrierId={currentCarrierId}
                phoneLeftAtHome={Boolean(saveData.phoneLeftAtHome)}
                phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
                phoneHotspotEnabled={Boolean(saveData.phoneHotspotEnabled)}
                hotspotConnectedTablet={Boolean(saveData.hotspotConnectedTablet)}
                onConsumeOnlineData={(mb, opts) => consumeMobileOrHomeWifiMb(mb, { ...opts, sourceDevice: 'TABLET' })}
                onConnectHotspot={() => handleToggleHotspotDevice('TABLET', true)}
                onOpenNaijaVest={() => {
                  setIsTabletOpen(false);
                  openPhoneWithCheck('NAIJA_VEST');
                }}
                onOpenTundaFeed={() => {
                  setIsTabletOpen(false);
                  openPhoneWithCheck('TUNDAHEADBUTT');
                }}
                naijaVest={saveData.naijaVest || createDefaultNaijaVestPortfolio()}
                bankBalanceNaira={bankBalanceNaira}
                efccFrozenNaira={saveData.efccFrozenNaira ?? 0}
                insiderStockTips={saveData.insiderStockTips || []}
                onTradeNaijaVestAsset={handleTradeNaijaVestAsset}
                onRefreshNaijaVestMarket={handleRefreshNaijaVestMarket}
              />
            </Suspense>
          </ErrorBoundary>
        )}
        {pendingEfccRaid && (
          <Suspense fallback={null}>
            <EfccRaidModal
              raid={pendingEfccRaid}
              onAcknowledge={() => setPendingEfccRaid(null)}
            />
          </Suspense>
        )}
      </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] fixed inset-0 bg-stone-950 text-stone-100 flex flex-col overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* TOP DANFO HAZARD STRIPE ACCENT (Only in Menu/Results) */}
      {gameState.screen !== 'SHIFT_ACTIVE' && (
        <div
          className="w-full h-1.5 shrink-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #facc15 0px, #facc15 16px, #0c0a09 16px, #0c0a09 32px)',
          }}
        />
      )}

      {/* CLEAN 3-ZONE HEADER BAR (NO DEALERSHIP CLUTTER) */}
      <header
        className={`min-h-14 py-2 sm:py-0 sm:h-16 border-b px-3 sm:px-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 z-50 shrink-0 transition-colors ${
          gameState.screen === 'SHIFT_ACTIVE'
            ? 'hidden'
            : 'bg-stone-900/95 border-stone-800 shadow-xl'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 order-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-400 rounded-xl border-2 border-stone-950 flex items-center justify-center font-black font-['Bungee'] text-stone-950 text-base sm:text-lg shadow-md">
            🚌
          </div>
          <div>
            <h1 className="font-black text-sm sm:text-lg tracking-wide text-amber-400 font-['Bungee'] leading-none whitespace-nowrap">
              LAGOS EXPRESS
            </h1>
            <div className="text-[10px] sm:text-[11px] font-mono text-stone-400 mt-0.5 tabular-nums">
              {saveData.playerName || 'Captain'} · {streetCred} Cred
            </div>
          </div>
        </div>

        {/* Zone 2: Clean 3-Mode Navigation (SINGLE PLAYER | MULTIPLAYER | SETTINGS) */}
        <nav className="order-3 sm:order-2 w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 sm:gap-1.5 bg-stone-950 p-1 sm:p-1.5 rounded-2xl border border-stone-800">
          <button
            onClick={() => setMainMenuTab('SINGLE_PLAYER')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'SINGLE_PLAYER'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Single Player
          </button>
          <button
            onClick={() => setMainMenuTab('MULTIPLAYER')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'MULTIPLAYER'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Multiplayer
          </button>
          <button
            onClick={() => setMainMenuTab('SETTINGS')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'SETTINGS'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Settings
          </button>
        </nav>

        {/* Zone 3: Save Slot Switcher & Audio Toggle */}
        <div className="flex items-center gap-2 shrink-0 order-2 sm:order-3">
          <button
            onClick={() => {
              soundEngine.stopEngine();
              setGameState((prev) => ({ ...prev, screen: 'MENU' }));
              setStartMenuScreen('LOAD_SLOTS');
              exitToSlotMenu();
            }}
            className="px-2.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 font-mono font-bold text-[11px] transition-colors cursor-pointer"
            title="Switch Save Slot"
          >
            Slot 0{activeSlotId}
          </button>
          <button
            onClick={toggleAudio}
            className="p-2 sm:p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            title="Toggle Audio"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main
        className={`relative overflow-hidden flex flex-col ${
          gameState.screen === 'SHIFT_ACTIVE' ? 'absolute inset-0 w-full h-full' : 'flex-1'
        }`}
      >
        {/* ════════════════════════════════════════════════════════════════ */}
        {/* CLEAN MAIN MENU (SINGLE PLAYER | MULTIPLAYER | SETTINGS)        */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {gameState.screen === 'MENU' && (
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 max-w-4xl mx-auto w-full flex flex-col justify-start sm:justify-center">
            {/* ──────────────────────────────────────────────────────────── */}
            {/* 1. SINGLE PLAYER VIEW                                        */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'SINGLE_PLAYER' && (
              <div className="bg-stone-900/95 border-2 border-stone-800 rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl">
                {/* Hero Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-stone-800/80 pb-4 sm:pb-5">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-amber-400 border-2 border-amber-200 flex items-center justify-center text-2xl sm:text-3xl shadow-lg">
                      {getVehicleBadgeEmoji(selectedBusId)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] sm:text-xs font-mono font-bold text-amber-400 tracking-wide">
                        {formatGameDate(saveData.dayNumber || 1, 'full')} · Lagos Expressway
                      </div>
                      <h2 className="text-xl sm:text-3xl font-black font-['Bungee'] text-white leading-tight">
                        {activeBusPreset.name}
                      </h2>
                      <div className="text-xs text-stone-400 font-mono mt-0.5">
                        {activeBusPreset.capacity} Seats · {activeBusPreset.maxSpeed} km/h Max Speed · Cash Float: <span className="text-emerald-400 font-bold">₦{walletNaira.toLocaleString()}</span> · Bank: <span className="text-sky-400 font-bold">₦{bankBalanceNaira.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setDealershipModalId('LADIPO');
                        setIsDealershipOpen(true);
                      }}
                      className="px-3.5 py-2.5 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-emerald-400/50 text-emerald-300 font-mono font-black text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>🚘</span>
                      <span>5 SHOWROOMS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLeaderboardOpen(true)}
                      className="px-3.5 py-2.5 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-amber-400/50 text-amber-300 font-mono font-black text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>LEADERBOARD</span>
                    </button>
                    <div className="bg-stone-950 px-4 py-2 rounded-2xl border border-stone-800 text-right font-mono">
                      <div className="text-[10px] text-stone-400 uppercase">Driver Street Cred</div>
                      <div className="text-sm font-black text-amber-400 tabular-nums">{streetCred} Cred</div>
                    </div>
                  </div>
                </div>

                {/* 8-Year Comeback Goal / Garage Switcher & Brother Chinedu Work & Pay Loan */}
                {!saveData.danfoDealAccepted ? (
                  <div className="bg-stone-950/90 border border-amber-500/40 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider">
                          CHAPTER 1 • OUT AFTER 8 YEARS INSIDE
                        </div>
                        <div className="text-sm font-bold text-white mt-0.5">
                          Hustle Keke Maruwa to ₦200,000 in Bank for Brother Chinedu&apos;s Rustic Danfo
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-[10px] text-stone-400 uppercase">Bank Account</div>
                        <div className="text-sm font-black text-emerald-400">
                          ₦{bankBalanceNaira.toLocaleString()} / ₦200,000
                        </div>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-stone-900 rounded-full overflow-hidden border border-stone-800">
                      <div
                        className="h-full bg-amber-400 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.round((bankBalanceNaira / 200000) * 100))}%` }}
                      />
                    </div>
                    {bankBalanceNaira >= 200000 ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-emerald-300 font-mono">
                          Brother Chinedu&apos;s 14-seat Rustic Danfo (₦7,000,000 total) is ready! Drop ₦200,000 from Bank, finish your Keke trip &amp; go Home to spawn it at the Bus Stop!
                        </p>
                        <button
                          onClick={handleAcceptFriendDanfoOffer}
                          className="px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-mono text-xs rounded-xl shrink-0 cursor-pointer"
                        >
                          ACCEPT CHINEDU&apos;S DANFO (₦200K BANK)
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-stone-400 font-mono">
                        Free Keke Maruwa (3 seats) unlocked. Deposit ₦{(200000 - bankBalanceNaira).toLocaleString()} more into your Bank Account to unlock your friend&apos;s ₦7M Rustic Danfo deal.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="bg-stone-950/90 border border-stone-800 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider">
                          GARAGE &amp; WORK &amp; PAY PLAN
                        </div>
                        <div className="text-xs text-stone-300 mt-0.5">
                          Switch your active vehicle or settle Brother Chinedu&apos;s weekly Danfo installment
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        {saveData.danfoPaidOff || (saveData.danfoLoanBalanceNaira ?? 0) === 0 ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-black">
                            PAID IN FULL
                          </span>
                        ) : isDanfoOverdue ? (
                          <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/60 text-rose-300 text-[11px] font-black">
                            OVERDUE (DUE {formatGameDate(saveData.danfoNextPaymentDay || 1, 'compact')})
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-bold">
                            DUE {formatGameDate(saveData.danfoNextPaymentDay || 1, 'compact')}
                          </span>
                        )}
                      </div>
                    </div>

                    {saveData.danfoPendingHomeSpawn && (
                      <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-400/50 text-[11px] font-mono text-amber-200">
                        🛺 Finish your Keke trip and head Home — Brother Chinedu will park your Rustic Danfo at the Bus Stop!
                      </div>
                    )}

                    {/* Owned Vehicles Garage Switcher */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(saveData.ownedVehicles || ['KEKE_NAPEP']).map((vId) => {
                        const preset = BUS_PRESETS[vId];
                        if (!preset) return null;
                        const isEquipped = selectedBusId === vId;
                        const lockedByOverdue = vId === 'RUSTIC_VAN' && isDanfoOverdue;
                        const activeRental = hiredContracts.find((c) => c.vehicleId === vId);
                        const isHiredOut = Boolean(activeRental);
                        const storedEntry = Object.entries(saveData.garageStoredVehicles || {}).find(
                          ([, storedVid]) => storedVid === vId
                        );
                        const storedGarage = storedEntry
                          ? LAGOS_GARAGES.find((g) => g.id === storedEntry[0])
                          : null;
                        return (
                          <button
                            key={vId}
                            onClick={() => handleSelectVehicle(vId)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              lockedByOverdue
                                ? 'bg-rose-950/30 border-rose-500/50 text-rose-200'
                                : isHiredOut
                                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                                : isEquipped
                                ? 'bg-amber-400/15 border-amber-400 text-white'
                                : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-xs flex items-center gap-1.5 truncate">
                                <span>{getVehicleBadgeEmoji(vId)}</span>
                                <span className="truncate">{preset.name}</span>
                              </div>
                              <div className="text-[11px] font-mono text-stone-400 mt-0.5 truncate">
                                {activeRental
                                  ? `Rented ₦${activeRental.weeklyRateNaira.toLocaleString()}/wk · ${activeRental.lesseeName}`
                                  : storedGarage
                                  ? `Stored in ${storedGarage.name}`
                                  : `${preset.capacity} Seats · ${preset.maxSpeed} km/h`}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black shrink-0 ${
                                lockedByOverdue
                                  ? 'bg-rose-500 text-white'
                                  : isHiredOut
                                  ? 'bg-emerald-500 text-stone-950'
                                  : isEquipped
                                  ? 'bg-amber-400 text-stone-950'
                                  : storedGarage
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-stone-800 text-stone-300'
                              }`}
                            >
                              {lockedByOverdue
                                ? 'LOCKED'
                                : isHiredOut
                                ? 'RENTED'
                                : isEquipped
                                ? 'ACTIVE'
                                : storedGarage
                                ? 'GARAGE'
                                : 'SELECT'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Weekly Loan Status & Pay Button */}
                    {!saveData.danfoPaidOff && (saveData.danfoLoanBalanceNaira ?? 0) > 0 && (
                      <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-xs font-mono text-stone-300">
                          Remaining Balance:{' '}
                          <span className="text-amber-300 font-black">
                            ₦{(saveData.danfoLoanBalanceNaira ?? 0).toLocaleString()}
                          </span>{' '}
                          <span className="text-stone-400">(of ₦7,000,000 · ₦50k/wk min · Pay extra in Bank App)</span>
                        </div>
                        <button
                          onClick={() => handlePayDanfoWeeklyInstallment()}
                          className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-mono text-xs rounded-xl shrink-0 cursor-pointer"
                        >
                          PAY WEEKLY ₦{Math.min(saveData.danfoWeeklyInstallmentNaira || 50000, saveData.danfoLoanBalanceNaira || 0).toLocaleString()}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 6-Bus-Stop Work Spawn Selector (Locked to 1 Terminal for Keke / unlocks 6 hubs once Bus is owned & selected) */}
                {saveData.tutorialDriveCompleted && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-mono text-stone-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        {canChooseMultiSpawn
                          ? 'Choose Work Spawn Bus Stop (6 Hubs: Mainland, Island & Epe):'
                          : isUsingKekeNow
                          ? 'Spawn Location (Keke Limited to 1 Hub — Switch to a Bus to Unlock 6 Hubs):'
                          : 'Spawn Location (Own a Danfo Bus to Unlock All 6 Hubs):'}
                      </span>
                      <span className="text-[11px] font-mono text-amber-300 font-bold">
                        {canChooseMultiSpawn
                          ? getWorkSpawnStopOrDefault(selectedSpawnStopUid).shortName
                          : `${WORK_SPAWN_BUS_STOPS[0].shortName} (Single Spawn)`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {WORK_SPAWN_BUS_STOPS.map((hub, hubIndex) => {
                        const isHubUnlocked = hubIndex === 0 || canChooseMultiSpawn;
                        const activeStopUid = canChooseMultiSpawn
                          ? getWorkSpawnStopOrDefault(selectedSpawnStopUid).uid
                          : WORK_SPAWN_BUS_STOPS[0].uid;
                        const isSelected = activeStopUid === hub.uid;
                        return (
                          <button
                            key={hub.uid}
                            type="button"
                            disabled={!isHubUnlocked}
                            onClick={() => {
                              if (!isHubUnlocked) return;
                              setSelectedSpawnStopUid(hub.uid);
                            }}
                            className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col justify-between ${
                              !isHubUnlocked
                                ? 'bg-stone-950/40 border-stone-900 text-stone-600 opacity-55 cursor-not-allowed'
                                : isSelected
                                ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-[0_6px_20px_rgba(16,185,129,0.22)] cursor-pointer'
                                : 'bg-stone-950/80 border-stone-800 text-stone-400 hover:border-stone-600 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-md ${
                                  !isHubUnlocked
                                    ? 'bg-stone-800 text-stone-500'
                                    : hub.corridor === 'ISLAND'
                                    ? 'bg-cyan-500/20 text-cyan-300'
                                    : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {!isHubUnlocked
                                  ? '🔒 BUS ONLY'
                                  : hub.isCms
                                  ? 'ISLAND • CMS'
                                  : hub.corridor}
                              </span>
                              <span className="text-[10px] font-mono text-stone-400 tabular-nums">
                                {hub.anchorZ}m
                              </span>
                            </div>
                            <div className="font-bold text-sm text-white mt-1.5 leading-snug">
                              {hub.name}
                            </div>
                            <div className="text-[11px] text-stone-400 mt-0.5 truncate">
                              {!isHubUnlocked
                                ? isUsingKekeNow
                                  ? 'Keke can only spawn at Motor Park Terminal'
                                  : 'Buy & select a Bus to unlock this spawn'
                                : hub.district}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Day Trip vs Night Trip Selection */}
                <div className="space-y-3">
                  <div className="text-xs font-mono text-stone-300 font-bold uppercase tracking-wider">
                    Choose Trip Time:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(TRIP_CONFIGS) as TripTimeMode[]).map((tKey) => {
                      const cfg = TRIP_CONFIGS[tKey];
                      const isSelected = selectedTripMode === tKey;
                      return (
                        <button
                          key={tKey}
                          onClick={() => setSelectedTripMode(tKey)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? cfg.isNight
                                ? 'bg-indigo-500/20 border-indigo-400 text-white shadow-lg'
                                : 'bg-amber-400/20 border-amber-400 text-white shadow-lg'
                              : 'bg-stone-950/80 border-stone-800 text-stone-400 hover:border-stone-700'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs font-mono font-bold">
                              <span className={cfg.isNight ? 'text-indigo-300' : 'text-amber-400'}>
                                {cfg.isNight ? '🌙 ' : '☀️ '}
                                {cfg.startTime}
                              </span>
                              <span className={cfg.isNight ? 'text-emerald-400' : 'text-stone-300'}>
                                {cfg.isNight ? '+20% Fares · Police 50/50' : 'Standard Fares'}
                              </span>
                            </div>
                            <div className="font-black text-base text-white mt-1.5">{cfg.title}</div>
                            <p className="text-xs text-stone-300 mt-1">{cfg.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mandatory End-of-Day Bank Deposit Reminder if Day Cash exceeds ₦5,000 float */}
                {saveData.needsEndOfDayDeposit && walletNaira > 5000 && (
                  <div className="bg-amber-950/60 border border-amber-400/70 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono font-black text-amber-300 uppercase">
                        End-of-Day Bank Deposit Required
                      </div>
                      <p className="text-xs text-stone-200 mt-0.5">
                        Deposit your ₦{(walletNaira - 5000).toLocaleString()} earnings to Eko Zenith Bank (keeping your ₦5,000 change float) before starting {formatGameDate((saveData.dayNumber || 1) + 1, 'short')}.
                      </p>
                    </div>
                    <button
                      onClick={handleEndOfDayDeposit}
                      className="px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-mono text-xs rounded-xl shrink-0 cursor-pointer"
                    >
                      DEPOSIT TO BANK
                    </button>
                  </div>
                )}

                {/* Story Mode Lock Banner or Primary PLAY Button */}
                {!saveData.tutorialDriveCompleted ? (
                  <div className="space-y-3">
                    <div className="bg-amber-950/60 border border-amber-400/60 rounded-2xl p-4 space-y-1">
                      <div className="text-xs font-mono font-black text-amber-300 uppercase">
                        🔒 STORY MODE IN PROGRESS · NO PASSENGERS YET
                      </div>
                      <p className="text-xs text-stone-200 leading-relaxed">
                        Free-roam shifts, commuter pickups, missions, and multiplayer unlock once you drive your Keke
                        from Kirikiri Jail Yard to your new Mushin room (380m).
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (!saveData.storyIntroCompleted) {
                          setStoryCutsceneMode('INTRO');
                        } else {
                          launchTutorialDrive();
                        }
                      }}
                      className="w-full py-5 px-8 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-stone-950 font-black font-['Bungee'] text-lg sm:text-xl rounded-2xl shadow-[0_8px_30px_rgba(250,204,21,0.35)] flex items-center justify-center gap-3 transition-all cursor-pointer"
                    >
                      <span>
                        {!saveData.storyIntroCompleted
                          ? 'WATCH STORY INTRO'
                          : 'DRIVE KEKE FROM KIRIKIRI ➔ MUSHIN'}
                      </span>
                      <ArrowRight className="w-6 h-6" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleStartShift(false)}
                    className="w-full py-5 px-8 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-stone-950 font-black font-['Bungee'] text-lg sm:text-xl rounded-2xl shadow-[0_8px_30px_rgba(250,204,21,0.35)] flex items-center justify-center gap-3 transition-all cursor-pointer"
                  >
                    <span>START ENGINE &amp; DRIVE</span>
                    <ArrowRight className="w-6 h-6" />
                  </button>
                )}

                {/* Driver & Conductor Co-Op Fare Race Card */}
                <div className="rounded-2xl bg-gradient-to-r from-emerald-950/80 via-stone-900 to-amber-950/70 border border-emerald-400/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-black font-['Bungee'] text-amber-300">
                      🚌 DRIVER + CONDUCTOR CO-OP RACE
                    </div>
                    <p className="text-xs text-stone-300 mt-0.5">
                      Team up inside one Danfo (or with an AI partner) — collect fares, dodge Agberos &amp; beat 3 rival crews to ₦15,000!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCoopModalOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-xs shrink-0 cursor-pointer"
                  >
                    PLAY CO-OP
                  </button>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 2. MULTIPLAYER VIEW (10 SERVERS x 30 PLAYERS VIA SOCKET.IO)  */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'MULTIPLAYER' && (() => {
              const selectedServer =
                mpServers.find((s) => s.id === selectedServerId) || mpServers[0] || null;
              const isJoinedSelected = Boolean(mpActiveServerId && mpActiveServerId === selectedServer?.id);
              const totalOnlineDrivers = mpServers.reduce((acc, s) => acc + s.playerCount, 0);

              const handleJoinAndDrive = async (launch3D: boolean) => {
                if (!selectedServer) return;
                setMpJoining(true);
                mpClearJoinError();
                const ack = await mpJoinServer({
                  serverId: selectedServer.id,
                  playerName: saveData.playerName || 'Captain',
                  busId: selectedBusId || 'KEKE_NAPEP',
                  colorHex: saveData.busColorHex || '#facc15',
                  mode: mpMode,
                  phoneNumber: saveData.phoneNumber7Digit || undefined,
                });
                setMpJoining(false);
                if (!ack.ok) {
                  addFeedMessage(`⚠️ ${ack.error || 'Server join failed.'}`);
                  return;
                }
                soundEngine.playHorn(false);
                if (launch3D) {
                  handleStartShift(true, selectedServer.code, selectedServer.name);
                }
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left 7 Cols: 10 Live Lagos Servers (Max 30 Drivers Each) */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Prominent Co-Op Driver + Conductor Arena Card */}
                    <div className="bg-gradient-to-r from-amber-500/20 via-stone-900 to-emerald-500/20 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Users className="w-5 h-5 text-amber-400 shrink-0" />
                          <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-amber-300 leading-tight">
                            DRIVER + CONDUCTOR CO-OP FARE RACE
                          </h2>
                        </div>
                        <p className="text-xs text-stone-200 mt-1">
                          Pair up in one shared Danfo (Driver steers &amp; smooth-brakes; Conductor shouts stops, collects 3D fares &amp; settles NURTW checks) with instant AI partner fallback.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCoopModalOpen(true)}
                        className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs shrink-0 cursor-pointer shadow-lg"
                      >
                        OPEN CO-OP LOBBY
                      </button>
                    </div>

                    <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-lg sm:text-xl font-black font-['Bungee'] text-amber-400">
                            LAGOS MULTIPLAYER SERVERS (10 SERVERS)
                          </h2>
                          <p className="text-xs text-stone-400 mt-0.5">
                            Live Socket.IO servers · Max 30 players each · Race, Highest Fares &amp; Total Trips
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="font-mono text-[11px] bg-stone-950 border border-stone-800 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5">
                            {mpConnected ? (
                              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                            )}
                            <span className={mpConnected ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                              {mpConnected
                                ? `LIVE · ${totalOnlineDrivers}/300`
                                : mpConnecting
                                  ? 'Connecting...'
                                  : 'Offline'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              mpConnect(true);
                              void mpRefreshServers();
                            }}
                            className="p-2 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 cursor-pointer flex items-center gap-1.5 text-[11px] font-mono"
                            title="Reconnect & refresh server list"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${mpConnecting ? 'animate-spin text-amber-400' : ''}`} />
                            {!mpConnected && !mpConnecting && <span>Retry</span>}
                          </button>
                        </div>
                      </div>

                      {/* Competition Focus Selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          {
                            id: 'RACE' as const,
                            title: 'Corridor Race',
                            desc: 'First driver to 3,800m CMS Terminal wins Round Rank #1.',
                            icon: Flag,
                          },
                          {
                            id: 'HIGHEST_FARES' as const,
                            title: 'Highest Fares (₦)',
                            desc: 'Out-earn every driver on passenger fares & waybills.',
                            icon: Coins,
                          },
                          {
                            id: 'TOTAL_TRIPS' as const,
                            title: 'Total Trips & Pax',
                            desc: 'Pick & drop the most commuters across Lagos stops.',
                            icon: Route,
                          },
                        ].map((m) => {
                          const Icon = m.icon;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setMpMode(m.id)}
                              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                                mpMode === m.id
                                  ? 'bg-amber-400/15 border-amber-400 text-white'
                                  : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                              }`}
                            >
                              <div className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                                <Icon className="w-3.5 h-3.5" />
                                <span>{m.title}</span>
                              </div>
                              <p className="text-[11px] text-stone-300 mt-1 leading-snug">{m.desc}</p>
                            </button>
                          );
                        })}
                      </div>

                      {(mpConnectionError || mpJoinError || mpServersError) && (
                        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs font-mono text-rose-200">
                          {mpJoinError || mpConnectionError || mpServersError}
                        </div>
                      )}

                      {/* 10 Real Socket.IO Server List */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono text-stone-400 font-semibold">
                          <span>Select Server (1–10)</span>
                          <span>Max 30 Drivers / Server</span>
                        </div>

                        <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
                          {mpServers.length === 0 ? (
                            <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 text-xs font-mono text-stone-400 text-center space-y-2">
                              <div>
                                {mpServersLoading || mpConnecting
                                  ? 'Loading 10 Lagos multiplayer servers...'
                                  : mpServersError || mpConnectionError || 'No Lagos multiplayer servers loaded.'}
                              </div>
                            </div>
                          ) : (
                            mpServers.map((srv) => {
                              const isFull = srv.playerCount >= srv.maxPlayers;
                              const isSelected = selectedServerId === srv.id;
                              const isCurrentlyJoined = mpActiveServerId === srv.id;
                              const fillPct = Math.min(100, Math.round((srv.playerCount / srv.maxPlayers) * 100));

                              return (
                                <button
                                  key={srv.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedServerId(srv.id);
                                    mpClearJoinError();
                                    soundEngine.playHorn(false);
                                  }}
                                  className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                                    isSelected
                                      ? 'bg-stone-950 border-amber-400 text-white'
                                      : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="font-bold text-xs text-white flex items-center gap-2 truncate">
                                        <span>{srv.name}</span>
                                        {isCurrentlyJoined && (
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[9px] font-mono">
                                            JOINED
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] font-mono text-stone-400 truncate mt-0.5">
                                        {srv.route}
                                      </div>
                                    </div>

                                    <div className="text-right font-mono shrink-0">
                                      <div
                                        className={`text-xs font-black ${
                                          isFull
                                            ? 'text-rose-400'
                                            : srv.playerCount > 0
                                              ? 'text-emerald-400'
                                              : 'text-stone-300'
                                        }`}
                                      >
                                        {srv.playerCount} / {srv.maxPlayers}
                                      </div>
                                      <div className="text-[10px] text-stone-500">
                                        {srv.code} · Rd #{srv.raceRound}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-stone-400">
                                    <div className="flex-1 h-1.5 bg-stone-900 rounded-full overflow-hidden">
                                      <div
                                        className={`h-full transition-all ${isFull ? 'bg-rose-500' : 'bg-emerald-400'}`}
                                        style={{ width: `${Math.max(4, fillPct)}%` }}
                                      />
                                    </div>
                                    {srv.topDriverName ? (
                                      <span className="text-amber-300 truncate max-w-[190px]">
                                        Top: {srv.topDriverName} (₦{srv.topFaresNaira.toLocaleString()})
                                      </span>
                                    ) : (
                                      <span>Open lobby · {srv.mode.replace('_', ' ')}</span>
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Join & Launch Actions */}
                      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                        {isJoinedSelected ? (
                          <button
                            type="button"
                            onClick={() => mpLeaveServer()}
                            className="sm:w-40 py-3.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold font-mono text-xs rounded-2xl cursor-pointer"
                          >
                            LEAVE {selectedServer?.code}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!selectedServer || mpJoining || (selectedServer.playerCount >= selectedServer.maxPlayers)}
                            onClick={() => void handleJoinAndDrive(false)}
                            className="sm:w-44 py-3.5 px-4 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 text-amber-300 font-bold font-mono text-xs rounded-2xl cursor-pointer"
                          >
                            {mpJoining ? 'JOINING...' : `JOIN ${selectedServer?.code || 'SERVER'} LOBBY`}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={
                            !selectedServer ||
                            mpJoining ||
                            (!isJoinedSelected && selectedServer.playerCount >= selectedServer.maxPlayers)
                          }
                          onClick={() => void handleJoinAndDrive(true)}
                          className="flex-1 py-3.5 px-6 bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black font-['Bungee'] text-sm sm:text-base rounded-2xl shadow-lg flex items-center justify-center gap-2.5 cursor-pointer"
                        >
                          <Globe className="w-5 h-5" />
                          <span>
                            {!selectedServer
                              ? 'CONNECTING TO SERVERS...'
                              : !isJoinedSelected && selectedServer.playerCount >= selectedServer.maxPlayers
                                ? `SERVER FULL (${selectedServer.maxPlayers}/${selectedServer.maxPlayers})`
                                : `JOIN ${selectedServer.code} & START DRIVING`}
                          </span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right 5 Cols: Live Server Standings & Real-Time Socket.IO CB Radio Chat */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 sm:p-5 flex flex-col justify-between space-y-4 h-full">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-black font-['Bungee'] text-amber-400 flex items-center gap-2">
                            <Radio className="w-4 h-4 text-emerald-400" />
                            <span>LIVE SERVER RADIO &amp; STANDINGS</span>
                          </h3>
                          <span className="text-[11px] font-mono text-stone-400">
                            {mpRoomSnapshot ? `${mpRoomSnapshot.server.code} · ${mpRoomSnapshot.server.playerCount}/30` : 'Not joined'}
                          </span>
                        </div>

                        {/* Live Drivers Currently in Joined Room */}
                        {mpRoomSnapshot && (
                          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3 space-y-1.5">
                            <div className="text-[10px] font-mono font-bold text-stone-400 uppercase flex justify-between">
                              <span>Active Drivers in {mpRoomSnapshot.server.code}</span>
                              <span>Fares · Trips</span>
                            </div>
                            <div className="max-h-[120px] overflow-y-auto space-y-1">
                              {mpRoomSnapshot.players.map((p, idx) => (
                                <div
                                  key={p.playerId}
                                  className="flex items-center justify-between text-[11px] font-mono py-1 border-b border-stone-900 last:border-none"
                                >
                                  <span className="text-stone-200 truncate">
                                    <strong className="text-amber-400">#{idx + 1}</strong> {p.name}
                                  </span>
                                  <span className="text-emerald-400 font-bold shrink-0">
                                    ₦{p.faresCollected.toLocaleString()} · {p.tripsCompleted}t
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Live Socket.IO Chat Feed */}
                        <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2 h-[220px] overflow-y-auto font-mono text-xs">
                          {!mpActiveServerId ? (
                            <div className="text-stone-500 text-center py-10 space-y-2">
                              <p>Join any of the 10 servers on the left to chat live and see active drivers.</p>
                            </div>
                          ) : mpChatMessages.length === 0 ? (
                            <div className="text-stone-500 text-center py-10">No CB radio messages yet.</div>
                          ) : (
                            mpChatMessages.map((entry) => (
                              <div key={entry.id} className="border-b border-stone-900 pb-2 last:border-none last:pb-0">
                                <div className="flex justify-between text-[10px] text-stone-500">
                                  <span className={entry.isSystem ? 'font-bold text-sky-400' : 'font-bold text-amber-400'}>
                                    {entry.sender}
                                  </span>
                                  <span>{entry.time}</span>
                                </div>
                                <div className="text-stone-200 mt-0.5">{entry.text}</div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!mpActiveServerId || !mpChatInput.trim()) return;
                            mpSendChat(mpChatInput);
                            setMpChatInput('');
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={mpChatInput}
                            onChange={(e) => setMpChatInput(e.target.value)}
                            disabled={!mpActiveServerId}
                            placeholder={mpActiveServerId ? 'Send live message to server...' : 'Join a server to chat...'}
                            maxLength={140}
                            className="flex-1 min-w-0 bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs font-mono text-white disabled:opacity-50 focus:outline-none focus:border-amber-400"
                          />
                          <button
                            type="submit"
                            disabled={!mpActiveServerId || !mpChatInput.trim()}
                            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black cursor-pointer shrink-0"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        </form>

                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            'No dulling! Clear road o!',
                            'Oshodi straight, who dey lead?',
                            'LASTMA dey Maryland!',
                            'My Danfo full ground!',
                          ].map((msg) => (
                            <button
                              key={msg}
                              type="button"
                              disabled={!mpActiveServerId}
                              onClick={() => {
                                soundEngine.playDoorSlap();
                                mpSendChat(msg);
                              }}
                              className="p-2 rounded-xl bg-stone-950 hover:bg-stone-800 disabled:opacity-40 border border-stone-800 text-[10px] font-mono text-stone-300 hover:text-amber-300 text-left transition-colors cursor-pointer truncate"
                            >
                              &ldquo;{msg}&rdquo;
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 3. SETTINGS VIEW (AUDIO, NIGERIAN BANK SOUNDS, PWA, SAVE)   */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'SETTINGS' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 6 Cols: Audio & Nigerian Bank Soundboard */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-amber-400">
                          AUDIO &amp; NIGERIAN BANK SOUNDS
                        </h2>
                        <p className="text-xs text-stone-400">
                          Configure game sound effects and preview the Nigerian Banking Hall audio synthesizer
                        </p>
                      </div>
                      <button
                        onClick={toggleAudio}
                        className={`px-4 py-2 rounded-xl font-mono text-xs font-black cursor-pointer shrink-0 ${
                          isMuted
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500 text-stone-950'
                        }`}
                      >
                        {isMuted ? 'Audio Muted' : 'Audio Active'}
                      </button>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-800">
                      <div className="text-xs font-mono text-stone-400 font-semibold">
                        Preview Nigerian Bank &amp; Street Sound Effects:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          onClick={() => soundEngine.playBankQueueChime('B-044', 2, true)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-amber-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>🔔 Bank Hall Queue Call</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankCashCounter()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-emerald-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>💵 Naira Counting Machine</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankDoorMantrap()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-sky-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>🚪 Security Mantrap Door</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankTellerStamp()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-rose-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>💮 Bank Teller Rubber Stamp</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playPosBeep(true)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-stone-200 flex items-center justify-between cursor-pointer"
                        >
                          <span>💳 POS Terminal Approval</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playHorn(false)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-amber-400 flex items-center justify-between cursor-pointer"
                        >
                          <span>📯 Danfo Air Horn</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 6 Cols: Driver Profile, PWA Install & Save Management */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4">
                    <h2 className="text-lg font-black font-['Bungee'] text-amber-400">
                      DRIVER PROFILE &amp; APP SETTINGS
                    </h2>

                    {/* Driver Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-stone-400 block">Driver Callsign / Name:</label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={driverNameInput}
                          onChange={(e) => setDriverNameInput(e.target.value)}
                          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          onClick={() => {
                            if (driverNameInput.trim()) {
                              updateSave({ playerName: driverNameInput.trim() });
                              soundEngine.playCoin();
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono font-black text-xs cursor-pointer shrink-0"
                        >
                          Save Name
                        </button>
                      </div>
                    </div>

                    {/* FPS & Graphics Quality (Low, Mid, High, Ultra High) */}
                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">Graphics Quality &amp; FPS</div>
                          <div className="text-[11px] text-stone-400">
                            Pick Low, Mid, High, or Ultra High to match your device
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold shrink-0">
                          {(
                            GRAPHICS_QUALITY_MENU_OPTIONS.find(
                              (opt) => opt.id === (saveData.graphicsQuality ?? globalGraphicsQuality)
                            ) || GRAPHICS_QUALITY_MENU_OPTIONS[1]
                          ).badgeText}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {GRAPHICS_QUALITY_MENU_OPTIONS.map((opt) => {
                          const preset = GRAPHICS_QUALITY_PRESETS[opt.id];
                          const isSelected = (saveData.graphicsQuality ?? globalGraphicsQuality) === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                handleChangeGraphicsQuality(opt.id);
                                soundEngine.playCoin();
                              }}
                              className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-amber-400/15 border-amber-400 text-white shadow'
                                  : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className={`text-xs font-black font-mono ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                                  {opt.tierLabel}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0">
                                  {opt.fpsLabel}
                                </span>
                              </div>
                              <div className="text-[10px] font-bold text-stone-400 mt-0.5">{preset.phoneTier}</div>
                              <div className="text-[10px] text-stone-500 leading-snug mt-0.5">{opt.description}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Steering Control Mode */}
                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">Steering Control Mode</div>
                          <div className="text-[11px] text-stone-400">
                            Tight rotary touch Steering Wheel or Left/Right Buttons
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-400/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-bold shrink-0">
                          {(saveData.drivingControlMode || globalDrivingControlMode) === 'STEERING_WHEEL'
                            ? 'Wheel'
                            : 'Buttons'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {DRIVING_CONTROL_MENU_OPTIONS.map((opt) => {
                          const isSelected =
                            (saveData.drivingControlMode || globalDrivingControlMode) === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                handleChangeDrivingControlMode(opt.id);
                                soundEngine.playCoin();
                              }}
                              className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-400/15 border-emerald-400 text-white shadow'
                                  : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                              }`}
                            >
                              <div
                                className={`text-xs font-black font-mono ${
                                  isSelected ? 'text-emerald-300' : 'text-white'
                                }`}
                              >
                                {opt.label}
                              </div>
                              <div className="text-[10px] text-stone-500 leading-snug mt-0.5">
                                {opt.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Switch Save Slot */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-white">Career Save Slots (3 Slots)</div>
                        <div className="text-[11px] text-stone-400">
                          Currently playing Slot 0{activeSlotId} ({saveData.playerName})
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setStartMenuScreen('LOAD_SLOTS');
                          exitToSlotMenu();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-300 font-mono font-bold text-xs cursor-pointer shrink-0"
                      >
                        Switch Slot
                      </button>
                    </div>

                    {/* Install App (Android / iOS) */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-white">Install Lagos Express Web App</div>
                        <div className="text-[11px] text-stone-400">
                          Full-screen offline support for Android &amp; iPhone (Share ➔ Add to Home Screen)
                        </div>
                      </div>
                      <button
                        onClick={() => setShowPwaModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Install App</span>
                      </button>
                    </div>

                    {/* Delete Active Save Slot */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-rose-400">Clear Current Save Slot</div>
                        <div className="text-[11px] text-stone-400">
                          Deletes Slot 0{activeSlotId} and returns to the 3-slot menu
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setStartMenuScreen('LOAD_SLOTS');
                          wipeSave();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Slot</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3D DRIVING SIMULATOR ACTIVE VIEW (Stays mounted & pauses cleanly behind 2D Bank/Home/Modals!) */}
        {gameState.screen === 'SHIFT_ACTIVE' && (
          <ErrorBoundary
            key={simRecoveryNonce}
            title="3D Road Simulator Hit a Pothole"
            recoverLabel="🔄 Retry 3D Road"
            onRecover={() => setSimRecoveryNonce((n) => n + 1)}
            secondaryLabel="🏠 Return to Room"
            onSecondaryRecover={() => {
              soundEngine.stopEngine();
              setGameState((prev) => ({ ...prev, screen: 'MENU' }));
              setIsHome2DOpen(true);
            }}
            fullScreen
          >
          <Suspense fallback={<DarkChunkFallback label="Starting Lagos 3D Engine..." />}>
            <ThreeDrivingSimulator
            gameState={gameState}
            setGameState={setGameState}
            onFinishShift={handleFinishShift}
            onConductorAction={handleConductorAction}
            onHireConductor={() => setIsConductorModalOpen(true)}
            onOpenPhone={() => openPhoneWithCheck()}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            isPhoneOpen={isPhoneOpen}
            isOverlayOpen={isAnyBuildingOverlayOpen}
            mobileCarrierId={currentCarrierId}
            mobileDataMb={currentMobileDataMb}
            homeBroadband={currentHomeBroadband}
            onOpenDataTopUp={() => {
              openPhoneWithCheck('DATA_SETTINGS');
            }}
            busColorHex={saveData.busColorHex}
            busStripeColorHex={saveData.busStripeColorHex}
            drivingControlMode={saveData.drivingControlMode || globalDrivingControlMode}
            onChangeDrivingControlMode={(mode: DrivingControlMode) => handleChangeDrivingControlMode(mode)}
            onOpenInventory={() => setIsInventoryOpen(true)}
            onOpenMap={() => setIsMapOpen(true)}
            onGoHome={handleGoHomeFromDrive}
            onUpdateSave={handleDrivingUpdateSave}
            onOpenPosOrBank={openPosOrBank}
            actionFeed={actionFeed}
            addFeedMessage={addFeedMessage}
            onCompleteTutorialDrive={handleCompleteTutorialDrive}
            towRequest={towRequest}
            onTowComplete={() => setTowRequest(null)}
            playerGender={saveData.playerGender || 'MALE'}
            equippedOutfitId={saveData.equippedOutfitId || 'lagos_hustler'}
            ownedOutfitIds={saveData.ownedOutfitIds || ['lagos_hustler']}
            homeTierIndex={saveData.homeTierIndex ?? 0}
            unlockedHouses={saveData.unlockedHouses || ['FACE_ME_I_SLAP_YOU']}
            onRentHouseViaAgency={handleRentHouseViaAgency}
            isUberRegistered={Boolean(saveData.isUberRegistered)}
            onRecordUberTrip={(fare) => {
              updateSave({
                uberTripsCompleted: (saveData.uberTripsCompleted ?? 0) + 1,
                uberEarningsTotal: (saveData.uberEarningsTotal ?? 0) + fare,
              });
            }}
            pendingOutDriveStop={pendingOutDriveStop}
            onConsumeOutDriveStop={() => setPendingOutDriveStop(null)}
            danfoSpawnedAtBusStop={Boolean(saveData.danfoSpawnedAtBusStop)}
            onBoardSpawnedDanfo={handleBoardSpawnedDanfo}
            onOpenDealership={(dealerId) => {
              setDealershipModalId((dealerId as DealershipId) || 'LADIPO');
              setIsDealershipOpen(true);
            }}
            encounteredNpcIds={saveData.encounteredNpcIds || []}
            npcRapport={saveData.npcRapport || {}}
            completedNpcTaskIds={saveData.completedNpcTaskIds || []}
            onEncounterNpc={handleEncounterNpc}
            onChatWithNamedNpc={handleChatWithNamedNpc}
            onCompleteNamedNpcTask={handleCompleteNamedNpcTask}
            onEquipOutfit={(outfitId: string) => {
              const curDay = saveData.dayNumber || gameState.dayNumber || 1;
              const canCool = (saveData.lastOutfitHeatCoolDay ?? 0) < curDay && (saveData.streetHeat ?? 0) > 0 && outfitId !== saveData.equippedOutfitId;
              const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
              updateSave({
                equippedOutfitId: outfitId,
                ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
              });
              if (canCool) addFeedMessage(`🕶️ FRESH DISGUISE: Changed look (-10 Street Heat · now ${nextHeat}/100)!`);
            }}
            onBuyOutfit={(outfit: PlayerOutfit) => {
              const currentCash = saveData.walletNaira;
              if (currentCash < outfit.priceNaira) {
                addFeedMessage(
                  `⚠️ Need ₦${outfit.priceNaira.toLocaleString()} pocket cash to buy ${outfit.name}!`
                );
                return false;
              }
              const nextCash = currentCash - outfit.priceNaira;
              const nextOwned = Array.from(
                new Set([...(saveData.ownedOutfitIds || ['lagos_hustler']), outfit.id])
              );
              const curDay = saveData.dayNumber || gameState.dayNumber || 1;
              const canCool = (saveData.streetHeat ?? 0) > 0;
              const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
              updateSave({
                walletNaira: nextCash,
                ownedOutfitIds: nextOwned,
                equippedOutfitId: outfit.id,
                ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
              });
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextCash,
              }));
              if (canCool) addFeedMessage(`🕶️ NEW FIT DISGUISE: Heat cooled by -10 (${nextHeat}/100)!`);
              return true;
            }}
            vehicleMaintenance={saveData.vehicleMaintenance || {}}
            acActive={acActive}
            onToggleAc={handleToggleAc}
            onSetAcActive={setAcActive}
            onEngineStateChange={handleEngineStateChange}
            drugInventory={saveData.drugInventory || {}}
            streetHeat={saveData.streetHeat ?? 0}
            importOrders={saveData.importOrders || []}
            bookedHotel={saveData.bookedHotel ?? null}
            activeOutDriveJob={activeOutDriveJob}
            onPickupOutDriveCustomer={handlePickupOutDriveCustomer}
            onCompleteOutDriveJob={handleCompleteOutDriveJob}
            onBookHotel={handleBookHotel}
            onUpdateHotelFloor={handleUpdateHotelFloor}
            onCheckOutHotel={handleCheckOutHotel}
            onClearImportOrder={handleClearImportOrder}
            ownedBusinesses={saveData.ownedBusinesses || []}
            rentedCommercial={saveData.rentedCommercial || []}
            onBuyBusiness={handleBuyBusiness}
            onRentCommercial={handleRentCommercial}
            onRepairAccidentPart={handleRepairAccidentPart}
            onRepairAC={handleRepairAC}
            onBuyLadipoAcCompressor={handleBuyLadipoAcCompressor}
            onUpdateAcCompressorHealth={handleUpdateAcCompressorHealth}
            onMonthlyEngineService={handleMonthlyEngineService}
            onReplaceEngineLocal={handleReplaceEngineLocal}
            onDegradeEngineHealth={handleDegradeEngineHealth}
            onRecordVehicleMileage={handleRecordVehicleMileage}
            onWashVehicle={handleWashVehicle}
            onConfiscateAndSettle={handleConfiscateAndSettle}
            playerNetWorthNaira={playerNetWorthNaira}
            ownedExportBusinesses={saveData.ownedExportBusinesses || []}
            exportShipments={saveData.exportShipments || []}
            exportPayoutTickets={saveData.exportPayoutTickets || []}
            onStartExportBusiness={handleStartExportBusiness}
            onDispatchExportShipment={handleDispatchExportShipment}
            onCollectExportPayout={handleCollectExportPayout}
            ownedGarageIds={saveData.ownedGarageIds || []}
            garageStoredVehicles={saveData.garageStoredVehicles || {}}
            onBuyGarage={handleBuyGarage}
            onParkVehicleInGarage={handleParkVehicleInGarage}
            onRetrieveGarageVehicle={handleRetrieveGarageVehicle}
            crimeChoice={saveData.crimeChoice || 'UNDECIDED'}
            supplierUnlocked={Boolean(saveData.supplierUnlocked)}
            supplierTrust={saveData.supplierTrust ?? 0}
            supplierErrand={saveData.supplierErrand ?? null}
            activeSupplierDrop={saveData.activeSupplierDrop ?? null}
            vehicleHiddenStorage={saveData.vehicleHiddenStorage || {}}
            installedHiddenStorageVehicles={saveData.installedHiddenStorageVehicles || {}}
            vehicleStorageItems={saveData.vehicleStorageItems || {}}
            homeStorageBoxes={saveData.homeStorageBoxes || []}
            onInstallVehicleHiddenStorage={handleInstallVehicleHiddenStorage}
            onTransferStorageItem={handleTransferStorageItem}
            darkwebUnlocked={Boolean(saveData.darkwebUnlocked)}
            darkwebDownloaded={Boolean(saveData.darkwebDownloaded)}
            activeDarkwebOrder={
              (saveData.darkwebOrders || []).find((o) => o.accepted && !o.completed) || null
            }
            onChooseLawAbiding={handleChooseLawAbiding}
            onAskBartenderForSupplier={handleAskBartenderForSupplier}
            onDownloadDarkweb={handleDownloadDarkweb}
            onPickupSupplierErrandOshodi={handlePickupSupplierErrandOshodi}
            onCompleteSupplierErrand={handleCompleteSupplierErrand}
            onRetrieveSupplierDrop={handleRetrieveSupplierDrop}
            onCompleteDarkwebDelivery={handleCompleteDarkwebDelivery}
            isDrugMissionActive={isDrugMissionActive}
            oshodiCourierRun={saveData.oshodiCourierRun ?? null}
            kushGrams={saveData.kushGrams ?? 0}
            cornerDistrictRep={saveData.cornerDistrictRep || {}}
            cornerDistrictHeat={saveData.cornerDistrictHeat || {}}
            wireColeTotalUsdTraded={saveData.wireColeTotalUsdTraded ?? 0}
            muilox10kInviteUnlocked={Boolean(saveData.muilox10kInviteUnlocked)}
            onPickupOshodiCourier={handlePickupOshodiCourier}
            onCompleteOshodiCourier={handleCompleteOshodiCourier}
            onOrderMuiloxVipTable={handleOrderMuiloxVipTable}
            onTalkMuiloxNpc={handleTalkMuiloxNpc}
            onWorkSideStreetCorner={handleWorkSideStreetCorner}
            onWorldDayRolloverTick={handleWorldDayRolloverTick}
            ramazonShipments={saveData.ramazonShipments || []}
            ramazonCargoInventory={saveData.ramazonCargoInventory || {}}
            ramazonMonthlySales={saveData.ramazonMonthlySales || {}}
            onClearRamazonAtPort={handleClearRamazonAtPort}
            onClaimRamazonShipment={handleClaimRamazonShipment}
            onSellRamazonCargo={handleSellRamazonCargo}
            onSellRamazonAtOwnOffice={handleSellRamazonAtOwnOffice}
            lastRamazonOfficeSaleDay={saveData.lastRamazonOfficeSaleDay ?? 0}
            alabaCargoInventory={saveData.alabaCargoInventory || {}}
            onBuyAlabaGoodsToVehicle={handleBuyAlabaGoodsToVehicle}
            onSellAlabaCargoAtHub={handleSellAlabaCargoAtHub}
            onNavigateToAlabaBuyer={handleNavigateToAlabaBuyer}
            onSendAlabaToHomeStorage={handleSendAlabaToHomeStorage}
            onReduceStreetHeat={handleReduceStreetHeat}
            onResprayVehicleClearHeat={handleResprayVehicleClearHeat}
            onClearRecordAtRegistry={handleClearRecordAtRegistry}
            onClearHeatAtLounge={handleClearHeatAtLounge}
            pourJerrycanSignal={pourJerrycanSignal}
            civilRegistry={saveData.civilRegistry}
            onRegisterCivilDocument={handleRegisterCivilDocument}
            hasValidIslandWorkPass={Boolean(
              saveData.civilRegistry?.islandWorkPass &&
                (saveData.civilRegistry.islandWorkPass.expiresDay === null ||
                  saveData.civilRegistry.islandWorkPass.expiresDay >= (saveData.dayNumber || gameState.dayNumber || 1))
            )}
            onQuickBuyIslandWorkPass={(payFrom = 'WALLET') =>
              handleRegisterCivilDocument('ISLAND_WORK_PASS', 1, CIVIL_REGISTRY_FEES.ISLAND_WORK_PASS, payFrom)
            }
            activeMissionMeta={activeMissionMeta}
            activeNamedNpcTask={activeNamedNpcTask}
            onStartNamedNpcTask={handleStartNamedNpcTask}
            onAdvanceNamedNpcTask={handleAdvanceNamedNpcTask}
            onCancelNamedNpcTask={handleCancelNamedNpcTask}
            discoveredLandmarks={saveData.discoveredLandmarks || []}
            onDiscoverLandmark={handleDiscoverLandmark}
            solarPackageId={saveData.solarPackageId ?? null}
            hasPortableSolarGen={Boolean(saveData.hasPortableSolarGen)}
            solarBatteryPercent={saveData.solarBatteryPercent ?? 100}
            solarBatteryCount={saveData.solarBatteryCount ?? 0}
            graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
            onChangeGraphicsQuality={handleChangeGraphicsQuality}
            apartmentUnitType={saveData.apartmentUnitType ?? '1BED'}
            ownedProperties={saveData.ownedProperties || []}
            activePropertyId={saveData.activePropertyId}
            onBuyOrRentProperty={handleBuyOrRentProperty}
            onMoveIntoProperty={handleMoveIntoProperty}
            onParkVehicleInHomeSlot={handleParkVehicleInHomeSlot}
            onRetrieveHomeSlotVehicle={handleRetrieveHomeSlotVehicle}
            onBuyPortableSolarGen={handleBuyPortableSolarGen}
            onChargeEvWithSolar={handleChargeEvWithSolar}
            wireStatus={saveData.wireStatus ?? 'UNMET'}
            hasDeskAndChair={(saveData.ownedFurniture || []).includes('desk_chair_set')}
            onAcceptWire={handleAcceptWire}
            onDeclineWire={handleDeclineWire}
            onBuyLaptop={handleBuyLaptop}
            onBuyHackedPcRig={handleBuyHackedPcRig}
            wireCole100kRigUnlocked={
              Boolean(saveData.wireCole100kRigUnlocked) ||
              (saveData.wireColeTotalUsdTraded ?? 0) >= WIRE_COLE_HACKED_RIG_MILESTONE_USD
            }
            wireColeHackedRigMonthlyCount={
              saveData.wireColeHackedRigMonthlyPurchases?.monthKey ===
              getRamazonMonthKey(saveData.dayNumber || gameState.dayNumber || 1)
                ? saveData.wireColeHackedRigMonthlyPurchases.count
                : 0
            }
            wireColeHackedRigDailyCount={
              saveData.wireColeHackedRigDailyPurchases?.day ===
              (saveData.dayNumber || gameState.dayNumber || 1)
                ? saveData.wireColeHackedRigDailyPurchases.count
                : 0
            }
            hackedRigReserveCount={saveData.hackedRigReserveCount ?? 0}
            naijaVest={saveData.naijaVest || createDefaultNaijaVestPortfolio()}
            usdtNairaPrice={saveData.naijaVest?.marketPricesNaira?.USDT}
            onNdleaOutcome={handleNdleaOutcome}
            stepOutHouseDoorNonce={stepOutHouseDoorNonce}
            spawnVehicleAtHouseApron={spawnVehicleAtHouseApron}
            heatFatigue={Boolean(saveData.heatFatigue)}
            sleepBuffUntilDay={saveData.sleepBuffUntilDay ?? 0}
            phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
            hasPowerBank={Boolean(saveData.hasPowerBank)}
            powerBankPercent={saveData.powerBankPercent ?? 0}
            onUsePowerBank={handleUsePowerBank}
            onChargePhone={handleChargePhone}
            powerOnline={homePowerSummary.effectivePowerOn}
            onToggleHomeGenerator={handleToggleHomeGenerator}
            onRefuelGeneratorWithJerrycan={handleRefuelHomeGenerator}
            onServiceGenerator={handleServiceGenerator}
            hasMoonlinkDish={hasActiveMoonlinkDish}
            laptopOwned={Boolean(saveData.laptopOwned)}
            laptopTier={saveData.laptopTier ?? 'STANDARD'}
            laptopBroken={Boolean(saveData.laptopBroken)}
            laptopHealth={saveData.laptopHealth ?? 100}
            laptopInBag={Boolean(saveData.laptopInBag)}
            laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
            onToggleLaptopInBag={handleToggleLaptopInBag}
            onRepairLaptopAtComputerVillage={handleRepairLaptopAtComputerVillage}
            phoneLeftAtHome={Boolean(saveData.phoneLeftAtHome)}
            phoneHealth={saveData.phoneHealth || { battery: 100, chargingPort: 100, screen: 100 }}
            phoneIssues={saveData.phoneIssues || { battery: false, chargingPort: false, screen: false }}
            phoneRepairTrained={Boolean(saveData.phoneRepairTrained)}
            laptopRepairTrained={Boolean(saveData.laptopRepairTrained)}
            bagInventory={Array.isArray(saveData.bagInventory) ? saveData.bagInventory : gameState.inventory || []}
            tabletOwned={Boolean(saveData.tabletOwned)}
            tabletInBag={Boolean(saveData.tabletInBag)}
            onDamagePhonePart={handleDamagePhonePart}
            onTrainRepairSkill={handleTrainRepairSkill}
            onBuyRepairSupply={handleBuyRepairSupply}
            onDiyRepairPhonePart={handleDiyRepairPhonePart}
            onDiyRepairLaptop={handleDiyRepairLaptop}
            onTechRepairPhonePart={handleTechRepairPhonePart}
            onBuyTablet={handleBuyTablet}
            onToggleTabletInBag={handleToggleTabletInBag}
            onOpenLaptop={() => setIsLaptopOpen(true)}
            onOpenTablet={() => setIsTabletOpen(true)}
            unilagEnrollment={saveData.unilagEnrollment || {
              activeDegreeId: null,
              progressByDegree: {},
              completedDegrees: [],
              activeCareerId: null,
              careerShiftsCompleted: 0,
              lastCareerSalaryDay: 0,
            }}
            onEnrollUnilagDegree={handleEnrollUnilagDegree}
            onStudyUnilagSession={handleStudyUnilagSession}
            onWorkUnilagCareerShift={handleWorkUnilagCareerShift}
            leasedOffices={saveData.leasedOffices || []}
            officeEmployees={saveData.officeEmployees || []}
            cbcCompanies={saveData.cbcCompanies || []}
            businessWeeklyAds={saveData.businessWeeklyAds || []}
            businessMonthlyWashes={saveData.businessMonthlyWashes || {}}
            dayNumber={saveData.dayNumber || gameState.dayNumber || 1}
            onLeaseOfficeSpace={handleLeaseOfficeSpace}
            onRegisterCbcCompany={handleRegisterCbcCompany}
            onRequestCompanyBankAccount={handleRequestCompanyBankAccount}
            onDepositCompanyBank={handleDepositCompanyBank}
            onWithdrawCompanyBank={handleWithdrawCompanyBankToPersonal}
            onAssignCompanyOffice={handleAssignCompanyOffice}
            onHireOfficeNpc={handleHireOfficeNpc}
            onManageOfficeNpc={handleManageOfficeNpc}
            onLaunchBusinessWeeklyAd={handleLaunchBusinessWeeklyAd}
            onBuyWholesaleStoreStock={handleBuyWholesaleStoreStock}
            onResellStoreStock={handleResellStoreStock}
            onRunAgencyBusinessSale={handleRunAgencyBusinessSale}
            requestedOffice2DId={gameState.screen === 'SHIFT_ACTIVE' ? requestedOffice2DId : null}
            onConsumeRequestedOffice2D={() => setRequestedOffice2DId(null)}
            phoneRooted={Boolean(saveData.phoneRooted)}
            onRootPhone={handleRootPhone}
            importedResaleUnits={saveData.importedResaleUnits || []}
            onSellImportedVehicle={handleSellImportedVehicle}
            onSellProperty={handleSellProperty}
            onSellBulkToAhmeda={handleSellBulkToAhmeda}
            ahmedaTotalBulkSoldNaira={saveData.ahmedaTotalBulkSoldNaira ?? 0}
            onOpenMyBiz={() => {
              openPhoneWithCheck('MY_BIZ');
            }}
            portStoredVehicles={saveData.portStoredVehicles || []}
            ownedAutoParts={saveData.ownedAutoParts || {}}
            accidentRepairTasks={saveData.accidentRepairTasks || []}
            mechanicRepairJobs={saveData.mechanicRepairJobs || []}
            islandDealership={saveData.islandDealership}
            onDrivePortVehicle={handleDrivePortVehicle}
            onTowPortVehicle={handleTowPortVehicle}
            onSellPortVehicle={handleSellPortVehicle}
            onBuyAutoPartLocal={handleBuyAutoPartLocal}
            onStartMechanicWeekRepair={handleStartMechanicWeekRepair}
            onClaimMechanicVehicle={handleClaimMechanicVehicle}
            hasImportLicense={Boolean(saveData.hasImportLicense)}
            onBuyImportLicense={handleBuyImportLicense}
            ownedFreightShips={saveData.ownedFreightShips || []}
            freightVoyages={saveData.freightVoyages || []}
            apapaFreightRevenueNaira={saveData.apapaFreightRevenueNaira ?? 0}
            apapaVoyagesCompleted={saveData.apapaVoyagesCompleted ?? 0}
            onBuyFreightShip={handleBuyFreightShip}
            onLaunchFreightVoyage={handleLaunchFreightVoyage}
            onClaimFreightVoyage={handleClaimFreightVoyage}
          />
          </Suspense>
          </ErrorBoundary>
        )}

        {/* 2D HOME OVERLAY WHEN ENTERED FROM ACTIVE SHIFT (Preserves Bus State & WebGL Context!) */}
        {isHome2DOpen && gameState.screen === 'SHIFT_ACTIVE' && (
          <ErrorBoundary title="Room View Hiccup" onRecover={() => setIsHome2DOpen(false)} recoverLabel="Back to Bus">
          <Suspense fallback={<DarkChunkFallback label="Entering Your Room..." />}>
            <PlayerHome2D
            gameState={{
              ...gameState,
              walletNaira: saveData.walletNaira,
              bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
              streetCred: saveData.streetCred,
            }}
            homeTierIndex={saveData.homeTierIndex ?? 0}
            ownedFurniture={saveData.ownedFurniture ?? []}
            playerGender={saveData.playerGender || 'MALE'}
            equippedOutfitId={saveData.equippedOutfitId || 'lagos_hustler'}
            ownedOutfitIds={saveData.ownedOutfitIds || ['lagos_hustler']}
            onEquipOutfit={(outfitId: string) => {
              const curDay = saveData.dayNumber || gameState.dayNumber || 1;
              const canCool = (saveData.lastOutfitHeatCoolDay ?? 0) < curDay && (saveData.streetHeat ?? 0) > 0 && outfitId !== saveData.equippedOutfitId;
              const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
              updateSave({
                equippedOutfitId: outfitId,
                ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
              });
              if (canCool) addFeedMessage(`🕶️ FRESH DISGUISE: Changed look (-10 Street Heat · now ${nextHeat}/100)!`);
            }}
            onBuyOutfit={(outfit: PlayerOutfit) => {
              const currentCash = saveData.walletNaira;
              if (currentCash < outfit.priceNaira) {
                addFeedMessage(
                  `⚠️ Need ₦${outfit.priceNaira.toLocaleString()} pocket cash to buy ${outfit.name}!`
                );
                return false;
              }
              const nextCash = currentCash - outfit.priceNaira;
              const nextOwned = Array.from(
                new Set([...(saveData.ownedOutfitIds || ['lagos_hustler']), outfit.id])
              );
              const curDay = saveData.dayNumber || gameState.dayNumber || 1;
              const canCool = (saveData.streetHeat ?? 0) > 0;
              const nextHeat = canCool ? Math.max(0, (saveData.streetHeat ?? 0) - 10) : saveData.streetHeat ?? 0;
              updateSave({
                walletNaira: nextCash,
                ownedOutfitIds: nextOwned,
                equippedOutfitId: outfit.id,
                ...(canCool ? { streetHeat: nextHeat, lastOutfitHeatCoolDay: curDay } : {}),
              });
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextCash,
              }));
              if (canCool) addFeedMessage(`🕶️ NEW FIT DISGUISE: Heat cooled by -10 (${nextHeat}/100)!`);
              return true;
            }}
            onUpdateHomeState={(updates) => {
              if (typeof updates.homeTierIndex === 'number') {
                const tier = HOUSE_TIERS[updates.homeTierIndex];
                const nextUnlocked = Array.from(
                  new Set([
                    ...(saveData.unlockedHouses || ['FACE_ME_I_SLAP_YOU']),
                    ...(tier ? [tier.id] : []),
                  ])
                );
                updateSave({
                  ...updates,
                  activeHouseId: tier ? tier.id : saveData.activeHouseId,
                  unlockedHouses: nextUnlocked,
                });
              } else {
                updateSave(updates);
              }
            }}
            onUpdateWalletAndCred={(walletDelta, credDelta = 0, staminaSet) => {
              const currentWallet = saveData.walletNaira;
              const currentCred = saveData.streetCred;
              const nextWallet = Math.max(0, currentWallet + walletDelta);
              const nextCred = Math.max(0, currentCred + credDelta);
              updateSave({ walletNaira: nextWallet, streetCred: nextCred });
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextWallet,
                streetCred: nextCred,
                needs: staminaSet
                  ? { ...prev.needs, energy: staminaSet, hunger: Math.max(prev.needs.hunger, 85) }
                  : prev.needs,
              }));
            }}
            onGoToDrive={() => {
              setIsHome2DOpen(false);
            }}
            onExitDoor={handleExitHouseDoor}
            onAdvanceTime={handleAdvanceWorldTime}
            onConsumeNoodles={handleConsumeNoodlesFromHome}
            onUpdateNeeds={handleUpdateNeeds}
            ctaLabel="🚌 Back to Bus"
            danfoSpawnedAtBusStop={Boolean(saveData.danfoSpawnedAtBusStop)}
            powerBand={saveData.powerBand ?? 'C'}
            solarPackageId={saveData.solarPackageId ?? null}
            solarBatteryType={saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID'}
            solarBatteryCount={saveData.solarBatteryCount ?? 0}
            solarInverterOn={saveData.solarInverterOn !== false}
            homeAppliances={saveData.homeAppliances}
            graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
            homePowerSummary={homePowerSummary}
            ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
            activeVehicleId={activeSelectedVehicleId}
            onSelectPowerBand={handleSelectPowerBand}
            onChargeEvAtHome={handleChargeEvAtHome}
            onBuyGenerator={handleBuyHomeGenerator}
            onToggleGenerator={handleToggleHomeGenerator}
            onToggleSolarInverter={handleToggleSolarInverter}
            onToggleHomeAppliance={handleToggleHomeAppliance}
            onRefuelGeneratorWithJerrycan={handleRefuelHomeGenerator}
            onServiceGenerator={handleServiceGenerator}
            onUpgradeSolarBattery={handleUpgradeSolarBattery}
            homeWallColor={saveData.homeWallColor ?? '#f1f5f9'}
            homeTrimColor={saveData.homeTrimColor ?? '#334155'}
            onChangeHousePaint={handleChangeHousePaint}
            phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
            hasPowerBank={Boolean(saveData.hasPowerBank)}
            powerBankPercent={saveData.powerBankPercent ?? 0}
            heatFatigue={Boolean(saveData.heatFatigue)}
            onChargePhone={handleChargePhone}
            onUsePowerBank={handleUsePowerBank}
            onCollectNeighborTip={handleCollectNeighborPhoneTip}
            onSetSleepQuality={(updates) => {
              updateSave(updates);
              setGameState((prev) => ({ ...prev, ...updates }));
            }}
            onOpenPhone={() => openPhoneWithCheck()}
            onOpenMap={() => setIsMapOpen(true)}
            wireStatus={saveData.wireStatus ?? 'UNMET'}
            laptopOwned={Boolean(saveData.laptopOwned)}
            efccTraceMeter={saveData.efccTraceMeter ?? 0}
            onOpenLaptop={() => setIsLaptopOpen(true)}
            {...homeEcosystemProps}
            onBackToMenu={() => {
              soundEngine.stopEngine();
              setIsLaptopOpen(false);
              setIsHome2DOpen(false);
              setGameState((prev) => ({ ...prev, screen: 'MENU' }));
            }}
          />
          </Suspense>
          </ErrorBoundary>
        )}

        {/* END OF DAY RESULTS & MANDATORY BANK DEPOSIT */}
        {gameState.screen === 'SHIFT_RESULTS' && gameState.lastShiftResult && (() => {
          const res = gameState.lastShiftResult;
          const mustDeposit = gameState.needsEndOfDayDeposit && walletNaira > 5000;
          const excessToBank = Math.max(0, walletNaira - 5000);
          return (
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col items-center justify-start sm:justify-center max-w-2xl mx-auto w-full">
              <div className="w-full bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
                <div className="text-center space-y-1">
                  <div className="text-amber-400 text-xs font-mono font-bold">
                    {formatGameDate(res.dayNumber, 'full')} · {res.isNightTrip ? '🌙 Night Trip' : '☀️ Day Trip'} Close-Out
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black font-['Bungee'] text-white">
                    {res.terminalReached ? 'ROUTE COMPLETED!' : 'END OF DAY LEDGER'}
                  </h2>
                  <p className="text-xs text-stone-400">
                    {res.passengersDelivered} passenger(s) dropped off safely · Exact Naira audit
                  </p>
                </div>

                <div className="space-y-2.5 bg-stone-950 p-3.5 sm:p-4 rounded-2xl border border-stone-800 text-xs sm:text-sm">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-stone-400">Passenger Fares Settled</span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                      +₦{res.totalFaresCollected.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-stone-400">Waybill Parcel Earnings</span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                      +₦{res.waybillEarnings.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 text-rose-400">
                    <span className="text-stone-400">Fuel &amp; Repairs</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      -₦{res.fuelAndRepairsCost.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 text-rose-400">
                    <span className="text-stone-400">Police Checkpoints &amp; Fines</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      -₦{res.bribesSettled.toLocaleString()}
                    </span>
                  </div>

                  <div className="h-px bg-stone-800 my-2" />

                  <div className="flex justify-between items-center gap-2 text-sm sm:text-base font-bold">
                    <span className="text-white">Net Day Profit</span>
                    <span className={`font-mono tabular-nums text-base sm:text-lg shrink-0 ${res.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {res.netProfit >= 0 ? '+' : '-'}₦{Math.abs(res.netProfit).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Pocket Cash</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-emerald-400 tabular-nums truncate">
                      ₦{walletNaira.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Bank Balance</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-sky-400 tabular-nums truncate">
                      ₦{bankBalanceNaira.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Street Cred</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-amber-400 tabular-nums truncate">
                      +{res.streetCredEarned}
                    </div>
                  </div>
                </div>

                {mustDeposit ? (
                  <div className="bg-amber-950/60 border border-amber-400/70 rounded-2xl p-3.5 space-y-2.5">
                    <div className="text-xs font-mono font-black text-amber-300 uppercase">
                      End-of-Day Bank Deposit Required
                    </div>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      Bank today&apos;s excess cash (<strong className="text-emerald-300">₦{excessToBank.toLocaleString()}</strong>) so you keep a clean <strong className="text-amber-300">₦5,000</strong> change float for the next day.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={handleEndOfDayDeposit}
                        className="flex-1 py-3 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Building2 className="w-4 h-4" />
                        <span>DEPOSIT ₦{excessToBank.toLocaleString()} TO BANK</span>
                      </button>
                      <button
                        onClick={() => openPosOrBank('BANK_HALL')}
                        className="py-3 px-4 bg-sky-500 hover:bg-sky-400 text-stone-950 font-black font-mono rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>BANK / POS</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-emerald-300 flex items-center justify-between gap-2">
                    <span>✅ {formatGameDate(res.dayNumber, 'short')} cash reconciled in bank! Ready for {formatGameDate(saveData.dayNumber || res.dayNumber, 'short')}.</span>
                    <button
                      onClick={() => openPosOrBank('POS_KIOSK')}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-700 text-sky-300 text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      POS / Bank
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                  <button
                    onClick={() => setGameState((prev) => ({ ...prev, screen: 'MENU' }))}
                    className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Main Menu</span>
                  </button>
                  <button
                    disabled={mustDeposit}
                    onClick={() => {
                      if (!mustDeposit && saveData.dayNumber === res.dayNumber) {
                        updateSave({ dayNumber: res.dayNumber + 1 });
                      }
                      handleStartShift(false);
                    }}
                    className={`flex-1 py-3 font-black font-['Bungee'] rounded-xl text-sm tracking-wider transition-colors flex items-center justify-center gap-2 ${
                      mustDeposit
                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        : 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer'
                    }`}
                  >
                    <span>{mustDeposit ? 'DEPOSIT CASH FIRST' : 'DRIVE NEXT TRIP'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </main>

      {/* 2D NIGERIAN BANKING HALL & OUTDOOR POS STAND */}
      {isBankModalOpen && (
        <ErrorBoundary title="Bank Hall Hiccup" onRecover={() => setIsBankModalOpen(false)}>
        <Suspense fallback={null}>
          <BankBuilding2D
            isOpen={isBankModalOpen}
            initialMode={bankModalMode}
            allowBankHall={bankAllowHall}
            onClose={() => setIsBankModalOpen(false)}
            walletNaira={walletNaira}
            bankBalanceNaira={bankBalanceNaira}
            playerName={saveData.playerName || 'Captain'}
            onUpdateBalances={(newW, newB, msg) => {
              const bankDiff = Math.round(newB - bankBalanceNaira);
              if (bankDiff !== 0) {
                appendFinanceLog({
                  title: bankDiff > 0 ? 'Cash Deposit to Bank' : 'POS / Bank Withdrawal',
                  amount: Math.abs(bankDiff),
                  kind: bankDiff > 0 ? 'CREDIT' : 'DEBIT',
                  category: 'BANK',
                });
              }
              handleUpdateWalletAndBank(newW, newB, msg);
            }}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* DRIVER SMARTPHONE MODAL */}
      {isPhoneOpen && (
        <ErrorBoundary title="Smartphone Hiccup" onRecover={() => { setIsPhoneOpen(false); setPhoneInitialApp(undefined); }}>
        <Suspense fallback={null}>
          <PhoneModal
            isOpen={isPhoneOpen}
            onClose={() => { setIsPhoneOpen(false); setPhoneInitialApp(undefined); }}
            gameState={gameState}
            setGameState={setGameState}
            addFeedMessage={addFeedMessage}
            onUpdateBalances={handleUpdateWalletAndBank}
            onPayMonthlyBill={handlePayMonthlyBill}
            onMarkSolarNepaPaid={handleMarkSolarNepaPaid}
            onAppendFinanceLog={appendFinanceLog}
            onPeerTip={handlePeerTipFromBank}
            playerName={saveData.playerName || 'Captain'}
            selectedBusId={saveData.selectedBusId || 'KEKE_NAPEP'}
            busColorHex={saveData.busColorHex || '#facc15'}
            currentPlaceName={
              useDanfoStore.getState().currentStreetName ||
              gameState.junctions[gameState.activeJunctionIndex]?.name ||
              'Lagos Expressway'
            }
            danfoLoanState={danfoLoanState}
            onAcceptDanfoOffer={handleAcceptFriendDanfoOffer}
            onPayDanfoWeekly={handlePayDanfoWeeklyInstallment}
            currentDistanceMeters={useDanfoStore.getState().distanceTraveledMeters || gameState.distanceTraveledMeters}
            onRequestTow={handleRequestTow}
            onStartShift={() => {
              setIsPhoneOpen(false);
              handleStartShift(false);
            }}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
            isUberRegistered={Boolean(saveData.isUberRegistered)}
            uberTripsCompleted={saveData.uberTripsCompleted ?? 0}
            uberEarningsTotal={saveData.uberEarningsTotal ?? 0}
            hiredOutBus={saveData.hiredOutBus ?? null}
            hiredVehicles={hiredContracts}
            readMessageIds={saveData.readMessageIds || []}
            onMarkMessageRead={handleMarkMessageRead}
            encounteredNpcIds={saveData.encounteredNpcIds || []}
            npcRapport={saveData.npcRapport || {}}
            completedNpcTaskIds={saveData.completedNpcTaskIds || []}
            onChatWithNamedNpc={handleChatWithNamedNpc}
            onCompleteNamedNpcTask={handleCompleteNamedNpcTask}
            activeNamedNpcTask={activeNamedNpcTask}
            onStartNamedNpcIntro={(npc) => {
              const ok = handleStartNamedNpcIntro(npc);
              if (ok) {
                setIsPhoneOpen(false);
                if (gameState.screen !== 'SHIFT_ACTIVE') {
                  handleStartShift(false);
                }
              }
              return ok;
            }}
            onStartNamedNpcTask={(npc) => {
              const ok = handleStartNamedNpcTask(npc, false);
              if (ok) {
                setIsPhoneOpen(false);
                if (gameState.screen !== 'SHIFT_ACTIVE') {
                  handleStartShift(false);
                }
              }
              return ok;
            }}
            onCancelNamedNpcTask={handleCancelNamedNpcTask}
            onPinNamedNpc={(npc) => {
              handlePinNamedNpc(npc);
              if (gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
            }}
            onBookOutDriveRide={(stopUid, stopName, fareNaira, coords) => {
              const ok = handleBookOutDriveRide(stopUid, stopName, fareNaira, coords);
              if (ok && gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
              return ok;
            }}
            onRegisterUber={handleRegisterUber}
            onHireOutBus={handleHireOutBus}
            onRecallHiredBus={handleRecallHiredBus}
            vehicleMaintenance={saveData.vehicleMaintenance || {}}
            drugInventory={saveData.drugInventory || {}}
            streetHeat={saveData.streetHeat ?? 0}
            importOrders={saveData.importOrders || []}
            bookedHotel={saveData.bookedHotel ?? null}
            acActive={acActive}
            onToggleAc={handleToggleAc}
            onPlaceImportOrder={handlePlaceImportOrder}
            onBookHotel={handleBookHotel}
            onEnterBookedHotel={(hotelId) => {
              setIsPhoneOpen(false);
              setIsHotel2DOpen(hotelId);
            }}
            onBuyDrug={handleBuyDrug}
            onSellDrug={handleSellDrug}
            onStartOutDriveJob={(stopUid, stopName, fareNaira, tier, coords) => {
              const ok = handleStartOutDriveJob(stopUid, stopName, fareNaira, tier, coords);
              if (ok && gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
              return ok;
            }}
            activeOutDriveJob={activeOutDriveJob}
            ownedBusinesses={saveData.ownedBusinesses || []}
            rentedCommercial={saveData.rentedCommercial || []}
            crimeChoice={saveData.crimeChoice || 'UNDECIDED'}
            civilRegistry={saveData.civilRegistry}
            supplierUnlocked={Boolean(saveData.supplierUnlocked)}
            supplierTrust={saveData.supplierTrust ?? 0}
            supplierErrand={saveData.supplierErrand ?? null}
            activeSupplierDrop={saveData.activeSupplierDrop ?? null}
            vehicleHiddenStorage={saveData.vehicleHiddenStorage || {}}
            darkwebUnlocked={Boolean(saveData.darkwebUnlocked)}
            darkwebDownloaded={Boolean(saveData.darkwebDownloaded)}
            darkwebDeliveriesCompleted={saveData.darkwebDeliveriesCompleted ?? 0}
            darkwebOrders={saveData.darkwebOrders || []}
            hiredDealers={saveData.hiredDealers || []}
            onPinWorldCoords={handlePinWorldCoords}
            onOrderSupplierCart={handleOrderSupplierCart}
            onDownloadDarkweb={handleDownloadDarkweb}
            onAcceptDarkwebOrder={handleAcceptDarkwebOrder}
            onRefreshDarkwebOrders={handleRefreshDarkwebOrders}
            onHireStreetDealer={handleHireStreetDealer}
            onOpenCoopModal={() => setIsCoopModalOpen(true)}
            powerBand={saveData.powerBand ?? 'C'}
            solarPackageId={saveData.solarPackageId ?? null}
            hasPortableSolarGen={Boolean(saveData.hasPortableSolarGen)}
            homePowerSummary={homePowerSummary}
            onSelectPowerBand={handleSelectPowerBand}
            onInstallSolarPackage={handleInstallSolarPackage}
            onBuyPortableSolarGen={handleBuyPortableSolarGen}
            onBuyGenerator={handleBuyHomeGenerator}
            onToggleGenerator={handleToggleHomeGenerator}
            onRefuelGeneratorWithJerrycan={handleRefuelHomeGenerator}
            onBuyLadipoAcCompressor={handleBuyLadipoAcCompressor}
            onUseRepairKit={handleUseRepairKitFromPhone}
            homeTierIndex={saveData.homeTierIndex ?? 0}
            solarBatteryType={saveData.solarBatteryType ?? 'CHEAP_LEAD_ACID'}
            solarBatteryCount={saveData.solarBatteryCount ?? 0}
            apartmentUnitType={saveData.apartmentUnitType ?? '1BED'}
            ownedProperties={saveData.ownedProperties || []}
            activePropertyId={saveData.activePropertyId}
            onUpgradeSolarBattery={handleUpgradeSolarBattery}
            onBuyOrRentProperty={handleBuyOrRentProperty}
            onToggleRareBnbListing={handleToggleRareBnbListing}
            onMoveIntoProperty={handleMoveIntoProperty}
            phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
            hasPowerBank={Boolean(saveData.hasPowerBank)}
            powerBankPercent={saveData.powerBankPercent ?? 0}
            generatorHealth={saveData.generatorHealth ?? 100}
            onServiceGenerator={handleServiceGenerator}
            onDrainPhoneBattery={handleDrainPhoneBattery}
            onChargePhone={handleChargePhone}
            onBuyPowerBank={handleBuyPowerBank}
            onUsePowerBank={handleUsePowerBank}
            naijaVest={saveData.naijaVest || createDefaultNaijaVestPortfolio()}
            wireStatus={saveData.wireStatus ?? 'UNMET'}
            laptopOwned={Boolean(saveData.laptopOwned)}
            laptopPrivacyTier={saveData.laptopPrivacyTier ?? 'NONE'}
            laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
            efccTraceMeter={saveData.efccTraceMeter ?? 0}
            efccFrozenNaira={saveData.efccFrozenNaira ?? 0}
            onTradeNaijaVestAsset={handleTradeNaijaVestAsset}
            onRefreshNaijaVestMarket={handleRefreshNaijaVestMarket}
            onTransferBtcToLaptop={handleTransferBtcToLaptop}
            {...phoneEcosystemProps}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* LAGOS RICH LIST LEADERBOARD */}
      {isLeaderboardOpen && (
        <ErrorBoundary title="Leaderboard Hiccup" onRecover={() => setIsLeaderboardOpen(false)}>
        <Suspense fallback={null}>
          <LeaderboardModal
            isOpen={isLeaderboardOpen}
            onClose={() => setIsLeaderboardOpen(false)}
            playerName={saveData.playerName || 'Captain'}
            playerNetWorthNaira={playerNetWorthNaira}
            playerVehicleName={activeBusPreset.name}
            playerStreetCred={streetCred}
            netWorthBreakdown={netWorthBreakdown}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* ₦200,000 BANK BALANCE MILESTONE INCOMING GSM CALL */}
      {showIncoming200kCall && (
        <ErrorBoundary title="Incoming Call Hiccup" onRecover={() => setShowIncoming200kCall(false)}>
        <Suspense fallback={null}>
          <IncomingCallModal
            isOpen={showIncoming200kCall}
            playerName={saveData.playerName || 'Captain'}
            totalCashNaira={bankBalanceNaira}
            onAnswerCall={() => {
              setShowIncoming200kCall(false);
              unlockDanfoOfferAndMessage(true);
            }}
            onDismissLater={() => {
              setShowIncoming200kCall(false);
              setDismissed200kCallThisSession(true);
              unlockDanfoOfferAndMessage(false);
            }}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* $10,000 WIRE COLE MILESTONE -> CLUB MUILOX VIP INVITATION CALL */}
      {showWireMuilox10kCall && (
        <ErrorBoundary title="Incoming Call Hiccup" onRecover={() => setShowWireMuilox10kCall(false)}>
        <Suspense fallback={null}>
          <IncomingCallModal
            isOpen={showWireMuilox10kCall}
            playerName={saveData.playerName || 'Captain'}
            totalCashNaira={bankBalanceNaira}
            callVariant="WIRE_MUILOX_10K"
            wireColeTotalUsdTraded={saveData.wireColeTotalUsdTraded ?? WIRE_COLE_MILESTONE_USD}
            onAnswerCall={() => {
              setShowWireMuilox10kCall(false);
              useDanfoStore.getState().setActiveGpsTarget({
                id: 'muilox-10k-vip-pin',
                name: MUILOX_CLUB_LOCATION.name,
                district: MUILOX_CLUB_LOCATION.district,
                category: 'LANDMARK',
                x: MUILOX_CLUB_LOCATION.parkX,
                z: MUILOX_CLUB_LOCATION.z,
              });
              addFeedMessage(
                `🥂 WIRE COLE (771-4092): "GPS pinned to Club Muilox Lounge (Lekki)! Pull up tonight, bottles on me — link Bartender Rico if you want next-level contraband or just chill VIP."`
              );
              if (gameState.screen !== 'SHIFT_ACTIVE') {
                setIsHome2DOpen(false);
                handleStartShift(false);
              }
            }}
            onDismissLater={() => {
              setShowWireMuilox10kCall(false);
              addFeedMessage(
                '🥂 MUILOX VIP UNLOCKED: Drive to Club Muilox Lounge (Lekki Island) anytime to party or meet Bartender Rico!'
              );
            }}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* BROTHER CHINEDU FRIEND DANFO OFFER MODAL */}
      {showDanfoOfferModal && !isHome2DOpen && !saveData.danfoDealAccepted && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 flex items-center justify-center p-4">
          <div className="bg-stone-900 border-2 border-amber-400 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-black text-emerald-400 uppercase tracking-wider">
                  ₦200,000 BANK TARGET REACHED
                </div>
                <h3 className="text-xl font-black font-['Bungee'] text-amber-400 mt-1">
                  BROTHER CHINEDU&apos;S DANFO DEAL
                </h3>
              </div>
              <button
                onClick={() => setShowDanfoOfferModal(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-stone-200 leading-relaxed">
              &ldquo;Welcome back to Lagos streets! Since your Bank Account just hit{' '}
              <strong className="text-emerald-400">₦{bankBalanceNaira.toLocaleString()}</strong>, I saved a 14-seat{' '}
              <strong className="text-amber-300">Rustic Danfo</strong> for you. Finish your Keke trip and go Home to spawn it at the Bus Stop!&rdquo;
            </p>

            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-stone-400">Total Vehicle Value</span>
                <span className="text-white font-black">₦7,000,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Down Payment Today</span>
                <span className="text-emerald-400 font-black">₦200,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Remaining Work &amp; Pay Balance</span>
                <span className="text-amber-300 font-bold">₦6,800,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Weekly Minimum (Or Extra in Bank App)</span>
                <span className="text-white font-bold">₦50,000 / week</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                onClick={() => setShowDanfoOfferModal(false)}
                className="flex-1 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-mono font-bold text-xs cursor-pointer"
              >
                DECIDE LATER
              </button>
              <button
                onClick={handleAcceptFriendDanfoOffer}
                className="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer"
              >
                PAY ₦200K &amp; TAKE KEYS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRIVER INVENTORY MODAL */}
      {isInventoryOpen && (
        <ErrorBoundary title="Bag Inventory Hiccup" onRecover={() => setIsInventoryOpen(false)}>
        <Suspense fallback={null}>
          <InventoryModal
            isOpen={isInventoryOpen}
            onClose={() => setIsInventoryOpen(false)}
            gameState={gameState}
            setGameState={setGameState}
            onUpdateSave={updateSave}
            addFeedMessage={addFeedMessage}
            onPourJerrycan={handlePourJerrycanFromInventory}
            onInstallAcCompressor={() => {
              const busId = saveData.selectedBusId || gameStateRef.current.bus.id || 'KEKE_NAPEP';
              const spec = DEALERSHIP_VEHICLE_MAP[busId];
              if (spec && spec.hasAC === false) {
                addFeedMessage(`🌡️ ${spec.name} does not use an AC compressor.`);
                return false;
              }
              const currentDay = saveData.dayNumber || gameStateRef.current.dayNumber || 1;
              const maintMap = { ...(saveData.vehicleMaintenance || {}) };
              const cur = maintMap[busId] || {
                lastServicedDay: currentDay,
                engineHealth: 100,
                engineKnocked: false,
                acWorking: false,
                acCompressorHealth: 0,
                isAccidented: false,
                damagedParts: [],
              };
              maintMap[busId] = { ...cur, acWorking: true, acCompressorHealth: 100 };
              updateSave({ vehicleMaintenance: maintMap });
              return true;
            }}
            hiddenStorage={(saveData.vehicleHiddenStorage || {})[saveData.selectedBusId || gameState.bus.id] || {}}
            hasVehicleHiddenStorage={Boolean(
              (saveData.installedHiddenStorageVehicles || {})[saveData.selectedBusId || gameState.bus.id]
            )}
            vehicleHiddenStorage={saveData.vehicleHiddenStorage || {}}
            vehicleStorageItems={saveData.vehicleStorageItems || {}}
            homeStorageBoxes={saveData.homeStorageBoxes || []}
            drugInventory={saveData.drugInventory || {}}
            kushGrams={saveData.kushGrams ?? 0}
            onTransferStorageItem={handleTransferStorageItem}
            fridgeItems={saveData.fridgeItems || []}
            cupboardItems={saveData.cupboardItems || []}
            fridgeCapacity={getFridgeCapacity(saveData.ownedFurniture || [], saveData.homeTierIndex ?? 0)}
            cupboardCapacity={getCupboardCapacity(saveData.homeTierIndex ?? 0)}
            currentDay={saveData.dayNumber || gameState.dayNumber || 1}
            atHome={isHome2DOpen || gameState.screen !== 'SHIFT_ACTIVE'}
            laptopOwned={Boolean(saveData.laptopOwned)}
            laptopBroken={Boolean(saveData.laptopBroken)}
            laptopHealth={saveData.laptopHealth ?? 100}
            laptopInBag={Boolean(saveData.laptopInBag)}
            onToggleLaptopInBag={handleToggleLaptopInBag}
            {...inventoryRepairProps}
            onPinComputerVillage={() => {
              setIsInventoryOpen(false);
              setIsHome2DOpen(false);
              if (gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
              useDanfoStore.getState().setActiveGpsTarget({
                id: 'computer-village-repair-pin',
                name: 'Computer Village (Repair & Parts)',
                district: 'Ikeja • Mainland',
                category: 'SHOP',
                x: 45,
                z: 1235,
              });
              addFeedMessage('📍 GPS pinned to Computer Village (Ikeja, 1235m) for training, parts & repairs!');
            }}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* CONDUCTOR HIRING MODAL */}
      {isConductorModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/90 flex items-center justify-center p-4">
          <div className="bg-stone-900 border-2 border-amber-400/60 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-lg text-amber-400 font-['Bungee']">HIRE LAGOS CONDUCTOR</h3>
                <p className="text-xs text-stone-400">
                  A conductor automatically collects fares when passengers board at each bus stop!
                </p>
              </div>
              <button
                onClick={() => setIsConductorModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {CONDUCTOR_ROSTER.map((c) => {
                const isCurrent = gameState.conductor.hasConductor && gameState.conductor.id === c.id;
                return (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      isCurrent ? 'bg-amber-400/10 border-amber-400' : 'bg-stone-950 border-stone-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-stone-100 flex items-center gap-2">
                        <span>{c.name}</span>
                        <span className="text-[10px] text-amber-400 font-mono">({c.nickname})</span>
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">{c.description}</div>
                    </div>

                    <button
                      onClick={() => handleHireConductor(c.id)}
                      className={`ml-3 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 font-mono cursor-pointer ${
                        isCurrent
                          ? 'bg-emerald-500 text-stone-950 font-black'
                          : 'bg-amber-400 hover:bg-amber-300 text-stone-950 font-black'
                      }`}
                    >
                      {isCurrent ? 'ACTIVE' : `HIRE ₦${c.dailyFee.toLocaleString()}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-stone-800 flex justify-between items-center">
              <button
                onClick={() => handleHireConductor(null)}
                className="text-xs text-stone-400 hover:text-stone-200 underline font-mono cursor-pointer"
              >
                Drive Solo (Collect Fares Yourself with Key C)
              </button>
              <button
                onClick={() => setIsConductorModalOpen(false)}
                className="px-4 py-1.5 bg-stone-800 text-stone-300 text-xs font-bold rounded-lg hover:bg-stone-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}



      {/* CITY MAP */}
      {isMapOpen && (
        <ErrorBoundary title="Lagos Map Hiccup" onRecover={() => setIsMapOpen(false)}>
        <Suspense fallback={null}>
          <MainMap
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            walletNaira={walletNaira}
            junctions={gameState.junctions}
            gasStations={gameState.gasStations}
            homeTierIndex={saveData.homeTierIndex ?? 0}
            currentDistanceMeters={gameState.distanceTraveledMeters}
            isNightTrip={gameState.isNightTrip}
            worldMinutes={gameState.worldMinutes}
            ownedGarageIds={saveData.ownedGarageIds || []}
            garageStoredVehicles={saveData.garageStoredVehicles || {}}
            supplierErrand={saveData.supplierErrand ?? null}
            activeSupplierDrop={saveData.activeSupplierDrop ?? null}
            darkwebOrders={saveData.darkwebOrders || []}
            onNavigateTo={(loc) => {
              setIsHome2DOpen(false);
              if (gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
              addFeedMessage(`📍 GPS Route Locked: ${loc.name} (${loc.district})`);
            }}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {isDealershipOpen && (
        <ErrorBoundary title="Dealership Hiccup" onRecover={() => setIsDealershipOpen(false)}>
        <Suspense fallback={null}>
          <Dealership
            isOpen={isDealershipOpen}
            onClose={() => setIsDealershipOpen(false)}
            walletNaira={walletNaira}
            bankBalanceNaira={bankBalanceNaira}
            streetCred={streetCred}
            ownedVehicles={saveData.ownedVehicles || ['KEKE_NAPEP']}
            selectedBusId={activeSelectedVehicleId}
            initialDealershipId={dealershipModalId}
            npcPurchases={saveData.npcDealershipPurchases || []}
            vehicleMaintenance={saveData.vehicleMaintenance || {}}
            hiredContracts={hiredContracts}
            importedResaleUnits={saveData.importedResaleUnits || []}
            onPurchase={handlePurchaseVehicle}
            onSellVehicle={handleSellVehicle}
            onSellImportedVehicle={handleSellImportedVehicle}
            onEquipVehicle={handleEquipVehicleFromDealership}
            onBuyAcCompressorAtLadipo={handleBuyLadipoAcCompressor}
            dayNumber={saveData.dayNumber || gameState.dayNumber || 1}
            portStoredVehicles={saveData.portStoredVehicles || []}
            islandDealership={saveData.islandDealership}
            businessWeeklyAds={saveData.businessWeeklyAds || []}
            onSellPortVehicle={handleSellPortVehicle}
            onAcquireIslandDealership={handleAcquireIslandDealership}
            onStockIslandDealership={handleStockIslandDealership}
            onUpdateLotAskingPrice={handleUpdateLotAskingPrice}
            onSellLotVehicle={handleSellLotVehicle}
            onWithdrawDealershipBank={handleWithdrawDealershipBank}
            onNegotiateNpcOrder={handleNegotiateNpcOrder}
            onLaunchBusinessWeeklyAd={handleLaunchBusinessWeeklyAd}
            hasImportLicense={Boolean(saveData.hasImportLicense)}
            onBuyImportLicense={handleBuyImportLicense}
            onOfferToNpcDealer={handleOfferVehicleToNpcDealer}
            officeEmployees={saveData.officeEmployees || []}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* KOLO POT */}
      {isKoloOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-end justify-center p-3">
          <div className="w-full max-w-md bg-stone-900 border-2 border-amber-500/50 rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <h2 className="font-black text-amber-400 font-['Bungee']">🏺 KOLO SAVINGS POT</h2>
              <button
                onClick={() => setIsKoloOpen(false)}
                className="p-1.5 bg-stone-800 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ErrorBoundary title="Kolo Savings Hiccup" onRecover={() => setIsKoloOpen(false)}>
            <Suspense fallback={null}>
              <KoloSystem
                walletNaira={walletNaira}
                hasKolo={saveData.hasKolo}
                koloBalanceNaira={saveData.koloBalanceNaira}
                onBuyKolo={() => updateSave({ hasKolo: true, walletNaira: walletNaira - 500 })}
                onDeposit={(amount) =>
                  updateSave({ koloBalanceNaira: saveData.koloBalanceNaira + amount, walletNaira: walletNaira - amount })
                }
                onBreakKolo={() => {
                  const collected = saveData.koloBalanceNaira;
                  updateSave({ hasKolo: false, koloBalanceNaira: 0, walletNaira: walletNaira + collected });
                  addFeedMessage(
                    `🔨 KOLO SMASHED! Collected ₦${collected.toLocaleString()}. Buy a new one from the market.`
                  );
                  setIsKoloOpen(false);
                }}
              />
            </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      )}

      {/* AJO SAVINGS */}
      {isAjoOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-end justify-center p-3">
          <div className="w-full max-w-md bg-stone-900 border-2 border-purple-500/50 rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <h2 className="font-black text-purple-400 font-['Bungee']">👩🏾‍🤝‍👨🏾 AJO CIRCLE</h2>
              <button
                onClick={() => setIsAjoOpen(false)}
                className="p-1.5 bg-stone-800 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ErrorBoundary title="Ajo Circle Hiccup" onRecover={() => setIsAjoOpen(false)}>
            <Suspense fallback={null}>
              <AjoApp
                walletNaira={walletNaira}
                ajoBalanceNaira={saveData.ajoContributionsNaira}
                onContribute={(amount) =>
                  updateSave({
                    ajoContributionsNaira: saveData.ajoContributionsNaira + amount,
                    walletNaira: walletNaira - amount,
                  })
                }
                onCollect={(amount) => {
                  updateSave({ ajoContributionsNaira: 0, walletNaira: walletNaira + amount });
                  addFeedMessage(`💰 AJO COLLECTED: ₦${amount.toLocaleString()} received from your savings circle!`);
                  setIsAjoOpen(false);
                }}
              />
            </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      )}
      {/* PWA INSTALL GUIDE MODAL */}
      {showPwaModal && (
        <div className="fixed inset-0 z-[100] bg-stone-950/94 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl">
            <ErrorBoundary title="Install Guide Hiccup" onRecover={() => setShowPwaModal(false)}>
            <Suspense fallback={null}>
              <PwaInstallBanner forceShow={true} onClose={() => setShowPwaModal(false)} />
            </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      )}

      {/* 2D HOTEL SHORT-LET INTERIOR (When entered from Phone Short-Let App) */}
      {isHotel2DOpen && (
        <ErrorBoundary title="Hotel Suite Hiccup" onRecover={() => setIsHotel2DOpen(null)}>
        <Suspense fallback={<DarkChunkFallback label="Checking Into Hotel..." />}>
          <HotelShortLet2D
            isOpen={true}
            hotelId={isHotel2DOpen}
            gameState={{
              ...gameState,
              walletNaira: saveData.walletNaira,
              bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
              streetCred: saveData.streetCred,
            }}
            bookedHotel={saveData.bookedHotel ?? null}
            playerGender={saveData.playerGender || 'MALE'}
            equippedOutfitId={saveData.equippedOutfitId || 'lagos_hustler'}
            graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
            laptopOwned={Boolean(saveData.laptopOwned)}
            laptopInBag={Boolean(saveData.laptopInBag)}
            laptopBroken={Boolean(saveData.laptopBroken)}
            onOpenLaptop={() => setIsLaptopOpen(true)}
            onToggleLaptopInBag={handleToggleLaptopInBag}
            onBookHotel={handleBookHotel}
            onUpdateFloor={handleUpdateHotelFloor}
            onCheckOut={handleCheckOutHotel}
            onAdvanceTime={handleAdvanceWorldTime}
            onUpdateNeeds={handleUpdateNeeds}
            onSpendCash={(amount, reason) => {
              if (walletNaira < amount) {
                addFeedMessage(`⚠️ Need ₦${amount.toLocaleString()} cash for ${reason}!`);
                return false;
              }
              const nextW = walletNaira - amount;
              updateSave({ walletNaira: nextW });
              setGameState((prev) => ({ ...prev, walletNaira: nextW }));
              return true;
            }}
            onOpenPhone={() => {
              setIsHotel2DOpen(null);
              openPhoneWithCheck();
            }}
            onOpenMap={() => {
              setIsHotel2DOpen(null);
              setIsMapOpen(true);
            }}
            onExitToStreet={() => {
              setIsHotel2DOpen(null);
              if (gameState.screen !== 'SHIFT_ACTIVE') {
                handleStartShift(false);
              }
            }}
            streetHeat={saveData.streetHeat ?? 0}
            onReduceStreetHeat={handleReduceStreetHeat}
            addFeedMessage={addFeedMessage}
            onPowerStateChange={setHotelPowerOnline}
          />
        </Suspense>
        </ErrorBoundary>
      )}

      {/* 3D OFFICE INTERIOR (When entered from Phone MyBiz outside Driving Shift) */}
      {requestedOffice2DId && gameState.screen !== 'SHIFT_ACTIVE' && (() => {
        const officeSpec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === requestedOffice2DId);
        if (!officeSpec) return null;
        return (
          <ErrorBoundary title="Office Suite Hiccup" onRecover={() => setRequestedOffice2DId(null)}>
            <Suspense fallback={<DarkChunkFallback label="Entering Executive Office..." />}>
              <CommercialInterior2D
                target={{ kind: 'OFFICE', office: officeSpec }}
                walletNaira={walletNaira}
                bankBalanceNaira={bankBalanceNaira}
                playerName={saveData.playerName || 'Captain'}
                playerGender={saveData.playerGender || 'MALE'}
                equippedOutfitId={saveData.equippedOutfitId || 'lagos_corporate'}
                graphicsQuality={saveData.graphicsQuality ?? globalGraphicsQuality}
                dayNumber={saveData.dayNumber || gameState.dayNumber || 1}
                laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
                businessMonthlyWashes={saveData.businessMonthlyWashes || {}}
                ownedBusinesses={saveData.ownedBusinesses || []}
                rentedCommercial={saveData.rentedCommercial || []}
                ownedExportBusinesses={saveData.ownedExportBusinesses || []}
                islandDealership={saveData.islandDealership}
                businessWeeklyAds={saveData.businessWeeklyAds || []}
                homeStorageBoxes={saveData.homeStorageBoxes || []}
                lastRamazonOfficeSaleDay={saveData.lastRamazonOfficeSaleDay ?? 0}
                onSellRamazonAtOwnOffice={handleSellRamazonAtOwnOffice}
                onClose={() => setRequestedOffice2DId(null)}
                onBuyShopItem={() => {}}
                laptopOwned={Boolean(saveData.laptopOwned)}
                laptopInBag={Boolean(saveData.laptopInBag)}
                laptopBroken={Boolean(saveData.laptopBroken)}
                onOpenLaptop={() => setIsLaptopOpen(true)}
                leasedOffices={saveData.leasedOffices || []}
                officeEmployees={saveData.officeEmployees || []}
                cbcCompanies={saveData.cbcCompanies || []}
                onLeaseOffice={handleLeaseOfficeSpace}
                onRegisterCbcCompany={handleRegisterCbcCompany}
                onRequestCompanyBankAccount={handleRequestCompanyBankAccount}
                onDepositCompanyBank={handleDepositCompanyBank}
                onWithdrawCompanyBank={handleWithdrawCompanyBankToPersonal}
                onAssignCompanyOffice={handleAssignCompanyOffice}
                onHireOfficeNpc={handleHireOfficeNpc}
                onManageOfficeNpc={handleManageOfficeNpc}
                onLaunchBusinessWeeklyAd={handleLaunchBusinessWeeklyAd}
                onBuyWholesaleStoreStock={handleBuyWholesaleStoreStock}
                onResellStoreStock={handleResellStoreStock}
                onRunAgencyBusinessSale={handleRunAgencyBusinessSale}
                onOpenMyBiz={() => {
                  setRequestedOffice2DId(null);
                  openPhoneWithCheck('MY_BIZ');
                }}
              />
            </Suspense>
          </ErrorBoundary>
        );
      })()}

      {/* DRIVER & CONDUCTOR CO-OP MATCH MODAL */}
      {isCoopModalOpen && (
        <ErrorBoundary title="Co-Op Lobby Hiccup" onRecover={() => setIsCoopModalOpen(false)}>
        <Suspense fallback={null}>
          <CoopMatchModal
            isOpen={isCoopModalOpen}
            onClose={() => setIsCoopModalOpen(false)}
            playerName={saveData.playerName || 'Captain'}
            selectedBusId={selectedBusId || 'RUSTIC_VAN'}
            colorHex={saveData.busColorHex || '#facc15'}
            onLaunchCoopShift={handleLaunchCoopShift}
          />
        </Suspense>
        </ErrorBoundary>
      )}
      {/* WORKSTATION LAPTOP OS (At home, Hotel/Office table, OR packed in Bag via Phone Hotspot) */}
      {isLaptopOpen && (isHome2DOpen || saveData.laptopInBag || Boolean(isHotel2DOpen) || Boolean(requestedOffice2DId)) && (
        <ErrorBoundary title="Laptop OS Hiccup" onRecover={() => setIsLaptopOpen(false)}>
          <Suspense fallback={null}>
            <LaptopOSModal
              isOpen={isLaptopOpen}
              onClose={() => setIsLaptopOpen(false)}
              powerSummary={
                isHotel2DOpen
                  ? {
                      ...homePowerSummary,
                      effectivePowerOn: hotelPowerOnline,
                      powerSourceLabel: hotelPowerOnline ? 'Hotel Grid / Gen' : 'Hotel Power Outage',
                    }
                  : homePowerSummary
              }
              laptopOwned={Boolean(saveData.laptopOwned)}
              laptopPrivacyTier={saveData.laptopPrivacyTier ?? 'NONE'}
              laptopBtcBalance={saveData.laptopBtcBalance ?? 0}
              walletNaira={walletNaira}
              bankBalanceNaira={bankBalanceNaira}
              efccTraceMeter={saveData.efccTraceMeter ?? 0}
              ownedBusinesses={saveData.ownedBusinesses || []}
              rentedCommercial={saveData.rentedCommercial || []}
              ownedExportBusinesses={saveData.ownedExportBusinesses || []}
              ownedProperties={saveData.ownedProperties || []}
              ownedVehiclesCount={(saveData.ownedVehicles || ['KEKE_NAPEP']).length}
              hiredFleetCount={saveData.hiredOutBus ? 1 : 0}
              hasSolar={Boolean(saveData.solarPackageId || saveData.hasPortableSolarGen)}
              isUberRegistered={Boolean(saveData.isUberRegistered)}
              onBuyPrivacyUpgrade={handleBuyPrivacyUpgrade}
              onExecuteDarkwebKit={handleExecuteDarkwebKit}
              onOpenPhoneForNaijaVest={() => {
                setIsLaptopOpen(false);
                openPhoneWithCheck('NAIJA_VEST');
              }}
              {...laptopEcosystemProps}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* EYEPED PRO TABLET MODAL */}
      {isTabletOpen && saveData.tabletOwned && (isHome2DOpen || saveData.tabletInBag) && (
        <ErrorBoundary title="EyePed Tablet Hiccup" onRecover={() => setIsTabletOpen(false)}>
          <Suspense fallback={null}>
            <TabletModal
              isOpen={isTabletOpen}
              onClose={() => setIsTabletOpen(false)}
              atHome={Boolean(isHome2DOpen)}
              homeBroadband={currentHomeBroadband}
              isHomeBroadbandPlaced={isHomeBroadbandPlaced}
              powerOnline={homePowerSummary.effectivePowerOn}
              mobileDataMb={currentMobileDataMb}
              mobileCarrierId={currentCarrierId}
              phoneLeftAtHome={Boolean(saveData.phoneLeftAtHome)}
              phoneBatteryPercent={saveData.phoneBatteryPercent ?? 88}
              phoneHotspotEnabled={Boolean(saveData.phoneHotspotEnabled)}
              hotspotConnectedTablet={Boolean(saveData.hotspotConnectedTablet)}
              onConsumeOnlineData={(mb, opts) => consumeMobileOrHomeWifiMb(mb, { ...opts, sourceDevice: 'TABLET' })}
              onConnectHotspot={() => handleToggleHotspotDevice('TABLET', true)}
              onOpenNaijaVest={() => {
                setIsTabletOpen(false);
                openPhoneWithCheck('NAIJA_VEST');
              }}
              onOpenTundaFeed={() => {
                setIsTabletOpen(false);
                openPhoneWithCheck('TUNDAHEADBUTT');
              }}
              naijaVest={saveData.naijaVest || createDefaultNaijaVestPortfolio()}
              bankBalanceNaira={bankBalanceNaira}
              efccFrozenNaira={saveData.efccFrozenNaira ?? 0}
              insiderStockTips={saveData.insiderStockTips || []}
              onTradeNaijaVestAsset={handleTradeNaijaVestAsset}
              onRefreshNaijaVestMarket={handleRefreshNaijaVestMarket}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* LFCC AUDIT & RAID CONSEQUENCE MODAL */}
      {pendingEfccRaid && (
        <Suspense fallback={null}>
          <EfccRaidModal
            raid={pendingEfccRaid}
            onAcknowledge={() => setPendingEfccRaid(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
