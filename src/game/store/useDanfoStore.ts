import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { GearPosition, DoorState, CameraViewMode } from '../../types/game';

const memoryStorage = new Map<string, string>();
const pendingStorageTimers = new Map<string, number>();

function flushPendingStorage(name?: string) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (name) {
      const timer = pendingStorageTimers.get(name);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        pendingStorageTimers.delete(name);
      }
      const val = memoryStorage.get(name);
      if (val !== undefined) {
        window.localStorage.setItem(name, val);
      }
      return;
    }
    pendingStorageTimers.forEach((timer, key) => {
      window.clearTimeout(timer);
      const val = memoryStorage.get(key);
      if (val !== undefined) {
        window.localStorage.setItem(key, val);
      }
    });
    pendingStorageTimers.clear();
  } catch {}
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => flushPendingStorage());
  window.addEventListener('pagehide', () => flushPendingStorage());
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushPendingStorage();
      }
    });
  }
}

const safeStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(name)
        : memoryStorage.get(name) ?? null;
    } catch {
      return memoryStorage.get(name) ?? null;
    }
  },
  setItem: (name: string, value: string) => {
    memoryStorage.set(name, value);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const prevTimer = pendingStorageTimers.get(name);
        if (prevTimer !== undefined) {
          window.clearTimeout(prevTimer);
        }
        const timer = window.setTimeout(() => {
          pendingStorageTimers.delete(name);
          try {
            window.localStorage.setItem(name, value);
          } catch {}
        }, 1000);
        pendingStorageTimers.set(name, timer);
      }
    } catch {}
  },
  removeItem: (name: string) => {
    memoryStorage.delete(name);
    const prevTimer = pendingStorageTimers.get(name);
    if (prevTimer !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(prevTimer);
      pendingStorageTimers.delete(name);
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(name);
      }
    } catch {}
  },
};
import {
  TundaPost,
  TundaPostCategory,
  TundaPostStatus,
  TundaComment,
} from '../tundaFeed';
import type { MapPinCategory } from '../worldMapData';

export interface ActiveGpsRoute {
  id: string;
  uid?: string;
  name: string;
  district: string;
  category: MapPinCategory;
  x: number;
  z: number;
  estimatedFare?: number;
}

export interface PushTundaPostInput {
  eventKey?: string;
  category: TundaPostCategory;
  statusBadge?: TundaPostStatus;
  location: string;
  timeLabel?: string;
  title: string;
  content: string;
  comments: TundaComment[];
  baseLikes?: number;
}

export interface DanfoStoreState {
  // Persisted Economy & Progression
  walletNaira: number;
  bankBalanceNaira: number;
  streetCred: number;
  boostCanisters: number;

  // TundeHeadbutt Dynamic Street News Feed
  tundaPosts: TundaPost[];
  tundaLiked: Record<string, boolean>;
  tundaLikesCount: Record<string, number>;
  tundaCooldowns: Record<string, number>;
  tundaUnreadCount: number;

  // Real-time Vehicle Telemetry (High-frequency updates from Three.js loop)
  speedKmH: number;
  gear: GearPosition;
  fuelPercent: number;
  engineHeat: number;
  comfortMeter: number;
  distanceTraveledMeters: number;
  playerX: number;
  playerZ: number;
  playerHeadingYaw: number;
  vehicleX: number;
  vehicleZ: number;
  vehicleHeadingYaw: number;
  vehicleId: string;
  isPlayerOnFoot: boolean;
  passengersCount: number;
  currentStreetName: string;
  capacity: number;
  isEngineRunning: boolean;
  doorState: DoorState;
  doorLocked: boolean;
  isBoosting: boolean;
  activeCameraMode: CameraViewMode;
  toastMessage: { text: string; amount?: number; timestamp: number } | null;
  activeGpsTarget: ActiveGpsRoute | null;

  // Actions
  buyBoostCanisters: (count?: number, pricePerCanister?: number) => boolean;
  useBoostCanister: () => boolean;
  addWalletNaira: (amount: number) => void;
  deductWalletNaira: (amount: number) => boolean;
  setSpeedKmH: (speed: number) => void;
  setGear: (gear: GearPosition) => void;
  setFuelPercent: (fuel: number) => void;
  setEngineRunning: (running: boolean) => void;
  setDoorState: (door: DoorState) => void;
  setDoorLocked: (locked: boolean) => void;
  setIsBoosting: (boosting: boolean) => void;
  setCameraMode: (mode: CameraViewMode) => void;
  showToast: (text: string, amount?: number) => void;
  setActiveGpsTarget: (target: ActiveGpsRoute | null) => void;
  clearActiveGpsTarget: () => void;
  pushTundaPost: (input: PushTundaPostInput, cooldownMs?: number) => boolean;
  toggleTundaLike: (postId: string, fallbackBaseLikes: number) => void;
  clearTundaUnread: () => void;
  updateTelemetry: (data: {
    speedKmH?: number;
    fuelPercent?: number;
    engineHeat?: number;
    comfortMeter?: number;
    distanceTraveledMeters?: number;
    playerX?: number;
    playerZ?: number;
    playerHeadingYaw?: number;
    vehicleX?: number;
    vehicleZ?: number;
    vehicleHeadingYaw?: number;
    vehicleId?: string;
    isPlayerOnFoot?: boolean;
    passengersCount?: number;
    currentStreetName?: string;
  }) => void;
}

export const useDanfoStore = create<DanfoStoreState>()(
  persist(
    (set, get) => ({
      walletNaira: 5000,
      bankBalanceNaira: 0,
      streetCred: 0,
      boostCanisters: 2,

      tundaPosts: [],
      tundaLiked: {},
      tundaLikesCount: {},
      tundaCooldowns: {},
      tundaUnreadCount: 0,

      speedKmH: 0,
      gear: 'D',
      fuelPercent: 100,
      engineHeat: 20,
      comfortMeter: 100,
      distanceTraveledMeters: 0,
      playerX: 0,
      playerZ: 0,
      playerHeadingYaw: 0,
      vehicleX: 0,
      vehicleZ: 0,
      vehicleHeadingYaw: 0,
      vehicleId: 'KEKE_NAPEP',
      isPlayerOnFoot: false,
      passengersCount: 0,
      currentStreetName: 'Oshodi Motor Park',
      capacity: 14,
      isEngineRunning: true,
      doorState: 'CLOSED',
      doorLocked: true,
      isBoosting: false,
      activeCameraMode: 'THIRD_PERSON',
      toastMessage: null,
      activeGpsTarget: null,

      buyBoostCanisters: (count = 1, pricePerCanister = 500) => {
        const totalCost = count * pricePerCanister;
        const currentWallet = get().walletNaira;
        if (currentWallet >= totalCost) {
          set((state) => ({
            walletNaira: state.walletNaira - totalCost,
            boostCanisters: state.boostCanisters + count,
          }));
          return true;
        }
        return false;
      },

      useBoostCanister: () => {
        const currentBoosts = get().boostCanisters;
        if (currentBoosts > 0) {
          set((state) => ({
            boostCanisters: Math.max(0, state.boostCanisters - 1),
            isBoosting: true,
          }));
          return true;
        }
        return false;
      },

      addWalletNaira: (amount: number) => {
        set((state) => ({ walletNaira: state.walletNaira + amount }));
      },

      deductWalletNaira: (amount: number) => {
        const currentWallet = get().walletNaira;
        if (currentWallet >= amount) {
          set((state) => ({ walletNaira: state.walletNaira - amount }));
          return true;
        }
        return false;
      },

      setSpeedKmH: (speedKmH: number) => set({ speedKmH }),
      setGear: (gear: GearPosition) => set({ gear }),
      setFuelPercent: (fuelPercent: number) => set({ fuelPercent }),
      setEngineRunning: (isEngineRunning: boolean) => set({ isEngineRunning }),
      setDoorState: (doorState: DoorState) => set({ doorState }),
      setDoorLocked: (doorLocked: boolean) => set({ doorLocked }),
      setIsBoosting: (isBoosting: boolean) => set({ isBoosting }),
      setCameraMode: (activeCameraMode: CameraViewMode) => set({ activeCameraMode }),

      showToast: (text: string, amount?: number) => {
        set({ toastMessage: { text, amount, timestamp: Date.now() } });
      },

      setActiveGpsTarget: (activeGpsTarget) => {
        set({ activeGpsTarget });
      },

      clearActiveGpsTarget: () => {
        set({ activeGpsTarget: null });
      },

      pushTundaPost: (input, cooldownMs = 45000) => {
        const now = Date.now();
        const state = get();
        if (input.eventKey) {
          const lastFired = state.tundaCooldowns[input.eventKey] || 0;
          if (now - lastFired < cooldownMs) {
            return false;
          }
        }
        const id = `dyn-${now}-${Math.random().toString(36).slice(2, 6)}`;
        const baseLikes = input.baseLikes ?? (840 + Math.floor(Math.random() * 1800));
        const newPost: TundaPost = {
          id,
          eventKey: input.eventKey,
          category: input.category,
          statusBadge: input.statusBadge ?? 'BREAKING • LIVE',
          location: input.location,
          timeLabel: input.timeLabel ?? 'Just now',
          title: input.title,
          content: input.content,
          comments: input.comments,
          baseLikes,
          isDynamic: true,
          createdAt: now,
        };
        set((curr) => ({
          tundaPosts: [newPost, ...curr.tundaPosts].slice(0, 14),
          tundaLikesCount: { ...curr.tundaLikesCount, [id]: baseLikes },
          tundaCooldowns: input.eventKey
            ? { ...curr.tundaCooldowns, [input.eventKey]: now }
            : curr.tundaCooldowns,
          tundaUnreadCount: Math.min(9, curr.tundaUnreadCount + 1),
        }));
        return true;
      },

      toggleTundaLike: (postId: string, fallbackBaseLikes: number) => {
        set((state) => {
          const wasLiked = !!state.tundaLiked[postId];
          const currentCount = state.tundaLikesCount[postId] ?? fallbackBaseLikes;
          return {
            tundaLiked: { ...state.tundaLiked, [postId]: !wasLiked },
            tundaLikesCount: {
              ...state.tundaLikesCount,
              [postId]: Math.max(0, currentCount + (wasLiked ? -1 : 1)),
            },
          };
        });
      },

      clearTundaUnread: () => set({ tundaUnreadCount: 0 }),

      updateTelemetry: (data) => {
        set((state) => ({
          ...state,
          ...(data.speedKmH !== undefined ? { speedKmH: data.speedKmH } : {}),
          ...(data.fuelPercent !== undefined ? { fuelPercent: data.fuelPercent } : {}),
          ...(data.engineHeat !== undefined ? { engineHeat: data.engineHeat } : {}),
          ...(data.comfortMeter !== undefined ? { comfortMeter: data.comfortMeter } : {}),
          ...(data.distanceTraveledMeters !== undefined ? { distanceTraveledMeters: data.distanceTraveledMeters } : {}),
          ...(data.playerX !== undefined ? { playerX: data.playerX } : {}),
          ...(data.playerZ !== undefined ? { playerZ: data.playerZ } : {}),
          ...(data.playerHeadingYaw !== undefined ? { playerHeadingYaw: data.playerHeadingYaw } : {}),
          ...(data.vehicleX !== undefined ? { vehicleX: data.vehicleX } : {}),
          ...(data.vehicleZ !== undefined ? { vehicleZ: data.vehicleZ } : {}),
          ...(data.vehicleHeadingYaw !== undefined ? { vehicleHeadingYaw: data.vehicleHeadingYaw } : {}),
          ...(data.vehicleId !== undefined ? { vehicleId: data.vehicleId } : {}),
          ...(data.isPlayerOnFoot !== undefined ? { isPlayerOnFoot: data.isPlayerOnFoot } : {}),
          ...(data.passengersCount !== undefined ? { passengersCount: data.passengersCount } : {}),
          ...(data.currentStreetName !== undefined ? { currentStreetName: data.currentStreetName } : {}),
        }));
      },
    }),
    {
      name: 'danfo_express_zustand_store',
      storage: createJSONStorage(() => safeStorage),
      // Only persist long-term economic and inventory properties, not transient loop properties
      partialize: (state) => ({
        walletNaira: state.walletNaira,
        bankBalanceNaira: state.bankBalanceNaira,
        streetCred: state.streetCred,
        boostCanisters: state.boostCanisters,
        tundaPosts: state.tundaPosts.slice(0, 10),
        tundaLiked: state.tundaLiked,
        tundaLikesCount: state.tundaLikesCount,
      }),
    }
  )
);

