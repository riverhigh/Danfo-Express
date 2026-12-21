import { GraphicsQualityPreset } from '../types/game';
import { GRAPHICS_QUALITY_PRESETS } from './config';

export const GRAPHICS_QUALITY_STORAGE_KEY = 'lagos_graphics_quality_v1';
export const GRAPHICS_QUALITY_EVENT = 'lagos-graphics-quality-changed';

export interface GraphicsQualityMenuOption {
  id: GraphicsQualityPreset;
  tierLabel: 'Low' | 'Mid' | 'High' | 'Ultra High';
  fpsLabel: string;
  badgeText: string;
  description: string;
}

export const GRAPHICS_QUALITY_MENU_OPTIONS: GraphicsQualityMenuOption[] = [
  {
    id: 'LOW_24FPS',
    tierLabel: 'Low',
    fpsLabel: '24 FPS',
    badgeText: 'Low · 24 FPS',
    description: GRAPHICS_QUALITY_PRESETS.LOW_24FPS.description,
  },
  {
    id: 'MEDIUM_30FPS',
    tierLabel: 'Mid',
    fpsLabel: '30 FPS',
    badgeText: 'Mid · 30 FPS',
    description: GRAPHICS_QUALITY_PRESETS.MEDIUM_30FPS.description,
  },
  {
    id: 'HIGH_45FPS',
    tierLabel: 'High',
    fpsLabel: '45 FPS',
    badgeText: 'High · 45 FPS',
    description: GRAPHICS_QUALITY_PRESETS.HIGH_45FPS.description,
  },
  {
    id: 'ULTRA_60FPS',
    tierLabel: 'Ultra High',
    fpsLabel: '60 FPS',
    badgeText: 'Ultra High · 60 FPS',
    description: GRAPHICS_QUALITY_PRESETS.ULTRA_60FPS.description,
  },
];

export function isValidGraphicsQuality(value: unknown): value is GraphicsQualityPreset {
  return (
    value === 'LOW_24FPS' ||
    value === 'MEDIUM_30FPS' ||
    value === 'HIGH_45FPS' ||
    value === 'ULTRA_60FPS'
  );
}

export function getDefaultGraphicsQuality(): GraphicsQualityPreset {
  if (typeof navigator !== 'undefined') {
    const isMobileOrTouch =
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (/Android/i.test(navigator.userAgent)) {
      return 'LOW_24FPS';
    }
    if (isMobileOrTouch) {
      return 'MEDIUM_30FPS';
    }
  }
  return 'MEDIUM_30FPS';
}

export function getStoredGraphicsQuality(): GraphicsQualityPreset {
  try {
    const raw = localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (isValidGraphicsQuality(raw)) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultGraphicsQuality();
}

export function setStoredGraphicsQuality(preset: GraphicsQualityPreset): GraphicsQualityPreset {
  const safe: GraphicsQualityPreset = isValidGraphicsQuality(preset)
    ? preset
    : getDefaultGraphicsQuality();
  try {
    localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, safe);
  } catch {
    // ignore storage errors
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(GRAPHICS_QUALITY_EVENT, { detail: safe }));
    }
  } catch {
    // ignore event errors
  }
  return safe;
}
