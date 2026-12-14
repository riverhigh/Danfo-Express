import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  GameState,
  PhoneMessage,
  InventoryItem,
  FinanceLogEntry,
  BusModelId,
  HiredBusContract,
  VehicleMaintenanceState,
  DrugItemId,
  ImportOrderRecord,
  BookedHotelRecord,
  LagosHotelSpec,
  OutDriveTier,
  OwnedBusinessRecord,
  RentedCommercialProperty,
  CrimePathChoice,
  SupplierErrandState,
  SupplierDropPin,
  DarkwebCustomerOrder,
  HiredStreetDealer,
  CivilRegistryState,
  ActiveNamedNpcTask,
  PowerBandId,
  HomePowerSummary,
  SolarBatteryChemistry,
  OwnedPropertyRecord,
  ApartmentUnitType,
  HouseTierId,
  WireIntroStatus,
  LaptopPrivacyTier,
  NaijaVestPortfolio,
  MarketAssetId,
  StockSymbol,
  CryptoSymbol,
  OshodiCourierRunState,
  WireColePayoutTicket,
  RamazonShipmentRecord,
  RamazonItemId,
  RamazonBuyerHubId,
  HomeStorageBox,
  AlabaGoodsId,
  AlabaWholesaleHubId,
  ExportPayoutTicket,
  CbcBusinessCategory,
  CbcCompanyRecord,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  UnilagDegreeId,
  UnilagEnrollmentState,
  ImportedResaleVehicleUnit,
  InsiderStockTip,
  PhoneHardwareHealth,
  PhoneHardwareIssues,
  PortStoredVehicle,
  AccidentRepairTask,
  OwnedExportBusinessRecord,
  IslandDealershipState,
  BusinessWeeklyAdCampaign,
  BusinessAdTargetType,
  BusinessTaxYearRecord,
  OwnedFreightShip,
  FreightVoyageOrder,
  BusinessGeneratorState,
  PumpDeliveryRecord,
  PumpDeliveryUnit,
  PumpFuelKind,
  PumpTargetKind,
  RikanoTankCapacityLiters,
} from '../types/game';
import { getHotelPowerSpec } from './HotelShortLet2D';
import { PHONE_MESSAGE_EXPIRY_DAYS } from '../game/economyData';
import {
  NAIJAVEST_STOCKS,
  NAIJAVEST_CRYPTO,
  ALL_MARKET_ASSETS,
  createDefaultNaijaVestPortfolio,
  KUSH_BULK_BUY_PRICE_NGN,
  KUSH_MIN_BULK_GRAMS,
  OSHODI_COURIER_COOLDOWN_DAYS,
  OSHODI_COURIER_PAYOUT_MAX_NGN,
  OSHODI_COURIER_PAYOUT_MIN_NGN,
} from '../game/naijaVestAndUnderground';
import { MyBizAppView } from './MyBizAppView';
import { JoppermannAppView } from './JoppermannAppView';
import { PumpAppView } from './PumpAppView';
import { formatGameDate } from '../hooks/useGameSave';
import {
  BUS_PRESETS,
  CHOWDECK_MENU,
  DEFAULT_JUNCTIONS,
  POWER_BAND_CONFIGS,
  SOLAR_PACKAGE_SPECS,
  PORTABLE_SOLAR_GEN_PRICE,
  HOME_GENERATOR_MODELS,
  HomeGeneratorModelId,
  REPAIR_KIT_ITEM_ID,
  computeHomePowerSummary,
  SOLAR_BATTERY_SPECS,
  MAX_SOLAR_BATTERIES,
  APARTMENTS_2004_UNITS,
  HOUSE_TIERS,
  PLAYER_HOUSE_LOCATIONS,
  getParkingSlotsForHouse,
  POWER_BANK_PRICE,
  RIKANO_HOME_250_TANK_OPTIONS,
  getHomeGeneratorPrice,
  getGeneratorServiceCost,
  computeRikanoServiceStatus,
  getSolarTierFromPackageId,
  getDistrictNepaBand,
  formatBackupDuration,
} from '../game/config';
import { BAG_MAX_ITEMS, getBagTotalItems } from '../game/storageSystem';
import { stampCookedFoodFields } from '../game/cookingData';
import { soundEngine } from '../audio/soundEngine';
import { useDanfoStore } from '../game/store/useDanfoStore';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import { BillboardAdminModal } from './BillboardAdminModal';
import type { MultiplayerCompetitionMode } from '../types/multiplayer';
import {
  CURATED_LAGOS_GIST,
  getTundaCategoryStyles,
  formatCompactCount,
  TundaPost,
} from '../game/tundaFeed';
import { NAMED_MAP_NPCS, NamedMapNpc } from '../game/npcData';
import {
  DEALERSHIP_VEHICLES,
  DEALERSHIP_VEHICLE_MAP,
  getVehicleWeeklyRentalRate,
  getOutDriveEligibility,
  computeOutDriveTripFare,
  computeRiderOutDriveFare,
  generateOutDriveProRideOffers,
  getLagosLotZone,
  OutDriveProOffer,
  getVehicleTankCapacityLiters,
  getVehicleTankCapacityGallons,
  litersToGallons,
  AC_COMPRESSOR_FAIL_THRESHOLD,
  getAcCompressorReplacementPrice,
  isElectricVehicleId,
  computeVehicleResaleValuation,
} from '../game/dealershipData';
import {
  DRUG_CATALOG,
  DRUG_MAP,
  IMPORT_GOODS_PACKAGES,
  LAGOS_HOTELS,
  REPAIR_PART_MAP,
  STREET_DEALER_CANDIDATES,
  StreetDealerCandidate,
  UNILAG_DEGREE_MAP,
  OFFICE_SPACES_FOR_RENT,
  AHMEDA_KINGPIN_INFO,
  PHONE_ROOT_COST_NAIRA,
  INSIDER_STOCK_TIP_COST_NAIRA,
  DARKWEB_ILLEGAL_DEALS,
  DRUG_BUYER_HOTSPOTS,
  getRareBnbBillingMode,
  AUTO_PART_IMPORT_CATALOG,
  AUTO_PART_IMPORT_MAP,
  IMPORT_LICENSE_CONFIG,
  getImportOrderPricing,
} from '../game/economyData';
import { 
  X, 
  ArrowLeft, 
  ChevronLeft,
  ChevronRight,
  ArrowLeftRight,
  RotateCcw,
  Briefcase, 
  MessageSquare, 
  Building2, 
  Car, 
  Utensils, 
  HelpCircle, 
  Zap, 
  Wifi, 
  Battery, 
  CheckCircle2, 
  Home, 
  AlertTriangle,
  Send,
  GraduationCap,
  Sun,
  Lock,
  RotateCw,
  ExternalLink,
  Megaphone,
  Heart,
  Share2,
  MessageCircle,
  Truck,
  Fuel,
  Wrench,
  Trophy,
  Users,
  Radio,
  Flag,
  Coins,
  Server,
  MapPin,
  Swords,
  Hand,
  LogOut,
  Sparkles,
  BookUser,
  Navigation,
  Search,
  Ship,
  Hotel,
  Flame,
  Snowflake,
  Waves,
  Package,
  Download,
  KeyRound,
  Gauge,
  Activity,
  Thermometer,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Bitcoin,
  Phone,
  Store,
  Settings,
  HandCoins,
  Map as MapIcon,
  Signal,
  ShoppingBag,
  Play,
  Pause,
  Film,
  Laptop,
  Tablet,
  UserCheck,
} from 'lucide-react';
import {
  DownloadableAppId,
  MobileCarrierId,
  HomeBroadbandProvider,
  HomeBroadbandState,
  QcashState,
  DirectPhoneChatMessage,
  AppMarketItem,
  APP_MARKET_CATALOG,
  DATA_BURN_RATES_MB,
  MOBILE_CARRIERS,
  getCarrierSignalAtPlace,
  isHomeBroadbandActive,
  createDefaultHomeBroadband,
  createDefaultQcashState,
} from '../game/digitalEcosystem';
import {
  AppMarketView,
  DialerKeypadView,
  DataSettingsView,
  NoDataPromptBanner,
  QcashAppView,
  formatMbCompact,
} from './PhoneEcosystemApps';
import { RamazonStoreView } from './RamazonAndPayoutViews';
import { PhonePlugMiniGame } from './PhonePlugMiniGame';

interface DanfoLoanPhoneState {
  unlocked?: boolean;
  accepted?: boolean;
  balanceNaira: number;
  installmentNaira: number;
  nextPayDay: number;
  weeksPaid: number;
  paidOff?: boolean;
  currentDay: number;
}

interface PhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  addFeedMessage: (msg: string) => void;
  onStartShift?: () => void;
  onUpdateBalances?: (newWallet: number, newBank: number, logMessage: string) => void;
  onPayMonthlyBill?: (billType: 'NEPA' | 'RENT', amountNaira: number) => boolean;
  onMarkSolarNepaPaid?: () => void;
  onAppendFinanceLog?: (
    entry: Omit<FinanceLogEntry, 'id' | 'time' | 'dayNumber'> & { time?: string; dayNumber?: number }
  ) => void;
  onPeerTip?: (amountNaira: number, targetName: string) => boolean;
  playerName?: string;
  selectedBusId?: string;
  busColorHex?: string;
  currentPlaceName?: string;
  danfoLoanState?: DanfoLoanPhoneState;
  onAcceptDanfoOffer?: () => boolean;
  onPayDanfoWeekly?: (amountNaira?: number, source?: 'ANY' | 'BANK') => boolean;
  currentDistanceMeters?: number;
  onRequestTow?: (destType: 'GAS' | 'MECHANIC', destName: string, feeNaira: number) => void;
  onOpenLeaderboard?: () => void;
  ownedVehicles?: string[];
  isUberRegistered?: boolean;
  uberTripsCompleted?: number;
  uberEarningsTotal?: number;
  hiredOutBus?: HiredBusContract | null;
  hiredVehicles?: HiredBusContract[];
  readMessageIds?: string[];
  onMarkMessageRead?: (msgId: string) => void;
  onBookOutDriveRide?: (
    stopUid: string,
    stopName: string,
    fareNaira: number,
    coords?: { x: number; z: number; isOffCorridor?: boolean }
  ) => boolean;
  onRegisterUber?: () => void;
  onHireOutBus?: (busId: BusModelId, lesseeName: string, lesseeRelation: HiredBusContract['lesseeRelation']) => void;
  onRecallHiredBus?: (vehicleId?: string) => void;
  encounteredNpcIds?: string[];
  npcRapport?: Record<string, number>;
  completedNpcTaskIds?: string[];
  onChatWithNamedNpc?: (npcId: string, rapportGain?: number) => void;
  onCompleteNamedNpcTask?: (npc: NamedMapNpc) => void;
  activeNamedNpcTask?: ActiveNamedNpcTask | null;
  onStartNamedNpcTask?: (npc: NamedMapNpc) => boolean;
  onStartNamedNpcIntro?: (npc: NamedMapNpc) => boolean;
  onCancelNamedNpcTask?: () => void;
  onPinNamedNpc?: (npc: NamedMapNpc) => void;
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  drugInventory?: Partial<Record<DrugItemId, number>>;
  streetHeat?: number;
  importOrders?: ImportOrderRecord[];
  bookedHotel?: BookedHotelRecord | null;
  acActive?: boolean;
  onToggleAc?: () => void;
  onPlaceImportOrder?: (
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
  ) => boolean;
  onBookHotel?: (hotel: LagosHotelSpec, nights: number, payFrom: 'WALLET' | 'BANK') => boolean;
  onEnterBookedHotel?: (hotelId: string) => void;
  onBuyDrug?: (drugId: DrugItemId, qty: number) => boolean;
  onSellDrug?: (drugId: DrugItemId | 'ALL') => boolean;
  onStartOutDriveJob?: (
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
  ) => boolean;
  activeOutDriveJob?: {
    stopUid: string;
    stopName: string;
    fareNaira: number;
    tier: OutDriveTier;
    targetX?: number;
    targetZ?: number;
    isOffCorridor?: boolean;
    pickupStopUid?: string;
    pickupStopName?: string;
    pickupX?: number;
    pickupZ?: number;
    pickupIsOffCorridor?: boolean;
    status?: 'PICKING_UP' | 'EN_ROUTE';
    passengerLabel?: string;
    pickupLotName?: string;
    riderCount?: number;
  } | null;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  crimeChoice?: CrimePathChoice;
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
  onPinWorldCoords?: (pin: { id: string; name: string; district: string; x: number; z: number; category?: string }) => void;
  onOrderSupplierCart?: (items: Partial<Record<DrugItemId, number>>) => boolean;
  onDownloadDarkweb?: () => void;
  onAcceptDarkwebOrder?: (orderId: string) => void;
  onRefreshDarkwebOrders?: () => void;
  onHireStreetDealer?: (candidate: StreetDealerCandidate) => boolean;
  civilRegistry?: CivilRegistryState;
  onOpenCoopModal?: () => void;
  powerBand?: PowerBandId;
  solarPackageId?: string | null;
  hasPortableSolarGen?: boolean;
  homePowerSummary?: HomePowerSummary;
  onSelectPowerBand?: (band: PowerBandId) => void;
  onInstallSolarPackage?: (pkgId: string, name: string, costNaira: number) => boolean;
  onBuyPortableSolarGen?: () => boolean;
  onBuyGenerator?: (
    modelId: HomeGeneratorModelId,
    payFrom?: 'WALLET' | 'BANK',
    tankLiters?: RikanoTankCapacityLiters
  ) => boolean;
  onToggleGenerator?: () => boolean;
  onRefuelGeneratorWithJerrycan?: (jerrycanId?: string) => boolean;
  onBuyLadipoAcCompressor?: (targetBusId?: string, payFrom?: 'WALLET' | 'BANK') => boolean;
  onUseRepairKit?: () => boolean;
  homeTierIndex?: number;
  solarBatteryType?: SolarBatteryChemistry;
  solarBatteryCount?: number;
  apartmentUnitType?: ApartmentUnitType;
  ownedProperties?: OwnedPropertyRecord[];
  activePropertyId?: string;
  onUpgradeSolarBattery?: (
    chemistry: SolarBatteryChemistry,
    nextCount: number,
    payFrom?: 'WALLET' | 'BANK'
  ) => boolean;
  onBuyOrRentProperty?: (opts: {
    houseId: HouseTierId;
    unitType?: ApartmentUnitType;
    tenure: 'RENTED' | 'OWNED';
    payFrom: 'WALLET' | 'BANK';
  }) => boolean;
  onToggleRareBnbListing?: (propertyId: string) => void;
  onMoveIntoProperty?: (propertyId: string) => void;
  naijaVest?: NaijaVestPortfolio;
  wireStatus?: WireIntroStatus;
  laptopOwned?: boolean;
  laptopPrivacyTier?: LaptopPrivacyTier;
  laptopBtcBalance?: number;
  dirtyFundsNaira?: number;
  efccTraceMeter?: number;
  efccFrozenNaira?: number;
  onTradeNaijaVestAsset?: (assetId: MarketAssetId, side: 'BUY' | 'SELL', nairaOrFraction: number) => boolean;
  onRefreshNaijaVestMarket?: () => void;
  onTransferBtcToLaptop?: (btcAmount: number) => boolean;
  phoneBatteryPercent?: number;
  hasPowerBank?: boolean;
  powerBankPercent?: number;
  generatorHealth?: number;
  onServiceGenerator?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  onDrainPhoneBattery?: (delta: number) => void;
  onChargePhone?: () => boolean;
  onBuyPowerBank?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  onUsePowerBank?: () => boolean;
  phoneNumber7Digit?: string;
  mobileCarrierId?: MobileCarrierId;
  mobileDataMb?: number;
  firstPrepaidPromoClaimed?: boolean;
  downloadedPhoneApps?: DownloadableAppId[];
  homeBroadband?: HomeBroadbandState;
  qcashState?: QcashState;
  directPhoneChats?: DirectPhoneChatMessage[];
  atHome?: boolean;
  initialApp?: PhoneApp;
  onConsumeOnlineData?: (
    mbCost: number,
    opts?: { silentZero?: boolean; allowPartialDrain?: boolean }
  ) => { ok: boolean; usedWifi?: boolean; drainedMb?: number; error?: string };
  onDownloadPhoneApp?: (app: AppMarketItem) => { ok: boolean; error?: string };
  onSwitchMobileCarrier?: (carrier: MobileCarrierId, useBank: boolean) => { ok: boolean; error?: string };
  onBuyMobileDataBundle?: (bundleId: string, useBank: boolean) => { ok: boolean; bonusMb?: number; error?: string };
  onSubscribeHomeBroadband?: (provider: HomeBroadbandProvider, useBank: boolean) => { ok: boolean; error?: string };
  onVerifyQcash?: () => void;
  onTakeQcashLoan?: (tier: 1 | 2 | 3 | 4 | 5 | 6) => { ok: boolean; error?: string };
  onRepayQcashLoan?: (useBank: boolean) => { ok: boolean; error?: string };
  onSwapBtcToCoin?: (targetCoin: Exclude<CryptoSymbol, 'BTC'>, btcAmount: number) => boolean;
  onMoveLaptopBtcToNaijaVest?: (btcAmount: number) => boolean;
  onRecordDirectChat?: (msg: DirectPhoneChatMessage) => void;
  onSendNairaToOnlinePlayer?: (
    targetPhone: string,
    targetName: string,
    amountNaira: number
  ) => Promise<{ ok: boolean; error?: string }>;
  onOpenWorldMap?: () => void;
  isDrugMissionActive?: boolean;
  wireColeTotalUsdTraded?: number;
  muilox10kInviteUnlocked?: boolean;
  onWireColeCashout?: (
    usdAmount: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; nairaNet: number; feeUsd: number; milestoneTriggered?: boolean; msg: string };
  lastOshodiCourierDay?: number;
  oshodiCourierRun?: OshodiCourierRunState | null;
  kushGrams?: number;
  onStartOshodiCourierRun?: () => boolean;
  onBuyBulkKush?: (grams: number) => boolean;
  wireColePayoutTickets?: WireColePayoutTicket[];
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales?: Record<string, number>;
  onOrderRamazonItem?: (itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (
    shipmentId: string,
    destination?: 'VEHICLE' | 'BAG'
  ) => { ok: boolean; msg: string };
  onNavigateToRamazonBuyer?: (hubId: RamazonBuyerHubId) => void;
  onPinApapaPort?: () => void;
  onSendRamazonToHomeStorage?: (
    source: 'VEHICLE' | 'BAG',
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; msg: string };
  bagInventory?: InventoryItem[];
  homeStorageBoxes?: HomeStorageBox[];
  lastRamazonOfficeSaleDay?: number;
  onSellRamazonAtOwnOffice?: (
    companyId: string,
    boxId: string,
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; earnedNaira: number; msg: string };
  exportPayoutTickets?: ExportPayoutTicket[];
  alabaCargoInventory?: Partial<Record<AlabaGoodsId, number>>;
  onNavigateToAlabaBuyer?: (hubId: AlabaWholesaleHubId) => void;
  cbcCompanies?: CbcCompanyRecord[];
  leasedOffices?: LeasedOfficeRecord[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  unilagEnrollment?: UnilagEnrollmentState;
  onRegisterCbcCompany?: (
    name: string,
    category: CbcBusinessCategory,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onRequestCompanyBankAccount?: (
    companyId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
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
  phoneRooted?: boolean;
  onRootPhone?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  importedResaleUnits?: ImportedResaleVehicleUnit[];
  onSellImportedVehicle?: (unitId: string, payoutTarget?: 'BANK' | 'WALLET') => boolean;
  onSellProperty?: (propertyId: string, payoutTarget?: 'BANK' | 'WALLET') => boolean;
  onToggleStreetDealer?: (dealerId: string) => void;
  onUpgradeStreetDealer?: (dealerId: string) => boolean;
  onBuyDarkwebDeal?: (dealId: string, payFrom?: 'WALLET' | 'BANK') => boolean;
  insiderStockTips?: InsiderStockTip[];
  onBuyInsiderStockTip?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  onSellBulkToAhmeda?: (payoutTarget?: 'WALLET' | 'BANK') => boolean;
  ahmedaTotalBulkSoldNaira?: number;
  onWithdrawCompanyBank?: (companyId: string, amountNaira: number) => { ok: boolean; msg: string };
  onLeaseOfficeSpace?: (
    officeId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onAssignCompanyOffice?: (companyId: string, officeId: string | null) => { ok: boolean; msg: string };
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
  onWorkUnilagCareerShift?: (degreeId: UnilagDegreeId) => { ok: boolean; msg: string };
  ramazonMonthlyDealsUsed?: number;
  wireColeMonthlyDealsUsed?: number;
  onEnterOffice2D?: (officeId: string) => void;
  onOrderChowdeckFood?: (food: (typeof CHOWDECK_MENU)[number]) => boolean;
  phoneLeftAtHome?: boolean;
  phoneChargingOnTable?: boolean;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  phoneHotspotEnabled?: boolean;
  hotspotConnectedLaptop?: boolean;
  hotspotConnectedTablet?: boolean;
  tabletOwned?: boolean;
  tabletInBag?: boolean;
  isHomeBroadbandPlaced?: boolean;
  onToggleHotspot?: (next?: boolean) => boolean;
  onToggleHotspotDevice?: (device: 'LAPTOP' | 'TABLET', next?: boolean) => boolean;
  onOpenTablet?: () => void;
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  islandDealership?: IslandDealershipState;
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  onLaunchBusinessWeeklyAd?: (
    businessId: string,
    businessName: string,
    businessType: BusinessAdTargetType,
    packageId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  portStoredVehicles?: PortStoredVehicle[];
  accidentRepairTasks?: AccidentRepairTask[];
  ownedAutoParts?: Record<string, number>;
  uninstalledPhoneApps?: string[];
  onUninstallPhoneApp?: (appId: DownloadableAppId) => { ok: boolean; msg: string };
  onUninstallHomeApp?: (homeAppId: string) => { ok: boolean; msg: string };
  onReinstallHomeApp?: (homeAppId: string) => { ok: boolean; msg: string };
  onDepositCompanyBank?: (
    companyId: string,
    amountNaira: number,
    fromAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  businessTaxRecords?: Record<string, BusinessTaxYearRecord>;
  onFileBusinessTax?: (
    year: number,
    payFrom: 'BANK' | 'COMPANY_BANK',
    companyId?: string
  ) => { ok: boolean; msg: string };
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  ownedFreightShips?: OwnedFreightShip[];
  freightVoyages?: FreightVoyageOrder[];
  onSendAlabaToHomeStorage?: (itemId: AlabaGoodsId, qty: number) => { ok: boolean; msg: string };
  businessGenerator?: BusinessGeneratorState;
  pumpDeliveries?: PumpDeliveryRecord[];
  onBuyBusinessGenerator?: (
    tankLiters?: RikanoTankCapacityLiters,
    payFrom?: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onToggleBusinessGenerator?: () => { ok: boolean; msg: string };
  onServiceBusinessGenerator?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onHireJoppermannWorker?: (
    candidateId: string,
    opts: {
      officeId?: string;
      companyId?: string | null;
      targetBusinessId: string;
      targetBusinessName: string;
      targetBusinessType: BusinessAdTargetType | 'OFFICE';
      payFrom: 'BANK' | 'WALLET';
    }
  ) => { ok: boolean; msg: string };
  onDispatchPumpOrder?: (opts: {
    fuelKind: PumpFuelKind;
    targetKind: PumpTargetKind;
    targetId?: string;
    unit: PumpDeliveryUnit;
    amount: number;
    payFrom: 'BANK' | 'WALLET';
  }) => { ok: boolean; msg: string; record?: PumpDeliveryRecord };
}

export type PhoneApp =
  | 'HOME'
  | 'DIALER'
  | 'DATA_SETTINGS'
  | 'HOTSPOT'
  | 'APP_MARKET'
  | 'QCASH'
  | '9JA_STOCKS'
  | 'MY_BIZ'
  | 'JOPPERMANN'
  | 'PUMP'
  | 'JOBS'
  | 'MESSAGES'
  | 'CONTACTS'
  | 'SERVER_CONNECT'
  | 'BANK'
  | 'CHOWDECK'
  | 'HOUSING'
  | 'OUT_DRIVE'
  | 'OUTDRIVE_PRO'
  | 'GUIDE'
  | 'TOW'
  | 'AGS'
  | 'SOLAR_FIRST'
  | 'TUNDAHEADBUTT'
  | 'CAR_IMPORT'
  | 'SHORT_LET'
  | 'RARE_BNB'
  | 'NAIJA_VEST'
  | 'STREET_PLUG'
  | 'DARKWEB'
  | 'RAMAZON'
  | 'YTUBE'
  | 'FLEET_HIRE'
  | 'VEHICLE_CARE';

type HomeAppId =
  | 'DIALER'
  | 'MESSAGES'
  | 'CONTACTS'
  | 'DATA_SETTINGS'
  | 'HOTSPOT'
  | 'APP_MARKET'
  | 'OUTDRIVE_PRO'
  | 'MAPS'
  | 'TUNDAHEADBUTT'
  | 'HOUSING'
  | 'JOBS'
  | 'GUIDE'
  | 'AGS'
  | 'RANKINGS'
  | 'CAR_IMPORT'
  | 'SHORT_LET'
  | 'RARE_BNB'
  | 'FLEET_HIRE'
  | 'VEHICLE_CARE'
  | 'QCASH'
  | '9JA_STOCKS'
  | 'NAIJA_VEST'
  | 'MY_BIZ'
  | 'JOPPERMANN'
  | 'PUMP'
  | 'RAMAZON'
  | 'YTUBE'
  | 'MY_ADS'
  | 'SERVER_CONNECT'
  | 'SOLAR_FIRST'
  | 'DARKWEB';

const PHONE_APP_ORDER_STORAGE_KEY = 'lagos_phone_app_order_v2';
const HOME_APPS_PER_PAGE = 8;
const DEFAULT_HOME_APP_ORDER: HomeAppId[] = [
  'DIALER',
  'MESSAGES',
  'CONTACTS',
  'DATA_SETTINGS',
  'HOTSPOT',
  'APP_MARKET',
  'OUTDRIVE_PRO',
  'MAPS',
  'TUNDAHEADBUTT',
  'HOUSING',
  'JOBS',
  'GUIDE',
  'AGS',
  'RANKINGS',
  'CAR_IMPORT',
  'SHORT_LET',
  'RARE_BNB',
  'FLEET_HIRE',
  'VEHICLE_CARE',
  'QCASH',
  '9JA_STOCKS',
  'NAIJA_VEST',
  'MY_BIZ',
  'JOPPERMANN',
  'PUMP',
  'RAMAZON',
  'YTUBE',
  'MY_ADS',
  'SERVER_CONNECT',
  'SOLAR_FIRST',
  'DARKWEB',
];

const HOME_APP_TO_MARKET_ID: Partial<Record<HomeAppId, DownloadableAppId>> = {
  QCASH: 'qcash',
  '9JA_STOCKS': '9ja_stocks',
  NAIJA_VEST: 'naijavest',
  MY_BIZ: 'mybiz',
  MY_ADS: 'ads_app',
  SERVER_CONNECT: 'spaces',
  SOLAR_FIRST: 'solar_hub',
};

function loadSavedHomeAppOrder(): HomeAppId[] {
  try {
    const raw = localStorage.getItem(PHONE_APP_ORDER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const validSet = new Set<HomeAppId>(DEFAULT_HOME_APP_ORDER);
        const deduped: HomeAppId[] = [];
        const seen = new Set<HomeAppId>();
        for (const item of parsed) {
          if (typeof item === 'string' && validSet.has(item as HomeAppId) && !seen.has(item as HomeAppId)) {
            seen.add(item as HomeAppId);
            deduped.push(item as HomeAppId);
          }
        }
        for (const def of DEFAULT_HOME_APP_ORDER) {
          if (!seen.has(def)) {
            deduped.push(def);
          }
        }
        return deduped;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [...DEFAULT_HOME_APP_ORDER];
}

export const PhoneModal: React.FC<PhoneModalProps> = ({
  isOpen,
  onClose,
  gameState,
  setGameState,
  addFeedMessage,
  onStartShift,
  onUpdateBalances,
  onPayMonthlyBill,
  onMarkSolarNepaPaid,
  onAppendFinanceLog,
  onPeerTip,
  playerName = 'Captain',
  selectedBusId = 'KEKE_NAPEP',
  busColorHex = '#facc15',
  currentPlaceName = 'Lagos Expressway',
  danfoLoanState,
  onAcceptDanfoOffer,
  onPayDanfoWeekly,
  currentDistanceMeters,
  onRequestTow,
  onOpenLeaderboard,
  ownedVehicles = ['KEKE_NAPEP'],
  onOpenCoopModal,
  isUberRegistered = false,
  uberTripsCompleted = 0,
  uberEarningsTotal = 0,
  hiredOutBus = null,
  hiredVehicles = [],
  readMessageIds = [],
  onMarkMessageRead,
  onBookOutDriveRide,
  onRegisterUber,
  onHireOutBus,
  onRecallHiredBus,
  encounteredNpcIds = ['npc-bro-chinedu'],
  npcRapport = { 'npc-bro-chinedu': 30 },
  completedNpcTaskIds = [],
  activeNamedNpcTask = null,
  onStartNamedNpcTask,
  onStartNamedNpcIntro,
  onCancelNamedNpcTask,
  onPinNamedNpc,
  vehicleMaintenance = {},
  drugInventory = {},
  streetHeat = 0,
  importOrders = [],
  bookedHotel = null,
  acActive = true,
  onToggleAc,
  onPlaceImportOrder,
  onBookHotel,
  onEnterBookedHotel,
  onBuyDrug,
  onSellDrug,
  onStartOutDriveJob,
  activeOutDriveJob = null,
  ownedBusinesses = [],
  rentedCommercial = [],
  crimeChoice = 'UNDECIDED',
  supplierUnlocked = false,
  supplierTrust = 0,
  supplierErrand = null,
  activeSupplierDrop = null,
  vehicleHiddenStorage = {},
  darkwebUnlocked = false,
  darkwebDownloaded = false,
  darkwebDeliveriesCompleted = 0,
  darkwebOrders = [],
  hiredDealers = [],
  onPinWorldCoords,
  onOrderSupplierCart,
  onDownloadDarkweb,
  onAcceptDarkwebOrder,
  onRefreshDarkwebOrders,
  onHireStreetDealer,
  civilRegistry,
  powerBand,
  solarPackageId,
  hasPortableSolarGen,
  homePowerSummary,
  onSelectPowerBand,
  onInstallSolarPackage,
  onBuyPortableSolarGen,
  onBuyGenerator,
  onToggleGenerator,
  onRefuelGeneratorWithJerrycan,
  onBuyLadipoAcCompressor,
  onUseRepairKit,
  homeTierIndex = 0,
  solarBatteryType = 'CHEAP_LEAD_ACID',
  solarBatteryCount = 0,
  apartmentUnitType = '1BED',
  ownedProperties = [],
  activePropertyId,
  onUpgradeSolarBattery,
  onBuyOrRentProperty,
  onToggleRareBnbListing,
  onMoveIntoProperty,
  naijaVest,
  wireStatus = 'UNMET',
  laptopOwned = false,
  laptopPrivacyTier = 'NONE',
  laptopBtcBalance = 0,
  dirtyFundsNaira = 0,
  efccTraceMeter = 0,
  efccFrozenNaira = 0,
  onTradeNaijaVestAsset,
  onRefreshNaijaVestMarket,
  onTransferBtcToLaptop,
  phoneBatteryPercent,
  hasPowerBank,
  powerBankPercent,
  generatorHealth,
  onServiceGenerator,
  onDrainPhoneBattery,
  onChargePhone,
  onBuyPowerBank,
  onUsePowerBank,
  phoneNumber7Digit = '482-9104',
  mobileCarrierId = 'NTM',
  mobileDataMb = 180,
  firstPrepaidPromoClaimed = false,
  downloadedPhoneApps = [],
  homeBroadband,
  qcashState,
  directPhoneChats = [],
  atHome = false,
  initialApp,
  onConsumeOnlineData,
  onDownloadPhoneApp,
  onSwitchMobileCarrier,
  onBuyMobileDataBundle,
  onSubscribeHomeBroadband,
  onVerifyQcash,
  onTakeQcashLoan,
  onRepayQcashLoan,
  onSwapBtcToCoin,
  onMoveLaptopBtcToNaijaVest,
  onRecordDirectChat,
  onSendNairaToOnlinePlayer,
  onOpenWorldMap,
  isDrugMissionActive = false,
  wireColeTotalUsdTraded = 0,
  muilox10kInviteUnlocked = false,
  onWireColeCashout,
  lastOshodiCourierDay = 0,
  oshodiCourierRun = null,
  kushGrams = 0,
  onStartOshodiCourierRun,
  onBuyBulkKush,
  wireColePayoutTickets = [],
  ramazonShipments = [],
  ramazonCargoInventory = {},
  ramazonMonthlySales = {},
  ramazonMonthlyDealsUsed = 0,
  wireColeMonthlyDealsUsed = 0,
  onOrderRamazonItem,
  onClaimRamazonShipment,
  onNavigateToRamazonBuyer,
  onPinApapaPort,
  onSendRamazonToHomeStorage,
  bagInventory = [],
  homeStorageBoxes = [],
  lastRamazonOfficeSaleDay = 0,
  onSellRamazonAtOwnOffice,
  exportPayoutTickets = [],
  alabaCargoInventory = {},
  onNavigateToAlabaBuyer,
  cbcCompanies = [],
  leasedOffices = [],
  officeEmployees = [],
  unilagEnrollment,
  onRegisterCbcCompany,
  onRequestCompanyBankAccount,
  onBuyWholesaleStoreStock,
  onResellStoreStock,
  onWithdrawCompanyBank,
  onLeaseOfficeSpace,
  onAssignCompanyOffice,
  onHireOfficeNpc,
  onManageOfficeNpc,
  onWorkUnilagCareerShift,
  phoneRooted = false,
  onRootPhone,
  importedResaleUnits = [],
  onSellImportedVehicle,
  onSellProperty,
  onToggleStreetDealer,
  onUpgradeStreetDealer,
  onBuyDarkwebDeal,
  insiderStockTips = [],
  onBuyInsiderStockTip,
  onSellBulkToAhmeda,
  ahmedaTotalBulkSoldNaira = 0,
  onEnterOffice2D,
  onOrderChowdeckFood,
  phoneLeftAtHome = false,
  phoneChargingOnTable = false,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  phoneHotspotEnabled = false,
  hotspotConnectedLaptop = false,
  hotspotConnectedTablet = false,
  tabletOwned = false,
  tabletInBag = false,
  isHomeBroadbandPlaced = true,
  onToggleHotspot,
  onToggleHotspotDevice,
  onOpenTablet,
  ownedExportBusinesses = [],
  islandDealership,
  businessWeeklyAds = [],
  onLaunchBusinessWeeklyAd,
  portStoredVehicles = [],
  accidentRepairTasks = [],
  ownedAutoParts = {},
  uninstalledPhoneApps = [],
  onUninstallPhoneApp,
  onUninstallHomeApp,
  onReinstallHomeApp,
  onDepositCompanyBank,
  businessTaxRecords = {},
  onFileBusinessTax,
  hasImportLicense = false,
  onBuyImportLicense,
  ownedFreightShips = [],
  freightVoyages = [],
  onSendAlabaToHomeStorage: _onSendAlabaToHomeStorage,
  businessGenerator,
  pumpDeliveries = [],
  onBuyBusinessGenerator,
  onToggleBusinessGenerator,
  onServiceBusinessGenerator,
  onHireJoppermannWorker,
  onDispatchPumpOrder,
}) => {
  const [selectedHomeRikanoTank, setSelectedHomeRikanoTank] = useState<RikanoTankCapacityLiters>(200);
  const [importLicenseNotice, setImportLicenseNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [selectedImportShipId, setSelectedImportShipId] = useState<string>('');
  const [careerShiftNotice, setCareerShiftNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [outDriveRegFeedback, setOutDriveRegFeedback] = useState<string | null>(null);
  const [showPlugMiniGame, setShowPlugMiniGame] = useState<boolean>(false);
  const phoneBattery = Math.max(0, Math.min(100, Math.round(phoneBatteryPercent ?? gameState.phoneBatteryPercent ?? 84)));
  const ownPowerBank = Boolean(hasPowerBank ?? gameState.hasPowerBank);
  const pbPercent = Math.max(0, Math.min(100, Math.round(powerBankPercent ?? gameState.powerBankPercent ?? 0)));
  const isBatteryDead = phoneBattery <= 0;
  const isBatteryLow = phoneBattery <= 5;
  const storePlayerX = useDanfoStore((s) => s.playerX);
  const storePlayerZ = useDanfoStore((s) => s.playerZ);
  const storeDistanceM = useDanfoStore((s) => s.distanceTraveledMeters);
  const storeStreetName = useDanfoStore((s) => s.currentStreetName);
  const storeOnFoot = useDanfoStore((s) => s.isPlayerOnFoot);
  const activeGpsTarget = useDanfoStore((s) => s.activeGpsTarget);
  const [activeApp, setActiveApp] = useState<PhoneApp>('HOME');
  const [missingAppPrompt, setMissingAppPrompt] = useState<DownloadableAppId | null>(null);
  const [homeAppOrder, setHomeAppOrder] = useState<HomeAppId[]>(() => loadSavedHomeAppOrder());
  const [homePageIndex, setHomePageIndex] = useState<number>(0);
  const [isReorderingApps, setIsReorderingApps] = useState<boolean>(false);
  const [selectedMoveAppId, setSelectedMoveAppId] = useState<HomeAppId | null>(null);
  const [swipeDragX, setSwipeDragX] = useState<number>(0);
  const swipeGestureRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lockedAxis: 'NONE' | 'H' | 'V';
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, lockedAxis: 'NONE' });
  const suppressNextAppTapRef = useRef<boolean>(false);
  const [selectedMessage, setSelectedMessage] = useState<PhoneMessage | null>(null);
  const [contactsTab, setContactsTab] = useState<'ALL' | 'FRIENDS' | 'DISCOVER'>('ALL');

  useEffect(() => {
    if (isOpen && initialApp) {
      setActiveApp(initialApp);
    }
  }, [isOpen, initialApp]);

  const downloadedSet = useMemo(() => new Set<DownloadableAppId>(downloadedPhoneApps || []), [downloadedPhoneApps]);
  const effectiveBroadband = homeBroadband || createDefaultHomeBroadband();
  const effectiveQcash = qcashState || createDefaultQcashState();

  const updateHomeAppOrder = (updater: (prev: HomeAppId[]) => HomeAppId[]) => {
    setHomeAppOrder((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(PHONE_APP_ORDER_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const uninstalledHomeSet = useMemo(() => new Set<string>(uninstalledPhoneApps || []), [uninstalledPhoneApps]);

  const visibleHomeApps = useMemo(() => {
    return homeAppOrder.filter((id) => {
      if (id !== 'APP_MARKET' && uninstalledHomeSet.has(id)) return false;
      if (id === 'RANKINGS') return Boolean(onOpenLeaderboard);
      if (id === 'DARKWEB') return crimeChoice === 'CRIMINAL' && darkwebUnlocked;
      const reqMarketId = HOME_APP_TO_MARKET_ID[id];
      if (reqMarketId && !downloadedSet.has(reqMarketId)) return false;
      return true;
    });
  }, [homeAppOrder, uninstalledHomeSet, onOpenLeaderboard, crimeChoice, darkwebUnlocked, downloadedSet]);

  const homeAppPages = useMemo(() => {
    const pages: HomeAppId[][] = [];
    for (let i = 0; i < visibleHomeApps.length; i += HOME_APPS_PER_PAGE) {
      pages.push(visibleHomeApps.slice(i, i + HOME_APPS_PER_PAGE));
    }
    return pages.length > 0 ? pages : [[]];
  }, [visibleHomeApps]);

  useEffect(() => {
    if (homePageIndex >= homeAppPages.length) {
      setHomePageIndex(Math.max(0, homeAppPages.length - 1));
    }
  }, [homePageIndex, homeAppPages.length]);

  useEffect(() => {
    if (!isOpen || activeApp !== 'HOME') {
      setIsReorderingApps(false);
      setSelectedMoveAppId(null);
      setSwipeDragX(0);
    }
  }, [isOpen, activeApp]);
  const [contactSearch, setContactSearch] = useState<string>('');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [supplierCart, setSupplierCart] = useState<Partial<Record<DrugItemId, number>>>({});
  const [darkwebTab, setDarkwebTab] = useState<'CUSTOMERS' | 'DEALS' | 'HOTSPOTS' | 'AHMEDA' | 'DEALERS' | 'INSIDER'>('CUSTOMERS');
  const [selectedTowDest, setSelectedTowDest] = useState<'GAS' | 'MECHANIC'>('GAS');
  const [outDrivePartyCount, setOutDrivePartyCount] = useState<1 | 2 | 3 | 4>(1);
  const [outDriveProOfferSeed, setOutDriveProOfferSeed] = useState<number>(1);
  const [selectedRideStopUid, setSelectedRideStopUid] = useState<string>(() =>
    useDanfoStore.getState().activeGpsTarget ? '__GPS_TARGET__' : 'bustop-30-ketu'
  );
  useEffect(() => {
    if (activeGpsTarget) {
      setSelectedRideStopUid('__GPS_TARGET__');
    } else {
      setSelectedRideStopUid((cur) => (cur === '__GPS_TARGET__' ? 'bustop-30-ketu' : cur));
    }
  }, [activeGpsTarget?.uid]);
  const [selectedHireBusId, setSelectedHireBusId] = useState<string>('KEKE_NAPEP');
  const [selectedLesseePreset, setSelectedLesseePreset] = useState<number>(0);
  const [importTab, setImportTab] = useState<'CARS' | 'PARTS' | 'GOODS' | 'ENGINES' | 'MANIFEST'>('CARS');
  const [importConditionFilter, setImportConditionFilter] = useState<'CLEAN' | 'ACCIDENTED'>('CLEAN');
  const [importPayFrom, setImportPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [importSearch, setImportSearch] = useState<string>('');
  const [shortLetNights, setShortLetNights] = useState<number>(1);
  const [shortLetPayFrom, setShortLetPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [solarPlanTerm, setSolarPlanTerm] = useState<'OUTRIGHT' | '3M' | '12M' | '24M'>('OUTRIGHT');
  const [careVehicleId, setCareVehicleId] = useState<string>(selectedBusId || 'KEKE_NAPEP');
  const [rareBnbTab, setRareBnbTab] = useState<'MY_UNITS' | 'MARKET'>('MY_UNITS');
  const [rareBnb2004Unit, setRareBnb2004Unit] = useState<ApartmentUnitType>(apartmentUnitType || '1BED');
  const [rareBnbPayFrom, setRareBnbPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [naijaVestTab, setNaijaVestTab] = useState<'CRYPTO' | 'PORTFOLIO'>('CRYPTO');
  const [btcTransferAmount, setBtcTransferAmount] = useState<string>('0.001');
  const [btcImportAmount, setBtcImportAmount] = useState<string>('0.001');
  const [btcSwapTarget, setBtcSwapTarget] = useState<Exclude<CryptoSymbol, 'BTC'>>('USDT');
  const [btcSwapAmount, setBtcSwapAmount] = useState<string>('0.001');
  const activePowerBand: PowerBandId = powerBand || gameState.powerBand || 'C';
  const activeSolarPkgId: string | null = solarPackageId !== undefined ? solarPackageId : (gameState.solarPackageId ?? null);
  const activePortableSolarGen = Boolean(hasPortableSolarGen ?? gameState.hasPortableSolarGen);
  const computedPowerSummary = useMemo<HomePowerSummary>(
    () =>
      homePowerSummary ||
      computeHomePowerSummary({
        band: activePowerBand,
        homeTierIndex,
        ownedVehicles,
        solarPackageId: activeSolarPkgId,
        solarBatteryType,
        solarBatteryCount,
        solarBatteryPercent: gameState.solarBatteryPercent ?? 100,
        hasGenerator: gameState.house.hasGenerator,
        generatorModel: gameState.house.generatorModel,
        generatorFuelLiters: gameState.house.generatorFuelLiters,
        generatorFuelCapacityLiters: gameState.house.generatorFuelCapacityLiters,
        generatorOn: gameState.house.generatorOn,
        generatorHealth: generatorHealth ?? gameState.generatorHealth ?? 100,
        generatorLastServiceDay: gameState.house.generatorLastServiceDay,
        dayNumber: gameState.dayNumber || 1,
        worldMinutes: gameState.worldMinutes ?? 480,
        nepaBillDue: gameState.nepaBillDue ?? 0,
      }),
    [
      homePowerSummary,
      activePowerBand,
      homeTierIndex,
      ownedVehicles,
      activeSolarPkgId,
      solarBatteryType,
      solarBatteryCount,
      gameState.solarBatteryPercent,
      gameState.house.hasGenerator,
      gameState.house.generatorModel,
      gameState.house.generatorFuelLiters,
      gameState.house.generatorFuelCapacityLiters,
      gameState.house.generatorOn,
      generatorHealth,
      gameState.generatorHealth,
      gameState.house.generatorLastServiceDay,
      gameState.dayNumber,
      gameState.worldMinutes,
      gameState.nepaBillDue,
    ]
  );
  const [agsTab, setAgsTab] = useState<'OVERVIEW' | 'PORTAL' | 'FEES'>('OVERVIEW');
  const [scTab, setScTab] = useState<'PLAYERS' | 'COMPETE' | 'CHAT'>('PLAYERS');
  const [joinMode, setJoinMode] = useState<MultiplayerCompetitionMode>('RACE');
  const [scChatInput, setScChatInput] = useState<string>('');
  const [scNotice, setScNotice] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);
  const [showBillboardAdmin, setShowBillboardAdmin] = useState<boolean>(false);
  const [ytubePlaying, setYtubePlaying] = useState<boolean>(false);
  const [ytubeChannelIdx, setYtubeChannelIdx] = useState<number>(0);
  const [nt5PulseTick, setNt5PulseTick] = useState<number>(0);

  const homeWifiActiveGlobal =
    atHome &&
    isHomeBroadbandPlaced &&
    isHomeBroadbandActive(
      effectiveBroadband,
      gameState.dayNumber || 1,
      computedPowerSummary.effectivePowerOn
    );
  const hasInternetGlobal = homeWifiActiveGlobal || mobileDataMb > 0;

  useEffect(() => {
    if (activeApp !== 'YTUBE' && ytubePlaying) {
      setYtubePlaying(false);
    }
  }, [activeApp, ytubePlaying]);

  useEffect(() => {
    if (!isOpen) return;
    const shouldDrainYtube = activeApp === 'YTUBE' && ytubePlaying && hasInternetGlobal;
    const shouldDrainNt5 = (activeApp === '9JA_STOCKS' || activeApp === 'NAIJA_VEST') && hasInternetGlobal;
    const shouldDrainRamazon = activeApp === 'RAMAZON' && hasInternetGlobal;
    if (!shouldDrainYtube && !shouldDrainNt5 && !shouldDrainRamazon) return;

    let tickIdx = 0;
    const iv = window.setInterval(() => {
      tickIdx += 1;
      if (tickIdx % 2 === 0) {
        onDrainPhoneBattery?.(1);
      }
      if (shouldDrainYtube) {
        const res = onConsumeOnlineData?.(DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN * (2 / 60), {
          silentZero: true,
        });
        if (res && !res.ok) {
          setYtubePlaying(false);
        } else {
          setGameState((prev) => ({
            ...prev,
            needs: {
              ...prev.needs,
              fun: Math.min(100, (prev.needs?.fun ?? 65) + 1.4),
            },
          }));
        }
      }
      if (shouldDrainNt5) {
        onConsumeOnlineData?.(DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN * (2 / 60), {
          silentZero: true,
        });
        setNt5PulseTick((t) => t + 1);
      }
      if (shouldDrainRamazon) {
        onConsumeOnlineData?.(DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN * (2 / 60), {
          silentZero: true,
        });
      }
    }, 2000);
    return () => window.clearInterval(iv);
  }, [isOpen, activeApp, ytubePlaying, hasInternetGlobal, onConsumeOnlineData, onDrainPhoneBattery, setGameState]);

  const mpConnected = useMultiplayerStore((s) => s.connected);
  const mpConnecting = useMultiplayerStore((s) => s.connecting);
  const mpConnectionError = useMultiplayerStore((s) => s.connectionError);
  const mpServers = useMultiplayerStore((s) => s.servers);
  const mpServersLoading = useMultiplayerStore((s) => s.serversLoading);
  const mpServersError = useMultiplayerStore((s) => s.serversError);
  const mpActiveServerId = useMultiplayerStore((s) => s.activeServerId);
  const mpLocalPlayerId = useMultiplayerStore((s) => s.localPlayerId);
  const mpRoomSnapshot = useMultiplayerStore((s) => s.roomSnapshot);
  const mpChatMessages = useMultiplayerStore((s) => s.chatMessages);
  const mpInteractions = useMultiplayerStore((s) => s.interactions);
  const mpLastJoinError = useMultiplayerStore((s) => s.lastJoinError);
  const mpConnect = useMultiplayerStore((s) => s.connect);
  const refreshServers = useMultiplayerStore((s) => s.refreshServers);
  const joinServer = useMultiplayerStore((s) => s.joinServer);
  const leaveServer = useMultiplayerStore((s) => s.leaveServer);
  const sendMpChat = useMultiplayerStore((s) => s.sendChat);
  const setCompetitionMode = useMultiplayerStore((s) => s.setCompetitionMode);
  const startRace = useMultiplayerStore((s) => s.startRace);
  const sendInteraction = useMultiplayerStore((s) => s.sendInteraction);

  useEffect(() => {
    if (isOpen && activeApp === 'SERVER_CONNECT' && hasInternetGlobal) {
      mpConnect();
      void refreshServers();
      const iv = window.setInterval(() => {
        void refreshServers();
      }, 4500);
      return () => window.clearInterval(iv);
    }
  }, [isOpen, activeApp, hasInternetGlobal, mpConnect, refreshServers]);

  const tundaPosts = useDanfoStore((s) => s.tundaPosts);
  const tundaLiked = useDanfoStore((s) => s.tundaLiked);
  const tundaLikesCount = useDanfoStore((s) => s.tundaLikesCount);
  const tundaUnreadCount = useDanfoStore((s) => s.tundaUnreadCount);
  const toggleTundaLike = useDanfoStore((s) => s.toggleTundaLike);
  const clearTundaUnread = useDanfoStore((s) => s.clearTundaUnread);
  const [bankTab, setBankTab] = useState<'OVERVIEW' | 'TRANSFER' | 'SHOP'>('OVERVIEW');
  const [transferRecipient, setTransferRecipient] = useState<string>('Conductor Rasaki');
  const [transferAmount, setTransferAmount] = useState<number>(2000);
  const [customLoanPay, setCustomLoanPay] = useState<number>(50000);
  const [bankLogs, setBankLogs] = useState<Array<{ id: string; title: string; amount: number; kind: 'CREDIT' | 'DEBIT'; time: string }>>([
    { id: 'init-1', title: 'Eko Trust Account Active', amount: 0, kind: 'CREDIT', time: '08:00 AM' },
  ]);

  const combinedTundaFeed: TundaPost[] = useMemo(() => {
    return [...tundaPosts, ...CURATED_LAGOS_GIST];
  }, [tundaPosts]);

  const tundaFunBoostCooldownRef = React.useRef<number>(0);

  const boostSocialFun = (amount: number, feedText: string) => {
    const now = Date.now();
    if (now >= tundaFunBoostCooldownRef.current) {
      tundaFunBoostCooldownRef.current = now + 1800;
      setGameState((prev) => ({
        ...prev,
        needs: {
          ...prev.needs,
          fun: Math.min(100, (prev.needs?.fun ?? 70) + amount),
          social: Math.min(100, (prev.needs?.social ?? 70) + Math.ceil(amount / 2)),
        },
      }));
    }
    addFeedMessage(feedText);
  };

  if (!isOpen) return null;

  // Settle Bill strictly via Bank Account (no pocket-cash fallback inside mobile Bank App)
  const handlePayBill = (type: 'RENT' | 'NEPA' | 'LEVY', cost: number) => {
    const liveClock = gameState.shiftClockDisplay || '08:00 AM';
    if (!hasInternetGlobal) {
      addFeedMessage('📵 No Data — Top up bundle or connect Home Wi-Fi to pay Bank bills.');
      return;
    }
    if (onConsumeOnlineData) {
      const net = onConsumeOnlineData(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return;
    }

    if ((type === 'RENT' || type === 'NEPA') && onPayMonthlyBill) {
      const ok = onPayMonthlyBill(type, cost);
      if (ok) {
        setBankLogs((prev) => [
          {
            id: `tx-${Date.now()}`,
            title: type === 'NEPA' ? 'Monthly EKEDC / NEPA Power' : 'Monthly Landlord Rent',
            amount: cost,
            kind: 'DEBIT',
            time: liveClock,
          },
          ...prev.slice(0, 9),
        ]);
      }
      return;
    }

    const bankBal = gameState.bankBalanceNaira || 0;
    if (bankBal < cost) {
      addFeedMessage(
        `⚠️ Insufficient bank balance! Need ₦${cost.toLocaleString()} in Bank Account (deposit pocket cash at POS or Bank Hall first).`
      );
      return;
    }

    const nextWallet = gameState.walletNaira;
    const nextBank = bankBal - cost;

    soundEngine.playCoin();
    onUpdateBalances?.(nextWallet, nextBank, `✅ BANK DEBIT: ₦${cost.toLocaleString()} paid for ${type}!`);
    onAppendFinanceLog?.({
      title: type === 'LEVY' ? 'Park Chairman Union Levy' : `Bill Payment: ${type}`,
      amount: cost,
      kind: 'DEBIT',
      category: type === 'LEVY' ? 'NURTW' : 'BILL',
      time: liveClock,
    });
    setBankLogs((prev) => [
      { id: `tx-${Date.now()}`, title: `Bill Payment: ${type}`, amount: cost, kind: 'DEBIT', time: liveClock },
      ...prev.slice(0, 9),
    ]);
    setGameState((prev) => {
      const updatedHouse = { ...prev.house };
      let updatedRent = prev.rentDue;
      let updatedNepa = prev.nepaBillDue;

      if (type === 'RENT') {
        updatedRent = 0;
      } else if (type === 'NEPA') {
        updatedNepa = 0;
        updatedHouse.nepaActive = true;
      }

      const updatedMsgs = prev.messages.map((m) => {
        if (
          (type === 'RENT' && m.actionRequired === 'PAY_RENT') ||
          (type === 'NEPA' && m.actionRequired === 'PAY_NEPA') ||
          (type === 'LEVY' && m.actionRequired === 'PAY_LEVY')
        ) {
          return { ...m, unread: false, isRead: true, actionRequired: undefined };
        }
        return m;
      });

      return {
        ...prev,
        bankBalanceNaira: nextBank,
        house: updatedHouse,
        rentDue: updatedRent,
        nepaBillDue: updatedNepa,
        messages: updatedMsgs,
      };
    });

    if (!onUpdateBalances) {
      addFeedMessage(`✅ BANK DEBIT: ₦${cost.toLocaleString()} paid for ${type}! Transaction approved.`);
    }
  };

  const handleRecipientTransfer = () => {
    if (isBatteryLow) {
      addFeedMessage('🪫 Battery <= 5%! Charge your phone or use a Power Bank to send transfers.');
      return;
    }
    if (!hasInternetGlobal) {
      addFeedMessage('📵 No Data — Top up mobile bundle or connect to Home Wi-Fi to send Bank transfers.');
      return;
    }
    const cleanAmt = Math.max(100, Math.round(transferAmount || 0));
    const currentBank = gameState.bankBalanceNaira || 0;
    const liveClock = gameState.shiftClockDisplay || '08:00 AM';
    if (currentBank < cleanAmt) {
      addFeedMessage(`⚠️ Bank balance too low! Deposit cash or earn fares before transferring ₦${cleanAmt.toLocaleString()}.`);
      return;
    }
    if (onConsumeOnlineData) {
      const net = onConsumeOnlineData(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return;
    }
    onDrainPhoneBattery?.(6);
    const nextBank = currentBank - cleanAmt;
    soundEngine.playCoin();
    onUpdateBalances?.(
      gameState.walletNaira,
      nextBank,
      `💸 BANK TRANSFER: Sent ₦${cleanAmt.toLocaleString()} to ${transferRecipient}!`
    );
    onAppendFinanceLog?.({
      title: `Transfer to ${transferRecipient}`,
      amount: cleanAmt,
      kind: 'DEBIT',
      category: 'BANK',
      time: liveClock,
    });
    setGameState((prev) => ({
      ...prev,
      bankBalanceNaira: nextBank,
    }));
    setBankLogs((prev) => [
      { id: `tx-${Date.now()}`, title: `Transfer to ${transferRecipient}`, amount: cleanAmt, kind: 'DEBIT', time: liveClock },
      ...prev.slice(0, 9),
    ]);
  };

  const handleBankOnlinePurchase = (
    item: { id: string; name: string; price: number; kind: 'FUEL' | 'BOOST' | 'SNACK' | 'COOLANT' }
  ) => {
    if (isBatteryLow) {
      addFeedMessage('🪫 Battery <= 5%! Charge your phone or use a Power Bank before shopping online.');
      return;
    }
    if (!hasInternetGlobal) {
      addFeedMessage('📵 No Data — Top up mobile bundle or connect to Home Wi-Fi to shop online.');
      return;
    }
    const currentBank = gameState.bankBalanceNaira || 0;
    const liveClock = gameState.shiftClockDisplay || '08:00 AM';
    if (currentBank < item.price) {
      addFeedMessage(`⚠️ Insufficient bank funds for ${item.name} (₦${item.price.toLocaleString()})!`);
      return;
    }
    if (onConsumeOnlineData) {
      const net = onConsumeOnlineData(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return;
    }
    onDrainPhoneBattery?.(5);
    const nextBank = currentBank - item.price;
    soundEngine.playCoin();
    onUpdateBalances?.(
      gameState.walletNaira,
      nextBank,
      `🛒 ONLINE PURCHASE: Bought ${item.name} for ₦${item.price.toLocaleString()} via Eko Bank!`
    );
    setGameState((prev) => {
      if (item.kind === 'FUEL') {
        return {
          ...prev,
          bankBalanceNaira: nextBank,
          bus: { ...prev.bus, fuelPercent: Math.min(100, prev.bus.fuelPercent + 25) },
        };
      }
      if (item.kind === 'BOOST') {
        return {
          ...prev,
          bankBalanceNaira: nextBank,
          boostCanisters: (prev.boostCanisters || 0) + 2,
        };
      }
      if (item.kind === 'COOLANT') {
        return {
          ...prev,
          bankBalanceNaira: nextBank,
          bus: {
            ...prev.bus,
            heat: 20,
            durability: Math.min(100, (prev.bus.durability ?? 100) + 15),
          },
        };
      }
      return {
        ...prev,
        bankBalanceNaira: nextBank,
        needs: {
          ...prev.needs,
          hunger: Math.min(100, prev.needs.hunger + 35),
          energy: Math.min(100, prev.needs.energy + 18),
        },
        hustleMeter: Math.min(100, prev.hustleMeter + 20),
      };
    });
    onAppendFinanceLog?.({
      title: `Online Buy: ${item.name}`,
      amount: item.price,
      kind: 'DEBIT',
      category: item.kind === 'FUEL' ? 'FUEL' : 'BILL',
      time: liveClock,
    });
    setBankLogs((prev) => [
      { id: `tx-${Date.now()}`, title: `Shop: ${item.name}`, amount: item.price, kind: 'DEBIT', time: liveClock },
      ...prev.slice(0, 9),
    ]);
  };

  // Order Chowdeck Takeout -> Delivers into Driver Bag (can eat later or store in Fridge/Cupboard; spoils in 3 days)
  const handleOrderFood = (food: (typeof CHOWDECK_MENU)[number]) => {
    if (onOrderChowdeckFood) {
      onOrderChowdeckFood(food);
      return;
    }
    if (gameState.walletNaira < food.price) {
      addFeedMessage(`⚠️ Insufficient funds for ${food.name}!`);
      return;
    }
    const bagUsed = getBagTotalItems(gameState.inventory, drugInventory, kushGrams);
    if (bagUsed >= BAG_MAX_ITEMS) {
      addFeedMessage(`🎒 DRIVER BAG FULL (${bagUsed}/${BAG_MAX_ITEMS}): Store items in Fridge, Cupboard, or Home Box first!`);
      return;
    }

    const currentDay = Math.max(1, gameState.dayNumber || 1);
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

    const nextWallet = Math.max(0, gameState.walletNaira - food.price);
    soundEngine.playCoin();
    onUpdateBalances?.(
      nextWallet,
      gameState.bankBalanceNaira ?? 0,
      `🛵 CHOWDECK DELIVERED TO BAG: ${food.name} (-₦${food.price.toLocaleString()})! Store in Fridge or Cupboard (spoils after 3 days).`
    );
    setGameState((prev) => {
      const existing = prev.inventory.find((i) => i.id === stampedMeal.id);
      const nextInventory = existing
        ? prev.inventory.map((i) =>
            i.id === stampedMeal.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...prev.inventory, stampedMeal];

      return {
        ...prev,
        walletNaira: nextWallet,
        inventory: nextInventory,
      };
    });
  };

  const isMsgUnread = (m: PhoneMessage) => {
    if (readMessageIds.includes(m.id)) return false;
    return m.isRead !== undefined ? !m.isRead : m.unread;
  };
  const unreadCount = gameState.messages.filter(isMsgUnread).length;

  const handleOpenMessage = (m: PhoneMessage) => {
    const readMsg: PhoneMessage = { ...m, unread: false, isRead: true };
    setSelectedMessage(readMsg);
    onMarkMessageRead?.(m.id);
    if (isMsgUnread(m)) {
      setGameState((prev) => ({
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === m.id ? { ...msg, unread: false, isRead: true } : msg
        ),
      }));
    }
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[110] bg-stone-950/88 flex items-center justify-center p-3"
    >
      {/* PHONE CONTAINER */}
      <div className="relative w-[360px] sm:w-[390px] h-[720px] max-h-[94vh] bg-stone-950 border-[6px] border-stone-800 rounded-[48px] shadow-[0_25px_60px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden ring-2 ring-stone-700/50">
        
        {/* Dynamic Island Pill */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 w-28 h-7 bg-black rounded-full flex items-center justify-between px-2.5 shadow-md">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="text-[10px] font-mono font-bold text-stone-400">DanfoOS</span>
          <div className="w-3 h-3 rounded-full bg-stone-900 border border-stone-800" />
        </div>

        {/* Top Status Bar */}
        {(() => {
          const homeWifiLive =
            atHome &&
            isHomeBroadbandPlaced &&
            isHomeBroadbandActive(effectiveBroadband, gameState.dayNumber || 1, computedPowerSummary.effectivePowerOn);
          const sig = getCarrierSignalAtPlace(mobileCarrierId, currentPlaceName);
          return (
            <div className="h-10 pt-2 px-7 flex items-center justify-between text-xs text-white z-40 shrink-0 font-medium select-none">
              <span className="font-semibold text-[12px] tracking-tight font-mono tabular-nums">
                {gameState.shiftClockDisplay || '08:00 AM'}
              </span>
              <div className="flex items-center gap-1.5 opacity-95 text-[10.5px]">
                {phoneHotspotEnabled && (
                  <button
                    type="button"
                    onClick={() => setActiveApp('HOTSPOT')}
                    title="Personal Hotspot Active"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-indigo-500/35 border border-indigo-400/50 text-indigo-200 font-mono text-[9.5px] font-bold cursor-pointer"
                  >
                    <Radio className="w-2.5 h-2.5" />
                    <span>HS</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveApp('DATA_SETTINGS')}
                  title="Tap to check SIM MB & top up Data / Home Wi-Fi"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
                >
                  <span className="font-mono text-[10px] font-bold text-amber-300">
                    {MOBILE_CARRIERS[mobileCarrierId].name}
                  </span>
                  {homeWifiLive ? (
                    <span className="inline-flex items-center gap-0.5 text-emerald-300 font-mono text-[10px] font-bold">
                      <Wifi className="w-3 h-3" />
                      {effectiveBroadband.provider === 'MOONLINK' ? 'Moon' : 'F2'}·{effectiveBroadband.remainingGb.toFixed(1)}G
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-bold ${
                        mobileDataMb > 0 ? 'text-sky-300' : 'text-rose-400 animate-pulse'
                      }`}
                    >
                      <Signal className="w-3 h-3" />
                      {mobileDataMb > 0 ? `${sig.speedBadge}·${formatMbCompact(mobileDataMb)}` : '0MB'}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-0.5 tabular-nums">
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      isBatteryLow ? 'text-rose-400' : phoneBattery <= 20 ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {phoneBattery}%
                  </span>
                  <Battery
                    className={`w-4 h-4 ${
                      isBatteryLow ? 'text-rose-400' : phoneBattery <= 20 ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Hardware Fault Strip (Battery / Charging Port / Cracked Screen) */}
        {(phoneIssues.battery || phoneIssues.chargingPort || phoneIssues.screen) && (
          <div className="mx-3 mt-1 px-2.5 py-1 rounded-xl bg-rose-950/90 border border-rose-500/45 text-[10px] text-rose-200 flex items-center justify-between gap-2 z-40 shrink-0">
            <span className="truncate font-semibold">
              🛠️ Hardware Issue:{' '}
              {[
                phoneIssues.battery ? 'Battery (55% cap)' : '',
                phoneIssues.chargingPort ? 'Charging Port Broken' : '',
                phoneIssues.screen ? 'Screen Cracked' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <span className="font-mono text-[9.5px] text-amber-300 shrink-0">
              {phoneHealth.battery}%/{phoneHealth.chargingPort}%/{phoneHealth.screen}%
            </span>
          </div>
        )}

        {/* Cracked Glass Visual Overlay when Screen Damaged */}
        {phoneIssues.screen && (
          <svg
            viewBox="0 0 360 720"
            className="pointer-events-none absolute inset-0 w-full h-full z-40 opacity-55"
            preserveAspectRatio="none"
          >
            <path
              d="M340 40 L275 118 L245 148 L190 230 M275 118 L315 170 L348 215 M245 148 L185 162 L120 198 M190 230 L215 310 L175 395 M340 40 L295 85 L220 75"
              stroke="rgba(255,255,255,0.62)"
              strokeWidth="1.6"
              fill="none"
            />
            <path
              d="M275 118 L255 210 M185 162 L152 245 M215 310 L275 345"
              stroke="rgba(203,213,225,0.38)"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        )}

        {/* Phone Close Button (Home Screen & Standard Sub-Apps; custom-header apps render inline Close) */}
        {activeApp !== 'AGS' && activeApp !== 'SOLAR_FIRST' && activeApp !== 'TUNDAHEADBUTT' && activeApp !== 'SERVER_CONNECT' && (
          <button
            onClick={onClose}
            className="absolute top-12 right-5 z-40 bg-stone-900/90 hover:bg-stone-800 text-stone-200 px-3 py-1 rounded-full text-xs font-bold border border-stone-700 flex items-center gap-1 shadow-md transition-transform active:scale-95 cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Close</span>
          </button>
        )}

        {/* ======================================================== */}
        {/* APP VIEW ROUTER OR HOME SCREEN */}
        {/* ======================================================== */}
        <div
          className={`flex-1 overflow-hidden flex flex-col relative bg-gradient-to-b from-[#2e1065] via-[#1e1b4b] to-[#09090b] transition-all ${
            isBatteryLow ? 'brightness-75' : ''
          }`}
        >
          {isBatteryDead ? (
            <div className="flex-1 bg-stone-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center">
                <Battery className="w-9 h-9 text-rose-400" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-['Bungee'] text-rose-300">PHONE BATTERY 0%</h2>
                <p className="text-xs text-stone-300 max-w-[260px]">
                  {phoneIssues.chargingPort
                    ? 'Your charging port is damaged! Replace it using a DIY Phone Repair Kit in your Bag or at Computer Village.'
                    : atHome
                      ? 'Charge your phone on a table inside your house while power is on, or use a Power Bank.'
                      : 'Phone dead! Head home and charge it on a table, or use a Power Bank.'}
                </p>
              </div>
              <div className="w-full max-w-[270px] space-y-2 pt-1">
                {ownPowerBank && pbPercent > 0 && !phoneIssues.chargingPort && onUsePowerBank && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onUsePowerBank()) soundEngine.playUpgradeChime();
                    }}
                    className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-xs cursor-pointer"
                  >
                    🔋 Charge From Power Bank ({pbPercent}%)
                  </button>
                )}
                {!ownPowerBank && onBuyPowerBank && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onBuyPowerBank('WALLET')) soundEngine.playUpgradeChime();
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs cursor-pointer"
                  >
                    🛒 Order 20,000mAh Power Bank (₦{POWER_BANK_PRICE.toLocaleString()})
                  </button>
                )}
                {!computedPowerSummary.effectivePowerOn && atHome && (
                  <p className="text-[10.5px] font-mono text-amber-300/90">
                    Home NEPA is OFF — start Generator or Solar, then charge phone on your table!
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
          {/* HOME SCREEN */}
          {activeApp === 'HOME' && (() => {
            const totalPages = homeAppPages.length;
            const safePage = Math.max(0, Math.min(totalPages - 1, homePageIndex));

            const handleSwapOrPlaceApp = (targetId: HomeAppId) => {
              if (!selectedMoveAppId) {
                setSelectedMoveAppId(targetId);
                soundEngine.playCoin();
                return;
              }
              if (selectedMoveAppId === targetId) {
                setSelectedMoveAppId(null);
                return;
              }
              updateHomeAppOrder((prev) => {
                const next = [...prev];
                const fromIdx = next.indexOf(selectedMoveAppId);
                const toIdx = next.indexOf(targetId);
                if (fromIdx === -1 || toIdx === -1) return prev;
                [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
                return next;
              });
              setSelectedMoveAppId(null);
              soundEngine.playUpgradeChime();
            };

            const handleNudgeSelectedApp = (delta: -1 | 1) => {
              if (!selectedMoveAppId) return;
              const visIdx = visibleHomeApps.indexOf(selectedMoveAppId);
              const nextVisIdx = visIdx + delta;
              if (visIdx === -1 || nextVisIdx < 0 || nextVisIdx >= visibleHomeApps.length) return;
              const neighborId = visibleHomeApps[nextVisIdx];
              updateHomeAppOrder((prev) => {
                const next = [...prev];
                const fromIdx = next.indexOf(selectedMoveAppId);
                const toIdx = next.indexOf(neighborId);
                if (fromIdx === -1 || toIdx === -1) return prev;
                [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
                return next;
              });
              const targetPage = Math.floor(nextVisIdx / HOME_APPS_PER_PAGE);
              if (targetPage !== safePage) {
                setHomePageIndex(targetPage);
              }
              soundEngine.playCoin();
            };

            const renderHomeAppIcon = (appId: HomeAppId) => {
              const isSelectedForMove = isReorderingApps && selectedMoveAppId === appId;
              const isDimmedTarget = isReorderingApps && selectedMoveAppId && selectedMoveAppId !== appId;

              const runAppAction = () => {
                if (suppressNextAppTapRef.current) return;
                if (isReorderingApps) {
                  handleSwapOrPlaceApp(appId);
                  return;
                }
                switch (appId) {
                  case 'DIALER':
                    soundEngine.playCoin();
                    setActiveApp('DIALER');
                    break;
                  case 'DATA_SETTINGS':
                    soundEngine.playCoin();
                    setActiveApp('DATA_SETTINGS');
                    break;
                  case 'HOTSPOT':
                    soundEngine.playCoin();
                    setActiveApp('HOTSPOT');
                    break;
                  case 'APP_MARKET':
                    soundEngine.playCoin();
                    setActiveApp('APP_MARKET');
                    break;
                  case 'OUTDRIVE_PRO':
                    soundEngine.playCoin();
                    if (!downloadedSet.has('outdrive_pro')) {
                      setMissingAppPrompt('outdrive_pro');
                      return;
                    }
                    setActiveApp('OUTDRIVE_PRO');
                    break;
                  case 'MAPS':
                    soundEngine.playCoin();
                    if (onOpenWorldMap) {
                      onClose();
                      onOpenWorldMap();
                    } else {
                      setActiveApp('GUIDE');
                    }
                    break;
                  case 'QCASH':
                    soundEngine.playCoin();
                    setActiveApp('QCASH');
                    break;
                  case '9JA_STOCKS':
                    soundEngine.playCoin();
                    setActiveApp('9JA_STOCKS');
                    break;
                  case 'JOBS':
                    setActiveApp('JOBS');
                    break;
                  case 'MESSAGES':
                    setActiveApp('MESSAGES');
                    break;
                  case 'SERVER_CONNECT':
                    soundEngine.playCoin();
                    onDrainPhoneBattery?.(4);
                    setScNotice(null);
                    setActiveApp('SERVER_CONNECT');
                    break;
                  case 'HOUSING':
                    setActiveApp('HOUSING');
                    break;
                  case 'GUIDE':
                    setActiveApp('GUIDE');
                    break;
                  case 'AGS':
                    soundEngine.playCoin();
                    addFeedMessage('🎓 AGS: Connecting to https://www.myags.school portal...');
                    setActiveApp('AGS');
                    break;
                  case 'SOLAR_FIRST':
                    soundEngine.playCoin();
                    addFeedMessage('☀️ SolarFirst: Connecting to https://www.getsolarfirst.com clean energy portal...');
                    setActiveApp('SOLAR_FIRST');
                    break;
                  case 'TUNDAHEADBUTT':
                    soundEngine.playCoin();
                    clearTundaUnread();
                    addFeedMessage('📢 TundeHeadbutt: Loading latest Lagos street gist...');
                    setActiveApp('TUNDAHEADBUTT');
                    break;
                  case 'RANKINGS':
                    if (onOpenLeaderboard) {
                      soundEngine.playCoin();
                      onClose();
                      onOpenLeaderboard();
                    }
                    break;
                  case 'CONTACTS':
                    soundEngine.playCoin();
                    setSelectedContactId(null);
                    setActiveApp('CONTACTS');
                    break;
                  case 'CAR_IMPORT':
                    soundEngine.playCoin();
                    setActiveApp('CAR_IMPORT');
                    break;
                  case 'SHORT_LET':
                    soundEngine.playCoin();
                    setActiveApp('SHORT_LET');
                    break;
                  case 'RARE_BNB':
                    soundEngine.playCoin();
                    setActiveApp('RARE_BNB');
                    break;
                  case 'NAIJA_VEST':
                    soundEngine.playCoin();
                    setActiveApp('NAIJA_VEST');
                    break;
                  case 'MY_BIZ':
                    soundEngine.playCoin();
                    setActiveApp('MY_BIZ');
                    break;
                  case 'JOPPERMANN':
                    soundEngine.playCoin();
                    setActiveApp('JOPPERMANN');
                    break;
                  case 'PUMP':
                    soundEngine.playCoin();
                    setActiveApp('PUMP');
                    break;
                  case 'RAMAZON':
                    soundEngine.playCoin();
                    setActiveApp('RAMAZON');
                    break;
                  case 'YTUBE':
                    soundEngine.playCoin();
                    setActiveApp('YTUBE');
                    break;
                  case 'DARKWEB':
                    soundEngine.playCoin();
                    setActiveApp('DARKWEB');
                    break;
                  case 'MY_ADS':
                    if (isBatteryLow) {
                      addFeedMessage('🪫 Phone battery <= 5%! Charge your phone before managing My Ads.');
                      return;
                    }
                    soundEngine.playCoin();
                    onDrainPhoneBattery?.(4);
                    setShowBillboardAdmin(true);
                    break;
                  case 'FLEET_HIRE':
                    soundEngine.playCoin();
                    setActiveApp('FLEET_HIRE');
                    break;
                  case 'VEHICLE_CARE':
                    soundEngine.playCoin();
                    setCareVehicleId(selectedBusId || 'KEKE_NAPEP');
                    setActiveApp('VEHICLE_CARE');
                    break;
                }
              };

              let iconNode: React.ReactNode = null;
              let label = '';
              let labelClass = 'text-stone-200';
              let badgeNode: React.ReactNode = null;

              switch (appId) {
                case 'DIALER':
                  label = 'Phone';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-700 flex items-center justify-center shadow-lg shadow-emerald-950/40">
                      <Phone className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'DATA_SETTINGS':
                  label = 'Network';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-600 to-zinc-800 border border-white/20 flex items-center justify-center shadow-lg">
                      <Settings className="w-7 h-7 text-sky-300" />
                    </div>
                  );
                  if (mobileDataMb <= 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-stone-900">
                        0MB
                      </span>
                    );
                  }
                  break;
                case 'HOTSPOT':
                  label = 'Hotspot';
                  labelClass = phoneHotspotEnabled ? 'text-indigo-200 font-semibold' : 'text-stone-200';
                  iconNode = (
                    <div
                      className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-lg ${
                        phoneHotspotEnabled
                          ? 'bg-gradient-to-br from-indigo-500 via-sky-500 to-emerald-600 border-emerald-300/70'
                          : 'bg-gradient-to-br from-indigo-700 to-slate-800 border-indigo-400/40'
                      }`}
                    >
                      <Radio className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (phoneHotspotEnabled) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow">
                        ON
                      </span>
                    );
                  }
                  break;
                case 'APP_MARKET':
                  label = 'App Market';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-600 to-violet-700 border border-sky-300/50 flex items-center justify-center shadow-lg">
                      <Store className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'OUTDRIVE_PRO':
                  label = 'OutDrive Pro';
                  labelClass = 'text-emerald-200 font-semibold';
                  iconNode = (
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-900 border border-emerald-300/60 flex items-center justify-center shadow-lg ${
                        !downloadedSet.has('outdrive_pro') ? 'opacity-70 grayscale-[35%]' : ''
                      }`}
                    >
                      <Car className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (!downloadedSet.has('outdrive_pro')) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-sky-500 text-white rounded-full text-[9px] font-black border border-stone-900 shadow">
                        GET
                      </span>
                    );
                  } else if (activeOutDriveJob) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow">
                        TRIP
                      </span>
                    );
                  }
                  break;
                case 'MAPS':
                  label = 'Maps';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-700 border border-teal-300/50 flex items-center justify-center shadow-lg">
                      <MapIcon className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'QCASH':
                  label = 'Qcash';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 via-orange-600 to-amber-600 border border-rose-300/50 flex items-center justify-center shadow-lg">
                      <HandCoins className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (effectiveQcash.activeLoan) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-stone-900">
                        DUE
                      </span>
                    );
                  }
                  break;
                case '9JA_STOCKS':
                  label = '9ja Stocks';
                  labelClass = 'text-emerald-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-green-600 to-teal-900 border border-emerald-300/60 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                      <BarChart3 className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'JOBS':
                  label = 'Jobs';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-950/40">
                      <Briefcase className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'MESSAGES':
                  label = 'Messages';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-950/40">
                      <MessageSquare className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (unreadCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-stone-900 shadow tabular-nums">
                        {unreadCount}
                      </span>
                    );
                  }
                  break;
                case 'SERVER_CONNECT':
                  label = 'Connect';
                  labelClass = 'text-stone-100 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-700 border border-cyan-300/60 flex items-center justify-center shadow-lg shadow-sky-950/60">
                      <Radio className="w-7 h-7 text-white drop-shadow-md" />
                    </div>
                  );
                  if (mpActiveServerId) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {mpRoomSnapshot?.players.length || 1}
                      </span>
                    );
                  }
                  break;
                case 'HOUSING':
                  label = 'Housing';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg shadow-amber-950/40">
                      <Home className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'GUIDE':
                  label = 'Guide';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-950/40">
                      <HelpCircle className="w-7 h-7 text-stone-950" />
                    </div>
                  );
                  break;
                case 'AGS':
                  label = 'AGS';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-700 via-indigo-900 to-slate-900 border border-blue-400/50 flex items-center justify-center shadow-lg shadow-indigo-950/60 relative overflow-hidden ring-1 ring-amber-400/30">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                      <GraduationCap className="w-7 h-7 text-amber-300 drop-shadow-md" />
                    </div>
                  );
                  break;
                case 'SOLAR_FIRST':
                  label = 'SolarFirst';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-emerald-600 border border-yellow-300/50 flex items-center justify-center shadow-lg shadow-amber-950/60 relative overflow-hidden ring-1 ring-emerald-400/30">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                      <Sun className="w-7 h-7 text-yellow-100 drop-shadow-md" />
                    </div>
                  );
                  break;
                case 'TUNDAHEADBUTT':
                  label = 'TundeHeadbutt';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 via-orange-500 to-amber-500 border border-rose-400/60 flex items-center justify-center shadow-lg shadow-rose-950/60 relative overflow-hidden ring-1 ring-amber-400/40">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />
                      <Megaphone className="w-7 h-7 text-white drop-shadow-md" />
                    </div>
                  );
                  if (tundaUnreadCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-stone-900 shadow tabular-nums">
                        {tundaUnreadCount}
                      </span>
                    );
                  }
                  break;
                case 'RANKINGS':
                  label = 'Rankings';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 border border-amber-200/70 flex items-center justify-center shadow-lg shadow-amber-950/60">
                      <Trophy className="w-7 h-7 text-stone-950 drop-shadow-sm" />
                    </div>
                  );
                  break;
                case 'CONTACTS':
                  label = 'Contacts';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-700 border border-teal-300/50 flex items-center justify-center shadow-lg shadow-teal-950/50">
                      <BookUser className="w-7 h-7 text-white" />
                    </div>
                  );
                  badgeNode = (
                    <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-teal-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                      {encounteredNpcIds.length}
                    </span>
                  );
                  break;
                case 'CAR_IMPORT': {
                  label = 'Car Import';
                  labelClass = 'text-stone-200 font-semibold';
                  const pendingImports = importOrders.filter((o) => !o.cleared).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-800 border border-cyan-300/50 flex items-center justify-center shadow-lg shadow-cyan-950/50">
                      <Ship className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (pendingImports > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {pendingImports}
                      </span>
                    );
                  }
                  break;
                }
                case 'SHORT_LET':
                  label = 'Short-Let';
                  labelClass = 'text-stone-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-800 border border-fuchsia-300/50 flex items-center justify-center shadow-lg shadow-purple-950/50">
                      <Hotel className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (bookedHotel) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-stone-900 shadow" />
                    );
                  }
                  break;
                case 'RARE_BNB': {
                  label = 'rareBnB';
                  labelClass = 'text-rose-200 font-semibold';
                  const listedCount = ownedProperties.filter((p) => p.isListedOnRareBnb).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-rose-800 border border-rose-300/60 flex items-center justify-center shadow-lg shadow-rose-950/50">
                      <Home className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (listedCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {listedCount}
                      </span>
                    );
                  }
                  break;
                }
                case 'NAIJA_VEST':
                  label = '9jaVest';
                  labelClass = 'text-amber-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-slate-900 border border-amber-300/60 flex items-center justify-center shadow-lg shadow-amber-950/50">
                      <Bitcoin className="w-7 h-7 text-amber-200" />
                    </div>
                  );
                  break;
                case 'MY_BIZ':
                  label = 'MyBiz';
                  labelClass = 'text-emerald-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-indigo-800 border border-emerald-300/60 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                      <Building2 className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (cbcCompanies.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {cbcCompanies.length}
                      </span>
                    );
                  }
                  break;
                case 'JOPPERMANN':
                  label = 'Joppermann';
                  labelClass = 'text-emerald-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-900 border border-emerald-300/60 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                      <UserCheck className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (officeEmployees.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {officeEmployees.length}
                      </span>
                    );
                  }
                  break;
                case 'PUMP':
                  label = 'Pump';
                  labelClass = 'text-amber-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-rose-700 border border-amber-300/60 flex items-center justify-center shadow-lg shadow-amber-950/50">
                      <Fuel className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (pumpDeliveries.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-amber-300 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {pumpDeliveries.length}
                      </span>
                    );
                  }
                  break;
                case 'RAMAZON': {
                  label = 'Ramazon';
                  labelClass = 'text-cyan-200 font-semibold';
                  const readyToClaim = ramazonShipments.filter(
                    (s) => s.claimedQty < s.qty && (gameState.dayNumber || 1) >= s.arrivalDay
                  ).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-cyan-700 border border-amber-300/60 flex items-center justify-center shadow-lg shadow-amber-950/50">
                      <ShoppingBag className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (readyToClaim > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {readyToClaim}
                      </span>
                    );
                  }
                  break;
                }
                case 'YTUBE':
                  label = 'YTUBE';
                  labelClass = 'text-rose-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-900 border border-rose-300/60 flex items-center justify-center shadow-lg shadow-rose-950/60">
                      <Play className="w-7 h-7 text-white fill-white" />
                    </div>
                  );
                  break;
                case 'DARKWEB': {
                  label = darkwebDownloaded ? 'EkoDarkNet' : 'Get Darkweb';
                  labelClass = 'text-fuchsia-200 font-semibold';
                  const pendingDarkweb = darkwebOrders.filter((o) => !o.completed).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-700 via-purple-900 to-stone-950 border border-fuchsia-400/60 flex items-center justify-center shadow-lg shadow-rose-950/60">
                      {darkwebDownloaded ? (
                        <Flame className="w-7 h-7 text-rose-300" />
                      ) : (
                        <Download className="w-7 h-7 text-fuchsia-300" />
                      )}
                    </div>
                  );
                  if (!darkwebDownloaded) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-fuchsia-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow">
                        APK
                      </span>
                    );
                  } else if (pendingDarkweb > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {pendingDarkweb}
                      </span>
                    );
                  }
                  break;
                }
                case 'MY_ADS':
                  label = 'My Ads';
                  labelClass = 'text-amber-200 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-600 via-purple-700 to-amber-500 border border-fuchsia-300/60 flex items-center justify-center shadow-lg shadow-fuchsia-950/50">
                      <Megaphone className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'FLEET_HIRE': {
                  label = 'Fleet Hire';
                  labelClass = 'text-emerald-200 font-semibold';
                  const activeFleetHires =
                    hiredVehicles && hiredVehicles.length > 0
                      ? hiredVehicles.length
                      : hiredOutBus
                        ? 1
                        : 0;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-800 border border-emerald-300/60 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                      <KeyRound className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (activeFleetHires > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {activeFleetHires}
                      </span>
                    );
                  }
                  break;
                }
                case 'VEHICLE_CARE': {
                  label = 'AutoCare';
                  labelClass = 'text-sky-200 font-semibold';
                  const activeMaint = vehicleMaintenance[selectedBusId];
                  const activeSpec = DEALERSHIP_VEHICLE_MAP[selectedBusId];
                  const hasAc = activeSpec ? activeSpec.hasAC !== false : true;
                  const compHp = activeMaint?.acCompressorHealth ?? (activeMaint?.acWorking === false ? 0 : 100);
                  const engHp = activeMaint?.engineHealth ?? 100;
                  const bodyHp = gameState.bus.durability ?? 100;
                  const fuelPct = gameState.bus.fuelPercent ?? 100;
                  const acFault = hasAc && (activeMaint?.acWorking === false || compHp <= AC_COMPRESSOR_FAIL_THRESHOLD);
                  const alertCount =
                    (engHp < 65 || activeMaint?.engineKnocked ? 1 : 0) +
                    (acFault || (hasAc && compHp < 45) ? 1 : 0) +
                    (bodyHp < 55 ? 1 : 0) +
                    (fuelPct < 20 ? 1 : 0) +
                    ((activeMaint?.damagedParts?.length || 0) > 0 ? 1 : 0);
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-800 border border-sky-300/60 flex items-center justify-center shadow-lg shadow-sky-950/50">
                      <Gauge className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (alertCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-stone-900 shadow tabular-nums">
                        {alertCount}
                      </span>
                    );
                  }
                  break;
                }
              }

              return (
                <button
                  key={appId}
                  type="button"
                  onClick={runAppAction}
                  className={`flex flex-col items-center gap-1.5 active:scale-95 transition-all relative cursor-pointer select-none ${
                    isSelectedForMove
                      ? 'scale-105'
                      : isDimmedTarget
                        ? 'opacity-85 hover:opacity-100'
                        : ''
                  }`}
                >
                  <div
                    className={`rounded-2xl transition-all ${
                      isSelectedForMove
                        ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-stone-950 shadow-[0_0_16px_rgba(250,204,21,0.5)]'
                        : isReorderingApps
                          ? 'ring-1 ring-white/25'
                          : ''
                    }`}
                  >
                    {iconNode}
                  </div>
                  {!isReorderingApps && badgeNode}
                  {isReorderingApps && (
                    <>
                      {appId !== 'APP_MARKET' && onUninstallHomeApp && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUninstallHomeApp(appId);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onUninstallHomeApp(appId);
                            }
                          }}
                          title={`Uninstall ${label}`}
                          className="absolute -top-1 left-1 w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black border border-stone-950 shadow flex items-center justify-center cursor-pointer z-10"
                        >
                          ✕
                        </span>
                      )}
                      <span
                        className={`absolute -top-1 right-1 px-1.5 py-0.5 rounded-full text-[8px] font-mono font-black border border-stone-950 shadow ${
                          isSelectedForMove
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-stone-800 text-stone-200'
                        }`}
                      >
                        {isSelectedForMove ? 'MOVE' : 'SWAP'}
                      </span>
                    </>
                  )}
                  <span className={`text-[11px] truncate max-w-[74px] ${labelClass}`}>
                    {label}
                  </span>
                </button>
              );
            };

            return (
            <div className="flex-1 flex flex-col justify-between p-5 pt-3 overflow-hidden">
              <div>
                {isBatteryLow && (
                  <div className="mb-2 p-2 rounded-xl bg-rose-950/90 border border-rose-500/50 text-[10.5px] text-rose-200 flex items-center justify-between gap-2">
                    <span>🪫 Battery {phoneBattery}% — OutDrive, Ads &amp; Bank transfers paused!</span>
                    {ownPowerBank && pbPercent > 0 && onUsePowerBank ? (
                      <button
                        type="button"
                        onClick={() => onUsePowerBank()}
                        className="px-2 py-0.5 rounded-lg bg-emerald-400 text-stone-950 font-black shrink-0 cursor-pointer"
                      >
                        Use Power Bank
                      </button>
                    ) : !ownPowerBank && onBuyPowerBank ? (
                      <button
                        type="button"
                        onClick={() => onBuyPowerBank('WALLET')}
                        className="px-2 py-0.5 rounded-lg bg-amber-400 text-stone-950 font-black shrink-0 cursor-pointer"
                      >
                        ₦{(POWER_BANK_PRICE / 1000).toFixed(0)}k Bank
                      </button>
                    ) : null}
                  </div>
                )}

                {/* Header Big Clock & Date + Reorder Mode Controls */}
                <div className="pt-1 flex items-start justify-between gap-2 text-white">
                  <div className="min-w-0">
                    <h1 className="text-3xl sm:text-4xl font-extralight tracking-tight font-sans tabular-nums">
                      {gameState.shiftClockDisplay || '08:00 AM'}
                    </h1>
                    <p className="text-[11px] text-stone-300 font-medium mt-0.5 truncate">
                      {formatGameDate(gameState.dayNumber || 1, 'full')} · {gameState.isNightTrip ? '🌙 Night' : '☀️ Day'} · Lagos
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1 shrink-0">
                    {isReorderingApps && (
                      <button
                        type="button"
                        onClick={() => {
                          updateHomeAppOrder(() => [...DEFAULT_HOME_APP_ORDER]);
                          setSelectedMoveAppId(null);
                          soundEngine.playCoin();
                        }}
                        className="h-7 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        title="Reset app icons to default order"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsReorderingApps((v) => !v);
                        setSelectedMoveAppId(null);
                      }}
                      className={`h-7 px-2.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                        isReorderingApps
                          ? 'bg-amber-400 border-amber-300 text-stone-950'
                          : 'bg-white/10 hover:bg-white/15 border-white/15 text-stone-200'
                      }`}
                      title="Reorder or uninstall apps across screens"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      <span>{isReorderingApps ? 'Done' : 'Edit Apps'}</span>
                    </button>
                  </div>
                </div>

                {isReorderingApps && (
                  <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[10px] text-amber-200 flex items-center justify-between gap-2">
                    <span className="truncate">
                      {selectedMoveAppId
                        ? 'Tap another icon (or swipe page) to swap slots'
                        : 'Tap an app icon to pick it up, then tap destination'}
                    </span>
                    {selectedMoveAppId && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleNudgeSelectedApp(-1)}
                          className="w-6 h-6 rounded-md bg-stone-900 border border-amber-400/50 text-amber-300 flex items-center justify-center cursor-pointer"
                          title="Move Left / Earlier Screen"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNudgeSelectedApp(1)}
                          className="w-6 h-6 rounded-md bg-stone-900 border border-amber-400/50 text-amber-300 flex items-center justify-center cursor-pointer"
                          title="Move Right / Next Screen"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Swipeable Multi-Screen App Carousel (8 Apps per 4x2 Screen) */}
              <div
                className="relative w-full overflow-hidden my-auto py-2 touch-pan-y select-none"
                onPointerDown={(e) => {
                  swipeGestureRef.current = {
                    active: true,
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    lockedAxis: 'NONE',
                  };
                  suppressNextAppTapRef.current = false;
                }}
                onPointerMove={(e) => {
                  const g = swipeGestureRef.current;
                  if (!g.active || g.pointerId !== e.pointerId) return;
                  const dx = e.clientX - g.startX;
                  const dy = e.clientY - g.startY;
                  if (g.lockedAxis === 'NONE') {
                    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
                      g.lockedAxis = 'H';
                    } else if (Math.abs(dy) > 12) {
                      g.lockedAxis = 'V';
                    }
                  }
                  if (g.lockedAxis === 'H') {
                    setSwipeDragX(Math.max(-140, Math.min(140, dx)));
                  }
                }}
                onPointerUp={(e) => {
                  const g = swipeGestureRef.current;
                  if (!g.active || g.pointerId !== e.pointerId) return;
                  const dx = e.clientX - g.startX;
                  const dy = e.clientY - g.startY;
                  g.active = false;
                  setSwipeDragX(0);
                  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                    suppressNextAppTapRef.current = true;
                    window.setTimeout(() => {
                      suppressNextAppTapRef.current = false;
                    }, 80);
                    if (dx < 0 && safePage < totalPages - 1) {
                      setHomePageIndex(safePage + 1);
                    } else if (dx > 0 && safePage > 0) {
                      setHomePageIndex(safePage - 1);
                    }
                  }
                }}
                onPointerCancel={() => {
                  swipeGestureRef.current.active = false;
                  setSwipeDragX(0);
                }}
              >
                <div
                  className={`flex ${swipeDragX === 0 ? 'transition-transform duration-300 ease-out' : ''}`}
                  style={{
                    transform: `translate3d(calc(-${safePage * 100}% + ${swipeDragX}px), 0, 0)`,
                  }}
                >
                  {homeAppPages.map((pageApps, pIdx) => (
                    <div
                      key={pIdx}
                      className="w-full shrink-0 grid grid-cols-4 grid-rows-2 gap-y-4 gap-x-2.5 px-0.5 min-h-[188px] content-start"
                    >
                      {pageApps.map((appId) => renderHomeAppIcon(appId))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Screen Indicator Dots + Arrow Controls */}
              <div className="flex items-center justify-center gap-3 pt-1 pb-2">
                <button
                  type="button"
                  onClick={() => setHomePageIndex((p) => Math.max(0, p - 1))}
                  disabled={safePage === 0}
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 text-stone-200 flex items-center justify-center cursor-pointer disabled:cursor-default transition-opacity"
                  aria-label="Previous app page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  {homeAppPages.map((_, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setHomePageIndex(pIdx)}
                      aria-label={`App page ${pIdx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        pIdx === safePage ? 'w-5 bg-amber-400' : 'w-2 bg-white/30 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHomePageIndex((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={safePage >= totalPages - 1}
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 text-stone-200 flex items-center justify-center cursor-pointer disabled:cursor-default transition-opacity"
                  aria-label="Next app page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom App Dock (Tow Service, Chowdeck, Bank, Out Drive) */}
              <div className="w-full bg-stone-900/75 border border-white/10 rounded-3xl p-3 flex items-center justify-around shadow-2xl shrink-0">
                {/* Tow Service */}
                <button
                  onClick={() => {
                    soundEngine.playCoin();
                    setActiveApp('TOW');
                  }}
                  className="flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-700 flex items-center justify-center shadow-md">
                    <Truck className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] font-medium text-stone-300">Tow</span>
                </button>

                {/* Chowdeck */}
                <button
                  onClick={() => setActiveApp('CHOWDECK')}
                  className="flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-md">
                    <Utensils className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] font-medium text-stone-300">Chowdeck</span>
                </button>

                {/* Bank */}
                <button
                  onClick={() => setActiveApp('BANK')}
                  className="flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-700 flex items-center justify-center shadow-md">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] font-medium text-stone-300">Bank</span>
                </button>

                {/* Out Drive (Ride-Hailing, requires App Market install) */}
                <button
                  onClick={() => {
                    soundEngine.playCoin();
                    if (!downloadedSet.has('indrive')) {
                      setMissingAppPrompt('indrive');
                      return;
                    }
                    setActiveApp('OUT_DRIVE');
                  }}
                  className="flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer relative"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-700 flex items-center justify-center shadow-md ${!downloadedSet.has('indrive') ? 'opacity-70 grayscale-[35%]' : ''}`}>
                    <Car className="w-6 h-6 text-stone-950" />
                  </div>
                  {!downloadedSet.has('indrive') && (
                    <span className="absolute -top-1 -right-1 px-1 py-0.5 rounded-md bg-sky-500 text-white text-[8px] font-black">
                      GET
                    </span>
                  )}
                  <span className="text-[10px] font-medium text-stone-200">OutDrive</span>
                </button>
              </div>

              {missingAppPrompt && (() => {
                const missingSpec = APP_MARKET_CATALOG.find((a) => a.id === missingAppPrompt);
                if (!missingSpec) return null;
                return (
                  <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-5">
                    <div className="w-full rounded-3xl bg-slate-900 border border-sky-400/40 p-4 text-center space-y-3 shadow-2xl">
                      <Store className="w-8 h-8 text-sky-400 mx-auto" />
                      <div className="text-sm font-black text-white">{missingSpec.name} Not Installed</div>
                      <p className="text-xs text-slate-300">
                        Download <strong>{missingSpec.name}</strong> ({missingSpec.sizeMb} MB) from App Market to unlock it.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setMissingAppPrompt(null)}
                          className="flex-1 py-2 rounded-xl bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            setMissingAppPrompt(null);
                            setActiveApp('APP_MARKET');
                          }}
                          className="flex-1 py-2 rounded-xl bg-sky-500 text-slate-950 text-xs font-black cursor-pointer"
                        >
                          App Market
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: SERVER CONNECT (JOIN SERVER, INTERACT & COMPETE)     */}
          {/* ======================================================== */}
          {activeApp === 'SERVER_CONNECT' && (() => {
            const roomPlayers = mpRoomSnapshot?.players || [];
            const activeServer = mpRoomSnapshot?.server;
            const currentPlace = (currentPlaceName || 'Lagos Expressway').trim();
            const samePlacePlayers = roomPlayers.filter(
              (p) => (p.placeName || '').toLowerCase() === currentPlace.toLowerCase()
            );

            const sortedRoomPlayers = [...roomPlayers].sort((a, b) => {
              const mode = activeServer?.mode || 'RACE';
              if (mode === 'HIGHEST_FARES') {
                return b.faresCollected - a.faresCollected || b.tripsCompleted - a.tripsCompleted;
              }
              if (mode === 'TOTAL_TRIPS') {
                return b.tripsCompleted - a.tripsCompleted || b.passengersDelivered - a.passengersDelivered;
              }
              if (a.raceFinishedAtMs !== null && b.raceFinishedAtMs !== null) {
                return a.raceFinishedAtMs - b.raceFinishedAtMs;
              }
              if (a.raceFinishedAtMs !== null) return -1;
              if (b.raceFinishedAtMs !== null) return 1;
              return b.raceProgressMeters - a.raceProgressMeters;
            });

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                {/* Header */}
                <div className="h-12 border-b border-stone-800 bg-stone-900/95 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-200 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-xs text-cyan-300 font-mono truncate flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>Server Connect</span>
                      </h2>
                      <div className="text-[10px] font-mono text-stone-400 truncate">
                        {mpConnected ? 'Connected' : mpConnecting ? 'Connecting...' : 'Offline'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-2.5 py-1 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                    <span>Close</span>
                  </button>
                </div>

                {/* Current Place Ribbon */}
                <div className="px-3.5 py-2 bg-stone-900/75 border-b border-stone-800 flex items-center justify-between gap-2 text-[11px] font-mono shrink-0">
                  <div className="flex items-center gap-1.5 text-amber-300 min-w-0">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate font-bold">{currentPlace}</span>
                  </div>
                  {mpActiveServerId && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-bold shrink-0 whitespace-nowrap tabular-nums">
                      {samePlacePlayers.length} Here
                    </span>
                  )}
                </div>

                {scNotice && (
                  <div
                    className={`mx-3.5 mt-2.5 px-3 py-2 rounded-xl border text-[11px] font-mono shrink-0 ${
                      scNotice.kind === 'ok'
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {scNotice.text}
                  </div>
                )}

                {!mpActiveServerId ? (
                  <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                    {!hasInternetGlobal && (
                      <NoDataPromptBanner
                        title="No Data — Lagos Spaces Offline (3.5 MB/min)"
                        onTopUp={() => setActiveApp('DATA_SETTINGS')}
                      />
                    )}
                    {(mpLastJoinError || mpConnectionError || mpServersError) && (
                      <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-mono flex items-center justify-between gap-2">
                        <span className="min-w-0 break-words">
                          {mpLastJoinError || mpConnectionError || mpServersError}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setScNotice(null);
                            mpConnect(true);
                            void refreshServers();
                          }}
                          className="px-2 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/45 text-white font-bold text-[10px] shrink-0 cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {/* Driver & Conductor Co-Op Fare Race Banner */}
                    {onOpenCoopModal && (
                      <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 to-emerald-500/15 border border-amber-400/50 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black font-['Bungee'] text-amber-300 leading-tight">
                              DRIVER + CONDUCTOR CO-OP
                            </div>
                            <div className="text-[10px] text-stone-200 mt-0.5">
                              Share 1 Danfo with a friend or AI teammate · First crew to ₦15,000 wins!
                            </div>
                          </div>
                          <Users className="w-5 h-5 text-amber-300 shrink-0" />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playHorn(false);
                            onClose();
                            onOpenCoopModal();
                          }}
                          className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-[11px] cursor-pointer"
                        >
                          LAUNCH CO-OP FARE RACE
                        </button>
                      </div>
                    )}

                    {/* Competition Mode Selector */}
                    <div className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                          Competition Mode
                        </span>
                        <button
                          onClick={() => {
                            setScNotice(null);
                            mpConnect(true);
                            void refreshServers();
                          }}
                          className="text-[10px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCw className={`w-3 h-3 ${mpServersLoading ? 'animate-spin' : ''}`} />
                          <span>Refresh</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                        {([
                          { id: 'RACE' as MultiplayerCompetitionMode, label: 'Street Race' },
                          { id: 'HIGHEST_FARES' as MultiplayerCompetitionMode, label: 'Fare Hustle' },
                          { id: 'TOTAL_TRIPS' as MultiplayerCompetitionMode, label: 'Total Trips' },
                        ]).map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setJoinMode(m.id)}
                            className={`py-1.5 rounded-lg cursor-pointer whitespace-nowrap ${
                              joinMode === m.id
                                ? 'bg-cyan-400 text-stone-950'
                                : 'text-stone-400 hover:text-white'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Live Servers List */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                        Lagos Live Servers ({mpServers.length})
                      </div>
                      {mpServers.length === 0 ? (
                        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 text-center text-xs text-stone-400 font-mono space-y-2.5">
                          <div>
                            {mpServersLoading || mpConnecting
                              ? 'Loading Lagos servers...'
                              : mpServersError || mpConnectionError || 'No Lagos servers available yet.'}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setScNotice(null);
                              mpConnect(true);
                              void refreshServers();
                            }}
                            className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-[11px] cursor-pointer"
                          >
                            Reload Servers
                          </button>
                        </div>
                      ) : (
                        mpServers.map((srv) => {
                          const isFull = srv.playerCount >= srv.maxPlayers;
                          return (
                            <div
                              key={srv.id}
                              className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2 shadow-md"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <Server className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                    <span className="text-xs font-black text-white truncate">{srv.name}</span>
                                  </div>
                                  <div className="text-[10px] text-stone-400 truncate mt-0.5">{srv.route}</div>
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-stone-950 border border-stone-700 text-[10px] font-mono text-amber-300 font-bold shrink-0 tabular-nums">
                                  {srv.playerCount}/{srv.maxPlayers}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-1">
                                <span className="text-[10px] font-mono text-stone-400 truncate">
                                  {srv.topDriverName ? `Leader: ${srv.topDriverName}` : `Code: ${srv.code}`}
                                </span>
                                <button
                                  disabled={isFull || !hasInternetGlobal}
                                  onClick={async () => {
                                    if (!hasInternetGlobal) {
                                      setScNotice({
                                        text: 'No Data — Top Up Bundle or connect Home Wi-Fi to join Lagos Spaces.',
                                        kind: 'err',
                                      });
                                      return;
                                    }
                                    setScNotice(null);
                                    const ack = await joinServer({
                                      serverId: srv.id,
                                      playerName: playerName || 'Captain',
                                      phoneNumber: phoneNumber7Digit,
                                      busId: selectedBusId || 'KEKE_NAPEP',
                                      colorHex: busColorHex || '#facc15',
                                      placeName: currentPlace,
                                      mode: joinMode,
                                    });
                                    if (ack.ok) {
                                      soundEngine.playCoin();
                                      setScNotice({
                                        text: `Joined ${srv.name} (${ack.snapshot?.players.length || 1} drivers active)`,
                                        kind: 'ok',
                                      });
                                      addFeedMessage(`📡 SERVER CONNECT: Joined ${srv.name} at ${currentPlace}!`);
                                    } else {
                                      setScNotice({
                                        text: ack.error || 'Unable to join server.',
                                        kind: 'err',
                                      });
                                    }
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black font-mono text-[11px] cursor-pointer shrink-0 whitespace-nowrap"
                                >
                                  {!hasInternetGlobal ? 'NO DATA' : isFull ? 'FULL' : 'JOIN SERVER'}
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Joined Server Banner */}
                    <div className="p-3 bg-stone-900/90 border-b border-stone-800 flex items-center justify-between gap-2 shrink-0">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {activeServer?.name || 'Connected Server'}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-400 tabular-nums">
                          {roomPlayers.length}/{activeServer?.maxPlayers || 12} Drivers · Round #{activeServer?.raceRound || 1}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          leaveServer();
                          setScNotice({ text: 'Disconnected from server.', kind: 'ok' });
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>Leave</span>
                      </button>
                    </div>

                    {/* Tabs */}
                    <div className="px-3 pt-2.5 shrink-0">
                      <div className="grid grid-cols-3 gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                        <button
                          onClick={() => setScTab('PLAYERS')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'PLAYERS' ? 'bg-cyan-400 text-stone-950' : 'text-stone-400 hover:text-white'
                          }`}
                        >
                          <Users className="w-3 h-3" />
                          <span>Players ({roomPlayers.length})</span>
                        </button>
                        <button
                          onClick={() => setScTab('COMPETE')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'COMPETE' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                          }`}
                        >
                          <Trophy className="w-3 h-3" />
                          <span>Compete</span>
                        </button>
                        <button
                          onClick={() => setScTab('CHAT')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'CHAT' ? 'bg-emerald-400 text-stone-950' : 'text-stone-400 hover:text-white'
                          }`}
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Chat ({mpChatMessages.length})</span>
                        </button>
                      </div>
                    </div>

                    {/* Tab Body */}
                    <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
                      {scTab === 'PLAYERS' && (
                        <>
                          {roomPlayers.map((p) => {
                            const isMe = p.playerId === mpLocalPlayerId;
                            const isSamePlace =
                              (p.placeName || '').toLowerCase() === currentPlace.toLowerCase();
                            return (
                              <div
                                key={p.playerId}
                                className={`p-3 rounded-2xl border space-y-2 ${
                                  isMe
                                    ? 'bg-amber-400/10 border-amber-400/50'
                                    : isSamePlace
                                    ? 'bg-emerald-950/30 border-emerald-500/40'
                                    : 'bg-stone-900 border-stone-800'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                                      style={{ backgroundColor: p.colorHex || '#facc15' }}
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-black text-white truncate">
                                        {p.name} {isMe ? '(You)' : ''}
                                      </div>
                                      <div className="text-[10px] font-mono text-stone-400 truncate">
                                        {p.busId.replace(/_/g, ' ')} · {p.speedKmH} km/h
                                      </div>
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 max-w-[130px] truncate ${
                                      isSamePlace
                                        ? 'bg-emerald-400 text-stone-950'
                                        : 'bg-stone-800 text-stone-300'
                                    }`}
                                  >
                                    {isSamePlace ? 'SAME PLACE' : p.placeName || 'Expressway'}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between text-[10px] font-mono text-stone-300 bg-stone-950/70 px-2.5 py-1.5 rounded-xl border border-stone-800 tabular-nums">
                                  <span>Fares: ₦{p.faresCollected.toLocaleString()}</span>
                                  <span>Trips: {p.tripsCompleted}</span>
                                  <span>Pax: {p.passengersDelivered}</span>
                                </div>

                                {!isMe && (
                                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                                    <button
                                      onClick={() => {
                                        soundEngine.playHorn(false);
                                        sendInteraction(p.playerId, 'WAVE_HONK');
                                        setScNotice({ text: `Honked & waved at ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-100 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Hand className="w-3 h-3 text-amber-300" />
                                      <span>Honk</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        soundEngine.playHorn(true);
                                        sendInteraction(p.playerId, 'CHALLENGE_SPRINT');
                                        setScNotice({ text: `Sent Sprint Duel to ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Swords className="w-3 h-3" />
                                      <span>Sprint Duel</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        sendInteraction(p.playerId, 'CHALLENGE_FARES');
                                        setScNotice({ text: `Challenged ${p.name} to Fare Hustle!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Coins className="w-3 h-3" />
                                      <span>Fare Duel</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        const tipAmt = 500;
                                        if (onPeerTip) {
                                          if (!onPeerTip(tipAmt, p.name)) {
                                            setScNotice({
                                              text: 'Need ₦500 in Bank Balance to dash another driver.',
                                              kind: 'err',
                                            });
                                            return;
                                          }
                                        }
                                        sendInteraction(p.playerId, 'TIP_NAIRA', tipAmt);
                                        setScNotice({ text: `Sent ₦500 dash to ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>Dash ₦500</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        sendInteraction(p.playerId, 'CHEER');
                                        setScNotice({ text: `Cheered on ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-pink-300 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Sparkles className="w-3 h-3" />
                                      <span>Cheer</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {mpInteractions.length > 0 && (
                            <div className="p-2.5 rounded-2xl bg-stone-900/70 border border-stone-800 space-y-1">
                              <div className="text-[9px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                                Recent Server Activity
                              </div>
                              {mpInteractions.slice(-4).reverse().map((ev) => (
                                <div key={ev.id} className="text-[10px] font-mono text-stone-300 leading-snug">
                                  <span className="text-amber-300 font-bold">{ev.fromName}</span> →{' '}
                                  <span className="text-cyan-300 font-bold">{ev.toName}</span>:{' '}
                                  <span>
                                    {ev.kind === 'WAVE_HONK'
                                      ? 'Honked & Waved'
                                      : ev.kind === 'CHALLENGE_SPRINT'
                                      ? 'Sprint Duel'
                                      : ev.kind === 'CHALLENGE_FARES'
                                      ? 'Fare Hustle Duel'
                                      : ev.kind === 'TIP_NAIRA'
                                      ? `Sent ₦${(ev.amountNaira || 0).toLocaleString()} Dash`
                                      : 'Cheered'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {scTab === 'COMPETE' && (
                        <div className="space-y-3">
                          <div className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                            <div className="text-[10px] font-mono uppercase text-stone-400 font-bold">
                              Active Competition Rule
                            </div>
                            <div className="grid grid-cols-3 gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                              {([
                                { id: 'RACE' as MultiplayerCompetitionMode, label: 'Race' },
                                { id: 'HIGHEST_FARES' as MultiplayerCompetitionMode, label: 'Fares' },
                                { id: 'TOTAL_TRIPS' as MultiplayerCompetitionMode, label: 'Trips' },
                              ]).map((m) => (
                                <button
                                  key={m.id}
                                  onClick={() => setCompetitionMode(m.id)}
                                  className={`py-1.5 rounded-lg cursor-pointer ${
                                    (activeServer?.mode || 'RACE') === m.id
                                      ? 'bg-amber-400 text-stone-950'
                                      : 'text-stone-400 hover:text-white'
                                  }`}
                                >
                                  {m.label}
                                </button>
                              ))}
                            </div>
                            <button
                              onClick={() => {
                                soundEngine.playHorn(false);
                                startRace(activeServer?.raceTargetMeters || 5800, activeServer?.mode || 'RACE');
                                setScNotice({ text: 'Started fresh competition round!', kind: 'ok' });
                              }}
                              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              <span>START FRESH ROUND</span>
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-[10px] font-mono uppercase text-stone-400 font-bold">
                              Live Standings
                            </div>
                            {sortedRoomPlayers.map((p, idx) => {
                              const isMe = p.playerId === mpLocalPlayerId;
                              return (
                                <div
                                  key={p.playerId}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-mono ${
                                    isMe
                                      ? 'bg-amber-400/15 border-amber-400/60 text-white'
                                      : 'bg-stone-900 border-stone-800 text-stone-200'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-black text-amber-400 w-5 shrink-0 tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-bold truncate">
                                        {p.name} {isMe ? '(You)' : ''}
                                      </div>
                                      <div className="text-[10px] text-stone-400 truncate">
                                        {p.placeName || 'Expressway'}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0 tabular-nums font-black">
                                    {(activeServer?.mode || 'RACE') === 'HIGHEST_FARES' ? (
                                      <span className="text-emerald-400">₦{p.faresCollected.toLocaleString()}</span>
                                    ) : (activeServer?.mode || 'RACE') === 'TOTAL_TRIPS' ? (
                                      <span className="text-sky-400">{p.tripsCompleted} trips</span>
                                    ) : (
                                      <span className="text-amber-300">
                                        {p.raceRank ? `🏁 #${p.raceRank}` : `${p.raceProgressMeters}m`}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {scTab === 'CHAT' && (
                        <div className="flex flex-col h-full gap-2">
                          <div className="flex-1 min-h-[220px] max-h-[340px] overflow-y-auto space-y-1.5 bg-stone-900 border border-stone-800 rounded-2xl p-3 font-mono text-[11px]">
                            {mpChatMessages.map((m) => (
                              <div key={m.id} className="leading-snug">
                                <span className={m.isSystem ? 'text-cyan-400 font-bold' : 'text-amber-400 font-bold'}>
                                  {m.sender}:{' '}
                                </span>
                                <span className="text-stone-200">{m.text}</span>
                              </div>
                            ))}
                          </div>
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!hasInternetGlobal) return;
                              const clean = scChatInput.trim();
                              if (!clean) return;
                              const net = onConsumeOnlineData?.(DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN);
                              if (net && !net.ok) return;
                              sendMpChat(clean);
                              setScChatInput('');
                            }}
                            className="flex gap-1.5 shrink-0"
                          >
                            <input
                              type="text"
                              value={scChatInput}
                              disabled={!hasInternetGlobal}
                              onChange={(e) => setScChatInput(e.target.value)}
                              placeholder={hasInternetGlobal ? 'Message drivers in server...' : 'No Data — Top up to chat...'}
                              maxLength={140}
                              className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                            />
                            <button
                              type="submit"
                              disabled={!hasInternetGlobal}
                              className="px-3 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black cursor-pointer shrink-0"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 1: MESSAGES (LANDLORD, NEPA, WIFE, CHAIRMAN) */}
          {/* ======================================================== */}
          {activeApp === 'MESSAGES' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => { setActiveApp('HOME'); setSelectedMessage(null); }}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <h2 className="font-bold text-sm text-white">Lagos Messages</h2>
              </div>

              {selectedMessage ? (
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  <div className="flex items-center gap-2 border-b border-stone-800 pb-3">
                    <span className="text-2xl">{selectedMessage.avatar}</span>
                    <div>
                      <div className="font-bold text-sm text-white">{selectedMessage.sender}</div>
                      <div className="text-[10px] text-stone-400 font-mono">
                        {selectedMessage.timestamp} · Expires in{' '}
                        {Math.max(
                          1,
                          (selectedMessage.expiresDay ??
                            (selectedMessage.createdDay ?? gameState.dayNumber ?? 1) + PHONE_MESSAGE_EXPIRY_DAYS) -
                            (gameState.dayNumber || 1)
                        )}
                        d
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl text-xs text-stone-200 leading-relaxed">
                    {selectedMessage.fullText}
                  </div>

                  {selectedMessage.actionRequired && selectedMessage.costNaira && (
                    <div className="p-3 bg-amber-400/10 border border-amber-400/40 rounded-xl space-y-2">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        {selectedMessage.actionRequired === 'DANFO_OFFER'
                          ? `Rustic Danfo Down Payment: ₦${selectedMessage.costNaira.toLocaleString()}`
                          : selectedMessage.actionRequired === 'DANFO_WEEKLY_PAY'
                            ? `Weekly Danfo Installment: ₦${selectedMessage.costNaira.toLocaleString()}`
                            : `Urgent Payment Required: ₦${selectedMessage.costNaira.toLocaleString()}`}
                      </div>
                      <button
                        onClick={() => {
                          if (selectedMessage.actionRequired === 'DANFO_OFFER') {
                            if (onAcceptDanfoOffer?.()) setSelectedMessage(null);
                            return;
                          }
                          if (selectedMessage.actionRequired === 'DANFO_WEEKLY_PAY') {
                            if (onPayDanfoWeekly?.()) setSelectedMessage(null);
                            return;
                          }
                          const action =
                            selectedMessage.actionRequired === 'PAY_RENT'
                              ? 'RENT'
                              : selectedMessage.actionRequired === 'PAY_NEPA'
                                ? 'NEPA'
                                : 'LEVY';
                          handlePayBill(action, selectedMessage.costNaira!);
                          setSelectedMessage(null);
                        }}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs rounded-lg shadow font-mono cursor-pointer"
                      >
                        {selectedMessage.actionRequired === 'DANFO_OFFER'
                          ? `ACCEPT DANFO DEAL (₦${selectedMessage.costNaira.toLocaleString()})`
                          : selectedMessage.actionRequired === 'DANFO_WEEKLY_PAY'
                            ? `PAY WEEKLY ₦${selectedMessage.costNaira.toLocaleString()}`
                            : `PAY VIA BANK (₦${selectedMessage.costNaira.toLocaleString()})`}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto divide-y divide-stone-900">
                  {gameState.messages.map((m) => {
                    const unread = isMsgUnread(m);
                    const daysLeft = Math.max(
                      1,
                      (m.expiresDay ?? (m.createdDay ?? gameState.dayNumber ?? 1) + PHONE_MESSAGE_EXPIRY_DAYS) -
                        (gameState.dayNumber || 1)
                    );
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleOpenMessage(m)}
                        className="w-full p-3.5 text-left flex items-start gap-3 hover:bg-stone-900/60 transition-colors cursor-pointer"
                      >
                        <span className="text-2xl shrink-0">{m.avatar}</span>
                        <div className="flex-1 overflow-hidden">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs truncate ${unread ? 'font-black text-white' : 'font-semibold text-stone-300'}`}>
                              {m.sender}
                            </span>
                            <span className="text-[10px] font-mono text-stone-500 shrink-0">
                              {m.timestamp} · {daysLeft}d left
                            </span>
                          </div>
                          <p className={`text-xs truncate mt-0.5 ${unread ? 'text-stone-200 font-medium' : 'text-stone-500'}`}>
                            {m.preview}
                          </p>
                        </div>
                        {unread && (
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 self-center" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: TOW SERVICE (ROADSIDE ASSIST TO NEAREST GAS / MECHANIC) */}
          {/* ======================================================== */}
          {activeApp === 'TOW' && (() => {
            const curZ = currentDistanceMeters ?? gameState.distanceTraveledMeters ?? 0;
            const gasTargets = [
              { name: 'Conoil Express Service Bay', z: 210 },
              { name: 'Total Energies Express Plaza', z: 520 },
              { name: 'Oando Mega Petrol Station', z: 1750 },
            ];
            const mechTargets = [
              { name: 'Baba Suwe Mechanic Compound', z: 95 },
              { name: 'Ladipo Auto Mechanic Village', z: 1160 },
              { name: 'Surulere / Costain Mechanic Yard', z: 2295 },
            ];
            const nearestGas = gasTargets.reduce((best, item) =>
              Math.abs(item.z - curZ) < Math.abs(best.z - curZ) ? item : best
            );
            const nearestMech = mechTargets.reduce((best, item) =>
              Math.abs(item.z - curZ) < Math.abs(best.z - curZ) ? item : best
            );
            const gasDist = Math.round(Math.abs(nearestGas.z - curZ));
            const mechDist = Math.round(Math.abs(nearestMech.z - curZ));
            const chosenTarget = selectedTowDest === 'GAS' ? nearestGas : nearestMech;
            const chosenDist = selectedTowDest === 'GAS' ? gasDist : mechDist;
            const towFee = Math.min(5500, 1500 + Math.round(chosenDist * 3));
            const totalFunds = gameState.walletNaira + (gameState.bankBalanceNaira || 0);
            const canAfford = totalFunds >= towFee;

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                  <button onClick={() => setActiveApp('HOME')}>
                    <ArrowLeft className="w-5 h-5 text-stone-300" />
                  </button>
                  <h2 className="font-bold text-sm text-orange-400 font-mono">Lagos Roadside Tow Service</h2>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {/* Vehicle Status */}
                  <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                      <span>{gameState.bus.name}</span>
                      <span className="font-mono text-stone-400 tabular-nums">{Math.round(curZ)}m Marker</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-stone-950 rounded-xl p-2.5 border border-stone-800">
                        <div className="text-[10px] text-stone-400">Fuel Level</div>
                        <div className={`font-black font-mono text-sm tabular-nums ${gameState.bus.fuelPercent <= 15 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {Math.round(gameState.bus.fuelPercent)}%
                        </div>
                      </div>
                      <div className="bg-stone-950 rounded-xl p-2.5 border border-stone-800">
                        <div className="text-[10px] text-stone-400">Engine Health</div>
                        <div className={`font-black font-mono text-sm tabular-nums ${gameState.bus.durability <= 30 ? 'text-red-400' : 'text-sky-400'}`}>
                          {Math.round(gameState.bus.durability)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Destination Selector */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-black uppercase tracking-wider text-stone-400">
                      Choose Tow Destination
                    </div>

                    <button
                      onClick={() => setSelectedTowDest('GAS')}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        selectedTowDest === 'GAS'
                          ? 'bg-emerald-950/60 border-emerald-400 text-white'
                          : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <Fuel className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-black">Nearest Petrol Station</div>
                          <div className="text-[11px] text-stone-400">{nearestGas.name}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xs font-black text-emerald-400">{gasDist}m</div>
                        <div className="text-[10px] text-stone-400">₦{Math.min(5500, 1500 + gasDist * 3).toLocaleString()}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedTowDest('MECHANIC')}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        selectedTowDest === 'MECHANIC'
                          ? 'bg-amber-950/60 border-amber-400 text-white'
                          : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-black">Nearest Mechanic Yard</div>
                          <div className="text-[11px] text-stone-400">{nearestMech.name}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xs font-black text-amber-400">{mechDist}m</div>
                        <div className="text-[10px] text-stone-400">₦{Math.min(5500, 1500 + mechDist * 3).toLocaleString()}</div>
                      </div>
                    </button>
                  </div>

                  {/* Fee & Confirm */}
                  <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-400">Distance to {chosenTarget.name}:</span>
                      <span className="font-mono font-bold text-white tabular-nums">{chosenDist}m</span>
                    </div>
                    <div className="flex items-center justify-between text-sm border-t border-stone-800 pt-2">
                      <span className="font-bold text-stone-300">Flatbed Tow Fee:</span>
                      <span className="font-mono font-black text-orange-400 tabular-nums">₦{towFee.toLocaleString()}</span>
                    </div>

                    {!onRequestTow && (
                      <p className="text-[11px] text-amber-300">
                        Start driving on the road first to call a flatbed tow truck to your vehicle.
                      </p>
                    )}

                    <button
                      disabled={!onRequestTow || !canAfford}
                      onClick={() => {
                        if (!onRequestTow || !canAfford) return;
                        soundEngine.playPosBeep(true);
                        onClose();
                        onRequestTow(selectedTowDest, chosenTarget.name, towFee);
                      }}
                      className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black uppercase text-xs tracking-wider cursor-pointer transition"
                    >
                      {!canAfford
                        ? `Insufficient Funds (Need ₦${towFee.toLocaleString()})`
                        : `Dispatch Tow Truck · ₦${towFee.toLocaleString()}`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 2: BANK (DIGITAL TRANSFERS, MONTHLY BILLS & SHOP)    */}
          {/* ======================================================== */}
          {activeApp === 'BANK' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setActiveApp('HOME')}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <h2 className="font-bold text-sm text-purple-400 font-mono">Eko Trust Mobile Bank</h2>
              </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
                {!hasInternetGlobal && (
                  <NoDataPromptBanner
                    title="No Data — Eko Trust Bank Offline (1.0 MB/action)"
                    onTopUp={() => setActiveApp('DATA_SETTINGS')}
                  />
                )}
                {/* Digital Bank Account Balance Card (No Cash Deposit/Withdraw on Phone) */}
                <div className="p-4 bg-gradient-to-br from-indigo-900 via-purple-900 to-stone-900 rounded-2xl border border-purple-500/30 text-white shadow-xl space-y-2.5">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-purple-300 tracking-wider">
                      Digital Bank Balance
                    </div>
                    <div className="text-2xl font-black font-mono text-sky-300 tabular-nums">
                      ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-stone-300">Physical Pocket Cash:</span>
                    <span className="text-emerald-400 font-black tabular-nums">
                      ₦{gameState.walletNaira.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[10px] text-purple-200/80 font-mono leading-snug bg-black/25 px-2.5 py-1.5 rounded-xl border border-white/10">
                    Cash deposits &amp; withdrawals happen in person at roadside POS umbrellas or the Bank Hall.
                  </div>
                </div>

                {/* Bank App Navigation Tabs */}
                <div className="grid grid-cols-3 gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                  <button
                    onClick={() => setBankTab('OVERVIEW')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      bankTab === 'OVERVIEW' ? 'bg-purple-600 text-white' : 'text-stone-400'
                    }`}
                  >
                    Bills &amp; Feed
                  </button>
                  <button
                    onClick={() => setBankTab('TRANSFER')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      bankTab === 'TRANSFER' ? 'bg-purple-600 text-white' : 'text-stone-400'
                    }`}
                  >
                    Transfer
                  </button>
                  <button
                    onClick={() => setBankTab('SHOP')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      bankTab === 'SHOP' ? 'bg-purple-600 text-white' : 'text-stone-400'
                    }`}
                  >
                    Online Buy
                  </button>
                </div>

                {bankTab === 'TRANSFER' && (
                  <div className="space-y-3 bg-stone-900 border border-stone-800 rounded-2xl p-3">
                    <div className="text-[11px] font-bold text-white flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-purple-400" />
                      <span>Instant Naira Bank Transfer</span>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-stone-400">Select Beneficiary</label>
                      <div className="flex flex-wrap gap-1">
                        {[
                          'Conductor Rasaki',
                          'Mechanic Baba Kazeem',
                          'Park Chairman',
                          'Landlord Chief',
                          'OPay External',
                        ].map((person) => (
                          <button
                            key={person}
                            onClick={() => setTransferRecipient(person)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-mono cursor-pointer border ${
                              transferRecipient === person
                                ? 'bg-purple-600 border-purple-400 text-white font-bold'
                                : 'bg-stone-950 border-stone-800 text-stone-400'
                            }`}
                          >
                            {person}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-stone-400">Amount (₦)</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[500, 1000, 2000, 5000].map((amt) => (
                          <button
                            key={amt}
                            onClick={() => setTransferAmount(amt)}
                            className={`py-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer border ${
                              transferAmount === amt
                                ? 'bg-emerald-500 border-emerald-400 text-stone-950'
                                : 'bg-stone-950 border-stone-800 text-stone-300'
                            }`}
                          >
                            ₦{amt.toLocaleString()}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min={100}
                        max={500000}
                        step={100}
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full mt-1.5 px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-white font-mono text-xs"
                      />
                    </div>

                    <button
                      onClick={handleRecipientTransfer}
                      disabled={!hasInternetGlobal || isBatteryLow || (gameState.bankBalanceNaira || 0) < transferAmount || transferAmount < 100}
                      className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-xs rounded-xl font-mono cursor-pointer"
                    >
                      {!hasInternetGlobal
                        ? '📵 NO DATA — TOP UP TO SEND TRANSFER'
                        : isBatteryLow
                          ? '🪫 LOW BATTERY (<=5%): CHARGE PHONE FIRST'
                          : `SEND ₦${(transferAmount || 0).toLocaleString()} FROM BANK`}
                    </button>
                  </div>
                )}

                {bankTab === 'SHOP' && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">
                      Online Store (Debits Bank Balance Directly · 1.0 MB/order)
                    </div>
                    {[
                      { id: 'online-fuel', name: 'Fuel Voucher (+25% Tank)', price: 1800, icon: '⛽', desc: 'Delivered to your Danfo immediately', kind: 'FUEL' as const },
                      { id: 'online-boost', name: 'Nitro Boost Pack (+2 Canisters)', price: 1200, icon: '🚀', desc: 'Restocks highway boost canisters', kind: 'BOOST' as const },
                      { id: 'online-snack', name: 'Gala & Lacasera Combo', price: 900, icon: '🥐', desc: '+35 Hunger & +18 Energy', kind: 'SNACK' as const },
                      { id: 'online-coolant', name: 'Coolant & Patch Kit', price: 1100, icon: '🧊', desc: 'Cools engine & +15% Bus Health', kind: 'COOLANT' as const },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl shrink-0">{item.icon}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-white truncate">{item.name}</div>
                            <div className="text-[10px] text-stone-400 truncate">{item.desc}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleBankOnlinePurchase(item)}
                          disabled={!hasInternetGlobal || (gameState.bankBalanceNaira || 0) < item.price}
                          className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] rounded-lg font-mono shrink-0 cursor-pointer"
                        >
                          ₦{item.price.toLocaleString()}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {bankTab === 'OVERVIEW' && (
                  <div className="space-y-2">
                    {danfoLoanState && (danfoLoanState.unlocked || danfoLoanState.accepted) && (
                      <div className="p-3 bg-amber-500/10 border border-amber-400/40 rounded-xl space-y-2 mb-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-xs text-amber-300">
                            🚌 Rustic Danfo Plan (₦7M Total)
                          </div>
                          <span className="text-[10px] font-mono text-amber-200">
                            {danfoLoanState.paidOff
                              ? 'PAID IN FULL'
                              : danfoLoanState.accepted
                                ? `Bal: ₦${danfoLoanState.balanceNaira.toLocaleString()}`
                                : '₦200K Down'}
                          </span>
                        </div>
                        {!danfoLoanState.accepted ? (
                          <button
                            onClick={() => onAcceptDanfoOffer?.()}
                            className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] rounded-lg font-mono cursor-pointer"
                          >
                            ACCEPT DANFO BUS (₦200,000 DOWN)
                          </button>
                        ) : !danfoLoanState.paidOff && danfoLoanState.balanceNaira > 0 ? (() => {
                          const weeklyMin = Math.min(danfoLoanState.installmentNaira || 50000, danfoLoanState.balanceNaira);
                          const bankBal = gameState.bankBalanceNaira || 0;
                          const clampedCustom = Math.min(
                            danfoLoanState.balanceNaira,
                            Math.max(1000, Math.round(customLoanPay || weeklyMin))
                          );
                          const payFromBank = (amt: number) => {
                            const ok = onPayDanfoWeekly?.(amt, 'BANK');
                            if (ok) {
                              setBankLogs((prev) => [
                                {
                                  id: `tx-loan-${Date.now()}`,
                                  title: 'Rustic Danfo Loan Payment',
                                  amount: Math.min(amt, danfoLoanState.balanceNaira),
                                  kind: 'DEBIT',
                                  time: gameState.shiftClockDisplay || '08:00 AM',
                                },
                                ...prev.slice(0, 9),
                              ]);
                            }
                          };
                          return (
                            <div className="space-y-2">
                              <div className="text-[10px] text-stone-300 font-mono">
                                Weekly min: ₦50,000 · Next due: {formatGameDate(danfoLoanState.nextPayDay, 'short')} (Today: {formatGameDate(danfoLoanState.currentDay, 'short')})
                              </div>
                              <div className="grid grid-cols-4 gap-1">
                                {[
                                  { label: '₦50k Min', val: weeklyMin },
                                  { label: '₦100k', val: Math.min(100000, danfoLoanState.balanceNaira) },
                                  { label: '₦250k', val: Math.min(250000, danfoLoanState.balanceNaira) },
                                  { label: 'Pay Full', val: danfoLoanState.balanceNaira },
                                ].map((preset) => (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setCustomLoanPay(preset.val)}
                                    className={`py-1 rounded-lg text-[9px] font-mono font-bold border cursor-pointer ${
                                      clampedCustom === preset.val
                                        ? 'bg-amber-400 border-amber-300 text-stone-950'
                                        : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-600'
                                    }`}
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={1000}
                                  max={danfoLoanState.balanceNaira}
                                  step={5000}
                                  value={customLoanPay}
                                  onChange={(e) => setCustomLoanPay(Math.max(0, Number(e.target.value) || 0))}
                                  className="w-28 px-2 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-white font-mono text-[11px]"
                                />
                                <button
                                  type="button"
                                  disabled={bankBal < clampedCustom}
                                  onClick={() => payFromBank(clampedCustom)}
                                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] rounded-lg font-mono cursor-pointer truncate px-2"
                                >
                                  PAY ₦{clampedCustom.toLocaleString()} FROM BANK
                                </button>
                              </div>
                            </div>
                          );
                        })() : null}
                      </div>
                    )}

                    <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Monthly Bills &amp; Taxes (Bank Pay Only)
                    </div>

                    {/* Electricity Tariff Band Selector (Band A / B / C / D) & Consumption Summary */}
                    <div className="p-3 bg-stone-900 border border-amber-400/30 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 shrink-0" />
                          <span>DisCo Tariff Feeder · {computedPowerSummary.powerSourceLabel}</span>
                        </div>
                        <span className="text-[10px] font-mono text-stone-300 font-bold shrink-0">
                          {computedPowerSummary.totalDailyUnits} kWh/day
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1">
                        {(['A', 'B', 'C', 'D'] as PowerBandId[]).map((bId) => {
                          const cfg = POWER_BAND_CONFIGS[bId];
                          const isSelected = activePowerBand === bId;
                          return (
                            <button
                              key={bId}
                              type="button"
                              onClick={() => {
                                if (onSelectPowerBand) {
                                  onSelectPowerBand(bId);
                                } else {
                                  setGameState((prev) => ({ ...prev, powerBand: bId }));
                                  addFeedMessage(`⚡ Switched home feeder to Band ${bId} (₦${cfg.tariffPerUnitNaira}/kWh · ~${cfg.dailyHours}h/day).`);
                                }
                              }}
                              className={`py-1.5 px-1 rounded-lg border text-center font-mono transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-amber-400 text-stone-950 border-amber-300 font-black'
                                  : 'bg-stone-950 text-stone-300 border-stone-800 hover:border-amber-400/50'
                              }`}
                            >
                              <div className="text-[10px] font-black">Band {bId}</div>
                              <div className="text-[8px] opacity-85">₦{cfg.tariffPerUnitNaira}/u</div>
                              <div className="text-[8px] opacity-75">{cfg.dailyHours}h/d</div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-[10px] font-mono text-stone-400 flex flex-wrap items-center justify-between gap-1 pt-0.5 border-t border-stone-800/80">
                        <span>
                          Home {computedPowerSummary.baseHomeUnits}u + Items {computedPowerSummary.applianceUnits}u
                          {computedPowerSummary.evChargingUnits > 0 ? ` + EV ${computedPowerSummary.evChargingUnits}u` : ''}
                        </span>
                        <span className={computedPowerSummary.solarPoweredNow ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                          {computedPowerSummary.solarPoweredNow
                            ? `☀️ Solar -${computedPowerSummary.solarCoveragePercent}% → ₦${computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}/mo`
                            : `Est. ₦${computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}/mo`}
                        </span>
                      </div>
                    </div>

                    {/* 1. Monthly NEPA Electricity Bill */}
                    {(() => {
                      const nepaDue = Math.max(0, gameState.nepaBillDue ?? 0);
                      const nextNepaDay = gameState.nextNepaDueDay || ((gameState.dayNumber || 1) + 30);
                      const canPayNepa = nepaDue > 0 && (gameState.bankBalanceNaira || 0) >= nepaDue;
                      return (
                        <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-white flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">EKEDC / NEPA Power (Band {activePowerBand})</span>
                            </div>
                            <div className="text-[10px] text-stone-400 font-mono truncate">
                              {nepaDue > 0
                                ? `Monthly · Due ${formatGameDate(nextNepaDay, 'short')}`
                                : `PAID ✓ · Next bill ${formatGameDate(nextNepaDay, 'short')}`}
                            </div>
                          </div>
                          <button
                            disabled={nepaDue <= 0 || !canPayNepa}
                            onClick={() => handlePayBill('NEPA', nepaDue)}
                            className={`px-3 py-1.5 font-black text-xs rounded-lg font-mono shrink-0 tabular-nums cursor-pointer ${
                              nepaDue <= 0
                                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default'
                                : canPayNepa
                                ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {nepaDue <= 0 ? 'PAID ✓' : `PAY ₦${nepaDue.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })()}

                    {/* 2. Monthly Landlord House Rent */}
                    {(() => {
                      const rentDue = Math.max(0, gameState.rentDue ?? 0);
                      const nextRentDay = gameState.nextRentDueDay || ((gameState.dayNumber || 1) + 30);
                      const interestTotal = Math.max(0, gameState.rentInterestTotalNaira || 0);
                      const isOverdue = rentDue > 0 && (gameState.dayNumber || 1) > nextRentDay;
                      const canPayRent = rentDue > 0 && (gameState.bankBalanceNaira || 0) >= rentDue;
                      return (
                        <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-white flex items-center gap-1.5">
                              <Home className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="truncate">{gameState.house.title} Rent</span>
                            </div>
                            <div className={`text-[10px] font-mono truncate ${isOverdue || interestTotal > 0 ? 'text-rose-400 font-bold' : 'text-stone-400'}`}>
                              {rentDue > 0
                                ? isOverdue || interestTotal > 0
                                  ? `OVERDUE (Due ${formatGameDate(nextRentDay, 'short')}) · +₦${interestTotal.toLocaleString()} interest`
                                  : `Due ${formatGameDate(nextRentDay, 'short')} · 10%/day late fee after due date`
                                : `PAID ✓ · Next Payment: ${formatGameDate(nextRentDay, 'short')}`}
                            </div>
                          </div>
                          <button
                            disabled={rentDue <= 0 || !canPayRent}
                            onClick={() => handlePayBill('RENT', rentDue)}
                            className={`px-3 py-1.5 font-black text-xs rounded-lg font-mono shrink-0 tabular-nums cursor-pointer ${
                              rentDue <= 0
                                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default'
                                : canPayRent
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {rentDue <= 0 ? 'PAID ✓' : `PAY ₦${rentDue.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })()}

                    {/* 3. Park Chairman Union Tax */}
                    <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">Park Chairman Union Levy</span>
                        </div>
                        <div className="text-[10px] text-stone-400 font-mono truncate">
                          Third Mainland pass: ₦3,500
                        </div>
                      </div>
                      <button
                        disabled={(gameState.bankBalanceNaira || 0) < 3500}
                        onClick={() => handlePayBill('LEVY', 3500)}
                        className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs rounded-lg font-mono shrink-0 tabular-nums cursor-pointer"
                      >
                        PAY ₦3,500
                      </button>
                    </div>
                  </div>
                )}

                {/* Live Bank & NURTW Expense Ledger */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">
                      Recent Bank &amp; Union Activity
                    </div>
                    {(() => {
                      const curDay = gameState.dayNumber || 1;
                      const ticketPaid = Boolean(
                        gameState.dailyTicketPaid &&
                          (gameState.dailyTicketPaidDay ?? curDay) === curDay
                      );
                      return (
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9px] font-mono font-black ${
                            ticketPaid
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                          }`}
                        >
                          {ticketPaid ? 'TICKET: PAID' : 'TICKET: UNPAID'}
                        </span>
                      );
                    })()}
                  </div>
                  {(() => {
                    const persisted = (gameState.financeLogs || []).map((entry) => ({
                      id: entry.id,
                      title: entry.title,
                      amount: entry.amount,
                      kind: entry.kind,
                      time: `Day ${entry.dayNumber} · ${entry.time}`,
                    }));
                    const merged = persisted.length > 0 ? persisted : bankLogs;
                    return merged.slice(0, 10).map((log) => (
                      <div
                        key={log.id}
                        className="px-2.5 py-2 bg-stone-900/70 border border-stone-800/80 rounded-xl flex items-center justify-between text-[11px] font-mono gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-stone-200 truncate">{log.title}</div>
                          <div className="text-[9px] text-stone-500">{log.time}</div>
                        </div>
                        {log.amount > 0 && (
                          <span
                            className={`shrink-0 ${
                              log.kind === 'CREDIT' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'
                            }`}
                          >
                            {log.kind === 'CREDIT' ? '+' : '-'}₦{log.amount.toLocaleString()}
                          </span>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP 3: CHOWDECK (LAGOS FOOD TAKEOUT) */}
          {/* ======================================================== */}
          {activeApp === 'CHOWDECK' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setActiveApp('HOME')}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <div>
                  <h2 className="font-bold text-sm text-red-500 font-mono">Chowdeck Lagos</h2>
                  <span className="text-[9px] text-stone-400">
                    Delivers to Bag · Store in Fridge/Cupboard (3d fresh)
                  </span>
                </div>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {CHOWDECK_MENU.map((food) => (
                  <div
                    key={food.id}
                    className="p-3 bg-stone-900 border border-stone-800 rounded-2xl flex items-center justify-between gap-3 shadow-md"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-3xl shrink-0">{food.icon}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white">{food.name}</div>
                        <div className="text-[10px] text-stone-400">{food.restaurant}</div>
                        <div className="text-[10px] font-mono text-emerald-400 font-bold mt-0.5 tabular-nums">
                          ₦{food.price.toLocaleString()} • +{food.hungerGain} Hunger · +{food.energyGain} Energy
                        </div>
                        <div className="text-[9px] font-mono text-amber-300/85 mt-0.5">
                          Delivered to Bag · Spoils after 3 days
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOrderFood(food)}
                      className="min-h-[40px] px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs rounded-xl shadow shrink-0 font-mono cursor-pointer"
                    >
                      ORDER
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP 4: HOUSING INFO (READ-ONLY RESIDENCE & UTILITY STATUS) */}
          {/* ======================================================== */}
          {activeApp === 'HOUSING' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setActiveApp('HOME')}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <h2 className="font-bold text-sm text-amber-400">House Info &amp; Utilities</h2>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5">
                {/* Current Home Overview Card */}
                <div className="p-4 bg-stone-900 border border-amber-400/40 rounded-2xl space-y-3 shadow-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase font-mono font-bold text-amber-400 tracking-wider">
                        Current Residence
                      </div>
                      <div className="font-black text-base text-white mt-0.5">{gameState.house.title}</div>
                      <div className="text-[11px] text-stone-400">{gameState.house.location}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] text-stone-400 font-mono">
                        {gameState.house.isOwned ? 'TENURE' : 'MONTHLY RENT'}
                      </div>
                      <div className="font-mono font-black text-xs text-emerald-400">
                        {gameState.house.isOwned
                          ? 'Owned Outright'
                          : `₦${gameState.house.rentCost.toLocaleString()}/mo`}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed border-t border-stone-800/80 pt-2.5">
                    {gameState.house.description}
                  </p>

                  {/* Property & Utility Specs Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">NEPA / ELECTRICITY</span>
                      <strong className={computedPowerSummary.effectivePowerOn ? 'text-emerald-400' : 'text-rose-400'}>
                        {computedPowerSummary.solarPoweredNow
                          ? '☀️ Solar ON'
                          : computedPowerSummary.generatorPoweredNow
                          ? '🔌 Gen ON'
                          : computedPowerSummary.gridOnlineNow
                          ? `⚡ Band ${activePowerBand} ON`
                          : '🌑 Blackout'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">GENERATOR</span>
                      <strong className={gameState.house.hasGenerator ? 'text-emerald-400' : 'text-stone-500'}>
                        {gameState.house.hasGenerator
                          ? `🔌 ${(gameState.house.generatorFuelLiters ?? 0).toFixed(1)}/${gameState.house.generatorFuelCapacityLiters ?? 12}L (${litersToGallons(gameState.house.generatorFuelLiters ?? 0).toFixed(1)}g)`
                          : 'Not Installed'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">COMFORT RATING</span>
                      <strong className="text-amber-300">{gameState.house.comfortRating} / 100</strong>
                    </div>

                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">KITCHEN / STOVE</span>
                      <strong className={gameState.house.hasStove ? 'text-sky-400' : 'text-stone-500'}>
                        {gameState.house.hasStove ? 'Available' : 'Not Installed'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">FREE PARKING BAYS</span>
                      <strong className={getParkingSlotsForHouse((HOUSE_TIERS[homeTierIndex]?.id || 'FACE_ME_I_SLAP_YOU') as HouseTierId, apartmentUnitType) > 0 ? 'text-sky-400' : 'text-stone-500'}>
                        {(() => {
                          const slots = getParkingSlotsForHouse((HOUSE_TIERS[homeTierIndex]?.id || 'FACE_ME_I_SLAP_YOU') as HouseTierId, apartmentUnitType);
                          return slots > 0 ? `${slots} Free ${slots === 1 ? 'Slot' : 'Slots'}` : 'Street Parking';
                        })()}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-stone-950 rounded-xl border border-stone-800">
                      <span className="text-stone-400 block text-[9px]">WALL MPPT &amp; BATTERIES</span>
                      <strong className={solarBatteryCount > 0 ? 'text-emerald-400' : 'text-stone-500'}>
                        {solarBatteryCount > 0
                          ? `${solarBatteryCount}/6 ${solarBatteryType === 'LITHIUM' ? 'LiFePO4' : 'Lead-Acid'}`
                          : activeSolarPkgId
                          ? 'Wall MPPT Only'
                          : 'None Installed'}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setActiveApp('RARE_BNB');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 font-bold text-[11px] font-mono cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Home className="w-3.5 h-3.5 text-rose-300" />
                    <span>Open rareBnB · Manage Properties &amp; 2004 Apartments</span>
                  </button>
                </div>

                {/* Home Generator Control & Refuel / Rikano Upgrade Card */}
                {(() => {
                  const hasGen = Boolean(gameState.house.hasGenerator);
                  const genModel = (gameState.house.generatorModel || 'BETTER_PASS') as HomeGeneratorModelId;
                  const genSpec = HOME_GENERATOR_MODELS[genModel] || HOME_GENERATOR_MODELS.BETTER_PASS;
                  const isRikanoHome = genModel === 'RIKANO_250KVA';
                  const genFuel = gameState.house.generatorFuelLiters ?? 0;
                  const genCap = gameState.house.generatorFuelCapacityLiters ?? genSpec.tankCapacityLiters;
                  const genOn = Boolean(gameState.house.generatorOn);
                  const genHp = Math.round(generatorHealth ?? gameState.generatorHealth ?? 100);
                  const filledCan = (gameState.jerrycans || []).find((j) => j.filledLiters > 0.1);
                  const svcCost = getGeneratorServiceCost(genModel);
                  const svcStatus = isRikanoHome
                    ? computeRikanoServiceStatus(gameState.dayNumber || 1, gameState.house.generatorLastServiceDay)
                    : null;
                  const rikanoPrice = getHomeGeneratorPrice('RIKANO_250KVA', selectedHomeRikanoTank);
                  const canAffordRikano = gameState.walletNaira + (gameState.bankBalanceNaira ?? 0) >= rikanoPrice;
                  return (
                    <div className="p-3.5 bg-stone-900 border border-amber-400/35 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                          {isRikanoHome ? '🛢️ Rikano 250kVA Diesel Backup' : '🔌 Home Generator & Backup'}
                        </span>
                        {hasGen && (
                          <span className="text-[10px] font-mono font-bold text-emerald-300 tabular-nums">
                            {genFuel.toFixed(1)}/{genCap}L · {litersToGallons(genFuel).toFixed(2)} gal
                          </span>
                        )}
                      </div>
                      {hasGen ? (
                        <>
                          <div className="text-[11px] text-stone-300 flex items-center justify-between gap-2">
                            <span className="truncate">{genSpec.name}</span>
                            <span className="text-[10px] font-mono text-stone-400 shrink-0">
                              {genSpec.fuelType} · {genSpec.litersPerGameHour} L/hr
                            </span>
                          </div>
                          <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
                            <div
                              className={`h-full ${genFuel <= 1 ? 'bg-rose-500' : 'bg-amber-400'}`}
                              style={{ width: `${Math.min(100, Math.round((genFuel / Math.max(1, genCap)) * 100))}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                            <span>Health: <strong className={genHp <= 25 ? 'text-rose-400' : 'text-emerald-300'}>{genHp}%</strong></span>
                            {isRikanoHome && svcStatus && (
                              <span className={svcStatus.isDue ? 'text-rose-400 font-bold' : 'text-sky-300'}>
                                {svcStatus.isDue ? '2-Mo Service DUE!' : `Service in ${svcStatus.daysUntilService}d`}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={!onToggleGenerator}
                              onClick={() => onToggleGenerator?.()}
                              className={`py-2 px-2.5 rounded-xl text-[11px] font-black cursor-pointer ${
                                genOn ? 'bg-emerald-400 text-stone-950' : 'bg-amber-400 text-stone-950'
                              }`}
                            >
                              {genOn ? '🔌 GEN: ON' : '🔌 START GEN'}
                            </button>
                            {isRikanoHome ? (
                              <button
                                type="button"
                                onClick={() => setActiveApp('PUMP')}
                                className="py-2 px-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 text-[11px] font-black cursor-pointer"
                              >
                                🛢️ ORDER DIESEL
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!onRefuelGeneratorWithJerrycan || !filledCan || genFuel >= genCap - 0.1}
                                onClick={() => onRefuelGeneratorWithJerrycan?.(filledCan?.id)}
                                className="py-2 px-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[11px] font-black cursor-pointer"
                              >
                                🛢️ POUR JERRYCAN
                              </button>
                            )}
                          </div>
                          {onServiceGenerator && (genHp < 95 || svcStatus?.isDue) && (
                            <button
                              type="button"
                              onClick={() => onServiceGenerator('BANK')}
                              className="w-full py-2 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-[10.5px] font-black cursor-pointer"
                            >
                              🔧 Service {isRikanoHome ? 'Rikano 250kVA' : 'Generator'} (₦{svcCost.toLocaleString()})
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="text-[11px] text-stone-400">
                          Buy a backup petrol generator or heavy Rikano 250kVA diesel Lister to stay powered during NEPA blackouts.
                        </div>
                      )}
                      {onBuyGenerator && (!hasGen || !isRikanoHome) && (
                        <div className="space-y-2 pt-1.5 border-t border-stone-800">
                          {(!hasGen || genModel === 'BETTER_PASS') &&
                            (['BETTER_PASS', 'SOUNDPROOF_5KVA'] as HomeGeneratorModelId[]).map((mId) => {
                              if (hasGen && genModel === mId) return null;
                              const spec = HOME_GENERATOR_MODELS[mId];
                              const canAfford = gameState.walletNaira + (gameState.bankBalanceNaira ?? 0) >= spec.priceNaira;
                              return (
                                <button
                                  key={mId}
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onBuyGenerator(mId, 'WALLET')}
                                  className="w-full p-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 disabled:opacity-45 border border-stone-800 flex items-center justify-between gap-2 text-left cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-bold text-white truncate">{spec.name}</div>
                                    <div className="text-[10px] font-mono text-stone-400">
                                      {spec.tankCapacityLiters}L ({litersToGallons(spec.tankCapacityLiters).toFixed(1)} gal) · Petrol · {spec.litersPerGameHour} L/hr
                                    </div>
                                  </div>
                                  <span className="text-xs font-mono font-black text-amber-300 shrink-0">
                                    ₦{spec.priceNaira.toLocaleString()}
                                  </span>
                                </button>
                              );
                            })}

                          {/* Rikano Lister 250kVA Diesel Generator (200L / 300L / 600L tanks) */}
                          <div className="p-2.5 rounded-xl bg-stone-950 border border-amber-400/35 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-black text-amber-300">
                                  Rikano Lister 250 kVA Diesel Gen
                                </div>
                                <div className="text-[9.5px] text-stone-400">
                                  Uses Diesel (Pump app) · Service every 2 months (60 days)
                                </div>
                              </div>
                              <span className="text-[11px] font-mono font-black text-amber-300 shrink-0">
                                ₦{rikanoPrice.toLocaleString()}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {RIKANO_HOME_250_TANK_OPTIONS.map((opt) => (
                                <button
                                  key={opt.capacityLiters}
                                  type="button"
                                  onClick={() => setSelectedHomeRikanoTank(opt.capacityLiters)}
                                  className={`p-1.5 rounded-lg border text-left cursor-pointer ${
                                    selectedHomeRikanoTank === opt.capacityLiters
                                      ? 'bg-amber-400/20 border-amber-400 text-white'
                                      : 'bg-stone-900 border-stone-800 text-stone-300'
                                  }`}
                                >
                                  <div className="text-[10px] font-black">{opt.capacityLiters}L Tank</div>
                                  <div className="text-[9px] font-mono text-amber-300">
                                    ₦{(opt.priceNaira / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                                  </div>
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              disabled={!canAffordRikano}
                              onClick={() => onBuyGenerator('RIKANO_250KVA', 'BANK', selectedHomeRikanoTank)}
                              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[11px] font-black cursor-pointer"
                            >
                              Install Rikano 250kVA ({selectedHomeRikanoTank}L Diesel) · ₦{rikanoPrice.toLocaleString()}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Bills & Tenancy Info Card */}
                <div className="p-3.5 bg-stone-900 border border-stone-800 rounded-2xl space-y-2">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400">
                    Account &amp; Tenancy Summary
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono py-1 border-b border-stone-800/80">
                    <span className="text-stone-300">Rent Balance Due</span>
                    <span className={gameState.rentDue > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                      ₦{gameState.rentDue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono py-1 border-b border-stone-800/80">
                    <span className="text-stone-300">Next Payment Date</span>
                    <span className="text-sky-300 font-bold">
                      {formatGameDate(gameState.nextRentDueDay || ((gameState.dayNumber || 1) + 30), 'full')}
                    </span>
                  </div>
                  {(gameState.rentInterestTotalNaira || 0) > 0 && (
                    <div className="flex items-center justify-between text-xs font-mono py-1 border-b border-stone-800/80">
                      <span className="text-rose-300">Landlord Late Interest</span>
                      <span className="text-rose-400 font-bold">
                        +₦{(gameState.rentInterestTotalNaira || 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-mono py-1">
                    <span className="text-stone-300">NEPA / EKEDC Bill Due</span>
                    <span className={gameState.nepaBillDue > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                      ₦{gameState.nepaBillDue.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed pt-1">
                    To move to another house, drive to <strong className="text-amber-300">Eko Homes &amp; Tenancy Agency (855m, Right Side -X)</strong>, walk inside, and pay the ₦10,000 agency fee.
                  </p>
                </div>

                {/* Civil Registry & Citizen IDs Card */}
                <div className="p-3.5 bg-stone-900 border border-emerald-500/35 rounded-2xl space-y-2">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Civil Registry &amp; Official IDs (Alausa · 800m)
                  </div>
                  <div className="space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between py-1 border-b border-stone-800/80 gap-2">
                      <span className="text-stone-300">Birth Certificate</span>
                      <span className={civilRegistry?.birthCertificate ? 'text-emerald-400 font-bold' : 'text-stone-500'}>
                        {civilRegistry?.birthCertificate
                          ? `${civilRegistry.birthCertificate.idNumber} · Permanent`
                          : 'Not Registered'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-stone-800/80 gap-2">
                      <span className="text-stone-300">NIN (No Renewal)</span>
                      <span className={civilRegistry?.nin ? 'text-emerald-400 font-bold' : 'text-stone-500'}>
                        {civilRegistry?.nin
                          ? `${civilRegistry.nin.idNumber} · Lifetime`
                          : 'Not Enrolled'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-stone-800/80 gap-2">
                      <span className="text-stone-300">Driver&apos;s License</span>
                      <span className={civilRegistry?.driverLicense ? 'text-sky-300 font-bold' : 'text-stone-500'}>
                        {civilRegistry?.driverLicense
                          ? `${civilRegistry.driverLicense.validityYears || 3} Yrs · Exp ${formatGameDate(civilRegistry.driverLicense.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-stone-800/80 gap-2">
                      <span className="text-stone-300">Int&apos;l Passport</span>
                      <span className={civilRegistry?.internationalPassport ? 'text-emerald-300 font-bold' : 'text-stone-500'}>
                        {civilRegistry?.internationalPassport
                          ? `${civilRegistry.internationalPassport.validityYears || 5} Yrs · Exp ${formatGameDate(civilRegistry.internationalPassport.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 gap-2">
                      <span className="text-stone-300">Island Work Pass</span>
                      <span className={civilRegistry?.islandWorkPass ? 'text-cyan-300 font-bold' : 'text-stone-500'}>
                        {civilRegistry?.islandWorkPass
                          ? `1 Yr · Exp ${formatGameDate(civilRegistry.islandWorkPass.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed pt-1">
                    Drive to <strong className="text-emerald-300">Lagos Civil Registry &amp; Passport Office (800m, Right Side -X)</strong> to register or renew (1, 3, or 5 years; only NIN needs no renewal).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: FLEET HIRE & RETRIEVE (OWNED VEHICLE RENTALS)       */}
          {/* ======================================================== */}
          {activeApp === 'FLEET_HIRE' && (() => {
            const activeContracts: HiredBusContract[] =
              hiredVehicles && hiredVehicles.length > 0
                ? hiredVehicles
                : hiredOutBus
                  ? [hiredOutBus]
                  : [];
            const rentedOutIds = new Set<string>(activeContracts.map((c) => c.vehicleId));
            const hireableVehicles = ownedVehicles.filter((id) => !rentedOutIds.has(id));
            const lesseePresets: Array<{ name: string; label: string; relation: HiredBusContract['lesseeRelation'] }> = [
              { name: 'Segun (My Close Friend)', label: 'Friend · Trusted', relation: 'FRIEND' },
              { name: 'Emeka (Friend of a Friend)', label: 'Friend of Friend · Hustler', relation: 'FRIEND_OF_FRIEND' },
              { name: 'Sikiru (Park Line Driver)', label: 'Park Driver · Veteran', relation: 'PARK_DRIVER' },
            ];
            const effectiveHireBusId = hireableVehicles.includes(selectedHireBusId)
              ? selectedHireBusId
              : hireableVehicles[0] || '';
            const selectedWeeklyRate = effectiveHireBusId ? getVehicleWeeklyRentalRate(effectiveHireBusId) : 10000;
            const totalWeeklyIncome = activeContracts.reduce((sum, c) => sum + (c.weeklyRateNaira || 0), 0);

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center justify-between shrink-0 bg-gradient-to-r from-emerald-950/60 to-stone-950">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-black text-sm text-emerald-400">Fleet Hire &amp; Retrieve</h2>
                      <div className="text-[9px] font-mono text-stone-400">
                        {ownedVehicles.length} Owned · {activeContracts.length} Out on Hire
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-300">
                    ₦{totalWeeklyIncome.toLocaleString()}/wk
                  </span>
                </div>

                <div className="flex-1 p-3 overflow-y-auto space-y-3">
                  <div className="p-3 bg-emerald-950/30 border border-emerald-400/40 rounded-xl space-y-1">
                    <div className="text-xs font-black text-emerald-300">Hire Out or Retrieve Your Fleet</div>
                    <p className="text-[11px] text-stone-300 leading-snug">
                      Put idle vehicles to work on weekly hire contracts or retrieve any hired-out vehicle back to your garage whenever you want to drive it yourself.
                    </p>
                  </div>

                  {/* Currently Rented / Retrieve List */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                      Hired Out Vehicles ({activeContracts.length})
                    </div>
                    {activeContracts.length === 0 ? (
                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl text-[11px] text-stone-400">
                        No vehicles are currently hired out. Rent out an extra vehicle below to earn weekly payouts!
                      </div>
                    ) : (
                      activeContracts.map((contract) => (
                        <div
                          key={contract.vehicleId}
                          className="p-3 bg-stone-900 border-2 border-emerald-400/50 rounded-xl space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-white truncate">
                              {BUS_PRESETS[contract.vehicleId]?.name ||
                                DEALERSHIP_VEHICLE_MAP[contract.vehicleId]?.name ||
                                contract.vehicleName}
                            </span>
                            <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded shrink-0">
                              ₦{contract.weeklyRateNaira.toLocaleString()}/wk
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-stone-400">Driver / Lessee</span>
                            <span className="font-bold text-amber-300">{contract.lesseeName}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-stone-400">Next Payout</span>
                            <span className="font-mono text-white">{formatGameDate(contract.nextPayDay, 'short')}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-stone-400">Total Earned</span>
                            <span className="font-mono font-bold text-emerald-400">
                              ₦{(contract.totalEarnedNaira || 0).toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              soundEngine.playCoin();
                              onRecallHiredBus?.(contract.vehicleId);
                            }}
                            className="w-full py-2 mt-1 rounded-xl bg-rose-900/75 hover:bg-rose-800 border border-rose-500/60 text-rose-100 font-black text-[11px] cursor-pointer"
                          >
                            🔑 RETRIEVE VEHICLE TO GARAGE
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Hire Out Available Vehicles */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono font-bold text-cyan-300 uppercase">
                      Available in Garage ({hireableVehicles.length})
                    </div>
                    {hireableVehicles.length <= 1 ? (
                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl text-[11px] text-stone-400">
                        You need at least 2 unrented owned vehicles so you still have one ride left for yourself before hiring another out.
                      </div>
                    ) : (
                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-2.5 text-xs">
                        <div>
                          <label className="text-[10px] font-mono text-stone-400 uppercase block mb-1">
                            Select Owned Vehicle
                          </label>
                          <select
                            value={effectiveHireBusId}
                            onChange={(e) => setSelectedHireBusId(e.target.value)}
                            className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            {hireableVehicles.map((id) => {
                              const rate = getVehicleWeeklyRentalRate(id);
                              const label = BUS_PRESETS[id]?.name || DEALERSHIP_VEHICLE_MAP[id]?.name || id;
                              return (
                                <option key={id} value={id}>
                                  {label} (₦{rate.toLocaleString()}/wk)
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-stone-400 uppercase block mb-1">
                            Choose Trusted Driver
                          </label>
                          <div className="space-y-1.5">
                            {lesseePresets.map((lp, idx) => (
                              <button
                                key={lp.relation}
                                onClick={() => setSelectedLesseePreset(idx)}
                                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                                  selectedLesseePreset === idx
                                    ? 'bg-emerald-500/20 border-emerald-400 text-white'
                                    : 'bg-stone-950 border-stone-800 text-stone-300'
                                }`}
                              >
                                <div>
                                  <div className="font-bold text-xs">{lp.name}</div>
                                  <div className="text-[10px] text-stone-400">{lp.label}</div>
                                </div>
                                <span className="font-mono font-black text-emerald-400 text-[11px]">
                                  ₦{selectedWeeklyRate.toLocaleString()}/wk
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (!effectiveHireBusId || !ownedVehicles.includes(effectiveHireBusId)) {
                              addFeedMessage('⚠️ You can only rent out vehicles you own!');
                              return;
                            }
                            const remainingDriveable = ownedVehicles.filter(
                              (v) => v !== effectiveHireBusId && !rentedOutIds.has(v)
                            );
                            if (remainingDriveable.length === 0) {
                              addFeedMessage('⚠️ Keep at least 1 other vehicle available for yourself before renting this one out!');
                              return;
                            }
                            const preset = lesseePresets[selectedLesseePreset] || lesseePresets[0];
                            soundEngine.playUpgradeChime();
                            onHireOutBus?.(effectiveHireBusId as BusModelId, preset.name, preset.relation);
                          }}
                          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                        >
                          🤝 HIRE OUT (₦{selectedWeeklyRate.toLocaleString()} / WK)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 5A: OUTDRIVE (RIDER APP — LOCATION & GROUP PRICING)  */}
          {/* ======================================================== */}
          {activeApp === 'OUT_DRIVE' && (() => {
            const stopsList = gameState.junctions?.length ? gameState.junctions : DEFAULT_JUNCTIONS;
            const liveX = Number.isFinite(storePlayerX) ? storePlayerX : 0;
            const liveZ =
              storePlayerZ > 0 || storePlayerX !== 0
                ? storePlayerZ
                : (currentDistanceMeters ?? storeDistanceM ?? gameState.distanceTraveledMeters ?? 0);
            const gpsActive = Boolean(activeGpsTarget);
            const isGpsRide = gpsActive && selectedRideStopUid === '__GPS_TARGET__';
            const chosenStop = isGpsRide
              ? null
              : stopsList.find((s) => s.uid === selectedRideStopUid) || stopsList[1] || stopsList[0];
            const rideDestUid = isGpsRide ? (activeGpsTarget!.uid || activeGpsTarget!.id) : chosenStop?.uid || 'bustop-30-ketu';
            const rideDestName = isGpsRide ? activeGpsTarget!.name : chosenStop?.name || 'Bus Stop';
            const targetX = isGpsRide ? activeGpsTarget!.x : (chosenStop?.xOffsetMeters ?? 0);
            const targetZ = isGpsRide ? activeGpsTarget!.z : (chosenStop?.distanceMarkerMeters ?? 0);
            const rideIsOffCorridor = isGpsRide ? true : Boolean(chosenStop?.isOffCorridor);
            const rideDist = Math.hypot(targetX - liveX, targetZ - liveZ);
            const originLot = getLagosLotZone(liveX, liveZ);
            const rideFare = computeRiderOutDriveFare({
              distMeters: rideDist,
              originX: liveX,
              originZ: liveZ,
              destX: targetX,
              destZ: targetZ,
              partyCount: outDrivePartyCount,
            });
            const gpsDistMeters = activeGpsTarget
              ? Math.round(Math.hypot(activeGpsTarget.x - liveX, activeGpsTarget.z - liveZ))
              : 0;
            const liveOriginLabel = storeStreetName || currentPlaceName || originLot.lotName;
            const totalSpendable = (gameState.walletNaira || 0) + (gameState.bankBalanceNaira || 0);

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center justify-between shrink-0 bg-stone-950">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-white">OutDrive</h2>
                      <div className="text-[10px] text-stone-400">{originLot.lotName}</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                    ₦{totalSpendable.toLocaleString()}
                  </span>
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5">
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title="No Data — OutDrive Rider Offline"
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}

                  {/* Pickup Origin Summary */}
                  <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-stone-400">Pickup Location</div>
                      <div className="text-xs font-semibold text-white truncate">
                        {liveOriginLabel} · {Math.round(liveZ)}m
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-stone-400 shrink-0">1.5 MB/min</span>
                  </div>

                  {/* Destination Select */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-medium text-stone-300">Drop-Off Destination</label>
                      {isGpsRide && (
                        <span className="text-[10px] font-mono font-semibold text-cyan-300">GPS Pin Selected</span>
                      )}
                    </div>
                    <select
                      value={selectedRideStopUid}
                      onChange={(e) => setSelectedRideStopUid(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-xl px-3 py-2.5 text-xs text-white font-medium"
                    >
                      {activeGpsTarget && (
                        <option value="__GPS_TARGET__">
                          GPS Pin: {activeGpsTarget.name} ({gpsDistMeters >= 1000 ? `${(gpsDistMeters / 1000).toFixed(1)}km` : `${gpsDistMeters}m`})
                        </option>
                      )}
                      {stopsList.map((stop) => {
                        const stopDist = Math.round(
                          Math.hypot((stop.xOffsetMeters ?? 0) - liveX, stop.distanceMarkerMeters - liveZ)
                        );
                        return (
                          <option key={stop.uid} value={stop.uid}>
                            {stop.name} ({stopDist >= 1000 ? `${(stopDist / 1000).toFixed(1)}km` : `${stopDist}m`})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Rider Group Size Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-stone-300 block">Riders in Booking</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([1, 2, 3, 4] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setOutDrivePartyCount(cnt)}
                          className={`py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition ${
                            outDrivePartyCount === cnt
                              ? 'bg-emerald-500 text-stone-950 border-emerald-400'
                              : 'bg-stone-900 text-stone-300 border-stone-800 hover:bg-stone-800'
                          }`}
                        >
                          {cnt === 1 ? 'Solo (1)' : `${cnt} Friends`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fare Breakdown Card */}
                  {(chosenStop || isGpsRide) && (
                    <div className="p-3.5 bg-stone-900 border border-stone-800 rounded-xl space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-stone-400">Destination</span>
                        <span className="font-semibold text-white text-right truncate">{rideDestName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Distance · Party</span>
                        <span className="font-mono text-stone-200 tabular-nums">
                          {rideDist >= 1000 ? `${(rideDist / 1000).toFixed(1)} km` : `${Math.round(rideDist)} m`} ·{' '}
                          {outDrivePartyCount === 1 ? '1 Rider' : `${outDrivePartyCount} Friends`}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-stone-800">
                        <span className="text-stone-300 font-medium">Trip Fare (₦14k–₦80k)</span>
                        <span className="font-mono font-bold text-emerald-400 text-sm tabular-nums">
                          ₦{rideFare.toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          if (!hasInternetGlobal) {
                            addFeedMessage('No Data — Top up data or connect Home Wi-Fi to hail OutDrive.');
                            return;
                          }
                          if (isBatteryLow) {
                            addFeedMessage('Phone battery <= 5%! Charge your phone before booking OutDrive.');
                            return;
                          }
                          if (totalSpendable < rideFare) {
                            addFeedMessage(`Need ₦${rideFare.toLocaleString()} (Cash or Bank) to book OutDrive!`);
                            return;
                          }
                          const ok = onBookOutDriveRide?.(
                            rideDestUid,
                            rideDestName,
                            rideFare,
                            { x: targetX, z: targetZ, isOffCorridor: rideIsOffCorridor }
                          );
                          if (ok) {
                            onDrainPhoneBattery?.(6);
                            soundEngine.playHorn(false);
                            soundEngine.playCoin();
                            onClose();
                          }
                        }}
                        disabled={!hasInternetGlobal || isBatteryLow || totalSpendable < rideFare}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer ${
                          hasInternetGlobal && !isBatteryLow && totalSpendable >= rideFare
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {!hasInternetGlobal
                          ? 'No Data — Top Up Bundle'
                          : isBatteryLow
                            ? 'Low Battery (<=5%)'
                            : `Confirm OutDrive · ₦${rideFare.toLocaleString()}`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 5B: OUTDRIVE PRO (DRIVER PARTNER DISPATCH APP)       */}
          {/* ======================================================== */}
          {activeApp === 'OUTDRIVE_PRO' && (() => {
            const stopsList = gameState.junctions?.length ? gameState.junctions : DEFAULT_JUNCTIONS;
            const liveX = Number.isFinite(storePlayerX) ? storePlayerX : 0;
            const liveZ =
              storePlayerZ > 0 || storePlayerX !== 0
                ? storePlayerZ
                : (currentDistanceMeters ?? storeDistanceM ?? gameState.distanceTraveledMeters ?? 0);
            const currentLot = getLagosLotZone(liveX, liveZ);
            const activeSpec = DEALERSHIP_VEHICLE_MAP[selectedBusId];
            const activeMaint = vehicleMaintenance[selectedBusId];
            const elig = getOutDriveEligibility(selectedBusId, activeMaint);
            const eligibleOwnedList = ownedVehicles.filter(
              (vid) => getOutDriveEligibility(vid, vehicleMaintenance[vid]).eligible
            );
            const canGoOnline = elig.eligible && acActive;
            const liveOffers: OutDriveProOffer[] = generateOutDriveProRideOffers({
              currentX: liveX,
              currentZ: liveZ,
              vehicleId: selectedBusId,
              tier: elig.tier,
              stops: stopsList,
              seed: outDriveProOfferSeed,
            });

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center justify-between shrink-0 bg-stone-950">
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer shrink-0">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-emerald-400 truncate">OutDrive Pro</h2>
                      <div className="text-[10px] text-stone-400 truncate">
                        {uberTripsCompleted} trips · ₦{uberEarningsTotal.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {activeSpec?.hasAC !== false && onToggleAc && (
                    <button
                      type="button"
                      disabled={activeMaint?.acWorking === false}
                      onClick={onToggleAc}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0 ${
                        activeMaint?.acWorking === false
                          ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                          : acActive
                            ? 'bg-sky-400 text-stone-950'
                            : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      <Snowflake className="w-3 h-3" />
                      <span>{activeMaint?.acWorking === false ? 'AC Fault' : acActive ? 'AC ON' : 'AC OFF'}</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title="No Data — OutDrive Pro Dispatch Offline"
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}

                  {/* Clean Current Lot & Vehicle Status Row */}
                  <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {activeSpec?.name || selectedBusId} ({activeSpec?.year ?? 2010})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                          elig.tier === 'OUTDRIVE_X'
                            ? 'bg-purple-400 text-stone-950'
                            : elig.eligible
                              ? 'bg-emerald-400 text-stone-950'
                              : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {elig.tier === 'OUTDRIVE_X' ? 'OUTDRIVE X' : elig.eligible ? 'STANDARD' : 'LOCKED'}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-400">
                      Current Lot: <span className="text-stone-200 font-medium">{currentLot.lotName}</span>
                    </div>
                  </div>

                  {outDriveRegFeedback && (
                    <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-[11px] font-medium text-emerald-200">
                      {outDriveRegFeedback}
                    </div>
                  )}

                  {!elig.eligible ? (
                    <div className="p-3.5 bg-rose-950/30 border border-rose-500/40 rounded-xl text-xs text-rose-200 space-y-2.5">
                      <div className="font-semibold">{elig.reason}</div>
                      {eligibleOwnedList.length > 0 && !isUberRegistered && onRegisterUber && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUpgradeChime();
                            onRegisterUber();
                            setOutDriveRegFeedback(
                              `Switched to ${DEALERSHIP_VEHICLE_MAP[eligibleOwnedList[0]]?.name || eligibleOwnedList[0]} & registered for OutDrive Pro.`
                            );
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs cursor-pointer"
                        >
                          Switch to {DEALERSHIP_VEHICLE_MAP[eligibleOwnedList[0]]?.name || eligibleOwnedList[0]} &amp; Register
                        </button>
                      )}
                    </div>
                  ) : !isUberRegistered ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUpgradeChime();
                        onRegisterUber?.();
                        setOutDriveRegFeedback(
                          `Registered ${activeSpec?.name || selectedBusId} on OutDrive Pro. Keep AC ON to accept requests.`
                        );
                      }}
                      className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs cursor-pointer"
                    >
                      Register for OutDrive Pro Dispatch
                    </button>
                  ) : activeOutDriveJob ? (
                    <div className="p-3.5 rounded-xl bg-stone-900 border border-amber-400/50 space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-300">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Step 1/2 · Pick up ${activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive Pro'} Rider`
                          : `Step 2/2 · En Route to Drop-off (${activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive Pro'})`}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Pick up at ${activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup Stop'}`
                          : `Drop off at ${activeOutDriveJob.stopName}`}
                      </div>
                      <div className="text-[11px] text-stone-300">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Then drop off at ${activeOutDriveJob.stopName}`
                          : `Picked up from ${activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup'}`}
                      </div>
                      <div className="text-xs text-stone-300">
                        {activeOutDriveJob.passengerLabel || 'Passenger'} ·{' '}
                        <span className="font-mono font-bold text-emerald-400 tabular-nums">
                          ₦{activeOutDriveJob.fareNaira.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? 'Drive to pickup pin, unlock & open door so rider can board.'
                          : 'Keep AC ON until drop-off to collect full fare.'}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">Lot Requests (₦14k–₦80k)</div>
                          <div className="text-[10px] text-stone-400">
                            {acActive ? 'Rates scale by lot, group & car tier' : 'Turn AC ON in header to accept rides'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOutDriveProOfferSeed((s) => s + 1)}
                          className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] font-semibold text-stone-200 cursor-pointer"
                        >
                          Refresh
                        </button>
                      </div>

                      <div className="space-y-2">
                        {liveOffers.map((offer) => (
                          <div
                            key={offer.id}
                            className="p-3 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between gap-2.5"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                <span
                                  className={
                                    offer.partyKind === 'GROUP' ? 'text-amber-300 font-bold' : 'text-sky-300 font-bold'
                                  }
                                >
                                  {offer.partyLabel}
                                </span>
                                <span className="text-stone-500">·</span>
                                <span className="text-stone-400 tabular-nums">
                                  {offer.distanceMeters >= 1000
                                    ? `${(offer.distanceMeters / 1000).toFixed(1)} km`
                                    : `${offer.distanceMeters} m`}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-emerald-300 truncate">
                                Pickup: {offer.pickupStopName} ({offer.pickupDistanceMeters >= 1000 ? `${(offer.pickupDistanceMeters / 1000).toFixed(1)} km` : `${offer.pickupDistanceMeters} m`})
                              </div>
                              <div className="text-xs font-bold text-white truncate">
                                Drop-off: {offer.stopName}
                              </div>
                              <div className="text-[10px] text-stone-400 truncate">
                                {offer.requestTag}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                                ₦{offer.fareNaira.toLocaleString()}
                              </span>
                              <button
                                type="button"
                                disabled={!hasInternetGlobal || isBatteryLow || !canGoOnline || !onStartOutDriveJob}
                                onClick={() => {
                                  if (!hasInternetGlobal) {
                                    addFeedMessage('No Data — Top up data to accept OutDrive Pro rides.');
                                    return;
                                  }
                                  if (isBatteryLow) {
                                    addFeedMessage('Phone battery <= 5%! Charge your phone first.');
                                    return;
                                  }
                                  if (!canGoOnline || !onStartOutDriveJob) return;
                                  const ok = onStartOutDriveJob(offer.stopUid, offer.stopName, offer.fareNaira, offer.tier, {
                                    x: offer.targetX,
                                    z: offer.targetZ,
                                    isOffCorridor: offer.isOffCorridor,
                                    pickupStopUid: offer.pickupStopUid,
                                    pickupStopName: offer.pickupStopName,
                                    pickupX: offer.pickupX,
                                    pickupZ: offer.pickupZ,
                                    pickupIsOffCorridor: offer.pickupIsOffCorridor,
                                    passengerLabel: offer.partyLabel,
                                    pickupLotName: offer.pickupLotName,
                                    riderCount: offer.riderCount,
                                  });
                                  if (ok) {
                                    onDrainPhoneBattery?.(6);
                                    soundEngine.playUpgradeChime();
                                    onClose();
                                  }
                                }}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  hasInternetGlobal && !isBatteryLow && canGoOnline
                                    ? offer.tier === 'OUTDRIVE_X'
                                      ? 'bg-purple-400 hover:bg-purple-300 text-stone-950'
                                      : 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                }`}
                              >
                                Accept
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: AUTOCARE (VEHICLE HEALTH DIAGNOSTICS & CARE) */}
          {/* ======================================================== */}
          {activeApp === 'VEHICLE_CARE' && (() => {
            const fleetIds = ownedVehicles && ownedVehicles.length > 0 ? ownedVehicles : [selectedBusId];
            const inspectId = fleetIds.includes(careVehicleId) ? careVehicleId : (selectedBusId || fleetIds[0]);
            const isActiveCar = inspectId === selectedBusId;
            const spec = DEALERSHIP_VEHICLE_MAP[inspectId];
            const preset = BUS_PRESETS[inspectId];
            const vName = spec?.name || preset?.name || inspectId;
            const isEv = Boolean(spec?.isElectric || isElectricVehicleId(inspectId));
            const hasAc = spec ? spec.hasAC !== false : Boolean(preset?.hasAC);
            const maint = vehicleMaintenance[inspectId];
            const currentDay = gameState.dayNumber || 1;
            const daysSinceSvc = Math.max(0, currentDay - (maint?.lastServicedDay ?? 1));
            const mileageKm = Number.isFinite(maint?.mileageKm) ? Math.max(0, Number(maint!.mileageKm)) : 0;
            const engineHealth = Math.round(maint?.engineHealth ?? 100);
            const engineKnocked = Boolean(maint?.engineKnocked);
            const compHealth = hasAc ? Math.round(maint?.acCompressorHealth ?? (maint?.acWorking === false ? 0 : 100)) : 0;
            const acBlown = hasAc && (maint?.acWorking === false || compHealth <= AC_COMPRESSOR_FAIL_THRESHOLD);
            const bodyDurability = Math.round(isActiveCar ? (gameState.bus.durability ?? 100) : 100);
            const radiatorHeat = Math.round(isActiveCar ? (gameState.bus.heat ?? 35) : 30);
            const fuelPct = Math.round(isActiveCar ? (gameState.bus.fuelPercent ?? 100) : 100);
            const tankCapL = getVehicleTankCapacityLiters(inspectId);
            const tankCapGal = getVehicleTankCapacityGallons(inspectId);
            const curTankL = (fuelPct / 100) * tankCapL;
            const curTankGal = litersToGallons(curTankL);
            const damagedParts = maint?.damagedParts || [];
            const repairKitsCount =
              gameState.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID || i.id.includes('repair-kit'))?.quantity ?? 0;
            const compReplacePrice = getAcCompressorReplacementPrice(inspectId);
            const overallScore = Math.round(
              (engineHealth * 0.35) +
                (bodyDurability * 0.25) +
                ((hasAc ? compHealth : 100) * 0.2) +
                (Math.max(0, 100 - Math.max(0, radiatorHeat - 45) * 1.6) * 0.2)
            );
            const upgrades = isActiveCar ? gameState.bus.upgrades : undefined;

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <h2 className="font-bold text-sm text-sky-400 truncate flex items-center gap-1.5">
                      <Activity className="w-4 h-4 shrink-0" />
                      <span>AutoCare Diagnostics</span>
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300 shrink-0">
                    Day {currentDay}
                  </span>
                </div>

                <div className="flex-1 p-3 overflow-y-auto space-y-3">
                  {/* Fleet Switcher */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {fleetIds.map((vid) => {
                      const label = DEALERSHIP_VEHICLE_MAP[vid]?.name || BUS_PRESETS[vid]?.name || vid;
                      const sel = vid === inspectId;
                      return (
                        <button
                          key={vid}
                          type="button"
                          onClick={() => setCareVehicleId(vid)}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap shrink-0 border cursor-pointer ${
                            sel
                              ? 'bg-sky-400 text-stone-950 border-sky-300'
                              : 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-600'
                          }`}
                        >
                          {vid === selectedBusId ? `★ ${label}` : label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Composite Vehicle Score Card */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-950/60 via-stone-900 to-stone-950 border border-sky-400/40 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono text-sky-300 uppercase font-bold">
                        {isActiveCar ? 'Active Vehicle Telemetry' : 'Garage Fleet Diagnostics'}
                      </div>
                      <div className="text-sm font-black text-white truncate mt-0.5">{vName}</div>
                      <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                        Odometer: <span className="text-amber-300 font-bold">{mileageKm.toFixed(1)} km</span> · {isEv ? `${tankCapL} kWh Pack` : `${tankCapGal.toFixed(1)} gal (${tankCapL}L) Tank`} · {hasAc ? 'Factory AC' : 'No Factory AC'}
                      </div>
                      {(() => {
                        const resale = computeVehicleResaleValuation(inspectId, maint);
                        return (
                          <div className="text-[10px] font-mono text-cyan-300 mt-0.5">
                            Market Resale: <strong>₦{resale.resalePriceNaira.toLocaleString()}</strong> ({resale.conditionTag})
                          </div>
                        );
                      })()}
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-2xl font-black font-mono tabular-nums ${
                        overallScore >= 75 ? 'text-emerald-400' : overallScore >= 45 ? 'text-amber-300' : 'text-rose-400'
                      }`}>
                        {engineKnocked ? 'KNOCK' : `${overallScore}%`}
                      </div>
                      <div className="text-[9px] font-mono text-stone-400 uppercase">Overall Health</div>
                    </div>
                  </div>

                  {/* Core Telemetry Bars */}
                  <div className="space-y-2">
                    {/* Engine Health & 30-Day Service */}
                    <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-amber-400" />
                          <span>Engine Block &amp; Oil Service</span>
                        </span>
                        <span className={`font-mono font-black tabular-nums ${
                          engineKnocked || engineHealth <= 35 ? 'text-rose-400' : engineHealth < 70 ? 'text-amber-300' : 'text-emerald-400'
                        }`}>
                          {engineKnocked ? 'KNOCKED OUT' : `${engineHealth}%`}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${engineKnocked || engineHealth <= 35 ? 'bg-rose-500' : engineHealth < 70 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                          style={{ width: `${engineHealth}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                        <span>Oil Cycle (6 Mo): {daysSinceSvc} / 180 days</span>
                        <span className={daysSinceSvc >= 180 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                          {daysSinceSvc >= 180 ? 'OVERDUE — SERVICE AT MECHANIC!' : `${180 - daysSinceSvc}d remaining`}
                        </span>
                      </div>
                    </div>

                    {/* AC Compressor Health */}
                    <div className={`p-3 rounded-xl bg-stone-900 border space-y-2 ${acBlown ? 'border-rose-500/60' : 'border-stone-800'}`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <Snowflake className="w-3.5 h-3.5 text-sky-400" />
                          <span>AC Compressor Health</span>
                        </span>
                        <span className={`font-mono font-black tabular-nums ${
                          !hasAc ? 'text-stone-500' : acBlown ? 'text-rose-400' : compHealth < 55 ? 'text-amber-300' : 'text-sky-300'
                        }`}>
                          {!hasAc ? 'NO AC' : acBlown ? `BLOWN (${compHealth}%)` : `${compHealth}%`}
                        </span>
                      </div>
                      {hasAc ? (
                        <>
                          <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${acBlown ? 'bg-rose-500' : compHealth < 55 ? 'bg-amber-400' : 'bg-sky-400'}`}
                              style={{ width: `${compHealth}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-stone-400">
                              {acBlown
                                ? `AC disabled — buy a new compressor at Ladipo (~₦${compReplacePrice.toLocaleString()}).`
                                : isActiveCar
                                ? acActive
                                  ? 'Compressor active & cooling cabin.'
                                  : 'AC switched OFF (saves fuel & compressor wear).'
                                : 'Healthy compressor ready for OutDrive.'}
                            </span>
                            {isActiveCar && !acBlown && onToggleAc && (
                              <button
                                type="button"
                                onClick={onToggleAc}
                                className={`px-2 py-1 rounded-lg font-mono font-black shrink-0 cursor-pointer ${
                                  acActive ? 'bg-sky-400 text-stone-950' : 'bg-stone-800 text-stone-200 border border-stone-700'
                                }`}
                              >
                                {acActive ? 'TURN OFF' : 'TURN ON'}
                              </button>
                            )}
                          </div>
                          {(acBlown || compHealth < 55) && onPinWorldCoords && (
                            <button
                              type="button"
                              onClick={() => {
                                onPinWorldCoords({
                                  id: 'ladipo-ac-spares',
                                  name: 'Ladipo Auto Market & AC Spares',
                                  district: 'Ladipo / Mushin',
                                  x: 0,
                                  z: 1210,
                                  category: 'DEALERSHIP',
                                });
                              }}
                              className="w-full py-1.5 px-3 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[10px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>GPS TO LADIPO FOR NEW AC COMPRESSOR (1210m)</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="text-[10px] text-stone-400">Open-cabin / starter build without factory AC.</div>
                      )}
                    </div>

                    {/* Fuel Tank (Gallons & Liters) */}
                    <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <Fuel className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{isEv ? 'EV Battery Pack' : 'Fuel Tank Capacity'}</span>
                        </span>
                        <span className={`font-mono font-black tabular-nums ${fuelPct < 20 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {isEv
                            ? `${fuelPct}% · ${curTankL.toFixed(1)}/${tankCapL} kWh`
                            : `${fuelPct}% · ${curTankGal.toFixed(1)}/${tankCapGal.toFixed(1)} gal (${curTankL.toFixed(0)}/${tankCapL}L)`}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${fuelPct < 20 ? 'bg-rose-500' : fuelPct < 55 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                          style={{ width: `${fuelPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Body Durability & Radiator Temp */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1">
                        <div className="text-[10px] text-stone-400 font-mono">CHASSIS &amp; BODY</div>
                        <div className={`text-base font-black font-mono tabular-nums ${
                          bodyDurability <= 30 ? 'text-rose-400' : bodyDurability < 70 ? 'text-amber-300' : 'text-emerald-400'
                        }`}>
                          {bodyDurability}%
                        </div>
                        {isActiveCar && bodyDurability < 100 && repairKitsCount > 0 && onUseRepairKit && (
                          <button
                            type="button"
                            onClick={onUseRepairKit}
                            className="w-full py-1 px-2 rounded-lg bg-amber-400 text-stone-950 font-black text-[10px] cursor-pointer"
                          >
                            🧰 Use Kit ({repairKitsCount})
                          </button>
                        )}
                      </div>

                      <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1">
                        <div className="text-[10px] text-stone-400 font-mono flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-orange-400" />
                          <span>RADIATOR TEMP</span>
                        </div>
                        <div className={`text-base font-black font-mono tabular-nums ${
                          radiatorHeat >= 82 ? 'text-rose-400' : radiatorHeat >= 65 ? 'text-amber-300' : 'text-sky-300'
                        }`}>
                          {radiatorHeat}°C
                        </div>
                        <div className="text-[9.5px] text-stone-400">
                          {radiatorHeat >= 82 ? 'Overheating wears AC fast!' : 'Operating normal'}
                        </div>
                      </div>
                    </div>

                    {/* Salvage Parts / Installed Upgrades */}
                    {damagedParts.length > 0 && (
                      <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-500/40 space-y-1.5">
                        <div className="text-[10px] font-mono font-bold text-rose-300 uppercase">
                          ⚠️ Damaged Salvage Components ({damagedParts.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {damagedParts.map((pid) => (
                            <span key={pid} className="text-[10px] px-2 py-0.5 rounded bg-stone-950 border border-rose-500/40 text-rose-200">
                              {REPAIR_PART_MAP[pid]?.icon || '🔩'} {REPAIR_PART_MAP[pid]?.name || pid}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {upgrades && (
                      <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
                        <div className="text-[10px] font-mono font-bold text-stone-400 uppercase">Installed Mods</div>
                        <div className="flex flex-wrap gap-1 text-[10px]">
                          {upgrades.dualRadiatorFan && <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">❄️ Dual Radiator Fan</span>}
                          {upgrades.offroadSuspension && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">🛞 Heavy Suspension</span>}
                          {upgrades.heavyBullBar && <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">🛡️ Bull Bar</span>}
                          {upgrades.roofMegaSpeakers && <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">🔊 Mega Speakers</span>}
                          {!upgrades.dualRadiatorFan && !upgrades.offroadSuspension && !upgrades.heavyBullBar && !upgrades.roofMegaSpeakers && (
                            <span className="text-stone-500">Stock factory configuration — visit Mechanic Yard to upgrade.</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick Mechanic / Tow Dispatch */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {onPinWorldCoords && (
                      <button
                        type="button"
                        onClick={() =>
                          onPinWorldCoords({
                            id: 'mech-1-ladipo',
                            name: 'Ladipo Auto Parts & Mechanic Village',
                            district: 'Ladipo / Mushin',
                            x: -14,
                            z: 1160,
                            category: 'MECHANIC',
                          })
                        }
                        className="py-2.5 px-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[10px] font-black cursor-pointer"
                      >
                        📍 GPS Ladipo Mechanic
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveApp('TOW')}
                      className="py-2.5 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-[10px] font-black cursor-pointer"
                    >
                      🚚 Call Tow Truck
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 6: JOBS & SHIFTS */}
          {/* ======================================================== */}
          {activeApp === 'JOBS' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setActiveApp('HOME')}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <h2 className="font-bold text-sm text-teal-400">Lagos Dispatch &amp; Legit Careers</h2>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                <div className="p-3.5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
                  <div className="font-bold text-xs text-white">Third Mainland Rush Hour Express</div>
                  <p className="text-[11px] text-stone-400">
                    Drive the morning/evening commuter rush from Ikeja Along all the way to CMS Marina. Pick passengers at all junctions.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      if (onStartShift) onStartShift();
                    }}
                    className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs rounded-lg font-['Bungee'] cursor-pointer"
                  >
                    START RUSH SHIFT NOW
                  </button>
                </div>

                {/* UNILAG Graduated Professional Careers */}
                <div className="p-3.5 bg-stone-900 border border-emerald-500/30 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-xs text-emerald-300 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      <span>UNILAG Accredited Legit Careers</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onPinWorldCoords?.({
                          id: 'unilag_campus',
                          name: 'UNILAG Akoka Campus',
                          district: 'Akoka',
                          x: 25,
                          z: 3122,
                          category: 'LANDMARK',
                        });
                        onClose();
                      }}
                      className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-[10px] font-bold text-sky-300 cursor-pointer"
                    >
                      📍 Pin UNILAG
                    </button>
                  </div>

                  {careerShiftNotice && (
                    <div
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                        careerShiftNotice.ok
                          ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-500/40'
                          : 'bg-rose-950/70 text-rose-200 border border-rose-500/40'
                      }`}
                    >
                      {careerShiftNotice.msg}
                    </div>
                  )}

                  {(unilagEnrollment?.completedDegrees?.length ?? 0) === 0 ? (
                    <div className="text-[11px] text-stone-400 leading-relaxed">
                      No UNILAG degree yet. Visit <strong className="text-white">University of Lagos (Akoka, 3,122m)</strong> to study Computer Science, Finance, Law, Pilot, or Medicine and unlock high-paying legit jobs &amp; daily retainers.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(unilagEnrollment?.completedDegrees || []).map((degId) => {
                        const deg = UNILAG_DEGREE_MAP[degId];
                        if (!deg) return null;
                        return (
                          <div
                            key={degId}
                            className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {deg.icon} {deg.careerTitle}
                              </div>
                              <div className="text-[10px] text-emerald-300">
                                Shift: ₦{deg.shiftPayoutNaira.toLocaleString()} · Daily Salary: ₦{deg.dailySalaryNaira.toLocaleString()}
                              </div>
                            </div>
                            {onWorkUnilagCareerShift && (
                              <button
                                type="button"
                                onClick={() => setCareerShiftNotice(onWorkUnilagCareerShift(degId))}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-[10px] font-black shrink-0 cursor-pointer"
                              >
                                Work Shift
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP 8: GUIDE */}
          {/* ======================================================== */}
          {activeApp === 'GUIDE' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-stone-800 px-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setActiveApp('HOME')}>
                  <ArrowLeft className="w-5 h-5 text-stone-300" />
                </button>
                <h2 className="font-bold text-sm text-yellow-400">Driver Survival Guide</h2>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs text-stone-300 leading-relaxed">
                <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl">
                  <strong className="text-amber-400 block mb-1">1. Driving Controls:</strong>
                  Use the rotary steering wheel on the left or keyboard [A/D]. Tap GAS to accelerate and BRAKE to stop.
                </div>
                <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl">
                  <strong className="text-amber-400 block mb-1">2. Bus Stop Pickups:</strong>
                  Stop at the yellow curb markers at each junction and click [DOOR OPEN] to board commuters!
                </div>
                <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl">
                  <strong className="text-amber-400 block mb-1">3. Life & Housing:</strong>
                  You start in a Mushin "Face-Me-I-Face-You" room. Pay your rent and NEPA bills on time or get padlocked! Save up to buy a Lekki Duplex!
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP 9 & 10: SOLARFIRST & AGS PORTAL APPS (NO PROXY IFRAME) */}
          {/* ======================================================== */}
          {(activeApp === 'AGS' || activeApp === 'SOLAR_FIRST') && (() => {
            const isAgs = activeApp === 'AGS';
            const realDomain = isAgs ? 'myags.school' : 'getsolarfirst.com';
            const targetUrl = isAgs ? 'https://www.myags.school' : 'https://getsolarfirst.com';

            const getPlanCost = (fullPrice: number) => {
              if (solarPlanTerm === '3M') return Math.round(fullPrice / 3);
              if (solarPlanTerm === '12M') return Math.round((fullPrice * 1.1) / 12);
              if (solarPlanTerm === '24M') return Math.round((fullPrice * 1.18) / 24);
              return fullPrice;
            };

            const handleBuySolarPackage = (pkg: typeof SOLAR_PACKAGE_SPECS[0]) => {
              const dueNow = getPlanCost(pkg.priceNaira);
              if (onInstallSolarPackage) {
                const ok = onInstallSolarPackage(pkg.id, pkg.name, dueNow);
                if (ok) {
                  setBankLogs((prev) => [
                    {
                      id: `tx-solar-${Date.now()}`,
                      title: `SolarFirst: ${pkg.name}`,
                      amount: dueNow,
                      kind: 'DEBIT',
                      time: gameState.shiftClockDisplay || '08:00 AM',
                    },
                    ...prev.slice(0, 9),
                  ]);
                }
                return;
              }
              const bankBal = gameState.bankBalanceNaira || 0;
              const walletBal = gameState.walletNaira;
              if (bankBal < dueNow && walletBal < dueNow) {
                addFeedMessage(`⚠️ Need ₦${dueNow.toLocaleString()} in Bank or Wallet to activate ${pkg.name}!`);
                return;
              }
              const payWithBank = bankBal >= dueNow;
              const nextWallet = payWithBank ? walletBal : walletBal - dueNow;
              const nextBank = payWithBank ? bankBal - dueNow : bankBal;

              soundEngine.playUpgradeChime();
              onUpdateBalances?.(
                nextWallet,
                nextBank,
                `☀️ SOLARFIRST INSTALLED: ${pkg.name} activated for your home (₦${dueNow.toLocaleString()} paid)! 24/7 power & EV charging unlocked.`
              );
              onMarkSolarNepaPaid?.();
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextWallet,
                bankBalanceNaira: nextBank,
                nepaBillDue: 0,
                solarPackageId: pkg.id,
                solarBatteryPercent: 100,
                house: {
                  ...prev.house,
                  nepaActive: true,
                  hasGenerator: true,
                  comfortRating: Math.min(100, (prev.house.comfortRating || 20) + 15),
                },
              }));
            };

            const monthlySavings = Math.max(
              0,
              computedPowerSummary.rawMonthlyCostNaira - computedPowerSummary.effectiveMonthlyBillNaira
            );

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                {/* IN-PHONE NAVIGATION BAR */}
                <div className="h-12 border-b border-stone-800 bg-stone-900 px-3 flex items-center justify-between gap-2 shrink-0 z-30">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-200 border border-stone-700 text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
                    title="Return to Phone Home Screen"
                    aria-label="Back to home screen"
                  >
                    <ChevronLeft className="w-4 h-4 text-amber-400 -mr-0.5" />
                    <span className="text-[11px] text-stone-300">Home</span>
                  </button>

                  <div className="flex-1 min-w-0 bg-stone-950/90 border border-stone-800 rounded-xl px-2.5 py-1 flex items-center justify-between gap-1 shadow-inner">
                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                      <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span className="text-[11px] font-mono text-stone-200 truncate font-semibold">
                        {realDomain}
                      </span>
                    </div>
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-stone-400 hover:text-amber-400 rounded transition-colors shrink-0"
                      title={`Open ${realDomain} in browser`}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <button
                    onClick={onClose}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 active:scale-95 text-rose-200 border border-rose-800/70 text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
                    title="Exit Phone Completely"
                    aria-label="Close phone"
                  >
                    <X className="w-3.5 h-3.5 text-rose-300" />
                    <span className="text-[11px]">Close</span>
                  </button>
                </div>

                {/* PORTAL CONTENT */}
                {!isAgs ? (
                  <div className="flex-1 overflow-y-auto bg-gradient-to-b from-slate-950 via-stone-950 to-emerald-950/30 p-3.5 space-y-3.5">
                    {/* Hero Card */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-stone-900 to-emerald-950/60 border border-amber-400/35 shadow-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow">
                            <Sun className="w-4.5 h-4.5 text-stone-950" />
                          </div>
                          <div>
                            <div className="text-xs font-black text-white tracking-tight">SolarFirst Nigeria</div>
                            <div className="text-[10px] font-mono text-emerald-400">Clean 24/7 Power · EV Solar Charging</div>
                          </div>
                        </div>
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[10px] font-black font-mono flex items-center gap-1"
                        >
                          <span>Visit Site</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <h3 className="text-sm font-black text-amber-300 leading-snug">
                        Kill Blackouts, Slash Band {activePowerBand} Bills &amp; Charge EVs Free.
                      </h3>
                      <p className="text-[11px] text-stone-300 leading-relaxed">
                        Band {activePowerBand} costs ₦{computedPowerSummary.bandConfig.tariffPerUnitNaira}/kWh (~{computedPowerSummary.bandConfig.dailyHours}h/day). Installing Solar keeps lights, appliances &amp; TV running 24/7 even during NEPA blackouts.
                      </p>
                    </div>

                    {/* Live Home Power, Solar Widget & Band Monitor */}
                    <div className="p-3 rounded-2xl bg-stone-900/95 border border-stone-800 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span className="text-emerald-300 font-bold">
                          ☀️ Battery: {getSolarTierFromPackageId(activeSolarPkgId) > 0 ? `${Math.round(computedPowerSummary.solarBatteryPercent ?? gameState.solarBatteryPercent ?? 100)}% (${(computedPowerSummary.batteryStoredKwh ?? 0).toFixed(1)}/${computedPowerSummary.batteryCapacityKwh.toFixed(1)} kWh)` : '0%'} • Grid: {computedPowerSummary.gridOnlineNow ? 'ON' : 'OFF'}
                        </span>
                        <span className="text-stone-400">
                          {PLAYER_HOUSE_LOCATIONS[homeTierIndex]?.locationName || 'Mushin'} (Band {getDistrictNepaBand(PLAYER_HOUSE_LOCATIONS[homeTierIndex]?.locationName || 'Mushin')})
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-stone-400">
                          Live Residence Power (Band {activePowerBand})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold border ${
                            computedPowerSummary.solarPoweredNow
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : computedPowerSummary.gridOnlineNow
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                              : 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                          }`}
                        >
                          {computedPowerSummary.powerSourceLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center font-mono">
                        <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="text-[9px] text-stone-500">ACTIVE LOAD</div>
                          <div className="text-xs font-black text-amber-400 mt-0.5">
                            {(computedPowerSummary.activeLoadKw ?? 0.35).toFixed(2)} kW
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="text-[9px] text-stone-500">GRID-OFF LEFT</div>
                          <div className="text-xs font-black text-emerald-400 mt-0.5">
                            {computedPowerSummary.batteryCapacityKwh > 0
                              ? formatBackupDuration(computedPowerSummary.batteryRuntimeHours ?? 0)
                              : '0m'}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="text-[9px] text-stone-500">NEPA / MONTH</div>
                          <div className="text-xs font-black text-sky-400 mt-0.5">
                            ₦{computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      {monthlySavings > 0 && (
                        <div className="text-[10px] font-mono text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 rounded-xl px-2.5 py-1.5 text-center">
                          ☀️ Solar saves you ₦{monthlySavings.toLocaleString()}/month · Panels mounted on your 3D roof!
                        </div>
                      )}
                      {gameState.house?.hasGenerator &&
                        onServiceGenerator &&
                        ((generatorHealth ?? gameState.generatorHealth ?? 100) < 95 ||
                          computedPowerSummary.generatorServiceDue) && (
                        <button
                          type="button"
                          onClick={() => onServiceGenerator('BANK')}
                          className="w-full py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 font-mono font-bold text-[10px] cursor-pointer"
                        >
                          🔧 Service {gameState.house?.generatorModel === 'RIKANO_250KVA' ? 'Rikano 250kVA' : 'Home Gen'} ({Math.round(generatorHealth ?? gameState.generatorHealth ?? 100)}% HP · ₦{getGeneratorServiceCost(gameState.house?.generatorModel).toLocaleString()})
                        </button>
                      )}
                    </div>

                    {/* Portable EV Solar Gen Kit Card (Roadside EV Charging) */}
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-cyan-950/70 to-emerald-950/60 border border-cyan-400/40 space-y-2 shadow">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-cyan-200">⚡ Portable EV Solar Gen Kit</span>
                            <span className="px-1.5 py-0.5 rounded bg-cyan-400/15 text-cyan-300 border border-cyan-400/30 text-[8px] font-mono font-bold">
                              ROAD CHARGER
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-300 mt-0.5">
                            Foldable 1.2 kW boot solar panel + LiFePO4 pack to charge Teslas &amp; Electric Vehicles anywhere on the Lagos road for ₦0!
                          </div>
                        </div>
                        <div className="text-right shrink-0 font-mono">
                          <div className="text-xs font-black text-emerald-300">
                            ₦{PORTABLE_SOLAR_GEN_PRICE.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={activePortableSolarGen}
                        onClick={() => {
                          if (onBuyPortableSolarGen) {
                            onBuyPortableSolarGen();
                            return;
                          }
                          if (activePortableSolarGen) return;
                          const bankBal = gameState.bankBalanceNaira || 0;
                          const walletBal = gameState.walletNaira || 0;
                          if (walletBal < PORTABLE_SOLAR_GEN_PRICE && bankBal < PORTABLE_SOLAR_GEN_PRICE) {
                            addFeedMessage(`⚠️ Need ₦${PORTABLE_SOLAR_GEN_PRICE.toLocaleString()} in Wallet or Bank for Portable EV Solar Gen Kit.`);
                            return;
                          }
                          const payWallet = walletBal >= PORTABLE_SOLAR_GEN_PRICE;
                          const nextWallet = payWallet ? walletBal - PORTABLE_SOLAR_GEN_PRICE : walletBal;
                          const nextBank = payWallet ? bankBal : bankBal - PORTABLE_SOLAR_GEN_PRICE;
                          soundEngine.playUpgradeChime();
                          onUpdateBalances?.(nextWallet, nextBank, '⚡ Bought Portable EV Solar Gen Kit! Charge EVs anywhere on the road.');
                          setGameState((prev) => ({
                            ...prev,
                            walletNaira: nextWallet,
                            bankBalanceNaira: nextBank,
                            hasPortableSolarGen: true,
                          }));
                        }}
                        className={`w-full py-2 rounded-xl text-[11px] font-mono font-black transition-colors cursor-pointer ${
                          activePortableSolarGen
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default'
                            : 'bg-cyan-400 hover:bg-cyan-300 text-stone-950'
                        }`}
                      >
                        {activePortableSolarGen
                          ? '✓ PORTABLE SOLAR GEN OWNED (FREE EV CHARGE)'
                          : `BUY PORTABLE EV SOLAR GEN (₦${PORTABLE_SOLAR_GEN_PRICE.toLocaleString()})`}
                      </button>
                    </div>

                    {/* Payment Plan Selector */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase text-stone-400">
                          Flexible Financing Plan
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400">
                          Bank: ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                        {([
                          ['OUTRIGHT', 'Outright'],
                          ['3M', '3 Mos (0%)'],
                          ['12M', '12 Mos'],
                          ['24M', '24 Mos'],
                        ] as const).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => setSolarPlanTerm(key)}
                            className={`py-1.5 rounded-lg cursor-pointer transition-colors ${
                              solarPlanTerm === key ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Solar Packages */}
                    <div className="space-y-2">
                      {SOLAR_PACKAGE_SPECS.map((pkg) => {
                        const dueNow = getPlanCost(pkg.priceNaira);
                        const isInstalled = activeSolarPkgId === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            className={`p-3 rounded-2xl border space-y-2 shadow ${
                              isInstalled ? 'bg-emerald-950/40 border-emerald-500/50' : 'bg-stone-900 border-stone-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-black text-white">{pkg.name}</span>
                                  <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[8px] font-mono font-bold">
                                    {pkg.badge}
                                  </span>
                                </div>
                                <div className="text-[10px] text-stone-400 mt-0.5">
                                  {pkg.capacityLabel} · -{pkg.billReductionPercent}% NEPA · {pkg.evChargeRateLabel}
                                </div>
                              </div>
                              <div className="text-right shrink-0 font-mono">
                                <div className="text-xs font-black text-emerald-400">
                                  ₦{dueNow.toLocaleString()}
                                </div>
                                <div className="text-[9px] text-stone-500">
                                  {solarPlanTerm === 'OUTRIGHT' ? 'One-time' : '1st Deposit'}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleBuySolarPackage(pkg)}
                              disabled={isInstalled}
                              className={`w-full py-2 rounded-xl text-[11px] font-mono font-black transition-colors cursor-pointer ${
                                isInstalled
                                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                                  : 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                              }`}
                            >
                              {isInstalled
                                ? '✓ INSTALLED AT YOUR LAGOS HOME'
                                : `INSTALL FOR HOME (₦${dueNow.toLocaleString()})`}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Wall MPPT Charge Controller & 1–6 Battery Bank */}
                    <div className="p-3.5 rounded-2xl bg-stone-900 border border-emerald-400/40 space-y-2.5 shadow">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-emerald-300">🔋 Wall MPPT &amp; Battery Bank (1–6 Units)</div>
                          <div className="text-[10px] text-stone-400 mt-0.5">
                            Mounted physically inside your home with the Wall MPPT controller. Add up to {MAX_SOLAR_BATTERIES} batteries for deeper overnight storage &amp; EV boost.
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono font-black text-[10px] shrink-0">
                          {solarBatteryCount}/{MAX_SOLAR_BATTERIES}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(['CHEAP_LEAD_ACID', 'LITHIUM'] as SolarBatteryChemistry[]).map((chem) => {
                          const spec = SOLAR_BATTERY_SPECS[chem];
                          const isSelectedChem = solarBatteryType === chem;
                          const nextCount = Math.min(MAX_SOLAR_BATTERIES, solarBatteryCount + 1);
                          const atMax = solarBatteryCount >= MAX_SOLAR_BATTERIES;
                          return (
                            <div
                              key={chem}
                              className={`p-2.5 rounded-xl border space-y-1.5 ${
                                isSelectedChem ? 'bg-emerald-950/40 border-emerald-400/50' : 'bg-stone-950 border-stone-800'
                              }`}
                            >
                              <div className="text-[11px] font-black text-white leading-tight">{spec.shortName}</div>
                              <div className="text-[9px] font-mono text-stone-400">
                                {spec.kwhPerBattery} kWh/unit · +{formatBackupDuration(spec.kwhPerBattery / Math.max(0.08, computedPowerSummary.activeLoadKw ?? 0.35))} @ {(computedPowerSummary.activeLoadKw ?? 0.35).toFixed(2)}kW
                              </div>
                              <div className="text-xs font-mono font-black text-emerald-300">
                                ₦{spec.pricePerUnitNaira.toLocaleString()}/unit
                              </div>
                              <button
                                type="button"
                                disabled={atMax || !onUpgradeSolarBattery}
                                onClick={() => {
                                  const ok = onUpgradeSolarBattery?.(chem, nextCount, 'BANK');
                                  if (ok) soundEngine.playUpgradeChime();
                                }}
                                className="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                {atMax ? 'MAX 6/6 FULL' : `ADD UNIT (${solarBatteryCount + 1}/6)`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto bg-gradient-to-b from-slate-950 via-stone-950 to-indigo-950/30 p-3.5 space-y-3.5">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600/20 via-stone-900 to-indigo-950/60 border border-blue-400/35 shadow-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow">
                            <GraduationCap className="w-4.5 h-4.5 text-white" />
                          </div>
                          <div>
                            <div className="text-xs font-black text-white">All Good Schools (AGS)</div>
                            <div className="text-[10px] font-mono text-sky-400">Student &amp; Parent Portal</div>
                          </div>
                        </div>
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-[10px] font-black font-mono flex items-center gap-1"
                        >
                          <span>Visit Site</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <p className="text-[11px] text-stone-300 leading-relaxed">
                        Manage term fees, report cards, attendance, and Lagos school announcements in one place.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                      {([
                        ['OVERVIEW', 'Overview'],
                        ['PORTAL', 'Results'],
                        ['FEES', 'School Fees'],
                      ] as const).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => setAgsTab(key)}
                          className={`py-1.5 rounded-lg cursor-pointer ${
                            agsTab === key ? 'bg-blue-600 text-white' : 'text-stone-400 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {agsTab === 'OVERVIEW' && (
                      <div className="space-y-2 text-xs text-stone-300">
                        <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1">
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Second Term Active · Ikeja Campus</span>
                          </div>
                          <p className="text-[11px] text-stone-400">
                            Morning bus drop-off closes 7:45 AM. PTA Digital Fee Receipts enabled.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-1">
                          <div className="font-bold text-amber-300">Attendance Summary</div>
                          <div className="text-[11px] font-mono text-stone-300">Present: 42 / 44 Days (95.4%)</div>
                        </div>
                      </div>
                    )}

                    {agsTab === 'PORTAL' && (
                      <div className="space-y-2">
                        {[
                          { subject: 'Mathematics', score: '88 / 100', grade: 'A1' },
                          { subject: 'English Language', score: '84 / 100', grade: 'A1' },
                          { subject: 'Basic Science & Tech', score: '79 / 100', grade: 'B2' },
                          { subject: 'Civic Education', score: '91 / 100', grade: 'A1' },
                        ].map((row) => (
                          <div
                            key={row.subject}
                            className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between text-xs font-mono"
                          >
                            <span className="text-stone-200">{row.subject}</span>
                            <span className="text-emerald-400 font-bold">
                              {row.score} ({row.grade})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {agsTab === 'FEES' && (
                      <div className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">Term Tuition &amp; Bus Levy</div>
                            <div className="text-[10px] text-stone-400 font-mono">Official AGS Receipt</div>
                          </div>
                          <div className="text-sm font-black font-mono text-emerald-400">₦15,000</div>
                        </div>
                        <button
                          onClick={() => {
                            const cost = 15000;
                            const bankBal = gameState.bankBalanceNaira || 0;
                            if (bankBal < cost && gameState.walletNaira < cost) {
                              addFeedMessage('⚠️ Need ₦15,000 in Bank or Wallet to pay AGS school fees.');
                              return;
                            }
                            const payWithBank = bankBal >= cost;
                            const nextWallet = payWithBank ? gameState.walletNaira : gameState.walletNaira - cost;
                            const nextBank = payWithBank ? bankBal - cost : bankBal;
                            soundEngine.playCoin();
                            onUpdateBalances?.(
                              nextWallet,
                              nextBank,
                              '🎓 AGS PORTAL: Paid ₦15,000 school fees successfully!'
                            );
                            setGameState((prev) => ({
                              ...prev,
                              walletNaira: nextWallet,
                              bankBalanceNaira: nextBank,
                            }));
                            if (!onUpdateBalances) {
                              addFeedMessage('🎓 AGS PORTAL: Paid ₦15,000 school fees successfully!');
                            }
                          }}
                          className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-black cursor-pointer"
                        >
                          PAY ₦15,000 TERM FEE
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* In-Phone View Status Ribbon */}
                <div className="h-7 bg-stone-950 border-t border-stone-800 px-3 flex items-center justify-between text-[10px] text-stone-400 shrink-0 select-none">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="truncate">
                      {isAgs ? '🎓 All Good Schools (AGS) Portal' : '☀️ SolarFirst Clean Energy & Inverters'}
                    </span>
                  </div>
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:text-amber-300 flex items-center gap-1 shrink-0 font-medium font-mono"
                  >
                    <span>Direct Web</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* TUNDEHEADBUTT (LAGOS STREET GIST & LIVE PLAYER NEWS)    */}
          {/* ======================================================== */}
          {activeApp === 'TUNDAHEADBUTT' && (
            <div className="flex-1 flex flex-col bg-[#0A0A0F] text-white overflow-hidden">
              {/* Clean Phone App Header (Zero Right-Edge Clipping) */}
              <div className="bg-[#14141C] border-b border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    aria-label="Back to Phone Home"
                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors shrink-0 active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-red-600 flex items-center justify-center text-xs font-black tracking-tight border border-amber-300/70 shrink-0 shadow-md">
                    TH
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-['Bungee'] text-[11px] text-amber-300 tracking-wide truncate">
                        TUNDAHEADBUTT
                      </span>
                      <span className="w-3.5 h-3.5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[8px] font-bold shrink-0">
                        ✓
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-mono truncate">
                      @tundaheadbut • 5.4M Followers
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 hover:text-white text-[11px] font-bold flex items-center gap-1 shrink-0 transition-colors active:scale-95"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>

              {/* Slim Tagline Sub-Bar */}
              <div className="bg-[#101018] border-b border-white/10 px-4 py-2 flex items-center justify-between gap-2 shrink-0">
                <span className="text-[10.5px] text-stone-300 font-medium truncate">
                  King of Lagos Street Gist • <span className="text-amber-300 font-semibold">#1 Blog in 9JA</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-mono font-bold text-emerald-300 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  LIVE FEED
                </span>
              </div>

              {/* Dual Feed List: Live Player-Reactive Headlines + Curated Lagos Street Gist */}
              <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
                {combinedTundaFeed.map((post) => {
                  const isLiked = !!tundaLiked[post.id];
                  const likes = tundaLikesCount[post.id] ?? post.baseLikes;
                  const catStyle = getTundaCategoryStyles(post.category);

                  return (
                    <article
                      key={post.id}
                      className={`bg-[#14141C] rounded-2xl p-3.5 border flex flex-col gap-2.5 shadow-lg ${
                        post.isDynamic
                          ? 'border-amber-400/35 ring-1 ring-amber-400/10'
                          : 'border-white/10'
                      }`}
                    >
                      {/* 1. Meta Row */}
                      <div className="flex items-center justify-between gap-2 text-[9.5px] font-mono">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[8.5px] font-bold uppercase tracking-wide shrink-0 ${catStyle.pillClass}`}
                          >
                            {post.category}
                          </span>
                          {post.statusBadge && (
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider shrink-0 ${
                                post.statusBadge === 'BREAKING • LIVE'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                                  : post.statusBadge === 'SPOTTED'
                                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                                  : 'bg-white/5 text-stone-300 border border-white/10'
                              }`}
                            >
                              {post.statusBadge}
                            </span>
                          )}
                        </div>
                        <span className="text-stone-400 truncate text-right">
                          {post.timeLabel} • {post.location}
                        </span>
                      </div>

                      {/* 2. Headline (Max 2 Lines, Bold High-Contrast) */}
                      <h3 className="text-[13px] font-bold text-stone-50 leading-snug line-clamp-2">
                        {post.title}
                      </h3>

                      {/* 3. Concise 2-Sentence Street Gist */}
                      <p className="text-[11px] text-stone-300 leading-relaxed">
                        {post.content}
                      </p>

                      {/* 4. Compact Inset Street Comments Box */}
                      {post.comments.length > 0 && (
                        <div className="bg-[#0A0A0F] rounded-xl px-3 py-2 border border-white/5 space-y-1.5">
                          <div className="text-[8.5px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <MessageCircle className="w-2.5 h-2.5 text-amber-400/80" />
                            <span>Street Replies</span>
                          </div>
                          {post.comments.slice(0, 2).map((c, ci) => (
                            <div key={ci} className="text-[10px] text-stone-300 leading-snug">
                              <span className="font-semibold text-amber-300">{c.user} </span>
                              <span className="text-stone-300">{c.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 5. Footer Action Bar */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] font-mono">
                        <button
                          onClick={() => {
                            soundEngine.playCoin();
                            toggleTundaLike(post.id, post.baseLikes);
                            if (!isLiked) {
                              boostSocialFun(6, '📱 TUNDEHEADBUTT: Street gist reaction boosted +6 Fun!');
                            }
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all active:scale-95 ${
                            isLiked
                              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                              : 'bg-white/5 border-white/10 text-stone-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <Heart className={`w-3 h-3 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                          <span className="tabular-nums font-bold">{formatCompactCount(likes)}</span>
                        </button>

                        <button
                          onClick={() => {
                            soundEngine.playHorn(false);
                            boostSocialFun(8, `📢 TUNDEHEADBUTT SHARED: "${post.title}" (+8 Fun!)`);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 active:scale-95 text-[10px] font-bold transition-colors"
                        >
                          <Share2 className="w-3 h-3" />
                          <span>Share Gossip</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: CONTACTS & FRIENDS LIST (ALL ENCOUNTERED LAGOS NPCS) */}
          {/* ======================================================== */}
          {activeApp === 'CONTACTS' && (() => {
            const encounteredSet = new Set(encounteredNpcIds);
            const encounteredList = NAMED_MAP_NPCS.filter((n) => encounteredSet.has(n.id));
            const unmetList = NAMED_MAP_NPCS.filter((n) => !encounteredSet.has(n.id));
            const friendsList = encounteredList.filter((n) => (npcRapport[n.id] ?? 0) >= 40);
            const q = contactSearch.trim().toLowerCase();
            const sourceList =
              contactsTab === 'FRIENDS'
                ? friendsList
                : contactsTab === 'DISCOVER'
                  ? unmetList
                  : encounteredList;
            const activeList = sourceList.filter((n) => {
              if (!q) return true;
              return `${n.name} ${n.role} ${n.district}`.toLowerCase().includes(q);
            });
            const isSupplierSelected = selectedContactId === 'npc-drug-supplier' && supplierUnlocked;
            const selectedContact = isSupplierSelected
              ? null
              : NAMED_MAP_NPCS.find((n) => n.id === selectedContactId) || null;
            const cartTotalCost = DRUG_CATALOG.reduce(
              (sum, d) => sum + (supplierCart[d.id] || 0) * d.buyPriceNaira,
              0
            );
            const cartTotalUnits = DRUG_CATALOG.reduce(
              (sum, d) => sum + (supplierCart[d.id] || 0),
              0
            );

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-4 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-teal-950/60 to-stone-950">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        if (selectedContact || isSupplierSelected) setSelectedContactId(null);
                        else setActiveApp('HOME');
                      }}
                      className="cursor-pointer"
                    >
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-black text-sm text-teal-300">Contacts &amp; Friends</h2>
                      <div className="text-[9px] font-mono text-stone-400">
                        {encounteredList.length + (supplierUnlocked ? 1 : 0)}/{NAMED_MAP_NPCS.length + (supplierUnlocked ? 1 : 0)} Saved · {friendsList.length} Friends
                      </div>
                    </div>
                  </div>
                </div>

                {isSupplierSelected ? (
                  <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                    <div className="p-3.5 bg-gradient-to-br from-rose-950/70 to-stone-900 border border-rose-500/50 rounded-2xl flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-3xl shrink-0">
                        🕶️
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-white text-sm">Alhaji Musa (Supplier)</span>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[9px] font-mono font-black">
                            MUILOX CONNECT
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-stone-400">+234-809-GHOST · Encrypted SMS</div>
                      </div>
                    </div>

                    <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-stone-400">Supplier Trust</span>
                        <span className="font-black text-amber-300">{supplierTrust}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-950 overflow-hidden border border-stone-800">
                        <div
                          className={`h-full transition-all ${supplierTrust >= 50 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                          style={{ width: `${Math.min(100, supplierTrust)}%` }}
                        />
                      </div>
                      {supplierTrust < 50 ? (
                        <p className="text-[11px] text-amber-200 leading-snug pt-1">
                          &ldquo;Rico told me you&apos;re coming. Run the test errand to{' '}
                          <strong>{supplierErrand?.stopName || 'the assigned bus stop'}</strong> first before I text you drop pins.&rdquo;
                        </p>
                      ) : (
                        <p className="text-[11px] text-emerald-300 leading-snug pt-1">
                          &ldquo;You move clean! Text me your cart of items below and I&apos;ll send a hidden Drop Pin location.&rdquo;
                        </p>
                      )}
                    </div>

                    {supplierTrust < 50 && supplierErrand && !supplierErrand.completed && (() => {
                      const isPickup = supplierErrand.phase === 'PICKUP_OSHODI';
                      const pinX = isPickup ? (supplierErrand.pickupX ?? -15.5) : supplierErrand.x;
                      const pinZ = isPickup ? (supplierErrand.pickupZ ?? 1940) : supplierErrand.z;
                      const pinLabel = isPickup ? 'Oshodi Market Alley Pickup' : supplierErrand.stopName;
                      return (
                        <div className="p-3 bg-amber-950/40 border border-amber-400/50 rounded-2xl space-y-2">
                          <div className="text-xs font-black text-amber-300">
                            {isPickup
                              ? '📦 Step 1: Oshodi Test Package Pickup (1940m)'
                              : `📦 Step 2: Deliver Package to ${supplierErrand.stopName}`}
                          </div>
                          <p className="text-[11px] text-stone-300">
                            {isPickup
                              ? 'Drive or take OutDrive to Oshodi Market Alley (x: -15.5m, z: 1940m) and walk up to collect the sealed test parcel.'
                              : `Head to ${supplierErrand.stopName} (${supplierErrand.z}m) and drop off the parcel to earn Alhaji Musa's trust + ₦${supplierErrand.rewardNaira.toLocaleString()}.`}
                          </p>
                          {onPinWorldCoords && (
                            <button
                              type="button"
                              onClick={() => {
                                onPinWorldCoords({
                                  id: 'crime-supplier-errand',
                                  name: pinLabel,
                                  district: 'Alhaji Musa Test Run',
                                  x: pinX,
                                  z: pinZ,
                                });
                                onClose();
                              }}
                              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              <span>PIN {isPickup ? 'OSHODI PICKUP' : 'ERRAND DROP'} ON GPS</span>
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {supplierTrust >= 50 && (() => {
                      const currentDay = gameState.dayNumber || 1;
                      const daysSinceOshodi = lastOshodiCourierDay > 0 ? currentDay - lastOshodiCourierDay : 999;
                      const oshodiCooldownRemaining = Math.max(0, OSHODI_COURIER_COOLDOWN_DAYS - daysSinceOshodi);
                      const isOshodiReady = oshodiCooldownRemaining === 0 && !oshodiCourierRun?.active;
                      return (
                        <div className="space-y-2.5">
                          {/* Mode 1: High-Risk Monthly Oshodi Courier Run */}
                          <div className="p-3 bg-gradient-to-br from-rose-950/60 to-stone-900 border border-rose-500/45 rounded-2xl space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-rose-200">
                                🚛 Monthly High-Risk Oshodi Courier
                              </span>
                              <span className="text-[10px] font-mono font-black text-emerald-300">
                                ₦{(OSHODI_COURIER_PAYOUT_MIN_NGN / 1000).toFixed(0)}k–₦{(OSHODI_COURIER_PAYOUT_MAX_NGN / 1_000_000).toFixed(1)}M
                              </span>
                            </div>
                            <p className="text-[10.5px] text-stone-300 leading-snug">
                              Drive to Oshodi Market to pick up a heavy sealed package and run Lagos corridors across NDLAE checkpoints. Once every {OSHODI_COURIER_COOLDOWN_DAYS} days · Must drive yourself!
                            </p>
                            {oshodiCourierRun && oshodiCourierRun.active && !oshodiCourierRun.completed ? (
                              <div className="p-2.5 rounded-xl bg-stone-950 border border-amber-400/55 space-y-2">
                                <div className="text-[11px] font-black text-amber-300">
                                  {oshodiCourierRun.phase === 'PICKUP_OSHODI'
                                    ? `📍 Step 1: Collect Heavy Crate at ${oshodiCourierRun.pickupName}`
                                    : `🚨 Step 2: Run Package to ${oshodiCourierRun.destName}`}
                                </div>
                                <div className="text-[10px] font-mono text-emerald-300">
                                  Payout on Drop: ₦{oshodiCourierRun.payoutNaira.toLocaleString()}
                                </div>
                                {onPinWorldCoords && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const isPick = oshodiCourierRun.phase === 'PICKUP_OSHODI';
                                      onPinWorldCoords({
                                        id: `oshodi-courier-${oshodiCourierRun.id}`,
                                        name: isPick ? oshodiCourierRun.pickupName : oshodiCourierRun.destName,
                                        district: isPick ? 'Oshodi Courier Pickup' : 'Oshodi Courier Drop',
                                        x: isPick ? oshodiCourierRun.pickupX : oshodiCourierRun.destX,
                                        z: isPick ? oshodiCourierRun.pickupZ : oshodiCourierRun.destZ,
                                      });
                                      onClose();
                                    }}
                                    className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    <span>PIN COURIER ROUTE ON GPS</span>
                                  </button>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={!isOshodiReady || !onStartOshodiCourierRun}
                                onClick={() => {
                                  if (onStartOshodiCourierRun?.()) {
                                    soundEngine.playUpgradeChime();
                                    onClose();
                                  }
                                }}
                                className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] font-['Bungee'] cursor-pointer"
                              >
                                {oshodiCooldownRemaining > 0
                                  ? `⏳ COOLDOWN: ${oshodiCooldownRemaining} DAY(S) LEFT`
                                  : '🚛 ACCEPT MONTHLY OSHODI RUN'}
                              </button>
                            )}
                          </div>

                          {/* Mode 2: Bulk Kush Buy for Side-Street Corner Flipping */}
                          <div className="p-3 bg-stone-900 border border-emerald-500/45 rounded-2xl space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-emerald-300">
                                🌿 Bulk Kush (Corner Flipping)
                              </span>
                              <span className="text-[10px] font-mono font-bold text-amber-300">
                                Stash: {kushGrams}g
                              </span>
                            </div>
                            <p className="text-[10.5px] text-stone-300 leading-snug">
                              Buy bulk Kush at ₦{KUSH_BULK_BUY_PRICE_NGN}/g (10g = ₦{(KUSH_MIN_BULK_GRAMS * KUSH_BULK_BUY_PRICE_NGN).toLocaleString()}). Drive onto any quiet side-street corner (not the main expressway!) to flip for ₦1,200–₦2,000/g &amp; build Area Rep.
                            </p>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[10, 25, 50].map((grams) => {
                                const cost = grams * KUSH_BULK_BUY_PRICE_NGN;
                                const canBuy = gameState.walletNaira >= cost && Boolean(onBuyBulkKush);
                                return (
                                  <button
                                    key={grams}
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => {
                                      if (onBuyBulkKush?.(grams)) soundEngine.playCoin();
                                    }}
                                    className="py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 disabled:bg-stone-950 disabled:text-stone-600 border border-emerald-400/50 text-emerald-200 font-mono font-black text-[10.5px] cursor-pointer"
                                  >
                                    +{grams}g · ₦{cost.toLocaleString()}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {activeSupplierDrop && !activeSupplierDrop.retrieved && (
                      <div className="p-3 bg-emerald-950/45 border border-emerald-400/55 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between text-xs font-black text-emerald-300">
                          <span>📍 DROP PIN RECEIVED</span>
                          <span className="font-mono text-[10px]">{activeSupplierDrop.z}m</span>
                        </div>
                        <div className="text-xs font-bold text-white">{activeSupplierDrop.locationName}</div>
                        <p className="text-[11px] text-emerald-100/90">
                          Go to the hidden crate at {activeSupplierDrop.locationName} and press [E] / Retrieve to stash the goods inside your vehicle&apos;s Hidden Storage!
                        </p>
                        {onPinWorldCoords && (
                          <button
                            type="button"
                            onClick={() => {
                              onPinWorldCoords({
                                id: `crime-drop-${activeSupplierDrop.id}`,
                                name: `Secret Drop: ${activeSupplierDrop.locationName}`,
                                district: 'Alhaji Musa Dead Drop',
                                x: activeSupplierDrop.x,
                                z: activeSupplierDrop.z,
                              });
                              onClose();
                            }}
                            className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>ROUTE TO HIDDEN DROP PIN</span>
                          </button>
                        )}
                      </div>
                    )}

                    {supplierTrust >= 50 && (
                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white">💬 Text Cart Order</span>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">
                            Cash: ₦{gameState.walletNaira.toLocaleString()}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {DRUG_CATALOG.map((drug) => {
                            const count = supplierCart[drug.id] || 0;
                            return (
                              <div
                                key={drug.id}
                                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-stone-950 border border-stone-800"
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] font-bold text-white truncate">
                                    {drug.icon} {drug.streetAlias}
                                  </div>
                                  <div className="text-[9.5px] font-mono text-stone-400">
                                    ₦{drug.buyPriceNaira.toLocaleString()} / unit
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSupplierCart((prev) => ({
                                        ...prev,
                                        [drug.id]: Math.max(0, (prev[drug.id] || 0) - 1),
                                      }))
                                    }
                                    className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs cursor-pointer"
                                  >
                                    -
                                  </button>
                                  <span className="w-5 text-center font-mono text-xs font-black text-amber-300 tabular-nums">
                                    {count}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSupplierCart((prev) => ({
                                        ...prev,
                                        [drug.id]: Math.min(20, (prev[drug.id] || 0) + 1),
                                      }))
                                    }
                                    className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs cursor-pointer"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={
                            cartTotalUnits <= 0 ||
                            gameState.walletNaira < cartTotalCost ||
                            Boolean(activeSupplierDrop && !activeSupplierDrop.retrieved) ||
                            !onOrderSupplierCart
                          }
                          onClick={() => {
                            if (!onOrderSupplierCart) return;
                            const ok = onOrderSupplierCart(supplierCart);
                            if (ok) {
                              soundEngine.playCoin();
                              setSupplierCart({});
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] font-['Bungee'] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {activeSupplierDrop && !activeSupplierDrop.retrieved
                              ? 'COLLECT ACTIVE DROP PIN FIRST'
                              : `TEXT ORDER (${cartTotalUnits}) · ₦${cartTotalCost.toLocaleString()}`}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : selectedContact ? (() => {
                  const isMet = encounteredSet.has(selectedContact.id);
                  const rapport = npcRapport[selectedContact.id] ?? (isMet ? 10 : 0);
                  const isFriend = rapport >= 40;
                  const taskDone = completedNpcTaskIds.includes(selectedContact.task.id);
                  const isIntroActive =
                    activeNamedNpcTask?.npcId === selectedContact.id && activeNamedNpcTask.mode === 'INTRO';
                  const isHustleActive =
                    activeNamedNpcTask?.npcId === selectedContact.id &&
                    activeNamedNpcTask.mode !== 'INTRO' &&
                    activeNamedNpcTask.taskId === selectedContact.task.id;
                  return (
                    <div className="flex-1 p-4 overflow-y-auto space-y-3">
                      <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-3xl shrink-0">
                          {selectedContact.avatar}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-white text-sm">{selectedContact.name}</span>
                            {isFriend ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-black">
                                🤝 FRIEND
                              </span>
                            ) : !isMet ? (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[9px] font-black">
                                NEW HANGOUT
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[11px] text-teal-300 font-semibold">{selectedContact.role}</div>
                          <div className="text-[10px] font-mono text-stone-400">
                            {isMet ? selectedContact.phone : 'Number locked until intro'} · {selectedContact.district}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl space-y-1.5">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-stone-400">Street Rapport (Earned via Real Tasks)</span>
                          <span className="font-black text-amber-300">{rapport}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-950 overflow-hidden border border-stone-800">
                          <div
                            className={`h-full transition-all ${isFriend ? 'bg-emerald-400' : 'bg-amber-400'}`}
                            style={{ width: `${Math.min(100, rapport)}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-stone-300 italic pt-1">&ldquo;{selectedContact.greeting}&rdquo;</p>
                      </div>

                      {!isMet ? (
                        <div className="p-3 bg-cyan-950/35 border border-cyan-500/45 rounded-2xl space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-cyan-300">
                              🤝 Intro Mission: Meet {selectedContact.name}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-300 font-bold">
                              +20 Rapport · +25 XP
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-200 leading-snug">
                            Visit <strong className="text-white">{selectedContact.district}</strong> off the road and introduce yourself in person to unlock their phone line and repeatable street tasks.
                          </p>
                          {isIntroActive ? (
                            <div className="space-y-1.5">
                              <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-[11px] text-emerald-200 font-bold">
                                🧭 INTRO ACTIVE: Drive to {selectedContact.district} and walk up to {selectedContact.name}!
                              </div>
                              <button
                                onClick={() => onCancelNamedNpcTask?.()}
                                className="w-full py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-[10px] cursor-pointer"
                              >
                                Cancel Active Intro
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                const ok = onStartNamedNpcIntro?.(selectedContact);
                                if (ok) {
                                  soundEngine.playUpgradeChime();
                                  onClose();
                                }
                              }}
                              className="w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-xs cursor-pointer"
                            >
                              🎯 ACCEPT INTRO MISSION ({selectedContact.district.toUpperCase()})
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-amber-300">{selectedContact.task.title}</span>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold">
                              +₦{selectedContact.task.rewardNaira.toLocaleString()} · +{taskDone ? 20 : selectedContact.task.rapportGain} Rapport
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-300">{selectedContact.task.description}</p>
                          <div className="text-[10px] font-mono text-cyan-300">
                            📍 Route: {selectedContact.district} ➔ {selectedContact.task.destName}
                          </div>
                          {taskDone && !isHustleActive && (
                            <div className="text-[10.5px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Completed before · Repeatable for +20 real Rapport!</span>
                            </div>
                          )}
                          {isHustleActive ? (
                            <div className="space-y-1.5">
                              <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-[11px] text-emerald-200 font-bold">
                                {activeNamedNpcTask.phase === 'GO_TO_NPC'
                                  ? `🧭 IN PROGRESS: Head to ${selectedContact.name} at ${selectedContact.district} to pick up this task!`
                                  : `🚗 IN PROGRESS: Drive to ${selectedContact.task.destName} to complete delivery!`}
                              </div>
                              <button
                                onClick={() => onCancelNamedNpcTask?.()}
                                className="w-full py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-[10px] cursor-pointer"
                              >
                                Cancel Active Task
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                const ok = onStartNamedNpcTask?.(selectedContact);
                                if (ok) {
                                  soundEngine.playUpgradeChime();
                                  onClose();
                                }
                              }}
                              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs cursor-pointer"
                            >
                              {selectedContact.task.costNaira
                                ? `🚗 DRIVE FOR TASK (Cost ₦${selectedContact.task.costNaira.toLocaleString()} → Win ₦${selectedContact.task.rewardNaira.toLocaleString()})`
                                : `🚗 ${taskDone ? 'REPEAT' : 'ACCEPT'} & DRIVE TO ${selectedContact.district.toUpperCase()} (+₦${selectedContact.task.rewardNaira.toLocaleString()})`}
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        onClick={() => {
                          onPinNamedNpc?.(selectedContact);
                          onClose();
                        }}
                        className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Pin Hangout Location on GPS</span>
                      </button>
                    </div>
                  );
                })() : (
                  <>
                    <div className="p-2.5 bg-stone-900 border-b border-stone-800 space-y-2 shrink-0">
                      <div className="grid grid-cols-3 gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800">
                        <button
                          onClick={() => setContactsTab('ALL')}
                          className={`py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                            contactsTab === 'ALL' ? 'bg-teal-400 text-stone-950' : 'text-stone-400'
                          }`}
                        >
                          Saved ({encounteredList.length + (supplierUnlocked ? 1 : 0)})
                        </button>
                        <button
                          onClick={() => setContactsTab('FRIENDS')}
                          className={`py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                            contactsTab === 'FRIENDS' ? 'bg-emerald-400 text-stone-950' : 'text-stone-400'
                          }`}
                        >
                          Friends ({friendsList.length})
                        </button>
                        <button
                          onClick={() => setContactsTab('DISCOVER')}
                          className={`py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                            contactsTab === 'DISCOVER' ? 'bg-cyan-400 text-stone-950' : 'text-stone-400'
                          }`}
                        >
                          Introduce ({unmetList.length})
                        </button>
                      </div>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={contactSearch}
                          onChange={(e) => setContactSearch(e.target.value)}
                          placeholder={contactsTab === 'DISCOVER' ? 'Search unmet Lagos contacts...' : 'Search saved Lagos contacts...'}
                          className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                        />
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-stone-900">
                      {supplierUnlocked && contactsTab === 'ALL' && (!q || 'alhaji musa supplier drug plug'.includes(q)) && (
                        <button
                          onClick={() => setSelectedContactId('npc-drug-supplier')}
                          className="w-full p-3 text-left flex items-center gap-3 bg-rose-950/25 hover:bg-rose-950/45 transition-colors cursor-pointer"
                        >
                          <span className="w-10 h-10 rounded-full bg-rose-950 border border-rose-500/60 flex items-center justify-center text-xl shrink-0">
                            🕶️
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-white truncate">Alhaji Musa</span>
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[9px] font-black shrink-0">
                                SUPPLIER
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-400 truncate">
                              {supplierTrust >= 50
                                ? 'Text Cart & Dead Drop Pins · Muilox Connect'
                                : `Errand Pending: ${supplierErrand?.stopName || 'Deliver parcel'}`}
                            </div>
                          </div>
                          <div className="text-right shrink-0 font-mono">
                            <div className="text-[11px] font-black text-amber-300">{supplierTrust}%</div>
                            <div className="text-[9px] text-stone-500">Trust</div>
                          </div>
                        </button>
                      )}

                      {activeList.length === 0 && (contactsTab !== 'ALL' || !supplierUnlocked) ? (
                        <div className="p-6 text-center text-xs text-stone-400 space-y-2">
                          <div className="text-2xl">{contactsTab === 'DISCOVER' ? '🎉' : '🤝'}</div>
                          <div>
                            {contactsTab === 'FRIENDS'
                              ? 'No Friends yet — finish Intro & driving tasks in person to reach 40+ Rapport!'
                              : contactsTab === 'DISCOVER'
                                ? 'You have already met every featured contact across Lagos!'
                                : 'Open the Introduce tab to launch an Intro Mission and meet contacts at their hangouts.'}
                          </div>
                          {contactsTab === 'ALL' && unmetList.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setContactsTab('DISCOVER')}
                              className="px-3 py-1.5 rounded-xl bg-cyan-400 text-stone-950 font-black text-[11px] cursor-pointer"
                            >
                              Browse {unmetList.length} Intro Missions
                            </button>
                          )}
                        </div>
                      ) : (
                        activeList.map((npc) => {
                          const isMet = encounteredSet.has(npc.id);
                          const rapport = npcRapport[npc.id] ?? 10;
                          const isFriend = isMet && rapport >= 40;
                          return (
                            <button
                              key={npc.id}
                              onClick={() => setSelectedContactId(npc.id)}
                              className="w-full p-3 text-left flex items-center gap-3 hover:bg-stone-900/70 transition-colors cursor-pointer"
                            >
                              <span className="w-10 h-10 rounded-full bg-stone-900 border border-stone-700 flex items-center justify-center text-xl shrink-0">
                                {npc.avatar}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-black text-white truncate">{npc.name}</span>
                                  {isFriend && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black shrink-0">
                                      FRIEND
                                    </span>
                                  )}
                                  {!isMet && (
                                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-black shrink-0">
                                      INTRO
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-stone-400 truncate">
                                  {npc.role} · {npc.district}
                                </div>
                              </div>
                              <div className="text-right shrink-0 font-mono">
                                {isMet ? (
                                  <>
                                    <div className="text-[11px] font-black text-amber-300">{rapport}%</div>
                                    <div className="text-[9px] text-stone-500">Rapport</div>
                                  </>
                                ) : (
                                  <>
                                    <div className="text-[11px] font-black text-cyan-300">MEET</div>
                                    <div className="text-[9px] text-stone-500">Hangout</div>
                                  </>
                                )}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: CAR IMPORT (APAPA WHARF SHIPPING & SALVAGE)          */}
          {/* ======================================================== */}
          {activeApp === 'CAR_IMPORT' && (() => {
            const availBalance = importPayFrom === 'BANK' ? gameState.bankBalanceNaira : gameState.walletNaira;
            const availableShips = ownedFreightShips.filter(
              (s) => !freightVoyages.some((v) => !v.claimed && v.shipId === s.id)
            );
            const chosenImportShip =
              availableShips.find((s) => s.id === selectedImportShipId) || null;
            const q = importSearch.trim().toLowerCase();
            const importVehicles = DEALERSHIP_VEHICLES.filter((v) => {
              if (v.price <= 0) return false;
              if (!q) return true;
              return `${v.name} ${v.category} ${v.tag}`.toLowerCase().includes(q);
            }).sort((a, b) => Number(Boolean(b.importOnly)) - Number(Boolean(a.importOnly)));
            const engineImportVehicles = DEALERSHIP_VEHICLES.filter(
              (v) => v.price > 0 && (v.engineLocalStock === false || vehicleMaintenance[v.id]?.engineKnocked)
            );

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-cyan-950/70 to-stone-950">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-black text-sm text-cyan-300 truncate">Apapa Car Import</h2>
                      <div className="text-[9px] font-mono text-stone-400">Ship Clean, Accidented, Goods &amp; Engines</div>
                    </div>
                  </div>
                  <div className="flex gap-1 text-[9px] font-mono">
                    <button
                      onClick={() => setImportPayFrom('BANK')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        importPayFrom === 'BANK' ? 'bg-sky-400 text-stone-950 font-black' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      onClick={() => setImportPayFrom('WALLET')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        importPayFrom === 'WALLET' ? 'bg-emerald-400 text-stone-950 font-black' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1 p-1.5 bg-stone-900 border-b border-stone-800 text-[9px] font-black shrink-0">
                  {([
                    ['CARS', '🚗 Cars'],
                    ['PARTS', '🔩 Parts'],
                    ['GOODS', '📦 Goods'],
                    ['ENGINES', '⚙️ Eng'],
                    ['MANIFEST', `⚓ (${importOrders.filter((o) => !o.cleared).length})`],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setImportTab(key)}
                      className={`py-1.5 rounded-lg cursor-pointer truncate ${
                        importTab === key ? 'bg-cyan-400 text-stone-950' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-800 flex justify-between text-[10px] font-mono">
                    <span className="text-stone-400">{importPayFrom === 'BANK' ? 'Bank Funds' : 'Pocket Cash'}</span>
                    <span className="text-emerald-400 font-black">₦{availBalance.toLocaleString()}</span>
                  </div>

                  {/* ₦200M Federal Import Agent License Card */}
                  <div
                    className={`p-2.5 rounded-xl border space-y-1.5 text-[10px] ${
                      hasImportLicense
                        ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                        : 'bg-indigo-950/40 border-indigo-400/45 text-indigo-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black">
                        {hasImportLicense
                          ? 'Federal Import Agent License Active'
                          : 'Federal Import Agent License · ₦200,000,000'}
                      </span>
                      {hasImportLicense ? (
                        <span className="font-mono font-bold text-emerald-300">AGENT PRICE ON</span>
                      ) : (
                        onBuyImportLicense && (
                          <button
                            type="button"
                            disabled={availBalance < IMPORT_LICENSE_CONFIG.costNaira}
                            onClick={() => {
                              const res = onBuyImportLicense(importPayFrom);
                              setImportLicenseNotice(res);
                              if (res.ok) soundEngine.playUpgradeChime();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[9.5px] cursor-pointer shrink-0 tabular-nums"
                          >
                            Buy License · ₦200M
                          </button>
                        )
                      )}
                    </div>
                    <div className="text-[9.5px] text-stone-300">
                      {hasImportLicense
                        ? '-12% Agent Price ACTIVE on Cars, Goods Containers, Ramazon USD & Apapa Clearing + Freight Ships unlocked at Apapa Port!'
                        : 'Buy the ₦200M Import License for -12% Agent Price on Cars, Goods, Ramazon & Port Duty + unlock owning Freight Ships!'}
                    </div>
                    {importLicenseNotice && (
                      <div className={importLicenseNotice.ok ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                        {importLicenseNotice.msg}
                      </div>
                    )}
                  </div>

                  {ownedFreightShips.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-indigo-950/45 border border-indigo-400/50 space-y-1.5 text-[10px]">
                      <div className="font-black text-indigo-200 flex items-center justify-between gap-2">
                        <span>🚢 Use Own Apapa Freight Ship (₦0 Clearing Fee)</span>
                        <span className="font-mono text-emerald-300">
                          {chosenImportShip ? '₦0 PORT FEE' : 'Public Carrier'}
                        </span>
                      </div>
                      <select
                        value={chosenImportShip ? chosenImportShip.id : ''}
                        onChange={(e) => setSelectedImportShipId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-white font-bold text-[10px]"
                      >
                        <option value="">Public Cargo Vessel (Standard Apapa Clearing Fee)</option>
                        {ownedFreightShips.map((ship) => {
                          const busy = freightVoyages.some((v) => !v.claimed && v.shipId === ship.id);
                          return (
                            <option key={ship.id} value={ship.id} disabled={busy}>
                              {ship.shipName} ({ship.containerCapacity}c) {busy ? '— At Sea' : '— Ready (₦0 Port Fee)'}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  {(portStoredVehicles.length > 0 || accidentRepairTasks.some((t) => t.status !== 'COMPLETED')) && (
                    <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/45 text-[10px] text-amber-200 space-y-1">
                      {portStoredVehicles.length > 0 && (
                        <div>
                          ⚓ <strong>{portStoredVehicles.length} cleared car(s)</strong> waiting in Apapa Port Storage Yard until you drive or tow them away.
                        </div>
                      )}
                      {accidentRepairTasks
                        .filter((t) => t.status !== 'COMPLETED')
                        .slice(0, 2)
                        .map((t) => (
                          <div key={t.id} className="text-rose-200">
                            🛠️ <strong>{t.vehicleName}</strong> needs:{' '}
                            {t.missingParts.map((pid) => AUTO_PART_IMPORT_MAP[pid]?.name || REPAIR_PART_MAP[pid]?.name || pid).join(', ')}
                          </div>
                        ))}
                    </div>
                  )}

                  {importTab === 'CARS' && (
                    <>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setImportConditionFilter('CLEAN')}
                          className={`flex-1 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                            importConditionFilter === 'CLEAN'
                              ? 'bg-emerald-400 text-stone-950'
                              : 'bg-stone-900 text-stone-300 border border-stone-800'
                          }`}
                        >
                          ✨ Clean Tokunbo
                        </button>
                        <button
                          onClick={() => setImportConditionFilter('ACCIDENTED')}
                          className={`flex-1 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                            importConditionFilter === 'ACCIDENTED'
                              ? 'bg-rose-400 text-stone-950'
                              : 'bg-stone-900 text-stone-300 border border-stone-800'
                          }`}
                        >
                          🚧 Accidented Salvage (Save 50%)
                        </button>
                      </div>
                      <input
                        type="text"
                        value={importSearch}
                        onChange={(e) => setImportSearch(e.target.value)}
                        placeholder="Search 100 importable cars..."
                        className="w-full bg-stone-900 border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                      />
                      {importVehicles.slice(0, 35).map((v) => {
                        const isAcc = importConditionFilter === 'ACCIDENTED';
                        const basePrice = isAcc
                          ? v.accidentedPriceNaira || Math.round(v.price * 0.48)
                          : v.importPriceNaira || Math.round(v.price * 0.88);
                        const baseClearing = Math.max(85000, Math.round(basePrice * 0.08));
                        const pricing = getImportOrderPricing(basePrice, baseClearing, 'VEHICLE', hasImportLicense);
                        const price = pricing.finalCostNaira;
                        const clearing = chosenImportShip ? 0 : pricing.finalClearingNaira;
                        const parts = isAcc ? v.requiredRepairParts || ['BUMPER_FRAME', 'WINDSHIELD_GLASS', 'RADIATOR'] : [];
                        const owned = ownedVehicles.includes(v.id);
                        const canAfford = availBalance >= price;
                        return (
                          <div key={v.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-black text-white truncate">{v.name}</span>
                                  <span className="text-[9px] font-mono px-1 rounded bg-stone-800 text-stone-300">{v.year ?? 2014}</span>
                                  {v.importOnly && (
                                    <span className="text-[8.5px] font-mono font-black px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                                      IMPORT ONLY
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-stone-400">
                                  Clear at Apapa: ₦{clearing.toLocaleString()}{chosenImportShip ? ' (Own Ship ✓)' : ''} · {v.outDriveTier === 'OUTDRIVE_X' ? 'OutDrive X' : v.category}
                                </div>
                              </div>
                              <div className="text-right font-mono shrink-0">
                                <div className="text-xs font-black text-amber-300">₦{price.toLocaleString()}</div>
                                {pricing.isAgentPrice && (
                                  <div className="text-[9px] text-emerald-300 line-through">₦{basePrice.toLocaleString()}</div>
                                )}
                              </div>
                            </div>
                            {isAcc && (
                              <div className="text-[9.5px] text-rose-300">
                                Salvage parts to fix at Mechanic: {parts.map((p) => REPAIR_PART_MAP[p]?.name || p).join(', ')}
                              </div>
                            )}
                            <button
                              type="button"
                              disabled={!canAfford || !onPlaceImportOrder}
                              onClick={() => {
                                if (!onPlaceImportOrder) return;
                                const ok = onPlaceImportOrder(
                                  {
                                    kind: 'VEHICLE',
                                    vehicleId: v.id,
                                    forResale: owned,
                                    title: `${v.name} (${isAcc ? 'Accidented' : 'Clean'})${owned ? ' [Resale]' : ''}`,
                                    isAccidented: isAcc,
                                    damagedParts: parts,
                                    costNaira: price,
                                    clearingFeeNaira: clearing,
                                    alreadyAgentPriced: pricing.isAgentPrice,
                                    useOwnedShipId: chosenImportShip?.id,
                                  },
                                  importPayFrom
                                );
                                if (ok) {
                                  soundEngine.playUpgradeChime();
                                  setImportTab('MANIFEST');
                                }
                              }}
                              className={`w-full py-2 rounded-lg text-[10px] font-black font-['Bungee'] cursor-pointer ${
                                canAfford
                                  ? owned
                                    ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                    : 'bg-cyan-400 hover:bg-cyan-300 text-stone-950'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              {owned
                                ? `📦 IMPORT TO RESELL · ₦${price.toLocaleString()}`
                                : `SHIP TO APAPA PORT · ₦${price.toLocaleString()}`}
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}

                  {importTab === 'PARTS' && (
                    <div className="space-y-2">
                      <div className="p-2.5 rounded-xl bg-cyan-950/35 border border-cyan-500/35 text-[10.5px] text-cyan-200">
                        Import missing parts for accidented cars cheaper than local shops! Clear at Apapa Port (5270m), then deliver car + parts to a Mechanic (1-week fix).
                      </div>
                      {AUTO_PART_IMPORT_CATALOG.map((part) => {
                        const ownedQty = ownedAutoParts[part.id] || 0;
                        const neededByTasks = accidentRepairTasks.filter(
                          (t) => t.status !== 'COMPLETED' && t.missingParts.includes(part.id)
                        ).length;
                        const pricing = getImportOrderPricing(part.importCostNaira, part.importClearingFeeNaira, 'PART', hasImportLicense);
                        const partCost = pricing.finalCostNaira;
                        const partClear = chosenImportShip ? 0 : pricing.finalClearingNaira;
                        const canAfford = availBalance >= partCost;
                        return (
                          <div
                            key={part.id}
                            className={`p-3 rounded-xl border space-y-1.5 ${
                              neededByTasks > 0
                                ? 'bg-rose-950/25 border-rose-500/50'
                                : 'bg-stone-900 border-stone-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-black text-white">
                                    {part.icon} {part.name}
                                  </span>
                                  {neededByTasks > 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-mono font-black">
                                      NEEDED ({neededByTasks})
                                    </span>
                                  )}
                                  {ownedQty > 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-black">
                                      OWNED ×{ownedQty}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-stone-400 mt-0.5">{part.desc}</div>
                                <div className="text-[9.5px] font-mono text-stone-400 mt-0.5">
                                  Port Clearing: ₦{partClear.toLocaleString()} · Local Shop Price: ₦{part.localPriceNaira.toLocaleString()}
                                </div>
                              </div>
                              <div className="text-right font-mono shrink-0">
                                <div className="text-xs font-black text-cyan-300">
                                  ₦{partCost.toLocaleString()}
                                </div>
                                {pricing.isAgentPrice && (
                                  <div className="text-[9px] text-emerald-300 line-through">₦{part.importCostNaira.toLocaleString()}</div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canAfford || !onPlaceImportOrder}
                              onClick={() => {
                                if (!onPlaceImportOrder) return;
                                const ok = onPlaceImportOrder(
                                  {
                                    kind: 'PART',
                                    partId: part.id,
                                    partQty: 1,
                                    title: `${part.name} (Import Part)`,
                                    costNaira: partCost,
                                    clearingFeeNaira: partClear,
                                    alreadyAgentPriced: pricing.isAgentPrice,
                                    useOwnedShipId: chosenImportShip?.id,
                                  },
                                  importPayFrom
                                );
                                if (ok) {
                                  soundEngine.playUpgradeChime();
                                  setImportTab('MANIFEST');
                                }
                              }}
                              className={`w-full py-2 rounded-lg text-[10px] font-black font-['Bungee'] cursor-pointer ${
                                canAfford
                                  ? 'bg-cyan-400 hover:bg-cyan-300 text-stone-950'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              IMPORT TO APAPA PORT · ₦{partCost.toLocaleString()}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {importTab === 'GOODS' &&
                    IMPORT_GOODS_PACKAGES.map((pkg) => {
                      const pricing = getImportOrderPricing(pkg.costNaira, pkg.clearingFeeNaira, 'GOODS', hasImportLicense);
                      const goodsCost = pricing.finalCostNaira;
                      const goodsClear = chosenImportShip ? 0 : pricing.finalClearingNaira;
                      const canAfford = availBalance >= goodsCost;
                      return (
                        <div key={pkg.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-black text-white">{pkg.name}</div>
                              <div className="text-[10px] text-stone-400 mt-0.5">{pkg.desc}</div>
                            </div>
                            <Package className="w-5 h-5 text-emerald-400 shrink-0" />
                          </div>
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-stone-400">
                              Container: ₦{goodsCost.toLocaleString()}{' '}
                              {pricing.isAgentPrice && <span className="line-through text-stone-600">₦{pkg.costNaira.toLocaleString()}</span>}
                            </span>
                            <span className="text-emerald-400 font-bold">
                              Clear Payout: +₦{pkg.expectedProfitNaira.toLocaleString()}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={!canAfford || !onPlaceImportOrder}
                            onClick={() => {
                              if (!onPlaceImportOrder) return;
                              const ok = onPlaceImportOrder(
                                {
                                  kind: 'GOODS',
                                  title: pkg.name,
                                  costNaira: goodsCost,
                                  clearingFeeNaira: goodsClear,
                                  expectedProfitNaira: pkg.expectedProfitNaira,
                                  alreadyAgentPriced: pricing.isAgentPrice,
                                  useOwnedShipId: chosenImportShip?.id,
                                },
                                importPayFrom
                              );
                              if (ok) {
                                soundEngine.playUpgradeChime();
                                setImportTab('MANIFEST');
                              }
                            }}
                            className={`w-full py-2 rounded-lg text-[10px] font-black font-['Bungee'] cursor-pointer ${
                              canAfford ? 'bg-emerald-400 text-stone-950' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            ORDER CONTAINER · ₦{goodsCost.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}

                  {importTab === 'ENGINES' &&
                    engineImportVehicles.slice(0, 25).map((v) => {
                      const baseEngPrice = v.enginePriceNaira ?? 350000;
                      const baseClearFee = Math.round(baseEngPrice * 0.12);
                      const pricing = getImportOrderPricing(baseEngPrice, baseClearFee, 'ENGINE', hasImportLicense);
                      const engPrice = pricing.finalCostNaira;
                      const clearFee = chosenImportShip ? 0 : pricing.finalClearingNaira;
                      const canAfford = availBalance >= engPrice;
                      return (
                        <div key={v.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
                          <div className="flex justify-between gap-2">
                            <div>
                              <div className="text-xs font-black text-white">{v.name} Replacement Engine</div>
                              <div className="text-[10px] font-mono text-amber-300">
                                {vehicleMaintenance[v.id]?.engineKnocked ? '⚠️ YOUR ENGINE KNOCKED OUT' : 'Rare Import Block'}
                              </div>
                            </div>
                            <div className="text-right font-mono">
                              <span className="text-xs font-black text-sky-300">₦{engPrice.toLocaleString()}</span>
                              {pricing.isAgentPrice && (
                                <div className="text-[9px] text-emerald-300 line-through">₦{baseEngPrice.toLocaleString()}</div>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canAfford || !onPlaceImportOrder}
                            onClick={() => {
                              if (!onPlaceImportOrder) return;
                              const ok = onPlaceImportOrder(
                                {
                                  kind: 'ENGINE',
                                  vehicleId: v.id,
                                  title: `${v.name} Complete Engine Block`,
                                  costNaira: engPrice,
                                  clearingFeeNaira: clearFee,
                                  alreadyAgentPriced: pricing.isAgentPrice,
                                  useOwnedShipId: chosenImportShip?.id,
                                },
                                importPayFrom
                              );
                              if (ok) {
                                soundEngine.playUpgradeChime();
                                setImportTab('MANIFEST');
                              }
                            }}
                            className={`w-full py-2 rounded-lg text-[10px] font-black font-['Bungee'] cursor-pointer ${
                              canAfford ? 'bg-sky-400 text-stone-950' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            IMPORT ENGINE TO APAPA · ₦{engPrice.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}

                  {importTab === 'MANIFEST' && (
                    <div className="space-y-2.5">
                      {importedResaleUnits.length > 0 && (
                        <div className="space-y-1.5 pb-2 border-b border-stone-800">
                          <div className="text-[10px] font-mono font-black text-emerald-300 uppercase">
                            📦 Imported Resale Stock ({importedResaleUnits.length}) · Profit Flips
                          </div>
                          {importedResaleUnits.map((unit) => {
                            const invested = (unit.costPaidNaira || 0) + (unit.clearingFeeNaira || 0);
                            const netProfit = unit.resaleValueNaira - invested;
                            return (
                              <div key={unit.id} className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-1.5">
                                <div className="flex items-start justify-between gap-2 text-xs">
                                  <div className="min-w-0">
                                    <div className="font-black text-white truncate">{unit.title}</div>
                                    <div className="text-[10px] font-mono text-stone-400">
                                      Landed Cost: ₦{invested.toLocaleString()} · Net{' '}
                                      <span className={netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                        {netProfit >= 0 ? '+' : '-'}₦{Math.abs(netProfit).toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right font-mono shrink-0">
                                    <div className="text-xs font-black text-emerald-300">
                                      ₦{unit.resaleValueNaira.toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                                {onSellImportedVehicle && (
                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onSellImportedVehicle(unit.id, 'BANK')}
                                      className="py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                    >
                                      FLIP TO BANK
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onSellImportedVehicle(unit.id, 'WALLET')}
                                      className="py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                    >
                                      FLIP FOR CASH
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {importOrders.length === 0 ? (
                        <div className="p-5 text-center text-xs text-stone-400 bg-stone-900 rounded-xl border border-stone-800">
                          No shipments yet. Order a car, container, or replacement engine, then drive to Apapa Wharf (5270m) to clear customs!
                        </div>
                      ) : (
                        importOrders.map((ord) => (
                          <div key={ord.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-1 text-xs">
                            <div className="flex justify-between gap-2">
                              <span className="font-black text-white truncate">{ord.title}</span>
                              <span
                                className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded shrink-0 ${
                                  ord.cleared
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : (gameState.dayNumber || 1) >= ord.arrivalDay
                                      ? 'bg-amber-400 text-stone-950'
                                      : 'bg-sky-500/20 text-sky-300'
                                }`}
                              >
                                {ord.cleared
                                  ? 'CLEARED ✓'
                                  : (gameState.dayNumber || 1) >= ord.arrivalDay
                                    ? 'AT APAPA PORT'
                                    : `ARRIVES DAY ${ord.arrivalDay}`}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-stone-400">
                              Drive to Apapa Wharf (5270m) to clear customs (₦{ord.clearingFeeNaira.toLocaleString()}).
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: SHORT-LET HOTELS & ROOFTOP POOLS                     */}
          {/* ======================================================== */}
          {activeApp === 'SHORT_LET' && (() => {
            const availBal = shortLetPayFrom === 'BANK' ? gameState.bankBalanceNaira : gameState.walletNaira;
            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-fuchsia-950/70 to-stone-950">
                  <div className="flex items-center gap-2.5">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-black text-sm text-fuchsia-300">Lagos Short-Let</h2>
                      <div className="text-[9px] font-mono text-stone-400">Hotels &amp; Rooftop Pool Suites</div>
                    </div>
                  </div>
                  <div className="flex gap-1 text-[9px] font-mono">
                    <button
                      onClick={() => setShortLetPayFrom('BANK')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        shortLetPayFrom === 'BANK' ? 'bg-sky-400 text-stone-950 font-black' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      onClick={() => setShortLetPayFrom('WALLET')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        shortLetPayFrom === 'WALLET' ? 'bg-emerald-400 text-stone-950 font-black' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  <div className="p-2.5 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between text-xs font-mono">
                    <span className="text-stone-400">Stay Length:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => setShortLetNights(n)}
                          className={`px-2 py-0.5 rounded cursor-pointer ${
                            shortLetNights === n ? 'bg-fuchsia-400 text-stone-950 font-black' : 'bg-stone-800 text-stone-300'
                          }`}
                        >
                          {n}N
                        </button>
                      ))}
                    </div>
                  </div>

                  {LAGOS_HOTELS.map((h) => {
                    const total = h.nightlyRateNaira * shortLetNights;
                    const isBooked = bookedHotel?.hotelId === h.id;
                    const canAfford = availBal >= total;
                    const hotelPower = getHotelPowerSpec(h.id);
                    return (
                      <div key={h.id} className="p-3 bg-stone-900 border border-stone-800 rounded-2xl space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-white truncate">{h.name}</span>
                              <span className="px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 text-[9px] font-mono">
                                {h.floors}F
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-mono">
                                {hotelPower.badgeText}
                              </span>
                              {h.hasRooftopPool && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono flex items-center gap-0.5">
                                  <Waves className="w-2.5 h-2.5" /> ROOF POOL
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-stone-400">
                              📍 {h.district} · {h.z}m
                            </div>
                            <div className="text-[11px] text-stone-300 mt-1">{h.tagline}</div>
                          </div>
                          <div className="text-right font-mono shrink-0">
                            <div className="text-xs font-black text-fuchsia-300">
                              ₦{h.nightlyRateNaira.toLocaleString()}
                            </div>
                            <div className="text-[9px] text-stone-400">/ night</div>
                          </div>
                        </div>

                        {isBooked ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onEnterBookedHotel?.(h.id);
                            }}
                            className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                          >
                            🛎️ CHECK INTO MY SUITE (2D VIEW)
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford || !onBookHotel}
                            onClick={() => {
                              if (!onBookHotel) return;
                              const ok = onBookHotel(h, shortLetNights, shortLetPayFrom);
                              if (ok) soundEngine.playUpgradeChime();
                            }}
                            className={`w-full py-2 rounded-xl font-black text-[10px] font-['Bungee'] cursor-pointer ${
                              canAfford
                                ? 'bg-fuchsia-400 hover:bg-fuchsia-300 text-stone-950'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            BOOK {shortLetNights} NIGHT{shortLetNights > 1 ? 'S' : ''} · ₦{total.toLocaleString()}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: EKODARKNET (DARKWEB BUYERS & HIRE STREET DEALERS)    */}
          {/* ======================================================== */}
          {(activeApp === 'DARKWEB' || activeApp === 'STREET_PLUG') && (() => {
            const activeVehicleStash = vehicleHiddenStorage[selectedBusId] || {};
            const totalVehicleUnits = Object.values(activeVehicleStash).reduce((s, n) => s + (n || 0), 0);
            const activeOrders = darkwebOrders.filter((o) => !o.completed);
            const dealersUnlocked = darkwebDeliveriesCompleted >= 2;
            const hiredIds = new Set((hiredDealers || []).map((d) => d.id));
            const curDayNow = gameState.dayNumber || 1;
            const unresolvedTips = (insiderStockTips || []).filter((t) => !t.resolved);

            let totalDrugUnitsAll = 0;
            let ahmedaBulkQuote = (kushGrams || 0) * AHMEDA_KINGPIN_INFO.kushBulkRatePerGramNaira;
            (Object.entries(drugInventory || {}) as [DrugItemId, number][]).forEach(([dId, q]) => {
              if (q > 0 && DRUG_MAP[dId]) {
                totalDrugUnitsAll += q;
                ahmedaBulkQuote += Math.round(DRUG_MAP[dId].sellPriceNaira * AHMEDA_KINGPIN_INFO.wholesaleMultiplier) * q;
              }
            });
            Object.values(vehicleHiddenStorage || {}).forEach((vMap) => {
              if (!vMap) return;
              (Object.entries(vMap) as [DrugItemId, number][]).forEach(([dId, q]) => {
                if (q > 0 && DRUG_MAP[dId]) {
                  totalDrugUnitsAll += q;
                  ahmedaBulkQuote += Math.round(DRUG_MAP[dId].sellPriceNaira * AHMEDA_KINGPIN_INFO.wholesaleMultiplier) * q;
                }
              });
            });

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-fuchsia-950/80 via-rose-950/60 to-stone-950">
                  <div className="flex items-center gap-2.5">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-black text-sm text-fuchsia-300">EkoDarkNet Market</h2>
                      <div className="text-[9px] font-mono text-stone-400">
                        {darkwebDownloaded
                          ? 'Rooted SuperUser · Deals, Hotspots & 70% Insider'
                          : phoneRooted
                          ? 'Phone Rooted · Ready to Install'
                          : 'Bootloader Locked · Root Required'}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-[10px] font-mono font-black text-rose-300">
                    HEAT {streetHeat}/100
                  </span>
                </div>

                {!darkwebDownloaded ? (
                  <div className="flex-1 p-5 flex flex-col items-center justify-center text-center space-y-4 overflow-y-auto">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-fuchsia-600 to-rose-700 border-2 border-fuchsia-300/60 flex items-center justify-center shadow-2xl">
                      {phoneRooted ? <Download className="w-8 h-8 text-white" /> : <Lock className="w-8 h-8 text-amber-300" />}
                    </div>
                    {!phoneRooted ? (
                      <>
                        <div className="space-y-1.5 max-w-xs">
                          <h3 className="text-base font-black text-amber-300 font-['Bungee']">Root Phone Required</h3>
                          <p className="text-xs text-stone-300 leading-relaxed">
                            Your Lagos smartphone blocks encrypted sideloads. Flash <strong>EkoRoot SuperUser (₦{PHONE_ROOT_COST_NAIRA.toLocaleString()})</strong> here or walk inside <strong>Computer Village Plaza (Ikeja)</strong> before installing EkoDarkNet.apk.
                          </p>
                        </div>
                        <div className="w-full max-w-xs grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={!onRootPhone || gameState.walletNaira < PHONE_ROOT_COST_NAIRA}
                            onClick={() => onRootPhone?.('WALLET')}
                            className="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                          >
                            ROOT CASH · ₦{(PHONE_ROOT_COST_NAIRA / 1000).toFixed(0)}K
                          </button>
                          <button
                            type="button"
                            disabled={!onRootPhone || (gameState.bankBalanceNaira ?? 0) < PHONE_ROOT_COST_NAIRA}
                            onClick={() => onRootPhone?.('BANK')}
                            className="py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                          >
                            ROOT BANK · ₦{(PHONE_ROOT_COST_NAIRA / 1000).toFixed(0)}K
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-1.5 max-w-xs">
                          <h3 className="text-base font-black text-white font-['Bungee']">Install EkoDarkNet.apk</h3>
                          <p className="text-xs text-stone-300 leading-relaxed">
                            SuperUser root active! Download EkoDarkNet to unlock illegal darkweb deals, buyer hotspots, Ahmeda wholesale kingpin, street dealers, and 70% stock insider tips.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUpgradeChime();
                            onDownloadDarkweb?.();
                          }}
                          className="w-full max-w-xs py-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-rose-500 hover:from-fuchsia-400 hover:to-rose-400 text-white font-black text-xs font-['Bungee'] flex items-center justify-center gap-2 shadow-xl cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>DOWNLOAD &amp; INSTALL NOW</span>
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-1 p-1.5 bg-stone-900 border-b border-stone-800 text-[9.5px] font-black shrink-0">
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('CUSTOMERS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'CUSTOMERS' ? 'bg-fuchsia-500 text-white' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        📲 Buyers ({activeOrders.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('DEALS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'DEALS' ? 'bg-rose-500 text-white' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        🕶️ Deals ({DARKWEB_ILLEGAL_DEALS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('HOTSPOTS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'HOTSPOTS' ? 'bg-cyan-400 text-stone-950' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        📍 Hotspots
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('AHMEDA')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'AHMEDA' ? 'bg-emerald-400 text-stone-950' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        👑 Ahmeda
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('DEALERS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'DEALERS' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        🧑‍🤝‍🧑 Dealers ({hiredDealers.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('INSIDER')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'INSIDER' ? 'bg-sky-400 text-stone-950' : 'text-stone-400 bg-stone-950/60'
                        }`}
                      >
                        📈 Insider ({unresolvedTips.length})
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                      {/* Active Vehicle Hidden Storage */}
                      <div className="p-2.5 bg-stone-900 border border-rose-500/40 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-rose-200 font-bold">
                            🕶️ Hidden Stash ({totalVehicleUnits} pkg · {kushGrams || 0}g Kush)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedContactId('npc-drug-supplier');
                              setActiveApp('CONTACTS');
                            }}
                            className="text-[10px] text-amber-300 hover:underline font-bold cursor-pointer"
                          >
                            Text Supplier ➔
                          </button>
                        </div>
                        {totalVehicleUnits === 0 && (kushGrams || 0) === 0 ? (
                          <div className="text-[10px] text-stone-400">
                            No stock in this vehicle&apos;s secret compartment yet. Buy Illegal Deals below or order from Alhaji Musa.
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(activeVehicleStash).map(([dId, qty]) => {
                              if (!qty || qty <= 0) return null;
                              const spec = DRUG_MAP[dId as DrugItemId];
                              return (
                                <span
                                  key={dId}
                                  className="px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-[9.5px] font-mono text-stone-200"
                                >
                                  {spec?.icon} {spec?.streetAlias || dId} ×{qty}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {darkwebTab === 'CUSTOMERS' && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-stone-400">
                              Direct Deliveries Done: {darkwebDeliveriesCompleted}
                            </span>
                            {onRefreshDarkwebOrders && (
                              <button
                                type="button"
                                onClick={onRefreshDarkwebOrders}
                                className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-[10px] font-mono text-fuchsia-300 cursor-pointer"
                              >
                                ↻ Refresh Buyers
                              </button>
                            )}
                          </div>

                          {activeOrders.length === 0 ? (
                            <div className="p-6 text-center text-xs text-stone-400 space-y-2">
                              <div>No active darkweb buyers right now.</div>
                              {onRefreshDarkwebOrders && (
                                <button
                                  type="button"
                                  onClick={onRefreshDarkwebOrders}
                                  className="px-3 py-1.5 rounded-xl bg-fuchsia-500 text-white font-black text-[11px] cursor-pointer"
                                >
                                  Scan Darkweb Feed
                                </button>
                              )}
                            </div>
                          ) : (
                            activeOrders.map((ord) => {
                              const spec = DRUG_MAP[ord.drugId];
                              const storedQty = activeVehicleStash[ord.drugId] || 0;
                              const hasStock = storedQty >= ord.qty;
                              return (
                                <div
                                  key={ord.id}
                                  className={`p-3 rounded-xl border space-y-2 ${
                                    ord.accepted
                                      ? 'bg-fuchsia-950/35 border-fuchsia-400'
                                      : 'bg-stone-900 border-stone-800'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="text-xs font-black text-white truncate">
                                        {spec?.icon || '📦'} {ord.customerAlias} · Wants {ord.qty}× {spec?.streetAlias || ord.drugId}
                                      </div>
                                      <div className="text-[10px] font-mono text-stone-400 truncate">
                                        📍 {ord.stopName} ({ord.z}m)
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                      <div className="text-xs font-black font-mono text-emerald-400">
                                        +₦{ord.payoutNaira.toLocaleString()}
                                      </div>
                                      <div className={`text-[9px] font-mono ${hasStock ? 'text-emerald-300' : 'text-rose-400'}`}>
                                        Stored: {storedQty}/{ord.qty}
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playCoin();
                                      onAcceptDarkwebOrder?.(ord.id);
                                      onClose();
                                    }}
                                    className={`w-full py-2 rounded-xl font-black text-[10px] font-['Bungee'] flex items-center justify-center gap-1.5 cursor-pointer ${
                                      ord.accepted
                                        ? 'bg-emerald-400 text-stone-950'
                                        : 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white'
                                    }`}
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    <span>{ord.accepted ? 'GPS LOCKED · DRIVE TO BUYER' : 'ACCEPT & PIN BUYER LOCATION'}</span>
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </>
                      )}

                      {darkwebTab === 'DEALS' && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-stone-300 leading-snug">
                            Encrypted wholesale drops &amp; heat-clearing burner packs. Buy wholesale here, then sell bulk to Ahmeda (0% risk) or flip hotspots for max Naira!
                          </div>
                          {DARKWEB_ILLEGAL_DEALS.map((deal) => {
                            const canCash = gameState.walletNaira >= deal.costNaira;
                            const canBank = (gameState.bankBalanceNaira ?? 0) >= deal.costNaira;
                            return (
                              <div key={deal.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-xs font-black text-white">{deal.title}</div>
                                    <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-mono font-black">
                                      {deal.badge}
                                    </span>
                                  </div>
                                  <span className="text-xs font-mono font-black text-amber-300 shrink-0">
                                    ₦{deal.costNaira.toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-[10px] text-stone-400 leading-snug">{deal.description}</p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!canCash || !onBuyDarkwebDeal}
                                    onClick={() => onBuyDarkwebDeal?.(deal.id, 'WALLET')}
                                    className="py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                  >
                                    BUY CASH
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!canBank || !onBuyDarkwebDeal}
                                    onClick={() => onBuyDarkwebDeal?.(deal.id, 'BANK')}
                                    className="py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                  >
                                    BUY BANK
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {darkwebTab === 'HOTSPOTS' && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-stone-300 leading-snug">
                            Live demand spikes across Lagos corners. Pin a hotspot on GPS to run corners yourself for maximum markup (higher heat risk!).
                          </div>
                          {DRUG_BUYER_HOTSPOTS.map((hs) => (
                            <div key={hs.id} className="p-3 bg-stone-900 border border-cyan-500/35 rounded-xl space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-black text-cyan-300">{hs.name}</div>
                                  <div className="text-[10px] text-stone-400 font-mono">
                                    {hs.district} ({hs.z}m)
                                  </div>
                                </div>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-black shrink-0">
                                  {hs.crowdTag}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {hs.hotDrugs.map((dId) => (
                                  <span key={dId} className="px-1.5 py-0.5 rounded bg-stone-950 border border-stone-700 text-[9px] font-mono text-amber-200">
                                    {DRUG_MAP[dId]?.icon} {DRUG_MAP[dId]?.streetAlias || dId}
                                  </span>
                                ))}
                                <span className="px-1.5 py-0.5 rounded bg-rose-950/60 text-rose-300 text-[9px] font-mono">
                                  +{hs.heatGain} Heat/run
                                </span>
                              </div>
                              <p className="text-[10px] text-stone-400 leading-snug">{hs.description}</p>
                              {onPinWorldCoords && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onPinWorldCoords({
                                      id: `hotspot-${hs.id}`,
                                      name: `Hotspot: ${hs.name}`,
                                      district: hs.district,
                                      x: hs.x,
                                      z: hs.z,
                                    });
                                    onClose();
                                  }}
                                  className="w-full py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Navigation className="w-3 h-3" />
                                  <span>PIN HOTSPOT ON GPS ({hs.z}m)</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {darkwebTab === 'AHMEDA' && (
                        <div className="space-y-2.5">
                          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/70 to-stone-900 border border-emerald-400/50 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-black text-emerald-300">👑 {AHMEDA_KINGPIN_INFO.name}</div>
                                <div className="text-[10px] font-mono text-stone-300">
                                  {AHMEDA_KINGPIN_INFO.district} ({AHMEDA_KINGPIN_INFO.z}m)
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-[9px] font-mono font-black">
                                0% HEAT RISK
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-300 leading-snug">
                              Ahmeda buys your entire Kush &amp; drug stash in bulk at wholesale (62% street value &amp; ₦{AHMEDA_KINGPIN_INFO.kushBulkRatePerGramNaira}/g Kush) with ZERO Street Heat. Run corners yourself if you want higher risk &amp; profits!
                            </p>
                            <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1 text-[10px] font-mono">
                              <div className="flex justify-between">
                                <span className="text-stone-400">Total Inventory Ready</span>
                                <span className="text-white font-bold">{totalDrugUnitsAll} pkg · {kushGrams || 0}g Kush</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-stone-400">Ahmeda Bulk Quote</span>
                                <span className="text-emerald-400 font-black">₦{ahmedaBulkQuote.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-stone-400">Lifetime Sold to Ahmeda</span>
                                <span className="text-amber-300 font-bold">₦{ahmedaTotalBulkSoldNaira.toLocaleString()}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={ahmedaBulkQuote <= 0 || !onSellBulkToAhmeda}
                                onClick={() => onSellBulkToAhmeda?.('WALLET')}
                                className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                SELL BULK · CASH
                              </button>
                              <button
                                type="button"
                                disabled={ahmedaBulkQuote <= 0 || !onSellBulkToAhmeda}
                                onClick={() => onSellBulkToAhmeda?.('BANK')}
                                className="py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                SELL BULK · BANK
                              </button>
                            </div>
                            {onPinWorldCoords && (
                              <button
                                type="button"
                                onClick={() => {
                                  onPinWorldCoords({
                                    id: AHMEDA_KINGPIN_INFO.id,
                                    name: AHMEDA_KINGPIN_INFO.name,
                                    district: AHMEDA_KINGPIN_INFO.district,
                                    x: AHMEDA_KINGPIN_INFO.x,
                                    z: AHMEDA_KINGPIN_INFO.z,
                                  });
                                  onClose();
                                }}
                                className="w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 font-black text-[10px] font-mono flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Navigation className="w-3.5 h-3.5" />
                                <span>PIN AHMEDA KINGPIN ON ISLAND GPS ({AHMEDA_KINGPIN_INFO.z}m)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {darkwebTab === 'DEALERS' && (!dealersUnlocked ? (
                        <div className="p-5 bg-stone-900 border border-stone-800 rounded-2xl text-center space-y-2">
                          <Lock className="w-7 h-7 text-amber-400 mx-auto" />
                          <div className="text-xs font-black text-white">Street Dealers Locked</div>
                          <p className="text-[11px] text-stone-300 leading-snug">
                            Deliver at least <strong>2 Darkweb Buyer orders yourself</strong> first so street runners trust your supply chain ({darkwebDeliveriesCompleted}/2 completed).
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-[10px] text-stone-300">
                            Hired dealers automatically move units from your vehicle Hidden Storage every Lagos day and wire cash minus their cut!
                          </p>
                          {STREET_DEALER_CANDIDATES.map((cand) => {
                            const hiredRec = (hiredDealers || []).find((d) => d.id === cand.id);
                            const isHired = hiredIds.has(cand.id) && Boolean(hiredRec);
                            const canAfford = gameState.walletNaira >= cand.hireFeeNaira;
                            return (
                              <div key={cand.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-xs font-black text-white">{cand.name}</div>
                                    <div className="text-[10px] text-amber-300 font-mono">
                                      {cand.district} · Moves {hiredRec?.dailyCapacity ?? cand.dailyCapacity} units/day · {cand.cutPercent}% cut
                                    </div>
                                    <div className="text-[10px] text-stone-400 mt-0.5">{cand.bio}</div>
                                  </div>
                                </div>
                                {isHired && hiredRec ? (
                                  <div className="space-y-1.5">
                                    <div className="px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-between text-[10px] font-mono">
                                      <span className="text-stone-300">Moved: <strong className="text-white">{hiredRec.unitsSold || 0}</strong> units</span>
                                      <span className="text-emerald-400 font-bold">Earned: ₦{(hiredRec.totalEarnedNaira || 0).toLocaleString()}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => onToggleStreetDealer?.(cand.id)}
                                        className={`py-1.5 rounded-lg text-[10px] font-black font-mono cursor-pointer ${
                                          hiredRec.active
                                            ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                            : 'bg-stone-800 text-stone-300'
                                        }`}
                                      >
                                        {hiredRec.active ? '● ACTIVE (PAUSE)' : '○ PAUSED (RESUME)'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={gameState.walletNaira < 75_000 || !onUpgradeStreetDealer}
                                        onClick={() => onUpgradeStreetDealer?.(cand.id)}
                                        className="py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[10px] font-black font-mono cursor-pointer"
                                      >
                                        +4 CAP · ₦75K
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!canAfford || !onHireStreetDealer}
                                    onClick={() => {
                                      if (onHireStreetDealer?.(cand)) soundEngine.playUpgradeChime();
                                    }}
                                    className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                                  >
                                    HIRE DEALER · ₦{cand.hireFeeNaira.toLocaleString()}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ))}

                      {darkwebTab === 'INSIDER' && (
                        <div className="space-y-2.5">
                          <div className="p-3 bg-sky-950/35 border border-sky-400/40 rounded-xl space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-sky-300">📈 NGX Stock Insider Desk</span>
                              <span className="px-1.5 py-0.5 rounded bg-sky-400/20 text-sky-200 text-[9px] font-mono font-black">
                                70% HIT RATE
                              </span>
                            </div>
                            <p className="text-[10px] text-stone-300 leading-snug">
                              Buy next-day NGX stock movement leaks from Broad Street insiders. Tips have a true <strong>70% accuracy</strong> rate — check 9ja Stocks after getting the call!
                            </p>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!onBuyInsiderStockTip || gameState.walletNaira < INSIDER_STOCK_TIP_COST_NAIRA}
                                onClick={() => onBuyInsiderStockTip?.('WALLET')}
                                className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                TIP CASH · ₦{(INSIDER_STOCK_TIP_COST_NAIRA / 1000).toFixed(0)}K
                              </button>
                              <button
                                type="button"
                                disabled={!onBuyInsiderStockTip || (gameState.bankBalanceNaira ?? 0) < INSIDER_STOCK_TIP_COST_NAIRA}
                                onClick={() => onBuyInsiderStockTip?.('BANK')}
                                className="py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                TIP BANK · ₦{(INSIDER_STOCK_TIP_COST_NAIRA / 1000).toFixed(0)}K
                              </button>
                            </div>
                          </div>

                          {(insiderStockTips || []).length === 0 ? (
                            <div className="p-4 text-center text-[11px] text-stone-400 bg-stone-900 rounded-xl border border-stone-800">
                              No insider stock leaks yet. Purchase a leak above before the next Lagos market day!
                            </div>
                          ) : (
                            (insiderStockTips || []).map((tip) => (
                              <div
                                key={tip.id}
                                className={`p-3 rounded-xl border space-y-1 text-xs ${
                                  tip.resolved
                                    ? 'bg-stone-900/70 border-stone-800 text-stone-400'
                                    : tip.predictedDirection === 'UP'
                                    ? 'bg-emerald-950/35 border-emerald-400/50'
                                    : 'bg-rose-950/35 border-rose-400/50'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-black text-white">
                                    {tip.predictedDirection === 'UP' ? '📈' : '📉'} {tip.ticker} · {tip.predictedDirection}
                                  </span>
                                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-stone-950 text-sky-300">
                                    {tip.resolved || curDayNow >= tip.targetDay ? 'SETTLED' : `DAY ${tip.targetDay} · ${tip.accuracyPercent}% CONF`}
                                  </span>
                                </div>
                                <p className="text-[10px] text-stone-300 leading-snug">{tip.summary}</p>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: rareBnB (LIVE INSIDE OR RENT OUT HOMES + 2004 UNITS) */}
          {/* ======================================================== */}
          {activeApp === 'RARE_BNB' && (() => {
            const fallbackHouseTier = HOUSE_TIERS[homeTierIndex] || HOUSE_TIERS[0];
            const fallbackLoc = PLAYER_HOUSE_LOCATIONS[homeTierIndex] || PLAYER_HOUSE_LOCATIONS[0];
            const currentHouseId = fallbackHouseTier.id;
            const fallbackNightly =
              fallbackHouseTier.id === 'IKOYI_DUPLEX'
                ? 350_000
                : fallbackHouseTier.id === 'LEKKI_DUPLEX'
                ? 280_000
                : fallbackHouseTier.id === 'APARTMENTS_2004'
                ? 95_000
                : fallbackHouseTier.id === 'FLAT_3BED'
                ? 65_000
                : 18_000;
            const propsList: OwnedPropertyRecord[] =
              ownedProperties.length > 0
                ? ownedProperties
                : [
                    {
                      id: `prop-${fallbackHouseTier.id}`,
                      houseId: fallbackHouseTier.id,
                      unitType: fallbackHouseTier.id === 'APARTMENTS_2004' ? apartmentUnitType : undefined,
                      tenure: gameState.house.isOwned ? 'OWNED' : 'RENTED',
                      title: fallbackHouseTier.title,
                      location: fallbackLoc.locationName,
                      monthlyRentNaira: fallbackHouseTier.rentCost,
                      purchasePriceNaira: fallbackHouseTier.purchaseCost,
                      rareBnbNightlyRateNaira: fallbackNightly,
                      parkingSlots: getParkingSlotsForHouse(fallbackHouseTier.id, apartmentUnitType),
                      isListedOnRareBnb: false,
                      acquiredDay: 1,
                      rareBnbTotalEarnedNaira: 0,
                    },
                  ];
            const isPropActive = (p: OwnedPropertyRecord) =>
              activePropertyId ? p.id === activePropertyId : p.houseId === currentHouseId;
            const activeRareBnbCount = propsList.filter((p) => p.isListedOnRareBnb && !isPropActive(p)).length;
            const estNightlyPassive = propsList
              .filter((p) => p.isListedOnRareBnb && !isPropActive(p) && (p.rareBnbBillingMode || getRareBnbBillingMode(p.houseId, p.unitType)) === 'PER_NIGHT')
              .reduce((sum, p) => sum + Math.round(p.rareBnbNightlyRateNaira * 0.65), 0);
            const estMonthlyPassive = propsList
              .filter((p) => p.isListedOnRareBnb && !isPropActive(p) && (p.rareBnbBillingMode || getRareBnbBillingMode(p.houseId, p.unitType)) === 'MONTHLY')
              .reduce((sum, p) => sum + Math.round(p.rareBnbNightlyRateNaira * 30 * 0.65), 0);

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-rose-950/60 to-stone-900">
                  <div className="flex items-center gap-2.5">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div>
                      <h2 className="font-black text-sm text-rose-400 tracking-tight">rareBnB</h2>
                      <div className="text-[9px] font-mono text-stone-400">Nightly &amp; Monthly Stays + Property Sale</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-[9px] text-stone-400">HOSTING YIELD</div>
                    <div className="text-[10px] font-black text-emerald-400">
                      +₦{estNightlyPassive.toLocaleString()}/nt · +₦{estMonthlyPassive.toLocaleString()}/mo
                    </div>
                  </div>
                </div>

                {/* Sub-tabs */}
                <div className="p-2.5 pb-0 shrink-0">
                  <div className="grid grid-cols-2 gap-1.5 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                    <button
                      type="button"
                      onClick={() => setRareBnbTab('MY_UNITS')}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        rareBnbTab === 'MY_UNITS' ? 'bg-rose-500 text-white' : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      MY HOMES ({propsList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRareBnbTab('MARKET')}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        rareBnbTab === 'MARKET' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      2004 &amp; ISLAND RENT/BUY
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
                  {rareBnbTab === 'MY_UNITS' ? (
                    <>
                      <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-400/35 text-[10px] font-mono text-rose-200 flex items-center justify-between">
                        <span>Active rareBnB Listings: {activeRareBnbCount}</span>
                        <span>Mixed Nightly &amp; 30-Day Leases</span>
                      </div>

                      {propsList.map((prop) => {
                        const isLive = isPropActive(prop);
                        const billingMode = prop.rareBnbBillingMode || getRareBnbBillingMode(prop.houseId, prop.unitType);
                        const payoutPerCycle =
                          billingMode === 'MONTHLY'
                            ? Math.round(prop.rareBnbNightlyRateNaira * 30 * 0.65)
                            : Math.round(prop.rareBnbNightlyRateNaira * 0.65);
                        const canSellHouse = prop.tenure === 'OWNED' && !isLive && prop.purchasePriceNaira > 0 && Boolean(onSellProperty);
                        const houseSellPrice = Math.round((prop.purchasePriceNaira || 0) * 0.70);
                        return (
                          <div
                            key={prop.id}
                            className={`p-3 rounded-2xl border space-y-2 ${
                              isLive
                                ? 'bg-emerald-950/30 border-emerald-400/50'
                                : prop.isListedOnRareBnb
                                ? 'bg-rose-950/30 border-rose-400/50'
                                : 'bg-stone-900 border-stone-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-black text-white truncate">{prop.title}</span>
                                  {prop.unitType && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[8px] font-mono font-bold">
                                      {prop.unitType}
                                    </span>
                                  )}
                                  <span className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-300 text-[8px] font-mono">
                                    {prop.tenure}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black ${
                                      billingMode === 'MONTHLY'
                                        ? 'bg-sky-500/20 text-sky-300'
                                        : 'bg-rose-500/20 text-rose-300'
                                    }`}
                                  >
                                    {billingMode === 'MONTHLY' ? 'MONTHLY' : 'PER NIGHT'}
                                  </span>
                                </div>
                                <div className="text-[10px] text-stone-400 mt-0.5">
                                  {prop.location} · {prop.parkingSlots > 0 ? `🅿️ ${prop.parkingSlots} Free Parking` : 'Street Parking'}
                                </div>
                              </div>
                              <div className="text-right shrink-0 font-mono">
                                <div className="text-[9px] text-stone-400">{billingMode === 'MONTHLY' ? 'MONTHLY PAY' : 'NIGHTLY PAY'}</div>
                                <div className="text-xs font-black text-rose-300">
                                  ₦{payoutPerCycle.toLocaleString()}/{billingMode === 'MONTHLY' ? 'mo' : 'nt'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[10px] font-mono text-stone-400 border-t border-stone-800/80 pt-1.5">
                              <span>Total Earned: ₦{(prop.rareBnbTotalEarnedNaira || 0).toLocaleString()}</span>
                              <span>
                                {isLive
                                  ? '🏠 LIVING INSIDE'
                                  : prop.isListedOnRareBnb
                                  ? '✅ HOSTING GUESTS'
                                  : '⏸️ VACANT'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={isLive || !onMoveIntoProperty}
                                onClick={() => {
                                  onMoveIntoProperty?.(prop.id);
                                  soundEngine.playCoin();
                                }}
                                className={`py-2 rounded-xl text-[10px] font-black font-mono cursor-pointer ${
                                  isLive
                                    ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 cursor-default'
                                    : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                                }`}
                              >
                                {isLive ? '✓ LIVING INSIDE' : '🏠 LIVE INSIDE'}
                              </button>
                              <button
                                type="button"
                                disabled={isLive || !onToggleRareBnbListing}
                                onClick={() => {
                                  onToggleRareBnbListing?.(prop.id);
                                  soundEngine.playCoin();
                                }}
                                className={`py-2 rounded-xl text-[10px] font-black font-mono cursor-pointer ${
                                  isLive
                                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    : prop.isListedOnRareBnb
                                    ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                    : 'bg-rose-500 hover:bg-rose-400 text-white'
                                }`}
                              >
                                {isLive
                                  ? 'MOVE OUT TO HOST'
                                  : prop.isListedOnRareBnb
                                  ? 'PAUSE RAREBNB'
                                  : 'LIST ON RAREBNB'}
                              </button>
                            </div>
                            {canSellHouse && (
                              <button
                                type="button"
                                onClick={() => onSellProperty?.(prop.id, 'BANK')}
                                className="w-full py-1.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-[10px] font-black font-mono cursor-pointer"
                              >
                                SELL HOUSE (-30% LOSS) · ₦{houseSellPrice.toLocaleString()} TO BANK
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => setRareBnbPayFrom('BANK')}
                          className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                            rareBnbPayFrom === 'BANK' ? 'bg-sky-400 text-stone-950' : 'text-stone-400'
                          }`}
                        >
                          Bank: ₦{(gameState.bankBalanceNaira ?? 0).toLocaleString()}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRareBnbPayFrom('WALLET')}
                          className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                            rareBnbPayFrom === 'WALLET' ? 'bg-emerald-400 text-stone-950' : 'text-stone-400'
                          }`}
                        >
                          Cash: ₦{gameState.walletNaira.toLocaleString()}
                        </button>
                      </div>

                      {/* 2004 Apartments Unit Picker */}
                      <div className="p-3 rounded-2xl bg-stone-900 border border-amber-400/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-black text-amber-300">🏢 2004 Apartments (14 Floors · VI)</div>
                            <div className="text-[10px] text-stone-400">Outside Lekki Toll Gate · Monthly Rent or Outright Buy</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {APARTMENTS_2004_UNITS.map((u) => (
                            <button
                              key={u.unitType}
                              type="button"
                              onClick={() => setRareBnb2004Unit(u.unitType)}
                              className={`py-1.5 rounded-lg text-[10px] font-mono font-black cursor-pointer ${
                                rareBnb2004Unit === u.unitType
                                  ? 'bg-amber-400 text-stone-950'
                                  : 'bg-stone-950 text-stone-300 border border-stone-800'
                              }`}
                            >
                              {u.unitType}
                            </button>
                          ))}
                        </div>
                        {(() => {
                          const unit = APARTMENTS_2004_UNITS.find((u) => u.unitType === rareBnb2004Unit) || APARTMENTS_2004_UNITS[0];
                          return (
                            <div className="space-y-2 pt-1">
                              <div className="text-[10px] font-mono text-stone-300 flex items-center justify-between">
                                <span>{unit.label} · {unit.yearlyRangeLabel}</span>
                                <span className="text-sky-300">
                                  {unit.parkingSlots > 0 ? `🅿️ ${unit.parkingSlots} Free Parking` : '0 Parking'}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono text-rose-300">
                                rareBnB Rate: ₦{unit.rareBnbNightlyRateNaira.toLocaleString()}/night
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  disabled={!onBuyOrRentProperty}
                                  onClick={() => {
                                    const ok = onBuyOrRentProperty?.({
                                      houseId: 'APARTMENTS_2004',
                                      unitType: unit.unitType,
                                      tenure: 'RENTED',
                                      payFrom: rareBnbPayFrom,
                                    });
                                    if (ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                >
                                  RENT ₦{(unit.monthlyRentNaira / 1000).toFixed(0)}k/mo
                                </button>
                                <button
                                  type="button"
                                  disabled={!onBuyOrRentProperty}
                                  onClick={() => {
                                    const ok = onBuyOrRentProperty?.({
                                      houseId: 'APARTMENTS_2004',
                                      unitType: unit.unitType,
                                      tenure: 'OWNED',
                                      payFrom: rareBnbPayFrom,
                                    });
                                    if (ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                                >
                                  BUY ₦{(unit.salePriceNaira / 1_000_000).toFixed(0)}M
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Lekki & Ikoyi Luxury Houses */}
                      {HOUSE_TIERS.filter((h) => h.id !== 'APARTMENTS_2004' && h.id !== 'FACE_ME_I_SLAP_YOU').map((tier) => {
                        const loc = PLAYER_HOUSE_LOCATIONS.find((l) => l.houseId === tier.id);
                        const parking = getParkingSlotsForHouse(tier.id);
                        const nightly =
                          tier.id === 'IKOYI_DUPLEX'
                            ? 350_000
                            : tier.id === 'LEKKI_DUPLEX'
                            ? 280_000
                            : tier.id === 'FLAT_3BED'
                            ? 65_000
                            : 35_000;
                        return (
                          <div key={tier.id} className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-black text-white">{tier.title}</div>
                                <div className="text-[10px] text-stone-400">
                                  {loc?.locationName || tier.location} · {parking > 0 ? `🅿️ ${parking} Free Parking` : 'Street Parking'}
                                </div>
                              </div>
                              <span className="text-[10px] font-mono text-rose-300 font-bold shrink-0">
                                ₦{nightly.toLocaleString()}/nt
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!onBuyOrRentProperty}
                                onClick={() => {
                                  const ok = onBuyOrRentProperty?.({
                                    houseId: tier.id,
                                    tenure: 'RENTED',
                                    payFrom: rareBnbPayFrom,
                                  });
                                  if (ok) soundEngine.playUpgradeChime();
                                }}
                                className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                RENT ₦{tier.rentCost.toLocaleString()}/mo
                              </button>
                              <button
                                type="button"
                                disabled={!onBuyOrRentProperty}
                                onClick={() => {
                                  const ok = onBuyOrRentProperty?.({
                                    houseId: tier.id,
                                    tenure: 'OWNED',
                                    payFrom: rareBnbPayFrom,
                                  });
                                  if (ok) soundEngine.playUpgradeChime();
                                }}
                                className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-mono cursor-pointer"
                              >
                                BUY {tier.purchaseCost >= 1_000_000 ? `₦${(tier.purchaseCost / 1_000_000).toFixed(0)}M` : `₦${tier.purchaseCost.toLocaleString()}`}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: 9JA STOCKS (NGX EQUITIES EXCHANGE)                  */}
          {/* ======================================================== */}
          {activeApp === '9JA_STOCKS' && (() => {
            const nv = naijaVest || createDefaultNaijaVestPortfolio();
            const prices = nv.marketPricesNaira;
            const prevPrices = nv.prevMarketPricesNaira || prices;
            const bankCash = gameState.bankBalanceNaira ?? 0;

            let stockValue = 0;
            NAIJAVEST_STOCKS.forEach((s) => {
              const qty = nv.stockHoldings[s.id as StockSymbol] || 0;
              stockValue += qty * (prices[s.id] || s.basePriceNaira);
            });

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-emerald-950/90 via-stone-900 to-stone-950">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer shrink-0">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-black text-sm text-emerald-300 tracking-tight truncate">
                        9ja Stocks (NGX)
                      </h2>
                      <div className="text-[9px] font-mono text-stone-400 truncate">
                        Nigerian Exchange Equities · Instant Bank Settlement
                      </div>
                    </div>
                  </div>
                  {onRefreshNaijaVestMarket && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onRefreshNaijaVestMarket();
                      }}
                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      title="Sync share prices with live TundeHeadbutt market news"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Tick</span>
                    </button>
                  )}
                </div>

                <div className="p-3 bg-stone-900 border-b border-stone-800 space-y-2 shrink-0">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800">
                      <div className="text-[9px] font-mono text-stone-400 uppercase">Equities Value</div>
                      <div className="text-sm font-black font-mono text-emerald-400 tabular-nums">
                        ₦{Math.round(stockValue).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800">
                      <div className="text-[9px] font-mono text-stone-400 uppercase">Bank Buying Power</div>
                      <div className="text-sm font-black font-mono text-sky-400 tabular-nums">
                        ₦{bankCash.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-amber-950/35 border border-amber-500/30 text-[10px] text-amber-200 leading-snug">
                    <span className="font-black text-amber-300">NGX WIRE: </span>
                    {nv.lastMarketHeadlineDriver || 'TundeHeadbutt market headlines shift NGX stock prices daily.'}
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                    <div className="flex items-center justify-between text-[9px] font-mono">
                      <span className="text-emerald-300 font-bold">
                        {hasInternetGlobal ? '● NT5 LIVE CHART FEED' : '○ NT5 CHART PAUSED'}
                      </span>
                      <span className="text-stone-400">
                        {DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min + {DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION} MB/trade
                      </span>
                    </div>
                    <div className="flex items-end gap-1 h-6">
                      {[38, 52, 46, 65, 58, 72, 61, 79, 68, 84].map((baseH, idx) => {
                        const wave = hasInternetGlobal ? ((nt5PulseTick + idx) % 4) * 5 - 6 : 0;
                        const hPct = Math.max(18, Math.min(100, baseH + wave));
                        return (
                          <div
                            key={idx}
                            className={`flex-1 rounded-t transition-all duration-500 ${
                              hasInternetGlobal ? 'bg-emerald-400/75' : 'bg-stone-700'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  {efccFrozenNaira > 0 && (
                    <div className="px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/50 text-[10px] font-mono text-rose-200">
                      LFCC Lien Active: ₦{efccFrozenNaira.toLocaleString()} frozen under audit review.
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {(insiderStockTips || []).filter((t) => !t.resolved).map((tip) => (
                    <div
                      key={tip.id}
                      className={`p-2.5 rounded-xl border text-[10px] space-y-1 ${
                        tip.predictedDirection === 'UP'
                          ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-200'
                          : 'bg-rose-950/40 border-rose-400/50 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono font-black">
                        <span>
                          🕵️ 70% INSIDER LEAK: {tip.ticker} ({tip.predictedDirection})
                        </span>
                        <span className="text-sky-300">DAY {tip.targetDay}</span>
                      </div>
                      <div className="text-stone-300 leading-snug">{tip.summary}</div>
                    </div>
                  ))}
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title={`No Data — 9ja Stocks / NT5 Chart Offline (${DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min)`}
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}
                  {NAIJAVEST_STOCKS.map((stock) => {
                    const price = prices[stock.id] || stock.basePriceNaira;
                    const prev = prevPrices[stock.id] || price;
                    const pct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
                    const sharesHeld = nv.stockHoldings[stock.id as StockSymbol] || 0;
                    const avgCost = nv.stockAvgCostNaira[stock.id as StockSymbol] || price;
                    const unrealized = sharesHeld > 0 ? Math.round((price - avgCost) * sharesHeld) : 0;

                    return (
                      <div key={stock.id} className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span>{stock.icon}</span>
                              <span className="text-xs font-black text-white truncate">{stock.name}</span>
                              <span className="text-[9px] font-mono text-stone-400">{stock.ticker}</span>
                            </div>
                            <div className="text-[10px] text-stone-400 mt-0.5">{stock.description}</div>
                          </div>
                          <div className="text-right shrink-0 font-mono">
                            <div className="text-xs font-black text-white tabular-nums">
                              ₦{price.toLocaleString()}
                            </div>
                            <div className={`text-[10px] font-bold flex items-center justify-end gap-0.5 tabular-nums ${pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              <span>{pct >= 0 ? '+' : ''}{pct.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-mono bg-stone-950 px-2.5 py-1.5 rounded-xl border border-stone-800/80">
                          <span className="text-stone-300 tabular-nums">
                            Owned: <strong className="text-white">{sharesHeld.toLocaleString()} sh</strong>
                          </span>
                          <span className={`tabular-nums font-bold ${unrealized >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {sharesHeld > 0 ? `${unrealized >= 0 ? '+' : '-'}₦${Math.abs(unrealized).toLocaleString()} P&L` : stock.sector}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="grid grid-cols-3 gap-1.5">
                            {[25_000, 100_000, 600_000].map((amt) => (
                              <button
                                key={amt}
                                type="button"
                                disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash < amt}
                                onClick={() => {
                                  if (onTradeNaijaVestAsset?.(stock.id, 'BUY', amt)) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="min-h-[36px] py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-40 border border-emerald-400/40 text-emerald-200 font-mono font-bold text-[10px] cursor-pointer tabular-nums"
                              >
                                +₦{(amt / 1000).toFixed(0)}k
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || sharesHeld <= 0}
                              onClick={() => {
                                if (onTradeNaijaVestAsset?.(stock.id, 'SELL', 0.5)) {
                                  soundEngine.playCoin();
                                }
                              }}
                              className="min-h-[34px] py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-35 border border-rose-400/40 text-rose-200 font-mono font-bold text-[10px] cursor-pointer"
                            >
                              Sell 50%
                            </button>
                            <button
                              type="button"
                              disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || sharesHeld <= 0}
                              onClick={() => {
                                if (onTradeNaijaVestAsset?.(stock.id, 'SELL', 1)) {
                                  soundEngine.playCoin();
                                }
                              }}
                              className="min-h-[34px] py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 disabled:opacity-35 border border-rose-400/50 text-white font-mono font-bold text-[10px] cursor-pointer"
                            >
                              Sell All
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: 9JAVEST (9 CRYPTO COINS + HACK-ONLY BTC BRIDGE)     */}
          {/* ======================================================== */}
          {activeApp === 'NAIJA_VEST' && (() => {
            const nv = naijaVest || createDefaultNaijaVestPortfolio();
            const prices = nv.marketPricesNaira;
            const prevPrices = nv.prevMarketPricesNaira || prices;
            const bankCash = gameState.bankBalanceNaira ?? 0;

            let cryptoValue = 0;
            NAIJAVEST_CRYPTO.forEach((c) => {
              const qty = nv.cryptoHoldings[c.id as CryptoSymbol] || 0;
              cryptoValue += qty * (prices[c.id] || c.basePriceNaira);
            });
            const totalCryptoValue = Math.round(cryptoValue);
            const btcHold = nv.cryptoHoldings.BTC || 0;
            const btcPrice = prices.BTC || 142_000_000;
            const altcoins = NAIJAVEST_CRYPTO.filter((c) => !c.hackOnly);

            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center justify-between gap-2 shrink-0 bg-gradient-to-r from-amber-950/90 via-stone-900 to-stone-950">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button onClick={() => setActiveApp('HOME')} className="cursor-pointer shrink-0">
                      <ArrowLeft className="w-5 h-5 text-stone-300" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-black text-sm text-amber-300 tracking-tight truncate">
                        9jaVest Crypto
                      </h2>
                      <div className="text-[9px] font-mono text-stone-400 truncate">
                        9 Coins · BTC Buy/Swap &amp; Laptop Bridge · Naira Settlement
                      </div>
                    </div>
                  </div>
                  {onRefreshNaijaVestMarket && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onRefreshNaijaVestMarket();
                      }}
                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      title="Sync crypto prices with live TundeHeadbutt market news"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Tick</span>
                    </button>
                  )}
                </div>

                {/* Live Summary Header */}
                <div className="p-3 bg-stone-900 border-b border-stone-800 space-y-2 shrink-0">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800">
                      <div className="text-[9px] font-mono text-stone-400 uppercase">Crypto Holdings</div>
                      <div className="text-sm font-black font-mono text-amber-300 tabular-nums">
                        ₦{totalCryptoValue.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800">
                      <div className="text-[9px] font-mono text-stone-400 uppercase">Bank Buying Power</div>
                      <div className="text-sm font-black font-mono text-sky-400 tabular-nums">
                        ₦{bankCash.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-amber-950/35 border border-amber-500/30 text-[10px] text-amber-200 leading-snug">
                    <span className="font-black text-amber-300">CRYPTO WIRE: </span>
                    {nv.lastMarketHeadlineDriver || 'Buy clean BTC or altcoins with Naira and send BTC to your Laptop. Stolen Laptop BTC must be washed first via Wire Cole, Ramazon, or a CBC Store.'}
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                    <div className="flex items-center justify-between text-[9px] font-mono">
                      <span className="text-amber-300 font-bold">
                        {hasInternetGlobal ? '● NT5 LIVE CRYPTO CHART' : '○ NT5 CHART PAUSED'}
                      </span>
                      <span className="text-stone-400">
                        {DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min + {DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION} MB/trade
                      </span>
                    </div>
                    <div className="flex items-end gap-1 h-6">
                      {[44, 60, 52, 74, 66, 82, 59, 77, 86, 71].map((baseH, idx) => {
                        const wave = hasInternetGlobal ? ((nt5PulseTick + idx) % 4) * 5 - 6 : 0;
                        const hPct = Math.max(18, Math.min(100, baseH + wave));
                        return (
                          <div
                            key={idx}
                            className={`flex-1 rounded-t transition-all duration-500 ${
                              hasInternetGlobal ? 'bg-amber-400/80' : 'bg-stone-700'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  {efccFrozenNaira > 0 && (
                    <div className="px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/50 text-[10px] font-mono text-rose-200">
                      LFCC Lien Active: ₦{efccFrozenNaira.toLocaleString()} flagged/frozen in audit review.
                    </div>
                  )}
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-stone-900 border-b border-stone-800 text-[10px] font-black shrink-0">
                  <button
                    type="button"
                    onClick={() => setNaijaVestTab('CRYPTO')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      naijaVestTab === 'CRYPTO' ? 'bg-amber-400 text-stone-950' : 'text-stone-400'
                    }`}
                  >
                    Crypto Markets ({NAIJAVEST_CRYPTO.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setNaijaVestTab('PORTFOLIO')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      naijaVestTab === 'PORTFOLIO' ? 'bg-purple-400 text-stone-950' : 'text-stone-400'
                    }`}
                  >
                    Holdings &amp; BTC Bridge
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title={`No Data — 9jaVest / NT5 Desk Offline (${DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min)`}
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}
                  {naijaVestTab === 'CRYPTO' && (
                    <>
                      {NAIJAVEST_CRYPTO.map((coin) => {
                        const price = prices[coin.id] || coin.basePriceNaira;
                        const prev = prevPrices[coin.id] || price;
                        const pct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
                        const held = nv.cryptoHoldings[coin.id as CryptoSymbol] || 0;
                        const nairaEq = Math.round(held * price);

                        return (
                          <div key={coin.id} className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono font-black text-amber-300">{coin.icon}</span>
                                  <span className="text-xs font-black text-white truncate">{coin.name}</span>
                                  <span className="text-[9px] font-mono text-stone-400">{coin.ticker}</span>
                                  {coin.hackOnly && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] font-mono font-black text-rose-200">
                                      HACK-ONLY
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-stone-400 mt-0.5">{coin.description}</div>
                              </div>
                              <div className="text-right shrink-0 font-mono">
                                <div className="text-xs font-black text-white tabular-nums">
                                  ₦{price.toLocaleString()}
                                </div>
                                <div className={`text-[10px] font-bold tabular-nums ${pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[10px] font-mono bg-stone-950 px-2.5 py-1.5 rounded-xl border border-stone-800">
                              <span className="text-amber-300 tabular-nums">
                                Spot: <strong>{held.toFixed(coin.id === 'USDT' || coin.id === 'DOGE' ? 2 : 5)} {coin.ticker}</strong>
                              </span>
                              <span className="text-stone-300 tabular-nums">
                                ≈ ₦{nairaEq.toLocaleString()}
                              </span>
                            </div>

                            {coin.hackOnly ? (
                              <div className="space-y-2">
                                <div className="px-2.5 py-1.5 rounded-xl bg-rose-950/35 border border-rose-500/35 text-[10px] text-rose-200 leading-snug">
                                  Naira BTC purchases are disabled. Earn BTC from Laptop fraud hacks, import it on the Bridge tab, then swap into altcoins or cash out safely.
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!onTradeNaijaVestAsset || held <= 0}
                                    onClick={() => {
                                      if (onTradeNaijaVestAsset?.(coin.id, 'SELL', 0.5)) {
                                        soundEngine.playCoin();
                                      }
                                    }}
                                    className="min-h-[38px] py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-35 border border-rose-400/40 text-rose-200 font-mono font-bold text-[10px] cursor-pointer"
                                  >
                                    Cash Out 50% (Audit Risk)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setNaijaVestTab('PORTFOLIO')}
                                    className="min-h-[38px] py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/45 text-purple-200 font-mono font-bold text-[10px] cursor-pointer"
                                  >
                                    Swap / BTC Bridge ➔
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <div className="grid grid-cols-3 gap-1.5">
                                  {[50_000, 200_000, 600_000].map((amt) => (
                                    <button
                                      key={amt}
                                      type="button"
                                      disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash < amt}
                                      onClick={() => {
                                        if (onTradeNaijaVestAsset?.(coin.id, 'BUY', amt)) {
                                          soundEngine.playCoin();
                                        }
                                      }}
                                      className="min-h-[36px] py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 disabled:opacity-40 border border-amber-400/40 text-amber-200 font-mono font-bold text-[10px] cursor-pointer tabular-nums"
                                    >
                                      +₦{(amt / 1000).toFixed(0)}k
                                    </button>
                                  ))}
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || held <= 0}
                                    onClick={() => {
                                      if (onTradeNaijaVestAsset?.(coin.id, 'SELL', 0.5)) {
                                        soundEngine.playCoin();
                                      }
                                    }}
                                    className="min-h-[34px] py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-35 border border-rose-400/40 text-rose-200 font-mono font-bold text-[10px] cursor-pointer"
                                  >
                                    Sell 50%
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || held <= 0}
                                    onClick={() => {
                                      if (onTradeNaijaVestAsset?.(coin.id, 'SELL', 1)) {
                                        soundEngine.playCoin();
                                      }
                                    }}
                                    className="min-h-[34px] py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 disabled:opacity-35 border border-rose-400/50 text-white font-mono font-bold text-[10px] cursor-pointer"
                                  >
                                    Sell All
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}

                  {naijaVestTab === 'PORTFOLIO' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                        <div className="text-xs font-black text-white">Your Crypto Positions</div>
                        {NAIJAVEST_CRYPTO.every((a) => (nv.cryptoHoldings[a.id as CryptoSymbol] || 0) <= 0) ? (
                          <div className="text-[11px] text-stone-400">
                            No coins held yet. Buy any of the 8 altcoins with Naira or import hacked BTC from your Laptop!
                          </div>
                        ) : (
                          <div className="divide-y divide-stone-800">
                            {NAIJAVEST_CRYPTO.map((a) => {
                              const qty = nv.cryptoHoldings[a.id as CryptoSymbol] || 0;
                              if (qty <= 0) return null;
                              const price = prices[a.id] || a.basePriceNaira;
                              const val = Math.round(qty * price);
                              return (
                                <div key={a.id} className="py-2 flex items-center justify-between text-xs font-mono">
                                  <div>
                                    <div className="text-white font-bold">{a.icon} {a.name}</div>
                                    <div className="text-[10px] text-stone-400 tabular-nums">
                                      {qty.toFixed(a.id === 'USDT' || a.id === 'DOGE' ? 2 : 5)} {a.ticker}
                                    </div>
                                  </div>
                                  <div className="text-right font-bold text-amber-300 tabular-nums">
                                    ₦{val.toLocaleString()}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Swap Spot BTC into Altcoins */}
                      <div className="p-3 rounded-2xl bg-stone-900 border border-amber-500/40 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-black text-amber-300">
                            Swap BTC ➔ Altcoins (Clean Exit)
                          </div>
                          <span className="text-[10px] font-mono text-stone-300 tabular-nums">
                            Spot BTC: {btcHold.toFixed(5)}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-stone-300 leading-snug">
                          Convert Spot BTC into USDT, ETH, SOL or any of the 8 altcoins (1.5% DEX fee) before cashing out cleanly to your bank.
                        </p>
                        <div className="grid grid-cols-4 gap-1">
                          {altcoins.map((alt) => (
                            <button
                              key={alt.id}
                              type="button"
                              onClick={() => setBtcSwapTarget(alt.id as Exclude<CryptoSymbol, 'BTC'>)}
                              className={`py-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer border ${
                                btcSwapTarget === alt.id
                                  ? 'bg-amber-400 text-stone-950 border-amber-300'
                                  : 'bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-600'
                              }`}
                            >
                              {alt.ticker}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.0005"
                            min="0.0001"
                            value={btcSwapAmount}
                            onChange={(e) => setBtcSwapAmount(e.target.value)}
                            className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-2.5 py-2 text-xs font-mono text-white tabular-nums outline-none focus:border-amber-400"
                          />
                          <button
                            type="button"
                            disabled={!onSwapBtcToCoin || btcHold < 0.0001}
                            onClick={() => {
                              const amt = Number(btcSwapAmount);
                              if (Number.isFinite(amt) && amt > 0 && onSwapBtcToCoin?.(btcSwapTarget, amt)) {
                                soundEngine.playUpgradeChime();
                              }
                            }}
                            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[11px] cursor-pointer shrink-0"
                          >
                            Swap ➔ {btcSwapTarget}
                          </button>
                        </div>
                      </div>

                      {/* Two-Way BTC Bridge with Indoor Laptop Darkweb Wallet */}
                      <div className="p-3 rounded-2xl bg-stone-900 border border-purple-500/45 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-black text-purple-300">
                            <Bitcoin className="w-4 h-4 text-amber-300" />
                            <span>Laptop &harr; 9jaVest BTC Bridge</span>
                          </div>
                          <span className="text-[10px] font-mono text-amber-300 tabular-nums">
                            Laptop: {laptopBtcBalance.toFixed(5)} BTC
                          </span>
                        </div>
                        {wireStatus === 'ACCEPTED' || laptopOwned ? (
                          <>
                            <p className="text-[10.5px] text-stone-300 leading-snug">
                              Buy clean BTC on 9jaVest and send Spot BTC to your Laptop for Ramazon orders (Spot BTC: <strong className="text-white">{btcHold.toFixed(5)}</strong> ≈ ₦{Math.round(btcHold * btcPrice).toLocaleString()}). Direct deposits of stolen Laptop BTC into 9jaVest are blocked.
                            </p>

                            <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/35 space-y-1.5">
                              <div className="text-[10px] font-mono text-rose-300 font-bold">
                                1. Stolen Laptop BTC ➔ 9jaVest (BLOCKED BY COMPLIANCE)
                              </div>
                              <p className="text-[10px] text-stone-300 leading-snug">
                                You cannot send hacked BTC directly from Laptop to 9jaVest. Launder it through <strong>Wire Cole</strong>, <strong>Ramazon imports</strong>, or open a <strong>CBC Store in MyBiz</strong> with a Company Account.
                              </p>
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('MY_BIZ')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-[10px] cursor-pointer"
                                >
                                  Open MyBiz CBC Store
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('RAMAZON')}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-bold text-[10px] cursor-pointer"
                                >
                                  Open Ramazon
                                </button>
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-1 border-t border-stone-800">
                              <div className="text-[10px] font-mono text-purple-300 font-bold">
                                2. Send BTC to Laptop Wallet
                              </div>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  step="0.0005"
                                  min="0.0001"
                                  value={btcTransferAmount}
                                  onChange={(e) => setBtcTransferAmount(e.target.value)}
                                  className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-2.5 py-2 text-xs font-mono text-white tabular-nums outline-none focus:border-purple-400"
                                />
                                <button
                                  type="button"
                                  disabled={!onTransferBtcToLaptop || btcHold < 0.0001}
                                  onClick={() => {
                                    const amt = Number(btcTransferAmount);
                                    if (Number.isFinite(amt) && amt > 0 && onTransferBtcToLaptop?.(amt)) {
                                      soundEngine.playUpgradeChime();
                                    }
                                  }}
                                  className="px-3 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] cursor-pointer shrink-0"
                                >
                                  Send BTC
                                </button>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                {[0.001, 0.0025, 0.005].map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    disabled={btcHold < preset || !onTransferBtcToLaptop}
                                    onClick={() => {
                                      if (onTransferBtcToLaptop?.(preset)) soundEngine.playUpgradeChime();
                                    }}
                                    className="py-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 disabled:opacity-35 border border-purple-400/30 text-[10px] font-mono text-purple-200 cursor-pointer tabular-nums"
                                  >
                                    Send {preset}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="text-[10px] font-mono text-stone-400 flex justify-between">
                              <span>Privacy: {laptopPrivacyTier}</span>
                              <span>LFCC Trace: {efccTraceMeter}%</span>
                            </div>
                          </>
                        ) : (
                          <p className="text-[10.5px] text-stone-400 leading-snug">
                            Clean path active. Dark-web BTC bridging unlocks only if you accept &ldquo;Wire&rdquo; Cole&apos;s optional underground tech pitch at Oniru Beach Cabanas or a Lounge.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP: APP MARKET, 7-DIGIT DIALER, NETWORK, QCASH, RAMAZON */}
          {/* ======================================================== */}
          {(activeApp === 'APP_MARKET' ||
            activeApp === 'DIALER' ||
            activeApp === 'DATA_SETTINGS' ||
            activeApp === 'HOTSPOT' ||
            activeApp === 'QCASH' ||
            activeApp === 'RAMAZON' ||
            activeApp === 'YTUBE') && (() => {
            const homeWifiActive =
              atHome &&
              isHomeBroadbandPlaced &&
              isHomeBroadbandActive(
                effectiveBroadband,
                gameState.dayNumber || 1,
                computedPowerSummary.effectivePowerOn
              );
            const hasInternet = homeWifiActive || mobileDataMb > 0;
            const titleMap: Record<string, string> = {
              APP_MARKET: 'App Market',
              DIALER: 'Phone & 7-Digit SIM',
              DATA_SETTINGS: 'SIM, Data & Broadband',
              HOTSPOT: 'Personal Hotspot (Tether)',
              QCASH: 'Qcash Loans',
              RAMAZON: 'Ramazon Global (BTC)',
              YTUBE: 'YTUBE Stream',
            };
            const openFromMarket = (id: DownloadableAppId) => {
              if (id === 'qcash') setActiveApp('QCASH');
              else if (id === 'indrive') setActiveApp('OUT_DRIVE');
              else if (id === 'outdrive_pro') setActiveApp('OUTDRIVE_PRO');
              else if (id === '9ja_stocks') setActiveApp('9JA_STOCKS');
              else if (id === 'naijavest') setActiveApp('NAIJA_VEST');
              else if (id === 'mybiz') setActiveApp('MY_BIZ');
              else if (id === 'ads_app') setShowBillboardAdmin(true);
              else if (id === 'spaces') setActiveApp('SERVER_CONNECT');
              else if (id === 'solar_hub') setActiveApp('SOLAR_FIRST');
              else if (id === 'ytube') setActiveApp('YTUBE');
            };
            const ytubeChannels = [
              { title: 'Burna & Wizkid — Eko Live Set (HD)', tag: 'Music · 6.0 MB/min', desc: 'Afrobeats festival highlights from Tafawa Balewa Square.' },
              { title: 'Lagos Traffic Insider: 3MB & Lekki Toll', tag: 'News · 6.0 MB/min', desc: 'Live Danfo corridor advisories, LASTMA alerts & fuel queues.' },
              { title: 'Danfo Turbo Build & Night Drift Highlights', tag: 'Cars · 6.0 MB/min', desc: 'Street tuners at Lekki Phase 1 testing twin-scroll setups.' },
            ];
            const activeChannel = ytubeChannels[ytubeChannelIdx % ytubeChannels.length];
            return (
              <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-stone-800 px-3.5 flex items-center gap-2.5 shrink-0 bg-stone-900">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-200 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xs font-black text-white truncate">{titleMap[activeApp]}</h2>
                    <button
                      type="button"
                      onClick={() => setActiveApp('DATA_SETTINGS')}
                      className="text-[10px] text-stone-400 hover:text-amber-300 font-mono truncate cursor-pointer text-left"
                    >
                      {homeWifiActive
                        ? `${effectiveBroadband.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Wi-Fi`
                        : `${MOBILE_CARRIERS[mobileCarrierId].name} · ${formatMbCompact(mobileDataMb)}`}
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3.5">
                  {activeApp === 'APP_MARKET' && (
                    <AppMarketView
                      downloadedApps={downloadedPhoneApps || []}
                      uninstalledHomeApps={uninstalledPhoneApps || []}
                      mobileDataMb={mobileDataMb}
                      mobileCarrierId={mobileCarrierId}
                      homeWifiActive={homeWifiActive}
                      homeBroadband={effectiveBroadband}
                      onDownloadApp={(app) =>
                        onDownloadPhoneApp
                          ? onDownloadPhoneApp(app)
                          : { ok: false, error: 'Download service unavailable.' }
                      }
                      onUninstallApp={onUninstallPhoneApp}
                      onUninstallHomeApp={onUninstallHomeApp}
                      onReinstallHomeApp={onReinstallHomeApp}
                      onOpenInstalledApp={openFromMarket}
                      onGoToDataSettings={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}
                  {activeApp === 'DIALER' && (
                    <DialerKeypadView
                      myPhoneNumber={phoneNumber7Digit}
                      playerName={playerName}
                      walletNaira={gameState.walletNaira}
                      bankBalanceNaira={gameState.bankBalanceNaira}
                      mobileDataMb={mobileDataMb}
                      homeWifiActive={homeWifiActive}
                      roomPlayers={mpRoomSnapshot?.players || []}
                      directChats={directPhoneChats}
                      onRecordDirectChat={(msg) => onRecordDirectChat?.(msg)}
                      onBurnDataMb={(mbCost) =>
                        onConsumeOnlineData
                          ? onConsumeOnlineData(mbCost)
                          : { ok: false, error: 'Data service unavailable.' }
                      }
                      onGoToDataSettings={() => setActiveApp('DATA_SETTINGS')}
                      onSendNairaToOnlinePlayer={async (targetPhone, targetName, amountNaira) =>
                        onSendNairaToOnlinePlayer
                          ? onSendNairaToOnlinePlayer(targetPhone, targetName, amountNaira)
                          : { ok: false, error: 'Transfer unavailable.' }
                      }
                      onOpenLagosSpaces={() => {
                        if (!downloadedSet.has('spaces')) {
                          setActiveApp('APP_MARKET');
                        } else {
                          setActiveApp('SERVER_CONNECT');
                        }
                      }}
                      laptopBtcBalance={laptopBtcBalance}
                      dirtyFundsNaira={dirtyFundsNaira}
                      wireColeTotalUsdTraded={wireColeTotalUsdTraded}
                      muilox10kInviteUnlocked={muilox10kInviteUnlocked}
                      usdtNairaPrice={naijaVest?.marketPricesNaira?.USDT}
                      onWireColeCashout={onWireColeCashout}
                      wireColePayoutTickets={wireColePayoutTickets}
                      wireColeMonthlyDealsUsed={wireColeMonthlyDealsUsed}
                      dayNumber={gameState.dayNumber || 1}
                    />
                  )}
                  {activeApp === 'DATA_SETTINGS' && (
                    <DataSettingsView
                      myPhoneNumber={phoneNumber7Digit}
                      mobileCarrierId={mobileCarrierId}
                      mobileDataMb={mobileDataMb}
                      firstPrepaidPromoClaimed={firstPrepaidPromoClaimed}
                      currentPlaceName={currentPlaceName}
                      homeBroadband={effectiveBroadband}
                      dayNumber={gameState.dayNumber || 1}
                      atHome={atHome}
                      homePowerOnline={computedPowerSummary.effectivePowerOn}
                      isHomeBroadbandPlaced={isHomeBroadbandPlaced}
                      walletNaira={gameState.walletNaira}
                      bankBalanceNaira={gameState.bankBalanceNaira}
                      onSwitchCarrier={(carrier, useBank) =>
                        onSwitchMobileCarrier
                          ? onSwitchMobileCarrier(carrier, useBank)
                          : { ok: false, error: 'SIM switch unavailable.' }
                      }
                      onBuyDataBundle={(bundleId, useBank) =>
                        onBuyMobileDataBundle
                          ? onBuyMobileDataBundle(bundleId, useBank)
                          : { ok: false, error: 'Bundle shop unavailable.' }
                      }
                      onSubscribeBroadband={(provider, useBank) =>
                        onSubscribeHomeBroadband
                          ? onSubscribeHomeBroadband(provider, useBank)
                          : { ok: false, error: 'Broadband unavailable.' }
                      }
                    />
                  )}
                  {activeApp === 'HOTSPOT' && (
                    <div className="space-y-3 text-white pb-4">
                      <div className="rounded-2xl bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-950 border border-indigo-400/40 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-wider text-indigo-300">
                              Personal Hotspot (DanfoTether)
                            </div>
                            <div className="text-sm font-black text-white">
                              {phoneHotspotEnabled ? 'Hotspot Broadcasting' : 'Hotspot OFF'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleHotspot?.()}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                              phoneHotspotEnabled
                                ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                            }`}
                          >
                            {phoneHotspotEnabled ? 'Turn OFF' : 'Turn ON'}
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-300 leading-snug">
                          {homeWifiActive
                            ? `At Home: Phone is using ${effectiveBroadband.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Home Wi-Fi. Laptop & Tablet connect directly to your Home Wi-Fi router.`
                            : mobileDataMb > 0
                              ? `Outside Home: Sharing ${MOBILE_CARRIERS[mobileCarrierId].name} SIM Data (${formatMbCompact(mobileDataMb)} left) with paired devices.`
                              : '0 MB Mobile Data left! Buy a prepaid data bundle in Network settings before tethering outside.'}
                        </div>

                        {phoneBattery <= 5 && (
                          <div className="text-[10.5px] font-bold text-rose-300 bg-rose-500/15 border border-rose-400/35 rounded-xl px-2.5 py-1.5">
                            🪫 Phone battery too low ({phoneBattery}%). Charge on your house table or Power Bank to run Hotspot.
                          </div>
                        )}
                      </div>

                      {/* Paired Device 1: EkoBook Pro Laptop */}
                      <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center shrink-0">
                              <Laptop className="w-4 h-4 text-purple-300" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white truncate">EkoBook Pro Laptop</div>
                              <div className="text-[10px] text-slate-400">
                                {!laptopOwned
                                  ? 'Not owned yet'
                                  : hotspotConnectedLaptop
                                    ? 'Paired to Phone Hotspot'
                                    : 'Disconnected from Hotspot'}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!laptopOwned}
                            onClick={() => onToggleHotspotDevice?.('LAPTOP')}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer disabled:opacity-40 ${
                              hotspotConnectedLaptop
                                ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {hotspotConnectedLaptop ? 'Connected' : 'Connect'}
                          </button>
                        </div>
                      </div>

                      {/* Paired Device 2: EyePed Pro Tablet */}
                      <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
                              <Tablet className="w-4 h-4 text-sky-300" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white truncate">EyePed Pro Tablet</div>
                              <div className="text-[10px] text-slate-400">
                                {!tabletOwned
                                  ? 'Buy at Computer Village (₦165,000)'
                                  : hotspotConnectedTablet
                                    ? 'Paired to Phone Hotspot'
                                    : tabletInBag
                                      ? 'In Bag · Tap Connect'
                                      : 'Tap Connect to tether'}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!tabletOwned}
                            onClick={() => onToggleHotspotDevice?.('TABLET')}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer disabled:opacity-40 ${
                              hotspotConnectedTablet
                                ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {hotspotConnectedTablet ? 'Connected' : 'Connect'}
                          </button>
                        </div>
                        {tabletOwned && onOpenTablet && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenTablet();
                            }}
                            className="w-full py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-[11px] font-black cursor-pointer"
                          >
                            Open EyePed Pro Tablet ➔
                          </button>
                        )}
                      </div>

                      {!hasInternet && (
                        <NoDataPromptBanner
                          title="No Active Internet to Share"
                          description="Buy SIM data or install/place Home Broadband to share internet."
                          onTopUp={() => setActiveApp('DATA_SETTINGS')}
                        />
                      )}
                    </div>
                  )}
                  {activeApp === 'QCASH' && (
                    <QcashAppView
                      qcashState={effectiveQcash}
                      myPhoneNumber={phoneNumber7Digit}
                      dayNumber={gameState.dayNumber || 1}
                      walletNaira={gameState.walletNaira}
                      bankBalanceNaira={gameState.bankBalanceNaira}
                      hasInternet={hasInternet}
                      onVerifyNumber={() => onVerifyQcash?.()}
                      onTakeLoan={(tier) =>
                        onTakeQcashLoan
                          ? onTakeQcashLoan(tier)
                          : { ok: false, error: 'Loan desk unavailable.' }
                      }
                      onRepayLoan={(useBank) =>
                        onRepayQcashLoan
                          ? onRepayQcashLoan(useBank)
                          : { ok: false, error: 'Repayment unavailable.' }
                      }
                      onGoToDataSettings={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}
                  {activeApp === 'RAMAZON' && (
                    <RamazonStoreView
                      hasInternet={hasInternet}
                      dayNumber={gameState.dayNumber || 1}
                      selectedBusId={selectedBusId}
                      laptopBtcBalance={laptopBtcBalance}
                      usdtNairaPrice={naijaVest?.marketPricesNaira?.USDT}
                      ramazonShipments={ramazonShipments}
                      ramazonCargoInventory={ramazonCargoInventory}
                      ramazonMonthlySales={ramazonMonthlySales}
                      ramazonMonthlyDealsUsed={ramazonMonthlyDealsUsed}
                      bagInventory={bagInventory}
                      homeStorageBoxes={homeStorageBoxes}
                      onOrderItem={onOrderRamazonItem}
                      onClaimShipment={onClaimRamazonShipment}
                      onPinApapaPort={() => {
                        onPinApapaPort?.();
                        onClose();
                      }}
                      onSendToHomeStorage={onSendRamazonToHomeStorage}
                      onNavigateToBuyer={(hubId) => {
                        onNavigateToRamazonBuyer?.(hubId);
                        onClose();
                      }}
                      onOpenDataTopUp={() => setActiveApp('DATA_SETTINGS')}
                      hasImportLicense={hasImportLicense}
                      onBuyImportLicense={onBuyImportLicense}
                      compact
                    />
                  )}
                  {activeApp === 'YTUBE' && (
                    <div className="space-y-3">
                      {!hasInternet && (
                        <NoDataPromptBanner
                          title={`No Data — YTUBE Stream Offline (${DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN} MB/min)`}
                          onTopUp={() => setActiveApp('DATA_SETTINGS')}
                        />
                      )}
                      <div className="rounded-2xl overflow-hidden border border-stone-800 bg-black shadow-lg">
                        <div className="aspect-video bg-gradient-to-br from-rose-950 via-stone-950 to-amber-950 relative flex flex-col items-center justify-center p-4 text-center">
                          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            <span>{ytubePlaying && hasInternet ? 'STREAMING LIVE' : 'PAUSED'}</span>
                          </div>
                          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 border border-stone-700 text-[9px] font-mono text-amber-300">
                            {DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN} MB/min
                          </div>
                          <div className="text-sm font-black text-white max-w-[240px] leading-snug">
                            {activeChannel.title}
                          </div>
                          <div className="text-[10px] text-stone-300 mt-1 max-w-[230px]">
                            {activeChannel.desc}
                          </div>
                          <button
                            type="button"
                            disabled={!hasInternet}
                            onClick={() => setYtubePlaying((prev) => !prev)}
                            className={`mt-3 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer ${
                              !hasInternet
                                ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                : ytubePlaying
                                  ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                  : 'bg-rose-600 hover:bg-rose-500 text-white'
                            }`}
                          >
                            {ytubePlaying && hasInternet ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                <span>Pause Video</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                <span>Watch Stream (+Fun)</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="p-2.5 bg-stone-900 border-t border-stone-800 flex items-center justify-between text-[10px] text-stone-400">
                          <span>{activeChannel.tag}</span>
                          <span className="text-emerald-400 font-bold">
                            {ytubePlaying && hasInternet ? 'Draining bundle + boosting Fun' : 'Idle (0 MB/min)'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                          Up Next on YTUBE
                        </div>
                        {ytubeChannels.map((ch, idx) => (
                          <button
                            key={ch.title}
                            type="button"
                            onClick={() => {
                              setYtubeChannelIdx(idx);
                              if (hasInternet) setYtubePlaying(true);
                            }}
                            className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                              idx === ytubeChannelIdx % ytubeChannels.length
                                ? 'bg-rose-950/50 border-rose-500/60 text-white'
                                : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                            }`}
                          >
                            <div className="text-xs font-bold">{ch.title}</div>
                            <div className="text-[10px] text-stone-400 mt-0.5">{ch.tag}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeApp === 'MY_BIZ' && (
            <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-white/10 px-3 flex items-center gap-2 shrink-0 bg-slate-900">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-emerald-300">MyBiz · CBC &amp; Offices</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <MyBizAppView
                  walletNaira={gameState.walletNaira}
                  bankBalanceNaira={gameState.bankBalanceNaira}
                  laptopBtcBalance={laptopBtcBalance}
                  dirtyFundsNaira={dirtyFundsNaira}
                  cbcCompanies={cbcCompanies}
                  leasedOffices={leasedOffices}
                  officeEmployees={officeEmployees}
                  dayNumber={gameState.dayNumber || 1}
                  onEnterOffice2D={onEnterOffice2D}
                  homeStorageBoxes={homeStorageBoxes}
                  lastRamazonOfficeSaleDay={lastRamazonOfficeSaleDay}
                  onSellRamazonAtOwnOffice={onSellRamazonAtOwnOffice}
                  ownedBusinesses={ownedBusinesses}
                  rentedCommercial={rentedCommercial}
                  ownedExportBusinesses={ownedExportBusinesses}
                  islandDealership={islandDealership}
                  businessWeeklyAds={businessWeeklyAds}
                  onLaunchBusinessWeeklyAd={onLaunchBusinessWeeklyAd}
                  businessGenerator={businessGenerator}
                  onBuyBusinessGenerator={onBuyBusinessGenerator}
                  onToggleBusinessGenerator={onToggleBusinessGenerator}
                  onServiceBusinessGenerator={onServiceBusinessGenerator}
                  onOpenPumpApp={() => setActiveApp('PUMP')}
                  onRegisterCbcCompany={
                    onRegisterCbcCompany || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onRequestCompanyBankAccount={
                    onRequestCompanyBankAccount || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onBuyWholesaleStoreStock={
                    onBuyWholesaleStoreStock || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onResellStoreStock={
                    onResellStoreStock || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onWithdrawCompanyBank={
                    onWithdrawCompanyBank || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onDepositCompanyBank={onDepositCompanyBank}
                  businessTaxRecords={businessTaxRecords}
                  onFileBusinessTax={onFileBusinessTax}
                  onLeaseOfficeSpace={
                    onLeaseOfficeSpace || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onAssignCompanyOffice={
                    onAssignCompanyOffice || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onHireOfficeNpc={
                    onHireOfficeNpc || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onManageOfficeNpc={
                    onManageOfficeNpc || (() => ({ ok: false, msg: 'Service unavailable.' }))
                  }
                  onPinMapLandmark={(landmarkId) => {
                    const spec = OFFICE_SPACES_FOR_RENT.find((o) => o.id === landmarkId);
                    if (spec && onPinWorldCoords) {
                      onPinWorldCoords({
                        id: spec.id,
                        name: spec.name,
                        district: spec.district,
                        x: spec.x,
                        z: spec.z,
                        category: 'LANDMARK',
                      });
                      onClose();
                    }
                  }}
                />
              </div>
            </div>
          )}

          {activeApp === 'JOPPERMANN' && (
            <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-white/10 px-3 flex items-center gap-2 shrink-0 bg-slate-900">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-emerald-300">Joppermann · Verified Business Hiring</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5">
                <JoppermannAppView
                  walletNaira={gameState.walletNaira}
                  bankBalanceNaira={gameState.bankBalanceNaira}
                  leasedOffices={leasedOffices}
                  cbcCompanies={cbcCompanies}
                  ownedBusinesses={ownedBusinesses}
                  rentedCommercial={rentedCommercial}
                  ownedExportBusinesses={ownedExportBusinesses}
                  islandDealership={islandDealership}
                  officeEmployees={officeEmployees}
                  onHireJoppermannWorker={onHireJoppermannWorker}
                  onManageOfficeNpc={
                    onManageOfficeNpc
                      ? (empId, action) =>
                          onManageOfficeNpc(empId, action === 'PAY' ? 'ASSIGN' : 'FIRE')
                      : undefined
                  }
                  onOpenMyBiz={() => setActiveApp('MY_BIZ')}
                />
              </div>
            </div>
          )}

          {activeApp === 'PUMP' && (
            <div className="flex-1 bg-stone-950 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-stone-800 px-3 flex items-center gap-2 shrink-0 bg-stone-900">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-amber-300">Pump · Diesel, Fuel &amp; Gas Delivery</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5">
                <PumpAppView
                  walletNaira={gameState.walletNaira}
                  bankBalanceNaira={gameState.bankBalanceNaira}
                  hasGenerator={Boolean(gameState.house.hasGenerator)}
                  generatorModel={(gameState.house.generatorModel || 'BETTER_PASS') as HomeGeneratorModelId}
                  generatorFuelLiters={gameState.house.generatorFuelLiters ?? 0}
                  generatorFuelCapacityLiters={
                    gameState.house.generatorFuelCapacityLiters ??
                    HOME_GENERATOR_MODELS[(gameState.house.generatorModel || 'BETTER_PASS') as HomeGeneratorModelId]
                      .tankCapacityLiters
                  }
                  businessGenerator={businessGenerator}
                  selectedBusId={selectedBusId}
                  busName={gameState.bus.name || DEALERSHIP_VEHICLE_MAP[selectedBusId]?.name || selectedBusId}
                  busFuelPercent={gameState.bus.fuelPercent ?? 100}
                  jerrycans={gameState.jerrycans || []}
                  bagInventory={gameState.inventory || []}
                  pumpDeliveries={pumpDeliveries}
                  onDispatchPumpOrder={onDispatchPumpOrder}
                />
              </div>
            </div>
          )}

            </>
          )}
        </div>

        {/* Bottom iOS Home Indicator Bar */}
        <div className="h-6 bg-black flex items-center justify-center shrink-0">
          <button
            onClick={() => setActiveApp('HOME')}
            className="w-32 h-1 bg-stone-400 rounded-full hover:bg-white transition-colors"
          />
        </div>
      </div>

      <BillboardAdminModal
        isOpen={showBillboardAdmin}
        onClose={() => setShowBillboardAdmin(false)}
        currentDayNumber={gameState.dayNumber || 1}
        onSavedNotice={(msg) => addFeedMessage(`📺 ${msg}`)}
        hasInternet={hasInternetGlobal}
        onConsumeOnlineData={onConsumeOnlineData}
        onOpenDataTopUp={() => {
          setShowBillboardAdmin(false);
          setActiveApp('DATA_SETTINGS');
        }}
      />
      <PhonePlugMiniGame
        isOpen={showPlugMiniGame}
        onClose={() => setShowPlugMiniGame(false)}
        currentBatteryPercent={phoneBattery}
        onPlugSuccess={() => {
          onChargePhone?.();
        }}
      />
    </div>
  );
};
