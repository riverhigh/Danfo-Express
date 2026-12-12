import React, { useMemo, useState } from 'react';
import {
  InventoryItem,
  StoredItemRecord,
} from '../types/game';
import {
  canCookStoveRecipe,
  COOKED_FOOD_SPOIL_DAYS,
  getCombinedIngredientCounts,
  getFoodFreshnessInfo,
  STOVE_INGREDIENTS,
  STOVE_RECIPES,
  StoveRecipe,
} from '../game/cookingData';
import {
  BAG_MAX_ITEMS,
  getBagTotalItems,
  getStoredListUsed,
  StorageLocationTarget,
} from '../game/storageSystem';
import {
  Archive,
  ChefHat,
  Flame,
  Package,
  Snowflake,
  Utensils,
  X,
} from 'lucide-react';

export type KitchenCookDestination = 'EAT_NOW' | 'BAG' | 'FRIDGE' | 'CUPBOARD';

interface HomeKitchenModalProps {
  isOpen: boolean;
  initialTab?: 'STOVE' | 'FRIDGE' | 'CUPBOARD';
  onClose: () => void;
  currentDay: number;
  bagInventory: InventoryItem[];
  fridgeItems: StoredItemRecord[];
  cupboardItems: StoredItemRecord[];
  fridgeCapacity: number;
  cupboardCapacity: number;
  bagUsedTotal?: number;
  hasUpgradedKitchen?: boolean;
  onCookAtStove: (
    recipeId: string,
    destination: KitchenCookDestination
  ) => { ok: boolean; msg: string };
  onEatStoredFood: (
    source: 'FRIDGE' | 'CUPBOARD',
    itemId: string
  ) => { ok: boolean; msg: string };
  onEatBagFood: (itemId: string) => { ok: boolean; msg: string };
  onTransferStorageItem: (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
}

export const HomeKitchenModal: React.FC<HomeKitchenModalProps> = ({
  isOpen,
  initialTab = 'STOVE',
  onClose,
  currentDay,
  bagInventory,
  fridgeItems,
  cupboardItems,
  fridgeCapacity,
  cupboardCapacity,
  bagUsedTotal,
  hasUpgradedKitchen = false,
  onCookAtStove,
  onEatStoredFood,
  onEatBagFood,
  onTransferStorageItem,
}) => {
  const [tab, setTab] = useState<'STOVE' | 'FRIDGE' | 'CUPBOARD'>(initialTab);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setFeedback(null);
    }
  }, [isOpen, initialTab]);

  const ingredientCounts = useMemo(
    () => getCombinedIngredientCounts(bagInventory, fridgeItems, cupboardItems),
    [bagInventory, fridgeItems, cupboardItems]
  );

  const bagFoodItems = useMemo(
    () =>
      (bagInventory || []).filter(
        (i) => i && i.quantity > 0 && (i.category === 'MEAL' || i.category === 'GROCERY')
      ),
    [bagInventory]
  );

  const fridgeUsed = useMemo(() => getStoredListUsed(fridgeItems), [fridgeItems]);
  const cupboardUsed = useMemo(() => getStoredListUsed(cupboardItems), [cupboardItems]);
  const bagUsed = bagUsedTotal ?? getBagTotalItems(bagInventory, {}, 0);

  if (!isOpen) return null;

  const renderFreshnessBadge = (item: StoredItemRecord | InventoryItem) => {
    const info = getFoodFreshnessInfo(item, currentDay);
    if (!info.isCooked) return null;
    return (
      <span
        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums shrink-0 ${
          info.expired
            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            : info.daysLeft <= 1
            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
        }`}
      >
        {info.label}
      </span>
    );
  };

  const renderStoredSection = (
    location: 'FRIDGE' | 'CUPBOARD',
    items: StoredItemRecord[],
    used: number,
    capacity: number
  ) => {
    const otherLoc: 'FRIDGE' | 'CUPBOARD' = location === 'FRIDGE' ? 'CUPBOARD' : 'FRIDGE';
    const otherLabel = otherLoc === 'FRIDGE' ? 'Fridge' : 'Cupboard';
    return (
      <div className="space-y-4">
        <div className="p-3 rounded-2xl bg-stone-950/70 border border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              {location === 'FRIDGE' ? (
                <Snowflake className="w-4 h-4 text-sky-300 shrink-0" />
              ) : (
                <Archive className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span>{location === 'FRIDGE' ? 'Home Fridge' : 'Kitchen Cupboard'}</span>
            </div>
            <p className="text-[11px] text-sky-200/75 mt-0.5">
              {location === 'FRIDGE'
                ? `Store Chowdeck orders & cooked meals here. Cooked food spoils after ${COOKED_FOOD_SPOIL_DAYS} days.`
                : `Store dry ingredients (rice, noodles, garri, oil) & snacks. Cooked dishes also spoil after ${COOKED_FOOD_SPOIL_DAYS} days.`}
            </p>
          </div>
          <span className="text-xs font-mono font-black text-amber-300 tabular-nums shrink-0">
            {used}/{capacity}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="p-6 rounded-2xl bg-stone-950/60 border border-white/10 text-center text-xs text-stone-400">
            Your {location === 'FRIDGE' ? 'Fridge' : 'Cupboard'} is empty. Move Chowdeck food or groceries from your Bag below, or cook a dish on the Stove.
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => {
              const freshness = getFoodFreshnessInfo(item, currentDay);
              const isEdible = item.category === 'MEAL' || item.category === 'GROCERY';
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-stone-950/85 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">{item.name}</span>
                        <span className="text-[11px] font-mono font-black text-amber-300 tabular-nums">
                          ×{item.quantity}
                        </span>
                        {renderFreshnessBadge(item)}
                      </div>
                      <div className="text-[10px] text-stone-400 truncate mt-0.5">
                        {item.effect || item.description || item.category}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                    {isEdible && !freshness.expired && (
                      <button
                        type="button"
                        onClick={() => setFeedback(onEatStoredFood(location, item.id))}
                        className="min-h-[38px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Utensils className="w-3.5 h-3.5 shrink-0" />
                        <span>Eat ×1</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setFeedback(
                          onTransferStorageItem(
                            { kind: location },
                            { kind: 'BAG' },
                            item.id,
                            1
                          )
                        )
                      }
                      className="min-h-[38px] px-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[11px] font-bold cursor-pointer"
                    >
                      → Bag
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFeedback(
                          onTransferStorageItem(
                            { kind: location },
                            { kind: otherLoc },
                            item.id,
                            1
                          )
                        )
                      }
                      className="min-h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-200 text-[11px] font-bold cursor-pointer"
                    >
                      → {otherLabel}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Move from Driver Bag */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-sky-200">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4 text-sky-300" />
              <span>Food &amp; Groceries in Driver Bag ({bagUsed}/{BAG_MAX_ITEMS})</span>
            </span>
          </div>
          {bagFoodItems.length === 0 ? (
            <div className="text-[11px] text-stone-400 px-1">
              No meals or groceries in your Bag right now. Order on Chowdeck or shop at Bokuaa / Oshodi Market.
            </div>
          ) : (
            <div className="space-y-1.5">
              {bagFoodItems.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-stone-900/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">{item.name}</span>
                        <span className="text-[10px] font-mono text-amber-300 tabular-nums">×{item.quantity}</span>
                        {renderFreshnessBadge(item)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                    <button
                      type="button"
                      onClick={() => setFeedback(onEatBagFood(item.id))}
                      className="min-h-[36px] px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-black cursor-pointer"
                    >
                      Eat ×1
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFeedback(
                          onTransferStorageItem(
                            { kind: 'BAG' },
                            { kind: location },
                            item.id,
                            1
                          )
                        )
                      }
                      className="min-h-[36px] px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                    >
                      Store ×1
                    </button>
                    {item.quantity > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFeedback(
                            onTransferStorageItem(
                              { kind: 'BAG' },
                              { kind: location },
                              item.id,
                              item.quantity
                            )
                          )
                        }
                        className="min-h-[36px] px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                      >
                        Store All
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[75] bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#121936] border-2 border-amber-400/55 rounded-3xl max-w-3xl w-full max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#0d1329] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-['Bungee'] text-sm sm:text-base text-white truncate">
                HOME KITCHEN &amp; STOVE
              </h3>
              <p className="text-[11px] text-sky-200/75 truncate">
                {hasUpgradedKitchen ? 'Full Kitchen' : 'Starter Stove & Pantry'} · Cooked food stays fresh {COOKED_FOOD_SPOIL_DAYS} days
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl text-stone-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close kitchen modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 py-2.5 bg-[#161f42] border-b border-white/10 grid grid-cols-3 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab('STOVE')}
            className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'STOVE'
                ? 'bg-amber-400 text-stone-950 shadow'
                : 'bg-stone-950/60 text-sky-100 border border-white/10 hover:bg-stone-900'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span className="truncate">Stove</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('FRIDGE')}
            className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              tab === 'FRIDGE'
                ? 'bg-sky-400 text-stone-950 shadow'
                : 'bg-stone-950/60 text-sky-100 border border-white/10 hover:bg-stone-900'
            }`}
          >
            <Snowflake className="w-4 h-4 shrink-0" />
            <span className="truncate">Fridge {fridgeUsed}/{fridgeCapacity}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('CUPBOARD')}
            className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              tab === 'CUPBOARD'
                ? 'bg-emerald-400 text-stone-950 shadow'
                : 'bg-stone-950/60 text-sky-100 border border-white/10 hover:bg-stone-900'
            }`}
          >
            <Archive className="w-4 h-4 shrink-0" />
            <span className="truncate">Cupboard {cupboardUsed}/{cupboardCapacity}</span>
          </button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 ${
              feedback.ok
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {tab === 'STOVE' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-stone-950/70 border border-white/10 text-[11px] text-sky-200/85">
                Ingredients are pulled automatically across your <strong className="text-white">Cupboard, Fridge &amp; Bag</strong>. Buy missing ingredients at <strong className="text-amber-300">Bokuaa Supermarket</strong>, <strong className="text-amber-300">Maryland Market</strong>, or <strong className="text-amber-300">Oshodi Central Market</strong>.
              </div>

              {STOVE_RECIPES.map((recipe: StoveRecipe) => {
                const ready = canCookStoveRecipe(recipe, ingredientCounts);
                return (
                  <div
                    key={recipe.id}
                    className={`p-3.5 rounded-2xl border space-y-3 ${
                      ready
                        ? 'bg-stone-950/85 border-emerald-400/35'
                        : 'bg-stone-950/65 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-3xl shrink-0">{recipe.icon}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-white">{recipe.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 font-mono text-[10px] font-bold tabular-nums">
                              Makes {recipe.portions} {recipe.portions === 1 ? 'portion' : 'portions'}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-400 mt-0.5">{recipe.description}</p>
                          <div className="text-[10px] font-mono text-emerald-300 mt-1 tabular-nums">
                            +{recipe.hungerGain} Hunger · +{recipe.energyGain} Energy · +{recipe.funGain} Fun · {recipe.cookMinutes}m
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ingredients Needed */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {recipe.ingredients.map((req) => {
                        const spec = STOVE_INGREDIENTS[req.ingredientId];
                        const have = ingredientCounts[req.ingredientId] || 0;
                        const ok = have >= req.qty;
                        return (
                          <div
                            key={req.ingredientId}
                            className={`px-2.5 py-1.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                              ok
                                ? 'bg-emerald-950/35 border-emerald-500/30 text-emerald-200'
                                : 'bg-rose-950/25 border-rose-500/25 text-rose-200'
                            }`}
                            title={spec?.whereToBuy}
                          >
                            <span className="truncate">
                              {spec?.icon || '🥗'} {spec?.name || req.ingredientId}
                            </span>
                            <span className="font-mono font-bold tabular-nums shrink-0">
                              {have}/{req.qty}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Cook Actions */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => setFeedback(onCookAtStove(recipe.id, 'EAT_NOW'))}
                        className={`min-h-[44px] px-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          ready
                            ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                            : 'bg-stone-800/80 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        <span>Cook &amp; Eat</span>
                      </button>

                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => setFeedback(onCookAtStove(recipe.id, 'FRIDGE'))}
                        className={`min-h-[44px] px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          ready
                            ? 'bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200'
                            : 'bg-stone-800/60 text-stone-500 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        <span>→ Fridge</span>
                      </button>

                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => setFeedback(onCookAtStove(recipe.id, 'CUPBOARD'))}
                        className={`min-h-[44px] px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          ready
                            ? 'bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200'
                            : 'bg-stone-800/60 text-stone-500 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        <span>→ Cupboard</span>
                      </button>

                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => setFeedback(onCookAtStove(recipe.id, 'BAG'))}
                        className={`min-h-[44px] px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          ready
                            ? 'bg-white/10 hover:bg-white/20 border border-white/15 text-stone-100'
                            : 'bg-stone-800/60 text-stone-500 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        <span>→ Bag</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'FRIDGE' && renderStoredSection('FRIDGE', fridgeItems, fridgeUsed, fridgeCapacity)}
          {tab === 'CUPBOARD' && renderStoredSection('CUPBOARD', cupboardItems, cupboardUsed, cupboardCapacity)}
        </div>
      </div>
    </div>
  );
};
