import React, { useState, useEffect, useRef } from 'react';
import { Fuel, X, Droplets, CheckCircle2, AlertCircle, ChevronRight, ShoppingBag } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { JerrycanSlot } from '../types/game';
import {
  BASE_FUEL_PRICE_PER_LITER,
  JERRYCAN_CAPACITY_LITERS,
  JERRYCAN_EMPTY_STATION_PRICE,
} from '../game/config';

const LITERS_PER_GALLON = 3.78541;

interface GasStationServiceModalProps {
  station: {
    id: string;
    name: string;
    brand: string;
    pricePerLiter?: number;
  };
  currentFuel: number; // 0 - 100%
  tankCapacityLiters?: number;
  vehicleName?: string;
  walletNaira: number;
  jerrycans?: JerrycanSlot[];
  isOpen: boolean;
  onClose: () => void;
  onRefuelSuccess: (litersAdded: number, costNaira: number) => void;
  onBuyEmptyJerrycan?: () => void;
  onFillJerrycan?: (jerrycanId: string, litersToAdd: number, costNaira: number) => void;
}

export const GasStationServiceModal: React.FC<GasStationServiceModalProps> = ({
  station,
  currentFuel,
  tankCapacityLiters = 50,
  vehicleName = 'Danfo Bus',
  walletNaira,
  jerrycans = [],
  isOpen,
  onClose,
  onRefuelSuccess,
  onBuyEmptyJerrycan,
  onFillJerrycan,
}) => {
  const pricePerLiter = station.pricePerLiter || BASE_FUEL_PRICE_PER_LITER;
  const isScarcitySurge = pricePerLiter > 1200;
  const maxTankCapacityLiters = Math.max(10, tankCapacityLiters);
  const currentLitersInTank = (Math.max(0, Math.min(100, currentFuel)) / 100) * maxTankCapacityLiters;
  const maxLitersCanAdd = Math.max(0, Number((maxTankCapacityLiters - currentLitersInTank).toFixed(2)));
  const maxGallonsCapacity = maxTankCapacityLiters / LITERS_PER_GALLON;
  const currentGallonsInTank = currentLitersInTank / LITERS_PER_GALLON;
  const maxGallonsCanAdd = maxLitersCanAdd / LITERS_PER_GALLON;

  const [selectedLiters, setSelectedLiters] = useState<number>(Math.min(10, maxLitersCanAdd));
  const [nairaInput, setNairaInput] = useState<string>(String(Math.round(Math.min(10, maxLitersCanAdd) * pricePerLiter)));
  const [litersInput, setLitersInput] = useState<string>(String(Number(Math.min(10, maxLitersCanAdd).toFixed(1))));
  const [isAutoFullMarked, setIsAutoFullMarked] = useState<boolean>(false);
  const [isDispensing, setIsDispensing] = useState<boolean>(false);
  const [liveMeterLiters, setLiveMeterLiters] = useState<number>(0);
  const [liveMeterNaira, setLiveMeterNaira] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [completedStats, setCompletedStats] = useState<{ liters: number; cost: number } | null>(null);
  const dispenseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen && dispenseTimerRef.current !== null) {
      window.clearInterval(dispenseTimerRef.current);
      dispenseTimerRef.current = null;
    }
    if (isOpen) {
      const initialLiters = Math.min(maxLitersCanAdd, Math.max(1, Math.min(10, maxLitersCanAdd)));
      const cleanLiters = Number(initialLiters.toFixed(2));
      setSelectedLiters(cleanLiters);
      setLitersInput(String(Number(cleanLiters.toFixed(1))));
      setNairaInput(String(Math.round(cleanLiters * pricePerLiter)));
      setIsAutoFullMarked(cleanLiters >= maxLitersCanAdd - 0.05 && maxLitersCanAdd > 0);
      setIsDispensing(false);
      setLiveMeterLiters(0);
      setLiveMeterNaira(0);
      setIsCompleted(false);
      setCompletedStats(null);
    }
  }, [isOpen, maxLitersCanAdd, pricePerLiter]);

  useEffect(() => {
    return () => {
      if (dispenseTimerRef.current !== null) {
        window.clearInterval(dispenseTimerRef.current);
        dispenseTimerRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const totalCost = Math.round(selectedLiters * pricePerLiter);
  const selectedGallons = selectedLiters / LITERS_PER_GALLON;
  const canAfford = walletNaira >= totalCost;
  const isTankAlreadyFull = currentFuel >= 99.5 || maxLitersCanAdd <= 0.05;

  const syncAmountByLiters = (rawLiters: number, autoFull: boolean = false) => {
    const clamped = Math.max(0, Math.min(maxLitersCanAdd, rawLiters));
    const rounded = Number(clamped.toFixed(2));
    setSelectedLiters(rounded);
    setLitersInput(rounded > 0 ? String(Number(rounded.toFixed(2))) : '0');
    setNairaInput(String(Math.round(rounded * pricePerLiter)));
    setIsAutoFullMarked(autoFull || (maxLitersCanAdd > 0 && Math.abs(rounded - maxLitersCanAdd) < 0.05));
  };

  const handleLitersInputChange = (val: string) => {
    setLitersInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) {
      const clamped = Math.max(0, Math.min(maxLitersCanAdd, parsed));
      const rounded = Number(clamped.toFixed(2));
      setSelectedLiters(rounded);
      setNairaInput(String(Math.round(rounded * pricePerLiter)));
      setIsAutoFullMarked(maxLitersCanAdd > 0 && Math.abs(rounded - maxLitersCanAdd) < 0.05);
    }
  };

  const handleNairaInputChange = (val: string) => {
    setNairaInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) {
      const rawLiters = Math.max(0, parsed) / pricePerLiter;
      const clamped = Math.min(maxLitersCanAdd, rawLiters);
      const rounded = Number(clamped.toFixed(2));
      setSelectedLiters(rounded);
      setLitersInput(String(Number(rounded.toFixed(2))));
      setIsAutoFullMarked(maxLitersCanAdd > 0 && Math.abs(rounded - maxLitersCanAdd) < 0.05);
    }
  };

  const handleAutoMarkFullTank = () => {
    if (maxLitersCanAdd <= 0.05) return;
    syncAmountByLiters(maxLitersCanAdd, true);
    soundEngine.playHorn(false);
  };

  const handleDispense = () => {
    if (selectedLiters <= 0 || !canAfford || isTankAlreadyFull || isDispensing) return;

    setIsDispensing(true);
    setLiveMeterLiters(0);
    setLiveMeterNaira(0);
    soundEngine.playCoin();

    const finalLiters = Number(selectedLiters.toFixed(2));
    const finalCost = Math.round(finalLiters * pricePerLiter);
    const totalSteps = 12;
    let step = 0;

    if (dispenseTimerRef.current !== null) {
      window.clearInterval(dispenseTimerRef.current);
    }
    dispenseTimerRef.current = window.setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / totalSteps);
      setLiveMeterLiters(Number((finalLiters * ratio).toFixed(2)));
      setLiveMeterNaira(Math.round(finalCost * ratio));
      if (step >= totalSteps) {
        if (dispenseTimerRef.current !== null) {
          window.clearInterval(dispenseTimerRef.current);
          dispenseTimerRef.current = null;
        }
        soundEngine.playCoin();
        setIsDispensing(false);
        setIsCompleted(true);
        setCompletedStats({ liters: finalLiters, cost: finalCost });
        onRefuelSuccess(finalLiters, finalCost);
      }
    }, 95);
  };

  const brandColor =
    station.brand === 'SHPELL'
      ? 'border-yellow-400 text-yellow-300 bg-red-600/25'
      : station.brand === 'TOTAL'
      ? 'border-rose-500 text-rose-400 bg-rose-500/10'
      : station.brand === 'CONOIL'
      ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
      : 'border-sky-500 text-sky-400 bg-sky-500/10';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 pointer-events-auto">
      <div className="relative w-full max-w-md bg-stone-950 border-2 border-amber-500/80 rounded-2xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.95)] flex flex-col text-stone-100 font-sans max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl shadow-inner">
              ⛽
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black font-['Bungee'] text-amber-400 truncate max-w-[230px]">
                {station.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${brandColor} font-black`}>
                  {station.brand} ATTENDANT
                </span>
                <span className={`text-[10px] font-mono font-bold ${isScarcitySurge ? 'text-rose-400' : 'text-emerald-400'}`}>
                  ₦{pricePerLiter.toLocaleString()}/L · ₦{Math.round(pricePerLiter * LITERS_PER_GALLON).toLocaleString()}/gal
                </span>
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isScarcitySurge ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-stone-900 text-stone-300 border border-stone-700'}`}>
                  {isScarcitySurge ? 'SCARCITY SURGE' : 'LIVE RATE'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-800/80 hover:bg-stone-700 active:scale-95 text-stone-300 flex items-center justify-center border border-stone-700 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Attendant Speech Bubble */}
        <div className="my-3 p-3 bg-stone-900/90 border border-stone-800 rounded-xl flex items-start gap-3">
          <span className="text-2xl shrink-0">👨🏾‍💼</span>
          <div className="text-xs">
            <span className="font-bold text-amber-300 font-mono">Aminu (Pump Attendant):</span>
            <p className="text-stone-300 text-[11px] mt-0.5 leading-snug">
              {isCompleted
                ? '“Oga, tank don full well! Receipt dey inside your hand. Safe journey on Lagos expressway!”'
                : isTankAlreadyFull
                ? '“Oga driver! Your gallon tank dey 100% full already — no space to pump more!”'
                : `“Welcome oga! Your ${vehicleName} tank holds ${maxGallonsCapacity.toFixed(1)} gal (${maxTankCapacityLiters}L). Tell me any Naira or liter amount, or tap Auto-Mark Full Tank!”`}
            </p>
          </div>
        </div>

        {/* Live Fuel Tank Gauge (Gallons & Liters) */}
        <div className="p-3 bg-stone-900/60 border border-stone-800/80 rounded-xl flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold gap-2">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-amber-400" />
              TANK ({maxGallonsCapacity.toFixed(1)} GAL / {maxTankCapacityLiters}L)
            </span>
            <span className={currentFuel < 20 ? 'text-rose-400 font-black tabular-nums' : 'text-emerald-400 font-black tabular-nums'}>
              {currentFuel.toFixed(0)}% · {currentGallonsInTank.toFixed(1)}/{maxGallonsCapacity.toFixed(1)} gal
            </span>
          </div>
          <div className="w-full h-3.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                currentFuel < 20
                  ? 'bg-rose-500'
                  : currentFuel < 60
                  ? 'bg-amber-400'
                  : 'bg-gradient-to-r from-amber-400 to-emerald-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(currentFuel > 0 ? 4 : 0, currentFuel))}%` }}
            />
          </div>
        </div>

        {!isCompleted ? (
          <>
            {/* Auto-Mark Full Tank Banner Button */}
            <div className="mt-3">
              <button
                type="button"
                disabled={isTankAlreadyFull}
                onClick={handleAutoMarkFullTank}
                className={`w-full py-2.5 px-3 rounded-xl border-2 text-xs font-mono font-black flex items-center justify-between transition cursor-pointer ${
                  isTankAlreadyFull
                    ? 'bg-stone-900 border-stone-800 text-stone-500 cursor-not-allowed'
                    : isAutoFullMarked
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow'
                    : 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-400 text-amber-300'
                }`}
              >
                <span>🎯 AUTO-MARK FULL TANK ({maxGallonsCanAdd.toFixed(2)} gal / {maxLitersCanAdd.toFixed(1)}L needed)</span>
                <span className="text-amber-200 shrink-0">₦{Math.round(maxLitersCanAdd * pricePerLiter).toLocaleString()}</span>
              </button>
            </div>

            {/* Custom Naira OR Liters Amount Inputs */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-2.5">
                <label className="text-[10px] font-mono text-stone-400 font-bold uppercase block mb-1">
                  Tell Attendant (Naira ₦)
                </label>
                <input
                  type="number"
                  min={0}
                  max={Math.round(maxLitersCanAdd * pricePerLiter)}
                  step={100}
                  disabled={isTankAlreadyFull}
                  value={nairaInput}
                  onChange={(e) => handleNairaInputChange(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-sm font-mono font-black text-amber-300 focus:outline-none tabular-nums"
                  placeholder="Any amount ₦"
                />
              </div>

              <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-2.5">
                <label className="text-[10px] font-mono text-stone-400 font-bold uppercase block mb-1">
                  Or Enter Liters (Max {maxLitersCanAdd.toFixed(1)}L)
                </label>
                <input
                  type="number"
                  min={0}
                  max={maxLitersCanAdd}
                  step={0.5}
                  disabled={isTankAlreadyFull}
                  value={litersInput}
                  onChange={(e) => handleLitersInputChange(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-sm font-mono font-black text-emerald-300 focus:outline-none tabular-nums"
                  placeholder="Liters"
                />
              </div>
            </div>

            {/* Live Ticking Pump Meter Counter */}
            {isDispensing && (
              <div className="mt-3 p-3 rounded-xl bg-black border-2 border-emerald-500/70 grid grid-cols-2 gap-3 font-mono">
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase">Sale (Naira)</div>
                  <div className="text-xl font-black text-emerald-300 tabular-nums">
                    ₦{liveMeterNaira.toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-amber-400 uppercase">Litres Pumped</div>
                  <div className="text-xl font-black text-amber-300 tabular-nums">
                    {liveMeterLiters.toFixed(2)} L
                  </div>
                </div>
              </div>
            )}

            {/* Quick Presets (Fluctuating Lagos Fuel Presets) */}
            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
              {[
                { label: '₦2,000', liters: 2000 / pricePerLiter },
                { label: '₦5,000', liters: 5000 / pricePerLiter },
                { label: '₦10,000', liters: 10000 / pricePerLiter },
                { label: '1/2 Tank', liters: maxTankCapacityLiters * 0.5 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isTankAlreadyFull || isDispensing}
                  onClick={() => syncAmountByLiters(preset.liters)}
                  className="py-1.5 px-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] font-mono font-bold text-stone-200 cursor-pointer disabled:opacity-40"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Fine Slider */}
            <div className="mt-2.5 flex items-center gap-3 bg-stone-900/80 p-2.5 rounded-xl border border-stone-800">
              <span className="text-[10px] font-mono text-stone-400 shrink-0">Meter:</span>
              <input
                type="range"
                min="0"
                max={Math.max(0.5, maxLitersCanAdd)}
                step="0.5"
                value={selectedLiters}
                onChange={(e) => syncAmountByLiters(Number(e.target.value))}
                disabled={isTankAlreadyFull || isDispensing}
                className="w-full accent-amber-400 h-1.5 bg-stone-800 rounded-lg cursor-pointer"
              />
              <span className="text-[11px] font-mono font-black text-amber-300 shrink-0 tabular-nums">
                {selectedGallons.toFixed(2)} gal ({selectedLiters.toFixed(1)}L)
              </span>
            </div>

            {/* Cost & Wallet Breakdown */}
            <div className="mt-3 p-3 bg-stone-900/90 border border-stone-800 rounded-xl flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[10px] text-stone-400 block">TOTAL TO PAY</span>
                <span className="text-base font-black text-amber-400 tabular-nums">
                  ₦{totalCost.toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-stone-400 block">YOUR WALLET CASH</span>
                <span className={`text-sm font-black tabular-nums ${canAfford ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ₦{walletNaira.toLocaleString()}
                </span>
              </div>
            </div>

            {!canAfford && (
              <div className="mt-2 text-[10px] font-mono text-rose-400 flex items-center gap-1.5 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Insufficient cash in wallet! Need ₦{(totalCost - walletNaira).toLocaleString()} more.</span>
              </div>
            )}

            {/* Dispense Action Button */}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDispense}
                disabled={!canAfford || selectedLiters <= 0 || isTankAlreadyFull || isDispensing}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 font-black text-xs font-['Bungee'] rounded-xl shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {isDispensing ? (
                  <>
                    <Fuel className="w-4 h-4 animate-spin text-stone-950" />
                    <span>PUMPING FUEL ({liveMeterLiters.toFixed(1)}L)...</span>
                  </>
                ) : isTankAlreadyFull ? (
                  <span>TANK ALREADY FULL</span>
                ) : (
                  <>
                    <Fuel className="w-4 h-4" />
                    <span>PAY ₦{totalCost.toLocaleString()} &amp; PUMP {selectedLiters.toFixed(1)}L</span>
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/60 rounded-xl flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-black text-emerald-300 font-['Bungee']">
                  REFUELING COMPLETE!
                </div>
                <div className="text-[11px] font-mono text-stone-300 mt-0.5">
                  Added +{( (completedStats?.liters || 0) / LITERS_PER_GALLON ).toFixed(2)} gal ({completedStats?.liters}L) for ₦{completedStats?.cost.toLocaleString()}.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-black text-xs font-['Bungee'] rounded-xl shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>RETURN TO VEHICLE</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Fuel Mart Convenience Shop: Spare Jerrycan Purchase & Pump Refill */}
        {(onBuyEmptyJerrycan || onFillJerrycan) && (
          <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-black text-amber-300">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>FUEL MART · TRUNK JERRYCANS ({jerrycans.length}/2)</span>
              </div>
              <span className="text-[10px] font-mono text-stone-400">Emergency reserve</span>
            </div>

            {jerrycans.map((jc) => {
              const neededL = Math.max(0, Number((jc.capacityLiters - jc.filledLiters).toFixed(1)));
              const fillCost = Math.round(neededL * pricePerLiter);
              return (
                <div
                  key={jc.id}
                  className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{jc.label}</div>
                    <div className="text-[10px] font-mono text-stone-400">
                      {jc.filledLiters.toFixed(1)} / {jc.capacityLiters}L filled
                    </div>
                  </div>
                  {neededL > 0.1 && onFillJerrycan ? (
                    <button
                      type="button"
                      disabled={walletNaira < fillCost}
                      onClick={() => onFillJerrycan(jc.id, neededL, fillCost)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-mono cursor-pointer shrink-0"
                    >
                      Fill +{neededL}L (₦{fillCost.toLocaleString()})
                    </button>
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-emerald-400">FULL</span>
                  )}
                </div>
              );
            })}

            {jerrycans.length < 2 && onBuyEmptyJerrycan && (
              <button
                type="button"
                disabled={walletNaira < JERRYCAN_EMPTY_STATION_PRICE}
                onClick={onBuyEmptyJerrycan}
                className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-amber-400/50 text-amber-300 font-bold text-xs flex items-center justify-between cursor-pointer"
              >
                <span>🛢️ Buy Empty {JERRYCAN_CAPACITY_LITERS}L Jerrycan</span>
                <span className="font-mono font-black">₦{JERRYCAN_EMPTY_STATION_PRICE.toLocaleString()}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
