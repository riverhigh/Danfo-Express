import React, { useState } from 'react';
import { X, Check, Paintbrush, Volume2, Lock, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA,
  VEHICLE_STORAGE_MAX_ITEMS,
} from '../game/storageSystem';

interface CustomCarShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentColorHex?: string;
  onSelectColor?: (colorHex: string) => void;
  walletNaira: number;
  onDeductCash?: (amount: number) => void;
  addFeedMessage?: (msg: string) => void;
  busName?: string;
  hasHiddenStorageInstalled?: boolean;
  vehicleStorageUsed?: number;
  onInstallHiddenStorage?: () => { ok: boolean; msg: string };
  streetHeat?: number;
  onResprayVehicleClearHeat?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
}

const BODY_THEMES = [
  { id: 'LAGOS_YELLOW', name: 'Original Lagos Yellow (Required)', colorHex: '#facc15', cost: 0, locked: false },
  { id: 'EKO_AMBER', name: 'Warm Amber (Banned by LASTMA)', colorHex: '#f59e0b', cost: 1500, locked: true },
  { id: 'METRO_GOLD', name: 'Gold Metallic (Banned by LASTMA)', colorHex: '#eab308', cost: 2500, locked: true },
  { id: 'NIGHT_VIP', name: 'Island Crimson (Banned by LASTMA)', colorHex: '#dc2626', cost: 3500, locked: true },
];

const CUSTOM_HORN_TUNES = [
  { id: 'STANDARD', name: 'Standard Danfo Air Horn', desc: 'Classic piercing horn to clear okadas', cost: 0 },
  { id: 'DOUBLE_TAP', name: 'Agbero Double Blast', desc: 'Rapid 2-tone alert for stubborn yellow buses', cost: 800 },
  { id: 'MELODY_EKO', name: 'Afrobeat Brass Fanfare', desc: 'Catchy melodic tone that excites passengers', cost: 2000 },
];

export const CustomCarShopModal: React.FC<CustomCarShopModalProps> = ({
  isOpen,
  onClose,
  currentColorHex = '#facc15',
  onSelectColor,
  walletNaira,
  onDeductCash,
  addFeedMessage,
  busName = 'Vehicle',
  hasHiddenStorageInstalled = false,
  vehicleStorageUsed = 0,
  onInstallHiddenStorage,
  streetHeat = 0,
  onResprayVehicleClearHeat,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<string>(currentColorHex);
  const [selectedHorn, setSelectedHorn] = useState<string>('STANDARD');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPaint = (name: string, _colorHex: string, cost: number, locked?: boolean) => {
    if (locked) {
      setStatusFeedback(`LASTMA Order: Danfo bus must stay Lagos Yellow (#facc15) only!`);
      return;
    }
    const enforcedYellow = '#facc15';
    if (cost > 0 && walletNaira < cost) {
      setStatusFeedback(`Oga! Insufficient cash in wallet for ${name} (₦${cost.toLocaleString()}).`);
      return;
    }
    if (cost > 0 && onDeductCash) {
      onDeductCash(cost);
    }
    setSelectedTheme(enforcedYellow);
    onSelectColor?.(enforcedYellow);
    soundEngine.playCoin();
    setStatusFeedback(`Painted Danfo with ${name}!`);
    addFeedMessage?.(`🎨 CUSTOM PAINT: Applied ${name}!`);
  };

  const handleSelectHorn = (hornId: string, name: string, cost: number) => {
    if (cost > 0 && walletNaira < cost) {
      setStatusFeedback(`Need ₦${cost.toLocaleString()} cash for ${name}.`);
      return;
    }
    if (cost > 0 && onDeductCash) {
      onDeductCash(cost);
    }
    setSelectedHorn(hornId);
    soundEngine.playHorn(hornId !== 'STANDARD');
    setStatusFeedback(`Installed ${name}!`);
    addFeedMessage?.(`📯 CUSTOM HORN: Installed ${name}!`);
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/90 pointer-events-auto"
    >
      <div className="relative w-full max-w-lg bg-stone-950 border-2 border-amber-400 rounded-3xl p-5 shadow-[0_25px_60px_rgba(0,0,0,0.95)] flex flex-col text-stone-100 font-sans max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-2xl shadow-inner">
              🎨
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black font-['Bungee'] text-amber-400 tracking-wide">
                ALABA CUSTOM DANFO SPRAY SHOP
              </h3>
              <p className="text-[10px] font-mono text-stone-400">
                Body Paint • Trim Kits • Custom Horns
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 active:scale-95 text-stone-400 hover:text-white flex items-center justify-center border border-stone-700 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-3 p-3 bg-stone-900/90 border border-amber-400/30 rounded-2xl flex items-start gap-3">
          <span className="text-2xl shrink-0">👨🏾‍🎨</span>
          <div className="text-xs">
            <span className="font-bold text-amber-300 font-mono">Bro Shola (Auto Painter):</span>
            <p className="text-stone-300 text-[11px] mt-0.5 leading-snug">
              {statusFeedback || '“Welcome to my spray yard oga! Pick a sharp Lagos paint job or louder horn!”'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Paintbrush className="w-3.5 h-3.5 text-amber-400" />
            <span>Body Spray Themes</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BODY_THEMES.map((theme) => {
              const isCurrent = !theme.locked && (selectedTheme === theme.colorHex || theme.colorHex === '#facc15');
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={theme.locked}
                  onClick={() => handleApplyPaint(theme.name, theme.colorHex, theme.cost, theme.locked)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                    theme.locked
                      ? 'bg-stone-900/40 border-stone-800/60 text-stone-500 opacity-55 cursor-not-allowed'
                      : isCurrent
                      ? 'bg-amber-400/20 border-amber-400 text-white shadow cursor-pointer'
                      : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:border-stone-700 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg border border-stone-700 shrink-0" style={{ backgroundColor: theme.colorHex }} />
                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate">{theme.name}</div>
                      <div className="text-[9px] font-mono text-stone-400">
                        {theme.locked ? 'Yellow Only Rule' : theme.cost === 0 ? 'Free' : `₦${theme.cost.toLocaleString()}`}
                      </div>
                    </div>
                  </div>
                  {theme.locked ? (
                    <Lock className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                  ) : (
                    isCurrent && <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Custom Horns</span>
          </div>
          <div className="space-y-2">
            {CUSTOM_HORN_TUNES.map((horn) => {
              const isCurrent = selectedHorn === horn.id;
              return (
                <button
                  key={horn.id}
                  type="button"
                  onClick={() => handleSelectHorn(horn.id, horn.name, horn.cost)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-500/15 border-emerald-400 text-white'
                      : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:border-stone-700'
                  }`}
                >
                  <div>
                    <div className="font-bold text-xs">{horn.name}</div>
                    <div className="text-[10px] text-stone-400">{horn.desc}</div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 shrink-0 ml-2">
                    {isCurrent ? 'ACTIVE' : horn.cost === 0 ? 'FREE' : `₦${horn.cost.toLocaleString()}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hidden Vehicle Storage Upgrade */}
        <div className="mt-4 space-y-2">
          <div className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Secret Vehicle Compartment</span>
          </div>
          <div className="p-3 rounded-xl border border-emerald-500/40 bg-stone-900/90 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-bold text-xs text-white flex items-center gap-1.5 flex-wrap">
                <span>🕶️ Install Hidden Storage ({VEHICLE_STORAGE_MAX_ITEMS} Items Max)</span>
                {hasHiddenStorageInstalled && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                    {vehicleStorageUsed}/{VEHICLE_STORAGE_MAX_ITEMS}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-stone-400 mt-0.5">
                Custom false panel inside {busName} — store up to {VEHICLE_STORAGE_MAX_ITEMS} items &amp; hide contraband from road searches.
              </div>
            </div>
            <button
              type="button"
              disabled={
                hasHiddenStorageInstalled ||
                walletNaira < VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA ||
                !onInstallHiddenStorage
              }
              onClick={() => {
                if (!onInstallHiddenStorage || hasHiddenStorageInstalled) return;
                const res = onInstallHiddenStorage();
                if (res.ok) soundEngine.playUpgradeChime();
                setStatusFeedback(res.msg);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-35 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] shrink-0 cursor-pointer tabular-nums"
            >
              {hasHiddenStorageInstalled
                ? 'INSTALLED ✓'
                : `₦${VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA.toLocaleString()}`}
            </button>
          </div>
        </div>

        {/* Heat Reduction Respray & Plate Refresh */}
        {onResprayVehicleClearHeat && (
          <div className="mt-4 space-y-2">
            <div className="text-[10px] font-mono text-rose-300 font-bold uppercase tracking-wider flex items-center justify-between gap-1.5">
              <span>Stealth Plate Swap &amp; Fresh Respray</span>
              <span className="tabular-nums">Street Heat: {Math.round(streetHeat)}%</span>
            </div>
            <div className="p-3 rounded-xl border border-rose-500/45 bg-rose-950/25 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-xs text-white">
                  Fresh Respray &amp; Clean Plates (-25 Street Heat)
                </div>
                <div className="text-[10px] text-stone-300 mt-0.5">
                  Repaints panels and swaps tagged plate decals on {busName} to shake road patrols (once/day).
                </div>
              </div>
              <button
                type="button"
                disabled={streetHeat <= 0 || walletNaira < 18000}
                onClick={() => {
                  const res = onResprayVehicleClearHeat('WALLET');
                  if (res.ok) soundEngine.playUpgradeChime();
                  setStatusFeedback(res.msg);
                }}
                className="px-3 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 disabled:opacity-35 disabled:cursor-not-allowed text-white font-black text-[10px] shrink-0 cursor-pointer tabular-nums"
              >
                ₦18,000 · -25 HEAT
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-200 font-black text-xs font-['Bungee'] rounded-xl transition shadow cursor-pointer"
          >
            DRIVE BACK TO ROAD
          </button>
        </div>
      </div>
    </div>
  );
};
