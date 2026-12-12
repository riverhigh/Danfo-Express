import React from 'react';
import {
  DrugItemId,
  GameState,
  HomeStorageBox,
  InventoryItem,
  PhoneHardwareHealth,
  PhoneHardwareIssues,
  PhoneHardwarePartKey,
  StoredItemRecord,
} from '../types/game';
import { SaveData } from '../hooks/useGameSave';
import { REPAIR_KIT_ITEM_ID, REPAIR_KIT_REPAIR_PERCENT } from '../game/config';
import { DRUG_MAP } from '../game/economyData';
import { DEALERSHIP_VEHICLE_MAP, getVehicleTankCapacityLiters, litersToGallons } from '../game/dealershipData';
import {
  BAG_MAX_ITEMS,
  getBagTotalItems,
  getStoredListUsed,
  getTotalHomeStorageCapacity,
  getTotalHomeStorageUsed,
  getVehicleStorageList,
  getVehicleStorageUsed,
  MAX_HOME_STORAGE_BOXES,
  RAMAZON_STORAGE_PREFIX,
  StorageLocationTarget,
  VEHICLE_STORAGE_MAX_ITEMS,
} from '../game/storageSystem';
import { getFoodFreshnessInfo } from '../game/cookingData';
import { soundEngine } from '../audio/soundEngine';
import { useDanfoStore } from '../game/store/useDanfoStore';
import {
  Box,
  Laptop,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Tablet as TabletIcon,
  Wrench,
  X,
} from 'lucide-react';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onUpdateSave?: (updates: Partial<SaveData>) => void;
  addFeedMessage: (msg: string) => void;
  onPourJerrycan?: (jerrycanId: string) => boolean;
  onInstallAcCompressor?: () => boolean;
  hiddenStorage?: Partial<Record<DrugItemId, number>>;
  hasVehicleHiddenStorage?: boolean;
  vehicleHiddenStorage?: Record<string, Partial<Record<DrugItemId, number>>>;
  vehicleStorageItems?: Record<string, StoredItemRecord[]>;
  homeStorageBoxes?: HomeStorageBox[];
  drugInventory?: Partial<Record<DrugItemId, number>>;
  kushGrams?: number;
  onTransferStorageItem?: (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  laptopOwned?: boolean;
  laptopBroken?: boolean;
  laptopHealth?: number;
  laptopInBag?: boolean;
  onToggleLaptopInBag?: () => { ok: boolean; msg: string };
  onPinComputerVillage?: () => void;
  fridgeItems?: StoredItemRecord[];
  cupboardItems?: StoredItemRecord[];
  fridgeCapacity?: number;
  cupboardCapacity?: number;
  currentDay?: number;
  atHome?: boolean;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  phoneRepairTrained?: boolean;
  laptopRepairTrained?: boolean;
  phoneLeftAtHome?: boolean;
  tabletOwned?: boolean;
  tabletInBag?: boolean;
  onToggleTabletInBag?: () => { ok: boolean; inBag: boolean; msg: string };
  onDiyRepairPhonePart?: (part: PhoneHardwarePartKey) => { ok: boolean; msg: string };
  onDiyRepairLaptop?: () => { ok: boolean; msg: string };
  onOpenLaptop?: () => void;
  onOpenTablet?: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  onClose,
  gameState,
  setGameState,
  onUpdateSave,
  addFeedMessage,
  onPourJerrycan,
  onInstallAcCompressor,
  hiddenStorage = {},
  hasVehicleHiddenStorage = false,
  vehicleHiddenStorage = {},
  vehicleStorageItems = {},
  homeStorageBoxes = [],
  drugInventory = {},
  kushGrams = 0,
  onTransferStorageItem,
  laptopOwned = false,
  laptopBroken = false,
  laptopHealth = 100,
  laptopInBag = false,
  onToggleLaptopInBag,
  onPinComputerVillage,
  fridgeItems = [],
  cupboardItems = [],
  fridgeCapacity = 15,
  cupboardCapacity = 25,
  currentDay,
  atHome = false,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  phoneRepairTrained = false,
  laptopRepairTrained = false,
  phoneLeftAtHome = false,
  tabletOwned = false,
  tabletInBag = false,
  onToggleTabletInBag,
  onDiyRepairPhonePart,
  onDiyRepairLaptop,
  onOpenLaptop,
  onOpenTablet,
}) => {
  const [selectedPieces, setSelectedPieces] = React.useState<Record<string, number>>({});
  const isPlayerOnFoot = useDanfoStore((s) => s.isPlayerOnFoot);

  if (!isOpen) return null;

  const effectiveDay = Math.max(1, currentDay ?? gameState.dayNumber ?? 1);
  const fridgeUsed = getStoredListUsed(fridgeItems);
  const cupboardUsed = getStoredListUsed(cupboardItems);
  const bagUsed = getBagTotalItems(gameState.inventory, drugInventory, kushGrams);
  const vehList = getVehicleStorageList(
    gameState.bus.id,
    Object.keys(vehicleHiddenStorage).length > 0
      ? vehicleHiddenStorage
      : { [gameState.bus.id]: hiddenStorage },
    vehicleStorageItems
  );
  const vehUsed = getVehicleStorageUsed(
    gameState.bus.id,
    Object.keys(vehicleHiddenStorage).length > 0
      ? vehicleHiddenStorage
      : { [gameState.bus.id]: hiddenStorage },
    vehicleStorageItems
  );
  const homeUsed = getTotalHomeStorageUsed(homeStorageBoxes);
  const homeCap = getTotalHomeStorageCapacity(homeStorageBoxes);

  const getEatCount = (item: InventoryItem): number => {
    const raw = selectedPieces[item.id] ?? 1;
    return Math.max(1, Math.min(Math.max(1, item.quantity), raw));
  };

  const setItemEatCount = (item: InventoryItem, next: number) => {
    const clamped = Math.max(1, Math.min(Math.max(1, item.quantity), next));
    setSelectedPieces((prev) => ({ ...prev, [item.id]: clamped }));
  };

  // Use / Consume item
  const handleUseItem = (item: InventoryItem, requestedPieces = 1) => {
    if (item.category === 'MEAL' || item.category === 'GROCERY') {
      const freshness = getFoodFreshnessInfo(item, effectiveDay);
      if (freshness.isCooked && freshness.expired) {
        const cleaned = gameState.inventory.filter((i) => i.id !== item.id);
        setGameState((prev) => ({
          ...prev,
          inventory: prev.inventory.filter((i) => i.id !== item.id),
        }));
        onUpdateSave?.({ bagInventory: cleaned });
        addFeedMessage(`🗑️ SPOILED FOOD: ${item.name} expired after 3 days and was discarded.`);
        return;
      }
      soundEngine.playCoin();
      const pieces = Math.max(1, Math.min(item.quantity, requestedPieces));
      const isIndomie = item.id === 'item-indomie' || item.name.toLowerCase().includes('indomie');
      const hungerGain =
        typeof item.hungerGain === 'number'
          ? item.hungerGain * pieces
          : isIndomie
          ? pieces * 12
          : pieces * (item.category === 'MEAL' ? 40 : 25);
      const energyGain =
        typeof item.energyGain === 'number'
          ? item.energyGain * pieces
          : isIndomie
          ? pieces * 15
          : pieces * (item.category === 'MEAL' ? 20 : 10);
      const funGain =
        typeof item.funGain === 'number'
          ? item.funGain * pieces
          : isIndomie
          ? pieces * 5
          : 0;
      const nextNeeds = {
        ...gameState.needs,
        hunger: Math.min(100, (gameState.needs?.hunger ?? 50) + hungerGain),
        energy: Math.min(100, (gameState.needs?.energy ?? 50) + energyGain),
        fun: Math.min(100, (gameState.needs?.fun ?? 50) + funGain),
      };
      const remaining = Math.max(0, item.quantity - pieces);
      const nextInventory = gameState.inventory
        .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - pieces } : i))
        .filter((i) => i.quantity > 0);
      setGameState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - pieces } : i))
          .filter((i) => i.quantity > 0),
        needs: nextNeeds,
        hustleMeter: Math.min(100, prev.hustleMeter + pieces * 18),
      }));
      setSelectedPieces((prev) => ({
        ...prev,
        [item.id]: Math.max(1, Math.min(remaining || 1, prev[item.id] ?? 1)),
      }));
      onUpdateSave?.({ needs: nextNeeds, bagInventory: nextInventory });
      addFeedMessage(
        isIndomie
          ? `🍜 ATE ${pieces} PC${pieces > 1 ? 'S' : ''} INDOMIE NOODLES: +${energyGain} Energy · +${hungerGain} Hunger · +${funGain} Fun (${remaining} pcs left)`
          : `😋 ATE ${pieces}x ${item.name}: +${hungerGain} Hunger · +${energyGain} Energy restored!`
      );
    } else if (item.id === REPAIR_KIT_ITEM_ID || item.id.includes('repair-kit')) {
      const currentHealth = Math.round(gameState.bus.durability ?? 100);
      if (currentHealth >= 100) {
        addFeedMessage('🔧 VEHICLE ALREADY AT 100% HEALTH: Save your Repair Kit for the road!');
        return;
      }
      const nextHealth = Math.min(100, currentHealth + REPAIR_KIT_REPAIR_PERCENT);
      const nextKitCount = Math.max(0, item.quantity - 1);
      const nextInventory = gameState.inventory
        .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      soundEngine.playUpgradeChime();
      setGameState((prev) => {
        const pHealth = Math.round(prev.bus.durability ?? 100);
        const updatedHealth = Math.min(100, pHealth + REPAIR_KIT_REPAIR_PERCENT);
        return {
          ...prev,
          inventory: prev.inventory
            .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
            .filter((i) => i.quantity > 0),
          bus: {
            ...prev.bus,
            durability: updatedHealth,
          },
        };
      });
      onUpdateSave?.({
        busDurability: nextHealth,
        repairKits: nextKitCount,
        bagInventory: nextInventory,
      });
      addFeedMessage(
        `🧰 REPAIR KIT USED (+${REPAIR_KIT_REPAIR_PERCENT}%): ${gameState.bus.name} health restored from ${currentHealth}% to ${nextHealth}%!`
      );
    } else if (item.id.includes('coolant')) {
      soundEngine.playSplash();
      const nextInventory = gameState.inventory
        .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      setGameState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0),
        bus: {
          ...prev.bus,
          heat: Math.max(10, prev.bus.heat - 40),
        },
      }));
      onUpdateSave?.({ bagInventory: nextInventory });
      addFeedMessage('❄️ RADIATOR COOLANT POURED: Engine temperature dropped by 40°C!');
    } else if (item.id === 'item-ac-compressor' || item.id.includes('ac-compressor')) {
      const busSpec = DEALERSHIP_VEHICLE_MAP[gameState.bus.id];
      if (busSpec && busSpec.hasAC === false) {
        addFeedMessage(`🌡️ ${gameState.bus.name} has no factory AC system for this compressor.`);
        return;
      }
      const ok = onInstallAcCompressor ? onInstallAcCompressor() : true;
      if (!ok) return;
      soundEngine.playUpgradeChime();
      const nextInventory = gameState.inventory
        .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      setGameState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0),
      }));
      onUpdateSave?.({ bagInventory: nextInventory });
      addFeedMessage(`❄️ NEW AC COMPRESSOR INSTALLED: ${gameState.bus.name} AC restored to 100%!`);
    } else if (item.id === 'phone_battery_part') {
      const res = onDiyRepairPhonePart?.('battery');
      if (res) addFeedMessage(res.msg);
    } else if (item.id === 'phone_charging_port_part') {
      const res = onDiyRepairPhonePart?.('chargingPort');
      if (res) addFeedMessage(res.msg);
    } else if (item.id === 'phone_screen_part') {
      const res = onDiyRepairPhonePart?.('screen');
      if (res) addFeedMessage(res.msg);
    } else if (item.id === 'laptop_part_module') {
      const res = onDiyRepairLaptop?.();
      if (res) addFeedMessage(res.msg);
    } else if (item.id === 'phone_repair_kit' || item.id === 'laptop_repair_kit') {
      addFeedMessage(
        item.id === 'phone_repair_kit'
          ? '🧰 Phone Repair Toolkit ready! Use the DIY Repair controls at the top of your bag or at Computer Village with a spare battery, port, or screen.'
          : '🛠️ Laptop BGA Toolkit ready! Pair with a Laptop Spare Module to rebuild your laptop once certified.'
      );
    } else {
      soundEngine.playUpgradeChime();
      addFeedMessage(`✨ EQUIPPED ${item.name}: Swag active on Lagos road.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/92 flex items-center justify-center p-4">
      <div className="bg-stone-900 border-2 border-amber-400/60 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-black text-lg text-white font-['Bungee'] leading-tight">
                DRIVER BAG &amp; STORAGE
              </h3>
              <div className="text-[10px] font-mono text-stone-400">
                Bag {bagUsed}/{BAG_MAX_ITEMS} · Fridge {fridgeUsed}/{fridgeCapacity} · Cupboard {cupboardUsed}/{cupboardCapacity} · Home {homeUsed}/{homeCap}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-stone-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Capacity Summary Bars */}
        <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
          <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
            <div className="flex items-center justify-between text-sky-300 font-bold mb-1">
              <span>🎒 BAG</span>
              <span className="tabular-nums">{bagUsed}/{BAG_MAX_ITEMS}</span>
            </div>
            <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div
                className={`h-full ${bagUsed >= BAG_MAX_ITEMS ? 'bg-rose-500' : 'bg-sky-400'}`}
                style={{ width: `${Math.min(100, (bagUsed / BAG_MAX_ITEMS) * 100)}%` }}
              />
            </div>
          </div>

          <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
            <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
              <span>🕶️ VEH</span>
              <span className="tabular-nums">
                {hasVehicleHiddenStorage ? `${vehUsed}/${VEHICLE_STORAGE_MAX_ITEMS}` : '0/10'}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400"
                style={{
                  width: `${hasVehicleHiddenStorage ? Math.min(100, (vehUsed / VEHICLE_STORAGE_MAX_ITEMS) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="p-2 rounded-xl bg-stone-950 border border-stone-800">
            <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
              <span>📦 HOME</span>
              <span className="tabular-nums">{homeUsed}/{homeCap}</span>
            </div>
            <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-amber-400"
                style={{ width: `${homeCap > 0 ? Math.min(100, (homeUsed / homeCap) * 100) : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto space-y-2.5">
          {/* Smartphone Hardware & DIY Repair Card */}
          {(phoneIssues.battery ||
            phoneIssues.chargingPort ||
            phoneIssues.screen ||
            phoneHealth.battery < 95 ||
            phoneHealth.chargingPort < 95 ||
            phoneHealth.screen < 95 ||
            phoneLeftAtHome ||
            phoneRepairTrained) && (
            <div
              className={`p-3 rounded-2xl border space-y-2 ${
                phoneIssues.battery || phoneIssues.chargingPort || phoneIssues.screen
                  ? 'bg-rose-950/35 border-rose-500/50'
                  : 'bg-stone-950 border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Smartphone className="w-4 h-4 text-violet-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      📱 Smartphone Hardware {phoneLeftAtHome ? '(Left on Table at Home)' : ''}
                    </div>
                    <div className="text-[10px] font-mono text-stone-300">
                      Bat {Math.round(phoneHealth.battery)}% · Port {Math.round(phoneHealth.chargingPort)}% · Screen {Math.round(phoneHealth.screen)}%
                    </div>
                  </div>
                </div>
                {phoneRepairTrained && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold shrink-0">
                    DIY Certified
                  </span>
                )}
              </div>

              {(
                [
                  { key: 'battery', label: 'Battery' },
                  { key: 'chargingPort', label: 'Charging Port' },
                  { key: 'screen', label: 'Screen' },
                ] as const
              )
                .filter((p) => phoneIssues[p.key] || (phoneHealth[p.key] ?? 100) < 95)
                .map((p) => (
                  <div
                    key={p.key}
                    className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[10px]"
                  >
                    <span className="text-rose-200 font-bold">
                      ⚠️ {p.label} Fault ({Math.round(phoneHealth[p.key] ?? 100)}%)
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onDiyRepairPhonePart && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onDiyRepairPhonePart(p.key);
                            addFeedMessage(res.msg);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black cursor-pointer"
                        >
                          DIY Fix {p.label}
                        </button>
                      )}
                      {onPinComputerVillage && (
                        <button
                          type="button"
                          onClick={onPinComputerVillage}
                          className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-black cursor-pointer"
                        >
                          Ikeja
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* EkoBook Laptop Carry & Repair Bag Card */}
          {laptopOwned && (
            <div
              className={`p-3 rounded-2xl border space-y-2 ${
                laptopBroken
                  ? 'bg-rose-950/35 border-rose-500/50'
                  : laptopInBag
                  ? 'bg-sky-950/35 border-sky-400/45'
                  : 'bg-stone-950 border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Laptop className="w-4 h-4 text-sky-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      💻 EkoBook Pro Laptop
                    </div>
                    <div className="text-[10px] font-mono text-stone-300">
                      {laptopBroken ? 'BROKEN — Motherboard Fault' : `Board Health: ${laptopHealth}%`} ·{' '}
                      <span className={laptopInBag ? 'text-sky-300 font-bold' : 'text-stone-400'}>
                        {laptopInBag ? 'Inside Bag' : 'At Home Desk'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenLaptop && (atHome || laptopInBag) && (
                    <button
                      type="button"
                      onClick={onOpenLaptop}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10px] font-black cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                  {onToggleLaptopInBag && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onToggleLaptopInBag();
                        addFeedMessage(res.msg);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black cursor-pointer shrink-0 ${
                        laptopInBag
                          ? 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                          : 'bg-sky-500 hover:bg-sky-400 text-stone-950'
                      }`}
                    >
                      {laptopInBag ? 'Unpack to Desk' : 'Pack in Bag'}
                    </button>
                  )}
                </div>
              </div>
              {(laptopBroken || laptopHealth < 100) && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[10px]">
                  <span className="text-amber-300 flex items-center gap-1">
                    <Wrench className="w-3 h-3 shrink-0" />
                    Repair at Ikeja Computer Village or DIY with Laptop Kit + Module.
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {laptopRepairTrained && onDiyRepairLaptop && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = onDiyRepairLaptop();
                          addFeedMessage(res.msg);
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black cursor-pointer"
                      >
                        DIY Fix
                      </button>
                    )}
                    {onPinComputerVillage && (
                      <button
                        type="button"
                        onClick={onPinComputerVillage}
                        className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-black flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        Pin Ikeja
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* EyePed Pro Tablet Carry Card */}
          {tabletOwned && (
            <div
              className={`p-3 rounded-2xl border space-y-2 ${
                tabletInBag
                  ? 'bg-indigo-950/35 border-indigo-400/45'
                  : 'bg-stone-950 border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TabletIcon className="w-4 h-4 text-indigo-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      📲 EyePed Pro Tablet
                    </div>
                    <div className="text-[10px] font-mono text-stone-300">
                      <span className={tabletInBag ? 'text-indigo-300 font-bold' : 'text-stone-400'}>
                        {tabletInBag ? 'Inside Bag (Tether via Phone Hotspot)' : 'At Home Desk (Home Wi-Fi)'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenTablet && (atHome || tabletInBag) && (
                    <button
                      type="button"
                      onClick={onOpenTablet}
                      className="px-2.5 py-1.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-stone-950 text-[10px] font-black cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                  {onToggleTabletInBag && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onToggleTabletInBag();
                        addFeedMessage(res.msg);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black cursor-pointer shrink-0 ${
                        tabletInBag
                          ? 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                          : 'bg-sky-500 hover:bg-sky-400 text-stone-950'
                      }`}
                    >
                      {tabletInBag ? 'Leave Home' : 'Pack in Bag'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Vehicle Trunk / Backseat Jerrycans */}
          {(() => {
            const tankCapL = getVehicleTankCapacityLiters(gameState.bus.id);
            const tankCapGal = litersToGallons(tankCapL);
            const curFuelPct = Math.max(0, Math.min(100, gameState.bus.fuelPercent ?? 100));
            const curTankL = (curFuelPct / 100) * tankCapL;
            const curTankGal = litersToGallons(curTankL);
            return (
              <div className="p-3 bg-stone-950 border border-amber-400/35 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-amber-300 gap-2">
                  <span>🛢️ TRUNK JERRYCANS ({(gameState.jerrycans || []).length}/2)</span>
                  <span className="text-[10px] font-mono text-stone-300 tabular-nums">
                    Tank: {Math.round(curFuelPct)}% · {curTankGal.toFixed(1)}/{tankCapGal.toFixed(1)} gal ({curTankL.toFixed(0)}/{tankCapL}L)
                  </span>
                </div>
                {(gameState.jerrycans || []).length === 0 ? (
                  <div className="text-[11px] text-stone-400">
                    No jerrycans carried. Buy one inside any Petrol Station Fuel Mart or from a roadside black-market fuel hawker.
                  </div>
                ) : (
                  (gameState.jerrycans || []).map((jc) => {
                    const tankNeedsFuel = curFuelPct < 99.5;
                    const mustExitVehicle = gameState.screen === 'SHIFT_ACTIVE' && !isPlayerOnFoot;
                    const canPourNow = jc.filledLiters > 0.1 && tankNeedsFuel;
                    return (
                      <div
                        key={jc.id}
                        className="flex items-center justify-between gap-2 bg-stone-900 px-3 py-2 rounded-xl border border-stone-800 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{jc.label}</div>
                          <div className="text-[10px] font-mono text-emerald-400 tabular-nums">
                            {jc.filledLiters.toFixed(1)}L ({litersToGallons(jc.filledLiters).toFixed(2)} gal) / {jc.capacityLiters}L PMS
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onPourJerrycan && jc.filledLiters > 0.1 && (
                            <button
                              type="button"
                              disabled={!tankNeedsFuel}
                              onClick={() => {
                                const ok = onPourJerrycan(jc.id);
                                if (ok || mustExitVehicle) onClose();
                              }}
                              className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-black cursor-pointer ${
                                !tankNeedsFuel
                                  ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                  : canPourNow && !mustExitVehicle
                                  ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                  : 'bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/50'
                              }`}
                            >
                              {!tankNeedsFuel ? 'TANK FULL' : mustExitVehicle ? '🚪 EXIT & POUR' : '⛽ POUR FUEL'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setGameState((prev) => ({ ...prev, selectedJerrycanId: jc.id }));
                              addFeedMessage(
                                `🛢️ Selected ${jc.label} (${jc.filledLiters.toFixed(1)}L / ${litersToGallons(jc.filledLiters).toFixed(2)} gal). Step out and stand near your vehicle fuel cap to pour.`
                              );
                            }}
                            className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-black cursor-pointer ${
                              gameState.selectedJerrycanId === jc.id
                                ? 'bg-emerald-500 text-stone-950'
                                : 'bg-stone-800 text-stone-200 hover:bg-stone-700'
                            }`}
                          >
                            {gameState.selectedJerrycanId === jc.id ? 'EQUIPPED' : 'SELECT'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })()}

          {/* Active Vehicle Hidden Storage Compartment (Max 10 items) */}
          <div
            className={`p-3 rounded-2xl border space-y-2 ${
              hasVehicleHiddenStorage
                ? 'bg-emerald-950/25 border-emerald-500/40'
                : 'bg-stone-950 border-stone-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black gap-2">
              <span className={`flex items-center gap-1.5 ${hasVehicleHiddenStorage ? 'text-emerald-300' : 'text-stone-400'}`}>
                {hasVehicleHiddenStorage ? <ShieldCheck className="w-4 h-4 shrink-0" /> : <Lock className="w-4 h-4 shrink-0" />}
                <span>{gameState.bus.name.toUpperCase()} · HIDDEN STORAGE</span>
              </span>
              <span className="text-[10px] font-mono text-stone-300 tabular-nums">
                {hasVehicleHiddenStorage ? `${vehUsed} / ${VEHICLE_STORAGE_MAX_ITEMS} items` : 'NOT INSTALLED'}
              </span>
            </div>

            {!hasVehicleHiddenStorage ? (
              <div className="text-[11px] text-stone-400">
                Install Hidden Storage (₦35,000 · max {VEHICLE_STORAGE_MAX_ITEMS} items) at any{' '}
                <strong className="text-amber-300">Mechanic Workshop</strong> or{' '}
                <strong className="text-amber-300">Alaba Custom Shop</strong> to carry extra gear or conceal contraband.
              </div>
            ) : vehList.length === 0 ? (
              <div className="text-[11px] text-stone-400">
                Hidden compartment empty ({vehUsed}/{VEHICLE_STORAGE_MAX_ITEMS}). Move items from your Bag below to store them in your vehicle.
              </div>
            ) : (
              <div className="space-y-1.5">
                {vehList.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 bg-stone-900 px-3 py-2 rounded-xl border border-stone-800 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{entry.icon}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{entry.name}</div>
                        <div className="text-[10px] font-mono text-emerald-300">×{entry.quantity} in vehicle</div>
                      </div>
                    </div>
                    {onTransferStorageItem && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const res = onTransferStorageItem(
                              { kind: 'VEHICLE', busId: gameState.bus.id },
                              { kind: 'BAG' },
                              entry.id,
                              1
                            );
                            addFeedMessage(res.msg);
                          }}
                          className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer"
                        >
                          → Bag ×1
                        </button>
                        {entry.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onTransferStorageItem(
                                { kind: 'VEHICLE', busId: gameState.bus.id },
                                { kind: 'BAG' },
                                entry.id,
                                entry.quantity
                              );
                              addFeedMessage(res.msg);
                            }}
                            className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer"
                          >
                            Max
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Home 3D Storage Boxes Summary */}
          <div className="p-3 bg-stone-950 border border-amber-400/30 rounded-2xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Box className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-200">
                  Home 3D Storage Boxes ({homeStorageBoxes.length}/{MAX_HOME_STORAGE_BOXES})
                </div>
                <div className="text-[10px] text-stone-400">
                  {homeStorageBoxes.length === 0
                    ? 'Buy 3D Storage Boxes inside your House (₦20k · 50 items/box).'
                    : `${homeUsed} / ${homeCap} items stored safely at home. Click any 3D box inside your house to transfer.`}
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-black text-amber-300 shrink-0 tabular-nums">
              {homeUsed}/{homeCap}
            </span>
          </div>

          {/* Bag Contraband Items (Drugs & Kush) */}
          {(kushGrams > 0 || Object.values(drugInventory).some((v) => (v || 0) > 0)) && (
            <div className="p-3 bg-rose-950/30 border border-rose-500/40 rounded-2xl space-y-1.5">
              <div className="text-[11px] font-black text-rose-300">⚠️ CONTRABAND IN DRIVER BAG</div>
              {kushGrams > 0 && (
                <div className="flex items-center justify-between gap-2 bg-stone-900 px-3 py-1.5 rounded-xl border border-stone-800 text-xs">
                  <span className="text-stone-200 font-bold">🌿 Bulk Kush ×{kushGrams}g</span>
                  {hasVehicleHiddenStorage && onTransferStorageItem && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onTransferStorageItem(
                          { kind: 'BAG' },
                          { kind: 'VEHICLE', busId: gameState.bus.id },
                          'kush-grams',
                          1
                        );
                        addFeedMessage(res.msg);
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                    >
                      Hide ×1g in Vehicle
                    </button>
                  )}
                </div>
              )}
              {Object.entries(drugInventory).map(([id, qty]) => {
                if (!qty || qty <= 0) return null;
                const spec = DRUG_MAP[id as DrugItemId];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 bg-stone-900 px-3 py-1.5 rounded-xl border border-stone-800 text-xs"
                  >
                    <span className="text-stone-200 font-bold">
                      {spec?.icon || '📦'} {spec?.streetAlias || id} ×{qty}
                    </span>
                    {hasVehicleHiddenStorage && onTransferStorageItem && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = onTransferStorageItem(
                            { kind: 'BAG' },
                            { kind: 'VEHICLE', busId: gameState.bus.id },
                            `drug:${id}`,
                            1
                          );
                          addFeedMessage(res.msg);
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                      >
                        Hide ×1 in Vehicle
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {gameState.inventory.length === 0 ? (
            <div className="p-8 text-center text-stone-500 font-mono text-xs">
              Inventory is empty. Buy bread, meals, groceries, or spare parts from Bokuaa Supermarkets &amp; roadside shops!
            </div>
          ) : (
            gameState.inventory.map((item) => {
              const isEdible = item.category === 'MEAL' || item.category === 'GROCERY';
              const isIndomie = item.id === 'item-indomie' || item.name.toLowerCase().includes('indomie');
              const freshness = getFoodFreshnessInfo(item, effectiveDay);
              const eatCount = getEatCount(item);
              const neededForFullEnergy = Math.max(
                1,
                Math.ceil(Math.max(0, 100 - (gameState.needs?.energy ?? 50)) / 15)
              );

              return (
                <div
                  key={item.id}
                  className="p-3 bg-stone-950 border border-stone-800 rounded-2xl space-y-2 shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{item.name}</span>
                          <span className="text-[10px] text-amber-400 font-mono shrink-0">x{item.quantity} pcs</span>
                          {freshness.isCooked && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                                freshness.expired
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  : freshness.daysLeft <= 1
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                              }`}
                            >
                              {freshness.label}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-stone-400">{item.description}</div>
                        {item.effect && (
                          <div className="text-[10px] font-semibold text-emerald-400 mt-0.5">
                            {item.effect}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {hasVehicleHiddenStorage && onTransferStorageItem && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onTransferStorageItem(
                              { kind: 'BAG' },
                              { kind: 'VEHICLE', busId: gameState.bus.id },
                              item.id,
                              1
                            );
                            addFeedMessage(res.msg);
                          }}
                          className="px-2 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-200 font-bold text-[10px] rounded-xl font-mono cursor-pointer whitespace-nowrap"
                          title="Move 1 into Vehicle Hidden Storage"
                        >
                          → Veh
                        </button>
                      )}
                      <button
                        onClick={() => handleUseItem(item, eatCount)}
                        className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs rounded-xl shadow shrink-0 font-mono cursor-pointer whitespace-nowrap"
                      >
                        {isEdible
                          ? freshness.isCooked && freshness.expired
                            ? 'TOSS'
                            : isIndomie
                            ? `EAT ${eatCount} (+${eatCount * 15}⚡)`
                            : item.quantity > 1
                            ? `EAT ${eatCount}`
                            : 'EAT'
                          : item.id === REPAIR_KIT_ITEM_ID
                          ? `USE (+${REPAIR_KIT_REPAIR_PERCENT}%)`
                          : item.id === 'phone_battery_part' ||
                            item.id === 'phone_charging_port_part' ||
                            item.id === 'phone_screen_part' ||
                            item.id === 'laptop_part_module'
                          ? 'INSTALL DIY'
                          : item.id === 'phone_repair_kit' || item.id === 'laptop_repair_kit'
                          ? 'TOOLKIT'
                          : item.category === 'SPARE_PART'
                          ? 'USE'
                          : 'INSPECT'}
                      </button>
                    </div>
                  </div>

                  {isEdible && atHome && onTransferStorageItem && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-800/70 text-[10px] font-mono">
                      <span className="text-stone-400">Store at Home:</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const res = onTransferStorageItem(
                              { kind: 'BAG' },
                              { kind: 'FRIDGE' },
                              item.id,
                              1
                            );
                            addFeedMessage(res.msg);
                          }}
                          className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 font-bold cursor-pointer"
                        >
                          → Fridge ×1
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = onTransferStorageItem(
                              { kind: 'BAG' },
                              { kind: 'CUPBOARD' },
                              item.id,
                              1
                            );
                            addFeedMessage(res.msg);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-200 font-bold cursor-pointer"
                        >
                          → Cupboard ×1
                        </button>
                      </div>
                    </div>
                  )}

                  {item.id.startsWith(RAMAZON_STORAGE_PREFIX) &&
                    atHome &&
                    homeStorageBoxes.length > 0 &&
                    onTransferStorageItem && (
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-800/70 text-[10px] font-mono">
                        <span className="text-cyan-300">Store Ramazon Stock at Home:</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const res = onTransferStorageItem(
                                { kind: 'BAG' },
                                { kind: 'HOME_BOX', boxId: homeStorageBoxes[0].id },
                                item.id,
                                1
                              );
                              addFeedMessage(res.msg);
                            }}
                            className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 font-bold cursor-pointer"
                          >
                            → Home Box ×1
                          </button>
                          {item.quantity > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onTransferStorageItem(
                                  { kind: 'BAG' },
                                  { kind: 'HOME_BOX', boxId: homeStorageBoxes[0].id },
                                  item.id,
                                  item.quantity
                                );
                                addFeedMessage(res.msg);
                              }}
                              className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-bold cursor-pointer"
                            >
                              All ({item.quantity})
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                  {isEdible && item.quantity > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-800/80 text-[10px] font-mono">
                      <span className="text-stone-400">
                        {isIndomie
                          ? `Pick pieces: +${eatCount * 15} Energy · +${eatCount * 12} Hunger`
                          : `Choose qty (1–${item.quantity}):`}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isIndomie && item.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => setItemEatCount(item, Math.min(item.quantity, neededForFullEnergy))}
                            className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 cursor-pointer"
                            title="Select enough pieces to fill Energy"
                          >
                            Fill Energy ({Math.min(item.quantity, neededForFullEnergy)})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setItemEatCount(item, eatCount - 1)}
                          className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-bold text-amber-300 tabular-nums">{eatCount}</span>
                        <button
                          type="button"
                          onClick={() => setItemEatCount(item, eatCount + 1)}
                          className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="pt-2 border-t border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold rounded-xl"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
