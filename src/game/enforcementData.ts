export type DutyAgencyId = 'POLICE' | 'LASTWA';

export interface DutyRankSpec {
  level: number;
  title: string;
  minXp: number;
  monthlySalaryNaira: number;
  dailyEarningsCapNaira: number;
  shiftMaxRewardNaira: number;
  citationBonusCapNaira: number;
}

export interface DutyAgencySpec {
  id: DutyAgencyId;
  shortLabel: string;
  fullName: string;
  badgeTag: string;
  icon: string;
  formFeeNaira: number;
  dailyEarningsCapNaira: number;
  dailyMaxShifts: number;
  shiftMaxRewardNaira: number;
  citationBonusCapNaira: number;
  citationCooldownMs: number;
  minStreetCred: number;
  minKarmaScore: number;
  maxStreetHeat: number;
  minShiftsCompleted: number;
  requireDriverLicense: boolean;
  accentClass: string;
  description: string;
  ranks: DutyRankSpec[];
}

export const DUTY_SALARY_CYCLE_DAYS = 30;

export const ENFORCEMENT_AGENCIES: Record<DutyAgencyId, DutyAgencySpec> = {
  POLICE: {
    id: 'POLICE',
    shortLabel: 'NPF Police',
    fullName: 'Nigeria Police Force (Highway Patrol)',
    badgeTag: '[POLICE]',
    icon: '🚔',
    formFeeNaira: 70_000,
    dailyEarningsCapNaira: 5_000,
    dailyMaxShifts: 2,
    shiftMaxRewardNaira: 2_800,
    citationBonusCapNaira: 1_200,
    citationCooldownMs: 90_000,
    minStreetCred: 100,
    minKarmaScore: 15,
    maxStreetHeat: 25,
    minShiftsCompleted: 1,
    requireDriverLicense: true,
    accentClass: 'sky',
    description:
      'Highway patrol, vehicle papers verification, tinted-glass stops, and checkpoint dispatch. Earn a ₦70,000/month starter salary plus capped daily duty pay.',
    ranks: [
      {
        level: 1,
        title: 'Constable',
        minXp: 0,
        monthlySalaryNaira: 70_000,
        dailyEarningsCapNaira: 5_000,
        shiftMaxRewardNaira: 2_800,
        citationBonusCapNaira: 1_200,
      },
      {
        level: 2,
        title: 'Corporal',
        minXp: 12,
        monthlySalaryNaira: 95_000,
        dailyEarningsCapNaira: 7_000,
        shiftMaxRewardNaira: 3_800,
        citationBonusCapNaira: 1_600,
      },
      {
        level: 3,
        title: 'Sergeant',
        minXp: 30,
        monthlySalaryNaira: 130_000,
        dailyEarningsCapNaira: 9_000,
        shiftMaxRewardNaira: 4_800,
        citationBonusCapNaira: 2_000,
      },
      {
        level: 4,
        title: 'Inspector',
        minXp: 55,
        monthlySalaryNaira: 175_000,
        dailyEarningsCapNaira: 12_000,
        shiftMaxRewardNaira: 6_200,
        citationBonusCapNaira: 2_500,
      },
      {
        level: 5,
        title: 'Superintendent (SP)',
        minXp: 90,
        monthlySalaryNaira: 240_000,
        dailyEarningsCapNaira: 15_000,
        shiftMaxRewardNaira: 7_800,
        citationBonusCapNaira: 3_200,
      },
    ],
  },
  LASTWA: {
    id: 'LASTWA',
    shortLabel: 'LASTWA',
    fullName: 'Lagos State Traffic Management Authority',
    badgeTag: '[LASTWA]',
    icon: '🚦',
    formFeeNaira: 180_000,
    dailyEarningsCapNaira: 6_500,
    dailyMaxShifts: 2,
    shiftMaxRewardNaira: 3_500,
    citationBonusCapNaira: 1_500,
    citationCooldownMs: 90_000,
    minStreetCred: 250,
    minKarmaScore: 25,
    maxStreetHeat: 15,
    minShiftsCompleted: 3,
    requireDriverLicense: true,
    accentClass: 'rose',
    description:
      'State traffic & tow enforcement role clearing illegal kerb loading and red-light jumpers. Starts at ₦70,000/month with higher rank pay and daily duty caps.',
    ranks: [
      {
        level: 1,
        title: 'Cadet Marshal',
        minXp: 0,
        monthlySalaryNaira: 70_000,
        dailyEarningsCapNaira: 6_500,
        shiftMaxRewardNaira: 3_500,
        citationBonusCapNaira: 1_500,
      },
      {
        level: 2,
        title: 'Patrol Officer',
        minXp: 12,
        monthlySalaryNaira: 105_000,
        dailyEarningsCapNaira: 8_500,
        shiftMaxRewardNaira: 4_500,
        citationBonusCapNaira: 1_900,
      },
      {
        level: 3,
        title: 'Senior Marshal',
        minXp: 30,
        monthlySalaryNaira: 145_000,
        dailyEarningsCapNaira: 11_000,
        shiftMaxRewardNaira: 5_800,
        citationBonusCapNaira: 2_400,
      },
      {
        level: 4,
        title: 'Zonal Commander',
        minXp: 55,
        monthlySalaryNaira: 195_000,
        dailyEarningsCapNaira: 14_000,
        shiftMaxRewardNaira: 7_200,
        citationBonusCapNaira: 3_000,
      },
      {
        level: 5,
        title: 'Chief Operations Officer',
        minXp: 90,
        monthlySalaryNaira: 265_000,
        dailyEarningsCapNaira: 18_000,
        shiftMaxRewardNaira: 9_200,
        citationBonusCapNaira: 3_800,
      },
    ],
  },
};

export interface RankProgressInfo {
  currentRank: DutyRankSpec;
  nextRank: DutyRankSpec | null;
  xp: number;
  progressPct: number;
  xpToNext: number;
}

export function getDutyRankInfo(agencyId: DutyAgencyId, rawXp = 0): RankProgressInfo {
  const ranks = ENFORCEMENT_AGENCIES[agencyId].ranks;
  const xp = Math.max(0, Math.floor(rawXp || 0));
  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].minXp) idx = i;
  }
  const currentRank = ranks[idx];
  const nextRank = idx + 1 < ranks.length ? ranks[idx + 1] : null;
  if (!nextRank) {
    return { currentRank, nextRank: null, xp, progressPct: 100, xpToNext: 0 };
  }
  const span = Math.max(1, nextRank.minXp - currentRank.minXp);
  const done = Math.max(0, xp - currentRank.minXp);
  return {
    currentRank,
    nextRank,
    xp,
    progressPct: Math.min(100, Math.round((done / span) * 100)),
    xpToNext: Math.max(0, nextRank.minXp - xp),
  };
}

export function getMonthlySalaryStatus(
  currentDay: number,
  lastPaidDay: number | undefined
): { isDue: boolean; daysElapsed: number; daysRemaining: number; nextPayDay: number } {
  const safeCurrent = Math.max(1, Math.round(currentDay || 1));
  const anchor = Math.max(1, Math.round(lastPaidDay || safeCurrent));
  const daysElapsed = Math.max(0, safeCurrent - anchor);
  const nextPayDay = anchor + DUTY_SALARY_CYCLE_DAYS;
  const daysRemaining = Math.max(0, nextPayDay - safeCurrent);
  return {
    isDue: daysElapsed >= DUTY_SALARY_CYCLE_DAYS,
    daysElapsed,
    daysRemaining,
    nextPayDay,
  };
}

export interface EnforcementThresholdInput {
  streetCred: number;
  karmaScore: number;
  streetHeat: number;
  totalShiftsCompleted: number;
  hasValidDriverLicense: boolean;
}

export interface ThresholdCheckItem {
  id: string;
  label: string;
  currentText: string;
  requiredText: string;
  passed: boolean;
}

export interface ThresholdEvaluation {
  eligible: boolean;
  checks: ThresholdCheckItem[];
  missingSummary: string;
}

export function evaluateDutyThreshold(
  agencyId: DutyAgencyId,
  stats: EnforcementThresholdInput
): ThresholdEvaluation {
  const spec = ENFORCEMENT_AGENCIES[agencyId];
  const cred = Math.max(0, Math.round(stats.streetCred || 0));
  const karma = Math.round(stats.karmaScore ?? 10);
  const heat = Math.max(0, Math.round(stats.streetHeat || 0));
  const shifts = Math.max(0, Math.round(stats.totalShiftsCompleted || 0));

  const checks: ThresholdCheckItem[] = [
    {
      id: 'license',
      label: "Valid Driver's Licence",
      currentText: stats.hasValidDriverLicense ? 'Verified' : 'Missing / Expired',
      requiredText: 'Required (Civil Registry)',
      passed: !spec.requireDriverLicense || stats.hasValidDriverLicense,
    },
    {
      id: 'cred',
      label: 'Street Cred',
      currentText: String(cred),
      requiredText: `${spec.minStreetCred}+`,
      passed: cred >= spec.minStreetCred,
    },
    {
      id: 'karma',
      label: 'Civic Karma',
      currentText: String(karma),
      requiredText: `${spec.minKarmaScore}+`,
      passed: karma >= spec.minKarmaScore,
    },
    {
      id: 'heat',
      label: 'Street Heat (Clean Record)',
      currentText: `${heat}/100`,
      requiredText: `≤ ${spec.maxStreetHeat}`,
      passed: heat <= spec.maxStreetHeat,
    },
    {
      id: 'shifts',
      label: 'Completed Shifts',
      currentText: String(shifts),
      requiredText: `${spec.minShiftsCompleted}+`,
      passed: shifts >= spec.minShiftsCompleted,
    },
  ];

  const failed = checks.filter((c) => !c.passed);
  return {
    eligible: failed.length === 0,
    checks,
    missingSummary: failed.map((c) => `${c.label} (${c.requiredText})`).join(', '),
  };
}

export type DutyMiniGameAction = 'CLEAR' | 'FINE' | 'TOW';

export interface DutyInspectionScenario {
  id: string;
  agency: DutyAgencyId | 'BOTH';
  vehicleEmoji: string;
  vehicleLabel: string;
  plate: string;
  location: string;
  observation: string;
  paperStatus: 'VALID' | 'EXPIRED' | 'FAKE';
  correctAction: DutyMiniGameAction;
  explanation: string;
  basePayoutNaira: number;
}

export const DUTY_INSPECTION_SCENARIOS: DutyInspectionScenario[] = [
  {
    id: 'p-1',
    agency: 'POLICE',
    vehicleEmoji: '🚙',
    vehicleLabel: 'Black SUV (Dark Tint)',
    plate: 'LND-482-AA',
    location: 'Zone 2 Checkpoint',
    observation: 'Heavy factory tint with no Police Tint Permit on file. Driver insists he knows the commissioner.',
    paperStatus: 'EXPIRED',
    correctAction: 'FINE',
    explanation: 'Expired permit & unapproved tint — issue a citation.',
    basePayoutNaira: 450,
  },
  {
    id: 'p-2',
    agency: 'POLICE',
    vehicleEmoji: '🚐',
    vehicleLabel: 'Commercial Danfo',
    plate: 'IKJ-219-XH',
    location: 'Ikeja Along',
    observation: 'Valid roadworthiness, driver licence, fire extinguisher & reflective triangle all intact.',
    paperStatus: 'VALID',
    correctAction: 'CLEAR',
    explanation: 'All documents verified cleanly — wave the driver through.',
    basePayoutNaira: 350,
  },
  {
    id: 'p-3',
    agency: 'POLICE',
    vehicleEmoji: '🚗',
    vehicleLabel: 'Silver Sedan (Swapped Plates)',
    plate: 'AAA-001-ZZ',
    location: 'Maryland Tunnel',
    observation: 'VIN does not match registration card. Chassis number freshly scratched.',
    paperStatus: 'FAKE',
    correctAction: 'TOW',
    explanation: 'Forged particulars & suspected stolen vehicle — impound immediately!',
    basePayoutNaira: 550,
  },
  {
    id: 'p-4',
    agency: 'POLICE',
    vehicleEmoji: '🚚',
    vehicleLabel: 'Overloaded Tipper',
    plate: 'APP-771-KT',
    location: 'Oshodi Express',
    observation: 'Driving against traffic flow down the wrong lane with unsecured granite.',
    paperStatus: 'VALID',
    correctAction: 'TOW',
    explanation: 'One-way reckless driving endangers commuters — impound to station yard!',
    basePayoutNaira: 550,
  },
  {
    id: 'p-5',
    agency: 'POLICE',
    vehicleEmoji: '🚕',
    vehicleLabel: 'App Ride Hatchback',
    plate: 'FST-904-BC',
    location: 'Ojuelegba Bridge',
    observation: 'Insurance lapsed 2 weeks ago. Driver cooperative, no theft flags.',
    paperStatus: 'EXPIRED',
    correctAction: 'FINE',
    explanation: 'Minor expired insurance — issue formal citation and let proceed.',
    basePayoutNaira: 420,
  },
  {
    id: 'p-6',
    agency: 'POLICE',
    vehicleEmoji: '🚌',
    vehicleLabel: 'Blue BRT Coach',
    plate: 'EKY-102-BR',
    location: 'Costain Corridor',
    observation: 'Official state BRT lane bus. Valid manifest, headlights & brakes working.',
    paperStatus: 'VALID',
    correctAction: 'CLEAR',
    explanation: 'Authorized transit vehicle in proper lane — clear immediately.',
    basePayoutNaira: 350,
  },
  {
    id: 'p-7',
    agency: 'POLICE',
    vehicleEmoji: '🛵',
    vehicleLabel: 'Unplated Delivery Bike',
    plate: 'NO-PLATE',
    location: 'Allen Roundabout',
    observation: 'No licence plate, no headlamp at dusk, rider dodged first barricade.',
    paperStatus: 'FAKE',
    correctAction: 'TOW',
    explanation: 'Evading checkpoint with missing plate — seize & impound bike.',
    basePayoutNaira: 500,
  },
  {
    id: 'p-8',
    agency: 'POLICE',
    vehicleEmoji: '🚘',
    vehicleLabel: 'Family Station Wagon',
    plate: 'SMK-512-DE',
    location: 'Yaba Sabo',
    observation: 'Driver passed cracked windscreen inspection with valid papers except burnt tail-light.',
    paperStatus: 'EXPIRED',
    correctAction: 'FINE',
    explanation: 'Broken tail-light safety defect — issue corrective fine.',
    basePayoutNaira: 400,
  },
  {
    id: 'l-1',
    agency: 'LASTWA',
    vehicleEmoji: '🚐',
    vehicleLabel: 'Yellow Danfo Bus',
    plate: 'MUS-310-LA',
    location: 'Oshodi Underbridge',
    observation: 'Stopped dead in the outer fast lane outside the 22m bus bay to pick 2 passengers.',
    paperStatus: 'VALID',
    correctAction: 'FINE',
    explanation: 'Illegal outer-lane pickup — slap LASTWA fine ticket immediately!',
    basePayoutNaira: 520,
  },
  {
    id: 'l-2',
    agency: 'LASTWA',
    vehicleEmoji: '🚚',
    vehicleLabel: 'Abandoned Container Truck',
    plate: 'APA-883-TR',
    location: 'Third Mainland Approach',
    observation: 'Blocking 2 lanes during rush hour with no hazard cone and driver nowhere in sight.',
    paperStatus: 'EXPIRED',
    correctAction: 'TOW',
    explanation: 'Major expressway obstruction — dispatch heavy LASTWA tow crane!',
    basePayoutNaira: 680,
  },
  {
    id: 'l-3',
    agency: 'LASTWA',
    vehicleEmoji: '🚕',
    vehicleLabel: 'Yellow-Cab Sedan',
    plate: 'EKY-644-TX',
    location: 'CMS Marina',
    observation: 'Pulled smoothly inside the painted bus bay, hazards blinking, discharging cleanly.',
    paperStatus: 'VALID',
    correctAction: 'CLEAR',
    explanation: 'Proper curb discipline — give thumbs-up and keep traffic moving.',
    basePayoutNaira: 420,
  },
  {
    id: 'l-4',
    agency: 'LASTWA',
    vehicleEmoji: '🚗',
    vehicleLabel: 'White Sports Coupe',
    plate: 'LKK-007-VI',
    location: 'Falomo Junction',
    observation: 'Blasted straight through a solid red signal while pedestrians crossed the zebra line.',
    paperStatus: 'VALID',
    correctAction: 'TOW',
    explanation: 'Red-light pedestrian endangerment — immediate impoundment to Zone 2!',
    basePayoutNaira: 680,
  },
  {
    id: 'l-5',
    agency: 'LASTWA',
    vehicleEmoji: '🛺',
    vehicleLabel: 'Keke Napep',
    plate: 'YAB-129-KK',
    location: 'Jibowu Intersection',
    observation: 'Crossed the white stop line and parked partially on the BRT yellow stripe.',
    paperStatus: 'VALID',
    correctAction: 'FINE',
    explanation: 'Lane-marking encroachment — issue LASTWA compliance ticket.',
    basePayoutNaira: 500,
  },
  {
    id: 'l-6',
    agency: 'LASTWA',
    vehicleEmoji: '🚌',
    vehicleLabel: 'High-Riser Coaster',
    plate: 'IKD-505-BS',
    location: 'Anthony Oke',
    observation: 'Obeying lane divider, valid daily NURTW ticket visible on windscreen, safe speed.',
    paperStatus: 'VALID',
    correctAction: 'CLEAR',
    explanation: 'Clean transit compliance — wave through without delay.',
    basePayoutNaira: 420,
  },
  {
    id: 'l-7',
    agency: 'LASTWA',
    vehicleEmoji: '🚙',
    vehicleLabel: 'VIP Pickup Truck',
    plate: 'VIK-998-HQ',
    location: 'Lekki Toll Approach',
    observation: 'Making an illegal U-turn across concrete barrier markers in peak rush.',
    paperStatus: 'EXPIRED',
    correctAction: 'TOW',
    explanation: 'Barrier U-turn risks pile-up — hook & tow straight to Bay 4!',
    basePayoutNaira: 650,
  },
  {
    id: 'l-8',
    agency: 'LASTWA',
    vehicleEmoji: '🚐',
    vehicleLabel: 'Korope Mini-Bus',
    plate: 'AGJ-742-KR',
    location: 'Mile 12 Market',
    observation: 'Double-parked right beside market gate blocking ambulance exit lane.',
    paperStatus: 'VALID',
    correctAction: 'FINE',
    explanation: 'Obstruction at market junction — fine driver to clear lane fast.',
    basePayoutNaira: 520,
  },
];

export function pickDutyShiftDeck(agency: DutyAgencyId, count = 6): DutyInspectionScenario[] {
  const pool = DUTY_INSPECTION_SCENARIOS.filter((s) => s.agency === agency || s.agency === 'BOTH');
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function getEffectiveDailyDutyStats(
  save: {
    dayNumber?: number;
    dutyDailyDayKey?: number;
    dutyDailyEarnedNaira?: number;
    dutyDailyShiftsPlayed?: number;
  }
): { todayEarned: number; todayShifts: number; currentDay: number } {
  const currentDay = Math.max(1, Math.round(save.dayNumber || 1));
  if ((save.dutyDailyDayKey || 0) !== currentDay) {
    return { todayEarned: 0, todayShifts: 0, currentDay };
  }
  return {
    todayEarned: Math.max(0, Math.round(save.dutyDailyEarnedNaira || 0)),
    todayShifts: Math.max(0, Math.round(save.dutyDailyShiftsPlayed || 0)),
    currentDay,
  };
}
