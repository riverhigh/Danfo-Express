/**
 * Core Game Entities & State Machine Types for LagosExpress
 */

export type ScreenState = 'MENU' | 'SHIFT_ACTIVE' | 'SHIFT_RESULTS';

export type SaveSlotId = 1 | 2 | 3;

export type DrivingControlMode = 'BUTTONS';

export interface BusCustomization {
  colorHex: string;
  stripeHex: string;
}

export type TripTimeMode = 'DAY' | 'NIGHT';

export type PassengerArchetype = 
  | 'CORPORATE'       // Low noise tolerance, high fare, strict time
  | 'MARKET_WOMAN'    // High luggage, patient, haggles on change
  | 'STUDENT'         // Low fare, high speed tolerance, jumps off fast
  | 'AGBERO_TOUT'     // High tension, requires street cred or settlement
  | 'PREACHER';       // Loud, affects surrounding passenger patience

export type LagosDestination = 
  | 'Ikeja Motor Park'
  | 'Capitol Road Agege'
  | 'Pen Cinema Agege'
  | 'Mangoro / Cement'
  | 'Dopemu Underbridge'
  | 'Ile-Zik'
  | 'PWD / Ikeja'
  | 'Ikeja Along'
  | 'Railway Crossing Ikeja'
  | 'Ladipo Market'
  | 'Shogunle'
  | 'Ikeja Underbridge'
  | 'Alade Market'
  | 'Awolowo House'
  | 'Anifowoshe'
  | 'Allen Roundabout'
  | 'Opebi / Sheraton'
  | 'Opebi Link'
  | 'Nacho Bus Stop (NAHCO Cargo)'
  | 'MMIA Airport Terminal'
  | 'Bolade Oshodi'
  | 'Oshodi Oke'
  | 'Oshodi Interchange'
  | 'Charity Oshodi'
  | 'Cappa Oshodi'
  | 'Ilupeju Bypass'
  | 'Town Planning Way'
  | 'Anthony Village'
  | 'Idiroko Maryland'
  | 'Maryland Mall'
  | 'Mende Maryland'
  | 'Ojota New Garage'
  | 'Mile 12 Market'
  | 'Ketu Bus Stop'
  | 'Alapere / Gbagada'
  | 'Gbagada Phase 1'
  | 'Berger Expressway'
  | 'Obanikoro'
  | 'Palmgrove'
  | 'Onipanu'
  | 'Fadeyi'
  | 'Mushin Olosa Market'
  | 'Idi-Oro'
  | 'Jibowu / Yaba'
  | 'Yaba Tech / Sabo'
  | 'Empire / Moshalashi'
  | 'Barracks Bus Stop'
  | 'Stadium Surulere'
  | 'Bode Thomas'
  | 'Adeniran Ogunsanya'
  | 'Tejuosho Market'
  | 'Ojuelegba Underbridge'
  | 'Lawanson Junction'
  | 'Iponri / Alaka'
  | 'Costain Roundabout'
  | 'National Theatre Iganmu'
  | 'Eric Moore Junction'
  | 'Mile 2 Expressway'
  | 'Festac First Gate'
  | 'Adeniji Adele'
  | 'Idumota Market'
  | 'Third Mainland Bridge / Obalende'
  | 'Obalende Underbridge'
  | 'Obalende (3rd Mainland Exit)'
  | 'Victoria Island (Falomo / Eko Hotel)'
  | 'Lekki Phase 1 Toll Gate'
  | 'CMS Marina Terminal'
  | 'MMIA Domestic Terminal'
  | 'Ogba Bus Stop'
  | 'Ogba Oke-Ira'
  | 'Omole Phase 1'
  | 'Alausa Secretariat'
  | 'Oregun Bus Stop'
  | 'Bariga / Akoka'
  | 'Shomolu / Morocco'
  | 'Orile Iganmu'
  | 'Alaba / Festac Link'
  | 'Ogudu / Ojota'
  | 'Apongbon Underbridge'
  | 'Balogun Market Marina'
  | 'Tinubu Square'
  | 'Tafawa Balewa Square (TBS)'
  | 'Onikan Stadium'
  | 'Kings College / Race Course'
  | 'Sandgrouse Market'
  | 'Sura / Simpson Bridge'
  | 'Ikoyi / Awolowo Road'
  | 'Bourdillon Gate Ikoyi'
  | 'Glover Road / Ikoyi Club'
  | 'Adeola Odeku Junction'
  | 'Akin Adesola Waterfront'
  | 'Ahmadu Bello Way / Eko Atlantic'
  | 'Kuramo Waters / Bar Beach'
  | 'Ligali Ayorinde Boulevard'
  | 'Oniru Royal Estate Gate'
  | 'Maroko / Landmark Junction'
  | 'Admiralty Way Roundabout'
  | 'Lekki Phase 1 Gate'
  | 'Ikate Elegushi Junction'
  | 'Chisco / SuperMart Lekki'
  | 'Jakande Estate Junction'
  | 'Igbo Efon Bus Stop'
  | 'Agungi Express Stop'
  | 'Osapa London Bus Stop'
  | 'Chevron Drive / Conservation'
  | 'Chevron Business Hub'
  | 'Ajah Jubilee Bridge Terminal'
  | 'Sangotedo / Lufaso Park'
  | 'Epe Expressway Terminal'
  | 'Apapa Wharf & Tin Can Port'
  | 'Abule Egba'
  | 'Dopemu / Oniwaya'
  | 'Ikeja GRA'
  | 'Opebi / Toyin'
  | 'Bolade / Arena'
  | 'Town Planning'
  | 'Ilupeju Link'
  | 'Fadeyi Barracks'
  | 'Barrack / Empire'
  | 'Alaka / Western Ave';

export type WalkCameraMode = 'THIRD_PERSON' | 'ABOVE' | 'EYES';

export type HairStyleId =
  | 'SHORT_FADE'
  | 'LOW_CUT'
  | 'DREADS'
  | 'CORNROWS'
  | 'LONG_SLEEK'
  | 'BOX_BRAIDS'
  | 'PONYTAIL'
  | 'BOB_WIG'
  | 'AFRO_PUFF'
  | 'CAP'
  | 'FILA'
  | 'FEDORA';

export interface PlayerOutfit {
  id: string;
  name: string;
  category: 'SUIT' | 'STREET' | 'TRADITIONAL' | 'RESORT';
  priceNaira: number;
  description: string;
  topColor: string;
  accentColor: string;
  pantsColor: string;
  shoeColor: string;
  shoeSoleColor: string;
  hairStyle: HairStyleId;
  hairColor: string;
  hasShades?: boolean;
  hasChain?: boolean;
  isShorts?: boolean;
  isRobe?: boolean;
  isBlazer?: boolean;
}

export interface Passenger {
  id: string;
  name: string;
  archetype: PassengerArchetype;
  archetypeLabel?: string;
  destination: LagosDestination;
  destinationUid?: string;
  fare: number;
  amountTendered: number;
  changeGiven: number;
  seatsTaken?: number;
  paid: boolean;
  patience: number; // 0 to 100
  maxPatience: number;
  hasBigBill: boolean; // e.g. hands ₦500 / ₦1,000 / ₦2,000 note
  changeNeeded: number;
  seatedAt: number; // Seat index 0..capacity-1
  satisfaction: 'HAPPY' | 'NEUTRAL' | 'ANGRY' | 'ALIGHTED';
  hasBootCargo?: boolean;
  luggageItem?: string;
  cargoFee?: number;
  rideElapsedSec?: number;
  lastAngstAtSec?: number;
  angstLevel?: 'CALM' | 'ANGSTY' | 'FURIOUS';
  lastSpeech?: string;
}

export interface BusUpgrades {
  dualRadiatorFan: boolean; // Prevents overheating faster
  heavyBullBar: boolean;    // Reduces damage from bumps
  roofMegaSpeakers: boolean;// Boosts passenger patience with music
  musicalHorn: boolean;     // 3-tone musical horn
  offroadSuspension: boolean;// Less damage from potholes
  customUnderglow: boolean; // Amber/green Lagos underglow neon
}

export type RoadHazardType = 'POTHOLE' | 'OKADA_BIKE' | 'RIVAL_DANFO' | 'WATER_PUDDLE' | 'LASTWA_BARRICADE';

export interface RoadHazard {
  id: string;
  type: RoadHazardType;
  laneOffsetPx: number; // -120, -60, 0, 60, 120
  yPx: number; // 0 (top horizon) to 600 (bottom)
  speed: number; // Speed moving down or static
  width: number;
  height: number;
  hit: boolean;
}

export type CameraViewMode = 'CABIN_1ST' | 'CHASE_3RD' | 'TOP_DOWN' | 'ON_FOOT' | 'FIRST_PERSON' | 'THIRD_PERSON' | 'ORBIT' | 'CABIN_VIEW' | 'CONDUCTOR_HYBRID' | 'DRONE';

export type GearPosition = 'P' | 'R' | 'N' | 'D' | 'L';

export interface MissionGoal {
  id: string;
  title: string;
  location: string;
  description: string;
  timeLimitSec: number;
  targetDistanceMeters: number;
  rewardNaira: number;
  badge: string;
  type: 'PARK_OUT' | 'LANE_DISCIPLINE' | 'SMOOTH_STOP' | 'FUEL_SAVER' | 'NARROW_SQUEEZE';
  gpsX?: number;
  gpsZ?: number;
}

export type BusModelId =
  | 'RUSTIC_VAN'
  | 'TURBO_SPRINTER'
  | 'SPRINTER_CARGO_MAXI'
  | 'HIGH_RISER_COASTER'
  | 'KEKE_NAPEP'
  | 'HONDA_CIVIC'
  | 'TOYOTA_TOWNACE'
  | 'KIA_CARNIVAL'
  | 'TOYOTA_FORTUNER'
  | 'POLICE_CAR'
  | 'ARMY_JEEP'
  | 'TOKUNBO_CRV'
  | 'BENZ_E'
  | 'SHARP_DANFO'
  | 'OSHODI_BEAST'
  | 'KEKE_EV'
  | 'BOLT_RIDE'
  | 'COROLLA_2007'
  | 'UBUS_RAMBO'
  | 'FERARI_EKO'
  | 'BUGATI_LAGOS'
  | 'MCLAGOS_720'
  | 'PORCHE_911_VI'
  | 'ASTON_ISLAND'
  | 'KOENIG_3MB'
  | 'PAGANI_LEKKI'
  | 'MASERATI_IKOYI'
  | 'GTR_OSHODI'
  | 'SAND_TIPPER_911'
  | 'HOWO_TIPPER_PRO'
  | 'MACK_18WHEELER'
  | 'MAN_DIESEL_18W'
  | 'MILUX_PICKUP'
  | 'MILUX_GR_4X4'
  | 'EKO_RANGER_XLT'
  | 'LAGOS_TUNDRA_V8'
  | 'VOLT_EKO_S'
  | 'LEKKI_CYBER_EV'
  | 'ISLAND_SEAL_EV'
  | 'EKO_HUMMER_EV'
  | 'KOROPE_MINI'
  | 'MOLUE_CLASSIC'
  | 'HIACE_HUMMER_BUS'
  | 'SIENNA_SPACE_WAGON'
  | 'TVS_KING_KEKE'
  | 'BAJAJ_RE_KEKE'
  | 'BAJAJ_QUTE_MICRO'
  | 'BRT_COACH_EX'
  | 'JET_MOVER_VAN'
  | 'SPRINTER_VIP_LOUNGE'
  | 'CAMRY_BIG_DADDY'
  | 'CAMRY_MUSCLE_2008'
  | 'CAMRY_SPIDER_2013'
  | 'CAMRY_XSE_2021'
  | 'COROLLA_2015_S'
  | 'COROLLA_2022_LE'
  | 'ACCORD_EVIL_SPIRIT'
  | 'ACCORD_EOD_2005'
  | 'ACCORD_SPORT_2019'
  | 'PEUGEOT_406_PRESTIGE'
  | 'PEUGEOT_508_GT'
  | 'ELANTRA_2016'
  | 'SONATA_2018'
  | 'KIA_RIO_2014'
  | 'NISSAN_ALTIMA_2015'
  | 'AVALON_LIMITED_2020'
  | 'BMW_M5_F90'
  | 'BENZ_C300_2018'
  | 'LEXUS_RX350_2014'
  | 'LEXUS_GX460_2019'
  | 'LEXUS_LX570_2021'
  | 'PRADO_TXL_2020'
  | 'LANDCRUISER_300'
  | 'HIGHLANDER_2017'
  | 'RAV4_2016'
  | 'VENZA_2013'
  | 'GWAGON_G63'
  | 'RANGE_ROVER_VOGUE'
  | 'CULLINAN_LAGOS'
  | 'BENTLEY_BENTAYGA'
  | 'FORD_EDGE_2015'
  | 'KIA_SORENTO_2019'
  | 'MERCEDES_911_CLASSIC'
  | 'SHACMAN_TIPPER_30T'
  | 'SINO_HOWO_6X4'
  | 'DAF_XF_TRAILER'
  | 'SCANIA_R500_HAULER'
  | 'VOLVO_FH16_TANKER'
  | 'IVECO_TIPPER_20T'
  | 'ISUZU_BOX_TRUCK'
  | 'FLATBED_CRANE_RIG'
  | 'BANGOTE_CEMENT_30T'
  | 'TACOMA_TRD_2020'
  | 'NISSAN_NAVARA_2018'
  | 'FORD_RAPTOR_F150'
  | 'RAM_1500_TRX'
  | 'LAMBO_HURACAN_LAG'
  | 'TAYCAN_TURBO_EV'
  | 'LUCID_AIR_EKO'
  | 'BYD_DOLPHIN_LAG'
  | 'RIVIAN_R1S_EV'
  | 'TESLA_MODEL_S'
  | 'TESLA_MODEL_3';

export type PowerBandId = 'A' | 'B' | 'C' | 'D';

export interface PowerBandConfig {
  id: PowerBandId;
  label: string;
  tariffPerUnitNaira: number;
  dailyHours: number;
  uptimeProbability: number;
  feederTag: string;
  description: string;
}

export type GraphicsQualityPreset = 'LOW_24FPS' | 'MEDIUM_30FPS' | 'HIGH_45FPS' | 'ULTRA_60FPS';

export type SolarBatteryChemistry = 'CHEAP_LEAD_ACID' | 'LITHIUM';

export type ApartmentUnitType = '1BED' | '2BED' | '3BED' | '4BED';

export interface HomeAppliancesState {
  fansOn: boolean;
  tvOn: boolean;
  acOn: boolean;
  lightsOn: boolean;
  electronicsOn?: boolean;
}

export interface HomePowerSummary {
  band: PowerBandId;
  bandConfig: PowerBandConfig;
  baseHomeUnits: number;
  applianceUnits: number;
  evChargingUnits: number;
  totalDailyUnits: number;
  monthlyUnits: number;
  rawMonthlyCostNaira: number;
  solarPackageId: string | null;
  solarBatteryType: SolarBatteryChemistry;
  solarBatteryCount: number;
  batteryCapacityKwh: number;
  hasMppt: boolean;
  solarCoveragePercent: number;
  effectiveMonthlyBillNaira: number;
  gridOnlineNow: boolean;
  solarInverterOn?: boolean;
  solarPoweredNow: boolean;
  generatorPoweredNow?: boolean;
  hasGenerator?: boolean;
  generatorModel?: 'BETTER_PASS' | 'SOUNDPROOF_5KVA' | 'RIKANO_250KVA';
  generatorFuelType?: 'PETROL' | 'DIESEL';
  generatorOn?: boolean;
  generatorFuelLiters?: number;
  generatorFuelCapacityLiters?: number;
  generatorServiceDue?: boolean;
  generatorDaysUntilService?: number;
  effectivePowerOn: boolean;
  canEvHomeSolarCharge: boolean;
  powerSourceLabel: string;
  solarTier: 0 | 1 | 2 | 3;
  generatorHealth: number;
  powersOwnedBusinesses: boolean;
  activeLoadKw?: number;
  batteryStoredKwh?: number;
  batteryRuntimeHours?: number;
  solarGenerationKw?: number;
  solarBatteryPercent?: number;
  nepaDisconnected?: boolean;
  nepaUnpaidMonths?: number;
  nepaReconnectFeeDue?: number;
}

export interface DeliveryJob {
  id: string;
  senderName: string;
  senderRole: string;
  itemName: string;
  itemIcon: string;
  description: string;
  destinationJunctionUid: string;
  destinationName: string;
  destinationMarkerMeters: number;
  rewardNaira: number;
  accepted: boolean;
  completed: boolean;
}

export interface JunctionStop {
  id: string;
  uid: string;
  name: string;
  landmark: string;
  distanceMarkerMeters: number;
  waitingPassengersCount: number;
  averageFare: number;
  destinationTag: LagosDestination;
  nextStopUid: string;
  nextStopName: string;
  oppositeNextStopUid: string;
  oppositeNextStopName: string;
  stopReached: boolean;
  cleared: boolean;
  side?: 'LEFT' | 'RIGHT' | 'BOTH';
  xOffsetMeters?: number;
  isOffCorridor?: boolean;
}

export interface ConductorProfile {
  id: string;
  name: string;
  nickname: string;
  dailyFee: number;
  speedMultiplier: number;
  shoutBonus: number;
  description: string;
}

export type DoorState = 'CLOSED' | 'OPEN';

export interface Bus {
  id: BusModelId;
  name: string;
  speed: number;  // Current speed in km/h
  maxSpeed: number; // Max speed km/h
  acceleration: number;
  handling: number; // 0 to 1
  heat: number; // 0 to 100 (Overheat stalls at 100)
  maxHeat: number;
  heatDissipationRate: number;
  brakeHealth: number; // 0 to 100
  durability: number;  // 0 to 100 (Health of the bus)
  maxDurability: number;
  capacity: number; // Max seats (e.g. 14, 18, 24)
  passengers: Passenger[];
  upgrades: BusUpgrades;
  soundSystemVolume: number; // 0 to 100 (drowns preachers, boosts vibe)
  fuelPercent: number; // 0 to 100%
  comfortMeter: number; // 0 to 100% (Passenger smoothness rating)
  turnSignal: 'OFF' | 'LEFT' | 'RIGHT';
  hazardLights: boolean;
  wipersActive: boolean;
  isEngineRunning: boolean;
  doorState: DoorState;
  doorLocked?: boolean;
  acActive?: boolean;
  year?: number;
  hasAC?: boolean;
  fuelLitersPer100km?: number;
}

export interface ShiftConfig {
  id: TripTimeMode;
  title: string;
  subtitle: string;
  startTime: string; // "08:00 AM" or "09:30 PM"
  endTime: string;
  durationSeconds: number;
  isNight: boolean;
  fareMultiplier: number;
  baseTrafficDensity: number; // 0 to 1
  potholeFrequency: number;
  floodRisk: boolean;
  policePresence: number; // 0 to 1
  passengerMultiplier: number;
  unionLevy: number; // Park ticket in Naira
}

export interface ConductorState {
  hasConductor: boolean;
  id: string;
  name: string;
  nickname: string;
  energy: number; // 0 to 100
  callingLocation: boolean;
  hangingOutDoor: boolean;
  currentAction: 'IDLE' | 'CALLING' | 'COLLECTING' | 'SLAPPING_VAN' | 'SETTLING';
  collectedCash: number;
}

export interface ShiftResultData {
  shiftId: TripTimeMode;
  shiftTitle: string;
  dayNumber: number;
  isNightTrip: boolean;
  totalFaresCollected: number;
  waybillEarnings: number;
  passengersDelivered: number;
  passengersLost: number;
  unionLevyPaid: number;
  fuelAndRepairsCost: number;
  bribesSettled: number;
  netProfit: number;
  maxCombo: number;
  hustleScore: number;
  streetCredEarned: number;
  terminalReached: boolean;
}

export type HouseTierId =
  | 'FACE_ME_I_SLAP_YOU'
  | 'SELF_CONTAIN'
  | 'FLAT_3BED'
  | 'APARTMENTS_2004'
  | 'LEKKI_DUPLEX'
  | 'IKOYI_DUPLEX';

export interface OwnedPropertyRecord {
  id: string;
  houseId: HouseTierId;
  unitType?: ApartmentUnitType;
  title: string;
  location: string;
  tenure: 'RENTED' | 'OWNED';
  monthlyRentNaira: number;
  purchasePriceNaira: number;
  parkingSlots: number;
  isListedOnRareBnb: boolean;
  rareBnbNightlyRateNaira: number;
  rareBnbBillingMode?: 'PER_NIGHT' | 'MONTHLY';
  rareBnbTotalEarnedNaira: number;
  rareBnbLastSettledDay?: number;
  acquiredDay: number;
}

export interface HouseInfo {
  id: HouseTierId;
  title: string;
  location: string;
  rentCost: number;
  purchaseCost?: number;
  parkingSlots?: number;
  unitType?: ApartmentUnitType;
  isOwned: boolean;
  hasGenerator: boolean;
  generatorModel?: 'BETTER_PASS' | 'SOUNDPROOF_5KVA' | 'RIKANO_250KVA';
  generatorFuelLiters: number;
  generatorFuelCapacityLiters?: number;
  generatorHealth?: number;
  generatorOn?: boolean;
  generatorLastServiceDay?: number;
  generatorServiceIntervalDays?: number;
  solarInverterOn?: boolean;
  homeAppliances?: HomeAppliancesState;
  nepaActive: boolean;
  hasStove: boolean;
  description: string;
  comfortRating: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'GROCERY' | 'MEAL' | 'SPARE_PART' | 'GEAR';
  quantity: number;
  icon: string;
  description: string;
  effect?: string;
  isCookedFood?: boolean;
  cookedDay?: number;
  spoilDay?: number;
  hungerGain?: number;
  energyGain?: number;
  funGain?: number;
}

export interface JerrycanSlot {
  id: string;
  label: string;
  capacityLiters: number;
  filledLiters: number;
  source?: 'STATION' | 'BLACK_MARKET';
}

export interface PhoneMessage {
  id: string;
  sender: string;
  avatar: string;
  preview: string;
  fullText: string;
  timestamp: string;
  unread: boolean;
  isRead?: boolean;
  createdDay?: number;
  expiresDay?: number;
  actionRequired?: 'PAY_RENT' | 'PAY_NEPA' | 'PAY_LEVY' | 'DANFO_OFFER' | 'DANFO_WEEKLY_PAY';
  costNaira?: number;
}

export interface GasStationBay {
  id: string;
  name: string;
  brand: string;
  distanceMarkerMeters: number;
  fuelPricePerLiter: number;
  isInBay: boolean;
  xOffsetMeters?: number;
  roadCenterX?: number;
  side?: 'LEFT' | 'RIGHT';
  district?: string;
  hasGasRefill?: boolean;
  hasSupermarket?: boolean;
  hasCarWash?: boolean;
}

export interface RoadsideShopItem {
  id: string;
  inventoryItemId?: string;
  name: string;
  price: number;
  packQuantity?: number;
  icon: string;
  description: string;
  category: 'GROCERY' | 'MEAL' | 'SPARE_PART' | 'GEAR';
  hunger?: number;
  energy?: number;
  fun?: number;
}

export interface RoadsideShop {
  id: string;
  name: string;
  locationName: string;
  distanceMarkerMeters: number;
  xOffsetMeters?: number;
  side?: 'LEFT' | 'RIGHT';
  brand?: 'BOKUAA' | 'ROADSIDE' | 'YOKOYA';
  category: 'TECH' | 'FOOD' | 'AUTO_PARTS' | 'GROCERY' | 'SUPERMARKET' | 'BUKKA';
  stories?: 1 | 2;
  items: RoadsideShopItem[];
}

export interface HiredBusContract {
  vehicleId: BusModelId;
  vehicleName: string;
  lesseeName: string;
  lesseeRelation: 'FRIEND' | 'FRIEND_OF_FRIEND' | 'PARK_DRIVER';
  weeklyRateNaira: number;
  startedDay: number;
  nextPayDay: number;
  totalEarnedNaira: number;
}

export interface OutDriveRideOrder {
  id: string;
  riderName: string;
  pickupName: string;
  pickupZ: number;
  pickupX: number;
  dropoffName: string;
  dropoffUid: string;
  dropoffZ: number;
  dropoffX: number;
  fareNaira: number;
  tier?: 'STANDARD' | 'OUTDRIVE_X';
  status: 'PICKING_UP' | 'EN_ROUTE';
}

export type OutDriveTier = 'NONE' | 'STANDARD' | 'OUTDRIVE_X';

export interface VehicleMaintenanceState {
  engineHealth: number; // 0..100
  lastServicedDay: number;
  engineKnocked: boolean;
  acWorking: boolean;
  acCompressorHealth?: number; // 0..100
  isAccidented: boolean;
  damagedParts: string[];
  mileageKm?: number;
  acquiredCostNaira?: number;
  wasRestoredAccidented?: boolean;
  isImportedUnit?: boolean;
  totalRepairSpentNaira?: number;
  lastWashedDay?: number;
  washShinePercent?: number; // 0..100
}

export interface OwnedBusinessRecord {
  id: string;
  name: string;
  location: string;
  category: 'BUSINESS';
  purchasePriceNaira: number;
  dailyIncomeNaira: number;
  monthlyIncomeNaira?: number;
  purchasedDay: number;
  lastCollectedDay: number;
}

export interface RentedCommercialProperty {
  id: string;
  name: string;
  location: string;
  kind: 'SHOP' | 'OFFICE';
  monthlyRentNaira: number;
  dailyIncomeNaira: number;
  monthlyIncomeNaira?: number;
  rentedDay: number;
  nextRentDueDay: number;
  lastCollectedDay: number;
}

export type DrugItemId =
  | 'SKUNK_WRAP'
  | 'LOUD_PACK'
  | 'COLOS_VIAL'
  | 'TRAMADOL_STRIP'
  | 'ICE_CRYS_PACK'
  | 'COKE_BRICK';

export type CrimePathChoice = 'UNDECIDED' | 'LAW_ABIDING' | 'CRIMINAL';

export interface SupplierErrandState {
  active: boolean;
  completed: boolean;
  phase?: 'PICKUP_OSHODI' | 'DELIVER';
  pickupName: string;
  pickupX?: number;
  pickupZ?: number;
  stopUid: string;
  stopName: string;
  x: number;
  z: number;
  rewardNaira: number;
}

export interface OshodiCourierRunState {
  id: string;
  active: boolean;
  completed?: boolean;
  phase: 'PICKUP_OSHODI' | 'DELIVER';
  pickupName: string;
  pickupX: number;
  pickupZ: number;
  destStopUid: string;
  destName: string;
  destX: number;
  destZ: number;
  payoutNaira: number;
  startedDay: number;
}

export interface SupplierDropPin {
  id: string;
  locationName: string;
  x: number;
  z: number;
  items: Partial<Record<DrugItemId, number>>;
  totalPaidNaira: number;
  createdDay: number;
  retrieved?: boolean;
}

export interface DarkwebCustomerOrder {
  id: string;
  customerAlias: string;
  drugId: DrugItemId;
  qty: number;
  stopUid: string;
  stopName: string;
  x: number;
  z: number;
  payoutNaira: number;
  accepted: boolean;
  completed?: boolean;
}

export interface HiredStreetDealer {
  id: string;
  name: string;
  district: string;
  cutPercent: number;
  dailyCapacity: number;
  hiredDay: number;
  active: boolean;
  unitsSold?: number;
  totalEarnedNaira?: number;
  lastActiveDay?: number;
}

export interface ImportOrderRecord {
  id: string;
  kind: 'VEHICLE' | 'GOODS' | 'ENGINE' | 'PART';
  vehicleId?: BusModelId;
  partId?: string;
  partQty?: number;
  forResale?: boolean;
  title: string;
  isAccidented?: boolean;
  damagedParts?: string[];
  costPaidNaira: number;
  clearingFeeNaira: number;
  shipId?: string;
  expectedProfitNaira?: number;
  orderedDay: number;
  arrivalDay: number;
  cleared: boolean;
}

export type FreightShipTierId = 'SHIP_SMALL_10' | 'SHIP_MEDIUM_20' | 'SHIP_LARGE_30';

export type ImportedPropVisualKind =
  | 'PHONE'
  | 'LAPTOP'
  | 'PC_RIG'
  | 'TABLET'
  | 'VR'
  | 'DRONE'
  | 'WATCH_SNEAKERS'
  | 'SOLAR_BATTERY'
  | 'SOFA'
  | 'WARDROBE'
  | 'DINING'
  | 'SOUND_RIG'
  | 'GEN_SET';

export interface OwnedFreightShip {
  id: string;
  tierId: FreightShipTierId;
  shipName: string;
  containerCapacity: number;
  purchasePriceNaira: number;
  purchasedDay: number;
  totalVoyages: number;
  totalContainersHauled: number;
  totalProfitNaira: number;
}

export interface FreightVoyageOrder {
  id: string;
  shipId: string;
  shipName: string;
  cargoType: 'BULK_CARS' | 'BULK_CARGO' | 'MEGA_CHARTER';
  title: string;
  containersUsed: number;
  vehicleIds?: BusModelId[];
  cargoCostNaira: number;
  portFeePaidNaira: number;
  expectedRevenueNaira: number;
  dispatchedDay: number;
  arrivalDay: number;
  claimed: boolean;
}

export interface HomeDisplayedImportItem {
  id: string;
  storageId: string;
  name: string;
  icon: string;
  propKind: ImportedPropVisualKind;
  placedSlotIndex: number;
  placedDay: number;
  lastUsedDay?: number;
}

export interface PortStoredVehicle {
  id: string;
  vehicleId: BusModelId;
  title: string;
  source: 'IMPORT' | 'BOUGHT';
  costPaidNaira: number;
  clearingFeeNaira: number;
  mileageKm: number;
  isAccidented: boolean;
  damagedParts: string[];
  clearedDay: number;
  forResale?: boolean;
  specs?: {
    topSpeedKmh: number;
    capacity: number;
    hasAC: boolean;
    isElectric?: boolean;
    category: string;
  };
}

export interface AccidentRepairTask {
  id: string;
  vehicleId: BusModelId;
  portUnitId?: string;
  vehicleName: string;
  missingParts: string[];
  createdDay: number;
  location?: 'PORT_YARD' | 'GARAGE' | 'MECHANIC';
  source?: 'IMPORT' | 'BOUGHT';
  mileageKm?: number;
  costPaidNaira?: number;
  status: 'AWAITING_PARTS' | 'AT_MECHANIC' | 'COMPLETED';
}

export interface MechanicRepairJob {
  id: string;
  vehicleId: BusModelId;
  portUnitId?: string;
  source?: 'IMPORT' | 'BOUGHT';
  vehicleName: string;
  workshopName: string;
  partsUsed: string[];
  deliveredDay: number;
  readyDay: number;
  repairFeeNaira: number;
  completed: boolean;
  dmSent: boolean;
  claimed: boolean;
}

export interface DealershipLotVehicle {
  id: string;
  vehicleId: BusModelId;
  title: string;
  vehicleName: string;
  source: 'BOUGHT' | 'IMPORTED';
  mileageKm: number;
  conditionLabel: 'CLEAN' | 'RESTORED' | 'ACCIDENTED';
  isAccidented: boolean;
  wasRestoredAccidented?: boolean;
  costBasisNaira: number;
  askingPriceNaira: number;
  listedDay: number;
  specs: {
    topSpeedKmh: number;
    capacity: number;
    hasAC: boolean;
    category: string;
    isElectric?: boolean;
  };
}

export interface NpcCarImportOrder {
  id: string;
  buyerName: string;
  buyerRole: string;
  npcAvatar: string;
  isHighSpender: boolean;
  vehicleId: BusModelId;
  vehicleName: string;
  baseOfferNaira: number;
  currentOfferNaira: number;
  maxAcceptableOfferNaira: number;
  upsells: Array<{ id: string; label: string; priceNaira: number }>;
  maxUpsellsCount: number;
  patience: number;
  status: 'NEGOTIATING' | 'ACTIVE_CONTRACT' | 'COMPLETED' | 'WALKED_AWAY' | 'FAILED_OVERDUE' | 'EXPIRED';
  createdDay: number;
  acceptedDay?: number;
  deadlineDay: number;
  paidToCompanyAccountNaira: number;
}

export interface IslandDealershipState {
  ownership: 'NONE' | 'RENTED' | 'OWNED';
  name: string;
  companyBankAccountNumber: string;
  acquiredDay?: number;
  nextRentDueDay?: number;
  companyBankBalanceNaira: number;
  lotStock: DealershipLotVehicle[];
  npcImportOrders: NpcCarImportOrder[];
  totalSalesCount: number;
  totalRevenueNaira: number;
  lastNpcSpawnDay?: number;
}

export type BusinessAdChannel = 'RADIO' | 'INFLUENCER';
export type BusinessAdTargetType =
  | 'ISLAND_DEALERSHIP'
  | 'CBC_STORE'
  | 'AGENCY_BIZ'
  | 'COMMERCIAL_RENTAL'
  | 'EXPORT_BIZ';

export interface BusinessWeeklyAdCampaign {
  id: string;
  businessId: string;
  businessName: string;
  businessType: BusinessAdTargetType;
  channel: BusinessAdChannel;
  packageId: string;
  packageName: string;
  weeklyCostNaira: number;
  salesBoostPercent: number;
  dailyRevenueBonusNaira: number;
  startDay: number;
  expiresDay: number;
}

export interface ImportedResaleVehicleUnit {
  id: string;
  vehicleId: BusModelId;
  title: string;
  costPaidNaira: number;
  clearingFeeNaira: number;
  isAccidented?: boolean;
  damagedParts?: string[];
  clearedDay: number;
  resaleValueNaira: number;
}

export interface InsiderStockTip {
  id: string;
  assetId: StockSymbol | CryptoSymbol;
  ticker: string;
  assetName: string;
  predictedDirection: 'UP' | 'DOWN';
  targetDay: number;
  accuracyPercent: number;
  isAccurate: boolean;
  sourceAlias: string;
  summary: string;
  costPaidNaira: number;
  createdDay: number;
  resolved?: boolean;
}

export interface ExportBusinessCatalogItem {
  id: string;
  name: string;
  productType: string;
  targetMarket: string;
  icon: string;
  setupCostNaira: number;
  minNetWorthNaira: number;
  shipmentCostNaira: number;
  shipmentRevenueNaira: number;
  dailyPassiveNaira: number;
  monthlyPassiveNaira?: number;
  transitDays: number;
  description: string;
}

export interface OwnedExportBusinessRecord {
  businessId: string;
  name: string;
  targetMarket: string;
  setupPaidNaira: number;
  dailyPassiveNaira: number;
  monthlyPassiveNaira?: number;
  startedDay: number;
  lastPassiveDay: number;
  totalShipments: number;
  totalExportRevenueNaira: number;
}

export interface ExportShipmentRecord {
  id: string;
  businessId: string;
  title: string;
  targetMarket: string;
  shippingCostNaira: number;
  payoutNaira: number;
  dispatchedDay: number;
  arrivalDay: number;
  collected: boolean;
}

export interface ExportPayoutTicket {
  id: string;
  shipmentId: string;
  businessId: string;
  title: string;
  targetMarket: string;
  totalNaira: number;
  paidNaira: number;
  remainingNaira: number;
  weeklyAmountNaira: number;
  createdDay: number;
  nextPayoutDay: number;
  weeksPaid: number;
  status: 'ACTIVE' | 'COMPLETED';
}

export interface HotelDefinition {
  id: string;
  name: string;
  district: string;
  corridor: 'MAINLAND' | 'ISLAND';
  x: number;
  z: number;
  floors: number;
  hasRooftopPool: boolean;
  nightlyRateNaira: number;
  accentHex: string;
  tagline: string;
}

export type LagosHotelSpec = HotelDefinition;

export interface BookedHotelRecord {
  hotelId: string;
  bookedDay: number;
  checkOutDay: number;
  nights: number;
  currentFloor: number;
}

export type DocumentValidityYears = 1 | 3 | 5;

export type CivilRegistryDocType =
  | 'BIRTH_CERTIFICATE'
  | 'NIN'
  | 'DRIVER_LICENSE'
  | 'INTERNATIONAL_PASSPORT'
  | 'ISLAND_WORK_PASS';

export interface CivilRegistryDocument {
  idNumber: string;
  issuedDay: number;
  validityYears: DocumentValidityYears | null;
  expiresDay: number | null;
}

export interface WalletDebitCard {
  id: string;
  bankName: string;
  network: 'VERVE' | 'MASTERCARD' | 'VISA';
  last4: string;
  holderName: string;
  expiryLabel: string;
  colorHex: string;
  issuedDay: number;
  frozen?: boolean;
}

export interface CivilRegistryState {
  birthCertificate: CivilRegistryDocument | null;
  nin: CivilRegistryDocument | null;
  driverLicense: CivilRegistryDocument | null;
  internationalPassport: CivilRegistryDocument | null;
  islandWorkPass: CivilRegistryDocument | null;
}

export interface ActiveNamedNpcTask {
  mode?: 'INTRO' | 'TASK';
  npcId: string;
  npcName: string;
  npcAvatar?: string;
  npcDistrict?: string;
  taskId: string;
  taskTitle: string;
  taskDescription?: string;
  phase: 'GO_TO_NPC' | 'GO_TO_DEST';
  npcX: number;
  npcZ: number;
  destName: string;
  destX: number;
  destZ: number;
  costNaira?: number;
  rewardNaira: number;
  rewardCred: number;
  rapportGain: number;
}

export const CIVIL_REGISTRY_FEES = {
  BIRTH_CERTIFICATE: 15000,
  NIN: 10000,
  DRIVER_LICENSE_3YR: 25000,
  DRIVER_LICENSE_5YR: 40000,
  PASSPORT_3YR: 55000,
  PASSPORT_5YR: 85000,
  ISLAND_WORK_PASS: 15000,
} as const;

export interface FinanceLogEntry {
  id: string;
  title: string;
  amount: number;
  kind: 'CREDIT' | 'DEBIT';
  time: string;
  dayNumber: number;
  category?: 'NURTW' | 'BANK' | 'BILL' | 'LOAN' | 'FUEL' | 'SHOP' | 'FINE' | 'RENTAL' | 'VEHICLE' | 'TRANSPORT' | 'BUSINESS' | 'HOTEL' | 'IMPORT' | 'HUSTLE' | 'RENT' | 'ILLEGAL' | 'CIVIL_REGISTRY' | 'ALABA';
}

export interface GameState {
  screen: ScreenState;
  activeShift: ShiftConfig;
  shiftTimeRemaining: number; // in seconds
  shiftClockDisplay: string;  // e.g. "07:45 AM"
  worldMinutes?: number;      // 0..1439 clock minutes since midnight
  bus: Bus;
  conductor: ConductorState;
  
  // Economy & Progression
  walletNaira: number;
  bankBalanceNaira: number;
  streetCred: number; // Level / XP
  boostCanisters: number; // Consumable Nitrous Boost canisters bought in shops
  
  // Survival Needs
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

  // Life Simulation & Bills
  house: HouseInfo;
  inventory: InventoryItem[];
  jerrycans?: JerrycanSlot[];
  selectedJerrycanId?: string | null;
  messages: PhoneMessage[];
  nepaBillDue: number;
  nepaUnpaidMonths?: number;
  nepaDisconnected?: boolean;
  nepaReconnectFeeDue?: number;
  powerBand?: PowerBandId;
  solarPackageId?: string | null;
  solarBatteryType?: SolarBatteryChemistry;
  solarBatteryCount?: number;
  solarBatteryPercent?: number;
  hasPortableSolarGen?: boolean;
  phoneBatteryPercent?: number;
  hasPowerBank?: boolean;
  powerBankPercent?: number;
  phoneLeftAtHome?: boolean;
  phoneChargingOnTable?: boolean;
  phoneTableKey?: string | null;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  phoneRepairTrained?: boolean;
  laptopRepairTrained?: boolean;
  phoneHotspotEnabled?: boolean;
  hotspotConnectedLaptop?: boolean;
  hotspotConnectedTablet?: boolean;
  tabletOwned?: boolean;
  tabletInBag?: boolean;
  unplacedHomeItems?: string[];
  heatFatigue?: boolean;
  sleepBuffUntilDay?: number;
  generatorHealth?: number;
  graphicsQuality?: GraphicsQualityPreset;
  apartmentUnitType?: ApartmentUnitType;
  ownedProperties?: OwnedPropertyRecord[];
  activePropertyId?: string;
  homeWallColor?: string;
  homeTrimColor?: string;
  rentDue: number;
  nextNepaDueDay?: number;
  nextRentDueDay?: number;
  lastRentInterestDay?: number;
  rentInterestTotalNaira?: number;
  gasStations: GasStationBay[];
  roadsideShops: RoadsideShop[];
  isGasStationBayActive: boolean;
  activeShopId: string | null;
  tutorialSafehouse?: {
    active: boolean;
    targetMeters: number;
    completed: boolean;
  };
  hasCowryCard?: boolean;
  cowryCardBalanceNaira?: number;

  // Driving Dynamics & Hustle
  hustleMeter: number; // 0 to 100
  comboMultiplier: number; // 1x to 5x
  comboStreak: number;
  distanceTraveledMeters: number;
  targetDistanceMeters: number;
  selectedSpawnParkId?: string;
  selectedSpawnStopUid?: string;

  // Lagos Junctions & Bus Stops along Route
  junctions: JunctionStop[];
  activeJunctionIndex: number;
  
  // NPC Delivery Waybill Item (Cartons, Yams, Electronics, Jollof)
  activeDelivery?: DeliveryJob | null;
  availableDelivery?: DeliveryJob | null;
  
  // Active in-bus micro-event (Overcooked style)
  activeCabinEvent: CabinEvent | null;
  
  // Results of last completed shift
  lastShiftResult: ShiftResultData | null;
  
  // Game session stats
  totalShiftsCompleted: number;
  dayNumber: number;
  isNightTrip: boolean;
  needsEndOfDayDeposit: boolean;
  isPaused: boolean;
  dailyTicketPaid?: boolean;
  dailyTicketPaidDay?: number;
  financeLogs?: FinanceLogEntry[];
  nextFuelPriceChangeDay?: number;
}

export type CabinEventType = 
  | 'BIG_BILL_DISPUTE'   // Passenger with ₦10k note demands change
  | 'STREET_PREACHER'    // Loud preacher causing passenger irritation
  | 'AGBERO_JUMP_ON'     // Union tout hanging on rear ladder demanding money
  | 'SUDDEN_DROP_OFF'    // Passenger yells "Drop me here now!" in illegal zone
  | 'ENGINE_OVERHEAT';   // Steam pouring out, radiator needs water

export interface CabinEvent {
  id: string;
  type: CabinEventType;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  timeRemainingSeconds: number;
  targetPassengerId?: string;
  requiredActionPrompt: string;
  resolved: boolean;
  failed: boolean;
}

export type WireIntroStatus = 'UNMET' | 'DECLINED' | 'ACCEPTED';

export type LaptopPrivacyTier = 'NONE' | 'VPN' | 'SOCKS5' | 'PROXY_SOCKS_MONTHLY';
export type LaptopTier = 'STANDARD' | 'HACKED_RIG';
export type CryptoPaymentSource = 'LAPTOP_BTC' | CryptoSymbol;

export type StockSymbol =
  | 'BANGOTE_CEMENT'
  | 'BANGOTE_REFINERY'
  | 'LAGOONA_AIR'
  | 'PURPLE_MALLS'
  | 'MTN_NAIJA'
  | 'RAPLE_CORP'
  | 'KESLA_MOTORS';

export type CryptoSymbol =
  | 'BTC'
  | 'ETH'
  | 'USDT'
  | 'SOL'
  | 'BNB'
  | 'XRP'
  | 'ADA'
  | 'DOGE'
  | 'TON';

export type MarketAssetId = StockSymbol | CryptoSymbol;

export interface NaijaVestPortfolio {
  stockHoldings: Partial<Record<StockSymbol, number>>;
  stockAvgCostNaira: Partial<Record<StockSymbol, number>>;
  cryptoHoldings: Partial<Record<CryptoSymbol, number>>;
  cryptoAvgCostNaira: Partial<Record<CryptoSymbol, number>>;
  marketPricesNaira: Record<MarketAssetId, number>;
  prevMarketPricesNaira: Record<MarketAssetId, number>;
  lastMarketHeadlineDriver?: string;
  lastMarketDay?: number;
}

export interface EfccRaidRecord {
  id: string;
  dayNumber: number;
  laptopSeized: boolean;
  dirtySeizedNaira: number;
  bankFrozenNaira: number;
  bailFineNaira: number;
  reason: string;
}

export interface NdleaCheckpointEvent {
  id: string;
  corridorName:
    | 'Third Mainland Bridge'
    | 'Lekki–Epe Expressway'
    | 'MMIA Airport Road'
    | 'Oshodi–Apapa Corridor'
    | 'Side-Street Patrol';
  contrabandCount: number;
  bribeQuoteNaira: number;
  vehicleName: string;
}

export interface WireColePayoutTicket {
  id: string;
  grossUsd: number;
  feeUsd: number;
  netUsd: number;
  totalNaira: number;
  paidNaira: number;
  remainingNaira: number;
  targetAccount: 'BANK' | 'WALLET';
  createdDay: number;
  nextPayoutDay: number;
  tranchesPaid: number;
  status: 'ACTIVE' | 'COMPLETED';
}

export type RamazonItemId =
  | 'eyefon_18_ultra'
  | 'sacbook_air'
  | 'pro_pc_workstation'
  | 'eyeped_pro'
  | 'visiony_vr'
  | 'mji_drone'
  | 'aura_luxury_pack'
  | 'hybrid_solar_pack';

export type RamazonBuyerHubId =
  | 'COMPUTER_VILLAGE_IKEJA'
  | 'PURPLE_MARYLAND'
  | 'LEKKI_PHASE_1'
  | 'ALABA_HUB';

export interface RamazonShipmentRecord {
  id: string;
  itemId: RamazonItemId;
  itemName: string;
  qty: number;
  unitUsdPaid?: number;
  totalUsdCost: number;
  totalBtcPaid: number;
  orderedDay: number;
  arrivalDay: number;
  shippingDays?: number;
  customsDutyNaira?: number;
  portCleared?: boolean;
  clearedDay?: number;
  claimedQty: number;
}

export type AlabaGoodsId =
  | 'solar_panel_400w'
  | 'tubular_battery_220ah'
  | 'hybrid_inverter_5kva'
  | 'l_shape_sofa'
  | 'royal_wardrobe_set'
  | 'bistro_dining_set'
  | 'alaba_sound_rig'
  | 'portable_gen_set';

export type AlabaWholesaleHubId =
  | 'COMPUTER_VILLAGE_IKEJA'
  | 'PURPLE_MARYLAND'
  | 'LEKKI_PHASE_1';

export type StoredItemCategory =
  | 'GROCERY'
  | 'MEAL'
  | 'SPARE_PART'
  | 'GEAR'
  | 'CONTRABAND'
  | 'RAMAZON_CARGO'
  | 'ALABA_CARGO';

export interface StoredItemRecord {
  id: string;
  name: string;
  icon: string;
  category: StoredItemCategory;
  quantity: number;
  description?: string;
  effect?: string;
  drugId?: DrugItemId;
  ramazonItemId?: RamazonItemId;
  alabaGoodsId?: AlabaGoodsId;
  isKush?: boolean;
  isCookedFood?: boolean;
  cookedDay?: number;
  spoilDay?: number;
  hungerGain?: number;
  energyGain?: number;
  funGain?: number;
}

export interface HomeStorageBox {
  id: string;
  label: string;
  items: StoredItemRecord[];
  createdDay: number;
}

export type CbcBusinessCategory = 'PHONES_GADGETS' | 'FURNITURE';

export interface CbcStoreProductSpec {
  id: string;
  category: CbcBusinessCategory;
  name: string;
  icon: string;
  wholesaleNaira: number;
  retailNaira: number;
  washCapacityUsd: number;
  description: string;
}

export interface CbcCompanyRecord {
  id: string;
  name: string;
  rcNumber: string; // e.g. CBC-RC-104829
  category: CbcBusinessCategory;
  registeredDay: number;
  registrationFeePaidNaira: number;
  hasCompanyBankAccount: boolean;
  companyBankAccountNumber?: string;
  companyBankStatus: 'NONE' | 'PENDING' | 'ACTIVE';
  companyBankRequestedDay?: number;
  companyBankBalanceNaira: number;
  storeOpen: boolean;
  assignedOfficeId?: string | null;
  storeInventory: Record<string, number>;
  totalUnitsResold: number;
  totalRevenueNaira: number;
  totalWashedBtcUsd: number;
  lastSettledDay: number;
  washMonthKey?: number;
  monthlyWashCount?: number;
  lastAutoProcessMonthKey?: number;
}

export interface BusinessTaxYearRecord {
  year: number;
  revenueNaira: number;
  taxPaidNaira: number;
  filed: boolean;
  filedDay?: number;
  penaltyApplied?: boolean;
  penaltyNaira?: number;
  noticeSent?: boolean;
}

export interface OfficeSpaceSpec {
  id: string;
  name: string;
  shortName: string;
  district: string;
  corridor: 'ISLAND' | 'MAINLAND';
  x: number;
  z: number;
  roadCenterX: number;
  side: 'LEFT' | 'RIGHT';
  monthlyRentNaira: number;
  deskCapacity: number;
  accentHex: string;
  description: string;
}

export interface LeasedOfficeRecord {
  officeId: string;
  name: string;
  corridor: 'ISLAND' | 'MAINLAND';
  monthlyRentNaira: number;
  leasedDay: number;
  nextRentDueDay: number;
  deskCapacity: number;
}

export type WorkerSpecialty =
  | 'SALES'
  | 'TECH_OPS'
  | 'TECH'
  | 'MARKETING'
  | 'LOGISTICS'
  | 'FINANCE'
  | 'OPERATIONS'
  | 'FACILITY'
  | 'SECURITY'
  | 'HOSPITALITY';

export interface OfficeNpcCandidateSpec {
  id: string;
  name: string;
  role: string;
  avatar: string;
  specialty: WorkerSpecialty;
  dailySalaryNaira: number;
  dailyRevenueBoostNaira: number;
  dailyWashBonusUsd: number;
  bio: string;
  ninVerified?: boolean;
  experienceYears?: number;
  locationPreference?: string;
  skills?: string[];
  recommendedFor?: string;
  source?: 'OFFICE' | 'JOPPERMANN';
}

export interface OfficeNpcEmployeeRecord {
  id: string;
  candidateId: string;
  name: string;
  role: string;
  avatar: string;
  specialty: WorkerSpecialty;
  officeId: string;
  companyId: string | null;
  targetBusinessId?: string | null;
  targetBusinessName?: string | null;
  targetBusinessType?: BusinessAdTargetType | 'OFFICE' | null;
  hiredVia?: 'MYBIZ' | 'JOPPERMANN';
  dailySalaryNaira: number;
  dailyRevenueBoostNaira: number;
  dailyWashBonusUsd: number;
  hiredDay: number;
  lastPaidDay: number;
  morale: number;
}

export type RikanoTankCapacityLiters = 200 | 300 | 600;

export interface BusinessGeneratorState {
  owned: boolean;
  modelId: 'RIKANO_400KVA';
  tankCapacityLiters: RikanoTankCapacityLiters;
  fuelLiters: number;
  health: number;
  isOn: boolean;
  installedDay: number;
  lastServiceDay: number;
}

export type PumpFuelKind = 'DIESEL' | 'FUEL' | 'GAS';
export type PumpDeliveryUnit = 'LITERS' | 'GALLONS';
export type PumpTargetKind = 'HOME_GEN' | 'BUSINESS_GEN' | 'VEHICLE' | 'JERRYCAN' | 'COOKING_GAS';

export interface PumpDeliveryRecord {
  id: string;
  fuelKind: PumpFuelKind;
  targetKind: PumpTargetKind;
  targetLabel: string;
  unit: PumpDeliveryUnit;
  requestedAmount: number;
  deliveredLiters: number;
  fuelCostNaira: number;
  deliveryFeeNaira: number;
  totalPaidNaira: number;
  dayNumber: number;
  time: string;
}

export type UnilagDegreeId = 'COMPUTER_SCIENCE' | 'FINANCE' | 'LAW' | 'PILOT' | 'DOCTOR';

export interface UnilagDegreeSpec {
  id: UnilagDegreeId;
  title: string;
  faculty: string;
  careerTitle: string;
  icon: string;
  tuitionNaira: number;
  studySessionsRequired: number;
  studyFeePerSessionNaira: number;
  shiftPayoutNaira: number;
  dailySalaryNaira: number;
  credReward: number;
  durationMonths?: number;
  description: string;
}

export interface SponsoredPhoneApp {
  id: string;
  name: string;
  icon: string;
  accentColor: string;
  tagline: string;
  businessUrl: string;
  whatsappOrContact?: string;
  promoCode?: string;
  pricePaidNaira: number;
  status: 'PENDING' | 'APPROVED_LIVE' | 'REJECTED';
}

export interface PikPokPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorPhone: string;
  caption: string;
  imageDataUrl?: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: string;
}

export interface UnilagEnrollmentState {
  activeDegreeId: UnilagDegreeId | null;
  progressByDegree: Partial<Record<UnilagDegreeId, number>>;
  enrolledDayByDegree?: Partial<Record<UnilagDegreeId, number>>;
  completedDegrees: UnilagDegreeId[];
  activeCareerId: UnilagDegreeId | null;
  careerShiftsCompleted: number;
  lastCareerSalaryDay: number;
}

export interface HomeFurniturePlacement {
  x: number;
  z: number;
  rotY: number;
  roomId: string;
}

export type LaptopSoftwareId =
  | 'VPN'
  | 'SOCKS5'
  | 'PROXY_SOCKS_MONTHLY'
  | 'FRAUD_OS'
  | 'SPOOF_RELAY'
  | 'TRACE_SCRUBBER';

export interface ActiveOutDriveJob {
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
}

export type PhoneHardwarePartKey = 'battery' | 'chargingPort' | 'screen';

export interface PhoneHardwareHealth {
  battery: number;
  chargingPort: number;
  screen: number;
}

export interface PhoneHardwareIssues {
  battery: boolean;
  chargingPort: boolean;
  screen: boolean;
}

export type DiyRepairSupplyId =
  | 'phone_repair_kit'
  | 'phone_battery_part'
  | 'phone_charging_port_part'
  | 'phone_screen_part'
  | 'laptop_repair_kit'
  | 'laptop_part_module';

