import React, { useEffect, useMemo, useState } from 'react';
import {
  DrugItemId,
  HomeStorageBox,
  InventoryItem,
  StoredItemRecord,
} from '../types/game';
import {
  BAG_MAX_ITEMS,
  getBagItemList,
  getBagTotalItems,
  getBoxUsedItems,
  getTotalHomeStorageCapacity,
  getTotalHomeStorageUsed,
  getVehicleStorageList,
  getVehicleStorageUsed,
  HOME_BOX_MAX_ITEMS,
  HOME_STORAGE_BOX_PRICE_NAIRA,
  MAX_HOME_STORAGE_BOXES,
  StorageLocationTarget,
  VEHICLE_STORAGE_MAX_ITEMS,
} from '../game/storageSystem';
import { getFoodFreshnessInfo } from '../game/cookingData';
import { Box, Lock, Package, Plus, ShieldCheck, Trash2, Truck, X } from 'lucide-react';

interface StorageSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBoxIndex?: number;
  walletNaira: number;
  activeVehicleId: string;
  activeVehicleName: string;
  hasVehicleHiddenStorage: boolean;
  inventory: InventoryItem[];
  drugInventory: Partial<Record<DrugItemId, number>>;
  kushGrams: number;
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>>;
  vehicleStorageItems: Record<string, StoredItemRecord[]>;
  homeStorageBoxes: HomeStorageBox[];
  onBuyHomeStorageBox: () => { ok: boolean; msg: string };
  onTransferItem: (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  onDeleteItem?: (
    target: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  currentDay?: number;
}

export const StorageSystemModal: React.FC<StorageSystemModalProps> = ({
  isOpen,
  onClose,
  initialBoxIndex = 0,
  walletNaira,
  activeVehicleId,
  activeVehicleName,
  hasVehicleHiddenStorage,
  inventory,
  drugInventory,
  kushGrams,
  vehicleHiddenStorage,
  vehicleStorageItems,
  homeStorageBoxes,
  onBuyHomeStorageBox,
  onTransferItem,
  onDeleteItem,
  currentDay = 1,
}) => {
  const [selectedBoxIdx, setSelectedBoxIdx] = useState<number>(initialBoxIndex);
  const [rightTab, setRightTab] = useState<'BAG' | 'VEHICLE'>('BAG');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const clamped = Math.max(0, Math.min(Math.max(0, homeStorageBoxes.length - 1), initialBoxIndex));
      setSelectedBoxIdx(clamped);
      setFeedback(null);
    }
  }, [isOpen, initialBoxIndex, homeStorageBoxes.length]);

  const bagItems = useMemo(
    () => getBagItemList(inventory, drugInventory, kushGrams),
    [inventory, drugInventory, kushGrams]
  );
  const bagUsed = useMemo(
    () => getBagTotalItems(inventory, drugInventory, kushGrams),
    [inventory, drugInventory, kushGrams]
  );
  const vehItems = useMemo(
    () => getVehicleStorageList(activeVehicleId, vehicleHiddenStorage, vehicleStorageItems),
    [activeVehicleId, vehicleHiddenStorage, vehicleStorageItems]
  );
  const vehUsed = useMemo(
    () => getVehicleStorageUsed(activeVehicleId, vehicleHiddenStorage, vehicleStorageItems),
    [activeVehicleId, vehicleHiddenStorage, vehicleStorageItems]
  );

  const homeUsed = useMemo(() => getTotalHomeStorageUsed(homeStorageBoxes), [homeStorageBoxes]);
  const homeCap = useMemo(() => getTotalHomeStorageCapacity(homeStorageBoxes), [homeStorageBoxes]);

  if (!isOpen) return null;

  const activeBox: HomeStorageBox | undefined =
    homeStorageBoxes[selectedBoxIdx] || homeStorageBoxes[0];
  const activeBoxUsed = activeBox ? getBoxUsedItems(activeBox) : 0;
  const canBuyMoreBoxes = homeStorageBoxes.length < MAX_HOME_STORAGE_BOXES;

  const runTransfer = (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => {
    const res = onTransferItem(from, to, itemId, qty);
    setFeedback({ ok: res.ok, msg: res.msg });
  };

  const runDelete = (target: StorageLocationTarget, itemId: string, qty: number) => {
    if (!onDeleteItem) return;
    const res = onDeleteItem(target, itemId, qty);
    setFeedback({ ok: res.ok, msg: res.msg });
  };

  return (
    <div className="fixed inset-0 z-[70] bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#121936] border-2 border-amber-400/55 rounded-3xl max-w-4xl w-full max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#0d1329] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-['Bungee'] text-sm sm:text-base text-white truncate">
                HOME 3D STORAGE BOXES
              </h3>
              <p className="text-[11px] text-sky-200/75 truncate">
                {HOME_BOX_MAX_ITEMS} items per 3D crate · Bag max {BAG_MAX_ITEMS} · Vehicle max {VEHICLE_STORAGE_MAX_ITEMS}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Close storage manager"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Capacity Summary Strip */}
        <div className="px-5 py-3 bg-[#161f42] border-b border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
          <div className="p-2.5 rounded-xl bg-stone-950/60 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="text-xs font-bold text-white">Driver Bag</span>
            </div>
            <span
              className={`text-xs font-mono font-black tabular-nums ${
                bagUsed >= BAG_MAX_ITEMS ? 'text-rose-400' : 'text-emerald-300'
              }`}
            >
              {bagUsed} / {BAG_MAX_ITEMS}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-stone-950/60 border border-amber-400/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="text-xs font-bold text-white">
                Home Boxes ({homeStorageBoxes.length}/{MAX_HOME_STORAGE_BOXES})
              </span>
            </div>
            <span className="text-xs font-mono font-black text-amber-300 tabular-nums">
              {homeUsed} / {homeCap}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-stone-950/60 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              {hasVehicleHiddenStorage ? (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-stone-400 shrink-0" />
              )}
              <span className="text-xs font-bold text-white truncate">{activeVehicleName}</span>
            </div>
            {hasVehicleHiddenStorage ? (
              <span className="text-xs font-mono font-black text-emerald-300 tabular-nums shrink-0">
                {vehUsed} / {VEHICLE_STORAGE_MAX_ITEMS}
              </span>
            ) : (
              <span className="text-[10px] font-mono text-amber-300/90 shrink-0">No Hidden Box</span>
            )}
          </div>
        </div>

        {/* Feedback Toast */}
        {feedback && (
          <div
            className={`mx-5 mt-3 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 ${
              feedback.ok
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Box Tabs + Buy Box Button */}
        <div className="px-5 pt-3 flex items-center gap-2 flex-wrap shrink-0">
          {homeStorageBoxes.map((box, idx) => {
            const used = getBoxUsedItems(box);
            const selected = activeBox?.id === box.id;
            return (
              <button
                key={box.id}
                type="button"
                onClick={() => setSelectedBoxIdx(idx)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                  selected
                    ? 'bg-amber-400 text-stone-950 border-amber-300 shadow'
                    : 'bg-stone-900/90 text-sky-100 border-white/15 hover:bg-stone-800'
                }`}
              >
                <span>📦 {box.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded tabular-nums ${
                    selected ? 'bg-stone-950/20 text-stone-950' : 'bg-white/10 text-amber-300'
                  }`}
                >
                  {used}/{HOME_BOX_MAX_ITEMS}
                </span>
              </button>
            );
          })}

          {canBuyMoreBoxes ? (
            <button
              type="button"
              onClick={() => {
                const res = onBuyHomeStorageBox();
                setFeedback(res);
                if (res.ok) {
                  setSelectedBoxIdx(homeStorageBoxes.length);
                }
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                walletNaira >= HOME_STORAGE_BOX_PRICE_NAIRA
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 border-emerald-300'
                  : 'bg-stone-800 text-stone-400 border-white/10'
              }`}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Buy 3D Box · ₦{HOME_STORAGE_BOX_PRICE_NAIRA.toLocaleString()}</span>
            </button>
          ) : (
            <span className="text-[11px] font-mono text-emerald-300 px-2">
              All {MAX_HOME_STORAGE_BOXES} 3D Boxes Owned ({MAX_HOME_STORAGE_BOXES * HOME_BOX_MAX_ITEMS} Cap)
            </span>
          )}
        </div>

        {/* Main 2-Column Transfer Workspace */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
          {/* LEFT: Selected 3D House Box */}
          <div className="bg-stone-950/75 border border-amber-400/35 rounded-2xl p-4 flex flex-col min-h-[260px]">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
              <div>
                <div className="text-xs font-['Bungee'] text-amber-300">
                  {activeBox ? `📦 ${activeBox.label}` : 'NO 3D BOX OWNED YET'}
                </div>
                <div className="text-[11px] text-sky-200/70">
                  {activeBox
                    ? `Safe indoors · ${activeBoxUsed} / ${HOME_BOX_MAX_ITEMS} items`
                    : `Buy your first 3D Storage Box above (₦${HOME_STORAGE_BOX_PRICE_NAIRA.toLocaleString()} · ${HOME_BOX_MAX_ITEMS} items)`}
                </div>
              </div>
              {activeBox && (
                <div className="w-20 h-2 rounded-full bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${Math.min(100, (activeBoxUsed / HOME_BOX_MAX_ITEMS) * 100)}%` }}
                  />
                </div>
              )}
            </div>

            {!activeBox ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
                <Box className="w-10 h-10 text-amber-400/50" />
                <p className="text-xs text-stone-300 max-w-xs">
                  Place a physical 3D Storage Box right inside your house. Each box stores up to{' '}
                  <strong className="text-amber-300">{HOME_BOX_MAX_ITEMS} items</strong> safely off the street.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const res = onBuyHomeStorageBox();
                    setFeedback(res);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs cursor-pointer"
                >
                  Buy 3D Box #1 · ₦{HOME_STORAGE_BOX_PRICE_NAIRA.toLocaleString()}
                </button>
              </div>
            ) : activeBox.items.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-center p-6 text-xs text-stone-400">
                This 3D crate is empty. Move food, spare parts, or stash items from your Bag or Vehicle on the right.
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                {activeBox.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-stone-900 border border-white/10 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl shrink-0">{item.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{item.name}</div>
                          <div className="text-[10px] text-stone-400 truncate flex items-center gap-1.5">
                            <span>
                              {item.category === 'CONTRABAND'
                                ? '⚠️ Contraband'
                                : item.category === 'RAMAZON_CARGO'
                                ? '📦 Imported (Showcase/Use in Room)'
                                : item.category === 'ALABA_CARGO'
                                ? '🔌 Alaba Goods (Showcase/Use in Room)'
                                : item.category}
                            </span>
                            {(() => {
                              const f = getFoodFreshnessInfo(item, currentDay);
                              return f.isCooked ? (
                                <span className={f.daysLeft <= 1 ? 'text-amber-300 font-mono' : 'text-emerald-300 font-mono'}>
                                  · {f.label}
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 font-mono text-xs font-black tabular-nums shrink-0">
                        ×{item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          runTransfer(
                            { kind: 'HOME_BOX', boxId: activeBox.id },
                            { kind: 'BAG' },
                            item.id,
                            1
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer"
                      >
                        → Bag ×1
                      </button>
                      {item.quantity > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            runTransfer(
                              { kind: 'HOME_BOX', boxId: activeBox.id },
                              { kind: 'BAG' },
                              item.id,
                              item.quantity
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer"
                        >
                          → Bag Max
                        </button>
                      )}
                      {hasVehicleHiddenStorage && (
                        <button
                          type="button"
                          onClick={() =>
                            runTransfer(
                              { kind: 'HOME_BOX', boxId: activeBox.id },
                              { kind: 'VEHICLE', busId: activeVehicleId },
                              item.id,
                              1
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold cursor-pointer"
                        >
                          → Vehicle ×1
                        </button>
                      )}
                      {onDeleteItem && (
                        <>
                          <button
                            type="button"
                            onClick={() => runDelete({ kind: 'HOME_BOX', boxId: activeBox.id }, item.id, 1)}
                            className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Del ×1
                          </button>
                          {item.quantity > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                runDelete({ kind: 'HOME_BOX', boxId: activeBox.id }, item.id, item.quantity)
                              }
                              className="px-2 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600/45 border border-rose-400/50 text-rose-100 text-[10px] font-bold cursor-pointer"
                            >
                              Del All
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Driver Bag (30 Max) OR Active Vehicle Storage (10 Max) */}
          <div className="bg-stone-950/75 border border-white/15 rounded-2xl p-4 flex flex-col min-h-[260px]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 mb-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRightTab('BAG')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    rightTab === 'BAG'
                      ? 'bg-sky-400 text-stone-950'
                      : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  🎒 Bag ({bagUsed}/{BAG_MAX_ITEMS})
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('VEHICLE')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    rightTab === 'VEHICLE'
                      ? 'bg-emerald-400 text-stone-950'
                      : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Vehicle ({hasVehicleHiddenStorage ? `${vehUsed}/${VEHICLE_STORAGE_MAX_ITEMS}` : 'Locked'})
                  </span>
                </button>
              </div>
            </div>

            {rightTab === 'BAG' ? (
              bagItems.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-center p-6 text-xs text-stone-400">
                  Your Driver Bag is empty ({bagUsed}/{BAG_MAX_ITEMS} items).
                </div>
              ) : (
                <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                  {bagItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-stone-900 border border-white/10 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl shrink-0">{item.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{item.name}</div>
                            <div className="text-[10px] text-stone-400 truncate flex items-center gap-1.5">
                              <span>{item.category === 'CONTRABAND' ? '⚠️ Contraband' : item.category}</span>
                              {(() => {
                                const f = getFoodFreshnessInfo(item, currentDay);
                                return f.isCooked ? (
                                  <span className={f.daysLeft <= 1 ? 'text-amber-300 font-mono' : 'text-emerald-300 font-mono'}>
                                    · {f.label}
                                  </span>
                                ) : null;
                              })()}
                            </div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-sky-400/15 text-sky-300 font-mono text-xs font-black tabular-nums shrink-0">
                          ×{item.quantity}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {activeBox && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                runTransfer(
                                  { kind: 'BAG' },
                                  { kind: 'HOME_BOX', boxId: activeBox.id },
                                  item.id,
                                  1
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                            >
                              → {activeBox.label} ×1
                            </button>
                            {item.quantity >= 5 && (
                              <button
                                type="button"
                                onClick={() =>
                                  runTransfer(
                                    { kind: 'BAG' },
                                    { kind: 'HOME_BOX', boxId: activeBox.id },
                                    item.id,
                                    5
                                  )
                                }
                                className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                              >
                                ×5
                              </button>
                            )}
                            {item.quantity > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  runTransfer(
                                    { kind: 'BAG' },
                                    { kind: 'HOME_BOX', boxId: activeBox.id },
                                    item.id,
                                    item.quantity
                                  )
                                }
                                className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                              >
                                Max
                              </button>
                            )}
                          </>
                        )}
                        {hasVehicleHiddenStorage && (
                          <button
                            type="button"
                            onClick={() =>
                              runTransfer(
                                { kind: 'BAG' },
                                { kind: 'VEHICLE', busId: activeVehicleId },
                                item.id,
                                1
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold cursor-pointer"
                          >
                            → Vehicle ×1
                          </button>
                        )}
                        {onDeleteItem && (
                          <>
                            <button
                              type="button"
                              onClick={() => runDelete({ kind: 'BAG' }, item.id, 1)}
                              className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Del ×1
                            </button>
                            {item.quantity > 1 && (
                              <button
                                type="button"
                                onClick={() => runDelete({ kind: 'BAG' }, item.id, item.quantity)}
                                className="px-2 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600/45 border border-rose-400/50 text-rose-100 text-[10px] font-bold cursor-pointer"
                              >
                                Del All
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : !hasVehicleHiddenStorage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
                <Lock className="w-8 h-8 text-amber-300/70" />
                <div className="text-xs font-bold text-white">
                  {activeVehicleName} Hidden Storage Not Installed
                </div>
                <p className="text-[11px] text-stone-400 max-w-xs">
                  Visit a <strong className="text-amber-300">Mechanic Workshop</strong> or{' '}
                  <strong className="text-amber-300">Alaba Custom Car Shop</strong> to install a Hidden
                  Storage Compartment (Max {VEHICLE_STORAGE_MAX_ITEMS} items · ₦35,000).
                </p>
              </div>
            ) : vehItems.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-center p-6 text-xs text-stone-400">
                {activeVehicleName} Hidden Storage is empty ({vehUsed}/{VEHICLE_STORAGE_MAX_ITEMS} items).
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                {vehItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-stone-900 border border-white/10 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl shrink-0">{item.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{item.name}</div>
                          <div className="text-[10px] text-stone-400 truncate flex items-center gap-1.5">
                            <span>{item.category === 'CONTRABAND' ? '🕶️ Concealed Contraband' : item.category}</span>
                            {(() => {
                              const f = getFoodFreshnessInfo(item, currentDay);
                              return f.isCooked ? (
                                <span className={f.daysLeft <= 1 ? 'text-amber-300 font-mono' : 'text-emerald-300 font-mono'}>
                                  · {f.label}
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-300 font-mono text-xs font-black tabular-nums shrink-0">
                        ×{item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {activeBox && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              runTransfer(
                                { kind: 'VEHICLE', busId: activeVehicleId },
                                { kind: 'HOME_BOX', boxId: activeBox.id },
                                item.id,
                                1
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                          >
                            → {activeBox.label} ×1
                          </button>
                          {item.quantity > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                runTransfer(
                                  { kind: 'VEHICLE', busId: activeVehicleId },
                                  { kind: 'HOME_BOX', boxId: activeBox.id },
                                  item.id,
                                  item.quantity
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                            >
                              Max
                            </button>
                          )}
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          runTransfer(
                            { kind: 'VEHICLE', busId: activeVehicleId },
                            { kind: 'BAG' },
                            item.id,
                            1
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer"
                      >
                        → Bag ×1
                      </button>
                      {onDeleteItem && (
                        <>
                          <button
                            type="button"
                            onClick={() => runDelete({ kind: 'VEHICLE', busId: activeVehicleId }, item.id, 1)}
                            className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Del ×1
                          </button>
                          {item.quantity > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                runDelete(
                                  { kind: 'VEHICLE', busId: activeVehicleId },
                                  item.id,
                                  item.quantity
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600/45 border border-rose-400/50 text-rose-100 text-[10px] font-bold cursor-pointer"
                            >
                              Del All
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
