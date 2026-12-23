import React, { useEffect, useState } from 'react';
import {
  Wrench,
  Backpack,
  AlertTriangle,
  CheckCircle2,
  X,
  Laptop,
  Smartphone,
  GraduationCap,
  ShoppingBag,
  Tablet as TabletIcon,
  BatteryCharging,
  PlugZap,
  MonitorSmartphone,
} from 'lucide-react';
import {
  computeLaptopRepairFeeNaira,
  DIY_REPAIR_SUPPLIES,
  LAPTOP_REPAIR_TRAINING_COST,
  PHONE_REPAIR_TRAINING_COST,
  PHONE_TECH_REPAIR_FEES, BONKIA_TECH_REPAIR_FEES,
  TABLET_PURCHASE_PRICE,
} from '../game/economyData';
import type {
  DiyRepairSupplyId,
  InventoryItem,
  PhoneHardwareHealth,
  PhoneHardwareIssues,
  PhoneHardwarePartKey,
} from '../types/game';

interface ComputerVillageRepairModalProps {
  isOpen: boolean;
  onClose: () => void;
  laptopOwned: boolean;
  laptopHealth: number;
  laptopBroken: boolean;
  laptopInBag: boolean;
  walletNaira: number;
  bankBalanceNaira: number;
  onRepairLaptop: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  phoneLeftAtHome?: boolean;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  phoneRepairTrained?: boolean;
  laptopRepairTrained?: boolean;
  dayNumber?: number;
  phoneRepairTrainingCompleteDay?: number;
  laptopRepairTrainingCompleteDay?: number;
  bagInventory?: InventoryItem[];
  tabletOwned?: boolean;
  onTrainRepairSkill?: (skill: 'PHONE' | 'LAPTOP', payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onBuyRepairSupply?: (supplyId: DiyRepairSupplyId, payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onDiyRepairPhonePart?: (part: PhoneHardwarePartKey) => { ok: boolean; msg: string };
  onDiyRepairLaptop?: () => { ok: boolean; msg: string };
  onTechRepairPhonePart?: (part: PhoneHardwarePartKey, payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onBuyTablet?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  phoneModel?: 'BONKIA_3310' | 'EYEFON_15';
  onBuyEyefon15?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
}

type DeskTab = 'BENCH' | 'TRAINING' | 'SUPPLIES';

export const ComputerVillageRepairModal: React.FC<ComputerVillageRepairModalProps> = ({
  isOpen,
  onClose,
  laptopOwned,
  laptopHealth,
  laptopBroken,
  laptopInBag,
  walletNaira,
  bankBalanceNaira,
  onRepairLaptop,
  phoneLeftAtHome = false,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  phoneRepairTrained = false,
  laptopRepairTrained = false,
  dayNumber = 1,
  phoneRepairTrainingCompleteDay = 0,
  laptopRepairTrainingCompleteDay = 0,
  bagInventory = [],
  tabletOwned = false,
  onTrainRepairSkill,
  onBuyRepairSupply,
  onDiyRepairPhonePart,
  onDiyRepairLaptop,
  onTechRepairPhonePart,
  onBuyTablet,
  phoneModel = 'BONKIA_3310',
  onBuyEyefon15,
}) => {
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('WALLET');
  const [activeTab, setActiveTab] = useState<DeskTab>('BENCH');
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setResultMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const safeHealth = Number.isFinite(laptopHealth) ? Math.max(0, Math.min(100, Math.round(laptopHealth))) : 100;
  const safeWallet = Number.isFinite(walletNaira) ? Math.max(0, Math.round(walletNaira)) : 0;
  const safeBank = Number.isFinite(bankBalanceNaira) ? Math.max(0, Math.round(bankBalanceNaira)) : 0;
  const isBroken = Boolean(laptopBroken) || safeHealth <= 0;
  const feeNaira = computeLaptopRepairFeeNaira(isBroken, safeHealth);
  const laptopNeedsRepair = isBroken || safeHealth < 100;

  const getBagQty = (id: string) =>
    bagInventory.reduce((sum, item) => (item.id === id ? sum + Math.max(0, item.quantity) : sum), 0);

  const hasPhoneKit = getBagQty('phone_repair_kit') > 0;
  const hasLaptopKit = getBagQty('laptop_repair_kit') > 0;
  const hasLaptopModule = getBagQty('laptop_part_module') > 0;

  const phonePartSpecs: Array<{
    key: PhoneHardwarePartKey;
    label: string;
    partId: DiyRepairSupplyId;
    issueDesc: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'battery',
      label: 'Battery Cell',
      partId: 'phone_battery_part',
      issueDesc: 'Swollen/weak battery caps charging at 55% & drains faster.',
      icon: <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />,
    },
    {
      key: 'chargingPort',
      label: 'Charging Port Flex',
      partId: 'phone_charging_port_part',
      issueDesc: 'Broken USB-C port blocks table charging at home.',
      icon: <PlugZap className="w-3.5 h-3.5 text-amber-400" />,
    },
    {
      key: 'screen',
      label: 'OLED Screen Glass',
      partId: 'phone_screen_part',
      issueDesc: 'Shattered glass overlays cracks across your smartphone display.',
      icon: <MonitorSmartphone className="w-3.5 h-3.5 text-sky-400" />,
    },
  ];

  const handleAction = (fn?: () => { ok: boolean; msg: string }) => {
    if (!fn) return;
    try {
      const res = fn();
      setResultMsg(
        res && typeof res.msg === 'string'
          ? res
          : { ok: false, msg: 'Unable to complete action right now.' }
      );
    } catch {
      setResultMsg({ ok: false, msg: 'Computer Village desk hit a temporary error.' });
    }
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-slate-950 border border-amber-500/30 shadow-2xl overflow-hidden text-white flex flex-col max-h-[90dvh]"
      >
        <div className="px-4 py-3.5 bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-black">Computer Village Hardware Clinic</h3>
              <p className="text-[11px] text-slate-300">Otigba Street, Ikeja · Repairs, NPC Training &amp; Kits</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Payment Selector + Tabs */}
        <div className="px-4 pt-3 pb-2 bg-slate-900/70 border-b border-white/10 space-y-2.5 shrink-0">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`py-1.5 rounded-lg font-bold border cursor-pointer ${
                payFrom === 'WALLET'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              Cash (₦{safeWallet.toLocaleString()})
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`py-1.5 rounded-lg font-bold border cursor-pointer ${
                payFrom === 'BANK'
                  ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              Bank (₦{safeBank.toLocaleString()})
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
            {(
              [
                { id: 'BENCH', label: 'Repair Bench', icon: <Wrench className="w-3.5 h-3.5" /> },
                { id: 'TRAINING', label: 'NPC Training', icon: <GraduationCap className="w-3.5 h-3.5" /> },
                { id: 'SUPPLIES', label: 'Phones & Kits', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border transition ${
                  activeTab === t.id
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {resultMsg && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-bold border ${
                resultMsg.ok
                  ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
              }`}
            >
              {resultMsg.msg}
            </div>
          )}

          {activeTab === 'BENCH' && (
            <div className="space-y-3">
              {/* Smartphone Hardware Section */}
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black">
                    <Smartphone className="w-4 h-4 text-violet-300" />
                    <span>Smartphone Hardware Diagnostics</span>
                  </div>
                  {phoneRepairTrained ? (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      DIY Certified
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                      Tech Service Only
                    </span>
                  )}
                </div>

                {phoneModel === 'BONKIA_3310' && (
                  <div className="rounded-xl bg-gradient-to-r from-cyan-950/70 to-indigo-950/70 border border-cyan-400/40 p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-cyan-200">📱 Upgrade Bonkia 3310 → EyeFon 15</div>
                      <div className="text-[10px] text-slate-300">Unlock OutDrive, WhatsPap, NaijaVest, NT5, Ramazon &amp; MJI Drone</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAction(() => onBuyEyefon15?.(payFrom) ?? { ok: false, msg: 'Phone counter closed.' })}
                      className="px-2.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                    >
                      Buy (₦400,000)
                    </button>
                  </div>
                )}

                {phoneLeftAtHome && (
                  <div className="rounded-xl bg-amber-950/50 border border-amber-500/35 px-2.5 py-2 text-[11px] text-amber-200">
                    Your phone is currently left on the table at home — remote courier bench intake is available for diagnostics or repairs.
                  </div>
                )}

                <div className="space-y-2">
                  {phonePartSpecs.map((part) => {
                    const partHealth = Math.max(0, Math.min(100, Math.round(phoneHealth[part.key] ?? 100)));
                    const hasIssue = Boolean(phoneIssues[part.key]);
                    const needsFix = hasIssue || partHealth < 100;
                    const techFee = phoneModel === 'EYEFON_15' ? PHONE_TECH_REPAIR_FEES[part.key] : BONKIA_TECH_REPAIR_FEES[part.key];
                    const hasSparePart = getBagQty(part.partId) > 0;
                    const canDiy = phoneRepairTrained && hasPhoneKit && hasSparePart;

                    return (
                      <div
                        key={part.key}
                        className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold flex items-center gap-1.5">
                            {part.icon}
                            <span>{part.label}</span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              hasIssue
                                ? 'bg-rose-500/20 text-rose-300'
                                : partHealth < 85
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {hasIssue ? `FAULT · ${partHealth}%` : `${partHealth}%`}
                          </span>
                        </div>
                        {hasIssue && <div className="text-[10px] text-rose-200/90">{part.issueDesc}</div>}
                        {needsFix && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {onDiyRepairPhonePart && (
                              <button
                                type="button"
                                disabled={!canDiy}
                                onClick={() => handleAction(() => onDiyRepairPhonePart(part.key))}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10px] cursor-pointer"
                                title={
                                  !phoneRepairTrained
                                    ? 'Learn Phone Repair (₦800k) first'
                                    : !hasPhoneKit
                                    ? 'Need Phone Repair Kit in Bag'
                                    : !hasSparePart
                                    ? 'Buy replacement part in Kits & Tablet tab'
                                    : 'Swap part yourself for free'
                                }
                              >
                                {canDiy
                                  ? 'DIY Replace (Uses Part)'
                                  : !phoneRepairTrained
                                  ? 'DIY Locked (Train ₦800k)'
                                  : !hasPhoneKit
                                  ? 'Need Phone Kit'
                                  : 'Need Spare Part'}
                              </button>
                            )}
                            {onTechRepairPhonePart && (
                              <button
                                type="button"
                                onClick={() => handleAction(() => onTechRepairPhonePart(part.key, payFrom))}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[10px] cursor-pointer"
                              >
                                Tech Fix (₦{techFee.toLocaleString()})
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Laptop Hardware Section */}
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                {!laptopOwned ? (
                  <div className="text-xs text-slate-300 space-y-1.5">
                    <div className="font-black text-white flex items-center gap-1.5">
                      <Laptop className="w-4 h-4 text-sky-400" />
                      <span>EkoBook Pro Laptop</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      You do not own a laptop yet. You can still unlock Laptop Repair training (₦1,900,000), buy DIY kits &amp; parts, or buy an EyePed Pro Tablet in the other tabs.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-black">
                        <Laptop className="w-4 h-4 text-sky-400" />
                        <span>ProBook / EkoBook Laptop</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isBroken
                            ? 'bg-rose-500/20 text-rose-300'
                            : safeHealth < 55
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {isBroken ? 'MOTHERBOARD FAULT' : `Health ${safeHealth}%`}
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isBroken ? 'bg-rose-500' : safeHealth < 50 ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.max(4, safeHealth)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Backpack className="w-3.5 h-3.5 text-amber-300" /> Carrying in Bag:
                      </span>
                      <span className={laptopInBag ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                        {laptopInBag ? 'Yes — Ready on Bench' : 'No — Courier Intake Ready'}
                      </span>
                    </div>

                    {!laptopInBag && laptopNeedsRepair && (
                      <div className="rounded-xl bg-sky-950/60 border border-sky-500/40 p-2.5 flex items-start gap-2 text-[11px] text-sky-200">
                        <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <div>Express Courier Intake: Desk can service your laptop even if left at home.</div>
                      </div>
                    )}

                    {laptopNeedsRepair ? (
                      <div className="flex flex-wrap gap-2">
                        {onDiyRepairLaptop && (
                          <button
                            type="button"
                            disabled={!laptopRepairTrained || !hasLaptopKit || !hasLaptopModule}
                            onClick={() => handleAction(() => onDiyRepairLaptop())}
                            className="flex-1 min-w-[160px] py-2 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-black cursor-pointer"
                          >
                            {laptopRepairTrained && hasLaptopKit && hasLaptopModule
                              ? 'DIY Fix Laptop (Uses Module)'
                              : !laptopRepairTrained
                              ? 'DIY Locked (Train ₦1.9M)'
                              : !hasLaptopKit
                              ? 'Need Laptop Kit'
                              : 'Need Laptop Module'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAction(() => onRepairLaptop(payFrom))}
                          className="flex-1 min-w-[160px] py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          Tech Fix (₦{feeNaira.toLocaleString()})
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 p-2.5 flex items-center gap-2 text-xs text-emerald-200 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Laptop board &amp; thermals are 100% healthy!
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'TRAINING' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-violet-300 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" /> Engineer Tunde — Phone Repair Apprenticeship
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300">
                    ₦{PHONE_REPAIR_TRAINING_COST.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Learn micro-soldering, battery cell swaps, USB-C charging port flex repair, and OLED digitizer replacement so you can fix phone faults yourself with DIY parts.
                </p>
                {phoneRepairTrained ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-4 h-4" /> Phone Repair Certified
                  </div>
                ) : phoneRepairTrainingCompleteDay > dayNumber ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black">
                    ⏳ In Training (8 Months): {phoneRepairTrainingCompleteDay - dayNumber} days left
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(() => onTrainRepairSkill?.('PHONE', payFrom) ?? { ok: false, msg: 'Training unavailable.' })}
                    className="w-full py-2.5 rounded-xl bg-violet-400 hover:bg-violet-300 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Learn Phone Repair (₦{PHONE_REPAIR_TRAINING_COST.toLocaleString()})
                  </button>
                )}
              </div>

              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                    <Laptop className="w-4 h-4" /> Master Kola — Laptop Board &amp; BGA Masterclass
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300">
                    ₦{LAPTOP_REPAIR_TRAINING_COST.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Master BGA motherboard rework, power rail IC diagnostics, and NVMe SSD recovery so you can rebuild broken laptops yourself with zero engineer fees.
                </p>
                {laptopRepairTrained ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-4 h-4" /> Laptop Repair Certified
                  </div>
                ) : laptopRepairTrainingCompleteDay > dayNumber ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black">
                    ⏳ In Training (14 Months): {laptopRepairTrainingCompleteDay - dayNumber} days left
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(() => onTrainRepairSkill?.('LAPTOP', payFrom) ?? { ok: false, msg: 'Training unavailable.' })}
                    className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Learn Laptop Repair (₦{LAPTOP_REPAIR_TRAINING_COST.toLocaleString()})
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'SUPPLIES' && (
            <div className="space-y-3">
              {/* Featured EyeFon 15 Smartphone */}
              <div className="rounded-2xl bg-gradient-to-br from-cyan-950/70 to-slate-900 border border-cyan-400/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-cyan-200">
                    <Smartphone className="w-4 h-4 text-cyan-300" />
                    <span>EyeFon 15 Smartphone</span>
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300">
                    ₦400,000
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Upgrade from your 2G Bonkia 3310 button phone to unlock OutDrive, WhatsPap, NaijaVest, NT5 Trading, Ramazon, Bank App &amp; MJI Drone control.
                </p>
                {phoneModel === 'EYEFON_15' ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-4 h-4" /> Owned — EyeFon 15 Active
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(() => onBuyEyefon15?.(payFrom) ?? { ok: false, msg: 'Phone counter closed.' })}
                    className="w-full py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Buy EyeFon 15 (₦400,000)
                  </button>
                )}
              </div>

              {/* Featured EyePed Pro Tablet */}
              <div className="rounded-2xl bg-gradient-to-br from-indigo-950/70 to-slate-900 border border-indigo-400/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-indigo-200">
                    <TabletIcon className="w-4 h-4 text-indigo-300" />
                    <span>EyePed Pro Tablet</span>
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300">
                    ₦{TABLET_PURCHASE_PRICE.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Portable slate that connects to your Home Wi-Fi router or tethers to your smartphone&apos;s Personal Hotspot on the Lagos road.
                </p>
                {tabletOwned ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-4 h-4" /> Owned — Carry in Bag or Use at Home
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(() => onBuyTablet?.(payFrom) ?? { ok: false, msg: 'Tablet counter closed.' })}
                    className="w-full py-2 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Buy EyePed Pro Tablet (₦{TABLET_PURCHASE_PRICE.toLocaleString()})
                  </button>
                )}
              </div>

              {/* DIY Toolkits & Replacement Parts */}
              <div className="space-y-2">
                {DIY_REPAIR_SUPPLIES.map((item) => {
                  const ownedQty = getBagQty(item.id);
                  const alreadyReusable = item.reusable && ownedQty > 0;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-900 border border-white/10 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-black text-white flex items-center gap-1.5 flex-wrap">
                          <span>{item.icon}</span>
                          <span>{item.name}</span>
                          {ownedQty > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                              In Bag ×{ownedQty}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">{item.description}</div>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyReusable}
                        onClick={() => handleAction(() => onBuyRepairSupply?.(item.id, payFrom) ?? { ok: false, msg: 'Counter closed.' })}
                        className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-emerald-300 text-slate-950 font-black text-[11px] shrink-0 cursor-pointer"
                      >
                        {alreadyReusable ? 'Owned' : `₦${item.priceNaira.toLocaleString()}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
