import { useState, useEffect, useCallback, useRef } from 'react';
import {
  HouseTierId,
  BusModelId,
  BusUpgrades,
  SaveSlotId,
  DrivingControlMode,
  JerrycanSlot,
  FinanceLogEntry,
  HiredBusContract,
  VehicleMaintenanceState,
  OwnedBusinessRecord,
  RentedCommercialProperty,
  DrugItemId,
  CrimePathChoice,
  SupplierErrandState,
  OshodiCourierRunState,
  SupplierDropPin,
  DarkwebCustomerOrder,
  HiredStreetDealer,
  ImportOrderRecord,
  BookedHotelRecord,
  OwnedExportBusinessRecord,
  ExportShipmentRecord,
  ExportPayoutTicket,
  CivilRegistryState,
  WalletDebitCard,
  CivilRegistryDocument,
  DocumentValidityYears,
  PowerBandId,
  GraphicsQualityPreset,
  SolarBatteryChemistry,
  ApartmentUnitType,
  OwnedPropertyRecord,
  WireIntroStatus,
  LaptopPrivacyTier,
  LaptopSoftwareId,
  LaptopTier,
  NaijaVestPortfolio,
  EfccRaidRecord,
  HomeAppliancesState,
  WireColePayoutTicket,
  RamazonItemId,
  RamazonShipmentRecord,
  AlabaGoodsId,
  HomeStorageBox,
  InventoryItem,
  StoredItemRecord,
  CbcCompanyRecord,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  UnilagEnrollmentState,
  HomeFurniturePlacement,
  ImportedResaleVehicleUnit,
  InsiderStockTip,
  PortStoredVehicle,
  AccidentRepairTask,
  MechanicRepairJob,
  IslandDealershipState,
  BusinessWeeklyAdCampaign,
  PhoneMessage,
  BusinessTaxYearRecord,
  OwnedFreightShip,
  FreightVoyageOrder,
  HomeDisplayedImportItem,
  BusinessGeneratorState,
  PumpDeliveryRecord,
} from '../types/game';
import { getRareBnbBillingMode } from '../game/economyData';
import type { NpcPurchaseRecord } from '../game/dealershipData';
import { createDefaultMarketPrices, createDefaultNaijaVestPortfolio } from '../game/naijaVestAndUnderground';
import {
  getStoredGraphicsQuality,
  isValidGraphicsQuality,
  setStoredGraphicsQuality,
} from '../game/graphicsSettings';
import {
  MobileCarrierId,
  DownloadableAppId,
  HomeBroadbandState,
  QcashState,
  DirectPhoneChatMessage,
  createDefaultHomeBroadband,
  createDefaultQcashState,
  generateUniqueLagosPhoneNumber,
  format7DigitPhone,
  normalizePhoneDigits,
  isValidDownloadableAppId,
} from '../game/digitalEcosystem';

export interface SaveData {
  walletNaira: number;
  bankBalanceNaira: number;
  koloBalanceNaira: number;
  hasKolo: boolean;
  usdBalance?: number;
  ajoContributionsNaira: number;
  streetCred: number;
  boostCanisters: number;
  repairKits?: number;
  playerName: string;
  playerGender: 'MALE' | 'FEMALE';
  ownedVehicles: BusModelId[];
  selectedBusId: BusModelId;
  busColorHex: string;
  busStripeColorHex: string;
  busUpgrades: BusUpgrades;
  drivingControlMode: DrivingControlMode;
  totalShiftsCompleted: number;
  dayNumber: number;
  karmaScore?: number;
  influence?: number;
  influenceUnlocked?: boolean;
  politicalOffice?: 'NONE' | 'COUNCILLOR' | 'HOUSE_OF_REPS' | 'SENATOR' | 'GOVERNOR' | 'PRESIDENT';
  lastPoliticalCampaignDay?: number;
  lastChurchPrayDay?: number;
  lastCharityDonateDay?: number;
  ownedMjiDroneId?: string | null;
  droneBatteryPercent?: number;
  phoneModel?: 'BONKIA_3310' | 'EYEFON_15';
  storyQuestStep?: string;
  tonyAccountLimitNaira?: number;
  debitCardArrivalDay?: number;
  mainlandParkTicketExpiryDay?: number;
  islandParkTicketExpiryDay?: number;
  starterBankLoanTaken?: boolean;
  starterBankLoanBalanceNaira?: number;
  mainlandPassengersUnlocked?: boolean;
  passengerTutorialSeen?: boolean;
  rasakiDeferredAtIslandPark?: boolean;
  rasakiHiredOnce?: boolean;
  wireColeBagDay?: number;
  wireColeExchangeRate?: number;
  wireColeRideStage?: 'NONE' | 'WAITING_PICKUP' | 'ONBOARD';
  primaryBankId?: string;
  openedBankIds?: string[];
  stolenBtcUsdTotal?: number;
  donKulioBottleOwned?: boolean;
  bartenderCanaGramsRemaining?: number;
  bartenderCanaDebtNaira?: number;
  bartenderBatch?: 0 | 100 | 200;
  bronzeCrossOwned?: boolean;
  bronzeCrossEquipped?: boolean;
  legit1mCelebrated?: boolean;
  hasPortableSolarPanel?: boolean;
  portableSolarGenCharges?: number;
  gymMainlandExpiryDay?: number;
  gymIslandExpiryDay?: number;
  ownedPoloHorseIds?: string[];
  npcReceivables?: Array<{ id: string; buyerName: string; remainingNaira: number; monthlyInstallmentNaira: number; nextDueDay: number }>;
  apapaWarehouse?: { rented: boolean; nextRentDueDay: number; storedCars: Array<{ id: string; vehicleId: string; title: string }>; storedGadgets: Record<string, number> };
  needsEndOfDayDeposit: boolean;
  hasDepositedToBank?: boolean;
  lastPlayedAt: string;
  unlockedHouses: HouseTierId[];
  activeHouseId: HouseTierId;
  homeTierIndex: number;
  ownedFurniture: string[];
  worldMinutes?: number;
  busDurability?: number;
  needs: {
    hunger: number;
    energy: number;
    fun: number;
    social: number;
    hygiene: number;
    bladder: number;
  };
  fitnessStats?: {
    strength: number;
    stamina: number;
    speed: number;
  };
  danfoOfferUnlocked?: boolean;
  danfoDealAccepted?: boolean;
  danfoLoanBalanceNaira?: number;
  danfoWeeklyInstallmentNaira?: number;
  danfoNextPaymentDay?: number;
  danfoWeeksPaid?: number;
  danfoPaidOff?: boolean;
  storyIntroCompleted?: boolean;
  tutorialDriveCompleted?: boolean;
  jerrycans?: JerrycanSlot[];
  ownedOutfitIds?: string[];
  equippedOutfitId?: string;
  nepaBillDue?: number;
  nepaUnpaidMonths?: number;
  nepaDisconnected?: boolean;
  nepaReconnectFeeDue?: number;
  rentDue?: number;
  nextNepaDueDay?: number;
  nextRentDueDay?: number;
  lastRentInterestDay?: number;
  rentInterestTotalNaira?: number;
  dailyTicketPaid?: boolean;
  dailyTicketPaidDay?: number;
  financeLogs?: FinanceLogEntry[];
  fuelStationPrices?: Record<string, number>;
  nextFuelPriceChangeDay?: number;
  isUberRegistered?: boolean;
  uberTripsCompleted?: number;
  uberEarningsTotal?: number;
  outdriveWalletNaira?: number;
  fleetWalletNaira?: number;
  dailyFraudDayKey?: number;
  dailyFraudCount?: number;
  maxEnergyCap?: number;
  gymWeekKey?: number;
  gymDaysThisWeek?: number[];
  gymLastQualifiedDay?: number;
  creatorGearOwned?: boolean;
  creatorSubs?: number;
  creatorPostsThisMonth?: number;
  creatorMonthKey?: number;
  wikiBioText?: string;
  activeDutyRole?: 'NONE' | 'LASTWA' | 'POLICE';
  purchasedDutyForms?: Array<'POLICE' | 'LASTWA'>;
  enrolledDutyRoles?: Array<'POLICE' | 'LASTWA'>;
  dutyCitationsIssued?: number;
  dutyLastTicketAt?: number;
  dutySalaryEarnedNaira?: number;
  dutyDailyDayKey?: number;
  dutyDailyEarnedNaira?: number;
  dutyDailyShiftsPlayed?: number;
  dutyRankXp?: Partial<Record<'POLICE' | 'LASTWA', number>>;
  dutyLastSalaryPaidDay?: Partial<Record<'POLICE' | 'LASTWA', number>>;
  phoneRepairShopOwned?: boolean;
  repairWorkstationOwned?: boolean;
  phoneRepairParts?: Record<string, number>;
  conductorNextBillingDay?: number;
  conductorActiveName?: string;
  conductorActiveId?: string | null;
  bankStanding?: 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';
  bankTransferTimestampsMs?: number[];
  nt5TabletOwned?: boolean;
  nt5TabletOrderDay?: number;
  nt5TabletEtaDay?: number;
  nt5TabletShippingTier?: 'CARGO_30D' | 'EXPRESS_15D';
  companyIpoCompleted?: boolean;
  encryptedUsbOwned?: boolean;
  encryptedUsbUsdLoaded?: number;
  btcMinerOwned?: boolean;
  btcMinerLastClaimDay?: number;
  officeRamazonStock?: Record<string, number>;
  powerBankCapacityMah?: 10000 | 20000 | 40000;
  ikoyiUnlocked?: boolean;
  hasMetBangote?: boolean;
  ikoyiPenthouseOwned?: boolean;
  hiredDomesticStaff?: string[];
  submittedAds?: any[];
  hiredOutBus?: HiredBusContract | null;
  hiredVehicles?: HiredBusContract[];
  readMessageIds?: string[];
  danfoPendingHomeSpawn?: boolean;
  danfoSpawnedAtBusStop?: boolean;
  encounteredNpcIds?: string[];
  npcRapport?: Record<string, number>;
  completedNpcTaskIds?: string[];
  npcDealershipPurchases?: NpcPurchaseRecord[];
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  drugInventory?: Partial<Record<DrugItemId, number>>;
  streetHeat?: number;
  crimeChoice?: CrimePathChoice;
  muiloxBartenderMet?: boolean;
  supplierUnlocked?: boolean;
  supplierTrust?: number;
  supplierErrand?: SupplierErrandState | null;
  activeSupplierDrop?: SupplierDropPin | null;
  vehicleHiddenStorage?: Record<string, Partial<Record<DrugItemId, number>>>;
  darkwebUnlocked?: boolean;
  darkwebDownloaded?: boolean;
  darkwebDeliveriesCompleted?: number;
  darkwebOrders?: DarkwebCustomerOrder[];
  hiredDealers?: HiredStreetDealer[];
  importOrders?: ImportOrderRecord[];
  bookedHotel?: BookedHotelRecord | null;
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  exportShipments?: ExportShipmentRecord[];
  ownedGarageIds?: string[];
  garageStoredVehicles?: Record<string, BusModelId | null>;
  civilRegistry?: CivilRegistryState;
  walletDebitCards?: WalletDebitCard[];
  discoveredLandmarks?: string[];
  powerBand?: PowerBandId;
  solarPackageId?: string | null;
  solarBatteryType?: SolarBatteryChemistry;
  solarBatteryCount?: number;
  solarBatteryPercent?: number;
  solarInverterOn?: boolean;
  hasPortableSolarGen?: boolean;
  hasGenerator?: boolean;
  generatorModel?: 'BETTER_PASS' | 'SOUNDPROOF_5KVA' | 'RIKANO_250KVA';
  generatorFuelLiters?: number;
  generatorFuelCapacityLiters?: number;
  generatorHealth?: number;
  generatorOn?: boolean;
  generatorLastServiceDay?: number;
  businessGenerator?: BusinessGeneratorState;
  pumpDeliveries?: PumpDeliveryRecord[];
  homeAppliances?: HomeAppliancesState;
  phoneBatteryPercent?: number;
  hasPowerBank?: boolean;
  powerBankPercent?: number;
  heatFatigue?: boolean;
  sleepBuffUntilDay?: number;
  graphicsQuality?: GraphicsQualityPreset;
  apartmentUnitType?: ApartmentUnitType;
  ownedProperties?: OwnedPropertyRecord[];
  activePropertyId?: string;
  naijaVest?: NaijaVestPortfolio;
  wireStatus?: WireIntroStatus;
  laptopOwned?: boolean;
  laptopPrivacyTier?: LaptopPrivacyTier;
  laptopBtcBalance?: number;
  efccTraceMeter?: number;
  dirtyFundsNaira?: number;
  efccFrozenNaira?: number;
  efccRaidsCount?: number;
  ndleaBustsCount?: number;
  efccRaidHistory?: EfccRaidRecord[];
  wireColeTotalUsdTraded?: number;
  muilox10kCallTriggered?: boolean;
  muilox10kInviteUnlocked?: boolean;
  lastOshodiCourierDay?: number;
  oshodiCourierRun?: OshodiCourierRunState | null;
  kushGrams?: number;
  cornerDistrictRep?: Record<string, number>;
  cornerDistrictHeat?: Record<string, number>;
  laptopFraudRunsCompleted?: number;
  wireColePayoutTickets?: WireColePayoutTicket[];
  exportPayoutTickets?: ExportPayoutTicket[];
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales?: Record<string, number>;
  alabaCargoInventory?: Partial<Record<AlabaGoodsId, number>>;
  alabaHomeElectronicsCargo?: string[];
  alabaWholesaleRevenueTotal?: number;
  alabaWholesaleTripsCompleted?: number;
  dailyBankInflowNaira?: number;
  lastBankInflowDay?: number;
  lastOutfitHeatCoolDay?: number;
  lastVehicleResprayDay?: number;
  phoneNumber7Digit?: string;
  mobileCarrierId?: MobileCarrierId;
  mobileDataMb?: number;
  firstPrepaidPromoClaimed?: boolean;
  downloadedPhoneApps?: DownloadableAppId[];
  homeBroadband?: HomeBroadbandState;
  qcashState?: QcashState;
  directPhoneChats?: DirectPhoneChatMessage[];
  hasCowryCard?: boolean;
  cowryCardBalanceNaira?: number;
  bagInventory?: InventoryItem[];
  installedHiddenStorageVehicles?: Record<string, boolean>;
  vehicleStorageItems?: Record<string, StoredItemRecord[]>;
  homeStorageBoxes?: HomeStorageBox[];
  fridgeItems?: StoredItemRecord[];
  cupboardItems?: StoredItemRecord[];
  laptopHealth?: number;
  laptopBroken?: boolean;
  laptopInBag?: boolean;
  laptopNextSpoilDay?: number;
  cbcCompanies?: CbcCompanyRecord[];
  leasedOffices?: LeasedOfficeRecord[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  unilagEnrollment?: UnilagEnrollmentState;
  homeFurnitureLayout?: Record<string, HomeFurniturePlacement>;
  homeWallColor?: string;
  homeTrimColor?: string;
  phoneRooted?: boolean;
  importedResaleUnits?: ImportedResaleVehicleUnit[];
  insiderStockTips?: InsiderStockTip[];
  lastInsiderTipDay?: number;
  ahmedaTotalBulkSoldNaira?: number;
  ownedLaptopSoftware?: LaptopSoftwareId[];
  lastTraceScrubDay?: number;
  ramazonMonthlyDeals?: Record<string, number>;
  wireColeMonthlyDeals?: Record<string, number>;
  weeklyFraudHackWeekKey?: number;
  weeklyFraudHackCount?: number;
  weeklyDarkwebWeekKey?: number;
  weeklyDarkwebCount?: number;
  businessMonthlyWashes?: Record<string, { monthKey: number; count: number }>;
  phoneLeftAtHome?: boolean;
  phoneChargingOnTable?: boolean;
  phoneTableKey?: string | null;
  phoneHealth?: { battery: number; chargingPort: number; screen: number };
  phoneIssues?: { battery: boolean; chargingPort: boolean; screen: boolean };
  phoneRepairTrained?: boolean;
  laptopRepairTrained?: boolean;
  phoneRepairTrainingCompleteDay?: number;
  laptopRepairTrainingCompleteDay?: number;
  sponsoredPhoneApps?: import('../types/game').SponsoredPhoneApp[];
  pikpokFollowing?: string[];
  pikpokPosts?: import('../types/game').PikPokPost[];
  phoneHotspotEnabled?: boolean;
  hotspotConnectedLaptop?: boolean;
  hotspotConnectedTablet?: boolean;
  tabletOwned?: boolean;
  tabletInBag?: boolean;
  unplacedHomeItems?: string[];
  laptopTier?: LaptopTier;
  hackedRigReserveCount?: number;
  wireCole100kRigUnlocked?: boolean;
  wireCole100kPromptSent?: boolean;
  wireColeHackedRigMonthlyPurchases?: { monthKey: number; count: number };
  wireColeHackedRigDailyPurchases?: { day: number; count: number };
  lastRamazonOfficeSaleDay?: number;
  laptopTunnelConnected?: boolean;
  laptopTunnelNode?: string;
  laptopTunnelIp?: string;
  proxySocksExpiresDay?: number;
  proxySocksAutoRenew?: boolean;
  portStoredVehicles?: PortStoredVehicle[];
  ownedAutoParts?: Record<string, number>;
  accidentRepairTasks?: AccidentRepairTask[];
  mechanicRepairJobs?: MechanicRepairJob[];
  islandDealership?: IslandDealershipState;
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  dynamicPhoneMessages?: PhoneMessage[];
  lastGlobalRolloverProcessedDay?: number;
  uninstalledPhoneApps?: string[];
  businessTaxRecords?: Record<string, BusinessTaxYearRecord>;
  hasImportLicense?: boolean;
  importLicensePurchasedDay?: number;
  ownedFreightShips?: OwnedFreightShip[];
  freightVoyages?: FreightVoyageOrder[];
  apapaFreightRevenueNaira?: number;
  apapaVoyagesCompleted?: number;
  homeDisplayImports?: HomeDisplayedImportItem[];
  lastImportUseByStorageId?: Record<string, number>;
}

export const MONTHLY_BILL_CYCLE_DAYS = 30;
/** Shared Lagos world clock rate (+15% faster than prior 1.53 in-game mins / real second) */
export const WORLD_MINUTES_PER_REAL_SECOND = 1.53 * 1.15;

export function formatWorldClock(totalMinutes: number): string {
  const safeMin = Math.floor(((totalMinutes % 1440) + 1440) % 1440);
  const hour24 = Math.floor(safeMin / 60);
  const min = safeMin % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${String(min).padStart(2, '0')} ${period}`;
}

export function isNightWorldMinutes(totalMinutes: number): boolean {
  const safeMin = Math.floor(((totalMinutes % 1440) + 1440) % 1440);
  const hour24 = Math.floor(safeMin / 60);
  return hour24 >= 19 || hour24 < 6;
}

const CALENDAR_MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const CALENDAR_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CALENDAR_WEEKDAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CALENDAR_WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getOrdinalSuffix(dayOfMonth: number): string {
  const mod100 = dayOfMonth % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  switch (dayOfMonth % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

export function formatGameDate(
  dayNumber: number,
  variant: 'full' | 'short' | 'compact' | 'mini' = 'full'
): string {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(dayNumber) ? dayNumber : 1));
  const date = new Date(Date.UTC(2004, 4, 5 + (safeDay - 1)));
  const monthIdx = date.getUTCMonth();
  const dayOfMonth = date.getUTCDate();
  const year = date.getUTCFullYear();
  const weekdayIdx = date.getUTCDay();
  const ordinal = `${dayOfMonth}${getOrdinalSuffix(dayOfMonth)}`;

  if (variant === 'mini') {
    return `${CALENDAR_MONTHS_SHORT[monthIdx]} ${dayOfMonth}`;
  }
  if (variant === 'compact') {
    return `${CALENDAR_MONTHS_SHORT[monthIdx]} ${ordinal} '${String(year).slice(-2)} · ${CALENDAR_WEEKDAYS_SHORT[weekdayIdx]}`;
  }
  if (variant === 'short') {
    return `${CALENDAR_MONTHS_SHORT[monthIdx]} ${ordinal}, ${year} (${CALENDAR_WEEKDAYS_SHORT[weekdayIdx]})`;
  }
  return `${CALENDAR_MONTHS_FULL[monthIdx]} ${ordinal}, ${year} · ${CALENDAR_WEEKDAYS_FULL[weekdayIdx]}`;
}

export const DEFAULT_UPGRADES: BusUpgrades = {
  dualRadiatorFan: false,
  heavyBullBar: false,
  roofMegaSpeakers: false,
  musicalHorn: false,
  offroadSuspension: false,
  customUnderglow: false,
};

export const DEFAULT_SAVE: SaveData = {
  walletNaira: 0,
  bankBalanceNaira: 0,
  usdBalance: 0,
  koloBalanceNaira: 0,
  hasKolo: false,
  ajoContributionsNaira: 0,
  streetCred: 0,
  boostCanisters: 2,
  repairKits: 0,
  playerName: 'Driver',
  playerGender: 'MALE',
  ownedVehicles: ['KEKE_NAPEP'],
  selectedBusId: 'KEKE_NAPEP',
  busColorHex: '#facc15',
  busStripeColorHex: '#111317',
  busUpgrades: { ...DEFAULT_UPGRADES },
  drivingControlMode: 'BUTTONS',
  totalShiftsCompleted: 0,
  dayNumber: 1,
  karmaScore: 10,
  influence: 0,
  influenceUnlocked: false,
  politicalOffice: 'NONE',
  lastPoliticalCampaignDay: 0,
  lastChurchPrayDay: 0,
  lastCharityDonateDay: 0,
  ownedMjiDroneId: null,
  droneBatteryPercent: 100,
  phoneModel: 'BONKIA_3310',
  storyQuestStep: 'SIM_UMBRELLA',
  tonyAccountLimitNaira: 1_000_000,
  debitCardArrivalDay: 0,
  mainlandParkTicketExpiryDay: 0,
  islandParkTicketExpiryDay: 0,
  starterBankLoanTaken: false,
  starterBankLoanBalanceNaira: 0,
  mainlandPassengersUnlocked: false,
  passengerTutorialSeen: false,
  rasakiDeferredAtIslandPark: false,
  rasakiHiredOnce: false,
  wireColeBagDay: 0,
  wireColeExchangeRate: 500,
  wireColeRideStage: 'NONE',
  primaryBankId: '',
  openedBankIds: [],
  stolenBtcUsdTotal: 0,
  donKulioBottleOwned: false,
  bartenderCanaGramsRemaining: 0,
  bartenderCanaDebtNaira: 0,
  bartenderBatch: 0,
  bronzeCrossOwned: false,
  bronzeCrossEquipped: false,
  legit1mCelebrated: false,
  hasPortableSolarPanel: false,
  portableSolarGenCharges: 0,
  gymMainlandExpiryDay: 0,
  gymIslandExpiryDay: 0,
  ownedPoloHorseIds: [],
  npcReceivables: [],
  apapaWarehouse: { rented: false, nextRentDueDay: 0, storedCars: [], storedGadgets: {} },
  needsEndOfDayDeposit: false,
  hasDepositedToBank: false,
  lastPlayedAt: new Date().toISOString(),
  unlockedHouses: ['FACE_ME_I_SLAP_YOU'],
  activeHouseId: 'FACE_ME_I_SLAP_YOU',
  homeTierIndex: 0,
  ownedFurniture: [],
  worldMinutes: 480,
  busDurability: 100,
  needs: { hunger: 100, energy: 100, fun: 100, social: 100, hygiene: 100, bladder: 100 },
  fitnessStats: { strength: 15, stamina: 15, speed: 15 },
  danfoOfferUnlocked: false,
  danfoDealAccepted: false,
  danfoLoanBalanceNaira: 0,
  danfoWeeklyInstallmentNaira: 50000,
  danfoNextPaymentDay: 0,
  danfoWeeksPaid: 0,
  danfoPaidOff: false,
  storyIntroCompleted: false,
  tutorialDriveCompleted: false,
  jerrycans: [],
  ownedOutfitIds: ['lagos_hustler'],
  equippedOutfitId: 'lagos_hustler',
  nepaBillDue: 4500,
  nepaUnpaidMonths: 1,
  nepaDisconnected: false,
  nepaReconnectFeeDue: 0,
  powerBand: 'C',
  solarPackageId: null,
  solarBatteryType: 'CHEAP_LEAD_ACID',
  solarBatteryCount: 0,
  solarBatteryPercent: 100,
  solarInverterOn: true,
  homeWallColor: '#f1f5f9',
  homeTrimColor: '#334155',
  hasPortableSolarGen: false,
  hasGenerator: false,
  generatorModel: 'BETTER_PASS',
  generatorFuelLiters: 0,
  generatorFuelCapacityLiters: 12,
  generatorHealth: 100,
  generatorOn: false,
  generatorLastServiceDay: 1,
  businessGenerator: {
    owned: false,
    modelId: 'RIKANO_400KVA',
    tankCapacityLiters: 200,
    fuelLiters: 0,
    health: 100,
    isOn: false,
    installedDay: 1,
    lastServiceDay: 1,
  },
  pumpDeliveries: [],
  homeAppliances: {
    fansOn: true,
    tvOn: true,
    acOn: true,
    lightsOn: true,
    electronicsOn: true,
  },
  phoneBatteryPercent: 100,
  hasPowerBank: false,
  powerBankPercent: 100,
  heatFatigue: false,
  sleepBuffUntilDay: 0,
  graphicsQuality: getStoredGraphicsQuality(),
  apartmentUnitType: '1BED',
  ownedProperties: [],
  activePropertyId: undefined,
  rentDue: 10000,
  nextNepaDueDay: 1,
  nextRentDueDay: 1,
  lastRentInterestDay: 1,
  rentInterestTotalNaira: 0,
  dailyTicketPaid: false,
  dailyTicketPaidDay: 0,
  financeLogs: [],
  fuelStationPrices: {},
  nextFuelPriceChangeDay: 2,
  isUberRegistered: false,
  uberTripsCompleted: 0,
  uberEarningsTotal: 0,
  hiredOutBus: null,
  hiredVehicles: [],
  readMessageIds: [],
  danfoPendingHomeSpawn: false,
  danfoSpawnedAtBusStop: false,
  encounteredNpcIds: ['npc-bro-chinedu'],
  npcRapport: { 'npc-bro-chinedu': 30 },
  completedNpcTaskIds: [],
  npcDealershipPurchases: [],
  vehicleMaintenance: {},
  ownedBusinesses: [],
  rentedCommercial: [],
  drugInventory: {},
  streetHeat: 0,
  crimeChoice: 'UNDECIDED',
  muiloxBartenderMet: false,
  supplierUnlocked: false,
  supplierTrust: 0,
  supplierErrand: null,
  activeSupplierDrop: null,
  vehicleHiddenStorage: {},
  darkwebUnlocked: false,
  darkwebDownloaded: false,
  darkwebDeliveriesCompleted: 0,
  darkwebOrders: [],
  hiredDealers: [],
  importOrders: [],
  bookedHotel: null,
  ownedExportBusinesses: [],
  exportShipments: [],
  ownedGarageIds: [],
  phoneRooted: false,
  importedResaleUnits: [],
  insiderStockTips: [],
  lastInsiderTipDay: 0,
  ahmedaTotalBulkSoldNaira: 0,
  garageStoredVehicles: {},
  discoveredLandmarks: [],
  activeDutyRole: 'NONE',
  purchasedDutyForms: [],
  enrolledDutyRoles: [],
  dutyCitationsIssued: 0,
  dutyLastTicketAt: 0,
  dutySalaryEarnedNaira: 0,
  dutyDailyDayKey: 1,
  dutyDailyEarnedNaira: 0,
  dutyDailyShiftsPlayed: 0,
  dutyRankXp: { POLICE: 0, LASTWA: 0 },
  dutyLastSalaryPaidDay: {},
  civilRegistry: {
    birthCertificate: null,
    nin: null,
    driverLicense: null,
    internationalPassport: null,
    islandWorkPass: null,
  },
  naijaVest: createDefaultNaijaVestPortfolio(),
  wireStatus: 'UNMET',
  laptopOwned: false,
  laptopPrivacyTier: 'NONE',
  laptopBtcBalance: 0,
  efccTraceMeter: 0,
  dirtyFundsNaira: 0,
  efccFrozenNaira: 0,
  efccRaidsCount: 0,
  ndleaBustsCount: 0,
  efccRaidHistory: [],
  wireColeTotalUsdTraded: 0,
  muilox10kCallTriggered: false,
  muilox10kInviteUnlocked: false,
  lastOshodiCourierDay: 0,
  oshodiCourierRun: null,
  kushGrams: 0,
  cornerDistrictRep: {},
  cornerDistrictHeat: {},
  laptopFraudRunsCompleted: 0,
  wireColePayoutTickets: [],
  exportPayoutTickets: [],
  ramazonShipments: [],
  ramazonCargoInventory: {},
  ramazonMonthlySales: {},
  alabaCargoInventory: {},
  alabaWholesaleRevenueTotal: 0,
  alabaWholesaleTripsCompleted: 0,
  dailyBankInflowNaira: 0,
  lastBankInflowDay: 1,
  lastOutfitHeatCoolDay: 0,
  lastVehicleResprayDay: 0,
  phoneNumber7Digit: '',
  mobileCarrierId: 'NTM',
  mobileDataMb: 180,
  firstPrepaidPromoClaimed: false,
  downloadedPhoneApps: [],
  homeBroadband: createDefaultHomeBroadband(),
  qcashState: createDefaultQcashState(),
  directPhoneChats: [],
  hasCowryCard: false,
  cowryCardBalanceNaira: 0,
  installedHiddenStorageVehicles: {},
  vehicleStorageItems: {},
  homeStorageBoxes: [],
  fridgeItems: [],
  cupboardItems: [],
  laptopHealth: 100,
  laptopBroken: false,
  laptopInBag: false,
  laptopNextSpoilDay: undefined,
  cbcCompanies: [],
  leasedOffices: [],
  officeEmployees: [],
  unilagEnrollment: {
    activeDegreeId: null,
    progressByDegree: {},
    completedDegrees: [],
    activeCareerId: null,
    careerShiftsCompleted: 0,
    lastCareerSalaryDay: 0,
  },
  homeFurnitureLayout: {},
  ownedLaptopSoftware: [],
  lastTraceScrubDay: 0,
  ramazonMonthlyDeals: {},
  wireColeMonthlyDeals: {},
  weeklyFraudHackWeekKey: 0,
  weeklyFraudHackCount: 0,
  weeklyDarkwebWeekKey: 0,
  weeklyDarkwebCount: 0,
  businessMonthlyWashes: {},
  phoneLeftAtHome: false,
  phoneChargingOnTable: false,
  phoneTableKey: null,
  phoneHealth: { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues: { battery: false, chargingPort: false, screen: false },
  phoneRepairTrained: false,
  laptopRepairTrained: false,
  phoneRepairTrainingCompleteDay: 0,
  laptopRepairTrainingCompleteDay: 0,
  sponsoredPhoneApps: [],
  pikpokFollowing: ['@lagos_vibes', '@ikoyi_drip'],
  pikpokPosts: [],
  phoneHotspotEnabled: false,
  hotspotConnectedLaptop: false,
  hotspotConnectedTablet: false,
  tabletOwned: false,
  tabletInBag: false,
  unplacedHomeItems: [],
  laptopTier: 'STANDARD',
  hackedRigReserveCount: 0,
  wireCole100kRigUnlocked: false,
  wireCole100kPromptSent: false,
  wireColeHackedRigMonthlyPurchases: { monthKey: 0, count: 0 },
  wireColeHackedRigDailyPurchases: { day: 0, count: 0 },
  lastRamazonOfficeSaleDay: 0,
  laptopTunnelConnected: false,
  laptopTunnelNode: 'nl-ams',
  laptopTunnelIp: '185.220.101.42',
  proxySocksExpiresDay: 0,
  proxySocksAutoRenew: true,
  portStoredVehicles: [],
  ownedAutoParts: {},
  accidentRepairTasks: [],
  mechanicRepairJobs: [],
  islandDealership: {
    ownership: 'NONE',
    name: 'Eko Island Motors',
    companyBankAccountNumber: '309-884-2019',
    companyBankBalanceNaira: 0,
    lotStock: [],
    npcImportOrders: [],
    totalSalesCount: 0,
    totalRevenueNaira: 0,
    lastNpcSpawnDay: 0,
  },
  businessWeeklyAds: [],
  dynamicPhoneMessages: [],
  lastGlobalRolloverProcessedDay: 1,
  uninstalledPhoneApps: [],
  businessTaxRecords: {},
  hasImportLicense: false,
  importLicensePurchasedDay: undefined,
  ownedFreightShips: [],
  freightVoyages: [],
  apapaFreightRevenueNaira: 0,
  apapaVoyagesCompleted: 0,
  homeDisplayImports: [],
  lastImportUseByStorageId: {},
  ikoyiUnlocked: false,
  hasMetBangote: false,
};

const SLOTS_KEY = 'danfo_express_slots_v2';
const LEGACY_SAVE_KEY = 'danfo_express_save_v1';

export type SaveSlotsMap = Record<SaveSlotId, SaveData | null>;

function normalizeSave(raw: any): SaveData {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const hasDeposited = Boolean(parsed.hasDepositedToBank);
  let bankBalance =
    typeof parsed.bankBalanceNaira === 'number' && Number.isFinite(parsed.bankBalanceNaira)
      ? Math.max(0, Math.round(parsed.bankBalanceNaira))
      : 0;

  // Clear stale ₦250,000 test bank balance from earlier builds until the player deposits real cash
  if (bankBalance === 250000 && !hasDeposited) {
    bankBalance = 0;
  }

  const clampNeed = (val: unknown, fallback: number): number =>
    typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.min(100, val)) : fallback;
  const rawNeeds = parsed.needs && typeof parsed.needs === 'object' ? parsed.needs : {};

  const validOwnedVehicles = Array.isArray(parsed.ownedVehicles)
    ? parsed.ownedVehicles.filter((v: unknown): v is string => typeof v === 'string' && v.trim().length > 0)
    : [];
  const hasMetBangote = Boolean(
    parsed.hasMetBangote ||
      parsed.ikoyiUnlocked ||
      (Array.isArray(parsed.encounteredNpcIds) && parsed.encounteredNpcIds.includes('npc-alhaji-bangote'))
  );
  const ikoyiUnlocked = Boolean(parsed.ikoyiUnlocked || hasMetBangote);
  const rawUnlockedHouses =
    Array.isArray(parsed.unlockedHouses) && parsed.unlockedHouses.length > 0
      ? parsed.unlockedHouses.filter((h: unknown): h is string => typeof h === 'string')
      : DEFAULT_SAVE.unlockedHouses;
  const safeUnlockedHouses = ikoyiUnlocked
    ? rawUnlockedHouses
    : rawUnlockedHouses.filter((h: string) => h !== 'IKOYI_DUPLEX');
  const rawHomeTierIndex =
    typeof parsed.homeTierIndex === 'number' && Number.isFinite(parsed.homeTierIndex)
      ? Math.max(0, Math.min(5, Math.round(parsed.homeTierIndex)))
      : 0;
  const safeHomeTierIndex = !ikoyiUnlocked && rawHomeTierIndex === 5 ? 0 : rawHomeTierIndex;
  const safeActiveHouseId =
    !ikoyiUnlocked && parsed.activeHouseId === 'IKOYI_DUPLEX'
      ? 'FACE_ME_I_SLAP_YOU'
      : parsed.activeHouseId;

  return {
    ...DEFAULT_SAVE,
    ...parsed,
    playerName:
      typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
        ? parsed.playerName.trim().slice(0, 24)
        : DEFAULT_SAVE.playerName,
    playerGender: parsed.playerGender === 'FEMALE' ? 'FEMALE' : 'MALE',
    selectedBusId:
      typeof parsed.selectedBusId === 'string' && parsed.selectedBusId.trim().length > 0
        ? parsed.selectedBusId
        : DEFAULT_SAVE.selectedBusId,
    walletNaira:
      typeof parsed.walletNaira === 'number' && Number.isFinite(parsed.walletNaira)
        ? Math.max(0, Math.round(parsed.walletNaira))
        : DEFAULT_SAVE.walletNaira,
    bankBalanceNaira: bankBalance,
    usdBalance:
      typeof parsed.usdBalance === 'number' && Number.isFinite(parsed.usdBalance)
        ? Math.max(0, Number(parsed.usdBalance.toFixed(2)))
        : 0,
    hasDepositedToBank: hasDeposited,
    koloBalanceNaira:
      typeof parsed.koloBalanceNaira === 'number' && Number.isFinite(parsed.koloBalanceNaira)
        ? Math.max(0, Math.round(parsed.koloBalanceNaira))
        : DEFAULT_SAVE.koloBalanceNaira,
    ajoContributionsNaira:
      typeof parsed.ajoContributionsNaira === 'number' && Number.isFinite(parsed.ajoContributionsNaira)
        ? Math.max(0, Math.round(parsed.ajoContributionsNaira))
        : DEFAULT_SAVE.ajoContributionsNaira,
    streetCred:
      typeof parsed.streetCred === 'number' && Number.isFinite(parsed.streetCred)
        ? Math.max(0, Math.round(parsed.streetCred))
        : DEFAULT_SAVE.streetCred,
    boostCanisters:
      typeof parsed.boostCanisters === 'number' && Number.isFinite(parsed.boostCanisters)
        ? Math.max(0, Math.round(parsed.boostCanisters))
        : DEFAULT_SAVE.boostCanisters,
    repairKits:
      typeof parsed.repairKits === 'number' && Number.isFinite(parsed.repairKits)
        ? Math.max(0, Math.round(parsed.repairKits))
        : 0,
    ownedVehicles: validOwnedVehicles.length > 0 ? validOwnedVehicles : DEFAULT_SAVE.ownedVehicles,
    unlockedHouses: safeUnlockedHouses.length > 0 ? safeUnlockedHouses : DEFAULT_SAVE.unlockedHouses,
    activeHouseId: safeActiveHouseId || DEFAULT_SAVE.activeHouseId,
    homeTierIndex: safeHomeTierIndex,
    ikoyiUnlocked,
    hasMetBangote,
    ownedFurniture: Array.isArray(parsed.ownedFurniture)
      ? parsed.ownedFurniture.filter((id: unknown): id is string => typeof id === 'string')
      : [],
    busColorHex: typeof parsed.busColorHex === 'string' && parsed.busColorHex ? parsed.busColorHex : DEFAULT_SAVE.busColorHex,
    busStripeColorHex:
      typeof parsed.busStripeColorHex === 'string' && parsed.busStripeColorHex
        ? parsed.busStripeColorHex
        : DEFAULT_SAVE.busStripeColorHex,
    busUpgrades: { ...DEFAULT_UPGRADES, ...(parsed.busUpgrades && typeof parsed.busUpgrades === 'object' ? parsed.busUpgrades : {}) },
    drivingControlMode: 'BUTTONS',
    totalShiftsCompleted:
      typeof parsed.totalShiftsCompleted === 'number' && Number.isFinite(parsed.totalShiftsCompleted)
        ? Math.max(0, Math.round(parsed.totalShiftsCompleted))
        : 0,
    dayNumber:
      typeof parsed.dayNumber === 'number' && Number.isFinite(parsed.dayNumber) && parsed.dayNumber >= 1
        ? Math.round(parsed.dayNumber)
        : 1,
    karmaScore:
      typeof parsed.karmaScore === 'number' && Number.isFinite(parsed.karmaScore)
        ? Math.max(-100, Math.min(100, Math.round(parsed.karmaScore)))
        : 10,
    influence:
      typeof parsed.influence === 'number' && Number.isFinite(parsed.influence)
        ? Math.max(0, Math.min(10000, Math.round(parsed.influence)))
        : 0,
    influenceUnlocked: Boolean(parsed.influenceUnlocked || parsed.hasMetBangote),
    politicalOffice:
      parsed.politicalOffice === 'COUNCILLOR' ||
      parsed.politicalOffice === 'HOUSE_OF_REPS' ||
      parsed.politicalOffice === 'SENATOR' ||
      parsed.politicalOffice === 'GOVERNOR' ||
      parsed.politicalOffice === 'PRESIDENT'
        ? parsed.politicalOffice
        : 'NONE',
    lastPoliticalCampaignDay:
      typeof parsed.lastPoliticalCampaignDay === 'number' && Number.isFinite(parsed.lastPoliticalCampaignDay)
        ? Math.max(0, Math.round(parsed.lastPoliticalCampaignDay))
        : 0,
    lastChurchPrayDay:
      typeof parsed.lastChurchPrayDay === 'number' && Number.isFinite(parsed.lastChurchPrayDay)
        ? Math.max(0, Math.round(parsed.lastChurchPrayDay))
        : 0,
    lastCharityDonateDay:
      typeof parsed.lastCharityDonateDay === 'number' && Number.isFinite(parsed.lastCharityDonateDay)
        ? Math.max(0, Math.round(parsed.lastCharityDonateDay))
        : 0,
    ownedMjiDroneId: typeof parsed.ownedMjiDroneId === 'string' ? parsed.ownedMjiDroneId : null,
    droneBatteryPercent: typeof parsed.droneBatteryPercent === 'number' && Number.isFinite(parsed.droneBatteryPercent) ? Math.max(0, Math.min(100, Math.round(parsed.droneBatteryPercent))) : 100,
    phoneModel: parsed.phoneModel === 'EYEFON_15' ? 'EYEFON_15' : 'BONKIA_3310',
    storyQuestStep: typeof parsed.storyQuestStep === 'string' ? parsed.storyQuestStep : 'SIM_UMBRELLA',
    tonyAccountLimitNaira: typeof parsed.tonyAccountLimitNaira === 'number' ? parsed.tonyAccountLimitNaira : 1_000_000,
    debitCardArrivalDay: typeof parsed.debitCardArrivalDay === 'number' ? parsed.debitCardArrivalDay : 0,
    mainlandParkTicketExpiryDay: typeof parsed.mainlandParkTicketExpiryDay === 'number' ? parsed.mainlandParkTicketExpiryDay : 0,
    islandParkTicketExpiryDay: typeof parsed.islandParkTicketExpiryDay === 'number' ? parsed.islandParkTicketExpiryDay : 0,
    starterBankLoanTaken: Boolean(parsed.starterBankLoanTaken),
    starterBankLoanBalanceNaira:
      typeof parsed.starterBankLoanBalanceNaira === 'number' && Number.isFinite(parsed.starterBankLoanBalanceNaira)
        ? Math.max(0, Math.round(parsed.starterBankLoanBalanceNaira))
        : 0,
    mainlandPassengersUnlocked: Boolean(parsed.mainlandPassengersUnlocked),
    passengerTutorialSeen: Boolean(parsed.passengerTutorialSeen),
    rasakiDeferredAtIslandPark: Boolean(parsed.rasakiDeferredAtIslandPark),
    rasakiHiredOnce: Boolean(parsed.rasakiHiredOnce),
    wireColeBagDay: typeof parsed.wireColeBagDay === 'number' ? parsed.wireColeBagDay : 0,
    wireColeExchangeRate: typeof parsed.wireColeExchangeRate === 'number' ? parsed.wireColeExchangeRate : 500,
    wireColeRideStage:
      parsed.wireColeRideStage === 'WAITING_PICKUP' || parsed.wireColeRideStage === 'ONBOARD'
        ? parsed.wireColeRideStage
        : 'NONE',
    primaryBankId: typeof parsed.primaryBankId === 'string' ? parsed.primaryBankId : '',
    openedBankIds: Array.isArray(parsed.openedBankIds)
      ? parsed.openedBankIds.filter((b: unknown): b is string => typeof b === 'string')
      : [],
    stolenBtcUsdTotal: typeof parsed.stolenBtcUsdTotal === 'number' ? parsed.stolenBtcUsdTotal : 0,
    donKulioBottleOwned: Boolean(parsed.donKulioBottleOwned),
    bartenderCanaGramsRemaining: typeof parsed.bartenderCanaGramsRemaining === 'number' ? parsed.bartenderCanaGramsRemaining : 0,
    bartenderCanaDebtNaira: typeof parsed.bartenderCanaDebtNaira === 'number' ? parsed.bartenderCanaDebtNaira : 0,
    bartenderBatch: parsed.bartenderBatch === 100 || parsed.bartenderBatch === 200 ? parsed.bartenderBatch : 0,
    bronzeCrossOwned: Boolean(parsed.bronzeCrossOwned),
    bronzeCrossEquipped: Boolean(parsed.bronzeCrossEquipped),
    legit1mCelebrated: Boolean(parsed.legit1mCelebrated),
    hasPortableSolarPanel: Boolean(parsed.hasPortableSolarPanel),
    portableSolarGenCharges:
      typeof parsed.portableSolarGenCharges === 'number' && Number.isFinite(parsed.portableSolarGenCharges)
        ? Math.max(0, Math.min(4, Math.round(parsed.portableSolarGenCharges)))
        : 0,
    gymMainlandExpiryDay:
      typeof parsed.gymMainlandExpiryDay === 'number' && Number.isFinite(parsed.gymMainlandExpiryDay)
        ? Math.max(0, Math.round(parsed.gymMainlandExpiryDay))
        : 0,
    gymIslandExpiryDay:
      typeof parsed.gymIslandExpiryDay === 'number' && Number.isFinite(parsed.gymIslandExpiryDay)
        ? Math.max(0, Math.round(parsed.gymIslandExpiryDay))
        : 0,
    ownedPoloHorseIds: Array.isArray(parsed.ownedPoloHorseIds) ? parsed.ownedPoloHorseIds.filter((x: unknown): x is string => typeof x === 'string') : [],
    npcReceivables: Array.isArray(parsed.npcReceivables) ? parsed.npcReceivables : [],
    apapaWarehouse: parsed.apapaWarehouse && typeof parsed.apapaWarehouse === 'object'
      ? {
          rented: Boolean((parsed.apapaWarehouse as any).rented),
          nextRentDueDay: Number((parsed.apapaWarehouse as any).nextRentDueDay) || 0,
          storedCars: Array.isArray((parsed.apapaWarehouse as any).storedCars) ? (parsed.apapaWarehouse as any).storedCars : [],
          storedGadgets: (parsed.apapaWarehouse as any).storedGadgets && typeof (parsed.apapaWarehouse as any).storedGadgets === 'object' ? (parsed.apapaWarehouse as any).storedGadgets : {},
        }
      : { rented: false, nextRentDueDay: 0, storedCars: [], storedGadgets: {} },
    needsEndOfDayDeposit: Boolean(parsed.needsEndOfDayDeposit),
    lastPlayedAt: typeof parsed.lastPlayedAt === 'string' && parsed.lastPlayedAt ? parsed.lastPlayedAt : new Date().toISOString(),
    worldMinutes:
      typeof parsed.worldMinutes === 'number' && Number.isFinite(parsed.worldMinutes)
        ? Math.floor(((parsed.worldMinutes % 1440) + 1440) % 1440)
        : DEFAULT_SAVE.worldMinutes,
    busDurability:
      typeof parsed.busDurability === 'number' && Number.isFinite(parsed.busDurability)
        ? Math.max(0, Math.min(100, Math.round(parsed.busDurability)))
        : 100,
    needs: {
      hunger: clampNeed(rawNeeds.hunger, DEFAULT_SAVE.needs.hunger),
      energy: clampNeed(rawNeeds.energy, DEFAULT_SAVE.needs.energy),
      fun: clampNeed(rawNeeds.fun, DEFAULT_SAVE.needs.fun),
      social: clampNeed(rawNeeds.social, DEFAULT_SAVE.needs.social),
      hygiene: clampNeed(rawNeeds.hygiene, DEFAULT_SAVE.needs.hygiene),
      bladder: clampNeed(rawNeeds.bladder, DEFAULT_SAVE.needs.bladder),
    },
    fitnessStats: {
      strength:
        typeof parsed.fitnessStats?.strength === 'number' && Number.isFinite(parsed.fitnessStats.strength)
          ? Math.max(1, Math.min(100, Math.round(parsed.fitnessStats.strength)))
          : 15,
      stamina:
        typeof parsed.fitnessStats?.stamina === 'number' && Number.isFinite(parsed.fitnessStats.stamina)
          ? Math.max(1, Math.min(100, Math.round(parsed.fitnessStats.stamina)))
          : 15,
      speed:
        typeof parsed.fitnessStats?.speed === 'number' && Number.isFinite(parsed.fitnessStats.speed)
          ? Math.max(1, Math.min(100, Math.round(parsed.fitnessStats.speed)))
          : 15,
    },
    danfoOfferUnlocked: Boolean(parsed.danfoOfferUnlocked),
    danfoDealAccepted: Boolean(parsed.danfoDealAccepted),
    danfoLoanBalanceNaira:
      typeof parsed.danfoLoanBalanceNaira === 'number' && Number.isFinite(parsed.danfoLoanBalanceNaira)
        ? Math.max(0, Math.round(parsed.danfoLoanBalanceNaira))
        : 0,
    danfoWeeklyInstallmentNaira:
      typeof parsed.danfoWeeklyInstallmentNaira === 'number' && Number.isFinite(parsed.danfoWeeklyInstallmentNaira) && parsed.danfoWeeklyInstallmentNaira > 0
        ? Math.round(parsed.danfoWeeklyInstallmentNaira)
        : 50000,
    danfoNextPaymentDay:
      typeof parsed.danfoNextPaymentDay === 'number' && Number.isFinite(parsed.danfoNextPaymentDay)
        ? Math.max(0, Math.round(parsed.danfoNextPaymentDay))
        : 0,
    danfoWeeksPaid:
      typeof parsed.danfoWeeksPaid === 'number' && Number.isFinite(parsed.danfoWeeksPaid)
        ? Math.max(0, Math.round(parsed.danfoWeeksPaid))
        : 0,
    danfoPaidOff: Boolean(parsed.danfoPaidOff),
    storyIntroCompleted:
      typeof parsed.storyIntroCompleted === 'boolean'
        ? parsed.storyIntroCompleted
        : Boolean(
            (typeof parsed.totalShiftsCompleted === 'number' && parsed.totalShiftsCompleted > 0) ||
              (typeof parsed.streetCred === 'number' && parsed.streetCred > 0) ||
              (typeof parsed.bankBalanceNaira === 'number' && parsed.bankBalanceNaira > 0) ||
              (typeof parsed.dayNumber === 'number' && parsed.dayNumber > 1)
          ),
    tutorialDriveCompleted:
      typeof parsed.tutorialDriveCompleted === 'boolean'
        ? parsed.tutorialDriveCompleted
        : Boolean(
            (typeof parsed.totalShiftsCompleted === 'number' && parsed.totalShiftsCompleted > 0) ||
              (typeof parsed.streetCred === 'number' && parsed.streetCred > 0) ||
              (typeof parsed.bankBalanceNaira === 'number' && parsed.bankBalanceNaira > 0) ||
              (typeof parsed.dayNumber === 'number' && parsed.dayNumber > 1)
          ),
    jerrycans: Array.isArray(parsed.jerrycans)
      ? parsed.jerrycans.slice(0, 3).map((j: any, idx: number) => {
          const cap =
            typeof j?.capacityLiters === 'number' && Number.isFinite(j.capacityLiters) && j.capacityLiters > 0
              ? j.capacityLiters
              : 10;
          const filled =
            typeof j?.filledLiters === 'number' && Number.isFinite(j.filledLiters)
              ? Math.max(0, Math.min(cap, Number(j.filledLiters.toFixed(1))))
              : 0;
          return {
            id: typeof j?.id === 'string' && j.id ? j.id : `jerrycan-${idx + 1}`,
            label: typeof j?.label === 'string' && j.label ? j.label : `${cap}L Jerrycan #${idx + 1}`,
            capacityLiters: cap,
            filledLiters: filled,
            source: j?.source === 'BLACK_MARKET' ? 'BLACK_MARKET' : 'STATION',
          };
        })
      : [],
    ownedOutfitIds:
      Array.isArray(parsed.ownedOutfitIds) && parsed.ownedOutfitIds.length > 0
        ? Array.from(new Set(['lagos_hustler', ...parsed.ownedOutfitIds.filter((id: unknown): id is string => typeof id === 'string')]))
        : ['lagos_hustler'],
    equippedOutfitId:
      typeof parsed.equippedOutfitId === 'string' && parsed.equippedOutfitId
        ? parsed.equippedOutfitId
        : 'lagos_hustler',
    nepaBillDue:
      typeof parsed.nepaBillDue === 'number' && Number.isFinite(parsed.nepaBillDue)
        ? Math.max(0, Math.round(parsed.nepaBillDue))
        : DEFAULT_SAVE.nepaBillDue,
    nepaUnpaidMonths:
      typeof parsed.nepaUnpaidMonths === 'number' && Number.isFinite(parsed.nepaUnpaidMonths)
        ? Math.max(0, Math.round(parsed.nepaUnpaidMonths))
        : (typeof parsed.nepaBillDue === 'number' ? parsed.nepaBillDue : DEFAULT_SAVE.nepaBillDue) > 0
          ? 1
          : 0,
    nepaDisconnected: Boolean(parsed.nepaDisconnected),
    nepaReconnectFeeDue:
      typeof parsed.nepaReconnectFeeDue === 'number' && Number.isFinite(parsed.nepaReconnectFeeDue)
        ? Math.max(0, Math.round(parsed.nepaReconnectFeeDue))
        : parsed.nepaDisconnected
          ? 5000
          : 0,
    powerBand:
      parsed.powerBand === 'A' || parsed.powerBand === 'B' || parsed.powerBand === 'C' || parsed.powerBand === 'D'
        ? parsed.powerBand
        : 'C',
    solarPackageId:
      typeof parsed.solarPackageId === 'string' && parsed.solarPackageId.trim().length > 0
        ? parsed.solarPackageId
        : null,
    solarBatteryType: parsed.solarBatteryType === 'LITHIUM' ? 'LITHIUM' : 'CHEAP_LEAD_ACID',
    solarBatteryCount:
      typeof parsed.solarBatteryCount === 'number' && Number.isFinite(parsed.solarBatteryCount)
        ? Math.max(0, Math.min(6, Math.round(parsed.solarBatteryCount)))
        : typeof parsed.solarPackageId === 'string' && parsed.solarPackageId.trim().length > 0
          ? 1
          : 0,
    solarBatteryPercent:
      typeof parsed.solarBatteryPercent === 'number' && Number.isFinite(parsed.solarBatteryPercent)
        ? Math.max(0, Math.min(100, Math.round(parsed.solarBatteryPercent)))
        : 100,
    solarInverterOn: typeof parsed.solarInverterOn === 'boolean' ? parsed.solarInverterOn : true,
    homeWallColor:
      typeof parsed.homeWallColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.homeWallColor)
        ? parsed.homeWallColor
        : '#f1f5f9',
    homeTrimColor:
      typeof parsed.homeTrimColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.homeTrimColor)
        ? parsed.homeTrimColor
        : '#334155',
    hasPortableSolarGen: Boolean(parsed.hasPortableSolarGen),
    hasGenerator: typeof parsed.hasGenerator === 'boolean' ? parsed.hasGenerator : (typeof parsed.homeTierIndex === 'number' && parsed.homeTierIndex >= 1),
    generatorModel:
      parsed.generatorModel === 'RIKANO_250KVA'
        ? 'RIKANO_250KVA'
        : parsed.generatorModel === 'SOUNDPROOF_5KVA'
          ? 'SOUNDPROOF_5KVA'
          : 'BETTER_PASS',
    generatorFuelCapacityLiters:
      typeof parsed.generatorFuelCapacityLiters === 'number' && Number.isFinite(parsed.generatorFuelCapacityLiters) && parsed.generatorFuelCapacityLiters > 0
        ? Math.round(parsed.generatorFuelCapacityLiters)
        : parsed.generatorModel === 'RIKANO_250KVA'
          ? 200
          : parsed.generatorModel === 'SOUNDPROOF_5KVA'
            ? 25
            : 12,
    generatorFuelLiters:
      typeof parsed.generatorFuelLiters === 'number' && Number.isFinite(parsed.generatorFuelLiters)
        ? Math.max(0, Number(parsed.generatorFuelLiters.toFixed(1)))
        : (typeof parsed.homeTierIndex === 'number' && parsed.homeTierIndex >= 1 ? 8 : 0),
    generatorHealth:
      typeof parsed.generatorHealth === 'number' && Number.isFinite(parsed.generatorHealth)
        ? Math.max(0, Math.min(100, Math.round(parsed.generatorHealth)))
        : 100,
    generatorOn: typeof parsed.generatorOn === 'boolean' ? parsed.generatorOn : false,
    generatorLastServiceDay:
      typeof parsed.generatorLastServiceDay === 'number' && Number.isFinite(parsed.generatorLastServiceDay)
        ? Math.max(1, Math.round(parsed.generatorLastServiceDay))
        : (typeof parsed.dayNumber === 'number' ? Math.max(1, Math.round(parsed.dayNumber)) : 1),
    businessGenerator: (() => {
      const bg = parsed.businessGenerator && typeof parsed.businessGenerator === 'object' ? parsed.businessGenerator : {};
      const cap: 200 | 300 | 600 = bg.tankCapacityLiters === 600 ? 600 : bg.tankCapacityLiters === 300 ? 300 : 200;
      const fallbackDay = typeof parsed.dayNumber === 'number' ? Math.max(1, Math.round(parsed.dayNumber)) : 1;
      return {
        owned: Boolean(bg.owned),
        modelId: 'RIKANO_400KVA' as const,
        tankCapacityLiters: cap,
        fuelLiters:
          typeof bg.fuelLiters === 'number' && Number.isFinite(bg.fuelLiters)
            ? Math.max(0, Math.min(cap, Number(bg.fuelLiters.toFixed(1))))
            : 0,
        health:
          typeof bg.health === 'number' && Number.isFinite(bg.health)
            ? Math.max(0, Math.min(100, Math.round(bg.health)))
            : 100,
        isOn: Boolean(bg.owned) && Boolean(bg.isOn),
        installedDay:
          typeof bg.installedDay === 'number' && Number.isFinite(bg.installedDay)
            ? Math.max(1, Math.round(bg.installedDay))
            : fallbackDay,
        lastServiceDay:
          typeof bg.lastServiceDay === 'number' && Number.isFinite(bg.lastServiceDay)
            ? Math.max(1, Math.round(bg.lastServiceDay))
            : fallbackDay,
      };
    })(),
    pumpDeliveries: Array.isArray(parsed.pumpDeliveries)
      ? parsed.pumpDeliveries
          .filter((d: any) => d && typeof d.id === 'string' && typeof d.fuelKind === 'string')
          .slice(0, 30)
      : [],
    homeAppliances: {
      fansOn: typeof parsed.homeAppliances?.fansOn === 'boolean' ? parsed.homeAppliances.fansOn : true,
      tvOn: typeof parsed.homeAppliances?.tvOn === 'boolean' ? parsed.homeAppliances.tvOn : true,
      acOn: typeof parsed.homeAppliances?.acOn === 'boolean' ? parsed.homeAppliances.acOn : true,
      lightsOn: typeof parsed.homeAppliances?.lightsOn === 'boolean' ? parsed.homeAppliances.lightsOn : true,
      electronicsOn:
        typeof parsed.homeAppliances?.electronicsOn === 'boolean' ? parsed.homeAppliances.electronicsOn : true,
    },
    phoneBatteryPercent:
      typeof parsed.phoneBatteryPercent === 'number' && Number.isFinite(parsed.phoneBatteryPercent)
        ? Math.max(0, Math.min(100, Math.round(parsed.phoneBatteryPercent)))
        : 100,
    hasPowerBank: Boolean(parsed.hasPowerBank),
    powerBankPercent:
      typeof parsed.powerBankPercent === 'number' && Number.isFinite(parsed.powerBankPercent)
        ? Math.max(0, Math.min(100, Math.round(parsed.powerBankPercent)))
        : 100,
    heatFatigue: Boolean(parsed.heatFatigue),
    sleepBuffUntilDay:
      typeof parsed.sleepBuffUntilDay === 'number' && Number.isFinite(parsed.sleepBuffUntilDay)
        ? Math.max(0, Math.round(parsed.sleepBuffUntilDay))
        : 0,
    graphicsQuality: isValidGraphicsQuality(parsed.graphicsQuality)
      ? parsed.graphicsQuality
      : getStoredGraphicsQuality(),
    apartmentUnitType:
      parsed.apartmentUnitType === '1BED' ||
      parsed.apartmentUnitType === '2BED' ||
      parsed.apartmentUnitType === '3BED' ||
      parsed.apartmentUnitType === '4BED'
        ? parsed.apartmentUnitType
        : '1BED',
    ownedProperties: Array.isArray(parsed.ownedProperties)
      ? parsed.ownedProperties
          .filter((p: any) => p && typeof p.id === 'string' && typeof p.houseId === 'string')
          .map((p: any) => ({
            id: p.id,
            houseId: p.houseId,
            unitType: p.unitType,
            title: typeof p.title === 'string' ? p.title : p.houseId,
            location: typeof p.location === 'string' ? p.location : 'Lagos',
            tenure: p.tenure === 'OWNED' ? ('OWNED' as const) : ('RENTED' as const),
            monthlyRentNaira: typeof p.monthlyRentNaira === 'number' ? Math.max(0, Math.round(p.monthlyRentNaira)) : 0,
            purchasePriceNaira: typeof p.purchasePriceNaira === 'number' ? Math.max(0, Math.round(p.purchasePriceNaira)) : 0,
            parkingSlots: typeof p.parkingSlots === 'number' ? Math.max(0, Math.round(p.parkingSlots)) : 0,
            isListedOnRareBnb: Boolean(p.isListedOnRareBnb),
            rareBnbNightlyRateNaira: typeof p.rareBnbNightlyRateNaira === 'number' ? Math.max(15000, Math.round(p.rareBnbNightlyRateNaira)) : 95000,
            rareBnbBillingMode:
              p.rareBnbBillingMode === 'MONTHLY' || p.rareBnbBillingMode === 'PER_NIGHT'
                ? p.rareBnbBillingMode
                : getRareBnbBillingMode(p.houseId, p.unitType),
            rareBnbTotalEarnedNaira: typeof p.rareBnbTotalEarnedNaira === 'number' ? Math.max(0, Math.round(p.rareBnbTotalEarnedNaira)) : 0,
            rareBnbLastSettledDay: typeof p.rareBnbLastSettledDay === 'number' ? Math.round(p.rareBnbLastSettledDay) : undefined,
            acquiredDay: typeof p.acquiredDay === 'number' ? Math.max(1, Math.round(p.acquiredDay)) : 1,
          }))
      : [],
    activePropertyId: typeof parsed.activePropertyId === 'string' ? parsed.activePropertyId : undefined,
    rentDue:
      typeof parsed.rentDue === 'number' && Number.isFinite(parsed.rentDue)
        ? Math.max(0, Math.round(parsed.rentDue))
        : DEFAULT_SAVE.rentDue,
    nextNepaDueDay:
      typeof parsed.nextNepaDueDay === 'number' && Number.isFinite(parsed.nextNepaDueDay)
        ? Math.max(1, Math.round(parsed.nextNepaDueDay))
        : 1,
    nextRentDueDay:
      typeof parsed.nextRentDueDay === 'number' && Number.isFinite(parsed.nextRentDueDay)
        ? Math.max(1, Math.round(parsed.nextRentDueDay))
        : 1,
    lastRentInterestDay:
      typeof parsed.lastRentInterestDay === 'number' && Number.isFinite(parsed.lastRentInterestDay)
        ? Math.max(1, Math.round(parsed.lastRentInterestDay))
        : 1,
    rentInterestTotalNaira:
      typeof parsed.rentInterestTotalNaira === 'number' && Number.isFinite(parsed.rentInterestTotalNaira)
        ? Math.max(0, Math.round(parsed.rentInterestTotalNaira))
        : 0,
    ownedGarageIds: Array.isArray(parsed.ownedGarageIds)
      ? Array.from(new Set(parsed.ownedGarageIds.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)))
      : [],
    discoveredLandmarks: Array.isArray(parsed.discoveredLandmarks)
      ? Array.from(new Set(parsed.discoveredLandmarks.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)))
      : [],
    garageStoredVehicles:
      parsed.garageStoredVehicles && typeof parsed.garageStoredVehicles === 'object'
        ? Object.entries(parsed.garageStoredVehicles).reduce<Record<string, BusModelId | null>>((acc, [gId, vId]) => {
            if (typeof gId === 'string' && gId.trim().length > 0) {
              acc[gId] = typeof vId === 'string' && vId.trim().length > 0 ? (vId as BusModelId) : null;
            }
            return acc;
          }, {})
        : {},
    dailyTicketPaidDay:
      typeof parsed.dailyTicketPaidDay === 'number' && Number.isFinite(parsed.dailyTicketPaidDay)
        ? Math.max(0, Math.round(parsed.dailyTicketPaidDay))
        : 0,
    isUberRegistered: Boolean(parsed.isUberRegistered),
    uberTripsCompleted:
      typeof parsed.uberTripsCompleted === 'number' && Number.isFinite(parsed.uberTripsCompleted)
        ? Math.max(0, Math.round(parsed.uberTripsCompleted))
        : 0,
    uberEarningsTotal:
      typeof parsed.uberEarningsTotal === 'number' && Number.isFinite(parsed.uberEarningsTotal)
        ? Math.max(0, Math.round(parsed.uberEarningsTotal))
        : 0,
    readMessageIds: Array.isArray(parsed.readMessageIds)
      ? Array.from(new Set(parsed.readMessageIds.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)))
      : [],
    danfoPendingHomeSpawn: Boolean(parsed.danfoPendingHomeSpawn),
    danfoSpawnedAtBusStop: Boolean(parsed.danfoSpawnedAtBusStop),
    encounteredNpcIds: Array.isArray(parsed.encounteredNpcIds)
      ? Array.from(new Set(['npc-bro-chinedu', ...parsed.encounteredNpcIds.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)]))
      : ['npc-bro-chinedu'],
    npcRapport:
      parsed.npcRapport && typeof parsed.npcRapport === 'object'
        ? Object.fromEntries(
            Object.entries(parsed.npcRapport)
              .filter(([, val]) => typeof val === 'number' && Number.isFinite(val))
              .map(([k, val]) => [k, Math.max(0, Math.min(100, Math.round(val as number)))])
          )
        : { 'npc-bro-chinedu': 30 },
    completedNpcTaskIds: Array.isArray(parsed.completedNpcTaskIds)
      ? Array.from(new Set(parsed.completedNpcTaskIds.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)))
      : [],
    npcDealershipPurchases: Array.isArray(parsed.npcDealershipPurchases)
      ? parsed.npcDealershipPurchases.slice(0, 25)
      : [],
    vehicleMaintenance:
      parsed.vehicleMaintenance && typeof parsed.vehicleMaintenance === 'object'
        ? Object.fromEntries(
            Object.entries(parsed.vehicleMaintenance).map(([k, v]: [string, any]) => [
              k,
              v && typeof v === 'object'
                ? {
                    ...v,
                    acCompressorHealth:
                      typeof v.acCompressorHealth === 'number' && Number.isFinite(v.acCompressorHealth)
                        ? Math.max(0, Math.min(100, Number(v.acCompressorHealth.toFixed(1))))
                        : v.acWorking === false
                          ? 0
                          : 100,
                    mileageKm:
                      typeof v.mileageKm === 'number' && Number.isFinite(v.mileageKm)
                        ? Math.max(0, Number(v.mileageKm.toFixed(1)))
                        : 0,
                    washShinePercent:
                      typeof v.washShinePercent === 'number' && Number.isFinite(v.washShinePercent)
                        ? Math.max(0, Math.min(100, Math.round(v.washShinePercent)))
                        : 100,
                    ...(typeof v.acquiredCostNaira === 'number' && Number.isFinite(v.acquiredCostNaira) && v.acquiredCostNaira >= 0
                      ? { acquiredCostNaira: Math.round(v.acquiredCostNaira) }
                      : {}),
                    ...(typeof v.lastWashedDay === 'number' && Number.isFinite(v.lastWashedDay)
                      ? { lastWashedDay: Math.max(1, Math.round(v.lastWashedDay)) }
                      : {}),
                    wasRestoredAccidented: Boolean(v.wasRestoredAccidented),
                    isImportedUnit: Boolean(v.isImportedUnit),
                    totalRepairSpentNaira:
                      typeof v.totalRepairSpentNaira === 'number' && Number.isFinite(v.totalRepairSpentNaira)
                        ? Math.max(0, Math.round(v.totalRepairSpentNaira))
                        : 0,
                  }
                : v,
            ])
          )
        : {},
    ownedBusinesses: Array.isArray(parsed.ownedBusinesses)
      ? parsed.ownedBusinesses.map((b: any) => ({
          ...b,
          monthlyIncomeNaira:
            typeof b.monthlyIncomeNaira === 'number' && Number.isFinite(b.monthlyIncomeNaira)
              ? Math.round(b.monthlyIncomeNaira)
              : Math.round((b.dailyIncomeNaira || 0) * 30),
        }))
      : [],
    rentedCommercial: Array.isArray(parsed.rentedCommercial)
      ? parsed.rentedCommercial.map((r: any) => ({
          ...r,
          monthlyIncomeNaira:
            typeof r.monthlyIncomeNaira === 'number' && Number.isFinite(r.monthlyIncomeNaira)
              ? Math.round(r.monthlyIncomeNaira)
              : Math.round((r.dailyIncomeNaira || 0) * 30),
        }))
      : [],
    drugInventory:
      parsed.drugInventory && typeof parsed.drugInventory === 'object' ? parsed.drugInventory : {},
    streetHeat:
      typeof parsed.streetHeat === 'number' && Number.isFinite(parsed.streetHeat)
        ? Math.max(0, Math.min(100, Math.round(parsed.streetHeat)))
        : 0,
    crimeChoice:
      parsed.crimeChoice === 'LAW_ABIDING' || parsed.crimeChoice === 'CRIMINAL'
        ? parsed.crimeChoice
        : 'UNDECIDED',
    muiloxBartenderMet: Boolean(parsed.muiloxBartenderMet),
    supplierUnlocked: Boolean(parsed.supplierUnlocked),
    supplierTrust:
      typeof parsed.supplierTrust === 'number' && Number.isFinite(parsed.supplierTrust)
        ? Math.max(0, Math.min(100, Math.round(parsed.supplierTrust)))
        : 0,
    supplierErrand:
      parsed.supplierErrand && typeof parsed.supplierErrand === 'object' && typeof parsed.supplierErrand.stopName === 'string'
        ? {
            ...parsed.supplierErrand,
            pickupX: parsed.supplierErrand.pickupX === -22 ? -15.5 : parsed.supplierErrand.pickupX,
          }
        : null,
    activeSupplierDrop:
      parsed.activeSupplierDrop && typeof parsed.activeSupplierDrop === 'object' && typeof parsed.activeSupplierDrop.id === 'string'
        ? {
            ...parsed.activeSupplierDrop,
            x: parsed.activeSupplierDrop.x === -22 ? -15.5 : parsed.activeSupplierDrop.x,
          }
        : null,
    vehicleHiddenStorage:
      parsed.vehicleHiddenStorage && typeof parsed.vehicleHiddenStorage === 'object'
        ? parsed.vehicleHiddenStorage
        : {},
    installedHiddenStorageVehicles:
      parsed.installedHiddenStorageVehicles && typeof parsed.installedHiddenStorageVehicles === 'object'
        ? parsed.installedHiddenStorageVehicles
        : {},
    vehicleStorageItems:
      parsed.vehicleStorageItems && typeof parsed.vehicleStorageItems === 'object'
        ? parsed.vehicleStorageItems
        : {},
    homeStorageBoxes: Array.isArray(parsed.homeStorageBoxes)
      ? parsed.homeStorageBoxes
          .filter((b: any) => b && typeof b.id === 'string' && Array.isArray(b.items))
          .slice(0, 12)
      : [],
    fridgeItems: Array.isArray(parsed.fridgeItems)
      ? parsed.fridgeItems.filter((i: any) => i && typeof i.id === 'string' && typeof i.quantity === 'number' && i.quantity > 0)
      : [],
    cupboardItems: Array.isArray(parsed.cupboardItems)
      ? parsed.cupboardItems.filter((i: any) => i && typeof i.id === 'string' && typeof i.quantity === 'number' && i.quantity > 0)
      : [],
    bagInventory: Array.isArray(parsed.bagInventory)
      ? parsed.bagInventory.filter((i: any) => i && typeof i.id === 'string' && typeof i.quantity === 'number')
      : undefined,
    darkwebUnlocked: Boolean(parsed.darkwebUnlocked),
    darkwebDownloaded: Boolean(parsed.darkwebDownloaded) && Boolean(parsed.phoneRooted),
    phoneRooted: Boolean(parsed.phoneRooted),
    darkwebDeliveriesCompleted:
      typeof parsed.darkwebDeliveriesCompleted === 'number' && Number.isFinite(parsed.darkwebDeliveriesCompleted)
        ? Math.max(0, Math.round(parsed.darkwebDeliveriesCompleted))
        : 0,
    darkwebOrders: Array.isArray(parsed.darkwebOrders) ? parsed.darkwebOrders : [],
    hiredDealers: Array.isArray(parsed.hiredDealers) ? parsed.hiredDealers : [],
    importOrders: Array.isArray(parsed.importOrders) ? parsed.importOrders : [],
    importedResaleUnits: Array.isArray(parsed.importedResaleUnits)
      ? parsed.importedResaleUnits.filter((u: any) => u && typeof u.id === 'string' && typeof u.vehicleId === 'string')
      : [],
    insiderStockTips: Array.isArray(parsed.insiderStockTips)
      ? parsed.insiderStockTips.filter((t: any) => t && typeof t.id === 'string' && typeof t.assetId === 'string').slice(0, 20)
      : [],
    lastInsiderTipDay:
      typeof parsed.lastInsiderTipDay === 'number' && Number.isFinite(parsed.lastInsiderTipDay)
        ? Math.max(0, Math.round(parsed.lastInsiderTipDay))
        : 0,
    ahmedaTotalBulkSoldNaira:
      typeof parsed.ahmedaTotalBulkSoldNaira === 'number' && Number.isFinite(parsed.ahmedaTotalBulkSoldNaira)
        ? Math.max(0, Math.round(parsed.ahmedaTotalBulkSoldNaira))
        : 0,
    bookedHotel:
      parsed.bookedHotel && typeof parsed.bookedHotel === 'object' && typeof parsed.bookedHotel.hotelId === 'string'
        ? parsed.bookedHotel
        : null,
    ownedExportBusinesses: Array.isArray(parsed.ownedExportBusinesses)
      ? parsed.ownedExportBusinesses.map((e: any) => ({
          ...e,
          monthlyPassiveNaira:
            typeof e.monthlyPassiveNaira === 'number' && Number.isFinite(e.monthlyPassiveNaira)
              ? Math.round(e.monthlyPassiveNaira)
              : Math.round((e.dailyPassiveNaira || 0) * 30),
        }))
      : [],
    exportShipments: Array.isArray(parsed.exportShipments) ? parsed.exportShipments : [],
    naijaVest: (() => {
      const def = createDefaultNaijaVestPortfolio();
      const rawNv = parsed.naijaVest && typeof parsed.naijaVest === 'object' ? parsed.naijaVest : {};
      const basePrices = createDefaultMarketPrices();
      return {
        stockHoldings: rawNv.stockHoldings && typeof rawNv.stockHoldings === 'object' ? rawNv.stockHoldings : {},
        stockAvgCostNaira: rawNv.stockAvgCostNaira && typeof rawNv.stockAvgCostNaira === 'object' ? rawNv.stockAvgCostNaira : {},
        cryptoHoldings: rawNv.cryptoHoldings && typeof rawNv.cryptoHoldings === 'object' ? rawNv.cryptoHoldings : {},
        cryptoAvgCostNaira: rawNv.cryptoAvgCostNaira && typeof rawNv.cryptoAvgCostNaira === 'object' ? rawNv.cryptoAvgCostNaira : {},
        marketPricesNaira: { ...basePrices, ...(rawNv.marketPricesNaira && typeof rawNv.marketPricesNaira === 'object' ? rawNv.marketPricesNaira : {}) },
        prevMarketPricesNaira: { ...basePrices, ...(rawNv.prevMarketPricesNaira && typeof rawNv.prevMarketPricesNaira === 'object' ? rawNv.prevMarketPricesNaira : {}) },
        lastMarketHeadlineDriver:
          typeof rawNv.lastMarketHeadlineDriver === 'string' && rawNv.lastMarketHeadlineDriver
            ? rawNv.lastMarketHeadlineDriver
            : def.lastMarketHeadlineDriver,
        lastMarketDay: typeof rawNv.lastMarketDay === 'number' ? Math.max(1, Math.round(rawNv.lastMarketDay)) : 1,
      };
    })(),
    wireStatus:
      parsed.wireStatus === 'ACCEPTED' || parsed.wireStatus === 'DECLINED'
        ? parsed.wireStatus
        : 'UNMET',
    laptopOwned: Boolean(parsed.laptopOwned),
    laptopPrivacyTier:
      parsed.laptopPrivacyTier === 'VPN' ||
      parsed.laptopPrivacyTier === 'SOCKS5' ||
      parsed.laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY'
        ? parsed.laptopPrivacyTier
        : 'NONE',
    laptopTunnelConnected: Boolean(parsed.laptopTunnelConnected),
    laptopTunnelNode:
      typeof parsed.laptopTunnelNode === 'string' &&
      ['nl-ams', 'de-fra', 'ch-zrh', 'uk-lon', 'sg-sin', 'ca-yyz'].includes(parsed.laptopTunnelNode)
        ? parsed.laptopTunnelNode
        : 'nl-ams',
    laptopTunnelIp:
      typeof parsed.laptopTunnelIp === 'string' && parsed.laptopTunnelIp
        ? parsed.laptopTunnelIp
        : '185.220.101.42',
    proxySocksExpiresDay:
      typeof parsed.proxySocksExpiresDay === 'number' && Number.isFinite(parsed.proxySocksExpiresDay)
        ? Math.max(0, Math.round(parsed.proxySocksExpiresDay))
        : 0,
    proxySocksAutoRenew: parsed.proxySocksAutoRenew !== false,
    portStoredVehicles: Array.isArray(parsed.portStoredVehicles)
      ? parsed.portStoredVehicles.filter((v: any) => v && typeof v.id === 'string' && typeof v.vehicleId === 'string')
      : [],
    ownedAutoParts:
      parsed.ownedAutoParts && typeof parsed.ownedAutoParts === 'object'
        ? Object.fromEntries(
            Object.entries(parsed.ownedAutoParts)
              .filter(([, q]) => typeof q === 'number' && Number.isFinite(q) && q > 0)
              .map(([k, q]) => [k, Math.round(q as number)])
          )
        : {},
    accidentRepairTasks: Array.isArray(parsed.accidentRepairTasks)
      ? parsed.accidentRepairTasks.filter((t: any) => t && typeof t.id === 'string' && typeof t.vehicleId === 'string')
      : [],
    mechanicRepairJobs: Array.isArray(parsed.mechanicRepairJobs)
      ? parsed.mechanicRepairJobs.filter((j: any) => j && typeof j.id === 'string' && typeof j.vehicleId === 'string')
      : [],
    islandDealership: (() => {
      const idl = parsed.islandDealership && typeof parsed.islandDealership === 'object' ? parsed.islandDealership : {};
      const rawName = typeof idl.name === 'string' ? idl.name : typeof idl.dealershipName === 'string' ? idl.dealershipName : '';
      const rawBal =
        typeof idl.companyBankBalanceNaira === 'number'
          ? idl.companyBankBalanceNaira
          : typeof idl.companyAccountBalanceNaira === 'number'
            ? idl.companyAccountBalanceNaira
            : 0;
      const rawSales =
        typeof idl.totalSalesCount === 'number'
          ? idl.totalSalesCount
          : typeof idl.totalVehiclesSold === 'number'
            ? idl.totalVehiclesSold
            : 0;
      return {
        ownership: idl.ownership === 'OWNED' || idl.ownership === 'RENTED' ? idl.ownership : 'NONE',
        name: rawName.trim() ? rawName : 'Eko Island Motors',
        companyBankAccountNumber:
          typeof idl.companyBankAccountNumber === 'string' && idl.companyBankAccountNumber.trim()
            ? idl.companyBankAccountNumber
            : '309-884-2019',
        acquiredDay: typeof idl.acquiredDay === 'number' ? idl.acquiredDay : undefined,
        nextRentDueDay: typeof idl.nextRentDueDay === 'number' ? idl.nextRentDueDay : undefined,
        companyBankBalanceNaira: Number.isFinite(rawBal) ? Math.max(0, Math.round(rawBal)) : 0,
        lotStock: Array.isArray(idl.lotStock) ? idl.lotStock.filter((c: any) => c && typeof c.id === 'string') : [],
        npcImportOrders: Array.isArray(idl.npcImportOrders)
          ? idl.npcImportOrders.filter((o: any) => o && typeof o.id === 'string')
          : [],
        totalSalesCount: Number.isFinite(rawSales) ? Math.max(0, Math.round(rawSales)) : 0,
        totalRevenueNaira:
          typeof idl.totalRevenueNaira === 'number' && Number.isFinite(idl.totalRevenueNaira)
            ? Math.max(0, Math.round(idl.totalRevenueNaira))
            : 0,
        lastNpcSpawnDay:
          typeof idl.lastNpcSpawnDay === 'number' && Number.isFinite(idl.lastNpcSpawnDay)
            ? Math.max(0, Math.round(idl.lastNpcSpawnDay))
            : 0,
      };
    })(),
    businessWeeklyAds: Array.isArray(parsed.businessWeeklyAds)
      ? parsed.businessWeeklyAds.filter((a: any) => a && typeof a.id === 'string' && typeof a.businessId === 'string')
      : [],
    dynamicPhoneMessages: Array.isArray(parsed.dynamicPhoneMessages)
      ? parsed.dynamicPhoneMessages
          .filter((m: any) => m && typeof m.id === 'string')
          .slice(0, 30)
          .map((m: any) => {
            const cDay = typeof m.createdDay === 'number' && Number.isFinite(m.createdDay)
              ? Math.max(1, Math.round(m.createdDay))
              : (typeof parsed.dayNumber === 'number' && Number.isFinite(parsed.dayNumber) ? Math.max(1, Math.round(parsed.dayNumber)) : 1);
            const eDay = typeof m.expiresDay === 'number' && Number.isFinite(m.expiresDay)
              ? Math.max(1, Math.round(m.expiresDay))
              : cDay + 3;
            return { ...m, createdDay: cDay, expiresDay: eDay };
          })
      : [],
    lastGlobalRolloverProcessedDay:
      typeof parsed.lastGlobalRolloverProcessedDay === 'number' && Number.isFinite(parsed.lastGlobalRolloverProcessedDay)
        ? Math.max(1, Math.round(parsed.lastGlobalRolloverProcessedDay))
        : 1,
    uninstalledPhoneApps: Array.isArray(parsed.uninstalledPhoneApps)
      ? Array.from(new Set(parsed.uninstalledPhoneApps.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)))
      : [],
    hasImportLicense: Boolean(parsed.hasImportLicense),
    importLicensePurchasedDay:
      typeof parsed.importLicensePurchasedDay === 'number' && Number.isFinite(parsed.importLicensePurchasedDay)
        ? Math.max(1, Math.round(parsed.importLicensePurchasedDay))
        : undefined,
    ownedFreightShips: Array.isArray(parsed.ownedFreightShips)
      ? parsed.ownedFreightShips
          .filter((s: any) => s && typeof s.id === 'string' && typeof s.tierId === 'string')
          .slice(0, 12)
      : [],
    freightVoyages: Array.isArray(parsed.freightVoyages)
      ? parsed.freightVoyages
          .filter((v: any) => v && typeof v.id === 'string' && typeof v.shipId === 'string')
          .slice(0, 40)
      : [],
    apapaFreightRevenueNaira:
      typeof parsed.apapaFreightRevenueNaira === 'number' && Number.isFinite(parsed.apapaFreightRevenueNaira)
        ? Math.max(0, Math.round(parsed.apapaFreightRevenueNaira))
        : 0,
    apapaVoyagesCompleted:
      typeof parsed.apapaVoyagesCompleted === 'number' && Number.isFinite(parsed.apapaVoyagesCompleted)
        ? Math.max(0, Math.round(parsed.apapaVoyagesCompleted))
        : 0,
    homeDisplayImports: Array.isArray(parsed.homeDisplayImports)
      ? parsed.homeDisplayImports
          .filter((d: any) => d && typeof d.storageId === 'string' && typeof d.name === 'string')
          .slice(0, 12)
      : [],
    lastImportUseByStorageId:
      parsed.lastImportUseByStorageId && typeof parsed.lastImportUseByStorageId === 'object'
        ? parsed.lastImportUseByStorageId
        : {},
    businessTaxRecords:
      parsed.businessTaxRecords && typeof parsed.businessTaxRecords === 'object'
        ? parsed.businessTaxRecords
        : {},
    laptopBtcBalance:
      typeof parsed.laptopBtcBalance === 'number' && Number.isFinite(parsed.laptopBtcBalance)
        ? Math.max(0, Number(parsed.laptopBtcBalance.toFixed(6)))
        : 0,
    efccTraceMeter:
      typeof parsed.efccTraceMeter === 'number' && Number.isFinite(parsed.efccTraceMeter)
        ? Math.max(0, Math.min(100, Math.round(parsed.efccTraceMeter)))
        : 0,
    dirtyFundsNaira:
      typeof parsed.dirtyFundsNaira === 'number' && Number.isFinite(parsed.dirtyFundsNaira)
        ? Math.max(0, Math.round(parsed.dirtyFundsNaira))
        : 0,
    efccFrozenNaira:
      typeof parsed.efccFrozenNaira === 'number' && Number.isFinite(parsed.efccFrozenNaira)
        ? Math.max(0, Math.round(parsed.efccFrozenNaira))
        : 0,
    efccRaidsCount:
      typeof parsed.efccRaidsCount === 'number' && Number.isFinite(parsed.efccRaidsCount)
        ? Math.max(0, Math.round(parsed.efccRaidsCount))
        : 0,
    ndleaBustsCount:
      typeof parsed.ndleaBustsCount === 'number' && Number.isFinite(parsed.ndleaBustsCount)
        ? Math.max(0, Math.round(parsed.ndleaBustsCount))
        : 0,
    efccRaidHistory: Array.isArray(parsed.efccRaidHistory) ? parsed.efccRaidHistory.slice(0, 12) : [],
    wireColeTotalUsdTraded:
      typeof parsed.wireColeTotalUsdTraded === 'number' && Number.isFinite(parsed.wireColeTotalUsdTraded)
        ? Math.max(0, Number(parsed.wireColeTotalUsdTraded.toFixed(2)))
        : 0,
    muilox10kCallTriggered: Boolean(parsed.muilox10kCallTriggered),
    muilox10kInviteUnlocked: Boolean(parsed.muilox10kInviteUnlocked),
    lastOshodiCourierDay:
      typeof parsed.lastOshodiCourierDay === 'number' && Number.isFinite(parsed.lastOshodiCourierDay)
        ? Math.max(0, Math.round(parsed.lastOshodiCourierDay))
        : 0,
    oshodiCourierRun:
      parsed.oshodiCourierRun &&
      typeof parsed.oshodiCourierRun === 'object' &&
      typeof parsed.oshodiCourierRun.destName === 'string'
        ? parsed.oshodiCourierRun
        : null,
    kushGrams:
      typeof parsed.kushGrams === 'number' && Number.isFinite(parsed.kushGrams)
        ? Math.max(0, Math.round(parsed.kushGrams))
        : 0,
    cornerDistrictRep:
      parsed.cornerDistrictRep && typeof parsed.cornerDistrictRep === 'object'
        ? parsed.cornerDistrictRep
        : {},
    cornerDistrictHeat:
      parsed.cornerDistrictHeat && typeof parsed.cornerDistrictHeat === 'object'
        ? parsed.cornerDistrictHeat
        : {},
    laptopFraudRunsCompleted:
      typeof parsed.laptopFraudRunsCompleted === 'number' && Number.isFinite(parsed.laptopFraudRunsCompleted)
        ? Math.max(0, Math.round(parsed.laptopFraudRunsCompleted))
        : 0,
    wireColePayoutTickets: Array.isArray(parsed.wireColePayoutTickets)
      ? parsed.wireColePayoutTickets
          .filter((t: any) => t && typeof t.id === 'string' && typeof t.totalNaira === 'number')
          .slice(0, 30)
      : [],
    exportPayoutTickets: Array.isArray(parsed.exportPayoutTickets)
      ? parsed.exportPayoutTickets
          .filter((t: any) => t && typeof t.id === 'string' && typeof t.totalNaira === 'number')
          .slice(0, 30)
      : [],
    ramazonShipments: Array.isArray(parsed.ramazonShipments)
      ? parsed.ramazonShipments
          .filter((s: any) => s && typeof s.id === 'string' && typeof s.itemId === 'string')
          .slice(0, 40)
          .map((s: any) => ({
            ...s,
            portCleared:
              typeof s.portCleared === 'boolean'
                ? s.portCleared
                : (Number(s.claimedQty) || 0) > 0,
            customsDutyNaira:
              typeof s.customsDutyNaira === 'number' && Number.isFinite(s.customsDutyNaira)
                ? Math.max(0, Math.round(s.customsDutyNaira))
                : Math.max(15_000, Math.round((((Number(s.totalUsdCost) || 500) * 1400 * 0.08) / 1000)) * 1000),
          }))
      : [],
    ramazonCargoInventory:
      parsed.ramazonCargoInventory && typeof parsed.ramazonCargoInventory === 'object'
        ? parsed.ramazonCargoInventory
        : {},
    ramazonMonthlySales:
      parsed.ramazonMonthlySales && typeof parsed.ramazonMonthlySales === 'object'
        ? parsed.ramazonMonthlySales
        : {},
    alabaCargoInventory:
      parsed.alabaCargoInventory && typeof parsed.alabaCargoInventory === 'object'
        ? parsed.alabaCargoInventory
        : {},
    alabaWholesaleRevenueTotal:
      typeof parsed.alabaWholesaleRevenueTotal === 'number' && Number.isFinite(parsed.alabaWholesaleRevenueTotal)
        ? Math.max(0, Math.round(parsed.alabaWholesaleRevenueTotal))
        : 0,
    alabaWholesaleTripsCompleted:
      typeof parsed.alabaWholesaleTripsCompleted === 'number' && Number.isFinite(parsed.alabaWholesaleTripsCompleted)
        ? Math.max(0, Math.round(parsed.alabaWholesaleTripsCompleted))
        : 0,
    dailyBankInflowNaira:
      typeof parsed.dailyBankInflowNaira === 'number' && Number.isFinite(parsed.dailyBankInflowNaira)
        ? Math.max(0, Math.round(parsed.dailyBankInflowNaira))
        : 0,
    lastBankInflowDay:
      typeof parsed.lastBankInflowDay === 'number' && Number.isFinite(parsed.lastBankInflowDay)
        ? Math.max(1, Math.round(parsed.lastBankInflowDay))
        : 1,
    lastOutfitHeatCoolDay:
      typeof parsed.lastOutfitHeatCoolDay === 'number' && Number.isFinite(parsed.lastOutfitHeatCoolDay)
        ? Math.max(0, Math.round(parsed.lastOutfitHeatCoolDay))
        : 0,
    lastVehicleResprayDay:
      typeof parsed.lastVehicleResprayDay === 'number' && Number.isFinite(parsed.lastVehicleResprayDay)
        ? Math.max(0, Math.round(parsed.lastVehicleResprayDay))
        : 0,
    phoneNumber7Digit: (() => {
      const digits = normalizePhoneDigits(typeof parsed.phoneNumber7Digit === 'string' ? parsed.phoneNumber7Digit : '');
      return digits.length === 7 ? format7DigitPhone(digits) : generateUniqueLagosPhoneNumber();
    })(),
    mobileCarrierId:
      parsed.mobileCarrierId === 'YTEL' ||
      parsed.mobileCarrierId === 'CLO' ||
      parsed.mobileCarrierId === '8MOBILE' ||
      parsed.mobileCarrierId === 'NTM'
        ? parsed.mobileCarrierId
        : 'NTM',
    mobileDataMb:
      typeof parsed.mobileDataMb === 'number' && Number.isFinite(parsed.mobileDataMb)
        ? Math.max(0, Math.round(parsed.mobileDataMb * 100) / 100)
        : 180,
    firstPrepaidPromoClaimed: Boolean(parsed.firstPrepaidPromoClaimed),
    downloadedPhoneApps: Array.isArray(parsed.downloadedPhoneApps)
      ? Array.from(new Set(parsed.downloadedPhoneApps.filter(isValidDownloadableAppId)))
      : [],
    ownedLaptopSoftware: (() => {
      const validSoft = new Set<LaptopSoftwareId>([
        'VPN',
        'SOCKS5',
        'PROXY_SOCKS_MONTHLY',
        'FRAUD_OS',
        'SPOOF_RELAY',
        'TRACE_SCRUBBER',
      ]);
      const base: LaptopSoftwareId[] = Array.isArray(parsed.ownedLaptopSoftware)
        ? parsed.ownedLaptopSoftware.filter((s: unknown): s is LaptopSoftwareId =>
            typeof s === 'string' && validSoft.has(s as LaptopSoftwareId)
          )
        : [];
      if (parsed.laptopPrivacyTier === 'VPN' && !base.includes('VPN')) base.push('VPN');
      if (parsed.laptopPrivacyTier === 'SOCKS5') {
        if (!base.includes('VPN')) base.push('VPN');
        if (!base.includes('SOCKS5')) base.push('SOCKS5');
      }
      if (parsed.laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY') {
        if (!base.includes('VPN')) base.push('VPN');
        if (!base.includes('SOCKS5')) base.push('SOCKS5');
        if (!base.includes('PROXY_SOCKS_MONTHLY')) base.push('PROXY_SOCKS_MONTHLY');
      }
      return Array.from(new Set(base));
    })(),
    lastTraceScrubDay:
      typeof parsed.lastTraceScrubDay === 'number' && Number.isFinite(parsed.lastTraceScrubDay)
        ? Math.max(0, Math.round(parsed.lastTraceScrubDay))
        : 0,
    laptopHealth:
      typeof parsed.laptopHealth === 'number' && Number.isFinite(parsed.laptopHealth)
        ? Math.max(0, Math.min(100, Math.round(parsed.laptopHealth)))
        : 100,
    laptopBroken: Boolean(parsed.laptopBroken) || (typeof parsed.laptopHealth === 'number' && parsed.laptopHealth <= 0),
    laptopInBag: Boolean(parsed.laptopInBag) && Boolean(parsed.laptopOwned),
    laptopNextSpoilDay:
      typeof parsed.laptopNextSpoilDay === 'number' && Number.isFinite(parsed.laptopNextSpoilDay)
        ? Math.max(1, Math.floor(parsed.laptopNextSpoilDay))
        : undefined,
    laptopTier: parsed.laptopTier === 'HACKED_RIG' ? 'HACKED_RIG' : 'STANDARD',
    hackedRigReserveCount:
      typeof parsed.hackedRigReserveCount === 'number' && Number.isFinite(parsed.hackedRigReserveCount)
        ? Math.max(0, Math.round(parsed.hackedRigReserveCount))
        : 0,
    wireCole100kRigUnlocked:
      Boolean(parsed.wireCole100kRigUnlocked) ||
      (typeof parsed.wireColeTotalUsdTraded === 'number' && parsed.wireColeTotalUsdTraded >= 100_000) ||
      parsed.laptopTier === 'HACKED_RIG',
    wireCole100kPromptSent: Boolean(parsed.wireCole100kPromptSent),
    wireColeHackedRigMonthlyPurchases:
      parsed.wireColeHackedRigMonthlyPurchases &&
      typeof parsed.wireColeHackedRigMonthlyPurchases === 'object'
        ? {
            monthKey: Math.max(0, Math.round(Number(parsed.wireColeHackedRigMonthlyPurchases.monthKey) || 0)),
            count: Math.max(0, Math.round(Number(parsed.wireColeHackedRigMonthlyPurchases.count) || 0)),
          }
        : { monthKey: 0, count: 0 },
    wireColeHackedRigDailyPurchases:
      parsed.wireColeHackedRigDailyPurchases &&
      typeof parsed.wireColeHackedRigDailyPurchases === 'object'
        ? {
            day: Math.max(0, Math.round(Number(parsed.wireColeHackedRigDailyPurchases.day) || 0)),
            count: Math.max(0, Math.round(Number(parsed.wireColeHackedRigDailyPurchases.count) || 0)),
          }
        : { day: 0, count: 0 },
    lastRamazonOfficeSaleDay:
      typeof parsed.lastRamazonOfficeSaleDay === 'number' && Number.isFinite(parsed.lastRamazonOfficeSaleDay)
        ? Math.max(0, Math.round(parsed.lastRamazonOfficeSaleDay))
        : 0,
    weeklyFraudHackWeekKey:
      typeof parsed.weeklyFraudHackWeekKey === 'number' && Number.isFinite(parsed.weeklyFraudHackWeekKey)
        ? Math.max(0, Math.round(parsed.weeklyFraudHackWeekKey))
        : 0,
    weeklyFraudHackCount:
      typeof parsed.weeklyFraudHackCount === 'number' && Number.isFinite(parsed.weeklyFraudHackCount)
        ? Math.max(0, Math.round(parsed.weeklyFraudHackCount))
        : 0,
    weeklyDarkwebWeekKey:
      typeof parsed.weeklyDarkwebWeekKey === 'number' && Number.isFinite(parsed.weeklyDarkwebWeekKey)
        ? Math.max(0, Math.round(parsed.weeklyDarkwebWeekKey))
        : 0,
    weeklyDarkwebCount:
      typeof parsed.weeklyDarkwebCount === 'number' && Number.isFinite(parsed.weeklyDarkwebCount)
        ? Math.max(0, Math.round(parsed.weeklyDarkwebCount))
        : 0,
    cbcCompanies: Array.isArray(parsed.cbcCompanies)
      ? parsed.cbcCompanies
          .filter((c: any) => c && typeof c.id === 'string' && typeof c.name === 'string')
          .slice(0, 5)
          .map((c: any) => ({
            ...c,
            washMonthKey: typeof c.washMonthKey === 'number' && Number.isFinite(c.washMonthKey) ? c.washMonthKey : 0,
            monthlyWashCount: typeof c.monthlyWashCount === 'number' && Number.isFinite(c.monthlyWashCount) ? Math.max(0, Math.round(c.monthlyWashCount)) : 0,
            lastAutoProcessMonthKey:
              typeof c.lastAutoProcessMonthKey === 'number' && Number.isFinite(c.lastAutoProcessMonthKey)
                ? c.lastAutoProcessMonthKey
                : 0,
          }))
      : [],
    leasedOffices: Array.isArray(parsed.leasedOffices)
      ? parsed.leasedOffices
          .filter((o: any) => o && typeof o.officeId === 'string')
          .slice(0, 5)
      : [],
    officeEmployees: Array.isArray(parsed.officeEmployees)
      ? parsed.officeEmployees
          .filter((e: any) => e && typeof e.id === 'string' && typeof e.officeId === 'string')
          .slice(0, 20)
      : [],
    unilagEnrollment: (() => {
      const ue = parsed.unilagEnrollment && typeof parsed.unilagEnrollment === 'object' ? parsed.unilagEnrollment : {};
      const validIds = new Set(['COMPUTER_SCIENCE', 'FINANCE', 'LAW', 'PILOT', 'DOCTOR']);
      return {
        activeDegreeId: validIds.has(ue.activeDegreeId) ? ue.activeDegreeId : null,
        progressByDegree: ue.progressByDegree && typeof ue.progressByDegree === 'object' ? ue.progressByDegree : {},
        completedDegrees: Array.isArray(ue.completedDegrees)
          ? Array.from(new Set(ue.completedDegrees.filter((d: unknown) => validIds.has(String(d)))))
          : [],
        activeCareerId: validIds.has(ue.activeCareerId) ? ue.activeCareerId : null,
        careerShiftsCompleted:
          typeof ue.careerShiftsCompleted === 'number' && Number.isFinite(ue.careerShiftsCompleted)
            ? Math.max(0, Math.round(ue.careerShiftsCompleted))
            : 0,
        lastCareerSalaryDay:
          typeof ue.lastCareerSalaryDay === 'number' && Number.isFinite(ue.lastCareerSalaryDay)
            ? Math.max(0, Math.round(ue.lastCareerSalaryDay))
            : 0,
      };
    })(),
    homeFurnitureLayout:
      parsed.homeFurnitureLayout && typeof parsed.homeFurnitureLayout === 'object'
        ? parsed.homeFurnitureLayout
        : {},
    phoneLeftAtHome: Boolean(parsed.phoneLeftAtHome),
    phoneChargingOnTable: Boolean(parsed.phoneChargingOnTable) && Boolean(parsed.phoneLeftAtHome),
    phoneTableKey: typeof parsed.phoneTableKey === 'string' ? parsed.phoneTableKey : null,
    phoneHealth: (() => {
      const ph = parsed.phoneHealth && typeof parsed.phoneHealth === 'object' ? parsed.phoneHealth : {};
      const clamp100 = (v: unknown) =>
        typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100;
      return {
        battery: clamp100(ph.battery),
        chargingPort: clamp100(ph.chargingPort),
        screen: clamp100(ph.screen),
      };
    })(),
    phoneIssues: (() => {
      const pi = parsed.phoneIssues && typeof parsed.phoneIssues === 'object' ? parsed.phoneIssues : {};
      return {
        battery: Boolean(pi.battery),
        chargingPort: Boolean(pi.chargingPort),
        screen: Boolean(pi.screen),
      };
    })(),
    phoneRepairTrained: Boolean(parsed.phoneRepairTrained),
    laptopRepairTrained: Boolean(parsed.laptopRepairTrained),
    phoneRepairTrainingCompleteDay: typeof parsed.phoneRepairTrainingCompleteDay === 'number' ? Math.max(0, parsed.phoneRepairTrainingCompleteDay) : 0,
    laptopRepairTrainingCompleteDay: typeof parsed.laptopRepairTrainingCompleteDay === 'number' ? Math.max(0, parsed.laptopRepairTrainingCompleteDay) : 0,
    sponsoredPhoneApps: Array.isArray(parsed.sponsoredPhoneApps) ? parsed.sponsoredPhoneApps.slice(0, 24) : [],
    pikpokFollowing: Array.isArray(parsed.pikpokFollowing) ? parsed.pikpokFollowing.filter((x: unknown): x is string => typeof x === 'string').slice(0, 100) : ['@lagos_vibes', '@ikoyi_drip'],
    pikpokPosts: Array.isArray(parsed.pikpokPosts) ? parsed.pikpokPosts.slice(0, 40) : [],
    phoneHotspotEnabled: Boolean(parsed.phoneHotspotEnabled),
    hotspotConnectedLaptop: Boolean(parsed.hotspotConnectedLaptop),
    hotspotConnectedTablet: Boolean(parsed.hotspotConnectedTablet),
    tabletOwned: Boolean(parsed.tabletOwned),
    tabletInBag: Boolean(parsed.tabletInBag) && Boolean(parsed.tabletOwned),
    unplacedHomeItems: Array.isArray(parsed.unplacedHomeItems)
      ? Array.from(
          new Set(
            parsed.unplacedHomeItems.filter((k: unknown): k is string => typeof k === 'string' && k.trim().length > 0)
          )
        )
      : [],
    homeBroadband: (() => {
      const hb = parsed.homeBroadband && typeof parsed.homeBroadband === 'object' ? parsed.homeBroadband : null;
      if (!hb || (hb.provider !== 'FIBER2' && hb.provider !== 'MOONLINK')) {
        return createDefaultHomeBroadband();
      }
      const cap =
        typeof hb.monthlyCapGb === 'number' && Number.isFinite(hb.monthlyCapGb)
          ? Math.max(10, Math.min(hb.provider === 'MOONLINK' ? 500 : 250, Math.round(hb.monthlyCapGb)))
          : hb.provider === 'MOONLINK'
            ? 500
            : 250;
      return {
        provider: hb.provider,
        installedDay: typeof hb.installedDay === 'number' && Number.isFinite(hb.installedDay) ? Math.max(1, Math.round(hb.installedDay)) : 1,
        expiresDay: typeof hb.expiresDay === 'number' && Number.isFinite(hb.expiresDay) ? Math.max(1, Math.round(hb.expiresDay)) : 31,
        remainingGb: typeof hb.remainingGb === 'number' && Number.isFinite(hb.remainingGb) ? Math.max(0, Math.min(cap, Number(hb.remainingGb.toFixed(5)))) : cap,
        monthlyCapGb: cap,
        routerLocation: hb.provider === 'MOONLINK' ? 'ROOF' : 'ENTRANCE',
      };
    })(),
    qcashState: (() => {
      const def = createDefaultQcashState();
      const rawQ = parsed.qcashState && typeof parsed.qcashState === 'object' ? parsed.qcashState : null;
      if (!rawQ) return def;
      const tier = typeof rawQ.unlockedTier === 'number' && rawQ.unlockedTier >= 1 && rawQ.unlockedTier <= 6 ? (Math.round(rawQ.unlockedTier) as 1 | 2 | 3 | 4 | 5 | 6) : 1;
      const rawLoan = rawQ.activeLoan && typeof rawQ.activeLoan === 'object' ? rawQ.activeLoan : null;
      const loanTier = rawLoan && typeof rawLoan.tier === 'number' && rawLoan.tier >= 1 && rawLoan.tier <= 6 ? (Math.round(rawLoan.tier) as 1 | 2 | 3 | 4 | 5 | 6) : 1;
      return {
        verifiedNumber: typeof rawQ.verifiedNumber === 'string' && rawQ.verifiedNumber.trim() ? rawQ.verifiedNumber : null,
        unlockedTier: tier,
        completedRepayments: typeof rawQ.completedRepayments === 'number' && Number.isFinite(rawQ.completedRepayments) ? Math.max(0, Math.round(rawQ.completedRepayments)) : 0,
        creditFrozen: Boolean(rawQ.creditFrozen),
        defaultCount: typeof rawQ.defaultCount === 'number' && Number.isFinite(rawQ.defaultCount) ? Math.max(0, Math.round(rawQ.defaultCount)) : 0,
        loanMonthKey: typeof rawQ.loanMonthKey === 'number' && Number.isFinite(rawQ.loanMonthKey) ? Math.max(0, Math.round(rawQ.loanMonthKey)) : 0,
        monthlyLoansTaken: typeof rawQ.monthlyLoansTaken === 'number' && Number.isFinite(rawQ.monthlyLoansTaken) ? Math.max(0, Math.round(rawQ.monthlyLoansTaken)) : 0,
        activeLoan: rawLoan
          ? {
              tier: loanTier,
              principalNaira: Math.max(0, Math.round(Number(rawLoan.principalNaira || 0))),
              interestNaira: Math.max(0, Math.round(Number(rawLoan.interestNaira || 0))),
              totalDueNaira: Math.max(0, Math.round(Number(rawLoan.totalDueNaira || 0))),
              paidNaira: Math.max(0, Math.round(Number(rawLoan.paidNaira || 0))),
              borrowedDay: Math.max(1, Math.round(Number(rawLoan.borrowedDay || 1))),
              dueDay: Math.max(2, Math.round(Number(rawLoan.dueDay || 8))),
              latePenaltyAppliedDays: Math.max(0, Math.round(Number(rawLoan.latePenaltyAppliedDays || 0))),
              overdueShameSent: Boolean(rawLoan.overdueShameSent),
            }
          : null,
      };
    })(),
    directPhoneChats: Array.isArray(parsed.directPhoneChats)
      ? parsed.directPhoneChats
          .filter((c: any) => c && typeof c.text === 'string' && typeof c.peerPhone === 'string')
          .slice(-60)
      : [],
    hasCowryCard: Boolean(parsed.hasCowryCard),
    cowryCardBalanceNaira:
      typeof parsed.cowryCardBalanceNaira === 'number' && Number.isFinite(parsed.cowryCardBalanceNaira)
        ? Math.max(0, Math.round(parsed.cowryCardBalanceNaira))
        : 0,
    ...(() => {
      const normalizeContract = (c: any): HiredBusContract | null => {
        if (!c || typeof c !== 'object' || typeof c.vehicleId !== 'string') return null;
        return {
          vehicleId: c.vehicleId,
          vehicleName: typeof c.vehicleName === 'string' ? c.vehicleName : 'Vehicle',
          lesseeName: typeof c.lesseeName === 'string' ? c.lesseeName : 'Brother Tunde',
          lesseeRelation:
            c.lesseeRelation === 'FRIEND_OF_FRIEND' || c.lesseeRelation === 'PARK_DRIVER'
              ? c.lesseeRelation
              : 'FRIEND',
          weeklyRateNaira:
            typeof c.weeklyRateNaira === 'number' && Number.isFinite(c.weeklyRateNaira)
              ? Math.max(10000, Math.round(c.weeklyRateNaira))
              : 10000,
          startedDay: typeof c.startedDay === 'number' ? Math.max(1, Math.round(c.startedDay)) : 1,
          nextPayDay: typeof c.nextPayDay === 'number' ? Math.max(2, Math.round(c.nextPayDay)) : 8,
          totalEarnedNaira: typeof c.totalEarnedNaira === 'number' ? Math.max(0, Math.round(c.totalEarnedNaira)) : 0,
        };
      };
      const rawList: HiredBusContract[] = Array.isArray(parsed.hiredVehicles)
        ? (parsed.hiredVehicles.map(normalizeContract).filter(Boolean) as HiredBusContract[])
        : [];
      const legacy = normalizeContract(parsed.hiredOutBus);
      if (legacy && !rawList.some((c) => c.vehicleId === legacy.vehicleId)) {
        rawList.unshift(legacy);
      }
      const ownedSet = new Set(validOwnedVehicles.length > 0 ? validOwnedVehicles : DEFAULT_SAVE.ownedVehicles);
      const validContracts = rawList.filter((c) => ownedSet.has(c.vehicleId));
      return {
        hiredVehicles: validContracts,
        hiredOutBus: validContracts[0] || null,
      };
    })(),
    dailyTicketPaid: (() => {
      const safeDay =
        typeof parsed.dayNumber === 'number' && Number.isFinite(parsed.dayNumber) && parsed.dayNumber >= 1
          ? Math.round(parsed.dayNumber)
          : 1;
      const ticketDay =
        typeof parsed.dailyTicketPaidDay === 'number' && Number.isFinite(parsed.dailyTicketPaidDay)
          ? Math.round(parsed.dailyTicketPaidDay)
          : 0;
      return Boolean(parsed.dailyTicketPaid) && ticketDay === safeDay;
    })(),
    financeLogs: Array.isArray(parsed.financeLogs)
      ? parsed.financeLogs
          .filter((entry: any) => entry && typeof entry.title === 'string' && typeof entry.amount === 'number')
          .slice(0, 40)
          .map((entry: any, idx: number): FinanceLogEntry => ({
            id: typeof entry.id === 'string' && entry.id ? entry.id : `log-${idx}-${Date.now()}`,
            title: String(entry.title).slice(0, 90),
            amount: Math.max(0, Math.round(entry.amount)),
            kind: entry.kind === 'CREDIT' ? 'CREDIT' : 'DEBIT',
            time: typeof entry.time === 'string' && entry.time ? entry.time : '08:00 AM',
            dayNumber:
              typeof entry.dayNumber === 'number' && Number.isFinite(entry.dayNumber)
                ? Math.max(1, Math.round(entry.dayNumber))
                : 1,
            category: entry.category,
          }))
      : [],
    fuelStationPrices:
      parsed.fuelStationPrices && typeof parsed.fuelStationPrices === 'object'
        ? Object.fromEntries(
            Object.entries(parsed.fuelStationPrices)
              .filter(([, val]) => typeof val === 'number' && Number.isFinite(val) && val > 0)
              .map(([k, val]) => [k, Math.round(val as number)])
          )
        : {},
    nextFuelPriceChangeDay:
      typeof parsed.nextFuelPriceChangeDay === 'number' && Number.isFinite(parsed.nextFuelPriceChangeDay)
        ? Math.max(1, Math.round(parsed.nextFuelPriceChangeDay))
        : 2,
    civilRegistry: (() => {
      const cr = parsed.civilRegistry && typeof parsed.civilRegistry === 'object' ? parsed.civilRegistry : {};
      const normDoc = (rawDoc: any, forcePermanent: boolean): CivilRegistryDocument | null => {
        if (!rawDoc || typeof rawDoc !== 'object' || typeof rawDoc.idNumber !== 'string' || !rawDoc.idNumber) {
          return null;
        }
        const issuedDay =
          typeof rawDoc.issuedDay === 'number' && Number.isFinite(rawDoc.issuedDay)
            ? Math.max(1, Math.round(rawDoc.issuedDay))
            : 1;
        if (forcePermanent) {
          return {
            idNumber: rawDoc.idNumber.slice(0, 32),
            issuedDay,
            validityYears: null,
            expiresDay: null,
          };
        }
        const years: DocumentValidityYears =
          rawDoc.validityYears === 5 ? 5 : rawDoc.validityYears === 1 ? 1 : 3;
        const expiresDay =
          typeof rawDoc.expiresDay === 'number' && Number.isFinite(rawDoc.expiresDay)
            ? Math.max(issuedDay + 1, Math.round(rawDoc.expiresDay))
            : issuedDay + 365 * years;
        return {
          idNumber: rawDoc.idNumber.slice(0, 32),
          issuedDay,
          validityYears: years,
          expiresDay,
        };
      };
      return {
        birthCertificate: normDoc(cr.birthCertificate, true),
        nin: normDoc(cr.nin, true),
        driverLicense: normDoc(cr.driverLicense, false),
        internationalPassport: normDoc(cr.internationalPassport, false),
        islandWorkPass: normDoc(cr.islandWorkPass, false),
      };
    })(),
    activeDutyRole:
      parsed.activeDutyRole === 'POLICE' || parsed.activeDutyRole === 'LASTWA'
        ? parsed.activeDutyRole
        : 'NONE',
    purchasedDutyForms: Array.isArray(parsed.purchasedDutyForms)
      ? Array.from(
          new Set(
            parsed.purchasedDutyForms.filter((r: any) => r === 'POLICE' || r === 'LASTWA')
          )
        )
      : [],
    enrolledDutyRoles: Array.isArray(parsed.enrolledDutyRoles)
      ? Array.from(
          new Set(
            parsed.enrolledDutyRoles.filter((r: any) => r === 'POLICE' || r === 'LASTWA')
          )
        )
      : [],
    dutyCitationsIssued:
      typeof parsed.dutyCitationsIssued === 'number' && Number.isFinite(parsed.dutyCitationsIssued)
        ? Math.max(0, Math.round(parsed.dutyCitationsIssued))
        : 0,
    dutyLastTicketAt:
      typeof parsed.dutyLastTicketAt === 'number' && Number.isFinite(parsed.dutyLastTicketAt)
        ? Math.max(0, Math.round(parsed.dutyLastTicketAt))
        : 0,
    dutySalaryEarnedNaira:
      typeof parsed.dutySalaryEarnedNaira === 'number' && Number.isFinite(parsed.dutySalaryEarnedNaira)
        ? Math.max(0, Math.round(parsed.dutySalaryEarnedNaira))
        : 0,
    dutyDailyDayKey:
      typeof parsed.dutyDailyDayKey === 'number' && Number.isFinite(parsed.dutyDailyDayKey)
        ? Math.max(1, Math.round(parsed.dutyDailyDayKey))
        : 1,
    dutyDailyEarnedNaira:
      typeof parsed.dutyDailyEarnedNaira === 'number' && Number.isFinite(parsed.dutyDailyEarnedNaira)
        ? Math.max(0, Math.round(parsed.dutyDailyEarnedNaira))
        : 0,
    dutyDailyShiftsPlayed:
      typeof parsed.dutyDailyShiftsPlayed === 'number' && Number.isFinite(parsed.dutyDailyShiftsPlayed)
        ? Math.max(0, Math.round(parsed.dutyDailyShiftsPlayed))
        : 0,
    dutyRankXp: {
      POLICE:
        typeof parsed.dutyRankXp?.POLICE === 'number' && Number.isFinite(parsed.dutyRankXp.POLICE)
          ? Math.max(0, Math.floor(parsed.dutyRankXp.POLICE))
          : 0,
      LASTWA:
        typeof parsed.dutyRankXp?.LASTWA === 'number' && Number.isFinite(parsed.dutyRankXp.LASTWA)
          ? Math.max(0, Math.floor(parsed.dutyRankXp.LASTWA))
          : 0,
    },
    dutyLastSalaryPaidDay: {
      ...(typeof parsed.dutyLastSalaryPaidDay?.POLICE === 'number' && Number.isFinite(parsed.dutyLastSalaryPaidDay.POLICE)
        ? { POLICE: Math.max(1, Math.round(parsed.dutyLastSalaryPaidDay.POLICE)) }
        : {}),
      ...(typeof parsed.dutyLastSalaryPaidDay?.LASTWA === 'number' && Number.isFinite(parsed.dutyLastSalaryPaidDay.LASTWA)
        ? { LASTWA: Math.max(1, Math.round(parsed.dutyLastSalaryPaidDay.LASTWA)) }
        : {}),
    },
  };
}

const SLOTS_BACKUP_KEY = 'danfo_express_slots_backup_v2';
const SLOTS_CORRUPT_BACKUP_KEY = 'danfo_express_slots_corrupt_backup_v1';
const LOCKED_SLOTS_KEY = 'danfo_express_locked_slots_v1';
const IDB_VAULT_DB = 'danfo_express_save_vault_v1';
const IDB_VAULT_STORE = 'saves';
const IDB_VAULT_KEY = 'slots_v2';

export type LockedSlotsMap = Record<SaveSlotId, boolean>;

const EMPTY_SLOTS: SaveSlotsMap = { 1: null, 2: null, 3: null };
const DEFAULT_LOCKED_SLOTS: LockedSlotsMap = { 1: false, 2: false, 3: false };

function hasAnySaveSlot(map: SaveSlotsMap | null | undefined): boolean {
  if (!map) return false;
  return Boolean(map[1] || map[2] || map[3]);
}

function countSaveSlots(map: SaveSlotsMap | null | undefined): number {
  if (!map) return 0;
  return (map[1] ? 1 : 0) + (map[2] ? 1 : 0) + (map[3] ? 1 : 0);
}

function normalizeSlotsObject(parsed: any): SaveSlotsMap {
  const result: SaveSlotsMap = { 1: null, 2: null, 3: null };
  if (!parsed || typeof parsed !== 'object') return result;

  // Support both { 1: save, 2: save, 3: save } and { slots: { ... } } export envelopes
  const source = parsed.slots && typeof parsed.slots === 'object' ? parsed.slots : parsed;
  ([1, 2, 3] as SaveSlotId[]).forEach((sid) => {
    const candidate = source[sid] ?? source[String(sid)];
    if (!candidate || typeof candidate !== 'object') return;
    try {
      result[sid] = normalizeSave(candidate);
    } catch (slotErr) {
      console.error(`Failed to normalize save slot ${sid}`, slotErr);
    }
  });
  return result;
}

function tryParseSlotsFromRaw(raw: string | null): SaveSlotsMap | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    // Handle single legacy save object (no 1/2/3 keys)
    if (
      !parsed[1] && !parsed['1'] &&
      !parsed[2] && !parsed['2'] &&
      !parsed[3] && !parsed['3'] &&
      !parsed.slots &&
      (typeof parsed.playerName === 'string' || typeof parsed.walletNaira === 'number' || typeof parsed.dayNumber === 'number')
    ) {
      const migrated: SaveSlotsMap = { 1: normalizeSave(parsed), 2: null, 3: null };
      return hasAnySaveSlot(migrated) ? migrated : null;
    }

    const normalized = normalizeSlotsObject(parsed);
    return hasAnySaveSlot(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function readLockedSlots(): LockedSlotsMap {
  try {
    const raw = localStorage.getItem(LOCKED_SLOTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          1: Boolean(parsed[1] ?? parsed['1']),
          2: Boolean(parsed[2] ?? parsed['2']),
          3: Boolean(parsed[3] ?? parsed['3']),
        };
      }
    }
  } catch {}
  return { ...DEFAULT_LOCKED_SLOTS };
}

function persistLockedSlots(locked: LockedSlotsMap) {
  try {
    localStorage.setItem(LOCKED_SLOTS_KEY, JSON.stringify(locked));
  } catch {}
}

function openVaultDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_VAULT_DB, 1);
      req.onupgradeneeded = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_VAULT_STORE)) {
            db.createObjectStore(IDB_VAULT_STORE);
          }
        } catch {}
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeSlotsToIdbVault(nextSlots: SaveSlotsMap, locked?: LockedSlotsMap): Promise<void> {
  if (!hasAnySaveSlot(nextSlots)) return;
  const db = await openVaultDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_VAULT_STORE, 'readwrite');
      const store = tx.objectStore(IDB_VAULT_STORE);
      store.put(
        {
          version: 2,
          savedAt: new Date().toISOString(),
          slots: nextSlots,
          lockedSlots: locked ?? readLockedSlots(),
        },
        IDB_VAULT_KEY
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
  } finally {
    try {
      db.close();
    } catch {}
  }
}

async function readSlotsFromIdbVault(): Promise<{ slots: SaveSlotsMap; lockedSlots?: LockedSlotsMap } | null> {
  const db = await openVaultDb();
  if (!db) return null;
  try {
    const payload = await new Promise<any>((resolve) => {
      const tx = db.transaction(IDB_VAULT_STORE, 'readonly');
      const store = tx.objectStore(IDB_VAULT_STORE);
      const req = store.get(IDB_VAULT_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
    if (!payload) return null;
    const rawSlots = payload.slots ?? payload;
    const normalized = normalizeSlotsObject(rawSlots);
    if (!hasAnySaveSlot(normalized)) return null;
    const locked =
      payload.lockedSlots && typeof payload.lockedSlots === 'object'
        ? {
            1: Boolean(payload.lockedSlots[1] ?? payload.lockedSlots['1']),
            2: Boolean(payload.lockedSlots[2] ?? payload.lockedSlots['2']),
            3: Boolean(payload.lockedSlots[3] ?? payload.lockedSlots['3']),
          }
        : undefined;
    return { slots: normalized, lockedSlots: locked };
  } catch {
    return null;
  } finally {
    try {
      db.close();
    } catch {}
  }
}

function quarantineRawSlots(raw: string) {
  try {
    if (raw && raw.trim().length > 2) {
      localStorage.setItem(SLOTS_CORRUPT_BACKUP_KEY, raw);
    }
  } catch {}
}

function readInitialSlots(): SaveSlotsMap {
  try {
    const rawSlots = localStorage.getItem(SLOTS_KEY);
    if (rawSlots) {
      const parsedPrimary = tryParseSlotsFromRaw(rawSlots);
      if (parsedPrimary) {
        return parsedPrimary;
      }
      // Preserve raw unreadable data before trying backups — never silently wipe it
      quarantineRawSlots(rawSlots);
    }

    // Attempt recovery from rolling backup snapshot
    const rawBackup = localStorage.getItem(SLOTS_BACKUP_KEY);
    const parsedBackup = tryParseSlotsFromRaw(rawBackup);
    if (parsedBackup) {
      try {
        localStorage.setItem(SLOTS_KEY, JSON.stringify(parsedBackup));
      } catch {}
      return parsedBackup;
    }

    // Attempt migration/recovery from legacy single-slot save
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const legacySlots = tryParseSlotsFromRaw(legacyRaw);
      if (legacySlots) {
        try {
          localStorage.setItem(SLOTS_KEY, JSON.stringify(legacySlots));
        } catch {}
        return legacySlots;
      }
    }
  } catch (e) {
    console.error('Failed to read save slots', e);
  }
  return { ...EMPTY_SLOTS };
}

export interface NewGameSlotPayload {
  playerName: string;
  playerGender: 'MALE' | 'FEMALE';
  selectedBusId: BusModelId;
  busColorHex: string;
  busStripeColorHex: string;
  drivingControlMode: DrivingControlMode;
  starterUpgrade?: keyof BusUpgrades | null;
}

function pruneSlotsForQuota(nextSlots: SaveSlotsMap): SaveSlotsMap {
  const pruned: SaveSlotsMap = { 1: null, 2: null, 3: null };
  ([1, 2, 3] as SaveSlotId[]).forEach((sid) => {
    const s = nextSlots[sid];
    if (!s) return;
    pruned[sid] = {
      ...s,
      financeLogs: (s.financeLogs || []).slice(0, 15),
      readMessageIds: (s.readMessageIds || []).slice(-25),
      npcDealershipPurchases: (s.npcDealershipPurchases || []).slice(0, 10),
    };
  });
  return pruned;
}

let lastSerializedSlotsCache = '';

function persistSlotsNow(
  nextSlots: SaveSlotsMap,
  options?: { allowEmptyWrite?: boolean; lockedSlots?: LockedSlotsMap }
) {
  const hasAny = hasAnySaveSlot(nextSlots);

  // CRITICAL SAFETY GUARD: Never let a passive flush/unmount overwrite saved slots with an empty object.
  if (!hasAny && !options?.allowEmptyWrite) {
    return;
  }

  let serialized = '';
  try {
    serialized = JSON.stringify(nextSlots);
    if (serialized === lastSerializedSlotsCache && !options?.allowEmptyWrite) {
      return;
    }
    localStorage.setItem(SLOTS_KEY, serialized);
    if (hasAny) {
      localStorage.setItem(SLOTS_BACKUP_KEY, serialized);
    }
    lastSerializedSlotsCache = serialized;
  } catch {
    // Attempt bounded recovery on QuotaExceededError by pruning oldest log bloat
    try {
      const pruned = pruneSlotsForQuota(nextSlots);
      serialized = JSON.stringify(pruned);
      localStorage.setItem(SLOTS_KEY, serialized);
      if (hasAny) {
        try {
          localStorage.setItem(SLOTS_BACKUP_KEY, serialized);
        } catch {}
      }
      lastSerializedSlotsCache = serialized;
    } catch (e) {
      console.error('Failed to persist save slots even after pruning', e);
    }
  }

  if (hasAny) {
    void writeSlotsToIdbVault(nextSlots, options?.lockedSlots);
  }
}

export function useGameSave() {
  const [slots, setSlots] = useState<SaveSlotsMap>(() => readInitialSlots());
  const [lockedSlots, setLockedSlots] = useState<LockedSlotsMap>(() => readLockedSlots());
  const [activeSlotId, setActiveSlotId] = useState<SaveSlotId | null>(() => {
    try {
      const raw = sessionStorage.getItem('lagos_active_slot_id');
      const parsed = raw ? Number(raw) : NaN;
      if (parsed === 1 || parsed === 2 || parsed === 3) {
        const currentSlots = readInitialSlots();
        if (currentSlots[parsed]) return parsed;
      }
    } catch {}
    return null;
  });
  const slotsRef = useRef<SaveSlotsMap>(slots);
  slotsRef.current = slots;
  const lockedSlotsRef = useRef<LockedSlotsMap>(lockedSlots);
  lockedSlotsRef.current = lockedSlots;
  const persistTimerRef = useRef<number | null>(null);

  const cancelScheduledPersist = useCallback(() => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
  }, []);

  const schedulePersist = useCallback(() => {
    if (persistTimerRef.current !== null) return;
    persistTimerRef.current = window.setTimeout(() => {
      persistTimerRef.current = null;
      const runFlush = () =>
        persistSlotsNow(slotsRef.current, { lockedSlots: lockedSlotsRef.current });
      const ric = (window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      }).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(runFlush, { timeout: 1000 });
      } else {
        runFlush();
      }
    }, 2500);
  }, []);

  // Ask browser/iOS Safari for persistent storage and auto-restore from IndexedDB vault if localStorage was wiped
  useEffect(() => {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(() => {});
      }
    } catch {}

    let cancelled = false;
    if (!hasAnySaveSlot(slotsRef.current)) {
      readSlotsFromIdbVault()
        .then((vault) => {
          if (cancelled || !vault || !hasAnySaveSlot(vault.slots)) return;
          if (!hasAnySaveSlot(slotsRef.current)) {
            slotsRef.current = vault.slots;
            setSlots(vault.slots);
            if (vault.lockedSlots) {
              lockedSlotsRef.current = vault.lockedSlots;
              setLockedSlots(vault.lockedSlots);
              persistLockedSlots(vault.lockedSlots);
            }
            persistSlotsNow(vault.slots, { lockedSlots: vault.lockedSlots ?? lockedSlotsRef.current });
          }
        })
        .catch(() => {});
    } else {
      // Ensure existing localStorage saves are mirrored into IndexedDB immediately on boot
      void writeSlotsToIdbVault(slotsRef.current, lockedSlotsRef.current);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const flushNow = () => {
      cancelScheduledPersist();
      persistSlotsNow(slotsRef.current, { lockedSlots: lockedSlotsRef.current });
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      flushNow();
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [cancelScheduledPersist]);

  const saveData: SaveData = (activeSlotId && slots[activeSlotId]) || DEFAULT_SAVE;

  const updateSave = useCallback(
    (updates: Partial<SaveData>) => {
      if (updates.graphicsQuality && isValidGraphicsQuality(updates.graphicsQuality)) {
        setStoredGraphicsQuality(updates.graphicsQuality);
      }
      if (!activeSlotId) return;
      const current = slotsRef.current[activeSlotId] || DEFAULT_SAVE;
      const nextSave = normalizeSave({
        ...current,
        ...updates,
        lastPlayedAt: new Date().toISOString(),
      });
      if (nextSave.walletNaira > 10_000_000) {
        const excessCash = nextSave.walletNaira - 10_000_000;
        nextSave.walletNaira = 10_000_000;
        nextSave.bankBalanceNaira = (nextSave.bankBalanceNaira || 0) + excessCash;
      }
      const nextSlots: SaveSlotsMap = {
        ...slotsRef.current,
        [activeSlotId]: nextSave,
      };
      slotsRef.current = nextSlots;
      setSlots(nextSlots);
      schedulePersist();
    },
    [activeSlotId, schedulePersist]
  );

  const toggleSlotLock = useCallback((slotId: SaveSlotId): boolean => {
    const nextVal = !lockedSlotsRef.current[slotId];
    const nextLocked: LockedSlotsMap = {
      ...lockedSlotsRef.current,
      [slotId]: nextVal,
    };
    lockedSlotsRef.current = nextLocked;
    setLockedSlots(nextLocked);
    persistLockedSlots(nextLocked);
    if (hasAnySaveSlot(slotsRef.current)) {
      void writeSlotsToIdbVault(slotsRef.current, nextLocked);
    }
    return nextVal;
  }, []);

  const loadSlot = useCallback(
    (slotId: SaveSlotId): SaveData | null => {
      const target = slotsRef.current[slotId] ?? readInitialSlots()[slotId];
      if (!target) return null;
      const normalized = normalizeSave(target);
      const nextSlots: SaveSlotsMap = {
        ...slotsRef.current,
        [slotId]: { ...normalized, lastPlayedAt: new Date().toISOString() },
      };
      slotsRef.current = nextSlots;
      cancelScheduledPersist();
      persistSlotsNow(nextSlots, { lockedSlots: lockedSlotsRef.current });
      try {
        sessionStorage.setItem('lagos_active_slot_id', String(slotId));
      } catch {}
      setActiveSlotId(slotId);
      setSlots(nextSlots);
      return normalized;
    },
    [cancelScheduledPersist]
  );

  const startNewSlot = useCallback(
    (slotId: SaveSlotId, payload: NewGameSlotPayload): SaveData => {
      // Refuse to overwrite an existing locked slot
      if (slotsRef.current[slotId] && lockedSlotsRef.current[slotId]) {
        return slotsRef.current[slotId]!;
      }

      const upgrades: BusUpgrades = { ...DEFAULT_UPGRADES };
      if (payload.starterUpgrade) {
        upgrades[payload.starterUpgrade] = true;
      }

      const allowedStarter: BusModelId = 'KEKE_NAPEP';

      const freshSave: SaveData = normalizeSave({
        ...DEFAULT_SAVE,
        walletNaira: 5000,
        bankBalanceNaira: 0,
        streetCred: 0,
        repairKits: 0,
        dayNumber: 1,
        needsEndOfDayDeposit: false,
        playerName: payload.playerName.trim() || 'Driver',
        playerGender: payload.playerGender,
        ownedVehicles: [allowedStarter],
        selectedBusId: allowedStarter,
        busColorHex: '#facc15',
        busStripeColorHex: payload.busStripeColorHex || '#111317',
        busUpgrades: upgrades,
        drivingControlMode: 'BUTTONS',
        totalShiftsCompleted: 0,
        homeTierIndex: 0,
        ownedFurniture: [],
        worldMinutes: 480,
        busDurability: 100,
        danfoOfferUnlocked: false,
        danfoDealAccepted: false,
        danfoLoanBalanceNaira: 0,
        danfoWeeklyInstallmentNaira: 50000,
        danfoNextPaymentDay: 0,
        danfoWeeksPaid: 0,
        danfoPaidOff: false,
        storyIntroCompleted: false,
        tutorialDriveCompleted: false,
        jerrycans: [],
        ownedOutfitIds: ['lagos_hustler'],
        equippedOutfitId: 'lagos_hustler',
        nepaBillDue: 4500,
        nepaUnpaidMonths: 1,
        nepaDisconnected: false,
        nepaReconnectFeeDue: 0,
        rentDue: 10000,
        nextNepaDueDay: 1,
        nextRentDueDay: 1,
        lastRentInterestDay: 1,
        rentInterestTotalNaira: 0,
        graphicsQuality: getStoredGraphicsQuality(),
        phoneNumber7Digit: generateUniqueLagosPhoneNumber(),
        mobileCarrierId: 'NTM',
        mobileDataMb: 180,
        firstPrepaidPromoClaimed: false,
        downloadedPhoneApps: [],
        homeBroadband: createDefaultHomeBroadband(),
        qcashState: createDefaultQcashState(),
        directPhoneChats: [],
        hasCowryCard: false,
        cowryCardBalanceNaira: 0,
        lastPlayedAt: new Date().toISOString(),
      });

      const nextSlots: SaveSlotsMap = {
        ...slotsRef.current,
        [slotId]: freshSave,
      };
      slotsRef.current = nextSlots;
      cancelScheduledPersist();
      persistSlotsNow(nextSlots, { lockedSlots: lockedSlotsRef.current });
      try {
        sessionStorage.setItem('lagos_active_slot_id', String(slotId));
      } catch {}
      setSlots(nextSlots);
      setActiveSlotId(slotId);
      return freshSave;
    },
    [cancelScheduledPersist]
  );

  const deleteSlot = useCallback(
    (slotId: SaveSlotId): boolean => {
      // Protect locked slots from deletion
      if (lockedSlotsRef.current[slotId]) {
        return false;
      }
      const nextSlots: SaveSlotsMap = {
        ...slotsRef.current,
        [slotId]: null,
      };
      slotsRef.current = nextSlots;
      cancelScheduledPersist();
      persistSlotsNow(nextSlots, {
        allowEmptyWrite: true,
        lockedSlots: lockedSlotsRef.current,
      });
      setSlots(nextSlots);
      if (activeSlotId === slotId) {
        try {
          sessionStorage.removeItem('lagos_active_slot_id');
        } catch {}
        setActiveSlotId(null);
      }
      return true;
    },
    [activeSlotId, cancelScheduledPersist]
  );

  const exitToSlotMenu = useCallback(() => {
    cancelScheduledPersist();
    persistSlotsNow(slotsRef.current, { lockedSlots: lockedSlotsRef.current });
    try {
      sessionStorage.removeItem('lagos_active_slot_id');
    } catch {}
    setActiveSlotId(null);
  }, [cancelScheduledPersist]);

  const wipeSave = useCallback((): boolean => {
    if (!activeSlotId) return false;
    if (lockedSlotsRef.current[activeSlotId]) {
      return false;
    }
    const nextSlots: SaveSlotsMap = {
      ...slotsRef.current,
      [activeSlotId]: null,
    };
    slotsRef.current = nextSlots;
    cancelScheduledPersist();
    persistSlotsNow(nextSlots, {
      allowEmptyWrite: true,
      lockedSlots: lockedSlotsRef.current,
    });
    try {
      sessionStorage.removeItem('lagos_active_slot_id');
    } catch {}
    setSlots(nextSlots);
    setActiveSlotId(null);
    return true;
  }, [activeSlotId, cancelScheduledPersist]);

  const exportSavesJson = useCallback((): string => {
    cancelScheduledPersist();
    persistSlotsNow(slotsRef.current, { lockedSlots: lockedSlotsRef.current });
    return JSON.stringify(
      {
        app: 'LagosExpress',
        version: 2,
        exportedAt: new Date().toISOString(),
        lockedSlots: lockedSlotsRef.current,
        slots: slotsRef.current,
      },
      null,
      2
    );
  }, [cancelScheduledPersist]);

  const importSavesJson = useCallback(
    (rawJson: string): { ok: boolean; restoredCount: number; skippedLocked: number; error?: string } => {
      const parsedSlots = tryParseSlotsFromRaw(rawJson);
      if (!parsedSlots) {
        return {
          ok: false,
          restoredCount: 0,
          skippedLocked: 0,
          error: 'No valid Lagos Express save data found in that file.',
        };
      }

      let restoredCount = 0;
      let skippedLocked = 0;
      const merged: SaveSlotsMap = { ...slotsRef.current };
      ([1, 2, 3] as SaveSlotId[]).forEach((sid) => {
        const incoming = parsedSlots[sid];
        if (!incoming) return;
        if (merged[sid] && lockedSlotsRef.current[sid]) {
          skippedLocked += 1;
          return;
        }
        merged[sid] = incoming;
        restoredCount += 1;
      });

      if (restoredCount === 0 && skippedLocked > 0) {
        return {
          ok: false,
          restoredCount: 0,
          skippedLocked,
          error: 'Unlock the occupied slot(s) first before importing over them.',
        };
      }

      slotsRef.current = merged;
      setSlots(merged);
      cancelScheduledPersist();
      persistSlotsNow(merged, { lockedSlots: lockedSlotsRef.current });
      return { ok: true, restoredCount, skippedLocked };
    },
    [cancelScheduledPersist]
  );

  const restoreFromVault = useCallback(async (): Promise<{
    ok: boolean;
    restoredCount: number;
    source?: string;
    message: string;
  }> => {
    const candidates: Array<{ label: string; map: SaveSlotsMap | null }> = [];
    try {
      candidates.push({
        label: 'Primary Save',
        map: tryParseSlotsFromRaw(localStorage.getItem(SLOTS_KEY)),
      });
      candidates.push({
        label: 'Local Backup',
        map: tryParseSlotsFromRaw(localStorage.getItem(SLOTS_BACKUP_KEY)),
      });
      candidates.push({
        label: 'Quarantined Recovery Copy',
        map: tryParseSlotsFromRaw(localStorage.getItem(SLOTS_CORRUPT_BACKUP_KEY)),
      });
      candidates.push({
        label: 'Legacy v1 Save',
        map: tryParseSlotsFromRaw(localStorage.getItem(LEGACY_SAVE_KEY)),
      });
    } catch {}

    try {
      const vault = await readSlotsFromIdbVault();
      if (vault) {
        candidates.push({ label: 'Browser Vault (IndexedDB)', map: vault.slots });
      }
    } catch {}

    const best = candidates.find((c) => hasAnySaveSlot(c.map));
    if (!best || !best.map) {
      return {
        ok: false,
        restoredCount: 0,
        message: 'No backup found on this browser/URL. If you saved on a different link or exported a JSON file, use Import Backup.',
      };
    }

    let restoredCount = 0;
    const merged: SaveSlotsMap = { ...slotsRef.current };
    ([1, 2, 3] as SaveSlotId[]).forEach((sid) => {
      if (!merged[sid] && best.map![sid]) {
        merged[sid] = best.map![sid];
        restoredCount += 1;
      }
    });

    if (restoredCount === 0) {
      return {
        ok: true,
        restoredCount: countSaveSlots(merged),
        source: best.label,
        message: `All recoverable slots from ${best.label} are already loaded.`,
      };
    }

    slotsRef.current = merged;
    setSlots(merged);
    cancelScheduledPersist();
    persistSlotsNow(merged, { lockedSlots: lockedSlotsRef.current });
    return {
      ok: true,
      restoredCount,
      source: best.label,
      message: `Recovered ${restoredCount} slot${restoredCount > 1 ? 's' : ''} from ${best.label}!`,
    };
  }, [cancelScheduledPersist]);

  return {
    slots,
    lockedSlots,
    activeSlotId,
    saveData,
    updateSave,
    toggleSlotLock,
    loadSlot,
    startNewSlot,
    deleteSlot,
    exitToSlotMenu,
    wipeSave,
    exportSavesJson,
    importSavesJson,
    restoreFromVault,
  };
}

