import {
  AlabaGoodsId,
  DrugItemId,
  HomeStorageBox,
  InventoryItem,
  RamazonItemId,
  StoredItemCategory,
  StoredItemRecord,
} from '../types/game';
import { REPAIR_KIT_ITEM_ID } from './config';
import { DRUG_MAP } from './economyData';

export const BAG_MAX_ITEMS = 30;
export const VEHICLE_STORAGE_MAX_ITEMS = 10;

/** Normal vehicle item storage caps: Keke 10, Danfo 30, Rambo Bus 20, Cars ≤50, Sprinter Van 100. */
export function getVehicleStorageCapacity(busId?: string): number {
  const id = (busId || '').toUpperCase();
  if (id === 'SPRINTER_CARGO_MAXI') return 100; // Only vehicle above 50
  if (id === 'KEKE_NAPEP' || id.includes('KEKE') || id.includes('NAPEP') || id.includes('TRICYCLE')) return 10;
  if (id === 'RAMBO_BUS' || id === 'OSHODI_BEAST' || id.includes('RAMBO')) return 20;
  if (id.includes('DANFO') || id.includes('RUSTIC') || id === 'HIGH_RISER_COASTER' || id === 'TURBO_SPRINTER' || id.includes('BUS') || id.includes('COASTER')) return 30;
  return 50; // Standard cars capped up to 50 items max
}

export function getVehicleHiddenStorageCapacity(busId?: string): number {
  if (busId === 'SPRINTER_CARGO_MAXI') return 30;
  if (busId === 'TURBO_SPRINTER') return 15;
  return 10;
}
export const HOME_BOX_MAX_ITEMS = 100;
export const MAX_HOME_STORAGE_BOXES = 6;
export const HOME_STORAGE_BOX_PRICE_NAIRA = 500_000;
export const VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA = 35_000;

export const KUSH_STORAGE_ITEM_ID = 'kush-grams';
export const DRUG_STORAGE_PREFIX = 'drug:';
export const RAMAZON_STORAGE_PREFIX = 'ramazon:';
export const ALABA_STORAGE_PREFIX = 'alaba:';

export function makeDrugStorageId(drugId: DrugItemId): string {
  return `${DRUG_STORAGE_PREFIX}${drugId}`;
}

export function makeRamazonStorageId(itemId: RamazonItemId): string {
  return `${RAMAZON_STORAGE_PREFIX}${itemId}`;
}

export function makeAlabaStorageId(itemId: AlabaGoodsId): string {
  return `${ALABA_STORAGE_PREFIX}${itemId}`;
}

export function extractRamazonItemId(storageId: string): RamazonItemId | null {
  if (!storageId.startsWith(RAMAZON_STORAGE_PREFIX)) return null;
  return storageId.slice(RAMAZON_STORAGE_PREFIX.length) as RamazonItemId;
}

export function extractAlabaGoodsId(storageId: string): AlabaGoodsId | null {
  if (!storageId.startsWith(ALABA_STORAGE_PREFIX)) return null;
  return storageId.slice(ALABA_STORAGE_PREFIX.length) as AlabaGoodsId;
}

export function buildRamazonStoredItem(params: {
  itemId: RamazonItemId;
  name: string;
  icon: string;
  quantity: number;
  description?: string;
  effect?: string;
}): StoredItemRecord {
  return {
    id: makeRamazonStorageId(params.itemId),
    name: params.name,
    icon: params.icon,
    category: 'RAMAZON_CARGO',
    quantity: Math.max(0, Math.round(params.quantity)),
    description: params.description || 'Ramazon imported retail cargo',
    effect: params.effect,
    ramazonItemId: params.itemId,
  };
}

export function buildAlabaStoredItem(params: {
  itemId: AlabaGoodsId;
  name: string;
  icon: string;
  quantity: number;
  description?: string;
  effect?: string;
}): StoredItemRecord {
  return {
    id: makeAlabaStorageId(params.itemId),
    name: params.name,
    icon: params.icon,
    category: 'ALABA_CARGO',
    quantity: Math.max(0, Math.round(params.quantity)),
    description: params.description || 'Alaba / Apapa imported bulk goods',
    effect: params.effect,
    alabaGoodsId: params.itemId,
  };
}

export function buildDrugStoredItem(drugId: DrugItemId, quantity: number): StoredItemRecord {
  const spec = DRUG_MAP[drugId];
  return {
    id: makeDrugStorageId(drugId),
    name: spec?.streetAlias || spec?.name || drugId,
    icon: spec?.icon || '📦',
    category: 'CONTRABAND',
    quantity,
    description: spec ? `${spec.name} · High-risk contraband` : 'Contraband package',
    effect: spec ? `Sell ~₦${spec.sellPriceNaira.toLocaleString()}/unit` : undefined,
    drugId,
  };
}

export function buildKushStoredItem(grams: number): StoredItemRecord {
  return {
    id: KUSH_STORAGE_ITEM_ID,
    name: 'Bulk Kush (g)',
    icon: '🌿',
    category: 'CONTRABAND',
    quantity: grams,
    description: 'Flip on quiet side-street corners for ₦1,200–₦2,000/g.',
    effect: '1 unit = 1g Kush',
    isKush: true,
  };
}

export function inventoryItemToStored(item: InventoryItem): StoredItemRecord {
  const ramId = extractRamazonItemId(item.id);
  const alabaId = extractAlabaGoodsId(item.id);
  return {
    id: item.id,
    name: item.name,
    icon: item.icon,
    category: ramId ? 'RAMAZON_CARGO' : alabaId ? 'ALABA_CARGO' : item.category,
    quantity: Math.max(0, Math.round(item.quantity)),
    description: item.description,
    effect: item.effect,
    ...(ramId ? { ramazonItemId: ramId } : {}),
    ...(alabaId ? { alabaGoodsId: alabaId } : {}),
    ...(item.isCookedFood ? { isCookedFood: true } : {}),
    ...(typeof item.cookedDay === 'number' ? { cookedDay: item.cookedDay } : {}),
    ...(typeof item.spoilDay === 'number' ? { spoilDay: item.spoilDay } : {}),
    ...(typeof item.hungerGain === 'number' ? { hungerGain: item.hungerGain } : {}),
    ...(typeof item.energyGain === 'number' ? { energyGain: item.energyGain } : {}),
    ...(typeof item.funGain === 'number' ? { funGain: item.funGain } : {}),
  };
}

export function getBagItemList(
  inventory: InventoryItem[] = [],
  drugInventory: Partial<Record<DrugItemId, number>> = {},
  kushGrams = 0
): StoredItemRecord[] {
  const out: StoredItemRecord[] = [];
  for (const item of inventory) {
    if (item && item.quantity > 0) {
      out.push(inventoryItemToStored(item));
    }
  }
  for (const [rawId, rawQty] of Object.entries(drugInventory || {})) {
    const qty = Math.max(0, Math.round(Number(rawQty) || 0));
    if (qty > 0) {
      out.push(buildDrugStoredItem(rawId as DrugItemId, qty));
    }
  }
  const cleanKush = Math.max(0, Math.round(kushGrams || 0));
  if (cleanKush > 0) {
    out.push(buildKushStoredItem(cleanKush));
  }
  return out;
}

export function getBagTotalItems(
  inventory: InventoryItem[] = [],
  drugInventory: Partial<Record<DrugItemId, number>> = {},
  kushGrams = 0
): number {
  const invCount = (inventory || []).reduce((s, i) => s + Math.max(0, Math.round(i?.quantity || 0)), 0);
  const drugCount = Object.values(drugInventory || {}).reduce<number>(
    (s, n) => s + Math.max(0, Math.round(Number(n) || 0)),
    0
  );
  const kushCount = Math.max(0, Math.round(kushGrams || 0));
  return invCount + drugCount + kushCount;
}

export function getVehicleStorageList(
  busId: string,
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>> = {},
  vehicleStorageItems: Record<string, StoredItemRecord[]> = {}
): StoredItemRecord[] {
  const out: StoredItemRecord[] = [];
  const drugs = vehicleHiddenStorage?.[busId] || {};
  for (const [rawId, rawQty] of Object.entries(drugs)) {
    const qty = Math.max(0, Math.round(Number(rawQty) || 0));
    if (qty > 0) {
      out.push(buildDrugStoredItem(rawId as DrugItemId, qty));
    }
  }
  const general = vehicleStorageItems?.[busId] || [];
  for (const entry of general) {
    if (entry && entry.quantity > 0) {
      out.push({ ...entry });
    }
  }
  return out;
}

export function getVehicleNormalStorageUsed(
  busId: string,
  vehicleStorageItems: Record<string, StoredItemRecord[]> = {}
): number {
  return (vehicleStorageItems?.[busId] || []).reduce(
    (s, item) => s + Math.max(0, Math.round(item?.quantity || 0)),
    0
  );
}

export function getVehicleHiddenStorageUsed(
  busId: string,
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>> = {}
): number {
  const drugs = vehicleHiddenStorage?.[busId] || {};
  return Object.values(drugs).reduce<number>(
    (s, n) => s + Math.max(0, Math.round(Number(n) || 0)),
    0
  );
}

export function getVehicleHiddenStorageFree(
  busId: string,
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>> = {}
): number {
  const cap = getVehicleHiddenStorageCapacity(busId);
  return Math.max(0, cap - getVehicleHiddenStorageUsed(busId, vehicleHiddenStorage));
}

export function getVehicleStorageUsed(
  busId: string,
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>> = {},
  vehicleStorageItems: Record<string, StoredItemRecord[]> = {}
): number {
  return getVehicleHiddenStorageUsed(busId, vehicleHiddenStorage) + getVehicleNormalStorageUsed(busId, vehicleStorageItems);
}

export function getVehicleStorageFree(
  busId: string,
  _vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>> = {},
  vehicleStorageItems: Record<string, StoredItemRecord[]> = {}
): number {
  const cap = getVehicleStorageCapacity(busId);
  return Math.max(0, cap - getVehicleNormalStorageUsed(busId, vehicleStorageItems));
}

export function getBoxUsedItems(box: HomeStorageBox): number {
  return (box?.items || []).reduce((s, item) => s + Math.max(0, Math.round(item?.quantity || 0)), 0);
}

export function getTotalHomeStorageUsed(boxes: HomeStorageBox[] = []): number {
  return (boxes || []).reduce((s, box) => s + getBoxUsedItems(box), 0);
}

export function getTotalHomeStorageCapacity(boxes: HomeStorageBox[] = []): number {
  return (boxes || []).length * HOME_BOX_MAX_ITEMS;
}

export function getTotalHomeStorageFree(boxes: HomeStorageBox[] = []): number {
  return Math.max(0, getTotalHomeStorageCapacity(boxes) - getTotalHomeStorageUsed(boxes));
}

export function addStoredItemToList(
  list: StoredItemRecord[],
  item: StoredItemRecord,
  qty: number
): StoredItemRecord[] {
  const addQty = Math.max(0, Math.round(qty));
  if (addQty <= 0) return list;
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    return list.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + addQty } : x));
  }
  return [...list, { ...item, quantity: addQty }];
}

export function removeStoredItemFromList(
  list: StoredItemRecord[],
  itemId: string,
  qty: number
): { next: StoredItemRecord[]; removed: StoredItemRecord | null; takenQty: number } {
  const target = list.find((x) => x.id === itemId);
  if (!target || target.quantity <= 0) {
    return { next: list, removed: null, takenQty: 0 };
  }
  const takenQty = Math.min(target.quantity, Math.max(1, Math.round(qty)));
  const remaining = target.quantity - takenQty;
  const next =
    remaining > 0
      ? list.map((x) => (x.id === itemId ? { ...x, quantity: remaining } : x))
      : list.filter((x) => x.id !== itemId);
  return { next, removed: { ...target, quantity: takenQty }, takenQty };
}

export function depositIntoHomeBoxes(
  boxes: HomeStorageBox[],
  item: StoredItemRecord,
  requestedQty: number
): { updatedBoxes: HomeStorageBox[]; depositedQty: number } {
  let left = Math.max(0, Math.round(requestedQty));
  if (left <= 0 || boxes.length === 0) {
    return { updatedBoxes: boxes, depositedQty: 0 };
  }
  const updatedBoxes = boxes.map((box) => {
    if (left <= 0) return box;
    const free = Math.max(0, HOME_BOX_MAX_ITEMS - getBoxUsedItems(box));
    if (free <= 0) return box;
    const put = Math.min(left, free);
    left -= put;
    return {
      ...box,
      items: addStoredItemToList(box.items || [], item, put),
    };
  });
  return { updatedBoxes, depositedQty: Math.max(0, Math.round(requestedQty)) - left };
}

export type StorageLocationTarget =
  | { kind: 'BAG' }
  | { kind: 'VEHICLE'; busId: string }
  | { kind: 'HOME_BOX'; boxId: string }
  | { kind: 'FRIDGE' }
  | { kind: 'CUPBOARD' };

export interface StorageTransferState {
  inventory: InventoryItem[];
  drugInventory: Partial<Record<DrugItemId, number>>;
  kushGrams: number;
  vehicleHiddenStorage: Record<string, Partial<Record<DrugItemId, number>>>;
  vehicleStorageItems: Record<string, StoredItemRecord[]>;
  homeStorageBoxes: HomeStorageBox[];
  installedHiddenStorageVehicles: Record<string, boolean>;
  fridgeItems?: StoredItemRecord[];
  cupboardItems?: StoredItemRecord[];
  fridgeCapacity?: number;
  cupboardCapacity?: number;
}

export interface StorageTransferResult {
  ok: boolean;
  movedQty: number;
  msg: string;
  nextState: StorageTransferState;
  repairKitsCount: number;
}

export function getStoredListUsed(items: StoredItemRecord[] = []): number {
  return (items || []).reduce((s, item) => s + Math.max(0, Math.round(item?.quantity || 0)), 0);
}

export function executeStorageTransfer(
  state: StorageTransferState,
  from: StorageLocationTarget,
  to: StorageLocationTarget,
  itemId: string,
  requestedQty: number
): StorageTransferResult {
  const cleanReq = Math.max(1, Math.round(requestedQty));
  const fridgeItems = state.fridgeItems || [];
  const cupboardItems = state.cupboardItems || [];
  const fridgeCap = Math.max(1, state.fridgeCapacity ?? 15);
  const cupboardCap = Math.max(1, state.cupboardCapacity ?? 200);

  const fail = (msg: string): StorageTransferResult => ({
    ok: false,
    movedQty: 0,
    msg,
    nextState: state,
    repairKitsCount:
      state.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0,
  });

  if (
    from.kind === to.kind &&
    (from.kind === 'BAG' ||
      from.kind === 'FRIDGE' ||
      from.kind === 'CUPBOARD' ||
      (from.kind === 'VEHICLE' && to.kind === 'VEHICLE' && from.busId === to.busId) ||
      (from.kind === 'HOME_BOX' && to.kind === 'HOME_BOX' && from.boxId === to.boxId))
  ) {
    return fail('Source and destination are the same.');
  }

  // 1. Check destination capacity & permissions
  let destFree = 0;
  if (to.kind === 'BAG') {
    const used = getBagTotalItems(state.inventory, state.drugInventory, state.kushGrams);
    destFree = Math.max(0, BAG_MAX_ITEMS - used);
    if (destFree <= 0) {
      return fail(`Driver Bag is full (${used}/${BAG_MAX_ITEMS} items)!`);
    }
  } else if (to.kind === 'VEHICLE') {
    const isDrugTransfer = itemId === KUSH_STORAGE_ITEM_ID || itemId.startsWith(DRUG_STORAGE_PREFIX);
    if (isDrugTransfer) {
      if (!state.installedHiddenStorageVehicles?.[to.busId]) {
        return fail('Hidden compartment is strictly for drugs and is not installed on this vehicle! Visit a Mechanic or Alaba Custom Shop first.');
      }
      destFree = getVehicleHiddenStorageFree(to.busId, state.vehicleHiddenStorage);
      if (destFree <= 0) {
        const hCap = getVehicleHiddenStorageCapacity(to.busId);
        return fail(`Hidden compartment is full (${hCap}/${hCap} items)!`);
      }
    } else {
      destFree = getVehicleStorageFree(to.busId, state.vehicleHiddenStorage, state.vehicleStorageItems);
      if (destFree <= 0) {
        const vCap = getVehicleStorageCapacity(to.busId);
        return fail(`Vehicle storage is full (${vCap}/${vCap} items)!`);
      }
    }
  } else if (to.kind === 'HOME_BOX') {
    const targetBox = state.homeStorageBoxes.find((b) => b.id === to.boxId);
    if (!targetBox) return fail('Selected 3D Home Storage Box not found.');
    const boxUsed = getBoxUsedItems(targetBox);
    destFree = Math.max(0, HOME_BOX_MAX_ITEMS - boxUsed);
    if (destFree <= 0) {
      return fail(`${targetBox.label} is full (${boxUsed}/${HOME_BOX_MAX_ITEMS} items)!`);
    }
  } else if (to.kind === 'FRIDGE') {
    if (itemId === KUSH_STORAGE_ITEM_ID || itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      return fail('Keep contraband out of your Fridge! Use Home 3D Boxes or Vehicle Storage.');
    }
    if (itemId.startsWith(RAMAZON_STORAGE_PREFIX)) {
      return fail('Ramazon electronics & cargo belong in Home 3D Storage Boxes, not your Fridge!');
    }
    const fridgeUsed = getStoredListUsed(fridgeItems);
    destFree = Math.max(0, fridgeCap - fridgeUsed);
    if (destFree <= 0) {
      return fail(`Home Fridge is full (${fridgeUsed}/${fridgeCap} items)!`);
    }
  } else if (to.kind === 'CUPBOARD') {
    if (itemId === KUSH_STORAGE_ITEM_ID || itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      return fail('Keep contraband out of your Kitchen Cupboard! Use Home 3D Boxes or Vehicle Storage.');
    }
    if (itemId.startsWith(RAMAZON_STORAGE_PREFIX)) {
      return fail('Ramazon cargo belongs in Home 3D Storage Boxes, not your Kitchen Cupboard!');
    }
    const cupboardUsed = getStoredListUsed(cupboardItems);
    destFree = Math.max(0, cupboardCap - cupboardUsed);
    if (destFree <= 0) {
      return fail(`Kitchen Cupboard is full (${cupboardUsed}/${cupboardCap} items)!`);
    }
  }

  // 2. Find and remove from source
  let nextInventory = [...state.inventory];
  let nextDrugs = { ...state.drugInventory };
  let nextKush = Math.max(0, Math.round(state.kushGrams || 0));
  let nextVehicleHidden = { ...state.vehicleHiddenStorage };
  let nextVehicleItems = { ...state.vehicleStorageItems };
  let nextBoxes = state.homeStorageBoxes.map((b) => ({ ...b, items: [...(b.items || [])] }));
  let nextFridge = fridgeItems.map((x) => ({ ...x }));
  let nextCupboard = cupboardItems.map((x) => ({ ...x }));

  let movedItem: StoredItemRecord | null = null;

  if (from.kind === 'BAG') {
    if (itemId === KUSH_STORAGE_ITEM_ID) {
      if (nextKush <= 0) return fail('No Kush in Bag.');
      const take = Math.min(nextKush, cleanReq, destFree);
      nextKush -= take;
      movedItem = buildKushStoredItem(take);
    } else if (itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = itemId.slice(DRUG_STORAGE_PREFIX.length) as DrugItemId;
      const held = Math.max(0, Math.round(nextDrugs[drugId] || 0));
      if (held <= 0) return fail('Item not found in Bag.');
      const take = Math.min(held, cleanReq, destFree);
      const rem = held - take;
      if (rem <= 0) delete nextDrugs[drugId];
      else nextDrugs[drugId] = rem;
      movedItem = buildDrugStoredItem(drugId, take);
    } else {
      const bagEntry = nextInventory.find((i) => i.id === itemId);
      if (!bagEntry || bagEntry.quantity <= 0) return fail('Item not found in Bag.');
      const take = Math.min(bagEntry.quantity, cleanReq, destFree);
      const rem = bagEntry.quantity - take;
      nextInventory =
        rem > 0
          ? nextInventory.map((i) => (i.id === itemId ? { ...i, quantity: rem } : i))
          : nextInventory.filter((i) => i.id !== itemId);
      movedItem = inventoryItemToStored({ ...bagEntry, quantity: take });
    }
  } else if (from.kind === 'VEHICLE') {
    if (itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = itemId.slice(DRUG_STORAGE_PREFIX.length) as DrugItemId;
      const busDrugs = { ...(nextVehicleHidden[from.busId] || {}) };
      const held = Math.max(0, Math.round(busDrugs[drugId] || 0));
      if (held <= 0) return fail('Item not found in Vehicle storage.');
      const take = Math.min(held, cleanReq, destFree);
      const rem = held - take;
      if (rem <= 0) delete busDrugs[drugId];
      else busDrugs[drugId] = rem;
      nextVehicleHidden[from.busId] = busDrugs;
      movedItem = buildDrugStoredItem(drugId, take);
    } else {
      const busList = nextVehicleItems[from.busId] || [];
      const res = removeStoredItemFromList(busList, itemId, Math.min(cleanReq, destFree));
      if (!res.removed || res.takenQty <= 0) return fail('Item not found in Vehicle storage.');
      nextVehicleItems[from.busId] = res.next;
      movedItem = res.removed;
    }
  } else if (from.kind === 'HOME_BOX') {
    const srcIdx = nextBoxes.findIndex((b) => b.id === from.boxId);
    if (srcIdx < 0) return fail('Source 3D Storage Box not found.');
    const res = removeStoredItemFromList(
      nextBoxes[srcIdx].items,
      itemId,
      Math.min(cleanReq, destFree)
    );
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in box.');
    nextBoxes[srcIdx] = { ...nextBoxes[srcIdx], items: res.next };
    movedItem = res.removed;
  } else if (from.kind === 'FRIDGE') {
    const res = removeStoredItemFromList(nextFridge, itemId, Math.min(cleanReq, destFree));
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in Fridge.');
    nextFridge = res.next;
    movedItem = res.removed;
  } else if (from.kind === 'CUPBOARD') {
    const res = removeStoredItemFromList(nextCupboard, itemId, Math.min(cleanReq, destFree));
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in Cupboard.');
    nextCupboard = res.next;
    movedItem = res.removed;
  }

  if (!movedItem || movedItem.quantity <= 0) {
    return fail('Nothing could be moved.');
  }

  const movedQty = movedItem.quantity;

  // 3. Place into destination
  if (to.kind === 'BAG') {
    if (movedItem.isKush || movedItem.id === KUSH_STORAGE_ITEM_ID) {
      nextKush += movedQty;
    } else if (movedItem.drugId || movedItem.id.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = (movedItem.drugId || movedItem.id.slice(DRUG_STORAGE_PREFIX.length)) as DrugItemId;
      nextDrugs[drugId] = (nextDrugs[drugId] || 0) + movedQty;
    } else {
      const existing = nextInventory.find((i) => i.id === movedItem!.id);
      const validCat: InventoryItem['category'] =
        movedItem.category === 'MEAL' ||
        movedItem.category === 'GROCERY' ||
        movedItem.category === 'SPARE_PART' ||
        movedItem.category === 'GEAR'
          ? movedItem.category
          : 'GROCERY';
      if (existing) {
        nextInventory = nextInventory.map((i) =>
          i.id === movedItem!.id ? { ...i, quantity: i.quantity + movedQty } : i
        );
      } else {
        nextInventory.push({
          id: movedItem.id,
          name: movedItem.name,
          category: validCat,
          quantity: movedQty,
          icon: movedItem.icon,
          description: movedItem.description || 'Stored gear',
          effect: movedItem.effect,
          ...(movedItem.isCookedFood ? { isCookedFood: true } : {}),
          ...(typeof movedItem.cookedDay === 'number' ? { cookedDay: movedItem.cookedDay } : {}),
          ...(typeof movedItem.spoilDay === 'number' ? { spoilDay: movedItem.spoilDay } : {}),
          ...(typeof movedItem.hungerGain === 'number' ? { hungerGain: movedItem.hungerGain } : {}),
          ...(typeof movedItem.energyGain === 'number' ? { energyGain: movedItem.energyGain } : {}),
          ...(typeof movedItem.funGain === 'number' ? { funGain: movedItem.funGain } : {}),
        });
      }
    }
  } else if (to.kind === 'VEHICLE') {
    if (movedItem.drugId || movedItem.id.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = (movedItem.drugId || movedItem.id.slice(DRUG_STORAGE_PREFIX.length)) as DrugItemId;
      const busDrugs = { ...(nextVehicleHidden[to.busId] || {}) };
      busDrugs[drugId] = (busDrugs[drugId] || 0) + movedQty;
      nextVehicleHidden[to.busId] = busDrugs;
    } else {
      const busList = nextVehicleItems[to.busId] || [];
      nextVehicleItems[to.busId] = addStoredItemToList(busList, movedItem, movedQty);
    }
  } else if (to.kind === 'HOME_BOX') {
    nextBoxes = nextBoxes.map((b) =>
      b.id === to.boxId ? { ...b, items: addStoredItemToList(b.items, movedItem!, movedQty) } : b
    );
  } else if (to.kind === 'FRIDGE') {
    if (
      movedItem.isKush ||
      movedItem.drugId ||
      movedItem.category === 'CONTRABAND' ||
      movedItem.category === 'RAMAZON_CARGO' ||
      movedItem.category === 'ALABA_CARGO' ||
      movedItem.id.startsWith(RAMAZON_STORAGE_PREFIX) ||
      movedItem.id.startsWith(ALABA_STORAGE_PREFIX)
    ) {
      return fail('Only food and groceries can be placed in the Fridge.');
    }
    nextFridge = addStoredItemToList(nextFridge, movedItem, movedQty);
  } else if (to.kind === 'CUPBOARD') {
    if (
      movedItem.isKush ||
      movedItem.drugId ||
      movedItem.category === 'CONTRABAND' ||
      movedItem.category === 'RAMAZON_CARGO' ||
      movedItem.category === 'ALABA_CARGO' ||
      movedItem.id.startsWith(RAMAZON_STORAGE_PREFIX) ||
      movedItem.id.startsWith(ALABA_STORAGE_PREFIX)
    ) {
      return fail('Only dry food and groceries can be placed in the Kitchen Cupboard.');
    }
    nextCupboard = addStoredItemToList(nextCupboard, movedItem, movedQty);
  }

  const repairKitsCount =
    nextInventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0;

  return {
    ok: true,
    movedQty,
    msg: `Moved ${movedQty}× ${movedItem.name}.`,
    nextState: {
      inventory: nextInventory,
      drugInventory: nextDrugs,
      kushGrams: nextKush,
      vehicleHiddenStorage: nextVehicleHidden,
      vehicleStorageItems: nextVehicleItems,
      homeStorageBoxes: nextBoxes,
      installedHiddenStorageVehicles: state.installedHiddenStorageVehicles,
      fridgeItems: nextFridge,
      cupboardItems: nextCupboard,
      fridgeCapacity: fridgeCap,
      cupboardCapacity: cupboardCap,
    },
    repairKitsCount,
  };
}

export function executeStorageDelete(
  state: StorageTransferState,
  target: StorageLocationTarget,
  itemId: string,
  requestedQty: number
): StorageTransferResult {
  const cleanReq = Math.max(1, Math.round(requestedQty));
  const fridgeItems = state.fridgeItems || [];
  const cupboardItems = state.cupboardItems || [];
  const fridgeCap = Math.max(1, state.fridgeCapacity ?? 15);
  const cupboardCap = Math.max(1, state.cupboardCapacity ?? 200);

  const fail = (msg: string): StorageTransferResult => ({
    ok: false,
    movedQty: 0,
    msg,
    nextState: state,
    repairKitsCount:
      state.inventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0,
  });

  let nextInventory = [...state.inventory];
  let nextDrugs = { ...state.drugInventory };
  let nextKush = Math.max(0, Math.round(state.kushGrams || 0));
  let nextVehicleHidden = { ...state.vehicleHiddenStorage };
  let nextVehicleItems = { ...state.vehicleStorageItems };
  let nextBoxes = state.homeStorageBoxes.map((b) => ({ ...b, items: [...(b.items || [])] }));
  let nextFridge = fridgeItems.map((x) => ({ ...x }));
  let nextCupboard = cupboardItems.map((x) => ({ ...x }));

  let deletedName = 'item';
  let deletedQty = 0;

  if (target.kind === 'BAG') {
    if (itemId === KUSH_STORAGE_ITEM_ID) {
      if (nextKush <= 0) return fail('No Kush in Bag.');
      deletedQty = Math.min(nextKush, cleanReq);
      nextKush -= deletedQty;
      deletedName = 'Bulk Kush (g)';
    } else if (itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = itemId.slice(DRUG_STORAGE_PREFIX.length) as DrugItemId;
      const held = Math.max(0, Math.round(nextDrugs[drugId] || 0));
      if (held <= 0) return fail('Item not found in Bag.');
      deletedQty = Math.min(held, cleanReq);
      const rem = held - deletedQty;
      if (rem <= 0) delete nextDrugs[drugId];
      else nextDrugs[drugId] = rem;
      deletedName = buildDrugStoredItem(drugId, 1).name;
    } else {
      const bagEntry = nextInventory.find((i) => i.id === itemId);
      if (!bagEntry || bagEntry.quantity <= 0) return fail('Item not found in Bag.');
      deletedQty = Math.min(bagEntry.quantity, cleanReq);
      const rem = bagEntry.quantity - deletedQty;
      nextInventory =
        rem > 0
          ? nextInventory.map((i) => (i.id === itemId ? { ...i, quantity: rem } : i))
          : nextInventory.filter((i) => i.id !== itemId);
      deletedName = bagEntry.name;
    }
  } else if (target.kind === 'VEHICLE') {
    if (itemId.startsWith(DRUG_STORAGE_PREFIX)) {
      const drugId = itemId.slice(DRUG_STORAGE_PREFIX.length) as DrugItemId;
      const busDrugs = { ...(nextVehicleHidden[target.busId] || {}) };
      const held = Math.max(0, Math.round(busDrugs[drugId] || 0));
      if (held <= 0) return fail('Item not found in Vehicle storage.');
      deletedQty = Math.min(held, cleanReq);
      const rem = held - deletedQty;
      if (rem <= 0) delete busDrugs[drugId];
      else busDrugs[drugId] = rem;
      nextVehicleHidden[target.busId] = busDrugs;
      deletedName = buildDrugStoredItem(drugId, 1).name;
    } else {
      const busList = nextVehicleItems[target.busId] || [];
      const res = removeStoredItemFromList(busList, itemId, cleanReq);
      if (!res.removed || res.takenQty <= 0) return fail('Item not found in Vehicle storage.');
      nextVehicleItems[target.busId] = res.next;
      deletedQty = res.takenQty;
      deletedName = res.removed.name;
    }
  } else if (target.kind === 'HOME_BOX') {
    const srcIdx = nextBoxes.findIndex((b) => b.id === target.boxId);
    if (srcIdx < 0) return fail('Selected 3D Storage Box not found.');
    const res = removeStoredItemFromList(nextBoxes[srcIdx].items, itemId, cleanReq);
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in box.');
    nextBoxes[srcIdx] = { ...nextBoxes[srcIdx], items: res.next };
    deletedQty = res.takenQty;
    deletedName = res.removed.name;
  } else if (target.kind === 'FRIDGE') {
    const res = removeStoredItemFromList(nextFridge, itemId, cleanReq);
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in Fridge.');
    nextFridge = res.next;
    deletedQty = res.takenQty;
    deletedName = res.removed.name;
  } else if (target.kind === 'CUPBOARD') {
    const res = removeStoredItemFromList(nextCupboard, itemId, cleanReq);
    if (!res.removed || res.takenQty <= 0) return fail('Item not found in Cupboard.');
    nextCupboard = res.next;
    deletedQty = res.takenQty;
    deletedName = res.removed.name;
  }

  const repairKitsCount =
    nextInventory.find((i) => i.id === REPAIR_KIT_ITEM_ID)?.quantity ?? 0;

  return {
    ok: true,
    movedQty: deletedQty,
    msg: `Deleted ${deletedQty}× ${deletedName}.`,
    nextState: {
      inventory: nextInventory,
      drugInventory: nextDrugs,
      kushGrams: nextKush,
      vehicleHiddenStorage: nextVehicleHidden,
      vehicleStorageItems: nextVehicleItems,
      homeStorageBoxes: nextBoxes,
      installedHiddenStorageVehicles: state.installedHiddenStorageVehicles,
      fridgeItems: nextFridge,
      cupboardItems: nextCupboard,
      fridgeCapacity: fridgeCap,
      cupboardCapacity: cupboardCap,
    },
    repairKitsCount,
  };
}
