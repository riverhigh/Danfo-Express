import React, { useState } from 'react';
import { Lock, Crown, X, ArrowUpDown, Waves, ShoppingBag, Users, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export const DOMESTIC_STAFF_ROLES = [
  { id: 'cook', name: 'Chef Folake (Private Cook)', salaryNaira: 180_000, desc: 'Cooks meals & runs grocery shopping lists' },
  { id: 'driver', name: 'Suleiman (Personal Driver)', salaryNaira: 150_000, desc: 'Maintains your luxury garage & valet' },
  { id: 'cleaner', name: 'Blessing (Housekeeper)', salaryNaira: 110_000, desc: 'Keeps penthouse, rooms & pool spotless' },
  { id: 'nanny', name: 'Auntie Caro (Nanny)', salaryNaira: 130_000, desc: 'Full-time household & family care' },
];

export const GROCERY_LIST_ITEMS = [
  { id: 'g-rice', name: '50kg Basmati Rice', priceNaira: 68_000 },
  { id: 'g-indomie', name: 'Indomie Carton (40pk)', priceNaira: 10_000 },
  { id: 'g-stew', name: 'Fresh Stew & Protein Pack', priceNaira: 25_000 },
  { id: 'g-drinks', name: 'Malt, Juice & Bottled Water', priceNaira: 14_000 },
];

export const POLO_HORSES: Array<{ id: string; name: string; priceNaira: number }> = [
  { id: 'ikoyi_bay_mare', name: 'Ikoyi Bay Mare (Endurance)', priceNaira: 4_500_000 },
  { id: 'arewa_stallion', name: 'Arewa Desert Stallion (Sprint)', priceNaira: 8_500_000 },
  { id: 'eko_polo_champion', name: 'Eko Royal Polo Champion', priceNaira: 15_000_000 },
];

export interface IkoyiPenthouseModalProps {
  isOpen: boolean;
  onClose: () => void;
  ikoyiUnlocked: boolean;
  penthouseOwned: boolean;
  usdBalance: number;
  bankBalanceNaira: number;
  hiredDomesticStaff: string[];
  onBuyPenthouse: () => void;
  onHireDomesticStaff: (staffId: string, salaryNaira: number) => void;
  onSendCookShopping: (selectedIds: string[], totalNaira: number) => void;
  ownedPoloHorseIds?: string[];
  onBuyPoloHorse?: (horseId: string, priceNaira: number, name: string) => void;
}

export const IkoyiPenthouseModal: React.FC<IkoyiPenthouseModalProps> = ({
  isOpen,
  onClose,
  ikoyiUnlocked,
  penthouseOwned,
  usdBalance,
  bankBalanceNaira,
  hiredDomesticStaff,
  onBuyPenthouse,
  onHireDomesticStaff,
  onSendCookShopping,
  ownedPoloHorseIds = [],
  onBuyPoloHorse,
}) => {
  const [floor, setFloor] = useState<'GROUND' | 'TOP_PENTHOUSE' | 'ROOFTOP_POOL'>('GROUND');
  const [selectedGroceries, setSelectedGroceries] = useState<string[]>(['g-rice', 'g-stew']);
  const [notice, setNotice] = useState<string>('');

  if (!isOpen) return null;

  const penthousePriceUsd = 10_000_000;
  const hasCook = hiredDomesticStaff.includes('cook');
  const groceryTotal = GROCERY_LIST_ITEMS.filter((g) => selectedGroceries.includes(g.id)).reduce(
    (s, g) => s + g.priceNaira,
    0
  );

  return (
    <div
      className="fixed inset-0 z-[145] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-400/40 shadow-2xl overflow-hidden text-white max-h-[92dvh] flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-amber-700/40 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {ikoyiUnlocked ? <Crown className="w-5 h-5 text-amber-400" /> : <Lock className="w-5 h-5 text-rose-400" />}
            <div>
              <div className="text-sm font-black tracking-wide">IKOYI WATERFRONT &amp; $10M PENTHOUSE</div>
              <div className="text-[10px] text-amber-200/80 font-mono">
                Bangote Mansion Invite · Top Floor · Elevator · Rooftop Pool
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {!ikoyiUnlocked ? (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-2 text-center">
              <Lock className="w-8 h-8 text-rose-400 mx-auto" />
              <div className="text-sm font-black text-rose-200">IKOYI ESTATE MAP LOCKED</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Entry into the private Ikoyi Island estate is strictly gated. Complete <strong>Bangote&apos;s ₦50B + Clean Bank</strong> milestone
                to receive an official invitation to Bangote&apos;s Mansion and unlock Ikoyi.
              </p>
            </div>
          ) : !penthouseOwned ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-amber-400/40 space-y-3">
              <div className="text-sm font-black text-amber-300">New-Built Ikoyi Penthouse Duplex ($10,000,000)</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Includes Private Ground Lobby, Grand Staircase, Working Glass Elevator, Top-Floor Master Penthouse, and a Rooftop Infinity Swimming Pool.
              </p>
              <button
                type="button"
                disabled={usdBalance < penthousePriceUsd}
                onClick={() => {
                  soundEngine.playUpgradeChime();
                  onBuyPenthouse();
                }}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
              >
                Buy Ikoyi Penthouse Duplex ($10,000,000 USD)
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-400/35 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-amber-300">Active Floor: {floor.replace('_', ' ')}</span>
                <span className="text-[10px] font-mono text-emerald-300">Elevator &amp; Staircase Online</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['GROUND', 'TOP_PENTHOUSE', 'ROOFTOP_POOL'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setFloor(f);
                    }}
                    className={`py-2 px-2 rounded-xl border text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                      floor === f ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    {f === 'ROOFTOP_POOL' ? <Waves className="w-3.5 h-3.5" /> : <ArrowUpDown className="w-3.5 h-3.5" />}
                    <span>{f === 'GROUND' ? 'Lobby' : f === 'TOP_PENTHOUSE' ? 'Penthouse' : 'Roof Pool'}</span>
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300">
                {floor === 'GROUND' && '🏛️ Ground Foyer: Marble staircase, glass elevator shaft & 6-car Ikoyi garage.'}
                {floor === 'TOP_PENTHOUSE' && '🛋️ Top Floor Penthouse: Panoramic Lagos Lagoon terrace, private study & chef kitchen.'}
                {floor === 'ROOFTOP_POOL' && '🏊 Rooftop Infinity Pool: Heated sky-deck pool overlooking Ikoyi & Five Cowrie Creek.'}
              </div>
            </div>
          )}

          {onBuyPoloHorse && (
            <div className="p-3 rounded-xl bg-slate-900 border border-amber-400/25 space-y-2">
              <div className="text-xs font-black text-amber-300">🐎 Ikoyi Polo Club Stables (Buy Personal Horse — Free Beach Rides!)</div>
              <div className="space-y-1.5">
                {POLO_HORSES.map((h) => {
                  const owned = ownedPoloHorseIds.includes(h.id);
                  return (
                    <div key={h.id} className="flex items-center justify-between gap-2 text-[11px] bg-black/30 p-2 rounded-lg">
                      <span className="font-bold text-slate-200">{h.name}</span>
                      <button
                        type="button"
                        disabled={owned || bankBalanceNaira < h.priceNaira}
                        onClick={() => onBuyPoloHorse(h.id, h.priceNaira, h.name)}
                        className={'px-2.5 py-1 rounded-lg font-black text-[10px] shrink-0 cursor-pointer ' + (owned ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-400 text-slate-950')}
                      >
                        {owned ? 'Owned' : '₦' + (h.priceNaira / 1_000_000).toFixed(1) + 'M'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Jopperman House Domestic Staff + Cook Grocery Shopping */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-400/30 space-y-2.5">
            <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Jopperman House Staff (Cook, Driver, Cleaner, Nanny)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DOMESTIC_STAFF_ROLES.map((st) => {
                const hired = hiredDomesticStaff.includes(st.id);
                return (
                  <div key={st.id} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-[11px] font-bold text-white flex items-center justify-between">
                      <span className="truncate">{st.name}</span>
                      {hired && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                    <div className="text-[10px] text-slate-400">{st.desc}</div>
                    {!hired && (
                      <button
                        type="button"
                        disabled={bankBalanceNaira < st.salaryNaira}
                        onClick={() => {
                          soundEngine.playCoin();
                          onHireDomesticStaff(st.id, st.salaryNaira);
                        }}
                        className="w-full py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 disabled:opacity-40 text-emerald-200 font-bold text-[10px] cursor-pointer"
                      >
                        Hire (₦{st.salaryNaira.toLocaleString()}/mo)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {hasCook && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Send Cook Grocery Shopping (Custom List)</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {GROCERY_LIST_ITEMS.map((g) => {
                    const checked = selectedGroceries.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          setSelectedGroceries((prev) =>
                            checked ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                          )
                        }
                        className={`p-2 rounded-lg border text-left text-[10px] cursor-pointer ${
                          checked ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold' : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                      >
                        {checked ? '☑ ' : '☐ '}
                        {g.name} (₦{(g.priceNaira / 1000).toFixed(0)}k)
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={selectedGroceries.length === 0 || bankBalanceNaira < groceryTotal}
                  onClick={() => {
                    soundEngine.playCoin();
                    onSendCookShopping(selectedGroceries, groceryTotal);
                    setNotice(`Chef Folake dispatched with ₦${groceryTotal.toLocaleString()} to stock home groceries!`);
                  }}
                  className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Dispatch Cook with List (₦{groceryTotal.toLocaleString()} Bank)
                </button>
                {notice && <div className="text-[11px] font-bold text-emerald-300">{notice}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
