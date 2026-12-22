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
    id: 'BUTTONS',
    label: 'Left / Right Buttons',
    shortLabel: 'Buttons',
    description: 'Snappy left & right thumb paddles for quick lane weaving',
  },
];

export function isValidDrivingControlMode(value: unknown): value is DrivingControlMode {
  return value === 'BUTTONS';
}

export function getStoredDrivingControlMode(): DrivingControlMode {
  return 'BUTTONS';
}

export function setStoredDrivingControlMode(_mode: DrivingControlMode): DrivingControlMode {
  try {
    localStorage.setItem(DRIVING_CONTROL_STORAGE_KEY, 'BUTTONS');
  } catch {
    // ignore storage errors
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(DRIVING_CONTROL_EVENT, { detail: 'BUTTONS' }));
    }
  } catch {
    // ignore event errors
  }
  return 'BUTTONS';
}
