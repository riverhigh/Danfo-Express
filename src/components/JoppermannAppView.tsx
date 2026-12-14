import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  BusinessAdTargetType,
  CbcCompanyRecord,
  IslandDealershipState,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  RentedCommercialProperty,
  WorkerSpecialty,
} from '../types/game';
import { ALL_WORKER_CANDIDATES } from '../game/economyData';
import { soundEngine } from '../audio/soundEngine';

interface BusinessTargetOption {
  id: string;
  name: string;
  type: BusinessAdTargetType | 'OFFICE';
  subLabel: string;
  officeId?: string;
  companyId?: string | null;
}

export interface JoppermannAppViewProps {
  walletNaira: number;
  bankBalanceNaira: number;
  leasedOffices: LeasedOfficeRecord[];
  cbcCompanies: CbcCompanyRecord[];
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  islandDealership?: IslandDealershipState;
  officeEmployees: OfficeNpcEmployeeRecord[];
  onHireJoppermannWorker?: (
    candidateId: string,
    opts: {
      officeId?: string;
      companyId?: string | null;
      targetBusinessId: string;
      targetBusinessName: string;
      targetBusinessType: BusinessAdTargetType | 'OFFICE';
      payFrom: 'BANK' | 'WALLET';
    }
  ) => { ok: boolean; msg: string };
  onManageOfficeNpc?: (employeeId: string, action: 'PAY' | 'FIRE') => { ok: boolean; msg: string };
  onOpenMyBiz?: () => void;
}

const SPECIALTY_FILTERS: Array<{ id: 'ALL' | WorkerSpecialty; label: string }> = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'SALES', label: 'Sales' },
  { id: 'OPERATIONS', label: 'Operations' },
  { id: 'FINANCE', label: 'Finance' },
  { id: 'LOGISTICS', label: 'Logistics' },
  { id: 'TECH_OPS', label: 'Tech' },
  { id: 'FACILITY', label: 'Facility / Gen' },
  { id: 'HOSPITALITY', label: 'Hospitality' },
  { id: 'SECURITY', label: 'Security' },
];

export const JoppermannAppView: React.FC<JoppermannAppViewProps> = ({
  walletNaira,
  bankBalanceNaira,
  leasedOffices,
  cbcCompanies,
  ownedBusinesses = [],
  rentedCommercial = [],
  ownedExportBusinesses = [],
  islandDealership,
  officeEmployees,
  onHireJoppermannWorker,
  onManageOfficeNpc,
  onOpenMyBiz,
}) => {
  const [tab, setTab] = useState<'BROWSE' | 'ROSTER'>('BROWSE');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [specialtyFilter, setSpecialtyFilter] = useState<'ALL' | WorkerSpecialty>('ALL');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const businessTargets = useMemo<BusinessTargetOption[]>(() => {
    const targets: BusinessTargetOption[] = [];

    for (const c of cbcCompanies) {
      targets.push({
        id: c.id,
        name: c.name,
        type: 'CBC_STORE',
        officeId: c.assignedOfficeId || undefined,
        companyId: c.id,
        subLabel: `CBC Store · ${c.rcNumber}${c.assignedOfficeId ? ' (Office Linked)' : ''}`,
      });
    }

    for (const o of leasedOffices) {
      const assignedCount = officeEmployees.filter((e) => e.officeId === o.officeId).length;
      targets.push({
        id: o.officeId,
        name: o.name,
        type: 'OFFICE',
        officeId: o.officeId,
        companyId: null,
        subLabel: `Leased Office (${assignedCount}/${o.deskCapacity} desks · ${o.corridor})`,
      });
    }

    for (const b of ownedBusinesses) {
      targets.push({
        id: b.id,
        name: b.name,
        type: 'AGENCY_BIZ',
        subLabel: `Owned Business · ${b.location}`,
      });
    }

    for (const r of rentedCommercial) {
      targets.push({
        id: r.id,
        name: r.name,
        type: 'COMMERCIAL_RENTAL',
        subLabel: `Commercial Outlet · ${r.location}`,
      });
    }

    for (const exp of ownedExportBusinesses) {
      targets.push({
        id: exp.businessId,
        name: exp.name,
        type: 'EXPORT_BIZ',
        subLabel: `Export House · ${exp.targetMarket}`,
      });
    }

    if (islandDealership && islandDealership.ownership !== 'NONE') {
      targets.push({
        id: 'island-dealership',
        name: islandDealership.name || 'Island Auto Dealership',
        type: 'ISLAND_DEALERSHIP',
        subLabel: `Luxury Showroom (${islandDealership.ownership})`,
      });
    }

    return targets;
  }, [cbcCompanies, leasedOffices, officeEmployees, ownedBusinesses, rentedCommercial, ownedExportBusinesses, islandDealership]);

  const [selectedTargetKey, setSelectedTargetKey] = useState<string>('');

  const activeTarget = useMemo(() => {
    if (businessTargets.length === 0) return null;
    const found = businessTargets.find((t) => `${t.type}:${t.id}` === selectedTargetKey);
    return found || businessTargets[0];
  }, [businessTargets, selectedTargetKey]);

  const hiredByCandidateId = useMemo(() => {
    const map = new Map<string, OfficeNpcEmployeeRecord>();
    for (const emp of officeEmployees) {
      map.set(emp.candidateId, emp);
    }
    return map;
  }, [officeEmployees]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_WORKER_CANDIDATES.filter((c) => {
      if (specialtyFilter !== 'ALL' && c.specialty !== specialtyFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q) ||
        (c.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (c.recommendedFor || '').toLowerCase().includes(q)
      );
    });
  }, [searchQuery, specialtyFilter]);

  const totalDailyPayroll = officeEmployees.reduce((sum, e) => sum + e.dailySalaryNaira, 0);
  const totalDailyBoost = officeEmployees.reduce((sum, e) => sum + e.dailyRevenueBoostNaira, 0);

  return (
    <div className="space-y-3 text-white pb-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 border border-emerald-400/40 p-3.5 space-y-2 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-300" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                Joppermann Nigeria
              </span>
            </div>
            <h3 className="text-sm font-black text-white mt-0.5">
              Hire Verified &amp; Legit Business Staff
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-lg bg-emerald-400/20 border border-emerald-300/40 text-[9.5px] font-mono font-black text-emerald-200 shrink-0">
            NIN VETTED
          </span>
        </div>
        <p className="text-[11px] text-slate-300 leading-snug">
          Recruit background-checked Nigerian professionals for your offices, CBC stores, factories, lounges, export houses, and dealership.
        </p>

        {/* Sub-Nav Tabs */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setTab('BROWSE')}
            className={`py-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'BROWSE'
                ? 'bg-emerald-400 text-stone-950'
                : 'bg-stone-900/80 text-stone-300 hover:bg-stone-800 border border-white/10'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Talent Board ({ALL_WORKER_CANDIDATES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ROSTER')}
            className={`py-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'ROSTER'
                ? 'bg-emerald-400 text-stone-950'
                : 'bg-stone-900/80 text-stone-300 hover:bg-stone-800 border border-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Active Staff ({officeEmployees.length})</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-[11px] font-bold border ${
            feedback.ok
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {tab === 'BROWSE' ? (
        <>
          {/* Target Business Selector + Payment Method */}
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                <span>Assign Hire To Business</span>
              </span>
              <div className="flex items-center gap-1 bg-stone-950 rounded-lg p-0.5 border border-stone-800">
                {(['BANK', 'WALLET'] as const).map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setPayFrom(src)}
                    className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono font-black cursor-pointer ${
                      payFrom === src
                        ? 'bg-emerald-400 text-stone-950'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {src === 'BANK'
                      ? `Bank ₦${Math.round(bankBalanceNaira / 1000)}k`
                      : `Cash ₦${Math.round(walletNaira / 1000)}k`}
                  </button>
                ))}
              </div>
            </div>

            {businessTargets.length > 0 && activeTarget ? (
              <>
                <select
                  value={`${activeTarget.type}:${activeTarget.id}`}
                  onChange={(e) => setSelectedTargetKey(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-400"
                >
                  {businessTargets.map((t) => (
                    <option key={`${t.type}:${t.id}`} value={`${t.type}:${t.id}`}>
                      {t.name} — {t.subLabel}
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-stone-400 flex items-center justify-between font-mono">
                  <span>Selected: {activeTarget.subLabel}</span>
                  <span>
                    Staffed:{' '}
                    <strong className="text-emerald-300">
                      {
                        officeEmployees.filter(
                          (e) =>
                            e.targetBusinessId === activeTarget.id ||
                            (activeTarget.type === 'OFFICE' && e.officeId === activeTarget.id) ||
                            (activeTarget.type === 'CBC_STORE' && e.companyId === activeTarget.id)
                        ).length
                      }
                    </strong>
                  </span>
                </div>
              </>
            ) : (
              <div className="rounded-xl bg-amber-950/40 border border-amber-500/35 p-2.5 space-y-2">
                <div className="text-[11px] font-bold text-amber-200">
                  You don&apos;t own or lease a business yet!
                </div>
                <p className="text-[10px] text-stone-300 leading-snug">
                  Register a CBC store or lease an office in <strong>MyBiz</strong>, or buy a business at Eko Homes &amp; Business Agency (855m) before onboarding staff.
                </p>
                {onOpenMyBiz && (
                  <button
                    type="button"
                    onClick={onOpenMyBiz}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[10.5px] font-black cursor-pointer"
                  >
                    Open MyBiz to Register / Lease ➔
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Search & Role Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search role, skill (e.g. Rikano, ICAN, POS, Fleet)..."
                className="w-full bg-stone-900 border border-stone-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-stone-500 outline-none focus:border-emerald-400"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {SPECIALTY_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSpecialtyFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer transition ${
                    specialtyFilter === f.id
                      ? 'bg-emerald-400 text-stone-950'
                      : 'bg-stone-900 text-stone-300 border border-stone-800 hover:border-stone-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Candidate Cards */}
          <div className="space-y-2.5">
            {filteredCandidates.length === 0 ? (
              <div className="rounded-2xl bg-stone-900 border border-stone-800 p-4 text-center text-xs text-stone-400">
                No verified Joppermann candidates matched &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredCandidates.map((cand) => {
                const hiredRecord = hiredByCandidateId.get(cand.id);
                const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
                const canAfford = availFunds >= cand.dailySalaryNaira;
                return (
                  <div
                    key={cand.id}
                    className={`rounded-2xl border p-3 space-y-2 transition ${
                      hiredRecord
                        ? 'bg-emerald-950/35 border-emerald-500/45'
                        : 'bg-slate-900/95 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-stone-800 border border-white/10 flex items-center justify-center text-xl shrink-0">
                          {cand.avatar}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-black text-white">{cand.name}</span>
                            {cand.ninVerified !== false && (
                              <span
                                title="NIN & Guarantor Verified"
                                className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 rounded"
                              >
                                <BadgeCheck className="w-3 h-3" />
                                NIN
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-300">{cand.role}</div>
                          <div className="text-[10px] text-stone-400 flex items-center gap-2 mt-0.5 flex-wrap">
                            <span>{cand.experienceYears || 4} yrs exp</span>
                            {cand.locationPreference && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5" />
                                {cand.locationPreference}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono">
                        <div className="text-[11px] font-black text-amber-300">
                          ₦{cand.dailySalaryNaira.toLocaleString()}/day
                        </div>
                        <div className="text-[9.5px] font-bold text-emerald-400">
                          +₦{cand.dailyRevenueBoostNaira.toLocaleString()}/day
                        </div>
                      </div>
                    </div>

                    <p className="text-[10.5px] text-stone-300 leading-snug">{cand.bio}</p>

                    {cand.skills && cand.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {cand.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-1.5 py-0.5 rounded bg-stone-950 border border-stone-800 text-[9.5px] text-stone-300 font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {cand.recommendedFor && (
                      <div className="text-[9.5px] font-mono text-sky-300/90 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>Best for: {cand.recommendedFor}</span>
                      </div>
                    )}

                    {hiredRecord ? (
                      <div className="pt-1 flex items-center justify-between gap-2 border-t border-emerald-500/25">
                        <span className="text-[10px] font-mono font-bold text-emerald-300 flex items-center gap-1 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            Working at {hiredRecord.targetBusinessName || hiredRecord.officeId}
                          </span>
                        </span>
                        {onManageOfficeNpc && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onManageOfficeNpc(hiredRecord.id, 'FIRE');
                              setFeedback(res);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[10px] font-black cursor-pointer shrink-0"
                          >
                            Release
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!activeTarget || !onHireJoppermannWorker || !canAfford}
                        onClick={() => {
                          if (!activeTarget || !onHireJoppermannWorker) return;
                          const res = onHireJoppermannWorker(cand.id, {
                            officeId: activeTarget.officeId,
                            companyId: activeTarget.companyId,
                            targetBusinessId: activeTarget.id,
                            targetBusinessName: activeTarget.name,
                            targetBusinessType: activeTarget.type,
                            payFrom,
                          });
                          if (res.ok) soundEngine.playUpgradeChime();
                          setFeedback(res);
                        }}
                        className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[11px] cursor-pointer transition"
                      >
                        {!activeTarget
                          ? 'Acquire a Business First'
                          : !canAfford
                            ? `Need ₦${cand.dailySalaryNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Wallet'}`
                            : `Hire for ${activeTarget.name} (₦${cand.dailySalaryNaira.toLocaleString()} Day 1 Pay)`}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* ACTIVE STAFF ROSTER */
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-slate-900 border border-white/10 p-2.5 font-mono">
              <div className="text-[9px] text-stone-400 uppercase">Daily Payroll</div>
              <div className="text-xs font-black text-amber-300 mt-0.5">
                ₦{totalDailyPayroll.toLocaleString()}/day
              </div>
            </div>
            <div className="rounded-xl bg-slate-900 border border-white/10 p-2.5 font-mono">
              <div className="text-[9px] text-stone-400 uppercase">Daily Output Boost</div>
              <div className="text-xs font-black text-emerald-300 mt-0.5">
                +₦{totalDailyBoost.toLocaleString()}/day
              </div>
            </div>
          </div>

          {officeEmployees.length === 0 ? (
            <div className="rounded-2xl bg-stone-900 border border-stone-800 p-5 text-center space-y-2">
              <Users className="w-7 h-7 text-stone-500 mx-auto" />
              <div className="text-xs font-bold text-stone-300">No Active Workers Hired Yet</div>
              <p className="text-[10.5px] text-stone-400">
                Switch to Talent Board to hire verified Joppermann staff for your businesses.
              </p>
              <button
                type="button"
                onClick={() => setTab('BROWSE')}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-stone-950 text-[11px] font-black cursor-pointer"
              >
                Browse Verified Talent
              </button>
            </div>
          ) : (
            officeEmployees.map((emp) => (
              <div
                key={emp.id}
                className="rounded-2xl bg-slate-900 border border-white/10 p-3 flex items-start justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-stone-800 flex items-center justify-center text-lg shrink-0">
                    {emp.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-white">{emp.name}</span>
                      {emp.hiredVia === 'JOPPERMANN' && (
                        <span className="text-[9px] font-mono text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-400/30">
                          Joppermann
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-emerald-300 font-bold">{emp.role}</div>
                    <div className="text-[10px] text-stone-400 truncate">
                      Assigned: {emp.targetBusinessName || emp.officeId} · Morale {emp.morale}%
                    </div>
                    <div className="text-[10px] font-mono text-stone-300 mt-1">
                      Pay: ₦{emp.dailySalaryNaira.toLocaleString()}/d · Boost: +₦{emp.dailyRevenueBoostNaira.toLocaleString()}/d
                    </div>
                  </div>
                </div>
                {onManageOfficeNpc && (
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const res = onManageOfficeNpc(emp.id, 'PAY');
                        setFeedback(res);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer"
                    >
                      Pay Day
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = onManageOfficeNpc(emp.id, 'FIRE');
                        setFeedback(res);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <UserMinus className="w-3 h-3" />
                      <span>Fire</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
