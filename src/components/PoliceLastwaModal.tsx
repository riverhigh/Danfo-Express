import React, { useState } from 'react';
import { X, CheckCircle2, Truck, FileText, BadgeAlert, Lock, BadgeCheck, Play } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  DutyAgencyId,
  ENFORCEMENT_AGENCIES,
  EnforcementThresholdInput,
  evaluateDutyThreshold,
  getDutyRankInfo,
  getMonthlySalaryStatus,
} from '../game/enforcementData';

interface PoliceLastwaModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletNaira: number;
  bankBalanceNaira?: number;
  impoundFineDue: number;
  impoundReason: string;
  hasRoadClearancePass: boolean;
  onPayImpoundFine: (amount: number) => void;
  onBuyRoadClearancePass: () => void;
  onTriggerTestTow: () => void;
  addFeedMessage: (msg: string) => void;
  streetHeat?: number;
  drugCount?: number;
  onConfiscateAndSettle?: (fineNaira: number) => void;
  // Career Application & Duty props
  activeDutyRole?: 'NONE' | 'LASTWA' | 'POLICE';
  purchasedDutyForms?: DutyAgencyId[];
  enrolledDutyRoles?: DutyAgencyId[];
  dutyDailyEarnedNaira?: number;
  dutyDailyShiftsPlayed?: number;
  currentDay?: number;
  dutyRankXp?: Partial<Record<DutyAgencyId, number>>;
  dutyLastSalaryPaidDay?: Partial<Record<DutyAgencyId, number>>;
  thresholdStats?: EnforcementThresholdInput;
  onBuyDutyForm?: (agency: DutyAgencyId) => { ok: boolean; msg: string };
  onEnrollDutyAgency?: (agency: DutyAgencyId) => { ok: boolean; msg: string };
  onOpenDutyMiniGame?: (agency?: DutyAgencyId) => void;
}

export const PoliceLastwaModal: React.FC<PoliceLastwaModalProps> = ({
  isOpen,
  onClose,
  walletNaira,
  bankBalanceNaira = 0,
  impoundFineDue,
  impoundReason,
  hasRoadClearancePass,
  onPayImpoundFine,
  onBuyRoadClearancePass,
  onTriggerTestTow,
  addFeedMessage,
  streetHeat = 0,
  drugCount = 0,
  onConfiscateAndSettle,
  activeDutyRole = 'NONE',
  purchasedDutyForms = [],
  enrolledDutyRoles = [],
  dutyDailyEarnedNaira = 0,
  dutyDailyShiftsPlayed = 0,
  currentDay = 1,
  dutyRankXp = {},
  dutyLastSalaryPaidDay = {},
  thresholdStats,
  onBuyDutyForm,
  onEnrollDutyAgency,
  onOpenDutyMiniGame,
}) => {
  const safeWallet = Number.isFinite(Number(walletNaira)) ? Math.max(0, Number(walletNaira)) : 0;
  const safeBank = Number.isFinite(Number(bankBalanceNaira)) ? Math.max(0, Number(bankBalanceNaira)) : 0;
  const totalAvailable = safeWallet + safeBank;
  const safeFine = Number.isFinite(Number(impoundFineDue)) ? Math.max(0, Number(impoundFineDue)) : 0;
  const [activeTab, setActiveTab] = useState<'DESK' | 'APPLY' | 'IMPOUND' | 'CLEARANCE'>('DESK');
  const [selectedAgency, setSelectedAgency] = useState<DutyAgencyId>('POLICE');
  const [officerDialogue, setOfficerDialogue] = useState<string>(
    'Marshal Balogun: "Oga driver! Park your vehicle properly. If you block the expressway outside designated stops, our heavy tow truck will bring you here!"'
  );

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(safeFine > 0 ? 'IMPOUND' : 'DESK');
    }
  }, [isOpen, safeFine]);

  if (!isOpen) return null;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 bg-black/90 pointer-events-auto"
    >
      <div className="relative w-full max-w-lg bg-stone-950 border-2 border-stone-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header: Police Navy (Left) & LASTWA Wine (Right) */}
        <div className="bg-gradient-to-r from-blue-950 via-stone-900 to-rose-950 p-4 border-b border-stone-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-700 via-stone-900 to-rose-800 border-2 border-amber-400/80 flex items-center justify-center text-2xl shadow-lg shrink-0">
              🚔
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['Bungee'] text-sm text-white tracking-wide">
                  ZONE 2 JOINT ENFORCEMENT COMMAND
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-stone-300">
                <span className="text-sky-400 font-bold">NPF HIGHWAY PATROL</span>
                <span>•</span>
                <span className="text-rose-400 font-bold">LASTWA TRAFFIC OFFICE</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            className="p-2 rounded-xl bg-stone-900/80 border border-stone-700 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Officer Uniform Visual Badges */}
        <div className="bg-stone-900/90 px-4 py-2 border-b border-stone-800 flex items-center justify-between gap-2 flex-wrap text-[10.5px]">
          <div className="flex items-center gap-2 flex-wrap">
            {/* LASTWA Officer badge (Cream & Wine) */}
            <div className="flex items-center gap-1.5 bg-rose-950/70 border border-rose-500/50 rounded-lg px-2 py-1">
              <span className="w-3 h-3 rounded-full bg-[#fef08a] border border-[#881337] flex items-center justify-center text-[7px] font-black text-[#881337]">
                L
              </span>
              <span className="text-rose-200 font-bold">Marshal Balogun (LASTWA)</span>
            </div>

            {/* Police Officer badge */}
            <div className="flex items-center gap-1.5 bg-blue-950/70 border border-blue-500/50 rounded-lg px-2 py-1">
              <span className="w-3 h-3 rounded-full bg-blue-600 border border-blue-300 text-[7px] text-white font-bold flex items-center justify-center">
                P
              </span>
              <span className="text-sky-200 font-bold">Officer Adebayo (NPF)</span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-emerald-400 font-bold">
            💰 ₦{safeWallet.toLocaleString()}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 bg-stone-950 border-b border-stone-800 text-[10px] font-['Bungee'] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('DESK')}
            className={`py-2.5 transition-colors border-b-2 flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'DESK'
                ? 'border-amber-400 text-amber-400 bg-stone-900/50'
                : 'border-transparent text-stone-400 hover:text-white'
            }`}
          >
            <span>👮 DESK</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('APPLY')}
            className={`py-2.5 transition-colors border-b-2 flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'APPLY'
                ? 'border-sky-400 text-sky-300 bg-stone-900/50'
                : 'border-transparent text-stone-400 hover:text-white'
            }`}
          >
            <span>📝 APPLY</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('IMPOUND')}
            className={`py-2.5 transition-colors border-b-2 flex items-center justify-center gap-1 relative cursor-pointer ${
              activeTab === 'IMPOUND'
                ? 'border-rose-500 text-rose-400 bg-stone-900/50'
                : 'border-transparent text-stone-400 hover:text-white'
            }`}
          >
            <span>🏗️ YARD</span>
            {safeFine > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-2 right-1.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('CLEARANCE')}
            className={`py-2.5 transition-colors border-b-2 flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'CLEARANCE'
                ? 'border-emerald-400 text-emerald-400 bg-stone-900/50'
                : 'border-transparent text-stone-400 hover:text-white'
            }`}
          >
            <span>🛡️ PASS</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Officer Dialogue Bubble */}
          <div className="bg-gradient-to-r from-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-3 shadow-inner flex items-start gap-3">
            <span className="text-2xl shrink-0">🗣️</span>
            <div className="flex-1">
              <div className="text-[9px] font-mono uppercase text-amber-400 font-black">STATION INTERCOM</div>
              <p className="text-xs text-stone-200 italic leading-snug mt-0.5 font-medium">
                &ldquo;{officerDialogue}&rdquo;
              </p>
            </div>
          </div>

          {/* TAB 1: COUNTER DESK */}
          {activeTab === 'DESK' && (
            <div className="space-y-3">
              <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-white">Daily Traffic Compliance Advisory</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
                    24/7 PATROL
                  </span>
                </div>
                <p className="text-[10.5px] text-stone-300 leading-relaxed">
                  The Joint Nigeria Police Force &amp; LASTWA Task Force enforces expressway order:
                  <br />• <strong>Bus Stop Rules:</strong> Always pull cleanly into the newly extended 22m bus stop curbs. Picking passengers in outer expressway lanes attracts instant towing.
                  <br />• <strong>Pedestrian Safety:</strong> Hitting pedestrians crossing near roundabouts triggers immediate impoundment to this yard!
                  <br />• <strong>One-Way Driving:</strong> Driving against traffic flow is strictly prohibited.
                </p>
              </div>

              {(streetHeat > 0 || drugCount > 0) && (
                <div className="bg-rose-950/60 border-2 border-rose-500/70 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-rose-300 font-['Bungee']">
                      <BadgeAlert className="w-4 h-4 text-rose-400" />
                      <span>NDLAE / POLICE HEAT ALERT</span>
                    </div>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-rose-500/25 text-rose-200">
                      HEAT {streetHeat}/100 · {drugCount} PACKS
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-100 leading-snug">
                    Carrying illegal substances raises checkpoint search odds! Surrender carried stash &amp; settle Task Force bail to wipe your heat clean.
                  </p>
                  {onConfiscateAndSettle && (
                    <button
                      type="button"
                      disabled={totalAvailable < Math.max(15000, streetHeat * 600 + drugCount * 5000)}
                      onClick={() => {
                        const fine = Math.max(15000, streetHeat * 600 + drugCount * 5000);
                        onConfiscateAndSettle(fine);
                        setOfficerDialogue(
                          'Officer Adebayo: "Contraband seized and bail recorded. Keep your record clean from today!"'
                        );
                      }}
                      className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-white font-['Bungee'] text-[11px] cursor-pointer"
                    >
                      SURRENDER STASH &amp; SETTLE BAIL (₦{Math.max(15000, streetHeat * 600 + drugCount * 5000).toLocaleString()})
                    </button>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    try { soundEngine.playCoin(); } catch {}
                    setOfficerDialogue(
                      'Marshal Balogun: "Well done driver. Make sure your brake fluid is filled. Our LASTWA officers in wine stripes are watching every junction!"'
                    );
                    addFeedMessage?.('👮 Officer Adebayo inspected your vehicle particulars: Verified OK!');
                  }}
                  className="p-3 bg-stone-900 hover:bg-stone-800 border border-stone-700 rounded-xl text-left transition-all active:scale-95 flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Present Particulars</span>
                  </div>
                  <p className="text-[9.5px] text-stone-400">Show road worthiness and driver licence</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOfficerDialogue(
                      'Officer Adebayo: "Attention all patrol units! LASTWA Tow Truck Unit 04 dispatched on highway drill!"'
                    );
                    onTriggerTestTow?.();
                    setActiveTab('IMPOUND');
                  }}
                  className="p-3 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/50 rounded-xl text-left transition-all active:scale-95 flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Test LASTWA Towing</span>
                  </div>
                  <p className="text-[9.5px] text-stone-400">Simulate vehicle impoundment &amp; tow drill</p>
                </button>
              </div>
            </div>
          )}

          {/* TAB: APPLY & DUTY RECRUITMENT */}
          {activeTab === 'APPLY' && (() => {
            const spec = ENFORCEMENT_AGENCIES[selectedAgency];
            const stats: EnforcementThresholdInput = thresholdStats || {
              streetCred: 0,
              karmaScore: 10,
              streetHeat,
              totalShiftsCompleted: 0,
              hasValidDriverLicense: false,
            };
            const evalRes = evaluateDutyThreshold(selectedAgency, stats);
            const hasForm = purchasedDutyForms.includes(selectedAgency);
            const isEnrolled = enrolledDutyRoles.includes(selectedAgency);
            const rankInfo = getDutyRankInfo(selectedAgency, dutyRankXp[selectedAgency] ?? 0);
            const salaryStatus = getMonthlySalaryStatus(currentDay, dutyLastSalaryPaidDay[selectedAgency]);
            const effectiveDailyCap = rankInfo.currentRank.dailyEarningsCapNaira;
            const canAffordForm = totalAvailable >= spec.formFeeNaira;
            const remainingCap = Math.max(0, effectiveDailyCap - dutyDailyEarnedNaira);
            const capPct = Math.min(100, Math.round((dutyDailyEarnedNaira / Math.max(1, effectiveDailyCap)) * 100));

            return (
              <div className="space-y-3">
                {/* Agency selector */}
                <div className="grid grid-cols-2 gap-2">
                  {(['POLICE', 'LASTWA'] as DutyAgencyId[]).map((aid) => {
                    const aSpec = ENFORCEMENT_AGENCIES[aid];
                    const aRank = getDutyRankInfo(aid, dutyRankXp[aid] ?? 0);
                    const enrolled = enrolledDutyRoles.includes(aid);
                    const selected = selectedAgency === aid;
                    return (
                      <button
                        key={aid}
                        type="button"
                        onClick={() => setSelectedAgency(aid)}
                        className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                          selected
                            ? aid === 'POLICE'
                              ? 'border-sky-400 bg-sky-950/60'
                              : 'border-rose-400 bg-rose-950/60'
                            : 'border-stone-800 bg-stone-900/70 hover:bg-stone-800/70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{aSpec.icon}</span>
                          {enrolled ? (
                            <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              R{aRank.currentRank.level}
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono font-black text-amber-300">
                              ₦{(aSpec.formFeeNaira / 1000).toFixed(0)}k Form
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-xs font-black text-white font-['Bungee']">
                          {aSpec.shortLabel}
                        </div>
                        <div className="text-[9.5px] font-mono text-emerald-300 mt-0.5">
                          ₦{aRank.currentRank.monthlySalaryNaira.toLocaleString()}/mo · ₦{aRank.currentRank.dailyEarningsCapNaira.toLocaleString()}/day
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Details Card */}
                <div className="bg-stone-900/90 border border-stone-700 rounded-2xl p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-white">{spec.fullName}</div>
                      <p className="text-[10.5px] text-stone-300 mt-0.5 leading-snug">{spec.description}</p>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <div className="text-[9px] text-stone-400">FORM FEE</div>
                      <div className="text-sm font-black text-amber-300">
                        ₦{spec.formFeeNaira.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Balance strip */}
                  <div className="flex items-center justify-between text-[10px] font-mono bg-stone-950 rounded-xl px-3 py-2 border border-stone-800">
                    <span className="text-stone-400">Cash + Bank Available:</span>
                    <span className={canAffordForm || hasForm ? 'text-emerald-400 font-black' : 'text-rose-400 font-black'}>
                      ₦{totalAvailable.toLocaleString()}
                    </span>
                  </div>

                  {/* Rank Ladder Preview */}
                  <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-2.5 space-y-1">
                    <div className="text-[9.5px] font-mono font-bold text-amber-300 uppercase">
                      Rank Ladder &amp; Pay (Monthly Salary · Daily Duty Cap)
                    </div>
                    <div className="space-y-1">
                      {spec.ranks.map((rk) => {
                        const isCur = isEnrolled && rk.level === rankInfo.currentRank.level;
                        return (
                          <div
                            key={rk.level}
                            className={`flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded ${
                              isCur
                                ? 'bg-sky-500/20 border border-sky-400/50 text-sky-200 font-black'
                                : 'text-stone-300'
                            }`}
                          >
                            <span>
                              R{rk.level} {rk.title} {isCur ? '← YOU' : ''}
                            </span>
                            <span>
                              ₦{(rk.monthlySalaryNaira / 1000).toFixed(0)}k/mo · ₦{rk.dailyEarningsCapNaira.toLocaleString()}/d
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Threshold checklist */}
                  {!isEnrolled && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase">
                        <span className="text-stone-300">Station Eligibility Threshold</span>
                        <span className={evalRes.eligible ? 'text-emerald-400' : 'text-rose-400'}>
                          {evalRes.eligible ? '✓ QUALIFIED' : 'LOCKED'}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {evalRes.checks.map((c) => (
                          <div
                            key={c.id}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono border ${
                              c.passed
                                ? 'bg-emerald-950/35 border-emerald-500/30 text-emerald-200'
                                : 'bg-rose-950/35 border-rose-500/30 text-rose-200'
                            }`}
                          >
                            <span>
                              {c.passed ? '✅' : '❌'} {c.label}
                            </span>
                            <span className="font-bold">
                              {c.currentText} / {c.requiredText}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Daily cap & monthly salary summary if enrolled */}
                  {isEnrolled && (
                    <div className="p-2.5 rounded-xl bg-stone-950 border border-emerald-500/35 space-y-1.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono">
                        <span className="text-emerald-300 font-bold flex items-center gap-1">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {rankInfo.currentRank.title} (R{rankInfo.currentRank.level})
                        </span>
                        <span className="text-amber-300 font-bold">
                          ₦{dutyDailyEarnedNaira.toLocaleString()} / ₦{effectiveDailyCap.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-800 overflow-hidden">
                        <div
                          className={`h-full ${remainingCap <= 0 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                          style={{ width: `${capPct}%` }}
                        />
                      </div>
                      <div className="text-[9.5px] font-mono text-stone-400 flex justify-between">
                        <span>
                          Shifts: {dutyDailyShiftsPlayed}/{spec.dailyMaxShifts} · XP: {rankInfo.xp}
                          {rankInfo.nextRank ? `/${rankInfo.nextRank.minXp}` : ''}
                        </span>
                        <span>
                          {salaryStatus.isDue
                            ? 'Payroll DUE!'
                            : `Payday: Day ${salaryStatus.nextPayDay}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Action CTA */}
                  {isEnrolled ? (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDutyMiniGame?.(selectedAgency);
                        onClose?.();
                      }}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-stone-950 font-['Bungee'] text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition"
                    >
                      <Play className="w-4 h-4" />
                      <span>OPEN {spec.shortLabel.toUpperCase()} DUTY MINI-GAME</span>
                    </button>
                  ) : !hasForm ? (
                    <button
                      type="button"
                      disabled={!evalRes.eligible || !canAffordForm || !onBuyDutyForm}
                      onClick={() => {
                        const res = onBuyDutyForm?.(selectedAgency);
                        if (res?.msg) {
                          setOfficerDialogue(res.msg);
                        }
                      }}
                      className={`w-full py-3 rounded-xl font-['Bungee'] text-xs flex items-center justify-center gap-2 transition ${
                        evalRes.eligible && canAffordForm && onBuyDutyForm
                          ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer active:scale-95'
                          : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      {!evalRes.eligible && <Lock className="w-3.5 h-3.5" />}
                      <span>
                        {!evalRes.eligible
                          ? 'MEET THRESHOLD TO BUY FORM'
                          : !canAffordForm
                            ? `NEED ₦${spec.formFeeNaira.toLocaleString()} FOR FORM`
                            : `BUY ${spec.shortLabel.toUpperCase()} FORM (₦${spec.formFeeNaira.toLocaleString()})`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onEnrollDutyAgency?.(selectedAgency);
                        if (res?.msg) {
                          setOfficerDialogue(res.msg);
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-stone-950 font-['Bungee'] text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition"
                    >
                      <BadgeCheck className="w-4 h-4" />
                      <span>COMPLETE ENROLLMENT &amp; CLAIM BADGE</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 2: IMPOUND YARD & TOW DESK */}
          {activeTab === 'IMPOUND' && (
            <div className="space-y-3">
              {safeFine > 0 ? (
                <div className="bg-rose-950/70 border-2 border-rose-500 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center text-xl shrink-0">
                      🚨
                    </div>
                    <div>
                      <div className="text-[10px] font-mono font-black text-rose-300 uppercase tracking-wide">
                        VEHICLE IMPOUNDED IN YARD BAY 4
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        Reason: {impoundReason || 'Traffic Obstruction & Violation'}
                      </h4>
                    </div>
                  </div>

                  <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 flex items-center justify-between text-xs font-mono">
                    <div>
                      <div className="text-stone-300">Official Release Bail Fine:</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">
                        Cash: ₦{safeWallet.toLocaleString()} · Bank: ₦{safeBank.toLocaleString()}
                      </div>
                    </div>
                    <span className="text-rose-400 font-black text-base">
                      ₦{safeFine.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (totalAvailable < safeFine) {
                        addFeedMessage?.(`⚠️ Insufficient funds! You need ₦${safeFine.toLocaleString()} (Cash + Bank) to release your vehicle.`);
                        return;
                      }
                      onPayImpoundFine?.(safeFine);
                      setOfficerDialogue(
                        'Marshal Balogun: "Bail settled! Your keys are released from Bay 4. Obey traffic lights and drive carefully!"'
                      );
                    }}
                    disabled={totalAvailable < safeFine}
                    className={`w-full py-3 rounded-xl font-['Bungee'] text-xs transition-all shadow-lg flex items-center justify-center gap-2 ${
                      totalAvailable >= safeFine
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-stone-950 active:scale-95 cursor-pointer'
                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <span>💳 PAY ₦{safeFine.toLocaleString()} BAIL &amp; RELEASE VEHICLE</span>
                  </button>
                </div>
              ) : (
                <div className="bg-stone-900/80 border border-emerald-500/40 rounded-2xl p-4 flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl">
                    ✓
                  </div>
                  <h4 className="text-sm font-bold text-white">No Vehicles Currently Impounded</h4>
                  <p className="text-[11px] text-stone-300 max-w-sm">
                    Your vehicle is clean and free of pending impound citations. Keep obeying traffic rules and stopping only at designated bus shelters!
                  </p>
                </div>
              )}

              {/* Parked Fleet Info */}
              <div className="bg-stone-900/60 border border-stone-800 rounded-2xl p-3 space-y-2">
                <div className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wide">
                  Station Yard Inventory:
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-stone-300 font-mono">
                  <div className="p-2 rounded-lg bg-stone-950 border border-stone-800">
                    🚔 2x Police Hilux Patrol Trucks
                  </div>
                  <div className="p-2 rounded-lg bg-stone-950 border border-stone-800">
                    🏗️ 1x LASTWA Heavy Tow Crane
                  </div>
                  <div className="p-2 rounded-lg bg-stone-950 border border-stone-800">
                    🚌 3x Impounded Rival Buses
                  </div>
                  <div className="p-2 rounded-lg bg-stone-950 border border-stone-800">
                    🚗 2x Civilian One-Way Sedans
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OFFICIAL ROAD CLEARANCE PASS */}
          {activeTab === 'CLEARANCE' && (
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-emerald-950/60 via-stone-900 to-teal-950/60 border-2 border-emerald-400/80 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/25 border border-emerald-400 flex items-center justify-center text-2xl shrink-0">
                    🛡️
                  </div>
                  <div>
                    <span className="text-[9px] font-mono font-black text-emerald-300 uppercase tracking-wider">
                      OFFICIAL LAGOS STATE ENFORCEMENT CERTIFICATE
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      LASTWA &amp; Police Road Clearance Pass
                    </h4>
                  </div>
                </div>

                <p className="text-[11px] text-stone-300 leading-relaxed">
                  Grants official government sticker and clearance immunity:
                  <br />• <strong>Towing Immunity:</strong> LASTWA tow trucks will not impound your vehicle during minor kerb delays.
                  <br />• <strong>Priority Corridor Clearance:</strong> Fast lane privilege past Zone 2 checkpoint.
                  <br />• <strong>Validity:</strong> 10,000 meters driving along Expressway.
                </p>

                <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-stone-300">Clearance Fee:</span>
                  <span className="text-emerald-400 font-black text-base">₦5,000</span>
                </div>

                {hasRoadClearancePass ? (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-400 text-center text-emerald-300 text-xs font-['Bungee'] flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>OFFICIAL PASS ACTIVE ON WINDSHIELD (✓ VALID)</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (safeWallet < 5000) {
                        addFeedMessage?.('⚠️ Need ₦5,000 to purchase official LASTWA Road Clearance Pass.');
                        return;
                      }
                      onBuyRoadClearancePass?.();
                      setOfficerDialogue(
                        'Marshal Balogun: "Pass issued! Your vehicle has been stamped with official Lagos State traffic clearance. Drive safely!"'
                      );
                    }}
                    disabled={safeWallet < 5000}
                    className={`w-full py-3 rounded-xl font-['Bungee'] text-xs transition-all shadow-lg flex items-center justify-center gap-2 ${
                      safeWallet >= 5000
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950 active:scale-95 cursor-pointer'
                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <span>🛡️ BUY CLEARANCE PASS (₦5,000)</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-stone-900/90 p-3 border-t border-stone-800 flex items-center justify-between shrink-0 text-[10px] font-mono text-stone-400">
          <span>ZONE 2 ENFORCEMENT COMMAND • EXPRESSWAY MILE 620</span>
          <button
            type="button"
            onClick={() => onClose?.()}
            className="px-3 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-white font-bold transition-all cursor-pointer"
          >
            EXIT STATION
          </button>
        </div>
      </div>
    </div>
  );
};
