import { useState, useEffect, useCallback } from 'react';
import {
  HouseTierId,
  BusModelId,
  BusUpgrades,
  SaveSlotId,
  DrivingControlMode,
  JerrycanSlot,
} from '../types/game';

export interface SaveData {
  walletNaira: number;
  bankBalanceNaira: number;
  koloBalanceNaira: number;
  hasKolo: boolean;
  ajoContributionsNaira: number;
  streetCred: number;
  boostCanisters: number;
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
  rentDue?: number;
  nextNepaDueDay?: number;
  nextRentDueDay?: number;
}

export const MONTHLY_BILL_CYCLE_DAYS = 30;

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

export const DEFAULT_UPGRADES: BusUpgrades = {
  dualRadiatorFan: false,
  heavyBullBar: false,
  roofMegaSpeakers: false,
  musicalHorn: false,
  offroadSuspension: false,
  customUnderglow: false,
};

export const DEFAULT_SAVE: SaveData = {
  walletNaira: 5000,
  bankBalanceNaira: 0,
  koloBalanceNaira: 0,
  hasKolo: false,
  ajoContributionsNaira: 0,
  streetCred: 0,
  boostCanisters: 2,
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
  rentDue: 10000,
  nextNepaDueDay: 1,
  nextRentDueDay: 1,
};

const SLOTS_KEY = 'danfo_express_slots_v2';
const LEGACY_SAVE_KEY = 'danfo_express_save_v1';

export type SaveSlotsMap = Record<SaveSlotId, SaveData | null>;

function normalizeSave(raw: any): SaveData {
  const parsed = raw || {};
  const hasDeposited = Boolean(parsed.hasDepositedToBank);
  let bankBalance =
    typeof parsed.bankBalanceNaira === 'number' && !isNaN(parsed.bankBalanceNaira)
      ? Math.max(0, Math.round(parsed.bankBalanceNaira))
      : 0;

  // Clear stale ₦250,000 test bank balance from earlier builds until the player deposits real cash
  if (bankBalance === 250000 && !hasDeposited) {
    bankBalance = 0;
  }

  return {
    ...DEFAULT_SAVE,
    ...parsed,
    walletNaira:
      typeof parsed.walletNaira === 'number' && !isNaN(parsed.walletNaira)
        ? Math.max(0, Math.round(parsed.walletNaira))
        : DEFAULT_SAVE.walletNaira,
    bankBalanceNaira: bankBalance,
    hasDepositedToBank: hasDeposited,
    koloBalanceNaira:
      typeof parsed.koloBalanceNaira === 'number' && !isNaN(parsed.koloBalanceNaira)
        ? Math.max(0, Math.round(parsed.koloBalanceNaira))
        : DEFAULT_SAVE.koloBalanceNaira,
    streetCred:
      typeof parsed.streetCred === 'number' && !isNaN(parsed.streetCred)
        ? Math.max(0, Math.round(parsed.streetCred))
        : DEFAULT_SAVE.streetCred,
    boostCanisters:
      typeof parsed.boostCanisters === 'number' && !isNaN(parsed.boostCanisters)
        ? Math.max(0, Math.round(parsed.boostCanisters))
        : DEFAULT_SAVE.boostCanisters,
    ownedVehicles:
      Array.isArray(parsed.ownedVehicles) && parsed.ownedVehicles.length > 0
        ? parsed.ownedVehicles
        : DEFAULT_SAVE.ownedVehicles,
    unlockedHouses:
      Array.isArray(parsed.unlockedHouses) && parsed.unlockedHouses.length > 0
        ? parsed.unlockedHouses
        : DEFAULT_SAVE.unlockedHouses,
    homeTierIndex:
      typeof parsed.homeTierIndex === 'number' && !isNaN(parsed.homeTierIndex)
        ? Math.max(0, Math.min(3, Math.round(parsed.homeTierIndex)))
        : 0,
    ownedFurniture: Array.isArray(parsed.ownedFurniture)
      ? parsed.ownedFurniture.filter((id: unknown): id is string => typeof id === 'string')
      : [],
    busColorHex: parsed.busColorHex || DEFAULT_SAVE.busColorHex,
    busStripeColorHex: parsed.busStripeColorHex || DEFAULT_SAVE.busStripeColorHex,
    busUpgrades: { ...DEFAULT_UPGRADES, ...(parsed.busUpgrades || {}) },
    drivingControlMode: 'BUTTONS',
    totalShiftsCompleted:
      typeof parsed.totalShiftsCompleted === 'number' ? parsed.totalShiftsCompleted : 0,
    dayNumber:
      typeof parsed.dayNumber === 'number' && parsed.dayNumber >= 1 ? Math.round(parsed.dayNumber) : 1,
    needsEndOfDayDeposit: Boolean(parsed.needsEndOfDayDeposit),
    lastPlayedAt: parsed.lastPlayedAt || new Date().toISOString(),
    worldMinutes:
      typeof parsed.worldMinutes === 'number' && !isNaN(parsed.worldMinutes)
        ? Math.floor(((parsed.worldMinutes % 1440) + 1440) % 1440)
        : DEFAULT_SAVE.worldMinutes,
    busDurability:
      typeof parsed.busDurability === 'number' && !isNaN(parsed.busDurability)
        ? Math.max(0, Math.min(100, Math.round(parsed.busDurability)))
        : 100,
    needs: { ...DEFAULT_SAVE.needs, ...(parsed.needs || {}) },
    danfoOfferUnlocked: Boolean(parsed.danfoOfferUnlocked),
    danfoDealAccepted: Boolean(parsed.danfoDealAccepted),
    danfoLoanBalanceNaira:
      typeof parsed.danfoLoanBalanceNaira === 'number' && !isNaN(parsed.danfoLoanBalanceNaira)
        ? Math.max(0, Math.round(parsed.danfoLoanBalanceNaira))
        : 0,
    danfoWeeklyInstallmentNaira:
      typeof parsed.danfoWeeklyInstallmentNaira === 'number' && parsed.danfoWeeklyInstallmentNaira > 0
        ? Math.round(parsed.danfoWeeklyInstallmentNaira)
        : 50000,
    danfoNextPaymentDay:
      typeof parsed.danfoNextPaymentDay === 'number' && !isNaN(parsed.danfoNextPaymentDay)
        ? Math.max(0, Math.round(parsed.danfoNextPaymentDay))
        : 0,
    danfoWeeksPaid:
      typeof parsed.danfoWeeksPaid === 'number' && !isNaN(parsed.danfoWeeksPaid)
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
      ? parsed.jerrycans.slice(0, 2).map((j: any, idx: number) => ({
          id: typeof j?.id === 'string' ? j.id : `jerrycan-${idx + 1}`,
          label: typeof j?.label === 'string' ? j.label : `10L Jerrycan #${idx + 1}`,
          capacityLiters: typeof j?.capacityLiters === 'number' && j.capacityLiters > 0 ? j.capacityLiters : 10,
          filledLiters:
            typeof j?.filledLiters === 'number' && !isNaN(j.filledLiters)
              ? Math.max(0, Math.min(j?.capacityLiters || 10, Number(j.filledLiters.toFixed(1))))
              : 0,
          source: j?.source === 'BLACK_MARKET' ? 'BLACK_MARKET' : 'STATION',
        }))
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
      typeof parsed.nepaBillDue === 'number' && !isNaN(parsed.nepaBillDue)
        ? Math.max(0, Math.round(parsed.nepaBillDue))
        : DEFAULT_SAVE.nepaBillDue,
    rentDue:
      typeof parsed.rentDue === 'number' && !isNaN(parsed.rentDue)
        ? Math.max(0, Math.round(parsed.rentDue))
        : DEFAULT_SAVE.rentDue,
    nextNepaDueDay:
      typeof parsed.nextNepaDueDay === 'number' && !isNaN(parsed.nextNepaDueDay)
        ? Math.max(1, Math.round(parsed.nextNepaDueDay))
        : 1,
    nextRentDueDay:
      typeof parsed.nextRentDueDay === 'number' && !isNaN(parsed.nextRentDueDay)
        ? Math.max(1, Math.round(parsed.nextRentDueDay))
        : 1,
  };
}

function readInitialSlots(): SaveSlotsMap {
  try {
    const rawSlots = localStorage.getItem(SLOTS_KEY);
    if (rawSlots) {
      const parsed = JSON.parse(rawSlots) || {};
      return {
        1: parsed[1] || parsed['1'] ? normalizeSave(parsed[1] || parsed['1']) : null,
        2: parsed[2] || parsed['2'] ? normalizeSave(parsed[2] || parsed['2']) : null,
        3: parsed[3] || parsed['3'] ? normalizeSave(parsed[3] || parsed['3']) : null,
      };
    }

    // Migrate legacy single-slot save if the player had an existing profile
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (legacyParsed && legacyParsed.playerName && legacyParsed.playerName !== 'Driver') {
        const migrated: SaveSlotsMap = {
          1: normalizeSave(legacyParsed),
          2: null,
          3: null,
        };
        localStorage.setItem(SLOTS_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch (e) {
    console.error('Failed to read save slots', e);
  }
  return { 1: null, 2: null, 3: null };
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

export function useGameSave() {
  const [slots, setSlots] = useState<SaveSlotsMap>(() => readInitialSlots());
  const [activeSlotId, setActiveSlotId] = useState<SaveSlotId | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
    } catch (e) {
      console.error('Failed to persist save slots', e);
    }
  }, [slots]);

  const saveData: SaveData = (activeSlotId && slots[activeSlotId]) || DEFAULT_SAVE;

  const updateSave = useCallback(
    (updates: Partial<SaveData>) => {
      if (!activeSlotId) return;
      setSlots((prev) => {
        const current = prev[activeSlotId] || DEFAULT_SAVE;
        return {
          ...prev,
          [activeSlotId]: normalizeSave({
            ...current,
            ...updates,
            lastPlayedAt: new Date().toISOString(),
          }),
        };
      });
    },
    [activeSlotId]
  );

  const loadSlot = useCallback(
    (slotId: SaveSlotId): SaveData | null => {
      const target = slots[slotId];
      if (!target) return null;
      const normalized = normalizeSave(target);
      setActiveSlotId(slotId);
      setSlots((prev) => ({
        ...prev,
        [slotId]: { ...normalized, lastPlayedAt: new Date().toISOString() },
      }));
      return normalized;
    },
    [slots]
  );

  const startNewSlot = useCallback(
    (slotId: SaveSlotId, payload: NewGameSlotPayload): SaveData => {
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
        rentDue: 10000,
        nextNepaDueDay: 1,
        nextRentDueDay: 1,
        lastPlayedAt: new Date().toISOString(),
      });

      setSlots((prev) => ({
        ...prev,
        [slotId]: freshSave,
      }));
      setActiveSlotId(slotId);
      return freshSave;
    },
    []
  );

  const deleteSlot = useCallback(
    (slotId: SaveSlotId) => {
      setSlots((prev) => ({
        ...prev,
        [slotId]: null,
      }));
      if (activeSlotId === slotId) {
        setActiveSlotId(null);
      }
    },
    [activeSlotId]
  );

  const exitToSlotMenu = useCallback(() => {
    setActiveSlotId(null);
  }, []);

  const wipeSave = useCallback(() => {
    if (!activeSlotId) return;
    setSlots((prev) => ({
      ...prev,
      [activeSlotId]: null,
    }));
    setActiveSlotId(null);
  }, [activeSlotId]);

  return {
    slots,
    activeSlotId,
    saveData,
    updateSave,
    loadSlot,
    startNewSlot,
    deleteSlot,
    exitToSlotMenu,
    wipeSave,
  };
}
