import React, { useRef, useState } from 'react';
import {
  Play,
  Plus,
  Trash2,
  RotateCcw,
  ShieldCheck,
  ArrowLeft,
  Lock,
  Unlock,
  Download,
  Upload,
  History,
} from 'lucide-react';
import { SaveSlotId } from '../types/game';
import { SaveData, SaveSlotsMap, LockedSlotsMap, formatGameDate } from '../hooks/useGameSave';
import { BUS_PRESETS } from '../game/config';

interface SaveSlotMenuProps {
  slots: SaveSlotsMap;
  lockedSlots?: LockedSlotsMap;
  onToggleLockSlot?: (slotId: SaveSlotId) => void;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onStartNewSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
  onExportBackups?: () => string;
  onImportBackups?: (rawJson: string) => {
    ok: boolean;
    restoredCount: number;
    skippedLocked: number;
    error?: string;
  };
  onRecoverFromVault?: () => Promise<{
    ok: boolean;
    restoredCount: number;
    source?: string;
    message: string;
  }>;
  onBackToMenu?: () => void;
  mode?: 'LOAD' | 'NEW';
}

const SLOT_IDS: SaveSlotId[] = [1, 2, 3];

export const SaveSlotMenu: React.FC<SaveSlotMenuProps> = ({
  slots,
  lockedSlots,
  onToggleLockSlot,
  onLoadSlot,
  onStartNewSlot,
  onDeleteSlot,
  onExportBackups,
  onImportBackups,
  onRecoverFromVault,
  onBackToMenu,
  mode = 'LOAD',
}) => {
  const [confirmOverwriteSlot, setConfirmOverwriteSlot] = useState<SaveSlotId | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlotId | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasAnySlot = SLOT_IDS.some((id) => Boolean(slots[id]));

  const formatDate = (iso?: string) => {
    if (!iso) return 'Just now';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Saved';
    }
  };

  const handleExportClick = () => {
    if (!onExportBackups) return;
    try {
      const json = onExportBackups();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lagos-express-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupNotice({ kind: 'ok', text: 'Backup file downloaded. Keep it safe so you can restore anytime!' });
    } catch {
      setBackupNotice({ kind: 'err', text: 'Could not download backup file on this browser.' });
    }
  };

  const handleImportFile = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file || !onImportBackups) return;
    try {
      const raw = await file.text();
      const res = onImportBackups(raw);
      if (res.ok) {
        setBackupNotice({
          kind: 'ok',
          text: `Restored ${res.restoredCount} save slot${res.restoredCount === 1 ? '' : 's'}${res.skippedLocked > 0 ? ` (${res.skippedLocked} locked skipped)` : ''}.`,
        });
      } else {
        setBackupNotice({ kind: 'err', text: res.error || 'Invalid backup file.' });
      }
    } catch {
      setBackupNotice({ kind: 'err', text: 'Could not read that backup file.' });
    }
  };

  const handleRecoverClick = async () => {
    if (!onRecoverFromVault || isRecovering) return;
    setIsRecovering(true);
    try {
      const res = await onRecoverFromVault();
      setBackupNotice({ kind: res.ok ? 'ok' : 'err', text: res.message });
    } catch {
      setBackupNotice({ kind: 'err', text: 'Recovery check failed on this browser.' });
    } finally {
      setIsRecovering(false);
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
                ? 'All 3 career slots have saved progress. Choose an unlocked slot to overwrite.'
                : 'Choose a saved career slot to resume, lock your save, or recover a backup.'}
            </p>
          </div>

          {/* 3 Career Save Slots */}
          <div className="space-y-3.5">
            {SLOT_IDS.map((slotId) => {
              const slot: SaveData | null = slots[slotId];
              const isLocked = Boolean(lockedSlots?.[slotId]);
              const busPreset = slot ? BUS_PRESETS[slot.selectedBusId] || BUS_PRESETS.KEKE_NAPEP : null;
              const isConfirmingOverwrite = confirmOverwriteSlot === slotId;
              const isConfirmingDelete = confirmDeleteSlot === slotId;

              return (
                <div
                  key={slotId}
                  className={`rounded-3xl border-2 p-4 sm:p-5 transition-all shadow-xl ${
                    slot
                      ? isLocked
                        ? 'bg-stone-900/95 border-emerald-500/70'
                        : 'bg-stone-900/95 border-stone-700 hover:border-amber-400/70'
                      : 'bg-stone-900/50 border-dashed border-stone-800 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 font-mono text-[11px] font-black text-amber-400 shrink-0">
                        SLOT 0{slotId}
                      </span>
                      {slot && isLocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-950 border border-emerald-500/50 font-mono text-[10px] font-black text-emerald-300 shrink-0">
                          <Lock className="w-3 h-3" />
                          LOCKED
                        </span>
                      )}
                      {slot && (
                        <span className="text-[11px] font-mono text-stone-400 truncate">
                          {formatDate(slot.lastPlayedAt)}
                        </span>
                      )}
                    </div>

                    {slot && onToggleLockSlot && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteSlot(null);
                          setConfirmOverwriteSlot(null);
                          onToggleLockSlot(slotId);
                        }}
                        className={`min-h-[30px] px-2.5 rounded-lg border font-mono text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                          isLocked
                            ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/70'
                            : 'bg-stone-950 border-stone-700 text-stone-300 hover:border-amber-400/60 hover:text-amber-300'
                        }`}
                        title={isLocked ? 'Unlock slot to allow delete/overwrite' : 'Lock slot to prevent deletion or overwrite'}
                      >
                        {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        <span>{isLocked ? 'Locked' : 'Lock'}</span>
                      </button>
                    )}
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
                      {isConfirmingOverwrite && !isLocked ? (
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
                      ) : isConfirmingDelete && !isLocked ? (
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
                            disabled={isLocked}
                            onClick={() => {
                              if (isLocked) return;
                              setConfirmDeleteSlot(null);
                              setConfirmOverwriteSlot(slotId);
                            }}
                            className={`min-h-[46px] px-3.5 rounded-2xl border font-bold text-xs flex items-center gap-1.5 transition-colors ${
                              isLocked
                                ? 'bg-stone-950 border-stone-800 text-stone-600 cursor-not-allowed'
                                : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-amber-300 cursor-pointer'
                            }`}
                            title={isLocked ? 'Unlock slot first to overwrite' : 'Start a new game in this slot'}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Start New</span>
                          </button>

                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => {
                              if (isLocked) return;
                              setConfirmOverwriteSlot(null);
                              setConfirmDeleteSlot(slotId);
                            }}
                            className={`min-h-[46px] w-[46px] rounded-2xl border flex items-center justify-center transition-colors ${
                              isLocked
                                ? 'bg-stone-950 border-stone-800 text-stone-700 cursor-not-allowed'
                                : 'bg-stone-950 hover:bg-rose-950 border-stone-800 hover:border-rose-500/50 text-stone-400 hover:text-rose-400 cursor-pointer'
                            }`}
                            title={isLocked ? 'Unlock slot first to delete' : 'Delete Save Slot'}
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

          {/* Save Protection, Backup & Recovery Controls */}
          {(onExportBackups || onImportBackups || onRecoverFromVault) && (
            <div className="rounded-2xl bg-stone-900/90 border border-stone-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black text-amber-300 uppercase tracking-wide font-mono">
                  Save Backup &amp; Recovery
                </div>
                <span className="text-[10px] font-mono text-stone-400">Dual local + browser vault</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {onRecoverFromVault && (
                  <button
                    type="button"
                    disabled={isRecovering}
                    onClick={handleRecoverClick}
                    className="min-h-[42px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 font-mono font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>{isRecovering ? 'Scanning...' : 'Recover Lost Save'}</span>
                  </button>
                )}
                {onExportBackups && (
                  <button
                    type="button"
                    disabled={!hasAnySlot}
                    onClick={handleExportClick}
                    className="min-h-[42px] px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 font-mono font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Backup</span>
                  </button>
                )}
                {onImportBackups && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={handleImportFile}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[42px] px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-200 font-mono font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import Backup</span>
                    </button>
                  </>
                )}
              </div>
              {backupNotice && (
                <div
                  className={`text-[11px] font-mono rounded-xl px-3 py-2 border ${
                    backupNotice.kind === 'ok'
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {backupNotice.text}
                </div>
              )}
            </div>
          )}

          {/* Local Storage Note */}
          <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-stone-500 pb-4 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Auto-backed up to browser vault &amp; protected against empty overwrites</span>
          </div>
        </div>
      </div>
    </div>
  );
};

