import React, { useState } from 'react';
import { Play, Plus, Trash2, RotateCcw, ShieldCheck, ArrowLeft } from 'lucide-react';
import { SaveSlotId } from '../types/game';
import { SaveData, SaveSlotsMap, formatGameDate } from '../hooks/useGameSave';
import { BUS_PRESETS } from '../game/config';

interface SaveSlotMenuProps {
  slots: SaveSlotsMap;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onStartNewSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
  onBackToMenu?: () => void;
  mode?: 'LOAD' | 'NEW';
}

const SLOT_IDS: SaveSlotId[] = [1, 2, 3];

export const SaveSlotMenu: React.FC<SaveSlotMenuProps> = ({
  slots,
  onLoadSlot,
  onStartNewSlot,
  onDeleteSlot,
  onBackToMenu,
  mode = 'LOAD',
}) => {
  const [confirmOverwriteSlot, setConfirmOverwriteSlot] = useState<SaveSlotId | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlotId | null>(null);

  const formatDate = (iso?: string) => {
    if (!iso) return 'Just now';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Saved';
    }
  };

  return (
    <div
      style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
      className="fixed inset-0 z-50 bg-stone-950 text-stone-100 flex flex-col overflow-hidden"
    >
      {/* Classic Danfo Hazard Stripe Header Accent */}
      <div
        className="w-full h-1.5 shrink-0"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, #facc15 0px, #facc15 16px, #0c0a09 16px, #0c0a09 32px)',
        }}
      />

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:py-10 flex flex-col items-center">
        <div className="w-full max-w-lg space-y-6">
          {onBackToMenu && (
            <div className="flex items-center justify-start">
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-200 font-mono font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 text-amber-400" />
                <span>Back to Start Menu</span>
              </button>
            </div>
          )}

          {/* Header Title */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400 border-2 border-amber-200 text-3xl shadow-lg">
              🚌
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-['Bungee'] text-amber-400 tracking-wide">
              {mode === 'NEW' ? 'SELECT SLOT FOR NEW GAME' : 'LOAD CAREER SLOT'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-400">
              {mode === 'NEW'
                ? 'All 3 career slots have saved progress. Choose a slot to overwrite or clear.'
                : 'Choose a saved career slot to resume, or start a fresh Lagos hustle.'}
            </p>
          </div>

          {/* 3 Career Save Slots */}
          <div className="space-y-3.5">
            {SLOT_IDS.map((slotId) => {
              const slot: SaveData | null = slots[slotId];
              const busPreset = slot ? BUS_PRESETS[slot.selectedBusId] || BUS_PRESETS.KEKE_NAPEP : null;
              const isConfirmingOverwrite = confirmOverwriteSlot === slotId;
              const isConfirmingDelete = confirmDeleteSlot === slotId;

              return (
                <div
                  key={slotId}
                  className={`rounded-3xl border-2 p-4 sm:p-5 transition-all shadow-xl ${
                    slot
                      ? 'bg-stone-900/95 border-stone-700 hover:border-amber-400/70'
                      : 'bg-stone-900/50 border-dashed border-stone-800 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 font-mono text-[11px] font-black text-amber-400">
                        SLOT 0{slotId}
                      </span>
                      {slot && (
                        <span className="text-[11px] font-mono text-stone-400">
                          {formatDate(slot.lastPlayedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  {slot ? (
                    <div className="space-y-3.5">
                      {/* Driver & Vehicle Summary */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Bus Paint + Stripe Swatch */}
                          <div
                            className="w-12 h-12 rounded-2xl border-2 border-stone-950 shadow-inner shrink-0 flex flex-col justify-center overflow-hidden"
                            style={{ backgroundColor: slot.busColorHex || '#facc15' }}
                          >
                            <div
                              className="w-full h-1.5 my-0.5"
                              style={{ backgroundColor: slot.busStripeColorHex || '#111317' }}
                            />
                            <div
                              className="w-full h-1.5"
                              style={{ backgroundColor: slot.busStripeColorHex || '#111317' }}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="font-black text-base text-white truncate">
                              {slot.playerName}
                            </div>
                            <div className="text-xs text-stone-300 font-medium truncate">
                              {busPreset?.name || 'Keke Maruwa'} · <span className="text-amber-300">{formatGameDate(slot.dayNumber || 1, 'short')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono font-black text-sm text-emerald-400 tabular-nums">
                            ₦{(slot.walletNaira + (slot.bankBalanceNaira || 0)).toLocaleString()}
                          </div>
                          <div className="text-[11px] font-mono text-amber-400 tabular-nums">
                            {slot.streetCred} Cred
                          </div>
                        </div>
                      </div>

                      {/* Confirmation Banner for Overwrite or Delete */}
                      {isConfirmingOverwrite ? (
                        <div className="bg-amber-950/50 border border-amber-500/60 rounded-2xl p-3 space-y-2.5">
                          <p className="text-xs text-amber-200 font-semibold">
                            Overwrite Slot 0{slotId} ({slot.playerName}) and start a brand-new career?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmOverwriteSlot(null);
                                onStartNewSlot(slotId);
                              }}
                              className="flex-1 min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                            >
                              YES, START NEW
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmOverwriteSlot(null)}
                              className="px-4 min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : isConfirmingDelete ? (
                        <div className="bg-rose-950/50 border border-rose-500/60 rounded-2xl p-3 space-y-2.5">
                          <p className="text-xs text-rose-200 font-semibold">
                            Permanently delete Slot 0{slotId} ({slot.playerName})?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteSlot(null);
                                onDeleteSlot(slotId);
                              }}
                              className="flex-1 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs font-['Bungee'] cursor-pointer"
                            >
                              DELETE SLOT
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlot(null)}
                              className="px-4 min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onLoadSlot(slotId)}
                            className="flex-1 min-h-[46px] px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-stone-950 font-black font-['Bungee'] text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>LOAD GAME</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteSlot(null);
                              setConfirmOverwriteSlot(slotId);
                            }}
                            className="min-h-[46px] px-3.5 rounded-2xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Start a new game in this slot"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Start New</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setConfirmOverwriteSlot(null);
                              setConfirmDeleteSlot(slotId);
                            }}
                            className="min-h-[46px] w-[46px] rounded-2xl bg-stone-950 hover:bg-rose-950 border border-stone-800 hover:border-rose-500/50 text-stone-400 hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete Save Slot"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div>
                        <div className="text-sm font-bold text-stone-300">Empty Career Slot</div>
                        <div className="text-xs text-stone-500 mt-0.5">
                          Out after 8 years · Start free Keke Maruwa hustle with ₦5,000
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onStartNewSlot(slotId)}
                        className="min-h-[46px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-stone-950 font-black font-['Bungee'] text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4 stroke-[2.75]" />
                        <span>START NEW</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Local Storage Note */}
          <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-stone-500 pb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Progress saves automatically per slot on this device</span>
          </div>
        </div>
      </div>
    </div>
  );
};
