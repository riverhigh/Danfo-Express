import React, { useState } from 'react';
import {
  Award,
  Car,
  CheckCircle2,
  CreditCard,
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

export interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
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
            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/60 via-stone-900 to-stone-950 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-black tracking-wide text-emerald-300 uppercase">NIMC / LASRRA Smart ID (NIN)</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${nin ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'}`}>
                    {nin ? 'VERIFIED' : 'NOT ENROLLED'}
                  </span>
                </div>
                {nin ? (
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div><div className="text-[10px] text-stone-400">HOLDER</div><div className="font-bold text-white">{nin.holderName || playerName}</div></div>
                    <div><div className="text-[10px] text-stone-400">NIN NUMBER</div><div className="font-bold text-emerald-300">{nin.docNumber}</div></div>
                    <div><div className="text-[10px] text-stone-400">ISSUED</div><div className="text-stone-200">Day {nin.issuedDay}</div></div>
                    <div><div className="text-[10px] text-stone-400">STATUS</div><div className="text-emerald-300">Lifetime Valid</div></div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-xs text-stone-300">Enroll your NIN at Civil Registry for banking &amp; corporate registration.</p>
                    {onOpenCivilRegistry && (
                      <button type="button" onClick={() => { onClose(); onOpenCivilRegistry(); }} className="px-2.5 py-1.5 rounded-xl bg-emerald-400 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer">
                        Go to Registry
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/50 via-stone-900 to-stone-950 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IdCard className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-black tracking-wide text-amber-300 uppercase">FRSC Driver&apos;s License</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${driverLicense ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'}`}>
                    {driverLicense ? 'ACTIVE' : 'MISSING'}
                  </span>
                </div>
                {driverLicense ? (
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div><div className="text-[10px] text-stone-400">DRIVER</div><div className="font-bold text-white">{driverLicense.holderName || playerName}</div></div>
                    <div><div className="text-[10px] text-stone-400">LICENSE NO.</div><div className="font-bold text-amber-300">{driverLicense.docNumber}</div></div>
                    <div><div className="text-[10px] text-stone-400">CLASS</div><div className="text-stone-200">{driverLicense.classOrCategory || 'CLASS D (COMMERCIAL)'}</div></div>
                    <div><div className="text-[10px] text-stone-400">EXPIRES</div><div className="text-stone-200">{driverLicense.expiresDay ? `Day ${driverLicense.expiresDay}` : 'Permanent'}</div></div>
                  </div>
                ) : (
                  <p className="text-xs text-stone-300 pt-1">Get your FRSC Driver&apos;s License at Civil Registry to avoid LASTMA/Police fines.</p>
                )}
              </div>

              {islandPass && (
                <div className="rounded-2xl border border-sky-400/30 bg-sky-950/30 p-3 flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-black text-sky-300">ISLAND COMMERCIAL WORK PASS</div>
                    <div className="text-stone-300 text-[11px]">{islandPass.docNumber} · Expires Day {islandPass.expiresDay ?? 'Never'}</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {debitCards.map((card) => (
                    <div key={card.id} style={{ background: `linear-gradient(135deg, ${card.colorHex}dd, #09090b)` }} className="rounded-2xl border border-white/20 p-3.5 shadow-xl flex flex-col justify-between min-h-[140px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-white uppercase">{card.bankName}</span>
                        <span className="px-2 py-0.5 rounded bg-black/35 text-[10px] font-mono font-bold text-amber-200">{card.network}</span>
                      </div>
                      <div className="my-2 font-mono text-sm tracking-widest font-bold text-white">•••• •••• •••• {card.last4}</div>
                      <div className="flex items-end justify-between gap-2 text-[10px] font-mono text-stone-200">
                        <div><div className="text-stone-300/70">HOLDER</div><div className="font-bold uppercase truncate max-w-[110px]">{card.holderName}</div></div>
                        <div><div className="text-stone-300/70">EXP</div><div className="font-bold">{card.expiryLabel}</div></div>
                        <div className="flex items-center gap-1">
                          {onToggleFreezeCard && (
                            <button type="button" onClick={() => onToggleFreezeCard(card.id)} className="p-1.5 rounded-lg bg-black/40 text-white cursor-pointer">
                              {card.frozen ? <Lock className="w-3.5 h-3.5 text-rose-300" /> : <Unlock className="w-3.5 h-3.5 text-emerald-300" />}
                            </button>
                          )}
                          {onRemoveDebitCard && (
                            <button type="button" onClick={() => onRemoveDebitCard(card.id)} className="p-1.5 rounded-lg bg-black/40 hover:bg-rose-600/80 text-white cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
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
            <div className="rounded-2xl border border-indigo-400/40 bg-gradient-to-br from-indigo-950 via-slate-900 to-stone-950 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-indigo-300 uppercase">NT5 / Ramazon USD Virtual Card</span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 text-[10px] font-mono font-bold">VISA USD</span>
              </div>
              <div className="font-mono text-base font-bold tracking-widest text-white">4111 •••• •••• 9042</div>
              <div className="text-xs font-mono text-stone-300">Linked to EyePed Pro NT5 Trading Terminal &amp; Ramazon Orders.</div>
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
