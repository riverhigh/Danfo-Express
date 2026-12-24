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
  POLITICAL_OFFICES,
  PoliticalOfficeId,
  RIKANO_HOME_250_TANK_OPTIONS,
  getHomeGeneratorPrice,
  getGeneratorServiceCost,
  computeRikanoServiceStatus,
  getSolarTierFromPackageId,
  DEFAULT_GAS_STATIONS,
  getDistrictNepaBand,
  formatBackupDuration,
} from '../game/config';
import { BAG_MAX_ITEMS, getBagTotalItems } from '../game/storageSystem';
import { stampCookedFoodFields } from '../game/cookingData';
import { soundEngine } from '../audio/soundEngine';
import { LAGOS_BANK_PROFILES, evaluateBankTransferCompliance } from '../game/expansionSystems';
import { WORLD_MECHANIC_COMPOUNDS } from '../game/worldMapData';
import { useDanfoStore } from '../game/store/useDanfoStore';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import { BillboardAdminModal } from './BillboardAdminModal';
import { Bonkia3310Phone } from './Bonkia3310Phone';
import { ELECTRONICS_CATALOG, KUMIA_DELIVERY_FEE_NAIRA, KUMIA_MARKUP_MULT } from '../game/furnitureCatalog';
import { PikPokView } from './PikPokView';
import { CHARITY_MONTHLY_TIERS } from './CharityOrphanageModal';
import { SponsoredPhoneApp, PikPokPost } from '../types/game';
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
  Landmark,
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
  HOME_APP_TO_MARKET_ID,
  MARKET_ID_TO_HOME_APP,
  STARTER_PHONE_APP_IDS,
  formatAppSize,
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
  outdriveWalletNaira?: number;
  onWithdrawOutdriveWallet?: (amount: number) => void;
  fleetWalletNaira?: number;
  onWithdrawFleetWallet?: (amount: number) => void;
  onOpenMyAdsCustomer?: () => void;
  ownedMjiDroneId?: string | null;
  droneBatteryPercent?: number;
  onUpdateDroneBattery?: (nextPct: number) => void;
  onChargeDroneBattery?: () => { ok: boolean; msg: string };
  phoneModel?: 'BONKIA_3310' | 'EYEFON_15';
  onBuyEyefon15?: () => { ok: boolean; msg: string };
  onBuyMjiDrone?: (droneId: string, priceNaira: number) => { ok: boolean; msg: string };
  onLaunchMjiDrone?: () => void;
  apapaWarehouse?: { rented: boolean; nextRentDueDay: number; storedCars: Array<{ id: string; vehicleId: string; title: string }>; storedGadgets: Record<string, number> };
  npcReceivables?: Array<{ id: string; buyerName: string; remainingNaira: number; monthlyInstallmentNaira: number; nextDueDay: number }>;
  onRentApapaWarehouse?: () => { ok: boolean; msg: string };
  onStorePortInApapaWarehouse?: () => { ok: boolean; msg: string };
  hasPortableSolarPanel?: boolean;
  portableSolarGenCharges?: number;
  onBuyPortableSolarGear?: (kind: 'PANEL' | 'GEN') => { ok: boolean; msg: string };
  onRechargePortableSolarGenAtHome?: () => { ok: boolean; msg: string };
  onOpenHouseStaff?: () => void;
  influence?: number;
  influenceUnlocked?: boolean;
  politicalOffice?: PoliticalOfficeId;
  onRunForPoliticalOffice?: (officeId: Exclude<PoliticalOfficeId, 'NONE'>) => { ok: boolean; won: boolean; winChance: number; msg: string };
  onPoliticalRally?: () => { ok: boolean; msg: string };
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
  alabaHomeElectronicsCargo?: string[];
  ownedFurniture?: string[];
  onOrderKumiaElectronic?: (
    itemId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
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
  onOrderChowRunFood?: (food: (typeof CHOWDECK_MENU)[number]) => boolean;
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
  ikoyiUnlocked?: boolean;
  sponsoredPhoneApps?: SponsoredPhoneApp[];
  pikpokPosts?: PikPokPost[];
  pikpokFollowing?: string[];
  onTogglePikpokFollow?: (handle: string) => void;
  onCreatePikpokPost?: (caption: string, compressedImageDataUrl?: string) => void;
  onTogglePikpokLike?: (postId: string) => void;
  onCompleteDroneCareerGig?: (gigId: string, gigTitle: string, payoutNaira: number, batteryCost: number) => { ok: boolean; msg: string };
  onHostHousePartyBroadcast?: (isActive: boolean, feeNaira?: number) => boolean;
  karmaScore?: number;
  lastCharityDonateDay?: number;
  onDonateToOrphanage?: (amountNaira: number, karmaGain: number, orgName: string) => { ok: boolean; msg: string };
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
  | 'KUMIA'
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
  | 'MJI_DRONE'
  | 'GIGS'
  | 'DARKWEB'
  | 'YTUBE'
  | 'FLEET_HIRE'
  | 'VEHICLE_CARE'
  | 'PIKPOK'
  | 'EVENTS'
  | 'CHARITY'
  | 'POLITICS'
  | 'SPONSORED_BIZ';

type HomeAppId =
  | 'DIALER'
  | 'DATA_SETTINGS'
  | 'HOTSPOT'
  | 'CONTACTS'
  | 'APP_MARKET'
  | 'MESSAGES'
  | 'MAPS'
  | 'BANK'
  | 'CHOWDECK'
  | 'KUMIA'
  | 'TOW'
  | 'OUT_DRIVE'
  | 'OUTDRIVE_PRO'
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
  | 'YTUBE'
  | 'MY_ADS'
  | 'SERVER_CONNECT'
  | 'SOLAR_FIRST'
  | 'DARKWEB'
  | 'PIKPOK'
  | 'EVENTS'
  | 'CHARITY'
  | 'POLITICS';

const PHONE_APP_ORDER_STORAGE_KEY = 'lagos_phone_app_order_v3';
const HOME_APPS_PER_PAGE = 8;
const DEFAULT_HOME_APP_ORDER: HomeAppId[] = [
  'DIALER',
  'DATA_SETTINGS',
  'HOTSPOT',
  'CONTACTS',
  'APP_MARKET',
  'MESSAGES',
  'MAPS',
  'BANK',
  'CHOWDECK',
  'KUMIA',
  'TOW',
  'OUT_DRIVE',
  'OUTDRIVE_PRO',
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
  'YTUBE',
  'MY_ADS',
  'SERVER_CONNECT',
  'SOLAR_FIRST',
  'DARKWEB',
  'PIKPOK',
  'EVENTS',
  'CHARITY',
  'POLITICS',
];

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
  outdriveWalletNaira = 0,
  onWithdrawOutdriveWallet,
  fleetWalletNaira = 0,
  onWithdrawFleetWallet,
  onOpenMyAdsCustomer,
  ownedMjiDroneId = null,
  droneBatteryPercent = 100,
  onUpdateDroneBattery,
  onChargeDroneBattery,
  sponsoredPhoneApps = [],
  pikpokPosts = [],
  pikpokFollowing = [],
  onTogglePikpokFollow,
  onCreatePikpokPost,
  onTogglePikpokLike,
  onCompleteDroneCareerGig,
  onHostHousePartyBroadcast,
  karmaScore = 10,
  lastCharityDonateDay = 0,
  onDonateToOrphanage,
  phoneModel = 'BONKIA_3310',
  onBuyEyefon15,
  onBuyMjiDrone,
  onLaunchMjiDrone,
  apapaWarehouse,
  npcReceivables = [],
  onRentApapaWarehouse,
  onStorePortInApapaWarehouse,
  hasPortableSolarPanel = false,
  portableSolarGenCharges = 0,
  onBuyPortableSolarGear,
  onRechargePortableSolarGenAtHome,
  onOpenHouseStaff,
  influence = 0,
  influenceUnlocked = false,
  politicalOffice = 'NONE',
  onRunForPoliticalOffice,
  onPoliticalRally,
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
  alabaHomeElectronicsCargo = [],
  ownedFurniture = [],
  onOrderKumiaElectronic,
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
  onOrderChowRunFood,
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
  ikoyiUnlocked = false,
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
  const [chowTab, setChowTab] = useState<'ORDER' | 'RIDER' | 'VENDOR'>('ORDER');
  const [vendorListings, setVendorListings] = useState<Array<{ id: string; name: string; kind: string; price: number; stock: number; avgRating: number; reviewCount: number }>>(() => {
    try { return JSON.parse(localStorage.getItem('danfo_chow_vendor_listings') || '[]'); } catch { return []; }
  });
  const [vendorReviews, setVendorReviews] = useState<Array<{ dish: string; stars: number; comment: string }>>([]);
  const [vendorWeeklyOrders, setVendorWeeklyOrders] = useState<number>(0);
  const [vendorFeedback, setVendorFeedback] = useState<string>('');
  const [showKumiaApp, setShowKumiaApp] = useState<boolean>(false);
  const [kumiaFeedback, setKumiaFeedback] = useState<string>('');
  const [vendorPrepName, setVendorPrepName] = useState<string>('Big Pot Party Jollof');
  const [vendorPrepPrice, setVendorPrepPrice] = useState<number>(4500);
  const [vendorPrepKind, setVendorPrepKind] = useState<'POT_FOOD' | 'SMOOTHIE' | 'JUICE' | 'DRINK_SNACK'>('POT_FOOD');
  const [takeawayPacks, setTakeawayPacks] = useState<number>(() => {
    try { return Number(localStorage.getItem('danfo_takeaway_packs') || '0'); } catch { return 0; }
  });
  const [drinkBottles, setDrinkBottles] = useState<number>(() => {
    try { return Number(localStorage.getItem('danfo_drink_bottles') || '0'); } catch { return 0; }
  });
  const [chowRiderActive, setChowRiderActive] = useState<boolean>(false);
  const [chowRiderJob, setChowRiderJob] = useState<{ restaurant: string; dropStop: string; stopsAway: number; fareNaira: number; pickedUp: boolean } | null>(null);
  const [chowRiderFeedback, setChowRiderFeedback] = useState<string>('');
  const [emergencyService, setEmergencyService] = useState<'POLICE' | 'FIRE' | 'SERVICE' | 'TOW' | null>(null);
  const [emergencyPromptLine, setEmergencyPromptLine] = useState<'112' | '911' | null>(null);
  const [emergencyEtaSec, setEmergencyEtaSec] = useState<number>(0);
  const [emergencyStatus, setEmergencyStatus] = useState<string>('');
  useEffect(() => {
    if (emergencyEtaSec <= 0) return;
    const t = window.setTimeout(() => {
      setEmergencyEtaSec((prev) => {
        const next = prev - 1;
        if (next <= 0 && emergencyService) {
          const arrivalLabel =
            emergencyService === 'FIRE'
              ? 'Fire Truck'
              : emergencyService === 'SERVICE'
              ? 'Roadside Service'
              : emergencyService === 'TOW'
              ? 'Tow Truck'
              : 'Police';
          setEmergencyStatus(`🚨 ${arrivalLabel} unit has arrived at your location!`);
        }
        return Math.max(0, next);
      });
    }, 1000);
    return () => window.clearTimeout(t);
  }, [emergencyEtaSec, emergencyService]);
  const [selectedSponsoredApp, setSelectedSponsoredApp] = useState<SponsoredPhoneApp | null>(null);
  const [missingAppPrompt, setMissingAppPrompt] = useState<DownloadableAppId | null>(null);
  const [homeAppOrder, setHomeAppOrder] = useState<HomeAppId[]>(() => loadSavedHomeAppOrder());
  const [homePageIndex, setHomePageIndex] = useState<number>(0);
  const [isReorderingApps, setIsReorderingApps] = useState<boolean>(false);
  const [droneFlying, setDroneFlying] = useState<boolean>(false);
  const [dronePos, setDronePos] = useState<{ x: number; y: number; z: number }>({ x: 0, y: 24, z: 320 });
  const safeDroneBattery = Number.isFinite(droneBatteryPercent) ? Math.max(0, Math.min(100, Math.round(droneBatteryPercent))) : 100;
  const droneBatteryRef = useRef<number>(safeDroneBattery);
  droneBatteryRef.current = safeDroneBattery;
  const onUpdateDroneBatteryRef = useRef(onUpdateDroneBattery);
  onUpdateDroneBatteryRef.current = onUpdateDroneBattery;
  const prevDroneFlightRef = useRef<boolean>(false);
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
  const longPressTimerRef = useRef<number | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<PhoneMessage | null>(null);
  const [contactsTab, setContactsTab] = useState<'ALL' | 'FRIENDS' | 'DISCOVER'>('ALL');

  const downloadedSet = useMemo(() => new Set<DownloadableAppId>(downloadedPhoneApps || []), [downloadedPhoneApps]);
  const uninstalledHomeSet = useMemo(() => new Set<string>(uninstalledPhoneApps || []), [uninstalledPhoneApps]);

  useEffect(() => {
    if (isOpen && initialApp) {
      const reqMarketId = HOME_APP_TO_MARKET_ID[initialApp];
      if (reqMarketId && (!downloadedSet.has(reqMarketId) || uninstalledHomeSet.has(initialApp))) {
        setActiveApp('HOME');
        setMissingAppPrompt(reqMarketId);
      } else {
        setActiveApp(initialApp);
      }
    }
  }, [isOpen, initialApp, downloadedSet, uninstalledHomeSet]);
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

  const visibleHomeApps = useMemo(() => {
    return homeAppOrder.filter((id) => {
      if ((STARTER_PHONE_APP_IDS as readonly string[]).includes(id)) return true;
      if (uninstalledHomeSet.has(id)) return false;
      if (id === 'DARKWEB') return crimeChoice === 'CRIMINAL' && darkwebUnlocked;
      if (id === 'RANKINGS' && !onOpenLeaderboard) return false;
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
        nepaUnpaidMonths: gameState.nepaUnpaidMonths,
        nepaDisconnected: gameState.nepaDisconnected,
        nepaReconnectFeeDue: gameState.nepaReconnectFeeDue,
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
      gameState.nepaUnpaidMonths,
      gameState.nepaDisconnected,
      gameState.nepaReconnectFeeDue,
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
    if (!isOpen && droneFlying) {
      setDroneFlying(false);
    }
  }, [isOpen, droneFlying]);

  useEffect(() => {
    if (!isOpen || activeApp !== 'MJI_DRONE' || !droneFlying) return;
    const id = window.setInterval(() => {
      const next = Math.max(0, droneBatteryRef.current - 2);
      droneBatteryRef.current = next;
      onUpdateDroneBatteryRef.current?.(next);
      if (next <= 0) {
        setDroneFlying(false);
        addFeedMessage('🪫 MJI Drone battery depleted (0%)! Charge it before flying again.');
      }
    }, 3000);
    return () => window.clearInterval(id);
  }, [isOpen, activeApp, droneFlying, addFeedMessage]);

  useEffect(() => {
    if (!isOpen) return;
    const shouldDrainYtube = activeApp === 'YTUBE' && ytubePlaying && hasInternetGlobal;
    const shouldDrainNt5 = (activeApp === '9JA_STOCKS' || activeApp === 'NAIJA_VEST') && hasInternetGlobal;
    if (!shouldDrainYtube && !shouldDrainNt5) return;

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
  const lookupPlayerByPhone = useMultiplayerStore((s) => s.lookupPlayerByPhone);
  const [whatspapTab, setWhatspapTab] = useState<'INBOX' | 'LIVE'>('INBOX');
  const [whatspapInput, setWhatspapInput] = useState<string>('');
  const [simSearchInput, setSimSearchInput] = useState<string>('');
  const [simLookupStatus, setSimLookupStatus] = useState<string | null>(null);
  const [offlineEchoMsgs, setOfflineEchoMsgs] = useState<Array<{ id: string; sender: string; text: string; ts: string }>>([]);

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
  const [bankTab, setBankTab] = useState<'OVERVIEW' | 'TRANSFER'>('OVERVIEW');
  const [eventsPartyActive, setEventsPartyActive] = useState<boolean>(false);
  const [charityFeedback, setCharityFeedback] = useState<string>('');
  const [politicsFeedback, setPoliticsFeedback] = useState<string>('');
  const [eventsFeedback, setEventsFeedback] = useState<string>('');
  const [transferRecipient, setTransferRecipient] = useState<string>('Landlord (Chief Adeyemi)');
  const [transferAmount, setTransferAmount] = useState<number>(2000);
  const [transferMemo, setTransferMemo] = useState<string>('Monthly Apartment Rent');
  const [transferPin, setTransferPin] = useState<string>('1234');
  const [activeBankId, setActiveBankId] = useState<string>('gtbank');
  const transferTimestampsRef = React.useRef<number[]>([]);
  const [bankStandingLocal, setBankStandingLocal] = useState<'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN'>('CLEAN');
  const [lastNibssReceipt, setLastNibssReceipt] = useState<string | null>(null);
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
        ...(type === 'NEPA' ? { nepaUnpaidMonths: 0, nepaDisconnected: false, nepaReconnectFeeDue: 0 } : {}),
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
    if (transferPin.length !== 4) {
      addFeedMessage('🔐 Enter your 4-digit Bank PIN to authorize transfer.');
      return;
    }
    const cleanAmt = Math.max(100, Math.round(transferAmount || 0));
    const bankProfile = LAGOS_BANK_PROFILES.find((b) => b.id === activeBankId) || LAGOS_BANK_PROFILES[0];
    const totalDebit = cleanAmt + bankProfile.transferFeeNaira;
    const currentBank = gameState.bankBalanceNaira || 0;
    const liveClock = gameState.shiftClockDisplay || '08:00 AM';
    if (currentBank < totalDebit) {
      addFeedMessage(`⚠️ Bank balance too low! Need ₦${totalDebit.toLocaleString()} (incl. ₦${bankProfile.transferFeeNaira} ${bankProfile.name} fee).`);
      return;
    }
    const nowMs = Date.now();
    const compliance = evaluateBankTransferCompliance({
      amountNaira: cleanAmt,
      memo: transferMemo,
      recentTransferTimestampsMs: transferTimestampsRef.current,
      nowMs,
    });
    transferTimestampsRef.current = [...transferTimestampsRef.current.slice(-14), nowMs];
    setBankStandingLocal(compliance.standing);
    if (compliance.blocked) {
      addFeedMessage(`🛑 ${compliance.reason || 'Transfer blocked by Bank Compliance.'}`);
      return;
    }
    if (onConsumeOnlineData) {
      const net = onConsumeOnlineData(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) return;
    }
    onDrainPhoneBattery?.(6);
    const nextBank = currentBank - totalDebit;
    const safeMemo = (transferMemo || 'General Transfer').trim().slice(0, 40);
    const sessionId = `NIBSS-${Math.floor(100000 + Math.random() * 899999)}`;
    setLastNibssReceipt(`${sessionId} · ${bankProfile.name} → ${transferRecipient} · ₦${cleanAmt.toLocaleString()} · "${safeMemo}"`);
    soundEngine.playCoin();
    onUpdateBalances?.(
      gameState.walletNaira,
      nextBank,
      `💸 ${bankProfile.name}: Sent ₦${cleanAmt.toLocaleString()} to ${transferRecipient} ("${safeMemo}")!${compliance.reason ? ' ⚠️ ' + compliance.reason : ''}`
    );
    onAppendFinanceLog?.({
      title: `Transfer to ${transferRecipient} (${safeMemo})`,
      amount: totalDebit,
      kind: 'DEBIT',
      category: 'BANK',
      time: liveClock,
    });
    setGameState((prev) => ({
      ...prev,
      bankBalanceNaira: nextBank,
    }));
    setBankLogs((prev) => [
      { id: `tx-${Date.now()}`, title: `${transferRecipient} · ${safeMemo}`, amount: totalDebit, kind: 'DEBIT', time: liveClock },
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

  // Order ChowRun Takeout -> Delivers into Driver Bag (can eat later or store in Fridge/Cupboard; spoils in 3 days)
  const handleOrderFood = (food: (typeof CHOWDECK_MENU)[number]) => {
    if (onOrderChowRunFood) {
      onOrderChowRunFood(food);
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

  if (phoneModel === 'BONKIA_3310') {
    return (
      <Bonkia3310Phone
        onClose={onClose}
        gameState={gameState}
        playerName={playerName}
        currentPlaceName={currentPlaceName}
        phoneBattery={phoneBattery}
        phoneNumber7Digit={phoneNumber7Digit}
        mobileCarrierId={mobileCarrierId}
        mobileDataMb={mobileDataMb}
        readMessageIds={readMessageIds}
        onMarkMessageRead={onMarkMessageRead}
        danfoLoanState={danfoLoanState}
        onAcceptDanfoOffer={onAcceptDanfoOffer}
        onPayDanfoWeekly={onPayDanfoWeekly}
        onPayMonthlyBill={onPayMonthlyBill}
        onBuyMobileDataBundle={onBuyMobileDataBundle}
        onSwitchMobileCarrier={onSwitchMobileCarrier}
        onRequestTow={onRequestTow}
        currentDistanceMeters={currentDistanceMeters}
        addFeedMessage={addFeedMessage}
      />
    );
  }

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[110] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3"
    >
      {/* PHONE CONTAINER */}
      <div className="relative w-[360px] sm:w-[390px] h-[720px] max-h-[94vh] bg-slate-900 border-[6px] border-slate-800 rounded-[48px] shadow-[0_25px_60px_rgba(15,23,42,0.55)] flex flex-col overflow-hidden ring-2 ring-white/20">
        
        {/* Top Bezel EyeOS Pill (Above Status Bar so it never blocks SIM, Data, or Network) */}
        <div className="h-6 bg-slate-900 flex items-center justify-center shrink-0 z-50">
          <div className="w-28 h-5 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-between px-2.5 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[9.5px] font-bold tracking-wide text-slate-200">EyeOS</span>
            <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
          </div>
        </div>

        {/* Top Status Bar (Bright Screen Header) */}
        {(() => {
          const homeWifiLive =
            atHome &&
            isHomeBroadbandPlaced &&
            isHomeBroadbandActive(effectiveBroadband, gameState.dayNumber || 1, computedPowerSummary.effectivePowerOn);
          const sig = getCarrierSignalAtPlace(mobileCarrierId, currentPlaceName);
          return (
            <div className="h-9 px-5 flex items-center justify-between text-xs bg-sky-50 text-slate-900 z-40 shrink-0 font-medium select-none border-b border-slate-200/70">
              <span className="font-bold text-[12px] tracking-tight tabular-nums text-slate-900">
                {gameState.shiftClockDisplay || '08:00 AM'}
              </span>
              <div className="flex items-center gap-1.5 text-[10.5px]">
                {phoneHotspotEnabled && (
                  <button
                    type="button"
                    onClick={() => setActiveApp('HOTSPOT')}
                    title="Personal Hotspot Active"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-700 text-[9.5px] font-bold cursor-pointer"
                  >
                    <Radio className="w-2.5 h-2.5" />
                    <span>HS</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveApp('DATA_SETTINGS')}
                  title="Tap to check SIM MB & top up Data / Home Wi-Fi"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 hover:bg-sky-50 transition cursor-pointer shadow-xs"
                >
                  <span className="text-[10px] font-bold text-orange-600">
                    {MOBILE_CARRIERS[mobileCarrierId].name}
                  </span>
                  {homeWifiLive ? (
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 text-[10px] font-bold">
                      <Wifi className="w-3 h-3" />
                      {effectiveBroadband.provider === 'MOONLINK' ? 'Moon' : 'F2'}·{effectiveBroadband.remainingGb.toFixed(1)}G
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                        mobileDataMb > 0 ? 'text-sky-600' : 'text-rose-600 animate-pulse'
                      }`}
                    >
                      <Signal className="w-3 h-3" />
                      {mobileDataMb > 0 ? `${sig.speedBadge}·${formatMbCompact(mobileDataMb)}` : '0MB'}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-0.5 tabular-nums">
                  <span
                    className={`text-[10px] font-bold ${
                      isBatteryLow ? 'text-rose-600' : phoneBattery <= 20 ? 'text-orange-600' : 'text-emerald-600'
                    }`}
                  >
                    {phoneBattery}%
                  </span>
                  <Battery
                    className={`w-4 h-4 ${
                      isBatteryLow ? 'text-rose-600' : phoneBattery <= 20 ? 'text-orange-500' : 'text-emerald-600'
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Hardware Fault Strip (Battery / Charging Port / Cracked Screen) */}
        {(phoneIssues.battery || phoneIssues.chargingPort || phoneIssues.screen) && (
          <div className="mx-3 mt-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-[10px] text-rose-800 flex items-center justify-between gap-2 z-40 shrink-0">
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
            <span className="text-[9.5px] font-bold text-orange-700 shrink-0">
              {phoneHealth.battery}%/{phoneHealth.chargingPort}%/{phoneHealth.screen}%
            </span>
          </div>
        )}

        {/* Cracked Glass Visual Overlay when Screen Damaged */}
        {phoneIssues.screen && (
          <svg
            viewBox="0 0 360 720"
            className="pointer-events-none absolute inset-0 w-full h-full z-40 opacity-45"
            preserveAspectRatio="none"
          >
            <path
              d="M340 40 L275 118 L245 148 L190 230 M275 118 L315 170 L348 215 M245 148 L185 162 L120 198 M190 230 L215 310 L175 395 M340 40 L295 85 L220 75"
              stroke="rgba(100,116,139,0.75)"
              strokeWidth="1.6"
              fill="none"
            />
            <path
              d="M275 118 L255 210 M185 162 L152 245 M215 310 L275 345"
              stroke="rgba(148,163,184,0.55)"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        )}

        {/* Phone Close Button (Home Screen & Standard Sub-Apps; custom-header apps render inline Close) */}
        {activeApp !== 'AGS' && activeApp !== 'SOLAR_FIRST' && activeApp !== 'TUNDAHEADBUTT' && activeApp !== 'SERVER_CONNECT' && (
          <button
            onClick={onClose}
            aria-label="Close Phone"
            className="absolute top-10 right-3.5 z-40 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-700 border border-slate-200 flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* ======================================================== */}
        {/* APP VIEW ROUTER OR HOME SCREEN */}
        {/* ======================================================== */}
        <div
          className={`flex-1 overflow-hidden flex flex-col relative bg-gradient-to-b from-sky-50 via-white to-orange-50/70 transition-all ${
            isBatteryLow ? 'brightness-90' : ''
          }`}
        >
          {isBatteryDead ? (
            <div className="flex-1 bg-white flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <Battery className="w-9 h-9 text-rose-500" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-black text-rose-600">PHONE BATTERY 0%</h2>
                <p className="text-xs text-slate-600 max-w-[260px]">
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
                    className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs cursor-pointer shadow-xs"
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
                    className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer shadow-xs"
                  >
                    🛒 Order 20,000mAh Power Bank (₦{POWER_BANK_PRICE.toLocaleString()})
                  </button>
                )}
                {!computedPowerSummary.effectivePowerOn && atHome && (
                  <p className="text-[10.5px] font-semibold text-orange-600">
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
                  case 'BANK':
                    soundEngine.playCoin();
                    setActiveApp('BANK');
                    break;
                  case 'CHOWDECK':
                    soundEngine.playCoin();
                    setActiveApp('CHOWDECK');
                    break;
                  case 'KUMIA':
                    soundEngine.playCoin();
                    setActiveApp('KUMIA');
                    break;
                  case 'TOW':
                    soundEngine.playCoin();
                    setActiveApp('TOW');
                    break;
                  case 'OUT_DRIVE':
                    soundEngine.playCoin();
                    setActiveApp('OUT_DRIVE');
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
                  case 'EVENTS':
                    soundEngine.playCoin();
                    setEventsFeedback('');
                    setActiveApp('EVENTS');
                    break;
                case 'CHARITY':
                    soundEngine.playCoin();
                    setCharityFeedback('');
                    setActiveApp('CHARITY');
                    break;
                  case 'POLITICS':
                    soundEngine.playCoin();
                    setPoliticsFeedback('');
                    setActiveApp('POLITICS');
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
                      addFeedMessage('🪫 Phone battery <= 5%! Charge your phone before using My Ads.');
                      return;
                    }
                    soundEngine.playCoin();
                    onDrainPhoneBattery?.(4);
                    if (onOpenMyAdsCustomer) {
                      onOpenMyAdsCustomer();
                    }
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
              let labelClass = 'text-slate-700 font-semibold';
              let badgeNode: React.ReactNode = null;

              switch (appId) {
                case 'DIALER':
                  label = 'Phone';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <Phone className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'DATA_SETTINGS':
                  label = 'Network';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Settings className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (mobileDataMb <= 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-white shadow">
                        0MB
                      </span>
                    );
                  }
                  break;
                case 'HOTSPOT':
                  label = 'Hotspot';
                  labelClass = phoneHotspotEnabled ? 'text-sky-700 font-bold' : 'text-slate-700 font-semibold';
                  iconNode = (
                    <div
                      className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-md ${
                        phoneHotspotEnabled
                          ? 'bg-gradient-to-br from-sky-400 to-emerald-500 border-emerald-200 shadow-sky-200'
                          : 'bg-gradient-to-br from-sky-500 to-indigo-500 border-sky-200 shadow-sky-100'
                      }`}
                    >
                      <Radio className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (phoneHotspotEnabled) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow">
                        ON
                      </span>
                    );
                  }
                  break;
                case 'APP_MARKET':
                  label = 'App Market';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Store className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'OUTDRIVE_PRO':
                  label = 'OutDrive Pro';
                  labelClass = 'text-emerald-800 font-semibold';
                  iconNode = (
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200 ${
                        !downloadedSet.has('outdrive_pro') ? 'opacity-70 grayscale-[35%]' : ''
                      }`}
                    >
                      <Car className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (!downloadedSet.has('outdrive_pro')) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-sky-500 text-white rounded-full text-[9px] font-black border border-white shadow">
                        GET
                      </span>
                    );
                  } else if (activeOutDriveJob) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[9px] font-black border border-white shadow">
                        TRIP
                      </span>
                    );
                  }
                  break;
                case 'MAPS':
                  label = 'Maps';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-sky-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <MapIcon className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'QCASH':
                  label = 'Qcash';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <HandCoins className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (effectiveQcash.activeLoan) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-white shadow">
                        DUE
                      </span>
                    );
                  }
                  break;
                case '9JA_STOCKS':
                  label = '9ja Stocks';
                  labelClass = 'text-emerald-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <BarChart3 className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'JOBS':
                  label = 'Jobs';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <Briefcase className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'MESSAGES':
                  label = 'Messages';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <MessageSquare className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (unreadCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white shadow tabular-nums">
                        {unreadCount}
                      </span>
                    );
                  }
                  break;
                case 'SERVER_CONNECT':
                  label = 'Connect';
                  labelClass = 'text-sky-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Radio className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (mpActiveServerId) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {mpRoomSnapshot?.players.length || 1}
                      </span>
                    );
                  }
                  break;
                case 'HOUSING':
                  label = 'Housing';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Home className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'GUIDE':
                  label = 'Guide';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <HelpCircle className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'AGS':
                  label = 'AGS';
                  labelClass = 'text-sky-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <GraduationCap className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'SOLAR_FIRST':
                  label = 'SolarFirst';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-emerald-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Sun className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'TUNDAHEADBUTT':
                  label = 'TundeHeadbutt';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Megaphone className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (tundaUnreadCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white shadow tabular-nums">
                        {tundaUnreadCount}
                      </span>
                    );
                  }
                  break;
                case 'RANKINGS':
                  label = 'Forbees';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Trophy className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'EVENTS':
                  label = 'Events';
                  labelClass = 'text-fuchsia-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-rose-600 flex items-center justify-center shadow-md shadow-rose-200">
                      <Sparkles className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'POLITICS':
                  label = 'Politics';
                  labelClass = 'text-indigo-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center shadow-md shadow-indigo-200">
                      <Landmark className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'CHARITY':
                  label = 'Charity';
                  labelClass = 'text-emerald-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <Heart className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'CONTACTS':
                  label = 'Contacts';
                  labelClass = 'text-emerald-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <BookUser className="w-7 h-7 text-white" />
                    </div>
                  );
                  badgeNode = (
                    <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                      {encounteredNpcIds.length}
                    </span>
                  );
                  break;
                case 'CAR_IMPORT': {
                  label = 'Car Import';
                  labelClass = 'text-sky-800 font-semibold';
                  const pendingImports = importOrders.filter((o) => !o.cleared).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Ship className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (pendingImports > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {pendingImports}
                      </span>
                    );
                  }
                  break;
                }
                case 'SHORT_LET':
                  label = 'Short-Let';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Hotel className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (bookedHotel) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white shadow" />
                    );
                  }
                  break;
                case 'RARE_BNB': {
                  label = 'rareBnB';
                  labelClass = 'text-rose-700 font-semibold';
                  const listedCount = ownedProperties.filter((p) => p.isListedOnRareBnb).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-400 to-orange-500 flex items-center justify-center shadow-md shadow-rose-200">
                      <Home className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (listedCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {listedCount}
                      </span>
                    );
                  }
                  break;
                }
                case 'NAIJA_VEST':
                  label = '9jaVest';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Bitcoin className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'MY_BIZ':
                  label = 'MyBiz';
                  labelClass = 'text-emerald-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <Building2 className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (cbcCompanies.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {cbcCompanies.length}
                      </span>
                    );
                  }
                  break;
                case 'JOPPERMANN':
                  label = 'Joppermann';
                  labelClass = 'text-emerald-800 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <UserCheck className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (officeEmployees.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {officeEmployees.length}
                      </span>
                    );
                  }
                  break;
                case 'PUMP':
                  label = 'Pump';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md shadow-orange-200">
                      <Fuel className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (pumpDeliveries.length > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {pumpDeliveries.length}
                      </span>
                    );
                  }
                  break;
                case 'BANK':
                  label = '9jaBank';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Building2 className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'CHOWDECK':
                  label = 'ChowRun';
                  break;
                case 'KUMIA':
                  label = 'Kumia';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md shadow-orange-200">
                      <Utensils className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'TOW':
                  label = 'Tow';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Truck className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'OUT_DRIVE':
                  label = 'OutDrive';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <Car className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'YTUBE':
                  label = 'YTUBE';
                  labelClass = 'text-rose-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-md shadow-rose-200">
                      <Play className="w-7 h-7 text-white fill-white" />
                    </div>
                  );
                  break;
                case 'PIKPOK':
                  label = 'PikPok';
                  labelClass = 'text-fuchsia-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 via-rose-500 to-cyan-500 flex items-center justify-center shadow-md shadow-fuchsia-200">
                      <Sparkles className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'DARKWEB': {
                  label = darkwebDownloaded ? 'EkoDarkNet' : 'Get Darkweb';
                  labelClass = 'text-rose-700 font-semibold';
                  const pendingDarkweb = darkwebOrders.filter((o) => !o.completed).length;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 flex items-center justify-center shadow-md shadow-rose-200">
                      {darkwebDownloaded ? (
                        <Flame className="w-7 h-7 text-white" />
                      ) : (
                        <Download className="w-7 h-7 text-white" />
                      )}
                    </div>
                  );
                  if (!darkwebDownloaded) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-purple-600 text-white rounded-full text-[9px] font-black border border-white shadow">
                        APK
                      </span>
                    );
                  } else if (pendingDarkweb > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {pendingDarkweb}
                      </span>
                    );
                  }
                  break;
                }
                case 'MY_ADS':
                  label = 'My Ads';
                  labelClass = 'text-orange-700 font-semibold';
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-md shadow-orange-200">
                      <Megaphone className="w-7 h-7 text-white" />
                    </div>
                  );
                  break;
                case 'FLEET_HIRE': {
                  label = 'Fleet Hire';
                  labelClass = 'text-emerald-800 font-semibold';
                  const activeFleetHires =
                    hiredVehicles && hiredVehicles.length > 0
                      ? hiredVehicles.length
                      : hiredOutBus
                        ? 1
                        : 0;
                  iconNode = (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
                      <KeyRound className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (activeFleetHires > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {activeFleetHires}
                      </span>
                    );
                  }
                  break;
                }
                case 'VEHICLE_CARE': {
                  label = 'AutoCare';
                  labelClass = 'text-sky-800 font-semibold';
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
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-200">
                      <Gauge className="w-7 h-7 text-white" />
                    </div>
                  );
                  if (alertCount > 0) {
                    badgeNode = (
                      <span className="absolute top-0 right-1 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black border border-white shadow tabular-nums">
                        {alertCount}
                      </span>
                    );
                  }
                  break;
                }
              }

              const clearLongPress = () => {
                if (longPressTimerRef.current !== null) {
                  window.clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = null;
                }
              };
              return (
                <button
                  key={appId}
                  type="button"
                  onPointerDown={() => {
                    clearLongPress();
                    longPressTimerRef.current = window.setTimeout(() => {
                      longPressTimerRef.current = null;
                      suppressNextAppTapRef.current = true;
                      setIsReorderingApps(true);
                      setSelectedMoveAppId(appId);
                      soundEngine.playCoin();
                    }, 460);
                  }}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onPointerCancel={clearLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    clearLongPress();
                    setIsReorderingApps(true);
                    setSelectedMoveAppId(appId);
                  }}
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
                        ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-white shadow-md'
                        : isReorderingApps
                          ? 'ring-1 ring-sky-300'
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
                          className="absolute -top-1 left-1 w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black border border-white shadow flex items-center justify-center cursor-pointer z-10"
                        >
                          ✕
                        </span>
                      )}
                      <span
                        className={`absolute -top-1 right-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold border shadow ${
                          isSelectedForMove
                            ? 'bg-orange-500 border-white text-white'
                            : 'bg-white border-slate-300 text-slate-700'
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
                  <div className="mb-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[10.5px] text-rose-700 flex items-center justify-between gap-2 shadow-xs">
                    <span>🪫 Battery {phoneBattery}% — OutDrive, Ads &amp; Bank transfers paused!</span>
                    {ownPowerBank && pbPercent > 0 && onUsePowerBank ? (
                      <button
                        type="button"
                        onClick={() => onUsePowerBank()}
                        className="px-2 py-0.5 rounded-lg bg-emerald-500 text-white font-bold shrink-0 cursor-pointer"
                      >
                        Use Power Bank
                      </button>
                    ) : !ownPowerBank && onBuyPowerBank ? (
                      <button
                        type="button"
                        onClick={() => onBuyPowerBank('WALLET')}
                        className="px-2 py-0.5 rounded-lg bg-orange-500 text-white font-bold shrink-0 cursor-pointer"
                      >
                        ₦{(POWER_BANK_PRICE / 1000).toFixed(0)}k Bank
                      </button>
                    ) : null}
                  </div>
                )}

                {/* Header Big Clock & Date + Reorder Mode Controls */}
                <div className="pt-1 flex items-start justify-between gap-2 text-slate-900">
                  <div className="min-w-0">
                    <h1 className="text-3xl sm:text-4xl font-light tracking-tight font-sans tabular-nums text-slate-900">
                      {gameState.shiftClockDisplay || '08:00 AM'}
                    </h1>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5 truncate">
                      {formatGameDate(gameState.dayNumber || 1, 'full')} · {gameState.isNightTrip ? '🌙 Night' : '☀️ Day'} · Lagos
                    </p>
                  </div>

                  {isReorderingApps && (
                    <div className="flex items-center gap-1.5 pt-1 shrink-0 mr-10">
                      <button
                        type="button"
                        onClick={() => {
                          updateHomeAppOrder(() => [...DEFAULT_HOME_APP_ORDER]);
                          setSelectedMoveAppId(null);
                          soundEngine.playCoin();
                        }}
                        className="h-7 px-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                        title="Reset app icons to default order"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsReorderingApps(false);
                          setSelectedMoveAppId(null);
                        }}
                        className="h-7 px-2.5 rounded-lg border bg-orange-500 border-orange-500 text-white text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                        title="Finish editing apps"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        <span>Done</span>
                      </button>
                    </div>
                  )}
                </div>

                {isReorderingApps && (
                  <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-[10px] text-orange-800 flex items-center justify-between gap-2">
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
                          className="w-6 h-6 rounded-md bg-white border border-orange-300 text-orange-600 flex items-center justify-center cursor-pointer"
                          title="Move Left / Earlier Screen"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNudgeSelectedApp(1)}
                          className="w-6 h-6 rounded-md bg-white border border-orange-300 text-orange-600 flex items-center justify-center cursor-pointer"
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

              {/* Live Paid Real-Business Sponsored Apps */}
              {sponsoredPhoneApps.filter((a) => a.status === 'APPROVED_LIVE').length > 0 && (
                <div className="px-2 pb-1.5">
                  <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Partner Business Apps</div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {sponsoredPhoneApps
                      .filter((a) => a.status === 'APPROVED_LIVE')
                      .map((sApp) => (
                        <button
                          key={sApp.id}
                          type="button"
                          onClick={() => {
                            setSelectedSponsoredApp(sApp);
                            setActiveApp('SPONSORED_BIZ');
                          }}
                          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white border border-emerald-200 shadow-xs flex items-center gap-1.5 cursor-pointer hover:bg-emerald-50"
                        >
                          <span className="text-sm">{sApp.icon}</span>
                          <span className="text-[10px] font-black text-slate-800">{sApp.name}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Screen Indicator Dots + Arrow Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-1 pb-2">
                  <button
                    type="button"
                    onClick={() => setHomePageIndex((p) => Math.max(0, p - 1))}
                    disabled={safePage === 0}
                    className="w-6 h-6 rounded-full bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-35 text-slate-700 flex items-center justify-center cursor-pointer disabled:cursor-default transition-opacity"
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
                          pIdx === safePage ? 'w-5 bg-sky-500' : 'w-2 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomePageIndex((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={safePage >= totalPages - 1}
                    className="w-6 h-6 rounded-full bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-35 text-slate-700 flex items-center justify-center cursor-pointer disabled:cursor-default transition-opacity"
                    aria-label="Next app page"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Bottom App Dock (Fixed 4 quick-access apps: Phone, Contact, Network, Bank) */}
              {(() => {
                const dockApps = [
                  { id: 'DIALER' as const, label: 'Phone', bg: 'from-emerald-400 to-green-600', icon: <Phone className="w-5 h-5 text-white" /> },
                  { id: 'CONTACTS' as const, label: 'Contact', bg: 'from-amber-400 to-orange-500', icon: <Users className="w-5 h-5 text-white" /> },
                  { id: 'DATA_SETTINGS' as const, label: 'Network', bg: 'from-cyan-500 to-sky-600', icon: <Signal className="w-5 h-5 text-white" /> },
                  { id: 'BANK' as const, label: 'Bank', bg: 'from-sky-500 to-blue-700', icon: <Building2 className="w-5 h-5 text-white" /> },
                ];
                return (
                  <div className="w-full bg-white/90 border border-slate-200 rounded-3xl px-2 py-2.5 grid grid-cols-4 gap-1 shadow-md shrink-0">
                    {dockApps.map((dockApp) => (
                      <button
                        key={dockApp.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playCoin();
                          if (dockApp.id === 'CONTACTS') setSelectedContactId(null);
                          setActiveApp(dockApp.id);
                        }}
                        className="flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                      >
                        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${dockApp.bg} flex items-center justify-center shadow-sm`}>
                          {dockApp.icon}
                        </div>
                        <span className="text-[10px] font-semibold text-slate-700 truncate">{dockApp.label}</span>
                      </button>
                    ))}
                  </div>
                );
              })()}

              {missingAppPrompt && (() => {
                const missingSpec = APP_MARKET_CATALOG.find((a) => a.id === missingAppPrompt);
                if (!missingSpec) return null;
                return (
                  <div className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-5">
                    <div className="w-full rounded-3xl bg-white border border-sky-200 p-4 text-center space-y-3 shadow-xl">
                      <Store className="w-8 h-8 text-sky-500 mx-auto" />
                      <div className="text-sm font-black text-slate-900">{missingSpec.name} Not Installed</div>
                      <p className="text-xs text-slate-600">
                        Download <strong>{missingSpec.name}</strong> ({formatAppSize(missingSpec.sizeMb)}) from App Market to use it.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setMissingAppPrompt(null)}
                          className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            setMissingAppPrompt(null);
                            setActiveApp('APP_MARKET');
                          }}
                          className="flex-1 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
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

          {/* Gated App Guard (if opened externally before installation) */}
          {(() => {
            const reqMarketId = activeApp !== 'HOME' ? HOME_APP_TO_MARKET_ID[activeApp] : undefined;
            const isBlocked = Boolean(
              reqMarketId && (!downloadedSet.has(reqMarketId) || uninstalledHomeSet.has(activeApp))
            );
            if (!isBlocked || !reqMarketId) return null;
            const spec = APP_MARKET_CATALOG.find((a) => a.id === reqMarketId);
            return (
              <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-sky-100 border border-sky-200 flex items-center justify-center">
                  <Store className="w-7 h-7 text-sky-600" />
                </div>
                <div className="text-sm font-black text-slate-900">
                  {spec?.name || 'App'} Is Not Installed
                </div>
                <p className="text-xs text-slate-600 max-w-[250px]">
                  New phones only come with Phone, Network, Hotspot, Contacts, and App Market. Install {spec?.name || 'this app'} ({formatAppSize(spec?.sizeMb ?? 500)}) in App Market first.
                </p>
                <div className="flex gap-2 w-full max-w-[240px]">
                  <button
                    type="button"
                    onClick={() => setActiveApp('HOME')}
                    className="flex-1 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveApp('APP_MARKET')}
                    className="flex-1 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Open App Market
                  </button>
                </div>
              </div>
            );
          })()}

          {!(
            activeApp !== 'HOME' &&
            HOME_APP_TO_MARKET_ID[activeApp] &&
            (!downloadedSet.has(HOME_APP_TO_MARKET_ID[activeApp]!) || uninstalledHomeSet.has(activeApp))
          ) && (
            <>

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
              <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
                {/* Header */}
                <div className="h-12 border-b border-slate-200 bg-white px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-black text-xs text-sky-700 truncate flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <span>Lagos Spaces</span>
                      </h2>
                      <div className="text-[10px] text-slate-500 truncate">
                        {mpConnected ? 'Connected' : mpConnecting ? 'Connecting...' : 'Offline'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                    <span>Close</span>
                  </button>
                </div>

                {/* Current Place Ribbon */}
                <div className="px-3.5 py-2 bg-sky-50 border-b border-sky-100 flex items-center justify-between gap-2 text-[11px] shrink-0">
                  <div className="flex items-center gap-1.5 text-sky-800 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span className="truncate font-bold">{currentPlace}</span>
                  </div>
                  {mpActiveServerId && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0 whitespace-nowrap tabular-nums">
                      {samePlacePlayers.length} Nearby
                    </span>
                  )}
                </div>

                {scNotice && (
                  <div
                    className={`mx-3.5 mt-2.5 px-3 py-2 rounded-xl border text-[11px] font-medium shrink-0 ${
                      scNotice.kind === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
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
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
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
                          className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] shrink-0 cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {/* Driver & Conductor Co-Op Fare Race Banner */}
                    {onOpenCoopModal && (
                      <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black text-orange-800 leading-tight">
                              Driver + Conductor Co-Op
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              Share 1 Danfo with a friend or AI teammate. First crew to ₦15,000 wins!
                            </div>
                          </div>
                          <Users className="w-5 h-5 text-orange-500 shrink-0" />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playHorn(false);
                            onClose();
                            onOpenCoopModal();
                          }}
                          className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Launch Co-Op Fare Race
                        </button>
                      </div>
                    )}

                    {/* Competition Mode Selector */}
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                          Game Mode
                        </span>
                        <button
                          onClick={() => {
                            setScNotice(null);
                            mpConnect(true);
                            void refreshServers();
                          }}
                          className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCw className={`w-3 h-3 ${mpServersLoading ? 'animate-spin' : ''}`} />
                          <span>Refresh</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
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
                                ? 'bg-sky-500 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Live Servers List */}
                    <div className="space-y-2">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                        Live Servers ({mpServers.length})
                      </div>
                      {mpServers.length === 0 ? (
                        <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500 space-y-2.5">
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
                            className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-[11px] cursor-pointer"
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
                              className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <Server className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                    <span className="text-xs font-bold text-slate-900 truncate">{srv.name}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{srv.route}</div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[10px] text-orange-700 font-bold shrink-0 tabular-nums">
                                  {srv.playerCount}/{srv.maxPlayers}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-1">
                                <span className="text-[10px] text-slate-500 truncate">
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
                                  className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold text-[11px] cursor-pointer shrink-0 whitespace-nowrap"
                                >
                                  {!hasInternetGlobal ? 'No Data' : isFull ? 'Full' : 'Join'}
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
                    <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 truncate">
                          {activeServer?.name || 'Connected Server'}
                        </div>
                        <div className="text-[10px] font-semibold text-emerald-600 tabular-nums">
                          {roomPlayers.length}/{activeServer?.maxPlayers || 12} Drivers · Round #{activeServer?.raceRound || 1}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          leaveServer();
                          setScNotice({ text: 'Disconnected from server.', kind: 'ok' });
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>Leave</span>
                      </button>
                    </div>

                    {/* Tabs */}
                    <div className="px-3 pt-2.5 shrink-0">
                      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
                        <button
                          onClick={() => setScTab('PLAYERS')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'PLAYERS' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Users className="w-3 h-3" />
                          <span>Drivers ({roomPlayers.length})</span>
                        </button>
                        <button
                          onClick={() => setScTab('COMPETE')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'COMPETE' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Trophy className="w-3 h-3" />
                          <span>Compete</span>
                        </button>
                        <button
                          onClick={() => setScTab('CHAT')}
                          className={`py-1.5 rounded-lg cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                            scTab === 'CHAT' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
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
                                    ? 'bg-orange-50 border-orange-200'
                                    : isSamePlace
                                    ? 'bg-emerald-50 border-emerald-200'
                                    : 'bg-white border-slate-200'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-3 h-3 rounded-full border border-slate-300 shrink-0"
                                      style={{ backgroundColor: p.colorHex || '#facc15' }}
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-slate-900 truncate">
                                        {p.name} {isMe ? '(You)' : ''}
                                      </div>
                                      <div className="text-[10px] text-slate-500 truncate">
                                        {p.busId.replace(/_/g, ' ')} · {p.speedKmH} km/h
                                      </div>
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 max-w-[130px] truncate ${
                                      isSamePlace
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {isSamePlace ? 'Nearby' : p.placeName || 'Expressway'}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between text-[10px] text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200 tabular-nums font-medium">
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
                                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Hand className="w-3 h-3 text-orange-500" />
                                      <span>Honk</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        soundEngine.playHorn(true);
                                        sendInteraction(p.playerId, 'CHALLENGE_SPRINT');
                                        setScNotice({ text: `Sent Sprint Duel to ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Swords className="w-3 h-3" />
                                      <span>Sprint</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        sendInteraction(p.playerId, 'CHALLENGE_FARES');
                                        setScNotice({ text: `Challenged ${p.name} to Fare Hustle!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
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
                                      className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>Dash ₦500</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        sendInteraction(p.playerId, 'CHEER');
                                        setScNotice({ text: `Cheered on ${p.name}!`, kind: 'ok' });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-rose-600 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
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
                            <div className="p-2.5 rounded-2xl bg-white border border-slate-200 space-y-1">
                              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                                Recent Activity
                              </div>
                              {mpInteractions.slice(-4).reverse().map((ev) => (
                                <div key={ev.id} className="text-[10.5px] text-slate-600 leading-snug">
                                  <span className="text-orange-600 font-bold">{ev.fromName}</span> →{' '}
                                  <span className="text-sky-600 font-bold">{ev.toName}</span>:{' '}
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
                          <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2">
                            <div className="text-[10px] uppercase text-slate-500 font-bold">
                              Competition Rule
                            </div>
                            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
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
                                      ? 'bg-orange-500 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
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
                              className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              <span>Start Fresh Round</span>
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-[10px] uppercase text-slate-500 font-bold">
                              Live Standings
                            </div>
                            {sortedRoomPlayers.map((p, idx) => {
                              const isMe = p.playerId === mpLocalPlayerId;
                              return (
                                <div
                                  key={p.playerId}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                                    isMe
                                      ? 'bg-orange-50 border-orange-200 text-slate-900'
                                      : 'bg-white border-slate-200 text-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-black text-orange-600 w-5 shrink-0 tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-bold truncate">
                                        {p.name} {isMe ? '(You)' : ''}
                                      </div>
                                      <div className="text-[10px] text-slate-500 truncate">
                                        {p.placeName || 'Expressway'}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0 tabular-nums font-bold">
                                    {(activeServer?.mode || 'RACE') === 'HIGHEST_FARES' ? (
                                      <span className="text-emerald-600">₦{p.faresCollected.toLocaleString()}</span>
                                    ) : (activeServer?.mode || 'RACE') === 'TOTAL_TRIPS' ? (
                                      <span className="text-sky-600">{p.tripsCompleted} trips</span>
                                    ) : (
                                      <span className="text-orange-600">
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
                          <div className="flex-1 min-h-[220px] max-h-[340px] overflow-y-auto space-y-1.5 bg-white border border-slate-200 rounded-2xl p-3 text-[11px]">
                            {mpChatMessages.map((m) => (
                              <div key={m.id} className="leading-snug">
                                <span className={m.isSystem ? 'text-sky-600 font-bold' : 'text-orange-600 font-bold'}>
                                  {m.sender}:{' '}
                                </span>
                                <span className="text-slate-700">{m.text}</span>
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
                              className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                            />
                            <button
                              type="submit"
                              disabled={!hasInternetGlobal}
                              className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold cursor-pointer shrink-0"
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
            <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
              <div className="h-12 border-b border-slate-200 bg-white px-4 flex items-center gap-3 shrink-0">
                <button
                  onClick={() => { setActiveApp('HOME'); setSelectedMessage(null); }}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="font-black text-sm text-slate-900 flex-1">WhatsPap</h2>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setWhatspapTab('INBOX')}
                    className={`px-2 py-1 rounded-lg cursor-pointer ${whatspapTab === 'INBOX' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    Inbox
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWhatspapTab('LIVE');
                      if (!mpConnected && hasInternetGlobal) mpConnect(true);
                    }}
                    className={`px-2 py-1 rounded-lg cursor-pointer ${whatspapTab === 'LIVE' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500'}`}
                  >
                    Live SIM Chat
                  </button>
                </div>
              </div>
              {whatspapTab === 'LIVE' && (
                <div className="flex-1 flex flex-col p-3 gap-2.5 overflow-hidden">
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-emerald-900">
                      <span>Your SIM: {phoneNumber7Digit}</span>
                      <span className={mpConnected ? 'text-emerald-600' : 'text-amber-600'}>
                        {mpConnected ? 'Socket.IO Live' : 'Offline Fallback'}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        maxLength={10}
                        value={simSearchInput}
                        onChange={(e) => setSimSearchInput(e.target.value)}
                        placeholder="Find 7-digit SIM (e.g. 482-9104)"
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const q = simSearchInput.trim();
                          if (!q) return;
                          if (!mpConnected) {
                            setSimLookupStatus(`Offline: queued contact ${q} locally.`);
                            return;
                          }
                          const res = await lookupPlayerByPhone(q);
                          setSimLookupStatus(res?.found ? `Found ${res.player?.name || q} online!` : `SIM ${q} not currently online.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] cursor-pointer"
                      >
                        Ping SIM
                      </button>
                    </div>
                    {simLookupStatus && <div className="text-[10px] text-emerald-800 font-semibold">{simLookupStatus}</div>}
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-1.5 bg-white border border-slate-200 rounded-xl p-2.5">
                    {[...mpChatMessages.map((m) => ({ id: m.id, sender: m.sender, text: m.text, ts: '' })), ...offlineEchoMsgs].length === 0 ? (
                      <div className="text-center text-[11px] text-slate-400 py-8">
                        Send a live message using your SIM ({phoneNumber7Digit}) to chat with online players!
                      </div>
                    ) : (
                      [...mpChatMessages.map((m) => ({ id: m.id, sender: m.sender, text: m.text, ts: '' })), ...offlineEchoMsgs].map((m) => (
                        <div key={m.id} className="p-2 rounded-lg bg-slate-100 text-xs">
                          <div className="font-bold text-[10px] text-emerald-700">{m.sender}</div>
                          <div className="text-slate-800">{m.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <input
                      type="text"
                      value={whatspapInput}
                      onChange={(e) => setWhatspapInput(e.target.value)}
                      placeholder="Type WhatsPap message..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const txt = whatspapInput.trim();
                        if (!txt) return;
                        if (mpConnected) {
                          sendMpChat(`[SIM ${phoneNumber7Digit}] ${txt}`);
                        } else {
                          setOfflineEchoMsgs((prev) => [...prev, { id: `off-${Date.now()}`, sender: `You (${phoneNumber7Digit})`, text: txt, ts: 'Now' }]);
                        }
                        setWhatspapInput('');
                        soundEngine.playCoin();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}

              {whatspapTab === 'INBOX' && (selectedMessage ? (
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <span className="text-2xl">{selectedMessage.avatar}</span>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{selectedMessage.sender}</div>
                      <div className="text-[10.5px] text-slate-500">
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

                  <div className="p-4 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 leading-relaxed shadow-xs">
                    {selectedMessage.fullText}
                  </div>

                  {selectedMessage.actionRequired && selectedMessage.costNaira && (
                    <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-2xl space-y-2">
                      <div className="text-xs font-bold text-orange-800 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                        {selectedMessage.actionRequired === 'DANFO_OFFER'
                          ? `Rustic Danfo Down Payment: ₦${selectedMessage.costNaira.toLocaleString()}`
                          : selectedMessage.actionRequired === 'DANFO_WEEKLY_PAY'
                            ? `Weekly Danfo Installment: ₦${selectedMessage.costNaira.toLocaleString()}`
                            : `Payment Due: ₦${selectedMessage.costNaira.toLocaleString()}`}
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
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                      >
                        {selectedMessage.actionRequired === 'DANFO_OFFER'
                          ? `Accept Danfo Deal (₦${selectedMessage.costNaira.toLocaleString()})`
                          : selectedMessage.actionRequired === 'DANFO_WEEKLY_PAY'
                            ? `Pay Weekly ₦${selectedMessage.costNaira.toLocaleString()}`
                            : `Pay via Bank (₦${selectedMessage.costNaira.toLocaleString()})`}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto divide-y divide-slate-200 bg-white">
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
                        className="w-full p-3.5 text-left flex items-start gap-3 hover:bg-sky-50/60 transition-colors cursor-pointer"
                      >
                        <span className="text-2xl shrink-0">{m.avatar}</span>
                        <div className="flex-1 overflow-hidden">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs truncate ${unread ? 'font-black text-slate-900' : 'font-semibold text-slate-700'}`}>
                              {m.sender}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {m.timestamp} · {daysLeft}d left
                            </span>
                          </div>
                          <p className={`text-xs truncate mt-0.5 ${unread ? 'text-slate-700 font-medium' : 'text-slate-500'}`}>
                            {m.preview}
                          </p>
                        </div>
                        {unread && (
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0 self-center" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: TOW SERVICE (ROADSIDE ASSIST TO NEAREST GAS / MECHANIC) */}
          {/* ======================================================== */}
          {activeApp === 'GIGS' && (() => {
            const completedDegs = new Set(unilagEnrollment?.completedDegrees || []);
            const droneMult = (ownedMjiDroneId || '').includes('Inspire') ? 1.75 : (ownedMjiDroneId || '').includes('Air') ? 1.35 : 1.0;
            const safeDroneBat = Math.max(0, Math.min(100, Math.round(droneBatteryPercent ?? 100)));
            const energyNow = Math.round(gameState.needs?.energy ?? 100);
            const contractGigs: Array<{
              id: string;
              title: string;
              field: string;
              payout: number;
              energyCost: number;
              dataMb: number;
              reqDegree?: UnilagDegreeId;
              reqLabel?: string;
              isDrone?: boolean;
              droneBatCost?: number;
            }> = [
              { id: 'gig-phone-tech', title: 'Express Phone Screen & Battery Swap', field: 'Hardware Tech', payout: gameState.phoneRepairTrained ? 65_000 : 28_000, energyCost: 12, dataMb: 2, reqLabel: gameState.phoneRepairTrained ? 'Certified Bonus Active' : 'Open (2x Pay w/ Phone Training)' },
              { id: 'gig-social-reel', title: 'Lagos Brand Event Photo & Reel', field: 'Media', payout: 45_000, energyCost: 10, dataMb: 4, reqLabel: 'Open Street Gig' },
              { id: 'gig-drone-stream', title: 'Aerial Live Stream (Creator+ Boost)', field: 'Drone Ops', payout: Math.round(45_000 * droneMult), energyCost: 8, dataMb: 5, isDrone: true, droneBatCost: 18, reqLabel: ownedMjiDroneId ? `${ownedMjiDroneId} (${droneMult}x)` : 'Requires MJI Drone' },
              { id: 'gig-drone-survey', title: 'Ikoyi / Lekki 3D Real Estate Survey', field: 'Drone Survey', payout: Math.round(95_000 * droneMult), energyCost: 10, dataMb: 5, isDrone: true, droneBatCost: 25, reqLabel: ownedMjiDroneId ? `${ownedMjiDroneId} (${droneMult}x)` : 'Requires MJI Drone' },
              { id: 'gig-drone-cinema', title: 'VIP Wedding / Concert Aerial Cinema', field: 'Drone Cinema', payout: Math.round(145_000 * droneMult), energyCost: 12, dataMb: 6, isDrone: true, droneBatCost: 35, reqLabel: ownedMjiDroneId ? `${ownedMjiDroneId} (${droneMult}x)` : 'Requires MJI Drone' },
              { id: 'gig-cs-fintech', title: 'Fintech API Security & Patch Audit', field: 'Computer Science', payout: 195_000, energyCost: 16, dataMb: 6, reqDegree: 'COMPUTER_SCIENCE', reqLabel: 'Requires: B.Sc Computer Science (UNILAG)' },
              { id: 'gig-fin-treasury', title: 'Victoria Island Treasury Reconciliation', field: 'Finance', payout: 235_000, energyCost: 16, dataMb: 4, reqDegree: 'FINANCE', reqLabel: 'Requires: B.Sc Finance & Banking (UNILAG)' },
              { id: 'gig-law-maritime', title: 'Maritime Charter & Contract Review', field: 'Law', payout: 310_000, energyCost: 18, dataMb: 4, reqDegree: 'LAW', reqLabel: 'Requires: LL.B Law (UNILAG)' },
              { id: 'gig-med-triage', title: 'Executive Telemedicine & Triage Shift', field: 'Medicine', payout: 365_000, energyCost: 20, dataMb: 5, reqDegree: 'DOCTOR', reqLabel: 'Requires: MBBS Medicine (UNILAG)' },
              { id: 'gig-pilot-charter', title: 'Private Charter Flight Plan & Dispatch', field: 'Aviation', payout: 480_000, energyCost: 20, dataMb: 5, reqDegree: 'PILOT', reqLabel: 'Requires: Commercial Pilot License (UNILAG)' },
            ];
            return (
              <div className="flex-1 overflow-y-auto p-3.5 pt-14 space-y-3 bg-slate-950 text-white">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setActiveApp('HOME')} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <div className="text-sm font-black text-indigo-300">💼 9jaGigs — Contract &amp; Drone Hub</div>
                    <div className="text-[10px] text-slate-400">Freelance, Drone &amp; Degree-Certified Lagos Contracts</div>
                  </div>
                </div>
                <div className="space-y-2">
                  {contractGigs.map((g) => {
                    const missingDegree = Boolean(g.reqDegree && !completedDegs.has(g.reqDegree));
                    const missingDrone = Boolean(g.isDrone && !ownedMjiDroneId);
                    const lowDroneBat = Boolean(g.isDrone && g.droneBatCost && safeDroneBat < g.droneBatCost);
                    const lowEnergy = energyNow < g.energyCost;
                    const locked = missingDegree || missingDrone || lowDroneBat || lowEnergy;
                    return (
                      <div key={g.id} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">{g.title}</div>
                          <div className="text-[9.5px] text-emerald-300 font-bold">Pays ₦{g.payout.toLocaleString()} · -{g.energyCost}⚡ · -{g.dataMb}MB</div>
                          <div className={`text-[9px] truncate ${missingDegree || missingDrone ? 'text-amber-300' : 'text-slate-400'}`}>{g.reqLabel}</div>
                        </div>
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            if (g.isDrone && onCompleteDroneCareerGig) {
                              const r = onCompleteDroneCareerGig(g.id, g.title, g.payout, g.droneBatCost || 20);
                              addFeedMessage(r.msg);
                              return;
                            }
                            const nextBank = (gameState.bankBalanceNaira ?? 0) + g.payout;
                            const nextNeeds = { ...gameState.needs, energy: Math.max(0, (gameState.needs?.energy ?? 100) - g.energyCost) };
                            onUpdateBalances?.(gameState.walletNaira, nextBank, `💼 9jaGigs Payout: +₦${g.payout.toLocaleString()} for ${g.title}!`);
                            setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank, needs: nextNeeds }));
                            onConsumeOnlineData?.(g.dataMb);
                            soundEngine.playCoin();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-400 hover:bg-indigo-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                        >
                          {missingDegree ? 'Edu Req' : missingDrone ? 'Need Drone' : 'Take Gig'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {activeApp === 'MJI_DRONE' && (
            <div className="flex-1 overflow-y-auto p-3.5 pt-14 space-y-3 bg-slate-950 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-black text-cyan-300">🚁 MJI Drone &amp; Solar Store</div>
                  <div className="text-[10px] text-slate-400">Buy an MJI Drone (₦5M+) to unlock Aerial Drone Flight</div>
                </div>
                <button type="button" onClick={() => setActiveApp('HOME')} className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold cursor-pointer">Back</button>
              </div>

              {ownedMjiDroneId && (
                <div className="p-3 rounded-2xl bg-slate-900 border border-cyan-400/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-cyan-300">🎮 {ownedMjiDroneId}</div>
                      <div className="text-[10px] text-slate-400">Battery: <span className={safeDroneBattery <= 20 ? 'text-rose-400 font-black' : 'text-emerald-400 font-black'}>{safeDroneBattery}%</span></div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const res = onChargeDroneBattery?.();
                          if (res) addFeedMessage(res.msg);
                        }}
                        className="px-2 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] cursor-pointer"
                      >
                        🔌 Charge
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (safeDroneBattery <= 0) {
                            addFeedMessage('🪫 Drone battery is 0%! Tap 🔌 Charge first.');
                            return;
                          }
                          setDroneFlying(false);
                          onLaunchMjiDrone?.();
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-lg font-black text-[10px] cursor-pointer bg-cyan-400 hover:bg-cyan-300 text-slate-950"
                      >
                        🚁 Take Off
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className={'h-full transition-all ' + (safeDroneBattery <= 20 ? 'bg-rose-500' : 'bg-emerald-400')} style={{ width: safeDroneBattery + '%' }} />
                  </div>
                  {droneFlying && (
                    <div className="space-y-2">
                      <div className="relative h-28 rounded-xl bg-gradient-to-b from-sky-950 via-slate-900 to-emerald-950 border border-cyan-400/30 overflow-hidden flex flex-col items-center justify-center">
                        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:12px_12px]" />
                        <div className="relative z-10 text-center space-y-0.5">
                          <div className="text-[10px] font-mono text-cyan-300 font-black">LIVE AERIAL FEED · {dronePos.z >= 5400 ? 'LAGOS ISLAND' : dronePos.z >= 1980 ? '3RD MAINLAND BRIDGE' : 'MAINLAND IKEJA'}</div>
                          <div className="text-[11px] font-mono text-white">ALT: {dronePos.y}m · X: {dronePos.x}m · Z: {dronePos.z}m</div>
                          <div className="text-[9px] text-emerald-300">📡 Signal Locked · HD 4K Stream</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-black">
                        {[
                          { label: '▲ Ascend', inp: { up: 1 } },
                          { label: '↑ Fwd', inp: { forward: 1 } },
                          { label: '▼ Descend', inp: { up: -1 } },
                          { label: '↺ Left', inp: { yawRate: 1 } },
                          { label: '↓ Back', inp: { forward: -1 } },
                          { label: '↻ Right', inp: { yawRate: -1 } },
                        ].map((b) => (
                          <button
                            key={b.label}
                            type="button"
                            onPointerDown={() => window.dispatchEvent(new CustomEvent('lagos-mji-drone-input', { detail: b.inp }))}
                            onPointerUp={() => window.dispatchEvent(new CustomEvent('lagos-mji-drone-input', { detail: { forward: 0, right: 0, up: 0, yawRate: 0 } }))}
                            onPointerLeave={() => window.dispatchEvent(new CustomEvent('lagos-mji-drone-input', { detail: { forward: 0, right: 0, up: 0, yawRate: 0 } }))}
                            className="py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/30 active:bg-cyan-400 active:text-slate-950 cursor-pointer select-none"
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                {[
                  { id: 'MJI Mini 4K', price: 7_500_000, desc: '24m/s · 95m Max Alt · Standard Battery (1.0x Gig Pay)' },
                  { id: 'MJI Air 3S', price: 14_000_000, desc: '36m/s · 145m Max Alt · +45% Battery Life (1.35x Gig Pay)' },
                  { id: 'MJI Inspire Pro', price: 25_000_000, desc: '52m/s · 220m Max Alt · 2.2x Endurance (1.75x Gig Pay)' },
                ].map((d) => {
                  const owned = ownedMjiDroneId === d.id;
                  return (
                    <div key={d.id} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-white">{d.id}</div>
                        <div className="text-[10px] text-slate-400">{d.desc}</div>
                      </div>
                      <button
                        type="button"
                        disabled={owned}
                        onClick={() => {
                          const res = onBuyMjiDrone?.(d.id, d.price);
                          if (res) addFeedMessage(res.msg);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black shrink-0 cursor-pointer ${owned ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-400 text-slate-950'}`}
                      >
                        {owned ? 'Owned' : `₦${(d.price / 1_000_000).toFixed(1)}M`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="text-xs font-black text-amber-300">☀️ EV / Solar Car Portable Charging Gear</div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">Portable Solar Panel (with Pole)</div>
                    <div className="text-[10px] text-slate-400">Drop on floor to charge EV/Solar cars in DAYTIME</div>
                  </div>
                  <button
                    type="button"
                    disabled={hasPortableSolarPanel}
                    onClick={() => {
                      const res = onBuyPortableSolarGear?.('PANEL');
                      if (res) addFeedMessage(res.msg);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black shrink-0 cursor-pointer ${hasPortableSolarPanel ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-400 text-slate-950'}`}
                  >
                    {hasPortableSolarPanel ? 'Owned' : '₦450k'}
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">Portable Solar Generator (4 Charges)</div>
                    <div className="text-[10px] text-slate-400">Charge at home, store in boot, charges car 4x at NIGHT ({portableSolarGenCharges}/4)</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = hasPortableSolarGen ? onRechargePortableSolarGenAtHome?.() : onBuyPortableSolarGear?.('GEN');
                      if (res) addFeedMessage(res.msg);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-400 text-slate-950 text-[10px] font-black shrink-0 cursor-pointer"
                  >
                    {hasPortableSolarGen ? 'Recharge (4/4)' : '₦1.25M'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeApp === 'TOW' && (() => {
            const curZ = currentDistanceMeters ?? gameState.distanceTraveledMeters ?? 0;
            const gasTargets = DEFAULT_GAS_STATIONS.map((st) => ({ name: st.name, z: st.distanceMarkerMeters }));
            const mechTargets = WORLD_MECHANIC_COMPOUNDS.map((m) => ({ name: m.name, z: m.z }));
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
              <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-slate-200 bg-white px-4 flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h2 className="font-black text-sm text-orange-600">Roadside Tow</h2>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {/* Vehicle Status */}
                  <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{gameState.bus.name}</span>
                      <span className="text-slate-500 tabular-nums">{Math.round(curZ)}m Marker</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">Fuel Level</div>
                        <div className={`font-black text-sm tabular-nums ${gameState.bus.fuelPercent <= 15 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {Math.round(gameState.bus.fuelPercent)}%
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">Body Health</div>
                        <div className={`font-black text-sm tabular-nums ${gameState.bus.durability <= 30 ? 'text-rose-600' : 'text-sky-600'}`}>
                          {Math.round(gameState.bus.durability)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Destination Selector */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Where should we tow your ride?
                    </div>

                    <button
                      onClick={() => setSelectedTowDest('GAS')}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        selectedTowDest === 'GAS'
                          ? 'bg-emerald-50 border-emerald-400 text-slate-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                          <Fuel className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Nearest Petrol Station</div>
                          <div className="text-[11px] text-slate-500">{nearestGas.name}</div>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-xs font-black text-emerald-600">{gasDist}m</div>
                        <div className="text-[10px] text-slate-500">₦{Math.min(5500, 1500 + gasDist * 3).toLocaleString()}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedTowDest('MECHANIC')}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        selectedTowDest === 'MECHANIC'
                          ? 'bg-orange-50 border-orange-400 text-slate-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Nearest Mechanic Yard</div>
                          <div className="text-[11px] text-slate-500">{nearestMech.name}</div>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-xs font-black text-orange-600">{mechDist}m</div>
                        <div className="text-[10px] text-slate-500">₦{Math.min(5500, 1500 + mechDist * 3).toLocaleString()}</div>
                      </div>
                    </button>
                  </div>

                  {/* Fee & Confirm */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Distance to {chosenTarget.name}</span>
                      <span className="font-bold text-slate-900 tabular-nums">{chosenDist}m</span>
                    </div>
                    <div className="flex items-center justify-between text-sm border-t border-slate-200 pt-2">
                      <span className="font-bold text-slate-700">Flatbed Tow Fee</span>
                      <span className="font-black text-orange-600 tabular-nums">₦{towFee.toLocaleString()}</span>
                    </div>

                    {!onRequestTow && (
                      <p className="text-[11px] text-orange-600">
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
                      className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer transition"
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
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-sm text-slate-900">Eko Trust Bank</h2>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                {!hasInternetGlobal && (
                  <NoDataPromptBanner
                    title="No Data — Eko Trust Bank Offline (1.0 MB/action)"
                    onTopUp={() => setActiveApp('DATA_SETTINGS')}
                  />
                )}

                <div className="p-4 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-2xl text-white shadow-sm space-y-2.5">
                  <div>
                    <div className="text-[11px] font-semibold text-white/85">
                      Digital Bank Balance
                    </div>
                    <div className="text-2xl font-black tabular-nums">
                      ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs">
                    <span className="text-white/90">Pocket Cash</span>
                    <span className="font-bold tabular-nums">
                      ₦{gameState.walletNaira.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-white/95 leading-snug bg-white/15 px-3 py-1.5 rounded-xl">
                    Deposit or withdraw cash in person at roadside POS booths or the Bank Hall.
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                  <button
                    onClick={() => setBankTab('OVERVIEW')}
                    className={`py-1.5 rounded-lg cursor-pointer transition ${
                      bankTab === 'OVERVIEW' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Bills &amp; Feed
                  </button>
                  <button
                    onClick={() => setBankTab('TRANSFER')}
                    className={`py-1.5 rounded-lg cursor-pointer transition ${
                      bankTab === 'TRANSFER' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Transfer
                  </button>
                </div>

                {bankTab === 'TRANSFER' && (
                  <div className="space-y-3 bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-sky-600" />
                      <span>Send Bank Transfer</span>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-500">Recipient</label>
                      <div className="flex items-center justify-between gap-2 pb-1">
                        <select
                          value={activeBankId}
                          onChange={(e) => setActiveBankId(e.target.value)}
                          className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800"
                        >
                          {LAGOS_BANK_PROFILES.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name} (₦{b.transferFeeNaira} fee · {b.savingsAprPct}% APR)
                            </option>
                          ))}
                        </select>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${bankStandingLocal === 'CLEAN' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                          {bankStandingLocal}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Landlord (Chief Adeyemi)',
                          'Ladipo Mechanic (Bros Kayode)',
                          'SunGrid Solar Tech',
                          'IronForge Gym Lagos',
                          'Barrister Femi (Legal Retainer)',
                          'Conductor Rasaki',
                        ].map((person) => (
                          <button
                            key={person}
                            onClick={() => setTransferRecipient(person)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer border transition ${
                              transferRecipient === person
                                ? 'bg-sky-500 border-sky-500 text-white font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {person}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-500">Amount (₦)</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[500, 1000, 2000, 5000].map((amt) => (
                          <button
                            key={amt}
                            onClick={() => setTransferAmount(amt)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border tabular-nums ${
                              transferAmount === amt
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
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
                        className="w-full mt-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs tabular-nums outline-none focus:border-sky-400"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        maxLength={40}
                        value={transferMemo}
                        onChange={(e) => setTransferMemo(e.target.value)}
                        placeholder="Memo / Narration (40 chars)"
                        className="col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs outline-none focus:border-sky-400"
                      />
                      <input
                        type="password"
                        maxLength={4}
                        value={transferPin}
                        onChange={(e) => setTransferPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="PIN"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs text-center font-mono tracking-widest outline-none focus:border-sky-400"
                      />
                    </div>

                    {lastNibssReceipt && (
                      <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[10px] font-mono text-emerald-800">
                        ✓ Receipt: {lastNibssReceipt}
                      </div>
                    )}

                    <button
                      onClick={handleRecipientTransfer}
                      disabled={!hasInternetGlobal || isBatteryLow || (gameState.bankBalanceNaira || 0) < transferAmount || transferAmount < 100}
                      className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl cursor-pointer transition"
                    >
                      {!hasInternetGlobal
                        ? 'No Data — Top Up Bundle'
                        : isBatteryLow
                          ? 'Low Battery (<=5%): Charge Phone'
                          : `Send ₦${(transferAmount || 0).toLocaleString()}`}
                    </button>
                  </div>
                )}



                {bankTab === 'OVERVIEW' && (
                  <div className="space-y-2.5">
                    {danfoLoanState && (danfoLoanState.unlocked || danfoLoanState.accepted) && (
                      <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-xs text-orange-800">
                            🚌 Rustic Danfo Plan (₦7M)
                          </div>
                          <span className="text-[11px] font-bold text-orange-700 tabular-nums">
                            {danfoLoanState.paidOff
                              ? 'Paid in Full'
                              : danfoLoanState.accepted
                                ? `Bal: ₦${danfoLoanState.balanceNaira.toLocaleString()}`
                                : '₦200k Down'}
                          </span>
                        </div>
                        {!danfoLoanState.accepted ? (
                          <button
                            onClick={() => onAcceptDanfoOffer?.()}
                            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                          >
                            Accept Danfo Bus (₦200,000 Down)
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
                              <div className="text-[11px] text-orange-700">
                                Weekly min: ₦50,000 · Due: {formatGameDate(danfoLoanState.nextPayDay, 'short')} (Today: {formatGameDate(danfoLoanState.currentDay, 'short')})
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
                                    className={`py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                                      clampedCustom === preset.val
                                        ? 'bg-orange-500 border-orange-500 text-white'
                                        : 'bg-white border-orange-200 text-slate-700 hover:border-orange-300'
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
                                  className="w-28 px-2.5 py-1.5 rounded-xl bg-white border border-orange-200 text-slate-900 text-xs tabular-nums"
                                />
                                <button
                                  type="button"
                                  disabled={bankBal < clampedCustom}
                                  onClick={() => payFromBank(clampedCustom)}
                                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] rounded-xl cursor-pointer truncate px-2 tabular-nums"
                                >
                                  Pay ₦{clampedCustom.toLocaleString()}
                                </button>
                              </div>
                            </div>
                          );
                        })() : null}
                      </div>
                    )}

                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Bills &amp; Power Feeder
                    </div>

                    <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-2.5 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span>Band {activePowerBand} · {computedPowerSummary.powerSourceLabel}</span>
                        </div>
                        <span className="text-[11px] text-slate-600 font-bold shrink-0 tabular-nums">
                          {computedPowerSummary.totalDailyUnits} kWh/d
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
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
                              className={`py-1.5 px-1 rounded-xl border text-center transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-orange-500 text-white border-orange-500 font-bold'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300'
                              }`}
                            >
                              <div className="text-[10px] font-bold">Band {bId}</div>
                              <div className="text-[9px] opacity-85">₦{cfg.tariffPerUnitNaira}/u</div>
                              <div className="text-[9px] opacity-75">{cfg.dailyHours}h/d</div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-[10px] text-slate-500 flex flex-wrap items-center justify-between gap-1 pt-1.5 border-t border-slate-100">
                        <span>
                          Home {computedPowerSummary.baseHomeUnits}u + Items {computedPowerSummary.applianceUnits}u
                          {computedPowerSummary.evChargingUnits > 0 ? ` + EV ${computedPowerSummary.evChargingUnits}u` : ''}
                        </span>
                        <span className={computedPowerSummary.solarPoweredNow ? 'text-emerald-600 font-bold' : 'text-orange-600 font-bold'}>
                          {computedPowerSummary.solarPoweredNow
                            ? `☀️ Solar -${computedPowerSummary.solarCoveragePercent}% → ₦${computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}/mo`
                            : `Est. ₦${computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}/mo`}
                        </span>
                      </div>
                    </div>

                    {(() => {
                      const nepaDue = Math.max(0, gameState.nepaBillDue ?? 0);
                      const nepaCut = Boolean(gameState.nepaDisconnected);
                      const nepaMonths = Math.max(0, gameState.nepaUnpaidMonths ?? (nepaDue > 0 ? 1 : 0));
                      const reconnectFee = nepaCut ? Math.max(5000, gameState.nepaReconnectFeeDue ?? 5000) : 0;
                      const nepaTotal = nepaDue + reconnectFee;
                      const nextNepaDay = gameState.nextNepaDueDay || ((gameState.dayNumber || 1) + 30);
                      const canPayNepa = nepaTotal > 0 && (gameState.bankBalanceNaira || 0) >= nepaTotal;
                      return (
                        <div className={`p-3 bg-white border rounded-2xl flex items-center justify-between gap-2 shadow-xs ${nepaCut ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'}`}>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                              <Zap className={`w-3.5 h-3.5 shrink-0 ${nepaCut ? 'text-rose-500' : 'text-orange-500'}`} />
                              <span className="truncate">
                                {nepaCut ? 'EKEDC / NEPA (Light Cut!)' : `EKEDC / NEPA (Band ${activePowerBand})`}
                              </span>
                            </div>
                            <div className={`text-[11px] truncate ${nepaCut ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                              {nepaCut
                                ? `${nepaMonths} mos owed (₦${nepaDue.toLocaleString()}) + ₦${reconnectFee.toLocaleString()} reconnect`
                                : nepaDue > 0
                                  ? `Due ${formatGameDate(nextNepaDay, 'short')}`
                                  : `Paid · Next ${formatGameDate(nextNepaDay, 'short')}`}
                            </div>
                          </div>
                          <button
                            disabled={nepaTotal <= 0 || !canPayNepa}
                            onClick={() => handlePayBill('NEPA', nepaTotal)}
                            className={`px-3 py-1.5 font-bold text-xs rounded-xl shrink-0 tabular-nums cursor-pointer ${
                              nepaTotal <= 0
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 cursor-default'
                                : canPayNepa
                                ? nepaCut
                                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                                  : 'bg-orange-500 hover:bg-orange-600 text-white'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {nepaTotal <= 0 ? 'Paid ✓' : `${nepaCut ? 'Reconnect' : 'Pay'} ₦${nepaTotal.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })()}

                    {(() => {
                      const rentDue = Math.max(0, gameState.rentDue ?? 0);
                      const nextRentDay = gameState.nextRentDueDay || ((gameState.dayNumber || 1) + 30);
                      const interestTotal = Math.max(0, gameState.rentInterestTotalNaira || 0);
                      const isOverdue = rentDue > 0 && (gameState.dayNumber || 1) > nextRentDay;
                      const canPayRent = rentDue > 0 && (gameState.bankBalanceNaira || 0) >= rentDue;
                      return (
                        <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-2 shadow-xs">
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                              <Home className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="truncate">{gameState.house.title} Rent</span>
                            </div>
                            <div className={`text-[11px] truncate ${isOverdue || interestTotal > 0 ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                              {rentDue > 0
                                ? isOverdue || interestTotal > 0
                                  ? `Overdue (Due ${formatGameDate(nextRentDay, 'short')}) · +₦${interestTotal.toLocaleString()}`
                                  : `Due ${formatGameDate(nextRentDay, 'short')}`
                                : `Paid · Next ${formatGameDate(nextRentDay, 'short')}`}
                            </div>
                          </div>
                          <button
                            disabled={rentDue <= 0 || !canPayRent}
                            onClick={() => handlePayBill('RENT', rentDue)}
                            className={`px-3 py-1.5 font-bold text-xs rounded-xl shrink-0 tabular-nums cursor-pointer ${
                              rentDue <= 0
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 cursor-default'
                                : canPayRent
                                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {rentDue <= 0 ? 'Paid ✓' : `Pay ₦${rentDue.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })()}

                    <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-2 shadow-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span className="truncate">Park Union Levy</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Third Mainland pass · ₦3,500
                        </div>
                      </div>
                      <button
                        disabled={(gameState.bankBalanceNaira || 0) < 3500}
                        onClick={() => handlePayBill('LEVY', 3500)}
                        className="px-3 py-1.5 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl shrink-0 tabular-nums cursor-pointer"
                      >
                        Pay ₦3,500
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Recent Activity
                    </div>
                    {(() => {
                      const curDay = gameState.dayNumber || 1;
                      const ticketPaid = Boolean(
                        gameState.dailyTicketPaid &&
                          (gameState.dailyTicketPaidDay ?? curDay) === curDay
                      );
                      return (
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                            ticketPaid
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-orange-50 border-orange-200 text-orange-700'
                          }`}
                        >
                          {ticketPaid ? 'Ticket: Paid' : 'Ticket: Unpaid'}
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
                        className="px-3 py-2 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-slate-900 font-medium truncate">{log.title}</div>
                          <div className="text-[10px] text-slate-400">{log.time}</div>
                        </div>
                        {log.amount > 0 && (
                          <span
                            className={`shrink-0 tabular-nums font-bold ${
                              log.kind === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'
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
          {activeApp === 'KUMIA' && (
            <div className="flex-1 bg-amber-50/60 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-amber-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-amber-100 hover:bg-amber-200 flex items-center justify-center text-amber-900 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="font-bold text-sm text-amber-700">Kumia Electronics</h2>
                  <span className="text-[10px] text-slate-500">
                    +45% markup · Flat ₦15,000 delivery/order · Cheaper at Alaba Market
                  </span>
                </div>
              </div>
              <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5">
                <div className="p-3 rounded-2xl bg-amber-100 border border-amber-300 text-[10.5px] text-amber-950">
                  Order home electronics &amp; gadgets delivered straight home. Drive to <strong>Alaba International Market</strong> for cheaper wholesale prices!
                </div>
                {kumiaFeedback && <div className="text-[11px] font-bold text-emerald-700 text-center">{kumiaFeedback}</div>}
                {ELECTRONICS_CATALOG.map((el) => {
                  const kumiaPrice = Math.round((el.priceNaira * KUMIA_MARKUP_MULT) / 500) * 500;
                  const totalDue = kumiaPrice + KUMIA_DELIVERY_FEE_NAIRA;
                  const alreadyOwned = ownedFurniture.includes(el.id);
                  const inAlabaTrunk = alabaHomeElectronicsCargo.includes(el.id);
                  const bankBal = gameState.bankBalanceNaira || 0;
                  const walletBal = gameState.walletNaira || 0;
                  const payMethod: 'BANK' | 'WALLET' = bankBal >= totalDue ? 'BANK' : 'WALLET';
                  const canAfford = bankBal >= totalDue || walletBal >= totalDue;
                  return (
                    <div key={el.id} className="p-2.5 bg-white border border-amber-200 rounded-xl flex items-center justify-between gap-2 shadow-xs">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{el.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{el.perk}</div>
                        <div className="text-[10.5px] font-mono font-bold text-amber-700">
                          ₦{kumiaPrice.toLocaleString()} + ₦15k ship = ₦{totalDue.toLocaleString()}
                        </div>
                      </div>
                      {alreadyOwned ? (
                        <span className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-[10px] shrink-0">
                          Owned
                        </span>
                      ) : inAlabaTrunk ? (
                        <span className="px-2 py-1.5 rounded-lg bg-indigo-100 text-indigo-800 font-black text-[9.5px] shrink-0">
                          In Trunk
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            if (onOrderKumiaElectronic) {
                              const res = onOrderKumiaElectronic(el.id, payMethod);
                              setKumiaFeedback(res.msg);
                              return;
                            }
                            setKumiaFeedback('⚠️ Kumia delivery service unavailable right now.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                        >
                          Order
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* APP 3: CHOWDECK (LAGOS FOOD TAKEOUT) */}
          {/* ======================================================== */}
          {activeApp === 'CHOWDECK' && (
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="font-bold text-sm text-orange-600">ChowRun Lagos</h2>
                  <span className="text-[10px] text-slate-500">
                    Flat ₦6,000 delivery/order · Food, Groceries & Pharmacy · Oshodi Market is cheaper!
                  </span>
                </div>
              </div>

              <div className="px-3.5 pt-2.5 pb-1 bg-white border-b border-slate-100 flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setChowTab('ORDER')}
                  className={`flex-1 py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${chowTab === 'ORDER' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  🍔 Order Food &amp; Meds
                </button>
                <button
                  type="button"
                  onClick={() => setChowTab('RIDER')}
                  className={`flex-1 py-1.5 rounded-xl text-[10.5px] font-black cursor-pointer ${chowTab === 'RIDER' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  🚲 Rider
                </button>
                <button
                  type="button"
                  onClick={() => setChowTab('VENDOR')}
                  className={`flex-1 py-1.5 rounded-xl text-[10.5px] font-black cursor-pointer ${chowTab === 'VENDOR' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  🏪 Vendor (20%)
                </button>
              </div>
              {chowTab === 'VENDOR' ? (
                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  {(() => {
                    const ownedFurn = ((gameState as any).ownedFurnitureIds || []) as string[];
                    const hasFreezer = ownedFurn.includes('chest_freezer') || ownedFurn.includes('subzero_smart_fridge') || ownedFurn.includes('super_double_door_fridge_freezer');
                    const hasBlender = ownedFurn.includes('elec_commercial_blender');
                    const hasJuicer = ownedFurn.includes('elec_coldpress_juicer');
                    const meetsThreshold = (gameState.bankBalanceNaira || 0) >= 150000 || vendorWeeklyOrders > 0;
                    const saveListings = (next: typeof vendorListings) => {
                      setVendorListings(next);
                      try { localStorage.setItem('danfo_chow_vendor_listings', JSON.stringify(next)); } catch {}
                    };
                    return (
                      <>
                        <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                          <div className="text-xs font-black text-purple-900">ChowRun Vendor Kitchen · 20% Commission</div>
                          <div className="text-[10.5px] text-purple-800">
                            Threshold: ₦150k Bank + Deep Freezer. Cook big pots, blend smoothies, press fresh juices &amp; store in freezer to sell. Baseline: <strong>≥15 random orders/week</strong> (you keep <strong>80%</strong>).
                          </div>
                          <div className="text-[10px] text-purple-900/90 pt-0.5">
                            Storage: <strong>Fridge 50</strong> · <strong>Freezer 100</strong> (Cooked 14d / Raw 90d) · <strong>Double-Door 200</strong> (50+150, ₦3.7M). Warm frozen meals in Microwave!
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono">
                            <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">🥡 Packs: {takeawayPacks}</span>
                            <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">🍼 Bottles: {drinkBottles}</span>
                            <span className={`px-1.5 py-0.5 rounded ${hasFreezer ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>{hasFreezer ? '✅ Freezer' : '🔒 Need Freezer'}</span>
                            <span className={`px-1.5 py-0.5 rounded ${hasBlender ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{hasBlender ? '✅ Blender' : 'Optional: Blender'}</span>
                            <span className={`px-1.5 py-0.5 rounded ${hasJuicer ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{hasJuicer ? '✅ Juicer' : 'Optional: Juicer'}</span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">Orders this wk: {vendorWeeklyOrders}/15+</span>
                          </div>
                        </div>

                        <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2">
                          <div className="text-xs font-black text-slate-800">Cook / Prep &amp; List Item (From Ingredients)</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setGameState((prev) => ({ ...prev, bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - (2500)) }));
                                const next = takeawayPacks + 10;
                                setTakeawayPacks(next);
                                try { localStorage.setItem('danfo_takeaway_packs', String(next)); } catch {}
                                setVendorFeedback('Bought 10 Takeaway Food Packs (-₦2,500).');
                              }}
                              className="py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] cursor-pointer"
                            >
                              + Buy 10 Packs (₦2,500)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setGameState((prev) => ({ ...prev, bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - (1800)) }));
                                const next = drinkBottles + 10;
                                setDrinkBottles(next);
                                try { localStorage.setItem('danfo_drink_bottles', String(next)); } catch {}
                                setVendorFeedback('Bought 10 Empty Drink Bottles (-₦1,800).');
                              }}
                              className="py-1.5 px-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[10px] cursor-pointer"
                            >
                              + Buy 10 Bottles (₦1,800)
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={vendorPrepKind}
                              onChange={(e) => setVendorPrepKind(e.target.value as any)}
                              className="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                            >
                              <option value="POT_FOOD">🍲 Big Pot of Food (10 portions)</option>
                              <option value="SMOOTHIE">🥤 Smoothie (Needs Blender)</option>
                              <option value="JUICE">🧃 Fresh Juice (Needs Juicer)</option>
                              <option value="DRINK_SNACK">🍿 Drinks / Snacks Pack</option>
                            </select>
                            <input
                              type="number"
                              min={500}
                              step={500}
                              value={vendorPrepPrice}
                              onChange={(e) => setVendorPrepPrice(Math.max(500, Number(e.target.value) || 500))}
                              className="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-mono"
                              placeholder="Listing ₦"
                            />
                          </div>
                          <input
                            type="text"
                            value={vendorPrepName}
                            onChange={(e) => setVendorPrepName(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                            placeholder="Dish / drink name"
                          />
                          <button
                            type="button"
                            disabled={!meetsThreshold && !hasFreezer}
                            onClick={() => {
                              if (vendorPrepKind === 'SMOOTHIE' && !hasBlender) { setVendorFeedback('Buy the Commercial Blender in Home Furniture to make smoothies!'); return; }
                              if (vendorPrepKind === 'JUICE' && !hasJuicer) { setVendorFeedback('Buy the Cold-Press Juicer in Home Furniture to press fresh juice!'); return; }
                              if (vendorPrepKind === 'POT_FOOD' && takeawayPacks < 10) { setVendorFeedback('Need 10 Takeaway Packs! Tap "+ Buy 10 Packs" above.'); return; }
                              if ((vendorPrepKind === 'SMOOTHIE' || vendorPrepKind === 'JUICE' || vendorPrepKind === 'DRINK_SNACK') && drinkBottles < 6) { setVendorFeedback('Need 6 Empty Drink Bottles! Tap "+ Buy 10 Bottles" above.'); return; }
                              if (vendorPrepKind === 'POT_FOOD') { const nextP = takeawayPacks - 10; setTakeawayPacks(nextP); try { localStorage.setItem('danfo_takeaway_packs', String(nextP)); } catch {} }
                              else { const nextB = drinkBottles - 6; setDrinkBottles(nextB); try { localStorage.setItem('danfo_drink_bottles', String(nextB)); } catch {} }
                              const ingCost = vendorPrepKind === 'POT_FOOD' ? 12000 : 4500;
                              setGameState((prev) => ({ ...prev, bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - (ingCost)) }));
                              const next = [
                                ...vendorListings,
                                {
                                  id: `vl-${Date.now()}`,
                                  name: vendorPrepName || 'Homemade Dish',
                                  kind: vendorPrepKind,
                                  price: vendorPrepPrice,
                                  stock: vendorPrepKind === 'POT_FOOD' ? 10 : 6,
                                  avgRating: 0,
                                  reviewCount: 0,
                                },
                              ];
                              saveListings(next);
                              setVendorFeedback(`✅ Bought ingredients (-₦${ingCost.toLocaleString()}) & stored "${vendorPrepName}" in freezer! Listed at ₦${vendorPrepPrice.toLocaleString()} (you earn ₦${Math.round(vendorPrepPrice * 0.8).toLocaleString()} after 20% fee).`);
                            }}
                            className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-300 text-white font-black text-xs cursor-pointer"
                          >
                            Prep Ingredients &amp; List on ChowRun (Net ₦{Math.round(vendorPrepPrice * 0.8).toLocaleString()})
                          </button>
                        </div>

                        <div className="space-y-2">
                          {vendorListings.map((item) => (
                            <div key={item.id} className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">{item.name}</div>
                                <div className="text-[10px] text-slate-500 font-mono">
                                  ₦{item.price.toLocaleString()} · Stock: {item.stock} · {item.reviewCount > 0 ? `⭐ ${item.avgRating.toFixed(1)} (${item.reviewCount})` : 'No reviews yet'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={item.stock <= 0}
                                onClick={() => {
                                  const netPay = Math.round(item.price * 0.8);
                                  const fee = item.price - netPay;
                                  setGameState((prev) => ({ ...prev, bankBalanceNaira: (prev.bankBalanceNaira || 0) + (netPay) }));
                                  setVendorWeeklyOrders((w) => w + 1);
                                  const stars = Math.random() < 0.72 ? 5 : Math.random() < 0.7 ? 4 : 3;
                                  const quotes = [
                                    'Hot, fresh & generous portion! Ordering again.',
                                    'Clean packaging straight from the freezer — tasted homemade!',
                                    'Sweet blend! Way better than store-bought.',
                                    'Good taste, delivery took a bit but worth it.',
                                  ];
                                  const comment = quotes[Math.floor(Math.random() * quotes.length)];
                                  setVendorReviews((r) => [{ dish: item.name, stars, comment }, ...r].slice(0, 6));
                                  const next = vendorListings.map((l) => {
                                    if (l.id !== item.id) return l;
                                    const rc = l.reviewCount + 1;
                                    const avg = (l.avgRating * l.reviewCount + stars) / rc;
                                    return { ...l, stock: l.stock - 1, reviewCount: rc, avgRating: avg };
                                  });
                                  saveListings(next);
                                  setVendorFeedback(`🛒 Random ChowRun Order Sold! Earned ₦${netPay.toLocaleString()} (ChowRun took 20%: ₦${fee.toLocaleString()}).`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 text-white font-black text-[10px] shrink-0 cursor-pointer"
                              >
                                Fill Order
                              </button>
                            </div>
                          ))}
                        </div>

                        {vendorReviews.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                            <div className="text-[11px] font-black text-amber-900">Customer Food Reviews</div>
                            {vendorReviews.map((rv, idx) => (
                              <div key={idx} className="text-[10.5px] text-amber-950">
                                <strong>{rv.dish}</strong> · {'⭐'.repeat(rv.stars)} — &ldquo;{rv.comment}&rdquo;
                              </div>
                            ))}
                          </div>
                        )}
                        {vendorFeedback && <div className="text-[10.5px] font-bold text-purple-800 text-center">{vendorFeedback}</div>}
                      </>
                    );
                  })()}
                </div>
              ) : chowTab === 'RIDER' ? (
                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                    <div className="text-xs font-black text-emerald-800">ChowRun Rider Mode · Pedal-Assist E-Bike</div>
                    <div className="text-[11px] text-emerald-700">
                      Issued: <strong>Electric Bicycle (Pedal Assist)</strong>, <strong>Insulated Bag</strong> &amp; <strong>ChowRun Uniform</strong>. Pick up from local restaurants and drop off within <strong>≤7 bus stops</strong> (₦900–₦1,800/run).
                    </div>
                  </div>
                  {!chowRiderActive ? (
                    <button
                      type="button"
                      onClick={() => {
                        setChowRiderActive(true);
                        const rests = ['The Place Bukka', 'Mega Chicken', 'Glover Court Suya', 'Kilimanjaro Grill', 'Iya Moria Spot'];
                        const stops = ['Local Junction', 'Allen Roundabout', 'Maryland Plaza', 'Oshodi Underbridge', 'Yaba Right', 'Lekki Phase 1', 'Admiralty Gate'];
                        const stopsAway = Math.floor(Math.random() * 7) + 1;
                        const fareNaira = 900 + Math.round(((stopsAway - 1) / 6) * 900);
                        setChowRiderJob({
                          restaurant: rests[Math.floor(Math.random() * rests.length)],
                          dropStop: stops[Math.floor(Math.random() * stops.length)],
                          stopsAway,
                          fareNaira,
                          pickedUp: false,
                        });
                        setChowRiderFeedback('Uniform, Bag & E-Bike issued! Head to pickup restaurant.');
                      }}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer"
                    >
                      Start ChowRun Shift (Get E-Bike + Bag + Uniform)
                    </button>
                  ) : chowRiderJob ? (
                    <div className="p-3.5 rounded-2xl bg-white border border-emerald-300 space-y-2.5 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className="text-slate-900">Active Run ({chowRiderJob.stopsAway} stops away)</span>
                        <span className="text-emerald-600">₦{chowRiderJob.fareNaira.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        <div><strong>Pickup:</strong> {chowRiderJob.restaurant}</div>
                        <div><strong>Drop-off NPC:</strong> {chowRiderJob.dropStop} (≤7 bus stops)</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!chowRiderJob.pickedUp) {
                            setChowRiderJob({ ...chowRiderJob, pickedUp: true });
                            setChowRiderFeedback('Order packed in insulated bag! Deliver to customer.');
                          } else {
                            const earned = chowRiderJob.fareNaira;
                            setGameState((prev) => ({ ...prev, bankBalanceNaira: (prev.bankBalanceNaira || 0) + (earned) }));
                            const stopsAway = Math.floor(Math.random() * 7) + 1;
                            const nextFare = 900 + Math.round(((stopsAway - 1) / 6) * 900);
                            const rests = ['The Place Bukka', 'Mega Chicken', 'Glover Court Suya', 'Kilimanjaro Grill'];
                            const stops = ['Local Junction', 'Allen Roundabout', 'Maryland Plaza', 'Yaba Right', 'Lekki Phase 1'];
                            setChowRiderJob({
                              restaurant: rests[Math.floor(Math.random() * rests.length)],
                              dropStop: stops[Math.floor(Math.random() * stops.length)],
                              stopsAway,
                              fareNaira: nextFare,
                              pickedUp: false,
                            });
                            setChowRiderFeedback(`✅ Delivered! Earned ₦${earned.toLocaleString()}. Next run ready.`);
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer"
                      >
                        {chowRiderJob.pickedUp ? `Deliver Order (+₦${chowRiderJob.fareNaira.toLocaleString()})` : 'Confirm Pickup from Restaurant'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setChowRiderActive(false);
                          setChowRiderJob(null);
                          setChowRiderFeedback('Shift ended — E-Bike & Uniform returned.');
                        }}
                        className="w-full py-1.5 rounded-xl bg-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
                      >
                        End Rider Shift
                      </button>
                    </div>
                  ) : null}
                  {chowRiderFeedback && <div className="text-[11px] font-bold text-emerald-700 text-center">{chowRiderFeedback}</div>}
                </div>
              ) : (
              <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5">
                {CHOWDECK_MENU.map((food) => (
                  <div
                    key={food.id}
                    className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-3xl shrink-0">{food.icon}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900">{food.name}</div>
                        <div className="text-[11px] text-slate-500">{food.restaurant}</div>
                        <div className="text-[11px] text-emerald-600 font-bold mt-0.5 tabular-nums">
                          ₦{food.price.toLocaleString()} · +{food.hungerGain} Hunger · +{food.energyGain} Energy
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOrderFood(food)}
                      className="min-h-[38px] px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                    >
                      Order
                    </button>
                  </div>
                ))}

                {/* Quick Buy (Moved from Eko Bank App) */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-orange-600">
                    Quick Buy Instant Essentials
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Paid from Eko Bank · Delivered immediately (1.0 MB/order)
                  </div>
                  {[
                    { id: 'online-fuel', name: 'Fuel Voucher (+25% Tank)', price: 1800, icon: '⛽', desc: 'Delivered to your Danfo immediately', kind: 'FUEL' as const },
                    { id: 'online-boost', name: 'Nitro Boost Pack (+2 Canisters)', price: 1200, icon: '🚀', desc: 'Restocks highway boost canisters', kind: 'BOOST' as const },
                    { id: 'online-snack', name: 'Gala & Lacasera Combo', price: 900, icon: '🥐', desc: '+35 Hunger & +18 Energy', kind: 'SNACK' as const },
                    { id: 'online-coolant', name: 'Coolant & Patch Kit', price: 1100, icon: '🧊', desc: 'Cools engine & +15% Bus Health', kind: 'COOLANT' as const },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-2 shadow-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{item.icon}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-slate-900 truncate">{item.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleBankOnlinePurchase(item)}
                        disabled={!hasInternetGlobal || (gameState.bankBalanceNaira || 0) < item.price}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] rounded-xl shrink-0 cursor-pointer tabular-nums"
                      >
                        ₦{item.price.toLocaleString()}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: EVENTS (HOST HOUSE PARTY & LIVE SOCIAL INVITES)     */}
          {/* ======================================================== */}
          {activeApp === 'EVENTS' && (
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="font-bold text-sm text-fuchsia-700">Events</h2>
                  <span className="text-[10px] text-slate-500">Host House Parties &amp; Lagos Invites</span>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-rose-600 text-white space-y-2 shadow-md">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-black text-sm">House Party Hosting</span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">
                    Broadcast a live Lagos house party invite across your residence. Guests pull up, vibe to music, and boost your Social &amp; Fun.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Party Status</span>
                    <span className={`font-black ${eventsPartyActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {eventsPartyActive ? 'LIVE NOW 🎉' : 'Not Active'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Hosting DJ, lights &amp; drinks broadcast: <strong className="text-slate-800">₦25,000</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!eventsPartyActive) {
                        if (onHostHousePartyBroadcast) {
                          const ok = onHostHousePartyBroadcast(true, 25000);
                          if (ok) {
                            setEventsPartyActive(true);
                            setEventsFeedback('🎉 House party is LIVE! Guests are on their way to your home.');
                            soundEngine.playCoin();
                          } else {
                            setEventsFeedback('Need ₦25,000 in Cash or Bank to broadcast a house party.');
                          }
                        } else {
                          setEventsFeedback('Party broadcast unavailable right now.');
                        }
                      } else {
                        onHostHousePartyBroadcast?.(false, 0);
                        setEventsPartyActive(false);
                        setEventsFeedback('House party ended.');
                      }
                    }}
                    className={`w-full py-2.5 rounded-xl font-black text-xs text-white cursor-pointer ${
                      eventsPartyActive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-fuchsia-600 hover:bg-fuchsia-700'
                    }`}
                  >
                    {eventsPartyActive ? 'End House Party' : 'Host House Party (₦25,000)'}
                  </button>
                  {eventsFeedback && (
                    <div className="text-xs font-bold text-center text-fuchsia-700">{eventsFeedback}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* APP: CHARITY (MONTHLY DONATIONS ₦100,000 – ₦10,000,000)  */}
          {/* ======================================================== */}
          {/* ======================================================== */}
          {/* APP: POLITICS & INFLUENCE (UNLOCKS VIA BALINKO BANGOTE)  */}
          {/* ======================================================== */}
          {activeApp === 'POLITICS' && (
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="font-bold text-sm text-indigo-700">Lagos Politics &amp; Influence</h2>
                  <span className="text-[10px] text-slate-500">
                    {influenceUnlocked ? `Influence: ${influence} · Office: ${politicalOffice.replace(/_/g, ' ')}` : 'Locked · Meet Balinko Bangote first'}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5">
                {!influenceUnlocked ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1.5">
                    <div className="font-black">🔒 Name Not Yet Cleared</div>
                    <p className="text-[11px] leading-relaxed">
                      Visit <strong>Alhaji Balinko Bangote</strong> at Bangote Refinery Gatehouse to clear your street record. Once cleared, your <strong>Influence</strong> system unlocks and you can run for political office!
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-slate-900 text-white text-xs space-y-1 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Political Influence: {influence}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                          Karma {karmaScore >= 0 ? `+${karmaScore}` : karmaScore} · Cred {gameState.streetCred || 0}
                        </span>
                      </div>
                      <div className="text-[10px] text-indigo-100">
                        Higher Influence increases your election win odds! Build Influence via Townhall Rallies, Charity, Club Muilox Forbees VIPs, and VIP Convoys.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!onPoliticalRally) return;
                        const res = onPoliticalRally();
                        setPoliticsFeedback(res.msg);
                      }}
                      className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                    >
                      📢 Host Townhall Rally (₦250,000 · +12 Influence)
                    </button>

                    {POLITICAL_OFFICES.map((office) => {
                      const isCurrent = politicalOffice === office.id;
                      const winChance = Math.min(
                        96,
                        Math.max(18, Math.round(35 + (influence - office.minInfluence) * 0.28 + Math.max(0, karmaScore) * 0.25 + Math.min(20, (gameState.streetCred || 0) * 0.05)))
                      );
                      const meetsReqs =
                        influence >= office.minInfluence &&
                        karmaScore >= office.minKarma &&
                        (gameState.streetCred || 0) >= office.minCred &&
                        (gameState.bankBalanceNaira || 0) >= office.campaignCostNaira;
                      return (
                        <div key={office.id} className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1.5 shadow-xs">
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-bold text-xs text-slate-900">
                              {office.badge} {office.title}
                            </div>
                            <span className="text-[10px] font-black text-indigo-600 tabular-nums">
                              {isCurrent ? 'ELECTED' : `${winChance}% Win Odds`}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Req: {office.minInfluence} Inf · {office.minKarma}+ Karma · {office.minCred} Cred · ₦{office.campaignCostNaira.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-emerald-700 font-semibold">{office.perkSummary}</div>
                          <button
                            type="button"
                            disabled={isCurrent || !meetsReqs || !onRunForPoliticalOffice}
                            onClick={() => {
                              if (!onRunForPoliticalOffice) return;
                              const res = onRunForPoliticalOffice(office.id);
                              setPoliticsFeedback(res.msg);
                            }}
                            className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] cursor-pointer"
                          >
                            {isCurrent ? '✅ Currently Serving' : `Run for ${office.title}`}
                          </button>
                        </div>
                      );
                    })}
                  </>
                )}
                {politicsFeedback && (
                  <div className="text-xs font-bold text-center text-indigo-700 pt-1">{politicsFeedback}</div>
                )}
              </div>
            </div>
          )}

          {activeApp === 'CHARITY' && (() => {
            const curDay = gameState.dayNumber || 1;
            const currentMonth = Math.floor((Math.max(1, curDay) - 1) / 30);
            const lastMonth = lastCharityDonateDay > 0 ? Math.floor((lastCharityDonateDay - 1) / 30) : -1;
            const donatedThisMonth = lastMonth === currentMonth;
            return (
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <h2 className="font-bold text-sm text-emerald-700">Charity</h2>
                    <span className="text-[10px] text-slate-500">
                      Karma: {karmaScore >= 0 ? `+${karmaScore}` : karmaScore} · Monthly Giving (₦100k – ₦10M)
                    </span>
                  </div>
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5">
                  <div className="p-3 rounded-2xl bg-emerald-600 text-white text-xs leading-relaxed shadow-xs">
                    Give back once a month from <strong>₦100,000</strong> up to <strong>₦10,000,000</strong> directly from your Bank account to support Lagos communities and boost your Karma.
                  </div>

                  {CHARITY_MONTHLY_TIERS.map((org) => (
                    <div
                      key={org.id}
                      className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-2 shadow-xs"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{org.name}</div>
                        <div className="text-[11px] font-bold text-emerald-600 tabular-nums">
                          ₦{org.amount.toLocaleString()}/mo · +{org.karmaGain} Karma
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={donatedThisMonth || (gameState.bankBalanceNaira || 0) < org.amount || !onDonateToOrphanage}
                        onClick={() => {
                          if (!onDonateToOrphanage) return;
                          const res = onDonateToOrphanage(org.amount, org.karmaGain, org.name);
                          setCharityFeedback(res.msg);
                          if (res.ok) soundEngine.playCoin();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] shrink-0 cursor-pointer"
                      >
                        {donatedThisMonth ? 'Done' : 'Donate'}
                      </button>
                    </div>
                  ))}
                  {charityFeedback && (
                    <div className="text-xs font-bold text-center text-emerald-700 pt-1">{charityFeedback}</div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* APP 4: HOUSING INFO (READ-ONLY RESIDENCE & UTILITY STATUS) */}
          {/* ======================================================== */}
          {activeApp === 'HOUSING' && (
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-sm text-slate-900">Home &amp; Utilities</h2>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-sky-600 tracking-wider">
                        Current Residence
                      </div>
                      <div className="font-bold text-base text-slate-900 mt-0.5">{gameState.house.title}</div>
                      <div className="text-[11px] text-slate-500">{gameState.house.location}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] text-slate-500 font-semibold">
                        {gameState.house.isOwned ? 'Tenure' : 'Monthly Rent'}
                      </div>
                      <div className="font-bold text-xs text-emerald-600 tabular-nums">
                        {gameState.house.isOwned
                          ? 'Owned Outright'
                          : `₦${gameState.house.rentCost.toLocaleString()}/mo`}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-2.5">
                    {gameState.house.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Electricity</span>
                      <strong className={computedPowerSummary.effectivePowerOn ? 'text-emerald-600' : 'text-rose-600'}>
                        {computedPowerSummary.solarPoweredNow
                          ? '☀️ Solar ON'
                          : computedPowerSummary.generatorPoweredNow
                          ? '🔌 Gen ON'
                          : computedPowerSummary.gridOnlineNow
                          ? `⚡ Band ${activePowerBand} ON`
                          : 'Blackout'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Generator</span>
                      <strong className={gameState.house.hasGenerator ? 'text-emerald-600' : 'text-slate-400'}>
                        {gameState.house.hasGenerator
                          ? `${(gameState.house.generatorFuelLiters ?? 0).toFixed(1)}/${gameState.house.generatorFuelCapacityLiters ?? 12}L`
                          : 'Not Installed'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Comfort Rating</span>
                      <strong className="text-orange-600">{gameState.house.comfortRating} / 100</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Kitchen / Stove</span>
                      <strong className={gameState.house.hasStove ? 'text-sky-600' : 'text-slate-400'}>
                        {gameState.house.hasStove ? 'Available' : 'Not Installed'}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Parking Bays</span>
                      <strong className={getParkingSlotsForHouse((HOUSE_TIERS[homeTierIndex]?.id || 'FACE_ME_I_SLAP_YOU') as HouseTierId, apartmentUnitType) > 0 ? 'text-sky-600' : 'text-slate-500'}>
                        {(() => {
                          const slots = getParkingSlotsForHouse((HOUSE_TIERS[homeTierIndex]?.id || 'FACE_ME_I_SLAP_YOU') as HouseTierId, apartmentUnitType);
                          return slots > 0 ? `${slots} Free ${slots === 1 ? 'Slot' : 'Slots'}` : 'Street Parking';
                        })()}
                      </strong>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Solar Batteries</span>
                      <strong className={solarBatteryCount > 0 ? 'text-emerald-600' : 'text-slate-400'}>
                        {solarBatteryCount > 0
                          ? `${solarBatteryCount}/6 ${solarBatteryType === 'LITHIUM' ? 'LiFePO4' : 'Lead-Acid'}`
                          : activeSolarPkgId
                          ? 'Wall MPPT Only'
                          : 'None'}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setActiveApp('RARE_BNB');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Home className="w-3.5 h-3.5 text-orange-600" />
                    <span>Open rareBnB · Manage Properties</span>
                  </button>
                </div>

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
                    <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2.5 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {isRikanoHome ? '🛢️ Rikano 250kVA Diesel' : '🔌 Home Generator'}
                        </span>
                        {hasGen && (
                          <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                            {genFuel.toFixed(1)}/{genCap}L · {litersToGallons(genFuel).toFixed(2)} gal
                          </span>
                        )}
                      </div>
                      {hasGen ? (
                        <>
                          <div className="text-xs text-slate-600 flex items-center justify-between gap-2">
                            <span className="truncate font-medium">{genSpec.name}</span>
                            <span className="text-[11px] text-slate-500 shrink-0">
                              {genSpec.fuelType} · {genSpec.litersPerGameHour} L/hr
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${genFuel <= 1 ? 'bg-rose-500' : 'bg-orange-500'}`}
                              style={{ width: `${Math.min(100, Math.round((genFuel / Math.max(1, genCap)) * 100))}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Health: <strong className={genHp <= 25 ? 'text-rose-600' : 'text-emerald-600'}>{genHp}%</strong></span>
                            {isRikanoHome && svcStatus && (
                              <span className={svcStatus.isDue ? 'text-rose-600 font-bold' : 'text-sky-600'}>
                                {svcStatus.isDue ? 'Service Due' : `Service in ${svcStatus.daysUntilService}d`}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={!onToggleGenerator}
                              onClick={() => onToggleGenerator?.()}
                              className={`py-2 px-2.5 rounded-xl text-xs font-bold text-white cursor-pointer ${
                                genOn ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-orange-500 hover:bg-orange-600'
                              }`}
                            >
                              {genOn ? 'Gen: ON' : 'Start Gen'}
                            </button>
                            {isRikanoHome ? (
                              <button
                                type="button"
                                onClick={() => setActiveApp('PUMP')}
                                className="py-2 px-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                              >
                                Order Diesel
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!onRefuelGeneratorWithJerrycan || !filledCan || genFuel >= genCap - 0.1}
                                onClick={() => onRefuelGeneratorWithJerrycan?.(filledCan?.id)}
                                className="py-2 px-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold cursor-pointer"
                              >
                                Pour Jerrycan
                              </button>
                            )}
                          </div>
                          {onServiceGenerator && (genHp < 95 || svcStatus?.isDue) && (
                            <button
                              type="button"
                              onClick={() => onServiceGenerator('BANK')}
                              className="w-full py-2 px-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 text-xs font-bold cursor-pointer"
                            >
                              Service {isRikanoHome ? 'Rikano 250kVA' : 'Generator'} (₦{svcCost.toLocaleString()})
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="text-xs text-slate-600">
                          Buy a backup petrol generator or Rikano 250kVA diesel Lister to stay powered during blackouts.
                        </div>
                      )}
                      {onBuyGenerator && (!hasGen || !isRikanoHome) && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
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
                                  className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-45 border border-slate-200 flex items-center justify-between gap-2 text-left cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 truncate">{spec.name}</div>
                                    <div className="text-[11px] text-slate-500">
                                      {spec.tankCapacityLiters}L · Petrol · {spec.litersPerGameHour} L/hr
                                    </div>
                                  </div>
                                  <span className="text-xs font-bold text-orange-600 shrink-0 tabular-nums">
                                    ₦{spec.priceNaira.toLocaleString()}
                                  </span>
                                </button>
                              );
                            })}

                          <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-orange-800">
                                  Rikano Lister 250 kVA Diesel
                                </div>
                                <div className="text-[10px] text-slate-600">
                                  Uses Diesel (Pump app) · Service every 60 days
                                </div>
                              </div>
                              <span className="text-xs font-bold text-orange-700 shrink-0 tabular-nums">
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
                                      ? 'bg-orange-500 border-orange-500 text-white'
                                      : 'bg-white border-orange-200 text-slate-700'
                                  }`}
                                >
                                  <div className="text-[11px] font-bold">{opt.capacityLiters}L Tank</div>
                                  <div className={`text-[10px] tabular-nums ${selectedHomeRikanoTank === opt.capacityLiters ? 'text-white/90' : 'text-orange-600'}`}>
                                    ₦{(opt.priceNaira / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                                  </div>
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              disabled={!canAffordRikano}
                              onClick={() => onBuyGenerator('RIKANO_250KVA', 'BANK', selectedHomeRikanoTank)}
                              className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold cursor-pointer"
                            >
                              Install Rikano 250kVA ({selectedHomeRikanoTank}L) · ₦{rikanoPrice.toLocaleString()}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-xs">
                  <div className="text-xs font-bold text-slate-900">
                    Account &amp; Tenancy Summary
                  </div>
                  <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                    <span className="text-slate-500">Rent Balance Due</span>
                    <span className={`tabular-nums font-bold ${gameState.rentDue > 0 ? 'text-orange-600' : 'text-emerald-600'}`}>
                      ₦{gameState.rentDue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                    <span className="text-slate-500">Next Payment Date</span>
                    <span className="text-sky-600 font-bold">
                      {formatGameDate(gameState.nextRentDueDay || ((gameState.dayNumber || 1) + 30), 'full')}
                    </span>
                  </div>
                  {(gameState.rentInterestTotalNaira || 0) > 0 && (
                    <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                      <span className="text-rose-600">Late Interest</span>
                      <span className="text-rose-600 font-bold tabular-nums">
                        +₦{(gameState.rentInterestTotalNaira || 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs py-1">
                    <span className={gameState.nepaDisconnected ? 'text-rose-600 font-semibold' : 'text-slate-500'}>
                      {gameState.nepaDisconnected ? 'NEPA Cut (+₦5k Reconnect)' : 'NEPA / EKEDC Bill'}
                    </span>
                    <span className={`tabular-nums font-bold ${gameState.nepaDisconnected ? 'text-rose-600' : gameState.nepaBillDue > 0 ? 'text-orange-600' : 'text-emerald-600'}`}>
                      ₦{(gameState.nepaBillDue + (gameState.nepaDisconnected ? (gameState.nepaReconnectFeeDue ?? 5000) : 0)).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                    To move houses, visit <strong className="text-slate-800">Eko Homes Agency (855m)</strong> and pay the ₦10,000 agency fee.
                  </p>
                </div>

                <div className="p-3.5 bg-white border border-emerald-200 rounded-2xl space-y-2 shadow-xs">
                  <div className="text-xs font-bold text-emerald-700">
                    Civil Registry &amp; Official IDs (Alausa · 800m)
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-100 gap-2">
                      <span className="text-slate-500">Birth Certificate</span>
                      <span className={civilRegistry?.birthCertificate ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                        {civilRegistry?.birthCertificate
                          ? `${civilRegistry.birthCertificate.idNumber} · Permanent`
                          : 'Not Registered'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-100 gap-2">
                      <span className="text-slate-500">NIN (No Renewal)</span>
                      <span className={civilRegistry?.nin ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                        {civilRegistry?.nin
                          ? `${civilRegistry.nin.idNumber} · Lifetime`
                          : 'Not Enrolled'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-100 gap-2">
                      <span className="text-slate-500">Driver&apos;s License</span>
                      <span className={civilRegistry?.driverLicense ? 'text-sky-600 font-bold' : 'text-slate-400'}>
                        {civilRegistry?.driverLicense
                          ? `${civilRegistry.driverLicense.validityYears || 3} Yrs · Exp ${formatGameDate(civilRegistry.driverLicense.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-100 gap-2">
                      <span className="text-slate-500">Int&apos;l Passport</span>
                      <span className={civilRegistry?.internationalPassport ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                        {civilRegistry?.internationalPassport
                          ? `${civilRegistry.internationalPassport.validityYears || 5} Yrs · Exp ${formatGameDate(civilRegistry.internationalPassport.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 gap-2">
                      <span className="text-slate-500">Island Work Pass</span>
                      <span className={civilRegistry?.islandWorkPass ? 'text-sky-600 font-bold' : 'text-slate-400'}>
                        {civilRegistry?.islandWorkPass
                          ? `1 Yr · Exp ${formatGameDate(civilRegistry.islandWorkPass.expiresDay || 1, 'short')}`
                          : 'Not Issued'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                    Visit <strong className="text-emerald-700">Lagos Civil Registry (800m)</strong> to register or renew IDs.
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">Fleet Hire</h2>
                      <div className="text-[10px] text-slate-500">
                        {ownedVehicles.length} Owned · {activeContracts.length} Out on Hire
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 tabular-nums">
                    ₦{totalWeeklyIncome.toLocaleString()}/wk
                  </span>
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-amber-800">Fleet Hire Wallet</div>
                      <div className="text-base font-black text-amber-950 tabular-nums">₦{fleetWalletNaira.toLocaleString()}</div>
                    </div>
                    {onWithdrawFleetWallet && (
                      <button
                        type="button"
                        disabled={fleetWalletNaira <= 0}
                        onClick={() => onWithdrawFleetWallet(fleetWalletNaira)}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-slate-300 text-white text-[11px] font-bold cursor-pointer shrink-0"
                      >
                        Withdraw to Bank
                      </button>
                    )}
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-1">
                    <div className="text-xs font-bold text-emerald-800">Hire Out or Retrieve Your Fleet</div>
                    <p className="text-[11px] text-emerald-700 leading-snug">
                      Rent out idle vehicles on weekly contracts or recall them to your garage anytime.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      Hired Out ({activeContracts.length})
                    </div>
                    {activeContracts.length === 0 ? (
                      <div className="p-3 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
                        No vehicles are hired out yet.
                      </div>
                    ) : (
                      activeContracts.map((contract) => (
                        <div
                          key={contract.vehicleId}
                          className="p-3 bg-white border border-emerald-200 rounded-2xl space-y-1.5 text-xs shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 truncate">
                              {BUS_PRESETS[contract.vehicleId]?.name ||
                                DEALERSHIP_VEHICLE_MAP[contract.vehicleId]?.name ||
                                contract.vehicleName}
                            </span>
                            <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full shrink-0 tabular-nums">
                              ₦{contract.weeklyRateNaira.toLocaleString()}/wk
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500">Driver</span>
                            <span className="font-semibold text-slate-800">{contract.lesseeName}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500">Next Payout</span>
                            <span className="text-slate-800">{formatGameDate(contract.nextPayDay, 'short')}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500">Total Earned</span>
                            <span className="font-bold text-emerald-600 tabular-nums">
                              ₦{(contract.totalEarnedNaira || 0).toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              soundEngine.playCoin();
                              onRecallHiredBus?.(contract.vehicleId);
                            }}
                            className="w-full py-2 mt-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs cursor-pointer"
                          >
                            Retrieve Vehicle to Garage
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      Available in Garage ({hireableVehicles.length})
                    </div>
                    {hireableVehicles.length <= 1 ? (
                      <div className="p-3 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
                        You need at least 2 unrented vehicles so one stays free for you to drive.
                      </div>
                    ) : (
                      <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-3 text-xs shadow-xs">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                            Select Vehicle
                          </label>
                          <select
                            value={effectiveHireBusId}
                            onChange={(e) => setSelectedHireBusId(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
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
                          <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                            Choose Driver
                          </label>
                          <div className="space-y-1.5">
                            {lesseePresets.map((lp, idx) => (
                              <button
                                key={lp.relation}
                                onClick={() => setSelectedLesseePreset(idx)}
                                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                                  selectedLesseePreset === idx
                                    ? 'bg-emerald-50 border-emerald-400 text-slate-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                }`}
                              >
                                <div>
                                  <div className="font-bold text-xs">{lp.name}</div>
                                  <div className="text-[10px] text-slate-500">{lp.label}</div>
                                </div>
                                <span className="font-bold text-emerald-600 text-xs tabular-nums">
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
                          className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Hire Out (₦{selectedWeeklyRate.toLocaleString()} / wk)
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">OutDrive</h2>
                      <div className="text-[10px] text-slate-500">{originLot.lotName}</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 tabular-nums">
                    ₦{totalSpendable.toLocaleString()}
                  </span>
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title="No Data — OutDrive Offline"
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}

                  <div className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2 shadow-xs">
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Pickup Location</div>
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {liveOriginLabel} · {Math.round(liveZ)}m
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">1.5 MB/min</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-slate-700">Destination</label>
                      {isGpsRide && (
                        <span className="text-[11px] font-semibold text-sky-600">GPS Pin Selected</span>
                      )}
                    </div>
                    <select
                      value={selectedRideStopUid}
                      onChange={(e) => setSelectedRideStopUid(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-medium"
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

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 block">Riders</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([1, 2, 3, 4] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setOutDrivePartyCount(cnt)}
                          className={`py-2 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                            outDrivePartyCount === cnt
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {cnt === 1 ? 'Solo (1)' : `${cnt} Friends`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(chosenStop || isGpsRide) && (
                    <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2.5 text-xs shadow-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Destination</span>
                        <span className="font-bold text-slate-900 text-right truncate">{rideDestName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Distance · Riders</span>
                        <span className="text-slate-800 font-medium tabular-nums">
                          {rideDist >= 1000 ? `${(rideDist / 1000).toFixed(1)} km` : `${Math.round(rideDist)} m`} ·{' '}
                          {outDrivePartyCount === 1 ? '1 Rider' : `${outDrivePartyCount} Friends`}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-100">
                        <span className="text-slate-700 font-semibold">Trip Fare</span>
                        <span className="font-bold text-emerald-600 text-sm tabular-nums">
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
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {!hasInternetGlobal
                          ? 'No Data — Top Up Bundle'
                          : isBatteryLow
                            ? 'Low Battery (<=5%)'
                            : `Book Ride · ₦${rideFare.toLocaleString()}`}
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-emerald-600 truncate">OutDrive Pro</h2>
                      <div className="text-[10px] text-slate-500 truncate tabular-nums">
                        {uberTripsCompleted} trips · ₦{uberEarningsTotal.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {activeSpec?.hasAC !== false && onToggleAc && (
                    <button
                      type="button"
                      disabled={activeMaint?.acWorking === false}
                      onClick={onToggleAc}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 ${
                        activeMaint?.acWorking === false
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : acActive
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-100 text-slate-700'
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
                      title="No Data — OutDrive Pro Offline"
                      onTopUp={() => setActiveApp('DATA_SETTINGS')}
                    />
                  )}

                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-emerald-700">OutDrive Pro Wallet</div>
                      <div className="text-base font-black text-emerald-950 tabular-nums">₦{outdriveWalletNaira.toLocaleString()}</div>
                    </div>
                    {onWithdrawOutdriveWallet && (
                      <button
                        type="button"
                        disabled={outdriveWalletNaira <= 0}
                        onClick={() => onWithdrawOutdriveWallet(outdriveWalletNaira)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white text-[11px] font-bold cursor-pointer shrink-0"
                      >
                        Withdraw to Bank
                      </button>
                    )}
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {activeSpec?.name || selectedBusId} ({activeSpec?.year ?? 2010})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          elig.tier === 'OUTDRIVE_X'
                            ? 'bg-sky-100 text-sky-700'
                            : elig.eligible
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {elig.tier === 'OUTDRIVE_X' ? 'OutDrive X' : elig.eligible ? 'Standard' : 'Locked'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Current Lot: <span className="text-slate-800 font-semibold">{currentLot.lotName}</span>
                    </div>
                  </div>

                  {outDriveRegFeedback && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                      {outDriveRegFeedback}
                    </div>
                  )}

                  {!elig.eligible ? (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 space-y-2.5">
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
                          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer"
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
                      className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                    >
                      Register for OutDrive Pro
                    </button>
                  ) : activeOutDriveJob ? (
                    <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 space-y-1.5">
                      <div className="text-xs font-bold text-orange-700">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Step 1/2 · Pick up ${activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive Pro'} Rider`
                          : `Step 2/2 · En Route to Drop-off (${activeOutDriveJob.tier === 'OUTDRIVE_X' ? 'OutDrive X' : 'OutDrive Pro'})`}
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Pick up at ${activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup Stop'}`
                          : `Drop off at ${activeOutDriveJob.stopName}`}
                      </div>
                      <div className="text-xs text-slate-600">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? `Then drop off at ${activeOutDriveJob.stopName}`
                          : `Picked up from ${activeOutDriveJob.pickupStopName || activeOutDriveJob.pickupLotName || 'Pickup'}`}
                      </div>
                      <div className="text-xs text-slate-700">
                        {activeOutDriveJob.passengerLabel || 'Passenger'} ·{' '}
                        <span className="font-bold text-emerald-600 tabular-nums">
                          ₦{activeOutDriveJob.fareNaira.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {activeOutDriveJob.status === 'PICKING_UP'
                          ? 'Drive to pickup pin, unlock & open door so rider can board.'
                          : 'Keep AC ON until drop-off to collect full fare.'}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Ride Requests (₦14k–₦80k)</div>
                          <div className="text-[11px] text-slate-500">
                            {acActive ? 'Rates scale by lot, group & car tier' : 'Turn AC ON in header to accept rides'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOutDriveProOfferSeed((s) => s + 1)}
                          className="px-2.5 py-1 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Refresh
                        </button>
                      </div>

                      <div className="space-y-2">
                        {liveOffers.map((offer) => (
                          <div
                            key={offer.id}
                            className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2.5 shadow-xs"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <span
                                  className={
                                    offer.partyKind === 'GROUP' ? 'text-orange-600 font-bold' : 'text-sky-600 font-bold'
                                  }
                                >
                                  {offer.partyLabel}
                                </span>
                                <span className="text-slate-300">·</span>
                                <span className="text-slate-500 tabular-nums">
                                  {offer.distanceMeters >= 1000
                                    ? `${(offer.distanceMeters / 1000).toFixed(1)} km`
                                    : `${offer.distanceMeters} m`}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-emerald-700 truncate">
                                Pickup: {offer.pickupStopName} ({offer.pickupDistanceMeters >= 1000 ? `${(offer.pickupDistanceMeters / 1000).toFixed(1)} km` : `${offer.pickupDistanceMeters} m`})
                              </div>
                              <div className="text-xs font-bold text-slate-900 truncate">
                                Drop-off: {offer.stopName}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {offer.requestTag}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="text-xs font-bold text-emerald-600 tabular-nums">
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
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                                  hasInternetGlobal && !isBatteryLow && canGoOnline
                                    ? offer.tier === 'OUTDRIVE_X'
                                      ? 'bg-sky-500 hover:bg-sky-600 text-white'
                                      : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <h2 className="font-bold text-sm text-sky-600 truncate flex items-center gap-1.5">
                      <Activity className="w-4 h-4 shrink-0" />
                      <span>AutoCare</span>
                    </h2>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                    Day {currentDay}
                  </span>
                </div>

                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {fleetIds.map((vid) => {
                      const label = DEALERSHIP_VEHICLE_MAP[vid]?.name || BUS_PRESETS[vid]?.name || vid;
                      const sel = vid === inspectId;
                      return (
                        <button
                          key={vid}
                          type="button"
                          onClick={() => setCareVehicleId(vid)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border cursor-pointer ${
                            sel
                              ? 'bg-sky-500 text-white border-sky-500'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {vid === selectedBusId ? `★ ${label}` : label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 flex items-center justify-between gap-3 shadow-xs">
                    <div className="min-w-0">
                      <div className="text-[10px] text-sky-600 uppercase font-bold">
                        {isActiveCar ? 'Active Vehicle' : 'Garage Fleet'}
                      </div>
                      <div className="text-sm font-bold text-slate-900 truncate mt-0.5">{vName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {mileageKm.toFixed(1)} km · {isEv ? `${tankCapL} kWh` : `${tankCapGal.toFixed(1)} gal (${tankCapL}L)`} · {hasAc ? 'Factory AC' : 'No AC'}
                      </div>
                      {(() => {
                        const resale = computeVehicleResaleValuation(inspectId, maint);
                        return (
                          <div className="text-[11px] text-emerald-700 font-medium mt-0.5 tabular-nums">
                            Resale: <strong>₦{resale.resalePriceNaira.toLocaleString()}</strong> ({resale.conditionTag})
                          </div>
                        );
                      })()}
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-2xl font-black tabular-nums ${
                        overallScore >= 75 ? 'text-emerald-600' : overallScore >= 45 ? 'text-orange-600' : 'text-rose-600'
                      }`}>
                        {engineKnocked ? 'KNOCK' : `${overallScore}%`}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">Health</div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-xs">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-orange-500" />
                          <span>Engine &amp; Oil Service</span>
                        </span>
                        <span className={`font-bold tabular-nums ${
                          engineKnocked || engineHealth <= 35 ? 'text-rose-600' : engineHealth < 70 ? 'text-orange-600' : 'text-emerald-600'
                        }`}>
                          {engineKnocked ? 'Knocked Out' : `${engineHealth}%`}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${engineKnocked || engineHealth <= 35 ? 'bg-rose-500' : engineHealth < 70 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                          style={{ width: `${engineHealth}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Oil Cycle: {daysSinceSvc} / 180 days</span>
                        <span className={daysSinceSvc >= 180 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-medium'}>
                          {daysSinceSvc >= 180 ? 'Service Overdue' : `${180 - daysSinceSvc}d left`}
                        </span>
                      </div>
                    </div>

                    <div className={`p-3 rounded-2xl bg-white border space-y-2 shadow-xs ${acBlown ? 'border-rose-300' : 'border-slate-200'}`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                          <span>AC Compressor</span>
                        </span>
                        <span className={`font-bold tabular-nums ${
                          !hasAc ? 'text-slate-400' : acBlown ? 'text-rose-600' : compHealth < 55 ? 'text-orange-600' : 'text-sky-600'
                        }`}>
                          {!hasAc ? 'No AC' : acBlown ? `Blown (${compHealth}%)` : `${compHealth}%`}
                        </span>
                      </div>
                      {hasAc ? (
                        <>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${acBlown ? 'bg-rose-500' : compHealth < 55 ? 'bg-orange-500' : 'bg-sky-500'}`}
                              style={{ width: `${compHealth}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-500">
                              {acBlown
                                ? `AC off — buy compressor at Ladipo (~₦${compReplacePrice.toLocaleString()}).`
                                : isActiveCar
                                ? acActive
                                  ? 'Compressor active & cooling cabin.'
                                  : 'AC switched OFF.'
                                : 'Healthy compressor ready.'}
                            </span>
                            {isActiveCar && !acBlown && onToggleAc && (
                              <button
                                type="button"
                                onClick={onToggleAc}
                                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${
                                  acActive ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {acActive ? 'Turn OFF' : 'Turn ON'}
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
                              className="w-full py-2 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>GPS to Ladipo AC Spares (1210m)</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-500">Starter build without factory AC.</div>
                      )}
                    </div>

                    <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-xs">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Fuel className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{isEv ? 'EV Battery Pack' : 'Fuel Tank'}</span>
                        </span>
                        <span className={`font-bold tabular-nums ${fuelPct < 20 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {isEv
                            ? `${fuelPct}% · ${curTankL.toFixed(1)}/${tankCapL} kWh`
                            : `${fuelPct}% · ${curTankGal.toFixed(1)}/${tankCapGal.toFixed(1)} gal`}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${fuelPct < 20 ? 'bg-rose-500' : fuelPct < 55 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                          style={{ width: `${fuelPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                        <div className="text-[10px] text-slate-500 font-semibold">Body Durability</div>
                        <div className={`text-base font-black tabular-nums ${
                          bodyDurability <= 30 ? 'text-rose-600' : bodyDurability < 70 ? 'text-orange-600' : 'text-emerald-600'
                        }`}>
                          {bodyDurability}%
                        </div>
                        {isActiveCar && bodyDurability < 100 && repairKitsCount > 0 && onUseRepairKit && (
                          <button
                            type="button"
                            onClick={onUseRepairKit}
                            className="w-full py-1 px-2 rounded-lg bg-orange-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Use Kit ({repairKitsCount})
                          </button>
                        )}
                      </div>

                      <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                        <div className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-orange-500" />
                          <span>Radiator Temp</span>
                        </div>
                        <div className={`text-base font-black tabular-nums ${
                          radiatorHeat >= 82 ? 'text-rose-600' : radiatorHeat >= 65 ? 'text-orange-600' : 'text-sky-600'
                        }`}>
                          {radiatorHeat}°C
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {radiatorHeat >= 82 ? 'Running hot!' : 'Normal'}
                        </div>
                      </div>
                    </div>

                    {damagedParts.length > 0 && (
                      <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                        <div className="text-xs font-bold text-rose-700">
                          Damaged Parts ({damagedParts.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {damagedParts.map((pid) => (
                            <span key={pid} className="text-[11px] px-2 py-0.5 rounded-lg bg-white border border-rose-200 text-rose-700">
                              {REPAIR_PART_MAP[pid]?.icon || '🔩'} {REPAIR_PART_MAP[pid]?.name || pid}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {upgrades && (
                      <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-xs">
                        <div className="text-xs font-bold text-slate-600">Installed Mods</div>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {upgrades.dualRadiatorFan && <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-medium">Dual Fan</span>}
                          {upgrades.offroadSuspension && <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">Heavy Suspension</span>}
                          {upgrades.heavyBullBar && <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 font-medium">Bull Bar</span>}
                          {upgrades.roofMegaSpeakers && <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-medium">Mega Speakers</span>}
                          {!upgrades.dualRadiatorFan && !upgrades.offroadSuspension && !upgrades.heavyBullBar && !upgrades.roofMegaSpeakers && (
                            <span className="text-slate-500">Stock factory setup — visit a Mechanic Yard to upgrade.</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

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
                        className="py-2.5 px-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        GPS Ladipo Mech
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveApp('TOW')}
                      className="py-2.5 px-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Call Tow Truck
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
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-sm text-slate-900">Jobs &amp; Careers</h2>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2.5 shadow-xs">
                  <div className="font-bold text-xs text-slate-900">Third Mainland Rush Hour Express</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Drive the commuter rush from Ikeja Along to CMS Marina and pick up passengers at each junction.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      if (onStartShift) onStartShift();
                    }}
                    className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Start Rush Shift
                  </button>
                </div>

                <div className="p-4 bg-white border border-emerald-200 rounded-2xl space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-xs text-emerald-700 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      <span>UNILAG Accredited Careers</span>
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
                      className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-700 cursor-pointer"
                    >
                      Pin UNILAG
                    </button>
                  </div>

                  {careerShiftNotice && (
                    <div
                      className={`px-3 py-2 rounded-xl text-xs font-semibold ${
                        careerShiftNotice.ok
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {careerShiftNotice.msg}
                    </div>
                  )}

                  {(unilagEnrollment?.completedDegrees?.length ?? 0) === 0 ? (
                    <div className="text-xs text-slate-600 leading-relaxed">
                      No degree yet. Visit <strong className="text-slate-900">UNILAG (Akoka, 3,122m)</strong> to study and unlock career shifts and daily pay.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(unilagEnrollment?.completedDegrees || []).map((degId) => {
                        const deg = UNILAG_DEGREE_MAP[degId];
                        if (!deg) return null;
                        return (
                          <div
                            key={degId}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">
                                {deg.icon} {deg.careerTitle}
                              </div>
                              <div className="text-[11px] text-emerald-700 tabular-nums">
                                Shift: ₦{deg.shiftPayoutNaira.toLocaleString()} · Salary: ₦{deg.dailySalaryNaira.toLocaleString()}/day
                              </div>
                            </div>
                            {onWorkUnilagCareerShift && (
                              <button
                                type="button"
                                onClick={() => setCareerShiftNotice(onWorkUnilagCareerShift(degId))}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shrink-0 cursor-pointer"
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
            <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
              <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setActiveApp('HOME')}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-sm text-slate-900">Driver Guide</h2>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-xs text-slate-600 leading-relaxed">
                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <strong className="text-orange-600 block mb-1">1. Driving Controls</strong>
                  Use the steering wheel on the left or keyboard [A/D]. Tap GAS to accelerate and BRAKE to stop.
                </div>
                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <strong className="text-sky-600 block mb-1">2. Bus Stop Pickups</strong>
                  Stop at yellow curb markers at each junction and tap Door Open to board passengers.
                </div>
                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <strong className="text-emerald-600 block mb-1">3. Life &amp; Housing</strong>
                  Pay your rent and NEPA bills on time in Eko Trust Bank, and save up to upgrade your Lagos home.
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-slate-200 bg-white px-3 flex items-center justify-between gap-2 shrink-0 z-30">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all shrink-0 cursor-pointer"
                    title="Return to Phone Home Screen"
                    aria-label="Back to home screen"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-600 -mr-0.5" />
                    <span className="text-[11px]">Home</span>
                  </button>

                  <div className="flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                      <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span className="text-[11px] text-slate-700 truncate font-semibold">
                        {realDomain}
                      </span>
                    </div>
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-slate-500 hover:text-sky-600 rounded transition-colors shrink-0"
                      title={`Open ${realDomain} in browser`}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <button
                    onClick={onClose}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all shrink-0 cursor-pointer"
                    title="Exit Phone Completely"
                    aria-label="Close phone"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Close</span>
                  </button>
                </div>

                {!isAgs ? (
                  <div className="flex-1 overflow-y-auto bg-slate-50 p-3.5 space-y-3">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 via-white to-emerald-50 border border-orange-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center shadow-xs">
                            <Sun className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">SolarFirst Nigeria</div>
                            <div className="text-[10px] text-emerald-700 font-semibold">Clean 24/7 Power · EV Charging</div>
                          </div>
                        </div>
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <span>Site</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        Stop Blackouts &amp; Slash Band {activePowerBand} Bills
                      </h3>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Band {activePowerBand} costs ₦{computedPowerSummary.bandConfig.tariffPerUnitNaira}/kWh (~{computedPowerSummary.bandConfig.dailyHours}h/day). Solar keeps your home running 24/7.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2.5 shadow-xs">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-emerald-700 font-bold">
                          Battery: {getSolarTierFromPackageId(activeSolarPkgId) > 0 ? `${Math.round(computedPowerSummary.solarBatteryPercent ?? gameState.solarBatteryPercent ?? 100)}% (${(computedPowerSummary.batteryStoredKwh ?? 0).toFixed(1)}/${computedPowerSummary.batteryCapacityKwh.toFixed(1)} kWh)` : '0%'} · Grid: {computedPowerSummary.gridOnlineNow ? 'ON' : 'OFF'}
                        </span>
                        <span className="text-slate-500">
                          {PLAYER_HOUSE_LOCATIONS[homeTierIndex]?.locationName || 'Mushin'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          Residence Power (Band {activePowerBand})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            computedPowerSummary.solarPoweredNow
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : computedPowerSummary.gridOnlineNow
                              ? 'bg-orange-50 border-orange-200 text-orange-700'
                              : 'bg-rose-50 border-rose-200 text-rose-700'
                          }`}
                        >
                          {computedPowerSummary.powerSourceLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] text-slate-500">Active Load</div>
                          <div className="text-xs font-bold text-orange-600 mt-0.5 tabular-nums">
                            {(computedPowerSummary.activeLoadKw ?? 0.35).toFixed(2)} kW
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] text-slate-500">Backup Left</div>
                          <div className="text-xs font-bold text-emerald-600 mt-0.5 tabular-nums">
                            {computedPowerSummary.batteryCapacityKwh > 0
                              ? formatBackupDuration(computedPowerSummary.batteryRuntimeHours ?? 0)
                              : '0m'}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] text-slate-500">NEPA / Mo</div>
                          <div className="text-xs font-bold text-sky-600 mt-0.5 tabular-nums">
                            ₦{computedPowerSummary.effectiveMonthlyBillNaira.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      {monthlySavings > 0 && (
                        <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5 text-center font-medium">
                          Solar saves ₦{monthlySavings.toLocaleString()}/month
                        </div>
                      )}
                      {gameState.house?.hasGenerator &&
                        onServiceGenerator &&
                        ((generatorHealth ?? gameState.generatorHealth ?? 100) < 95 ||
                          computedPowerSummary.generatorServiceDue) && (
                        <button
                          type="button"
                          onClick={() => onServiceGenerator('BANK')}
                          className="w-full py-2 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 font-bold text-xs cursor-pointer"
                        >
                          Service {gameState.house?.generatorModel === 'RIKANO_250KVA' ? 'Rikano 250kVA' : 'Home Gen'} ({Math.round(generatorHealth ?? gameState.generatorHealth ?? 100)}% HP · ₦{getGeneratorServiceCost(gameState.house?.generatorModel).toLocaleString()})
                        </button>
                      )}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2 shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900">Portable EV Solar Gen Kit</span>
                            <span className="px-2 py-0.5 rounded-full bg-white text-sky-700 border border-sky-200 text-[9px] font-bold">
                              Road Charger
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            Foldable 1.2 kW solar panel + battery pack to charge Electric Vehicles anywhere on the road.
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-bold text-emerald-700 tabular-nums">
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
                        className={`w-full py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          activePortableSolarGen
                            ? 'bg-emerald-100 border border-emerald-200 text-emerald-700 cursor-default'
                            : 'bg-sky-500 hover:bg-sky-600 text-white'
                        }`}
                      >
                        {activePortableSolarGen
                          ? 'Owned — Free EV Road Charge'
                          : `Buy Portable Solar Kit (₦${PORTABLE_SOLAR_GEN_PRICE.toLocaleString()})`}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600">
                          Payment Plan
                        </span>
                        <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                          Bank: ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                        {([
                          ['OUTRIGHT', 'Outright'],
                          ['3M', '3 Mos'],
                          ['12M', '12 Mos'],
                          ['24M', '24 Mos'],
                        ] as const).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => setSolarPlanTerm(key)}
                            className={`py-1.5 rounded-lg cursor-pointer transition-colors ${
                              solarPlanTerm === key ? 'bg-orange-500 text-white' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {SOLAR_PACKAGE_SPECS.map((pkg) => {
                        const dueNow = getPlanCost(pkg.priceNaira);
                        const isInstalled = activeSolarPkgId === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            className={`p-3.5 rounded-2xl border space-y-2 shadow-xs ${
                              isInstalled ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-slate-900">{pkg.name}</span>
                                  <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[9px] font-bold">
                                    {pkg.badge}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {pkg.capacityLabel} · -{pkg.billReductionPercent}% NEPA · {pkg.evChargeRateLabel}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs font-bold text-emerald-600 tabular-nums">
                                  ₦{dueNow.toLocaleString()}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {solarPlanTerm === 'OUTRIGHT' ? 'One-time' : '1st Deposit'}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleBuySolarPackage(pkg)}
                              disabled={isInstalled}
                              className={`w-full py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                isInstalled
                                  ? 'bg-emerald-100 border border-emerald-200 text-emerald-700'
                                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                              }`}
                            >
                              {isInstalled
                                ? 'Installed at Home'
                                : `Install Package (₦${dueNow.toLocaleString()})`}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5 shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Wall MPPT &amp; Battery Bank</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Add up to {MAX_SOLAR_BATTERIES} batteries for deeper overnight storage.
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px] shrink-0">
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
                                isSelectedChem ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="text-xs font-bold text-slate-900 leading-tight">{spec.shortName}</div>
                              <div className="text-[10px] text-slate-500">
                                {spec.kwhPerBattery} kWh · +{formatBackupDuration(spec.kwhPerBattery / Math.max(0.08, computedPowerSummary.activeLoadKw ?? 0.35))}
                              </div>
                              <div className="text-xs font-bold text-emerald-600 tabular-nums">
                                ₦{spec.pricePerUnitNaira.toLocaleString()}
                              </div>
                              <button
                                type="button"
                                disabled={atMax || !onUpgradeSolarBattery}
                                onClick={() => {
                                  const ok = onUpgradeSolarBattery?.(chem, nextCount, 'BANK');
                                  if (ok) soundEngine.playUpgradeChime();
                                }}
                                className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] cursor-pointer"
                              >
                                {atMax ? 'Max 6/6 Full' : `Add (${solarBatteryCount + 1}/6)`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto bg-slate-50 p-3.5 space-y-3">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-sky-500 flex items-center justify-center shadow-xs">
                            <GraduationCap className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">All Good Schools (AGS)</div>
                            <div className="text-[10px] text-sky-600 font-semibold">Student &amp; Parent Portal</div>
                          </div>
                        </div>
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <span>Site</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Check term fees, report cards, attendance, and school announcements.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                      {([
                        ['OVERVIEW', 'Overview'],
                        ['PORTAL', 'Results'],
                        ['FEES', 'School Fees'],
                      ] as const).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => setAgsTab(key)}
                          className={`py-1.5 rounded-lg cursor-pointer ${
                            agsTab === key ? 'bg-sky-500 text-white' : 'text-slate-500 hover:text-slate-900'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {agsTab === 'OVERVIEW' && (
                      <div className="space-y-2 text-xs text-slate-600">
                        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span>Second Term Active · Ikeja Campus</span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Morning drop-off closes 7:45 AM. Digital fee receipts enabled.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                          <div className="font-bold text-orange-600">Attendance Summary</div>
                          <div className="text-xs text-slate-700 font-medium">Present: 42 / 44 Days (95.4%)</div>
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
                            className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between text-xs shadow-xs"
                          >
                            <span className="text-slate-800 font-medium">{row.subject}</span>
                            <span className="text-emerald-600 font-bold tabular-nums">
                              {row.score} ({row.grade})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {agsTab === 'FEES' && (
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-slate-900">Term Tuition &amp; Bus Levy</div>
                            <div className="text-[11px] text-slate-500">Official AGS Receipt</div>
                          </div>
                          <div className="text-sm font-bold text-emerald-600 tabular-nums">₦15,000</div>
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
                          className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Pay ₦15,000 Term Fee
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="h-8 bg-white border-t border-slate-200 px-3 flex items-center justify-between text-[11px] text-slate-500 shrink-0 select-none">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="truncate font-medium">
                      {isAgs ? 'All Good Schools Portal' : 'SolarFirst Clean Energy'}
                    </span>
                  </div>
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:text-sky-700 flex items-center gap-1 shrink-0 font-semibold"
                  >
                    <span>Open Web</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* TUNDEHEADBUTT (LAGOS STREET GIST & LIVE PLAYER NEWS)    */}
          {/* ======================================================== */}
          {activeApp === 'TUNDAHEADBUTT' && (
            <div className="flex-1 flex flex-col bg-slate-50 text-slate-900 overflow-hidden">
              <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    aria-label="Back to Phone Home"
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-500 to-rose-500 text-white flex items-center justify-center text-xs font-black tracking-tight shrink-0 shadow-xs">
                    TH
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900 truncate">
                        TundeHeadbutt
                      </span>
                      <span className="w-3.5 h-3.5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[8px] font-bold shrink-0">
                        ✓
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 truncate">
                      @tundaheadbut · 5.4M Followers
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>

              <div className="bg-orange-50 border-b border-orange-100 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
                <span className="text-[11px] text-slate-700 font-medium truncate">
                  Lagos Street Gist · <span className="text-orange-600 font-bold">#1 Blog in 9ja</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
                {combinedTundaFeed.map((post) => {
                  const isLiked = !!tundaLiked[post.id];
                  const likes = tundaLikesCount[post.id] ?? post.baseLikes;
                  const catStyle = getTundaCategoryStyles(post.category);

                  return (
                    <article
                      key={post.id}
                      className={`bg-white rounded-2xl p-3.5 border flex flex-col gap-2.5 shadow-xs ${
                        post.isDynamic
                          ? 'border-orange-300 ring-1 ring-orange-100'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wide shrink-0 ${catStyle.pillClass}`}
                          >
                            {post.category}
                          </span>
                          {post.statusBadge && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                                post.statusBadge === 'BREAKING • LIVE'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : post.statusBadge === 'SPOTTED'
                                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {post.statusBadge}
                            </span>
                          )}
                        </div>
                        <span className="text-slate-400 truncate text-right">
                          {post.timeLabel} · {post.location}
                        </span>
                      </div>

                      <h3 className="text-[13px] font-bold text-slate-900 leading-snug line-clamp-2">
                        {post.title}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {post.content}
                      </p>

                      {post.comments.length > 0 && (
                        <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 space-y-1">
                          <div className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
                            <MessageCircle className="w-3 h-3 text-orange-500" />
                            <span>Replies</span>
                          </div>
                          {post.comments.slice(0, 2).map((c, ci) => (
                            <div key={ci} className="text-[11px] text-slate-700 leading-snug">
                              <span className="font-bold text-slate-900">{c.user} </span>
                              <span>{c.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <button
                          onClick={() => {
                            soundEngine.playCoin();
                            toggleTundaLike(post.id, post.baseLikes);
                            if (!isLiked) {
                              boostSocialFun(6, '📱 TUNDEHEADBUTT: Street gist reaction boosted +6 Fun!');
                            }
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                            isLiked
                              ? 'bg-rose-50 border-rose-200 text-rose-600'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                          <span className="tabular-nums font-bold">{formatCompactCount(likes)}</span>
                        </button>

                        <button
                          onClick={() => {
                            soundEngine.playHorn(false);
                            boostSocialFun(8, `📢 TUNDEHEADBUTT SHARED: "${post.title}" (+8 Fun!)`);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share</span>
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        if (selectedContact || isSupplierSelected) setSelectedContactId(null);
                        else setActiveApp('HOME');
                      }}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">Contacts</h2>
                      <div className="text-[11px] text-slate-500">
                        {encounteredList.length + (supplierUnlocked ? 1 : 0)}/{NAMED_MAP_NPCS.length + (supplierUnlocked ? 1 : 0)} Saved · {friendsList.length} Friends
                      </div>
                    </div>
                  </div>
                </div>

                {isSupplierSelected ? (
                  <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                    <div className="p-3.5 bg-white border border-rose-200 rounded-2xl shadow-xs flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-2xl shrink-0">
                        🕶️
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 text-sm">Alhaji Musa</span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                            Supplier
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">+234-809-GHOST · Encrypted SMS</div>
                      </div>
                    </div>

                    <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500 font-medium">Supplier Trust</span>
                        <span className="font-bold text-orange-600 tabular-nums">{supplierTrust}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full transition-all ${supplierTrust >= 50 ? 'bg-emerald-500' : 'bg-orange-500'}`}
                          style={{ width: `${Math.min(100, supplierTrust)}%` }}
                        />
                      </div>
                      {supplierTrust < 50 ? (
                        <p className="text-xs text-slate-600 leading-snug pt-0.5">
                          &ldquo;Run the test errand to{' '}
                          <strong className="text-slate-900">{supplierErrand?.stopName || 'the assigned stop'}</strong> first before I text drop pins.&rdquo;
                        </p>
                      ) : (
                        <p className="text-xs text-emerald-700 leading-snug pt-0.5">
                          &ldquo;You move clean! Text your order below and I&apos;ll send a hidden Drop Pin.&rdquo;
                        </p>
                      )}
                    </div>

                    {supplierTrust < 50 && supplierErrand && !supplierErrand.completed && (() => {
                      const isPickup = supplierErrand.phase === 'PICKUP_OSHODI';
                      const pinX = isPickup ? (supplierErrand.pickupX ?? -15.5) : supplierErrand.x;
                      const pinZ = isPickup ? (supplierErrand.pickupZ ?? 1940) : supplierErrand.z;
                      const pinLabel = isPickup ? 'Oshodi Market Alley Pickup' : supplierErrand.stopName;
                      return (
                        <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-2xl space-y-2">
                          <div className="text-xs font-bold text-orange-800">
                            {isPickup
                              ? 'Step 1: Oshodi Test Pickup (1940m)'
                              : `Step 2: Deliver to ${supplierErrand.stopName}`}
                          </div>
                          <p className="text-xs text-slate-700 leading-snug">
                            {isPickup
                              ? 'Go to Oshodi Market Alley (1940m) and walk up to collect the sealed test parcel.'
                              : `Drop off the parcel at ${supplierErrand.stopName} (${supplierErrand.z}m) to earn trust + ₦${supplierErrand.rewardNaira.toLocaleString()}.`}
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
                              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              <span>Pin {isPickup ? 'Oshodi Pickup' : 'Errand Drop'} on GPS</span>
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
                          <div className="p-3.5 bg-white border border-rose-200 rounded-2xl shadow-xs space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Monthly Oshodi Courier
                              </span>
                              <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                                ₦{(OSHODI_COURIER_PAYOUT_MIN_NGN / 1000).toFixed(0)}k–₦{(OSHODI_COURIER_PAYOUT_MAX_NGN / 1_000_000).toFixed(1)}M
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-snug">
                              Pick up a heavy sealed package at Oshodi and drive past checkpoints. Once every {OSHODI_COURIER_COOLDOWN_DAYS} days.
                            </p>
                            {oshodiCourierRun && oshodiCourierRun.active && !oshodiCourierRun.completed ? (
                              <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 space-y-2">
                                <div className="text-xs font-bold text-orange-800">
                                  {oshodiCourierRun.phase === 'PICKUP_OSHODI'
                                    ? `Step 1: Collect Crate at ${oshodiCourierRun.pickupName}`
                                    : `Step 2: Deliver to ${oshodiCourierRun.destName}`}
                                </div>
                                <div className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                                  Payout: ₦{oshodiCourierRun.payoutNaira.toLocaleString()}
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
                                    className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    <span>Pin Route on GPS</span>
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
                                className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer"
                              >
                                {oshodiCooldownRemaining > 0
                                  ? `Cooldown: ${oshodiCooldownRemaining} Day(s) Left`
                                  : 'Accept Monthly Oshodi Run'}
                              </button>
                            )}
                          </div>

                          <div className="p-3.5 bg-white border border-emerald-200 rounded-2xl shadow-xs space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Bulk Kush (Side-Street Flip)
                              </span>
                              <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                                Stash: {kushGrams}g
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-snug">
                              Buy at ₦{KUSH_BULK_BUY_PRICE_NGN}/g (10g = ₦{(KUSH_MIN_BULK_GRAMS * KUSH_BULK_BUY_PRICE_NGN).toLocaleString()}). Park on quiet side-street corners to flip for ₦1,200–₦2,000/g.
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
                                    className="py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 disabled:bg-slate-100 disabled:text-slate-400 border border-emerald-200 text-emerald-700 font-bold text-[11px] tabular-nums cursor-pointer"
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
                      <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                          <span>Drop Pin Received</span>
                          <span className="tabular-nums">{activeSupplierDrop.z}m</span>
                        </div>
                        <div className="text-xs font-bold text-slate-900">{activeSupplierDrop.locationName}</div>
                        <p className="text-xs text-slate-600">
                          Go to the hidden crate at {activeSupplierDrop.locationName} and retrieve it into your vehicle&apos;s Hidden Storage.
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
                            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Route to Drop Pin</span>
                          </button>
                        )}
                      </div>
                    )}

                    {supplierTrust >= 50 && (
                      <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Text Cart Order</span>
                          <span className="text-[11px] text-emerald-700 font-bold tabular-nums">
                            Cash: ₦{gameState.walletNaira.toLocaleString()}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {DRUG_CATALOG.map((drug) => {
                            const count = supplierCart[drug.id] || 0;
                            return (
                              <div
                                key={drug.id}
                                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-slate-900 truncate">
                                    {drug.icon} {drug.streetAlias}
                                  </div>
                                  <div className="text-[11px] text-slate-500 tabular-nums">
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
                                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
                                  >
                                    -
                                  </button>
                                  <span className="w-5 text-center text-xs font-bold text-slate-900 tabular-nums">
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
                                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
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
                          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {activeSupplierDrop && !activeSupplierDrop.retrieved
                              ? 'Collect Active Drop Pin First'
                              : `Send Order (${cartTotalUnits}) · ₦${cartTotalCost.toLocaleString()}`}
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
                    <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                      <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-2xl shrink-0">
                          {selectedContact.avatar}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{selectedContact.name}</span>
                            {isFriend ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                Friend
                              </span>
                            ) : !isMet ? (
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-bold">
                                New Hangout
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-sky-700 font-semibold">{selectedContact.role}</div>
                          <div className="text-[11px] text-slate-500">
                            {isMet ? selectedContact.phone : 'Number locked until intro'} · {selectedContact.district}
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500 font-medium">Rapport</span>
                          <span className="font-bold text-orange-600 tabular-nums">{rapport}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full transition-all ${isFriend ? 'bg-emerald-500' : 'bg-orange-500'}`}
                            style={{ width: `${Math.min(100, rapport)}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-600 italic pt-0.5">&ldquo;{selectedContact.greeting}&rdquo;</p>
                      </div>

                      {!isMet ? (
                        <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-2xl space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-sky-900">
                              Meet {selectedContact.name}
                            </span>
                            <span className="text-[11px] text-emerald-700 font-bold">
                              +20 Rapport · +25 XP
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-snug">
                            Visit <strong className="text-slate-900">{selectedContact.district}</strong> off the road and introduce yourself in person to unlock their line and street tasks.
                          </p>
                          {isIntroActive ? (
                            <div className="space-y-1.5">
                              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                                Active: Drive to {selectedContact.district} and walk up to {selectedContact.name}.
                              </div>
                              <button
                                onClick={() => onCancelNamedNpcTask?.()}
                                className="w-full py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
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
                              className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs cursor-pointer"
                            >
                              Start Intro ({selectedContact.district})
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{selectedContact.task.title}</span>
                            <span className="text-[11px] text-emerald-700 font-bold tabular-nums">
                              +₦{selectedContact.task.rewardNaira.toLocaleString()} · +{taskDone ? 20 : selectedContact.task.rapportGain} Rapport
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{selectedContact.task.description}</p>
                          <div className="text-[11px] text-sky-700 font-medium">
                            Route: {selectedContact.district} ➔ {selectedContact.task.destName}
                          </div>
                          {taskDone && !isHustleActive && (
                            <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Completed before · Repeatable for +20 Rapport</span>
                            </div>
                          )}
                          {isHustleActive ? (
                            <div className="space-y-1.5">
                              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                                {activeNamedNpcTask.phase === 'GO_TO_NPC'
                                  ? `Head to ${selectedContact.name} at ${selectedContact.district} to pick up this task.`
                                  : `Drive to ${selectedContact.task.destName} to complete delivery.`}
                              </div>
                              <button
                                onClick={() => onCancelNamedNpcTask?.()}
                                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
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
                              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer tabular-nums"
                            >
                              {selectedContact.task.costNaira
                                ? `Start Task (Cost ₦${selectedContact.task.costNaira.toLocaleString()} → ₦${selectedContact.task.rewardNaira.toLocaleString()})`
                                : `${taskDone ? 'Repeat' : 'Accept'} Task (+₦${selectedContact.task.rewardNaira.toLocaleString()})`}
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        onClick={() => {
                          onPinNamedNpc?.(selectedContact);
                          onClose();
                        }}
                        className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Pin Location on GPS</span>
                      </button>
                    </div>
                  );
                })() : (
                  <>
                    <div className="p-3 bg-white border-b border-slate-200 space-y-2 shrink-0">
                      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                          onClick={() => setContactsTab('ALL')}
                          className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                            contactsTab === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                          }`}
                        >
                          Saved ({encounteredList.length + (supplierUnlocked ? 1 : 0)})
                        </button>
                        <button
                          onClick={() => setContactsTab('FRIENDS')}
                          className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                            contactsTab === 'FRIENDS' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500'
                          }`}
                        >
                          Friends ({friendsList.length})
                        </button>
                        <button
                          onClick={() => setContactsTab('DISCOVER')}
                          className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                            contactsTab === 'DISCOVER' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500'
                          }`}
                        >
                          Meet ({unmetList.length})
                        </button>
                      </div>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={contactSearch}
                          onChange={(e) => setContactSearch(e.target.value)}
                          placeholder={contactsTab === 'DISCOVER' ? 'Search people to meet...' : 'Search saved contacts...'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-sky-400 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white">
                      {supplierUnlocked && contactsTab === 'ALL' && (!q || 'alhaji musa supplier drug plug'.includes(q)) && (
                        <button
                          onClick={() => setSelectedContactId('npc-drug-supplier')}
                          className="w-full p-3 text-left flex items-center gap-3 bg-rose-50/70 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <span className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-xl shrink-0">
                            🕶️
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 truncate">Alhaji Musa</span>
                              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[9px] font-bold shrink-0">
                                Supplier
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {supplierTrust >= 50
                                ? 'Text Cart & Drop Pins'
                                : `Errand: ${supplierErrand?.stopName || 'Deliver parcel'}`}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs font-bold text-orange-600 tabular-nums">{supplierTrust}%</div>
                            <div className="text-[10px] text-slate-400">Trust</div>
                          </div>
                        </button>
                      )}

                      {activeList.length === 0 && (contactsTab !== 'ALL' || !supplierUnlocked) ? (
                        <div className="p-6 text-center text-xs text-slate-500 space-y-2.5">
                          <div className="text-2xl">{contactsTab === 'DISCOVER' ? '🎉' : '🤝'}</div>
                          <div>
                            {contactsTab === 'FRIENDS'
                              ? 'No Friends yet — complete tasks in person to reach 40+ Rapport.'
                              : contactsTab === 'DISCOVER'
                                ? 'You have already met every featured contact across Lagos!'
                                : 'Open the Meet tab to start an Intro Mission and meet contacts.'}
                          </div>
                          {contactsTab === 'ALL' && unmetList.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setContactsTab('DISCOVER')}
                              className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs cursor-pointer"
                            >
                              Browse {unmetList.length} Intros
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
                              className="w-full p-3 text-left flex items-center gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <span className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xl shrink-0">
                                {npc.avatar}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-900 truncate">{npc.name}</span>
                                  {isFriend && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold shrink-0">
                                      Friend
                                    </span>
                                  )}
                                  {!isMet && (
                                    <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[9px] font-bold shrink-0">
                                      Intro
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {npc.role} · {npc.district}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                {isMet ? (
                                  <>
                                    <div className="text-xs font-bold text-orange-600 tabular-nums">{rapport}%</div>
                                    <div className="text-[10px] text-slate-400">Rapport</div>
                                  </>
                                ) : (
                                  <>
                                    <div className="text-xs font-bold text-sky-600">Meet</div>
                                    <div className="text-[10px] text-slate-400">Hangout</div>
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-slate-900 truncate">Apapa Import</h2>
                      <div className="text-[11px] text-slate-500">Cars, Parts, Goods &amp; Engines</div>
                    </div>
                  </div>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-[10px]">
                    <button
                      onClick={() => setImportPayFrom('BANK')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        importPayFrom === 'BANK' ? 'bg-sky-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      onClick={() => setImportPayFrom('WALLET')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        importPayFrom === 'WALLET' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1 p-2 bg-white border-b border-slate-200 text-[10px] font-bold shrink-0">
                  {([
                    ['CARS', 'Cars'],
                    ['PARTS', 'Parts'],
                    ['GOODS', 'Goods'],
                    ['ENGINES', 'Engines'],
                    ['MANIFEST', `Port (${importOrders.filter((o) => !o.cleared).length})`],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setImportTab(key)}
                      className={`py-1.5 rounded-lg cursor-pointer truncate ${
                        importTab === key ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">{importPayFrom === 'BANK' ? 'Bank Balance' : 'Pocket Cash'}</span>
                    <span className="text-emerald-700 font-bold tabular-nums">₦{availBalance.toLocaleString()}</span>
                  </div>

                  {/* ₦200M Federal Import Agent License Card */}
                  <div
                    className={`p-3 rounded-2xl border space-y-1.5 text-xs ${
                      hasImportLicense
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-sky-50 border-sky-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">
                        {hasImportLicense
                          ? 'Import Agent License Active'
                          : 'Import Agent License · ₦200M'}
                      </span>
                      {hasImportLicense ? (
                        <span className="text-[11px] font-bold text-emerald-700">-12% Active</span>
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
                            className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] cursor-pointer shrink-0 tabular-nums"
                          >
                            Buy License
                          </button>
                        )
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {hasImportLicense
                        ? '-12% Agent discount active on Cars, Goods, Ramazon & Port Duty + Freight Ships unlocked at Apapa Port.'
                        : 'Get -12% Agent pricing on imports & port duty, plus unlock Freight Ships at Apapa Port.'}
                    </div>
                    {importLicenseNotice && (
                      <div className={importLicenseNotice.ok ? 'text-emerald-700 font-bold text-[11px]' : 'text-rose-600 font-bold text-[11px]'}>
                        {importLicenseNotice.msg}
                      </div>
                    )}
                  </div>

                  {ownedFreightShips.length > 0 && (
                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5 text-xs">
                      <div className="font-bold text-slate-900 flex items-center justify-between gap-2">
                        <span>Own Freight Ship</span>
                        <span className="text-[11px] text-emerald-700 font-bold">
                          {chosenImportShip ? '₦0 Port Fee' : 'Public Carrier'}
                        </span>
                      </div>
                      <select
                        value={chosenImportShip ? chosenImportShip.id : ''}
                        onChange={(e) => setSelectedImportShipId(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold text-xs"
                      >
                        <option value="">Public Cargo Vessel (Standard Clearing Fee)</option>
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
                    <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-slate-800 space-y-1">
                      {portStoredVehicles.length > 0 && (
                        <div>
                          <strong>{portStoredVehicles.length} cleared car(s)</strong> waiting in Apapa Port Storage Yard.
                        </div>
                      )}
                      {accidentRepairTasks
                        .filter((t) => t.status !== 'COMPLETED')
                        .slice(0, 2)
                        .map((t) => (
                          <div key={t.id} className="text-rose-700">
                            <strong>{t.vehicleName}</strong> needs:{' '}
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
                          className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            importConditionFilter === 'CLEAN'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          Clean Tokunbo
                        </button>
                        <button
                          onClick={() => setImportConditionFilter('ACCIDENTED')}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            importConditionFilter === 'ACCIDENTED'
                              ? 'bg-orange-500 text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          Salvage (-50%)
                        </button>
                      </div>
                      <input
                        type="text"
                        value={importSearch}
                        onChange={(e) => setImportSearch(e.target.value)}
                        placeholder="Search importable cars..."
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-sky-400"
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
                          <div key={v.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-slate-900 truncate">{v.name}</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{v.year ?? 2014}</span>
                                  {v.importOnly && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700">
                                      Import Only
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                  Clearing: ₦{clearing.toLocaleString()}{chosenImportShip ? ' (Own Ship ✓)' : ''} · {v.outDriveTier === 'OUTDRIVE_X' ? 'OutDrive X' : v.category}
                                </div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <div className="text-xs font-bold text-slate-900">₦{price.toLocaleString()}</div>
                                {pricing.isAgentPrice && (
                                  <div className="text-[10px] text-emerald-600 line-through">₦{basePrice.toLocaleString()}</div>
                                )}
                              </div>
                            </div>
                            {isAcc && (
                              <div className="text-[11px] text-rose-600">
                                Parts needed: {parts.map((p) => REPAIR_PART_MAP[p]?.name || p).join(', ')}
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
                              className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer tabular-nums ${
                                canAfford
                                  ? owned
                                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                                    : 'bg-sky-500 hover:bg-sky-600 text-white'
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {owned
                                ? `Import to Resell · ₦${price.toLocaleString()}`
                                : `Ship to Apapa · ₦${price.toLocaleString()}`}
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}

                  {importTab === 'PARTS' && (
                    <div className="space-y-2">
                      <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-700">
                        Import missing parts cheaper than local shops. Clear at Apapa Port (5270m), then deliver car + parts to a Mechanic.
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
                            className={`p-3 rounded-2xl border shadow-xs space-y-2 ${
                              neededByTasks > 0
                                ? 'bg-orange-50 border-orange-200'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-slate-900">
                                    {part.icon} {part.name}
                                  </span>
                                  {neededByTasks > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                                      Needed ({neededByTasks})
                                    </span>
                                  )}
                                  {ownedQty > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                                      Owned ×{ownedQty}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{part.desc}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                  Clearing: ₦{partClear.toLocaleString()} · Local: ₦{part.localPriceNaira.toLocaleString()}
                                </div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <div className="text-xs font-bold text-sky-700">
                                  ₦{partCost.toLocaleString()}
                                </div>
                                {pricing.isAgentPrice && (
                                  <div className="text-[10px] text-emerald-600 line-through">₦{part.importCostNaira.toLocaleString()}</div>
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
                              className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer tabular-nums ${
                                canAfford
                                  ? 'bg-sky-500 hover:bg-sky-600 text-white'
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              Import to Apapa · ₦{partCost.toLocaleString()}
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
                        <div key={pkg.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold text-slate-900">{pkg.name}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{pkg.desc}</div>
                            </div>
                            <Package className="w-5 h-5 text-emerald-600 shrink-0" />
                          </div>
                          <div className="flex justify-between text-[11px] tabular-nums">
                            <span className="text-slate-500">
                              Cost: ₦{goodsCost.toLocaleString()}{' '}
                              {pricing.isAgentPrice && <span className="line-through text-slate-400">₦{pkg.costNaira.toLocaleString()}</span>}
                            </span>
                            <span className="text-emerald-700 font-bold">
                              Payout: +₦{pkg.expectedProfitNaira.toLocaleString()}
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
                            className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer tabular-nums ${
                              canAfford ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            Order Container · ₦{goodsCost.toLocaleString()}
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
                        <div key={v.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                          <div className="flex justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold text-slate-900">{v.name} Engine</div>
                              <div className="text-[11px] text-orange-600 font-medium">
                                {vehicleMaintenance[v.id]?.engineKnocked ? 'Engine Knocked Out' : 'Replacement Block'}
                              </div>
                            </div>
                            <div className="text-right tabular-nums">
                              <span className="text-xs font-bold text-sky-700">₦{engPrice.toLocaleString()}</span>
                              {pricing.isAgentPrice && (
                                <div className="text-[10px] text-emerald-600 line-through">₦{baseEngPrice.toLocaleString()}</div>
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
                            className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer tabular-nums ${
                              canAfford ? 'bg-sky-500 hover:bg-sky-600 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            Import Engine · ₦{engPrice.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}

                  {importTab === 'MANIFEST' && (
                    <div className="space-y-2.5">
                      {importedResaleUnits.length > 0 && (
                        <div className="space-y-1.5 pb-2 border-b border-slate-200">
                          <div className="text-xs font-bold text-emerald-700">
                            Resale Stock ({importedResaleUnits.length})
                          </div>
                          {importedResaleUnits.map((unit) => {
                            const invested = (unit.costPaidNaira || 0) + (unit.clearingFeeNaira || 0);
                            const netProfit = unit.resaleValueNaira - invested;
                            return (
                              <div key={unit.id} className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                                <div className="flex items-start justify-between gap-2 text-xs">
                                  <div className="min-w-0">
                                    <div className="font-bold text-slate-900 truncate">{unit.title}</div>
                                    <div className="text-[11px] text-slate-600 tabular-nums">
                                      Cost: ₦{invested.toLocaleString()} · Net{' '}
                                      <span className={netProfit >= 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                                        {netProfit >= 0 ? '+' : '-'}₦{Math.abs(netProfit).toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right tabular-nums shrink-0">
                                    <div className="text-xs font-bold text-emerald-700">
                                      ₦{unit.resaleValueNaira.toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                                {onSellImportedVehicle && (
                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onSellImportedVehicle(unit.id, 'BANK')}
                                      className="py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                                    >
                                      Sell to Bank
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onSellImportedVehicle(unit.id, 'WALLET')}
                                      className="py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer"
                                    >
                                      Sell for Cash
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {importOrders.length === 0 ? (
                        <div className="p-5 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200">
                          No shipments yet. Order a car, container, or engine, then drive to Apapa Wharf (5270m) to clear customs.
                        </div>
                      ) : (
                        importOrders.map((ord) => (
                          <div key={ord.id} className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1 text-xs">
                            <div className="flex justify-between gap-2">
                              <span className="font-bold text-slate-900 truncate">{ord.title}</span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                  ord.cleared
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : (gameState.dayNumber || 1) >= ord.arrivalDay
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-sky-100 text-sky-700'
                                }`}
                              >
                                {ord.cleared
                                  ? 'Cleared'
                                  : (gameState.dayNumber || 1) >= ord.arrivalDay
                                    ? 'At Apapa Port'
                                    : `Arrives Day ${ord.arrivalDay}`}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums">
                              Clear customs at Apapa Wharf (5270m) · Fee ₦{ord.clearingFeeNaira.toLocaleString()}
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">Short-Let</h2>
                      <div className="text-[11px] text-slate-500">Hotels &amp; Rooftop Suites</div>
                    </div>
                  </div>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-[10px]">
                    <button
                      onClick={() => setShortLetPayFrom('BANK')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        shortLetPayFrom === 'BANK' ? 'bg-sky-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      onClick={() => setShortLetPayFrom('WALLET')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        shortLetPayFrom === 'WALLET' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  <div className="p-2.5 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Stay Length</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => setShortLetNights(n)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            shortLetNights === n ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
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
                      <div key={h.id} className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 truncate">{h.name}</span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                {h.floors}F
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
                                {hotelPower.badgeText}
                              </span>
                              {h.hasRooftopPool && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-semibold flex items-center gap-0.5">
                                  <Waves className="w-2.5 h-2.5" /> Pool
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {h.district} · {h.z}m
                            </div>
                            <div className="text-xs text-slate-600 mt-1">{h.tagline}</div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="text-xs font-bold text-orange-600">
                              ₦{h.nightlyRateNaira.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-slate-400">/ night</div>
                          </div>
                        </div>

                        {isBooked ? (
                          <button
                            type="button"
                            onClick={() => {
                              useDanfoStore.getState().setActiveGpsTarget({
                                id: 'gps-hotel-' + h.id,
                                name: h.name,
                                district: h.district || 'Lagos',
                                category: 'HOTEL',
                                x: h.x,
                                z: h.z,
                              });
                              addFeedMessage('📍 GPS pinned to ' + h.name + '! Drive or book OutDrive to check in.');
                              onClose();
                            }}
                            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs cursor-pointer"
                          >
                            📍 Pin GPS &amp; Drive / Take OutDrive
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
                            className={`w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer tabular-nums ${
                              canAfford
                                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            Book {shortLetNights} Night{shortLetNights > 1 ? 's' : ''} · ₦{total.toLocaleString()}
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">EkoDarkNet</h2>
                      <div className="text-[11px] text-slate-500">
                        {darkwebDownloaded
                          ? 'Deals, Hotspots & Insider Tips'
                          : phoneRooted
                          ? 'Rooted · Ready to Install'
                          : 'Bootloader Locked'}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700 tabular-nums">
                    Heat {streetHeat}/100
                  </span>
                </div>

                {!darkwebDownloaded ? (
                  <div className="flex-1 p-5 flex flex-col items-center justify-center text-center space-y-4 overflow-y-auto">
                    <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                      {phoneRooted ? <Download className="w-8 h-8 text-rose-600" /> : <Lock className="w-8 h-8 text-orange-500" />}
                    </div>
                    {!phoneRooted ? (
                      <>
                        <div className="space-y-1.5 max-w-xs">
                          <h3 className="text-base font-bold text-slate-900">Root Phone Required</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Your smartphone blocks encrypted sideloads. Flash <strong className="text-slate-900">EkoRoot (₦{PHONE_ROOT_COST_NAIRA.toLocaleString()})</strong> here or visit Computer Village Plaza (Ikeja).
                          </p>
                        </div>
                        <div className="w-full max-w-xs grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={!onRootPhone || gameState.walletNaira < PHONE_ROOT_COST_NAIRA}
                            onClick={() => onRootPhone?.('WALLET')}
                            className="py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer tabular-nums"
                          >
                            Root Cash · ₦{(PHONE_ROOT_COST_NAIRA / 1000).toFixed(0)}K
                          </button>
                          <button
                            type="button"
                            disabled={!onRootPhone || (gameState.bankBalanceNaira ?? 0) < PHONE_ROOT_COST_NAIRA}
                            onClick={() => onRootPhone?.('BANK')}
                            className="py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer tabular-nums"
                          >
                            Root Bank · ₦{(PHONE_ROOT_COST_NAIRA / 1000).toFixed(0)}K
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-1.5 max-w-xs">
                          <h3 className="text-base font-bold text-slate-900">Install EkoDarkNet</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Root access ready! Install EkoDarkNet to access buyers, hotspot routes, Ahmeda wholesale, dealers, and stock tips.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUpgradeChime();
                            onDownloadDarkweb?.();
                          }}
                          className="w-full max-w-xs py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>Install App Now</span>
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-1 p-2 bg-white border-b border-slate-200 text-[11px] font-bold shrink-0">
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('CUSTOMERS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'CUSTOMERS' ? 'bg-rose-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Buyers ({activeOrders.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('DEALS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'DEALS' ? 'bg-rose-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Deals ({DARKWEB_ILLEGAL_DEALS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('HOTSPOTS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'HOTSPOTS' ? 'bg-sky-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Hotspots
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('AHMEDA')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'AHMEDA' ? 'bg-emerald-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Ahmeda
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('DEALERS')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'DEALERS' ? 'bg-orange-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Dealers ({hiredDealers.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkwebTab('INSIDER')}
                        className={`py-1.5 rounded-lg cursor-pointer ${
                          darkwebTab === 'INSIDER' ? 'bg-sky-500 text-white' : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        Insider ({unresolvedTips.length})
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                      {/* Active Vehicle Hidden Storage */}
                      <div className="p-3 bg-white border border-rose-200 rounded-2xl shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-900 font-bold tabular-nums">
                            Hidden Stash ({totalVehicleUnits} pkg · {kushGrams || 0}g Kush)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedContactId('npc-drug-supplier');
                              setActiveApp('CONTACTS');
                            }}
                            className="text-[11px] text-orange-600 hover:underline font-bold cursor-pointer"
                          >
                            Text Supplier ➔
                          </button>
                        </div>
                        {totalVehicleUnits === 0 && (kushGrams || 0) === 0 ? (
                          <div className="text-[11px] text-slate-500">
                            No stock in this vehicle&apos;s secret compartment yet. Buy Deals below or order from Alhaji Musa.
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(activeVehicleStash).map(([dId, qty]) => {
                              if (!qty || qty <= 0) return null;
                              const spec = DRUG_MAP[dId as DrugItemId];
                              return (
                                <span
                                  key={dId}
                                  className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700"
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
                            <span className="text-xs text-slate-500 font-medium">
                              Direct Deliveries: {darkwebDeliveriesCompleted}
                            </span>
                            {onRefreshDarkwebOrders && (
                              <button
                                type="button"
                                onClick={onRefreshDarkwebOrders}
                                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-rose-600 cursor-pointer"
                              >
                                Refresh Buyers
                              </button>
                            )}
                          </div>

                          {activeOrders.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200 space-y-2.5">
                              <div>No active darkweb buyers right now.</div>
                              {onRefreshDarkwebOrders && (
                                <button
                                  type="button"
                                  onClick={onRefreshDarkwebOrders}
                                  className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer"
                                >
                                  Scan Feed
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
                                  className={`p-3 rounded-2xl border shadow-xs space-y-2 ${
                                    ord.accepted
                                      ? 'bg-emerald-50 border-emerald-200'
                                      : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-slate-900 truncate">
                                        {spec?.icon || '📦'} {ord.customerAlias} · {ord.qty}× {spec?.streetAlias || ord.drugId}
                                      </div>
                                      <div className="text-[11px] text-slate-500 truncate">
                                        {ord.stopName} ({ord.z}m)
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0 tabular-nums">
                                      <div className="text-xs font-bold text-emerald-700">
                                        +₦{ord.payoutNaira.toLocaleString()}
                                      </div>
                                      <div className={`text-[10px] font-semibold ${hasStock ? 'text-emerald-600' : 'text-rose-600'}`}>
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
                                    className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                                      ord.accepted
                                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                        : 'bg-rose-500 hover:bg-rose-600 text-white'
                                    }`}
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    <span>{ord.accepted ? 'GPS Locked · Drive to Buyer' : 'Accept & Pin Buyer'}</span>
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </>
                      )}

                      {darkwebTab === 'DEALS' && (
                        <div className="space-y-2">
                          <div className="text-xs text-slate-600 leading-snug">
                            Wholesale drops and heat-clearing packs. Sell bulk to Ahmeda (0% risk) or run hotspots for max payout.
                          </div>
                          {DARKWEB_ILLEGAL_DEALS.map((deal) => {
                            const canCash = gameState.walletNaira >= deal.costNaira;
                            const canBank = (gameState.bankBalanceNaira ?? 0) >= deal.costNaira;
                            return (
                              <div key={deal.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900">{deal.title}</div>
                                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                                      {deal.badge}
                                    </span>
                                  </div>
                                  <span className="text-xs font-bold text-orange-600 shrink-0 tabular-nums">
                                    ₦{deal.costNaira.toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-snug">{deal.description}</p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!canCash || !onBuyDarkwebDeal}
                                    onClick={() => onBuyDarkwebDeal?.(deal.id, 'WALLET')}
                                    className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer"
                                  >
                                    Buy Cash
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!canBank || !onBuyDarkwebDeal}
                                    onClick={() => onBuyDarkwebDeal?.(deal.id, 'BANK')}
                                    className="py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer"
                                  >
                                    Buy Bank
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {darkwebTab === 'HOTSPOTS' && (
                        <div className="space-y-2">
                          <div className="text-xs text-slate-600 leading-snug">
                            Live demand spikes across Lagos corners. Pin a hotspot on GPS for higher markup and higher heat risk.
                          </div>
                          {DRUG_BUYER_HOTSPOTS.map((hs) => (
                            <div key={hs.id} className="p-3 bg-white border border-sky-200 rounded-2xl shadow-xs space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold text-slate-900">{hs.name}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {hs.district} ({hs.z}m)
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                                  {hs.crowdTag}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {hs.hotDrugs.map((dId) => (
                                  <span key={dId} className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700">
                                    {DRUG_MAP[dId]?.icon} {DRUG_MAP[dId]?.streetAlias || dId}
                                  </span>
                                ))}
                                <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold">
                                  +{hs.heatGain} Heat/run
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 leading-snug">{hs.description}</p>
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
                                  className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Navigation className="w-3.5 h-3.5" />
                                  <span>Pin Hotspot ({hs.z}m)</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {darkwebTab === 'AHMEDA' && (
                        <div className="space-y-2.5">
                          <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-slate-900">👑 {AHMEDA_KINGPIN_INFO.name}</div>
                                <div className="text-[11px] text-slate-500">
                                  {AHMEDA_KINGPIN_INFO.district} ({AHMEDA_KINGPIN_INFO.z}m)
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                0% Heat Risk
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-snug">
                              Ahmeda buys your Kush and stash in bulk at wholesale (62% street value &amp; ₦{AHMEDA_KINGPIN_INFO.kushBulkRatePerGramNaira}/g Kush) with zero Street Heat.
                            </p>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Inventory Ready</span>
                                <span className="text-slate-900 font-bold tabular-nums">{totalDrugUnitsAll} pkg · {kushGrams || 0}g Kush</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Bulk Quote</span>
                                <span className="text-emerald-700 font-bold tabular-nums">₦{ahmedaBulkQuote.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Lifetime Sold</span>
                                <span className="text-orange-600 font-bold tabular-nums">₦{ahmedaTotalBulkSoldNaira.toLocaleString()}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={ahmedaBulkQuote <= 0 || !onSellBulkToAhmeda}
                                onClick={() => onSellBulkToAhmeda?.('WALLET')}
                                className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer"
                              >
                                Sell Cash
                              </button>
                              <button
                                type="button"
                                disabled={ahmedaBulkQuote <= 0 || !onSellBulkToAhmeda}
                                onClick={() => onSellBulkToAhmeda?.('BANK')}
                                className="py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer"
                              >
                                Sell Bank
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
                                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Navigation className="w-3.5 h-3.5 text-orange-600" />
                                <span>Pin Ahmeda on GPS ({AHMEDA_KINGPIN_INFO.z}m)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {darkwebTab === 'DEALERS' && (!dealersUnlocked ? (
                        <div className="p-5 bg-white border border-slate-200 rounded-2xl text-center space-y-2">
                          <Lock className="w-7 h-7 text-orange-500 mx-auto" />
                          <div className="text-xs font-bold text-slate-900">Street Dealers Locked</div>
                          <p className="text-xs text-slate-600 leading-snug">
                            Complete at least <strong className="text-slate-900">2 Darkweb Buyer deliveries</strong> first ({darkwebDeliveriesCompleted}/2 completed).
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-slate-600">
                            Hired dealers move units from your vehicle Hidden Storage every day and send cash minus their cut.
                          </p>
                          {STREET_DEALER_CANDIDATES.map((cand) => {
                            const hiredRec = (hiredDealers || []).find((d) => d.id === cand.id);
                            const isHired = hiredIds.has(cand.id) && Boolean(hiredRec);
                            const canAfford = gameState.walletNaira >= cand.hireFeeNaira;
                            return (
                              <div key={cand.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-xs font-bold text-slate-900">{cand.name}</div>
                                    <div className="text-[11px] text-orange-600 font-semibold">
                                      {cand.district} · {hiredRec?.dailyCapacity ?? cand.dailyCapacity} units/day · {cand.cutPercent}% cut
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">{cand.bio}</div>
                                  </div>
                                </div>
                                {isHired && hiredRec ? (
                                  <div className="space-y-1.5">
                                    <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px] tabular-nums">
                                      <span className="text-slate-600">Moved: <strong className="text-slate-900">{hiredRec.unitsSold || 0}</strong> units</span>
                                      <span className="text-emerald-700 font-bold">Earned: ₦{(hiredRec.totalEarnedNaira || 0).toLocaleString()}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => onToggleStreetDealer?.(cand.id)}
                                        className={`py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                                          hiredRec.active
                                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                      >
                                        {hiredRec.active ? 'Active (Pause)' : 'Paused (Resume)'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={gameState.walletNaira < 75_000 || !onUpgradeStreetDealer}
                                        onClick={() => onUpgradeStreetDealer?.(cand.id)}
                                        className="py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold cursor-pointer"
                                      >
                                        +4 Cap · ₦75K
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
                                    className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer tabular-nums"
                                  >
                                    Hire Dealer · ₦{cand.hireFeeNaira.toLocaleString()}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ))}

                      {darkwebTab === 'INSIDER' && (
                        <div className="space-y-2.5">
                          <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-2xl space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-sky-900">NGX Insider Desk</span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-sky-200 text-sky-700 text-[10px] font-bold">
                                70% Hit Rate
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 leading-snug">
                              Buy next-day NGX stock movement leaks with 70% accuracy. Check 9ja Stocks after getting the tip.
                            </p>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!onBuyInsiderStockTip || gameState.walletNaira < INSIDER_STOCK_TIP_COST_NAIRA}
                                onClick={() => onBuyInsiderStockTip?.('WALLET')}
                                className="py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer tabular-nums"
                              >
                                Tip Cash · ₦{(INSIDER_STOCK_TIP_COST_NAIRA / 1000).toFixed(0)}K
                              </button>
                              <button
                                type="button"
                                disabled={!onBuyInsiderStockTip || (gameState.bankBalanceNaira ?? 0) < INSIDER_STOCK_TIP_COST_NAIRA}
                                onClick={() => onBuyInsiderStockTip?.('BANK')}
                                className="py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer tabular-nums"
                              >
                                Tip Bank · ₦{(INSIDER_STOCK_TIP_COST_NAIRA / 1000).toFixed(0)}K
                              </button>
                            </div>
                          </div>

                          {(insiderStockTips || []).length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200">
                              No insider stock leaks yet. Purchase a leak above before the next market day.
                            </div>
                          ) : (
                            (insiderStockTips || []).map((tip) => (
                              <div
                                key={tip.id}
                                className={`p-3 rounded-2xl border space-y-1 text-xs ${
                                  tip.resolved
                                    ? 'bg-slate-100 border-slate-200 text-slate-500'
                                    : tip.predictedDirection === 'UP'
                                    ? 'bg-emerald-50 border-emerald-200 text-slate-800'
                                    : 'bg-rose-50 border-rose-200 text-slate-800'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-slate-900">
                                    {tip.predictedDirection === 'UP' ? '📈' : '📉'} {tip.ticker} · {tip.predictedDirection}
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-sky-700">
                                    {tip.resolved || curDayNow >= tip.targetDay ? 'Settled' : `Day ${tip.targetDay} · ${tip.accuracyPercent}%`}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-snug">{tip.summary}</p>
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="font-bold text-sm text-rose-600 tracking-tight">rareBnB</h2>
                      <div className="text-[11px] text-slate-500">Homes, Hosting &amp; Leases</div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[10px] text-slate-400">Hosting Yield</div>
                    <div className="text-[11px] font-bold text-emerald-700">
                      +₦{estNightlyPassive.toLocaleString()}/nt · +₦{estMonthlyPassive.toLocaleString()}/mo
                    </div>
                  </div>
                </div>

                {/* Sub-tabs */}
                <div className="p-2.5 pb-0 shrink-0">
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setRareBnbTab('MY_UNITS')}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        rareBnbTab === 'MY_UNITS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      My Homes ({propsList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRareBnbTab('MARKET')}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        rareBnbTab === 'MARKET' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Rent / Buy Homes
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
                  {rareBnbTab === 'MY_UNITS' ? (
                    <>
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-2 font-medium">
                        <span>Active Listings: {activeRareBnbCount}</span>
                        <button
                          type="button"
                          onClick={() => {
                            let listed = 0;
                            propsList.forEach((p) => {
                              if (!isPropActive(p) && !p.isListedOnRareBnb && onToggleRareBnbListing) {
                                onToggleRareBnbListing(p.id);
                                listed += 1;
                              }
                            });
                            addFeedMessage(listed > 0 ? '👔 HR Auto-Listed ' + listed + ' properties on RareBnb!' : '👔 HR: All spare properties are already listed on RareBnb.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black cursor-pointer"
                        >
                          👔 HR Auto-List All
                        </button>
                      </div>

                      {propsList.map((prop) => {
                        const isLive = isPropActive(prop);
                        const billingMode = prop.rareBnbBillingMode || getRareBnbBillingMode(prop.houseId, prop.unitType);
                        const payoutPerCycle =
                          billingMode === 'MONTHLY'
                            ? Math.round(prop.rareBnbNightlyRateNaira * 30 * 0.65)
                            : Math.round(prop.rareBnbNightlyRateNaira * 0.65);
                        const canStopRent = prop.tenure === 'RENTED' && !isLive && Boolean(onSellProperty);
                        const canSellHouse = prop.tenure === 'OWNED' && !isLive && prop.purchasePriceNaira > 0 && Boolean(onSellProperty);
                        const houseSellPrice = Math.round((prop.purchasePriceNaira || 0) * 0.70);
                        return (
                          <div
                            key={prop.id}
                            className={`p-3.5 rounded-2xl border shadow-xs space-y-2.5 ${
                              isLive
                                ? 'bg-emerald-50 border-emerald-200'
                                : prop.isListedOnRareBnb
                                ? 'bg-rose-50 border-rose-200'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-slate-900 truncate">{prop.title}</span>
                                  {prop.unitType && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold">
                                      {prop.unitType}
                                    </span>
                                  )}
                                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                    {prop.tenure}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                      billingMode === 'MONTHLY'
                                        ? 'bg-sky-100 text-sky-700'
                                        : 'bg-rose-100 text-rose-700'
                                    }`}
                                  >
                                    {billingMode === 'MONTHLY' ? 'Monthly' : 'Per Night'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {prop.location} · {prop.parkingSlots > 0 ? `${prop.parkingSlots} Free Parking` : 'Street Parking'}
                                </div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <div className="text-[10px] text-slate-400">{billingMode === 'MONTHLY' ? 'Monthly' : 'Nightly'}</div>
                                <div className="text-xs font-bold text-rose-600">
                                  ₦{payoutPerCycle.toLocaleString()}/{billingMode === 'MONTHLY' ? 'mo' : 'nt'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-slate-600 border-t border-slate-200/70 pt-2 tabular-nums">
                              <span>Earned: ₦{(prop.rareBnbTotalEarnedNaira || 0).toLocaleString()}</span>
                              <span className="font-semibold">
                                {isLive
                                  ? 'Living Inside'
                                  : prop.isListedOnRareBnb
                                  ? 'Hosting Guests'
                                  : 'Vacant'}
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
                                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                                  isLive
                                    ? 'bg-emerald-100 border border-emerald-200 text-emerald-800 cursor-default'
                                    : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                }`}
                              >
                                {isLive ? 'Living Inside' : 'Live Inside'}
                              </button>
                              <button
                                type="button"
                                disabled={isLive || !onToggleRareBnbListing}
                                onClick={() => {
                                  onToggleRareBnbListing?.(prop.id);
                                  soundEngine.playCoin();
                                }}
                                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                                  isLive
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    : prop.isListedOnRareBnb
                                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                                    : 'bg-rose-500 hover:bg-rose-600 text-white'
                                }`}
                              >
                                {isLive
                                  ? 'Move Out to Host'
                                  : prop.isListedOnRareBnb
                                  ? 'Pause Listing'
                                  : 'List on rareBnB'}
                              </button>
                            </div>
                            {canStopRent && (
                              <button
                                type="button"
                                onClick={() => onSellProperty?.(prop.id)}
                                className="w-full py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] cursor-pointer"
                              >
                                🛑 Stop Renting This Property
                              </button>
                            )}
                            {canSellHouse && (
                              <button
                                type="button"
                                onClick={() => onSellProperty?.(prop.id, 'BANK')}
                                className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer tabular-nums"
                              >
                                Sell House (-30% Loss) · ₦{houseSellPrice.toLocaleString()}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
                        <button
                          type="button"
                          onClick={() => setRareBnbPayFrom('BANK')}
                          className={`py-1.5 rounded-lg font-bold cursor-pointer tabular-nums ${
                            rareBnbPayFrom === 'BANK' ? 'bg-sky-500 text-white' : 'text-slate-600'
                          }`}
                        >
                          Bank: ₦{(gameState.bankBalanceNaira ?? 0).toLocaleString()}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRareBnbPayFrom('WALLET')}
                          className={`py-1.5 rounded-lg font-bold cursor-pointer tabular-nums ${
                            rareBnbPayFrom === 'WALLET' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                          }`}
                        >
                          Cash: ₦{gameState.walletNaira.toLocaleString()}
                        </button>
                      </div>

                      {/* 2004 Apartments Unit Picker */}
                      <div className="p-3.5 rounded-2xl bg-white border border-orange-200 shadow-xs space-y-2.5">
                        <div>
                          <div className="text-xs font-bold text-slate-900">2004 Apartments (14 Floors · VI)</div>
                          <div className="text-[11px] text-slate-500">Monthly rent or outright buy</div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {APARTMENTS_2004_UNITS.map((u) => (
                            <button
                              key={u.unitType}
                              type="button"
                              onClick={() => setRareBnb2004Unit(u.unitType)}
                              className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                                rareBnb2004Unit === u.unitType
                                  ? 'bg-orange-500 text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {u.unitType}
                            </button>
                          ))}
                        </div>
                        {(() => {
                          const unit = APARTMENTS_2004_UNITS.find((u) => u.unitType === rareBnb2004Unit) || APARTMENTS_2004_UNITS[0];
                          return (
                            <div className="space-y-2 pt-0.5">
                              <div className="text-xs text-slate-600 flex items-center justify-between">
                                <span>{unit.label} · {unit.yearlyRangeLabel}</span>
                                <span className="text-sky-700 font-semibold">
                                  {unit.parkingSlots > 0 ? `${unit.parkingSlots} Free Parking` : '0 Parking'}
                                </span>
                              </div>
                              <div className="text-xs text-rose-600 font-semibold tabular-nums">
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
                                  className="py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer tabular-nums"
                                >
                                  Rent ₦{(unit.monthlyRentNaira / 1000).toFixed(0)}k/mo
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
                                  className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer tabular-nums"
                                >
                                  Buy ₦{(unit.salePriceNaira / 1_000_000).toFixed(0)}M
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
                        const isIkoyiLocked = tier.id === 'IKOYI_DUPLEX' && !ikoyiUnlocked;
                        const nightly =
                          tier.id === 'IKOYI_DUPLEX'
                            ? 350_000
                            : tier.id === 'LEKKI_DUPLEX'
                            ? 280_000
                            : tier.id === 'FLAT_3BED'
                            ? 65_000
                            : 35_000;
                        return (
                          <div key={tier.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-slate-900">{tier.title}</div>
                                <div className="text-[11px] text-slate-500">
                                  {loc?.locationName || tier.location} · {parking > 0 ? `${parking} Free Parking` : 'Street Parking'}
                                </div>
                              </div>
                              <span className="text-xs text-rose-600 font-bold shrink-0 tabular-nums">
                                ₦{nightly.toLocaleString()}/nt
                              </span>
                            </div>
                            {isIkoyiLocked ? (
                              <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-[11px] font-bold text-center">
                                🔒 Meet Alhaji Bangote (Bangote Refinery, 11,260m) to unlock Ikoyi
                              </div>
                            ) : (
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
                                  className="py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer tabular-nums"
                                >
                                  Rent ₦{tier.rentCost.toLocaleString()}/mo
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
                                  className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer tabular-nums"
                                >
                                  Buy {tier.purchaseCost >= 1_000_000 ? `₦${(tier.purchaseCost / 1_000_000).toFixed(0)}M` : `₦${tier.purchaseCost.toLocaleString()}`}
                                </button>
                              </div>
                            )}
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-slate-900 tracking-tight truncate">
                        9ja Stocks
                      </h2>
                      <div className="text-[11px] text-slate-500 truncate">
                        NGX Equities · Bank Settlement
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
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      title="Sync share prices with live TundeHeadbutt market news"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Tick</span>
                    </button>
                  )}
                </div>

                <div className="p-3 bg-white border-b border-slate-200 space-y-2 shrink-0">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] font-semibold text-emerald-700">Equities Value</div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        ₦{Math.round(stockValue).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                      <div className="text-[10px] font-semibold text-sky-700">Bank Power</div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        ₦{bankCash.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-[11px] text-slate-700 leading-snug">
                    <span className="font-bold text-orange-700">Market Wire: </span>
                    {nv.lastMarketHeadlineDriver || 'TundeHeadbutt market headlines shift NGX stock prices daily.'}
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-emerald-700 font-bold">
                        {hasInternetGlobal ? '● Live Chart Feed' : '○ Chart Paused'}
                      </span>
                      <span className="text-slate-500">
                        {DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min
                      </span>
                    </div>
                    <div className="flex items-end gap-1 h-5">
                      {[38, 52, 46, 65, 58, 72, 61, 79, 68, 84].map((baseH, idx) => {
                        const wave = hasInternetGlobal ? ((nt5PulseTick + idx) % 4) * 5 - 6 : 0;
                        const hPct = Math.max(18, Math.min(100, baseH + wave));
                        return (
                          <div
                            key={idx}
                            className={`flex-1 rounded-t transition-all duration-500 ${
                              hasInternetGlobal ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  {efccFrozenNaira > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 tabular-nums">
                      LFCC Lien Active: ₦{efccFrozenNaira.toLocaleString()} under audit review.
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {(insiderStockTips || []).filter((t) => !t.resolved).map((tip) => (
                    <div
                      key={tip.id}
                      className={`p-3 rounded-2xl border text-xs space-y-1 ${
                        tip.predictedDirection === 'UP'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          Insider Tip: {tip.ticker} ({tip.predictedDirection})
                        </span>
                        <span className="text-sky-700">Day {tip.targetDay}</span>
                      </div>
                      <div className="text-[11px] text-slate-700 leading-snug">{tip.summary}</div>
                    </div>
                  ))}
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title={`No Data — 9ja Stocks Offline (${DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min)`}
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
                      <div key={stock.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span>{stock.icon}</span>
                              <span className="text-xs font-bold text-slate-900 truncate">{stock.name}</span>
                              <span className="text-[10px] font-semibold text-slate-400">{stock.ticker}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{stock.description}</div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="text-xs font-bold text-slate-900">
                              ₦{price.toLocaleString()}
                            </div>
                            <div className={`text-[11px] font-bold flex items-center justify-end gap-0.5 ${pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              <span>{pct >= 0 ? '+' : ''}{pct.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 tabular-nums">
                          <span className="text-slate-600">
                            Owned: <strong className="text-slate-900">{sharesHeld.toLocaleString()} sh</strong>
                          </span>
                          <span className={`font-bold ${unrealized >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {sharesHeld > 0 ? `${unrealized >= 0 ? '+' : '-'}₦${Math.abs(unrealized).toLocaleString()} P&L` : stock.sector}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="grid grid-cols-4 gap-1.5">
                            {[50_000, 500_000, 5_000_000].map((amt) => (
                              <button
                                key={amt}
                                type="button"
                                disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash < amt}
                                onClick={() => {
                                  if (onTradeNaijaVestAsset?.(stock.id, 'BUY', amt)) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="min-h-[36px] py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 border border-emerald-200 text-emerald-700 font-bold text-xs cursor-pointer tabular-nums"
                              >
                                +₦{amt >= 1_000_000 ? (amt / 1_000_000) + 'M' : (amt / 1000).toFixed(0) + 'k'}
                              </button>
                            ))}
                            <button
                              type="button"
                              disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash <= 0}
                              onClick={() => {
                                if (onTradeNaijaVestAsset?.(stock.id, 'BUY', bankCash)) {
                                  soundEngine.playCoin();
                                }
                              }}
                              className="min-h-[36px] py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer"
                            >
                              MAX
                            </button>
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
                              className="min-h-[34px] py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-35 border border-rose-200 text-rose-700 font-bold text-xs cursor-pointer"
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
                              className="min-h-[34px] py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-35 text-white font-bold text-xs cursor-pointer"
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
              <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
                <div className="h-12 bg-white border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveApp('HOME')}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-slate-900 tracking-tight truncate">
                        9jaVest
                      </h2>
                      <div className="text-[11px] text-slate-500 truncate">
                        Crypto Markets &amp; BTC Bridge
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
                      className="px-2.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      title="Sync crypto prices with live TundeHeadbutt market news"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Tick</span>
                    </button>
                  )}
                </div>

                {/* Live Summary Header */}
                <div className="p-3 bg-white border-b border-slate-200 space-y-2 shrink-0">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200">
                      <div className="text-[10px] font-semibold text-orange-700">Holdings</div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        ₦{totalCryptoValue.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                      <div className="text-[10px] font-semibold text-sky-700">Bank Power</div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        ₦{bankCash.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-[11px] text-slate-700 leading-snug">
                    <span className="font-bold text-orange-700">Crypto Wire: </span>
                    {nv.lastMarketHeadlineDriver || 'Buy clean BTC or altcoins with Naira and send BTC to your Laptop. Stolen Laptop BTC must be washed via Wire Cole, Ramazon, or a CBC Store.'}
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-orange-600 font-bold">
                        {hasInternetGlobal ? '● Live Crypto Chart' : '○ Chart Paused'}
                      </span>
                      <span className="text-slate-500">
                        {DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min
                      </span>
                    </div>
                    <div className="flex items-end gap-1 h-5">
                      {[44, 60, 52, 74, 66, 82, 59, 77, 86, 71].map((baseH, idx) => {
                        const wave = hasInternetGlobal ? ((nt5PulseTick + idx) % 4) * 5 - 6 : 0;
                        const hPct = Math.max(18, Math.min(100, baseH + wave));
                        return (
                          <div
                            key={idx}
                            className={`flex-1 rounded-t transition-all duration-500 ${
                              hasInternetGlobal ? 'bg-orange-500' : 'bg-slate-300'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  {efccFrozenNaira > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 tabular-nums">
                      LFCC Lien Active: ₦{efccFrozenNaira.toLocaleString()} flagged/frozen in audit review.
                    </div>
                  )}
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-2 bg-white border-b border-slate-200 text-xs font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => setNaijaVestTab('CRYPTO')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      naijaVestTab === 'CRYPTO' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Markets ({NAIJAVEST_CRYPTO.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setNaijaVestTab('PORTFOLIO')}
                    className={`py-1.5 rounded-lg cursor-pointer ${
                      naijaVestTab === 'PORTFOLIO' ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Wallet &amp; Bridge
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {!hasInternetGlobal && (
                    <NoDataPromptBanner
                      title={`No Data — 9jaVest Offline (${DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/min)`}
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
                          <div key={coin.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-orange-600">{coin.icon}</span>
                                  <span className="text-xs font-bold text-slate-900 truncate">{coin.name}</span>
                                  <span className="text-[10px] font-semibold text-slate-400">{coin.ticker}</span>
                                  {coin.hackOnly && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[9px] font-bold text-rose-700">
                                      Hack-Only
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{coin.description}</div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <div className="text-xs font-bold text-slate-900">
                                  ₦{price.toLocaleString()}
                                </div>
                                <div className={`text-[11px] font-bold ${pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[11px] bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 tabular-nums">
                              <span className="text-orange-700">
                                Spot: <strong className="text-slate-900">{held.toFixed(coin.id === 'USDT' || coin.id === 'DOGE' ? 2 : 5)} {coin.ticker}</strong>
                              </span>
                              <span className="text-slate-600 font-medium">
                                ≈ ₦{nairaEq.toLocaleString()}
                              </span>
                            </div>

                            {coin.hackOnly ? (
                              <div className="space-y-2">
                                <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 leading-snug">
                                  Naira BTC buys are disabled. Earn BTC on Laptop, import on the Bridge tab, then swap into altcoins.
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
                                    className="min-h-[38px] py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-35 border border-rose-200 text-rose-700 font-bold text-xs cursor-pointer"
                                  >
                                    Cash Out 50%
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setNaijaVestTab('PORTFOLIO')}
                                    className="min-h-[38px] py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 font-bold text-xs cursor-pointer"
                                  >
                                    Swap / Bridge ➔
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <div className="grid grid-cols-4 gap-1.5">
                                  {[50_000, 500_000, 5_000_000].map((amt) => (
                                    <button
                                      key={amt}
                                      type="button"
                                      disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash < amt}
                                      onClick={() => {
                                        if (onTradeNaijaVestAsset?.(coin.id, 'BUY', amt)) {
                                          soundEngine.playCoin();
                                        }
                                      }}
                                      className="min-h-[36px] py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 disabled:opacity-40 border border-orange-200 text-orange-700 font-bold text-xs cursor-pointer tabular-nums"
                                    >
                                      +₦{amt >= 1_000_000 ? (amt / 1_000_000) + 'M' : (amt / 1000).toFixed(0) + 'k'}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    disabled={!hasInternetGlobal || !onTradeNaijaVestAsset || bankCash <= 0}
                                    onClick={() => {
                                      if (onTradeNaijaVestAsset?.(coin.id, 'BUY', bankCash)) {
                                        soundEngine.playCoin();
                                      }
                                    }}
                                    className="min-h-[36px] py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer"
                                  >
                                    MAX
                                  </button>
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
                                    className="min-h-[34px] py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-35 border border-rose-200 text-rose-700 font-bold text-xs cursor-pointer"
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
                                    className="min-h-[34px] py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-35 text-white font-bold text-xs cursor-pointer"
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
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                        <div className="text-xs font-bold text-slate-900">Your Crypto Positions</div>
                        {NAIJAVEST_CRYPTO.every((a) => (nv.cryptoHoldings[a.id as CryptoSymbol] || 0) <= 0) ? (
                          <div className="text-xs text-slate-500">
                            No coins held yet. Buy any of the 8 altcoins with Naira or import hacked BTC from your Laptop.
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100">
                            {NAIJAVEST_CRYPTO.map((a) => {
                              const qty = nv.cryptoHoldings[a.id as CryptoSymbol] || 0;
                              if (qty <= 0) return null;
                              const price = prices[a.id] || a.basePriceNaira;
                              const val = Math.round(qty * price);
                              return (
                                <div key={a.id} className="py-2 flex items-center justify-between text-xs">
                                  <div>
                                    <div className="text-slate-900 font-bold">{a.icon} {a.name}</div>
                                    <div className="text-[11px] text-slate-500 tabular-nums">
                                      {qty.toFixed(a.id === 'USDT' || a.id === 'DOGE' ? 2 : 5)} {a.ticker}
                                    </div>
                                  </div>
                                  <div className="text-right font-bold text-orange-600 tabular-nums">
                                    ₦{val.toLocaleString()}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Swap Spot BTC into Altcoins */}
                      <div className="p-3.5 rounded-2xl bg-white border border-orange-200 shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-bold text-slate-900">
                            Swap BTC ➔ Altcoins
                          </div>
                          <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                            Spot BTC: {btcHold.toFixed(5)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-snug">
                          Convert Spot BTC into USDT, ETH, SOL or any altcoin (1.5% DEX fee) before cashing out to your bank.
                        </p>
                        <div className="grid grid-cols-4 gap-1">
                          {altcoins.map((alt) => (
                            <button
                              key={alt.id}
                              type="button"
                              onClick={() => setBtcSwapTarget(alt.id as Exclude<CryptoSymbol, 'BTC'>)}
                              className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ${
                                btcSwapTarget === alt.id
                                  ? 'bg-orange-500 text-white border-orange-500'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 tabular-nums outline-none focus:border-orange-400 focus:bg-white"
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
                            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer shrink-0"
                          >
                            Swap ➔ {btcSwapTarget}
                          </button>
                        </div>
                      </div>

                      {/* Two-Way BTC Bridge with Indoor Laptop Darkweb Wallet */}
                      <div className="p-3.5 rounded-2xl bg-white border border-sky-200 shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Bitcoin className="w-4 h-4 text-orange-500" />
                            <span>Laptop &harr; 9jaVest Bridge</span>
                          </div>
                          <span className="text-[11px] font-bold text-orange-600 tabular-nums">
                            Laptop: {laptopBtcBalance.toFixed(5)} BTC
                          </span>
                        </div>
                        {wireStatus === 'ACCEPTED' || laptopOwned ? (
                          <>
                            <p className="text-xs text-slate-600 leading-snug">
                              Buy clean BTC on 9jaVest and send Spot BTC to your Laptop for Ramazon orders (Spot BTC: <strong className="text-slate-900">{btcHold.toFixed(5)}</strong> ≈ ₦{Math.round(btcHold * btcPrice).toLocaleString()}). Direct deposits of stolen Laptop BTC into 9jaVest are blocked.
                            </p>

                            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                              <div className="text-[11px] text-rose-700 font-bold">
                                1. Stolen Laptop BTC ➔ 9jaVest (Blocked)
                              </div>
                              <p className="text-[11px] text-slate-600 leading-snug">
                                You cannot send hacked BTC directly from Laptop to 9jaVest. Launder it through <strong>Wire Cole</strong>, <strong>Ramazon imports on your Laptop</strong>, or open a <strong>CBC Store in MyBiz</strong> with a Company Account.
                              </p>
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('MY_BIZ')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] cursor-pointer"
                                >
                                  Open MyBiz CBC Store
                                </button>
                                <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 font-semibold text-[11px]">
                                  Ramazon is on Laptop PC
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-1.5 border-t border-slate-200">
                              <div className="text-[11px] text-sky-700 font-bold">
                                2. Send BTC to Laptop Wallet
                              </div>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  step="0.0005"
                                  min="0.0001"
                                  value={btcTransferAmount}
                                  onChange={(e) => setBtcTransferAmount(e.target.value)}
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 tabular-nums outline-none focus:border-sky-400 focus:bg-white"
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
                                  className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs cursor-pointer shrink-0"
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
                                    className="py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 disabled:opacity-35 border border-sky-200 text-xs font-semibold text-sky-700 cursor-pointer tabular-nums"
                                  >
                                    Send {preset}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="text-[11px] text-slate-500 flex justify-between">
                              <span>Privacy: {laptopPrivacyTier}</span>
                              <span>LFCC Trace: {efccTraceMeter}%</span>
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-slate-500 leading-snug">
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
          {/* APP: APP MARKET, 7-DIGIT DIALER, NETWORK, HOTSPOT, QCASH */}
          {/* ======================================================== */}
          {(activeApp === 'APP_MARKET' ||
            activeApp === 'DIALER' ||
            activeApp === 'DATA_SETTINGS' ||
            activeApp === 'HOTSPOT' ||
            activeApp === 'QCASH' ||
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
              DIALER: 'Phone & Contacts',
              DATA_SETTINGS: 'SIM & Wi-Fi',
              HOTSPOT: 'Personal Hotspot',
              QCASH: 'Qcash Loans',
              YTUBE: 'YTUBE Stream',
            };
            const openFromMarket = (id: DownloadableAppId) => {
              if (id === 'ads_app') {
                setShowBillboardAdmin(true);
                return;
              }
              if (id === 'rankings') {
                if (onOpenLeaderboard) {
                  onClose();
                  onOpenLeaderboard();
                }
                return;
              }
              if (id === 'maps') {
                if (onOpenWorldMap) {
                  onClose();
                  onOpenWorldMap();
                } else {
                  setActiveApp('GUIDE');
                }
                return;
              }
              const targetHomeId = MARKET_ID_TO_HOME_APP[id];
              if (targetHomeId) {
                setActiveApp(targetHomeId as PhoneApp);
              }
            };
            const ytubeChannels = [
              { title: 'Burna & Wizkid — Eko Live Set (HD)', tag: 'Music · 6.0 MB/min', desc: 'Afrobeats festival highlights from Tafawa Balewa Square.' },
              { title: 'Lagos Traffic Insider: 3MB & Lekki Toll', tag: 'News · 6.0 MB/min', desc: 'Live Danfo corridor advisories, LASTWA alerts & fuel queues.' },
              { title: 'Danfo Turbo Build & Night Drift Highlights', tag: 'Cars · 6.0 MB/min', desc: 'Street tuners at Lekki Phase 1 testing twin-scroll setups.' },
            ];
            const activeChannel = ytubeChannels[ytubeChannelIdx % ytubeChannels.length];
            return (
              <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
                <div className="h-12 border-b border-slate-200 px-3.5 flex items-center gap-2.5 shrink-0 bg-white">
                  <button
                    onClick={() => setActiveApp('HOME')}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xs font-black text-slate-900 truncate">{titleMap[activeApp]}</h2>
                    <button
                      type="button"
                      onClick={() => setActiveApp('DATA_SETTINGS')}
                      className="text-[10px] text-slate-500 hover:text-sky-600 truncate cursor-pointer text-left"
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
                  {activeApp === 'DIALER' && (() => {
                    const curZ = currentDistanceMeters ?? gameState.distanceTraveledMeters ?? 0;
                    const nearestMech = WORLD_MECHANIC_COMPOUNDS.reduce((best, item) =>
                      Math.abs(item.z - curZ) < Math.abs(best.z - curZ) ? item : best
                    );
                    const mechDist = Math.round(Math.abs(nearestMech.z - curZ));
                    const towFee = Math.min(5500, 1500 + Math.round(mechDist * 3));
                    const totalFunds = gameState.walletNaira + (gameState.bankBalanceNaira || 0);
                    const dispatch112Service = (svc: 'SERVICE' | 'TOW' | 'FIRE') => {
                      setEmergencyPromptLine(null);
                      if (svc === 'TOW') {
                        if (onRequestTow && totalFunds >= towFee) {
                          soundEngine.playPosBeep(true);
                          onClose();
                          onRequestTow('MECHANIC', nearestMech.name, towFee);
                          addFeedMessage(`📞 Dialed 112: Tow Truck dispatched to ${nearestMech.name} (₦${towFee.toLocaleString()}).`);
                          return;
                        }
                        if (!onRequestTow) {
                          setEmergencyStatus('🚛 Start driving on the road first to dispatch a Tow Truck.');
                        } else {
                          setEmergencyStatus(`🚛 Need ₦${towFee.toLocaleString()} for Tow Truck to ${nearestMech.name}.`);
                        }
                        setActiveApp('TOW');
                        return;
                      }
                      setEmergencyService(svc);
                      setEmergencyEtaSec(15);
                      const label = svc === 'FIRE' ? 'Fire Truck' : 'Roadside Service';
                      setEmergencyStatus(`📞 Dialed 112 · ${label} dispatched! Arriving in 15s...`);
                      addFeedMessage(`🚨 Dialed 112: ${label} unit dispatched to your location.`);
                    };
                    const dispatch911Police = () => {
                      setEmergencyPromptLine(null);
                      setEmergencyService('POLICE');
                      setEmergencyEtaSec(15);
                      setEmergencyStatus('📞 Dialed 911 · Police dispatched! Arriving in 15s...');
                      addFeedMessage('👮 Dialed 911: Nigeria Police unit dispatched to your location.');
                    };
                    return (
                    <>
                    <div className="mb-2.5 p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/45 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10.5px] font-black text-rose-200">
                        <span>🚨 Dial 112: Service / Tow / Fire · 911: Police</span>
                        {emergencyEtaSec > 0 && (
                          <span className="font-mono text-amber-300 shrink-0">ETA: {emergencyEtaSec}s</span>
                        )}
                      </div>

                      {emergencyPromptLine === '112' && (
                        <div className="rounded-lg bg-slate-950/85 border border-amber-400/50 p-2 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black text-amber-200">
                            <span>📞 112 Dispatch — Choose a service</span>
                            <button
                              type="button"
                              onClick={() => setEmergencyPromptLine(null)}
                              className="text-slate-300 hover:text-white cursor-pointer px-1"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => dispatch112Service('SERVICE')}
                              className="py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[9.5px] cursor-pointer"
                            >
                              🔧 Service
                            </button>
                            <button
                              type="button"
                              onClick={() => dispatch112Service('TOW')}
                              className="py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-black text-[9.5px] cursor-pointer"
                              title={`Tow to ${nearestMech.name} (₦${towFee.toLocaleString()})`}
                            >
                              🚛 Tow
                            </button>
                            <button
                              type="button"
                              onClick={() => dispatch112Service('FIRE')}
                              className="py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[9.5px] cursor-pointer"
                            >
                              🚒 Fire Truck
                            </button>
                          </div>
                        </div>
                      )}

                      {emergencyPromptLine === '911' && (
                        <div className="rounded-lg bg-slate-950/85 border border-blue-400/50 p-2 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black text-blue-200">
                            <span>📞 911 — Call Police Emergency?</span>
                            <button
                              type="button"
                              onClick={() => setEmergencyPromptLine(null)}
                              className="text-slate-300 hover:text-white cursor-pointer px-1"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={dispatch911Police}
                              className="py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] cursor-pointer"
                            >
                              👮 Call Police
                            </button>
                            <button
                              type="button"
                              onClick={() => setEmergencyPromptLine(null)}
                              className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {emergencyEtaSec > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setEmergencyEtaSec(0);
                            setEmergencyService(null);
                            setGameState((prev) => ({ ...prev, bankBalanceNaira: Math.max(0, (prev.bankBalanceNaira || 0) - 50000) }));
                            setEmergencyStatus('⚠️ Prank / False Alarm detected! ₦50,000 fined from your Bank.');
                          }}
                          className="w-full py-1 rounded-lg bg-slate-900/90 border border-rose-400/35 text-rose-200 text-[9.5px] font-bold cursor-pointer"
                        >
                          Cancel / False Alarm (₦50,000 Prank Fine)
                        </button>
                      )}
                      {emergencyStatus && (
                        <div className="text-[10px] font-bold text-amber-200 text-center">{emergencyStatus}</div>
                      )}
                    </div>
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
                      onDial112={() => {
                        setEmergencyPromptLine('112');
                        setEmergencyStatus('');
                      }}
                      onDial911={() => {
                        setEmergencyPromptLine('911');
                        setEmergencyStatus('');
                      }}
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
                    </>
                    );
                  })()}
                  {activeApp === 'DATA_SETTINGS' && (
                    <>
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
                    <div className="mt-3 p-3.5 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-black text-sky-300">Pineapple Hardware &amp; Phone Trade-In</div>
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 text-[10px] font-mono">
                          Gen {1 + Math.floor((gameState.dayNumber || 1) / (365 * 5))} (5-Yr Cycle)
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Every 5 in-game years Pineapple drops a new Eyefon &amp; Sacbook upgrade. Swap/trade in your current phone for +25% battery life &amp; faster chip.
                      </p>
                      <button
                        type="button"
                        disabled={(gameState.bankBalanceNaira || 0) < 350_000}
                        onClick={() => {
                          const swapCost = 350_000;
                          if ((gameState.bankBalanceNaira || 0) < swapCost) return;
                          const nextBank = (gameState.bankBalanceNaira || 0) - swapCost;
                          soundEngine.playCoin();
                          onUpdateBalances?.(
                            gameState.walletNaira,
                            nextBank,
                            '📱 Traded in current phone for Pineapple Eyefon Gen Upgrade (₦350,000 via Bank)!'
                          );
                          setGameState((prev) => ({ ...prev, bankBalanceNaira: nextBank }));
                        }}
                        className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        Trade-In &amp; Swap Phone (₦350,000 Bank)
                      </button>
                    </div>
                    <div className="mt-3 p-3.5 rounded-2xl bg-slate-900 text-white border border-amber-400/35 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-black text-amber-300">Ikeja Electronics — Powerbanks</div>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px] font-mono">
                          {gameState.hasPowerBank ? `${gameState.powerBankPercent ?? 0}% Charge` : 'Not Owned'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        10k mAh (1× charge · ₦9.5k) · 20k mAh (2× charges · ₦16.5k) · 40k mAh (3× charges · ₦28k).
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { mah: 10000 as const, label: '10k (1×)', cost: 9500, cap: 100 },
                          { mah: 20000 as const, label: '20k (2×)', cost: 16500, cap: 200 },
                          { mah: 40000 as const, label: '40k (3×)', cost: 28000, cap: 300 },
                        ].map((pb) => (
                          <button
                            key={pb.mah}
                            type="button"
                            disabled={(gameState.bankBalanceNaira || 0) < pb.cost}
                            onClick={() => {
                              const nextBank = (gameState.bankBalanceNaira || 0) - pb.cost;
                              soundEngine.playCoin();
                              onUpdateBalances?.(
                                gameState.walletNaira,
                                nextBank,
                                `🔋 Bought ${pb.label} Powerbank (₦${pb.cost.toLocaleString()}) from Ikeja Electronics!`
                              );
                              setGameState((prev) => ({
                                ...prev,
                                bankBalanceNaira: nextBank,
                                hasPowerBank: true,
                                powerBankPercent: pb.cap,
                              }));
                            }}
                            className="py-1.5 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/40 text-amber-200 font-bold text-[10px] cursor-pointer"
                          >
                            {pb.label} · ₦{(pb.cost / 1000).toFixed(1)}k
                          </button>
                        ))}
                      </div>
                      {gameState.hasPowerBank && (
                        <button
                          type="button"
                          disabled={!computedPowerSummary.effectivePowerOn}
                          onClick={() => {
                            soundEngine.playCoin();
                            setGameState((prev) => ({ ...prev, powerBankPercent: Math.max(prev.powerBankPercent || 0, 200) }));
                            addFeedMessage('⚡ Powerbank recharged to full capacity from active outlet!');
                          }}
                          className="w-full py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-[11px] cursor-pointer"
                        >
                          {computedPowerSummary.effectivePowerOn ? '⚡ Recharge Powerbank Now' : 'Need Power ON to Recharge Powerbank'}
                        </button>
                      )}
                    </div>
                    </>
                  )}
                  {activeApp === 'HOTSPOT' && (
                    <div className="space-y-3 text-slate-900 pb-4">
                      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2.5 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                              Personal Hotspot (DanfoTether)
                            </div>
                            <div className="text-sm font-black text-slate-900">
                              {phoneHotspotEnabled ? 'Hotspot ON' : 'Hotspot OFF'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleHotspot?.()}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition shadow-xs ${
                              phoneHotspotEnabled
                                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                : 'bg-sky-500 hover:bg-sky-600 text-white'
                            }`}
                          >
                            {phoneHotspotEnabled ? 'Turn OFF' : 'Turn ON'}
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-600 leading-snug">
                          {homeWifiActive
                            ? `At Home: Using ${effectiveBroadband.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Home Wi-Fi. Laptop & Tablet connect directly.`
                            : mobileDataMb > 0
                              ? `Outside Home: Sharing ${MOBILE_CARRIERS[mobileCarrierId].name} SIM Data (${formatMbCompact(mobileDataMb)} left) with paired devices.`
                              : '0 MB Mobile Data left! Buy a prepaid bundle in Network settings first.'}
                        </div>

                        {phoneBattery <= 5 && (
                          <div className="text-[10.5px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                            🪫 Phone battery too low ({phoneBattery}%). Charge on your house table or Power Bank.
                          </div>
                        )}
                      </div>

                      {/* Paired Device 1: EkoBook Pro Laptop */}
                      <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                              <Laptop className="w-4 h-4 text-sky-600" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">EkoBook Pro Laptop</div>
                              <div className="text-[10px] text-slate-500">
                                {!laptopOwned
                                  ? 'Not owned yet'
                                  : hotspotConnectedLaptop
                                    ? 'Connected to Hotspot'
                                    : 'Disconnected'}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!laptopOwned}
                            onClick={() => onToggleHotspotDevice?.('LAPTOP')}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                              hotspotConnectedLaptop
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {hotspotConnectedLaptop ? 'Connected' : 'Connect'}
                          </button>
                        </div>
                      </div>

                      {/* Paired Device 2: EyePed Pro Tablet */}
                      <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
                              <Tablet className="w-4 h-4 text-orange-600" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">EyePed Pro Tablet</div>
                              <div className="text-[10px] text-slate-500">
                                {!tabletOwned
                                  ? 'Buy at Computer Village (₦165,000)'
                                  : hotspotConnectedTablet
                                    ? 'Connected to Hotspot'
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
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                              hotspotConnectedTablet
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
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
                            className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Open EyePed Pro Tablet ➔
                          </button>
                        )}
                      </div>

                      {!hasInternet && (
                        <NoDataPromptBanner
                          title="No Active Internet to Share"
                          description="Buy SIM data or install Home Wi-Fi to share internet."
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
                  {activeApp === 'YTUBE' && (
                    <div className="space-y-3">
                      {!hasInternet && (
                        <NoDataPromptBanner
                          title={`No Data — YTUBE Offline (${DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN} MB/min)`}
                          onTopUp={() => setActiveApp('DATA_SETTINGS')}
                        />
                      )}
                      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                        <div className="aspect-video bg-gradient-to-br from-orange-50 via-white to-sky-100 relative flex flex-col items-center justify-center p-4 text-center">
                          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            <span>{ytubePlaying && hasInternet ? 'STREAMING LIVE' : 'PAUSED'}</span>
                          </div>
                          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[9px] font-semibold text-slate-700">
                            {DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN} MB/min
                          </div>
                          <div className="text-sm font-black text-slate-900 max-w-[240px] leading-snug">
                            {activeChannel.title}
                          </div>
                          <div className="text-[10px] text-slate-600 mt-1 max-w-[230px]">
                            {activeChannel.desc}
                          </div>
                          <button
                            type="button"
                            disabled={!hasInternet}
                            onClick={() => setYtubePlaying((prev) => !prev)}
                            className={`mt-3 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                              !hasInternet
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                : ytubePlaying
                                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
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
                        <div className="p-2.5 bg-white border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                          <span>{activeChannel.tag}</span>
                          <span className="text-emerald-600 font-bold">
                            {ytubePlaying && hasInternet ? 'Boosting Fun' : 'Idle'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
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
                                ? 'bg-orange-50 border-orange-300 text-slate-900'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs font-bold">{ch.title}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{ch.tag}</div>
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
            <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-slate-200 px-3 flex items-center gap-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-emerald-700">MyBiz · Business &amp; Offices</span>
              </div>
              <div className="p-2.5 bg-slate-900 text-white border-b border-slate-700 space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-black text-amber-300">🏭 Apapa Mega Warehouse (Rent-Only · ₦30M/yr)</div>
                    <div className="text-[10px] text-slate-300">
                      {apapaWarehouse?.rented
                        ? `Cars: ${apapaWarehouse.storedCars.length}/30 · Gadgets: ${Object.values(apapaWarehouse.storedGadgets || {}).reduce((s, n) => s + (Number(n) || 0), 0)}/400 · Due Day ${apapaWarehouse.nextRentDueDay}`
                        : 'Capacity: 30 Cars & 400 Gadgets · Cannot be bought outright'}
                    </div>
                  </div>
                  {!apapaWarehouse?.rented ? (
                    <button
                      type="button"
                      onClick={() => { const r = onRentApapaWarehouse?.(); if (r) addFeedMessage(r.msg); }}
                      className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                    >
                      Rent ₦30M/yr
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { const r = onStorePortInApapaWarehouse?.(); if (r) addFeedMessage(r.msg); }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                    >
                      Move Port Cars
                    </button>
                  )}
                </div>
                {npcReceivables.length > 0 && (
                  <div className="text-[10px] text-cyan-300 font-bold">
                    💳 NPC 60% Monthly Receivables: ₦{npcReceivables.reduce((s, r) => s + r.remainingNaira, 0).toLocaleString()} pending across {npcReceivables.length} buyer(s)
                  </div>
                )}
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
            <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-slate-200 px-3 flex items-center gap-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-emerald-700 flex-1">Joppermann · Verified Staff Hiring</span>
                {onOpenHouseStaff && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenHouseStaff();
                    }}
                    className="px-2 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                  >
                    House Staff &amp; Cook
                  </button>
                )}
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
            <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
              <div className="h-11 border-b border-slate-200 px-3 flex items-center gap-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveApp('HOME')}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-orange-600">Pump · Diesel, Fuel &amp; Gas</span>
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
            </>
          )}
        </div>

          {activeApp === 'PIKPOK' && (
            <PikPokView
              playerName={playerName}
              playerPhone={phoneNumber7Digit}
              posts={pikpokPosts}
              following={pikpokFollowing}
              onlinePlayers={[]}
              onToggleFollow={(h) => onTogglePikpokFollow?.(h)}
              onCreatePost={(cap, img) => onCreatePikpokPost?.(cap, img)}
              onToggleLike={(id) => onTogglePikpokLike?.(id)}
            />
          )}

          {activeApp === 'SPONSORED_BIZ' && selectedSponsoredApp && (
            <div className="flex-1 bg-slate-50 p-4 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm text-center space-y-2">
                  <div className="text-4xl">{selectedSponsoredApp.icon}</div>
                  <div className="text-base font-black text-slate-900">{selectedSponsoredApp.name}</div>
                  <div className="text-xs text-slate-600">{selectedSponsoredApp.tagline}</div>
                  {selectedSponsoredApp.promoCode && (
                    <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-mono font-black">
                      PROMO: {selectedSponsoredApp.promoCode}
                    </div>
                  )}
                  {selectedSponsoredApp.whatsappOrContact && (
                    <div className="text-[11px] font-bold text-slate-700">
                      📞 Contact: {selectedSponsoredApp.whatsappOrContact}
                    </div>
                  )}
                </div>
                <a
                  href={selectedSponsoredApp.businessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Visit Real Business Website</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => setActiveApp('HOME')}
                className="w-full py-2 rounded-xl bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          )}

        {/* Bottom Home Indicator Bar */}
        <div className="h-6 bg-white border-t border-slate-200 flex items-center justify-center shrink-0">
          <button
            onClick={() => setActiveApp('HOME')}
            className="w-32 h-1 bg-slate-300 rounded-full hover:bg-slate-500 transition-colors cursor-pointer"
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
