import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Car,
  CheckCircle2,
  Droplet,
  Flame,
  Fuel,
  Home,
  Receipt,
  Truck,
} from 'lucide-react';
import {
  BusinessGeneratorState,
  InventoryItem,
  JerrycanSlot,
  PumpDeliveryRecord,
  PumpDeliveryUnit,
  PumpFuelKind,
  PumpTargetKind,
} from '../types/game';
import { HOME_GENERATOR_MODELS, HomeGeneratorModelId } from '../game/config';
import { getVehicleTankCapacityLiters, isElectricVehicleId, litersToGallons } from '../game/dealershipData';
import { PUMP_DELIVERY_TRIP_FEE_NAIRA, PUMP_FUEL_PRODUCTS } from '../game/economyData';
import { soundEngine } from '../audio/soundEngine';

export interface PumpAppViewProps {
  walletNaira: number;
  bankBalanceNaira: number;
  hasGenerator: boolean;
  generatorModel?: HomeGeneratorModelId;
  generatorFuelLiters: number;
  generatorFuelCapacityLiters: number;
  businessGenerator?: BusinessGeneratorState;
  selectedBusId: string;
  busName: string;
  busFuelPercent: number;
  jerrycans: JerrycanSlot[];
  bagInventory: InventoryItem[];
  pumpDeliveries: PumpDeliveryRecord[];
  onDispatchPumpOrder?: (opts: {
    fuelKind: PumpFuelKind;
    targetKind: PumpTargetKind;
    targetId?: string;
    unit: PumpDeliveryUnit;
    amount: number;
    payFrom: 'BANK' | 'WALLET';
  }) => { ok: boolean; msg: string; record?: PumpDeliveryRecord };
}

interface PumpDestinationOption {
  targetKind: PumpTargetKind;
  targetId?: string;
  label: string;
  subLabel: string;
  freeLiters: number;
  maxLiters: number;
  currentLiters: number;
  available: boolean;
  disabledReason?: string;
}

const LITERS_PER_GALLON = 3.78541;

export const PumpAppView: React.FC<PumpAppViewProps> = ({
  walletNaira,
  bankBalanceNaira,
  hasGenerator,
  generatorModel = 'BETTER_PASS',
  generatorFuelLiters,
  generatorFuelCapacityLiters,
  businessGenerator,
  selectedBusId,
  busName,
  busFuelPercent,
  jerrycans,
  bagInventory,
  pumpDeliveries,
  onDispatchPumpOrder,
}) => {
  const [fuelKind, setFuelKind] = useState<PumpFuelKind>('DIESEL');
  const [unit, setUnit] = useState<PumpDeliveryUnit>('LITERS');
  const [amountInput, setAmountInput] = useState<string>('100');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [selectedDestKey, setSelectedDestKey] = useState<string>('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const isHomeRikano = hasGenerator && generatorModel === 'RIKANO_250KVA';
  const homeGenSpec = HOME_GENERATOR_MODELS[generatorModel] || HOME_GENERATOR_MODELS.BETTER_PASS;
  const homeGenCap = Math.max(homeGenSpec.tankCapacityLiters, generatorFuelCapacityLiters || homeGenSpec.tankCapacityLiters);
  const homeGenSpace = Math.max(0, Number((homeGenCap - generatorFuelLiters).toFixed(2)));

  const bizGenOwned = Boolean(businessGenerator?.owned);
  const bizGenCap = businessGenerator?.tankCapacityLiters || 200;
  const bizGenFuel = businessGenerator?.fuelLiters || 0;
  const bizGenSpace = Math.max(0, Number((bizGenCap - bizGenFuel).toFixed(2)));

  const isEv = isElectricVehicleId(selectedBusId);
  const vehicleTankCap = getVehicleTankCapacityLiters(selectedBusId);
  const vehicleCurLiters = Number((((Math.max(0, Math.min(100, busFuelPercent)) / 100) * vehicleTankCap)).toFixed(1));
  const vehicleSpace = Math.max(0, Number((vehicleTankCap - vehicleCurLiters).toFixed(2)));

  const lpgCylindersOwned = bagInventory
    .filter((i) => i.id === 'item-lpg-gas')
    .reduce((sum, i) => sum + i.quantity, 0);

  const destinations = useMemo<PumpDestinationOption[]>(() => {
    const opts: PumpDestinationOption[] = [];

    if (fuelKind === 'DIESEL') {
      opts.push({
        targetKind: 'HOME_GEN',
        label: isHomeRikano ? 'Home Rikano 250kVA Diesel' : 'Home Generator',
        subLabel: !hasGenerator
          ? 'Install Rikano 250kVA in Housing / House Power'
          : !isHomeRikano
            ? 'Current home gen uses Petrol — upgrade to Rikano 250kVA'
            : `${generatorFuelLiters.toFixed(1)}/${homeGenCap}L (${homeGenSpace.toFixed(1)}L space)`,
        freeLiters: homeGenSpace,
        maxLiters: homeGenCap,
        currentLiters: generatorFuelLiters,
        available: isHomeRikano && homeGenSpace > 0.1,
        disabledReason: !hasGenerator
          ? 'No home gen'
          : !isHomeRikano
            ? 'Petrol gen only'
            : homeGenSpace <= 0.1
              ? 'Full'
              : undefined,
      });

      opts.push({
        targetKind: 'BUSINESS_GEN',
        label: 'Business Rikano 400kVA Diesel',
        subLabel: !bizGenOwned
          ? 'Install 400kVA Rikano in MyBiz / Office PC'
          : `${bizGenFuel.toFixed(1)}/${bizGenCap}L (${bizGenSpace.toFixed(1)}L space)`,
        freeLiters: bizGenSpace,
        maxLiters: bizGenCap,
        currentLiters: bizGenFuel,
        available: bizGenOwned && bizGenSpace > 0.1,
        disabledReason: !bizGenOwned ? 'Not owned' : bizGenSpace <= 0.1 ? 'Full' : undefined,
      });

      opts.push({
        targetKind: 'VEHICLE',
        label: `${busName}`,
        subLabel: isEv
          ? 'Electric Vehicle (No Diesel)'
          : `${vehicleCurLiters.toFixed(1)}/${vehicleTankCap}L (${vehicleSpace.toFixed(1)}L space)`,
        freeLiters: vehicleSpace,
        maxLiters: vehicleTankCap,
        currentLiters: vehicleCurLiters,
        available: !isEv && vehicleSpace > 0.2,
        disabledReason: isEv ? 'EV' : vehicleSpace <= 0.2 ? 'Full' : undefined,
      });
    } else if (fuelKind === 'FUEL') {
      opts.push({
        targetKind: 'VEHICLE',
        label: `${busName}`,
        subLabel: isEv
          ? 'Electric Vehicle (No Petrol)'
          : `${vehicleCurLiters.toFixed(1)}/${vehicleTankCap}L (${vehicleSpace.toFixed(1)}L space)`,
        freeLiters: vehicleSpace,
        maxLiters: vehicleTankCap,
        currentLiters: vehicleCurLiters,
        available: !isEv && vehicleSpace > 0.2,
        disabledReason: isEv ? 'EV' : vehicleSpace <= 0.2 ? 'Full' : undefined,
      });

      opts.push({
        targetKind: 'HOME_GEN',
        label: !hasGenerator || isHomeRikano ? 'Home Petrol Generator' : homeGenSpec.name,
        subLabel: !hasGenerator
          ? 'No home generator installed'
          : isHomeRikano
            ? 'Rikano 250kVA runs on Diesel (AGO), not Petrol'
            : `${generatorFuelLiters.toFixed(1)}/${homeGenCap}L (${homeGenSpace.toFixed(1)}L space)`,
        freeLiters: homeGenSpace,
        maxLiters: homeGenCap,
        currentLiters: generatorFuelLiters,
        available: hasGenerator && !isHomeRikano && homeGenSpace > 0.1,
        disabledReason: !hasGenerator
          ? 'Not installed'
          : isHomeRikano
            ? 'Diesel only'
            : homeGenSpace <= 0.1
              ? 'Full'
              : undefined,
      });

      jerrycans.forEach((jc) => {
        const jcSpace = Math.max(0, Number((jc.capacityLiters - jc.filledLiters).toFixed(2)));
        opts.push({
          targetKind: 'JERRYCAN',
          targetId: jc.id,
          label: jc.label,
          subLabel: `${jc.filledLiters.toFixed(1)}/${jc.capacityLiters}L (${jcSpace.toFixed(1)}L space)`,
          freeLiters: jcSpace,
          maxLiters: jc.capacityLiters,
          currentLiters: jc.filledLiters,
          available: jcSpace > 0.2,
          disabledReason: jcSpace <= 0.2 ? 'Full' : undefined,
        });
      });
    } else {
      opts.push({
        targetKind: 'COOKING_GAS',
        label: 'Home Kitchen LPG Cylinders',
        subLabel: `${lpgCylindersOwned} cylinder(s) in Kitchen/Bag · ~12.5L per refill`,
        freeLiters: 125,
        maxLiters: 125,
        currentLiters: 0,
        available: true,
      });
    }

    return opts;
  }, [
    fuelKind,
    isHomeRikano,
    hasGenerator,
    generatorFuelLiters,
    homeGenCap,
    homeGenSpace,
    homeGenSpec.name,
    bizGenOwned,
    bizGenFuel,
    bizGenCap,
    bizGenSpace,
    busName,
    isEv,
    vehicleCurLiters,
    vehicleTankCap,
    vehicleSpace,
    jerrycans,
    lpgCylindersOwned,
  ]);

  // Keep a valid destination selected whenever fuelKind or availability changes
  useEffect(() => {
    const firstAvail = destinations.find((d) => d.available) || destinations[0];
    if (firstAvail) {
      setSelectedDestKey(`${firstAvail.targetKind}:${firstAvail.targetId || ''}`);
    }
    if (fuelKind === 'GAS') {
      setAmountInput(unit === 'LITERS' ? '25' : '5');
    } else if (fuelKind === 'DIESEL') {
      setAmountInput(unit === 'LITERS' ? '100' : '25');
    } else {
      setAmountInput(unit === 'LITERS' ? '40' : '10');
    }
  }, [fuelKind]);

  const selectedDest = useMemo(() => {
    return (
      destinations.find((d) => `${d.targetKind}:${d.targetId || ''}` === selectedDestKey) ||
      destinations.find((d) => d.available) ||
      destinations[0]
    );
  }, [destinations, selectedDestKey]);

  const product = PUMP_FUEL_PRODUCTS[fuelKind];
  const parsedAmount = Math.max(0, Number(amountInput) || 0);
  const rawRequestedLiters =
    unit === 'GALLONS' ? Number((parsedAmount * LITERS_PER_GALLON).toFixed(2)) : Number(parsedAmount.toFixed(2));
  const effectiveLiters =
    selectedDest && selectedDest.targetKind !== 'COOKING_GAS' && selectedDest.freeLiters > 0
      ? Math.min(rawRequestedLiters, selectedDest.freeLiters)
      : rawRequestedLiters;
  const effectiveGallons = litersToGallons(effectiveLiters);
  const fuelCostNaira = Math.round(effectiveLiters * product.pricePerLiterNaira);
  const totalOrderNaira = effectiveLiters > 0 ? fuelCostNaira + PUMP_DELIVERY_TRIP_FEE_NAIRA : 0;
  const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const canAfford = totalOrderNaira > 0 && availFunds >= totalOrderNaira;

  const quickPresets = useMemo(() => {
    if (fuelKind === 'GAS') {
      return unit === 'LITERS' ? [12.5, 25, 50, 100] : [3.5, 7, 15, 25];
    }
    return unit === 'LITERS' ? [25, 50, 100, 200] : [10, 25, 50, 100];
  }, [fuelKind, unit]);

  const handleToggleUnit = (nextUnit: PumpDeliveryUnit) => {
    if (nextUnit === unit) return;
    const cur = Math.max(0, Number(amountInput) || 0);
    const converted =
      nextUnit === 'GALLONS'
        ? (cur / LITERS_PER_GALLON).toFixed(1)
        : Math.round(cur * LITERS_PER_GALLON).toString();
    setUnit(nextUnit);
    setAmountInput(converted);
  };

  return (
    <div className="space-y-3 text-white pb-6">
      {/* Header Banner */}
      <div className={`rounded-2xl bg-gradient-to-br ${product.accent} p-3.5 border border-white/20 shadow-lg space-y-1.5`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-black/30 flex items-center justify-center">
              <Truck className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-xs font-black text-white uppercase tracking-wider">Pump Express</div>
              <div className="text-[10px] text-white/85 font-mono">Doorstep Diesel, Fuel &amp; Gas</div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-lg bg-black/35 border border-white/20 text-[9.5px] font-mono font-black text-amber-200">
            ₦150k / TRIP
          </span>
        </div>
        <p className="text-[10.5px] text-white/90 leading-snug">{product.description}</p>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-[11px] font-bold border ${
            feedback.ok
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* Fuel Product Tabs */}
      <div className="grid grid-cols-3 gap-1.5">
        {(['DIESEL', 'FUEL', 'GAS'] as PumpFuelKind[]).map((kind) => {
          const spec = PUMP_FUEL_PRODUCTS[kind];
          const active = fuelKind === kind;
          const Icon = kind === 'DIESEL' ? Fuel : kind === 'FUEL' ? Droplet : Flame;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => {
                setFuelKind(kind);
                setFeedback(null);
              }}
              className={`p-2 rounded-xl border text-left cursor-pointer transition ${
                active
                  ? 'bg-amber-400 border-amber-300 text-stone-950'
                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[9.5px] font-mono font-black">
                  ₦{spec.pricePerLiterNaira.toLocaleString()}/L
                </span>
              </div>
              <div className="text-[11px] font-black mt-1 truncate">
                {kind === 'DIESEL' ? 'Diesel' : kind === 'FUEL' ? 'Fuel / PMS' : 'Cooking Gas'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Destination Tank Selector */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 p-3 space-y-2">
        <div className="text-[10px] font-mono font-black uppercase tracking-wider text-stone-400">
          1. Select Delivery Tank / Destination
        </div>
        <div className="space-y-1.5">
          {destinations.map((dest) => {
            const key = `${dest.targetKind}:${dest.targetId || ''}`;
            const isSelected = selectedDest && `${selectedDest.targetKind}:${selectedDest.targetId || ''}` === key;
            const DestIcon =
              dest.targetKind === 'HOME_GEN'
                ? Home
                : dest.targetKind === 'BUSINESS_GEN'
                  ? Building2
                  : dest.targetKind === 'VEHICLE'
                    ? Car
                    : dest.targetKind === 'COOKING_GAS'
                      ? Flame
                      : Fuel;
            const fillPct = dest.maxLiters > 0 ? Math.min(100, Math.round((dest.currentLiters / dest.maxLiters) * 100)) : 0;

            return (
              <button
                key={key}
                type="button"
                disabled={!dest.available}
                onClick={() => setSelectedDestKey(key)}
                className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isSelected && dest.available
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <DestIcon className="w-4 h-4 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{dest.label}</div>
                      <div className="text-[10px] font-mono text-stone-400 truncate">{dest.subLabel}</div>
                    </div>
                  </div>
                  {dest.disabledReason ? (
                    <span className="px-2 py-0.5 rounded bg-stone-800 text-[9px] font-mono text-stone-400 shrink-0">
                      {dest.disabledReason}
                    </span>
                  ) : isSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : null}
                </div>
                {dest.targetKind !== 'COOKING_GAS' && dest.maxLiters > 0 && dest.available && (
                  <div className="mt-1.5 w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${fillPct}%` }} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity in Liters or Gallons */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-black uppercase tracking-wider text-stone-400">
            2. Quantity ({unit === 'LITERS' ? 'Liters' : 'Gallons'})
          </span>
          <div className="flex items-center gap-1 bg-stone-950 rounded-lg p-0.5 border border-stone-800">
            <button
              type="button"
              onClick={() => handleToggleUnit('LITERS')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-black cursor-pointer ${
                unit === 'LITERS' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
              }`}
            >
              Liters (L)
            </button>
            <button
              type="button"
              onClick={() => handleToggleUnit('GALLONS')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-black cursor-pointer ${
                unit === 'GALLONS' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
              }`}
            >
              Gallons (gal)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            step="any"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-sm font-mono font-black text-white tabular-nums outline-none focus:border-amber-400"
          />
          {selectedDest && selectedDest.available && selectedDest.targetKind !== 'COOKING_GAS' && selectedDest.freeLiters > 0 && (
            <button
              type="button"
              onClick={() => {
                const val =
                  unit === 'GALLONS'
                    ? (selectedDest.freeLiters / LITERS_PER_GALLON).toFixed(2)
                    : selectedDest.freeLiters.toFixed(1);
                setAmountInput(val);
              }}
              className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[11px] font-black cursor-pointer shrink-0"
            >
              Fill Tank
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {quickPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmountInput(String(preset))}
              className="py-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 border border-stone-800 text-[10.5px] font-mono font-bold text-stone-200 cursor-pointer tabular-nums"
            >
              {preset} {unit === 'GALLONS' ? 'gal' : 'L'}
            </button>
          ))}
        </div>

        <div className="text-[10.5px] font-mono text-stone-400 flex items-center justify-between">
          <span>
            Volume: <strong className="text-white">{effectiveLiters.toFixed(1)} L</strong> ({effectiveGallons.toFixed(2)} gal)
          </span>
          {fuelKind === 'GAS' && (
            <span className="text-sky-300">
              ~{Math.max(1, Math.round(effectiveLiters / 12.5))}x 12.5kg cylinder(s)
            </span>
          )}
        </div>
      </div>

      {/* Checkout Breakdown */}
      <div className="rounded-2xl bg-stone-900 border border-amber-400/35 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300">
            3. Tanker Dispatch Summary
          </span>
          <div className="flex items-center gap-1 bg-stone-950 rounded-lg p-0.5 border border-stone-800">
            {(['BANK', 'WALLET'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setPayFrom(src)}
                className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono font-black cursor-pointer ${
                  payFrom === src ? 'bg-emerald-400 text-stone-950' : 'text-stone-400 hover:text-white'
                }`}
              >
                {src === 'BANK'
                  ? `Bank ₦${bankBalanceNaira.toLocaleString()}`
                  : `Cash ₦${walletNaira.toLocaleString()}`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1 text-xs font-mono">
          <div className="flex items-center justify-between text-stone-300">
            <span>
              {product.shortLabel} ({effectiveLiters.toFixed(1)}L @ ₦{product.pricePerLiterNaira.toLocaleString()}/L)
            </span>
            <span className="font-bold text-white">₦{fuelCostNaira.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-amber-300">
            <span>Pump Delivery Trip Fee</span>
            <span className="font-bold">+₦{PUMP_DELIVERY_TRIP_FEE_NAIRA.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between pt-1.5 border-t border-stone-800 text-sm font-black">
            <span className="text-white">Total Payable</span>
            <span className="text-emerald-300">₦{totalOrderNaira.toLocaleString()}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={!selectedDest?.available || effectiveLiters <= 0 || !onDispatchPumpOrder || !canAfford}
          onClick={() => {
            if (!selectedDest?.available || !onDispatchPumpOrder) return;
            const res = onDispatchPumpOrder({
              fuelKind,
              targetKind: selectedDest.targetKind,
              targetId: selectedDest.targetId,
              unit,
              amount: parsedAmount,
              payFrom,
            });
            if (res.ok) soundEngine.playUpgradeChime();
            setFeedback({ ok: res.ok, msg: res.msg });
          }}
          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer transition shadow"
        >
          {!selectedDest?.available
            ? 'Select an Available Tank Above'
            : !canAfford
              ? `Insufficient ${payFrom === 'BANK' ? 'Bank' : 'Wallet'} Balance`
              : `Dispatch Pump Tanker · ₦${totalOrderNaira.toLocaleString()}`}
        </button>
      </div>

      {/* Delivery Receipts */}
      {pumpDeliveries.length > 0 && (
        <div className="rounded-2xl bg-stone-900 border border-stone-800 p-3 space-y-2">
          <div className="text-[10px] font-mono font-black uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
            <Receipt className="w-3.5 h-3.5" />
            <span>Recent Pump Deliveries</span>
          </div>
          <div className="space-y-1.5">
            {pumpDeliveries.slice(0, 6).map((rec) => (
              <div
                key={rec.id}
                className="p-2 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between gap-2 text-[10.5px]"
              >
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {PUMP_FUEL_PRODUCTS[rec.fuelKind]?.shortLabel || rec.fuelKind} · {rec.deliveredLiters.toFixed(1)}L (
                    {litersToGallons(rec.deliveredLiters).toFixed(1)} gal)
                  </div>
                  <div className="text-[9.5px] font-mono text-stone-400 truncate">
                    ➔ {rec.targetLabel} · Day {rec.dayNumber} {rec.time}
                  </div>
                </div>
                <span className="font-mono font-black text-amber-300 shrink-0">
                  ₦{rec.totalPaidNaira.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
