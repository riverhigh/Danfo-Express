import { DrivingControlMode } from '../types/game';

export const DRIVING_CONTROL_STORAGE_KEY = 'lagos_driving_control_mode_v1';
export const DRIVING_CONTROL_EVENT = 'lagos-driving-control-mode-changed';

export interface DrivingControlMenuOption {
  id: DrivingControlMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const DRIVING_CONTROL_MENU_OPTIONS: DrivingControlMenuOption[] = [
  {
    id: 'STEERING_WHEEL',
    label: 'Steering Wheel',
    shortLabel: 'Wheel',
    description: 'Tight rotary touch wheel with direct lock-to-lock steering & auto-center',
  },
  {
    id: 'BUTTONS',
    label: 'Left / Right Buttons',
    shortLabel: 'Buttons',
    description: 'Snappy left & right thumb paddles for quick lane weaving',
  },
];

export function isValidDrivingControlMode(value: unknown): value is DrivingControlMode {
  return value === 'BUTTONS' || value === 'STEERING_WHEEL';
}

export function getStoredDrivingControlMode(): DrivingControlMode {
  try {
    const raw = localStorage.getItem(DRIVING_CONTROL_STORAGE_KEY);
    if (isValidDrivingControlMode(raw)) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'STEERING_WHEEL';
}

export function setStoredDrivingControlMode(mode: DrivingControlMode): DrivingControlMode {
  const safe: DrivingControlMode = isValidDrivingControlMode(mode) ? mode : 'STEERING_WHEEL';
  try {
    localStorage.setItem(DRIVING_CONTROL_STORAGE_KEY, safe);
  } catch {
    // ignore storage errors
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(DRIVING_CONTROL_EVENT, { detail: safe }));
    }
  } catch {
    // ignore event errors
  }
  return safe;
}
