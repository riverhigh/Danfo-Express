/**
 * Danfo Express — Expansion Systems Registry (Phases 3–8)
 * Pure data & domain helpers for NT5 Tablet shipping, Bank Compliance,
 * Company IPO, Hidden Wire Cole Quests, Gas Stations, ATMs, and Phone Repair.
 */

// ── 1. NT5 Pro Trading Tablet (Ramazon) ──
export const NT5_TABLET_BASE_USD = 9_000;
export const NT5_TABLET_SHIPPING_OPTIONS = [
  { id: 'CARGO_30D' as const, label: 'Standard Cargo Shipping', days: 30, feeUsd: 1_000, totalUsd: 10_000 },
  { id: 'EXPRESS_15D' as const, label: 'Express Air Freight', days: 15, feeUsd: 3_000, totalUsd: 12_000 },
];

// ── 2. Bank Compliance & Anti-Spam Engine ──
export type BankStanding = 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';

export interface BankComplianceCheck {
  standing: BankStanding;
  blocked: boolean;
  reason?: string;
}

export function evaluateBankTransferCompliance(params: {
  amountNaira: number;
  memo: string;
  recentTransferTimestampsMs: number[];
  nowMs?: number;
  lfccHeat?: number;
}): BankComplianceCheck {
  const now = params.nowMs ?? Date.now();
  const recent10s = params.recentTransferTimestampsMs.filter((ts) => now - ts < 10_000);
  const recent60s = params.recentTransferTimestampsMs.filter((ts) => now - ts < 60_000);
  const memoLower = (params.memo || '').trim().toLowerCase();

  if (!Number.isFinite(params.amountNaira) || params.amountNaira <= 0) {
    return {
      standing: 'UNDER_REVIEW',
      blocked: true,
      reason: 'Invalid transfer amount.',
    };
  }
  if (recent10s.length >= 3 || recent60s.length >= 7) {
    return {
      standing: 'FLAGGED_OR_FROZEN',
      blocked: true,
      reason: 'Velocity / Spam Trigger: Too many rapid transfers detected. Account cooling off required.',
    };
  }
  const nearThreshold = params.amountNaira >= 1_850_000 && params.amountNaira < 2_000_000;
  if (nearThreshold && recent60s.length >= 2) {
    return {
      standing: 'FLAGGED_OR_FROZEN',
      blocked: true,
      reason: 'Structuring Blocked: Repeated near-limit transfers flagged for LFCC audit.',
    };
  }
  const suspiciousMemo =
    memoLower.includes('wire') ||
    memoLower.includes('wash') ||
    memoLower.includes('yahoo') ||
    memoLower.includes('hk') ||
    memoLower.includes('btc');
  if (params.amountNaira >= 5_000_000 && (memoLower.length < 3 || suspiciousMemo)) {
    return {
      standing: 'UNDER_REVIEW',
      blocked: false,
      reason: 'Source-of-Funds memo check flagged — use clean business/service narrations.',
    };
  }
  if ((params.lfccHeat ?? 0) >= 80) {
    return {
      standing: 'FLAGGED_OR_FROZEN',
      blocked: true,
      reason: 'Active LFCC Compliance Hold — clear audit before outbound transfers.',
    };
  }
  return { standing: 'CLEAN', blocked: false };
}

// ── 3. Company IPO Gate (₦10 Billion Valuation) ──
export const COMPANY_IPO_MIN_VALUATION_NAIRA = 10_000_000_000;

export function canCompanyIpo(valuationNaira: number, alreadyIpo: boolean): boolean {
  return !alreadyIpo && valuationNaira >= COMPANY_IPO_MIN_VALUATION_NAIRA;
}

// ── 4. Wire Cole Hidden Milestone Quests ──
export const HIDDEN_QUEST_THRESHOLDS = {
  myBizUnlockWireUsd: 20_000,
  encryptedUsbPriceNaira: 280_000,
  encryptedUsbMaxUsd: 30_000,
  miningFriendIntroWireUsd: 300_000,
  btcMinerCostUsd: 18_500,
  btcMinerMonthlyMinUsd: 200,
  btcMinerMonthlyMaxUsd: 420,
};

export interface WireHiddenQuestStatus {
  myBizQuestUnlocked: boolean;
  canBuyEncryptedUsb: boolean;
  miningFriendIntroduced: boolean;
}

export function getWireHiddenQuestStatus(wireTotalUsdTraded: number): WireHiddenQuestStatus {
  return {
    myBizQuestUnlocked: wireTotalUsdTraded >= HIDDEN_QUEST_THRESHOLDS.myBizUnlockWireUsd,
    canBuyEncryptedUsb: wireTotalUsdTraded >= HIDDEN_QUEST_THRESHOLDS.myBizUnlockWireUsd,
    miningFriendIntroduced: wireTotalUsdTraded >= HIDDEN_QUEST_THRESHOLDS.miningFriendIntroWireUsd,
  };
}

// ── 5. 9 Canonical Gas Stations (5 Mainland + 4 Island) ──
export interface GasStationSpot {
  id: string;
  name: string;
  region: 'MAINLAND' | 'ISLAND';
  x: number;
  z: number;
}

export const LAGOS_9_GAS_STATIONS: GasStationSpot[] = [
  { id: 'gs-ml-ikeja', name: 'NPMC Mega — Ikeja Along', region: 'MAINLAND', x: -28, z: 320 },
  { id: 'gs-ml-maryland', name: 'TerraEnergies — Maryland', region: 'MAINLAND', x: 28, z: 1080 },
  { id: 'gs-ml-oshodi', name: 'Mobil Express — Oshodi', region: 'MAINLAND', x: -28, z: 1920 },
  { id: 'gs-ml-yaba', name: 'Orando Service — Yaba', region: 'MAINLAND', x: 28, z: 3180 },
  { id: 'gs-ml-mushin', name: 'KonOil Hub — Mushin/Ikorodu', region: 'MAINLAND', x: -28, z: 4320 },
  { id: 'gs-is-obalende', name: 'TerraEnergies — Obalende', region: 'ISLAND', x: 35, z: 6180 },
  { id: 'gs-is-vi', name: 'NPMC Retail — Victoria Island', region: 'ISLAND', x: 141, z: 7240 },
  { id: 'gs-is-lekki1', name: 'EkoOil Station — Lekki Phase 1', region: 'ISLAND', x: 35, z: 8360 },
  { id: 'gs-is-ajah', name: 'Arnova — Ajah Expressway', region: 'ISLAND', x: 141, z: 10320 },
];

// ── 6. 10 Shared ATM Spots across Lagos (5 Mainland, 5 Island) ──
export interface AtmSpot {
  id: string;
  bankLabel: string;
  region: 'MAINLAND' | 'ISLAND';
  x: number;
  z: number;
}

export const LAGOS_6_ATMS: AtmSpot[] = [
  // Mainland (5)
  { id: 'atm-1', bankLabel: 'ForteBank ATM — Ikeja Plaza', region: 'MAINLAND', x: -27, z: 480 },
  { id: 'atm-2', bankLabel: 'GTrust ATM — Maryland Mall', region: 'MAINLAND', x: 27, z: 1220 },
  { id: 'atm-3', bankLabel: 'Crest ATM — Oshodi Interchange', region: 'MAINLAND', x: -27, z: 2040 },
  { id: 'atm-7', bankLabel: 'Access ATM — Yaba Tech Gate', region: 'MAINLAND', x: 27, z: 3140 },
  { id: 'atm-8', bankLabel: 'UAB ATM — Surulere Stadium', region: 'MAINLAND', x: -27, z: 4280 },
  // Island (5)
  { id: 'atm-4', bankLabel: 'Access ATM — Obalende Roundabout', region: 'ISLAND', x: 48, z: 6020 },
  { id: 'atm-5', bankLabel: 'UAB ATM — VI Admiralty Way', region: 'ISLAND', x: 132, z: 7020 },
  { id: 'atm-6', bankLabel: 'GTrust ATM — Lekki Toll Plaza', region: 'ISLAND', x: 48, z: 7690 },
  { id: 'atm-9', bankLabel: 'ForteBank ATM — Circle Mall Jakande', region: 'ISLAND', x: 132, z: 8540 },
  { id: 'atm-10', bankLabel: 'Crest ATM — Chevron Ajah Plaza', region: 'ISLAND', x: 48, z: 9010 },
];

export const LAGOS_10_ATMS: AtmSpot[] = LAGOS_6_ATMS;

// ── 7. Phone Repair Shop Bulk Parts Catalog ──
export interface RepairPartDef {
  id: 'screen' | 'battery' | 'charging_port' | 'motherboard_ic';
  name: string;
  unitPriceNaira: number;
  bulkPackPriceNaira: number;
  bulkQty: number;
  repairFeeRange: [number, number];
}

export const PHONE_REPAIR_PARTS: RepairPartDef[] = [
  { id: 'screen', name: 'OLED Display Panel', unitPriceNaira: 18_000, bulkPackPriceNaira: 135_000, bulkQty: 10, repairFeeRange: [28_000, 48_000] },
  { id: 'battery', name: 'Li-Ion Replacement Cell', unitPriceNaira: 8_500, bulkPackPriceNaira: 65_000, bulkQty: 10, repairFeeRange: [15_000, 26_000] },
  { id: 'charging_port', name: 'USB-C Charging Flex', unitPriceNaira: 4_500, bulkPackPriceNaira: 34_000, bulkQty: 10, repairFeeRange: [9_500, 18_000] },
  { id: 'motherboard_ic', name: 'Power / Baseband IC', unitPriceNaira: 22_000, bulkPackPriceNaira: 165_000, bulkQty: 10, repairFeeRange: [38_000, 68_000] },
];

// ── 8. Named Bank Profiles (Differentiated) ──
export interface LagosBankProfile {
  id: string;
  name: string;
  officerNpc: string;
  savingsAprPct: number;
  transferFeeNaira: number;
  cardNetwork: 'VERVE' | 'MASTERCARD' | 'VISA';
}

export const LAGOS_BANK_PROFILES: LagosBankProfile[] = [
  { id: 'gtbank', name: 'GTrust Eko', officerNpc: 'Adewale Ogun (Branch Mgr)', savingsAprPct: 7.5, transferFeeNaira: 25, cardNetwork: 'MASTERCARD' },
  { id: 'zenith', name: 'Crest Priority', officerNpc: 'Ngozi Okafor (Rel. Officer)', savingsAprPct: 9.0, transferFeeNaira: 50, cardNetwork: 'VISA' },
  { id: 'firstbank', name: 'ForteBank Marina', officerNpc: 'Babajide Lawal (VP Retail)', savingsAprPct: 6.5, transferFeeNaira: 10, cardNetwork: 'VERVE' },
  { id: 'access', name: 'Access Corporate', officerNpc: 'Kemi Balogun (Acct Officer)', savingsAprPct: 8.2, transferFeeNaira: 35, cardNetwork: 'VERVE' },
];
