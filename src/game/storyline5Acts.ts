/**
 * 5-Act Lagos Progression & 20 Named NPCs (Age 25 Release -> ₦50B Bangote Endgame)
 */

export interface StoryActNpc {
  number: number;
  act: 1 | 2 | 3 | 4 | 5;
  name: string;
  role: string;
  district: string;
  unlocks: string;
}

export const STARTING_AGE_ON_RELEASE = 25;
export const WRONGFUL_ARREST_AGE = 17;
export const BANGOTE_ENDGAME_THRESHOLD_NAIRA = 50_000_000_000;

export const STORY_20_NPCS: StoryActNpc[] = [
  // Act 1: Mainland Survival & The Setup (Age 25)
  { number: 1, act: 1, name: 'Brother Chinedu', role: 'Day-One Friend (Keke Rider)', district: 'Mainland Station / Mushin', unlocks: 'Keke Starter Hustle & Safe House' },
  { number: 2, act: 1, name: 'Adewale Ogun', role: 'Bank Registration Agent', district: 'Mainland Bank Hall', unlocks: '1 of 4 Banks, Transfer Memos & Verve Card' },
  { number: 3, act: 1, name: 'Tunde SIM Plug', role: 'Telecom & Data Vendor', district: 'Ikeja / Mushin Kiosk', unlocks: 'NTM / Ytel / Clo / 8mobile Data Bundles' },
  { number: 4, act: 1, name: 'Chief Adeyemi', role: 'Neighborhood Landlord', district: 'Mushin Residential Close', unlocks: 'Single Room Rent via Bank Memo' },
  { number: 5, act: 1, name: 'Coach Musa', role: 'Mainland Gym Coach', district: 'Mainland IronForge Gym', unlocks: '30/100 Energy Cap Training (+4e)' },

  // Act 2: The ₦200k Danfo & Crossing to the Island
  { number: 6, act: 2, name: 'Alhaji Sikiru', role: 'Danfo Fleet Owner / Seller', district: 'Ikeja Departure Bay', unlocks: '₦7M Rustic Danfo (₦200k down + ₦50k/wk)' },
  { number: 7, act: 2, name: 'Conductor Rasaki', role: 'Bus Conductor', district: 'Oshodi Motor Park', unlocks: 'Commercial Route Fares & Daily Cut' },
  { number: 8, act: 2, name: 'Bros Kayode', role: 'Ladipo Auto Mechanic', district: 'Ladipo Auto Market', unlocks: 'Performance Mods & 20 Crazy Wraps' },
  { number: 9, act: 2, name: 'Chairman Balogun', role: 'Island Park Union Chairman', district: 'Obalende / Adeniji', unlocks: '₦15k/wk Island Ticket & Island Bus Stops' },

  // Act 3: Island Hustles, Tech & Street Politics
  { number: 10, act: 3, name: 'Officer Segun', role: 'LASTWA / Traffic Commandant', district: 'VI / Third Mainland', unlocks: 'Playable LASTWA & Police Duty Shifts' },
  { number: 11, act: 3, name: 'Engr. Emeka', role: 'Solar & Broadband Installer', district: 'Gbagada / Lekki', unlocks: 'Solar Inverter (12 bat) & Fiber2 / Moonlink' },
  { number: 12, act: 3, name: 'Madam Kemi', role: 'Ramazon Cargo & Import Broker', district: 'Apapa Port / VI', unlocks: 'International Shipping & $9k NT5 Tablet' },
  { number: 13, act: 3, name: 'Dapo FX', role: 'Island Forex & Metals Mentor', district: 'Victoria Island', unlocks: 'NT5 Terminal ($2k min deposit / $500 min w/d)' },
  { number: 14, act: 3, name: 'Wire Cole', role: 'EkoBook Underground Tech Plug', district: 'Oniru Cabanas', unlocks: 'EkoBook Pro, Encrypted USB & Crypto Miner' },
  { number: 15, act: 3, name: 'Scorpion', role: 'Oshodi / Corner Street Plug', district: 'Oshodi Backstreets', unlocks: 'Courier Drops & Corner Rep (NDLAE Risk)' },

  // Act 4: Power, Law & High-Net-Worth Circles (₦100M -> ₦10B+)
  { number: 16, act: 4, name: 'Barrister Femi (SAN)', role: 'Senior Legal Advocate', district: 'Ikoyi Chambers', unlocks: 'Bail Defense & Clean Bank Standing' },
  { number: 17, act: 4, name: 'Mrs. Folake', role: 'Lekki / Ikoyi Real Estate Broker', district: 'Ikoyi / Lekki Phase 1', unlocks: 'Gated Island Estates & Compounds' },
  { number: 18, act: 4, name: 'Mr. Okonkwo', role: 'NaijaVest Stockbroker', district: 'Broad Street / CMS', unlocks: 'Institutional Bangote Equity Blocks' },
  { number: 19, act: 4, name: 'TundeHeadbutt', role: 'Investigative Journalist', district: 'Lagos Press Hub', unlocks: 'Unmasks Who Framed You at Age 17' },

  // Act 5: Endgame (₦50B Bangote + Clean Bank)
  { number: 20, act: 5, name: 'Alhaji Bangote (Hidden)', role: 'Reclusive Billionaire Peer', district: 'Ikoyi Waterfront Mansion', unlocks: 'Official Exoneration (Erases Ex-Convict) & Ikoyi Mansion' },
];

export interface ActProgressSummary {
  currentAct: 1 | 2 | 3 | 4 | 5;
  exonerated: boolean;
  bangoteStocksValueNaira: number;
  endgameUnlocked: boolean;
}

export function evaluateActProgress(params: {
  bankBalanceNaira: number;
  ownedVehiclesCount: number;
  hasDanfoOrHigher: boolean;
  nt5TabletOwned: boolean;
  ownedBusinessesCount: number;
  bangoteStocksValueNaira: number;
  bankStanding: 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';
}): ActProgressSummary {
  const endgameUnlocked =
    params.bangoteStocksValueNaira >= BANGOTE_ENDGAME_THRESHOLD_NAIRA &&
    params.bankStanding === 'CLEAN';

  let currentAct: 1 | 2 | 3 | 4 | 5 = 1;
  if (endgameUnlocked) {
    currentAct = 5;
  } else if (params.bankBalanceNaira >= 100_000_000 || params.ownedBusinessesCount >= 2) {
    currentAct = 4;
  } else if (params.nt5TabletOwned || params.ownedBusinessesCount >= 1) {
    currentAct = 3;
  } else if (params.hasDanfoOrHigher || params.ownedVehiclesCount > 1 || params.bankBalanceNaira >= 200_000) {
    currentAct = 2;
  }

  return {
    currentAct,
    exonerated: endgameUnlocked,
    bangoteStocksValueNaira: params.bangoteStocksValueNaira,
    endgameUnlocked,
  };
}

export type StoryQuestStepId =
  | 'SIM_UMBRELLA'
  | 'MECHANIC_INTRO'
  | 'GAS_FILL'
  | 'SAFEHOUSE_DRIVE'
  | 'SAFEHOUSE_REST'
  | 'TONY_BANK'
  | 'MAINLAND_PARK'
  | 'GRIND_200K'
  | 'ISLAND_PARK'
  | 'GRIND_300K'
  | 'WIRE_BAG_EVENT'
  | 'WIRE_BEACH_WAIT'
  | 'WIRE_BEACH_MEET'
  | 'MUILOX_BARTENDER'
  | 'FATHER_JOSH'
  | 'DONE';

export interface StoryQuestTargetCoords {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
}

export interface StoryQuestMeta {
  step: StoryQuestStepId;
  stageLabel: string;
  title: string;
  instruction: string;
  isPreSafehouse: boolean;
  target: StoryQuestTargetCoords | null;
}

export const STORY_QUEST_META: Record<StoryQuestStepId, StoryQuestMeta> = {
  SIM_UMBRELLA: {
    step: 'SIM_UMBRELLA',
    stageLabel: 'MISSION 1/4 · PRE-SAFEHOUSE',
    title: '📲 Drive to Umbrella SIM Kiosk',
    instruction: 'Exit Kirikiri Gate, pull up to the SIM Umbrella Lady (58m) & register your SIM.',
    isPreSafehouse: true,
    target: {
      id: 'story-sim-umbrella',
      name: 'Aunty Nkechi SIM & POS Stand',
      district: 'Kirikiri Gate / Mile 2 Express',
      x: 26.8,
      z: 58,
    },
  },
  MECHANIC_INTRO: {
    step: 'MECHANIC_INTRO',
    stageLabel: 'OPTIONAL · MECHANIC',
    title: '🔧 Baba Suwe Mechanic (Optional)',
    instruction: 'Pull into Baba Suwe Mechanic Compound (95m) anytime you need Keke repairs.',
    isPreSafehouse: true,
    target: {
      id: 'story-mech-0',
      name: 'Baba Suwe Mechanic Compound',
      district: 'Agege Motor Rd • Mainland',
      x: 43.5,
      z: 95,
    },
  },
  GAS_FILL: {
    step: 'GAS_FILL',
    stageLabel: 'MISSION 2/4 · PRE-SAFEHOUSE',
    title: '⛽ Drive to KonOil Fuel Station',
    instruction: 'Pull into KonOil Express (210m) & refuel your 44% Keke tank with Chinedu’s ₦10k. Next: Bank.',
    isPreSafehouse: true,
    target: {
      id: 'story-gas-0',
      name: 'KonOil Express Service Bay',
      district: 'Agege / Ikeja • Mainland',
      x: -27.0,
      z: 210,
    },
  },
  SAFEHOUSE_DRIVE: {
    step: 'SAFEHOUSE_DRIVE',
    stageLabel: 'MISSION 4/4 · PRE-SAFEHOUSE',
    title: '🏠 Drive to Mushin Starter House',
    instruction: 'Follow the GPS to your starter house, step out of your Keke, and walk into Room 3.',
    isPreSafehouse: true,
    target: {
      id: 'tutorial-safehouse',
      name: 'Mushin Safehouse (Room 3)',
      district: 'Mushin / Olosa',
      x: -52.5,
      z: 380,
    },
  },
  SAFEHOUSE_REST: {
    step: 'SAFEHOUSE_REST',
    stageLabel: 'ACT 1 · STARTER HOUSE',
    title: '🛏️ Rest Inside Your Room',
    instruction: 'Sleep on your bed inside Room 3 to recover energy, then head to Mainland Park to meet the Chairman.',
    isPreSafehouse: false,
    target: {
      id: 'story-safehouse-rest',
      name: 'Mushin Safehouse (Room 3)',
      district: 'Mushin / Olosa',
      x: -52.5,
      z: 380,
    },
  },
  TONY_BANK: {
    step: 'TONY_BANK',
    stageLabel: 'MISSION 3/4 · PRE-SAFEHOUSE',
    title: '🏦 Drive to Eko Crest Bank',
    instruction: 'Physically drive to Eko Crest Bank (950m), step out & enter the Banking Hall to open your starter account.',
    isPreSafehouse: true,
    target: {
      id: 'story-bank-mainland',
      name: 'Eko Crest Commercial Bank (Mainland)',
      district: 'Ikeja • Mainland',
      x: 38.0,
      z: 950,
    },
  },
  MAINLAND_PARK: {
    step: 'MAINLAND_PARK',
    stageLabel: 'ACT 1 · MAINLAND CHAIRMAN',
    title: '🪪 Meet Mainland Park Chairman',
    instruction: 'Go to Ikeja, Ojuelegba, or Mile 2 Motor Park and pay ₦5,000 weekly to unlock passengers.',
    isPreSafehouse: false,
    target: {
      id: 'story-mainland-park',
      name: 'Ikeja Central Motor Park',
      district: 'Ikeja • Mainland North',
      x: -22.0,
      z: 0,
    },
  },
  GRIND_200K: {
    step: 'GRIND_200K',
    stageLabel: 'ACT 2 · ₦200K BUS TARGET',
    title: '🚐 Hustle ₦200k for Bus Down Payment',
    instruction: 'Carry passengers to save ₦200k, or borrow ₦75k at your Bank (repay ₦200k due to bad credit).',
    isPreSafehouse: false,
    target: null,
  },
  ISLAND_PARK: {
    step: 'ISLAND_PARK',
    stageLabel: 'ACT 2 · ISLAND CHAIRMAN',
    title: '🌴 Drive Bus to Island Motor Park',
    instruction: 'Physically drive your bus to Lekki Phase 1 / Ikate / Epe Park, pay Chairman ₦15,000/wk & meet Rasaki.',
    isPreSafehouse: false,
    target: {
      id: 'story-island-park',
      name: 'Lekki Phase 1 Motor Park',
      district: 'Admiralty Toll • Island',
      x: 66.0,
      z: 7440,
    },
  },
  GRIND_300K: {
    step: 'GRIND_300K',
    stageLabel: 'ACT 3 · RISING HUSTLER',
    title: '💵 Reach ₦300,000 in Bank',
    instruction: 'Run Mainland & Island routes until your Bank reaches ₦300,000 for the next story event.',
    isPreSafehouse: false,
    target: null,
  },
  WIRE_BAG_EVENT: {
    step: 'WIRE_BAG_EVENT',
    stageLabel: 'ACT 3 · STREET CHOICE',
    title: '💼 Forgotten Bag ($1,000 Inside)',
    instruction: 'A passenger left a leather bag with $1,000 on your bus! Choose whether to return it or keep it.',
    isPreSafehouse: false,
    target: null,
  },
  WIRE_BEACH_WAIT: {
    step: 'WIRE_BEACH_WAIT',
    stageLabel: 'ACT 3 · CONTACT',
    title: '⏳ Wait for Wire Cole’s Call',
    instruction: 'Keep hustling for 7 days until Wire Cole calls you to Oniru Beach.',
    isPreSafehouse: false,
    target: null,
  },
  WIRE_BEACH_MEET: {
    step: 'WIRE_BEACH_MEET',
    stageLabel: 'ACT 3 · ONIRU BEACH',
    title: '🏖️ Drive to Oniru Royal Beach',
    instruction: 'Drive to Oniru Beach (6,740m) to meet Wire Cole for his offer.',
    isPreSafehouse: false,
    target: {
      id: 'story-oniru-beach',
      name: 'Oniru Royal Private Beach',
      district: 'Oniru / VI • Island',
      x: 132.0,
      z: 6740,
    },
  },
  MUILOX_BARTENDER: {
    step: 'MUILOX_BARTENDER',
    stageLabel: 'ACT 3 · NIGHTLIFE',
    title: '🍸 Drive to Club Muilox',
    instruction: 'Drive to Club Muilox (7,435m) at Lekki Toll Gate to meet Chief Musa’s bartender.',
    isPreSafehouse: false,
    target: {
      id: 'story-muilox',
      name: 'Club Muilox VIP Nightclub',
      district: 'Lekki Toll Gate • Island',
      x: 129.0,
      z: 7435,
    },
  },
  FATHER_JOSH: {
    step: 'FATHER_JOSH',
    stageLabel: 'ACT 3 · BLESSING',
    title: '✝️ Drive Father Josh to CMS Cathedral',
    instruction: 'Drive Father Josh to CMS Cathedral Marina (5,890m) for +6 Karma & the Bronze Cross.',
    isPreSafehouse: false,
    target: {
      id: 'story-cms-cathedral',
      name: 'Cathedral Church of Christ (CMS)',
      district: 'CMS Marina • Island',
      x: 178.0,
      z: 5890,
    },
  },
  DONE: {
    step: 'DONE',
    stageLabel: 'STORY COMPLETE',
    title: '👑 Lagos Mogul Free Roam',
    instruction: 'All Day-1 & Act 1-3 story missions complete! Build your empire to ₦50B.',
    isPreSafehouse: false,
    target: null,
  },
};

export function getStoryQuestMeta(step?: string | null): StoryQuestMeta {
  const key = (step || 'SIM_UMBRELLA') as StoryQuestStepId;
  return STORY_QUEST_META[key] || STORY_QUEST_META.SIM_UMBRELLA;
}

