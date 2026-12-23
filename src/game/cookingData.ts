import { HomeStorageBox, InventoryItem, StoredItemRecord } from '../types/game';

export const COOKED_FOOD_SPOIL_DAYS = 3;
export const FRIDGE_BASE_CAPACITY = 15;
export const FRIDGE_UPGRADED_CAPACITY = 35;
export const CUPBOARD_BASE_CAPACITY = 200;
export const CUPBOARD_UPGRADED_CAPACITY = 250;

export function getFridgeCapacity(
  ownedFurniture: string[] = [],
  homeTierIndex = 0
): number {
  if (
    homeTierIndex >= 2 ||
    ownedFurniture.includes('mini_fridge_cooker') ||
    ownedFurniture.includes('chest_freezer')
  ) {
    return FRIDGE_UPGRADED_CAPACITY;
  }
  return FRIDGE_BASE_CAPACITY;
}

export function getCupboardCapacity(homeTierIndex = 0): number {
  return homeTierIndex >= 2 ? CUPBOARD_UPGRADED_CAPACITY : CUPBOARD_BASE_CAPACITY;
}

export function getBaseFoodId(itemId: string): string {
  const idx = itemId.indexOf('::d');
  return idx >= 0 ? itemId.slice(0, idx) : itemId;
}

export function makeCookedFoodId(baseId: string, cookedDay: number): string {
  const cleanBase = getBaseFoodId(baseId);
  return `${cleanBase}::d${Math.max(1, Math.floor(cookedDay))}`;
}

export function isShelfStableDrinkOrPackaged(itemId: string, name: string): boolean {
  const base = getBaseFoodId(itemId).toLowerCase();
  const lowerName = (name || '').toLowerCase();
  return (
    base === 'bokuaa-water-pack' ||
    base === 'yokoya-zobo-water' ||
    base === 'item-pure-water' ||
    base === 'item-energy-drink' ||
    base === 'bokuaa-gala-malt' ||
    lowerName.includes('bottled water') ||
    lowerName.includes('pure water') ||
    lowerName.includes('zobo') ||
    lowerName.includes('energy drink')
  );
}

export function stampCookedFoodFields<
  T extends {
    id: string;
    isCookedFood?: boolean;
    cookedDay?: number;
    spoilDay?: number;
  }
>(item: T, cookedDay: number): T {
  const cleanDay = Math.max(1, Math.floor(cookedDay));
  return {
    ...item,
    id: makeCookedFoodId(item.id, cleanDay),
    isCookedFood: true,
    cookedDay: cleanDay,
    spoilDay: cleanDay + COOKED_FOOD_SPOIL_DAYS,
  };
}

export function isItemCookedFood(
  item: Pick<StoredItemRecord, 'id' | 'category' | 'isCookedFood' | 'spoilDay' | 'cookedDay'>
): boolean {
  return Boolean(
    item.isCookedFood ||
      typeof item.spoilDay === 'number' ||
      typeof item.cookedDay === 'number' ||
      item.id.includes('::d')
  );
}

export interface FoodFreshnessInfo {
  isCooked: boolean;
  daysLeft: number;
  expired: boolean;
  label: string;
}

export function getFoodFreshnessInfo(
  item: Pick<StoredItemRecord, 'id' | 'category' | 'isCookedFood' | 'spoilDay' | 'cookedDay'>,
  currentDay: number
): FoodFreshnessInfo {
  if (!isItemCookedFood(item)) {
    return { isCooked: false, daysLeft: 999, expired: false, label: '' };
  }
  const cleanCurrent = Math.max(1, Math.floor(currentDay || 1));
  const spoilDay =
    typeof item.spoilDay === 'number'
      ? item.spoilDay
      : (item.cookedDay ?? cleanCurrent) + COOKED_FOOD_SPOIL_DAYS;
  const daysLeft = Math.max(0, spoilDay - cleanCurrent);
  const expired = cleanCurrent >= spoilDay;
  const label = expired
    ? 'Spoiled'
    : daysLeft === 1
    ? 'Spoils tomorrow (1d)'
    : `${daysLeft}d fresh`;
  return { isCooked: true, daysLeft, expired, label };
}

export interface IngredientSpec {
  id: string;
  name: string;
  icon: string;
  whereToBuy: string;
}

export const STOVE_INGREDIENTS: Record<string, IngredientSpec> = {
  'item-indomie': {
    id: 'item-indomie',
    name: 'Indomie Noodles',
    icon: '🍜',
    whereToBuy: 'Bokuaa Supermarket or Maryland Food Market',
  },
  'item-eggs': {
    id: 'item-eggs',
    name: 'Farm Fresh Eggs',
    icon: '🥚',
    whereToBuy: 'Bokuaa Supermarket or Maryland Food Market',
  },
  'item-yam': {
    id: 'item-yam',
    name: 'Tuber of Abuja Yam',
    icon: '🍠',
    whereToBuy: 'Oshodi Central Market',
  },
  'item-plantain': {
    id: 'item-plantain',
    name: 'Ripe Plantain (Dodo)',
    icon: '🍌',
    whereToBuy: 'Oshodi Central Market',
  },
  'item-rice': {
    id: 'item-rice',
    name: 'Long-Grain Rice (2kg)',
    icon: '🍚',
    whereToBuy: 'Bokuaa Supermarket, Maryland, or Oshodi Market',
  },
  'item-tomato-pepper': {
    id: 'item-tomato-pepper',
    name: 'Tomato & Pepper Mix',
    icon: '🍅',
    whereToBuy: 'Bokuaa Supermarket, Maryland, or Oshodi Market',
  },
  'item-seasoning-oil': {
    id: 'item-seasoning-oil',
    name: 'Cooking Oil & Seasoning',
    icon: '🧂',
    whereToBuy: 'Bokuaa Supermarket, Maryland, or Oshodi Market',
  },
  'item-garri': {
    id: 'item-garri',
    name: 'Ijebu Yellow Garri',
    icon: '🥣',
    whereToBuy: 'Bokuaa Supermarket or Oshodi Central Market',
  },
  'item-beef-chicken': {
    id: 'item-beef-chicken',
    name: 'Beef & Chicken Cut Pack',
    icon: '🍖',
    whereToBuy: 'Bokuaa Supermarket, Maryland, or Oshodi Market',
  },
};

export interface StoveRecipeIngredient {
  ingredientId: string;
  qty: number;
}

export interface StoveRecipe {
  id: string;
  cookedItemId: string;
  name: string;
  icon: string;
  description: string;
  ingredients: StoveRecipeIngredient[];
  portions: number;
  hungerGain: number;
  energyGain: number;
  funGain: number;
  cookMinutes: number;
}

export const STOVE_RECIPES: StoveRecipe[] = [
  {
    id: 'recipe-indomie-egg',
    cookedItemId: 'cooked-indomie-egg',
    name: 'Indomie & Fried Egg Special',
    icon: '🍳',
    description: 'Hot peppered Indomie noodles topped with sunny fried eggs.',
    ingredients: [
      { ingredientId: 'item-indomie', qty: 2 },
      { ingredientId: 'item-eggs', qty: 2 },
    ],
    portions: 1,
    hungerGain: 55,
    energyGain: 40,
    funGain: 18,
    cookMinutes: 15,
  },
  {
    id: 'recipe-yam-egg-sauce',
    cookedItemId: 'cooked-yam-egg-sauce',
    name: 'Boiled Yam & Pepper Egg Sauce',
    icon: '🍠',
    description: 'Fluffy Abuja yam slices paired with rich tomato-pepper egg sauce.',
    ingredients: [
      { ingredientId: 'item-yam', qty: 1 },
      { ingredientId: 'item-eggs', qty: 2 },
      { ingredientId: 'item-tomato-pepper', qty: 1 },
    ],
    portions: 2,
    hungerGain: 68,
    energyGain: 34,
    funGain: 18,
    cookMinutes: 25,
  },
  {
    id: 'recipe-dodo-eggs',
    cookedItemId: 'cooked-dodo-eggs',
    name: 'Sweet Fried Dodo & Scrambled Eggs',
    icon: '🍌',
    description: 'Golden ripe plantain cubes with spiced scrambled farm eggs.',
    ingredients: [
      { ingredientId: 'item-plantain', qty: 1 },
      { ingredientId: 'item-eggs', qty: 2 },
      { ingredientId: 'item-seasoning-oil', qty: 1 },
    ],
    portions: 2,
    hungerGain: 58,
    energyGain: 30,
    funGain: 16,
    cookMinutes: 20,
  },
  {
    id: 'recipe-home-jollof',
    cookedItemId: 'cooked-home-jollof',
    name: 'Home-Cooked Lagos Jollof & Beef',
    icon: '🍛',
    description: 'Rich pot of spiced party-style jollof rice with tender beef cuts.',
    ingredients: [
      { ingredientId: 'item-rice', qty: 1 },
      { ingredientId: 'item-tomato-pepper', qty: 1 },
      { ingredientId: 'item-seasoning-oil', qty: 1 },
      { ingredientId: 'item-beef-chicken', qty: 1 },
    ],
    portions: 3,
    hungerGain: 75,
    energyGain: 35,
    funGain: 24,
    cookMinutes: 35,
  },
  {
    id: 'recipe-rice-stew-dodo',
    cookedItemId: 'cooked-rice-stew-dodo',
    name: 'White Rice, Pepper Stew & Dodo',
    icon: '🥘',
    description: 'Sunday-style Lagos rice & spicy beef stew with fried plantain.',
    ingredients: [
      { ingredientId: 'item-rice', qty: 1 },
      { ingredientId: 'item-tomato-pepper', qty: 1 },
      { ingredientId: 'item-plantain', qty: 1 },
      { ingredientId: 'item-beef-chicken', qty: 1 },
    ],
    portions: 3,
    hungerGain: 80,
    energyGain: 38,
    funGain: 22,
    cookMinutes: 35,
  },
  {
    id: 'recipe-eba-beef-stew',
    cookedItemId: 'cooked-eba-beef-stew',
    name: 'Hot Yellow Eba & Pepper Beef Stew',
    icon: '🍲',
    description: 'Thick Ijebu garri swallow served with sizzling peppered beef stew.',
    ingredients: [
      { ingredientId: 'item-garri', qty: 1 },
      { ingredientId: 'item-tomato-pepper', qty: 1 },
      { ingredientId: 'item-seasoning-oil', qty: 1 },
      { ingredientId: 'item-beef-chicken', qty: 1 },
    ],
    portions: 2,
    hungerGain: 78,
    energyGain: 32,
    funGain: 20,
    cookMinutes: 25,
  },
];

export function getCombinedIngredientCounts(
  bagInventory: InventoryItem[] = [],
  fridgeItems: StoredItemRecord[] = [],
  cupboardItems: StoredItemRecord[] = []
): Record<string, number> {
  const counts: Record<string, number> = {};
  const addFrom = (list: Array<{ id: string; quantity: number; isCookedFood?: boolean }>) => {
    for (const item of list) {
      if (!item || item.quantity <= 0 || item.isCookedFood) continue;
      const baseId = getBaseFoodId(item.id);
      counts[baseId] = (counts[baseId] || 0) + Math.max(0, Math.floor(item.quantity));
    }
  };
  addFrom(cupboardItems);
  addFrom(fridgeItems);
  addFrom(bagInventory);
  return counts;
}

export function canCookStoveRecipe(
  recipe: StoveRecipe,
  counts: Record<string, number>
): boolean {
  return recipe.ingredients.every(
    (req) => (counts[req.ingredientId] || 0) >= req.qty
  );
}

export function consumeIngredientsAcrossStorage(
  params: {
    bagInventory: InventoryItem[];
    fridgeItems: StoredItemRecord[];
    cupboardItems: StoredItemRecord[];
  },
  requirements: StoveRecipeIngredient[]
): {
  ok: boolean;
  missingNames: string[];
  nextBagInventory: InventoryItem[];
  nextFridgeItems: StoredItemRecord[];
  nextCupboardItems: StoredItemRecord[];
} {
  const counts = getCombinedIngredientCounts(
    params.bagInventory,
    params.fridgeItems,
    params.cupboardItems
  );
  const missingNames: string[] = [];
  for (const req of requirements) {
    const have = counts[req.ingredientId] || 0;
    if (have < req.qty) {
      const spec = STOVE_INGREDIENTS[req.ingredientId];
      missingNames.push(`${spec?.name || req.ingredientId} (${have}/${req.qty})`);
    }
  }
  if (missingNames.length > 0) {
    return {
      ok: false,
      missingNames,
      nextBagInventory: params.bagInventory,
      nextFridgeItems: params.fridgeItems,
      nextCupboardItems: params.cupboardItems,
    };
  }

  let nextCupboard = params.cupboardItems.map((x) => ({ ...x }));
  let nextFridge = params.fridgeItems.map((x) => ({ ...x }));
  let nextBag = params.bagInventory.map((x) => ({ ...x }));

  const takeFromList = <T extends { id: string; quantity: number; isCookedFood?: boolean }>(
    list: T[],
    ingredientId: string,
    needed: number
  ): { next: T[]; remaining: number } => {
    let rem = needed;
    const out: T[] = [];
    for (const entry of list) {
      if (rem > 0 && !entry.isCookedFood && getBaseFoodId(entry.id) === ingredientId && entry.quantity > 0) {
        const take = Math.min(entry.quantity, rem);
        rem -= take;
        const left = entry.quantity - take;
        if (left > 0) {
          out.push({ ...entry, quantity: left });
        }
      } else {
        out.push(entry);
      }
    }
    return { next: out, remaining: rem };
  };

  for (const req of requirements) {
    let left = req.qty;
    const r1 = takeFromList(nextCupboard, req.ingredientId, left);
    nextCupboard = r1.next;
    left = r1.remaining;

    if (left > 0) {
      const r2 = takeFromList(nextFridge, req.ingredientId, left);
      nextFridge = r2.next;
      left = r2.remaining;
    }
    if (left > 0) {
      const r3 = takeFromList(nextBag, req.ingredientId, left);
      nextBag = r3.next;
      left = r3.remaining;
    }
  }

  return {
    ok: true,
    missingNames: [],
    nextBagInventory: nextBag,
    nextFridgeItems: nextFridge,
    nextCupboardItems: nextCupboard,
  };
}

export function purgeSpoiledCookedFood(
  params: {
    bagInventory: InventoryItem[];
    fridgeItems: StoredItemRecord[];
    cupboardItems: StoredItemRecord[];
    vehicleStorageItems: Record<string, StoredItemRecord[]>;
    homeStorageBoxes: HomeStorageBox[];
  },
  currentDay: number
): {
  changed: boolean;
  spoiledNames: string[];
  nextBagInventory: InventoryItem[];
  nextFridgeItems: StoredItemRecord[];
  nextCupboardItems: StoredItemRecord[];
  nextVehicleStorageItems: Record<string, StoredItemRecord[]>;
  nextHomeStorageBoxes: HomeStorageBox[];
} {
  const cleanDay = Math.max(1, Math.floor(currentDay || 1));
  const spoiledNames: string[] = [];
  let changed = false;

  const filterList = <T extends StoredItemRecord | InventoryItem>(list: T[], locLabel: string): T[] => {
    const kept: T[] = [];
    for (const item of list || []) {
      if (!item || item.quantity <= 0) continue;
      const freshness = getFoodFreshnessInfo(item, cleanDay);
      if (freshness.isCooked && freshness.expired) {
        changed = true;
        spoiledNames.push(`${item.name} ×${item.quantity} (${locLabel})`);
      } else {
        kept.push(item);
      }
    }
    return kept;
  };

  const nextBagInventory = filterList(params.bagInventory || [], 'Bag');
  const nextFridgeItems = filterList(params.fridgeItems || [], 'Fridge');
  const nextCupboardItems = filterList(params.cupboardItems || [], 'Cupboard');

  const nextVehicleStorageItems: Record<string, StoredItemRecord[]> = {};
  for (const [busId, items] of Object.entries(params.vehicleStorageItems || {})) {
    nextVehicleStorageItems[busId] = filterList(items || [], 'Vehicle');
  }

  const nextHomeStorageBoxes = (params.homeStorageBoxes || []).map((box) => ({
    ...box,
    items: filterList(box.items || [], box.label || 'Home Box'),
  }));

  return {
    changed,
    spoiledNames,
    nextBagInventory,
    nextFridgeItems,
    nextCupboardItems,
    nextVehicleStorageItems,
    nextHomeStorageBoxes,
  };
}
