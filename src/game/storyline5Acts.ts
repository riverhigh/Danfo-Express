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
  { number: 10, act: 3, name: 'Officer Segun', role: 'LASTMA / Traffic Commandant', district: 'VI / Third Mainland', unlocks: 'Playable LASTMA & Police Duty Shifts' },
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
