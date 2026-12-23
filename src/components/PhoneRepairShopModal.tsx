import React, { useState } from 'react';
import { Wrench, X, Package, TrendingUp, Lock, CheckCircle2, Building2 } from 'lucide-react';
import { PHONE_REPAIR_PARTS, RepairPartDef } from '../game/expansionSystems';
import { soundEngine } from '../audio/soundEngine';
import { BONKIA_TECH_REPAIR_FEES, PHONE_TECH_REPAIR_FEES } from '../game/economyData';

export const REPAIR_WORKSTATION_PRICE = 350_000;
export const REPAIR_PARTS_MAX_SLOTS = 100;

export interface PhoneRepairShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopOwned: boolean;
  workstationOwned?: boolean;
  bankBalanceNaira: number;
  partsInventory: Record<string, number>;
  onBuyWorkstation?: () => void;
  repairSkillLevel?: number;
  phoneModel?: 'BONKIA_3310' | 'EYEFON_15';
  walletNaira?: number;
  phoneHealth?: { battery: number; chargingPort: number; screen: number };
  phoneIssues?: { battery: boolean; chargingPort: boolean; screen: boolean };
  onTechRepairPhonePart?: (part: 'battery' | 'chargingPort' | 'screen', payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onBuyPart: (partId: RepairPartDef['id'], bulk: boolean) => void;
  onCompleteRepair: (partId: RepairPartDef['id'], customerFeeNaira: number) => void;
}

const SAMPLE_CUSTOMERS: Array<{ id: string; name: string; phone: string; fault: RepairPartDef['id']; symptom: string }> = [
  { id: 'c1', name: 'Tope (Yaba Tech)', phone: 'Eyefon 14 Pro', fault: 'screen', symptom: 'Black display after drop on BRT lane' },
  { id: 'c2', name: 'Chisom (Alaba)', phone: 'Tecno Camon', fault: 'charging_port', symptom: 'Only charges at 45-degree cable angle' },
  { id: 'c3', name: 'Musa (Ikeja)', phone: 'Eyefon 13', fault: 'battery', symptom: 'Shuts down at 35% during OutDrive shifts' },
  { id: 'c4', name: 'Bimbo (Lekki)', phone: 'Samsang S23', fault: 'motherboard_ic', symptom: 'No network bars + overheating near SIM tray' },
];

export const PhoneRepairShopModal: React.FC<PhoneRepairShopModalProps> = ({
  isOpen,
  onClose,
  shopOwned,
  workstationOwned = false,
  bankBalanceNaira,
  partsInventory,
  onBuyWorkstation,
  onBuyPart,
  onCompleteRepair,
  phoneModel = 'BONKIA_3310',
  walletNaira = 0,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  onTechRepairPhonePart,
}) => {
  const [customerIdx, setCustomerIdx] = useState(0);
  const [selectedFault, setSelectedFault] = useState<RepairPartDef['id']>('screen');
  const [markupPct, setMarkupPct] = useState(100);
  const [feedback, setFeedback] = useState<string>('');
  const [skillLevel, setSkillLevel] = useState<number>(() => {
    try { return Math.max(1, Number(localStorage.getItem('danfo_repair_skill') || '1')); } catch { return 1; }
  });
  const [miniGameActive, setMiniGameActive] = useState<boolean>(false);
  const [miniGameProgress, setMiniGameProgress] = useState<number>(0);
  const [miniGameSteps, setMiniGameSteps] = useState<number>(0);
  const faultMeta: Record<string, { reqSkill: number; label: string; stepsNeeded: number; hint: string }> = {
    screen: { reqSkill: 1, label: 'Flex-Cable Alignment', stepsNeeded: 3, hint: 'Tap to seat display ribbon & seal adhesive' },
    charging_port: { reqSkill: 1, label: 'Micro-Solder Pulse', stepsNeeded: 4, hint: 'Tap steadily to reflow Type-C pins' },
    battery: { reqSkill: 1, label: 'Connector Seat Drill', stepsNeeded: 3, hint: 'Tap to lock battery connector & test voltage' },
    motherboard_ic: { reqSkill: 2, label: 'IC Reball & Hot-Air', stepsNeeded: 5, hint: 'Requires Skill Lv.2 · Tap to align PMIC chip' },
  };
  const activeMeta = faultMeta[selectedFault] || faultMeta.screen;

  if (!isOpen) return null;

  const customer = SAMPLE_CUSTOMERS[customerIdx % SAMPLE_CUSTOMERS.length];
  const partDef = PHONE_REPAIR_PARTS.find((p) => p.id === selectedFault) || PHONE_REPAIR_PARTS[0];
  const baseFee = Math.round((partDef.repairFeeRange[0] + partDef.repairFeeRange[1]) * 0.5);
  const quotedFee = Math.round((baseFee * (markupPct / 100)) / 500) * 500;
  const rivalUndercut = markupPct > 118;

  const totalPartsStored = PHONE_REPAIR_PARTS.reduce(
    (sum, p) => sum + Math.max(0, Math.floor(partsInventory[p.id] || 0)),
    0
  );
  const freePartSlots = Math.max(0, REPAIR_PARTS_MAX_SLOTS - totalPartsStored);

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-cyan-400/35 shadow-2xl overflow-hidden text-white max-h-[92dvh] flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-cyan-700/35 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-400" />
            <div>
              <div className="text-sm font-black tracking-wide">COMPUTER VILLAGE PHONE &amp; LAPTOP REPAIR SHOP</div>
              <div className="text-[10px] text-cyan-200/80 font-mono">
                Agency-Leased Physical Shop · Repair Workstation · {REPAIR_PARTS_MAX_SLOTS} Parts-Only Slots
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {!shopOwned ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-400/35 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-cyan-300">Walk-In Technician Counter</div>
                  <div className="text-[11px] text-slate-400">
                    {phoneModel === 'EYEFON_15' ? 'Eyefon 15 Smartphone' : 'Bonkia 3310 Button Phone'} · Pay technician to fix your phone
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 px-2 py-1 rounded-lg">
                  Cash ₦{walletNaira.toLocaleString()} · Bank ₦{bankBalanceNaira.toLocaleString()}
                </span>
              </div>
              <div className="space-y-2">
                {(['battery', 'chargingPort', 'screen'] as const).map((partKey) => {
                  const fees = phoneModel === 'EYEFON_15' ? PHONE_TECH_REPAIR_FEES : BONKIA_TECH_REPAIR_FEES;
                  const fee = fees[partKey];
                  const label = partKey === 'battery' ? 'Battery Cell' : partKey === 'chargingPort' ? 'Charging Port' : 'Screen Display';
                  const hp = Math.round(phoneHealth[partKey] ?? 100);
                  const broken = Boolean(phoneIssues[partKey]) || hp < 95;
                  const payFrom: 'WALLET' | 'BANK' = walletNaira >= fee ? 'WALLET' : 'BANK';
                  const canAfford = walletNaira >= fee || bankBalanceNaira >= fee;
                  return (
                    <div key={partKey} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-white">{label}</div>
                        <div className={`text-[10px] font-mono ${broken ? 'text-amber-300' : 'text-emerald-400'}`}>
                          Health: {hp}% {broken ? '· Needs Repair' : '· OK'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!broken || !canAfford || !onTechRepairPhonePart}
                        onClick={() => {
                          const res = onTechRepairPhonePart?.(partKey, payFrom);
                          if (res) {
                            if (res.ok) soundEngine.playCoin();
                            setFeedback(res.msg);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10.5px] cursor-pointer shrink-0"
                      >
                        {!broken ? 'Healthy' : `Fix ₦${fee.toLocaleString()}`}
                      </button>
                    </div>
                  );
                })}
              </div>
              {feedback && <div className="text-xs font-bold text-emerald-300 text-center">{feedback}</div>}
              <div className="pt-2 border-t border-white/10 text-[10.5px] text-slate-400 text-center">
                Want to <strong className="text-white">own &amp; run</strong> this shop as a business? Optional lease available at{' '}
                <strong className="text-amber-300">Eko Homes &amp; Tenancy Agency</strong>.
              </div>
            </div>
          ) : (
            <>
              {/* Repair Workstation Requirement */}
              {!workstationOwned ? (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-400/45 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                      <Lock className="w-4 h-4" /> Repair Workstation Required
                    </div>
                    <span className="text-[11px] font-mono font-black text-white">
                      ₦{REPAIR_WORKSTATION_PRICE.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-100/90 leading-relaxed">
                    Phones and laptops can only be repaired at a dedicated <strong>Repair Workstation</strong> inside your shop.
                    Includes <strong>{REPAIR_PARTS_MAX_SLOTS} dedicated storage slots</strong> strictly for repair parts only.
                  </p>
                  <button
                    type="button"
                    disabled={bankBalanceNaira < REPAIR_WORKSTATION_PRICE || !onBuyWorkstation}
                    onClick={() => {
                      if (!onBuyWorkstation) return;
                      soundEngine.playCoin();
                      onBuyWorkstation();
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Buy Repair Workstation (₦{REPAIR_WORKSTATION_PRICE.toLocaleString()} Bank)
                  </button>
                </div>
              ) : (
                <div className="px-3 py-2 rounded-xl bg-emerald-950/50 border border-emerald-400/35 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Repair Workstation Active
                  </span>
                  <span className="font-mono text-[11px] text-emerald-200 font-bold">
                    Parts Storage: {totalPartsStored}/{REPAIR_PARTS_MAX_SLOTS}
                  </span>
                </div>
              )}

              {/* Bulk Parts Inventory (100 Dedicated Parts-Only Slots) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-cyan-400" /> Dedicated Parts Storage (Parts Only)
                  </span>
                  <span className={`font-mono ${freePartSlots === 0 ? 'text-rose-400' : 'text-cyan-300'}`}>
                    {totalPartsStored}/{REPAIR_PARTS_MAX_SLOTS} slots
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden border border-white/10">
                  <div
                    className={`h-full transition-all ${freePartSlots <= 10 ? 'bg-amber-400' : 'bg-cyan-400'}`}
                    style={{ width: `${Math.min(100, (totalPartsStored / REPAIR_PARTS_MAX_SLOTS) * 100)}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PHONE_REPAIR_PARTS.map((part) => {
                    const qty = partsInventory[part.id] || 0;
                    const canFitOne = freePartSlots >= 1;
                    const canFitBulk = freePartSlots >= part.bulkQty;
                    return (
                      <div key={part.id} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{part.name}</span>
                          <span className="text-cyan-300">Stock: {qty}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={!canFitOne || bankBalanceNaira < part.unitPriceNaira}
                            onClick={() => {
                              soundEngine.playCoin();
                              onBuyPart(part.id, false);
                            }}
                            className="py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] font-bold cursor-pointer"
                          >
                            {canFitOne ? `1x (₦${(part.unitPriceNaira / 1000).toFixed(1)}k)` : 'Storage Full'}
                          </button>
                          <button
                            type="button"
                            disabled={!canFitBulk || bankBalanceNaira < part.bulkPackPriceNaira}
                            onClick={() => {
                              soundEngine.playCoin();
                              onBuyPart(part.id, true);
                            }}
                            className="py-1 px-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-[10px] font-bold cursor-pointer"
                          >
                            {canFitBulk ? `Bulk ${part.bulkQty}x (₦${(part.bulkPackPriceNaira / 1000).toFixed(0)}k)` : 'No Space'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Customer Diagnosis */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-amber-300">Walk-in: {customer.name} · {customer.phone}</span>
                  <span className="text-[10px] text-slate-400">Rival Price War</span>
                </div>
                <div className="text-xs text-slate-300 italic">&quot;{customer.symptom}&quot;</div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedFault}
                    onChange={(e) => setSelectedFault(e.target.value as RepairPartDef['id'])}
                    className="px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs"
                  >
                    {PHONE_REPAIR_PARTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        Replace: {p.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs">
                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <input
                      type="range"
                      min={80}
                      max={140}
                      value={markupPct}
                      onChange={(e) => setMarkupPct(Number(e.target.value))}
                      className="w-full"
                    />
                    <span className="font-mono text-[10px]">{markupPct}%</span>
                  </div>
                </div>
                {rivalUndercut && (
                  <div className="text-[11px] text-rose-300 font-bold">
                    Warning: Price too high — rival kiosk across the lane may steal this customer!
                  </div>
                )}
                {/* Repair Skill Gate */}
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-[11px]">
                  <span className="font-bold text-cyan-200">Repair Skill: Lv.{skillLevel} · Needed: Lv.{activeMeta.reqSkill}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = skillLevel + 1;
                      setSkillLevel(next);
                      try { localStorage.setItem('danfo_repair_skill', String(next)); } catch {}
                      setFeedback(`Practiced on scrap boards! Repair Skill upgraded to Lv.${next}.`);
                    }}
                    className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 font-bold text-[10px] cursor-pointer"
                  >
                    + Practice Drill
                  </button>
                </div>
                {miniGameActive && (
                  <div className="p-3 rounded-xl bg-indigo-950/70 border border-indigo-400/50 space-y-2">
                    <div className="flex items-center justify-between text-xs font-black text-indigo-200">
                      <span>🔧 {activeMeta.label} Mini-Game</span>
                      <span className="font-mono">{miniGameSteps}/{activeMeta.stepsNeeded}</span>
                    </div>
                    <div className="text-[10px] text-indigo-200/80">{activeMeta.hint}</div>
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div className="h-full bg-emerald-400 transition-all" style={{ width: `${Math.min(100, miniGameProgress)}%` }} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStep = miniGameSteps + 1;
                        const nextPct = Math.round((nextStep / activeMeta.stepsNeeded) * 100);
                        setMiniGameSteps(nextStep);
                        setMiniGameProgress(nextPct);
                        soundEngine.playCoin();
                        if (nextStep >= activeMeta.stepsNeeded) {
                          setMiniGameActive(false);
                          setMiniGameSteps(0);
                          setMiniGameProgress(0);
                          if (rivalUndercut && Math.random() < 0.65) {
                            setFeedback(`${customer.name} walked to a rival shop due to high markup!`);
                          } else {
                            onCompleteRepair(selectedFault, quotedFee);
                            setFeedback(`✅ Repair Mini-Game Passed! Fixed ${customer.phone} & earned ₦${quotedFee.toLocaleString()} to Bank.`);
                          }
                          setCustomerIdx((i) => i + 1);
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      {miniGameSteps + 1 >= activeMeta.stepsNeeded ? 'Finish & Seal Device' : `Perform Step ${miniGameSteps + 1} (${activeMeta.label})`}
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  disabled={!workstationOwned || (partsInventory[selectedFault] || 0) <= 0}
                  onClick={() => {
                    if (!workstationOwned) {
                      setFeedback('Buy the Repair Workstation above before fixing phones or laptops!');
                      return;
                    }
                    if (selectedFault !== customer.fault) {
                      setFeedback('Wrong fault diagnosed! Check the symptom and pick the exact component.');
                      soundEngine.playHorn(false);
                      return;
                    }
                    if (skillLevel < activeMeta.reqSkill) {
                      setFeedback(`Need Repair Skill Lv.${activeMeta.reqSkill} for ${partDef.name}! Tap "+ Practice Drill" above.`);
                      soundEngine.playHorn(false);
                      return;
                    }
                    setMiniGameSteps(0);
                    setMiniGameProgress(0);
                    setMiniGameActive(true);
                    setFeedback(`Started ${activeMeta.label} mini-game — complete all steps to finish repair.`);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  {!workstationOwned
                    ? 'Buy Repair Workstation to Unlock Repairs'
                    : (partsInventory[selectedFault] || 0) <= 0
                    ? `Out of ${partDef.name} — Buy Stock Above`
                    : `Fix Phone & Charge ₦${quotedFee.toLocaleString()}`}
                </button>
                {feedback && <div className="text-xs font-bold text-cyan-200 text-center">{feedback}</div>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
