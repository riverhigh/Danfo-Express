import React, { useState } from 'react';
import { Wrench, X, Package, TrendingUp } from 'lucide-react';
import { PHONE_REPAIR_PARTS, RepairPartDef } from '../game/expansionSystems';
import { soundEngine } from '../audio/soundEngine';

export interface PhoneRepairShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopOwned: boolean;
  bankBalanceNaira: number;
  partsInventory: Record<string, number>;
  onRentShop: () => void;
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
  bankBalanceNaira,
  partsInventory,
  onRentShop,
  onBuyPart,
  onCompleteRepair,
}) => {
  const [customerIdx, setCustomerIdx] = useState(0);
  const [selectedFault, setSelectedFault] = useState<RepairPartDef['id']>('screen');
  const [markupPct, setMarkupPct] = useState(100);
  const [feedback, setFeedback] = useState<string>('');

  if (!isOpen) return null;

  const customer = SAMPLE_CUSTOMERS[customerIdx % SAMPLE_CUSTOMERS.length];
  const partDef = PHONE_REPAIR_PARTS.find((p) => p.id === selectedFault) || PHONE_REPAIR_PARTS[0];
  const baseFee = Math.round((partDef.repairFeeRange[0] + partDef.repairFeeRange[1]) * 0.5);
  const quotedFee = Math.round((baseFee * (markupPct / 100)) / 500) * 500;
  const rivalUndercut = markupPct > 118;
  const rentCost = 450_000;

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
              <div className="text-sm font-black tracking-wide">COMPUTER VILLAGE PHONE REPAIR SHOP</div>
              <div className="text-[10px] text-cyan-200/80 font-mono">
                Bulk Parts Storage · Fault Diagnosis · Rival Price Wars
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
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-400/30 space-y-3">
              <div className="text-sm font-black text-cyan-300">Rent Small Repair Kiosk (Ikeja)</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Stock your shop with bulk parts (cheaper per unit), diagnose exact customer phone faults,
                and outprice rival technicians. Lease deposit: <strong className="text-amber-300">₦{rentCost.toLocaleString()}</strong> (Bank).
              </p>
              <button
                type="button"
                disabled={bankBalanceNaira < rentCost}
                onClick={() => {
                  soundEngine.playCoin();
                  onRentShop();
                }}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
              >
                Rent Phone Repair Shop (₦{rentCost.toLocaleString()})
              </button>
            </div>
          ) : (
            <>
              {/* Bulk Parts Inventory */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-cyan-400" /> Shop Storage &amp; Bulk Parts
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PHONE_REPAIR_PARTS.map((part) => {
                    const qty = partsInventory[part.id] || 0;
                    return (
                      <div key={part.id} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{part.name}</span>
                          <span className="text-cyan-300">Stock: {qty}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={bankBalanceNaira < part.unitPriceNaira}
                            onClick={() => {
                              soundEngine.playCoin();
                              onBuyPart(part.id, false);
                            }}
                            className="py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] font-bold cursor-pointer"
                          >
                            1x (₦{(part.unitPriceNaira / 1000).toFixed(1)}k)
                          </button>
                          <button
                            type="button"
                            disabled={bankBalanceNaira < part.bulkPackPriceNaira}
                            onClick={() => {
                              soundEngine.playCoin();
                              onBuyPart(part.id, true);
                            }}
                            className="py-1 px-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-[10px] font-bold cursor-pointer"
                          >
                            Bulk {part.bulkQty}x (₦{(part.bulkPackPriceNaira / 1000).toFixed(0)}k)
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
                <div className="text-xs text-slate-300 italic">"{customer.symptom}"</div>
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
                <button
                  type="button"
                  disabled={(partsInventory[selectedFault] || 0) <= 0}
                  onClick={() => {
                    if (selectedFault !== customer.fault) {
                      setFeedback('Wrong fault diagnosed! Check the symptom and pick the exact component.');
                      soundEngine.playHorn(false);
                      return;
                    }
                    if (rivalUndercut && Math.random() < 0.65) {
                      setFeedback(`${customer.name} walked to a rival shop due to high markup!`);
                      setCustomerIdx((i) => i + 1);
                      return;
                    }
                    soundEngine.playCoin();
                    onCompleteRepair(selectedFault, quotedFee);
                    setFeedback(`Fixed ${customer.phone}! Collected ₦${quotedFee.toLocaleString()} to Bank.`);
                    setCustomerIdx((i) => i + 1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
                >
                  {(partsInventory[selectedFault] || 0) <= 0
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
