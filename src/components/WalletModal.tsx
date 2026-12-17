import React, { useState } from 'react';
import {
  Award,
  Car,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  IdCard,
  Lock,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  Unlock,
  UserCheck,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { CivilRegistryState, VehicleMaintenanceState, WalletDebitCard } from '../types/game';
import { DEALERSHIP_VEHICLE_MAP } from '../game/dealershipData';
import { PLAYER_OUTFITS } from '../game/config';
import { soundEngine } from '../audio/soundEngine';
import { STORY_20_NPCS, evaluateActProgress } from '../game/storyline5Acts';

type WalletPocketId = 'IDS' | 'CARDS' | 'CAR_DOCS' | 'USD_CARD' | 'DUTY' | 'RECORDS' | 'KARMA' | 'BADGES';

const BANK_CARD_OPTIONS: Array<{
  bankName: string;
  network: WalletDebitCard['network'];
  colorHex: string;
}> = [
  { bankName: 'Eko Zenith Bank', network: 'VERVE', colorHex: '#dc2626' },
  { bankName: 'GTBank Lagos', network: 'MASTERCARD', colorHex: '#ea580c' },
  { bankName: 'Access Bank Plc', network: 'VISA', colorHex: '#0284c7' },
  { bankName: 'FirstBank Nigeria', network: 'VERVE', colorHex: '#1d4ed8' },
];

export const MAX_WALLET_DEBIT_CARDS = 2;

export const THIRTY_BADGES: Array<{ id: string; icon: string; name: string; goal: string }> = [
  { id: 'first_fare', icon: '🚌', name: 'First Fare', goal: 'Complete your first passenger drop-off' },
  { id: 'first_1m_ngn', icon: '💰', name: 'First ₦1M', goal: 'Reach ₦1,000,000 total wealth' },
  { id: 'first_10m_ngn', icon: '💵', name: '₦10M Hustler', goal: 'Reach ₦10,000,000 net worth' },
  { id: 'first_100m_ngn', icon: '🏦', name: '₦100M Oga', goal: 'Reach ₦100,000,000 net worth' },
  { id: 'first_1b_ngn', icon: '💎', name: 'Naira Billionaire', goal: 'Reach ₦1 Billion net worth' },
  { id: 'first_10b_ipo', icon: '📈', name: 'IPO Ready', goal: 'Reach ₦10B company valuation' },
  { id: 'first_50b_bangote', icon: '👑', name: 'Bangote Peer', goal: 'Reach ₦50B clean bank wealth' },
  { id: 'first_1k_usd', icon: '💲', name: 'First $1K', goal: 'Hold $1,000+ USD/crypto value' },
  { id: 'first_100k_usd', icon: '💵', name: '$100K Trader', goal: 'Trade $100,000+ volume' },
  { id: 'first_1m_usd', icon: '🌐', name: 'First $1M', goal: 'Reach $1,000,000 total net worth' },
  { id: 'nin_verified', icon: '🪪', name: 'NIN Verified', goal: 'Enroll your NIMC National ID' },
  { id: 'licensed_driver', icon: '🚦', name: 'FRSC Licensed', goal: 'Obtain your Driver License' },
  { id: 'bank_card_holder', icon: '💳', name: 'Carded', goal: 'Hold a bank debit card in Wallet' },
  { id: 'dual_banker', icon: '🏛️', name: 'Dual Banker', goal: 'Hold max 2 bank debit cards' },
  { id: 'fleet_owner', icon: '🚐', name: 'Fleet Starter', goal: 'Own 2+ vehicles in Lagos' },
  { id: 'auto_mogul', icon: '🏎️', name: 'Car Collector', goal: 'Own 5+ vehicles' },
  { id: 'island_cross', icon: '🌉', name: 'Lagoon Crosser', goal: 'Cross Third Mainland Bridge' },
  { id: 'street_cred_50', icon: '⭐', name: 'Street Known', goal: 'Reach 50 Street Cred' },
  { id: 'street_cred_200', icon: '🔥', name: 'Lagos Legend', goal: 'Reach 200 Street Cred' },
  { id: 'clean_citizen', icon: '🕊️', name: 'Model Citizen', goal: 'Reach +60 Civic Karma' },
  { id: 'home_owner', icon: '🏠', name: 'Keyholder', goal: 'Upgrade beyond starter room' },
  { id: 'solar_king', icon: '☀️', name: 'No NEPA Needed', goal: 'Install Solar & Inverter power' },
  { id: 'moonlink_boss', icon: '🛰️', name: 'Moonlink Boss', goal: 'Install Moonlink satellite dish' },
  { id: 'gym_rat', icon: '💪', name: 'IronForge Regular', goal: 'Hit 50+ Max Energy at the gym' },
  { id: 'nt5_trader', icon: '📊', name: 'NT5 Operator', goal: 'Open your first NT5 Forex/Metals trade' },
  { id: 'wire_20k', icon: '🕶️', name: 'Cole Associate', goal: 'Hit $20k Wire Cole deal milestone' },
  { id: 'btc_miner', icon: '⛏️', name: 'BTC Miner', goal: 'Unlock crypto mining rig setup' },
  { id: 'creator_plus', icon: '🎥', name: 'Creator+', goal: 'Post your first YTube stream' },
  { id: 'duty_officer', icon: '🛡️', name: 'Public Servant', goal: 'Go on LASTMA or Police duty' },
  { id: 'forbii_ranked', icon: '🏆', name: 'Forbii Ranked', goal: 'Enter the Forbii Richest List' },
];

function makePlateNumber(vehicleId: string, idx: number): string {
  let h = 2166136261;
  for (let i = 0; i < vehicleId.length; i++) {
    h ^= vehicleId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const num = 100 + ((h >>> 0) % 899);
  const letters = ['KJA', 'LSR', 'LSD', 'IKD', 'EPE', 'FST', 'APP'][idx % 7];
  const suffix = ['AA', 'BD', 'CK', 'DM', 'EK', 'FG'][((h >>> 8) + idx) % 6];
  return `${letters}-${num}${suffix}`;
}

function makeDeterministicDigits(seedStr: string, length: number): string {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    h = Math.imul(h ^ (i + 17), 2246822519);
    out += String((h >>> 0) % 10);
  }
  return out;
}

function formatMaskedPan(card: WalletDebitCard, revealed: boolean): string {
  const prefix =
    card.network === 'VISA' ? '4532' : card.network === 'MASTERCARD' ? '5399' : '5061';
  const mid = makeDeterministicDigits(card.id + card.bankName, 8);
  const g2 = mid.slice(0, 4);
  const g3 = mid.slice(4, 8);
  return revealed ? `${prefix}  ${g2}  ${g3}  ${card.last4}` : `${prefix}  ••••  ••••  ${card.last4}`;
}

const EmvChipIcon: React.FC<{ platinum?: boolean }> = ({ platinum = false }) => (
  <svg viewBox="0 0 42 32" className="w-9 h-7 rounded-md shadow-inner shrink-0" aria-hidden="true">
    <defs>
      <linearGradient id={platinum ? 'emv-plat' : 'emv-gold'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={platinum ? '#f8fafc' : '#fef08a'} />
        <stop offset="50%" stopColor={platinum ? '#cbd5e1' : '#eab308'} />
        <stop offset="100%" stopColor={platinum ? '#64748b' : '#a16207'} />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="42" height="32" rx="5" fill={`url(#${platinum ? 'emv-plat' : 'emv-gold'})`} stroke="rgba(0,0,0,0.3)" />
    <path d="M14 0 V32 M28 0 V32 M0 11 H14 M28 11 H42 M0 21 H14 M28 21 H42 M14 16 H28" stroke="rgba(0,0,0,0.38)" strokeWidth="1.2" fill="none" />
    <rect x="14" y="10" width="14" height="12" rx="2" fill="none" stroke="rgba(0,0,0,0.38)" strokeWidth="1.2" />
  </svg>
);

const ContactlessIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 text-white/75 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6.5 14.5a5 5 0 0 0 0-5" />
    <path d="M10 16.5a8.5 8.5 0 0 0 0-9" />
    <path d="M13.5 18.5a12 12 0 0 0 0-13" />
  </svg>
);

const BarcodeStrip: React.FC<{ seed: string; light?: boolean }> = ({ seed, light = false }) => {
  const digits = makeDeterministicDigits(seed, 28);
  return (
    <div className={`flex items-stretch gap-[1.5px] h-5 px-1.5 py-0.5 rounded ${light ? 'bg-white/95' : 'bg-stone-950/75 border border-white/10'}`} aria-hidden="true">
      {digits.split('').map((d, i) => {
        const w = Number(d) % 3 === 0 ? 'w-[2.5px]' : Number(d) % 2 === 0 ? 'w-[1.5px]' : 'w-[1px]';
        return (
          <span
            key={i}
            className={`${w} ${light ? 'bg-stone-900' : 'bg-stone-200/85'} ${Number(d) > 7 ? 'opacity-40' : 'opacity-95'}`}
          />
        );
      })}
    </div>
  );
};

const PlayerPassportPhoto: React.FC<{
  gender?: 'MALE' | 'FEMALE';
  outfitId?: string;
  compact?: boolean;
}> = ({ gender = 'MALE', outfitId = 'lagos_hustler', compact = false }) => {
  const outfit = PLAYER_OUTFITS.find((o) => o.id === outfitId) || PLAYER_OUTFITS[0];
  const isFemale = gender === 'FEMALE';
  const topColor = outfit?.topColor || '#facc15';
  const accentColor = outfit?.accentColor || '#15803d';
  const hairColor = outfit?.hairColor || '#18181b';

  return (
    <div
      className={`${
        compact ? 'w-14 h-16 rounded-lg' : 'w-20 h-24 rounded-xl'
      } overflow-hidden border-2 border-white/35 bg-gradient-to-b from-slate-100 via-sky-50 to-slate-200 shadow-inner relative shrink-0`}
    >
      <svg viewBox="0 0 80 96" className="w-full h-full" aria-label="Player biometric ID photo">
        {/* Biometric backdrop lines + subtle Nigeria crest circle */}
        <rect x="0" y="0" width="80" height="96" fill="#eef2f6" />
        <circle cx="62" cy="18" r="10" fill="#10b981" opacity="0.14" />
        <circle cx="62" cy="18" r="6" fill="none" stroke="#059669" strokeWidth="1" opacity="0.3" />
        <line x1="0" y1="26" x2="80" y2="26" stroke="#cbd5e1" strokeWidth="0.6" strokeDasharray="2 2" />
        <line x1="0" y1="54" x2="80" y2="54" stroke="#cbd5e1" strokeWidth="0.6" strokeDasharray="2 2" />

        {/* Back hair for female / long sleek / braids */}
        {(isFemale || outfit?.hairStyle === 'LONG_SLEEK' || outfit?.hairStyle === 'DREADS') && (
          <path
            d={
              isFemale
                ? 'M18 32 C16 56, 20 68, 28 72 L52 72 C60 68, 64 56, 62 32 Z'
                : 'M20 34 C19 52, 22 60, 26 64 L54 64 C58 60, 61 52, 60 34 Z'
            }
            fill={hairColor}
          />
        )}

        {/* Shoulders / outfit top */}
        <path d="M8 96 C10 71, 23 64, 40 64 C57 64, 70 71, 72 96 Z" fill={topColor} />
        {/* Collar / blazer lapel / accent */}
        <path d="M27 66 L40 83 L53 66 L47 64 L40 73 L33 64 Z" fill={accentColor} />
        {outfit?.isBlazer && (
          <path d="M25 68 L35 96 M55 68 L45 96" stroke="#0f172a" strokeWidth="1.5" opacity="0.35" />
        )}
        {outfit?.hasChain && (
          <path d="M31 69 Q40 80 49 69" fill="none" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
        )}

        {/* Neck */}
        <rect x="33" y="54" width="14" height="14" rx="5" fill="#6b3b23" />
        <path d="M33 58 Q40 62 47 58" fill="#522b18" opacity="0.65" />

        {/* Ears */}
        <ellipse cx="22.5" cy="41" rx="3" ry="5" fill="#6b3b23" />
        <ellipse cx="57.5" cy="41" rx="3" ry="5" fill="#6b3b23" />
        {isFemale && (
          <>
            <circle cx="22.5" cy="46" r="1.6" fill="#facc15" />
            <circle cx="57.5" cy="46" r="1.6" fill="#facc15" />
          </>
        )}

        {/* Face */}
        <ellipse cx="40" cy="40" rx="17" ry="20" fill="#7c4529" />
        <ellipse cx="40" cy="44" rx="14.5" ry="15" fill="#874c2e" opacity="0.45" />

        {/* Hair / Hat */}
        {outfit?.hairStyle === 'CAP' ? (
          <g>
            <path d="M22 31 C22 17, 58 17, 58 31 Z" fill={hairColor} />
            <path d="M20 30 Q40 24 66 32 L63 34 Q40 29 22 32 Z" fill="#1e293b" />
          </g>
        ) : outfit?.hairStyle === 'FEDORA' ? (
          <g>
            <path d="M25 27 L29 14 L51 14 L55 27 Z" fill={hairColor} />
            <rect x="26" y="24" width="28" height="3" fill={accentColor} />
            <ellipse cx="40" cy="27" rx="24" ry="4" fill={hairColor} />
          </g>
        ) : isFemale ? (
          <path d="M21 35 C21 16, 59 16, 59 35 C55 26, 46 23, 40 23 C34 23, 25 26, 21 35 Z" fill={hairColor} />
        ) : (
          <path d="M23 33 C23 18, 57 18, 57 33 C52 25, 28 25, 23 33 Z" fill={hairColor} />
        )}

        {/* Eyebrows */}
        <path d="M28 34 Q32 32 36 34" stroke="#1c1917" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M44 34 Q48 32 52 34" stroke="#1c1917" strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* Eyes or Sunglasses */}
        {outfit?.hasShades ? (
          <g>
            <rect x="26" y="35" width="12" height="7" rx="2" fill="#09090b" stroke="#facc15" strokeWidth="0.8" />
            <rect x="42" y="35" width="12" height="7" rx="2" fill="#09090b" stroke="#facc15" strokeWidth="0.8" />
            <line x1="38" y1="38" x2="42" y2="38" stroke="#facc15" strokeWidth="1.2" />
          </g>
        ) : (
          <g>
            <ellipse cx="32.5" cy="39" rx="3" ry="2.2" fill="#ffffff" />
            <circle cx="32.5" cy="39" r="1.6" fill="#1c1917" />
            <ellipse cx="47.5" cy="39" rx="3" ry="2.2" fill="#ffffff" />
            <circle cx="47.5" cy="39" r="1.6" fill="#1c1917" />
          </g>
        )}

        {/* Nose & confident smile */}
        <path d="M40 39 L38.5 46 L42 46.5" stroke="#522b18" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M34 50 Q40 54 46 50" stroke="#3f1d0d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {isFemale && <path d="M35 50.5 Q40 53 45 50.5" stroke="#9f1239" strokeWidth="1.1" fill="none" opacity="0.7" />}
      </svg>
      <div className="absolute bottom-0 inset-x-0 bg-emerald-950/75 text-[6px] font-mono text-emerald-200 text-center py-[1px] tracking-wider uppercase">
        BIOMETRIC
      </div>
    </div>
  );
};

export interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  walletNaira: number;
  bankBalanceNaira: number;
  dayNumber: number;
  civilRegistry?: CivilRegistryState;
  debitCards?: WalletDebitCard[];
  ownedVehicles: string[];
  selectedVehicleId: string;
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  karmaScore?: number;
  bankStanding?: 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';
  dutyRole?: 'NONE' | 'LASTMA' | 'POLICE';
  onIssueDebitCard?: (bankName: string, network: WalletDebitCard['network'], colorHex: string) => { ok: boolean; msg: string };
  onToggleFreezeCard?: (cardId: string) => void;
  onRemoveDebitCard?: (cardId: string) => void;
  onOpenCivilRegistry?: () => void;
  onOpenGym?: () => void;
  onOpenCreatorPlus?: () => void;
  onOpenEnforcement?: () => void;
  onOpenAtmOs?: () => void;
  onOpenPhoneRepair?: () => void;
  onOpenSupremeCourt?: () => void;
  onOpenIkoyiPenthouse?: () => void;
  onOpenChurch?: () => void;
  onOpenCharity?: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  playerName,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_hustler',
  walletNaira,
  bankBalanceNaira,
  dayNumber,
  civilRegistry,
  debitCards = [],
  ownedVehicles,
  selectedVehicleId,
  vehicleMaintenance = {},
  karmaScore = 10,
  bankStanding = 'CLEAN',
  dutyRole = 'NONE',
  onIssueDebitCard,
  onToggleFreezeCard,
  onRemoveDebitCard,
  onOpenCivilRegistry,
  onOpenGym,
  onOpenCreatorPlus,
  onOpenEnforcement,
  onOpenAtmOs,
  onOpenPhoneRepair,
  onOpenSupremeCourt,
  onOpenIkoyiPenthouse,
  onOpenChurch,
  onOpenCharity,
}) => {
  const [activePocket, setActivePocket] = useState<WalletPocketId>('IDS');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [revealUsdCard, setRevealUsdCard] = useState<boolean>(false);

  if (!isOpen) return null;

  const nin = civilRegistry?.nin || null;
  const driverLicense = civilRegistry?.driverLicense || null;
  const islandPass = civilRegistry?.islandWorkPass || null;

  const uniqueOwned = Array.from(new Set(ownedVehicles.length > 0 ? ownedVehicles : [selectedVehicleId]));
  const totalWorth = walletNaira + bankBalanceNaira;
  const residAge = 25 + Math.floor(dayNumber / 365);
  const actSummary = evaluateActProgress({
    bankBalanceNaira,
    ownedVehiclesCount: uniqueOwned.length,
    hasDanfoOrHigher: uniqueOwned.some((v) => v !== 'KEKE_NAPEP'),
    nt5TabletOwned: true,
    ownedBusinessesCount: 0,
    bangoteStocksValueNaira: bankBalanceNaira,
    bankStanding,
  });

  const unlockedBadgeIds = new Set<string>();
  if (totalWorth >= 1_000_000) unlockedBadgeIds.add('first_1m_ngn');
  if (totalWorth >= 10_000_000) unlockedBadgeIds.add('first_10m_ngn');
  if (totalWorth >= 100_000_000) unlockedBadgeIds.add('first_100m_ngn');
  if (totalWorth >= 1_000_000_000) unlockedBadgeIds.add('first_1b_ngn');
  if (totalWorth >= 10_000_000_000) unlockedBadgeIds.add('first_10b_ipo');
  if (totalWorth >= 50_000_000_000) unlockedBadgeIds.add('first_50b_bangote');
  if (totalWorth >= 1_600_000) unlockedBadgeIds.add('first_1k_usd');
  if (totalWorth >= 1_600_000_000) unlockedBadgeIds.add('first_1m_usd');
  if (nin) unlockedBadgeIds.add('nin_verified');
  if (driverLicense) unlockedBadgeIds.add('licensed_driver');
  if (debitCards.length >= 1) unlockedBadgeIds.add('bank_card_holder');
  if (debitCards.length >= 2) unlockedBadgeIds.add('dual_banker');
  if (uniqueOwned.length >= 2) unlockedBadgeIds.add('fleet_owner');
  if (uniqueOwned.length >= 5) unlockedBadgeIds.add('auto_mogul');
  if (karmaScore >= 60) unlockedBadgeIds.add('clean_citizen');
  if (dutyRole !== 'NONE') unlockedBadgeIds.add('duty_officer');

  const pockets: Array<{ id: WalletPocketId; label: string; icon: React.ReactNode }> = [
    { id: 'IDS', label: '1. IDs', icon: <IdCard className="w-3.5 h-3.5" /> },
    { id: 'CARDS', label: `2. Cards (${debitCards.length}/2)`, icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'CAR_DOCS', label: '3. Car Docs', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'USD_CARD', label: '4. USD Card', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'DUTY', label: '5. Duty ID', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'RECORDS', label: '6. Records', icon: <UserCheck className="w-3.5 h-3.5" /> },
    { id: 'KARMA', label: '7. Karma', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'BADGES', label: `8. Badges (${unlockedBadgeIds.size}/30)`, icon: <Award className="w-3.5 h-3.5" /> },
  ];

  const karmaLabel =
    karmaScore >= 60
      ? 'Respected Lagos Tycoon / Model Citizen'
      : karmaScore <= -40
      ? 'Notorious Street Kingpin'
      : 'Everyday Lagos Hustler';

  return (
    <div className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-stone-950 border border-amber-400/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-stone-100">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-stone-900 via-amber-950/35 to-stone-900 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <WalletIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black tracking-wide text-white truncate">
                NAIJAID &amp; 8-POCKET WALLET
              </h2>
              <p className="text-[11px] font-mono text-stone-400 truncate">
                {playerName} · Age {residAge} (Day {dayNumber}) · Cash ₦{walletNaira.toLocaleString()} · Bank ₦{bankBalanceNaira.toLocaleString()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 border border-white/10 flex items-center justify-center text-stone-300 cursor-pointer shrink-0"
            aria-label="Close Wallet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 8 Compartment Tabs */}
        <div className="px-3 py-2 bg-stone-900/70 border-b border-white/10 grid grid-cols-4 gap-1.5">
          {pockets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePocket(p.id);
                setFeedback(null);
              }}
              className={`py-1.5 px-1.5 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition cursor-pointer truncate ${
                activePocket === p.id
                  ? 'bg-amber-400 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-white/5'
              }`}
            >
              {p.icon}
              <span className="truncate">{p.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-mono">
              {feedback}
            </div>
          )}

          {/* 1. NIN & DRIVER'S LICENSE */}
          {activePocket === 'IDS' && (
            <div className="space-y-3.5">
              {/* NIMC / LASRRA PHYSICAL NATIONAL e-ID CARD */}
              <div className="rounded-2xl border border-emerald-400/50 bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#022c22] shadow-2xl overflow-hidden relative">
                {/* Nigerian flag top strip */}
                <div className="h-1.5 w-full grid grid-cols-3">
                  <div className="bg-emerald-500" />
                  <div className="bg-white" />
                  <div className="bg-emerald-500" />
                </div>
                <div className="p-3.5 space-y-2.5 relative">
                  <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-emerald-400/20 border border-emerald-300/60 flex items-center justify-center text-emerald-200 shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[9px] font-mono tracking-widest text-emerald-200/85 uppercase">
                          Federal Republic of Nigeria
                        </div>
                        <div className="text-[11px] font-black tracking-wide text-white uppercase truncate">
                          NIMC / LASRRA National e-ID Card
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-black shrink-0 ${
                        nin
                          ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/60'
                          : 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                      }`}
                    >
                      {nin ? 'VERIFIED · NGA' : 'NOT ENROLLED'}
                    </span>
                  </div>

                  {nin ? (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-3">
                        <PlayerPassportPhoto gender={playerGender} outfitId={equippedOutfitId} />
                        <div className="flex-1 min-w-0 space-y-1.5 font-mono">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[8.5px] text-emerald-200/70 uppercase">SURNAME / GIVEN NAME</div>
                              <div className="text-xs sm:text-sm font-black text-white uppercase truncate">
                                {playerName}
                              </div>
                            </div>
                            <EmvChipIcon />
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                            <div>
                              <div className="text-[8px] text-emerald-200/70">SEX</div>
                              <div className="font-bold text-white">{playerGender === 'FEMALE' ? 'F' : 'M'}</div>
                            </div>
                            <div>
                              <div className="text-[8px] text-emerald-200/70">AGE</div>
                              <div className="font-bold text-white">{residAge} YRS</div>
                            </div>
                            <div>
                              <div className="text-[8px] text-emerald-200/70">STATE</div>
                              <div className="font-bold text-emerald-200">LAGOS</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                            <div>
                              <div className="text-[8px] text-emerald-200/70">ISSUED</div>
                              <div className="font-bold text-stone-100">Day {nin.issuedDay}</div>
                            </div>
                            <div>
                              <div className="text-[8px] text-emerald-200/70">VALIDITY</div>
                              <div className="font-bold text-emerald-300">LIFETIME</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/15">
                        <div>
                          <div className="text-[8px] font-mono text-emerald-200/75 uppercase">
                            National Identification Number (NIN)
                          </div>
                          <div className="font-mono text-sm font-black tracking-[0.18em] text-amber-300 tabular-nums">
                            {nin.idNumber}
                          </div>
                        </div>
                        <BarcodeStrip seed={`NIN-${nin.idNumber}-${playerName}`} light />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 py-1">
                      <div className="flex items-center gap-2.5">
                        <PlayerPassportPhoto gender={playerGender} outfitId={equippedOutfitId} compact />
                        <p className="text-xs text-emerald-100/90">
                          Enroll your NIMC National e-ID at Civil Registry for banking &amp; corporate clearance.
                        </p>
                      </div>
                      {onOpenCivilRegistry && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenCivilRegistry();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer"
                        >
                          Enroll NIN
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* FRSC PHYSICAL NATIONAL DRIVER'S LICENSE */}
              <div className="rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#14532d] via-[#1c3d2b] to-[#1e293b] shadow-2xl overflow-hidden">
                <div className="px-3.5 py-2 bg-gradient-to-r from-amber-500/30 via-emerald-900/60 to-amber-500/20 border-b border-amber-300/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <IdCard className="w-4 h-4 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[8.5px] font-mono tracking-widest text-amber-200 uppercase">
                        Federal Road Safety Corps · Nigeria
                      </div>
                      <div className="text-[11px] font-black tracking-wide text-white uppercase truncate">
                        National Driver&apos;s License
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-1.5 py-0.5 rounded bg-white text-stone-950 font-mono font-black text-[9px]">
                      LOS
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-black ${
                        driverLicense
                          ? 'bg-amber-400/25 text-amber-200 border border-amber-300/50'
                          : 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                      }`}
                    >
                      {driverLicense ? 'ACTIVE' : 'MISSING'}
                    </span>
                  </div>
                </div>
                <div className="p-3.5">
                  {driverLicense ? (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-3">
                        <PlayerPassportPhoto gender={playerGender} outfitId={equippedOutfitId} />
                        <div className="flex-1 min-w-0 space-y-1.5 font-mono">
                          <div>
                            <div className="text-[8px] text-amber-200/75 uppercase">LICENSED DRIVER</div>
                            <div className="text-xs sm:text-sm font-black text-white uppercase truncate">
                              {playerName}
                            </div>
                          </div>
                          <div>
                            <div className="text-[8px] text-amber-200/75 uppercase">D/L NUMBER</div>
                            <div className="text-xs font-black tracking-wider text-amber-300 tabular-nums">
                              {driverLicense.idNumber}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                            <div>
                              <div className="text-[8px] text-amber-200/75">CLASS</div>
                              <div className="font-bold text-white">D · COMM</div>
                            </div>
                            <div>
                              <div className="text-[8px] text-amber-200/75">ISSUED</div>
                              <div className="font-bold text-stone-100">Day {driverLicense.issuedDay}</div>
                            </div>
                            <div>
                              <div className="text-[8px] text-amber-200/75">EXPIRES</div>
                              <div className="font-bold text-amber-200">
                                {driverLicense.expiresDay ? `Day ${driverLicense.expiresDay}` : 'PERM'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                        <div className="text-[11px] italic font-serif text-amber-100/90 truncate max-w-[140px]">
                          Sig: {playerName}
                        </div>
                        <BarcodeStrip seed={`FRSC-${driverLicense.idNumber}-${playerName}`} light />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-stone-200">
                        Get your FRSC Driver&apos;s License at Civil Registry to avoid LASTMA/Police fines.
                      </p>
                      {onOpenCivilRegistry && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenCivilRegistry();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {islandPass && (
                <div className="rounded-2xl border border-sky-400/45 bg-gradient-to-r from-sky-950/70 via-slate-900 to-cyan-950/60 p-3 flex items-center justify-between gap-3 shadow-lg">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerPassportPhoto gender={playerGender} outfitId={equippedOutfitId} compact />
                    <div className="font-mono min-w-0">
                      <div className="text-[9px] text-sky-300/80 uppercase tracking-wider">
                        Lagos State MOT · Island Access
                      </div>
                      <div className="text-xs font-black text-sky-200 truncate">
                        ISLAND COMMERCIAL WORK PASS
                      </div>
                      <div className="text-[11px] text-white font-bold tracking-wider">
                        {islandPass.idNumber}
                      </div>
                      <div className="text-[10px] text-stone-300">
                        {playerName} · Exp: {islandPass.expiresDay ? `Day ${islandPass.expiresDay}` : 'Permanent'}
                      </div>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" />
                </div>
              )}
            </div>
          )}

          {/* 2. BANK DEBIT CARDS (MAX 2) */}
          {activePocket === 'CARDS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-stone-300 bg-stone-900/80 border border-white/10 rounded-xl px-3 py-2">
                <span>Linked Bank Debit Cards</span>
                <span className="font-black text-emerald-300">{debitCards.length} / {MAX_WALLET_DEBIT_CARDS} SLOTS USED</span>
              </div>
              {debitCards.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-700 bg-stone-900/40 p-4 text-center text-xs text-stone-400">
                  No bank debit cards in your wallet yet. Issue up to 2 cards below.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {debitCards.map((card) => {
                    const isRevealed = Boolean(revealedCardIds[card.id]);
                    const cvvCode = makeDeterministicDigits(card.id + card.last4, 3);
                    return (
                      <div key={card.id} className="space-y-1.5">
                        <div
                          style={{ background: `linear-gradient(135deg, ${card.colorHex}f0, #18181b 65%, #09090b)` }}
                          className="rounded-2xl border border-white/25 p-4 shadow-2xl flex flex-col justify-between min-h-[172px] relative overflow-hidden"
                        >
                          {/* Gloss light streak */}
                          <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 blur-xl" />

                          {/* Top row: Bank name + Network mark */}
                          <div className="flex items-center justify-between gap-2 relative z-10">
                            <span className="text-xs font-black tracking-wide text-white uppercase drop-shadow">
                              {card.bankName}
                            </span>
                            {card.network === 'MASTERCARD' ? (
                              <div className="flex items-center gap-1" aria-label="Mastercard">
                                <span className="w-4 h-4 rounded-full bg-red-500/90 inline-block" />
                                <span className="w-4 h-4 rounded-full bg-amber-400/90 -ml-2.5 inline-block" />
                              </div>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-black/40 border border-white/20 text-[10px] font-mono font-black tracking-wider text-amber-200">
                                {card.network}
                              </span>
                            )}
                          </div>

                          {/* EMV Chip + Contactless */}
                          <div className="flex items-center gap-2 my-2 relative z-10">
                            <EmvChipIcon />
                            <ContactlessIcon />
                            <span className="ml-auto text-[9px] font-mono uppercase tracking-widest text-white/65">
                              NGN DEBIT
                            </span>
                          </div>

                          {/* Card PAN */}
                          <div className="font-mono text-sm sm:text-[15px] tracking-[0.14em] font-black text-white drop-shadow tabular-nums relative z-10">
                            {formatMaskedPan(card, isRevealed)}
                          </div>

                          {/* Bottom row: Holder, Expiry, CVV */}
                          <div className="flex items-end justify-between gap-2 pt-2 text-[10px] font-mono text-stone-100 relative z-10">
                            <div className="min-w-0">
                              <div className="text-[7.5px] text-white/65 uppercase">CARDHOLDER</div>
                              <div className="font-black uppercase truncate max-w-[125px]">{card.holderName}</div>
                            </div>
                            <div>
                              <div className="text-[7.5px] text-white/65 uppercase">VALID THRU</div>
                              <div className="font-black">{card.expiryLabel}</div>
                            </div>
                            <div>
                              <div className="text-[7.5px] text-white/65 uppercase">CVV</div>
                              <div className="font-black">{isRevealed ? cvvCode : '•••'}</div>
                            </div>
                          </div>

                          {/* Frozen Security Stamp */}
                          {card.frozen && (
                            <div className="absolute inset-0 z-20 bg-stone-950/55 backdrop-blur-[1px] flex items-center justify-center">
                              <div className="px-3 py-1 rounded-lg border-2 border-rose-400 bg-rose-950/90 text-rose-200 font-mono font-black text-xs tracking-widest -rotate-6 shadow-lg">
                                ❄️ CARD FROZEN
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Card Controls */}
                        <div className="flex items-center justify-end gap-1.5 px-1">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedCardIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                            }
                            className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/10 text-[10px] font-mono font-bold text-stone-200 flex items-center gap-1 cursor-pointer"
                          >
                            {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{isRevealed ? 'Hide' : 'Details'}</span>
                          </button>
                          {onToggleFreezeCard && (
                            <button
                              type="button"
                              onClick={() => onToggleFreezeCard(card.id)}
                              className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/10 text-[10px] font-mono font-bold text-stone-200 flex items-center gap-1 cursor-pointer"
                            >
                              {card.frozen ? (
                                <Unlock className="w-3 h-3 text-emerald-300" />
                              ) : (
                                <Lock className="w-3 h-3 text-amber-300" />
                              )}
                              <span>{card.frozen ? 'Unfreeze' : 'Freeze'}</span>
                            </button>
                          )}
                          {onRemoveDebitCard && (
                            <button
                              type="button"
                              onClick={() => onRemoveDebitCard(card.id)}
                              className="p-1.5 rounded-lg bg-stone-900 hover:bg-rose-600/80 border border-white/10 text-stone-300 hover:text-white cursor-pointer"
                              aria-label="Remove debit card"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {debitCards.length < MAX_WALLET_DEBIT_CARDS && onIssueDebitCard && (
                <div className="rounded-2xl border border-emerald-400/25 bg-stone-900/70 p-3 space-y-2">
                  <div className="text-[11px] font-black text-emerald-300 uppercase">Issue Bank Debit Card (₦1,500 Fee · Max 2)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {BANK_CARD_OPTIONS.map((opt) => {
                      const alreadyHas = debitCards.some((c) => c.bankName === opt.bankName);
                      return (
                        <button key={opt.bankName} type="button" disabled={alreadyHas} onClick={() => { const res = onIssueDebitCard(opt.bankName, opt.network, opt.colorHex); setFeedback(res.msg); if (res.ok) soundEngine.playCoin(); }} className={`px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold ${alreadyHas ? 'bg-stone-900/40 border-stone-800 text-stone-500 cursor-not-allowed' : 'bg-stone-950 hover:bg-stone-800 border-white/10 text-white cursor-pointer'}`}>
                          <div><div>{opt.bankName}</div><div className="text-[10px] font-mono text-stone-400">{opt.network} Debit</div></div>
                          <Plus className="w-4 h-4 text-emerald-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. CAR DOCUMENTS */}
          {activePocket === 'CAR_DOCS' && (
            <div className="space-y-2.5">
              {uniqueOwned.map((vehId, idx) => {
                const spec = DEALERSHIP_VEHICLE_MAP[vehId];
                const maint = vehicleMaintenance[vehId];
                const plate = makePlateNumber(vehId, idx);
                return (
                  <div key={vehId} className={`rounded-2xl border p-3.5 space-y-2 ${vehId === selectedVehicleId ? 'border-sky-400/50 bg-sky-950/25' : 'border-white/10 bg-stone-900/60'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Car className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="text-xs font-black text-white truncate">{spec?.name || vehId}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white text-stone-950 font-mono font-black text-[10px] border border-blue-600 shrink-0">{plate}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10.5px] font-mono">
                      <div><div className="text-stone-400">OWNER</div><div className="text-emerald-300 font-bold truncate">{playerName}</div></div>
                      <div><div className="text-stone-400">ROADWORTHY</div><div className={maint?.engineKnocked ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold'}>{maint?.engineKnocked ? 'FAILED' : 'OK'}</div></div>
                      <div><div className="text-stone-400">INSURANCE</div><div className="text-sky-300 font-bold">Day {dayNumber + 30}</div></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. USD VIRTUAL CARD */}
          {activePocket === 'USD_CARD' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-indigo-400/45 bg-gradient-to-br from-slate-900 via-indigo-950 to-zinc-950 p-4 shadow-2xl min-h-[178px] flex flex-col justify-between relative overflow-hidden">
                <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-indigo-400/15 blur-2xl" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-widest text-indigo-300">
                      NT5 · Ramazon Global Virtual
                    </div>
                    <div className="text-xs font-black text-white uppercase">USD Platinum Dollar Card</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/25 border border-indigo-300/40 text-indigo-100 text-[10px] font-mono font-black">
                    VISA PLATINUM
                  </span>
                </div>

                <div className="flex items-center gap-2 my-2 relative z-10">
                  <EmvChipIcon platinum />
                  <ContactlessIcon />
                  <span className="ml-auto text-[9px] font-mono uppercase tracking-widest text-indigo-200/80">
                    USD ($)
                  </span>
                </div>

                <div className="font-mono text-base font-black tracking-[0.16em] text-white tabular-nums relative z-10">
                  {revealUsdCard ? '4111  8924  3107  9042' : '4111  89••  ••••  9042'}
                </div>

                <div className="flex items-end justify-between gap-2 pt-2 text-[10px] font-mono text-indigo-100 relative z-10">
                  <div className="min-w-0">
                    <div className="text-[7.5px] text-indigo-300/75 uppercase">CARDHOLDER</div>
                    <div className="font-black uppercase truncate max-w-[140px]">{playerName}</div>
                  </div>
                  <div>
                    <div className="text-[7.5px] text-indigo-300/75 uppercase">VALID THRU</div>
                    <div className="font-black">08/29</div>
                  </div>
                  <div>
                    <div className="text-[7.5px] text-indigo-300/75 uppercase">CVV</div>
                    <div className="font-black">{revealUsdCard ? '714' : '•••'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealUsdCard((v) => !v)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {revealUsdCard ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{revealUsdCard ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
              </div>
              <div className="text-[11px] font-mono text-stone-400 px-1">
                Linked automatically to EyePed Pro NT5 Trading Terminal &amp; Ramazon International Orders.
              </div>
            </div>
          )}

          {/* 5. DUTY WARRANT CARD */}
          {activePocket === 'DUTY' && (
            <div className="rounded-2xl border border-cyan-400/35 bg-stone-900/80 p-4 space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-cyan-300 font-black uppercase">
                <Shield className="w-4 h-4" />
                <span>Public Service Duty Warrant</span>
              </div>
              <div className="text-stone-200">
                Current Role: <strong className="text-white">{dutyRole === 'NONE' ? 'Civilian Driver' : dutyRole === 'LASTMA' ? '[LASTMA] Traffic Officer' : '[POLICE] Checkpoint Officer'}</strong>
              </div>
              <div className="text-stone-400">Sign on duty at Zone 2 Police / LASTMA HQ to activate your official warrant badge.</div>
            </div>
          )}

          {/* 6. OFFICIAL RECORDS */}
          {activePocket === 'RECORDS' && (
            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-stone-900 border border-white/10">
                <div className="text-amber-300 font-black">ORIGIN STATUS · ACT {actSummary.currentAct}/5</div>
                <div className={actSummary.exonerated ? 'text-emerald-300 font-bold' : 'text-stone-300'}>
                  {actSummary.exonerated
                    ? 'EXONERATED CITIZEN — Record Cleared (₦50B Bangote + Clean Bank Endgame ✓)'
                    : 'Ex-Convict (Wrongly Arrested at 17 · Released at Age 25)'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-stone-900 border border-white/10 space-y-1.5">
                <div className="text-sky-300 font-black">5-ACT LAGOS PROGRESSION (20 NAMED NPCS)</div>
                <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                  {STORY_20_NPCS.map((n) => (
                    <div key={n.number} className={`flex items-center justify-between gap-2 text-[10.5px] px-2 py-1 rounded ${n.act <= actSummary.currentAct ? 'bg-emerald-950/50 text-emerald-200' : 'bg-stone-950/60 text-stone-400'}`}>
                      <span className="truncate font-bold">Act {n.act} · #{n.number} {n.name}</span>
                      <span className="text-[9.5px] opacity-80 shrink-0">{n.role}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-stone-900 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-emerald-300 font-black">BANK COMPLIANCE STANDING</div>
                  <div className="text-stone-300">Required CLEAN for ₦50B Bangote unlock</div>
                </div>
                <span className={`px-2 py-0.5 rounded font-black text-[10px] ${bankStanding === 'CLEAN' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  {bankStanding}
                </span>
              </div>
            </div>
          )}

          {/* 7. KARMA METER */}
          {activePocket === 'KARMA' && (
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-stone-400">CIVIC KARMA (-100 to +100)</span>
                <span className="font-black text-amber-300">{karmaScore >= 0 ? `+${karmaScore}` : karmaScore}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-stone-800 overflow-hidden relative">
                <div
                  className={`h-full transition-all ${karmaScore >= 0 ? 'bg-emerald-400' : 'bg-rose-500'}`}
                  style={{ width: `${Math.max(4, Math.min(100, (karmaScore + 100) / 2))}%` }}
                />
              </div>
              <div className="text-sm font-black text-white text-center">{karmaLabel}</div>
            </div>
          )}

          {/* 8. 30 EARNABLE BADGES */}
          {activePocket === 'BADGES' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {THIRTY_BADGES.map((b) => {
                const earned = unlockedBadgeIds.has(b.id);
                return (
                  <div key={b.id} className={`p-2.5 rounded-xl border text-left ${earned ? 'bg-amber-950/35 border-amber-400/50' : 'bg-stone-900/50 border-white/5 opacity-60'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-base">{b.icon}</span>
                      {earned && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <div className="text-[11px] font-black text-white mt-1 truncate">{b.name}</div>
                    <div className="text-[9.5px] text-stone-400 leading-tight mt-0.5">{b.goal}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="px-4 py-2.5 border-t border-white/10 bg-stone-950/90 flex flex-wrap items-center gap-1.5 shrink-0">
          {onOpenGym && (
            <button type="button" onClick={() => { onClose(); onOpenGym(); }} className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-[10px] font-bold cursor-pointer">💪 Gym (30/100)</button>
          )}
          {onOpenCreatorPlus && (
            <button type="button" onClick={() => { onClose(); onOpenCreatorPlus(); }} className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[10px] font-bold cursor-pointer">🎥 Creator+ &amp; Wiki</button>
          )}
          {onOpenEnforcement && (
            <button type="button" onClick={() => { onClose(); onOpenEnforcement(); }} className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-[10px] font-bold cursor-pointer">🛡️ LASTMA/Police</button>
          )}
          {onOpenAtmOs && (
            <button type="button" onClick={() => { onClose(); onOpenAtmOs(); }} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold cursor-pointer">🏧 Shared ATM OS</button>
          )}
          {onOpenPhoneRepair && (
            <button type="button" onClick={() => { onClose(); onOpenPhoneRepair(); }} className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-[10px] font-bold cursor-pointer">🔧 Phone Repair Shop</button>
          )}
          {onOpenSupremeCourt && (
            <button type="button" onClick={() => { onClose(); onOpenSupremeCourt(); }} className="px-2.5 py-1.5 rounded-lg bg-amber-600/25 hover:bg-amber-600/40 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer">⚖️ Supreme Court</button>
          )}
          {onOpenIkoyiPenthouse && (
            <button type="button" onClick={() => { onClose(); onOpenIkoyiPenthouse(); }} className="px-2.5 py-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-600/40 border border-purple-400/40 text-purple-200 text-[10px] font-bold cursor-pointer">🏰 Ikoyi &amp; House Staff</button>
          )}
          {onOpenChurch && (
            <button type="button" onClick={() => { onClose(); onOpenChurch(); }} className="px-2.5 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 text-[10px] font-bold cursor-pointer">⛪ CMS Church</button>
          )}
          {onOpenCharity && (
            <button type="button" onClick={() => { onClose(); onOpenCharity(); }} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold cursor-pointer">🤲 Charity &amp; Orphanage</button>
          )}
        </div>
      </div>
    </div>
  );
};
