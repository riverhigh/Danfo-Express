import React from 'react';
import { DrugItemId, GameState, InventoryItem } from '../types/game';
import { SaveData } from '../hooks/useGameSave';
import { REPAIR_KIT_ITEM_ID, REPAIR_KIT_REPAIR_PERCENT } from '../game/config';
import { DRUG_MAP } from '../game/economyData';
import { DEALERSHIP_VEHICLE_MAP, getVehicleTankCapacityLiters, litersToGallons } from '../game/dealershipData';
import { soundEngine } from '../audio/soundEngine';
import { useDanfoStore } from '../game/store/useDanfoStore';
import { X, Package } from 'lucide-react';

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
}) => {
  const [selectedPieces, setSelectedPieces] = React.useState<Record<string, number>>({});
  const isPlayerOnFoot = useDanfoStore((s) => s.isPlayerOnFoot);

  if (!isOpen) return null;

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
      soundEngine.playCoin();
      const pieces = Math.max(1, Math.min(item.quantity, requestedPieces));
      const isIndomie = item.id === 'item-indomie' || item.name.toLowerCase().includes('indomie');
      const hungerGain = isIndomie ? pieces * 12 : pieces * (item.category === 'MEAL' ? 40 : 25);
      const energyGain = isIndomie ? pieces * 15 : pieces * (item.category === 'MEAL' ? 20 : 10);
      const funGain = isIndomie ? pieces * 5 : 0;
      const nextNeeds = {
        ...gameState.needs,
        hunger: Math.min(100, (gameState.needs?.hunger ?? 50) + hungerGain),
        energy: Math.min(100, (gameState.needs?.energy ?? 50) + energyGain),
        fun: Math.min(100, (gameState.needs?.fun ?? 50) + funGain),
      };
      const remaining = Math.max(0, item.quantity - pieces);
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
      onUpdateSave?.({ needs: nextNeeds });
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
      });
      addFeedMessage(
        `🧰 REPAIR KIT USED (+${REPAIR_KIT_REPAIR_PERCENT}%): ${gameState.bus.name} health restored from ${currentHealth}% to ${nextHealth}%!`
      );
    } else if (item.id.includes('coolant')) {
      soundEngine.playSplash();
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
      setGameState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0),
      }));
      addFeedMessage(`❄️ NEW AC COMPRESSOR INSTALLED: ${gameState.bus.name} AC restored to 100%!`);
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
            <h3 className="font-black text-lg text-white font-['Bungee']">
              DRIVER INVENTORY
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-stone-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto space-y-2.5">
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

          {/* Active Vehicle Hidden Storage Compartment (if any items stored) */}
          {Object.entries(hiddenStorage).some(([, qty]) => (qty || 0) > 0) && (
            <div className="p-3 bg-rose-950/35 border border-rose-500/45 rounded-2xl space-y-1.5">
              <div className="flex items-center justify-between text-xs font-black text-rose-300">
                <span>🕶️ {gameState.bus.name.toUpperCase()} · HIDDEN STORAGE</span>
                <span className="text-[10px] font-mono text-rose-200">
                  {Object.values(hiddenStorage).reduce((s, n) => s + (n || 0), 0)} units
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(hiddenStorage).map(([id, qty]) => {
                  if (!qty || qty <= 0) return null;
                  const spec = DRUG_MAP[id as DrugItemId];
                  return (
                    <span
                      key={id}
                      className="px-2 py-1 rounded-lg bg-stone-950 border border-rose-500/30 text-[10px] font-mono text-stone-200"
                    >
                      {spec?.icon || '📦'} {spec?.streetAlias || id} ×{qty}
                    </span>
                  );
                })}
              </div>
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
                        <div className="font-bold text-xs text-white flex items-center gap-1.5">
                          <span className="truncate">{item.name}</span>
                          <span className="text-[10px] text-amber-400 font-mono shrink-0">x{item.quantity} pcs</span>
                        </div>
                        <div className="text-[10px] text-stone-400">{item.description}</div>
                        {item.effect && (
                          <div className="text-[10px] font-semibold text-emerald-400 mt-0.5">
                            {item.effect}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleUseItem(item, eatCount)}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs rounded-xl shadow shrink-0 font-mono cursor-pointer whitespace-nowrap"
                    >
                      {isEdible
                        ? isIndomie
                          ? `EAT ${eatCount} (+${eatCount * 15}⚡)`
                          : item.quantity > 1
                          ? `EAT ${eatCount}`
                          : 'EAT'
                        : item.id === REPAIR_KIT_ITEM_ID
                        ? `USE (+${REPAIR_KIT_REPAIR_PERCENT}%)`
                        : item.category === 'SPARE_PART'
                        ? 'USE'
                        : 'INSPECT'}
                    </button>
                  </div>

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
