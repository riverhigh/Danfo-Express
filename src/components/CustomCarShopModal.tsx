import React, { useState } from 'react';
import { X, Check, Paintbrush, Volume2, ShieldCheck, Wrench } from 'lucide-react';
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

const CRAZY_PAINT_WRAPS = [
  { id: 'LAGOS_YELLOW', name: 'Original Lagos Yellow', badge: '🚌 Classic', colorHex: '#facc15', cost: 0 },
  { id: 'SKULL_RIDER', name: 'Skull Reaper Wrap', badge: '💀 Skull', colorHex: '#18181b', cost: 15000 },
  { id: 'HIBISCUS_FLOWERS', name: 'Lagos Hibiscus Flowers', badge: '🌺 Flowers', colorHex: '#ec4899', cost: 18000 },
  { id: 'RAINBOW_PRISM', name: 'Rainbow Prism Holo', badge: '🌈 Rainbow', colorHex: '#a855f7', cost: 25000 },
  { id: 'CYBER_NEON', name: 'Cyberpunk Neon Cyan', badge: '⚡ Neon', colorHex: '#06b6d4', cost: 22000 },
  { id: 'FLAME_INFERNO', name: 'Hellfire Flame Decal', badge: '🔥 Flames', colorHex: '#ef4444', cost: 20000 },
  { id: 'ZEBRA_SAFARI', name: 'Zebra Safari Stripe', badge: '🦓 Zebra', colorHex: '#e2e8f0', cost: 16000 },
  { id: 'GALAXY_COSMIC', name: 'Cosmic Galaxy Nebula', badge: '🌌 Galaxy', colorHex: '#312e81', cost: 28000 },
  { id: 'GOLD_BULLION', name: '24K Gold Bullion', badge: '👑 Gold', colorHex: '#eab308', cost: 45000 },
  { id: 'TOXIC_ACID', name: 'Toxic Slime Green', badge: '☢️ Toxic', colorHex: '#84cc16', cost: 19000 },
  { id: 'TACTICAL_CAMO', name: 'Tactical Urban Camo', badge: '🪖 Camo', colorHex: '#4d7c0f', cost: 17000 },
  { id: 'CANDY_BUBBLEGUM', name: 'Candy Bubblegum', badge: '🍬 Candy', colorHex: '#f472b6', cost: 16500 },
  { id: 'SUNSET_EKO', name: 'Eko Lagoon Sunset', badge: '🌅 Sunset', colorHex: '#f97316', cost: 21000 },
  { id: 'EMERALD_VIPER', name: 'Emerald Viper', badge: '🐍 Viper', colorHex: '#10b981', cost: 23000 },
  { id: 'BLOOD_MOON', name: 'Blood Moon Crimson', badge: '🩸 Crimson', colorHex: '#991b1b', cost: 24000 },
  { id: 'ROYAL_VELVET', name: 'Royal Lekki Purple', badge: '💜 Royal', colorHex: '#7e22ce', cost: 26000 },
  { id: 'ICE_CRYSTAL', name: 'Arctic Ice Crystal', badge: '❄️ Ice', colorHex: '#38bdf8', cost: 22500 },
  { id: 'TIGER_BLITZ', name: 'Bengal Tiger Blitz', badge: '🐯 Tiger', colorHex: '#d97706', cost: 19500 },
  { id: 'CARBON_STEALTH', name: 'Forged Carbon Stealth', badge: '🖤 Carbon', colorHex: '#27272a', cost: 30000 },
  { id: 'GRAFFITI_OSHODI', name: 'Oshodi Street Graffiti', badge: '🎨 Graffiti', colorHex: '#2563eb', cost: 27000 },
];

const PERFORMANCE_MODS = [
  { id: 'SPORT_SUSPENSION', name: 'Sport Coilover Suspension', desc: '+10% Cornering & High-Speed Handling', cost: 45000 },
  { id: 'TWIN_INTAKE', name: 'Twin-Flow Cold Air Intake', desc: '+12% Acceleration Response', cost: 65000 },
  { id: 'CERAMIC_BRAKES', name: 'Ventilated Ceramic Brakes', desc: '+15% Stopping Power', cost: 55000 },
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
  const [installedMods, setInstalledMods] = useState<string[]>([]);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPaint = (name: string, colorHex: string, cost: number) => {
    if (cost > 0 && walletNaira < cost) {
      setStatusFeedback(`Oga! Insufficient funds for ${name} (₦${cost.toLocaleString()}).`);
      return;
    }
    if (cost > 0 && onDeductCash) {
      onDeductCash(cost);
    }
    setSelectedTheme(colorHex);
    onSelectColor?.(colorHex);
    soundEngine.playCoin();
    setStatusFeedback(`Painted ${busName} with ${name}!`);
    addFeedMessage?.(`🎨 CUSTOM WRAP: Applied ${name} to ${busName}!`);
  };

  const handleInstallMod = (modId: string, name: string, cost: number) => {
    if (installedMods.includes(modId)) {
      setStatusFeedback(`${name} is already installed!`);
      return;
    }
    if (walletNaira < cost) {
      setStatusFeedback(`Insufficient funds for ${name} (₦${cost.toLocaleString()}).`);
      return;
    }
    onDeductCash?.(cost);
    setInstalledMods((prev) => [...prev, modId]);
    soundEngine.playUpgradeChime();
    setStatusFeedback(`🔧 Installed ${name}!`);
    addFeedMessage?.(`🔧 LADIPO MOD: Installed ${name} on ${busName}!`);
  };

  const handleSelectHorn = (hornId: string, name: string, cost: number) => {
    if (cost > 0 && walletNaira < cost) {
      setStatusFeedback(`Insufficient funds for ${name} (₦${cost.toLocaleString()}).`);
      return;
    }
    if (cost > 0 && onDeductCash) {
      onDeductCash(cost);
    }
    setSelectedHorn(hornId);
    soundEngine.playHorn(true);
    setStatusFeedback(`Installed ${name}!`);
    addFeedMessage?.(`📣 HORN UPGRADE: Installed ${name}`);
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-3">
      <div className="w-full max-w-2xl bg-stone-900 border-2 border-amber-400 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-yellow-500 p-4 flex items-center justify-between text-stone-950">
          <div className="flex items-center gap-2">
            <Paintbrush className="w-6 h-6" />
            <div>
              <h2 className="font-black text-lg font-['Bungee'] leading-none">LADIPO AUTO MODS &amp; WRAPS</h2>
              <p className="text-xs font-bold opacity-80">{busName} • 20 Crazy Paints + Performance Mods</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-950/20 hover:bg-stone-950/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-4 text-white">
          <div className="bg-stone-950/80 border border-stone-800 rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-xs text-stone-400 font-bold uppercase tracking-wider">Available Balance</span>
            <span className="text-sm font-black font-mono text-emerald-400">₦{walletNaira.toLocaleString()}</span>
          </div>

          {statusFeedback && (
            <div className="bg-amber-950/60 border border-amber-500/50 rounded-xl px-3 py-2 text-xs text-amber-200 font-medium">
              {statusFeedback}
            </div>
          )}

          {/* 20 Crazy Exterior Paint Wraps */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Paintbrush className="w-3.5 h-3.5" />
              20 Crazy Exterior Paint Wraps
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CRAZY_PAINT_WRAPS.map((theme) => {
                const isSelected = selectedTheme === theme.colorHex;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleApplyPaint(theme.name, theme.colorHex, theme.cost)}
                    className={`p-2 rounded-xl border text-left transition-all relative flex flex-col gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-950/50 border-amber-400 shadow-lg'
                        : 'bg-stone-800/80 border-stone-700 hover:border-stone-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div
                        className="w-7 h-5 rounded border border-white/25 shrink-0"
                        style={{ backgroundColor: theme.colorHex }}
                      />
                      <span className="text-[9px] font-mono text-stone-300 truncate">{theme.badge}</span>
                    </div>
                    <div className="text-[11px] font-bold truncate">{theme.name}</div>
                    <div className="text-[10px] font-mono text-amber-400 font-bold">
                      {theme.cost === 0 ? 'FREE' : `₦${theme.cost.toLocaleString()}`}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 absolute top-1.5 right-1.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Balanced Performance Mods */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" />
              Balanced Performance Mods (Handling &amp; Acceleration)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PERFORMANCE_MODS.map((mod) => {
                const done = installedMods.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    onClick={() => handleInstallMod(mod.id, mod.name, mod.cost)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      done
                        ? 'bg-sky-950/40 border-sky-400'
                        : 'bg-stone-800/70 border-stone-700 hover:border-stone-500'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{mod.name}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">{mod.desc}</div>
                    <div className="text-[11px] font-mono text-emerald-400 font-bold mt-1">
                      {done ? '✓ INSTALLED' : `₦${mod.cost.toLocaleString()}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horns */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              Horn Acoustics
            </h3>
            <div className="space-y-1.5">
              {CUSTOM_HORN_TUNES.map((horn) => {
                const isSelected = selectedHorn === horn.id;
                return (
                  <button
                    key={horn.id}
                    onClick={() => handleSelectHorn(horn.id, horn.name, horn.cost)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-400'
                        : 'bg-stone-800/70 border-stone-700 hover:border-stone-500'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{horn.name}</div>
                      <div className="text-[10px] text-stone-400">{horn.desc}</div>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 font-bold shrink-0 ml-2">
                      {horn.cost === 0 ? 'FREE' : `₦${horn.cost.toLocaleString()}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Underground Secret Compartment & Respray */}
          <div className="space-y-2 pt-2 border-t border-stone-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Alaba Underground Bodywork &amp; Storage
            </h3>

            {onInstallHiddenStorage && (
              <div className="p-3 rounded-xl bg-stone-950 border border-emerald-500/40 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">Secret Compartment ({VEHICLE_STORAGE_MAX_ITEMS} Slots)</div>
                  <div className="text-[10px] text-stone-400">
                    {hasHiddenStorageInstalled
                      ? `Installed (${vehicleStorageUsed}/${VEHICLE_STORAGE_MAX_ITEMS} items stored)`
                      : 'Hidden under-seat compartment to smuggle contraband past checkpoints.'}
                  </div>
                </div>
                {!hasHiddenStorageInstalled ? (
                  <button
                    type="button"
                    onClick={() => {
                      const res = onInstallHiddenStorage();
                      setStatusFeedback(res.msg);
                      if (res.ok) soundEngine.playUpgradeChime();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-['Bungee'] shrink-0 cursor-pointer"
                  >
                    ₦{VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA.toLocaleString()}
                  </button>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0">✓ INSTALLED</span>
                )}
              </div>
            )}

            {onResprayVehicleClearHeat && (
              <div className="p-3 rounded-xl bg-stone-950 border border-rose-500/40 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">Anti-Heat Full Respray (Street Heat: {streetHeat}%)</div>
                  <div className="text-[10px] text-stone-400">Scrubs police &amp; NDLEA BOLO alerts off your chassis.</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = onResprayVehicleClearHeat('WALLET');
                    setStatusFeedback(res.msg);
                    if (res.ok) soundEngine.playUpgradeChime();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-black text-[10px] font-['Bungee'] shrink-0 cursor-pointer"
                >
                  ₦25,000
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
