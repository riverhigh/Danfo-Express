import {
  Bus,
  BusModelId,
  ShiftConfig,
  TripTimeMode,
  PassengerArchetype,
  LagosDestination,
  DeliveryJob,
  JunctionStop,
  HouseTierId,
  PowerBandId,
  PowerBandConfig,
  HomePowerSummary,
  GraphicsQualityPreset,
  SolarBatteryChemistry,
  ApartmentUnitType,
} from '../types/game';
import { LEGACY_39_METADATA, NEW_61_VEHICLES } from './vehicleCatalog100';
import { HOME_FURNITURE_CATALOG } from './furnitureCatalog';
import { isElectricVehicleId } from './dealershipData';

export const BUS_PRESETS: Record<string, Bus> = {
  RUSTIC_VAN: {
    id: 'RUSTIC_VAN',
    name: 'Rustic Danfo Van',
    speed: 0,
    maxSpeed: 108,
    acceleration: 28,
    handling: 0.86,
    heat: 8,
    maxHeat: 100,
    heatDissipationRate: 6.8,
    brakeHealth: 100,
    durability: 100,
    maxDurability: 100,
    capacity: 14,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 45,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  SPRINTER_CARGO_MAXI: {
    id: 'SPRINTER_CARGO_MAXI',
    name: 'Sprinter Cargo Maxi 3500',
    speed: 0,
    maxSpeed: 108,
    acceleration: 24,
    handling: 0.78,
    heat: 14,
    maxHeat: 100,
    heatDissipationRate: 6.2,
    brakeHealth: 100,
    durability: 110,
    maxDurability: 110,
    capacity: 22,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: true,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: true,
      customUnderglow: false,
    },
    fuelPercent: 100,
    soundSystemVolume: 40,
    comfortMeter: 85,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TURBO_SPRINTER: {
    id: 'TURBO_SPRINTER',
    name: 'Turbo Sprinter Express',
    speed: 0,
    maxSpeed: 110,
    acceleration: 26,
    handling: 0.8,
    heat: 15,
    maxHeat: 100,
    heatDissipationRate: 6.0,
    brakeHealth: 100,
    durability: 85,
    maxDurability: 85,
    capacity: 18,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: true,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 65,
    fuelPercent: 75,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  HIGH_RISER_COASTER: {
    id: 'HIGH_RISER_COASTER',
    name: 'High-Riser Coaster Heavy',
    speed: 0,
    maxSpeed: 75,
    acceleration: 14,
    handling: 0.5,
    heat: 12,
    maxHeat: 100,
    heatDissipationRate: 5.0,
    brakeHealth: 100,
    durability: 140,
    maxDurability: 140,
    capacity: 24,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: true,
      roofMegaSpeakers: true,
      musicalHorn: true,
      offroadSuspension: true,
      customUnderglow: true,
    },
    soundSystemVolume: 50,
    fuelPercent: 95,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },

  KEKE_NAPEP: {
    id: 'KEKE_NAPEP',
    name: 'Keke Maruwa',
    speed: 0,
    maxSpeed: 86,
    acceleration: 30,
    handling: 0.96,
    heat: 8,
    maxHeat: 100,
    heatDissipationRate: 7.5,
    brakeHealth: 100,
    durability: 75,
    maxDurability: 75,
    capacity: 3,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 30,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  HONDA_CIVIC: {
    id: 'HONDA_CIVIC',
    name: 'Honda Civic EG6',
    speed: 0,
    maxSpeed: 140,
    acceleration: 30,
    handling: 0.85,
    heat: 8,
    maxHeat: 100,
    heatDissipationRate: 7,
    brakeHealth: 100,
    durability: 80,
    maxDurability: 80,
    capacity: 4,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 50,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  POLICE_CAR: {
    id: 'POLICE_CAR',
    name: 'NPF Patrol Vehicle',
    speed: 0,
    maxSpeed: 160,
    acceleration: 35,
    handling: 0.8,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 8,
    brakeHealth: 100,
    durability: 120,
    maxDurability: 120,
    capacity: 4,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: true,
      roofMegaSpeakers: false,
      musicalHorn: true,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 40,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  ARMY_JEEP: {
    id: 'ARMY_JEEP',
    name: 'KIA KM420 Jeep',
    speed: 0,
    maxSpeed: 130,
    acceleration: 25,
    handling: 0.7,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 6,
    brakeHealth: 100,
    durability: 200,
    maxDurability: 200,
    capacity: 6,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: true,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: true,
      customUnderglow: false,
    },
    soundSystemVolume: 20,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TOYOTA_TOWNACE: {
    id: 'TOYOTA_TOWNACE',
    name: 'Toyota Townace',
    speed: 0,
    maxSpeed: 112,
    acceleration: 29,
    handling: 0.88,
    heat: 8,
    maxHeat: 100,
    heatDissipationRate: 7.0,
    brakeHealth: 100,
    durability: 105,
    maxDurability: 105,
    capacity: 12,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 40,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TOKUNBO_CRV: {
    id: 'TOKUNBO_CRV',
    name: 'Honda CR-V Executive',
    speed: 0,
    maxSpeed: 162,
    acceleration: 35,
    handling: 0.91,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 8.5,
    brakeHealth: 100,
    durability: 120,
    maxDurability: 120,
    capacity: 5,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: true,
      customUnderglow: false,
    },
    soundSystemVolume: 65,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  BENZ_E: {
    id: 'BENZ_E',
    name: 'Mercedes-Benz E-Class AMG',
    speed: 0,
    maxSpeed: 215,
    acceleration: 44,
    handling: 0.96,
    heat: 4,
    maxHeat: 100,
    heatDissipationRate: 9.8,
    brakeHealth: 100,
    durability: 130,
    maxDurability: 130,
    capacity: 4,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: true,
    },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TOYOTA_FORTUNER: {
    id: 'TOYOTA_FORTUNER',
    name: 'Toyota Fortuner V6 SUV',
    speed: 0,
    maxSpeed: 175,
    acceleration: 34,
    handling: 0.87,
    heat: 6,
    maxHeat: 100,
    heatDissipationRate: 8.2,
    brakeHealth: 100,
    durability: 150,
    maxDurability: 150,
    capacity: 7,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: true,
      customUnderglow: false,
    },
    soundSystemVolume: 60,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  KIA_CARNIVAL: {
    id: 'KIA_CARNIVAL',
    name: 'Kia Carnival VIP MPV',
    speed: 0,
    maxSpeed: 165,
    acceleration: 32,
    handling: 0.85,
    heat: 6,
    maxHeat: 100,
    heatDissipationRate: 8.0,
    brakeHealth: 100,
    durability: 130,
    maxDurability: 130,
    capacity: 7,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 70,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  SHARP_DANFO: {
    id: 'SHARP_DANFO',
    name: 'Super Danfo Hiace',
    speed: 0,
    maxSpeed: 118,
    acceleration: 32,
    handling: 0.88,
    heat: 8,
    maxHeat: 100,
    heatDissipationRate: 7.4,
    brakeHealth: 100,
    durability: 120,
    maxDurability: 120,
    capacity: 15,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 55,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  OSHODI_BEAST: {
    id: 'OSHODI_BEAST',
    name: 'Oshodi Beast Coaster',
    speed: 0,
    maxSpeed: 98,
    acceleration: 20,
    handling: 0.65,
    heat: 10,
    maxHeat: 100,
    heatDissipationRate: 6.2,
    brakeHealth: 100,
    durability: 165,
    maxDurability: 165,
    capacity: 30,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: true,
      roofMegaSpeakers: true,
      musicalHorn: true,
      offroadSuspension: true,
      customUnderglow: false,
    },
    soundSystemVolume: 65,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  KEKE_EV: {
    id: 'KEKE_EV',
    name: 'Keke EV 3-Wheeler',
    speed: 0,
    maxSpeed: 76,
    acceleration: 34,
    handling: 0.98,
    heat: 3,
    maxHeat: 100,
    heatDissipationRate: 9.0,
    brakeHealth: 100,
    durability: 85,
    maxDurability: 85,
    capacity: 3,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 40,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  BOLT_RIDE: {
    id: 'BOLT_RIDE',
    name: 'Honda EV Rider',
    speed: 0,
    maxSpeed: 88,
    acceleration: 36,
    handling: 0.98,
    heat: 3,
    maxHeat: 100,
    heatDissipationRate: 9.0,
    brakeHealth: 100,
    durability: 75,
    maxDurability: 75,
    capacity: 2,
    passengers: [],
    upgrades: {
      dualRadiatorFan: false,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 35,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  COROLLA_2007: {
    id: 'COROLLA_2007',
    name: '2007 Toyota Corolla',
    speed: 0,
    maxSpeed: 178,
    acceleration: 38,
    handling: 0.94,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 8.5,
    brakeHealth: 100,
    durability: 115,
    maxDurability: 115,
    capacity: 4,
    passengers: [],
    upgrades: {
      dualRadiatorFan: true,
      heavyBullBar: false,
      roofMegaSpeakers: false,
      musicalHorn: false,
      offroadSuspension: false,
      customUnderglow: false,
    },
    soundSystemVolume: 65,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  UBUS_RAMBO: {
    id: 'UBUS_RAMBO',
    name: 'Ubus Rambo',
    speed: 0,
    maxSpeed: 295,
    acceleration: 56,
    handling: 0.96,
    heat: 4,
    maxHeat: 100,
    heatDissipationRate: 10.5,
    brakeHealth: 100,
    durability: 185,
    maxDurability: 185,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: true },
    soundSystemVolume: 90,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  FERARI_EKO: {
    id: 'FERARI_EKO',
    name: 'Ferari Eko 488',
    speed: 0,
    maxSpeed: 305,
    acceleration: 58,
    handling: 0.97,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 10.2,
    brakeHealth: 100,
    durability: 150,
    maxDurability: 150,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  BUGATI_LAGOS: {
    id: 'BUGATI_LAGOS',
    name: 'Bugati Lagos Chiron',
    speed: 0,
    maxSpeed: 330,
    acceleration: 62,
    handling: 0.96,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 11.0,
    brakeHealth: 100,
    durability: 165,
    maxDurability: 165,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 85,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MCLAGOS_720: {
    id: 'MCLAGOS_720',
    name: 'McLagos 720S',
    speed: 0,
    maxSpeed: 302,
    acceleration: 56,
    handling: 0.97,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 10.2,
    brakeHealth: 100,
    durability: 145,
    maxDurability: 145,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  PORCHE_911_VI: {
    id: 'PORCHE_911_VI',
    name: 'Porche 911 VI Turbo',
    speed: 0,
    maxSpeed: 290,
    acceleration: 54,
    handling: 0.98,
    heat: 4,
    maxHeat: 100,
    heatDissipationRate: 10.4,
    brakeHealth: 100,
    durability: 170,
    maxDurability: 170,
    capacity: 4,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 82,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  ASTON_ISLAND: {
    id: 'ASTON_ISLAND',
    name: 'Aston Island DB12',
    speed: 0,
    maxSpeed: 292,
    acceleration: 52,
    handling: 0.95,
    heat: 4,
    maxHeat: 100,
    heatDissipationRate: 10.0,
    brakeHealth: 100,
    durability: 165,
    maxDurability: 165,
    capacity: 4,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: false },
    soundSystemVolume: 85,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  KOENIG_3MB: {
    id: 'KOENIG_3MB',
    name: 'Koenig 3MB Jesko',
    speed: 0,
    maxSpeed: 324,
    acceleration: 60,
    handling: 0.96,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 10.8,
    brakeHealth: 100,
    durability: 160,
    maxDurability: 160,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  PAGANI_LEKKI: {
    id: 'PAGANI_LEKKI',
    name: 'Pagani Lekki Huayra',
    speed: 0,
    maxSpeed: 318,
    acceleration: 58,
    handling: 0.97,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 10.6,
    brakeHealth: 100,
    durability: 155,
    maxDurability: 155,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 82,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MASERATI_IKOYI: {
    id: 'MASERATI_IKOYI',
    name: 'Maserati Ikoyi MC20',
    speed: 0,
    maxSpeed: 282,
    acceleration: 50,
    handling: 0.95,
    heat: 4,
    maxHeat: 100,
    heatDissipationRate: 9.8,
    brakeHealth: 100,
    durability: 155,
    maxDurability: 155,
    capacity: 2,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  GTR_OSHODI: {
    id: 'GTR_OSHODI',
    name: 'GTR Oshodi Nismo',
    speed: 0,
    maxSpeed: 280,
    acceleration: 54,
    handling: 0.96,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 9.8,
    brakeHealth: 100,
    durability: 175,
    maxDurability: 175,
    capacity: 4,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: true },
    soundSystemVolume: 82,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  SAND_TIPPER_911: {
    id: 'SAND_TIPPER_911',
    name: 'Mercedes 911 Sand Tipper',
    speed: 0,
    maxSpeed: 96,
    acceleration: 18,
    handling: 0.68,
    heat: 10,
    maxHeat: 100,
    heatDissipationRate: 7.0,
    brakeHealth: 100,
    durability: 240,
    maxDurability: 240,
    capacity: 3,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: true, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 40,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  HOWO_TIPPER_PRO: {
    id: 'HOWO_TIPPER_PRO',
    name: 'Sinotruk Howo Sand Tipper',
    speed: 0,
    maxSpeed: 104,
    acceleration: 20,
    handling: 0.70,
    heat: 10,
    maxHeat: 100,
    heatDissipationRate: 7.5,
    brakeHealth: 100,
    durability: 270,
    maxDurability: 270,
    capacity: 3,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: true, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 45,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MACK_18WHEELER: {
    id: 'MACK_18WHEELER',
    name: 'Mack Titan 18-Wheeler',
    speed: 0,
    maxSpeed: 98,
    acceleration: 17,
    handling: 0.64,
    heat: 9,
    maxHeat: 100,
    heatDissipationRate: 8.0,
    brakeHealth: 100,
    durability: 320,
    maxDurability: 320,
    capacity: 3,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: true, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 55,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MAN_DIESEL_18W: {
    id: 'MAN_DIESEL_18W',
    name: 'MAN Diesel 18-Wheeler',
    speed: 0,
    maxSpeed: 96,
    acceleration: 18,
    handling: 0.65,
    heat: 9,
    maxHeat: 100,
    heatDissipationRate: 8.0,
    brakeHealth: 100,
    durability: 300,
    maxDurability: 300,
    capacity: 3,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: true, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 55,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MILUX_PICKUP: {
    id: 'MILUX_PICKUP',
    name: 'Toyo Milux 2.8D',
    speed: 0,
    maxSpeed: 176,
    acceleration: 38,
    handling: 0.88,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 8.8,
    brakeHealth: 100,
    durability: 210,
    maxDurability: 210,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 70,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  MILUX_GR_4X4: {
    id: 'MILUX_GR_4X4',
    name: 'Milux GR-Sport 4x4',
    speed: 0,
    maxSpeed: 192,
    acceleration: 42,
    handling: 0.90,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 9.2,
    brakeHealth: 100,
    durability: 230,
    maxDurability: 230,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: true },
    soundSystemVolume: 75,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  EKO_RANGER_XLT: {
    id: 'EKO_RANGER_XLT',
    name: 'Eko Ranger Wildtrak',
    speed: 0,
    maxSpeed: 180,
    acceleration: 39,
    handling: 0.87,
    heat: 5,
    maxHeat: 100,
    heatDissipationRate: 8.8,
    brakeHealth: 100,
    durability: 205,
    maxDurability: 205,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 72,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  LAGOS_TUNDRA_V8: {
    id: 'LAGOS_TUNDRA_V8',
    name: 'Lagos Tundra V8 CrewMax',
    speed: 0,
    maxSpeed: 188,
    acceleration: 42,
    handling: 0.85,
    heat: 6,
    maxHeat: 100,
    heatDissipationRate: 8.6,
    brakeHealth: 100,
    durability: 235,
    maxDurability: 235,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: false },
    soundSystemVolume: 78,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  VOLT_EKO_S: {
    id: 'VOLT_EKO_S',
    name: 'Volt Eko S Plaid',
    speed: 0,
    maxSpeed: 255,
    acceleration: 56,
    handling: 0.94,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 12.0,
    brakeHealth: 100,
    durability: 170,
    maxDurability: 170,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 88,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  LEKKI_CYBER_EV: {
    id: 'LEKKI_CYBER_EV',
    name: 'Lekki CyberVolt Truck',
    speed: 0,
    maxSpeed: 232,
    acceleration: 50,
    handling: 0.88,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 11.5,
    brakeHealth: 100,
    durability: 260,
    maxDurability: 260,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: true },
    soundSystemVolume: 85,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  ISLAND_SEAL_EV: {
    id: 'ISLAND_SEAL_EV',
    name: 'Island Seal GT EV',
    speed: 0,
    maxSpeed: 215,
    acceleration: 46,
    handling: 0.93,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 11.2,
    brakeHealth: 100,
    durability: 160,
    maxDurability: 160,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 80,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  EKO_HUMMER_EV: {
    id: 'EKO_HUMMER_EV',
    name: 'Eko Hummer EV Edition',
    speed: 0,
    maxSpeed: 222,
    acceleration: 52,
    handling: 0.87,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 11.5,
    brakeHealth: 100,
    durability: 275,
    maxDurability: 275,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: true, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: true, customUnderglow: true },
    soundSystemVolume: 88,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TESLA_MODEL_3: {
    id: 'TESLA_MODEL_3',
    name: '2024 Kesla Model 3 Highland',
    speed: 0,
    maxSpeed: 242,
    acceleration: 52,
    handling: 0.94,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 12.0,
    brakeHealth: 100,
    durability: 175,
    maxDurability: 175,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 86,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  TESLA_MODEL_S: {
    id: 'TESLA_MODEL_S',
    name: '2024 Kesla Model S Plaid',
    speed: 0,
    maxSpeed: 312,
    acceleration: 62,
    handling: 0.95,
    heat: 2,
    maxHeat: 100,
    heatDissipationRate: 12.5,
    brakeHealth: 100,
    durability: 190,
    maxDurability: 190,
    capacity: 5,
    passengers: [],
    upgrades: { dualRadiatorFan: true, heavyBullBar: false, roofMegaSpeakers: false, musicalHorn: false, offroadSuspension: false, customUnderglow: true },
    soundSystemVolume: 92,
    fuelPercent: 100,
    comfortMeter: 100,
    turnSignal: 'OFF',
    hazardLights: false,
    wipersActive: false,
    isEngineRunning: false,
    doorState: 'CLOSED',
  },
  ...(Object.fromEntries(
    NEW_61_VEHICLES.map((v) => [
      v.id,
      {
        id: v.id,
        name: v.name,
        speed: 0,
        maxSpeed: v.speed,
        acceleration: Math.round(28 + v.acceleration * 42),
        handling: v.handling,
        heat: 4,
        maxHeat: 100,
        heatDissipationRate: v.isElectric ? 11.2 : 8.5,
        brakeHealth: 100,
        durability: v.maxDurability,
        maxDurability: v.maxDurability,
        capacity: v.capacity,
        passengers: [],
        upgrades: {
          dualRadiatorFan: v.year >= 2018,
          heavyBullBar: v.category === 'HEAVY' || v.category === 'PICKUP',
          roofMegaSpeakers: false,
          musicalHorn: false,
          offroadSuspension: v.category === 'SUV' || v.category === 'PICKUP' || v.category === 'HEAVY',
          customUnderglow: v.category === 'SUPERCAR' || v.category === 'ELECTRIC',
        },
        soundSystemVolume: v.hasAC ? 78 : 55,
        fuelPercent: 100,
        comfortMeter: v.hasAC ? 95 : 70,
        turnSignal: 'OFF',
        hazardLights: false,
        wipersActive: false,
        isEngineRunning: false,
        doorState: 'CLOSED',
        acActive: v.hasAC,
        year: v.year,
        hasAC: v.hasAC,
        fuelLitersPer100km: v.fuelLitersPer100km,
      },
    ])
  ) as Record<string, Bus>),
};

// Apply AC, year & fuel economy metadata onto legacy 39 presets too
(Object.keys(BUS_PRESETS) as BusModelId[]).forEach((id) => {
  const meta = LEGACY_39_METADATA[id];
  if (meta && BUS_PRESETS[id]) {
    BUS_PRESETS[id].year = meta.year;
    BUS_PRESETS[id].hasAC = meta.hasAC;
    BUS_PRESETS[id].acActive = meta.hasAC;
    BUS_PRESETS[id].fuelLitersPer100km = meta.fuelLitersPer100km;
  }
});

export const DEFAULT_JUNCTIONS: JunctionStop[] = [
  {
    id: 'j-0',
    uid: 'bustop-00-motor-park-terminal',
    name: 'Ikeja Central Motor Park (Bay 02)',
    landmark: 'Terminal Boarding Platform & NURTW Ticket Office (Starting Bus Stop)',
    distanceMarkerMeters: 0,
    waitingPassengersCount: 8,
    averageFare: 300,
    destinationTag: 'Ikeja Motor Park',
    nextStopUid: 'bustop-01-mangoro-cement',
    nextStopName: 'Mangoro / Cement Bus Stop',
    oppositeNextStopUid: 'bustop-00-motor-park-terminal',
    oppositeNextStopName: 'Motor Park Arrival Bay',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-1',
    uid: 'bustop-01-mangoro-cement',
    name: 'Mangoro / Cement Bus Stop',
    landmark: 'Agege Motor Road & Mangoro Rail Crossing',
    distanceMarkerMeters: 92,
    waitingPassengersCount: 6,
    averageFare: 300,
    destinationTag: 'Mangoro / Cement',
    nextStopUid: 'bustop-ml-agege-abule',
    nextStopName: 'Abule Egba / Ile-Epo',
    oppositeNextStopUid: 'bustop-00-motor-park-terminal',
    oppositeNextStopName: 'Ikeja Central Motor Park',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-00b',
    uid: 'bustop-ml-agege-abule',
    name: 'Abule Egba / Ile-Epo',
    landmark: 'Agege Motor Road Flyover & Ile-Epo Market Link',
    distanceMarkerMeters: 222,
    waitingPassengersCount: 6,
    averageFare: 300,
    destinationTag: 'Abule Egba',
    nextStopUid: 'bustop-ml-capitol-agege',
    nextStopName: 'Capitol Road Agege',
    oppositeNextStopUid: 'bustop-01-mangoro-cement',
    oppositeNextStopName: 'Mangoro / Cement Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-01',
    uid: 'bustop-ml-capitol-agege',
    name: 'Capitol Road Agege',
    landmark: 'Capitol Road Junction & Old Abeokuta Expressway',
    distanceMarkerMeters: 310,
    waitingPassengersCount: 6,
    averageFare: 300,
    destinationTag: 'Capitol Road Agege',
    nextStopUid: 'bustop-ml-dopemu-bridge',
    nextStopName: 'Dopemu / Oniwaya Bus Stop',
    oppositeNextStopUid: 'bustop-ml-agege-abule',
    oppositeNextStopName: 'Abule Egba / Ile-Epo',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-01b',
    uid: 'bustop-ml-dopemu-bridge',
    name: 'Dopemu / Oniwaya Bus Stop',
    landmark: 'Oniwaya Commercial Street & Dopemu Underbridge',
    distanceMarkerMeters: 398,
    waitingPassengersCount: 6,
    averageFare: 300,
    destinationTag: 'Dopemu / Oniwaya',
    nextStopUid: 'bustop-02-ikeja-along',
    nextStopName: 'Ikeja Along Bus Stop',
    oppositeNextStopUid: 'bustop-ml-capitol-agege',
    oppositeNextStopName: 'Capitol Road Agege',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-2',
    uid: 'bustop-02-ikeja-along',
    name: 'Ikeja Along Bus Stop',
    landmark: 'Pedestrian Bridge, Red Line Rail & Aunty Folake POS (Umbrella Lady)',
    distanceMarkerMeters: 580,
    waitingPassengersCount: 7,
    averageFare: 300,
    destinationTag: 'Ikeja Along',
    nextStopUid: 'bustop-ml-pen-cinema',
    nextStopName: 'Pen Cinema Agege',
    oppositeNextStopUid: 'bustop-ml-dopemu-bridge',
    oppositeNextStopName: 'Dopemu / Oniwaya Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-02',
    uid: 'bustop-ml-pen-cinema',
    name: 'Pen Cinema Agege',
    landmark: 'Pen Cinema Flyover & Agege Commercial Market',
    distanceMarkerMeters: 672,
    waitingPassengersCount: 7,
    averageFare: 300,
    destinationTag: 'Pen Cinema Agege',
    nextStopUid: 'bustop-03-ikeja-underbridge',
    nextStopName: 'Ikeja Underbridge (Computer Village)',
    oppositeNextStopUid: 'bustop-02-ikeja-along',
    oppositeNextStopName: 'Ikeja Along Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-3',
    uid: 'bustop-03-ikeja-underbridge',
    name: 'Ikeja Underbridge (Computer Village)',
    landmark: 'Obafemi Awolowo Way Flyover & Otigba Tech Market Gate',
    distanceMarkerMeters: 778,
    waitingPassengersCount: 8,
    averageFare: 350,
    destinationTag: 'Ikeja Underbridge',
    nextStopUid: 'bustop-ml-ile-zik',
    nextStopName: 'Ile-Zik / Dopemu Bus Stop',
    oppositeNextStopUid: 'bustop-ml-pen-cinema',
    oppositeNextStopName: 'Pen Cinema Agege',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-06',
    uid: 'bustop-ml-ile-zik',
    name: 'Ile-Zik / Dopemu Bus Stop',
    landmark: 'Agege Motor Road Layby & Dopemu Industrial Belt',
    distanceMarkerMeters: 865,
    waitingPassengersCount: 6,
    averageFare: 350,
    destinationTag: 'Ile-Zik',
    nextStopUid: 'bustop-04-allen-roundabout',
    nextStopName: 'Allen Avenue Roundabout',
    oppositeNextStopUid: 'bustop-03-ikeja-underbridge',
    oppositeNextStopName: 'Ikeja Underbridge (Computer Village)',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-4',
    uid: 'bustop-04-allen-roundabout',
    name: 'Allen Avenue Roundabout',
    landmark: 'Allen Junction, Toyin Street & Ikeja Commercial Core',
    distanceMarkerMeters: 968,
    waitingPassengersCount: 7,
    averageFare: 350,
    destinationTag: 'Allen Roundabout',
    nextStopUid: 'bustop-ml-pwd-ikeja',
    nextStopName: 'PWD / Shogunle Ikeja',
    oppositeNextStopUid: 'bustop-ml-ile-zik',
    oppositeNextStopName: 'Ile-Zik / Dopemu Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-09',
    uid: 'bustop-ml-pwd-ikeja',
    name: 'PWD / Shogunle Ikeja',
    landmark: 'PWD Rail Line Crossing & GRA Gate',
    distanceMarkerMeters: 1065,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'PWD / Ikeja',
    nextStopUid: 'bustop-ml-ikeja-gra',
    nextStopName: 'Ikeja GRA / Opebi Gate',
    oppositeNextStopUid: 'bustop-04-allen-roundabout',
    oppositeNextStopName: 'Allen Avenue Roundabout',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-09b',
    uid: 'bustop-ml-ikeja-gra',
    name: 'Ikeja GRA / Opebi Gate',
    landmark: 'Joel Ogunnaike Link & Ikeja Country Club Gate',
    distanceMarkerMeters: 1155,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Ikeja GRA',
    nextStopUid: 'bustop-ml-opebi-toyin',
    nextStopName: 'Opebi / Toyin Link',
    oppositeNextStopUid: 'bustop-ml-pwd-ikeja',
    oppositeNextStopName: 'PWD / Shogunle Ikeja',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-09c',
    uid: 'bustop-ml-opebi-toyin',
    name: 'Opebi / Toyin Link',
    landmark: 'Toyin Street Plaza & Sheraton Ikeja Approach',
    distanceMarkerMeters: 1260,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Opebi / Toyin',
    nextStopUid: 'bustop-ml-shogunle',
    nextStopName: 'Shogunle / Bolade Bus Stop',
    oppositeNextStopUid: 'bustop-ml-ikeja-gra',
    oppositeNextStopName: 'Ikeja GRA / Opebi Gate',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-09d',
    uid: 'bustop-ml-shogunle',
    name: 'Shogunle / Bolade Bus Stop',
    landmark: 'Agege Motor Road Shogunle & Rail Underpass',
    distanceMarkerMeters: 1350,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Shogunle',
    nextStopUid: 'bustop-ml-oshodi-bolade',
    nextStopName: 'Bolade / Arena Market',
    oppositeNextStopUid: 'bustop-ml-opebi-toyin',
    oppositeNextStopName: 'Opebi / Toyin Link',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-10',
    uid: 'bustop-ml-oshodi-bolade',
    name: 'Bolade / Arena Market',
    landmark: 'Nigerian Army Arena Shopping Complex & Bolade Crossing',
    distanceMarkerMeters: 1450,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Bolade / Arena',
    nextStopUid: 'bustop-16-opebi-link',
    nextStopName: 'Opebi Link / MMIA Turnoff',
    oppositeNextStopUid: 'bustop-ml-shogunle',
    oppositeNextStopName: 'Shogunle / Bolade Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-5',
    uid: 'bustop-16-opebi-link',
    name: 'Opebi Link / MMIA Turnoff',
    landmark: 'Opebi Link Bridge & Right Turnoff to MMIA Airport Spur',
    distanceMarkerMeters: 1590,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Opebi Link',
    nextStopUid: 'bustop-ikeja-nacho',
    nextStopName: 'Nacho Bus Stop (NAHCO Cargo)',
    oppositeNextStopUid: 'bustop-ml-oshodi-bolade',
    oppositeNextStopName: 'Bolade / Arena Market',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-nacho',
    uid: 'bustop-ikeja-nacho',
    name: 'Nacho Bus Stop (NAHCO Cargo)',
    landmark: 'NAHCO Aviance International Air-Cargo Export Terminal & Ikeja Car Park',
    distanceMarkerMeters: 1650,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Nacho Bus Stop (NAHCO Cargo)',
    nextStopUid: 'bustop-ml-ladipo',
    nextStopName: 'Ladipo Market',
    oppositeNextStopUid: 'bustop-16-opebi-link',
    oppositeNextStopName: 'Opebi Link / MMIA Turnoff',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-ml-11',
    uid: 'bustop-ml-mmia-domestic',
    name: 'MMIA Domestic Terminal (MMA2)',
    landmark: 'Airport Boulevard Domestic Wing & Car Park Drop-Off',
    distanceMarkerMeters: 1562,
    xOffsetMeters: -128,
    isOffCorridor: true,
    waitingPassengersCount: 7,
    averageFare: 550,
    destinationTag: 'MMIA Domestic Terminal',
    nextStopUid: 'bustop-airport-mmia',
    nextStopName: 'MMIA International Terminal (Ikeja)',
    oppositeNextStopUid: 'bustop-16-opebi-link',
    oppositeNextStopName: 'Opebi Link / MMIA Turnoff',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-airport',
    uid: 'bustop-airport-mmia',
    name: 'MMIA International Terminal (Ikeja)',
    landmark: 'Murtala Muhammed Intl Airport Departures Canopy & Runway 09/27',
    distanceMarkerMeters: 1638,
    xOffsetMeters: -128,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 650,
    destinationTag: 'MMIA Airport Terminal',
    nextStopUid: 'bustop-10-oshodi',
    nextStopName: 'Oshodi Underbridge Terminal (Back to Expressway)',
    oppositeNextStopUid: 'bustop-ml-mmia-domestic',
    oppositeNextStopName: 'MMIA Domestic Terminal (MMA2)',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-12',
    uid: 'bustop-ml-ladipo',
    name: 'Ladipo Market',
    landmark: 'Ladipo Auto Spare Parts Plaza & Toyota Bus Stop Link',
    distanceMarkerMeters: 1770,
    waitingPassengersCount: 8,
    averageFare: 400,
    destinationTag: 'Ladipo Market',
    nextStopUid: 'bustop-10-oshodi',
    nextStopName: 'Oshodi Underbridge Terminal',
    oppositeNextStopUid: 'bustop-ikeja-nacho',
    oppositeNextStopName: 'Nacho Bus Stop (NAHCO Cargo)',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-6',
    uid: 'bustop-10-oshodi',
    name: 'Oshodi Underbridge Terminal',
    landmark: 'Oshodi Transport Interchange, BRT Hub & Aunty Blessing POS',
    distanceMarkerMeters: 1900,
    waitingPassengersCount: 9,
    averageFare: 450,
    destinationTag: 'Oshodi Interchange',
    nextStopUid: 'bustop-ml-cappa-oshodi',
    nextStopName: 'Cappa / Oshodi South',
    oppositeNextStopUid: 'bustop-ml-ladipo',
    oppositeNextStopName: 'Ladipo Market',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-ml-12b',
    uid: 'bustop-ml-cappa-oshodi',
    name: 'Cappa / Oshodi South',
    landmark: 'Cappa Junction, Mosafejo Market & Oshodi Bypass',
    distanceMarkerMeters: 2000,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Cappa Oshodi',
    nextStopUid: 'bustop-ml-town-planning',
    nextStopName: 'Town Planning / Ilupeju',
    oppositeNextStopUid: 'bustop-10-oshodi',
    oppositeNextStopName: 'Oshodi Underbridge Terminal',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-12c',
    uid: 'bustop-ml-town-planning',
    name: 'Town Planning / Ilupeju',
    landmark: 'Town Planning Way & Oshodi-Apapa Link Ramp',
    distanceMarkerMeters: 2090,
    waitingPassengersCount: 6,
    averageFare: 400,
    destinationTag: 'Town Planning',
    nextStopUid: 'bustop-22-ilupeju',
    nextStopName: 'Ilupeju Bypass',
    oppositeNextStopUid: 'bustop-ml-cappa-oshodi',
    oppositeNextStopName: 'Cappa / Oshodi South',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-7',
    uid: 'bustop-22-ilupeju',
    name: 'Ilupeju Bypass',
    landmark: 'Ilupeju Industrial Estate & Textile Factories',
    distanceMarkerMeters: 2190,
    waitingPassengersCount: 6,
    averageFare: 400,
    destinationTag: 'Ilupeju Bypass',
    nextStopUid: 'bustop-ml-ilupeju-mushin',
    nextStopName: 'Ilupeju / Mushin Link',
    oppositeNextStopUid: 'bustop-ml-town-planning',
    oppositeNextStopName: 'Town Planning / Ilupeju',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-13',
    uid: 'bustop-ml-ilupeju-mushin',
    name: 'Ilupeju / Mushin Link',
    landmark: 'Coker Roundabout & Ilupeju Industrial Link',
    distanceMarkerMeters: 2280,
    waitingPassengersCount: 6,
    averageFare: 400,
    destinationTag: 'Ilupeju Link',
    nextStopUid: 'bustop-08-anthony',
    nextStopName: 'Anthony Oke Interchange',
    oppositeNextStopUid: 'bustop-22-ilupeju',
    oppositeNextStopName: 'Ilupeju Bypass',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-8',
    uid: 'bustop-08-anthony',
    name: 'Anthony Oke Interchange',
    landmark: 'Anthony Flyover Ramp to Oshodi-Apapa Expressway',
    distanceMarkerMeters: 2425,
    waitingPassengersCount: 7,
    averageFare: 400,
    destinationTag: 'Anthony Village',
    nextStopUid: 'bustop-ml-ogudu-ojota',
    nextStopName: 'Mende / Ogudu Ojota',
    oppositeNextStopUid: 'bustop-ml-ilupeju-mushin',
    oppositeNextStopName: 'Ilupeju / Mushin Link',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-14',
    uid: 'bustop-ml-ogudu-ojota',
    name: 'Mende / Ogudu Ojota',
    landmark: 'Ojota Pedestrian Footbridge & Ogudu Motorway Loop',
    distanceMarkerMeters: 2520,
    waitingPassengersCount: 8,
    averageFare: 400,
    destinationTag: 'Ogudu / Ojota',
    nextStopUid: 'bustop-06-maryland',
    nextStopName: 'Maryland Bus Stop (Independence Tunnel)',
    oppositeNextStopUid: 'bustop-08-anthony',
    oppositeNextStopName: 'Anthony Oke Interchange',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-9',
    uid: 'bustop-06-maryland',
    name: 'Maryland Bus Stop (Independence Tunnel)',
    landmark: 'Maryland Mall, Cane Village & Mama Chidinma POS (Umbrella Lady)',
    distanceMarkerMeters: 2705,
    waitingPassengersCount: 8,
    averageFare: 400,
    destinationTag: 'Maryland Mall',
    nextStopUid: 'bustop-30-ketu',
    nextStopName: 'Ketu Bus Stop',
    oppositeNextStopUid: 'bustop-ml-ogudu-ojota',
    oppositeNextStopName: 'Mende / Ogudu Ojota',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-10',
    uid: 'bustop-30-ketu',
    name: 'Ketu Bus Stop',
    landmark: 'Ketu Market Flyover, Mile 12 Feeder & Alapere Junction',
    distanceMarkerMeters: 3120,
    waitingPassengersCount: 9,
    averageFare: 450,
    destinationTag: 'Ketu Bus Stop',
    nextStopUid: 'bustop-32-obanikoro',
    nextStopName: 'Obanikoro Bus Stop (Ikorodu Rd)',
    oppositeNextStopUid: 'bustop-06-maryland',
    oppositeNextStopName: 'Maryland Bus Stop (Independence Tunnel)',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-10b',
    uid: 'bustop-32-obanikoro',
    name: 'Obanikoro Bus Stop (Ikorodu Rd)',
    landmark: 'Obanikoro Junction, Shomolu Gate & Ikorodu Rd BRT Bay',
    distanceMarkerMeters: 3205,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Obanikoro',
    nextStopUid: 'bustop-ml-berger',
    nextStopName: 'Berger / Ogba Expressway',
    oppositeNextStopUid: 'bustop-30-ketu',
    oppositeNextStopName: 'Ketu Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-17',
    uid: 'bustop-ml-berger',
    name: 'Berger / Ogba Expressway',
    landmark: 'Ojodu Berger Gateway Plaza & Ogba Commercial Link',
    distanceMarkerMeters: 3285,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Berger Expressway',
    nextStopUid: 'bustop-34-palmgrove',
    nextStopName: 'Palmgrove Bus Stop',
    oppositeNextStopUid: 'bustop-32-obanikoro',
    oppositeNextStopName: 'Obanikoro Bus Stop (Ikorodu Rd)',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-11',
    uid: 'bustop-34-palmgrove',
    name: 'Palmgrove Bus Stop',
    landmark: 'Palmgrove Pedestrian Bridge & Printing Press Hub',
    distanceMarkerMeters: 3372,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Palmgrove',
    nextStopUid: 'bustop-ml-alausa',
    nextStopName: 'Alausa / Oregun',
    oppositeNextStopUid: 'bustop-ml-berger',
    oppositeNextStopName: 'Berger / Ogba Expressway',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-20',
    uid: 'bustop-ml-alausa',
    name: 'Alausa / Oregun',
    landmark: 'Lagos State Secretariat & Kudirat Abiola Way',
    distanceMarkerMeters: 3465,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Alausa Secretariat',
    nextStopUid: 'bustop-ml-fadeyi-barracks',
    nextStopName: 'Fadeyi / Army Barracks',
    oppositeNextStopUid: 'bustop-34-palmgrove',
    oppositeNextStopName: 'Palmgrove Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-22',
    uid: 'bustop-ml-fadeyi-barracks',
    name: 'Fadeyi / Army Barracks',
    landmark: 'Ikorodu Rd Barracks Gate & Fadeyi BRT Layby',
    distanceMarkerMeters: 3565,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Fadeyi Barracks',
    nextStopUid: 'bustop-37-mushin-olosa',
    nextStopName: 'Onipanu / Fadeyi Bus Stop',
    oppositeNextStopUid: 'bustop-ml-alausa',
    oppositeNextStopName: 'Alausa / Oregun',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-12',
    uid: 'bustop-37-mushin-olosa',
    name: 'Onipanu / Fadeyi Bus Stop',
    landmark: 'Ikorodu Road BRT Corridor, Onipanu Footbridge & Fadeyi Market',
    distanceMarkerMeters: 3700,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Onipanu',
    nextStopUid: 'bustop-ml-mushin-olosa',
    nextStopName: 'Mushin Olosa / Shomolu',
    oppositeNextStopUid: 'bustop-ml-fadeyi-barracks',
    oppositeNextStopName: 'Fadeyi / Army Barracks',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-24',
    uid: 'bustop-ml-mushin-olosa',
    name: 'Mushin Olosa / Shomolu',
    landmark: 'Agege Motor Rd Mushin & Shomolu Market Junction',
    distanceMarkerMeters: 3850,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Mushin Olosa Market',
    nextStopUid: 'bustop-40-yaba-sabo',
    nextStopName: 'Yaba Tech / Sabo',
    oppositeNextStopUid: 'bustop-37-mushin-olosa',
    oppositeNextStopName: 'Onipanu / Fadeyi Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-13',
    uid: 'bustop-40-yaba-sabo',
    name: 'Yaba Tech / Sabo',
    landmark: 'YABATECH Gate, Jibowu Terminal & Herbert Macaulay Way',
    distanceMarkerMeters: 4045,
    waitingPassengersCount: 9,
    averageFare: 450,
    destinationTag: 'Yaba Tech / Sabo',
    nextStopUid: 'bustop-ml-jibowu',
    nextStopName: 'Jibowu / Tejuosho Market',
    oppositeNextStopUid: 'bustop-ml-mushin-olosa',
    oppositeNextStopName: 'Mushin Olosa / Shomolu',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-26',
    uid: 'bustop-ml-jibowu',
    name: 'Jibowu / Tejuosho Market',
    landmark: 'Jibowu Luxury Bus Parks & Tejuosho Shopping Complex',
    distanceMarkerMeters: 4135,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Jibowu / Yaba',
    nextStopUid: 'bustop-ml-barrack-yaba',
    nextStopName: 'Barrack / Empire Bus Stop',
    oppositeNextStopUid: 'bustop-40-yaba-sabo',
    oppositeNextStopName: 'Yaba Tech / Sabo',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-28',
    uid: 'bustop-ml-barrack-yaba',
    name: 'Barrack / Empire Bus Stop',
    landmark: 'Western Avenue Barracks Gate & Empire Commercial Stretch',
    distanceMarkerMeters: 4245,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Barrack / Empire',
    nextStopUid: 'bustop-18-ojuelegba',
    nextStopName: 'Ojuelegba Underbridge (Western Ave)',
    oppositeNextStopUid: 'bustop-ml-jibowu',
    oppositeNextStopName: 'Jibowu / Tejuosho Market',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-14',
    uid: 'bustop-18-ojuelegba',
    name: 'Ojuelegba Underbridge (Western Ave)',
    landmark: 'Funsho Williams Ave Flyover, Tejuosho & Iya Moria POS (Umbrella Lady)',
    distanceMarkerMeters: 4350,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Ojuelegba Underbridge',
    nextStopUid: 'bustop-ml-bode-thomas',
    nextStopName: 'Bode Thomas / Adeniran Surulere',
    oppositeNextStopUid: 'bustop-ml-barrack-yaba',
    oppositeNextStopName: 'Barrack / Empire Bus Stop',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-ml-30',
    uid: 'bustop-ml-bode-thomas',
    name: 'Bode Thomas / Adeniran Surulere',
    landmark: 'Bode Thomas Commercial Hub & Leisure Mall',
    distanceMarkerMeters: 4450,
    waitingPassengersCount: 7,
    averageFare: 450,
    destinationTag: 'Bode Thomas',
    nextStopUid: 'bustop-43-stadium-surulere',
    nextStopName: 'National Stadium Surulere',
    oppositeNextStopUid: 'bustop-18-ojuelegba',
    oppositeNextStopName: 'Ojuelegba Underbridge (Western Ave)',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-15',
    uid: 'bustop-43-stadium-surulere',
    name: 'National Stadium Surulere',
    landmark: 'National Stadium Gates & Teslim Balogun Arena',
    distanceMarkerMeters: 4550,
    waitingPassengersCount: 8,
    averageFare: 450,
    destinationTag: 'Stadium Surulere',
    nextStopUid: 'bustop-ml-iponri',
    nextStopName: 'Iponri / National Theatre',
    oppositeNextStopUid: 'bustop-ml-bode-thomas',
    oppositeNextStopName: 'Bode Thomas / Adeniran Surulere',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-33',
    uid: 'bustop-ml-iponri',
    name: 'Iponri / National Theatre',
    landmark: 'Alaka Flyover & National Arts Theatre Dome',
    distanceMarkerMeters: 4665,
    waitingPassengersCount: 7,
    averageFare: 500,
    destinationTag: 'Iponri / Alaka',
    nextStopUid: 'bustop-ml-alaka',
    nextStopName: 'Alaka / Western Ave',
    oppositeNextStopUid: 'bustop-43-stadium-surulere',
    oppositeNextStopName: 'National Stadium Surulere',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-34',
    uid: 'bustop-ml-alaka',
    name: 'Alaka / Western Ave',
    landmark: 'Alaka Estate Gate & Eko Bridge Approach Ramp',
    distanceMarkerMeters: 4760,
    waitingPassengersCount: 7,
    averageFare: 500,
    destinationTag: 'Alaka / Western Ave',
    nextStopUid: 'bustop-50-costain',
    nextStopName: 'Costain Roundabout',
    oppositeNextStopUid: 'bustop-ml-iponri',
    oppositeNextStopName: 'Iponri / National Theatre',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-16',
    uid: 'bustop-50-costain',
    name: 'Costain Roundabout',
    landmark: 'Costain Interchange & Eko Bridge Approach',
    distanceMarkerMeters: 4845,
    waitingPassengersCount: 8,
    averageFare: 500,
    destinationTag: 'Costain Roundabout',
    nextStopUid: 'bustop-ml-orile',
    nextStopName: 'Orile / Eric Moore Junction',
    oppositeNextStopUid: 'bustop-ml-alaka',
    oppositeNextStopName: 'Alaka / Western Ave',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-ml-36',
    uid: 'bustop-ml-orile',
    name: 'Orile / Eric Moore Junction',
    landmark: 'Orile Rail Station & Eric Moore Layout',
    distanceMarkerMeters: 4970,
    waitingPassengersCount: 8,
    averageFare: 500,
    destinationTag: 'Orile Iganmu',
    nextStopUid: 'bustop-53-mile-2',
    nextStopName: 'Mile 2 Expressway',
    oppositeNextStopUid: 'bustop-50-costain',
    oppositeNextStopName: 'Costain Roundabout',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-17',
    uid: 'bustop-53-mile-2',
    name: 'Mile 2 Expressway',
    landmark: 'Mile 2 Flyover, Blue Line Rail & Badagry Spur (Before Apapa Wharf)',
    distanceMarkerMeters: 5065,
    waitingPassengersCount: 8,
    averageFare: 500,
    destinationTag: 'Mile 2 Expressway',
    nextStopUid: 'bustop-55-adeniji-adele',
    nextStopName: 'Adeniji Adele (Lagos Island via 3rd Mainland Bridge)',
    oppositeNextStopUid: 'bustop-ml-orile',
    oppositeNextStopName: 'Orile / Eric Moore Junction',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },

  // --- LAGOS ISLAND, MARINA, IKOYI, VICTORIA ISLAND, LEKKI & AJAH (SPACED OUT) ---
  {
    id: 'j-18',
    uid: 'bustop-55-adeniji-adele',
    name: 'Adeniji Adele (3rd Mainland Island Foot)',
    landmark: 'Adeniji Adele Interchange, Lagos Island Ring & Waterfront',
    distanceMarkerMeters: 5625,
    xOffsetMeters: 150,
    isOffCorridor: true,
    waitingPassengersCount: 7,
    averageFare: 650,
    destinationTag: 'Adeniji Adele',
    nextStopUid: 'bustop-tmb-obalende',
    nextStopName: 'Obalende (3rd Mainland Exit)',
    oppositeNextStopUid: 'bustop-22-ilupeju',
    oppositeNextStopName: 'Third Mainland Northbound ➔ Mainland',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-20',
    uid: 'bustop-tmb-obalende',
    name: 'Obalende (3rd Mainland Exit)',
    landmark: 'Third Mainland Island Descent, Ikoyi Bridge Link & Obalende Plaza',
    distanceMarkerMeters: 5720,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 700,
    destinationTag: 'Obalende (3rd Mainland Exit)',
    nextStopUid: 'bustop-20-costain-cms',
    nextStopName: 'CMS Marina Waterfront Terminal',
    oppositeNextStopUid: 'bustop-55-adeniji-adele',
    oppositeNextStopName: 'Adeniji Adele ➔ Third Mainland Northbound',
    stopReached: false,
    cleared: false,
    side: 'RIGHT',
  },
  {
    id: 'j-19',
    uid: 'bustop-20-costain-cms',
    name: 'CMS / Marina Cathedral & Terminal',
    landmark: 'CMS Bus Terminal, Covered Overpass, Red BRT Lane, Marina Ferry Jetty & Cathedral Church of Christ',
    distanceMarkerMeters: 5830,
    xOffsetMeters: 150,
    isOffCorridor: true,
    waitingPassengersCount: 16,
    averageFare: 950,
    destinationTag: 'CMS Marina Terminal',
    nextStopUid: 'bustop-tmb-vi-falomo',
    nextStopName: 'Victoria Island (Falomo / Eko Hotel)',
    oppositeNextStopUid: 'bustop-tmb-obalende',
    oppositeNextStopName: 'Obalende (3rd Mainland Exit)',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-21',
    uid: 'bustop-tmb-vi-falomo',
    name: 'Victoria Island (Falomo / Eko Hotel)',
    landmark: 'Falomo Bridge, Adetokunbo Ademola & Eko Hotel Suites Boulevard',
    distanceMarkerMeters: 5950,
    xOffsetMeters: 150,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 850,
    destinationTag: 'Victoria Island (Falomo / Eko Hotel)',
    nextStopUid: 'bustop-isl-tbs',
    nextStopName: 'Tafawa Balewa Square (TBS)',
    oppositeNextStopUid: 'bustop-20-costain-cms',
    oppositeNextStopName: 'CMS Marina Waterfront Terminal',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-isl-06',
    uid: 'bustop-isl-tbs',
    name: 'Tafawa Balewa Square (TBS)',
    landmark: 'TBS Independence Arch, Onikan & BRT Island Mega Terminal',
    distanceMarkerMeters: 6180,
    xOffsetMeters: 150,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 850,
    destinationTag: 'Tafawa Balewa Square (TBS)',
    nextStopUid: 'bustop-isl-ikoyi-awolowo',
    nextStopName: 'Ikoyi / Awolowo Road',
    oppositeNextStopUid: 'bustop-tmb-vi-falomo',
    oppositeNextStopName: 'Victoria Island (Falomo / Eko Hotel)',
    stopReached: false,
    cleared: false,
    side: 'LEFT',
  },
  {
    id: 'j-isl-05',
    uid: 'bustop-isl-ikoyi-awolowo',
    name: 'Ikoyi / Awolowo Road',
    landmark: 'Awolowo Rd Commercial Strip & Bourdillon Junction',
    distanceMarkerMeters: 6220,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 8,
    averageFare: 900,
    destinationTag: 'Ikoyi / Awolowo Road',
    nextStopUid: 'bustop-isl-adeola-odeku',
    nextStopName: 'Adeola Odeku Junction (VI)',
    oppositeNextStopUid: 'bustop-isl-tbs',
    oppositeNextStopName: 'Tafawa Balewa Square (TBS)',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-13',
    uid: 'bustop-isl-adeola-odeku',
    name: 'Adeola Odeku Junction (VI)',
    landmark: 'Victoria Island Corporate Towers, Crest Heights & Saka Tinubu',
    distanceMarkerMeters: 6600,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 1050,
    destinationTag: 'Adeola Odeku Junction',
    nextStopUid: 'bustop-isl-kuramo',
    nextStopName: 'Kuramo Waters / Bar Beach',
    oppositeNextStopUid: 'bustop-isl-ikoyi-awolowo',
    oppositeNextStopName: 'Ikoyi / Awolowo Road',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-16',
    uid: 'bustop-isl-kuramo',
    name: 'Kuramo Waters / Bar Beach',
    landmark: 'Kuramo Oceanfront, Oniru Gate & VI Coastal Strip',
    distanceMarkerMeters: 7050,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 8,
    averageFare: 1250,
    destinationTag: 'Kuramo Waters / Bar Beach',
    nextStopUid: 'bustop-isl-lekki-toll',
    nextStopName: 'Lekki Phase 1 Toll Gate',
    oppositeNextStopUid: 'bustop-isl-adeola-odeku',
    oppositeNextStopName: 'Adeola Odeku Junction (VI)',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-20',
    uid: 'bustop-isl-lekki-toll',
    name: 'Lekki Phase 1 Toll Gate',
    landmark: 'Admiralty Circle Toll Plaza, Admiralty Way & Landmark Link',
    distanceMarkerMeters: 7560,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 1500,
    destinationTag: 'Lekki Phase 1 Toll Gate',
    nextStopUid: 'bustop-isl-ikate',
    nextStopName: 'Ikate Elegushi Junction',
    oppositeNextStopUid: 'bustop-isl-kuramo',
    oppositeNextStopName: 'Kuramo Waters / Bar Beach',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-23',
    uid: 'bustop-isl-ikate',
    name: 'Ikate Elegushi Junction',
    landmark: 'Elegushi Royal Beach Rd, Chisco & Ikate Flyover',
    distanceMarkerMeters: 8060,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 8,
    averageFare: 1750,
    destinationTag: 'Ikate Elegushi Junction',
    nextStopUid: 'bustop-isl-jakande',
    nextStopName: 'Jakande / Igbo Efon Junction',
    oppositeNextStopUid: 'bustop-isl-lekki-toll',
    oppositeNextStopName: 'Lekki Phase 1 Toll Gate',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-25',
    uid: 'bustop-isl-jakande',
    name: 'Jakande / Igbo Efon Junction',
    landmark: 'Jakande First Gate, Igbo Efon & Lekki Arts & Crafts Market',
    distanceMarkerMeters: 8540,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 2050,
    destinationTag: 'Jakande Estate Junction',
    nextStopUid: 'bustop-isl-chevron',
    nextStopName: 'Chevron Drive / Conservation',
    oppositeNextStopUid: 'bustop-isl-ikate',
    oppositeNextStopName: 'Ikate Elegushi Junction',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-29',
    uid: 'bustop-isl-chevron',
    name: 'Chevron Drive / Business Hub',
    landmark: 'Chevron Commercial Plaza, Retail Stores, Conservation & HQ Gate',
    distanceMarkerMeters: 9020,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 2300,
    destinationTag: 'Chevron Business Hub',
    nextStopUid: 'bustop-isl-ajah',
    nextStopName: 'Ajah Jubilee Bridge Terminal',
    oppositeNextStopUid: 'bustop-isl-jakande',
    oppositeNextStopName: 'Jakande / Igbo Efon Junction',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-30',
    uid: 'bustop-isl-ajah',
    name: 'Ajah Jubilee Bridge Terminal',
    landmark: 'Ajah–Epe Overpass Bridge & Under-Bridge U-Turn Back to Toll Gate',
    distanceMarkerMeters: 9360,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 9,
    averageFare: 2500,
    destinationTag: 'Ajah Jubilee Bridge Terminal',
    nextStopUid: 'bustop-isl-sangotedo',
    nextStopName: 'Sangotedo / Lufaso Park',
    oppositeNextStopUid: 'bustop-isl-chevron',
    oppositeNextStopName: 'Chevron Drive / Business Hub',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-31',
    uid: 'bustop-isl-sangotedo',
    name: 'Sangotedo / Lufaso Park',
    landmark: 'Lufaso Park Nature Reserve (Crocodiles, Monkeys, Horses & Hangouts)',
    distanceMarkerMeters: 10450,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 10,
    averageFare: 2800,
    destinationTag: 'Sangotedo / Lufaso Park',
    nextStopUid: 'bustop-isl-epe',
    nextStopName: 'Epe Expressway Terminal',
    oppositeNextStopUid: 'bustop-isl-ajah',
    oppositeNextStopName: 'Ajah Jubilee Bridge Terminal',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
  {
    id: 'j-isl-32',
    uid: 'bustop-isl-epe',
    name: 'Epe Expressway Terminal',
    landmark: 'Epe Lagoon Waterfront Gateway & Expressway Terminus U-Turn',
    distanceMarkerMeters: 11460,
    xOffsetMeters: 88,
    isOffCorridor: true,
    waitingPassengersCount: 11,
    averageFare: 3200,
    destinationTag: 'Epe Expressway Terminal',
    nextStopUid: 'bustop-isl-sangotedo',
    nextStopName: 'Epe Terminus U-Turn ➔ Sangotedo / Lufaso Park & Ajah',
    oppositeNextStopUid: 'bustop-isl-sangotedo',
    oppositeNextStopName: 'Sangotedo / Lufaso Park',
    stopReached: false,
    cleared: false,
    side: 'BOTH',
  },
];

export const SAMPLE_DELIVERY_JOBS: DeliveryJob[] = [
  {
    id: 'del-airport',
    senderName: 'Capt. Biodun Airways',
    senderRole: 'MMIA Aviation Cargo',
    itemName: 'Priority Flight Crew Dispatch Briefcase',
    itemIcon: '✈️',
    description: 'Urgent flight manifest & crew pouch. Take the MMIA Airport Spur off Opebi Link (1638m, right side)!',
    destinationJunctionUid: 'bustop-airport-mmia',
    destinationName: 'MMIA International Terminal (Ikeja)',
    destinationMarkerMeters: 1638,
    rewardNaira: 6800,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-1',
    senderName: 'Iya Basira',
    senderRole: 'Mama Put Caterer',
    itemName: 'Hot Cooler of Party Jollof & Fried Fish',
    itemIcon: '🍲',
    description: 'Hot party jollof for workers at Maryland Mall. Deliver before it gets cold!',
    destinationJunctionUid: 'bustop-06-maryland',
    destinationName: 'Maryland Bus Stop (Independence Tunnel)',
    destinationMarkerMeters: 2705,
    rewardNaira: 4200,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-2',
    senderName: 'Chinedu Electronics',
    senderRole: 'Alaba Waybill Agent',
    itemName: 'Carton of Smartphone Chargers & Screens',
    itemIcon: '📱',
    description: 'Waybill parcel from Alaba. Drop off at Anthony Oke Interchange for pickup.',
    destinationJunctionUid: 'bustop-08-anthony',
    destinationName: 'Anthony Oke Interchange',
    destinationMarkerMeters: 2425,
    rewardNaira: 4800,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-3',
    senderName: 'Alhaji Danladi',
    senderRole: 'Yam Wholesaler',
    itemName: 'Tied Sacks of Benue Tubers',
    itemIcon: '🍠',
    description: 'Load 4 giant yams in your rear boot. Receiver waiting at Oshodi underbridge.',
    destinationJunctionUid: 'bustop-10-oshodi',
    destinationName: 'Oshodi Underbridge Terminal',
    destinationMarkerMeters: 1900,
    rewardNaira: 5500,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-4',
    senderName: 'Madam Kemi',
    senderRole: 'Balogun Lace Merchant',
    itemName: 'Bespoke Aso-Ebi Lace Fabric Roll',
    itemIcon: '👗',
    description: 'VIP luxury wedding lace material. Deliver to Ojuelegba fashion house.',
    destinationJunctionUid: 'bustop-18-ojuelegba',
    destinationName: 'Ojuelegba Underbridge (Western Ave)',
    destinationMarkerMeters: 4350,
    rewardNaira: 7200,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-5',
    senderName: 'Engineer Femi',
    senderRole: 'Marina Marine Tech',
    itemName: 'Caterpillar Engine Spare Alternator',
    itemIcon: '⚙️',
    description: 'Heavy duty marine spare part. Merge onto Third Mainland Bridge at Oworonshoki (2020m, Left) and deliver directly to CMS Marina Jetty on Lagos Island!',
    destinationJunctionUid: 'bustop-20-costain-cms',
    destinationName: 'CMS Marina Waterfront Terminal',
    destinationMarkerMeters: 5830,
    rewardNaira: 11500,
    accepted: false,
    completed: false,
  },
  {
    id: 'del-vi-ekohotel',
    senderName: 'Chief Mrs. Abiola',
    senderRole: 'Eko Hotel Corporate Concierge',
    itemName: 'Diplomatic Summit Gala Cases',
    itemIcon: '🌉',
    description: 'High-priority Mainland-to-Island delivery! Merge onto Third Mainland Bridge at Oworonshoki (2020m, Left), pass Makoko waterfront & deliver to Victoria Island (Falomo / Eko Hotel)!',
    destinationJunctionUid: 'bustop-tmb-vi-falomo',
    destinationName: 'Victoria Island (Falomo / Eko Hotel)',
    destinationMarkerMeters: 5950,
    rewardNaira: 12500,
    accepted: false,
    completed: false,
  },
];

export const CONDUCTOR_ROSTER = [
  {
    id: 'rasaki',
    name: 'Rasaki Catch-It',
    nickname: 'Agbero Pro',
    dailyFee: 20000,
    speedMultiplier: 1.5,
    shoutBonus: 2,
    description: '₦20,000/week. Master of the folding door — automatically shouts for passengers and pulls riders inside fast.',
  },
  {
    id: 'baba-epe',
    name: 'Baba Epe',
    nickname: 'Park Veteran',
    dailyFee: 20000,
    speedMultiplier: 1.8,
    shoutBonus: 3,
    description: '₦20,000/week. Automatically shouts destinations, commands respect from touts, and boosts stop boarding speed.',
  },
  {
    id: 'segun-wire',
    name: 'Segun Wire',
    nickname: 'Lightning Hustler',
    dailyFee: 20000,
    speedMultiplier: 2.2,
    shoutBonus: 2,
    description: '₦20,000/week. Fastest money changer in Lagos — automatically shouts for riders and loads bus stops quickly.',
  },
];

export const MISSIONS_CATALOG = [
  {
    id: 'mission-1',
    title: 'VIP Park-Out',
    location: 'Balogun Market Tight Alley',
    description: 'Reverse out of a tight parking slot in Balogun Market without touching surrounding cars or market stalls.',
    timeLimitSec: 60,
    targetDistanceMeters: 600,
    rewardNaira: 15000,
    badge: 'Precision Parking Badge',
    type: 'PARK_OUT' as const,
    gpsX: 0,
    gpsZ: 760,
  },
  {
    id: 'mission-2',
    title: 'Lane Discipline Run',
    location: 'Third Mainland Bridge Expressway',
    description: 'Drive 2,000m down the expressway maintaining smooth speed, avoiding potholes, and staying inside lane dividers.',
    timeLimitSec: 90,
    targetDistanceMeters: 2000,
    rewardNaira: 18000,
    badge: 'Expressway Pilot',
    type: 'LANE_DISCIPLINE' as const,
    gpsX: 88,
    gpsZ: 2800,
  },
  {
    id: 'mission-3',
    title: 'Smooth Stop Challenge',
    location: 'Oshodi Bus Interchange',
    description: 'Pick up commuters and brake gently into the yellow bus stop bays. Keep the passenger Comfort Meter green (>80%).',
    timeLimitSec: 80,
    targetDistanceMeters: 1400,
    rewardNaira: 16500,
    badge: 'Comfort Chauffeur',
    type: 'SMOOTH_STOP' as const,
    gpsX: -12,
    gpsZ: 1820,
  },
  {
    id: 'mission-4',
    title: 'Fuel Saver Coasting',
    location: 'Ojuelegba Flyover Incline',
    description: 'Reach the destination with limited fuel reserves. Shift into Neutral [N] to coast and minimize hard braking.',
    timeLimitSec: 75,
    targetDistanceMeters: 1800,
    rewardNaira: 20000,
    badge: 'Master Economizer',
    type: 'FUEL_SAVER' as const,
    gpsX: 0,
    gpsZ: 3320,
  },
  {
    id: 'mission-5',
    title: 'Narrow Squeeze',
    location: 'Computer Village Otigba Street',
    description: 'Thread the Danfo through congested market stalls with illegally parked okadas on both sides without scratching mirrors.',
    timeLimitSec: 70,
    targetDistanceMeters: 1200,
    rewardNaira: 22000,
    badge: 'Alleyway Surgeon',
    type: 'NARROW_SQUEEZE' as const,
    gpsX: -49,
    gpsZ: 440,
  },
];

export interface UpgradeCatalogItem {
  id: keyof Bus['upgrades'];
  name: string;
  costNaira: number;
  description: string;
  benefit: string;
  icon: string;
  visualCue: string;
}

export const UPGRADE_CATALOG: UpgradeCatalogItem[] = [
  {
    id: 'dualRadiatorFan',
    name: 'Dual Electric Radiator Fan',
    costNaira: 3500,
    description: 'High-velocity auxiliary cooling fan wired directly to the battery.',
    benefit: '+50% Engine Heat Dissipation (prevents boiling in traffic)',
    icon: '❄️',
    visualCue: 'Front radiator intake grill & cool blue engine aura',
  },
  {
    id: 'heavyBullBar',
    name: 'Reinforced Steel Bull-Bar',
    costNaira: 4500,
    description: 'Welded tubular steel front armor bumper built for rough Lagos driving.',
    benefit: '-60% Durability damage on collisions & barrier scrapes',
    icon: '🛡️',
    visualCue: 'Heavy chrome & black front cowcatcher bumper bar',
  },
  {
    id: 'roofMegaSpeakers',
    name: 'High-Watt Roof Mega-Speakers',
    costNaira: 4000,
    description: 'Double 500W horn speakers bolted directly to the luggage rack.',
    benefit: '+30% Passenger patience & drowns out herbal preachers',
    icon: '📢',
    visualCue: 'Dual rooftop megaphones with animated sound vibrations',
  },
  {
    id: 'musicalHorn',
    name: '3-Tone Melodic Air Horn',
    costNaira: 2800,
    description: 'Electric trumpet horn playing syncopated street fanfare.',
    benefit: 'Clears okadas & slow traffic 2x faster with maximum style',
    icon: '🎺',
    visualCue: 'Gold trumpet horn mounted above driver cabin',
  },
  {
    id: 'offroadSuspension',
    name: 'Heavy-Duty Shock Dampers',
    costNaira: 4200,
    description: 'Reinforced coil springs and hydraulic shock absorbers for Oshodi craters.',
    benefit: '-50% Pothole impact shock & zero tire blowout penalty',
    icon: '🛞',
    visualCue: 'High-clearance rally wheel arches & mud flaps',
  },
  {
    id: 'customUnderglow',
    name: 'Lagos Neon Underglow',
    costNaira: 3200,
    description: 'High-intensity yellow & emerald street neon illuminating the asphalt.',
    benefit: '+20% Hustle meter generation & Street Cred multiplier',
    icon: '✨',
    visualCue: 'Vibrant neon ground reflection pulsing beneath chassis',
  },
];

export const TRIP_CONFIGS: Record<TripTimeMode, ShiftConfig> = {
  DAY: {
    id: 'DAY',
    title: 'Day Trip',
    subtitle: 'Clear Lagos daylight, steady commuters, standard fares & lower checkpoint risk',
    startTime: '08:00 AM',
    endTime: '04:00 PM',
    durationSeconds: 180,
    isNight: false,
    fareMultiplier: 1.0,
    baseTrafficDensity: 0.65,
    potholeFrequency: 0.4,
    floodRisk: false,
    policePresence: 0.25,
    passengerMultiplier: 1.0,
    unionLevy: 500,
  },
  NIGHT: {
    id: 'NIGHT',
    title: 'Night Trip',
    subtitle: '+20% higher fares under streetlamps · Police checkpoints (50-50 bribe risk)',
    startTime: '09:30 PM',
    endTime: '04:30 AM',
    durationSeconds: 180,
    isNight: true,
    fareMultiplier: 1.2,
    baseTrafficDensity: 0.18,
    potholeFrequency: 0.55,
    floodRisk: false,
    policePresence: 1.0,
    passengerMultiplier: 1.6,
    unionLevy: 500,
  },
};

export interface RivalBusDriverConfig {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  vehicleName: string;
  routePark: string;
  slogan: string;
  netWorthNaira: number;
  lane: number;
  startZ: number;
  speed: number;
  color: number;
}

export const RIVAL_BUS_DRIVERS: RivalBusDriverConfig[] = [
  {
    id: 'rival-10',
    name: 'Alhaji Tajudeen Balogun',
    nickname: 'Oba CMS',
    avatar: '👑',
    vehicleName: 'CMS Marina Bullet (Danfo Turbo)',
    routePark: 'CMS Marina Terminal',
    slogan: 'NO KING AS GOD',
    netWorthNaira: 50000000,
    lane: -5.9,
    startZ: 3120,
    speed: 13.8,
    color: 0xf59e0b,
  },
  {
    id: 'rival-6',
    name: 'Chief Babatunde Ogunleye',
    nickname: 'Baba Ketu',
    avatar: '🦁',
    vehicleName: 'Ketu Mile-12 King (Executive Danfo)',
    routePark: 'Ketu / Mile-12 Park',
    slogan: 'EKO ONI BAJE',
    netWorthNaira: 38500000,
    lane: -9.1,
    startZ: 1420,
    speed: 13.6,
    color: 0xf59e0b,
  },
  {
    id: 'rival-4',
    name: 'Madam Folashade Adebayo',
    nickname: 'Iya Oshodi',
    avatar: '💎',
    vehicleName: 'Yaba-Oshodi Queen Shuttle',
    routePark: 'Oshodi Underbridge Park',
    slogan: 'HUSTLE MUST PAY',
    netWorthNaira: 29200000,
    lane: -12.3,
    startZ: 740,
    speed: 13.1,
    color: 0xeab308,
  },
  {
    id: 'rival-9',
    name: 'Chidi Okafor',
    nickname: 'Costain Rocket',
    avatar: '⚡',
    vehicleName: 'Costain Express Runner',
    routePark: 'Costain / Eko Bridge',
    slogan: 'GRACE OF GOD',
    netWorthNaira: 21750000,
    lane: -15.5,
    startZ: 2560,
    speed: 12.9,
    color: 0xfacc15,
  },
  {
    id: 'rival-8',
    name: 'Tunde Bakare',
    nickname: 'Ojuelegba Boss',
    avatar: '🔥',
    vehicleName: 'Ojuelegba Heavy Sprinter',
    routePark: 'Ojuelegba Underbridge',
    slogan: 'MY TIME DON REACH',
    netWorthNaira: 15400000,
    lane: -18.7,
    startZ: 2180,
    speed: 13.3,
    color: 0xeab308,
  },
  {
    id: 'rival-2',
    name: 'Ibrahim Musa',
    nickname: 'Ajegunle Flyer',
    avatar: '🦅',
    vehicleName: 'Ajegunle Boundary Flyer',
    routePark: 'Apapa / Ajegunle Jetty',
    slogan: 'GOD WIN',
    netWorthNaira: 10800000,
    lane: -21.9,
    startZ: 245,
    speed: 13.4,
    color: 0xf59e0b,
  },
  {
    id: 'rival-5',
    name: 'Seyi Williams',
    nickname: 'Ikeja Turbo',
    avatar: '🏎️',
    vehicleName: 'Ikeja Along Turbo Van',
    routePark: 'Ikeja Underbridge',
    slogan: 'NO SHAKING',
    netWorthNaira: 7250000,
    lane: -2.7,
    startZ: 1060,
    speed: 12.8,
    color: 0xfacc15,
  },
  {
    id: 'rival-3',
    name: 'Segun Olawale',
    nickname: 'Ipaja Wire',
    avatar: '⚙️',
    vehicleName: 'Iyana Ipaja Rocket',
    routePark: 'Iyana Ipaja Garage',
    slogan: 'OLUWA IS INVOLVED',
    netWorthNaira: 4600000,
    lane: -18.7,
    startZ: 480,
    speed: 12.2,
    color: 0xfacc15,
  },
  {
    id: 'rival-7',
    name: 'Emeka Nwachukwu',
    nickname: 'Anthony Flash',
    avatar: '🚦',
    vehicleName: 'Anthony Oke Sprinter',
    routePark: 'Anthony Interchange',
    slogan: 'CLEAR ROAD',
    netWorthNaira: 2350000,
    lane: -15.5,
    startZ: 1790,
    speed: 12.4,
    color: 0xfacc15,
  },
  {
    id: 'rival-1',
    name: 'Wasiu Lawal',
    nickname: 'Omo Mushin',
    avatar: '🚌',
    vehicleName: 'Omo Mushin Express',
    routePark: 'Mushin Olosa Market',
    slogan: 'NO TIME TO CHECK TIME',
    netWorthNaira: 850000,
    lane: -21.9,
    startZ: 95,
    speed: 12.6,
    color: 0xfacc15,
  },
];

export interface NaijaRichListEntryConfig {
  id: string;
  rank: number;
  name: string;
  title: string;
  avatar: string;
  sector: string;
  hqLocation: string;
  netWorthNaira: number;
}

export const NAIJA_RICH_LIST_BILLIONAIRES: NaijaRichListEntryConfig[] = [
  {
    id: 'rich-1-bangote',
    rank: 1,
    name: 'Baliko Bangote',
    title: 'Industrial Titan',
    avatar: '👑',
    sector: 'Cement, Sugar & Epe Refinery',
    hqLocation: 'Epe Free Zone / Ikoyi',
    netWorthNaira: 100_000_000_000,
  },
  {
    id: 'rich-2-buabala',
    rank: 2,
    name: 'Suleiman BUA-Bala',
    title: 'Manufacturing Baron',
    avatar: '🏭',
    sector: 'Cement, Sugar & Flour',
    hqLocation: 'Victoria Island / Apapa',
    netWorthNaira: 14_500_000_000,
  },
  {
    id: 'rich-3-globull',
    rank: 3,
    name: 'Bisi Glo-Bull',
    title: 'Telecoms Mogul',
    avatar: '📡',
    sector: 'Telecoms & Oil Blocks',
    hqLocation: 'Adeola Odeku, VI',
    netWorthNaira: 11_200_000_000,
  },
  {
    id: 'rich-4-geregu',
    rank: 4,
    name: 'Dele Geregu-Ade',
    title: 'Energy Tycoon',
    avatar: '⚡',
    sector: 'Power Generation & Energy',
    hqLocation: 'Marina / Bourdillon',
    netWorthNaira: 3_400_000_000,
  },
  {
    id: 'rich-5-heirs',
    rank: 5,
    name: 'Tunde Heirs-Kole',
    title: 'Capitalist King',
    avatar: '🏦',
    sector: 'Banking, Hospitality & Oil',
    hqLocation: 'Marina / Lagos Island',
    netWorthNaira: 2_800_000_000,
  },
  {
    id: 'rich-6-eleganza',
    rank: 6,
    name: 'Chief Tajudeen Eleganza',
    title: 'Eko Trade Legend',
    avatar: '🏙️',
    sector: 'Real Estate & Manufacturing',
    hqLocation: 'Lekki–Epe Corridor',
    netWorthNaira: 1_650_000_000,
  },
  {
    id: 'rich-7-coscha',
    rank: 7,
    name: 'Uche Coscha-Motors',
    title: 'Auto Emperor',
    avatar: '🚘',
    sector: 'Luxury Auto & Logistics',
    hqLocation: 'Lekki Phase 1 / Ikeja',
    netWorthNaira: 920_000_000,
  },
  {
    id: 'rich-8-honeymills',
    rank: 8,
    name: 'Oba Kola Honey-Mills',
    title: 'Agro-Industrialist',
    avatar: '🌾',
    sector: 'Flour Mills & Investments',
    hqLocation: 'Apapa Wharf / Ikeja',
    netWorthNaira: 780_000_000,
  },
];

export type PoliticalOfficeId = 'NONE' | 'COUNCILLOR' | 'HOUSE_OF_REPS' | 'SENATOR' | 'GOVERNOR' | 'PRESIDENT';

export interface PoliticalOfficeSpec {
  id: Exclude<PoliticalOfficeId, 'NONE'>;
  title: string;
  badge: string;
  minInfluence: number;
  minKarma: number;
  minCred: number;
  campaignCostNaira: number;
  monthlySalaryNaira: number;
  perkSummary: string;
}

export const POLITICAL_OFFICES: PoliticalOfficeSpec[] = [
  {
    id: 'COUNCILLOR',
    title: 'Lagos Ward Councillor',
    badge: '🏛️',
    minInfluence: 35,
    minKarma: 5,
    minCred: 30,
    campaignCostNaira: 1_500_000,
    monthlySalaryNaira: 850_000,
    perkSummary: 'Local council immunity & +15% Influence gain',
  },
  {
    id: 'HOUSE_OF_REPS',
    title: 'House of Representatives',
    badge: '📜',
    minInfluence: 120,
    minKarma: 15,
    minCred: 70,
    campaignCostNaira: 8_000_000,
    monthlySalaryNaira: 3_200_000,
    perkSummary: 'Federal plate clearance & reduced traffic/checkpoint fines',
  },
  {
    id: 'SENATOR',
    title: 'Lagos Central Senator',
    badge: '⚖️',
    minInfluence: 280,
    minKarma: 25,
    minCred: 120,
    campaignCostNaira: 25_000_000,
    monthlySalaryNaira: 7_500_000,
    perkSummary: 'Senate VIP motorcade privilege & +₦7.5M/mo allowance',
  },
  {
    id: 'GOVERNOR',
    title: 'Executive Governor of Lagos',
    badge: '🦅',
    minInfluence: 550,
    minKarma: 40,
    minCred: 200,
    campaignCostNaira: 90_000_000,
    monthlySalaryNaira: 18_000_000,
    perkSummary: 'State House authority, LASTWA immunity & ₦18M/mo',
  },
  {
    id: 'PRESIDENT',
    title: 'President of the Federal Republic',
    badge: '👑',
    minInfluence: 900,
    minKarma: 55,
    minCred: 320,
    campaignCostNaira: 250_000_000,
    monthlySalaryNaira: 45_000_000,
    perkSummary: 'Aso Rock supreme immunity & Forbees top-tier prestige',
  },
];

export interface ForbeesConvoySpec {
  celebId: string;
  name: string;
  title: string;
  avatar: string;
  luxuryCarName: string;
  luxuryCarColor: number;
  securityPickupCount: number;
}

export const FORBEES_CONVOY_SPECS: ForbeesConvoySpec[] = NAIJA_RICH_LIST_BILLIONAIRES.map((entry) => {
  const securityPickupCount = Math.max(3, Math.min(8, 9 - entry.rank));
  const luxuryColors = [0x0f172a, 0x1e293b, 0x312e81, 0x7f1d1d, 0x064e3b, 0x78350f, 0x1d4ed8, 0x3f3f46];
  const luxuryCars = [
    'Maybach S680 Guard',
    'Rolls-Royce Phantom VIII',
    'Bentley Mulsanne VIP',
    'Mercedes G63 Armored',
    'Range Rover Autobiography SV',
    'Rolls-Royce Cullinan',
    'Mercedes-Maybach GLS 600',
    'Lexus LX 600 VIP',
  ];
  const idx = Math.max(0, entry.rank - 1);
  return {
    celebId: entry.id,
    name: entry.name,
    title: entry.title,
    avatar: entry.avatar,
    luxuryCarName: luxuryCars[idx % luxuryCars.length],
    luxuryCarColor: luxuryColors[idx % luxuryColors.length],
    securityPickupCount,
  };
});

export const DESTINATIONS: LagosDestination[] = [
  'Capitol Road Agege',
  'Pen Cinema Agege',
  'Mangoro / Cement',
  'Dopemu Underbridge',
  'Ile-Zik',
  'PWD / Ikeja',
  'Ikeja Along',
  'Railway Crossing Ikeja',
  'Ladipo Market',
  'Shogunle',
  'Ikeja Underbridge',
  'Alade Market',
  'Awolowo House',
  'Anifowoshe',
  'Allen Roundabout',
  'Opebi Link',
  'Nacho Bus Stop (NAHCO Cargo)',
  'MMIA Airport Terminal',
  'Bolade Oshodi',
  'Oshodi Oke',
  'Oshodi Interchange',
  'Charity Oshodi',
  'Cappa Oshodi',
  'Ilupeju Bypass',
  'Town Planning Way',
  'Anthony Village',
  'Idiroko Maryland',
  'Maryland Mall',
  'Mende Maryland',
  'Ojota New Garage',
  'Mile 12 Market',
  'Ketu Bus Stop',
  'Alapere / Gbagada',
  'Berger Expressway',
  'Obanikoro',
  'Palmgrove',
  'Onipanu',
  'Fadeyi',
  'Mushin Olosa Market',
  'Idi-Oro',
  'Jibowu / Yaba',
  'Yaba Tech / Sabo',
  'Empire / Moshalashi',
  'Barracks Bus Stop',
  'Stadium Surulere',
  'Bode Thomas',
  'Adeniran Ogunsanya',
  'Tejuosho Market',
  'Ojuelegba Underbridge',
  'Lawanson Junction',
  'Iponri / Alaka',
  'Costain Roundabout',
  'National Theatre Iganmu',
  'Eric Moore Junction',
  'Mile 2 Expressway',
  'Festac First Gate',
  'Adeniji Adele',
  'Apongbon Underbridge',
  'Idumota Market',
  'Balogun Market Marina',
  'CMS Marina Terminal',
  'Tinubu Square',
  'Tafawa Balewa Square (TBS)',
  'Onikan Stadium',
  'Kings College / Race Course',
  'Sandgrouse Market',
  'Sura / Simpson Bridge',
  'Obalende Underbridge',
  'Obalende (3rd Mainland Exit)',
  'Ikoyi / Awolowo Road',
  'Bourdillon Gate Ikoyi',
  'Glover Road / Ikoyi Club',
  'Victoria Island (Falomo / Eko Hotel)',
  'Adeola Odeku Junction',
  'Akin Adesola Waterfront',
  'Ahmadu Bello Way / Eko Atlantic',
  'Kuramo Waters / Bar Beach',
  'Ligali Ayorinde Boulevard',
  'Oniru Royal Estate Gate',
  'Maroko / Landmark Junction',
  'Lekki Phase 1 Toll Gate',
  'Admiralty Way Roundabout',
  'Lekki Phase 1 Gate',
  'Ikate Elegushi Junction',
  'Chisco / SuperMart Lekki',
  'Jakande Estate Junction',
  'Igbo Efon Bus Stop',
  'Agungi Express Stop',
  'Osapa London Bus Stop',
  'Chevron Drive / Conservation',
  'Ajah Jubilee Bridge Terminal',
  'Ogba Bus Stop',
  'Ogba Oke-Ira',
  'Omole Phase 1',
  'Alausa Secretariat',
  'Oregun Bus Stop',
  'Bariga / Akoka',
  'Shomolu / Morocco',
  'Orile Iganmu',
  'Alaba / Festac Link',
  'Ogudu / Ojota',
];

export const PASSENGER_NAMES = [
  'Babatunde', 'Chidi', 'Nkechi', 'Funke', 'Emeka', 
  'Adeola', 'Yemi', 'Ifeanyi', 'Kemi', 'Oluwaseun',
  'Blessing', 'Tari', 'Folake', 'Kunle', 'Seyi'
];

export const DEFAULT_HOUSE = {
  id: 'FACE_ME_I_SLAP_YOU' as const,
  title: 'Face-Me-I-Face-You Single Room',
  location: 'Olosa Street, Mushin, Lagos',
  rentCost: 10000, // Monthly rent
  purchaseCost: 0,
  isOwned: false,
  hasGenerator: false,
  generatorModel: 'BETTER_PASS' as const,
  generatorFuelLiters: 0,
  generatorFuelCapacityLiters: 12,
  generatorOn: false,
  nepaActive: false, // NEPA blackout at start!
  hasStove: true,
  description: 'Humble single room in a crowded compound. Shared bathroom, ceiling fan, and noisy street neighbors. Must pay landlord rent and NEPA bills!',
  comfortRating: 25,
};

export const HOUSE_TIERS = [
  {
    id: 'FACE_ME_I_SLAP_YOU' as const,
    title: 'Face-Me-I-Face-You Single Room',
    location: 'Olosa Street, Mushin',
    rentCost: 10000,
    purchaseCost: 0,
    parkingSlots: 0,
    hasGenerator: false,
    hasStove: true,
    comfortRating: 25,
    description: 'Classic starter room. Shared kitchen hallway. NEPA light cuts frequently.',
  },
  {
    id: 'SELF_CONTAIN' as const,
    title: 'Self-Contain Room & Parlour',
    location: 'Ogunlana Drive, Surulere',
    rentCost: 35000,
    purchaseCost: 120000,
    parkingSlots: 0,
    hasGenerator: true,
    hasStove: true,
    comfortRating: 60,
    description: 'Private bathroom, fenced gate, and your own "I-Better-Pass-My-Neighbor" generator set!',
  },
  {
    id: 'FLAT_3BED' as const,
    title: 'Modern 3-Bedroom Flat (1 Free Parking)',
    location: 'Medina Estate, Gbagada',
    rentCost: 75000,
    purchaseCost: 280000,
    parkingSlots: 1,
    hasGenerator: true,
    hasStove: true,
    comfortRating: 85,
    description: 'Serene gated estate, prepaid electric meter, 1 FREE private car parking slot, and tiled compound.',
  },
  {
    id: 'APARTMENTS_2004' as const,
    title: '2004 Apartments High-Rise (Outside Lekki Toll Gate)',
    location: 'Victoria Island / Outside Lekki Toll Gate (14F Towers)',
    rentCost: 700000,
    purchaseCost: 120_000_000,
    parkingSlots: 0,
    hasGenerator: true,
    hasStove: true,
    comfortRating: 94,
    description: 'Iconic 14-floor (~48m) Victoria Island high-rise estate outside Lekki Toll Gate. Rent monthly (₦700k–₦1.8M/mo) or buy outright (₦120M–₦320M+), live inside or host on rareBnB!',
  },
  {
    id: 'LEKKI_DUPLEX' as const,
    title: 'Lekki Phase 1 Waterfront Duplex (3 Free Parking)',
    location: 'Admiralty Way, Lekki Phase 1 (Island)',
    rentCost: 2_250_000,
    purchaseCost: 380_000_000,
    parkingSlots: 3,
    hasGenerator: true,
    hasStove: true,
    comfortRating: 100,
    description: 'Luxury 5-Bedroom Island Duplex with 3 FREE parking bays, private plunge pool, 24/7 power & rareBnB income potential!',
  },
  {
    id: 'IKOYI_DUPLEX' as const,
    title: 'Ikoyi Bourdillon Luxury Duplex (3 Free Parking)',
    location: 'Bourdillon Road, Ikoyi (Island)',
    rentCost: 2_800_000,
    purchaseCost: 450_000_000,
    parkingSlots: 3,
    hasGenerator: true,
    hasStove: true,
    comfortRating: 100,
    description: 'Ultra-prime Old Ikoyi gated duplex with 3 FREE parking bays, executive courtyard, and top rareBnB nightly rates!',
  },
];

export interface Apartment2004UnitSpec {
  unitType: ApartmentUnitType;
  label: string;
  yearlyRangeLabel: string;
  monthlyRentNaira: number;
  salePriceNaira: number;
  parkingSlots: number;
  rareBnbNightlyRateNaira: number;
  description: string;
}

export const APARTMENTS_2004_UNITS: Apartment2004UnitSpec[] = [
  {
    unitType: '1BED',
    label: '1-Bed Luxury Mini Flat',
    yearlyRangeLabel: '₦7M–₦10M/yr equiv.',
    monthlyRentNaira: 700_000, // ₦8.4M/yr paid monthly
    salePriceNaira: 120_000_000,
    parkingSlots: 0,
    rareBnbNightlyRateNaira: 95_000,
    description: 'High-floor 1-bedroom luxury suite overlooking Lekki Toll Gate & Lagoon. Ideal starter Island pad or rareBnB studio.',
  },
  {
    unitType: '2BED',
    label: '2-Bed Executive Apartment',
    yearlyRangeLabel: '₦10M–₦15M/yr equiv.',
    monthlyRentNaira: 1_050_000, // ₦12.6M/yr paid monthly
    salePriceNaira: 230_000_000,
    parkingSlots: 0,
    rareBnbNightlyRateNaira: 145_000,
    description: 'Spacious 2-bedroom tower flat with panoramic VI skyline balcony. Strong rareBnB corporate traveler demand.',
  },
  {
    unitType: '3BED',
    label: '3-Bed Family Apartment (+1 Free Parking)',
    yearlyRangeLabel: '₦12M–₦22M/yr equiv.',
    monthlyRentNaira: 1_450_000, // ₦17.4M/yr paid monthly
    salePriceNaira: 285_000_000,
    parkingSlots: 1,
    rareBnbNightlyRateNaira: 210_000,
    description: '3-bedroom Victoria Island flat with 1 FREE reserved parking bay, servant quarters, and 14F elevator access.',
  },
  {
    unitType: '4BED',
    label: '4-Bed Penthouse Maisonette (+1 Free Parking)',
    yearlyRangeLabel: '₦16M–₦26M/yr equiv.',
    monthlyRentNaira: 1_800_000, // ₦21.6M/yr paid monthly
    salePriceNaira: 320_000_000,
    parkingSlots: 1,
    rareBnbNightlyRateNaira: 280_000,
    description: 'Double-height 4-bedroom maisonette at the top of 2004 Apartments with 1 FREE parking bay & luxury rareBnB yield.',
  },
];

export function getParkingSlotsForHouse(houseId: HouseTierId, unitType?: ApartmentUnitType): number {
  if (houseId === 'LEKKI_DUPLEX' || houseId === 'IKOYI_DUPLEX') return 3;
  if (houseId === 'FLAT_3BED') return 1;
  if (houseId === 'APARTMENTS_2004') {
    return unitType === '3BED' || unitType === '4BED' ? 1 : 0;
  }
  return 0;
}

export function getHomeParkingSlotIds(houseId: HouseTierId, unitType?: ApartmentUnitType): string[] {
  const count = getParkingSlotsForHouse(houseId, unitType);
  return Array.from({ length: count }, (_, idx) => `home-slot-${houseId}-${idx + 1}`);
}

export interface PlayerHouseLocation {
  tierIndex: number;
  houseId: HouseTierId;
  name: string;
  title: string;
  locationName: string;
  areaGroup: 'MAINLAND' | 'ISLAND';
  roadCenterX: number;
  z: number;
  side: 'RIGHT' | 'LEFT';
  /** Direction the compound gate, front door & driveway face (+1 = +X, -1 = -X; inward away from expressway) */
  streetFaceSign: 1 | -1;
  /** World X coordinate of the rear perimeter wall & drainage barrier backing the expressway */
  rearFenceX: number;
  /** World Z coordinate where the Tier 2 residential street/close meets the Tier 3 feeder road */
  feederZ: number;
  /** Display name of the residential street or gated estate close */
  streetName: string;
  /** SmallStreetDistrict ID this residence opens into */
  closeDistrictId: string;
  /** True for Island luxury estates with boom-barrier checkpoints and uniformed security guards */
  isGatedEstate: boolean;
  houseCenterX: number;
  doorX: number;
  apronX: number;
  parkingSlots: number;
  accentColor: number;
  wallColor: number;
  roofColor: number;
}

export const PLAYER_HOUSE_LOCATIONS: PlayerHouseLocation[] = [
  {
    tierIndex: 0,
    houseId: 'FACE_ME_I_SLAP_YOU',
    name: 'Mushin Starter House',
    title: 'Face-Me-I-Face-You Single Room',
    locationName: 'Olosa Street, Mushin',
    areaGroup: 'MAINLAND',
    roadCenterX: 0,
    z: 380,
    side: 'RIGHT',
    streetFaceSign: -1,
    rearFenceX: -25.8,
    feederZ: 342,
    streetName: 'Olosa Residential Street',
    closeDistrictId: 'dist-allen',
    isGatedEstate: false,
    houseCenterX: -32.2,
    doorX: -36.8,
    apronX: -43.5,
    parkingSlots: 0,
    accentColor: 0x15803d,
    wallColor: 0xfef3c7,
    roofColor: 0x991b1b,
  },
  {
    tierIndex: 1,
    houseId: 'SELF_CONTAIN',
    name: 'Surulere Room & Parlour',
    title: 'Self-Contain Room & Parlour',
    locationName: 'Ogunlana Close, Surulere',
    areaGroup: 'MAINLAND',
    roadCenterX: 0,
    z: 2360,
    side: 'RIGHT',
    streetFaceSign: -1,
    rearFenceX: -25.8,
    feederZ: 2390,
    streetName: 'Ogunlana Close, Surulere',
    closeDistrictId: 'res-ogunlana',
    isGatedEstate: false,
    houseCenterX: -32.2,
    doorX: -36.8,
    apronX: -43.5,
    parkingSlots: 0,
    accentColor: 0x0f766e,
    wallColor: 0xe7e5e4,
    roofColor: 0x1e3a8a,
  },
  {
    tierIndex: 2,
    houseId: 'FLAT_3BED',
    name: 'Gbagada Modern 3-Bed Flat',
    title: 'Modern 3-Bedroom Flat',
    locationName: 'Medina Estate, Gbagada',
    areaGroup: 'MAINLAND',
    roadCenterX: 0,
    z: 1345,
    side: 'LEFT',
    streetFaceSign: 1,
    rearFenceX: 25.8,
    feederZ: 1296,
    streetName: 'Medina Estate Rd, Gbagada',
    closeDistrictId: 'res-medina',
    isGatedEstate: false,
    houseCenterX: 32.2,
    doorX: 36.8,
    apronX: 43.5,
    parkingSlots: 1,
    accentColor: 0xd97706,
    wallColor: 0xf5f5f4,
    roofColor: 0x334155,
  },
  {
    tierIndex: 3,
    houseId: 'APARTMENTS_2004',
    name: '2004 Apartments (14F VI/Lekki)',
    title: '2004 Apartments High-Rise Towers',
    locationName: '2004 Estate Close, Lekki Toll (Island)',
    areaGroup: 'ISLAND',
    roadCenterX: 88,
    z: 7315,
    side: 'RIGHT',
    streetFaceSign: -1,
    rearFenceX: 48.0,
    feederZ: 7278,
    streetName: '2004 Estate Close',
    closeDistrictId: 'res-2004-estate',
    isGatedEstate: true,
    houseCenterX: 36.0,
    doorX: 28.5,
    apronX: 21.5,
    parkingSlots: 1,
    accentColor: 0xe11d48,
    wallColor: 0xfef2f2,
    roofColor: 0x7f1d1d,
  },
  {
    tierIndex: 4,
    houseId: 'LEKKI_DUPLEX',
    name: 'Lekki Waterfront Duplex',
    title: 'Lekki Phase 1 Waterfront Duplex',
    locationName: 'Harmony Estate Close, Lekki Phase 1',
    areaGroup: 'ISLAND',
    roadCenterX: 88,
    z: 8160,
    side: 'RIGHT',
    streetFaceSign: -1,
    rearFenceX: 48.0,
    feederZ: 8112,
    streetName: 'Harmony Estate Close, Lekki Ph.1',
    closeDistrictId: 'res-lekki-close',
    isGatedEstate: true,
    houseCenterX: 38.5,
    doorX: 32.5,
    apronX: 24.5,
    parkingSlots: 3,
    accentColor: 0x0ea5e9,
    wallColor: 0xf8fafc,
    roofColor: 0x0f172a,
  },
  {
    tierIndex: 5,
    houseId: 'IKOYI_DUPLEX',
    name: 'Ikoyi Bourdillon Mansion',
    title: 'Ikoyi Bourdillon Waterfront Mansion',
    locationName: 'Bourdillon Gated Close, Ikoyi',
    areaGroup: 'ISLAND',
    roadCenterX: 88,
    z: 6886,
    side: 'LEFT',
    streetFaceSign: 1,
    rearFenceX: 130.5,
    feederZ: 6915,
    streetName: 'Bourdillon Gated Close, Ikoyi',
    closeDistrictId: 'res-ikoyi-close',
    isGatedEstate: true,
    houseCenterX: 143.5,
    doorX: 154.0,
    apronX: 168.5,
    parkingSlots: 4,
    accentColor: 0x10b981,
    wallColor: 0xfefce8,
    roofColor: 0x1e293b,
  },
];

export const HOUSING_AGENCY_FEE_NAIRA = 10000;

export const HOUSING_AGENCY_LOCATION = {
  id: 'housing-agency-eko',
  name: 'Eko Homes & Tenancy Agency',
  locationName: 'Ikeja / Alausa Express Frontage',
  z: 855,
  side: 'RIGHT' as const,
  centerX: -48.5,
  doorX: -43.4,
  apronX: -34.0,
} as const;

export const CIVIL_REGISTRY_LOCATION = {
  id: 'civil-registry-alausa',
  name: 'Lagos Civil Registry & Passport Office',
  locationName: 'Alausa Secretariat Express Frontage',
  z: 800,
  side: 'RIGHT' as const,
  centerX: -49.0,
  doorX: -43.6,
  apronX: -34.0,
} as const;

export const DANFO_TOTAL_PRICE_NAIRA = 7000000;
export const DANFO_DOWN_PAYMENT_NAIRA = 200000;
export const DANFO_LOAN_REMAINING_NAIRA = 6800000;
export const DANFO_WEEKLY_INSTALLMENT_NAIRA = 50000;

export const REPAIR_KIT_ITEM_ID = 'item-repair-kit';
export const REPAIR_KIT_PRICE_NAIRA = 2000;
export const REPAIR_KIT_REPAIR_PERCENT = 10;

/** Dynamic repair kit price fluctuating monthly between ₦2,000 and ₦40,000 by vehicle value. */
export function getDynamicRepairKitPrice(vehiclePriceNaira: number = 0, dayNumber: number = 1): number {
  const monthIdx = Math.floor(Math.max(0, dayNumber - 1) / 30);
  const monthlyFactor = 0.85 + 0.30 * Math.abs(Math.sin((monthIdx + 1) * 1.73));
  let base = 2000;
  if (vehiclePriceNaira > 100_000_000) base = 32000;
  else if (vehiclePriceNaira > 30_000_000) base = 18000;
  else if (vehiclePriceNaira > 10_000_000) base = 8500;
  else if (vehiclePriceNaira > 3_000_000) base = 4000;
  const raw = Math.round((base * monthlyFactor) / 500) * 500;
  return Math.max(2000, Math.min(40000, raw));
}

/** Tiered mechanic repair cost: >₦100M -> ₦300k–₦5M, >₦30M -> ₦50k–₦300k, scaled by damage %. */
export function getTieredRepairCost(vehiclePriceNaira: number = 0, missingHealthPct: number = 25): number {
  const dmg = Math.max(0.05, Math.min(1, missingHealthPct / 100));
  if (vehiclePriceNaira > 100_000_000) {
    return Math.round((300_000 + dmg * (5_000_000 - 300_000)) / 10000) * 10000;
  }
  if (vehiclePriceNaira > 30_000_000) {
    return Math.round((50_000 + dmg * (300_000 - 50_000)) / 5000) * 5000;
  }
  return Math.max(1500, Math.round((1500 + missingHealthPct * 350) / 500) * 500);
}
export const REPAIR_KIT_INVENTORY_TEMPLATE = {
  id: REPAIR_KIT_ITEM_ID,
  name: 'Roadside Repair Kit (+10%)',
  category: 'SPARE_PART' as const,
  icon: '🧰',
  description: 'Portable wrench, duct tape & gasket patch. Each kit only repairs +10% vehicle health.',
  effect: '+10% Vehicle Health per kit',
};

/** New game starter bag starts empty; food sits inside the home cupboard. */
export const DEFAULT_INVENTORY: import('../types/game').InventoryItem[] = [];

/** Starter home cupboard pantry items: Noodles, Eggs, 10kg Raw Rice, Garri & Beans. */
export const DEFAULT_CUPBOARD_PANTRY: import('../types/game').InventoryItem[] = [
  {
    id: 'item-indomie',
    name: 'Indomie Noodles (Carton)',
    category: 'GROCERY' as const,
    quantity: 40,
    icon: '🍜',
    description: '1 starter carton (40 pcs) in your cupboard. 1 piece gives +15 Energy & +12 Hunger.',
    effect: '+15 Energy · +12 Hunger per pc',
  },
  {
    id: 'item-eggs',
    name: 'Crate of Eggs',
    category: 'GROCERY' as const,
    quantity: 30,
    icon: '🥚',
    description: '1 starter crate (30 eggs) in your cupboard. Fry with noodles or yam.',
    effect: '+20 Stamina',
  },
  {
    id: 'item-rice',
    name: 'Raw Rice (10kg Bag)',
    category: 'GROCERY' as const,
    quantity: 10,
    icon: '🍚',
    description: '10kg starter bag of raw long-grain rice in your cupboard. Cook Jollof or White Rice & Stew!',
    effect: '10kg Cooking Staple',
  },
  {
    id: 'item-garri',
    name: 'Ijebu Yellow Garri',
    category: 'GROCERY' as const,
    quantity: 4,
    icon: '🥣',
    description: 'Starter yellow garri in your cupboard. Soak or make hot Eba anytime!',
    effect: '+18 Hunger · +10 Energy',
  },
  {
    id: 'item-beans',
    name: 'Honey Beans (Oloyin)',
    category: 'GROCERY' as const,
    quantity: 4,
    icon: '🫘',
    description: 'Starter honey beans in your cupboard. Cook porridge beans or Ewa Agoyin!',
    effect: '+22 Hunger · +14 Energy',
  },
];

export const BASE_FUEL_PRICE_PER_LITER = 900;
export const MIN_FUEL_PRICE_PER_LITER = 900;
export const NORMAL_MAX_FUEL_PRICE_PER_LITER = 1200;
export const SCARCITY_MAX_FUEL_PRICE_PER_LITER = 3000;
export const FUEL_PRICE_2007_PER_LITER = BASE_FUEL_PRICE_PER_LITER;
export const JERRYCAN_CAPACITY_LITERS = 10;
export const JERRYCAN_EMPTY_STATION_PRICE = 1500;
export const JERRYCAN_BLACKMARKET_FILLED_PRICE = 13500;
export const JERRYCAN_BLACKMARKET_REFILL_PER_LITER = 1350;
export const SAFEHOUSE_TUTORIAL_METERS = 380;

export const BLACK_MARKET_FUEL_SPOTS = [
  { id: 'bm-1', name: 'Oshodi Express Fuel Hawker', locationName: 'Mile 2 / Mushin Verge', distanceMarkerMeters: 360, x: -16.5 },
  { id: 'bm-2', name: 'Anthony Black-Market Kegs', locationName: 'Anthony Roadside Layby', distanceMarkerMeters: 980, x: 16.5 },
  { id: 'bm-3', name: 'Yaba Underbridge Keg Plug', locationName: 'Jibowu / Yaba Verge', distanceMarkerMeters: 1550, x: -16.5 },
] as const;

export const DEFAULT_MESSAGES = [
  {
    id: 'msg-chinedu-welcome',
    sender: 'Brother Chinedu (Park Plug)',
    avatar: '🤝',
    preview: 'Welcome outside Kirikiri after 8 years! Take my spare Keke to Mushin first.',
    fullText: 'My guy, thank God you are finally out of Kirikiri after 8 long years inside! Drive my Keke straight to the single room I arranged for you in Mushin first — no passengers during your recovery drive. Once you settle in, hustle your Keke routes, watch fluctuating petrol prices (₦900–₦1,200 normal, up to ₦3,000 during scarcity), and deposit your fares safely into your Bank Account!',
    timestamp: '07:15 AM',
    unread: true,
    isRead: false,
    createdDay: 1,
    expiresDay: 4,
  },
  {
    id: 'msg-landlord',
    sender: 'Landlord Baba Alagbo',
    avatar: '👴🏾',
    preview: 'Monthly Rent Statement: ₦10,000 due (Every 30 days)',
    fullText: 'Welcome back from inside, young man. Your monthly single room rent of ₦10,000 is due this month (30-day cycle). Pay directly from your Bank account in the Phone Bank App!',
    timestamp: '11:42 AM',
    unread: true,
    isRead: false,
    actionRequired: 'PAY_RENT' as const,
    costNaira: 10000,
    createdDay: 1,
    expiresDay: 4,
  },
  {
    id: 'msg-nepa',
    sender: 'EKEDC / NEPA Power',
    avatar: '⚡',
    preview: 'MONTHLY POWER BILL: ₦4,500 due (Every 30 days)',
    fullText: 'Dear Customer, your monthly prepaid/compound power bill of ₦4,500 is due this cycle (every 30 days). Settle via your Phone Bank App before NEPA disconnects the compound wire.',
    timestamp: '10:15 AM',
    unread: true,
    isRead: false,
    actionRequired: 'PAY_NEPA' as const,
    costNaira: 4500,
    createdDay: 1,
    expiresDay: 4,
  },
  {
    id: 'msg-chairman',
    sender: 'Alhaji Park Chairman',
    avatar: '🧔🏾',
    preview: 'Park Union tickets are ₦3,500 today.',
    fullText: 'All commercial riders & Danfo drivers operating on Third Mainland corridor must remit their daily ₦3,500 union levy before 5:00 PM. No rough play with agbero boys at checkpoints!',
    timestamp: '07:00 AM',
    unread: false,
    isRead: true,
    actionRequired: 'PAY_LEVY' as const,
    costNaira: 3500,
    createdDay: 1,
    expiresDay: 4,
  },
];

/** Flat ChowRun delivery fee per order (expensive vs walking to Oshodi Market). */
export const CHOWRUN_DELIVERY_FEE_NAIRA = 6000;

export const CHOWDECK_MENU = [
  {
    id: 'food-jollof',
    name: 'Party Jollof Rice & Fried Plantain (Dodo)',
    price: 2800,
    icon: '🍛',
    restaurant: 'The Place / Bukka Express',
    description: 'Smokey party firewood jollof with two pieces of fried beef and sweet dodo.',
    staminaGain: 55,
    hungerGain: 68,
    energyGain: 32,
    funGain: 18,
  },
  {
    id: 'food-suya',
    name: 'Mega Beef Suya & Roasted Pepper',
    price: 2200,
    icon: '🥩',
    restaurant: 'Glover Court Suya',
    description: 'Charcoal grilled spicy suya with sliced onions, cabbage and extra yaji pepper.',
    staminaGain: 40,
    hungerGain: 52,
    energyGain: 28,
    funGain: 20,
  },
  {
    id: 'food-amala',
    name: 'Hot Amala, Gbegiri, Ewedu & Goat Meat',
    price: 3600,
    icon: '🍲',
    restaurant: 'White House Bukka Yaba',
    description: 'Silky black amala with assorted goat meat and fresh palm oil stew. Heavy driver fuel!',
    staminaGain: 80,
    hungerGain: 85,
    energyGain: 38,
    funGain: 24,
  },
  {
    id: 'food-malt-pie',
    name: 'Chilled Malta Guinness & Spicy Meat Pie',
    price: 1500,
    icon: '🥧',
    restaurant: 'Mega Suya Bakery',
    description: 'Ice cold malt drink and fresh buttery minced beef pie.',
    staminaGain: 30,
    hungerGain: 36,
    energyGain: 28,
    funGain: 16,
  },
  {
    id: 'chow-extra-1',
    name: 'Ofada Rice & Ayamase Sauce',
    price: 4800,
    icon: '🍛',
    restaurant: 'Iya Moria Bukka',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-2',
    name: 'Smokey Asun & Grilled Plantain',
    price: 5500,
    icon: '🍖',
    restaurant: 'Suya & Grill VI',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-3',
    name: 'Shawarma Jumbo Chicken + Double Sausage',
    price: 4200,
    icon: '🌯',
    restaurant: 'Kilimanjaro Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-4',
    name: 'Pounded Yam & Egusi Soup (Assorted)',
    price: 5200,
    icon: '🍲',
    restaurant: 'Mama Cass Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-5',
    name: 'Eba & Oha Soup with Stockfish',
    price: 4900,
    icon: '🍲',
    restaurant: 'Enugu Kitchen Surulere',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-6',
    name: 'Peppered Catfish Point & Kill',
    price: 8500,
    icon: '🐟',
    restaurant: 'Lekki Lagoon Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-7',
    name: 'Fried Rice & Grilled Turkey Wings',
    price: 5400,
    icon: '🍛',
    restaurant: 'Mega Chicken Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-8',
    name: 'Abacha (African Salad) & Ugba',
    price: 3900,
    icon: '🥗',
    restaurant: 'Eastern Delight Yaba',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-9',
    name: 'Ewa Agoyin, Bread & Dodo',
    price: 3400,
    icon: '🫘',
    restaurant: 'Agege Bukka Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-10',
    name: 'Nkwobi Spicy Cow Foot',
    price: 6800,
    icon: '🍖',
    restaurant: 'Owerri Spot Festac',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-11',
    name: 'Peppered Snail (Jumbo Portion)',
    price: 9200,
    icon: '🐌',
    restaurant: 'VI Lounge Kitchen',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-12',
    name: 'Coconut Rice & Spicy Chicken',
    price: 5100,
    icon: '🍛',
    restaurant: 'The Place Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-13',
    name: 'Banga Soup & Starch',
    price: 5600,
    icon: '🍲',
    restaurant: 'Warri Kitchen Lekki',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-14',
    name: 'Beef Burger, Fries & Chilled Soda',
    price: 6200,
    icon: '🍔',
    restaurant: 'Burger Spot Victoria Island',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-15',
    name: 'Meatloaf & Pepperoni Pizza (Large)',
    price: 11500,
    icon: '🍕',
    restaurant: 'Dominoz Lagos',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-16',
    name: 'Chicken Wings Bucket (12 pcs)',
    price: 9800,
    icon: '🍗',
    restaurant: 'Crispy Bird Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-17',
    name: 'Gizdodo Spicy Gizzard & Plantain',
    price: 5300,
    icon: '🍢',
    restaurant: 'Lekki Small Chops',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-18',
    name: 'Small Chops Party Box (25 pcs)',
    price: 7500,
    icon: '🥟',
    restaurant: 'Eko Catering Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-19',
    name: 'Grilled Croaker Fish & Chips',
    price: 9900,
    icon: '🐟',
    restaurant: 'Admiralty Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-20',
    name: 'Seafood Okro & Semovita',
    price: 7800,
    icon: '🍲',
    restaurant: 'Ikoyi Seafood Spot',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-21',
    name: 'Raw Bag of Local Rice (5kg) — Express',
    price: 16500,
    icon: '🍚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-22',
    name: 'Raw Carton of Noodles (40 pcs) — Express',
    price: 14800,
    icon: '📦',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-23',
    name: 'Raw Crate of Eggs (30 pcs) — Express',
    price: 5900,
    icon: '🥚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-24',
    name: 'Raw Tuber of Abuja Yam (Large) — Express',
    price: 5200,
    icon: '🍠',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-25',
    name: 'Raw Honey Beans (2kg) — Express',
    price: 6100,
    icon: '🫘',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-26',
    name: 'Raw Palm Oil (2L) — Express',
    price: 7400,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-27',
    name: 'Raw Groundnut Oil (2L) — Express',
    price: 9200,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-28',
    name: 'Raw Fresh Tomatoes Basket (Mini) — Express',
    price: 6800,
    icon: '🍅',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-29',
    name: 'Raw Frozen Chicken (Full) — Express',
    price: 9600,
    icon: '🍗',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-30',
    name: 'Raw Beef Cuts Pack (2kg) — Express',
    price: 13200,
    icon: '🥩',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-31',
    name: 'Ofada Rice & Ayamase Sauce (Combo #2)',
    price: 5250,
    icon: '🍛',
    restaurant: 'Iya Moria Bukka',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-32',
    name: 'Smokey Asun & Grilled Plantain (Combo #2)',
    price: 5950,
    icon: '🍖',
    restaurant: 'Suya & Grill VI',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-33',
    name: 'Shawarma Jumbo Chicken + Double Sausage (Combo #2)',
    price: 4650,
    icon: '🌯',
    restaurant: 'Kilimanjaro Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-34',
    name: 'Pounded Yam & Egusi Soup (Assorted) (Combo #2)',
    price: 5650,
    icon: '🍲',
    restaurant: 'Mama Cass Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-35',
    name: 'Eba & Oha Soup with Stockfish (Combo #2)',
    price: 5350,
    icon: '🍲',
    restaurant: 'Enugu Kitchen Surulere',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-36',
    name: 'Peppered Catfish Point & Kill (Combo #2)',
    price: 8950,
    icon: '🐟',
    restaurant: 'Lekki Lagoon Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-37',
    name: 'Fried Rice & Grilled Turkey Wings (Combo #2)',
    price: 5850,
    icon: '🍛',
    restaurant: 'Mega Chicken Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-38',
    name: 'Abacha (African Salad) & Ugba (Combo #2)',
    price: 4350,
    icon: '🥗',
    restaurant: 'Eastern Delight Yaba',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-39',
    name: 'Ewa Agoyin, Bread & Dodo (Combo #2)',
    price: 3850,
    icon: '🫘',
    restaurant: 'Agege Bukka Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-40',
    name: 'Nkwobi Spicy Cow Foot (Combo #2)',
    price: 7250,
    icon: '🍖',
    restaurant: 'Owerri Spot Festac',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-41',
    name: 'Peppered Snail (Jumbo Portion) (Combo #2)',
    price: 9650,
    icon: '🐌',
    restaurant: 'VI Lounge Kitchen',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-42',
    name: 'Coconut Rice & Spicy Chicken (Combo #2)',
    price: 5550,
    icon: '🍛',
    restaurant: 'The Place Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-43',
    name: 'Banga Soup & Starch (Combo #2)',
    price: 6050,
    icon: '🍲',
    restaurant: 'Warri Kitchen Lekki',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-44',
    name: 'Beef Burger, Fries & Chilled Soda (Combo #2)',
    price: 6650,
    icon: '🍔',
    restaurant: 'Burger Spot Victoria Island',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-45',
    name: 'Meatloaf & Pepperoni Pizza (Large) (Combo #2)',
    price: 11950,
    icon: '🍕',
    restaurant: 'Dominoz Lagos',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-46',
    name: 'Chicken Wings Bucket (12 pcs) (Combo #2)',
    price: 10250,
    icon: '🍗',
    restaurant: 'Crispy Bird Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-47',
    name: 'Gizdodo Spicy Gizzard & Plantain (Combo #2)',
    price: 5750,
    icon: '🍢',
    restaurant: 'Lekki Small Chops',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-48',
    name: 'Small Chops Party Box (25 pcs) (Combo #2)',
    price: 7950,
    icon: '🥟',
    restaurant: 'Eko Catering Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-49',
    name: 'Grilled Croaker Fish & Chips (Combo #2)',
    price: 10350,
    icon: '🐟',
    restaurant: 'Admiralty Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-50',
    name: 'Seafood Okro & Semovita (Combo #2)',
    price: 8250,
    icon: '🍲',
    restaurant: 'Ikoyi Seafood Spot',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-51',
    name: 'Raw Bag of Local Rice (5kg) — Express (Combo #2)',
    price: 16950,
    icon: '🍚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-52',
    name: 'Raw Carton of Noodles (40 pcs) — Express (Combo #2)',
    price: 15250,
    icon: '📦',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-53',
    name: 'Raw Crate of Eggs (30 pcs) — Express (Combo #2)',
    price: 6350,
    icon: '🥚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-54',
    name: 'Raw Tuber of Abuja Yam (Large) — Express (Combo #2)',
    price: 5650,
    icon: '🍠',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-55',
    name: 'Raw Honey Beans (2kg) — Express (Combo #2)',
    price: 6550,
    icon: '🫘',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-56',
    name: 'Raw Palm Oil (2L) — Express (Combo #2)',
    price: 7850,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-57',
    name: 'Raw Groundnut Oil (2L) — Express (Combo #2)',
    price: 9650,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-58',
    name: 'Raw Fresh Tomatoes Basket (Mini) — Express (Combo #2)',
    price: 7250,
    icon: '🍅',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-59',
    name: 'Raw Frozen Chicken (Full) — Express (Combo #2)',
    price: 10050,
    icon: '🍗',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-60',
    name: 'Raw Beef Cuts Pack (2kg) — Express (Combo #2)',
    price: 13650,
    icon: '🥩',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-61',
    name: 'Ofada Rice & Ayamase Sauce (Combo #3)',
    price: 5700,
    icon: '🍛',
    restaurant: 'Iya Moria Bukka',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-62',
    name: 'Smokey Asun & Grilled Plantain (Combo #3)',
    price: 6400,
    icon: '🍖',
    restaurant: 'Suya & Grill VI',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-63',
    name: 'Shawarma Jumbo Chicken + Double Sausage (Combo #3)',
    price: 5100,
    icon: '🌯',
    restaurant: 'Kilimanjaro Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-64',
    name: 'Pounded Yam & Egusi Soup (Assorted) (Combo #3)',
    price: 6100,
    icon: '🍲',
    restaurant: 'Mama Cass Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-65',
    name: 'Eba & Oha Soup with Stockfish (Combo #3)',
    price: 5800,
    icon: '🍲',
    restaurant: 'Enugu Kitchen Surulere',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-66',
    name: 'Peppered Catfish Point & Kill (Combo #3)',
    price: 9400,
    icon: '🐟',
    restaurant: 'Lekki Lagoon Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-67',
    name: 'Fried Rice & Grilled Turkey Wings (Combo #3)',
    price: 6300,
    icon: '🍛',
    restaurant: 'Mega Chicken Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-68',
    name: 'Abacha (African Salad) & Ugba (Combo #3)',
    price: 4800,
    icon: '🥗',
    restaurant: 'Eastern Delight Yaba',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-69',
    name: 'Ewa Agoyin, Bread & Dodo (Combo #3)',
    price: 4300,
    icon: '🫘',
    restaurant: 'Agege Bukka Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-70',
    name: 'Nkwobi Spicy Cow Foot (Combo #3)',
    price: 7700,
    icon: '🍖',
    restaurant: 'Owerri Spot Festac',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-71',
    name: 'Peppered Snail (Jumbo Portion) (Combo #3)',
    price: 10100,
    icon: '🐌',
    restaurant: 'VI Lounge Kitchen',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-72',
    name: 'Coconut Rice & Spicy Chicken (Combo #3)',
    price: 6000,
    icon: '🍛',
    restaurant: 'The Place Express',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-73',
    name: 'Banga Soup & Starch (Combo #3)',
    price: 6500,
    icon: '🍲',
    restaurant: 'Warri Kitchen Lekki',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-74',
    name: 'Beef Burger, Fries & Chilled Soda (Combo #3)',
    price: 7100,
    icon: '🍔',
    restaurant: 'Burger Spot Victoria Island',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-75',
    name: 'Meatloaf & Pepperoni Pizza (Large) (Combo #3)',
    price: 12400,
    icon: '🍕',
    restaurant: 'Dominoz Lagos',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-76',
    name: 'Chicken Wings Bucket (12 pcs) (Combo #3)',
    price: 10700,
    icon: '🍗',
    restaurant: 'Crispy Bird Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-77',
    name: 'Gizdodo Spicy Gizzard & Plantain (Combo #3)',
    price: 6200,
    icon: '🍢',
    restaurant: 'Lekki Small Chops',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-78',
    name: 'Small Chops Party Box (25 pcs) (Combo #3)',
    price: 8400,
    icon: '🥟',
    restaurant: 'Eko Catering Hub',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-79',
    name: 'Grilled Croaker Fish & Chips (Combo #3)',
    price: 10800,
    icon: '🐟',
    restaurant: 'Admiralty Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-80',
    name: 'Seafood Okro & Semovita (Combo #3)',
    price: 8700,
    icon: '🍲',
    restaurant: 'Ikoyi Seafood Spot',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-81',
    name: 'Raw Bag of Local Rice (5kg) — Express (Combo #3)',
    price: 17400,
    icon: '🍚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-82',
    name: 'Raw Carton of Noodles (40 pcs) — Express (Combo #3)',
    price: 15700,
    icon: '📦',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-83',
    name: 'Raw Crate of Eggs (30 pcs) — Express (Combo #3)',
    price: 6800,
    icon: '🥚',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-84',
    name: 'Raw Tuber of Abuja Yam (Large) — Express (Combo #3)',
    price: 6100,
    icon: '🍠',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-85',
    name: 'Raw Honey Beans (2kg) — Express (Combo #3)',
    price: 7000,
    icon: '🫘',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-86',
    name: 'Raw Palm Oil (2L) — Express (Combo #3)',
    price: 8300,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-87',
    name: 'Raw Groundnut Oil (2L) — Express (Combo #3)',
    price: 10100,
    icon: '🫙',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-88',
    name: 'Raw Fresh Tomatoes Basket (Mini) — Express (Combo #3)',
    price: 7700,
    icon: '🍅',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-89',
    name: 'Raw Frozen Chicken (Full) — Express (Combo #3)',
    price: 10500,
    icon: '🍗',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-90',
    name: 'Raw Beef Cuts Pack (2kg) — Express (Combo #3)',
    price: 14100,
    icon: '🥩',
    restaurant: 'ChowRun Groceries',
    description: 'Raw foodstuff delivered at markup (cheaper in person at Oshodi Market!)',
    staminaGain: 20,
    hungerGain: 25,
    energyGain: 12,
    funGain: 4,
  },
  {
    id: 'chow-extra-91',
    name: 'Ofada Rice & Ayamase Sauce (Combo #4)',
    price: 6150,
    icon: '🍛',
    restaurant: 'Iya Moria Bukka',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-92',
    name: 'Smokey Asun & Grilled Plantain (Combo #4)',
    price: 6850,
    icon: '🍖',
    restaurant: 'Suya & Grill VI',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-93',
    name: 'Shawarma Jumbo Chicken + Double Sausage (Combo #4)',
    price: 5550,
    icon: '🌯',
    restaurant: 'Kilimanjaro Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-94',
    name: 'Pounded Yam & Egusi Soup (Assorted) (Combo #4)',
    price: 6550,
    icon: '🍲',
    restaurant: 'Mama Cass Ikeja',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-95',
    name: 'Eba & Oha Soup with Stockfish (Combo #4)',
    price: 6250,
    icon: '🍲',
    restaurant: 'Enugu Kitchen Surulere',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'chow-extra-96',
    name: 'Peppered Catfish Point & Kill (Combo #4)',
    price: 9850,
    icon: '🐟',
    restaurant: 'Lekki Lagoon Grill',
    description: 'Fresh cooked Lagos meal via ChowRun (+₦6,000 delivery fee).',
    staminaGain: 55,
    hungerGain: 70,
    energyGain: 34,
    funGain: 20,
  },
  {
    id: 'pharm-antimalaria-act',
    name: 'Anti-Malaria ACT Pack (Coartem)',
    price: 4800,
    icon: '💊',
    restaurant: 'ChowRun Pharmacy · MedPlus',
    description: 'Cures Malaria sickness & clears mosquito fever (+35 Health, +20 Energy).',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
  {
    id: 'pharm-typhoid-antibiotics',
    name: 'Typhoid Antibiotic Course (7 Days)',
    price: 7500,
    icon: '💉',
    restaurant: 'ChowRun Pharmacy · HealthPlus',
    description: 'Cures Typhoid fever & stops stomach cramps (+40 Health, +25 Energy).',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
  {
    id: 'pharm-paracetamol',
    name: 'Paracetamol Fever Relief (Pack)',
    price: 1800,
    icon: '💊',
    restaurant: 'ChowRun Pharmacy · MedPlus',
    description: 'Relieves headache & mild fever symptoms (+15 Health, +12 Energy).',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
  {
    id: 'pharm-ors-electrolyte',
    name: 'ORS Rehydration & Electrolytes (6 Sachets)',
    price: 2400,
    icon: '🧃',
    restaurant: 'ChowRun Pharmacy · HealthPlus',
    description: 'Restores hydration during fever or heat exhaustion (+25 Energy, +15 Hunger).',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
  {
    id: 'pharm-mosquito-spray',
    name: 'Mosquito Repellent & Treated Net',
    price: 6500,
    icon: '🦟',
    restaurant: 'ChowRun Pharmacy · MedPlus',
    description: 'Protects against mosquito bites when sleeping without Fan/AC!',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
  {
    id: 'pharm-multivitamin',
    name: 'Daily Immune Multivitamin (30 Tabs)',
    price: 5200,
    icon: '🧴',
    restaurant: 'ChowRun Pharmacy · HealthPlus',
    description: 'Boosts recovery speed & stamina cap (+20 Energy, +10 Health).',
    staminaGain: 25,
    hungerGain: 5,
    energyGain: 22,
    funGain: 4,
  },
];

export const DEFAULT_GAS_STATIONS: import('../types/game').GasStationBay[] = [
  {
    id: 'gas-0',
    name: 'KonOil Express Service Bay',
    brand: 'KONOIL',
    distanceMarkerMeters: 210,
    xOffsetMeters: -29.0,
    roadCenterX: 0,
    side: 'RIGHT',
    district: 'Agege / Ikeja • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasGasRefill: true,
  },
  {
    id: 'gas-1',
    name: 'Total Energies Express Plaza',
    brand: 'TOTAL',
    distanceMarkerMeters: 520,
    xOffsetMeters: 29.0,
    roadCenterX: 0,
    side: 'LEFT',
    district: 'Ikeja Along • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasCarWash: true,
  },
  {
    id: 'gas-2',
    name: 'Orando Mega Petrol Station',
    brand: 'ORANDO',
    distanceMarkerMeters: 1750,
    xOffsetMeters: 29.0,
    roadCenterX: 0,
    side: 'LEFT',
    district: 'Oshodi • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasCarWash: true,
  },
  {
    id: 'gas-3',
    name: 'NPMC Mega Retail Plaza · Anthony',
    brand: 'NPMC',
    distanceMarkerMeters: 2660,
    xOffsetMeters: -29.0,
    roadCenterX: 0,
    side: 'RIGHT',
    district: 'Anthony / Maryland • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasGasRefill: true,
    hasCarWash: true,
  },
  {
    id: 'gas-4',
    name: 'Arnova (AP) Express · Palmgrove',
    brand: 'ARNOVA',
    distanceMarkerMeters: 3980,
    xOffsetMeters: -29.0,
    roadCenterX: 0,
    side: 'RIGHT',
    district: 'Palmgrove / Yaba • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasGasRefill: true,
  },
  {
    id: 'gas-5',
    name: 'MRS Oil Mega Depot · Costain',
    brand: 'MRS',
    distanceMarkerMeters: 4910,
    xOffsetMeters: -29.0,
    roadCenterX: 0,
    side: 'RIGHT',
    district: 'Costain / Surulere • Mainland',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasCarWash: true,
  },
  {
    id: 'gas-isl-1',
    name: '11Plc / Mobil Victoria Island Plaza',
    brand: 'MOBIL',
    distanceMarkerMeters: 8920,
    xOffsetMeters: 130.8,
    roadCenterX: 88,
    side: 'LEFT',
    district: 'Chevron / Ikate East • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasSupermarket: true,
    hasCarWash: true,
  },
  {
    id: 'gas-isl-2',
    name: 'Total Energies Ozumba / Bar Beach',
    brand: 'TOTAL',
    distanceMarkerMeters: 6680,
    xOffsetMeters: 45.2,
    roadCenterX: 88,
    side: 'RIGHT',
    district: 'Ozumba Mbadiwe / VI • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasSupermarket: true,
  },
  {
    id: 'gas-isl-3',
    name: 'Eterna Oil Lekki Phase 1 Mega Bay',
    brand: 'ETERNA',
    distanceMarkerMeters: 7580,
    xOffsetMeters: 45.2,
    roadCenterX: 88,
    side: 'RIGHT',
    district: 'Lekki Phase 1 • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasGasRefill: true,
    hasSupermarket: true,
  },
  {
    id: 'gas-isl-4',
    name: 'Orando Ikate / Chisco Service Station',
    brand: 'ORANDO',
    distanceMarkerMeters: 8260,
    xOffsetMeters: 130.8,
    roadCenterX: 88,
    side: 'LEFT',
    district: 'Ikate / Chisco • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasCarWash: true,
  },
  {
    id: 'gas-isl-5',
    name: 'NPMC Mega Station · Chevron',
    brand: 'NPMC',
    distanceMarkerMeters: 9080,
    xOffsetMeters: 45.2,
    roadCenterX: 88,
    side: 'RIGHT',
    district: 'Chevron / Lekki–Epe • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasGasRefill: true,
    hasCarWash: true,
  },
  {
    id: 'gas-isl-shpell',
    name: 'Shpell Petroleum · Chevron–Ajah Toll',
    brand: 'SHPELL',
    distanceMarkerMeters: 9295,
    xOffsetMeters: 45.2,
    roadCenterX: 88,
    side: 'RIGHT',
    district: 'Chevron–Ajah 2nd Toll Gate • Island',
    fuelPricePerLiter: BASE_FUEL_PRICE_PER_LITER,
    isInBay: false,
    hasCarWash: true,
  },
];

export const BOKUAA_CATALOG = [
  { id: 'bokuaa-agege-bread', name: 'Hot Agege Soft Bread Loaf', price: 650, icon: '🍞', description: 'Freshly baked Nigerian Agege bread · +38 Hunger, +12 Energy', category: 'MEAL' as const, hunger: 38, energy: 12, fun: 8 },
  { id: 'bokuaa-sliced-bread', name: 'Bokuaa Butter Sliced Bread', price: 1200, icon: '🥖', description: 'Family-size butter loaf · +50 Hunger, +18 Energy', category: 'MEAL' as const, hunger: 50, energy: 18, fun: 10 },
  { id: 'bokuaa-bread-egg', name: 'Bread, Fried Egg & Tea Pack', price: 1600, icon: '🍳', description: 'Heavy driver breakfast · +60 Hunger, +28 Energy', category: 'MEAL' as const, hunger: 60, energy: 28, fun: 14 },
  { id: 'bokuaa-gala-malt', name: 'Bokuaa Gala & Chilled Malt', price: 950, icon: '🥤', description: 'Quick highway fuel · +28 Hunger, +25 Energy', category: 'MEAL' as const, hunger: 28, energy: 25, fun: 12 },
  { id: 'item-indomie', inventoryItemId: 'item-indomie', name: 'Indomie Noodles (1 pc)', price: 350, packQuantity: 1, icon: '🍜', description: 'Single piece · +15 Energy, +12 Hunger', category: 'GROCERY' as const, hunger: 12, energy: 15, fun: 5 },
  { id: 'item-indomie-carton', inventoryItemId: 'item-indomie', name: 'Carton of Noodles (40 pcs)', price: 10000, packQuantity: 40, icon: '📦', description: '40 individual pieces (+15 Energy/pc) · Eat 1 or more anytime!', category: 'GROCERY' as const, hunger: 12, energy: 15, fun: 5 },
  { id: 'bokuaa-rice-stew', name: 'Bokuaa Jollof Rice Bowl', price: 2200, icon: '🍛', description: 'Takeaway hot jollof + chicken · +65 Hunger, +22 Energy', category: 'MEAL' as const, hunger: 65, energy: 22, fun: 16 },
  { id: 'bokuaa-eggs-crate', inventoryItemId: 'item-eggs', name: 'Crate of Eggs (30 pcs)', price: 3900, packQuantity: 30, icon: '🥚', description: 'Grocery crate for home cooking', category: 'GROCERY' as const, hunger: 18, energy: 10, fun: 5 },
  { id: 'bokuaa-rice-bag', inventoryItemId: 'item-rice', name: 'Long-Grain Rice (2kg)', price: 2600, packQuantity: 2, icon: '🍚', description: 'Dry rice ingredient for cooking Jollof or White Rice & Stew on your stove.', category: 'GROCERY' as const, hunger: 10, energy: 5, fun: 0 },
  { id: 'bokuaa-tomato-pepper', inventoryItemId: 'item-tomato-pepper', name: 'Fresh Tomato & Pepper Mix', price: 900, packQuantity: 2, icon: '🍅', description: 'Blended atarodo, tatashe & tomatoes for stews and egg sauce.', category: 'GROCERY' as const, hunger: 8, energy: 4, fun: 0 },
  { id: 'bokuaa-seasoning-oil', inventoryItemId: 'item-seasoning-oil', name: 'Vegetable Oil & Seasoning Pack', price: 850, packQuantity: 2, icon: '🧂', description: 'Groundnut oil, Maggi cubes & curry for stove recipes.', category: 'GROCERY' as const, hunger: 5, energy: 5, fun: 0 },
  { id: 'bokuaa-garri-pack', inventoryItemId: 'item-garri', name: 'Ijebu Yellow Garri (2kg)', price: 1200, packQuantity: 2, icon: '🥣', description: 'Dry garri for hot Eba at the stove.', category: 'GROCERY' as const, hunger: 16, energy: 8, fun: 4 },
  { id: 'bokuaa-beef-chicken', inventoryItemId: 'item-beef-chicken', name: 'Beef & Chicken Cut Pack', price: 2400, packQuantity: 2, icon: '🍖', description: 'Fresh protein cuts for home-cooked Lagos stews & Jollof.', category: 'GROCERY' as const, hunger: 15, energy: 10, fun: 4 },
  { id: 'bokuaa-water-single', inventoryItemId: 'item-bottled-water', name: 'Bottled Water (Single)', price: 200, packQuantity: 1, icon: '💧', description: 'Single cold bottle · +18 Hydration, +10 Energy', category: 'MEAL' as const, hunger: 4, energy: 10, fun: 3 },
  { id: 'bokuaa-water-pack', inventoryItemId: 'item-bottled-water', name: 'Bottled Water (Pack of 12)', price: 2000, packQuantity: 12, icon: '💧', description: '12 cold bottles (₦2,000 pack vs ₦200 single) · +10 Energy/bottle', category: 'GROCERY' as const, hunger: 4, energy: 10, fun: 4 },
  { id: 'bokuaa-energy-single', inventoryItemId: 'item-energy-drink', name: 'Energy Drink (1 can)', price: 900, packQuantity: 1, icon: '⚡', description: 'Single cold energy can · +35 Energy boost', category: 'MEAL' as const, hunger: 2, energy: 35, fun: 8 },
  { id: 'bokuaa-energy-pack', inventoryItemId: 'item-energy-drink', name: 'Energy Drink (Pack of 6)', price: 5000, packQuantity: 6, icon: '⚡', description: '6 energy cans (₦5,000 pack vs ₦900 single) · +35 Energy/can', category: 'GROCERY' as const, hunger: 2, energy: 35, fun: 10 },
  { id: 'bk-spaghetti-pack', inventoryItemId: 'bk-spaghetti-pack', name: 'Golden Penny Spaghetti (500g)', price: 950, packQuantity: 1, icon: '🍝', description: 'Supermarket item · +12 Hunger, +10 Energy', category: 'GROCERY' as const, hunger: 12, energy: 10, fun: 4 },
  { id: 'bk-macaroni-pack', inventoryItemId: 'bk-macaroni-pack', name: 'Macaroni Pasta Pack (500g)', price: 950, packQuantity: 1, icon: '🍝', description: 'Supermarket item · +12 Hunger, +10 Energy', category: 'GROCERY' as const, hunger: 12, energy: 10, fun: 4 },
  { id: 'bk-beans-oloyin', inventoryItemId: 'bk-beans-oloyin', name: 'Honey Beans Oloyin (2kg)', price: 3800, packQuantity: 1, icon: '🫘', description: 'Supermarket item · +18 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 18, energy: 12, fun: 4 },
  { id: 'bk-semovita-2kg', inventoryItemId: 'bk-semovita-2kg', name: 'Semovita Flour (2kg)', price: 3200, packQuantity: 1, icon: '🥣', description: 'Supermarket item · +16 Hunger, +10 Energy', category: 'GROCERY' as const, hunger: 16, energy: 10, fun: 3 },
  { id: 'bk-poundo-yam', inventoryItemId: 'bk-poundo-yam', name: 'Poundo Yam Flour (1.5kg)', price: 3900, packQuantity: 1, icon: '🥣', description: 'Supermarket item · +18 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 18, energy: 12, fun: 5 },
  { id: 'bk-wheat-flour', inventoryItemId: 'bk-wheat-flour', name: 'Whole Wheat Swallow Flour (2kg)', price: 2900, packQuantity: 1, icon: '🌾', description: 'Supermarket item · +15 Hunger, +10 Energy', category: 'GROCERY' as const, hunger: 15, energy: 10, fun: 3 },
  { id: 'bk-palm-oil-1l', inventoryItemId: 'bk-palm-oil-1l', name: 'Red Palm Oil (1L Bottle)', price: 2600, packQuantity: 1, icon: '🫙', description: 'Supermarket item · +4 Hunger, +4 Energy', category: 'GROCERY' as const, hunger: 4, energy: 4, fun: 2 },
  { id: 'bk-groundnut-oil-1l', inventoryItemId: 'bk-groundnut-oil-1l', name: 'Vegetable / Groundnut Oil (1L)', price: 3400, packQuantity: 1, icon: '🫙', description: 'Supermarket item · +4 Hunger, +4 Energy', category: 'GROCERY' as const, hunger: 4, energy: 4, fun: 2 },
  { id: 'bk-tin-tomatoes', inventoryItemId: 'bk-tin-tomatoes', name: 'Tomato Paste Tin (Double Conc.)', price: 650, packQuantity: 1, icon: '🥫', description: 'Supermarket item · +5 Hunger, +4 Energy', category: 'GROCERY' as const, hunger: 5, energy: 4, fun: 2 },
  { id: 'bk-sardine-tin', inventoryItemId: 'bk-sardine-tin', name: 'Titus Sardines in Oil', price: 1400, packQuantity: 1, icon: '🐟', description: 'Supermarket item · +22 Hunger, +14 Energy', category: 'MEAL' as const, hunger: 22, energy: 14, fun: 6 },
  { id: 'bk-geisha-mackerel', inventoryItemId: 'bk-geisha-mackerel', name: 'Mackerel Fish in Tomato Sauce', price: 1600, packQuantity: 1, icon: '🐟', description: 'Supermarket item · +24 Hunger, +15 Energy', category: 'MEAL' as const, hunger: 24, energy: 15, fun: 6 },
  { id: 'bk-corned-beef', inventoryItemId: 'bk-corned-beef', name: 'Exeter Corned Beef Tin', price: 3400, packQuantity: 1, icon: '🥫', description: 'Supermarket item · +28 Hunger, +18 Energy', category: 'MEAL' as const, hunger: 28, energy: 18, fun: 8 },
  { id: 'bk-baked-beans', inventoryItemId: 'bk-baked-beans', name: 'Heinz Baked Beans Tin', price: 1800, packQuantity: 1, icon: '🫘', description: 'Supermarket item · +22 Hunger, +14 Energy', category: 'MEAL' as const, hunger: 22, energy: 14, fun: 5 },
  { id: 'bk-milk-peak-tin', inventoryItemId: 'bk-milk-peak-tin', name: 'Peak Evaporated Milk (Tin)', price: 850, packQuantity: 1, icon: '🥛', description: 'Supermarket item · +10 Hunger, +12 Energy', category: 'MEAL' as const, hunger: 10, energy: 12, fun: 5 },
  { id: 'bk-milk-powder-400g', inventoryItemId: 'bk-milk-powder-400g', name: 'Full Cream Milk Powder (400g)', price: 4800, packQuantity: 1, icon: '🥛', description: 'Supermarket item · +12 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 12, energy: 12, fun: 5 },
  { id: 'bk-milo-sachet-pack', inventoryItemId: 'bk-milo-sachet-pack', name: 'Milo Chocolate Drink (10 Sachets)', price: 2900, packQuantity: 1, icon: '☕', description: 'Supermarket item · +10 Hunger, +18 Energy', category: 'GROCERY' as const, hunger: 10, energy: 18, fun: 8 },
  { id: 'bk-coffee-jar', inventoryItemId: 'bk-coffee-jar', name: 'Classic Instant Coffee Jar', price: 3200, packQuantity: 1, icon: '☕', description: 'Supermarket item · +4 Hunger, +24 Energy', category: 'GROCERY' as const, hunger: 4, energy: 24, fun: 7 },
  { id: 'bk-sugar-pack', inventoryItemId: 'bk-sugar-pack', name: 'St. Louis Sugar Cubes Pack', price: 1100, packQuantity: 1, icon: '🧂', description: 'Supermarket item · +4 Hunger, +6 Energy', category: 'GROCERY' as const, hunger: 4, energy: 6, fun: 3 },
  { id: 'bk-cornflakes-box', inventoryItemId: 'bk-cornflakes-box', name: 'Breakfast Cornflakes Box (500g)', price: 3900, packQuantity: 1, icon: '🥣', description: 'Supermarket item · +22 Hunger, +16 Energy', category: 'GROCERY' as const, hunger: 22, energy: 16, fun: 8 },
  { id: 'bk-golden-morn', inventoryItemId: 'bk-golden-morn', name: 'Golden Morn Cereal (500g)', price: 3100, packQuantity: 1, icon: '🥣', description: 'Supermarket item · +24 Hunger, +18 Energy', category: 'GROCERY' as const, hunger: 24, energy: 18, fun: 8 },
  { id: 'bk-oats-tin', inventoryItemId: 'bk-oats-tin', name: 'Quaker Oats Tin (500g)', price: 3500, packQuantity: 1, icon: '🥣', description: 'Supermarket item · +20 Hunger, +18 Energy', category: 'GROCERY' as const, hunger: 20, energy: 18, fun: 6 },
  { id: 'bk-butter-blueband', inventoryItemId: 'bk-butter-blueband', name: 'BlueBand Margarine Tub (450g)', price: 2400, packQuantity: 1, icon: '🧈', description: 'Supermarket item · +8 Hunger, +6 Energy', category: 'GROCERY' as const, hunger: 8, energy: 6, fun: 4 },
  { id: 'bk-peanut-butter', inventoryItemId: 'bk-peanut-butter', name: 'Creamy Peanut Butter Jar', price: 2800, packQuantity: 1, icon: '🥜', description: 'Supermarket item · +14 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 14, energy: 12, fun: 6 },
  { id: 'bk-honey-bottle', inventoryItemId: 'bk-honey-bottle', name: 'Pure Raw Wild Honey (500ml)', price: 4200, packQuantity: 1, icon: '🍯', description: 'Supermarket item · +8 Hunger, +16 Energy', category: 'GROCERY' as const, hunger: 8, energy: 16, fun: 7 },
  { id: 'bk-ripe-plantain', inventoryItemId: 'bk-ripe-plantain', name: 'Bunch of Sweet Ripe Plantain', price: 2500, packQuantity: 1, icon: '🍌', description: 'Supermarket item · +18 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 18, energy: 12, fun: 6 },
  { id: 'bk-irish-potatoes', inventoryItemId: 'bk-irish-potatoes', name: 'Irish Potatoes Bag (2kg)', price: 2800, packQuantity: 1, icon: '🥔', description: 'Supermarket item · +16 Hunger, +12 Energy', category: 'GROCERY' as const, hunger: 16, energy: 12, fun: 4 },
  { id: 'bk-onions-mesh', inventoryItemId: 'bk-onions-mesh', name: 'Red Onions Mesh Bag', price: 1500, packQuantity: 1, icon: '🧅', description: 'Supermarket item · +4 Hunger, +3 Energy', category: 'GROCERY' as const, hunger: 4, energy: 3, fun: 1 },
  { id: 'bk-maggi-cubes', inventoryItemId: 'bk-maggi-cubes', name: 'Seasoning Cubes Pack (100 pcs)', price: 1700, packQuantity: 1, icon: '🧂', description: 'Supermarket item · +2 Hunger, +2 Energy', category: 'GROCERY' as const, hunger: 2, energy: 2, fun: 1 },
  { id: 'bk-curry-thyme', inventoryItemId: 'bk-curry-thyme', name: 'Curry & Thyme Spice Duo', price: 800, packQuantity: 1, icon: '🌿', description: 'Supermarket item · +2 Hunger, +2 Energy', category: 'GROCERY' as const, hunger: 2, energy: 2, fun: 2 },
  { id: 'bk-mayonnaise-jar', inventoryItemId: 'bk-mayonnaise-jar', name: 'Bama Mayonnaise Jar (400g)', price: 3100, packQuantity: 1, icon: '🫙', description: 'Supermarket item · +8 Hunger, +5 Energy', category: 'GROCERY' as const, hunger: 8, energy: 5, fun: 4 },
  { id: 'bk-ketchup-bottle', inventoryItemId: 'bk-ketchup-bottle', name: 'Tomato Ketchup Bottle', price: 1800, packQuantity: 1, icon: '🍅', description: 'Supermarket item · +4 Hunger, +3 Energy', category: 'GROCERY' as const, hunger: 4, energy: 3, fun: 3 },
  { id: 'bk-biscuits-digestive', inventoryItemId: 'bk-biscuits-digestive', name: 'Digestive Biscuits Family Pack', price: 1600, packQuantity: 1, icon: '🍪', description: 'Supermarket item · +20 Hunger, +14 Energy', category: 'MEAL' as const, hunger: 20, energy: 14, fun: 7 },
  { id: 'bk-chin-chin-jar', inventoryItemId: 'bk-chin-chin-jar', name: 'Crunchy Lagos Chin-Chin Jar', price: 2100, packQuantity: 1, icon: '🥠', description: 'Supermarket item · +18 Hunger, +14 Energy', category: 'MEAL' as const, hunger: 18, energy: 14, fun: 9 },
  { id: 'bk-roasted-groundnut', inventoryItemId: 'bk-roasted-groundnut', name: 'Bottle of Roasted Groundnuts', price: 1200, packQuantity: 1, icon: '🥜', description: 'Supermarket item · +14 Hunger, +12 Energy', category: 'MEAL' as const, hunger: 14, energy: 12, fun: 6 },
  { id: 'bk-juice-fivealive', inventoryItemId: 'bk-juice-fivealive', name: 'Citrus Tropical Juice (1L)', price: 1500, packQuantity: 1, icon: '🧃', description: 'Supermarket item · +8 Hunger, +18 Energy', category: 'MEAL' as const, hunger: 8, energy: 18, fun: 8 },
  { id: 'bk-yoghurt-greek', inventoryItemId: 'bk-yoghurt-greek', name: 'Chilled Vanilla Yoghurt (500ml)', price: 1700, packQuantity: 1, icon: '🥛', description: 'Supermarket item · +14 Hunger, +16 Energy', category: 'MEAL' as const, hunger: 14, energy: 16, fun: 8 },
  { id: 'bk-soap-detergent', inventoryItemId: 'bk-soap-detergent', name: 'Laundry Detergent Powder (1kg)', price: 2200, packQuantity: 1, icon: '🧺', description: 'Supermarket item · +0 Hunger, +0 Energy', category: 'GEAR' as const, hunger: 0, energy: 0, fun: 4 },
  { id: 'bk-dishwash-liquid', inventoryItemId: 'bk-dishwash-liquid', name: 'Morning Fresh Dishwashing Liquid', price: 1400, packQuantity: 1, icon: '🧼', description: 'Supermarket item · +0 Hunger, +0 Energy', category: 'GEAR' as const, hunger: 0, energy: 0, fun: 3 },
  { id: 'bk-tissue-pack-6', inventoryItemId: 'bk-tissue-pack-6', name: 'Soft Toilet Tissue (6 Rolls)', price: 2800, packQuantity: 1, icon: '🧻', description: 'Supermarket item · +0 Hunger, +0 Energy', category: 'GEAR' as const, hunger: 0, energy: 0, fun: 4 },
  { id: 'bk-bathing-soap-3', inventoryItemId: 'bk-bathing-soap-3', name: 'Antiseptic Bathing Soap (3-Pack)', price: 1650, packQuantity: 1, icon: '🧼', description: 'Supermarket item · +0 Hunger, +0 Energy', category: 'GEAR' as const, hunger: 0, energy: 0, fun: 4 },
  { id: 'item-power-bank', name: '20,000mAh Fast Power Bank', price: 15000, icon: '🔋', description: 'Emergency phone charger during NEPA blackouts (+100% phone charge)', category: 'GEAR' as const },
];

export const BOKUAA_SUPERMARKETS: import('../types/game').RoadsideShop[] = [
  {
    id: 'bokuaa-1-ikeja',
    name: 'Bokuaa Supermarket · Ikeja Along',
    locationName: 'Ikeja Along Service Park',
    distanceMarkerMeters: 270,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-2-allen',
    name: 'Bokuaa Supermarket · Allen Avenue',
    locationName: 'Allen / Opebi Car Park',
    distanceMarkerMeters: 1015,
    xOffsetMeters: 48.5,
    side: 'LEFT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-3-oshodi',
    name: 'Bokuaa Supermarket · Oshodi Plaza',
    locationName: 'Oshodi Express Car Park',
    distanceMarkerMeters: 1925,
    xOffsetMeters: 48.5,
    side: 'LEFT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-4-maryland',
    name: 'Bokuaa Supermarket · Maryland',
    locationName: 'Maryland Express Car Park',
    distanceMarkerMeters: 3525,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-5-ketu',
    name: 'Bokuaa Supermarket · Ketu',
    locationName: 'Ketu Bus Stop Car Park',
    distanceMarkerMeters: 3015,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-6-yaba',
    name: 'Bokuaa Supermarket · Yaba Sabo',
    locationName: 'Yaba Tech / Sabo Car Park',
    distanceMarkerMeters: 3820,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-7-surulere',
    name: 'Bokuaa Supermarket · Surulere',
    locationName: 'Stadium / Bode Thomas Car Park',
    distanceMarkerMeters: 4605,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
  {
    id: 'bokuaa-8-island',
    name: 'Bokuaa Supermarket · Lagos Island',
    locationName: 'Lekki Phase 1 East Car Park',
    distanceMarkerMeters: 7760,
    xOffsetMeters: 133.5,
    side: 'LEFT',
    brand: 'BOKUAA',
    category: 'SUPERMARKET',
    items: BOKUAA_CATALOG,
  },
];

export const YOKOYA_SWALLOW_MENU = [
  { id: 'yokoya-amala-abula', name: 'Hot Amala, Gbegiri & Ewedu (Abula + Ogunfe)', price: 1800, icon: '🍲', description: 'Steaming clay-pot Abula with goat meat & bokoto · +80 Hunger, +28 Energy', category: 'MEAL' as const, hunger: 80, energy: 28, fun: 20 },
  { id: 'yokoya-pounded-yam', name: 'Pounded Yam & Egusi Soup (Assorted Beef)', price: 2500, icon: '🥣', description: 'Smooth pounded yam with melon-seed egusi & ponmo · +90 Hunger, +32 Energy', category: 'MEAL' as const, hunger: 90, energy: 32, fun: 24 },
  { id: 'yokoya-eba-efo', name: 'Yellow Eba (Garri) & Efo Riro + Dry Fish', price: 1600, icon: '🍛', description: 'Rich spinach stew with smoked Titus & beef · +72 Hunger, +22 Energy', category: 'MEAL' as const, hunger: 72, energy: 22, fun: 16 },
  { id: 'yokoya-semovita-ogbono', name: 'Semovita & Ogbono Draw Soup (Shaki & Fish)', price: 2200, icon: '🥘', description: 'Hot semo wrap with thick ogbono & assorted meats · +82 Hunger, +28 Energy', category: 'MEAL' as const, hunger: 82, energy: 28, fun: 20 },
  { id: 'yokoya-fufu-oha', name: 'Fresh Fufu & Oha / Afang Special', price: 2100, icon: '🍚', description: 'Soft cassava fufu with eastern leaf soup · +84 Hunger, +26 Energy', category: 'MEAL' as const, hunger: 84, energy: 26, fun: 18 },
  { id: 'yokoya-zobo-water', name: 'Chilled Zobo Drink & Table Water', price: 500, icon: '🥤', description: 'Spiced pineapple-ginger zobo to wash down swallow · +18 Energy, +10 Hygiene', category: 'MEAL' as const, hunger: 10, energy: 18, fun: 12 },
];

export const YOKOYA_BUKKAS: import('../types/game').RoadsideShop[] = [
  {
    id: 'yokoya-1-ikeja',
    name: 'Yokoya Bukka Canteen · Ikeja Along',
    locationName: 'Ikeja Along Car Park (1-Story)',
    distanceMarkerMeters: 1020,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'YOKOYA',
    category: 'BUKKA',
    stories: 1,
    items: YOKOYA_SWALLOW_MENU,
  },
  {
    id: 'yokoya-2-oshodi',
    name: 'Yokoya Bukka Executive · Ilupeju / Oshodi',
    locationName: 'Ilupeju Car Park (2-Story)',
    distanceMarkerMeters: 2225,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'YOKOYA',
    category: 'BUKKA',
    stories: 2,
    items: YOKOYA_SWALLOW_MENU,
  },
  {
    id: 'yokoya-3-surulere',
    name: 'Yokoya Bukka Palace · Yaba / Surulere',
    locationName: 'Tejuosho / Ojuelegba Car Park (2-Story)',
    distanceMarkerMeters: 4205,
    xOffsetMeters: -48.5,
    side: 'RIGHT',
    brand: 'YOKOYA',
    category: 'BUKKA',
    stories: 2,
    items: YOKOYA_SWALLOW_MENU,
  },
  {
    id: 'yokoya-4-vi',
    name: 'Yokoya Bukka Express · Chevron East',
    locationName: 'Chevron / Lekki–Epe East Car Park (1-Story)',
    distanceMarkerMeters: 9110,
    xOffsetMeters: 133.5,
    side: 'LEFT',
    brand: 'YOKOYA',
    category: 'BUKKA',
    stories: 1,
    items: YOKOYA_SWALLOW_MENU,
  },
  {
    id: 'yokoya-5-lekki',
    name: 'Yokoya Bukka Flagship · Lekki Phase 1',
    locationName: 'Admiralty Way Car Park (2-Story)',
    distanceMarkerMeters: 7680,
    xOffsetMeters: 133.5,
    side: 'LEFT',
    brand: 'YOKOYA',
    category: 'BUKKA',
    stories: 2,
    items: YOKOYA_SWALLOW_MENU,
  },
];

export const DEFAULT_ROADSIDE_SHOPS: import('../types/game').RoadsideShop[] = [
  ...BOKUAA_SUPERMARKETS,
  ...YOKOYA_BUKKAS,
  {
    id: 'shop-ikeja',
    name: 'Computer Village Tech Hub',
    locationName: 'Ikeja Service Car Park',
    distanceMarkerMeters: 640,
    xOffsetMeters: -50.5,
    side: 'RIGHT',
    brand: 'ROADSIDE',
    category: 'TECH',
    items: [
      { id: 'item-power-bank', name: '20,000mAh Fast Power Bank', price: 15000, icon: '🔋', description: 'Emergency phone charger during NEPA blackouts (+100% phone charge)', category: 'GEAR' },
      { id: 'item-charger', name: 'Fast Car Phone Charger', price: 2500, icon: '🔌', description: 'Keeps driver phone charged at 100%', category: 'GEAR' },
      { id: 'item-airpods', name: 'Wireless Bluetooth Earpiece', price: 6500, icon: '🎧', description: 'Take calls hands-free while driving', category: 'GEAR' },
      { id: 'item-shades', name: 'Ray-Ban Aviator Shades', price: 4000, icon: '🕶️', description: 'Passenger respect +10%', category: 'GEAR' },
    ],
  },
  {
    id: 'shop-maryland',
    name: 'Maryland Mall Food & Market',
    locationName: 'Purple Maryland Mall Forecourt',
    distanceMarkerMeters: 2708,
    xOffsetMeters: -50.5,
    side: 'RIGHT',
    brand: 'ROADSIDE',
    category: 'FOOD',
    items: [
      { id: 'item-indomie-single-shop', inventoryItemId: 'item-indomie', name: 'Indomie Noodles (1 pc)', price: 350, packQuantity: 1, icon: '🍜', description: 'Single piece · +15 Energy, +12 Hunger', category: 'GROCERY', hunger: 12, energy: 15, fun: 5 },
      { id: 'item-indomie-shop', inventoryItemId: 'item-indomie', name: 'Carton of Noodles (40 pcs)', price: 10000, packQuantity: 40, icon: '📦', description: '40 individual pieces (+15 Energy/pc) · Eat any amount anytime!', category: 'GROCERY', hunger: 12, energy: 15, fun: 5 },
      { id: 'item-eggs-shop', inventoryItemId: 'item-eggs', name: 'Crate of Eggs (30 pcs)', price: 3800, packQuantity: 30, icon: '🥚', description: 'Fresh farm eggs for home stove recipes', category: 'GROCERY', hunger: 18, energy: 10, fun: 5 },
      { id: 'item-rice-maryland', inventoryItemId: 'item-rice', name: 'Long-Grain Rice (2kg)', price: 2600, packQuantity: 2, icon: '🍚', description: 'Dry rice for home stove cooking', category: 'GROCERY' },
      { id: 'item-tomato-maryland', inventoryItemId: 'item-tomato-pepper', name: 'Fresh Tomato & Pepper Mix', price: 900, packQuantity: 2, icon: '🍅', description: 'Tomatoes, tatashe & pepper for stews', category: 'GROCERY' },
      { id: 'item-oil-maryland', inventoryItemId: 'item-seasoning-oil', name: 'Vegetable Oil & Seasoning Pack', price: 850, packQuantity: 2, icon: '🧂', description: 'Oil & spice cubes for home stove', category: 'GROCERY' },
      { id: 'item-meat-maryland', inventoryItemId: 'item-beef-chicken', name: 'Beef & Chicken Cut Pack', price: 2400, packQuantity: 2, icon: '🍖', description: 'Protein cuts for stove recipes', category: 'GROCERY' },
      { id: 'item-energy-drink', name: 'Fearless Energy Drink (Cold)', price: 600, icon: '⚡', description: 'Restores instant focus & stamina', category: 'MEAL' },
    ],
  },
  {
    id: 'shop-anthony',
    name: 'Express Auto Parts & Spares',
    locationName: 'Ladipo / Opebi Car Park',
    distanceMarkerMeters: 1545,
    xOffsetMeters: 50.5,
    side: 'LEFT',
    brand: 'ROADSIDE',
    category: 'AUTO_PARTS',
    items: [
      { id: 'item-boost-canister', name: 'Agbara Nitro Boost Canister', price: 500, icon: '⚡', description: 'Consumable Overtake Boost canister (+1 Boost)', category: 'SPARE_PART' },
      { id: 'item-coolant-shop', name: 'Heavy Radiator Coolant', price: 2800, icon: '❄️', description: 'Cools engine by 40°C', category: 'SPARE_PART' },
      { id: 'item-ac-compressor', name: 'Brand-New AC Compressor (Ladipo)', price: 32000, icon: '🧊', description: 'Genuine Ladipo replacement AC compressor assembly. Restores 100% AC Compressor Health!', category: 'SPARE_PART' },
      { id: 'item-spark-plugs', name: 'Bosch Spark Plugs Set', price: 4500, icon: '⚙️', description: '+15% acceleration boost', category: 'SPARE_PART' },
      { id: 'item-brake-fluid', name: 'DOT 4 Hydraulic Brake Fluid', price: 3200, icon: '🛑', description: 'Restores 100% brake stopping power', category: 'SPARE_PART' },
    ],
  },
  {
    id: 'shop-oshodi',
    name: 'Oshodi Central Market & Bukka',
    locationName: 'Oshodi / Ilupeju Car Park',
    distanceMarkerMeters: 2175,
    xOffsetMeters: -50.5,
    side: 'RIGHT',
    brand: 'ROADSIDE',
    category: 'GROCERY',
    items: [
      { id: 'item-yam-shop', inventoryItemId: 'item-yam', name: 'Tuber of Abuja Yam', price: 2500, icon: '🍠', description: 'Heavy staple food for Boiled Yam & Egg Sauce', category: 'GROCERY' },
      { id: 'item-plantain', inventoryItemId: 'item-plantain', name: 'Bunch of Ripe Plantain (Dodo)', price: 1800, icon: '🍌', description: 'Fry at home with eggs or rice & stew', category: 'GROCERY' },
      { id: 'item-garri-oshodi', inventoryItemId: 'item-garri', name: 'Ijebu Yellow Garri (2kg)', price: 1150, packQuantity: 2, icon: '🥣', description: 'For hot Eba & stew on your stove', category: 'GROCERY' },
      { id: 'item-tomato-oshodi', inventoryItemId: 'item-tomato-pepper', name: 'Fresh Tomato & Pepper Mix', price: 800, packQuantity: 2, icon: '🍅', description: 'Pepper & tomatoes for home stews', category: 'GROCERY' },
      { id: 'item-oil-oshodi', inventoryItemId: 'item-seasoning-oil', name: 'Vegetable Oil & Seasoning Pack', price: 800, packQuantity: 2, icon: '🧂', description: 'Cooking oil & Maggi cubes', category: 'GROCERY' },
      { id: 'item-meat-oshodi', inventoryItemId: 'item-beef-chicken', name: 'Beef & Chicken Cut Pack', price: 2300, packQuantity: 2, icon: '🍖', description: 'Fresh meat pack for stove cooking', category: 'GROCERY' },
      { id: 'item-pure-water', name: 'Bag of Chilled Pure Water (20 sachets)', price: 500, icon: '💧', description: 'Hydration & radiator emergency water', category: 'MEAL' },
    ],
  },
];

export const BOUTIQUE_LOCATION_METERS = 360;

export const LOUNGE_LOCATION_METERS = 435;
export const MUILOX_CLUB_LOCATION = {
  id: 'club-muilox-lekki',
  name: 'Club Muilox VIP Nightclub & Lounge',
  shortLabel: 'Muilox Club',
  district: 'Lekki Toll Gate / Admiralty • Island',
  x: 147.0,
  z: 7435,
  parkX: 133.5,
};

export interface MobileToiletSpot {
  id: string;
  name: string;
  locationName: string;
  distanceMarkerMeters: number;
  x: number;
  side: 'RIGHT' | 'LEFT';
  feeNaira: number;
}

export const MOBILE_TOILET_SPOTS: MobileToiletSpot[] = [
  {
    id: 'wc-oshodi-layby',
    name: 'Oshodi Express Mobile WC',
    locationName: 'Oshodi Outbound Layby',
    distanceMarkerMeters: 155,
    x: -25.4,
    side: 'RIGHT',
    feeNaira: 100,
  },
  {
    id: 'wc-maryland-curb',
    name: 'Maryland Clean-Way Mobile Toilet',
    locationName: 'Maryland Curbside Bay',
    distanceMarkerMeters: 640,
    x: -25.4,
    side: 'RIGHT',
    feeNaira: 100,
  },
  {
    id: 'wc-anthony-flyover',
    name: 'Anthony Flyover Eco-WC',
    locationName: 'Anthony Underbridge Layby',
    distanceMarkerMeters: 1040,
    x: -25.4,
    side: 'RIGHT',
    feeNaira: 100,
  },
  {
    id: 'wc-surulere-stadium',
    name: 'Surulere / Costain Mobile WC',
    locationName: 'Costain Verge',
    distanceMarkerMeters: 2230,
    x: -25.4,
    side: 'RIGHT',
    feeNaira: 100,
  },
];

export const PLAYER_OUTFITS: import('../types/game').PlayerOutfit[] = [
  {
    id: 'lagos_hustler',
    name: 'Danfo Hustler Classic',
    category: 'STREET',
    priceNaira: 0,
    description: 'Signature Lagos yellow & emerald collared shirt, slim dark chinos & sneakers.',
    topColor: '#facc15',
    accentColor: '#15803d',
    pantsColor: '#1e293b',
    shoeColor: '#111827',
    shoeSoleColor: '#f8fafc',
    hairStyle: 'SHORT_FADE',
    hairColor: '#181412',
  },
  {
    id: 'crimson_tailored',
    name: 'VI Crimson Tailored Suit',
    category: 'SUIT',
    priceNaira: 8500,
    description: 'Sharp Victoria Island crimson two-piece blazer & slim trousers with locs.',
    topColor: '#991b1b',
    accentColor: '#f8fafc',
    pantsColor: '#991b1b',
    shoeColor: '#09090b',
    shoeSoleColor: '#27272a',
    hairStyle: 'DREADS',
    hairColor: '#1c1917',
    isBlazer: true,
    hasChain: true,
  },
  {
    id: 'emerald_track',
    name: 'Eko Green Street Track',
    category: 'STREET',
    priceNaira: 6000,
    description: 'Lagos emerald & gold zip athletic jacket, slim track pants & crisp white sneakers.',
    topColor: '#065f46',
    accentColor: '#facc15',
    pantsColor: '#064e3b',
    shoeColor: '#09090b',
    shoeSoleColor: '#ffffff',
    hairStyle: 'SHORT_FADE',
    hairColor: '#18181b',
    hasShades: true,
  },
  {
    id: 'yaba_street',
    name: 'Yaba Tech Hoodie Drip',
    category: 'STREET',
    priceNaira: 4500,
    description: 'Clean charcoal streetwear jacket over white tee, slim black joggers & high-tops.',
    topColor: '#18181b',
    accentColor: '#38bdf8',
    pantsColor: '#0f172a',
    shoeColor: '#111827',
    shoeSoleColor: '#f8fafc',
    hairStyle: 'SHORT_FADE',
    hairColor: '#1c1917',
  },
  {
    id: 'lekki_resort',
    name: 'Lekki Island Resort',
    category: 'RESORT',
    priceNaira: 5500,
    description: 'Breezy ivory resort top, tailored summer shorts, gold chain & crisp loafers.',
    topColor: '#f8fafc',
    accentColor: '#eab308',
    pantsColor: '#f1f5f9',
    shoeColor: '#78350f',
    shoeSoleColor: '#ffffff',
    hairStyle: 'LONG_SLEEK',
    hairColor: '#14110f',
    isShorts: true,
    hasChain: true,
    hasShades: true,
  },
  {
    id: 'ankara_royale',
    name: 'Balogun Ankara Royale',
    category: 'TRADITIONAL',
    priceNaira: 9500,
    description: 'Royal cobalt & gold trimmed Ankara shirt, cream slim chinos & designer fedora.',
    topColor: '#1d4ed8',
    accentColor: '#facc15',
    pantsColor: '#f5f5f4',
    shoeColor: '#451a03',
    shoeSoleColor: '#d6d3d1',
    hairStyle: 'FEDORA',
    hairColor: '#1e293b',
    hasShades: true,
    hasChain: true,
  },
  {
    id: 'eko_agbada',
    name: 'Eko Chief White Agbada',
    category: 'TRADITIONAL',
    priceNaira: 14000,
    description: 'Crisp ivory ceremonial Agbada with gold embroidery & royal Fila cap.',
    topColor: '#fafaf9',
    accentColor: '#eab308',
    pantsColor: '#f5f5f4',
    shoeColor: '#713f12',
    shoeSoleColor: '#292524',
    hairStyle: 'FILA',
    hairColor: '#eab308',
    isRobe: true,
    hasChain: true,
  },
  {
    id: 'midnight_exec',
    name: 'Ikoyi Midnight Blazer',
    category: 'SUIT',
    priceNaira: 12000,
    description: 'Tailored midnight navy blazer, crisp collar, slim trousers & polished boots.',
    topColor: '#0f172a',
    accentColor: '#e11d48',
    pantsColor: '#0f172a',
    shoeColor: '#09090b',
    shoeSoleColor: '#18181b',
    hairStyle: 'DREADS',
    hairColor: '#27272a',
    isBlazer: true,
    hasShades: true,
  },
];

// ==========================================
// 6 LAGOS 3D MOTOR PARKS (SPAWN & TERMINAL HUBS)
// ==========================================
export interface MotorParkLocation {
  id: string;
  name: string;
  shortName: string;
  district: string;
  corridor: 'MAINLAND' | 'ISLAND';
  roadCenterX: number;
  anchorZ: number;
  side: 'RIGHT' | 'LEFT';
  exitDir: 1 | -1;
  nearestStopUid: string;
  signSubtitle: string;
  destinationBanner: string;
  accentColor: string;
}

export const MOTOR_PARK_SPAWN_LOCATIONS: MotorParkLocation[] = [
  {
    id: 'ikeja-central',
    name: 'Ikeja Central Motor Park',
    shortName: 'Ikeja Park',
    district: 'Ikeja / Agege Motor Rd • Mainland North',
    corridor: 'MAINLAND',
    roadCenterX: 0,
    anchorZ: 0,
    side: 'RIGHT',
    exitDir: 1,
    nearestStopUid: 'bustop-00-motor-park-terminal',
    signSubtitle: 'EXIT TO EXPRESSWAY ➔ DRIVE SAFE',
    destinationBanner: 'CMS MARINA • OSHODI • MARYLAND (ENTER WITH CHANGE)',
    accentColor: '#15803d',
  },
  {
    id: 'ojuelegba-park',
    name: 'Ojuelegba / Yaba Motor Park',
    shortName: 'Ojuelegba Park',
    district: 'Ojuelegba / Funsho Williams • Mainland Central',
    corridor: 'MAINLAND',
    roadCenterX: 0,
    anchorZ: 4280,
    side: 'RIGHT',
    exitDir: 1,
    nearestStopUid: 'bustop-18-ojuelegba',
    signSubtitle: 'FUNSHO WILLIAMS EXP ➔ COSTAIN • STADIUM',
    destinationBanner: 'OJUELEGBA • SURULERE • COSTAIN • MILE 2',
    accentColor: '#b45309',
  },
  {
    id: 'mile2-park',
    name: 'Mile 2 Expressway Motor Park',
    shortName: 'Mile 2 Park',
    district: 'Mile 2 / Costain • Mainland South',
    corridor: 'MAINLAND',
    roadCenterX: 0,
    anchorZ: 5115,
    side: 'RIGHT',
    exitDir: -1,
    nearestStopUid: 'bustop-53-mile-2',
    signSubtitle: 'NORTHBOUND EXPRESS ➔ COSTAIN • 3RD MAINLAND',
    destinationBanner: 'MILE 2 • ORILE • OJUELEGBA • OSHODI • ISLAND',
    accentColor: '#0369a1',
  },
  {
    id: 'lekki-phase1-park',
    name: 'Lekki Phase 1 Motor Park',
    shortName: 'Lekki Ph.1 Park',
    district: 'Admiralty Toll Gate • Victoria / Lekki Island',
    corridor: 'ISLAND',
    roadCenterX: 88,
    anchorZ: 7440,
    side: 'RIGHT',
    exitDir: 1,
    nearestStopUid: 'bustop-isl-lekki-toll',
    signSubtitle: 'ADMIRALTY TOLL EXP ➔ IKATE • CHEVRON • AJAH',
    destinationBanner: 'LEKKI TOLL • IKATE • CHEVRON • AJAH BRIDGE',
    accentColor: '#0f766e',
  },
  {
    id: 'ikate-lekki-park',
    name: 'Ikate / Jakande Motor Park',
    shortName: 'Ikate Park',
    district: 'Ikate – Jakande Express • Lekki Island',
    corridor: 'ISLAND',
    roadCenterX: 88,
    anchorZ: 8210,
    side: 'RIGHT',
    exitDir: 1,
    nearestStopUid: 'bustop-isl-jakande',
    signSubtitle: 'LEKKI-EPE EXPRESS ➔ CHEVRON • AJAH • EPE',
    destinationBanner: 'JAKANDE • CHEVRON HUB • AJAH • SANGOTEDO',
    accentColor: '#1d4ed8',
  },
  {
    id: 'sangotedo-epe-park',
    name: 'Sangotedo / Epe Motor Park',
    shortName: 'Epe Gateway Park',
    district: 'Sangotedo – Epe Expressway • Island South',
    corridor: 'ISLAND',
    roadCenterX: 88,
    anchorZ: 11050,
    side: 'LEFT',
    exitDir: -1,
    nearestStopUid: 'bustop-isl-sangotedo',
    signSubtitle: 'NORTHBOUND EXPRESS ➔ LUFASO • AJAH • LEKKI',
    destinationBanner: 'LUFASO PARK • AJAH • CHEVRON • VI / MARINA',
    accentColor: '#047857',
  },
];

export function getMotorParkById(parkId?: string | null): MotorParkLocation {
  if (!parkId) return MOTOR_PARK_SPAWN_LOCATIONS[0];
  return MOTOR_PARK_SPAWN_LOCATIONS.find((p) => p.id === parkId) || MOTOR_PARK_SPAWN_LOCATIONS[0];
}

export function getParkSpawnCoords(park: MotorParkLocation): {
  x: number;
  z: number;
  yaw: number;
  walkX: number;
  walkZ: number;
  walkYaw: number;
} {
  const sideSign = park.side === 'RIGHT' ? -1 : 1;
  const dirSign = park.exitDir;
  const extraIslandOffset = park.corridor === 'ISLAND' ? (park.anchorZ >= 6338 ? 25.5 : 9.5) : 9.8;
  const x = park.roadCenterX + sideSign * (20.4 + extraIslandOffset);
  const z = park.anchorZ + dirSign * -1.0;
  const yaw = dirSign === 1 ? 0 : Math.PI;
  const walkX = park.roadCenterX + sideSign * (18.1 + extraIslandOffset);
  const walkZ = park.anchorZ + dirSign * 0.4;
  const walkBaseYaw = Math.atan2(walkX - x, walkZ - z);
  return {
    x,
    z,
    yaw,
    walkX,
    walkZ,
    walkYaw: walkBaseYaw + Math.PI,
  };
}

export function getBusStopByUid(uid?: string | null): JunctionStop | null {
  if (!uid) return null;
  return DEFAULT_JUNCTIONS.find((j) => j.uid === uid) || null;
}

export interface WorkSpawnBusStop {
  uid: string;
  name: string;
  shortName: string;
  corridor: 'MAINLAND' | 'ISLAND';
  district: string;
  anchorZ: number;
  isCms?: boolean;
}

/**
 * 6 starting work spawn bus stops:
 * - 3 on the Mainland (Ikeja Central, Oshodi, Ojuelegba)
 * - 3 on the Island including CMS & Epe (CMS Marina Cathedral & Terminal, Lekki Phase 1 Toll Gate, Epe Expressway Terminal)
 */
export const WORK_SPAWN_BUS_STOPS: WorkSpawnBusStop[] = [
  {
    uid: 'bustop-00-motor-park-terminal',
    name: 'Ikeja Central Motor Park',
    shortName: 'Ikeja Central',
    corridor: 'MAINLAND',
    district: 'Ikeja / Agege Motor Rd • Mainland North',
    anchorZ: 0,
  },
  {
    uid: 'bustop-10-oshodi',
    name: 'Oshodi Underbridge Terminal',
    shortName: 'Oshodi',
    corridor: 'MAINLAND',
    district: 'Oshodi Interchange • Mainland Central',
    anchorZ: 1900,
  },
  {
    uid: 'bustop-18-ojuelegba',
    name: 'Ojuelegba Underbridge',
    shortName: 'Ojuelegba',
    corridor: 'MAINLAND',
    district: 'Funsho Williams / Surulere • Mainland South',
    anchorZ: 4350,
  },
  {
    uid: 'bustop-20-costain-cms',
    name: 'CMS / Marina Cathedral & Terminal',
    shortName: 'CMS Marina',
    corridor: 'ISLAND',
    district: 'Marina Waterfront & Overpass • Lagos Island',
    anchorZ: 5830,
    isCms: true,
  },
  {
    uid: 'bustop-isl-lekki-toll',
    name: 'Lekki Phase 1 Toll Gate',
    shortName: 'Lekki Toll',
    corridor: 'ISLAND',
    district: 'Admiralty Circle Toll • Victoria / Lekki Island',
    anchorZ: 7560,
  },
  {
    uid: 'bustop-isl-epe',
    name: 'Epe Expressway Terminal',
    shortName: 'Epe Terminal',
    corridor: 'ISLAND',
    district: 'Epe Waterfront Gateway • Island South',
    anchorZ: 11460,
  },
];

export function isAllowedWorkSpawnStopUid(uid?: string | null): boolean {
  if (!uid) return false;
  return WORK_SPAWN_BUS_STOPS.some((s) => s.uid === uid);
}

export function getWorkSpawnStopOrDefault(uid?: string | null): WorkSpawnBusStop {
  if (uid) {
    const found = WORK_SPAWN_BUS_STOPS.find((s) => s.uid === uid);
    if (found) return found;
  }
  return WORK_SPAWN_BUS_STOPS[0];
}

// ==========================================
// LAGOS BLUE LINE ELEVATED RAIL BRIDGE & STATIONS
// ==========================================
export interface BlueLineStation {
  id: string;
  name: string;
  shortName: string;
  stopUid: string;
  stopName: string;
  corridor: 'MAINLAND' | 'ISLAND';
  z: number;
  trackX: number;
  kioskX: number;
  kioskZ: number;
  fareNaira: number;
}

export function getBlueTrainTrackX(z: number): number {
  if (z <= 1940) return -29;
  if (z < 2260) {
    const t = Math.max(0, Math.min(1, (z - 1940) / 320));
    const s = t * t * (3 - 2 * t);
    return -29 + (14.0 - -29) * s;
  }
  // Separated from Third Mainland Bridge (x=44.5..131.5) by a wide open body of lagoon water
  return 14.0;
}

export const BLUE_LINE_STATIONS: BlueLineStation[] = [
  {
    id: 'blue-ikeja',
    name: 'Ikeja Central Blue Line Station',
    shortName: 'Ikeja Rail',
    stopUid: 'bustop-00-motor-park-terminal',
    stopName: 'Ikeja Central Motor Park',
    corridor: 'MAINLAND',
    z: 35,
    trackX: -29,
    kioskX: -29.5,
    kioskZ: 35,
    fareNaira: 500,
  },
  {
    id: 'blue-oshodi',
    name: 'Oshodi Rail Interchange Station',
    shortName: 'Oshodi Rail',
    stopUid: 'bustop-10-oshodi',
    stopName: 'Oshodi Underbridge Terminal',
    corridor: 'MAINLAND',
    z: 1882,
    trackX: -29,
    kioskX: -29.5,
    kioskZ: 1882,
    fareNaira: 500,
  },
  {
    id: 'blue-ojuelegba',
    name: 'Ojuelegba Lagoon Viaduct Station',
    shortName: 'Ojuelegba Rail',
    stopUid: 'bustop-18-ojuelegba',
    stopName: 'Ojuelegba Underbridge',
    corridor: 'MAINLAND',
    z: 4350,
    trackX: 37.5,
    kioskX: 25.5,
    kioskZ: 4326,
    fareNaira: 600,
  },
];

export function getBlueLineStationById(id?: string | null): BlueLineStation | null {
  if (!id) return null;
  return BLUE_LINE_STATIONS.find((s) => s.id === id) || null;
}

// ==========================================
// 10 EYE-FITNESS 3D GYMS ACROSS LAGOS MAP
// ==========================================
export interface EyeFitnessGymSpec {
  id: string;
  name: string;
  shortName: string;
  district: string;
  corridor: 'MAINLAND' | 'ISLAND';
  x: number;
  z: number;
  roadCenterX: number;
  side: 'LEFT' | 'RIGHT';
  accentColor: string;
  membershipFeeNaira: number;
}

export const EYE_FITNESS_GYMS: EyeFitnessGymSpec[] = [
  {
    id: 'eye-gym-ikeja',
    name: 'Eye-Fitness Gym • Ikeja GRA',
    shortName: 'Eye-Fitness Ikeja',
    district: 'Ikeja Along / GRA • Mainland',
    corridor: 'MAINLAND',
    x: 50.0,
    z: 185,
    roadCenterX: 0,
    side: 'LEFT',
    accentColor: '#22d3ee',
    membershipFeeNaira: 500,
  },
  {
    id: 'eye-gym-maryland',
    name: 'Eye-Fitness Gym • Maryland Mall',
    shortName: 'Eye-Fitness Maryland',
    district: 'Maryland / Idiroko • Mainland',
    corridor: 'MAINLAND',
    x: 50.0,
    z: 468,
    roadCenterX: 0,
    side: 'LEFT',
    accentColor: '#38bdf8',
    membershipFeeNaira: 500,
  },
  {
    id: 'eye-gym-anthony',
    name: 'Eye-Fitness Gym • Anthony Village',
    shortName: 'Eye-Fitness Anthony',
    district: 'Anthony / Opebi Link • Mainland',
    corridor: 'MAINLAND',
    x: -50.0,
    z: 975,
    roadCenterX: 0,
    side: 'RIGHT',
    accentColor: '#10b981',
    membershipFeeNaira: 500,
  },
  {
    id: 'eye-gym-ladipo',
    name: 'Eye-Fitness Gym • Palm Grove',
    shortName: 'Eye-Fitness Palm Grove',
    district: 'Mushin / Palm Grove • Mainland',
    corridor: 'MAINLAND',
    x: 50.0,
    z: 1405,
    roadCenterX: 0,
    side: 'LEFT',
    accentColor: '#f59e0b',
    membershipFeeNaira: 500,
  },
  {
    id: 'eye-gym-yaba',
    name: 'Eye-Fitness Gym • Yaba Sabo',
    shortName: 'Eye-Fitness Yaba',
    district: 'Fadeyi / Yaba Tech • Mainland',
    corridor: 'MAINLAND',
    x: -50.0,
    z: 2420,
    roadCenterX: 0,
    side: 'RIGHT',
    accentColor: '#06b6d4',
    membershipFeeNaira: 600,
  },
  {
    id: 'eye-gym-surulere',
    name: 'Eye-Fitness Gym • Surulere Stadium',
    shortName: 'Eye-Fitness Surulere',
    district: 'National Stadium / Costain • Mainland',
    corridor: 'MAINLAND',
    x: -50.0,
    z: 4090,
    roadCenterX: 0,
    side: 'RIGHT',
    accentColor: '#eab308',
    membershipFeeNaira: 600,
  },
  {
    id: 'eye-gym-vi',
    name: 'Eye-Fitness Gym • Victoria Island',
    shortName: 'Eye-Fitness VI',
    district: 'Adeola Odeku / VI • Island',
    corridor: 'ISLAND',
    x: 26.0,
    z: 6440,
    roadCenterX: 88,
    side: 'RIGHT',
    accentColor: '#0ea5e9',
    membershipFeeNaira: 1000,
  },
  {
    id: 'eye-gym-ikoyi',
    name: 'Eye-Fitness Gym • Ikoyi Link',
    shortName: 'Eye-Fitness Ikoyi',
    district: 'Bourdillon / Oniru • Island',
    corridor: 'ISLAND',
    x: 150.0,
    z: 6845,
    roadCenterX: 88,
    side: 'LEFT',
    accentColor: '#a855f7',
    membershipFeeNaira: 1000,
  },
  {
    id: 'eye-gym-lekki',
    name: 'Eye-Fitness Gym • Lekki Phase 1',
    shortName: 'Eye-Fitness Lekki Ph 1',
    district: 'Admiralty Way / Lekki • Island',
    corridor: 'ISLAND',
    x: 26.0,
    z: 7930,
    roadCenterX: 88,
    side: 'RIGHT',
    accentColor: '#ec4899',
    membershipFeeNaira: 1000,
  },
  {
    id: 'eye-gym-chevron',
    name: 'Eye-Fitness Gym • Chevron Ajah',
    shortName: 'Eye-Fitness Chevron',
    district: 'Igbo Efon / Chevron • Island',
    corridor: 'ISLAND',
    x: 150.0,
    z: 8655,
    roadCenterX: 88,
    side: 'LEFT',
    accentColor: '#14b8a6',
    membershipFeeNaira: 1000,
  },
];

export function getEyeFitnessGymById(id?: string | null): EyeFitnessGymSpec | null {
  if (!id) return null;
  return EYE_FITNESS_GYMS.find((g) => g.id === id) || null;
}

export function getBusStopSpawnCoords(stop: JunctionStop): {
  x: number;
  z: number;
  yaw: number;
  walkX: number;
  walkZ: number;
  walkYaw: number;
} {
  if (stop.uid === 'bustop-00-motor-park-terminal') {
    return getParkSpawnCoords(getMotorParkById('ikeja-central'));
  }
  const centerX = stop.xOffsetMeters || 0;
  const effectiveSide =
    !stop.isOffCorridor && stop.distanceMarkerMeters >= 1980
      ? 'RIGHT'
      : stop.side || 'RIGHT';
  // RIGHT (-X) = Southbound (+Z, yaw=0); LEFT (+X) = Northbound (-Z, yaw=PI)
  const sideMult = effectiveSide === 'RIGHT' || effectiveSide === 'BOTH' ? -1 : 1;
  const extraIslandOffset = centerX === 88 ? 8.0 : 9.8;
  const x = centerX + (11.2 + extraIslandOffset) * sideMult;
  const z = stop.distanceMarkerMeters;
  const yaw = sideMult === -1 ? 0 : Math.PI;
  const walkX = centerX + (13.45 + extraIslandOffset) * sideMult;
  const walkZ = z + (sideMult === -1 ? 0.8 : -0.8);
  const walkBaseYaw = Math.atan2(walkX - x, walkZ - z);
  return {
    x,
    z,
    yaw,
    walkX,
    walkZ,
    walkYaw: walkBaseYaw + Math.PI,
  };
}

// ==========================================
// NURTW / MOTOR PARK UNION & ASSOCIATION FARES
// ==========================================
export const NURTW_MAJOR_PARK_UIDS = new Set<string>([
  'bustop-00-motor-park-terminal', // Ikeja Central Motor Park (Bay 02)
  'bustop-10-oshodi',             // Oshodi Underbridge Terminal
  'bustop-55-adeniji-adele',      // Adeniji Adele (Third Mainland Foot)
  'bustop-20-costain-cms',        // CMS Marina Waterfront Terminal
  'bustop-tmb-obalende',          // Obalende (3rd Mainland Exit)
]);

export const NURTW_ENFORCER_STOP_Z_LIST = [580, 1065, 1590, 1900, 2425, 4045, 4350];

export function getDailyNurtwTicketCost(busId: string, stopUid?: string): number {
  if (stopUid === 'bustop-20-costain-cms') {
    return busId === 'KEKE_NAPEP' ? 300 : 400;
  }
  return busId === 'KEKE_NAPEP' ? 300 : 800;
}

export function isIslandLocationStop(
  stop?: import('../types/game').JunctionStop | null
): boolean {
  if (!stop) return false;
  if ((stop.distanceMarkerMeters || 0) >= 5500) return true;
  const uid = stop.uid || '';
  return (
    uid.startsWith('bustop-isl-') ||
    uid.startsWith('bustop-tmb-') ||
    uid === 'bustop-55-adeniji-adele' ||
    uid === 'bustop-20-costain-cms'
  );
}

export function getAssociationStopFare(
  stop: import('../types/game').JunctionStop,
  destStop?: import('../types/game').JunctionStop | null,
  fuelPricePerLitre: number = 950
): number {
  const minFare = fuelPricePerLitre >= 1600 ? 400 : 200;
  const fuelScale = Math.max(0.95, Math.min(1.45, fuelPricePerLitre / 1000));
  const stopId = `${stop.id || ''} ${stop.name || ''}`.toLowerCase();
  const destId = `${destStop?.id || ''} ${destStop?.name || ''}`.toLowerCase();
  const isCmsOrIsland = stopId.includes('cms') || destId.includes('cms') || isIslandLocationStop(stop) || isIslandLocationStop(destStop);
  const isEpe = stopId.includes('epe') || destId.includes('epe');
  const isIkeja = stopId.includes('ikeja') || destId.includes('ikeja');

  // Rare express corridor: Ikeja <-> Epe (~₦9,000 scaled by fuel)
  if (isIkeja && isEpe) {
    return Math.round((9000 * Math.max(0.95, Math.min(1.25, fuelPricePerLitre / 1000))) / 100) * 100;
  }

  // CMS <-> Epe corridor: ₦2,900–₦4,000 scaled by fuel price
  if (isCmsOrIsland && isEpe && (stopId.includes('cms') || destId.includes('cms'))) {
    const fuelT = Math.max(0, Math.min(1, (fuelPricePerLitre - 800) / 1200));
    return Math.round((2900 + fuelT * 1100) / 50) * 50;
  }

  const isIslandRoute = isIslandLocationStop(stop) || isIslandLocationStop(destStop);
  if (isIslandRoute) {
    const islandBase = Math.max(Math.max(600, minFare), Math.min(4000, Math.round(((stop.averageFare || 700) * fuelScale) / 50) * 50));
    if (!destStop) return islandBase;
    const distMeters = Math.abs((destStop.distanceMarkerMeters || 0) - (stop.distanceMarkerMeters || 0));
    const crossBridgeBonus = isIslandLocationStop(stop) !== isIslandLocationStop(destStop) ? 300 : 0;
    const computed = islandBase + Math.round((distMeters * 0.28 + crossBridgeBonus) / 50) * 50;
    return Math.max(Math.max(600, minFare), Math.min(4000, computed));
  }

  const baseFare = Math.max(minFare, Math.min(2500, Math.round(((stop.averageFare || 300) * fuelScale) / 50) * 50));
  if (!destStop) return baseFare;
  const distMeters = Math.abs((destStop.distanceMarkerMeters || 0) - (stop.distanceMarkerMeters || 0));
  if (distMeters >= 2000) return Math.max(minFare, Math.min(2800, Math.round((baseFare + 250) / 50) * 50));
  if (distMeters >= 1000) return Math.max(minFare, Math.min(2500, Math.round((baseFare + 150) / 50) * 50));
  if (distMeters >= 450) return Math.max(minFare, Math.min(2500, Math.round((baseFare + 50) / 50) * 50));
  return Math.max(minFare, Math.min(2500, baseFare));
}

/** Rare ~2% Ikeja->Epe express fare check (never offered on Keke). */
export function isRareIkejaEpeRouteEligible(busId: string, roll01: number = Math.random()): boolean {
  if (busId === 'KEKE_NAPEP') return false;
  return roll01 < 0.02;
}

export function getParkBayLoadingFee(
  stop: import('../types/game').JunctionStop,
  busId: string
): number {
  const stdFare = getAssociationStopFare(stop);
  if (isIslandLocationStop(stop)) {
    return busId === 'KEKE_NAPEP'
      ? Math.max(600, Math.min(1800, stdFare))
      : Math.max(600, Math.min(2500, stdFare));
  }
  return busId === 'KEKE_NAPEP'
    ? Math.max(200, Math.min(400, stdFare))
    : Math.max(300, Math.min(600, stdFare));
}

const FUEL_CADENCE_GAPS = [1, 1, 2, 2, 5, 6, 7];

export function evaluateFuelPricesForDay(
  dayNumber: number,
  stations: import('../types/game').GasStationBay[],
  nextChangeDay?: number,
  savedPrices?: Record<string, number>
): {
  stations: import('../types/game').GasStationBay[];
  nextChangeDay: number;
  changed: boolean;
  isScarcity: boolean;
  avgPrice: number;
} {
  const safeDay = Math.max(1, Math.floor(dayNumber || 1));
  const incomingById = new Map((stations || []).map((st) => [st.id, st]));
  const baselineStations = DEFAULT_GAS_STATIONS.map((def) => {
    const existing = incomingById.get(def.id);
    const saved = savedPrices && typeof savedPrices[def.id] === 'number' ? savedPrices[def.id] : undefined;
    const merged = existing
      ? {
          ...def,
          ...existing,
          xOffsetMeters: def.xOffsetMeters,
          roadCenterX: def.roadCenterX,
          side: def.side,
          district: def.district,
          hasGasRefill: def.hasGasRefill,
          hasSupermarket: def.hasSupermarket,
          hasCarWash: def.hasCarWash,
        }
      : { ...def };
    return saved && saved > 0 ? { ...merged, fuelPricePerLiter: saved } : merged;
  });

  const effectiveNext =
    typeof nextChangeDay === 'number' && Number.isFinite(nextChangeDay) && nextChangeDay >= 1
      ? Math.round(nextChangeDay)
      : safeDay + 2;

  if (safeDay < effectiveNext) {
    const avg = Math.round(
      baselineStations.reduce((sum, st) => sum + st.fuelPricePerLiter, 0) /
        Math.max(1, baselineStations.length)
    );
    return {
      stations: baselineStations,
      nextChangeDay: effectiveNext,
      changed: false,
      isScarcity: avg > NORMAL_MAX_FUEL_PRICE_PER_LITER,
      avgPrice: avg,
    };
  }

  // Trigger a realistic pump price adjustment once every 1, 2, or 5-7 in-game days
  const isScarcity = Math.random() < 0.24;
  const bandMin = isScarcity ? 1450 : MIN_FUEL_PRICE_PER_LITER;
  const bandMax = isScarcity ? SCARCITY_MAX_FUEL_PRICE_PER_LITER : NORMAL_MAX_FUEL_PRICE_PER_LITER;
  const marketAnchor = Math.round((bandMin + Math.random() * (bandMax - bandMin)) / 50) * 50;

  const updatedStations = baselineStations.map((st, idx) => {
    const brandOffset = (idx - 1) * (isScarcity ? 100 : 50);
    const jitter = Math.round(((Math.random() - 0.5) * (isScarcity ? 200 : 100)) / 50) * 50;
    const price = Math.max(
      MIN_FUEL_PRICE_PER_LITER,
      Math.min(SCARCITY_MAX_FUEL_PRICE_PER_LITER, marketAnchor + brandOffset + jitter)
    );
    return {
      ...st,
      fuelPricePerLiter: price,
    };
  });

  const nextGap = FUEL_CADENCE_GAPS[Math.floor(Math.random() * FUEL_CADENCE_GAPS.length)];
  const avgPrice = Math.round(
    updatedStations.reduce((sum, st) => sum + st.fuelPricePerLiter, 0) /
      Math.max(1, updatedStations.length)
  );

  return {
    stations: updatedStations,
    nextChangeDay: safeDay + nextGap,
    changed: true,
    isScarcity,
    avgPrice,
  };
}

export interface LagosWeatherState {
  isRainyDay: boolean;
  isRaining: boolean;
  rainIntensity: number;
  label: 'CLEAR' | 'LIGHT RAIN' | 'TROPICAL DOWNPOUR';
}

export function isRainyDayInMonth(dayNumber: number): boolean {
  const safeDay = Math.max(1, Math.floor(dayNumber || 1));
  const monthIdx = Math.floor((safeDay - 1) / 30);
  const dayOfMonth = ((safeDay - 1) % 30) + 1;
  // Occasional rainy days: 4 to 6 times per 30-day month (within 3-7/month)
  const targetRainDays = 4 + ((monthIdx * 7 + 1) % 3);
  const picked = new Set<number>();
  for (let slot = 0; slot < targetRainDays; slot++) {
    const slotBase = Math.floor((slot * 30) / targetRainDays) + 1;
    const slotSpan = Math.max(2, Math.floor(30 / targetRainDays) - 1);
    const offset = (monthIdx * 13 + slot * 17 + 5) % slotSpan;
    picked.add(Math.min(30, slotBase + offset));
  }
  return picked.has(dayOfMonth);
}

export function getLagosWeather(dayNumber: number, worldMinutes: number): LagosWeatherState {
  const safeDay = Math.max(1, Math.floor(dayNumber || 1));
  if (!isRainyDayInMonth(safeDay)) {
    return { isRainyDay: false, isRaining: false, rainIntensity: 0, label: 'CLEAR' };
  }
  const mins = ((worldMinutes % 1440) + 1440) % 1440;
  const seed = (safeDay * 37 + 11) % 90;
  const windows = [
    { start: 440 + (seed % 50), dur: 70, peak: 0.75 },
    { start: 780 + ((seed * 3) % 70), dur: 85, peak: 1.0 },
    { start: 1120 + ((seed * 5) % 80), dur: 75, peak: 0.85 },
  ];
  let maxIntensity = 0;
  for (const w of windows) {
    if (mins >= w.start && mins <= w.start + w.dur) {
      const t = (mins - w.start) / w.dur;
      const ramp = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
      maxIntensity = Math.max(maxIntensity, w.peak * ramp);
    }
  }
  const isRaining = maxIntensity >= 0.08;
  return {
    isRainyDay: true,
    isRaining,
    rainIntensity: Number(maxIntensity.toFixed(2)),
    label: !isRaining ? 'CLEAR' : maxIntensity >= 0.7 ? 'TROPICAL DOWNPOUR' : 'LIGHT RAIN',
  };
}

// ==========================================
// NIGERIAN ELECTRICITY BANDS (A/B/C/D) & SOLAR SYSTEM
// ==========================================
export const POWER_BAND_CONFIGS: Record<PowerBandId, PowerBandConfig> = {
  A: {
    id: 'A',
    label: 'Band A · Premium Feeder',
    tariffPerUnitNaira: 225,
    dailyHours: 20,
    uptimeProbability: 0.92,
    feederTag: '₦225/kWh · 20h+ Daily',
    description: 'High-tariff Ikeja/Eko DisCo Band A feeder. Very reliable grid light (20+ hrs/day), highest unit cost.',
  },
  B: {
    id: 'B',
    label: 'Band B · Commercial Corridor',
    tariffPerUnitNaira: 115,
    dailyHours: 16,
    uptimeProbability: 0.7,
    feederTag: '₦115/kWh · ~16h Daily',
    description: 'Balanced Band B line. Good daily power windows with moderate tariff rates.',
  },
  C: {
    id: 'C',
    label: 'Band C · Mainland Standard',
    tariffPerUnitNaira: 75,
    dailyHours: 12,
    uptimeProbability: 0.5,
    feederTag: '₦75/kWh · ~12h Daily',
    description: 'Default residential Band C. Frequent afternoon & midnight NEPA blackouts unless you have Solar.',
  },
  D: {
    id: 'D',
    label: 'Band D · Economy / Rural',
    tariffPerUnitNaira: 50,
    dailyHours: 8,
    uptimeProbability: 0.32,
    feederTag: '₦50/kWh · ~8h Daily',
    description: 'Cheapest tariff per unit, but frequent long blackouts! Pair with SolarFirst to stay 24/7 bright for peanuts.',
  },
};

export interface SolarPackageSpec {
  id: 'sf-1500' | 'sf-3500' | 'sf-5000';
  name: string;
  capacityLabel: string;
  priceNaira: number;
  dailyCapacityUnits: number;
  billReductionPercent: number;
  supportsEvCharging: boolean;
  evChargeRateLabel: string;
  warrantyLabel: string;
  badge: string;
}

export const SOLAR_PACKAGE_SPECS: SolarPackageSpec[] = [
  {
    id: 'sf-1500',
    name: 'Tier 1 · Starter Inverter & 2 Panels',
    capacityLabel: '22 units/day',
    priceNaira: 450000,
    dailyCapacityUnits: 22,
    billReductionPercent: 80,
    supportsEvCharging: true,
    evChargeRateLabel: 'Home Lights, Fan & Fast Phone Charge (Zero Fuel)',
    warrantyLabel: '2-Yr Inverter + 10-Yr Panel Warranty',
    badge: 'TIER 1 · LIGHTS & FAN',
  },
  {
    id: 'sf-3500',
    name: 'Tier 2 · 5kVA Lithium Home Solar',
    capacityLabel: '60 units/day',
    priceNaira: 1400000,
    dailyCapacityUnits: 60,
    billReductionPercent: 95,
    supportsEvCharging: true,
    evChargeRateLabel: 'Full Home AC, 24/7 Power & Fast EV Solar (+75%)',
    warrantyLabel: '5-Yr Lithium + 15-Yr Panel Warranty',
    badge: 'TIER 2 · FULL HOME + AC',
  },
  {
    id: 'sf-5000',
    name: 'Tier 3 · 10kVA Commercial Hybrid Solar',
    capacityLabel: 'Unlimited',
    priceNaira: 3500000,
    dailyCapacityUnits: 999,
    billReductionPercent: 100,
    supportsEvCharging: true,
    evChargeRateLabel: 'Powers Home + Owned Shops 24/7 + ₦500 Neighbor Charge Tips',
    warrantyLabel: '10-Yr Lithium Bank + Zero Blackouts Home & Business',
    badge: 'TIER 3 · HOME + SHOPS 24/7',
  },
];

export const POWER_BANK_PRICE = 15000;
export const GENERATOR_SERVICE_COST = 12000;

export const MAX_SOLAR_BATTERIES = 12;

export interface SolarBatterySpec {
  id: SolarBatteryChemistry;
  name: string;
  shortName: string;
  pricePerUnitNaira: number;
  kwhPerBattery: number;
  dailyCapacityBoostUnits: number;
  colorHex: string;
  badge: string;
  description: string;
}

export const SOLAR_BATTERY_SPECS: Record<SolarBatteryChemistry, SolarBatterySpec> = {
  CHEAP_LEAD_ACID: {
    id: 'CHEAP_LEAD_ACID',
    name: 'Tubular Lead-Acid 200Ah Battery',
    shortName: 'Tubular Lead-Acid (Budget)',
    pricePerUnitNaira: 145_000,
    kwhPerBattery: 2.4,
    dailyCapacityBoostUnits: 4.5,
    colorHex: '#2563eb',
    badge: 'CHEAPER · 1–6 UNITS',
    description: 'Affordable Lagos deep-cycle tubular inverter battery. Stack 1 to 6 inside your house wired to your wall MPPT!',
  },
  LITHIUM: {
    id: 'LITHIUM',
    name: 'LiFePO4 Smart Lithium 5.12kWh Rack',
    shortName: 'LiFePO4 Lithium (Pro)',
    pricePerUnitNaira: 420_000,
    kwhPerBattery: 5.12,
    dailyCapacityBoostUnits: 10.5,
    colorHex: '#10b981',
    badge: 'HIGH POWER · 1–6 UNITS',
    description: 'High-density wall-rack Lithium Iron Phosphate battery. Over 2x storage per unit, ultra-fast MPPT recharge & EV ready.',
  },
};

export interface GraphicsQualityPresetConfig {
  id: GraphicsQualityPreset;
  label: string;
  phoneTier: string;
  targetFps: number;
  maxPixelRatio: number;
  shadowsEnabled: boolean;
  drawDistanceMeters: number;
  description: string;
}

export const GRAPHICS_QUALITY_PRESETS: Record<GraphicsQualityPreset, GraphicsQualityPresetConfig> = {
  LOW_24FPS: {
    id: 'LOW_24FPS',
    label: '24 FPS · Ultra Light',
    phoneTier: 'Budget / Older Device',
    targetFps: 24,
    maxPixelRatio: 0.42,
    shadowsEnabled: false,
    drawDistanceMeters: 75,
    description: 'Ultra-light mode: low resolution, short fogged draw distance, no rain/headlight FX, zero lag.',
  },
  MEDIUM_30FPS: {
    id: 'MEDIUM_30FPS',
    label: '30 FPS · Balanced',
    phoneTier: 'Mid-Range Phone',
    targetFps: 30,
    maxPixelRatio: 1.05,
    shadowsEnabled: false,
    drawDistanceMeters: 210,
    description: 'Smooth 30 FPS standard setting for everyday Lagos mobile play.',
  },
  HIGH_45FPS: {
    id: 'HIGH_45FPS',
    label: '45 FPS · Crisp',
    phoneTier: 'Upper Mid / Flagship Phone',
    targetFps: 45,
    maxPixelRatio: 1.25,
    shadowsEnabled: false,
    drawDistanceMeters: 260,
    description: 'Sharper resolution & longer road visibility for strong phones.',
  },
  ULTRA_60FPS: {
    id: 'ULTRA_60FPS',
    label: '60 FPS · Ultra',
    phoneTier: 'Gaming Phone / Desktop',
    targetFps: 60,
    maxPixelRatio: 1.5,
    shadowsEnabled: true,
    drawDistanceMeters: 340,
    description: 'Full 60 FPS, crisp retina scaling, shadows & maximum draw distance.',
  },
};

export const PORTABLE_SOLAR_GEN_PRICE = 18000;
export const RIKANO_SERVICE_INTERVAL_DAYS = 60; // 2 months (2 x 30 game days)
export const RIKANO_250_SERVICE_COST = 85_000;
export const RIKANO_400_SERVICE_COST = 140_000;

export type HomeGeneratorModelId = 'BETTER_PASS' | 'SOUNDPROOF_5KVA' | 'RIKANO_250KVA';

export interface RikanoTankOptionSpec {
  capacityLiters: 200 | 300 | 600;
  priceNaira: number;
  label: string;
  badge: string;
}

export const RIKANO_HOME_250_TANK_OPTIONS: RikanoTankOptionSpec[] = [
  { capacityLiters: 200, priceNaira: 3_000_000, label: '200 Litre Diesel Tank', badge: 'STANDARD ₦3.0M' },
  { capacityLiters: 300, priceNaira: 3_350_000, label: '300 Litre Extended Tank', badge: 'EXTENDED ₦3.35M' },
  { capacityLiters: 600, priceNaira: 3_900_000, label: '600 Litre Long-Haul Drum', badge: 'MAX RESERVE ₦3.9M' },
];

export const RIKANO_BUSINESS_400_TANK_OPTIONS: RikanoTankOptionSpec[] = [
  { capacityLiters: 200, priceNaira: 4_800_000, label: '200 Litre Diesel Tank', badge: 'STANDARD ₦4.8M' },
  { capacityLiters: 300, priceNaira: 5_200_000, label: '300 Litre Extended Tank', badge: 'EXTENDED ₦5.2M' },
  { capacityLiters: 600, priceNaira: 5_850_000, label: '600 Litre Industrial Drum', badge: 'CONTINUOUS ₦5.85M' },
];

export const RIKANO_BUSINESS_400_SPEC = {
  id: 'RIKANO_400KVA' as const,
  name: 'Rikano Lister 400 kVA Industrial Diesel Gen',
  shortName: 'Rikano 400kVA',
  kvaRating: 400,
  fuelType: 'DIESEL' as const,
  basePriceNaira: 4_800_000,
  litersPerGameHour: 3.4,
  serviceIntervalDays: RIKANO_SERVICE_INTERVAL_DAYS,
  serviceCostNaira: RIKANO_400_SERVICE_COST,
  tankOptions: RIKANO_BUSINESS_400_TANK_OPTIONS,
  badge: '400 kVA BUSINESS DIESEL',
  description:
    'Heavy-duty 400 kVA Rikano Lister diesel powerhouse for your offices, stores, factories & dealership. Runs zero-blackout operations (+18% commercial uptime bonus); requires service every 2 months (60 days).',
};

export interface HomeGeneratorSpec {
  id: HomeGeneratorModelId;
  name: string;
  shortName: string;
  kvaRating: number;
  fuelType: 'PETROL' | 'DIESEL';
  priceNaira: number;
  tankCapacityLiters: number;
  litersPerGameHour: number;
  supportsEvCharging: boolean;
  serviceIntervalDays?: number;
  serviceCostNaira?: number;
  tankOptions?: RikanoTankOptionSpec[];
  badge: string;
  description: string;
}

export const HOME_GENERATOR_MODELS: Record<HomeGeneratorModelId, HomeGeneratorSpec> = {
  BETTER_PASS: {
    id: 'BETTER_PASS',
    name: '"I-Better-Pass-My-Neighbor" 2.5 kVA Gen',
    shortName: '2.5 kVA Petrol Gen',
    kvaRating: 2.5,
    fuelType: 'PETROL',
    priceNaira: 45_000,
    tankCapacityLiters: 12,
    litersPerGameHour: 0.65,
    supportsEvCharging: false,
    serviceCostNaira: GENERATOR_SERVICE_COST,
    badge: 'BUDGET BACKUP',
    description: 'Compact 12L (3.2 gal) petrol generator. Runs room lights, fan, TV & fridge when NEPA cuts power. Refill anytime with a petrol Jerrycan!',
  },
  SOUNDPROOF_5KVA: {
    id: 'SOUNDPROOF_5KVA',
    name: 'Elepaq / Sumec 6.5 kVA Silent Power Gen',
    shortName: '6.5 kVA Silent Gen',
    kvaRating: 6.5,
    fuelType: 'PETROL',
    priceNaira: 135_000,
    tankCapacityLiters: 25,
    litersPerGameHour: 1.05,
    supportsEvCharging: true,
    serviceCostNaira: GENERATOR_SERVICE_COST,
    badge: 'FULL FLAT + EV READY',
    description: 'Whisper-quiet 25L (6.6 gal) petrol generator. Powers entire duplex, AC, kitchen & home EV charger during NEPA blackouts.',
  },
  RIKANO_250KVA: {
    id: 'RIKANO_250KVA',
    name: 'Rikano Lister 250 kVA Diesel Generator',
    shortName: 'Rikano 250kVA Diesel',
    kvaRating: 250,
    fuelType: 'DIESEL',
    priceNaira: 3_000_000,
    tankCapacityLiters: 200,
    litersPerGameHour: 2.2,
    supportsEvCharging: true,
    serviceIntervalDays: RIKANO_SERVICE_INTERVAL_DAYS,
    serviceCostNaira: RIKANO_250_SERVICE_COST,
    tankOptions: RIKANO_HOME_250_TANK_OPTIONS,
    badge: '250 kVA LISTER DIESEL · 2-MO SVC',
    description:
      'Industrial 250 kVA Rikano Lister diesel generator (₦3.0M base). Choose 200L, 300L, or 600L diesel tank; requires servicing every 2 months (60 days). Refuel via the Pump app!',
  },
};

export function getHomeGeneratorPrice(
  modelId: HomeGeneratorModelId,
  tankLiters?: 200 | 300 | 600
): number {
  if (modelId === 'RIKANO_250KVA') {
    const opt = RIKANO_HOME_250_TANK_OPTIONS.find((t) => t.capacityLiters === tankLiters);
    return opt ? opt.priceNaira : RIKANO_HOME_250_TANK_OPTIONS[0].priceNaira;
  }
  return HOME_GENERATOR_MODELS[modelId]?.priceNaira ?? HOME_GENERATOR_MODELS.BETTER_PASS.priceNaira;
}

export function getBusinessRikanoPrice(tankLiters: 200 | 300 | 600): number {
  const opt = RIKANO_BUSINESS_400_TANK_OPTIONS.find((t) => t.capacityLiters === tankLiters);
  return opt ? opt.priceNaira : RIKANO_BUSINESS_400_TANK_OPTIONS[0].priceNaira;
}

export function getGeneratorServiceCost(modelId?: HomeGeneratorModelId | 'RIKANO_400KVA' | null): number {
  if (modelId === 'RIKANO_400KVA') return RIKANO_400_SERVICE_COST;
  if (modelId === 'RIKANO_250KVA') return RIKANO_250_SERVICE_COST;
  return GENERATOR_SERVICE_COST;
}

export function computeRikanoServiceStatus(currentDay: number, lastServiceDay?: number): {
  daysSinceService: number;
  daysUntilService: number;
  isDue: boolean;
} {
  const safeDay = Math.max(1, Math.floor(currentDay || 1));
  const last = Math.max(1, Math.floor(lastServiceDay || safeDay));
  const daysSince = Math.max(0, safeDay - last);
  const daysUntil = Math.max(0, RIKANO_SERVICE_INTERVAL_DAYS - daysSince);
  return {
    daysSinceService: daysSince,
    daysUntilService: daysUntil,
    isDue: daysSince >= RIKANO_SERVICE_INTERVAL_DAYS,
  };
}

export const BASE_HOME_DAILY_UNITS_BY_TIER = [4.0, 9.5, 16.0, 22.0, 28.0, 32.0] as const;

export function getDistrictNepaBand(locationName?: string | null): PowerBandId {
  const loc = (locationName || '').toLowerCase();
  if (
    loc.includes('ikoyi') ||
    loc.includes('banana island') ||
    loc.includes('bourdillon') ||
    loc.includes('victoria island') ||
    loc.includes('vi') ||
    loc.includes('eko atlantic') ||
    loc.includes('lekki phase 1') ||
    loc.includes('oniru')
  ) {
    return 'A';
  }
  if (
    loc.includes('ikeja') ||
    loc.includes('alausa') ||
    loc.includes('allen') ||
    loc.includes('opebi') ||
    loc.includes('lekki') ||
    loc.includes('chevron') ||
    loc.includes('ajah') ||
    loc.includes('surulere') ||
    loc.includes('yaba') ||
    loc.includes('marina') ||
    loc.includes('apapa')
  ) {
    return 'B';
  }
  if (
    loc.includes('mushin') ||
    loc.includes('palmgrove') ||
    loc.includes('idi-oro') ||
    loc.includes('oshodi') ||
    loc.includes('agege') ||
    loc.includes('ketu') ||
    loc.includes('mile 12') ||
    loc.includes('fadeyi') ||
    loc.includes('bariga') ||
    loc.includes('shomolu') ||
    loc.includes('orile')
  ) {
    return 'D';
  }
  return 'C';
}

export function isNepaGridOnlineAtTime(dayNumber: number, worldMinutes: number, band: PowerBandId): boolean {
  const cfg = POWER_BAND_CONFIGS[band] || POWER_BAND_CONFIGS.C;
  const safeDay = Math.max(1, Math.floor(dayNumber || 1));
  const safeHour = Math.floor(((((worldMinutes || 480) % 1440) + 1440) % 1440) / 60);
  const hash = Math.abs(Math.sin(safeDay * 17.3 + Math.floor(safeHour) * 31.7 + band.charCodeAt(0) * 7.1) * 10000) % 1;
  return hash < cfg.uptimeProbability;
}

export function isDistrictGridOnlineAtTime(dayNumber: number, worldMinutes: number, locationName?: string | null): boolean {
  const band = getDistrictNepaBand(locationName);
  return isNepaGridOnlineAtTime(dayNumber, worldMinutes, band);
}

export function computeDistrictBusinessUptime(dayNumber: number, locationName?: string | null): number {
  const band = getDistrictNepaBand(locationName);
  let onlineHours = 0;
  for (let h = 8; h <= 21; h++) {
    if (isNepaGridOnlineAtTime(dayNumber, h * 60, band)) {
      onlineHours += 1;
    }
  }
  const ratio = onlineHours / 14;
  return Math.max(0.2, Math.min(1, Number(ratio.toFixed(2))));
}

export function getSolarTierFromPackageId(pkgId?: string | null): 0 | 1 | 2 | 3 {
  if (pkgId === 'sf-5000') return 3;
  if (pkgId === 'sf-3500') return 2;
  if (pkgId === 'sf-1500') return 1;
  return 0;
}

export interface HomePaintChoice {
  id: string;
  label: string;
  hex: string;
}

// 10 House Paint Options: 2 color slots (Main Wall & Accent Trim) with 5 choices each
export const HOME_WALL_PAINT_CHOICES: HomePaintChoice[] = [
  { id: 'gallery_white', label: 'Gallery White', hex: '#f1f5f9' },
  { id: 'warm_cream', label: 'Warm Cream', hex: '#f5ebd6' },
  { id: 'coastal_mint', label: 'Coastal Mint', hex: '#cde8dc' },
  { id: 'lekki_sky', label: 'Lekki Sky', hex: '#cfe4f7' },
  { id: 'terracotta', label: 'Terracotta', hex: '#e8bfa8' },
];

export const HOME_TRIM_PAINT_CHOICES: HomePaintChoice[] = [
  { id: 'charcoal_slate', label: 'Charcoal Slate', hex: '#334155' },
  { id: 'royal_navy', label: 'Royal Navy', hex: '#1e3a8a' },
  { id: 'forest_emerald', label: 'Forest Green', hex: '#065f46' },
  { id: 'mahogany_wood', label: 'Mahogany', hex: '#5c2d16' },
  { id: 'oba_gold', label: 'Oba Gold', hex: '#b45309' },
];

export function formatBackupDuration(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0m';
  if (hours >= 96) return '96h+';
  const totalMins = Math.max(1, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getSolarGenerationKwAtTime(solarPackageId?: string | null, worldMinutes: number = 720): number {
  const tier = getSolarTierFromPackageId(solarPackageId);
  if (tier === 0) return 0;
  const wrapped = ((worldMinutes % 1440) + 1440) % 1440;
  const hour = wrapped / 60;
  if (hour < 6.5 || hour > 18.5) return 0;
  const sunCurve = Math.sin(((hour - 6.5) / 12) * Math.PI);
  const peakKw = tier === 3 ? 6.5 : tier === 2 ? 3.5 : 1.5;
  return Number((Math.max(0, sunCurve) * peakKw).toFixed(2));
}

export function computeHomePowerSummary(params: {
  band?: PowerBandId | null;
  homeTierIndex?: number;
  ownedFurniture?: string[];
  ownedVehicles?: string[];
  solarPackageId?: string | null;
  solarBatteryType?: SolarBatteryChemistry | null;
  solarBatteryCount?: number | null;
  solarBatteryPercent?: number | null;
  solarInverterOn?: boolean;
  homeAppliances?: { fansOn?: boolean; tvOn?: boolean; acOn?: boolean; lightsOn?: boolean; electronicsOn?: boolean } | null;
  dayNumber?: number;
  worldMinutes?: number;
  nepaBillDue?: number;
  nepaUnpaidMonths?: number;
  nepaDisconnected?: boolean;
  nepaReconnectFeeDue?: number;
  hasGenerator?: boolean;
  generatorModel?: HomeGeneratorModelId | null;
  generatorFuelLiters?: number;
  generatorFuelCapacityLiters?: number;
  generatorHealth?: number;
  generatorOn?: boolean;
  generatorLastServiceDay?: number;
  hasHackedPcRig?: boolean;
}): HomePowerSummary {
  const band: PowerBandId =
    params.band === 'A' || params.band === 'B' || params.band === 'C' || params.band === 'D' ? params.band : 'C';
  const bandConfig = POWER_BAND_CONFIGS[band];
  const tierIdx = Math.max(0, Math.min(BASE_HOME_DAILY_UNITS_BY_TIER.length - 1, Math.floor(params.homeTierIndex || 0)));
  const baseHomeUnits = BASE_HOME_DAILY_UNITS_BY_TIER[tierIdx];

  const appState = params.homeAppliances || {};
  const fansOn = appState.fansOn !== false;
  const tvOn = appState.tvOn !== false;
  const acOn = appState.acOn !== false;
  const lightsOn = appState.lightsOn !== false;
  const electronicsOn = appState.electronicsOn !== false;

  const ownedSet = new Set(params.ownedFurniture || []);
  const applianceUnits = HOME_FURNITURE_CATALOG.reduce((sum, item) => {
    if (!ownedSet.has(item.id)) return sum;
    if (item.id === 'standing_fan' && !fansOn) return sum;
    if ((item.id === 'tv_stand_console' || item.id === 'gaming_console') && !tvOn) return sum;
    if (item.id === 'split_ac' && !acOn) return sum;
    if (item.id === 'nightstand_lamp' && !lightsOn) return sum;
    if (
      (item.id === 'mini_fridge_cooker' ||
        item.id === 'chest_freezer' ||
        item.id === 'microwave_kettle' ||
        item.id === 'sound_system' ||
        item.id === 'washing_machine' ||
        item.id === 'desktop_pc_setup' ||
        item.id === 'water_dispenser' ||
        item.id === 'air_purifier' ||
        item.id === 'espresso_coffee_bar' ||
        item.id === 'home_cctv_hub' ||
        item.id === 'smart_massage_chair' ||
        item.id === 'air_fryer_blender') &&
      !electronicsOn
    ) {
      return sum;
    }
    return sum + (item.wattageUnits || 0);
  }, 0);

  const evCount = (params.ownedVehicles || []).filter((id) => isElectricVehicleId(id)).length;
  const evChargingUnits = evCount * 5.0;
  const hackedRigUnits = params.hasHackedPcRig && electronicsOn ? 16.0 : 0;

  const totalDailyUnits = Number((baseHomeUnits + applianceUnits + evChargingUnits + hackedRigUnits).toFixed(1));
  const monthlyUnits = Math.round(totalDailyUnits * 15);
  const rawMonthlyCostNaira = Math.round((monthlyUnits * bandConfig.tariffPerUnitNaira) / 50) * 50;

  // Instantaneous active home load in kW (reflects switched-ON lights, fans, TV, AC, electronics, Hacked Rig, and room tier)
  const baseLoadKw = (lightsOn ? 0.08 : 0.03) + tierIdx * 0.09;
  const applianceLoadKw = applianceUnits * 0.12 + (ownedSet.has('split_ac') && acOn ? 0.95 : 0);
  const evStandbyKw = evCount * 0.25;
  const hackedRigKw = params.hasHackedPcRig && electronicsOn ? 1.45 : 0;
  const activeLoadKw = Math.max(0.08, Number((baseLoadKw + applianceLoadKw + evStandbyKw + hackedRigKw).toFixed(2)));

  const solarPkg = SOLAR_PACKAGE_SPECS.find((p) => p.id === params.solarPackageId) || null;
  const solarTier = getSolarTierFromPackageId(solarPkg?.id);
  const solarBatteryType: SolarBatteryChemistry =
    params.solarBatteryType === 'LITHIUM' ? 'LITHIUM' : 'CHEAP_LEAD_ACID';
  const rawBatCount = typeof params.solarBatteryCount === 'number' && Number.isFinite(params.solarBatteryCount)
    ? Math.max(0, Math.min(MAX_SOLAR_BATTERIES, Math.round(params.solarBatteryCount)))
    : solarPkg
      ? 1
      : 0;
  const solarBatteryCount = solarPkg ? Math.max(1, rawBatCount) : rawBatCount;
  const batterySpec = SOLAR_BATTERY_SPECS[solarBatteryType];
  const batteryCapacityKwh = Number((solarBatteryCount * batterySpec.kwhPerBattery).toFixed(2));
  const hasMppt = Boolean(solarPkg) || solarBatteryCount > 0;

  const solarBatteryPercent =
    typeof params.solarBatteryPercent === 'number' && Number.isFinite(params.solarBatteryPercent)
      ? Math.max(0, Math.min(100, Number(params.solarBatteryPercent.toFixed(1))))
      : solarPkg || solarBatteryCount > 0
        ? 100
        : 0;
  const batteryStoredKwh = Number(((solarBatteryPercent / 100) * batteryCapacityKwh).toFixed(2));
  const batteryRuntimeHours =
    batteryStoredKwh <= 0.01 ? 0 : Number((batteryStoredKwh / Math.max(0.08, activeLoadKw)).toFixed(2));

  const worldMinsNow = params.worldMinutes ?? 480;
  const solarGenerationKw = getSolarGenerationKwAtTime(solarPkg?.id, worldMinsNow);

  let solarCoveragePercent = 0;
  if (solarPkg) {
    const effectiveDailySolarCap =
      solarPkg.dailyCapacityUnits + solarBatteryCount * batterySpec.dailyCapacityBoostUnits;
    const capFraction = Math.min(1, effectiveDailySolarCap / Math.max(1, totalDailyUnits));
    const maxRed = solarBatteryType === 'LITHIUM' && solarBatteryCount >= 3 ? 100 : solarPkg.billReductionPercent;
    solarCoveragePercent = Math.min(100, Math.round(maxRed * capFraction));
  }

  const effectiveMonthlyBillNaira = solarPkg
    ? Math.max(0, Math.round((rawMonthlyCostNaira * (1 - solarCoveragePercent / 100)) / 50) * 50)
    : rawMonthlyCostNaira;

  const gridOnlineNow = isNepaGridOnlineAtTime(params.dayNumber || 1, worldMinsNow, band);
  const solarInverterOn = Boolean(solarPkg) && params.solarInverterOn !== false;
  const hasSolarChargeOrSun = batteryStoredKwh > 0.02 || solarGenerationKw >= activeLoadKw;
  const solarPoweredNow = Boolean(solarPkg) && solarInverterOn && hasSolarChargeOrSun;
  const nepaUnpaidMonths = Math.max(
    0,
    Math.round(
      typeof params.nepaUnpaidMonths === 'number' && Number.isFinite(params.nepaUnpaidMonths)
        ? params.nepaUnpaidMonths
        : (params.nepaBillDue || 0) > 0
          ? 1
          : 0
    )
  );
  const nepaLineCut = Boolean(params.nepaDisconnected) || nepaUnpaidMonths >= NEPA_DISCONNECT_MONTHS;
  const nepaReconnectFeeDue = nepaLineCut
    ? Math.max(NEPA_RECONNECT_FEE_NGN, Math.round(params.nepaReconnectFeeDue || NEPA_RECONNECT_FEE_NGN))
    : 0;
  const nepaDisconnected = !solarPoweredNow && nepaLineCut;

  const hasGenerator = Boolean(params.hasGenerator);
  const resolvedGenModel: HomeGeneratorModelId =
    params.generatorModel === 'RIKANO_250KVA'
      ? 'RIKANO_250KVA'
      : params.generatorModel === 'SOUNDPROOF_5KVA'
        ? 'SOUNDPROOF_5KVA'
        : 'BETTER_PASS';
  const genModelSpec = HOME_GENERATOR_MODELS[resolvedGenModel];
  const generatorFuelCapacityLiters = Math.max(
    genModelSpec.tankCapacityLiters,
    Number(params.generatorFuelCapacityLiters || genModelSpec.tankCapacityLiters)
  );
  const generatorFuelLiters = Math.max(0, Number(params.generatorFuelLiters || 0));
  const generatorHealth =
    typeof params.generatorHealth === 'number' && Number.isFinite(params.generatorHealth)
      ? Math.max(0, Math.min(100, Math.round(params.generatorHealth)))
      : 100;
  const rikanoServiceInfo =
    resolvedGenModel === 'RIKANO_250KVA'
      ? computeRikanoServiceStatus(params.dayNumber || 1, params.generatorLastServiceDay ?? (params.dayNumber || 1))
      : { daysSinceService: 0, daysUntilService: 60, isDue: false };
  const generatorOn = hasGenerator && params.generatorOn !== false;
  const generatorPoweredNow =
    !solarPoweredNow && (!gridOnlineNow || nepaDisconnected) && generatorOn && generatorFuelLiters > 0.05 && generatorHealth > 10;
  const effectivePowerOn = solarPoweredNow || (gridOnlineNow && !nepaDisconnected) || generatorPoweredNow;

  const batLabel = solarBatteryCount > 0 ? ` · ${solarBatteryCount}x ${solarBatteryType === 'LITHIUM' ? 'LiFePO4' : 'Lead-Acid'}` : '';
  const solarBatteryDepleted = Boolean(solarPkg) && solarInverterOn && !hasSolarChargeOrSun;
  const powerSourceLabel = solarPoweredNow
    ? gridOnlineNow
      ? `☀️ Solar + Band ${band} Hybrid (${Math.round(solarBatteryPercent)}%)`
      : `☀️ Solar Backup (${Math.round(solarBatteryPercent)}% · ~${formatBackupDuration(batteryRuntimeHours)})`
    : generatorPoweredNow
      ? resolvedGenModel === 'RIKANO_250KVA'
        ? `🛢️ Rikano 250kVA (${generatorFuelLiters.toFixed(0)}/${generatorFuelCapacityLiters}L · ${generatorHealth}%${rikanoServiceInfo.isDue ? ' · SVC DUE' : ''})`
        : `🔌 Gen ON (${generatorFuelLiters.toFixed(1)}L · ${generatorHealth}%)`
      : nepaDisconnected
        ? `🔌 NEPA Cut (Pay Bill + ₦${nepaReconnectFeeDue.toLocaleString()} Reconnect)`
        : gridOnlineNow
          ? `⚡ Band ${band} Grid ON`
          : solarBatteryDepleted
            ? `🪫 Battery 0% (Needs Sun/Grid${batLabel})`
            : Boolean(solarPkg) && !solarInverterOn
              ? `🔋 Solar Inverter OFF (Tap MPPT)`
              : hasGenerator && generatorHealth <= 10
                ? `🛠️ Gen Faulty (${generatorHealth}% — Service Required!)`
                : hasGenerator && generatorFuelLiters <= 0.05
                  ? resolvedGenModel === 'RIKANO_250KVA'
                    ? `⛽ Rikano Empty (Order Diesel on Pump!)`
                    : `⛽ Gen Empty (Pour Jerrycan / Pump!)`
                  : `🌑 NEPA Blackout (Band ${band})`;

  return {
    band,
    bandConfig,
    baseHomeUnits,
    applianceUnits: Number(applianceUnits.toFixed(1)),
    evChargingUnits,
    totalDailyUnits,
    monthlyUnits,
    rawMonthlyCostNaira,
    solarPackageId: solarPkg ? solarPkg.id : null,
    solarBatteryType,
    solarBatteryCount,
    batteryCapacityKwh,
    hasMppt,
    solarCoveragePercent,
    effectiveMonthlyBillNaira,
    gridOnlineNow,
    solarInverterOn,
    solarPoweredNow,
    generatorPoweredNow,
    hasGenerator,
    generatorModel: resolvedGenModel,
    generatorFuelType: genModelSpec.fuelType,
    generatorOn,
    generatorFuelLiters,
    generatorFuelCapacityLiters,
    generatorHealth,
    generatorServiceDue: rikanoServiceInfo.isDue,
    generatorDaysUntilService: rikanoServiceInfo.daysUntilService,
    effectivePowerOn,
    canEvHomeSolarCharge: Boolean(solarPoweredNow && solarPkg?.supportsEvCharging) || gridOnlineNow || (generatorPoweredNow && genModelSpec.supportsEvCharging),
    powerSourceLabel,
    solarTier,
    powersOwnedBusinesses: (solarPoweredNow && solarTier >= 3) || (generatorPoweredNow && resolvedGenModel === 'RIKANO_250KVA'),
    activeLoadKw,
    batteryStoredKwh,
    batteryRuntimeHours,
    solarGenerationKw,
    solarBatteryPercent,
    nepaDisconnected: nepaLineCut,
    nepaUnpaidMonths,
    nepaReconnectFeeDue,
  };
}

export const NEPA_DISCONNECT_MONTHS = 2;
export const NEPA_RECONNECT_FEE_NGN = 5000;
const NEPA_CYCLE_DAYS = 30;

/**
 * Evaluates monthly NEPA billing cycles:
 * - While paid (nepaBillDue === 0), issues a new month's bill once dayNumber >= nextNepaDueDay.
 * - While unpaid (nepaBillDue > 0), stacks another month's bill every 30 days after nextNepaDueDay.
 * - Once unpaid months reach NEPA_DISCONNECT_MONTHS (2), cuts grid power and applies the ₦5,000 reconnect fee.
 */
export function evaluateNepaBillingCycle(params: {
  nepaBillDue: number;
  nextNepaDueDay: number;
  nepaUnpaidMonths?: number;
  nepaDisconnected?: boolean;
  nepaReconnectFeeDue?: number;
  monthlyBillNaira: number;
  dayNumber: number;
}): {
  nepaBillDue: number;
  nextNepaDueDay: number;
  nepaUnpaidMonths: number;
  nepaDisconnected: boolean;
  nepaReconnectFeeDue: number;
  monthsAdded: number;
  justDisconnected: boolean;
} {
  const safeMonthly = Math.max(0, Math.round(params.monthlyBillNaira || 0));
  const safeDay = Math.max(1, Math.floor(params.dayNumber || 1));
  let nepaBillDue = Math.max(0, Math.round(params.nepaBillDue || 0));
  let nextNepaDueDay = Math.max(1, Math.floor(params.nextNepaDueDay || 1));
  let nepaUnpaidMonths = Math.max(
    0,
    Math.round(
      typeof params.nepaUnpaidMonths === 'number' && Number.isFinite(params.nepaUnpaidMonths)
        ? params.nepaUnpaidMonths
        : nepaBillDue > 0
          ? 1
          : 0
    )
  );
  const wasDisconnected = Boolean(params.nepaDisconnected);
  let nepaDisconnected = wasDisconnected;
  let nepaReconnectFeeDue = wasDisconnected
    ? Math.max(NEPA_RECONNECT_FEE_NGN, Math.round(params.nepaReconnectFeeDue || NEPA_RECONNECT_FEE_NGN))
    : 0;

  let monthsAdded = 0;

  // Guard against zero-bill solar homes accruing unpaid disconnect months
  if (safeMonthly <= 0 && nepaBillDue <= 0) {
    return {
      nepaBillDue: 0,
      nextNepaDueDay,
      nepaUnpaidMonths: 0,
      nepaDisconnected,
      nepaReconnectFeeDue,
      monthsAdded: 0,
      justDisconnected: false,
    };
  }

  let guard = 0;
  if (nepaBillDue <= 0) {
    if (safeDay >= nextNepaDueDay && safeMonthly > 0) {
      nepaBillDue = safeMonthly;
      nepaUnpaidMonths = 1;
      monthsAdded = 1;
      // Anchor nextNepaDueDay to the day Month 1 was issued so Month 2 hits 30 days later
      nextNepaDueDay = Math.min(safeDay, nextNepaDueDay);
    }
  }

  while (nepaBillDue > 0 && safeDay >= nextNepaDueDay + NEPA_CYCLE_DAYS && guard < 24) {
    nextNepaDueDay += NEPA_CYCLE_DAYS;
    if (safeMonthly > 0) {
      nepaBillDue += safeMonthly;
    }
    nepaUnpaidMonths += 1;
    monthsAdded += 1;
    guard += 1;
  }

  if (nepaUnpaidMonths >= NEPA_DISCONNECT_MONTHS && nepaBillDue > 0) {
    nepaDisconnected = true;
    nepaReconnectFeeDue = NEPA_RECONNECT_FEE_NGN;
  }

  return {
    nepaBillDue,
    nextNepaDueDay,
    nepaUnpaidMonths,
    nepaDisconnected,
    nepaReconnectFeeDue,
    monthsAdded,
    justDisconnected: !wasDisconnected && nepaDisconnected,
  };
}

export function simulateSolarBatteryStep(params: {
  elapsedMinutes: number;
  startWorldMinutes: number;
  dayNumber: number;
  band?: PowerBandId | null;
  homeTierIndex?: number;
  ownedFurniture?: string[];
  ownedVehicles?: string[];
  solarPackageId?: string | null;
  solarBatteryType?: SolarBatteryChemistry | null;
  solarBatteryCount?: number | null;
  solarBatteryPercent?: number | null;
  solarInverterOn?: boolean;
  homeAppliances?: { fansOn?: boolean; tvOn?: boolean; acOn?: boolean; lightsOn?: boolean; electronicsOn?: boolean } | null;
  nepaBillDue?: number;
  nepaUnpaidMonths?: number;
  nepaDisconnected?: boolean;
  nepaReconnectFeeDue?: number;
  hasHackedPcRig?: boolean;
}): { nextSolarBatteryPercent: number; ranOutDuringStep: boolean } {
  const pkg = SOLAR_PACKAGE_SPECS.find((p) => p.id === params.solarPackageId) || null;
  if (!pkg || params.elapsedMinutes <= 0) {
    return {
      nextSolarBatteryPercent: Math.max(0, Math.min(100, Math.round(params.solarBatteryPercent ?? 100))),
      ranOutDuringStep: false,
    };
  }
  const summary = computeHomePowerSummary(params);
  const capKwh = Math.max(0.5, summary.batteryCapacityKwh);
  let storedKwh = Math.max(0, Math.min(capKwh, ((params.solarBatteryPercent ?? 100) / 100) * capKwh));
  const startedAboveZero = storedKwh > 0.02;
  const activeLoadKw = summary.activeLoadKw ?? 0.35;
  const inverterOn = params.solarInverterOn !== false;
  const band = summary.band;
  const gridChargeRateKw = summary.solarTier >= 2 ? 1.8 : 0.85;

  let remaining = Math.min(2880, Math.max(0, params.elapsedMinutes));
  let curMin = params.startWorldMinutes;
  let curDay = Math.max(1, params.dayNumber || 1);

  const gridLineCut = Boolean(params.nepaDisconnected) || (params.nepaUnpaidMonths ?? 0) >= NEPA_DISCONNECT_MONTHS;

  while (remaining > 0) {
    const stepMin = Math.min(30, remaining);
    const dtHours = stepMin / 60;
    const gridOn = isNepaGridOnlineAtTime(curDay, curMin, band) && !gridLineCut;
    const solarGenKw = getSolarGenerationKwAtTime(pkg.id, curMin);

    if (gridOn) {
      // NEPA Grid covers home load and recharges battery bank via MPPT/hybrid inverter
      const chargeKw = gridChargeRateKw + solarGenKw * 0.75;
      storedKwh = Math.min(capKwh, storedKwh + chargeKw * dtHours);
    } else if (inverterOn) {
      // Grid is OFF: battery charges if solar > load, or drains based on (activeLoadKw - solarGenKw)
      const netKw = solarGenKw - activeLoadKw;
      storedKwh = Math.max(0, Math.min(capKwh, storedKwh + netKw * dtHours));
    } else if (solarGenKw > 0) {
      // Inverter switched off during daytime: solar panels trickle-charge battery
      storedKwh = Math.min(capKwh, storedKwh + solarGenKw * dtHours);
    }

    remaining -= stepMin;
    curMin += stepMin;
    if (curMin >= 1440) {
      curMin -= 1440;
      curDay += 1;
    }
  }

  const nextPct = Math.max(0, Math.min(100, Math.round((storedKwh / capKwh) * 100)));
  const ranOutDuringStep = startedAboveZero && nextPct === 0 && inverterOn;
  return { nextSolarBatteryPercent: nextPct, ranOutDuringStep };
}



