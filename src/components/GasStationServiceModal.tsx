import React, { useState, useEffect, useRef } from 'react';
import {
  Fuel,
  X,
  Droplets,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ShoppingBag,
  Zap,
  Sun,
  BatteryCharging,
  Flame,
  Sparkles,
  ShoppingCart,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { JerrycanSlot } from '../types/game';
import {
  BASE_FUEL_PRICE_PER_LITER,
  BOKUAA_CATALOG,
  JERRYCAN_CAPACITY_LITERS,
  JERRYCAN_EMPTY_STATION_PRICE,
  PORTABLE_SOLAR_GEN_PRICE,
} from '../game/config';
import { LITERS_PER_GALLON } from '../game/dealershipData';

const EV_GRID_PRICE_PER_KWH = 180;
const CAR_WASH_PRICE_NAIRA = 3500;
const LPG_6KG_PRICE_NAIRA = 4800;
const LPG_12_5KG_PRICE_NAIRA = 9800;
const LPG_CYLINDER_6KG_PRICE = 14500;
const LPG_CYLINDER_12_5KG_PRICE = 24000;

interface GasStationServiceModalProps {
  station: {
    id: string;
    name: string;
    brand: string;
    pricePerLiter?: number;
    hasGasRefill?: boolean;
    hasSupermarket?: boolean;
    hasCarWash?: boolean;
  };
  currentFuel: number; // 0 - 100% (or battery % for EVs)
  tankCapacityLiters?: number; // liters or kWh for EVs
  vehicleName?: string;
  walletNaira: number;
  bankBalanceNaira?: number;
  jerrycans?: JerrycanSlot[];
  isElectric?: boolean;
  hasSolarPackage?: boolean;
  hasPortableSolarGen?: boolean;
  onBuyPortableSolarGen?: () => boolean;
  washShinePercent?: number;
  onWashVehicle?: (costNaira: number) => boolean;
  hasGasCylinder?: boolean;
  onBuyGasCylinder?: (kgAmount: number, costNaira: number) => boolean;
  onRefillCookingGas?: (kgAmount: number, costNaira: number) => boolean;
  onBuyStationGrocery?: (item: (typeof BOKUAA_CATALOG)[number], eatNow: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
  onRefuelSuccess: (litersAdded: number, costNaira: number) => void;
  onBuyEmptyJerrycan?: () => void;
  onFillJerrycan?: (jerrycanId: string, litersToAdd: number, costNaira: number) => void;
  isStoryFuelMission?: boolean;
}

export const GasStationServiceModal: React.FC<GasStationServiceModalProps> = ({
  station,
  currentFuel,
  tankCapacityLiters = 50,
  vehicleName = 'Danfo Bus',
  walletNaira,
  bankBalanceNaira = 0,
  jerrycans = [],
  isElectric = false,
  hasSolarPackage = false,
  hasPortableSolarGen = false,
  onBuyPortableSolarGen,
  washShinePercent = 100,
  onWashVehicle,
  hasGasCylinder = false,
  onBuyGasCylinder,
  onRefillCookingGas,
  onBuyStationGrocery,
  isOpen,
  onClose,
  onRefuelSuccess,
  onBuyEmptyJerrycan,
  onFillJerrycan,
  isStoryFuelMission = false,
}) => {
  const pricePerLiter = isElectric ? EV_GRID_PRICE_PER_KWH : (station.pricePerLiter || BASE_FUEL_PRICE_PER_LITER);
  const ownsSolarCharger = hasSolarPackage || hasPortableSolarGen;
  const [jerrycanNotice, setJerrycanNotice] = useState<string>('');
  const effectiveEvRate = ownsSolarCharger ? 0 : pricePerLiter;
  const isScarcitySurge = !isElectric && pricePerLiter > 1200;
  const maxTankCapacityLiters = Math.max(10, tankCapacityLiters);
  const currentLitersInTank = (Math.max(0, Math.min(100, currentFuel)) / 100) * maxTankCapacityLiters;
  const maxLitersCanAdd = Math.max(0, Number((maxTankCapacityLiters - currentLitersInTank).toFixed(2)));
  const maxGallonsCapacity = maxTankCapacityLiters / LITERS_PER_GALLON;
  const currentGallonsInTank = currentLitersInTank / LITERS_PER_GALLON;
  const maxGallonsCanAdd = maxLitersCanAdd / LITERS_PER_GALLON;

  const [selectedLiters, setSelectedLiters] = useState<number>(Math.min(isElectric ? maxLitersCanAdd : 10, maxLitersCanAdd));
  const [nairaInput, setNairaInput] = useState<string>(String(Math.round(Math.min(10, maxLitersCanAdd) * (isElectric ? effectiveEvRate : pricePerLiter))));
  const [litersInput, setLitersInput] = useState<string>(String(Number(Math.min(10, maxLitersCanAdd).toFixed(1))));
  const [isAutoFullMarked, setIsAutoFullMarked] = useState<boolean>(false);
  const [isDispensing, setIsDispensing] = useState<boolean>(false);
  const [liveMeterLiters, setLiveMeterLiters] = useState<number>(0);
  const [liveMeterNaira, setLiveMeterNaira] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [completedStats, setCompletedStats] = useState<{ liters: number; cost: number } | null>(null);
  const [gasRefillFeedback, setGasRefillFeedback] = useState<string | null>(null);
  const [carWashDoneFeedback, setCarWashDoneFeedback] = useState<boolean>(false);
  const dispenseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen && dispenseTimerRef.current !== null) {
      window.clearInterval(dispenseTimerRef.current);
      dispenseTimerRef.current = null;
    }
    if (isOpen) {
      const rateNow = isElectric ? (ownsSolarCharger ? 0 : EV_GRID_PRICE_PER_KWH) : pricePerLiter;
      const initialLiters = isElectric
        ? maxLitersCanAdd
        : Math.min(maxLitersCanAdd, Math.max(1, Math.min(10, maxLitersCanAdd)));
      const cleanLiters = Number(initialLiters.toFixed(2));
      setSelectedLiters(cleanLiters);
      setLitersInput(String(Number(cleanLiters.toFixed(1))));
      setNairaInput(String(Math.round(cleanLiters * rateNow)));
      setIsAutoFullMarked(cleanLiters >= maxLitersCanAdd - 0.05 && maxLitersCanAdd > 0);
      setIsDispensing(false);
      setLiveMeterLiters(0);
      setLiveMeterNaira(0);
      setIsCompleted(false);
      setCompletedStats(null);
      setGasRefillFeedback(null);
      setCarWashDoneFeedback(false);
    }
  }, [isOpen, maxLitersCanAdd, pricePerLiter, isElectric, ownsSolarCharger]);

  useEffect(() => {
    return () => {
      if (dispenseTimerRef.current !== null) {
        window.clearInterval(dispenseTimerRef.current);
        dispenseTimerRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const activeUnitPrice = isElectric ? effectiveEvRate : pricePerLiter;
  const totalCost = Math.round(selectedLiters * activeUnitPrice);
  const selectedGallons = selectedLiters / LITERS_PER_GALLON;
  const totalAvailableFunds = (walletNaira || 0) + (bankBalanceNaira || 0);
  const canAfford = totalAvailableFunds >= totalCost;
  const isTankAlreadyFull = currentFuel >= 99.5 || maxLitersCanAdd <= 0.05;

  const syncAmountByLiters = (rawLiters: number, autoFull: boolean = false) => {
    const clamped = Math.max(0, Math.min(maxLitersCanAdd, rawLiters));
    const rounded = Number(clamped.toFixed(2));
    setSelectedLiters(rounded);
    setLitersInput(rounded > 0 ? String(Number(rounded.toFixed(2))) : '0');
    setNairaInput(String(Math.round(rounded * activeUnitPrice)));
    setIsAutoFullMarked(autoFull || (maxLitersCanAdd > 0 && Math.abs(rounded - maxLitersCanAdd) < 0.05));
  };

  const handleLitersInputChange = (val: string) => {
    setLitersInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) {
      const clamped = Math.max(0, Math.min(maxLitersCanAdd, parsed));
      const rounded = Number(clamped.toFixed(2));
      setSelectedLiters(rounded);
      setNairaInput(String(Math.round(rounded * activeUnitPrice)));
      setIsAutoFullMarked(maxLitersCanAdd > 0 && Math.abs(rounded - maxLitersCanAdd) < 0.05);
    }
  };

  const handleNairaInputChange = (val: string) => {
    setNairaInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && activeUnitPrice > 0) {
      const rawLiters = Math.max(0, parsed) / activeUnitPrice;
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
    const finalCost = Math.round(finalLiters * activeUnitPrice);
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

  const brandColor = isElectric
    ? 'border-cyan-400 text-cyan-300 bg-cyan-600/20'
    : station.brand === 'SHPELL'
    ? 'border-yellow-400 text-yellow-300 bg-red-600/25'
    : station.brand === 'TOTAL'
    ? 'border-rose-500 text-rose-400 bg-rose-500/10'
    : station.brand === 'KONOIL'
    ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
    : 'border-sky-500 text-sky-400 bg-sky-500/10';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 pointer-events-auto">
      <div className={`relative w-full max-w-md bg-stone-950 border-2 ${isElectric ? 'border-cyan-400/80' : 'border-amber-500/80'} rounded-2xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.95)] flex flex-col text-stone-100 font-sans max-h-[92vh] overflow-y-auto`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl ${isElectric ? 'bg-cyan-500/20 border-cyan-400/40' : 'bg-amber-500/20 border-amber-400/40'} border flex items-center justify-center text-2xl shadow-inner`}>
              {isElectric ? '⚡' : '⛽'}
            </div>
            <div>
              <h3 className={`text-sm sm:text-base font-black font-['Bungee'] ${isElectric ? 'text-cyan-300' : 'text-amber-400'} truncate max-w-[230px]`}>
                {isElectric ? `${station.brand} EV SOLAR BAY` : station.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${brandColor} font-black`}>
                  {isElectric ? 'EV SOLAR GEN TECH' : `${station.brand} ATTENDANT`}
                </span>
                {isElectric ? (
                  <span className={`text-[10px] font-mono font-bold ${ownsSolarCharger ? 'text-emerald-400' : 'text-cyan-300'}`}>
                    {ownsSolarCharger ? '☀️ FREE SOLAR GEN ACTIVE' : `₦${EV_GRID_PRICE_PER_KWH}/kWh Grid`}
                  </span>
                ) : (
                  <>
                    <span className={`text-[10px] font-mono font-bold ${isScarcitySurge ? 'text-rose-400' : 'text-emerald-400'}`}>
                      ₦{pricePerLiter.toLocaleString()}/L · ₦{Math.round(pricePerLiter * LITERS_PER_GALLON).toLocaleString()}/gal
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isScarcitySurge ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-stone-900 text-stone-300 border border-stone-700'}`}>
                      {isScarcitySurge ? 'SCARCITY SURGE' : 'LIVE RATE'}
                    </span>
                  </>
                )}
                {station.hasGasRefill && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40 font-bold">
                    🔥 LPG GAS
                  </span>
                )}
                {station.hasSupermarket && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                    🛒 SUPERMARKET
                  </span>
                )}
                {station.hasCarWash && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 font-bold">
                    🚿 CAR WASH
                  </span>
                )}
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

        {/* Story Mission Day-1 Fuel Prompt */}
        {isStoryFuelMission && !isCompleted && (
          <div className="mt-3 p-2.5 rounded-xl bg-amber-500/15 border-2 border-amber-400/70">
            <div className="text-[11px] font-['Bungee'] text-amber-300">
              ⛽ STORY MISSION · REFUEL YOUR 44% KEKE TANK
            </div>
            <p className="text-[11px] text-amber-100/90 mt-0.5 leading-snug">
              Chinedu sent ₦10,000! Pump petrol into your Keke tank below to unlock the route to your Mushin Safehouse (380m).
            </p>
          </div>
        )}

        {/* Attendant Speech Bubble */}
        <div className="my-3 p-3 bg-stone-900/90 border border-stone-800 rounded-xl flex items-start gap-3">
          <span className="text-2xl shrink-0">{isElectric ? '🔋' : '👨🏾‍💼'}</span>
          <div className="text-xs">
            <span className={`font-bold font-mono ${isElectric ? 'text-cyan-300' : 'text-amber-300'}`}>
              {isElectric ? 'Chidi (EV Solar Bay Engineer):' : 'Aminu (Pump Attendant):'}
            </span>
            <p className="text-stone-300 text-[11px] mt-0.5 leading-snug">
              {isElectric
                ? isCompleted
                  ? '“EV battery topped to 100%! Silent zero-emission torque ready for Lagos expressway!”'
                  : isTankAlreadyFull
                  ? '“Boss! Your EV lithium pack is at 100% full charge already!”'
                  : ownsSolarCharger
                  ? `“Solar Gen link verified! Your ${vehicleName} (${maxTankCapacityLiters} kWh pack) charges FREE via Solar Gen here!”`
                  : `“No petrol here o — ${vehicleName} runs pure electric (${maxTankCapacityLiters} kWh pack)! Charge on bay solar-grid at ₦${EV_GRID_PRICE_PER_KWH}/kWh or get a Portable Solar Gen!”`
                : isCompleted
                ? '“Oga, tank don full well! Receipt dey inside your hand. Safe journey on Lagos expressway!”'
                : isTankAlreadyFull
                ? '“Oga driver! Your gallon tank dey 100% full already — no space to pump more!”'
                : `“Welcome oga! Your ${vehicleName} tank holds ${maxGallonsCapacity.toFixed(1)} gal (${maxTankCapacityLiters}L). Tell me any Naira or liter amount, or tap Auto-Mark Full Tank!”`}
            </p>
          </div>
        </div>

        {/* Live Fuel Tank OR EV Battery Gauge */}
        <div className="p-3 bg-stone-900/60 border border-stone-800/80 rounded-xl flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold gap-2">
            <span className="text-stone-400 flex items-center gap-1.5">
              {isElectric ? (
                <>
                  <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
                  <span>BATTERY ({maxTankCapacityLiters} kWh PACK)</span>
                </>
              ) : (
                <>
                  <Droplets className="w-3.5 h-3.5 text-amber-400" />
                  <span>TANK ({maxGallonsCapacity.toFixed(1)} GAL / {maxTankCapacityLiters}L)</span>
                </>
              )}
            </span>
            <span className={currentFuel < 20 ? 'text-rose-400 font-black tabular-nums' : isElectric ? 'text-cyan-300 font-black tabular-nums' : 'text-emerald-400 font-black tabular-nums'}>
              {isElectric
                ? `${currentFuel.toFixed(0)}% · ${currentLitersInTank.toFixed(1)}/${maxTankCapacityLiters} kWh`
                : `${currentFuel.toFixed(0)}% · ${currentGallonsInTank.toFixed(1)}/${maxGallonsCapacity.toFixed(1)} gal`}
            </span>
          </div>
          <div className="w-full h-3.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                currentFuel < 20
                  ? 'bg-rose-500'
                  : isElectric
                  ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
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
            {/* Auto-Mark Full Tank / Charge Banner Button */}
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
                    : isElectric
                    ? 'bg-cyan-400/15 hover:bg-cyan-400/25 border-cyan-400 text-cyan-200'
                    : 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-400 text-amber-300'
                }`}
              >
                <span>
                  {isElectric
                    ? `⚡ TOP UP TO 100% (+${maxLitersCanAdd.toFixed(1)} kWh)`
                    : `🎯 AUTO-MARK FULL TANK (${maxGallonsCanAdd.toFixed(2)} gal / ${maxLitersCanAdd.toFixed(1)}L needed)`}
                </span>
                <span className="text-amber-200 shrink-0">
                  {activeUnitPrice === 0 ? 'FREE ☀️' : `₦${Math.round(maxLitersCanAdd * activeUnitPrice).toLocaleString()}`}
                </span>
              </button>
            </div>

            {/* Custom Naira OR Liters/kWh Amount Inputs */}
            {activeUnitPrice > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-2.5">
                  <label className="text-[10px] font-mono text-stone-400 font-bold uppercase block mb-1">
                    {isElectric ? 'Pay Amount (Naira ₦)' : 'Tell Attendant (Naira ₦)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={Math.round(maxLitersCanAdd * activeUnitPrice)}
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
                    {isElectric ? `Enter kWh (Max ${maxLitersCanAdd.toFixed(1)})` : `Or Enter Liters (Max ${maxLitersCanAdd.toFixed(1)}L)`}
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
                    placeholder={isElectric ? 'kWh' : 'Liters'}
                  />
                </div>
              </div>
            )}

            {/* Live Ticking Meter Counter */}
            {isDispensing && (
              <div className="mt-3 p-3 rounded-xl bg-black border-2 border-emerald-500/70 grid grid-cols-2 gap-3 font-mono">
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase">
                    {isElectric && activeUnitPrice === 0 ? 'Solar Free' : 'Sale (Naira)'}
                  </div>
                  <div className="text-xl font-black text-emerald-300 tabular-nums">
                    ₦{liveMeterNaira.toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-amber-400 uppercase">
                    {isElectric ? 'kWh Charged' : 'Litres Pumped'}
                  </div>
                  <div className="text-xl font-black text-amber-300 tabular-nums">
                    {liveMeterLiters.toFixed(2)} {isElectric ? 'kWh' : 'L'}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Presets */}
            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
              {(isElectric
                ? [
                    { label: '+25%', liters: maxTankCapacityLiters * 0.25 },
                    { label: '+50%', liters: maxTankCapacityLiters * 0.5 },
                    { label: '+75%', liters: maxTankCapacityLiters * 0.75 },
                    { label: 'Full 100%', liters: maxLitersCanAdd },
                  ]
                : [
                    { label: '₦2,000', liters: 2000 / pricePerLiter },
                    { label: '₦5,000', liters: 5000 / pricePerLiter },
                    { label: '₦10,000', liters: 10000 / pricePerLiter },
                    { label: '1/2 Tank', liters: maxTankCapacityLiters * 0.5 },
                  ]
              ).map((preset) => (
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
                {isElectric
                  ? `${selectedLiters.toFixed(1)} kWh`
                  : `${selectedGallons.toFixed(2)} gal (${selectedLiters.toFixed(1)}L)`}
              </span>
            </div>

            {/* Cost & Wallet Breakdown */}
            <div className="mt-3 p-3 bg-stone-900/90 border border-stone-800 rounded-xl flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[10px] text-stone-400 block">TOTAL TO PAY</span>
                <span className="text-base font-black text-amber-400 tabular-nums">
                  {totalCost === 0 && isElectric ? '₦0 (SOLAR GEN)' : `₦${totalCost.toLocaleString()}`}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-stone-400 block">WALLET + POS BANK</span>
                <span className={`text-sm font-black tabular-nums ${canAfford ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ₦{walletNaira.toLocaleString()} {bankBalanceNaira > 0 ? `(+₦${bankBalanceNaira.toLocaleString()} POS)` : ''}
                </span>
              </div>
            </div>

            {!canAfford && (
              <div className="mt-2 text-[10px] font-mono text-rose-400 flex items-center gap-1.5 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Insufficient Wallet + Bank POS funds! Need ₦{(totalCost - totalAvailableFunds).toLocaleString()} more.</span>
              </div>
            )}

            {/* Dispense Action Button */}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDispense}
                disabled={!canAfford || selectedLiters <= 0 || isTankAlreadyFull || isDispensing}
                className={`flex-1 py-3 px-4 bg-gradient-to-r ${
                  isElectric
                    ? 'from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300'
                    : 'from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400'
                } active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 font-black text-xs font-['Bungee'] rounded-xl shadow-lg flex items-center justify-center gap-2 transition cursor-pointer`}
              >
                {isDispensing ? (
                  <>
                    {isElectric ? <Zap className="w-4 h-4 animate-pulse text-stone-950" /> : <Fuel className="w-4 h-4 animate-spin text-stone-950" />}
                    <span>{isElectric ? `CHARGING (${liveMeterLiters.toFixed(1)} kWh)...` : `PUMPING FUEL (${liveMeterLiters.toFixed(1)}L)...`}</span>
                  </>
                ) : isTankAlreadyFull ? (
                  <span>{isElectric ? 'BATTERY 100% CHARGED' : 'TANK ALREADY FULL'}</span>
                ) : isElectric ? (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>
                      {totalCost === 0
                        ? `SOLAR GEN FREE CHARGE (+${selectedLiters.toFixed(1)} kWh)`
                        : `PAY ₦${totalCost.toLocaleString()} & CHARGE +${selectedLiters.toFixed(1)} kWh`}
                    </span>
                  </>
                ) : (
                  <>
                    <Fuel className="w-4 h-4" />
                    <span>PAY ₦{totalCost.toLocaleString()} &amp; PUMP {selectedGallons.toFixed(2)} GAL ({selectedLiters.toFixed(1)}L)</span>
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
                  {isElectric ? 'CHARGING COMPLETE!' : 'REFUELING COMPLETE!'}
                </div>
                <div className="text-[11px] font-mono text-stone-300 mt-0.5">
                  {isElectric
                    ? `Charged +${completedStats?.liters} kWh (${completedStats?.cost === 0 ? 'Free Solar Gen' : `₦${completedStats?.cost.toLocaleString()}`}).`
                    : `Added +${((completedStats?.liters || 0) / LITERS_PER_GALLON).toFixed(2)} gal (${completedStats?.liters}L) for ₦${completedStats?.cost.toLocaleString()}.`}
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

        {/* EV Solar Gen Upsell OR Petrol Convenience Shop */}
        {isElectric ? (
          !ownsSolarCharger && onBuyPortableSolarGen && (
            <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-black text-cyan-300">
                  <Sun className="w-3.5 h-3.5" />
                  <span>PORTABLE EV SOLAR GEN KIT</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300">Charge Anywhere Free!</span>
              </div>
              <p className="text-[11px] text-stone-400 leading-snug">
                Keep a foldable Lithium Solar Gen in your EV trunk to recharge anytime you park — zero grid fees forever.
              </p>
              <button
                type="button"
                disabled={walletNaira < PORTABLE_SOLAR_GEN_PRICE}
                onClick={() => onBuyPortableSolarGen()}
                className="w-full py-2.5 px-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs flex items-center justify-between cursor-pointer"
              >
                <span>☀️ Buy Portable EV Solar Gen</span>
                <span className="font-mono">₦{PORTABLE_SOLAR_GEN_PRICE.toLocaleString()}</span>
              </button>
            </div>
          )
        ) : (
          (onBuyEmptyJerrycan || onFillJerrycan) && (
            <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-black text-amber-300">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>FUEL MART · TRUNK JERRYCANS ({jerrycans.length}/3)</span>
                </div>
                <span className="text-[10px] font-mono text-stone-400">Wallet or Bank POS</span>
              </div>

              {jerrycanNotice && (<div className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10.5px] font-bold">{jerrycanNotice}</div>)}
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
                        {jc.filledLiters.toFixed(1)} / {jc.capacityLiters}L ({(jc.filledLiters / LITERS_PER_GALLON).toFixed(2)} gal) filled
                      </div>
                    </div>
                    {neededL > 0.1 && onFillJerrycan ? (
                      <button
                        type="button"
                        disabled={totalAvailableFunds < fillCost}
                        onClick={() => { onFillJerrycan(jc.id, neededL, fillCost); setJerrycanNotice(`Filled ${jc.label} (+${neededL}L)!`); }}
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

              {jerrycans.length < 3 && onBuyEmptyJerrycan && (
                <button
                  type="button"
                  disabled={totalAvailableFunds < JERRYCAN_EMPTY_STATION_PRICE}
                  onClick={onBuyEmptyJerrycan}
                  className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-amber-400/50 text-amber-300 font-bold text-xs flex items-center justify-between cursor-pointer"
                >
                  <span>🛢️ Buy Empty {JERRYCAN_CAPACITY_LITERS}L Jerrycan</span>
                  <span className="font-mono font-black">₦{JERRYCAN_EMPTY_STATION_PRICE.toLocaleString()}</span>
                </button>
              )}
            </div>
          )
        )}

        {/* 🔥 LPG COOKING GAS SKID */}
        {station.hasGasRefill && onRefillCookingGas && (
          <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-black text-orange-300">
                <Flame className="w-3.5 h-3.5" />
                <span>LPG COOKING GAS REFILL SKID</span>
              </div>
              <span className="text-[10px] font-mono text-stone-400">Home &amp; Kitchen Cylinder</span>
            </div>
            {!hasGasCylinder && onBuyGasCylinder && (
              <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-2">
                <div className="text-[10px] font-bold text-amber-200">
                  🛢️ You need an LPG Gas Cylinder first (6kg minimum) before filling cooking gas:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={walletNaira < LPG_CYLINDER_6KG_PRICE}
                    onClick={() => {
                      if (onBuyGasCylinder(6, LPG_CYLINDER_6KG_PRICE)) {
                        soundEngine.playCoin();
                        setGasRefillFeedback('🛢️ Bought 6kg LPG Cylinder! Now tap 6kg below to fill it.');
                      }
                    }}
                    className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-amber-400/50 text-left cursor-pointer"
                  >
                    <div className="text-[10px] font-black text-amber-300">Buy 6kg Cylinder</div>
                    <div className="text-[9.5px] font-mono text-stone-300">₦{LPG_CYLINDER_6KG_PRICE.toLocaleString()}</div>
                  </button>
                  <button
                    type="button"
                    disabled={walletNaira < LPG_CYLINDER_12_5KG_PRICE}
                    onClick={() => {
                      if (onBuyGasCylinder(12.5, LPG_CYLINDER_12_5KG_PRICE)) {
                        soundEngine.playCoin();
                        setGasRefillFeedback('🛢️ Bought 12.5kg LPG Cylinder! Now tap 12.5kg below to fill it.');
                      }
                    }}
                    className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-amber-400/50 text-left cursor-pointer"
                  >
                    <div className="text-[10px] font-black text-amber-300">Buy 12.5kg Cylinder</div>
                    <div className="text-[9.5px] font-mono text-stone-300">₦{LPG_CYLINDER_12_5KG_PRICE.toLocaleString()}</div>
                  </button>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!hasGasCylinder || walletNaira < LPG_6KG_PRICE_NAIRA}
                onClick={() => {
                  if (onRefillCookingGas(6, LPG_6KG_PRICE_NAIRA)) {
                    soundEngine.playCoin();
                    setGasRefillFeedback('🔥 Refilled 6kg LPG Cylinder!');
                  }
                }}
                className="p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-orange-500/40 text-left transition cursor-pointer"
              >
                <div className="text-[11px] font-black text-orange-300">6kg Cylinder</div>
                <div className="text-[10px] font-mono text-stone-300 mt-0.5">₦{LPG_6KG_PRICE_NAIRA.toLocaleString()}</div>
              </button>
              <button
                type="button"
                disabled={!hasGasCylinder || walletNaira < LPG_12_5KG_PRICE_NAIRA}
                onClick={() => {
                  if (onRefillCookingGas(12.5, LPG_12_5KG_PRICE_NAIRA)) {
                    soundEngine.playCoin();
                    setGasRefillFeedback('🔥 Refilled 12.5kg Home Cylinder!');
                  }
                }}
                className="p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 border border-orange-500/40 text-left transition cursor-pointer"
              >
                <div className="text-[11px] font-black text-orange-300">12.5kg Home Cylinder</div>
                <div className="text-[10px] font-mono text-stone-300 mt-0.5">₦{LPG_12_5KG_PRICE_NAIRA.toLocaleString()}</div>
              </button>
            </div>
            {gasRefillFeedback && (
              <div className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/40 rounded-lg px-2.5 py-1.5">
                {gasRefillFeedback}
              </div>
            )}
          </div>
        )}

        {/* 🚿 EXPRESS FOAM CAR WASH BAY */}
        {station.hasCarWash && onWashVehicle && (
          <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-black text-sky-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EXPRESS FOAM CAR WASH BAY</span>
              </div>
              <span className={`text-[10px] font-mono font-bold ${washShinePercent >= 90 ? 'text-emerald-400' : 'text-amber-300'}`}>
                Shine: {Math.round(washShinePercent)}%
              </span>
            </div>
            <p className="text-[11px] text-stone-400 leading-snug">
              High-pressure foam wash &amp; interior vacuum. Restores 100% showroom shine for higher resale value and +12% passenger comfort.
            </p>
            <button
              type="button"
              disabled={walletNaira < CAR_WASH_PRICE_NAIRA}
              onClick={() => {
                if (onWashVehicle(CAR_WASH_PRICE_NAIRA)) {
                  setCarWashDoneFeedback(true);
                }
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs flex items-center justify-between cursor-pointer transition"
            >
              <span>🚿 Foam Wash &amp; Wax ({vehicleName})</span>
              <span className="font-mono">₦{CAR_WASH_PRICE_NAIRA.toLocaleString()}</span>
            </button>
            {carWashDoneFeedback && (
              <div className="text-[10px] font-mono font-bold text-sky-300 bg-sky-950/50 border border-sky-500/40 rounded-lg px-2.5 py-1.5">
                ✨ SHINING 100% — SHOWROOM CLEAN!
              </div>
            )}
          </div>
        )}

        {/* 🛒 ISLAND STATION SUPERMARKET (GROCERIES & SNACKS) */}
        {station.hasSupermarket && onBuyStationGrocery && (
          <div className="mt-4 pt-3.5 border-t border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-black text-emerald-300">
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>ISLAND STATION SUPERMARKET</span>
              </div>
              <span className="text-[10px] font-mono text-stone-400">
                Cash + Bank: ₦{(walletNaira + bankBalanceNaira).toLocaleString()}
              </span>
            </div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {BOKUAA_CATALOG.filter((item) => item.category === 'GROCERY' || item.category === 'MEAL').map((item) => {
                const canBuyItem = walletNaira + bankBalanceNaira >= item.price;
                const packQty = 'packQuantity' in item && typeof item.packQuantity === 'number' ? item.packQuantity : 1;
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-stone-900/90 border border-stone-800 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-white truncate">{item.name}</div>
                        <div className="text-[9.5px] font-mono text-amber-300">
                          ₦{item.price.toLocaleString()}
                          {packQty > 1 ? ` · ${packQty} pcs` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={!canBuyItem}
                        onClick={() => onBuyStationGrocery(item, true)}
                        className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[9.5px] font-mono cursor-pointer"
                      >
                        Eat
                      </button>
                      <button
                        type="button"
                        disabled={!canBuyItem}
                        onClick={() => onBuyStationGrocery(item, false)}
                        className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-stone-100 border border-stone-700 font-bold text-[9.5px] font-mono cursor-pointer"
                      >
                        Bag
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
