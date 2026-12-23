import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PhoneMessage, FinanceLogEntry, GameState } from '../types/game';
import {
  MobileCarrierId,
  MOBILE_CARRIERS,
  DATA_BUNDLES,
  getCarrierBundlePrice,
  getCarrierSignalAtPlace,
} from '../game/digitalEcosystem';
import { formatMbCompact } from './PhoneEcosystemApps';
import { WORLD_MECHANIC_COMPOUNDS } from '../game/worldMapData';

type BonkiaScreen =
  | 'HOME'
  | 'MENU'
  | 'MESSAGES'
  | 'MESSAGE_DETAIL'
  | 'DIALER'
  | 'USSD_RESULT'
  | 'CALLING'
  | 'CONTACTS'
  | 'BILLS'
  | 'BANK_SMS'
  | 'SIM_DATA'
  | 'SNAKE'
  | 'UPGRADE'
  | 'EMERGENCY_112'
  | 'EMERGENCY_911';

interface DanfoLoanSummary {
  unlocked?: boolean;
  accepted?: boolean;
  balanceNaira: number;
  installmentNaira: number;
  nextPayDay: number;
  weeksPaid: number;
  paidOff?: boolean;
}

export interface Bonkia3310PhoneProps {
  onClose: () => void;
  gameState: GameState;
  playerName?: string;
  currentPlaceName?: string;
  phoneBattery: number;
  phoneNumber7Digit: string;
  mobileCarrierId: MobileCarrierId;
  mobileDataMb: number;
  readMessageIds?: string[];
  onMarkMessageRead?: (msgId: string) => void;
  danfoLoanState?: DanfoLoanSummary;
  onAcceptDanfoOffer?: () => boolean;
  onPayDanfoWeekly?: (amountNaira?: number, source?: 'ANY' | 'BANK') => boolean;
  onPayMonthlyBill?: (billType: 'NEPA' | 'RENT', amountNaira: number) => boolean;
  onBuyMobileDataBundle?: (bundleId: string, useBank: boolean) => { ok: boolean; bonusMb?: number; error?: string };
  onSwitchMobileCarrier?: (carrier: MobileCarrierId, useBank: boolean) => { ok: boolean; error?: string };
  onBuyEyefon15?: () => { ok: boolean; msg: string };
  onRequestTow?: (destType: 'GAS' | 'MECHANIC', destName: string, feeNaira: number) => void;
  currentDistanceMeters?: number;
  addFeedMessage: (msg: string) => void;
}

const MENU_ITEMS: Array<{ id: BonkiaScreen; label: string }> = [
  { id: 'MESSAGES', label: '1. Messages (SMS)' },
  { id: 'DIALER', label: '2. Dialer & USSD' },
  { id: 'CONTACTS', label: '3. Contacts' },
  { id: 'BILLS', label: '4. Bills & Loan (*123#)' },
  { id: 'BANK_SMS', label: '5. Bank SMS (*901#)' },
  { id: 'SIM_DATA', label: '6. SIM & Data (*312#)' },
  { id: 'SNAKE', label: '7. Snake II' },
  { id: 'UPGRADE', label: '8. Smartphone Info' },
];

const CONTACTS_LIST = [
  { name: 'Chinedu (Day-1)', number: '080-411-2201' },
  { name: 'Tony (Bank Agent)', number: '080-901-1104' },
  { name: 'Park Chairman', number: '080-555-3002' },
  { name: 'Ladipo Mechanic', number: '080-772-4410' },
  { name: 'Landlord (Mainland)', number: '080-334-8890' },
  { name: 'Emergency (112)', number: '112' },
  { name: 'Police (911)', number: '911' },
];

const SNAKE_COLS = 18;
const SNAKE_ROWS = 10;

export const Bonkia3310Phone: React.FC<Bonkia3310PhoneProps> = ({
  onClose,
  gameState,
  playerName = 'Driver',
  currentPlaceName = 'Lagos',
  phoneBattery,
  phoneNumber7Digit,
  mobileCarrierId,
  mobileDataMb,
  readMessageIds = [],
  onMarkMessageRead,
  danfoLoanState,
  onAcceptDanfoOffer,
  onPayDanfoWeekly,
  onPayMonthlyBill,
  onBuyMobileDataBundle,
  onSwitchMobileCarrier,
  onBuyEyefon15,
  onRequestTow,
  currentDistanceMeters,
  addFeedMessage,
}) => {
  const [screen, setScreen] = useState<BonkiaScreen>('HOME');
  const [menuIdx, setMenuIdx] = useState(0);
  const [listIdx, setListIdx] = useState(0);
  const [selectedMsg, setSelectedMsg] = useState<PhoneMessage | null>(null);
  const [dialInput, setDialInput] = useState('');
  const [ussdText, setUssdText] = useState('');
  const [callTarget, setCallTarget] = useState<{ name: string; number: string } | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Snake II state
  const [snake, setSnake] = useState<Array<{ x: number; y: number }>>([
    { x: 6, y: 5 },
    { x: 5, y: 5 },
    { x: 4, y: 5 },
  ]);
  const [snakeDir, setSnakeDir] = useState<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const [food, setFood] = useState<{ x: number; y: number }>({ x: 12, y: 5 });
  const [snakeScore, setSnakeScore] = useState(0);
  const [snakeOver, setSnakeOver] = useState(false);

  const messages = gameState.messages || [];
  const unreadCount = useMemo(
    () => messages.filter((m) => m.unread && !readMessageIds.includes(m.id)).length,
    [messages, readMessageIds]
  );

  const signal = getCarrierSignalAtPlace(mobileCarrierId, currentPlaceName);
  const carrierName = MOBILE_CARRIERS[mobileCarrierId]?.name || 'NTM';

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
  }, []);

  useEffect(() => {
    if (!statusToast) return;
    const t = setTimeout(() => setStatusToast(null), 2600);
    return () => clearTimeout(t);
  }, [statusToast]);

  const resetSnake = useCallback(() => {
    setSnake([
      { x: 6, y: 5 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ]);
    setSnakeDir({ dx: 1, dy: 0 });
    setFood({ x: 12, y: 5 });
    setSnakeScore(0);
    setSnakeOver(false);
  }, []);

  // Snake game loop
  useEffect(() => {
    if (screen !== 'SNAKE' || snakeOver) return;
    const timer = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const nx = (head.x + snakeDir.dx + SNAKE_COLS) % SNAKE_COLS;
        const ny = (head.y + snakeDir.dy + SNAKE_ROWS) % SNAKE_ROWS;
        const hitSelf = prev.some((seg) => seg.x === nx && seg.y === ny);
        if (hitSelf) {
          setSnakeOver(true);
          return prev;
        }
        const ate = nx === food.x && ny === food.y;
        const next = [{ x: nx, y: ny }, ...prev];
        if (!ate) {
          next.pop();
        } else {
          setSnakeScore((s) => s + 10);
          setFood({
            x: Math.floor(Math.random() * SNAKE_COLS),
            y: Math.floor(Math.random() * SNAKE_ROWS),
          });
        }
        return next;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [screen, snakeOver, snakeDir, food]);

  const runUssdOrCall = useCallback(
    (raw: string) => {
      const code = raw.trim();
      if (!code) return;
      if (code === '*310#') {
        setUssdText(
          `SIM: ${carrierName} (${phoneNumber7Digit})\nData: ${formatMbCompact(mobileDataMb)}\nSignal: ${signal.bars}/4 (${signal.speedBadge})\nBattery: ${phoneBattery}%`
        );
        setScreen('USSD_RESULT');
        return;
      }
      if (code === '*312#') {
        setListIdx(0);
        setScreen('SIM_DATA');
        return;
      }
      if (code === '*901#') {
        setListIdx(0);
        setScreen('BANK_SMS');
        return;
      }
      if (code === '*123#') {
        setListIdx(0);
        setScreen('BILLS');
        return;
      }
      if (code === '*555#') {
        setListIdx(0);
        setScreen('BILLS');
        return;
      }
      const digitsOnly = code.replace(/\D/g, '');
      if (digitsOnly === '112') {
        setListIdx(0);
        setScreen('EMERGENCY_112');
        return;
      }
      if (digitsOnly === '911') {
        setListIdx(0);
        setScreen('EMERGENCY_911');
        return;
      }
      const matchedContact = CONTACTS_LIST.find((c) => c.number.replace(/\D/g, '') === digitsOnly);
      setCallTarget({
        name: matchedContact ? matchedContact.name : 'Calling...',
        number: code,
      });
      setScreen('CALLING');
    },
    [carrierName, phoneNumber7Digit, mobileDataMb, signal.bars, signal.speedBadge, phoneBattery, danfoLoanState, gameState.streetCred]
  );

  const handleEmergency112Choice = useCallback(
    (idx: number) => {
      if (idx === 0) {
        addFeedMessage('🔧 Dialed 112: Roadside Service unit dispatched (ETA ~15s).');
        setCallTarget({ name: '112 Service Unit', number: '112' });
        setScreen('CALLING');
        showToast('Service dispatched!');
      } else if (idx === 1) {
        const curZ = currentDistanceMeters ?? gameState.distanceTraveledMeters ?? 0;
        const nearestMech = WORLD_MECHANIC_COMPOUNDS.reduce((best, item) =>
          Math.abs(item.z - curZ) < Math.abs(best.z - curZ) ? item : best
        );
        const mechDist = Math.round(Math.abs(nearestMech.z - curZ));
        const towFee = Math.min(5500, 1500 + Math.round(mechDist * 3));
        const totalFunds = (gameState.walletNaira || 0) + (gameState.bankBalanceNaira || 0);
        if (!onRequestTow) {
          showToast('Start driving to tow!');
          return;
        }
        if (totalFunds < towFee) {
          showToast(`Need ₦${towFee.toLocaleString()}!`);
          return;
        }
        addFeedMessage(`🚛 Dialed 112: Tow Truck dispatched to ${nearestMech.name} (₦${towFee.toLocaleString()}).`);
        onClose();
        onRequestTow('MECHANIC', nearestMech.name, towFee);
      } else if (idx === 2) {
        addFeedMessage('🚒 Dialed 112: Lagos Fire Truck dispatched (ETA ~15s).');
        setCallTarget({ name: '112 Fire Truck', number: '112' });
        setScreen('CALLING');
        showToast('Fire Truck dispatched!');
      }
    },
    [addFeedMessage, currentDistanceMeters, gameState.distanceTraveledMeters, gameState.walletNaira, gameState.bankBalanceNaira, onRequestTow, onClose, showToast]
  );

  const handleEmergency911Choice = useCallback(
    (idx: number) => {
      if (idx === 0) {
        addFeedMessage('👮 Dialed 911: Nigeria Police unit dispatched (ETA ~15s).');
        setCallTarget({ name: '911 Police', number: '911' });
        setScreen('CALLING');
        showToast('Police dispatched!');
      } else {
        setListIdx(0);
        setScreen('DIALER');
      }
    },
    [addFeedMessage, showToast]
  );

  const handleBack = useCallback(() => {
    if (screen === 'MESSAGE_DETAIL') {
      setScreen('MESSAGES');
    } else if (screen === 'USSD_RESULT' || screen === 'CALLING' || screen === 'EMERGENCY_112' || screen === 'EMERGENCY_911') {
      setListIdx(0);
      setScreen('DIALER');
    } else if (screen === 'DIALER' && dialInput.length > 0) {
      setDialInput((d) => d.slice(0, -1));
    } else if (screen !== 'HOME' && screen !== 'MENU') {
      setListIdx(0);
      setScreen('MENU');
    } else if (screen === 'MENU') {
      setScreen('HOME');
    } else {
      onClose();
    }
  }, [screen, dialInput.length, onClose]);

  const handleSelect = useCallback(() => {
    if (screen === 'HOME') {
      setScreen('MENU');
      return;
    }
    if (screen === 'MENU') {
      const target = MENU_ITEMS[menuIdx]?.id || 'MESSAGES';
      setListIdx(0);
      if (target === 'SNAKE') resetSnake();
      setScreen(target);
      return;
    }
    if (screen === 'MESSAGES') {
      const msg = messages[listIdx];
      if (msg) {
        setSelectedMsg(msg);
        onMarkMessageRead?.(msg.id);
        setScreen('MESSAGE_DETAIL');
      }
      return;
    }
    if (screen === 'DIALER') {
      runUssdOrCall(dialInput);
      return;
    }
    if (screen === 'CONTACTS') {
      const c = CONTACTS_LIST[listIdx];
      if (c) {
        if (c.number === '112' || c.number === '911') {
          runUssdOrCall(c.number);
        } else {
          setCallTarget(c);
          setScreen('CALLING');
        }
      }
      return;
    }
    if (screen === 'EMERGENCY_112') {
      handleEmergency112Choice(listIdx);
      return;
    }
    if (screen === 'EMERGENCY_911') {
      handleEmergency911Choice(listIdx);
      return;
    }
    if (screen === 'SIM_DATA') {
      const bundle = DATA_BUNDLES[listIdx];
      if (bundle && onBuyMobileDataBundle) {
        const res = onBuyMobileDataBundle(bundle.id, (gameState.bankBalanceNaira ?? 0) >= getCarrierBundlePrice(bundle, mobileCarrierId));
        if (res.ok) {
          showToast(`+${bundle.mb}MB added!`);
          addFeedMessage(`📟 Bonkia 3310: Bought ${bundle.label} on ${carrierName}.`);
        } else {
          showToast(res.error || 'Purchase failed');
        }
      }
      return;
    }
    if (screen === 'SNAKE') {
      if (snakeOver) resetSnake();
      return;
    }
    if (screen === 'UPGRADE') {
      showToast('Go to Computer Village!');
    }
  }, [
    screen,
    menuIdx,
    listIdx,
    messages,
    dialInput,
    snakeOver,
    mobileCarrierId,
    carrierName,
    gameState.bankBalanceNaira,
    onMarkMessageRead,
    onBuyMobileDataBundle,
    onBuyEyefon15,
    addFeedMessage,
    resetSnake,
    runUssdOrCall,
    handleEmergency112Choice,
    handleEmergency911Choice,
    showToast,
  ]);

  const handleDpad = useCallback(
    (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      if (screen === 'SNAKE') {
        if (dir === 'UP' && snakeDir.dy !== 1) setSnakeDir({ dx: 0, dy: -1 });
        if (dir === 'DOWN' && snakeDir.dy !== -1) setSnakeDir({ dx: 0, dy: 1 });
        if (dir === 'LEFT' && snakeDir.dx !== 1) setSnakeDir({ dx: -1, dy: 0 });
        if (dir === 'RIGHT' && snakeDir.dx !== -1) setSnakeDir({ dx: 1, dy: 0 });
        return;
      }
      if (screen === 'MENU') {
        if (dir === 'UP') setMenuIdx((i) => (i - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
        if (dir === 'DOWN') setMenuIdx((i) => (i + 1) % MENU_ITEMS.length);
        return;
      }
      const maxLen =
        screen === 'MESSAGES'
          ? Math.max(1, messages.length)
          : screen === 'CONTACTS'
          ? CONTACTS_LIST.length
          : screen === 'SIM_DATA'
          ? DATA_BUNDLES.length
          : screen === 'EMERGENCY_112'
          ? 3
          : screen === 'EMERGENCY_911'
          ? 2
          : 1;
      if (dir === 'UP') setListIdx((i) => (i - 1 + maxLen) % maxLen);
      if (dir === 'DOWN') setListIdx((i) => (i + 1) % maxLen);
    },
    [screen, snakeDir, messages.length]
  );

  const handleDigitPress = useCallback(
    (key: string) => {
      if (screen === 'HOME') {
        setDialInput(key);
        setScreen('DIALER');
        return;
      }
      if (screen === 'DIALER') {
        setDialInput((prev) => (prev.length < 16 ? prev + key : prev));
        return;
      }
      if (screen === 'MENU') {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < MENU_ITEMS.length) {
          setMenuIdx(idx);
          const target = MENU_ITEMS[idx].id;
          setListIdx(0);
          if (target === 'SNAKE') resetSnake();
          setScreen(target);
        }
        return;
      }
      if (screen === 'EMERGENCY_112') {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < 3) {
          setListIdx(idx);
          handleEmergency112Choice(idx);
        }
        return;
      }
      if (screen === 'EMERGENCY_911') {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < 2) {
          setListIdx(idx);
          handleEmergency911Choice(idx);
        }
        return;
      }
      if (screen === 'SNAKE') {
        if (key === '2') handleDpad('UP');
        if (key === '8') handleDpad('DOWN');
        if (key === '4') handleDpad('LEFT');
        if (key === '6') handleDpad('RIGHT');
      }
    },
    [screen, handleDpad, resetSnake, handleEmergency112Choice, handleEmergency911Choice]
  );

  // Keyboard arrow support when Bonkia 3310 is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); handleDpad('UP'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); handleDpad('DOWN'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); handleDpad('LEFT'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); handleDpad('RIGHT'); }
      else if (e.key === 'Enter') { e.preventDefault(); handleSelect(); }
      else if (e.key === 'Escape') { e.preventDefault(); handleBack(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDpad, handleSelect, handleBack]);

  const recentFinance: FinanceLogEntry[] = (gameState.financeLogs || []).slice(0, 6);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3"
    >
      {/* RUGGED BONKIA 3310 CHASSIS */}
      <div className="relative w-[330px] sm:w-[350px] max-h-[94vh] bg-gradient-to-b from-[#1e293b] via-[#1b283f] to-[#0f172a] border-[5px] border-slate-700 rounded-[44px] shadow-[0_28px_70px_rgba(2,6,23,0.85)] flex flex-col items-center px-5 pt-4 pb-5 select-none overflow-y-auto">
        {/* Close X for convenience */}
        <button
          type="button"
          onClick={onClose}
          title="Put Phone Away"
          className="absolute top-3.5 right-4 w-7 h-7 rounded-full bg-slate-800/90 border border-slate-600 text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>

        {/* Speaker Earpiece Grille */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-950 border border-slate-600" />
          <span className="w-8 h-1.5 rounded-full bg-slate-950 border border-slate-600" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-950 border border-slate-600" />
        </div>

        {/* BONKIA Brand Plate */}
        <div className="text-[11px] font-black tracking-[0.28em] text-slate-300 mb-2">
          BONKIA <span className="text-slate-400 font-bold tracking-normal text-[9px]">3310</span>
        </div>

        {/* METALLIC BEZEL + GREEN DOT-MATRIX LCD */}
        <div className="w-full rounded-2xl bg-slate-400/90 p-2 shadow-inner border-2 border-slate-500">
          <div className="w-full h-[215px] rounded-xl bg-[#9bbc0f] border-2 border-[#0f380f]/60 shadow-[inset_0_2px_10px_rgba(15,56,15,0.35)] text-[#0f380f] font-mono flex flex-col justify-between overflow-hidden relative">
            {/* LCD Top Status Strip */}
            <div className="px-2 py-0.5 border-b border-[#0f380f]/25 bg-[#8bac0f]/60 flex items-center justify-between text-[10px] font-bold">
              <div className="flex items-center gap-1">
                <span>{Array.from({ length: 4 }, (_, i) => (i < signal.bars ? '▮' : '▯')).join('')}</span>
                <span>{carrierName}</span>
                <span className="text-[8.5px] opacity-80">2G</span>
              </div>
              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && <span className="animate-pulse">✉{unreadCount}</span>}
                <span>🔋{phoneBattery}%</span>
              </div>
            </div>

            {/* LCD Toast */}
            {statusToast && (
              <div className="absolute top-6 inset-x-2 z-20 bg-[#0f380f] text-[#9bbc0f] text-[10px] font-bold text-center py-0.5 px-1.5 rounded">
                {statusToast}
              </div>
            )}

            {/* LCD Body */}
            <div className="flex-1 px-2 py-1.5 overflow-y-auto text-[11px] leading-tight">
              {phoneBattery <= 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center bg-[#091209] text-[#4c6e4c] rounded-md p-2 space-y-1.5">
                  <div className="text-xl">🪫</div>
                  <div className="text-[11px] font-black tracking-wider uppercase">POWERED OFF — BATTERY DEAD (0%)</div>
                  <div className="text-[9.5px] opacity-80 leading-snug">
                    Charge your Bonkia 3310 at home or use a Power Bank to turn it back on.
                  </div>
                </div>
              ) : (
                <>
              {screen === 'HOME' && (
                <div className="h-full flex flex-col justify-between items-center text-center py-1">
                  <div className="text-[9.5px] font-bold tracking-wide uppercase opacity-80">
                    {carrierName} · SIM {phoneNumber7Digit}
                  </div>
                  <div>
                    <div className="text-2xl font-black tracking-tight tabular-nums">
                      {gameState.shiftClockDisplay || '08:00 AM'}
                    </div>
                    <div className="text-[10px] font-bold">
                      Day {gameState.dayNumber || 1} · {playerName}
                    </div>
                  </div>
                  <div className="w-full border-t border-[#0f380f]/25 pt-1 text-[9.5px] font-bold space-y-0.5">
                    <div className="flex justify-between px-1">
                      <span>Cash: NGN {Math.max(0, Math.round(Number(gameState.walletNaira) || 0)).toLocaleString()}</span>
                      <span>Bank: NGN {Math.max(0, Math.round(Number(gameState.bankBalanceNaira) || 0)).toLocaleString()}</span>
                    </div>
                    <div>
                      Data: {formatMbCompact(mobileDataMb)} · {unreadCount > 0 ? `✉ ${unreadCount} Unread SMS` : 'No New SMS'}
                    </div>
                  </div>
                </div>
              )}

              {screen === 'MENU' && (
                <div className="space-y-0.5">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 mb-1">
                    BONKIA OS — MENU
                  </div>
                  {MENU_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMenuIdx(idx);
                        setListIdx(0);
                        if (item.id === 'SNAKE') resetSnake();
                        setScreen(item.id);
                      }}
                      className={`w-full text-left px-1.5 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                        idx === menuIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : 'hover:bg-[#8bac0f]/60'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {screen === 'MESSAGES' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5">
                    SMS INBOX ({messages.length})
                  </div>
                  {messages.length === 0 ? (
                    <div className="text-[10px] opacity-80 py-4 text-center">No SMS messages yet.</div>
                  ) : (
                    messages.slice(0, 12).map((m, idx) => {
                      const isUnread = m.unread && !readMessageIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setListIdx(idx);
                            setSelectedMsg(m);
                            onMarkMessageRead?.(m.id);
                            setScreen('MESSAGE_DETAIL');
                          }}
                          className={`w-full text-left px-1.5 py-1 rounded text-[10px] cursor-pointer ${
                            idx === listIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : 'border-b border-[#0f380f]/15'
                          }`}
                        >
                          <div className="font-black truncate">
                            {isUnread ? '* ' : ''}
                            {m.sender}
                          </div>
                          <div className="truncate opacity-85 text-[9.5px]">{m.preview}</div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {screen === 'MESSAGE_DETAIL' && selectedMsg && (
                <div className="space-y-1.5">
                  <div className="border-b border-[#0f380f]/25 pb-0.5 flex justify-between text-[9.5px] font-black">
                    <span className="truncate">{selectedMsg.sender}</span>
                    <span>{selectedMsg.timestamp}</span>
                  </div>
                  <div className="text-[10px] whitespace-pre-wrap leading-snug">{selectedMsg.fullText}</div>
                  {selectedMsg.actionRequired === 'DANFO_OFFER' && onAcceptDanfoOffer && (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = onAcceptDanfoOffer();
                        showToast(ok ? 'Danfo Deal Accepted!' : 'Need ₦200k in Bank');
                      }}
                      className="w-full py-1 bg-[#0f380f] text-[#9bbc0f] text-[10px] font-black rounded cursor-pointer"
                    >
                      [OK] Accept ₦200k Danfo Deal
                    </button>
                  )}
                  {selectedMsg.actionRequired === 'DANFO_WEEKLY_PAY' && onPayDanfoWeekly && (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = onPayDanfoWeekly(selectedMsg.costNaira || 50000, 'ANY');
                        showToast(ok ? 'Weekly ₦50k Paid!' : 'Insufficient Funds');
                      }}
                      className="w-full py-1 bg-[#0f380f] text-[#9bbc0f] text-[10px] font-black rounded cursor-pointer"
                    >
                      [OK] Pay ₦{(selectedMsg.costNaira || 50000).toLocaleString()}
                    </button>
                  )}
                  {selectedMsg.actionRequired === 'PAY_NEPA' && onPayMonthlyBill && (() => {
                    const nepaCut = Boolean(gameState.nepaDisconnected);
                    const reconnectFee = nepaCut ? Math.max(5000, gameState.nepaReconnectFeeDue ?? 5000) : 0;
                    const baseBill = Math.max(0, gameState.nepaBillDue || 0);
                    const amt = baseBill + reconnectFee || Math.max(0, selectedMsg.costNaira || 0);
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          const ok = onPayMonthlyBill('NEPA', amt);
                          showToast(ok ? (nepaCut ? 'Light Reconnected!' : 'NEPA Power Paid!') : 'Deposit cash to Bank first');
                        }}
                        className="w-full py-1 bg-[#0f380f] text-[#9bbc0f] text-[10px] font-black rounded cursor-pointer"
                      >
                        [OK] {nepaCut ? 'Reconnect' : 'Pay NEPA'} ₦{amt.toLocaleString()}
                      </button>
                    );
                  })()}
                  {selectedMsg.actionRequired === 'PAY_RENT' && onPayMonthlyBill && (
                    <button
                      type="button"
                      onClick={() => {
                        const amt = Math.max(0, gameState.rentDue || selectedMsg.costNaira || 0);
                        const ok = onPayMonthlyBill('RENT', amt);
                        showToast(ok ? 'Landlord Rent Paid!' : 'Deposit cash to Bank first');
                      }}
                      className="w-full py-1 bg-[#0f380f] text-[#9bbc0f] text-[10px] font-black rounded cursor-pointer"
                    >
                      [OK] Pay Rent ₦{Math.max(0, gameState.rentDue || selectedMsg.costNaira || 0).toLocaleString()}
                    </button>
                  )}
                </div>
              )}

              {screen === 'DIALER' && (
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 mb-1">
                      DIALER / USSD
                    </div>
                    <div className="bg-[#8bac0f] border border-[#0f380f]/40 px-2 py-1.5 rounded text-right text-base font-black tracking-wider min-h-[30px]">
                      {dialInput || '_'}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9.5px] font-bold mt-1">
                    <button
                      type="button"
                      onClick={() => runUssdOrCall('*310#')}
                      className="px-1.5 py-1 border border-[#0f380f]/40 rounded hover:bg-[#0f380f] hover:text-[#9bbc0f] cursor-pointer"
                    >
                      *310# SIM Bal
                    </button>
                    <button
                      type="button"
                      onClick={() => runUssdOrCall('*312#')}
                      className="px-1.5 py-1 border border-[#0f380f]/40 rounded hover:bg-[#0f380f] hover:text-[#9bbc0f] cursor-pointer"
                    >
                      *312# Buy Data
                    </button>
                    <button
                      type="button"
                      onClick={() => runUssdOrCall('*901#')}
                      className="px-1.5 py-1 border border-[#0f380f]/40 rounded hover:bg-[#0f380f] hover:text-[#9bbc0f] cursor-pointer"
                    >
                      *901# Bank SMS
                    </button>
                    <button
                      type="button"
                      onClick={() => runUssdOrCall('*123#')}
                      className="px-1.5 py-1 border border-[#0f380f]/40 rounded hover:bg-[#0f380f] hover:text-[#9bbc0f] cursor-pointer"
                    >
                      *123# Pay Bills
                    </button>
                  </div>
                </div>
              )}

              {screen === 'USSD_RESULT' && (
                <div className="space-y-1.5">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5">
                    USSD RESPONSE
                  </div>
                  <div className="text-[10.5px] font-bold whitespace-pre-wrap leading-snug">{ussdText}</div>
                </div>
              )}

              {screen === 'CALLING' && callTarget && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-1.5">
                  <div className="text-[10px] font-bold uppercase animate-pulse">📞 Calling...</div>
                  <div className="text-sm font-black">{callTarget.name}</div>
                  <div className="text-[11px] font-bold">{callTarget.number}</div>
                  <div className="text-[9.5px] opacity-80">2G Voice Line Active</div>
                </div>
              )}

              {screen === 'EMERGENCY_112' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 mb-1">
                    112 · CHOOSE SERVICE
                  </div>
                  {[
                    '1. Service / Roadside',
                    '2. Tow Truck',
                    '3. Fire Truck',
                  ].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setListIdx(idx);
                        handleEmergency112Choice(idx);
                      }}
                      className={`w-full text-left px-1.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                        idx === listIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : ''
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {screen === 'EMERGENCY_911' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 mb-1">
                    911 · POLICE EMERGENCY
                  </div>
                  {['1. Call Police', '2. Cancel'].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setListIdx(idx);
                        handleEmergency911Choice(idx);
                      }}
                      className={`w-full text-left px-1.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                        idx === listIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : ''
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {screen === 'CONTACTS' && (
                <div className="space-y-0.5">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 mb-1">
                    PHONEBOOK
                  </div>
                  {CONTACTS_LIST.map((c, idx) => (
                    <button
                      key={c.number}
                      type="button"
                      onClick={() => {
                        setListIdx(idx);
                        if (c.number === '112' || c.number === '911') {
                          runUssdOrCall(c.number);
                        } else {
                          setCallTarget(c);
                          setScreen('CALLING');
                        }
                      }}
                      className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] flex justify-between cursor-pointer ${
                        idx === listIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : ''
                      }`}
                    >
                      <span className="font-bold truncate">{c.name}</span>
                      <span className="opacity-80">{c.number}</span>
                    </button>
                  ))}
                </div>
              )}

              {screen === 'BILLS' && (() => {
                const nepaDue = Math.max(0, Math.round(Number(gameState.nepaBillDue) || 0));
                const nepaCut = Boolean(gameState.nepaDisconnected);
                const nepaMonths = Math.max(0, Math.round(Number(gameState.nepaUnpaidMonths) || (nepaDue > 0 ? 1 : 0)));
                const reconnectFee = nepaCut ? Math.max(5000, Math.round(Number(gameState.nepaReconnectFeeDue) || 5000)) : 0;
                const nepaTotal = nepaDue + reconnectFee;
                const rentDue = Math.max(0, Math.round(Number(gameState.rentDue) || 0));
                const loanBal = Math.max(0, Math.round(Number(danfoLoanState?.balanceNaira) || 0));
                const weeklyAmt = Math.min(loanBal, Math.max(0, Math.round(Number(danfoLoanState?.installmentNaira) || 50000)));
                const danfoActive = Boolean(danfoLoanState?.accepted && !danfoLoanState?.paidOff && loanBal > 0);
                return (
                  <div className="space-y-1.5">
                    <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 flex justify-between">
                      <span>BILLS &amp; FEES (*123#)</span>
                      <span>Bank ₦{(gameState.bankBalanceNaira ?? 0).toLocaleString()}</span>
                    </div>

                    <div className="border border-[#0f380f]/35 rounded p-1 bg-[#8bac0f]/40 space-y-0.5">
                      <div className="flex justify-between text-[9.5px] font-black">
                        <span>Danfo Installment</span>
                        <span>{danfoActive ? `₦${weeklyAmt.toLocaleString()}` : 'NONE'}</span>
                      </div>
                      {danfoActive && (
                        <>
                          <div className="text-[8.5px] opacity-85">
                            Bal: ₦{loanBal.toLocaleString()} · Due Day {danfoLoanState?.nextPayDay || 1}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!onPayDanfoWeekly) return;
                              const ok = onPayDanfoWeekly(weeklyAmt, 'ANY');
                              showToast(ok ? `Paid ₦${weeklyAmt.toLocaleString()}!` : 'Insufficient Funds');
                            }}
                            className="w-full py-0.5 bg-[#0f380f] text-[#9bbc0f] text-[9.5px] font-black rounded cursor-pointer"
                          >
                            Pay ₦{weeklyAmt.toLocaleString()} (Cash/Bank)
                          </button>
                        </>
                      )}
                    </div>

                    <div className="border border-[#0f380f]/35 rounded p-1 bg-[#8bac0f]/40 space-y-0.5">
                      <div className="flex justify-between text-[9.5px] font-black">
                        <span>{nepaCut ? 'NEPA (LIGHT CUT!)' : 'Electricity (NEPA)'}</span>
                        <span>{nepaTotal > 0 ? `₦${nepaTotal.toLocaleString()}` : 'PAID'}</span>
                      </div>
                      {nepaCut && (
                        <div className="text-[8.5px] font-bold">
                          {nepaMonths} mos owed (₦{nepaDue.toLocaleString()}) + ₦{reconnectFee.toLocaleString()} reconnect
                        </div>
                      )}
                      {nepaTotal > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!onPayMonthlyBill) return;
                            const ok = onPayMonthlyBill('NEPA', nepaTotal);
                            showToast(ok ? (nepaCut ? 'Light Reconnected!' : 'NEPA Power Paid!') : 'Deposit cash to Bank first');
                          }}
                          className="w-full py-0.5 bg-[#0f380f] text-[#9bbc0f] text-[9.5px] font-black rounded cursor-pointer"
                        >
                          {nepaCut ? 'Reconnect' : 'Pay NEPA'} ₦{nepaTotal.toLocaleString()} (Bank)
                        </button>
                      )}
                    </div>

                    <div className="border border-[#0f380f]/35 rounded p-1 bg-[#8bac0f]/40 space-y-0.5">
                      <div className="flex justify-between text-[9.5px] font-black">
                        <span>Landlord (Rent)</span>
                        <span>{rentDue > 0 ? `₦${rentDue.toLocaleString()}` : 'PAID'}</span>
                      </div>
                      {rentDue > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!onPayMonthlyBill) return;
                            const ok = onPayMonthlyBill('RENT', rentDue);
                            showToast(ok ? 'Landlord Rent Paid!' : 'Deposit cash to Bank first');
                          }}
                          className="w-full py-0.5 bg-[#0f380f] text-[#9bbc0f] text-[9.5px] font-black rounded cursor-pointer"
                        >
                          Pay Rent ₦{rentDue.toLocaleString()} (Bank)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {screen === 'BANK_SMS' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5">
                    BANK SMS ALERTS (*901#)
                  </div>
                  <div className="text-[10px] font-black flex justify-between bg-[#8bac0f] px-1.5 py-0.5 rounded">
                    <span>Bank: ₦{(gameState.bankBalanceNaira ?? 0).toLocaleString()}</span>
                    <span>Cash: ₦{(gameState.walletNaira ?? 0).toLocaleString()}</span>
                  </div>
                  {recentFinance.length === 0 ? (
                    <div className="text-[10px] opacity-80 py-2">No bank alerts yet.</div>
                  ) : (
                    recentFinance.map((f) => (
                      <div key={f.id} className="text-[9px] border-b border-[#0f380f]/20 pb-0.5">
                        <span className="font-black">{f.kind === 'CREDIT' ? 'CR' : 'DR'} ₦{Math.abs(f.amount).toLocaleString()}</span>{' '}
                        · {f.title}
                      </div>
                    ))
                  )}
                </div>
              )}

              {screen === 'SIM_DATA' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5 flex justify-between">
                    <span>SIM: {carrierName}</span>
                    <span>{formatMbCompact(mobileDataMb)}</span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {(['NTM', 'YTEL', 'CLO', '8MOBILE'] as MobileCarrierId[]).map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => {
                          if (cid === mobileCarrierId || !onSwitchMobileCarrier) return;
                          const r = onSwitchMobileCarrier(cid, false);
                          showToast(r.ok ? `Switched to ${cid}` : r.error || 'Failed');
                        }}
                        className={`px-1 py-0.5 text-[8.5px] font-black rounded border border-[#0f380f]/40 cursor-pointer ${
                          cid === mobileCarrierId ? 'bg-[#0f380f] text-[#9bbc0f]' : ''
                        }`}
                      >
                        {MOBILE_CARRIERS[cid].name}
                      </button>
                    ))}
                  </div>
                  {DATA_BUNDLES.map((b, idx) => {
                    const price = getCarrierBundlePrice(b, mobileCarrierId);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setListIdx(idx);
                          if (!onBuyMobileDataBundle) return;
                          const r = onBuyMobileDataBundle(b.id, (gameState.bankBalanceNaira ?? 0) >= price);
                          showToast(r.ok ? `+${b.mb}MB added!` : r.error || 'Low funds');
                        }}
                        className={`w-full text-left px-1.5 py-0.5 rounded text-[9.5px] flex justify-between font-bold cursor-pointer ${
                          idx === listIdx ? 'bg-[#0f380f] text-[#9bbc0f]' : ''
                        }`}
                      >
                        <span>{b.label}</span>
                        <span>₦{price.toLocaleString()}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {screen === 'SNAKE' && (
                <div className="h-full flex flex-col items-center justify-between">
                  <div className="w-full flex justify-between text-[9.5px] font-black">
                    <span>SNAKE II</span>
                    <span>SCORE: {snakeScore}</span>
                  </div>
                  <div
                    className="grid border border-[#0f380f] bg-[#8bac0f]/50"
                    style={{
                      gridTemplateColumns: `repeat(${SNAKE_COLS}, 10px)`,
                      gridTemplateRows: `repeat(${SNAKE_ROWS}, 10px)`,
                    }}
                  >
                    {Array.from({ length: SNAKE_ROWS * SNAKE_COLS }, (_, i) => {
                      const x = i % SNAKE_COLS;
                      const y = Math.floor(i / SNAKE_COLS);
                      const isSnake = snake.some((s) => s.x === x && s.y === y);
                      const isFood = food.x === x && food.y === y;
                      return (
                        <div
                          key={i}
                          className={
                            isSnake ? 'bg-[#0f380f]' : isFood ? 'bg-[#0f380f] rounded-full scale-75' : ''
                          }
                        />
                      );
                    })}
                  </div>
                  <div className="text-[9px] font-bold">
                    {snakeOver ? 'GAME OVER! Press OK to restart' : 'Use D-Pad or 2/4/6/8'}
                  </div>
                </div>
              )}

              {screen === 'UPGRADE' && (
                <div className="space-y-1.5">
                  <div className="text-[9.5px] font-black uppercase border-b border-[#0f380f]/25 pb-0.5">
                    SMARTPHONE UPGRADE
                  </div>
                  <div className="text-[9.5px] leading-snug">
                    Bonkia 3310 is a 2G button phone (Calls, SMS, USSD, Snake). No OutDrive, WhatsPap, NaijaVest, NT5, Ramazon, or MJI Drone.
                  </div>
                  <div className="p-1.5 rounded border border-[#0f380f]/40 bg-[#8bac0f]/60 text-[9px] font-bold leading-snug">
                    📍 Visit Computer Village (Otigba St, Ikeja) to buy EyeFon 15 (₦400,000)!
                  </div>
                </div>
              )}
                </>
              )}
            </div>

            {/* LCD Bottom Soft-Key Labels */}
            <div className="px-2 py-0.5 border-t border-[#0f380f]/25 bg-[#8bac0f]/55 flex items-center justify-between text-[10px] font-black">
              <span>{screen === 'HOME' ? 'Menu' : screen === 'SNAKE' && snakeOver ? 'Retry' : 'Select'}</span>
              <span>{screen === 'HOME' ? 'Exit' : screen === 'DIALER' && dialInput ? 'Clear' : 'Back'}</span>
            </div>
          </div>
        </div>

        {/* PHYSICAL KEYPAD */}
        <div className="w-full mt-3 space-y-2">
          {/* Soft keys + D-pad + Call/End */}
          <div className="grid grid-cols-3 gap-2 items-center">
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={handleSelect}
                className="h-7 rounded-lg bg-slate-700 hover:bg-slate-600 active:translate-y-0.5 border border-slate-500 text-sky-300 text-[10px] font-black shadow cursor-pointer"
              >
                ──
              </button>
              <button
                type="button"
                onClick={() => (screen === 'DIALER' ? runUssdOrCall(dialInput) : setScreen('DIALER'))}
                className="h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 active:translate-y-0.5 border border-emerald-400 text-white text-xs font-black shadow cursor-pointer"
              >
                📞
              </button>
            </div>

            {/* 4-Way D-Pad + OK */}
            <div className="relative w-24 h-20 mx-auto rounded-2xl bg-slate-800 border-2 border-slate-600 shadow-inner flex items-center justify-center">
              <button
                type="button"
                onClick={() => handleDpad('UP')}
                className="absolute top-0.5 left-1/2 -translate-x-1/2 w-8 h-5 text-[10px] text-slate-200 hover:text-white cursor-pointer"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => handleDpad('DOWN')}
                className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-8 h-5 text-[10px] text-slate-200 hover:text-white cursor-pointer"
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => handleDpad('LEFT')}
                className="absolute left-0.5 top-1/2 -translate-y-1/2 w-5 h-8 text-[10px] text-slate-200 hover:text-white cursor-pointer"
              >
                ◄
              </button>
              <button
                type="button"
                onClick={() => handleDpad('RIGHT')}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 w-5 h-8 text-[10px] text-slate-200 hover:text-white cursor-pointer"
              >
                ►
              </button>
              <button
                type="button"
                onClick={handleSelect}
                className="w-9 h-9 rounded-xl bg-slate-600 hover:bg-slate-500 active:scale-95 border border-slate-400 text-[10px] font-black text-white shadow cursor-pointer"
              >
                OK
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={handleBack}
                className="h-7 rounded-lg bg-slate-700 hover:bg-slate-600 active:translate-y-0.5 border border-slate-500 text-amber-300 text-[10px] font-black shadow cursor-pointer"
              >
                ──
              </button>
              <button
                type="button"
                onClick={() => (screen === 'HOME' ? onClose() : setScreen('HOME'))}
                className="h-8 rounded-lg bg-rose-700 hover:bg-rose-600 active:translate-y-0.5 border border-rose-400 text-white text-xs font-black shadow cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Classic 3x4 Numeric Keypad */}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[
              { k: '1', sub: 'oo' },
              { k: '2', sub: 'abc' },
              { k: '3', sub: 'def' },
              { k: '4', sub: 'ghi' },
              { k: '5', sub: 'jkl' },
              { k: '6', sub: 'mno' },
              { k: '7', sub: 'pqrs' },
              { k: '8', sub: 'tuv' },
              { k: '9', sub: 'wxyz' },
              { k: '*', sub: '+' },
              { k: '0', sub: '␣' },
              { k: '#', sub: '⇧' },
            ].map((btn) => (
              <button
                key={btn.k}
                type="button"
                onClick={() => handleDigitPress(btn.k)}
                className="h-9 rounded-xl bg-slate-800/95 hover:bg-slate-700 active:translate-y-0.5 border border-slate-600/80 shadow flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="text-sm font-black text-white">{btn.k}</span>
                <span className="text-[8.5px] font-bold text-slate-400 uppercase">{btn.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
