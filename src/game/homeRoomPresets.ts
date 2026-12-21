import type { HomeFurniturePlacement } from '../types/game';

export type PresetRoomKey = 'BATHROOM' | 'KITCHEN' | 'BEDROOM' | 'SITTING_ROOM';

export interface HomeRoomPreset {
  id: string;
  room: PresetRoomKey;
  label: string;
  description: string;
  isCustom?: boolean;
  placements: Record<string, HomeFurniturePlacement>;
}

export const ROOM_PRESET_LABELS: Record<PresetRoomKey, { label: string; emoji: string }> = {
  BATHROOM: { label: 'Bathroom', emoji: '🛁' },
  KITCHEN: { label: 'Kitchen', emoji: '🍳' },
  BEDROOM: { label: 'Bedroom', emoji: '🛏️' },
  SITTING_ROOM: { label: 'Sitting Room', emoji: '🛋️' },
};

export const ROOM_PRESET_KEYS: PresetRoomKey[] = ['BATHROOM', 'KITCHEN', 'BEDROOM', 'SITTING_ROOM'];

export const ROOM_PRESET_ITEM_KEYS: Record<PresetRoomKey, string[]> = {
  BATHROOM: ['washing_machine'],
  KITCHEN: ['gas_cooker', 'mini_fridge', 'kitchen_cupboard', 'dining_table_set', 'water_dispenser', 'air_fryer_pro', 'espresso_station'],
  BEDROOM: ['floor_mat', 'mattress_foam', 'bed_frame_wooden', 'studio_double_bed', 'wardrobe_cabinet', 'nightstand_lamp', 'wall_mirror_dresser', 'desk_chair_set', 'desktop_pc_setup', 'air_purifier_pro'],
  SITTING_ROOM: ['velvet_sofa', 'led_tv_32', 'sound_system', 'gaming_console', 'massage_chair_vip', 'solar_mppt', 'solar_battery_rack', 'fiber_router'],
};

export const DEFAULT_HOME_ROOM_PRESETS: HomeRoomPreset[] = [
  {
    id: 'bath-compact',
    room: 'BATHROOM',
    label: 'Compact Classic',
    description: 'Clean corner utility setup beside the sink & tub.',
    placements: {
      washing_machine: { x: 8.6, z: 3.1, rotY: 0, roomId: 'bathroom_major' },
    },
  },
  {
    id: 'bath-spa',
    room: 'BATHROOM',
    label: 'Spa Flow',
    description: 'Open walking lane straight to the soaking tub.',
    placements: {
      washing_machine: { x: 7.4, z: 5.5, rotY: Math.PI / 2, roomId: 'bathroom_major' },
    },
  },
  {
    id: 'kitchen-galley',
    room: 'KITCHEN',
    label: 'Lagos Galley',
    description: 'Cooker, fridge, and cupboard lined neatly along the back wall.',
    placements: {
      gas_cooker: { x: -8.6, z: 8.3, rotY: 0, roomId: 'bedroom_minor' },
      mini_fridge: { x: -6.2, z: 8.3, rotY: 0, roomId: 'bedroom_minor' },
      kitchen_cupboard: { x: -4.9, z: 7.4, rotY: -Math.PI / 2, roomId: 'bedroom_minor' },
      water_dispenser: { x: -5.1, z: 5.2, rotY: -Math.PI / 2, roomId: 'bedroom_minor' },
      dining_table_set: { x: -7.0, z: 5.0, rotY: 0, roomId: 'bedroom_minor' },
    },
  },
  {
    id: 'kitchen-open-chef',
    room: 'KITCHEN',
    label: 'Open Chef Island',
    description: 'Appliances grouped for quick prep and spacious dining.',
    placements: {
      gas_cooker: { x: -9.8, z: 7.6, rotY: Math.PI / 2, roomId: 'bedroom_minor' },
      mini_fridge: { x: -9.8, z: 5.7, rotY: Math.PI / 2, roomId: 'bedroom_minor' },
      kitchen_cupboard: { x: -7.2, z: 8.5, rotY: 0, roomId: 'bedroom_minor' },
      water_dispenser: { x: -5.1, z: 8.3, rotY: 0, roomId: 'bedroom_minor' },
      dining_table_set: { x: -6.8, z: 4.5, rotY: Math.PI / 2, roomId: 'bedroom_minor' },
    },
  },
  {
    id: 'bed-cozy',
    room: 'BEDROOM',
    label: 'Cozy Rest',
    description: 'Bed framed against the far wall with dresser & desk clear.',
    placements: {
      bed_frame_wooden: { x: -8.9, z: 6.4, rotY: 0, roomId: 'bedroom_minor' },
      studio_double_bed: { x: -1.3, z: 6.8, rotY: 0, roomId: 'bedroom_major_studio' },
      wardrobe_cabinet: { x: -4.9, z: 4.2, rotY: -Math.PI / 2, roomId: 'bedroom_minor' },
      nightstand_lamp: { x: -10.2, z: 7.9, rotY: 0, roomId: 'bedroom_minor' },
      desk_chair_set: { x: -5.2, z: 6.8, rotY: -Math.PI / 2, roomId: 'bedroom_minor' },
    },
  },
  {
    id: 'bed-executive',
    room: 'BEDROOM',
    label: 'Executive Suite',
    description: 'Centered bed, wide dressing aisle, dedicated work corner.',
    placements: {
      bed_frame_wooden: { x: -7.4, z: 7.4, rotY: 0, roomId: 'bedroom_minor' },
      studio_double_bed: { x: -2.0, z: 5.6, rotY: Math.PI / 2, roomId: 'bedroom_major_studio' },
      wardrobe_cabinet: { x: -10.1, z: 4.2, rotY: Math.PI / 2, roomId: 'bedroom_minor' },
      nightstand_lamp: { x: -5.8, z: 7.8, rotY: 0, roomId: 'bedroom_minor' },
      desk_chair_set: { x: -9.8, z: 7.2, rotY: Math.PI / 2, roomId: 'bedroom_minor' },
    },
  },
  {
    id: 'living-cinema',
    room: 'SITTING_ROOM',
    label: 'Cinema Lounge',
    description: 'Sofa facing TV & sound system for prime Afrobeat nights.',
    placements: {
      velvet_sofa: { x: 4.6, z: -5.6, rotY: 0, roomId: 'main_living_recreation_room' },
      led_tv_32: { x: 9.2, z: -5.6, rotY: -Math.PI / 2, roomId: 'main_living_recreation_room' },
      sound_system: { x: 9.2, z: -3.4, rotY: -Math.PI / 2, roomId: 'main_living_recreation_room' },
      gaming_console: { x: 9.0, z: -7.2, rotY: -Math.PI / 2, roomId: 'main_living_recreation_room' },
    },
  },
  {
    id: 'living-social',
    room: 'SITTING_ROOM',
    label: 'Island Host',
    description: 'Open central lounge made for entertaining visitors.',
    placements: {
      velvet_sofa: { x: 6.2, z: -7.6, rotY: 0, roomId: 'main_living_recreation_room' },
      led_tv_32: { x: 6.2, z: -3.2, rotY: Math.PI, roomId: 'main_living_recreation_room' },
      sound_system: { x: 8.6, z: -3.3, rotY: Math.PI, roomId: 'main_living_recreation_room' },
      gaming_console: { x: 4.0, z: -3.3, rotY: Math.PI, roomId: 'main_living_recreation_room' },
    },
  },
];

const CUSTOM_PRESETS_KEY = 'lagos_home_room_presets_v1';

export function loadCustomRoomPresets(): HomeRoomPreset[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomRoomPresets(presets: HomeRoomPreset[]): void {
  try {
    window.localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets));
  } catch {}
}
