import React, { useState } from 'react';
import { Check, Shirt, Sparkles, X } from 'lucide-react';
import type { PlayerOutfit } from '../types/game';
import { PLAYER_OUTFITS } from '../game/config';

interface BoutiqueWardrobeModalProps {
  isOpen: boolean;
  walletNaira: number;
  ownedOutfitIds: string[];
  equippedOutfitId: string;
  previewOutfitId: string | null;
  onPreviewOutfit: (outfitId: string) => void;
  onEquipOutfit: (outfitId: string) => void;
  onBuyOutfit: (outfit: PlayerOutfit) => boolean;
  onClose: () => void;
}

type FilterCategory = 'ALL' | PlayerOutfit['category'];

export const BoutiqueWardrobeModal: React.FC<BoutiqueWardrobeModalProps> = ({
  isOpen,
  walletNaira,
  ownedOutfitIds,
  equippedOutfitId,
  previewOutfitId,
  onPreviewOutfit,
  onEquipOutfit,
  onBuyOutfit,
  onClose,
}) => {
  const [filter, setFilter] = useState<FilterCategory>('ALL');

  if (!isOpen) return null;

  const activeId = previewOutfitId || equippedOutfitId || PLAYER_OUTFITS[0].id;
  const activeOutfit = PLAYER_OUTFITS.find((o) => o.id === activeId) || PLAYER_OUTFITS[0];
  const isOwned = ownedOutfitIds.includes(activeOutfit.id) || activeOutfit.priceNaira === 0;
  const isEquipped = equippedOutfitId === activeOutfit.id;
  const canAfford = walletNaira >= activeOutfit.priceNaira;

  const filteredOutfits =
    filter === 'ALL'
      ? PLAYER_OUTFITS
      : PLAYER_OUTFITS.filter((o) => o.category === filter);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      className="fixed inset-x-0 bottom-0 z-[85] pointer-events-none flex flex-col items-center px-2.5 pb-[max(10px,env(safe-area-inset-bottom,10px))]"
    >
      {/* Keep top 60% clear so the player can see their 3D character modeling outfits live */}
      <div className="pointer-events-auto w-full max-w-xl bg-stone-950/94 border-2 border-amber-400/75 rounded-3xl shadow-[0_18px_50px_rgba(0,0,0,0.88)] overflow-hidden">
        {/* Compact Header */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-950 via-stone-950 to-amber-950/80 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <Shirt className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black font-['Bungee'] text-amber-300 tracking-wide truncate">
                EKO DRIP 3D BOUTIQUE
              </div>
              <div className="text-[10px] font-mono text-stone-300 truncate">
                Drag above to spin 360° • Fresh outfit change cools -10 Street Heat (once/day)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 rounded-lg bg-stone-900 border border-emerald-400/40 text-xs font-mono font-black text-emerald-400 tabular-nums">
              ₦{walletNaira.toLocaleString()}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer active:scale-95"
              title="Back to Boutique"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="px-3.5 pt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['ALL', 'SUIT', 'STREET', 'TRADITIONAL', 'RESORT'] as FilterCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors shrink-0 cursor-pointer ${
                filter === cat
                  ? 'bg-amber-400 text-stone-950 font-black'
                  : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Horizontal Outfit Rack */}
        <div className="px-3.5 py-2.5 flex gap-2 overflow-x-auto">
          {filteredOutfits.map((outfit) => {
            const owned = ownedOutfitIds.includes(outfit.id) || outfit.priceNaira === 0;
            const equipped = equippedOutfitId === outfit.id;
            const selected = activeOutfit.id === outfit.id;

            return (
              <button
                key={outfit.id}
                type="button"
                onClick={() => onPreviewOutfit(outfit.id)}
                className={`w-36 shrink-0 rounded-2xl p-2.5 text-left transition-all cursor-pointer border ${
                  selected
                    ? 'bg-stone-900 border-amber-400 shadow-[0_0_16px_rgba(250,204,21,0.35)]'
                    : 'bg-stone-900/75 border-stone-800 hover:border-stone-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <div className="flex items-center gap-1">
                    <span
                      className="w-4 h-4 rounded-md border border-white/25"
                      style={{ backgroundColor: outfit.topColor }}
                    />
                    <span
                      className="w-3 h-4 rounded-md border border-white/25"
                      style={{ backgroundColor: outfit.pantsColor }}
                    />
                    <span
                      className="w-2.5 h-4 rounded-md border border-white/25"
                      style={{ backgroundColor: outfit.accentColor }}
                    />
                  </div>
                  {equipped ? (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-[9px] font-mono font-black text-emerald-300">
                      WORN
                    </span>
                  ) : owned ? (
                    <span className="px-1.5 py-0.5 rounded bg-stone-800 text-[9px] font-mono text-stone-300">
                      OWNED
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-black text-amber-300 tabular-nums">
                      ₦{outfit.priceNaira.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="text-[11px] font-black text-white leading-tight truncate">
                  {outfit.name}
                </div>
                <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
                  {outfit.hairStyle.replace('_', ' ')} • {outfit.category}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Outfit Summary & Primary Action */}
        <div className="px-4 py-2.5 bg-stone-900/90 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-xs font-black text-white truncate">{activeOutfit.name}</span>
            </div>
            <p className="text-[10px] text-stone-300 truncate mt-0.5">{activeOutfit.description}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isEquipped ? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-black font-['Bungee'] text-[11px] flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>WEARING NOW</span>
              </button>
            ) : isOwned ? (
              <button
                type="button"
                onClick={() => onEquipOutfit(activeOutfit.id)}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-[11px] active:scale-95 cursor-pointer shadow-lg"
              >
                EQUIP OUTFIT
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onBuyOutfit(activeOutfit)}
                className={`px-4 py-2 rounded-xl font-black font-['Bungee'] text-[11px] active:scale-95 transition-all ${
                  canAfford
                    ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer shadow-lg'
                    : 'bg-stone-800 text-stone-500 border border-stone-700 cursor-not-allowed'
                }`}
              >
                {canAfford
                  ? `BUY & WEAR · ₦${activeOutfit.priceNaira.toLocaleString()}`
                  : `NEED ₦${activeOutfit.priceNaira.toLocaleString()}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
